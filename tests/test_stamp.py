import importlib.util, pathlib, re

spec = importlib.util.spec_from_file_location("stamp", pathlib.Path(__file__).parent.parent / "dev" / "stamp.py")
stamp = importlib.util.module_from_spec(spec); spec.loader.exec_module(stamp)
SITE = pathlib.Path(__file__).parent.parent / "site"


def test_html_and_imports_get_one_version():
    html = stamp.stamp((SITE / "index.html").read_text(), "abc1234", html=True)
    for f in ("tokens.css", "components.css", "styles.css", "app.js", "brand.js", "util.js", "radar.js", "news.js"):
        assert f"{f}?v=abc1234" in html
    assert "https://" not in "".join(re.findall(r'(?:href|src)="[^"]*\?v=', html))  # only local files
    js = stamp.stamp((SITE / "app.js").read_text(), "abc1234", html=False)
    assert 'from "./brand.js?v=abc1234"' in js and 'from "./brand.js"' not in js


def test_stamping_twice_is_not_needed_for_unrelated_text():
    assert stamp.stamp('<a href="#rundown">x</a> <img src="favicon.svg">', "v1", html=True) == '<a href="#rundown">x</a> <img src="favicon.svg">'
