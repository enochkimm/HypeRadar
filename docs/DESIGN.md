# Circled design system

**Layout v4.3 (Dec 4 2026): picture-led again.** Back toward v4.2's order, keeping the Dec 3 fixes (radar, colour rules, SF Pro, minimal header, text tabs, 1080px). The page runs hero → radar band → top games → Latest news → rundown → How the score works → footer. Top games: the No. 1 game as a card with both team marks (88px; 56px on phones), its score in a heat ring, one meta line and the soft-blue "Add to calendar"; the next three as tiles beside it (two on phones). Latest news: five photo stories, the first one big (two columns by two rows; full width on phones, then a 2x2 grid instead of a sideways scroller). The rundown shows 12 one-line rows first (hype | matchup | one grey line | time and network | save, ~84px each), then "Show 25 more". Fewer words throughout: one meta line per card, short section copy. Reserved heights keep layout shift at 0.

**v4.3 (Dec 4 2026): depth, a calmer score, theme switch.** The radar is drawn as an object: a machined bezel round a recessed glass face (darker toward the rim, a fixed reflection across the top), warm dots as small lit spheres with contact shadows, and on mouse devices the disc tilts a few degrees toward the pointer while a soft glare follows it (off under reduced motion). The radar's caption became a two-item visual legend. The hero's second line names the actual game to circle instead of a slogan. Scores are always ink numerals; the heat colour moved into a hype meter beside them (a few wide segments lit up to the score in its own heat colour, like a signal indicator), the same graphic on the top game (10 segments), tiles, rundown rows and signal bars. The big news story spans two columns but keeps the same picture height as the others. A light/dark switch sits in the header: it follows the system until you choose, the choice is saved, and it's applied before first paint.

