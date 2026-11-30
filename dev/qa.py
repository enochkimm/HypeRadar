"""QA pass over the site with sample data: a screenshot matrix plus automatic checks.

    python3 -m http.server -d site 8765 &
    python3 dev/qa.py http://localhost:8765/ OUT_DIR [--fake-images] [--full] [--live] [--only=all,nba] [--widths=1400,390]

For every view x width (1400, 820, 390) x scheme (light, dark) it saves OUT_DIR/<view>-<width>-<scheme>.png (the first
screen; add --full for whole pages) and reports:
  - horizontal overflow (document wider than the viewport)
  - console errors and uncaught exceptions
  - layout shift (CLS from PerformanceObserver, after load; flagged above 0.1, the Web Vitals "good" limit)
  - images without width/height, links with an empty or "#" href, and buttons/links without an accessible name
Views: all sports, three sport views, the game sheet (top game), the tune sheet and the style guide.
"""
import asyncio, json, pathlib, sys
from playwright.async_api import async_playwright

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from shot import prepare  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
CLS_INIT = """
window.__cls = 0;
new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; })
  .observe({ type: "layout-shift", buffered: true });
"""
AUDIT = """() => {
  const name = (el) => (el.getAttribute('aria-label') || el.textContent || el.title || '').trim()
    || [...el.querySelectorAll('img[alt],svg[aria-label]')].map(i => i.alt || i.getAttribute('aria-label')).join('').trim();
  const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  return {
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    cls: Math.round((window.__cls || 0) * 1000) / 1000,
    imgNoSize: [...document.images].filter(i => !i.getAttribute('width') || !i.getAttribute('height')).map(i => i.src.slice(0, 80)),
    badLinks: [...document.querySelectorAll('a')].filter(a => { const h = a.getAttribute('href'); return h === null || h === '' || h === '#'; }).map(a => a.outerHTML.slice(0, 100)),
    unnamed: [...document.querySelectorAll('button, a[href], [role=button]')].filter(visible).filter(el => !name(el)).map(el => el.outerHTML.slice(0, 120)),
  };
}"""


def data():
    return json.loads((ROOT / "site/data/hype.json").read_text())


def top_game():
    d = data()
    return max(d["games"], key=lambda g: g["hype"] if g["status"]["state"] != "post" else -1)["id"]


async def run(base, out, fake, only, widths, full, freeze):
    gid = top_game()
    views = {
        "all": ("", None), "nfl": ("#/nfl", None), "nba": ("#/nba", None), "ufc": ("#/ufc", None),
        "game": (f"#/g/{gid}", None), "tune": ("", ".hero-actions [data-open-tune]"), "styleguide": ("design.html", None),
    }
    problems = 0
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for view, (path, click) in views.items():
            if only and view not in only: continue
            for w in widths:
                for scheme in ("light", "dark"):
                    h = 844 if w < 500 else 1180 if w < 1000 else 900
                    ctx = await b.new_context(viewport={"width": w, "height": h}, color_scheme=scheme, reduced_motion="reduce")
                    pg = await ctx.new_page()
                    await prepare(pg, fake)
                    await pg.add_init_script(CLS_INIT)
                    if freeze: await pg.clock.set_fixed_time(freeze)
                    errs = []
                    pg.on("console", lambda m: m.type == "error" and "Failed to load resource" not in m.text and errs.append(m.text))
                    pg.on("pageerror", lambda e: errs.append(f"PAGEERROR {e}"))
                    url = base.rstrip("/") + "/" + (path if not path.startswith("#") else path)
                    await pg.goto(url, wait_until="networkidle")
                    if click: await pg.click(click)
                    await pg.wait_for_timeout(500)
                    a = await pg.evaluate(AUDIT)
                    name = f"{view}-{w}-{scheme}.png"
                    await pg.screenshot(path=str(pathlib.Path(out) / name), full_page=full)
                    issues = []
                    if a["overflow"] > 0: issues.append(f"overflow {a['overflow']}px")
                    if a["cls"] > 0.1: issues.append(f"CLS {a['cls']}")
                    if a["imgNoSize"]: issues.append(f"{len(a['imgNoSize'])} images without size: {a['imgNoSize'][:2]}")
                    if a["badLinks"] and view != "styleguide": issues.append(f"bad links: {a['badLinks'][:2]}")
                    if a["unnamed"]: issues.append(f"unnamed controls: {a['unnamed'][:2]}")
                    if errs: issues.append(f"console: {errs[:3]}")
                    problems += bool(issues)
                    print(f"{'FAIL' if issues else 'ok  '} {name:32} cls={a['cls']}" + ("".join(f"\n       - {i}" for i in issues)))
                    await ctx.close()
        await b.close()
    print(f"\n{problems} screenshot(s) with issues")
    return problems


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    opt = {a.split("=")[0]: (a.split("=", 1)[1] if "=" in a else True) for a in sys.argv[1:] if a.startswith("--")}
    out = pathlib.Path(args[1]); out.mkdir(parents=True, exist_ok=True)
    only = set(opt["--only"].split(",")) if "--only" in opt else None
    widths = [int(x) for x in opt.get("--widths", "1400,820,390").split(",")]
    # Clock frozen 90 minutes after the data was built (realistic freshness, deterministic shots); --live uses real time.
    from datetime import datetime, timedelta
    freeze = None if "--live" in opt else datetime.fromisoformat(data()["generatedAt"].replace("Z", "+00:00")) + timedelta(minutes=90)
    sys.exit(1 if asyncio.run(run(args[0], out, "--fake-images" in opt, only, widths, "--full" in opt, freeze)) else 0)
