# Redesign handoff log

Each scheduled run appends a section here: what it finished, what's left, decisions made, and anything the next
run must know. Read this first; write to it last (and commit it with your work).

## Run 0 (setup, Nov 29 2026)
- Branch `v3-redesign` created from `main` (v2 site live-ready; Pages needs the owner to set Source = GitHub Actions).
- Plan: Run 1 design system + new name, Run 2 apply it across the site, Run 3 live news per sport,
  Run 4 cleanup, QA, merge to `main`.
- The owner's reference video (https://www.youtube.com/watch?v=T96O8dTzi2Q) was rate-limited and couldn't be read at setup.

## Run 1 (design system + name, Nov 30 2026)

### Done
- `site/tokens.css`: every token as a custom property, light and dark in one place via `light-dark()`, following
  `prefers-color-scheme`. `data-theme="light|dark"` on any element forces a theme for that subtree. Covers colour
  roles (surfaces, ink 1–4, brand, signal, accent, status, fills, separators), the heat ramp (unchanged values), the
  five score-signal colours, 13 league accents + tints, materials and blur recipes, shadows, type scale (size,
  leading, tracking, weight per role), numerals, 4/8 spacing, radii, motion (durations, cubic-beziers, spring
  `linear()` curves), z-layers and breakpoints. Handles reduced motion, reduced transparency and `prefers-contrast:
  more`. Browsers without `light-dark()` get the light theme from an `@supports` fallback.
- `site/components.css`: buttons, icon buttons, chips (generic and league), league badge, reason pills, live badge,
  heat meter and dot, team monogram, segmented control (sliding spring thumb), search field, switch, game row,
  game card (conic heat ring), hero top-pick card, sheet (bottom sheet below 768px), frosted nav + sport switcher,
  toast, empty and error states, news card (+ compact) and radar styling hooks.
- `site/brand.js`: `BRAND` (name, tagline), `applyBrand()`, `LEAGUES` (label, name, sport, original 20×20 glyph
  path per league), `leagueGlyph()`, `heatStep()`, `BREAKPOINTS`. `app.js` imports it and calls `applyBrand()` at
  boot. That's a no-op for now because index.html has no `[data-brand]` nodes yet, so the live site is unchanged.
- `site/design.html`: the living style guide. It renders every token and component in light and dark side by side,
  using the real CSS. `?theme=dark|light` forces the page theme.
- `docs/DESIGN.md` (principles, tokens, component specs, accessibility, research notes) and `docs/NAMING.md`.
- `dev/contrast.py`: 254 WCAG checks across both themes, all passing. Run it after any colour change.
- `dev/shot.py` now also serves Inter (fontsource, `npm pack @fontsource-variable/inter` into the local font folder),
  and takes `scheme:dark`, `scroll:SEL` and `--dpr2`.
- Screenshots of design.html at 1400 and 390, light and dark, checked. Fixed: horizontal overflow at 390, name
  truncation in phone game rows, orphan grid rows, heat tick collisions and radar label collisions. pytest passes (6).

### Not done / caveats
- **Reference video:** never read. Both fetch attempts (first try and one retry) were refused before reaching
  YouTube, because the fetch tool needed a permission answer nobody was there to give. A web search for the video ID
  found nothing. The system follows a token-first method instead (DESIGN.md › Research and method). If the owner
  pastes a transcript, check the system against it.
- **Reference sites** (flite.bike, chatgpt.com/download, apple.com, /iphone, /apple-watch): refused the same way.
  The "what makes them premium" notes in DESIGN.md come from well-known traits and Apple's HIG/WWDC guidance,
  not from today's pages.
- Name conflict screening was a quick web search, not a trademark search. Domains and handles weren't checked.
- The new mark (pen circle + yellow blip) lives inline in design.html. `site/favicon.svg` is still the v2 radar icon.

### Decisions
- **Working name: Circled**, tagline "The games worth circling." Shortlist: Circled, Tentpole, Blip, Five Alarm,
  Must-See (NAMING.md). The repo stays HypeRadar; the owner decides.