**v4.2 (Dec 1 2026): the radar as a live instrument.** The radar now sits in a full-width black band (`color-scheme: dark` flips every token inside it, and the header goes dark while it's over the band). The disc is a dark instrument face with a lit rim. A slow phosphor sweep (7s a turn, conic trail) passes over it: each dot flares as the beam crosses it and fades until the next turn, warm games glow and send out a ping, and live and top-three games pulse. Everything that moves with the beam shares one clock (`SWEEP_MS`), so a redraw doesn't restart the sweep. The top game's score sits in an Activity-style ring that draws in to the score in its heat colour, and the card lifts slightly on hover. It holds 60fps with the CPU slowed 4×, and it's all off under reduced motion.

**v4.1 (Nov 30 2026): Apple type, a livelier landing.** Fonts follow apple.com: SF Pro Display for 20px and up, SF Pro Text below, named directly so Apple devices render real SF Pro (Inter elsewhere; SF Pro's licence doesn't allow serving it as a web font), with Apple's tracking (-0.015em on the 80px headline, -0.022em on 17px body). The landing now reads like an Apple product page: the product name in semibold above a bigger headline, the radar as the centrepiece, and a floating glass bar under it with the game count and "See the rundown" that sticks to the bottom of the screen while the radar is in view. It feels alive without decoration: the copy rises in on load, the dots land from the centre outwards, live games and the three hottest games pulse softly in their heat colour, the counts and the top score count up, and sections fade up as they scroll in. All of it is off under reduced motion.

**v4 (Nov 30 2026): neutral, Bluum-clean.** The visual layer was rebuilt so it stops reading as AI-generated. Data, scoring and fetching are unchanged.

- **Colour:** off-white page `#FBFAF8`, white cards, greys `#6E6E73` / `#7A7A7F`, ink `#1D1D1F`, hairlines `rgba(0,0,0,.08)`. Colour appears in exactly two places: the primary button (soft blue `#CFDCEA` with ink text) and the hype heat scale (a thin bar under scores, the radar dots, the game sheet's ring). League and signal colours are gone; league identity is a small grey uppercase label. Dark mode follows the same rules on a neutral near-black.
- **Type:** one system sans. Display 64/44/28, body 17, meta 13, labels 11/500 caps. 600 for headings, nothing bolder. Instrument Serif italic only for "circling" in the hero.
- **Shape:** 16px cards and images, 12px buttons; the pill shape only on the hero's main button and the segmented controls. One soft shadow or a hairline, never both.
- **Layout:** a minimal sticky header (wordmark, Rundown, How it works, GitHub; hairline once scrolled). Content max 1080px; sections 80–144px apart. No grey wrapper panels.
- **Components:** sport filter as plain text tabs (leagues with no games hidden); top game as a white card with full team names, a big ink score and a heat bar, reasons as one grey line; the radar in greys with no labels on the disc; news as picture + one meta line + a two-line headline; rundown rows with no chips and names that wrap instead of truncating; checkboxes instead of switches.
- **Motion:** a 250ms fade with an 8px rise (rows, the radar redraw). No sweep, glows or bounces.
- `dev/acceptance.py` checks the rules on every screen: allowed colours only, no truncated team names, at most one pill per screen besides the segmented control.

**v3.2 (Nov 30 2026).** The design system now lives as a design system artifact named "Circled" (tokens, brand book, 23 components with live previews, logo and league glyphs). Its token source is `dev/design-system/tokens.mjs`; `node dev/design-system/sitetokens.mjs` regenerates `site/tokens.css` from it and `node dev/design-system/contrast.mjs` checks every text and colour pair in both themes. `site/components.css` is the system's component stylesheet.

What v3.2 changed, tuned against Apple, Flite, the ChatGPT download page and Bluum:

- One typeface family for words and numbers (SF Pro, Inter elsewhere) with tabular figures. Big Shoulders is retired.
- Neutral Apple greys for the grounds (`#F5F5F7` / `#0B0B0E`) and ink (`#1D1D1F`); cobalt stays for the top-pick card and the primary button, yellow for the blip and highlights.
- One italic serif word (Instrument Serif) in hero and section headlines: "The games worth *circling*."
- A centered hero with a soft pill button, then one big rounded stage tile holding the radar and the top pick.
- News pictures as tiles with the caption below (no card box), quiet underlined section links, an accordion explainer beside the top game's signal pentagon, and a tinted footer with the name set large.
- 22px cards, 28px tiles, 980px pills, more space between sections.

The notes below describe v3 and still apply except where v3.2 changed them.

---

# Circled design system (v3)

*Working name: **Circled** (see [NAMING.md](NAMING.md)). Living style guide: [`site/design.html`](../site/design.html), which renders every token and component in light and dark.*

v3 evolves the HypeRadar look; it doesn't replace it. The cobalt ink, field grey, scorebug yellow, the cool-to-hot heat ramp and the radar all stay. What changes is the finish: Apple-style system type with optical tracking, more whitespace, quieter surfaces, frosted materials, concentric radii, springs instead of timers, a real dark theme, and a sport identity system so 13 leagues never blur together.

## Files

| File | What it holds |
| --- | --- |
| `site/tokens.css` | Every token as a CSS custom property. Light and dark in one place via `light-dark()`. No selectors except `:root`, `[data-theme]` and the accessibility media queries. |
| `site/components.css` | The components below, built only from tokens. Low specificity so pages can lay them out freely. |
| `site/brand.js` | `BRAND` (the product name, in one place), `LEAGUES` (label, name, glyph per league), `leagueGlyph()`, `heatStep()`, `applyBrand()`. |
| `site/design.html` | The living style guide. `?theme=dark` or `?theme=light` forces a theme for screenshots. |
| `dev/contrast.py` | Checks 254 colour pairs against WCAG thresholds in both themes. Run it after any colour change. |

## Principles

Ranked: when two pull in different directions, the higher one wins.

1. **The game is the product.** Lead with matchup, time and score, the way Apple leads with the device. Chrome steps back. No decoration between a fan and a game.
2. **Colour means something.** Neutral, cobalt-tinted surfaces and ink. Saturated colour has three jobs only: heat (how big a game is), league identity, and the single cobalt brand card. If colour shows up, it carries information.
3. **One signature.** The radar is what people remember. It gets the hero, the motion and the craft; everything else stays calm so it can stand out.
4. **Explain every number.** A hype score always travels with its top reasons in plain words. Signal colour is a quiet dot, never a shout.
5. **Feel physical.** Respond on press, move on springs, frost what floats. Respect reduced motion, reduced transparency and higher contrast every time.

## Research and method

**The reference video** (`youtube.com/watch?v=T96O8dTzi2Q`) couldn't be read. Every fetch attempt in this run (first try plus one retry) was refused before reaching YouTube, and a web search for the video ID returned nothing about it. Its method isn't reflected here. Instead the system follows a rigorous token-first approach:

1. **Primitives → roles.** Raw values (hex, px, ms) are only ever written once in `tokens.css`, as *role* tokens (`--color-ink-3`, `--radius-lg`, `--dur-spring`). Components never use raw values except a few component-local optical tweaks, which are commented where they occur.
2. **One source per theme.** Each colour is written as `light-dark(light, dark)`, so the two themes can't drift apart and any subtree can switch theme with `data-theme`.
3. **Constraints are checked, not eyeballed.** Contrast pairs live in `dev/contrast.py` and fail loudly. League accents were generated in OKLCH at a fixed lightness per theme, then nudged until every pair cleared 4.5:1.
4. **Scales, not one-offs.** Type, space, radius, elevation, motion and z-index are each a short scale with a named use per step.
5. **Document by rendering.** `design.html` imports the real tokens and components, so the guide can't fall out of date with the code.

If the owner can paste the video's transcript or summary into a later run, it's worth checking this system against it.

**Reference sites.** The automated fetches of flite.bike, chatgpt.com/download, apple.com, apple.com/iphone and apple.com/apple-watch were also refused in this unattended run (the fetch tool needed a permission answer that nobody was there to give). The notes below come from well-documented, long-stable traits of those sites and from Apple's published Human Interface Guidelines and WWDC design talks. They were not checked against the live pages today. Nothing was copied from them: no assets, copy, logos or exact layouts.

What makes them feel premium, and what we take from each:

| Trait | What they do | What v3 does |
| --- | --- | --- |
| Type | One family (SF Pro) in a few weights. Huge headlines (~56–80px) at semibold/bold with negative tracking (about −0.015 to −0.03em); body at 17px with tight-but-open leading (~1.47). Tracking changes with size. | System stack (SF Pro → Inter). Per-size tracking and leading tokens: hero −0.028em / 1.04 down to caption +0.01em / 1.33. Big Shoulders kept for numerals only. |
| Line length | Short headlines (3–6 words), ledes of ~40–50 characters per line, body under ~70. | `--measure` 66ch, `--measure-narrow` 46ch, `text-wrap: balance` on headings. |
| Whitespace | Very large section padding (roughly 80–160px), one idea per section, generous gaps inside tiles. | `--section-gap` 64–128px, 4/8 spacing scale, cards at 20–32px padding. |
| Materials | Global nav and sticky sub-navs in translucent material (`saturate(180%) blur(20px)` on ~70–80% white or near-black) with a hairline. Content scrolls underneath. | `--material-thin/regular/thick/brand` + `--blur-*` recipes, solid fallbacks for reduced transparency and no-support browsers. |
| Radii | Large, soft radii on tiles (~18–36px), pill buttons and chips, concentric corners on nested shapes. | `--radius-xs` 6 to `--radius-2xl` 36, `--radius-pill`. Concentric rule documented. |
| Colour | Restrained: near-white `#f5f5f7`-style greys, near-black text, one link blue; colour comes from the product photography. Dark sections are true near-black. | Field grey `#F4F6FA` / near-black cobalt `#070B1F`, cobalt ink text, one cobalt accent. Colour comes from the *games* (heat and league) instead of photos. |
| Product first | The device fills the hero; copy is a short line above it. (flite.bike does the same with the bike, ChatGPT's download page with the app window.) | The radar and the top-pick card are the product shots. Hero copy is one line plus a lede. |
| Motion | Gentle, slow-in/fast-settle easing, scroll-linked reveals, nothing bouncy on page chrome. | Springs sampled from Apple's damping/response model (`--ease-spring` critically damped; bouncy only after a flick). Reduced motion swaps slides for short fades. |

## Theming

`tokens.css` sets `color-scheme: light dark` on `:root`, so by default the page follows the OS (`prefers-color-scheme`).

- Force a theme for the whole page: `<html data-theme="dark">` (or `light`).
- Render one region in the other theme: put `data-theme` on any element and give it `background: var(--color-bg)`. The style guide's light and dark "stages" work this way.
- Browsers without `light-dark()` (before 2024) get the light theme from the `@supports` fallback block.
- Add a theme toggle on the main site only if people ask for one. Following the OS is the Apple default.

## Tokens

### Colour roles

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--color-bg` | `#F4F6FA` | `#070B1F` | Page background ("field grey", lightened) |
| `--color-bg-grouped` | `#ECEFF5` | `#0C1128` | Wells, grouped lists, empty states |
| `--color-elevated` | `#FFFFFF` | `#11162E` | Cards, row hover, popovers |
| `--color-elevated-2` | `#FFFFFF` | `#1A2040` | Sheets and dialogs |
| `--color-ink` | `#0E1544` | `#F3F5FC` | Primary text and icons (≥ 13:1) |
| `--color-ink-2` | `#3F4669` | `#B9C0D9` | Secondary text (≥ 7:1) |
| `--color-ink-3` | `#5E6586` | `#8F96B5` | Metadata, placeholders (≥ 4.5:1 on every surface) |
| `--color-ink-4` | `#A2A8BE` | `#4E5576` | Disabled and decoration only, never information |
| `--color-brand` | `#14205E` | `#18267A` | The top-pick card, the wordmark tile |
| `--color-signal` | `#FFD23F` | `#FFD23F` | Scorebug yellow: only on brand/ink surfaces, or as a fill with ink text on it |
| `--color-accent` | `#2541D9` | `#8DA2FF` | Links, focus, accent icons |
| `--color-accent-fill` | `#2541D9` | `#3B57EC` | Primary button background (white text ≥ 4.5:1) |
| `--color-accent-tint` | `#E6EBFC` | cobalt 16% | Selected/hover washes |
| `--color-live` | `#C7361A` | `#FF8466` | "LIVE" text (the dot uses `--heat-4`) |
| `--color-danger` / `-tint` | `#B4231A` | `#FF7D73` | Errors |
| `--color-success` | `#127A3E` | `#5FD08A` | Confirmations |
| `--color-fill-1/2/3` | ink 5/8/13% | white 6/10/16% | Chip, segmented track, icon-button hover |
| `--color-separator` / `-strong` | ink 12/24% | white 11/22% | Hairlines, control borders |
| `--color-control-thumb` | `#FFFFFF` | `#3A4268` | Segmented thumb |
| `--color-scrim` | ink 38% | black 58% | Behind sheets |

### Heat (hype)

Unchanged from v2 so a score reads the same: `--heat-0` cold `#CBD1E3` (dark `#3A4266`), `--heat-1` cool `#6F85E0`, then the deliberate jump at 55 to `--heat-2` `#FFD23F`, `--heat-3` `#FF9A2E` at 76, `--heat-4` `#F2542D` at 90+. `--heat-gradient` draws the full ramp; `heatStep(score)` in `brand.js` returns 0–4 for `data-heat`.

Heat is always a fill (blips, meters, rings). It never carries text: the number stays in ink, so colour only reinforces what you can already read.

### Score signals

`--signal-stakes`, `-quality`, `-closeness`, `-spotlight`, `-buzz`: the five-signal colours, retuned per theme so the dots and bars hold 3:1 on every surface. Used as the dot in `.reason` chips, the breakdown chart and the tuning sliders.

### Sport identity

Every league has three cues that agree: an accent colour, a short label and an original glyph (`brand.js → LEAGUES`). Colour is never the only cue. Bind a league with `data-lg="<key>"` on any element; it sets `--lg` and `--lg-tint` for everything inside.

| Key | Label | Glyph | Light | Dark |
| --- | --- | --- | --- | --- |
| `nfl` | NFL | Football with laces | `#C03B41` | `#F58B88` |
| `cfb` | CFB | Goalposts | `#8F6304` | `#DBA341` |
| `nba` | NBA | Basketball | `#AD5108` | `#EF945F` |
| `wnba` | WNBA | Hoop and net | `#A246A6` | `#D890DA` |
| `mcbb` | NCAAB | Tournament bracket | `#7E54C5` | `#B89BF5` |
| `nhl` | NHL | Stick and puck | `#107680` | `#18C4D3` |
| `mlb` | MLB | Infield diamond | `#736E07` | `#B9B345` |
| `epl` | EPL | Soccer ball | `#247C02` | `#80C271` |
| `ucl` | UCL | Star | `#0B6ACB` | `#73B1FF` |
| `laliga` | LIGA | Sun | `#B93B75` | `#EE89B1` |
| `seriea` | SERIE | Shield (scudetto shape) | `#0A72A1` | `#4DBAF5` |
| `mls` | MLS | Goal frame and net | `#007A5C` | `#44C89E` |
| `ufc` | UFC | Octagon | `#4F5468` (graphite) | `#B8BDCB` |

How they were made: twelve hues spaced around the OKLCH wheel, skipping the band near the cobalt accent, with sports in the same family pushed apart (the two footballs, three basketballs and five soccer leagues never sit next to each other). UFC is a neutral graphite. Lightness was then set per theme so each accent clears **4.5:1 on all four surfaces and on its own tint**, in both themes. That makes it safe for small labels, not just glyphs. Glyphs are 20×20, 1.6px round strokes, drawn from generic sport objects. None of them reproduce a league mark.

### Typography

| Role | Class | Size | Leading | Tracking | Weight |
| --- | --- | --- | --- | --- | --- |
| Hero | `.t-hero` | 44→80px (fluid) | 1.04 | −0.028em | 700 |
| Title 1 | `.t-title1` | 34→56px | 1.07 | −0.024em | 700 |
| Title 2 | `.t-title2` | 26→40px | 1.10 | −0.020em | 700 |
| Title 3 | `.t-title3` | 24px | 1.17 | −0.014em | 600 |
| Headline | `.t-headline` | 19px | 1.26 | −0.010em | 600 |
| Body | `.t-body` | 17px | 1.47 | −0.009em | 400 |
| Callout | `.t-callout` | 15px | 1.40 | −0.005em | 400 |
| Footnote | `.t-footnote` | 13px | 1.38 | 0 | 400 |
| Caption | `.t-caption` | 12px | 1.33 | +0.010em | 500 |
| Eyebrow | `.t-eyebrow` | 11px caps | 1.20 | +0.070em | 700 |
| Lede | `.t-lede` | 19→24px | 1.38 | −0.012em | 400, ink-2, 46ch |

Stacks: `--font-display` and `--font-text` both start `-apple-system, BlinkMacSystemFont, "SF Pro Display"/"SF Pro Text"`, then `Inter`, `Segoe UI Variable`, Roboto, Helvetica Neue, Arial. On Apple devices the browser picks SF's optical sizes itself. Pages should load Inter from Google Fonts (`Inter:opsz,wght@14..32,400..800`) so Windows and Android get a matching face.

**Decision: Big Shoulders Display stays, for numerals only.** Hype scores, game scores, ranks and countdowns use `--font-numeric` with `.num` / `.num-xl…xs` (tabular, leading 0.86, no tracking). It's the scorebug voice that makes the product recognisable, and condensed numerals pack big numbers into tight rows. It never sets words, headings or labels. **Archivo is retired.**

Line length: body ≤ `--measure` (66ch); ledes and card text ≤ `--measure-narrow` (46ch). Headings use `text-wrap: balance`, paragraphs `pretty`.

### Spacing, layout, breakpoints

- Scale: `--space-1` 4 · `2` 8 · `3` 12 · `4` 16 · `5` 20 · `6` 24 · `8` 32 · `10` 40 · `12` 48 · `16` 64 · `20` 80. Larger gaps use `--section-gap` (64–128px, fluid).
- `--gutter` clamp(20px, 4vw, 48px) page sides · `--section-gap` clamp(64px, 9vw, 128px) between sections · `--wrap` 1200px · `--hit-min` 44px touch target.
- Breakpoints (mobile-first, `min-width`): sm 480 · md 768 · lg 1024 · xl 1280. Tokens `--bp-*` are reference values (custom properties don't work inside `@media`): use the numbers in `@media` and `matchMedia`.

### Radii

`--radius-xs` 6 (tags, meters) · `sm` 10 (small tiles) · `md` 14 (row hover, thumbnails) · `lg` 20 (cards) · `xl` 28 (hero card, sheets) · `2xl` 36 (feature tiles) · `pill` (buttons, chips, segmented, search). **Concentric rule:** inner radius = outer radius − padding.

### Elevation and materials

- `--shadow-1` rows on hover, resting cards · `--shadow-2` card hover, popovers · `--shadow-3` hero card, menus · `--shadow-4` sheets. Light shadows are cobalt-tinted and soft. In dark, depth comes from lighter surfaces plus `--edge-highlight` (a 1px top light).
- Materials: `--material-thin` (chips over imagery), `--material-regular` (nav, sticky filters), `--material-thick` (sheet headers), `--material-brand` (toasts). Recipe: `background: var(--material-regular); backdrop-filter: var(--blur-regular);` plus a hairline (`box-shadow: 0 1px 0 var(--color-separator)`) where it meets content. Bigger surface → thicker material. **Never stack two materials.**
- `prefers-reduced-transparency` and no `backdrop-filter` support → `--material-solid`.

### Motion

| Token | Value | Use |
| --- | --- | --- |
| `--dur-instant` | 100ms | Press feedback (`:active` scale to `--press-scale` .97) |
| `--dur-fast` | 180ms | Hover, colour |
| `--dur-base` | 280ms | Toggles, chips |
| `--dur-slow` | 420ms | Cards, sheets |
| `--dur-spring` | 600ms | Settle time for spring curves |
| `--dur-sweep` | 9s | One radar turn |
| `--ease-spring` | `linear(…)` | Default for anything that moves: damping 1.0, response 0.4s, no overshoot |
| `--ease-spring-bouncy` | `linear(…)` | Only after a flick or drag: damping 0.8, ~1.5% overshoot |
| `--ease-out` / `--ease-standard` / `--ease-in-out` | cubic-bezier | Entrances / colour and opacity / reversible |

Rules: feedback on pointer-down, never on click. Enter and exit along the same path (the sheet rises from the bottom on phones and drops back there). Animate only `transform` and `opacity`. Multiply translate distances by `--motion-distance`. Under `prefers-reduced-motion` it becomes 0, durations shrink to 150ms, springs become plain `ease`, and the radar sweep and live pulse stop.

### Layers

`--z-nav` 200 · `--z-popover` 300 (radar tooltip, menus) · `--z-toast` 600 · `--z-skip` 700. Sheets are `<dialog>`s in the browser's top layer, so they need no z-index.

## Components

Every component is in `components.css` and rendered in both themes in `design.html`. All interactive parts have a visible `:focus-visible` ring (3px `--color-focus`, 2px offset) and a hit area of at least 44px, or 36px for chips and small buttons in dense rows.

**Buttons** (`.btn`, `.btn-primary`, `.btn-plain`, `.btn-danger`, `.btn-signal`, `.btn-on-brand`, `.btn-sm`, `.btn-lg`, `.icon-btn`). Pill, 44px. One primary per view. The default `.btn` is a tinted fill, not an outline. `.btn-signal` (yellow) and `.btn-on-brand` belong on the brand card only. `.icon-btn[aria-pressed=true]` fills the star yellow for "saved". Disabled is 40% opacity with `not-allowed`.

**Chips** (`.chip`, with `data-league` + `data-lg` for league chips). 36px pills on `--color-fill-1` with a hairline. Selected uses `aria-pressed="true"`. Generic chips invert to ink; league chips go to the league tint with a 1.5px accent ring, so the selected league keeps its identity. Count in `.n`. Leagues with no games are `disabled`.

**League badge** (`.league-badge` + `data-lg`). 22px pill, glyph + uppercase label on the league tint. Use wherever a game appears outside its league's context.

**Reason** (`.reason[data-s=stakes|quality|closeness|spotlight|buzz]`). Neutral pill with a 6px signal-coloured dot. Plain-English text from the pipeline. Phones show two reasons per row.

**Live badge** (`.live-badge`). Pulsing `--heat-4` dot plus `--color-live` caps text. The pulse stops under reduced motion.

**Meter and heat dot** (`.meter[data-heat] > i` with `--v` = score; `.heat-dot[data-heat]`). Heat as a fill next to an ink numeral.

**Segmented control** (`.segmented[role=radiogroup]` with `--n` segments, `--i` selected index, `.segmented-thumb`). Equal-width segments; the thumb slides on `--ease-spring`. Arrow keys move the selection (see the theme switch in `design.html`). Use it for the time window (24h / 3d / 7d / 14d) and for "sort by".

**Search field** (`label.search-field > svg + input[type=search] + .clear`). Pill on `--color-fill-2`. On focus it turns elevated with a 3px focus ring. The clear button appears only when there's text. Placeholder is ink-3.

**Switch** (`input[type=checkbox][role=switch].switch` inside `label.switch-row`). 46×28, accent fill when on, knob on a spring, knob stretches on press. Replaces the v2 checkboxes ("My teams", "Show finished").

**Game row** (`.game-row` + `data-lg`). Columns: hype (numeral + meter) · matchup (team mark, name, rank, record, live score) · when/TV/league badge · reasons · save. Hairline separators between rows; on hover the row lifts onto `--color-elevated` with `--shadow-1` and its separators disappear. `.is-fav` adds a 3px yellow inset. Below 1024px the reasons wrap to a second line; below 768px it's three rows, two reasons, no rank, and team names win the space over records. Losing side in a live game goes ink-3.

**Game card** (`.game-card` + `data-lg`). For grids, carousels and "My games". League badge and time on top, teams on the left, a conic **heat ring** around the score on the right (`.score-ring[data-heat]` with `--v`), the top reason under a hairline. Lifts 2px on hover and presses to .985.

**Hero top-pick card** (`.pick-card` with `--away-c` / `--home-c`). The only brand surface on the page: a cobalt gradient with a soft heat glow in the top-right corner, a 4px team-colour hairline on top, the hype score as a scorebug-yellow `--num-xl` numeral, teams in display type, reasons as glassy pills, then meta and actions (`.btn-signal` + `.btn-on-brand`). On phones the score moves above the teams.

**Sheet** (`dialog.sheet` > `.sheet-grabber` + `.sheet-head` + `.sheet-body` + `.sheet-foot`). A centred card from 768px up, a bottom sheet with a grabber below that. The header is thick material, sticky while the body scrolls. Backdrop is `--color-scrim` with a 4px blur. Enters on `--ease-spring`. Clicking the backdrop or Escape closes it. Use it for game detail and "Tune the score".

**Sport picker** (`nav.sport-switcher`). Sits in the page right under the hero buttons; there is no top bar. From 768px up it is a centred block of league chips that wraps (two rows reserved before the chips load, so nothing shifts). Below 768px it is one edge-to-edge row that scrolls sideways with soft edge fades. Chips are text only (league name and game count); the selected league takes its own colour.

**Toast** (`.toast[role=status]`). Brand material pill, bottom centre above the safe area, yellow check icon, one short line, auto-dismiss after 4s. Enters with the bouncy spring (it's a "thrown" confirmation).

**Empty and error states** (`.state`, `.state.is-error`). Grouped-background panel, 56px icon disc, headline, one or two sentences that say what happened and what to do, one button. The error variant tints the disc danger. Copy is specific: "Nothing on the radar for 'Chiefs' in the next 24 hours", not "No results".

**News card** (`article.news-card` + `data-lg`, `.is-lead`, `.is-compact`, `.is-new`). The headline is the only link (`a.news-link`) and stretches over the whole card, so a card is one tab stop named by its headline; the focus ring draws around the card. The thumbnail is a fixed 16:9 box (1:1 compact) with the league-tint glyph panel underneath, so nothing jumps while images load and a missing or broken image falls back to the glyph. Eyebrow: league badge (always, so no story is ever unlabelled), a type tag only when it says something (Video with a play glyph, Preview, Recap, Column, Feature, ESPN+), the age, and a yellow "New" pill. Video thumbnails get a frosted play button. Foot: an optional team tie-in pill (`.news-game`, heat dot + next game, a real link above the stretched one) and the "ESPN ↗" source. `.is-lead` uses Title 2 and shows the feed's short description; `.is-compact` is a row for the game sheet. Copyright rule: headline, the source's short description and its thumbnail only, always linking out; never article bodies.

**Radar** (`.radar` hooks). `radar.js` draws it. Sectors tinted with each league's `--lg-tint`, the league glyph outside the rim, rings on `--color-separator`, heat-filled blips with a `--color-elevated` stroke, a soft glow ring on 76+ games, and a cobalt sweep wedge that stops under reduced motion. Distance from centre is time to start; blip size and heat are hype. Keyboard: the radar is one tab stop (roving tabindex on the hottest blip); arrow keys move hottest-first, Home/End jump, Enter opens the game. Focus and hover draw a 2px ink stroke and show the tooltip.

## Accessibility checklist

- Text contrast: ink ≥ 13:1, ink-2 ≥ 7:1, ink-3, accent, live, danger and every league accent ≥ 4.5:1 on every surface in both themes. Run `python3 dev/contrast.py`.
- Colour is never the only signal: heat sits next to a number, leagues have a label and a glyph, signals have words.
- Focus: visible 3px ring on every interactive element. Segmented controls and chips are buttons with `aria-pressed` / `role=radio` + `aria-checked`.
- Touch targets ≥ 44px (36px chips in dense rows, with 8px spacing).
- `prefers-reduced-motion`, `prefers-reduced-transparency` and `prefers-contrast: more` are all handled in `tokens.css`.
- Toasts use `role=status`. Sheets are native `<dialog>` with `aria-labelledby`.
- Groups of many similar items (radar blips) get one tab stop with arrow-key movement, not one stop each.
- Clamped text (`-webkit-line-clamp`) uses `overflow: clip`, so focusing a link inside it can't scroll the text out of view.
- No layout shift: reserve space for anything filled in by script (the sport switcher's height, the top-pick row on wide screens, fixed thumbnail boxes, `width`/`height` on every image), and set a sport URL's hero before first paint. `dev/qa.py` reports CLS per view; keep it under 0.1.

## Applied to the site (Run 2)

The main site (`site/index.html`, `styles.css`, `app.js`) now runs on this system. Stylesheet order: `tokens.css` → `components.css` → `styles.css`. `styles.css` holds page layout and the parts only the main page needs (radar stage, runners, detail and tune sheet internals, slider styling) and contains no raw colours; tokens added for it: `--radar-disc`, `--radar-bezel`, `--radar-glow`, `--radar-shadow`, `--color-knob`.

Sport views: the sport switcher in the nav is navigation (`<a class="chip" href="#/nba" aria-current="page">`). In a sport view `body[data-view="sport"][data-lg=<key>]` binds `--lg`/`--lg-tint` for the whole page: the nav shows a `/ glyph NBA` crumb and a 2px accent line along its bottom edge, the hero gets a tinted wash, a league tag and a "The biggest NBA games coming up." headline, and the radar tints its disc, glow and sweep. See `dev/HANDOFF.md` (Run 2) for the routing details.

Radar signature moment: on first draw and on every sport switch the rings open from the centre, the blips land outwards on the bouncy spring and the sweep fades in (`.radar.is-intro`, removed after 2.2s). Off under reduced motion.

## News (Run 3)

`site/news.js` fills `#sportPanel` (between the hero and the rundown) from `data/news.json`, refreshing the sports on screen live from ESPN's news endpoint when the browser allows it.

- **All sports:** "Latest" with one labelled row per sport (36px tinted glyph tile + name, a "NFL news and games ›" link to the sport view, a 2px tint rule), four cards per row. In-season sports come first; four sports show, the rest behind "Show news from N more sports". On phones each row is a swipeable snap carousel of equal cards.
- **One sport:** the sport colour carries the eyebrow; a lead story (2/3) beside a time-ordered "Latest" list (1/3), then a three-column story grid (compact rows on phones). Feature picks favour reporting over the feed's automatic previews and recaps; the list stays in time order. The hero shows an "All sports" back pill next to the sport tag.
- **Game sheet:** "Latest news" (compact cards for stories tagging either team or fighter), with Google News kept below as "More headlines".
- **Freshness:** "Updated X ago" reports the stalest sport on screen. Stories newer than your last visit (per sport, stored locally) or new in a live refresh get the "New" pill; a polite live region announces "N new stories".


## Run 4 (cleanup and QA)

- **Modules:** `app.js` (state, routing, rendering, sheets, live scores), `radar.js`, `news.js`, `util.js` (shared helpers: `esc`, `leagueBadge`, heat colours, time formats), `brand.js`. Plain ES modules with `modulepreload`, no build step.
- **Tokens removed** as unused: `--z-sticky`, `--z-scrim`, `--z-sheet`, `--z-base`, `--z-raised`, `--color-separator-opaque`, `--heat-glow`, `--space-0/24/32`, `--wrap-wide`, `--ease-in`, `--weight-regular`, `--weight-heavy`; also `.league-badge.is-plain` and `BREAKPOINTS` in brand.js. The type-weight tokens for body, callout and footnote and the `--bp-*` values stay: the style guide reads them to document the scale.
- **QA:** `dev/qa.py` screenshots every view at 1400, 820 and 390 in both themes and checks overflow, console errors, CLS, image sizing, links and accessible names.
