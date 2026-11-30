"""Check WCAG contrast for the colour pairs the design system relies on.

Reads site/tokens.css, resolves every `light-dark(a, b)` token for both themes
(translucent fills are composited over their surface), and fails if any pair
is below its threshold. Run: python3 dev/contrast.py
"""
import re
import sys
import pathlib

CSS = (pathlib.Path(__file__).resolve().parent.parent / "site" / "tokens.css").read_text()
ROOT = CSS.split("[data-theme=")[0]  # only the main :root block


def split_args(s):
    depth, cur, out = 0, "", []
    for ch in s:
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth -= 1
        if ch == "," and depth == 0:
            out.append(cur.strip()); cur = ""
        else:
            cur += ch
    out.append(cur.strip())
    return out


def parse_color(v):
    v = v.strip()
    if v.startswith("#"):
        h = v[1:]
        return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (1.0,)
    m = re.match(r"rgb\((\d+)\s+(\d+)\s+(\d+)\s*/\s*([\d.]+)\)", v)
    if m:
        return (int(m[1]), int(m[2]), int(m[3]), float(m[4]))
    raise ValueError(v)


TOKENS = {"light": {}, "dark": {}}
for name, val in re.findall(r"(--[\w-]+):\s*([^;]+);", ROOT):
    val = val.strip()
    if val.startswith("light-dark("):
        a, b = split_args(val[len("light-dark("):-1])
        try:
            TOKENS["light"][name], TOKENS["dark"][name] = parse_color(a), parse_color(b)
        except ValueError:
            pass
    else:
        try:
            c = parse_color(val)
            TOKENS["light"][name] = TOKENS["dark"][name] = c
        except ValueError:
            pass


def over(fg, bg):
    a = fg[3]
    return tuple(round(fg[i] * a + bg[i] * (1 - a)) for i in range(3)) + (1.0,)


def lum(c):
    def f(v):
        v /= 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = (f(x) for x in c[:3])
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


SURFACES = ["--color-bg", "--color-bg-grouped", "--color-elevated", "--color-elevated-2"]
LEAGUES = ["nfl", "cfb", "nba", "wnba", "mcbb", "nhl", "mlb", "epl", "ucl", "laliga", "seriea", "mls", "ufc"]

CHECKS = []  # (fg, bg, minimum, note)
for s in SURFACES:
    CHECKS += [("--color-ink", s, 7, "primary text"), ("--color-ink-2", s, 7, "secondary text"),
               ("--color-ink-3", s, 4.5, "tertiary text"), ("--color-accent", s, 4.5, "links"),
               ("--color-live", s, 4.5, "live label"), ("--color-danger", s, 4.5, "error text"),
               ("--color-focus", s, 3, "focus ring (non-text)"), ("--color-separator-strong", s, 1.4, "control border")]
    CHECKS += [(f"--lg-{k}", s, 4.5, "league label") for k in LEAGUES]
    CHECKS += [(f"--signal-{k}", s, 3, "signal dot/bar (non-text)") for k in ("stakes", "quality", "closeness", "spotlight", "buzz")]
CHECKS += [(f"--lg-{k}", f"--lg-{k}-tint", 4.5, "league label on its badge") for k in LEAGUES]
CHECKS += [("--color-on-accent", "--color-accent-fill", 4.5, "primary button"),
           ("--color-on-accent", "--color-accent-fill-hover", 4.5, "primary button hover"),
           ("--color-on-brand", "--color-brand", 7, "hero card text"),
           ("--color-on-brand-2", "--color-brand", 4.5, "hero card secondary"),
           ("--color-signal", "--color-brand", 4.5, "yellow score on brand"),
           ("--color-on-signal", "--color-signal", 7, "ink on yellow"),
           ("--color-accent", "--color-accent-tint", 4.5, "accent text on tint"),
           ("--color-danger", "--color-danger-tint", 4.5, "error text on tint"),
           ("--color-ink", "--material-regular", 7, "text on nav material (over bg)"),
           ("--color-ink-2", "--color-fill-2", 4.5, "chip text on fill (over bg)")]


def resolve(theme, name, base=None):
    c = TOKENS[theme].get(name)
    if c is None:
        return None
    if c[3] < 1:
        c = over(c, base or TOKENS[theme]["--color-bg"])
    return c


fails = 0
for theme in ("light", "dark"):
    print(f"\n== {theme}")
    for fg, bg, minimum, note in CHECKS:
        if bg is None:
            continue
        b = resolve(theme, bg)
        f = resolve(theme, fg, b)
        if f is None or b is None:
            print(f"  ?? missing {fg} or {bg}")
            fails += 1
            continue
        r = ratio(f, b)
        ok = r >= minimum
        fails += not ok
        if not ok or "-v" in sys.argv:
            print(f"  {'OK ' if ok else 'BAD'} {r:5.2f} (min {minimum})  {fg} on {bg}  [{note}]")
print(f"\n{len(CHECKS) * 2} checks, {fails} failing")
sys.exit(1 if fails else 0)
