"""The product name lives in two places (site/brand.js for the site, pipeline/config.py for the pipeline)
plus static copies in site/index.html for crawlers. Fail loudly if they drift."""

import re
from pathlib import Path

from pipeline import config

ROOT = Path(__file__).resolve().parents[1]


def _brand_js(field):
    src = (ROOT / "site" / "brand.js").read_text()
    m = re.search(rf'{field}:\s*"([^"]+)"', src)
    assert m, f"BRAND.{field} not found in site/brand.js"
    return m.group(1)


def test_pipeline_brand_matches_site():
    assert config.BRAND_NAME == _brand_js("name")
    assert config.BRAND_TAGLINE == _brand_js("tagline")


def test_index_static_copies_use_brand():
    html = (ROOT / "site" / "index.html").read_text()
    name = _brand_js("name")
    title = re.search(r"<title>([^<]+)</title>", html).group(1)
    assert title.startswith(name)
    assert f'property="og:site_name" content="{name}"' in html
    assert f'property="og:title" content="{name}' in html
    for m in re.finditer(r"data-brand>([^<]*)<", html):
        assert m.group(1) == name


def test_user_agent_names_product():
    from pipeline.http import USER_AGENT

    assert USER_AGENT.startswith(f"{config.BRAND_NAME}/")


def test_index_prepaint_league_names_match_brand_js():
    """index.html primes a sport URL's hero before first paint with its own copy of the league names."""
    html = (ROOT / "site" / "index.html").read_text()
    src = (ROOT / "site" / "brand.js").read_text()
    m = re.search(r"var N = (\{[^}]+\});", html)
    assert m, "pre-paint league map not found in site/index.html"
    import json

    inline = json.loads(m.group(1))
    leagues = dict(re.findall(r'^\s*(\w+):\s*\{\s*label:\s*"[^"]+",\s*name:\s*"([^"]+)"', src, re.M))
    assert inline == leagues
