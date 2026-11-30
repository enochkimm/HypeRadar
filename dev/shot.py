import sys, asyncio, pathlib, hashlib
from playwright.async_api import async_playwright
import os
F = pathlib.Path(os.environ.get("FONT_DIR", "~/fonts")).expanduser()   # local fontsource packages (see dev/README.md)
# fontsource packages from `npm pack`, extracted anywhere under F (with or without the tarball's package/ folder)
_font = lambda name: next(F.rglob(name), F / name)
INTER = _font("inter-latin-opsz-normal.woff2")
SERIF = _font("instrument-serif-latin-400-italic.woff2")   # npm pack @fontsource/instrument-serif
CSS = ("@font-face{font-family:'Inter';src:url(/__f/inter.woff2) format('woff2');font-weight:100 900}"
       "@font-face{font-family:'Instrument Serif';font-style:italic;src:url(/__f/serif.woff2) format('woff2');font-weight:400}")

async def prepare(pg, fake_images=False):
    """Serve local fonts, stand in for (or block) ESPN images and block ESPN's API, as the sandbox can't reach them."""
    async def fonts(route):
        u = route.request.url
        if "/__f/" not in u: return await route.fulfill(body=CSS, content_type="text/css")
        name = u.rsplit("/", 1)[-1]
        path = INTER if name == "inter.woff2" else SERIF
        await route.fulfill(body=path.read_bytes(), content_type="font/woff2")
    await pg.route("**/fonts.googleapis.com/**", fonts)
    await pg.route("**/__f/**", fonts)
    await pg.route("**/fonts.gstatic.com/**", lambda r: r.abort())
    # ESPN images are blocked in the sandbox. fake_images serves a stand-in "photo" (an SVG gradient seeded
    # by the URL) so news layouts can be checked with images; without it they abort and show the glyph placeholder.
    async def fake_img(route):
        if not fake_images or route.request.resource_type != "image": return await route.abort()
        h = hashlib.md5(route.request.url.encode()).digest()
        c1, c2, c3 = (f"hsl({h[i] * 360 // 255} {35 + h[i + 1] % 30}% {28 + h[i + 2] % 30}%)" for i in (0, 3, 6))
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90" width="1280" height="720" preserveAspectRatio="xMidYMid slice">'
               f'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>'
               f'<radialGradient id="r" cx=".3" cy=".35" r=".6"><stop offset="0" stop-color="{c3}" stop-opacity=".9"/><stop offset="1" stop-color="{c3}" stop-opacity="0"/></radialGradient></defs>'
               f'<rect width="160" height="90" fill="url(#g)"/><rect width="160" height="90" fill="url(#r)"/>'
               f'<ellipse cx="{60 + h[9] % 50}" cy="72" rx="{18 + h[10] % 14}" ry="44" fill="#000" opacity=".22"/></svg>')
        await route.fulfill(body=svg, content_type="image/svg+xml")
    for host in ("a.espncdn.com", "s.espncdn.com", "espnmedia-cdn.akamaized.net"):
        await pg.route(f"**/{host}/**", fake_img)
    await pg.route("**/site.api.espn.com/**", lambda r: r.abort())


async def main(url, out, w, h, actions):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width": w, "height": h}, device_scale_factor=2 if "--dpr2" in sys.argv else 1)
        await prepare(pg, "--fake-images" in sys.argv)
        freeze = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--freeze=")), None)
        if freeze: await pg.clock.set_fixed_time(freeze)  # e.g. --freeze=2026-11-30T02:30:00Z for stable "Updated…" text
        logs = []
        pg.on("console", lambda m: logs.append(f"{m.type}: {m.text}"))
        pg.on("pageerror", lambda e: logs.append(f"PAGEERROR: {e}"))
        await pg.goto(url, wait_until="networkidle")
        if "--motion" not in sys.argv: await pg.emulate_media(reduced_motion="reduce")
        for a in actions:
            if a.startswith("click:"): await pg.click(a[6:])
            elif a.startswith("wait:"): await pg.wait_for_timeout(int(a[5:]))
            elif a.startswith("eval:"): await pg.evaluate(a[5:])
            elif a.startswith("scheme:"): await pg.emulate_media(color_scheme=a[7:])
            elif a.startswith("scroll:"): await pg.evaluate(f"document.querySelector('{a[7:]}').scrollIntoView()")
        await pg.wait_for_timeout(400)
        full = "--full" in sys.argv
        await pg.screenshot(path=out, full_page=full)
        for l in logs:
            if "ERR_FAILED" not in l and "Failed to load resource" not in l: print(l)
        await b.close()

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a not in ("--full", "--dpr2", "--motion", "--fake-images") and not a.startswith("--freeze=")]
    asyncio.run(main(args[0], args[1], int(args[2]), int(args[3]), args[4:]))