- Type: Apple system stack (`-apple-system, BlinkMacSystemFont, "SF Pro Display/Text", "Inter", …`) for all words.
  **Big Shoulders Display stays for numerals only** (hype, scores, ranks, countdowns via `.num*`). **Archivo is
  retired.** Load Inter from Google Fonts for non-Apple platforms.
- Light bg lightened from `#EEF1F6` to `#F4F6FA`. Primary ink deepened to `#0E1544`. `#14205E` is now `--color-brand`
  (pick card, wordmark tile). Dark theme is near-black cobalt `#070B1F` with lighter elevated surfaces.
- Heat ramp values and thresholds unchanged (cool below 55, jump to yellow at 55, orange at 76, red at 90). Heat is
  only ever a fill; numbers stay ink.
- Scorebug yellow appears only on brand/ink surfaces or as a fill under ink text (selected star, `.btn-signal`).
- League accents: OKLCH-spaced hues (skipping the band near cobalt), UFC graphite. Each is ≥ 4.5:1 on all surfaces
  and its tint in both themes, so they're safe as small text. Short labels: NFL, CFB, NBA, WNBA, NCAAB, NHL, MLB,
  EPL, UCL, LIGA, SERIE, MLS, UFC.
- Default is follow-the-OS theme; no theme toggle on the main site unless the owner asks.

### Exact notes for Run 2 (apply the system to the site)
1. In `index.html` `<head>`: replace the Google Fonts URL with
   `family=Inter:opsz,wght@14..32,400..800&family=Big+Shoulders+Display:wght@700;800;900`, then link
   `tokens.css`, `components.css`, `styles.css` in that order. Add `class="ds-base"` to `<html>`. Set two
   `theme-color` metas (light `#F4F6FA`, dark `#070B1F`) the way design.html does.
2. Rebuild `styles.css` on tokens: delete its `:root` block and every v2 rule a component now covers (`.btn`,
   `.icon-btn`, `.chip`, `.seg`, `.search`, `.toggle`, `.game`, `.hype`, `.meter`, `.side`, `.why`, `.live-badge`,
   `.fav-btn`, `.tip`, `.toast`, dialogs, `.empty`). What stays is page layout (hero grid, sections, method,
   footer) rewritten with `--space-*`, `--radius-*`, `--type-*` tokens. There should be no raw hex left in styles.css.
3. Markup swaps (app.js templates):
   - `.masthead` → `nav.nav` (`.nav-bar` with the new wordmark SVG from design.html, plus `.sport-switcher` holding
     the league chips). The old sticky `.controls` keeps the segmented window, search, switches and sort, as a
     second sticky bar or inline row.
   - League chips: `<button class="chip" data-league="k" data-lg="k" aria-pressed>${leagueGlyph(k,16)}Name <span class="n">N</span></button>`.
   - `#windowSeg` → `.segmented` with a `.segmented-thumb`. Set `--n:4` and update `--i` on change.
   - Checkboxes → `input.switch[role=switch]` inside `label.switch-row`. Search → `label.search-field`.
   - `.game` rows → `.game-row` (structure in design.html `gameRow()`). Use `data-heat=${heatStep(score)}` + `--v`
     on the meter and keep the ink numeral. Reasons → `.reason[data-s]`. Add a league badge in `.game-meta`.
   - `.pick-main` → `.pick-card` (structure in design.html, `--away-c/--home-c` from team colours). Runners-up
     below it can be `.game-card`s or compact rows.
   - Detail and tune dialogs → `dialog.sheet` with `.sheet-head/.sheet-body/.sheet-foot` (+ `.sheet-grabber`).
   - Toast → `.toast[role=status]`. Empty and error → `.state` / `.state.is-error` with the copy style in DESIGN.md.
