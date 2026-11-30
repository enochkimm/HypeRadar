"""Build site/data/hype.json: fetch schedules, attach buzz, score, write.

    python -m pipeline.build                 # all leagues, writes site/data/hype.json
    python -m pipeline.build --leagues nfl,nba --no-news
    python -m pipeline.build --no-feed       # skip the per-league news feed (site/data/news.json)
"""

from __future__ import annotations

import argparse
import json
import logging
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from pathlib import Path

from . import buzz, espn, news, scoring
from .config import LEAGUES, LOOKAHEAD_DAYS, LOOKBACK_HOURS, NEWS_TOP_N, WEIGHTS

log = logging.getLogger("hyperadar")
OUT = Path(__file__).resolve().parent.parent / "site" / "data" / "hype.json"


def keep_college(game: dict) -> bool:
    """College slates are huge; keep the games people actually talk about."""
    return bool(game["home"].get("rank") or game["away"].get("rank") or game.get("nationalTV")
                or game.get("seasonType") == 3 or game.get("notes"))


def build(league_keys=None, with_news=True, with_wiki=True, out=OUT) -> dict:
    t0 = time.time()
    now = datetime.now(timezone.utc)
    start, end = now - timedelta(hours=LOOKBACK_HOURS), now + timedelta(days=LOOKAHEAD_DAYS)
    leagues = [lg for lg in LEAGUES if not league_keys or lg.key in league_keys]

    with ThreadPoolExecutor(max_workers=6) as pool:
        per_league = list(pool.map(lambda lg: (lg, espn.fetch_league(lg, start, end)), leagues))

    games, seen = [], set()
    for lg, lg_games in per_league:
        for g in lg_games:
            if g["id"] in seen or not espn.in_window(g, now, timedelta(hours=LOOKBACK_HOURS), timedelta(days=LOOKAHEAD_DAYS)):
                continue
            if lg.college and not keep_college(g):
                continue
            seen.add(g["id"])
            games.append(g)
    log.info("%d games in window", len(games))

    if with_wiki and games:
        buzz.attach_wikipedia(games, now)

    for g in games:
        scoring.score_base(g)

    if with_news and games:
        # rank provisionally (buzz from Wikipedia only), then look up news for the upcoming front-runners
        scoring.buzz_scores(games)
        upcoming = [g for g in games if g["status"]["state"] != "post"
                    and g["start"] <= (now + timedelta(days=8)).strftime("%Y-%m-%dT%H:%M:%SZ")]
        upcoming.sort(key=scoring.combine, reverse=True)
        buzz.attach_news(upcoming[:NEWS_TOP_N], now)

    scoring.finalize(games)
    games.sort(key=lambda g: g["hype"], reverse=True)

    for g in games:  # trim fields the site doesn't use
        for k in ("kind", "name", "conference"):
            g.pop(k, None)
        for side in ("home", "away"):
            g[side].pop("winner", None)

    counts = {}
    for g in games:
        counts[g["league"]] = counts.get(g["league"], 0) + 1

    payload = {
        "generatedAt": now.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "window": {"from": start.strftime("%Y-%m-%dT%H:%M:%SZ"), "to": end.strftime("%Y-%m-%dT%H:%M:%SZ")},
        "weights": WEIGHTS,
        "leagues": [{"key": lg.key, "name": lg.name, "sport": lg.sport, "slug": lg.slug, "count": counts.get(lg.key, 0)}
                    for lg in leagues],
        "games": games,
    }
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(payload, separators=(",", ":"), ensure_ascii=False))
    log.info("Wrote %s (%d games, %.0f KB) in %.1fs", out, len(games), out.stat().st_size / 1024, time.time() - t0)
    return payload


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--leagues", help="comma-separated league keys (default: all)")
    ap.add_argument("--no-news", action="store_true", help="skip Google News lookups")
    ap.add_argument("--no-wiki", action="store_true", help="skip Wikipedia lookups")
    ap.add_argument("--no-feed", action="store_true", help="skip the per-league ESPN news feed (news.json)")
    ap.add_argument("--out", type=Path, default=OUT)
    args = ap.parse_args()
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)-7s %(message)s", datefmt="%H:%M:%S")
    keys = args.leagues.split(",") if args.leagues else None
    payload = build(keys, not args.no_news, not args.no_wiki, args.out)
    if not args.no_feed:
        try:  # the news feed is a bonus: never let it sink the hype build
            news.build_news(keys, args.out.parent / "news.json")
        except Exception as exc:
            log.error("News feed failed: %s", exc, exc_info=True)

    print("\nTop 10 right now:")
    for i, g in enumerate(payload["games"][:10], 1):
        print(f"{i:>2}. {g['hype']:>5}  [{g['league']}] {g['away']['name']} @ {g['home']['name']}  "
              f"{g['start']}  {g['signals']}")
        for r in g["reasons"]:
            print(f"        - {r['text']}")


if __name__ == "__main__":
    main()
