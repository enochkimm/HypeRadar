"""The hype model: five explainable signals, each scored 0–1, combined with tunable weights.

stakes     – postseason, finals, rivalries, title fights, conference games
quality    – how good both sides are (record, ranking)
closeness  – how even the matchup is (betting line, else records)
spotlight  – national TV, marquee networks, prime-time and holiday slots
buzz       – Wikipedia traffic to both teams + Google News coverage this week
"""

from __future__ import annotations

import math
import re
import unicodedata
from bisect import bisect_left
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from .config import LEAGUE_BY_KEY, LEAGUE_SPOTLIGHT, MARQUEE_NETWORKS, NATIONAL_NETWORKS, RIVALRIES, STAKES_TIERS, WEIGHTS

ET = ZoneInfo("America/New_York")


def clamp(x: float, lo: float = 0.0, hi: float = 1.0) -> float:
    return max(lo, min(hi, x))


def norm(s: str | None) -> str:
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode()
    return " ".join(s.lower().replace(".", "").split())


# ------------------------------------------------------------------ stakes

def team_tokens(side: dict) -> set[str]:
    return {norm(side.get(k)) for k in ("name", "short", "location", "nickname", "abbr") if side.get(k)}


def find_rivalry(game: dict) -> bool:
    group = LEAGUE_BY_KEY[game["league"]].group
    a, b = team_tokens(game["home"]), team_tokens(game["away"])
    for left, right in RIVALRIES.get(group, []):
        L = {norm(x) for x in left.split("|")}
        R = {norm(x) for x in right.split("|")}
        if (a & L and b & R) or (a & R and b & L):
            return True
    return False


def stakes_score(game: dict) -> tuple[float, list[str]]:
    s, why = 0.1, []
    notes = game.get("notes") or []
    text = " " + norm(" ".join(notes) + " " + (game.get("eventName") or ""))
    lg = LEAGUE_BY_KEY[game["league"]]
    tier = next(((bump, label) for bump, label, words in STAKES_TIERS if any(w in text for w in words)), None)
    if game.get("seasonType") == 3 and lg.group != "soccer":
        bump = max(0.55, tier[0] if tier else 0)
        s += bump
        why.append(notes[0] if notes else "Postseason game")
    elif tier:
        s += tier[0]
        if tier[0] >= 0.3 or not find_rivalry(game):
            why.append(notes[0] if notes else tier[1])
    if find_rivalry(game):
        s += 0.35
        why.append("Historic rivalry")
    if game["league"] == "ufc" and game.get("eventName"):
        if re.match(r"ufc \d+", norm(game["eventName"])):
            s += 0.35
            why.append("Numbered pay-per-view card")
    if game.get("conference") and LEAGUE_BY_KEY[game["league"]].college:
        s += 0.08
    return clamp(s), why


# ------------------------------------------------------------------ quality

def side_strength(side: dict, college: bool) -> float:
    rec = side.get("record") or {}
    gp, pct = rec.get("gp", 0), rec.get("pct", 0.5)
    shrunk = (pct * gp + 0.5 * 4) / (gp + 4)
    if college:
        rank_str = 1.0 - (side["rank"] - 1) * 0.015 if side.get("rank") else 0.0
        return max(shrunk * 0.85, rank_str)
    return shrunk


def quality_score(game: dict) -> tuple[float, list[str]]:
    college = LEAGUE_BY_KEY[game["league"]].college
    h, a = side_strength(game["home"], college), side_strength(game["away"], college)
    q = 0.55 * (h + a) / 2 + 0.45 * min(h, a)
    why = []
    hr, ar = game["home"].get("rank"), game["away"].get("rank")
    if hr and ar:
        why.append(f"Top-25 clash: #{ar} vs #{hr}")
    elif hr or ar:
        why.append(f"#{hr or ar} ranked team in action")
    recs = [game[k].get("record") or {} for k in ("away", "home")]
    if all(r.get("gp", 0) >= 4 and r.get("pct", 0) >= 0.62 for r in recs):
        why.append(f"Two winning sides ({recs[0]['summary']} vs {recs[1]['summary']})")
    return clamp((q - 0.4) / 0.4), why


# ------------------------------------------------------------------ closeness

def implied(ml: float) -> float:
    return 100 / (ml + 100) if ml > 0 else -ml / (-ml + 100)


def closeness_score(game: dict) -> tuple[float, list[str]]:
    odds = game.get("odds") or {}
    hml, aml = odds.get("homeML"), odds.get("awayML")
    if hml and aml:
        ph, pa = implied(hml), implied(aml)
        ph = ph / (ph + pa)
        c = 1 - abs(2 * ph - 1)
        why = ["Near coin-flip odds"] if c >= 0.8 else []
        return clamp(c), why
    spread = odds.get("spread")
    if spread is not None:
        c = math.exp(-abs(spread) / 8)
        why = [f"Tight line ({odds['details']})"] if c >= 0.75 and odds.get("details") else []
        return clamp(c), why
    recs = [game[k].get("record") or {} for k in ("home", "away")]
    if all(r.get("gp", 0) >= 3 for r in recs):
        diff = abs(recs[0]["pct"] - recs[1]["pct"])
        return clamp(1 - diff * 1.6) * 0.85 + 0.075, []
    return 0.55, []