4. Radar (`app.js` draw function): add `class="sector"` wedges wrapped in `<g data-lg=k>` (tint fill), glyphs
   outside the rim via `LEAGUES[k].glyph` (design.html `radar()` shows the geometry), and blip
   `fill="var(--heat-N)"` from `heatStep` (or keep the continuous `heat()` interpolation, since the values match).
   Add a `.blip-glow` circle for scores ≥ 76. The CSS hooks are in components.css › radar.
   Replace `SIGNALS[].color` hex values with `var(--signal-*)`.
5. Branding: put `data-brand` on the wordmark text and footer name, and `data-brand-label` on the home link. Set
   `<title>`, `og:title` and the description in static HTML to the working name (meta can't be filled at runtime for
   crawlers). Promote the new mark to `favicon.svg` (cobalt tile, white pen circle, yellow blip). Keep the copy
   "HypeRadar" only in the README until the owner confirms the name.
6. Verify: `python3 dev/contrast.py`, `pytest -q`, shots at 1400 and 390 in both schemes
   (`python3 dev/shot.py URL out.png 390 844 --full scheme:dark`), and check for no horizontal scroll at 390
   (`document.documentElement.scrollWidth`).

## Run 2 (design system applied to the site, Nov 30 2026)

### Done
- **Stylesheets:** `index.html` loads `tokens.css` → `components.css` → `styles.css` (one order, everywhere). `styles.css` was
  rewritten from scratch on tokens: no raw hex, no hard-coded fonts; only page layout and main-page-only parts remain.
  New tokens: `--radar-disc/-bezel/-glow/-shadow`, `--color-knob` (white switch/slider knob in both themes).
  Fonts: Inter + Big Shoulders (numerals only) from Google Fonts. `<html class="ds-base">`, two `theme-color` metas.
- **Nav:** frosted sticky `nav.nav` with the new mark (drawn from tokens via `.mark-*` classes) and wordmark, a sport crumb
  (`#navSport`: `/ glyph NBA` in the league colour) and a Tune button (icon-only below 768px). Second tier = the
  **sport switcher** (`#leagueChips`): link chips with glyphs and per-window counts.
