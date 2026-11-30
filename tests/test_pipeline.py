from pipeline import scoring
from pipeline.config import LEAGUE_BY_KEY
from pipeline.espn import parse_event, parse_record

NFL_EVENT = {
    "id": "401",
    "date": "2026-12-07T01:20Z",
    "name": "Buffalo Bills at Kansas City Chiefs",
    "season": {"type": 2},
    "links": [{"rel": ["summary", "desktop", "event"], "href": "https://www.espn.com/nfl/game/_/gameId/401"}],
    "competitions": [{
        "date": "2026-12-07T01:20Z",
        "neutralSite": False,
        "venue": {"fullName": "GEHA Field at Arrowhead Stadium", "address": {"city": "Kansas City", "state": "MO"}},
        "competitors": [
            {"homeAway": "home", "team": {"id": "12", "displayName": "Kansas City Chiefs", "shortDisplayName": "Chiefs",
                                          "abbreviation": "KC", "location": "Kansas City", "name": "Chiefs",
                                          "color": "e31837", "logo": "https://a.espncdn.com/kc.png"},
             "records": [{"type": "total", "summary": "10-2"}]},
            {"homeAway": "away", "team": {"id": "2", "displayName": "Buffalo Bills", "shortDisplayName": "Bills",
                                          "abbreviation": "BUF", "location": "Buffalo", "name": "Bills"},
             "records": [{"type": "total", "summary": "9-3"}]},
        ],
        "status": {"type": {"state": "pre", "completed": False, "shortDetail": "12/6 - 8:20 PM EST"}},
        "broadcasts": [{"market": "national", "names": ["NBC"]}],
        "odds": [{"details": "KC -1.5", "spread": -1.5, "overUnder": 47.5,
                  "homeTeamOdds": {"moneyLine": -125}, "awayTeamOdds": {"moneyLine": 105}}],
    }],
}

DULL_EVENT = {
    "id": "402",
    "date": "2026-12-07T18:00Z",
    "name": "Tennessee Titans at Carolina Panthers",
    "season": {"type": 2},
    "competitions": [{
        "competitors": [
            {"homeAway": "home", "team": {"displayName": "Carolina Panthers", "name": "Panthers"},
             "records": [{"summary": "2-10"}]},
            {"homeAway": "away", "team": {"displayName": "Tennessee Titans", "name": "Titans"},
             "records": [{"summary": "3-9"}]},
        ],
        "status": {"type": {"state": "pre"}},
        "broadcasts": [{"market": "home", "names": ["FOX"]}],
        "odds": [{"details": "CAR -9.5", "spread": -9.5}],
    }],
}


def test_parse_record_variants():
    assert parse_record("10-2", "nfl")["pct"] == round(10 / 12, 4)
    soccer = parse_record("8-3-2", "soccer")  # W-D-L
    assert soccer["gp"] == 13 and soccer["pct"] == round(27 / 39, 4)
    assert parse_record("12-5-3", "nhl")["pct"] == round(13.5 / 20, 4)
    assert parse_record(None, "nfl") is None


def test_parse_event_fields():
    g = parse_event(NFL_EVENT, LEAGUE_BY_KEY["nfl"])
    assert g["id"] == "nfl-401"
    assert g["home"]["name"] == "Kansas City Chiefs" and g["away"]["abbr"] == "BUF"
    assert g["home"]["color"] == "#e31837"
    assert g["nationalTV"] and g["broadcasts"] == ["NBC"]
    assert g["odds"]["homeML"] == -125 and g["odds"]["spread"] == -1.5
    assert g["start"] == "2026-12-07T01:20:00Z"
    assert g["city"] == "Kansas City, MO"


def test_rivalry_and_ranking():
    big = parse_event(NFL_EVENT, LEAGUE_BY_KEY["nfl"])
    dull = parse_event(DULL_EVENT, LEAGUE_BY_KEY["nfl"])
    assert scoring.find_rivalry(big)
    assert not scoring.find_rivalry(dull)
    games = [big, dull]
    for g in games:
        scoring.score_base(g)
    scoring.finalize(games)
    assert big["hype"] > dull["hype"] + 25
    texts = [r["text"] for r in big["reasons"]]
    assert "Historic rivalry" in texts
    assert any("NBC" in t for t in texts)
    assert all(0 <= v <= 1 for v in big["signals"].values())


def test_closeness_prefers_moneyline():
    even = {"odds": {"homeML": -110, "awayML": -110}, "home": {}, "away": {}}
    lopsided = {"odds": {"homeML": -600, "awayML": 450}, "home": {}, "away": {}}
    assert scoring.closeness_score(even)[0] > 0.95
    assert scoring.closeness_score(lopsided)[0] < 0.35


def test_soccer_alias_rivalry():
    g = {"league": "laliga",
         "home": {"name": "Real Madrid", "short": "Real Madrid"},
         "away": {"name": "Atlético Madrid", "short": "Atlético"}}
    assert scoring.find_rivalry(g)
    g2 = {"league": "cfb", "home": {"name": "Michigan State Spartans", "location": "Michigan State"},
          "away": {"name": "Ohio State Buckeyes", "location": "Ohio State"}}
    assert not scoring.find_rivalry(g2)


def test_null_odds_entry_and_network_case():
    import copy
    ev = copy.deepcopy(DULL_EVENT)
    ev["competitions"][0]["odds"] = [None]
    ev["competitions"][0]["broadcasts"] = [{"market": "national", "names": ["Fox"]}]
    g = parse_event(ev, LEAGUE_BY_KEY["nfl"])
    assert g["odds"] is None
    _, why = scoring.spotlight_score(g)
    assert "National TV on Fox" in why
