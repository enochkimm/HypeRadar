// Brand + sport identity: the one place to change the product name.
// Working name chosen in Run 1 of the v3 redesign (see docs/NAMING.md). The owner
// decides the final name; changing BRAND.name here renames every element that has
// a [data-brand] attribute (see applyBrand) and the style guide.

export const BRAND = {
  name: "Circled",
  tagline: "The games worth circling.",
  description: "The biggest games coming up across 13 leagues, ranked by hype and explained.",
  repo: "https://github.com/enochkimm/HypeRadar",
};

// Fill [data-brand] / [data-brand-tagline] nodes and keep the <title> prefix in sync.
// Elements opt in, so pages that haven't been marked up yet are untouched.
export function applyBrand(root = document) {
  for (const el of root.querySelectorAll("[data-brand]")) el.textContent = BRAND.name;
  for (const el of root.querySelectorAll("[data-brand-tagline]")) el.textContent = BRAND.tagline;
  for (const el of root.querySelectorAll("[data-brand-label]")) el.setAttribute("aria-label", `${BRAND.name} home`);
}

// Mirrors the breakpoint tokens in tokens.css (custom properties can't be used in @media).
export const BREAKPOINTS = { sm: 480, md: 768, lg: 1024, xl: 1280 };

// Sport identity. Keys match pipeline/config.py LEAGUES. Colours live in tokens.css as
// --lg-<key> and --lg-<key>-tint. Glyphs are original 20×20 line drawings
// (stroke: currentColor, stroke-width 1.6, round caps/joins, no fill unless noted):
// generic sport objects, never league marks.
export const LEAGUES = {
  nfl:    { label: "NFL",   name: "NFL",              sport: "football",   glyph: "M4.2 15.8c-1-3.6.2-7.6 3-10.4s6.8-4 10.4-3c1 3.6-.2 7.6-3 10.4s-6.8 4-10.4 3zM8 12l4-4M8.3 10.3l1.4 1.4M9.3 9.3l1.4 1.4M10.3 8.3l1.4 1.4" },
  cfb:    { label: "CFB",   name: "College Football", sport: "football",   glyph: "M10 18v-7M4.5 11h11M4.5 11V2.5M15.5 11V2.5" },
  nba:    { label: "NBA",   name: "NBA",              sport: "basketball", glyph: "M10 2.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 1 0 0-15zM10 2.5v15M2.5 10h15M4.7 4.7c2.9 2.9 2.9 7.7 0 10.6M15.3 4.7c-2.9 2.9-2.9 7.7 0 10.6" },
  wnba:   { label: "WNBA",  name: "WNBA",             sport: "basketball", glyph: "M6.5 2.5h7v3.5M3.5 7.5h13M5 7.5l1.6 9M15 7.5l-1.6 9M8.4 7.5l.5 9M11.6 7.5l-.5 9M5.6 11h8.8M6.2 14h7.6" },
  mcbb:   { label: "NCAAB", name: "College Hoops",    sport: "basketball", glyph: "M2 4h4v8H2M6 8h2M18 4h-4v8h4M14 8h-2M10 6.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 1 0 0-2.8zM10 12v4.5M7.5 16.5h5" },
  nhl:    { label: "NHL",   name: "NHL",              sport: "hockey",     glyph: "M7 2.5l5.2 11.6c.2.5.7.9 1.2.9H17.5M2.5 15.6c0-.8 1.3-1.4 3-1.4s3 .6 3 1.4-1.3 1.4-3 1.4-3-.6-3-1.4zM2.5 15.6v1.2c0 .8 1.3 1.4 3 1.4s3-.6 3-1.4v-1.2" },
  mlb:    { label: "MLB",   name: "MLB",              sport: "baseball",   glyph: "M10 2.8l7.2 7.2-7.2 7.2-7.2-7.2zM10 8.7a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 1 0 0-2.6z" },
  epl:    { label: "EPL",   name: "Premier League",   sport: "soccer",     glyph: "M10 2.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 1 0 0-15zM10 6.8l3 2.2-1.1 3.6H8.1L7 9zM10 6.8V2.5M13 9l4.2-1.3M11.9 12.6l2.6 3.5M8.1 12.6l-2.6 3.5M7 9L2.8 7.7" },
  ucl:    { label: "UCL",   name: "Champions League", sport: "soccer",     glyph: "M10 2.8l2.1 4.6 5 .5-3.8 3.4 1.1 4.9L10 13.7l-4.4 2.5 1.1-4.9-3.8-3.4 5-.5z" },
  laliga: { label: "LIGA",  name: "LaLiga",           sport: "soccer",     glyph: "M10 6.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 1 0 0-7zM10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4" },
  seriea: { label: "SERIE", name: "Serie A",          sport: "soccer",     glyph: "M10 2.5l6 2.2v4.8c0 4-2.6 6.8-6 8-3.4-1.2-6-4-6-8V4.7zM10 2.5v15" },
  mls:    { label: "MLS",   name: "MLS",              sport: "soccer",     glyph: "M3 15V5h14v10M3 8.3h14M3 11.6h14M7.7 5v10M12.3 5v10M1.5 15h17" },
  ufc:    { label: "UFC",   name: "UFC",              sport: "mma",        glyph: "M7 2.5h6l4.5 4.5v6L13 17.5H7L2.5 13V7zM8.3 6h3.4L14 8.3v3.4L11.7 14H8.3L6 11.7V8.3z" },
};

// Inline SVG for a league glyph. Size in px; colour comes from `currentColor`.
export function leagueGlyph(key, size = 20, title = "") {
  const lg = LEAGUES[key];
  if (!lg) return "";
  const t = title ? `<title>${title}</title>` : "";
  const aria = title ? `role="img" aria-label="${title}"` : `aria-hidden="true"`;
  return `<svg class="glyph" viewBox="0 0 20 20" width="${size}" height="${size}" ${aria} fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${t}<path d="${lg.glyph}"/></svg>`;
}

// Heat step for a hype score (matches --heat-0…4 and app.js heat()).
export function heatStep(score) {
  return score >= 90 ? 4 : score >= 76 ? 3 : score >= 55 ? 2 : score >= 35 ? 1 : 0;
}