- **Hero:** freshness dot + text, tagline headline (`data-brand-tagline`), short lede, the **radar** as a product shot
  (glow behind, drop shadow, glass bezel, league-tinted sectors, glyph + label marks outside the rim that link to each
  sport, heat-filled blips via `color-mix()` of the theme's `--heat-*` tokens with the v2 rgb as fallback, glow on 76+,
  live rings). Below it on ≥1024px: a wide row with the `.pick-card` (yellow numeral, team-colour hairline, "Why it's
  No. 1" + "Add to calendar") and a "Next on the radar" card with four runners. Phones stack copy → radar → pick.
- **Signature motion:** `.radar.is-intro` on first draw and every sport switch (rings open, blips land outwards on the
  bouncy spring, sweep fades in, a ping from the centre). Rows fade up with a stagger only on view changes (not while
  typing). Sheets, chips, segmented thumbs and switches use the component springs. Everything respects reduced motion.
- **Controls:** time window = `.segmented` (arrow keys, Home/End, roving tabindex), sort = second `.segmented` beside the
  "The rundown" title (replaces the v2 `<select>`), `label.search-field` with clear button, two `.switch` toggles.
- **Rundown:** `.game-row` with a rank column (hype sort), heat meter, team marks (logo or monogram), full names on
  desktop / short names on phones, league badge only in mixed views, up to 3 reasons (2 on phones), star save button.
  Day headings in time sort. Empty states are specific (`.state`): search miss, "my teams", off-season sport, empty
  window (with a "Show the next 14 days" action), and a load error (`.state.is-error` + Try again).
- **Detail sheet:** `dialog.sheet.detail`. Centred card ≥768px, full-height bottom sheet on phones with grabber. Sticky
  material header (league badge + event, close), team-colour band, teams with Follow (plain small buttons), heat-ring
  hype score, status/countdown, reasons with signal dots, Game info as an inset grouped list (ESPN link moved here),
  players, headlines, pentagon chart (signal-coloured vertices), sparklines with area fill, sticky foot (Add to
  calendar, Save, copy-link icon). Opens with focus on a hidden title (no ring flash), Escape/backdrop close.
- **Tune sheet:** same sheet, signal-colour "mix" bar showing each weight's share, preset chips, custom range sliders
  (filled track in the signal colour, white knob, focus ring on the knob), share shown as %, sticky foot.
- **How it works:** title + lede + Tune button, five signal tiles showing each signal's live share of the score.
- **Footer**, **toast** (persistent `#toast` region, check icon, 3.5s), favicon = the new mark.
- **Dark mode:** all via tokens, including radar (disc, bezel, glow, tints, labels' halo), pentagon and sparklines.
- **Name applied:** `<title>`, description, OG/Twitter tags, wordmark + footer (`data-brand`), favicon, README title/intro,
  `notify.py` digest text, `pipeline/http.py` User-Agent (`Circled/3.0 (...)`), ICS PRODID. Python side reads
  `BRAND_NAME`/`BRAND_TAGLINE` from `pipeline/config.py`; **`tests/test_brand.py`** fails if they drift from
  `site/brand.js` or from the static copies in `index.html`. Repo name and GitHub URLs unchanged. localStorage key and
  ICS UID domain deliberately unchanged (`hyperadar:v2`, `@hyperadar`) so saved games, follows and weights survive.
- **Verified:** screenshots at 1400 / 820 / 390, light and dark, detail and tune sheets open, sport views, error state;
  no horizontal scroll at 390 or 820; no console errors; a scripted Playwright pass of routing, back button, legacy
  links, unknown game, off-season sport, multi-sport route, search/clear, time sort, segmented keyboard, star focus
  retention and presets (all as expected); visible 3px focus ring on every control checked (fixed clipping in the
  switcher); `dev/contrast.py` 254/254; pytest 9 passed. The style guide (`design.html`) still renders correctly.

### Not done / caveats
- The reference video and sites were not re-checked this run (same fetch limits as Run 1).
- No OG image (`og:image`): a static PNG would need a design pass and a file; `twitter:card` is `summary` meanwhile.
- `#sportPanel` is an empty hidden placeholder for Run 3.
- Live-score refresh couldn't be exercised here (ESPN is blocked in the sandbox); its code path is unchanged from v2
  apart from re-rendering through the new templates.
- Tested in Chromium only. Safari-specific things to eyeball when possible: `backdrop-filter` on the nav and sheets,
  `color-mix()` blip fills (falls back to v2 rgb), range-slider styling (`-webkit-` rules present), `100dvh` sheet.

### Decisions
- **The sport switcher is navigation, single-select.** Clicking a sport opens that sport's view (a URL); v2's
  multi-select chip filter is gone from the UI, but `#/nba+nhl` URLs still parse and render a "multi" view. The selected
  sport is no longer restored from localStorage: the URL is the source of truth (`#/` = all sports).
- Sort moved from a `<select>` to a segmented control next to the section title (DESIGN.md asks for it; it also let the
  toolbar fit on one line at desktop widths).
- Leagues with no games anywhere in the data (off-season) are left out of the switcher; leagues with games but none in
  the current window stay, dimmed, so the switcher doesn't jump around when you change the window.
- Kept the three-stylesheet order (`tokens` → `components` → `styles`) rather than merging components into styles, so
  the site and the style guide share one component file. "tokens first, styles last" holds.
- Top-pick button reads "Why it's No. 1" (not "See why it's hot": the top game in a quiet sport view can be cool).
- Detail sheet: follows moved next to each team; ESPN link moved into Game info; copy link became an icon button so the
  foot fits one line on phones.
- Radar text scales up when the radar is drawn small (factor `ks`, re-render on large size changes), and only four blip
  labels are placed on phones.

### Exact notes for Run 3 (per-sport news)
**Where sport views live (site/app.js):**
- `parseRoute()` / `routeHash()` / `applyRoute()` (section "routing"). Route grammar:
  `#/` all · `#/nba` one sport · `#/nba+nhl` several · `#/g/<id>` and `#/nba/g/<id>` = game sheet over that view ·
  legacy `#g=<id>` opens the game in the current view and rewrites the URL. `state.leagues` (a Set) is set only from
  the route. `viewSport()` returns the key when exactly one sport is selected, else null.
- Sport changes come from plain links (`<a href="#/nba">` in the switcher, the nav crumb, the hero tag, radar sector
  marks via `data-route`) → `hashchange` → `applyRoute()` → `render({ intro: true, animateRows: true })`.
  Opening/closing a game uses `history.replaceState` (no history entry); switching sport pushes one (Back works).
- `renderHero(games)` writes the sport identity: `body[data-view="all|sport|multi"]`, `body[data-lg=<key>]` (binds
  `--lg`/`--lg-tint` for the page), `#navSport`, `#sportTag`, `#heroTitle`, `#lede`, `document.title`.
- **The news slot:** `<section class="sport-panel" id="sportPanel" hidden>` sits between the hero and the rundown in
  `index.html`. `renderSportPanel()` dispatches `document` event **`circled:view`** with
  `detail = { sports: [...keys], sport: <key|null>, panel: <#sportPanel> }` once per view change (not on every render).
  Suggested Run 3 shape: a new `site/news.js` module imported from `app.js` (or its own `<script type="module">`) that
  listens for `circled:view`, fills `detail.panel` with a section head (`.section-head` with an eyebrow in `var(--lg)`)
  and a grid of `.news-card`s (component already in `components.css`, demoed in `design.html`), sets
  `panel.hidden = false`, and hides it again for `sport === null` (or shows a cross-sport digest, your call).
  `#sportPanel` already has `padding-block: 0 var(--space-16)` and the page wrap; give it `aria-labelledby="sportPanelTitle"`
  content (an element with that id). In the game sheet, `.news-card.is-compact` can replace the plain "In the news" list.
- Data: news per sport will need a pipeline step (e.g. Google News RSS per league, the same source `buzz.py` uses for
  matchups) writing into `hype.json` (e.g. `leagues[].news`) or a separate `site/data/news.json`; keep `tests/` passing.
- Keep the sport identity rules: league colour only through `--lg`/`--lg-tint` (via `data-lg`), always with the glyph
  or label alongside. A per-sport news card without an image uses the tinted glyph panel (`.news-thumb`).

## Run 3 (live news per sport, Nov 30 2026)

### Done
- **Pipeline:** `pipeline/news.py` fetches `site.api.espn.com/apis/site/v2/sports/{sport}/{slug}/news?limit=30` for all 13
  leagues (sport/slug from `config.LEAGUES`, 6 in parallel) and normalises each article to `id, league, headline,
  description` (the feed's short teaser only, clipped at 280), `published` (ISO Z), `type` (ESPN's value; `Media` → `Video`),
  `url` (`links.web.href`, https), `image {url, w, h, alt}` (images[0]; alt only when it's real alt text), `teams [{id,name}]`,
  `athletes [{id,name}]` (≤4 each), `premium` (only if true). Bodies are never fetched.
  `site/data/news.json` = `{generatedAt, leagues: {key: {ok, articles}}}`, newest first, ≤24 per league. Cross-league
  duplicates are stored once under the first league (config order) with `also: [other keys]`; news.js folds them back in.
  A failing league gives `{ok: false, articles: []}` and the rest carry on; `build.py` runs it after hype.json inside a
  try/except (`--no-feed` skips it; `python -m pipeline.news` runs it alone). Workflow artifact now includes news.json;
  `.gitignore` covers it.
- **Tests:** `tests/test_news.py` (9 tests) + `tests/fixtures/espn_news_nfl.json` (realistic feed incl. tags in headlines,
  minute-precision dates, http links, missing link/headline, in-feed duplicate, non-object item). pytest: 18 passed.
- **Real data verified in CI** (runs 46396241691 and 46398294600 on this branch): 13/13 leagues OK, 24 stories each after
  trimming, 204 KB raw / 47 KB gzip. Types seen: HeadlineNews, Story, Video, Preview, Recap, Columnist, Eticket. Image hosts:
  a.espncdn.com, s.espncdn.com, espnmedia-cdn.akamaized.net. The temporary dump step was **removed** in ffd3ab0.
- **Front end (`site/news.js`, new module imported by app.js):** listens for `circled:view` and fills `#sportPanel`
  (between hero and rundown).
  - All sports: "Latest" grouped by sport, one row of 4 cards per sport; every card has the league badge (colour + glyph +
    label), each group has a tinted glyph tile, the name and a "NFL news and games ›" link ("See all" on phones). In-season
    sports first; 4 groups, then "Show news from N more sports" (focus moves to the first new group). Phones: swipe rows.
  - Sport view: sport-coloured eyebrow, "Latest NFL news", lead story (largest image, Title 2 headline, short description,
    team tie-in) + "Latest" time-ordered list (7), then a 3-column grid of 6 (compact rows on phones), and an ESPN credit
    line. Picks favour reporting over the feed's auto Previews/Recaps and recent stories (`rank()` in news.js).
    Hero now has an **"All sports" back pill** (`#backAll`) beside the sport tag; the nav crumb and switcher are unchanged.
  - Multi-sport routes (`#/nba+nhl`): the grouped layout limited to those sports.
  - Team tie-ins: lead and grid cards show the next game on the radar for a tagged team/fighter (heat dot, "Chiefs at Rams",
    time) linking to its game sheet (`findGame()` in app.js).
  - Game sheet: "Latest news" with up to 4 compact cards tagging either team (ids first, then exact names; both-team matches
    first; UFC matches athletes). The Google News list stays as "More headlines".
  - Live refresh: on view change, and every 5 min while visible, fetches ESPN's news endpoint for the sports on screen
    (the current sport, or the visible groups). Any failure → silently keep news.json. "Updated X ago" (stalest sport on
    screen; ticks every 30s). "New" pill + yellow top line for stories newer than your last visit (per sport, localStorage
    `circled:news-seen`, cut-off fixed per session; nothing is "new" on a first visit) or new in a live refresh; a polite
    live region says "N new stories".
  - Images: fixed 16:9 (1:1 compact) boxes, `loading=lazy decoding=async`, width/height attrs; glyph placeholder under every
    image; broken images are removed so the placeholder shows.
  - Off-season sports with news (WNBA, MLB today) now appear in the switcher (dimmed, count 0), so every sport's news is reachable.
- **Component:** `.news-card` reworked (components.css): `<article>` with a stretched headline link (one tab stop, focus ring
  on the card), type tags only when meaningful (Video/Preview/Recap/Column/Feature/ESPN+), frosted play button on videos,
  `.news-game` tie-in pill above the stretched link, `.is-lead`, `.is-new`. Old `a.news-card` markup (style guide) still renders.
- **Docs:** DESIGN.md (news card spec + "News (Run 3)"), README (files, commands, data sources and copyright line),
  dev/README.md (sample-news, `--fake-images`, log decoding).
- **Dev:** `dev/sample-news.json.gz` (real CI output, same day as sample-hype). `dev/shot.py --fake-images` stands in a
  gradient "photo" for ESPN image URLs.
- **Verified:** screenshots at 1400 and 390, light and dark, for all sports, NFL and UFC (plus MLB without images, game
  sheets for CFB and NBA, focus ring, style guide news demo). No horizontal scroll at 390 on all, sport, multi and sheet
  routes; no console errors. Scripted Playwright checks: live refresh with a faked ESPN feed (3 new marked, "Updated just
  now", announcement), silent fallback when ESPN is blocked, zero unlabelled cards in the all-sports view, expand button
  focus, clicks anywhere on a card land on the story link, Tab goes headline → tie-in. contrast.py 254/254.

### Not done / caveats
- **Reference sites not read.** nfl.com, nba.com and ufc.com were refused by the fetch permission step (same as Runs 1–2;
  not retried). The layout follows those sites' well-known patterns (lead + latest list, card grid, video badges, team
  tags), not today's pages. Nothing was copied.
- **Live refresh untested against real ESPN.** The sandbox can't reach ESPN; the code path was tested with a faked
  response carrying `access-control-allow-origin: *`. The scoreboard live-scores code already relies on the same API
  allowing CORS. If ESPN's news endpoint doesn't, the site silently shows the snapshot. Check in a real browser.
- **Real images unseen.** Screenshots use stand-in images; check real ESPN thumbnails (crop at 16:9, s.espncdn.com
  "stitcher" matchup images on previews) on the deployed site. Images are full size (up to 1296px); ESPN's
  `a.espncdn.com/combiner/i?img=…&w=…` resizer could cut bytes but was not tried because it couldn't be verified.
- Milestone 5 (game-sheet news) landed in the same commit as milestones 3–4; there was no separate commit for it.
- UFC's feed updates slowly (lead was 4 days old in the sample); fine, but the "Latest" list there is mostly dates.

### Decisions
- One news slot (`#sportPanel`, above the rundown) for every view instead of splitting news around the rundown: news is
  visible without scrolling past 40 game rows, and the top pick + runners already put games above the fold.
- Copyright: headline + the feed's own short description + its thumbnail, always linking out to ESPN (new tab, "opens ESPN
  in a new tab" for screen readers), plus a visible "ESPN ↗" source on every card and a credit line in sport views.
- Dedupe = store once + `also` tags (one copy of each article, every league still sees it).
- Untagged plain news: ESPN's HeadlineNews/Story split isn't meaningful to fans, so only informative types get a tag.
- Off-season leagues with news join the switcher (previously hidden).

### For Run 4 (cleanup, QA, merge)
1. **Debug step:** already removed from `pages.yml` (commit ffd3ab0). Confirm no `DEBUG`/`NEWS-BEGIN` remains before merging.
2. On the first real deploy (or a branch build opened in a browser): check that live refresh works (DevTools → Network,
   `…/news?limit=30` returns 200 with CORS; "Updated just now" after load), and that real thumbnails look right.
3. Consider the ESPN image resizer for thumbnails (with the original URL as fallback) if page weight matters.
4. `site/data/news.json` is gitignored and built in CI; the site degrades gracefully (no news section) if it's missing.
5. Keep `parseArticle` in news.js and `parse_article` in pipeline/news.py in step if the feed shape changes.
6. Housekeeping: `pyproject.toml` still says version 2.0.0/"hyperadar" (left alone; the owner decides naming).

## Run 4 (cleanup, QA, ship, Nov 30 2026)

### Done
- **State on arrival:** Runs 1–3 had finished everything they listed; nothing functional was outstanding. Pages was
  already enabled (v2 live at https://enochkimm.github.io/HypeRadar/), so merging to `main` deploys v3 directly.
- **Module tidy:** `app.js` (1,130 lines) split into `app.js` (state, routing, rendering, sheets, live scores), `radar.js`
  (radar SVG, tooltip, keyboard) and `util.js` (shared `$`, `esc`, `norm`, `leagueBadge`, heat colours, time formats).
  `news.js` now imports the shared helpers instead of keeping its own `esc`/`badge`/`ago`/`norm`; the unused `listeners`
  array is gone. ES modules are `modulepreload`ed. A before/after pixel diff showed only time-dependent text changed.
- **Dead code:** unused tokens removed (`--z-sticky/-scrim/-sheet/-base/-raised`, `--color-separator-opaque`, `--heat-glow`,
  `--space-0/24/32`, `--wrap-wide`, `--ease-in`, `--weight-regular/-heavy`), plus `.league-badge.is-plain` and the unused
  `BREAKPOINTS` export. Tokens the style guide reads dynamically (type weights, `--bp-*`, `.t-*`, `.num-*`) were kept.
  No unused CSS classes remain in styles.css or components.css (checked by script). No debug workflow steps
  (the Run 3 news dump was already gone). `.gitignore` covers all of `site/data/`, `node_modules/`, `*.tgz`.
  `pyproject.toml` is version 3.0.0 (package name left as `hyperadar`).
- **QA fixes:**
  - Layout shift was 0.92 on every page load (the nav's sport switcher starts empty, then 54px of chips push the whole
    page down). Now reserved: CLS 0.003 on the home page. Also reserved the empty top-pick row on wide screens (a 3px
    sliver of the rundown was counting as a full-viewport shift), primed sport URLs' hero before first paint with a small
    inline script in index.html (its league-name map is checked against brand.js by `tests/test_brand.py`), put the
    freshness line on its own row in phone sport views, and shortened the loading text. All views now ≤ 0.08.
  - Keyboard: the radar was up to 160 tab stops; it's now one (roving tabindex, arrows move hottest-first, Home/End).
    Focusing a story link scrolled its line-clamped headline out of view; clamps now use `overflow: clip`.
  - The style guide threw on load under reduced motion (curve drawing assumed fixed easing values). Fixed; its radar
    also reserves space now.
  - News images always carry width/height.
- **QA results (sample data, Chromium):** `dev/qa.py` matrix of 7 views (all, NFL, NBA, UFC, game sheet, tune sheet,
  style guide) × 1400/820/390 × light/dark: 42/42 pass (no horizontal overflow, no console errors, CLS < 0.1, sized
  images, no empty links, every visible control named). Keyboard walk: skip link → nav → switcher → radar (1 stop) → top
  pick → runners → news → rundown; sheet opens with Enter, Escape closes and returns focus; segmented arrows; tune slider
  arrows. Reduced motion: zero running animations (199 with motion on). Missing news.json, malformed news.json, missing
  hype.json, unknown game and unknown sport routes all degrade cleanly. `dev/contrast.py` 254/254. pytest 19 passed.
- **Payload (first load, uncompressed):** HTML 12 KB, CSS 99 KB, JS 88 KB, hype.json 839 KB, news.json 221 KB. Gzipped (GitHub
  Pages serves gzip): hype.json ≈ 192 KB, news.json ≈ 51 KB. All images are `loading=lazy` with fixed boxes.
- **Security:** `detect-secrets scan --all-files` flags nothing in tracked files (one hit in the untracked pytest cache).
  A history grep for key/token patterns and for the old v1 secret files found nothing ever committed.
- **Docs:** README rewritten (features, hype score, news, tuning, my games, calendar, live scores, Telegram, local dev,
  deploy, renaming) with `docs/screenshots/{home,news,mobile}.png`. DESIGN.md: keyboard radar, no-layout-shift rules,
  Run 4 section. dev/README: `qa.py`, `shot.py --freeze`.
- **Dev tooling:** `dev/qa.py` (new); `dev/shot.py` exposes `prepare()`, finds fonts anywhere under the local font folder,
  takes `--freeze=ISO`. `dev/sample-news.json.gz` timestamps shifted 9 h earlier to line up with `sample-hype`.

### Not done / caveats
- Reference video and sites: never read in any run (see Run 1). Live ESPN news refresh and real thumbnails still need
  a look in a real browser on the deployed site (see Run 3 caveats); the sandbox can't reach ESPN.
- Tested in Chromium only. Safari items from Run 2 still apply (backdrop-filter, `color-mix()`, range styling, `100dvh`).
- hype.json is the heaviest asset (≈192 KB gzipped). Idea: move per-game detail (leaders, wiki sparklines, Google News
  headlines: about 300 KB raw) into a lazily fetched file loaded when a sheet opens.
- No `og:image` yet (social shares show a text card).
- The `v2-pages` branch still exists; left for the owner.

### Decisions
- Kept `site/design.html` demo links as `href="#"` (they're inert demos); qa.py skips the link check there.
- Kept the localStorage keys (`hyperadar:v2`, `circled:news-seen`) so saved games and follows survive.
- Renaming the repo is the owner's call; nothing in the code depends on the repo name. The Pages URL follows it.
