import json
from pathlib import Path

from pipeline import news
from pipeline.config import LEAGUE_BY_KEY

FIXTURE = json.loads((Path(__file__).parent / "fixtures" / "espn_news_nfl.json").read_text())


def test_parse_feed_normalises_articles():
    arts = news.parse_feed(FIXTURE, "nfl")
    # orphan (no link), blank headline, duplicate and non-object items are dropped
    assert [a["id"] for a in arts] == ["47100002", "47100001", "47100003"]  # newest first

    lead = arts[1]
    assert lead["league"] == "nfl"
    assert lead["headline"] == "Chiefs hold off Bills in AFC showdown"  # tags stripped
    assert lead["description"].startswith("Patrick Mahomes threw three touchdowns")
    assert lead["published"] == "2026-11-30T14:55:00Z"
    assert lead["type"] == "HeadlineNews"
    assert lead["url"] == "https://www.espn.com/nfl/story/_/id/47100001/chiefs-hold-off-bills"
    assert lead["image"] == {"url": "https://a.espncdn.com/photo/2026/1130/r1_1296x729_16-9.jpg",
                             "w": 576, "h": 324, "alt": "Patrick Mahomes celebrates"}
    assert lead["teams"] == [{"id": "12", "name": "Kansas City Chiefs"}, {"id": "2", "name": "Buffalo Bills"}]
    assert lead["athletes"] == [{"id": "3139477", "name": "Patrick Mahomes"}]
    assert "premium" not in lead
    assert "body" not in lead and "story" not in lead  # never article bodies


def test_parse_feed_media_and_sparse_items():
    arts = {a["id"]: a for a in news.parse_feed(FIXTURE, "nfl")}
    video = arts["47100002"]
    assert video["type"] == "Video"
    assert video["premium"] is True
    assert video["url"].startswith("https://")  # upgraded from http
    assert video["published"] == "2026-11-30T16:10:00Z"  # minute-precision date normalised
    assert video["image"]["w"] == 1280 and "alt" not in video["image"]

    bare = arts["47100003"]
    assert bare["description"] == ""
    assert "image" not in bare and "teams" not in bare and "athletes" not in bare


def test_long_description_is_clipped():
    raw = {"headline": "H", "links": {"web": {"href": "https://x.test/a"}}, "id": 1, "description": "word " * 200}
    art = news.parse_article(raw, "nba")
    assert len(art["description"]) <= news.DESCRIPTION_MAX
    assert art["description"].endswith("…")


def test_merge_dedupes_across_leagues_and_keeps_tags():
    a = {"id": "1", "league": "nfl", "headline": "x"}
    b = {"id": "2", "league": "nfl", "headline": "y"}
    a_again = {"id": "1", "league": "cfb", "headline": "x"}
    c = {"id": "3", "league": "cfb", "headline": "z"}
    leagues = news.merge([("nfl", True, [a, b]), ("cfb", True, [a_again, c]), ("ufc", False, [])])
    assert [x["id"] for x in leagues["nfl"]["articles"]] == ["1", "2"]
    assert [x["id"] for x in leagues["cfb"]["articles"]] == ["3"]
    assert leagues["nfl"]["articles"][0]["also"] == ["cfb"]
    assert leagues["ufc"] == {"ok": False, "articles": []}


def test_one_failing_league_does_not_break_the_build(tmp_path):
    def fetch(lg):  # nba "fails" (fetch_league_news returns (False, []) on any error), ufc is empty
        return {"nfl": (True, news.parse_feed(FIXTURE, "nfl")), "nba": (False, [])}.get(lg.key, (True, []))

    out = tmp_path / "news.json"
    payload = news.build_news(["nfl", "nba", "ufc"], out, fetch=fetch)
    on_disk = json.loads(out.read_text())
    assert on_disk == payload
    assert payload["generatedAt"].endswith("Z")
    assert len(payload["leagues"]["nfl"]["articles"]) == 3
    assert payload["leagues"]["nba"] == {"ok": False, "articles": []}
    assert payload["leagues"]["ufc"] == {"ok": True, "articles": []}


def test_fetch_league_news_swallows_errors(monkeypatch):
    def boom(*a, **k):
        raise ConnectionError("blocked")
    monkeypatch.setattr(news, "get_json", boom)
    assert news.fetch_league_news(LEAGUE_BY_KEY["epl"]) == (False, [])


def test_fetch_league_news_builds_url(monkeypatch):
    seen = {}

    def fake(url, params=None, timeout=20):
        seen["url"], seen["params"] = url, params
        return FIXTURE
    monkeypatch.setattr(news, "get_json", fake)
    ok, arts = news.fetch_league_news(LEAGUE_BY_KEY["ucl"])
    assert ok and len(arts) == 3 and all(a["league"] == "ucl" for a in arts)
    assert seen["url"] == "https://site.api.espn.com/apis/site/v2/sports/soccer/uefa.champions/news"
    assert seen["params"] == {"limit": "30"}


def test_alt_text_is_cleaned():
    assert news._alt("Kyle Juszczyk [600x600]") == "Kyle Juszczyk"
    assert news._alt("espn.applewatch.awayhome.1") == ""
    assert news._alt(None) == ""
    assert len(news._alt("word " * 80)) <= news.ALT_MAX


def test_merge_caps_each_league():
    arts = [{"id": str(i), "league": "nba"} for i in range(40)]
    assert len(news.merge([("nba", True, arts)], keep=24)["nba"]["articles"]) == 24
