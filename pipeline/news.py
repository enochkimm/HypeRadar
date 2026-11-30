"""Fetch per-league news from ESPN's public news API and write site/data/news.json.

    python -m pipeline.news                  # all leagues, writes site/data/news.json
    python -m pipeline.news --leagues nfl,ufc

Copyright: we keep only what ESPN's feed provides as a teaser (headline, the short description, a thumbnail
and its alt text) plus the link out to the source. Article bodies are never fetched or stored.

Payload shape (lean, one copy of each article):

    {"generatedAt": "...Z",
     "leagues": {"nfl": {"ok": true, "articles": [ {article}, ... ]}, "cfb": {"ok": false, "articles": []}, ...}}

An article that appears in several league feeds is stored once, under the first league (config order) that
returned it; its ``also`` list names the other leagues, so each league's view is
``leagues[k].articles + [a for every other league's articles if k in a.also]``.
"""

from __future__ import annotations

import argparse
import json
import logging
import re
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path

from .config import LEAGUES, League
from .http import get_json

log = logging.getLogger(__name__)

NEWS_URL = "https://site.api.espn.com/apis/site/v2/sports/{sport}/{slug}/news"
NEWS_LIMIT = 30              # what we ask ESPN for
KEEP_PER_LEAGUE = 24         # what we store per league after dedupe (the site shows ~17 per sport view)
DESCRIPTION_MAX = 280        # the feed's teaser is usually ~100–200 chars; cap the odd long one
ALT_MAX = 120
MAX_TEAMS, MAX_ATHLETES = 4, 4
OUT = Path(__file__).resolve().parent.parent / "site" / "data" / "news.json"

# ESPN "type" values -> the small set the site shows as a tag. Unknown types pass through unchanged.
VIDEO_TYPES = {"Media", "Video", "video"}


def _clean(text) -> str:
    """Collapse whitespace and strip stray HTML tags from a feed string."""
    if not text:
        return ""
    text = re.sub(r"<[^>]+>", "", str(text))
    return re.sub(r"\s+", " ", text).strip()


def _clip(text: str, limit: int) -> str:
    if len(text) <= limit:
        return text
    cut = text[: limit - 1].rsplit(" ", 1)[0].rstrip(",;:—-")
    return cut + "…"


def _iso(value) -> str | None:
    """ESPN dates look like 2026-11-30T14:05:12Z or 2026-11-30T14:05Z; normalise to seconds + Z."""
    if not value:
        return None
    s = str(value).strip().replace("Z", "+00:00")
    for fmt in (None, "%Y-%m-%dT%H:%M%z"):
        try:
            dt = datetime.fromisoformat(s) if fmt is None else datetime.strptime(s, fmt)
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            return dt.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        except ValueError:
            continue
    return None


def _image(raw: dict) -> dict | None:
    images = raw.get("images") or []
    img = images[0] if images and isinstance(images[0], dict) else None
    if not img or not str(img.get("url") or "").startswith("http"):
        return None
    out = {"url": img["url"].replace("http://", "https://", 1)}
    try:
        w, h = int(img.get("width") or 0), int(img.get("height") or 0)
        if w > 0 and h > 0:
            out["w"], out["h"] = w, h
    except (TypeError, ValueError):
        pass
    alt = _alt(img.get("alt"))
    if alt:
        out["alt"] = alt
    return out


def _alt(value) -> str:
    """Keep real alt text only: drop size suffixes ("Watson [600x600]") and internal asset ids."""
    alt = re.sub(r"\s*\[\d+x\d+\]\s*$", "", _clean(value))
    if " " not in alt and "." in alt:  # e.g. "espn.applewatch.awayhome.1"
        return ""
    return _clip(alt, ALT_MAX)


def _categories(raw: dict) -> tuple[list[dict], list[dict]]:
    teams, athletes, seen = [], [], set()
    for c in raw.get("categories") or []:
        if not isinstance(c, dict):
            continue
        kind = c.get("type")
        if kind == "team":
            tid = c.get("teamId") or (c.get("team") or {}).get("id")
            name = _clean(c.get("description") or (c.get("team") or {}).get("description"))
            key = ("t", str(tid), name)
            if (tid or name) and key not in seen and len(teams) < MAX_TEAMS:
                seen.add(key)
                teams.append({"id": str(tid) if tid else "", "name": name})
        elif kind == "athlete":
            aid = c.get("athleteId") or (c.get("athlete") or {}).get("id")
            name = _clean(c.get("description") or (c.get("athlete") or {}).get("description"))
            key = ("a", str(aid), name)
            if (aid or name) and key not in seen and len(athletes) < MAX_ATHLETES:
                seen.add(key)
                athletes.append({"id": str(aid) if aid else "", "name": name})
    return teams, athletes


