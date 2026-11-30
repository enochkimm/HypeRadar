"""Fetch schedules from ESPN's public scoreboard API and normalise them into game dicts."""

from __future__ import annotations

import logging
import re
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

from .config import League
from .http import get_json

log = logging.getLogger(__name__)

BASE = "https://site.api.espn.com/apis/site/v2/sports/{sport}/{slug}/scoreboard"


def _fetch_day(league: League, day: datetime) -> list[dict]:
    params = {"dates": f"{day:%Y%m%d}", "limit": "300", **dict(league.params)}
    url = BASE.format(sport=league.sport, slug=league.slug)
    try:
        return get_json(url, params=params).get("events", []) or []
    except Exception as exc:  # one bad day/league should never sink the whole run
        log.warning("ESPN %s %s failed: %s", league.key, f"{day:%Y-%m-%d}", exc)
        return []


def fetch_league(league: League, start: datetime, end: datetime) -> list[dict]:
    """Return normalised games for one league between start and end (UTC), one request per day."""
    days, d = [], start.replace(hour=0, minute=0, second=0, microsecond=0)
    while d <= end:
        days.append(d)
        d += timedelta(days=1)
    with ThreadPoolExecutor(max_workers=4) as pool:
        batches = list(pool.map(lambda day: _fetch_day(league, day), days))

    games, seen, warned = [], set(), False
    for event in (e for batch in batches for e in batch):
        if event.get("id") in seen:
            continue
        seen.add(event.get("id"))
        try:
            game = parse_event(event, league)
        except Exception as exc:
            log.warning("Could not parse %s event %s: %s", league.key, event.get("id"), exc, exc_info=not warned)
            warned = True
            continue
        if game:
            games.append(game)
    log.info("ESPN %-7s %3d games", league.key, len(games))
    return games


# ---------------------------------------------------------------- parsing helpers

def _num(value):
    try:
        if value is None or value == "":
            return None
        return float(str(value).replace("+", ""))
    except (TypeError, ValueError):
        return None


def parse_record(summary: str | None, group: str) -> dict | None:
    """Turn '10-2', '8-3-2' (soccer W-D-L) or '12-5-3' (NHL W-L-OTL) into wins/games/pct."""
    if not summary:
        return None
    parts = [int(p) for p in re.findall(r"\d+", summary)]
    if len(parts) < 2:
        return None
    if group == "soccer" and len(parts) >= 3:
        w, d, l = parts[:3]
        gp = w + d + l
        pts = 3 * w + d
        pct = pts / (3 * gp) if gp else 0.5
    elif group == "nhl" and len(parts) >= 3:
        w, l, otl = parts[:3]
        gp = w + l + otl
        pct = (w + 0.5 * otl) / gp if gp else 0.5
    else:
        w, l = parts[0], parts[1]
        t = parts[2] if len(parts) > 2 else 0
        gp = w + l + t
        pct = (w + 0.5 * t) / gp if gp else 0.5
    return {"summary": summary, "gp": gp, "pct": round(pct, 4)}


def _record_for(comp: dict, group: str):
    records = comp.get("records") or []
    preferred = next((r for r in records if (r.get("type") or r.get("name")) in ("total", "overall", "All Splits")), None)
    rec = preferred or (records[0] if records else None)
    return parse_record(rec.get("summary") if rec else None, group)


def _leaders(comp: dict) -> list[dict]:
    out, seen = [], set()
    for cat in comp.get("leaders") or []:
        top = (cat.get("leaders") or [None])[0]
        if not top:
            continue
        athlete = top.get("athlete") or {}
        name = athlete.get("displayName") or athlete.get("shortName")
        if name and (name, cat.get("name")) not in seen and name not in {o["name"] for o in out}:
            seen.add((name, cat.get("name")))
            out.append({"stat": cat.get("shortDisplayName") or cat.get("displayName") or cat.get("name"),
                        "name": name, "value": top.get("displayValue")})
    return out[:3]


def _side(comp: dict, league: League) -> dict:
    team = comp.get("team") or {}
    athlete = comp.get("athlete") or {}
    is_athlete = bool(athlete) and not team
    src = athlete if is_athlete else team
    rank = (comp.get("curatedRank") or {}).get("current")
    if rank is not None and (rank < 1 or rank > 25):  # ESPN uses 99 for unranked
        rank = None
    name = src.get("displayName") or src.get("fullName") or src.get("name") or "TBD"
    logo = src.get("logo") or ((src.get("logos") or [{}])[0].get("href"))
    if is_athlete:
        logo = (src.get("headshot") or {}).get("href") or (src.get("flag") or {}).get("href")
    return {
        "id": str(src.get("id") or ""),
        "name": name,
        "short": src.get("shortDisplayName") or src.get("shortName") or name,
        "abbr": src.get("abbreviation") or (src.get("shortName") or name)[:3].upper(),
        "location": src.get("location") or "",
        "nickname": src.get("name") if not is_athlete else "",
        "logo": logo,
        "color": ("#" + src["color"]) if src.get("color") else None,
        "altColor": ("#" + src["alternateColor"]) if src.get("alternateColor") else None,
        "record": _record_for(comp, league.group),
        "rank": rank,
        "score": comp.get("score") if comp.get("score") not in (None, "") else None,
        "winner": comp.get("winner"),
        "leaders": _leaders(comp),
        "athlete": is_athlete,
    }


