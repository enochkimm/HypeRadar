// Writes the site's site/tokens.css from tokens.mjs (the same source as the design system's tokens.json).
// Colours are written once as light-dark(light, dark) so the theme follows color-scheme.
import fs from "node:fs";
import { COLORS, LEAGUE_COLORS, FAMILIES, OTHER, SPACING, RADIUS, SHADOWS } from "./tokens.mjs";

const OUT = process.argv[2] || new URL("../../site/tokens.css", import.meta.url).pathname;
const rgbish = (c) => c.replace(/rgba\((\d+), (\d+), (\d+), ([\d.]+)\)/g, (_, r, g, b, a) => `rgb(${r} ${g} ${b} / ${+a})`);
const ld = (l, d) => (l === d ? rgbish(l) : `light-dark(${rgbish(l)}, ${rgbish(d)})`);
// pair two shadow lists part by part; colours that differ become light-dark()
function shadowLD(l, d) {
  const split = (s) => s.split(/,(?![^(]*\))/).map((x) => x.trim());
  const L = split(l), D = split(d);
  if (L.length !== D.length) throw new Error("shadow parts differ: " + l);
  return L.map((p, i) => {
    const cl = p.match(/rgba?\([^)]*\)/)[0], cd = D[i].match(/rgba?\([^)]*\)/)[0];
    return p.replace(cl, cl === cd ? rgbish(cl) : `light-dark(${rgbish(cl)}, ${rgbish(cd)})`);
  }).join(", ");
}
const leagues = Object.entries(LEAGUE_COLORS).flatMap(([k, [al, ad, tl, td]]) => [[`lg-${k}`, al, ad], [`lg-${k}-tint`, tl, td]]);
const lines = [];
const sec = (t) => lines.push("", `  /* ---------------------------------------------------------------- ${t} */`);

lines.push(`/* ==========================================================================
   Circled design tokens, v3.2. GENERATED from the design system (tokens.json):
   edit the design system, then regenerate; don't hand-edit values here.
   Every colour is light-dark(<light>, <dark>), so the theme follows color-scheme:
   the OS by default, <html data-theme="light|dark"> to force one.
   ========================================================================== */

:root {
  color-scheme: light dark;`);
sec("colour (surfaces, ink, brand, accent, status, fills, materials, heat, signals, radar)");
for (const [n, l, d] of COLORS) lines.push(`  --${n}: ${ld(l, d)};`);
sec("sport identity");
for (const [n, l, d] of leagues) lines.push(`  --${n}: ${ld(l, d)};`);
lines.push(`  --heat-gradient: linear-gradient(90deg, var(--heat-0), var(--heat-1) 54.5%, var(--heat-2) 55%, var(--heat-3) 76%, var(--heat-4) 90%);`);
lines.push(`  --radar-shadow: drop-shadow(0 28px 56px light-dark(rgb(0 0 0 / .14), rgb(0 0 0 / .6))) drop-shadow(0 2px 6px light-dark(rgb(0 0 0 / .07), rgb(0 0 0 / .4)));`);
sec("elevation");
for (const [n, l, d] of SHADOWS) lines.push(`  --${n}: ${shadowLD(l, d)};`);
sec("type");
for (const [k, v] of Object.entries(FAMILIES)) lines.push(`  --font-${k}: ${v};`);
for (const t of OTHER.typescale.tokens) lines.push(`  --${t.name}: ${t.value};`);
for (const t of OTHER.numeral.tokens) lines.push(`  --${t.name}: ${t.value};`);
sec("space, layout, radii");
for (const [n, v] of [...SPACING, ...RADIUS]) lines.push(`  --${n}: ${v};`);
for (const t of OTHER.layout.tokens) lines.push(`  --${t.name}: ${t.value};`);
sec("motion, blur, layers");
for (const fam of ["duration", "easing", "blur", "zIndex"]) for (const t of OTHER[fam].tokens) lines.push(`  --${t.name}: ${t.value};`);
lines.push(`  /* breakpoints (reference values; use the px numbers in media queries): sm 480, md 768, lg 1024, xl 1280 */`);
lines.push(`  --bp-sm: 480px;\n  --bp-md: 768px;\n  --bp-lg: 1024px;\n  --bp-xl: 1280px;`);
lines.push(`}

[data-theme="light"] { color-scheme: light; }
[data-theme="dark"]  { color-scheme: dark; }

@media (prefers-reduced-motion: reduce) {
  :root { --motion-distance: 0; --press-scale: 1; --dur-base: 150ms; --dur-slow: 150ms; --dur-spring: 150ms; --ease-spring: ease; --ease-spring-bouncy: ease; }
}
@media (prefers-reduced-transparency: reduce) {
  :root { --material-thin: var(--material-solid); --material-regular: var(--material-solid); --material-thick: var(--material-solid); --blur-thin: none; --blur-regular: none; --blur-thick: none; }
}
@media (prefers-contrast: more) {
  :root { --color-ink-2: var(--color-ink); --color-ink-3: light-dark(#48484C, #C7C7CC); --color-separator: var(--color-separator-strong); }
}

/* fallback: browsers without light-dark() get the light theme */
@supports not (color: light-dark(#000, #fff)) {
  :root {
    color-scheme: light;`);
for (const [n, l] of [...COLORS, ...leagues]) lines.push(`    --${n}: ${rgbish(l)};`);
for (const [n, l] of SHADOWS) lines.push(`    --${n}: ${rgbish(l)};`);
lines.push(`    --radar-shadow: drop-shadow(0 28px 56px rgb(0 0 0 / .14)) drop-shadow(0 2px 6px rgb(0 0 0 / .07));
  }
}
`);
fs.writeFileSync(OUT, lines.join("\n"));
console.log("wrote", OUT, lines.length, "lines");
