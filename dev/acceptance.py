"""Acceptance check for the v4 visual rules, page by page and screen by screen.

    python3 -m http.server -d site 8765 &
    python3 dev/acceptance.py http://localhost:8765/

For each width (1440, 375) x theme (light, dark) it scrolls the page one screen at a time, then opens the
game sheet and the tune sheet, and on every screen checks:
  1. colour: every visible colour (text, background, border, SVG fill/stroke, shadows, ::before/::after) is a
     neutral grey/white/near-black, the warm off-white grounds, the one soft-blue button, or the hype heat
     scale on a heat element (hype numerals count: they take their heat from 76 up). Photos and team logos (<img>) are skipped.
  2. truncation: no team name is cut off with an ellipsis.
  3. pills: at most one pill-shaped element on screen besides the segmented controls.
Exits 1 if anything fails.
"""
import asyncio, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from shot import prepare  # noqa: E402
from playwright.async_api import async_playwright

SCAN = r"""() => {
  const out = { colours: [], truncated: [], pills: [] };
  const vh = innerHeight, vw = innerWidth;
  const ACCENT = ["207,220,234", "190,208,226", "46,59,74", "56,72,90"];
  const WARM = ["251,250,248", "243,242,239"];
  const HEAT = ".heat-bar, .heat-bar *, .hype-meter, .hype-meter *, .legend-dots, .legend-dots *, .meter, .meter *, .blip, .blip-halo, .live-dot, .live-ring, .heat-key, .heat-key *, .d-score, .score-ring, .live-badge, .radar .now, .hype > .num, .big-score > .num";
  const rgbs = (v) => [...String(v).matchAll(/rgba?\(([^)]+)\)/g)].map((m) => m[1].split(/[ ,/]+/).filter(Boolean).map(Number));
  const ok = (c, el) => {
    const [r, g, b, a = 1] = c;
    if (a === 0) return true;
    if (Math.max(r, g, b) - Math.min(r, g, b) <= 8) return true;                 // neutral
    const k = `${r},${g},${b}`;
    if (WARM.includes(k)) return true;
    if (ACCENT.includes(k) && el.closest(".btn-primary, .btn-soft, .skip")) return true;
    if (el.closest(HEAT)) return true;                                          // the heat scale
    if (el.closest(".state.is-error, .btn-danger, .freshness.is-error")) return true;
    return false;
  };
  const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw; };
  const props = ["color", "backgroundColor", "borderTopColor", "borderBottomColor", "fill", "stroke", "boxShadow", "outlineColor", "textDecorationColor", "backgroundImage"];
  const els = [...document.querySelectorAll("body *")].filter((el) => !el.closest("img, .news-thumb img, svg.wordmark-tile, script, style, [hidden], dialog:not([open])") && visible(el));
  for (const el of els) {
    for (const pseudo of [null, "::before", "::after"]) {
      const cs = getComputedStyle(el, pseudo);
      if (pseudo && (cs.content === "none" || cs.content === "normal")) continue;
      for (const p of props) {
        if (p === "outlineColor" && cs.outlineStyle === "none") continue;
        if (p === "textDecorationColor" && !cs.textDecorationLine.includes("underline")) continue;
        if ((p === "borderTopColor" && cs.borderTopWidth === "0px") || (p === "borderBottomColor" && cs.borderBottomWidth === "0px")) continue;
        if ((p === "fill" || p === "stroke") && !(el instanceof SVGElement)) continue;
        for (const c of rgbs(cs[p])) if (!ok(c, el)) out.colours.push(`${el.tagName.toLowerCase()}.${String(el.className.baseVal ?? el.className).split(" ")[0]}${pseudo || ""} ${p}=rgb(${c.slice(0, 3)})`);
      }
    }
  }
  for (const el of document.querySelectorAll(".nm, .team-name, .r-title, .d-team h2, .d-team h3")) {
    if (!visible(el)) continue;
    const cs = getComputedStyle(el);
    if (cs.textOverflow === "ellipsis" || el.scrollWidth > el.clientWidth + 1) out.truncated.push(el.textContent.trim());
  }
  for (const el of els) {
    if (el.closest(".segmented") || el.closest(".switch") || el.closest(".heat-bar, .meter")) continue;
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    const rad = parseFloat(cs.borderTopLeftRadius);
    const painted = cs.backgroundColor !== "rgba(0, 0, 0, 0)" || cs.boxShadow !== "none" || cs.borderTopWidth !== "0px";
    if (painted && r.height >= 20 && r.width > r.height * 1.4 && rad >= r.height / 2 - 0.5) out.pills.push(el.className || el.tagName);
  }
  return out;
}"""


async def check(pg, label, fails):
    res = await pg.evaluate(SCAN)
    uniq = lambda xs: sorted(set(map(str, xs)))
    if res["colours"]: fails.append(f"{label}: colour {uniq(res['colours'])[:6]}")
    if res["truncated"]: fails.append(f"{label}: truncated {uniq(res['truncated'])}")
    if len(res["pills"]) > 1: fails.append(f"{label}: {len(res['pills'])} pills {uniq(res['pills'])}")


async def main(url):
    fails = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w, h in ((1440, 900), (375, 812)):
            for scheme in ("light", "dark"):
                pg = await b.new_page(viewport={"width": w, "height": h}, color_scheme=scheme)
                await prepare(pg)
                await pg.goto(url, wait_until="networkidle"); await pg.wait_for_timeout(800)
                total = await pg.evaluate("document.documentElement.scrollHeight")
                y = 0
                while y < total:
                    await pg.evaluate(f"window.scrollTo(0,{y})"); await pg.wait_for_timeout(120)
                    await check(pg, f"{w} {scheme} y={y}", fails)
                    y += h
                await pg.evaluate("window.scrollTo(0,0)")
                await pg.click("#games .game-row .matchup"); await pg.wait_for_timeout(700)  # the top game is rundown row 1 now
                await check(pg, f"{w} {scheme} game sheet", fails)
                await pg.keyboard.press("Escape"); await pg.wait_for_timeout(400)
                await pg.click(".hero-meta [data-open-tune]"); await pg.wait_for_timeout(700)
                await check(pg, f"{w} {scheme} tune sheet", fails)
                await pg.close()
        await b.close()
    print("\n".join(fails) if fails else "acceptance: all screens pass")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1]))