def parse_article(raw: dict, league_key: str) -> dict | None:
    """Normalise one ESPN news article. Returns None when it has no headline or no web link."""
    if not isinstance(raw, dict):
        return None
    headline = _clean(raw.get("headline") or raw.get("title"))
    links = raw.get("links") or {}
    url = ((links.get("web") or {}).get("href") or "") if isinstance(links, dict) else ""
    if not headline or not url.startswith("http"):
        return None
    art_id = raw.get("id") or raw.get("dataSourceIdentifier") or url
    teams, athletes = _categories(raw)
    kind = str(raw.get("type") or "Story")
    article = {
        "id": str(art_id),
        "league": league_key,
        "headline": _clip(headline, 200),
        "description": _clip(_clean(raw.get("description")), DESCRIPTION_MAX),
        "published": _iso(raw.get("published") or raw.get("lastModified")),
        "type": "Video" if kind in VIDEO_TYPES else kind,
        "url": url.replace("http://", "https://", 1),
    }
    image = _image(raw)
    if image:
        article["image"] = image
    if teams:
        article["teams"] = teams
    if athletes:
        article["athletes"] = athletes
    if raw.get("premium"):
        article["premium"] = True
    return article


def parse_feed(data: dict, league_key: str) -> list[dict]:
    """Parse a whole /news response, newest first, skipping bad items and in-feed duplicates."""
    out, seen = [], set()
    for raw in (data or {}).get("articles") or []:
        try:
            art = parse_article(raw, league_key)
        except Exception as exc:  # one malformed item never drops the feed
            log.warning("Could not parse %s article: %s", league_key, exc)
            continue
        if art and art["id"] not in seen:
            seen.add(art["id"])
            out.append(art)
    out.sort(key=lambda a: a["published"] or "", reverse=True)
    return out


def fetch_league_news(league: League, limit: int = NEWS_LIMIT) -> tuple[bool, list[dict]]:
    url = NEWS_URL.format(sport=league.sport, slug=league.slug)
    try:
        data = get_json(url, params={"limit": str(limit)})
    except Exception as exc:  # a failing league must never break the build
        log.warning("ESPN news %s failed: %s", league.key, exc)
        return False, []
    articles = parse_feed(data, league.key)
    log.info("ESPN news %-7s %3d articles", league.key, len(articles))
    return True, articles


def merge(per_league: list[tuple[str, bool, list[dict]]], keep: int = KEEP_PER_LEAGUE) -> dict:
    """Dedupe across leagues: keep each article once (first league wins) and tag the others in ``also``.
    Each league keeps at most ``keep`` of its own (newest-first) articles."""
    leagues, owner = {}, {}
    for key, ok, articles in per_league:
        kept = []
        for art in articles:
            if len(kept) >= keep:
                break
            first = owner.get(art["id"])
            if first is not None:
                also = first.setdefault("also", [])
                if key != first["league"] and key not in also:
                    also.append(key)
                continue
            owner[art["id"]] = art
            kept.append(art)
        leagues[key] = {"ok": ok, "articles": kept}
    return leagues


def build_news(league_keys=None, out: Path | None = OUT, fetch=fetch_league_news) -> dict:
    t0 = time.time()
    leagues = [lg for lg in LEAGUES if not league_keys or lg.key in league_keys]
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(lambda lg: (lg.key, *fetch(lg)), leagues))
    payload = {
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "leagues": merge(results),
    }
    if out is not None:
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps(payload, separators=(",", ":"), ensure_ascii=False))
        total = sum(len(v["articles"]) for v in payload["leagues"].values())
        failed = [k for k, v in payload["leagues"].items() if not v["ok"]]
        log.info("Wrote %s (%d articles, %.0f KB) in %.1fs%s", out, total, out.stat().st_size / 1024,
                 time.time() - t0, f"; failed: {', '.join(failed)}" if failed else "")
    return payload


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--leagues", help="comma-separated league keys (default: all)")
    ap.add_argument("--out", type=Path, default=OUT)
    args = ap.parse_args()
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)-7s %(message)s", datefmt="%H:%M:%S")
    build_news(args.leagues.split(",") if args.leagues else None, args.out)


if __name__ == "__main__":
    main()
