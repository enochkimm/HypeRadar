"""Buzz signals: Wikipedia page traffic for each team and Google News coverage for each matchup."""

from __future__ import annotations

import logging
import re
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from urllib.parse import quote

from .config import LEAGUE_BY_KEY
from .http import get_json, get_text

log = logging.getLogger(__name__)

WIKI_API = "https://en.wikipedia.org/w/api.php"
PAGEVIEWS = ("https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/"
             "all-access/user/{title}/daily/{start}/{end}")
NEWS_RSS = "https://news.google.com/rss/search"


# ------------------------------------------------------------------ Wikipedia

def wiki_candidates(side: dict, league_key: str) -> list[str]:
    """Likely Wikipedia article titles for a team/athlete, most specific first."""
    lg = LEAGUE_BY_KEY[league_key]
    name = side["name"]
    if side.get("athlete"):
        return [f"{name} (fighter)", name]
    if lg.college:
        suffix = "football" if lg.sport == "football" else "men's basketball"
        return [f"{name} {suffix}", f"{side.get('location') or name} {side.get('nickname') or ''} {suffix}".strip()]
    if lg.group == "soccer":
        return [f"{name} F.C.", f"{name} FC", f"FC {name}", f"{name} CF", name]
    if lg.key == "wnba":
        return [name, f"{name} (WNBA)"]
    return [name, f"{name} ({lg.name})"]


def resolve_titles(candidates: list[str]) -> dict[str, str | None]:
    """Map each candidate title to its canonical article (following redirects), or None if missing/disambiguation."""
    resolved: dict[str, str | None] = {}
    uniq = list(dict.fromkeys(candidates))
    for i in range(0, len(uniq), 50):
        batch = uniq[i:i + 50]
        try:
            data = get_json(WIKI_API, params={
                "action": "query", "format": "json", "formatversion": "2", "redirects": "1",
                "prop": "pageprops", "ppprop": "disambiguation", "titles": "|".join(batch),
            })
        except Exception as exc:
            log.warning("Wikipedia title lookup failed: %s", exc)
            continue
        q = data.get("query", {})
        norm = {n["from"]: n["to"] for n in q.get("normalized", [])}
        redir = {r["from"]: r["to"] for r in q.get("redirects", [])}
        pages = {p["title"]: p for p in q.get("pages", [])}
        for t in batch:
            cur = norm.get(t, t)
            cur = redir.get(cur, cur)
            page = pages.get(cur)
            ok = page and not page.get("missing") and not page.get("invalid") and "disambiguation" not in (page.get("pageprops") or {})
            resolved[t] = cur if ok else None
    return resolved


def fetch_pageviews(title: str, today: datetime) -> dict | None:
    end = today - timedelta(days=1)
    start = end - timedelta(days=29)
    url = PAGEVIEWS.format(title=quote(title.replace(" ", "_"), safe=""), start=f"{start:%Y%m%d}", end=f"{end:%Y%m%d}")
    try:
        items = get_json(url).get("items", [])
    except Exception:
        return None
    views = [it.get("views", 0) for it in items]
    if not views:
        return None
    last7 = views[-7:]
    last3 = views[-3:]
    prior = views[:-3] or views
    base = sum(prior) / len(prior)
    return {
        "title": title,
        "week": int(sum(last7)),
        "surge": round((sum(last3) / len(last3)) / base, 2) if base else 1.0,
        "spark": views[-14:],
    }


def attach_wikipedia(games: list[dict], now: datetime) -> None:
    sides = [(g, k) for g in games for k in ("home", "away") if g[k]["name"] not in ("TBD", "TBA")]
    cand_map = {}
    for g, k in sides:
        key = (g["league"], g[k]["name"])
        if key not in cand_map:
            cand_map[key] = wiki_candidates(g[k], g["league"])
    resolved = resolve_titles([c for cs in cand_map.values() for c in cs])

    title_for = {}
    for key, cands in cand_map.items():
        title_for[key] = next((resolved.get(c) for c in cands if resolved.get(c)), None)

    titles = sorted({t for t in title_for.values() if t})
    log.info("Wikipedia: %d/%d teams matched to articles", len(titles), len(cand_map))
    with ThreadPoolExecutor(max_workers=10) as pool:
        stats = dict(zip(titles, pool.map(lambda t: fetch_pageviews(t, now), titles)))

    for g, k in sides:
        title = title_for.get((g["league"], g[k]["name"]))
        g[k]["wiki"] = stats.get(title) if title else None


# ------------------------------------------------------------------ Google News

_TAG = re.compile(r"<[^>]+>")


def _news_name(side: dict, league_key: str) -> str:
    lg = LEAGUE_BY_KEY[league_key]
    if side.get("athlete"):
        return side["name"]
    if lg.college or lg.group == "soccer":
        return side.get("short") or side["name"]
    return side.get("nickname") or side.get("short") or side["name"]


def fetch_news(game: dict, now: datetime) -> dict | None:
    a = _news_name(game["away"], game["league"])
    b = _news_name(game["home"], game["league"])
    query = f'"{a}" "{b}" when:7d'
    try:
        xml = get_text(NEWS_RSS, params={"q": query, "hl": "en-US", "gl": "US", "ceid": "US:en"})
        root = ET.fromstring(xml)
    except Exception as exc:
        log.debug("News failed for %s: %s", game["id"], exc)
        return None
    items = root.findall("./channel/item")
    headlines = []
    for it in items[:3]:
        title = _TAG.sub("", it.findtext("title") or "").strip()
        source = it.findtext("source") or ""
        if " - " in title and len(title.rsplit(" - ", 1)[1]) <= 40:  # drop the trailing " - Outlet"
            title = title.rsplit(" - ", 1)[0]
        try:
            published = parsedate_to_datetime(it.findtext("pubDate")).astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        except Exception:
            published = None
        headlines.append({"title": title, "url": it.findtext("link"), "source": source, "published": published})
    return {"count": len(items), "headlines": headlines}


def attach_news(games: list[dict], now: datetime) -> None:
    games = [g for g in games if "TBD" not in (g["home"]["name"], g["away"]["name"])]
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(lambda g: fetch_news(g, now), games))
    hit = 0
    for g, res in zip(games, results):
        g["news"] = res
        hit += bool(res)
    log.info("Google News: fetched coverage for %d/%d games", hit, len(games))
