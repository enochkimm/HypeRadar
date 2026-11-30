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
- `dev/shot.py` now also serves Inter (fontsource, `npm pack @fontsource-variable/inter` into /home/claude/fonts),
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