# ------------------------------------------------------------------ spotlight

def thanksgiving(year: int) -> datetime.date:
    d = datetime(year, 11, 1).date()
    first_thu = d + timedelta(days=(3 - d.weekday()) % 7)
    return first_thu + timedelta(weeks=3)


def spotlight_score(game: dict) -> tuple[float, list[str]]:
    lg = LEAGUE_BY_KEY[game["league"]]
    nets = game.get("broadcasts") or []
    national_set = {n.upper() for n in NATIONAL_NETWORKS}
    marquee_set = {n.upper() for n in MARQUEE_NETWORKS}
    national = game.get("nationalTV") or any(n.upper() in national_set for n in nets)
    base = LEAGUE_SPOTLIGHT.get(lg.key, 0.12)
    s, why = (max(0.5, base) if national else base), []
    marquee = [n for n in nets if n.upper() in marquee_set]
    if marquee:
        s += 0.2
        why.append(f"National TV on {marquee[0]}")
    elif national and nets:
        why.append(f"National broadcast ({nets[0]})")
    if game.get("start"):
        local = datetime.fromisoformat(game["start"].replace("Z", "+00:00")).astimezone(ET)
        if lg.group != "soccer" and (local.hour >= 19 and (local.hour, local.minute) <= (23, 0)):
            s += 0.18
            why.append("Prime-time slot")
        if (local.month, local.day) in ((12, 25), (1, 1)) or local.date() == thanksgiving(local.year):
            s += 0.25
            why.append("Holiday showcase")
    if lg.kind == "event":
        s += 0.15
    return clamp(s), why


# ------------------------------------------------------------------ buzz (needs the whole pool)

def percentile(sorted_vals: list[float], v: float) -> float:
    if len(sorted_vals) < 2:
        return 0.5
    return bisect_left(sorted_vals, v) / (len(sorted_vals) - 1)


def wiki_week(game: dict) -> float:
    return sum(((game[k].get("wiki") or {}).get("week") or 0) for k in ("home", "away"))


def buzz_scores(games: list[dict]) -> None:
    wiki_vals = sorted(math.log10(1 + wiki_week(g)) for g in games)
    news_games = [g for g in games if g.get("news")]
    news_vals = sorted(math.log10(1 + g["news"]["count"]) for g in news_games)
    for g in games:
        w = percentile(wiki_vals, math.log10(1 + wiki_week(g)))
        why = []
        if g.get("news"):
            n = percentile(news_vals, math.log10(1 + g["news"]["count"]))
            b = 0.65 * w + 0.35 * n
            if g["news"]["count"] >= 20:
                why.append(f"{g['news']['count']}{'+' if g['news']['count'] >= 100 else ''} news stories this week")
        else:
            b = w
        surge = max(((g[k].get("wiki") or {}).get("surge") or 0) for k in ("home", "away"))
        if surge >= 1.6:
            b += 0.1
            who = max(("home", "away"), key=lambda k: ((g[k].get("wiki") or {}).get("surge") or 0))
            why.append(f"{g[who]['short']} searches up {surge:.1f}× on Wikipedia")
        elif w >= 0.9:
            why.append("Among the most-searched teams this week")
        g["signals"]["buzz"] = round(clamp(b), 3)
        g["_why"]["buzz"] = why


# ------------------------------------------------------------------ assembly

def score_base(game: dict) -> None:
    """Score everything that doesn't depend on the rest of the pool."""
    game["signals"], game["_why"] = {}, {}
    for key, fn in (("stakes", stakes_score), ("quality", quality_score),
                    ("closeness", closeness_score), ("spotlight", spotlight_score)):
        val, why = fn(game)
        game["signals"][key] = round(val, 3)
        game["_why"][key] = why
    game["signals"].setdefault("buzz", 0.5)


def combine(game: dict, weights: dict = WEIGHTS) -> float:
    total = sum(weights.values()) or 1
    return round(100 * sum(game["signals"][k] * w for k, w in weights.items()) / total, 1)


def finalize(games: list[dict]) -> None:
    buzz_scores(games)
    for g in games:
        g["hype"] = combine(g)
        # big-stakes notes ("SEC Championship", "Historic rivalry") lead; then by contribution
        contrib = sorted(WEIGHTS, key=lambda k: (k == "stakes" and g["signals"][k] >= 0.4, g["signals"][k] * WEIGHTS[k]),
                         reverse=True)
        g["reasons"] = [{"signal": k, "text": t} for k in contrib for t in g["_why"].get(k, [])][:5]
        del g["_why"]