def _broadcasts(comp: dict) -> tuple[list[str], bool]:
    names, national = [], False
    for b in comp.get("broadcasts") or []:
        for n in b.get("names") or []:
            if n not in names:
                names.append(n)
        if (b.get("market") or "").lower() == "national":
            national = True
    for g in comp.get("geoBroadcasts") or []:
        n = (g.get("media") or {}).get("shortName")
        if n and n not in names:
            names.append(n)
        if ((g.get("market") or {}).get("type") or "").lower() == "national":
            national = True
    return names, national


def _moneyline(side_odds: dict | None, odds: dict, which: str):
    if side_odds and side_odds.get("moneyLine") is not None:
        return _num(side_odds.get("moneyLine"))
    ml = (odds.get("moneyline") or {}).get(which) or {}
    for phase in ("close", "open", "current"):
        val = (ml.get(phase) or {}).get("odds")
        if val not in (None, "", "OFF", "EVEN"):
            return _num(val)
        if val == "EVEN":
            return 100.0
    return None


def _odds(comp: dict) -> dict | None:
    o = next((x for x in comp.get("odds") or [] if isinstance(x, dict)), None)
    if not o:
        return None
    out = {
        "details": o.get("details"),
        "spread": _num(o.get("spread")),
        "overUnder": _num(o.get("overUnder")),
        "homeML": _moneyline(o.get("homeTeamOdds"), o, "home"),
        "awayML": _moneyline(o.get("awayTeamOdds"), o, "away"),
        "provider": (o.get("provider") or {}).get("name"),
    }
    if not any(v is not None for k, v in out.items() if k != "provider"):
        return None
    return out


def _link(event: dict) -> str | None:
    for link in event.get("links") or []:
        rels = link.get("rel") or []
        if "summary" in rels or "gamecast" in rels or "event" in rels:
            return link.get("href")
    links = event.get("links") or []
    return links[0].get("href") if links else None


def _pick_main_bout(event: dict) -> dict:
    """UFC events list every bout as a competition; the main event is the last one on the card."""
    comps = event.get("competitions") or []
    return comps[-1] if comps else {}


def parse_event(event: dict, league: League) -> dict | None:
    comp = _pick_main_bout(event) if league.kind == "event" else (event.get("competitions") or [{}])[0]
    competitors = comp.get("competitors") or []
    if len(competitors) < 2:
        return None

    home_c = next((c for c in competitors if c.get("homeAway") == "home"), competitors[0])
    away_c = next((c for c in competitors if c is not home_c), competitors[1])
    home, away = _side(home_c, league), _side(away_c, league)

    status = comp.get("status") or event.get("status") or {}
    stype = status.get("type") or {}
    venue = comp.get("venue") or {}
    addr = venue.get("address") or {}
    broadcasts, national = _broadcasts(comp)
    notes = [n.get("headline") for n in comp.get("notes") or [] if n.get("headline")]
    season_type = (event.get("season") or {}).get("type")

    date = comp.get("date") or event.get("date")
    if league.kind == "event":
        date = event.get("date") or date  # the card's start time, not the main event walkout

    return {
        "id": f"{league.key}-{event.get('id')}",
        "league": league.key,
        "kind": league.kind,
        "start": _iso(date),
        "name": event.get("name") or f"{away['name']} at {home['name']}",
        "eventName": event.get("name") if league.kind == "event" else None,
        "home": home,
        "away": away,
        "status": {
            "state": stype.get("state") or "pre",
            "detail": stype.get("shortDetail") or stype.get("detail") or "",
            "completed": bool(stype.get("completed")),
        },
        "venue": venue.get("fullName"),
        "city": ", ".join(x for x in (addr.get("city"), addr.get("state") or addr.get("country")) if x) or None,
        "neutral": bool(comp.get("neutralSite")),
        "conference": bool(comp.get("conferenceCompetition")),
        "broadcasts": broadcasts,
        "nationalTV": national,
        "odds": _odds(comp),
        "notes": notes,
        "seasonType": season_type,
        "link": _link(event),
    }


def _iso(value: str | None) -> str | None:
    if not value:
        return None
    v = value.replace("Z", "+00:00")
    try:
        dt = datetime.fromisoformat(v)
    except ValueError:
        try:
            dt = datetime.strptime(value, "%Y-%m-%dT%H:%MZ").replace(tzinfo=timezone.utc)
        except ValueError:
            return value
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def in_window(game: dict, now: datetime, lookback: timedelta, lookahead: timedelta) -> bool:
    if not game.get("start"):
        return False
    start = datetime.fromisoformat(game["start"].replace("Z", "+00:00"))
    if game["status"]["state"] == "in":
        return True
    return now - lookback <= start <= now + lookahead
