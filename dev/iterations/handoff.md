# Handoff

Newest first.

## Dec 4 afternoon, Enoch's feedback on the iPad

He said the landing still looked generated (the text, and no depth in the chart), the big news story should be the
same height as the others, the score looked wonky, and asked for a light/dark switch. Changed: radar bezel, glass,
lit dots and pointer tilt; legend instead of the caption; hero line names the top game; ink scores with a segmented
hype meter everywhere (the score ring is gone); news lead spans two columns at the same picture height; header theme
switch (saved, applied before paint); lead space reserved only while empty (no gap on phones); GitHub link hidden on
phones. acceptance.py now allows the hype meter and the legend dots as heat-scale graphics.

## Layout run 2 of 2, Dec 4 2 AM ET (commit 27d366c)

Enoch's request (same as run 1): "Go back toward the old layout-ish. Right now it's too text heavy, and the thumbnails
are at the very bottom." Critic report in critique.md.

What changed:
- Latest news (all sports, `renderTop` in news.js): five stories instead of four, the first one big (`big` option on
  `storyCard`, `.news-row.is-top > .is-lead` spans 2 columns x 2 rows, title3 headline). `TOP_STORIES = 5`; a second
  round fills in from the same sports when fewer than five have a picture. Phones: the big story full width, then a
  2x2 grid (no sideways scroller, small cards drop the meta line). Tablet: big story full width, 2x2 under it.
  Photos now cover ~600px at 1440 (was ~230px); first photo at y≈1474 desktop, ≈1650 phone.
- Rundown rows are one line on desktop: grid areas "hype match why meta save", the grey line sits in its own middle
  column (`visibility: hidden` when empty so columns line up). Rows 117px → 84px. 12 rows before "Show more"
  (`PAGE = 12`). Desktop page height 5,212 → ~4,770px.
- Top games: lead team marks 88px (were 72), `.lead-team` `align-self: start` so records line up; phones show two
  up-next tiles instead of three (`.lead-next li:nth-child(n + 3)` hidden). Reserved heights: 350px desktop, 630px
  tablet, 575px phones (`align-content: start`).
- Gap before Rundown when news shows is clamp(56px, 6vw, 88px) (was the 80–144px section gap); gap above news
  48–64px. Hero separator dot hidden on phones.
- Copy: "How the score works" subtitle → "Five signals, each scored 0 to 100. Hype is their weighted average."; sources
  line shortened to two short sentences.
- Gate fix: the first build ellipsized the phone row meta and the up-next tile line, which cut networks to "Pr…" /
  "Paramou…". Reverted to wrapping so the network is always readable.
- Checks: QA 0 issues at 1440/820/375 (CLS ≤ 0.001), acceptance passes (no rule changes), 21 tests, contrast passes.
  Critic gate: FIX (the ellipsis above), fixed in one round, then shipped.

Still open:
1. The top four games show in the lead and again as rundown rows 1–4. Option: start the list at No. 5 when the lead
   shows (`<ol start="5">`), or mark rows 1–4 compactly.
2. At 820px the Live now strip truncates team names ("H…", "Nu…"); use the phone abbreviations (ATL/NY) below 1024px.
3. Desktop: ~100px of empty space under the big news story's headline beside the taller 2x2; a one-line summary
   (`news-desc`, one line) or a slightly shorter big image would balance it.
4. Phones: hero meta is two lines when data is stale ("Data may be out of date. Last updated 4 days ago" / "Tune the
   score"); with fresh data it's "Updated 2h ago". Consider "Updated 4d ago · may be out of date".
5. Phone rows wrap the network onto a second meta line when it's long ("Prime Video"); dropping the league label in
   sport views would save it.
6. Radar items from run 1's critic (disc ~560px, halos on top dots) are still untouched.

## Layout run 1 of 2, Dec 4 1 AM ET (commit 2c8dc7f)

Enoch's request: "Go back toward the old layout-ish. Right now it's too text heavy, and the thumbnails are at the very
bottom." Reference layout: v4.2 (8172a1b). Critic report in critique.md.

What changed:
- Page order is hero → radar band → top games → Latest news (photos) → rundown → How the score works → footer.
  Desktop page height went from 8,174px to about 5,200px; the first news photos are at y≈1480 (were ≈5,350).
- Top games (`#lead`, `renderLead` in app.js, replaces `pickTop` and still sets the "How it works" example): a card
  with both team marks at 72px (56px on phones), the score in a heat ring (`.score-ring.big-score`, stroke =
  `--heat`), team names and records, one meta line (event or league · time · first network), "Add to calendar" as the
  page's one soft-blue button and "Why it's No. 1". The next three games are tiles beside it (stacked under it below
  1024px): two marks, "A at B", time · network, the score in heat text. Card and tiles open the game sheet and link
  to their radar dots on hover. Reserved height (340px desktop, 610/615px tablet/phone) keeps CLS at ~0.
- News (news.js): all-sports view shows one row of four photo cards (best story with a picture from each of the first
  four in-season sports), images load eagerly so they show straight away; "More news by sport" opens the old
  per-sport groups, then "Show news from N more sports". Sport view: lead story + four latest; "More X stories" opens
  the grid. `news.expanded` became `news.level` (0/1/2), reset on view change.
- Grey thumbnails: in the sandbox ESPN images are blocked, and in full-page captures lazy images below the fold never
  load, so they showed as grey boxes. Real images render (checked with --fake-images); the top row is now eager.
- Rundown: 15 rows first, "Show 25 more games" after (`PAGE`/`MORE` in app.js). Records dropped from the rows (ranks
  stay, records are in the lead and the sheet). One grey line under the matchup (event name, else the row reason),
  one line max, ellipsis. Time and "League · TV" right-aligned. Phones: the grey line goes and time · league · TV is
  one line under the matchup. Row layout is now grid areas in components.css; the old styles.css overrides are gone.
- Checks: QA 0 issues at 1440/820/375 (all CLS ≤ 0.001), acceptance passes (no rule changes), 21 tests, contrast
  passes. Critic gate: SHIP on round one.

What the critic still flags (non-blocking):
1. Desktop rundown rows are ~117px (three lines) with ~570px of empty middle between names and time.
2. The top four games show in the lead and again as rundown rows 1–4.
3. Phone rows 11–15 showed no logos in the full-page capture (likely lazy loading; reserved space, no shift).
4. Phones: the hero's separator dot wraps onto its own line; in the lead a two-line team name sets the records 10px
   out of line with the other side.
5. The third "up next" tile wraps "Prime Video", so its score sits lower than the others.

What run 2 should do:
1. Rundown rows: put the grey line on the same line as the away team (desktop) or move it into the empty middle as
   a right-of-names column, to get rows back to ~80–90px. Consider starting the ranked rows at No. 5 when the lead is
   showing (rows 1–4 are in the lead), or marking rows 1–4 compactly; keep the `<ol>` order honest (`start="5"`).
2. Small fixes: tile meta to one line (`white-space: nowrap; overflow: hidden; text-overflow: ellipsis` on `.r-sub`);
   `.lead-team` `align-self: start` with names clamped so both records line up; hide the hero `.sep` on phones.
3. Then look at the critic's radar items (bigger disc ~560px, halos on top dots) only if Enoch's request is met;
   keep colour rules.
4. Screenshot with --fake-images and scroll the page before full-page captures (or temporarily force eager images) so
   lazy logos and photos are judged fairly.

## Run 15 (last of the series), Dec 3 2:56 PM ET (commits 7216b51, 24a08e4)

What changed (critique item 2; run 14's best next move 2, run 13's move 3, run 12's move 3; research: Apple HIG
"Toolbars", Baymard "Essential Sort Types", Ryo Lu's YC website roast):
- Rundown controls are one line of text in the section header: "Rundown · 204 games, 4 live now" on the left, then
  "Next 7 days ⌄" and "By hype ⌄" (native selects styled as text: `.menu-field` in components.css, `field-sizing:
  content` so the width follows the choice), a plain search (`.search-field.is-plain`: glass + "Search teams", no
  fill, hairline underline on hover/focus, 2px focus underline on keyboard focus) and the two checkboxes. Three groups,
  no backgrounds, no tint. Below 1200px the controls wrap under the title; on phones menus, then checks, then search
  (`.toolbar::after` line break + `order`). Phone controls went from ~275px to ~130px.
- The pill segmented controls are gone from the site: `#windowSeg`/`#sortSeg`, `setSegmented`, the data-hours /
  data-sort click branches and the radiogroup arrow-key handler were removed from app.js. `.segmented` CSS stays in
  components.css (unused on the site now).
- The all-sports lede follows the window: "Every game in the next 7 days, ranked by hype." (static HTML matches the
  default, so no shift). Fixes the "two weeks" vs 7 days mismatch.
- Style guide (site/design.html) rewritten for the current system: six rules as a hairline list, warm neutral swatches
  plus accent/status/heat-text, the heat scale, the current type ramp, a radar rules table on a black band, and live
  components (buttons, sport tabs, rundown controls, hairline game rows, sheet, toast, states, news). Dropped the v3
  cobalt/yellow copy, sport identity tiles, chips, reason pills, top-pick card, game cards, the serif accent and the
  fake hero radar. The theme switch is a text menu too. Rules are static HTML (rendering them from JS caused CLS 0.5).
- Design system artifact (Circled, Design System type) synced to v4: tokens.json colours/type/layout from
  site/tokens.css (+ heat-text-3/4, serif and accent-scale removed, legacy brand/signal tokens marked legacy),
  bundle.css = site/components.css, new README brand book, updated GameRow, SportSwitcher (text tabs), SearchField
  (plain), HeatMeter, Button and Cover previews, new MenuField; removed TopPickCard, GameCard, Chip, ReasonPill,
  SegmentedControl.
- Checks: QA 0 issues at 1440/820/375 (both commits), acceptance passes (no rule changes), 21 tests, contrast passes.
  No motion changed. Pages build and deploy green for both commits.
- Critic gate: SHIP on round one. Its nit (search text only ~116px wide) fixed before shipping (padding-right 32px).
  Non-blocking: picking "Next 14 days" widens the menu ~7px and nudges the controls beside it (user-initiated).

What the critic still flags (critique.md): 40-row wall with no lead treatment and 185px phone rows, filler reasons (1);
news card grid (3); radar labels detached/colliding and none on phones, league naming drift (4); sweep bloom and
off-screen animations (5); empty black either side of the disc, tabs off the column (6); Tune sheet presets, thumbs
and a 343px mobile width (7); game sheet balance and "Searches" label (8); accordion + floating chart (9); template
footer (10); live block a third layout (11); hero meta far right (12).

Best next moves (for whoever picks this up after the series):
1. Rundown hierarchy (item 1): a lead treatment for 75+, 64px desktop / ~80px phone rows, the reason under the
   matchup, 15–20 rows before "Show more". Biggest remaining "generated table" tell.
2. News (item 3): one text-first list of 6–8 headlines tied to the top games, full headlines, small thumb right.
3. Band readout and ledger (items 4, 6): top three as a numbered ledger beside the disc (under it on phones), numerals
   at the dots, linked on hover; pause radar animations off-screen (IntersectionObserver) while there.

## Run 14, Dec 3 1:57 PM ET (commit 74cde9e)

What changed (critique items 2 and 4; run 13's critique item 6 and best next moves 1, in part, and 2; research:
Ström-Awn "UI Density" and "The paradox of polish", YC design review on the type ramp):
- The top game block (`#feature` / `#topPick`) is gone. No. 1 was shown four times (radar label, block, row 1,
  method caption); now it is the radar's first name and rundown row 1. `renderTopPick` became `pickTop`, which only
  picks the worked example for "How the score works". The rundown starts 56–80px under the band
  (`.showcase + .rundown`). `.pick-card` CSS stays in components.css because the style guide still shows it (run 15
  updates the guide). The calendar button is still in the game sheet.
- Radar motion follows one clock: the top-three halos no longer pulse every 2.8s on their own; they sit at 0.3
  opacity and catch light (1 → 0.3, scale 1.2 → 1) as the beam crosses them (`halo-catch`, 7000ms, same `--t` delay as
  the glow and ping). Live rings breathe slower and smaller (4s, scale 1.7, 1s stagger). Reduced motion unchanged
  (still ring at 0.5).
- Section titles (`t-title1`: Rundown, Latest news, How the score works, sport-view titles) are 26–32px
  (`clamp(1.625rem, 1.45rem + .6vw, 2rem)`, 1.12, −0.008em) instead of 34–48px, so the 36–44px hero is the one
  headline. tokens.mjs + regenerated tokens.css.
- acceptance.py: the game-sheet check opens the sheet from rundown row 1 (`#games .game-row .matchup`) instead of the
  removed block's "Why it's No. 1" link. Changed on purpose for this critic-approved change.
- Checks: QA 0 issues at 1440/820/375, acceptance passes, 21 tests, contrast passes, 60fps at 4x CPU throttle on a
  390px phone (p95 16.7ms).
- Critic gate: SHIP on round one. Its nit (dead `.pick-card` selectors in app.js) was removed before shipping. It
  notes that on phones the four live rows now sit between the band and game No. 1 (acceptable: live first).

What the critic still flags (critique.md): radar labels colliding with ring labels and live rings, unlabelled
strongest glow in #/nba (1); disc ~480px with ~480px of black each side, lonely caption (3); toolbar pill clutter (5);
185px phone rows (6); filler "why" column and missing team marks (7); news card grid (8); live block a third table
style (9); accordion + floating chart (10); game sheet balance and the "Searches" heading (11); tabs off the column,
counts, naming and "two weeks" vs 7 days copy (12).

Best next moves:
1. Band readout (item 3): with the block gone, use the empty right side of the band for a readout of the hovered or
   focused dot (top game by default: matchup, time, channel, one why line, Add to calendar), and grow the disc toward
   ~560–600px at ≥1200px. Numbers beside their bars (Tsai), no facing bars (Healy).
2. Rundown toolbar (item 5): "Next 7 days ⌄" and "By hype ⌄" as text menus, hairline search, one result count
   (Baymard, Stripe filter controls). Also fixes the "two weeks" vs 7 days copy.
3. Radar label collisions (item 1): add live rings and the hub to the name-label blocked boxes; check #/nba at 1440.

## Run 13, Dec 3 12:57 PM ET (commit f10ca94)

What changed (critique items 2 and 3, in part; run 12's best next move 1, ring-label half; run 10's dot-scale move;
research: orbital boundary labelling, rhtmlDonut, d3fc label layout, Impeccable anti-patterns, Bakaus on Latent Space,
Smith on the WAI-IG list):
- One dot size scale for every game: `sizeOf = 2.3 + 8.7·(score/100)^1.7` in radar.js (was 3–4.5 for cold dots and
  6.5+ for hot ones, a jump at 55). A 40 is now visibly smaller than a 54, and a 54 sits just under a 55. Hot dots are a
  little smaller than before (82 → ~8px), so the CFB cluster reads as separate dots. `pos[id]` now carries a hot flag
  (4th element) and the label code uses it instead of the old `size > 4.6` test.
- No permanent glow. `.blip-glow` is `opacity: 0` at rest and `glow-flare` runs .9 → 0 by 40% of the turn, so warm dots
  only glow just behind the sweep (a phosphor trail); radius 3.2× → 2.6× the dot. Under reduced motion there is no
  glow; the top three keep a still heat ring at 0.5 opacity instead (`.blip-halo` no longer `display: none` there).
- Ring labels ("1 day" … "7 days") sit centred on their rings along one radius, at whichever of 48 angles (every 7.5°)
  has the fewest dots under it: warm dots count triple and want a 28px berth (their names are placed next), a spoke
  costs 1, the lower half costs up to 2 so the scale stays on top unless the top is busy. Candidates where the labels
  overlap each other or a league name are rejected. The outer label sits just inside the rim. With the 12 o'clock line
  freed, the home radar names three games (was one) and NBA names three (was two at 1440).
- Checks: QA 0 issues at 1440/820/375, acceptance passes (no rule changes), 21 tests, contrast passes, 60fps at 4x
  CPU throttle on a 390px phone (p95 16.7ms). Pages build and deploy green.
- Critic gate: FIX on round one ("7 days" half off the rim at 6 o'clock; reduced-motion frame lost the top-3 mark),
  both fixed, then SHIP. Gate's non-blocking nit: on home at 1440 a cold dot touches the top of "Wake Forest–Miami".

What the critic still flags (critique.md): No. 1 shown four times and ~300px of empty band each side of the disc (1);
blue heat step (50–54) vs the blue button, rows blue where dots are white (2, rest); disc ~250px at 375 because sector
labels sit outside the rim, tabs hard-cut with no fade (3, rest); 96px rows, empty note column, 40 stars (4); toolbar
pill pile (5); H2s bigger than the H1 (6); copy and naming mismatches (7); game sheet numbers and headings (8); edges
off the 1080 column (9); accordion of one-liners (10); news card grid (11); Tune dialog presets and handles (12).

Best next moves:
1. Band readout (item 1): delete `#feature` and use the empty right side of the band for a top-game readout that
   follows the hovered/focused dot (the hover link from run 11 already exists). Rundown then starts at No. 2. Biggest
   remaining layout gain and makes the radar do work.
2. Heading scale (item 6, cheap): H2 to 28–32px with the count inline in ink-2, so the H1 leads again.
3. Toolbar (item 5): "Next 7 days ⌄" and "By hype ⌄" as text menus, hairline search, My teams only once something is
   followed (Stripe filter controls, Friedman, HIG pull-down buttons).

## Run 12, Dec 3 11:56 AM ET (commit cace813)

What changed (critique item 1, part of 10; run 11's best next move 1; research: Rauno on the Vercel homepage, Mobbin's
homepage write-up, Muth on text in charts):
- The hero is a quiet, left-aligned label instead of a centred 64px SaaS hero: `t-hero` is now 36–44px
  (`clamp(2.25rem, 1.9rem + 1vw, 2.75rem)`, 1.08, −0.022em; tokens.mjs + regenerated tokens.css), the lede (17px grey,
  60ch) sits under it, and "Updated · Tune the score" sits on the lede's baseline at the right (≥768px; stacked
  under the lede on phones). Hero is ~140px at 1440 (was 256px) and the band starts at y≈206 (was 308).
- The lede no longer says "across 13 leagues" (only 10 show in the sample): "Every game in the next two weeks, ranked
  by hype." Same string as the static HTML, so no shift. The og/twitter descriptions, footer and README still say 13
  leagues (that's the number tracked; left alone).
- Radar fits the first screen: at ≥768px the stage is 624:568 instead of square, and radar.js reads the stage's
  aspect ratio for the viewBox height (`H`), so the top and bottom only keep one label line of margin while the sides
  still hold the league names. Sweep div sizing follows (separate width/height %). New size rule:
  `clamp(540px, (100svh - 318px) / .9103, 760px)`. At 1440x900 the disc is 484px (was 408) and the whole radar,
  NHL label included, ends at y≈853; at 1920x1080 the disc is 575px. Band top padding 32→24, tabs-to-radar gap 24→16,
  hero top padding 40→32, band margin 40→32.
- At ≥1200px the key ("Closer to the centre starts sooner…") sits beside the disc, bottom-left, left-aligned 21ch,
  like a chart note (Muth). Below 1200px it stays centred under the disc.
- Checks: QA 0 issues at 1440/820/375 (cls ≤0.001), acceptance passes (no rule changes), 21 tests, contrast passes.
  No new animation (the sweep is only resized), so no throttled fps run. Pages build and deploy green.
- Critic gate: SHIP on round one, with one polish item (meta 3–4px below the lede's baseline) fixed before shipping
  (`align-self: last baseline` on both).

What the critic still flags (critique.md): live games piled within 40px of the centre (2); top game shown twice, empty
right half of the block (3); pipeline copy (4); rundown controls a pile of chips (5); 96px rows, empty reason column,
40 star outlines (6); row hover card overhangs the dividers and underlines names (7); template news portal (8); game
sheet first screen (9); league names CFB/NCAAB/EPL vs tab names (10); tab strip 1360px wide vs the 1080 column, ring
labels on dots and the "Texas Tech–Utah 82" callout (11); footer, dark header seam (12).

Best next moves:
1. Radar labels and names (items 10, 11): sector labels use the tab names (College Football fits at 12px outside the
   ring now that the stage is bigger), ring labels at ~40% and moved out of the 12 o'clock line or off game labels,
   tab strip and its rule on the 1080 column with an edge fade on phones.
2. Live dots (item 2): `LIVE_R` is R*0.13 (~31px at 1440); push it to ~0.2 and fan live games by angle so the four
   rings stop overlapping each other and the hub.
3. Rundown toolbar (item 5): "By hype ⌄" pull-down (HIG), range as plain text like the sport tabs, search behind an
   icon, My teams a text toggle. Then row hover inset to the dividers without the underline (item 7, cheap).

## Run 11, Dec 3 10:56 AM ET (commit 32dba40)

What changed (critique item 1, also run 10's item 2; research: IEEE VIS 2024 "Visual Aids on Reading Numeric Data
Tables", the EU data-viz guide on tables, Baymard on split list/map views, Creative Boom on Apple Sports):
- Hot hype numerals take their heat colour: 76–89 orange, 90+ red, in the rundown rows, the top-game block and the game
  sheet. 75 and below stay ink and only the bar carries warm. New tokens `heat-text-3` / `heat-text-4` (light #B0470A /
  #BF381C, darkened for AA, ≥4.9:1 on every ground; dark uses the raw #FF9A2E / #FF6A45) and both are in
  contrast.mjs. CSS: `:is(.hype, .big-score, .d-score)[data-heat="3|4"] > .num` in components.css; the containers carry
  `data-heat` from app.js.
- The row heat bar fills its 64px column (was a 40px stub), so its length reads as a share.
- The list and the radar point at each other: hovering or focusing a rundown row, the top game or a live line rings
  that game's dot on the radar (`markBlip()` in radar.js: white ring with a 320ms settle, dot scaled 1.4); hovering a dot
  lights its row/top game/live line (`onHover` in `bindRadar`). Only visible when both are on screen. The ring doesn't
  animate under reduced motion (`.radar *` rule).
- acceptance.py: hype numerals (`.hype > .num`, `.big-score > .num`) now count as heat elements in the colour rule.
  Changed on purpose for this critic-approved change.
- Checks: QA 0 issues at 1440/820/375, acceptance passes, 21 tests, contrast passes, 60fps at 4x CPU throttle on a 390px
  phone with the radar running and a hover ring up (p95 16.8ms).
- Critic gate: FIX on round one: colouring every warm numeral (55+) turned 23 of 40 rows brown and the light amber
  didn't match its yellow bar; the ring replayed as the pointer moved inside a row. Fixed (hot only; early return when
  the same game is already linked), then SHIP.

What the critic still flags (critique.md): centred SaaS hero pushing the radar down, disc and caption under the fold on
phones (2); disc ~410px, dark band barely darker than the page (3); ring labels colliding with game names, live rings
piled up, sector names not matching tabs (4); top game shown four times (5); pipeline copy and the empty reason column
(6); rundown controls look like a web form (7); Live now looks dead (8); game sheet first screen (9); Tune panel
presets and thumbs (10); tabs off the column, "13 leagues" with 11 tabs (11); template news grid and footer (12). The
run 10 radar dots item (139 identical grey specks) wasn't re-raised but is still open in the code.

Best next moves:
1. Hero and radar fit (items 2 and 3): one left-aligned 34–40px line, "Updated…" moved by the tabs, the band starting
   ~200px down, and the disc grown to ~560px so it and the caption land above 900px. Biggest first-screen gain left.
2. Radar labels (item 4): ring labels off the game names (add the name-label boxes to the ring-label crowd check, or
   move ring labels to a sparse sector), one league short form shared by tabs and sectors.
3. Rundown header (item 7): range as plain text like the sport tabs, search behind an icon, My teams and Show finished
   in one text menu. Then the shorter default list (15 rows, "Show 25 more").

## Run 10, Dec 3 9:57 AM ET (commit c8c70ac)

What changed (critique item 7 and part of 3; run 9's best next move 1; research: WWDC20 "Details of UI Typography",
HIG Typography tracking table, Geist's two text greys, Jim Nielsen's "AI Aesthetic" thread, HIG Lists and tables):
- No more tracked all-caps micro-labels. `t-eyebrow` is 12px medium, 0em, no `text-transform` (was 11px, +0.06em,
  uppercase). That covers league tags, the live strip's league column, the top-game kicker ("CFB · Top game · …") and
  the radar sector labels (semibold 11px, no caps). Acronyms stay caps because that's how they're written.
- League short forms as the league writes them: "LaLiga" and "Serie A" (were "LIGA", "SERIE") in brand.js. The game
  sheet header shows the display name once ("College Football", was "CFB College Football").
- One secondary grey in light: `color-ink-3` #707075 → #6E6E73 (same as ink-2). Dark keeps #A1A1A6 / #8E8E93.
- Inherited tracking fix: `.ds-base` letter-spacing is now the footnote value. em tracking inherits as a fixed length,
  so every 13px element that only set a font-size had been inheriting 17px's −0.022em (about −0.03em).
- Rundown rows: time on top, then one quiet "CFB · ABC" line (`.meta-sub`), instead of league / time / network stacked.
  On phones the sub-line always takes its own line so every row has the same rhythm. Style guide sample row updated.
- Live strip league column 44 → 52px (46px on phones) to fit "Serie A".
- Checks: QA 0 issues at 1440/820/375, acceptance passes (no rule changes), 21 tests, contrast passes. No motion
  touched.
- Critic gate: FIX on round one (phone rows where "NCAAB · ESPN" sat beside the time), fixed with `flex-basis: 100%`.

What the critic still flags (critique.md): radar is 139 identical grey specks with 21 hot dots clumped in one corner,
caption untrue for most dots (1); below the band nothing moves and heat is only 3px dashes (2); 40 identical ~96px rows,
3,950px (3); rundown header pill pile (4); disc ~410px and caption below the fold at 1440x900, tabs wider than the
column (5); pipeline copy, repeated notes (6); NCAAB/EPL vs "College Hoops"/"Premier League" still two names (7, part);
lead block half-empty and top game shown four times (8); game sheet dossier (9); same-template sections below (10);
radar collisions, live rings stacked in a column (11); dark band edges (12).

Best next moves:
1. Radar dots (item 1): one continuous size scale for every game (about 3–11px by score) so "bigger means more hype"
   is true for the grey ones too, and spread the hot CFB clump; halo and ping on No. 1 only. Keep cold dots grey (run
   6's Muth reasoning) unless the critic gate prefers a dim heat tint.
2. Rundown length and rows (item 3, still): show 15 rows with one "Show 25 more" (NN/g: one level, labelled), day
   headers in By time, start at No. 2 while the lead block shows.
3. Toolbar (item 4): range as plain text like the sport tabs, search behind an icon, My teams/Show finished in one
   text menu. Linear's "structure felt not seen" and Butler's subtraction both point here.

## Run 9, Dec 3 8:57 AM ET (commit dbce5ad)

What changed (critique items 2, 6 and 7, part of 1; run 8's best next move 1; research: Roselli on floating CTAs,
Butler on subtraction, Apple HIG base/elevated dark backgrounds, YC Design Review on scroll-triggered motion):
- The floating dark-glass bar under the radar is gone ("204 games, ranked by hype · Next 7 days · 4 live now · See the
  rundown"), with its JS (`renderCtaBar`, the tabs observer, `countUp`) and CSS. The band now ends after the caption:
  about 100px less black at 1440. The band's screen-reader heading still follows the window (`renderBandTitle()`).
  The Live now group right below the top game replaces the bar's "4 live now" link.
- "Up next" (hype ranks 2–5, identical to rundown rows 2–5) is gone. The top game is no longer a white shadowed card:
  it's a borderless block under the band, score numeral first like a rank, then teams, reasons (max 62ch), meta and
  actions. No hover lift. Feature top padding is 64px (was the 80–144px section gap), and the rundown after it starts
  `clamp(64px, 7vw, 96px)` lower (`.feature:not([hidden]) + .rundown`). Empty-state reserve 300px (420px on phones).
- The top score no longer counts up from 0 on scroll; it's simply there, and only its heat underline draws in once
  (immediately under reduced motion).
- Dark mode: page #0E0E10 → #161618, wells #1E1E21, cards #222225, sheets #262629 (#2A2A2E failed ink-3 at 4.38:1),
  theme-color meta updated. The pure-black band gets 1px white-8% hairlines top and bottom in dark only (OS dark
  without data-theme="light", or data-theme="dark").
- Checks: QA 0 issues at 1440/820/375, acceptance passes (no rule changes), 21 tests, contrast passes. Motion only
  removed, so no throttled fps run.
- Critic gate: FIX on round one (hairline under the top game plus a full section gap floated in space), fixed by
  dropping the hairline and shortening the gap, then SHIP. Deploy confirmed (build and deploy jobs green).

What the critic still flags (critique.md): radar disc ~410px at 1440x900, NHL label and caption under the fold, no
"live" cue under reduced motion (1); greys everywhere, two near-identical greys #6E6E73/#707075, 65 tiny caps league
tags, tight small-text tracking (3); 4,500px of identical 98px rows, empty note column (4); rundown controls as three
pill containers (5); top game still appears as rundown row 1 and in How it works (6, smaller now); pipeline copy (8);
three names per league (9); game sheet right column runs out (10); news grid, method accordion, footer (11); tabs
wider than the column, "2 days Texas Tech–Utah 82" (12).

Best next moves:
1. Type and grey pass (item 3): merge ink-2/ink-3 in light to one secondary grey, drop the per-row league tag on sport
   views and make the remaining tags sentence-case 13px, small-text tracking to 0. Cheap, page-wide, and the critic
   ranked it as the main "dead" cause.
2. Rundown rows (item 4, still run 8's move 1): note as a muted second line under the teams, "Fri 8:00 PM · ABC" on
   one line, ~72px rows, 20 rows by default. Start the list at #2 when the top game block is showing.
3. Radar fit (item 1): with the bar gone, trim the 436px reserve in `.radar`'s clamp (styles.css) so the disc grows
   and the caption lands above 900px; a still beam under reduced motion.

## Run 8, Dec 3 7:56 AM ET (commit 3e26939)

What changed (critique item 1, run 7's best next move 2; research: F1 Live Timing, Apple HIG Live Activities, the
HackerNoon trust piece, Scott O'Hara on live regions, Linear's calmer refresh):
- "Live now" group above the ranked rundown (`#live`, `renderLive()`/`nowRow()` in app.js, `.now*` in styles.css):
  one line per game in progress, scorebug order: league (on mixed views), team, score – score, team, clock. The leader
  is full weight, the trailing side grey; 20px tabular scores; two across from 820px, one column below. Hairlines and
  space only, no card. Below 420px on mixed-league views names switch to abbreviations (ATL 116 – 90 NY). Live games
  leave the ranked list while they're on, so nothing shows twice; the count still says "204 games, 4 live now".
- A score that changed since the last render gets a 1.8s neutral tint (`.now-sc.is-new`, fill-3, no colour); nothing
  else on the lines moves (F1's lesson). Off under reduced motion.
- Radar: live games sit on a "now" orbit at 0.13R round the hub, starting at their league's angle and stepped apart so
  rings don't touch (they used to stack on the hub, invisible). Static heat-4 ring plus a slow 2.6s pulse ring,
  staggered 650ms per game; no halos on live dots. While live games exist, nothing else is drawn inside their orbit
  (`liveFloor`). Pulse ring hidden under reduced motion.
- "4 live now" in the floating bar under the radar is a link to the group (`.cta-live`).
- Checks: QA 0 issues at 1440/820/375, acceptance passes (no rule changes), 21 tests, contrast passes, 60fps at 4x CPU
  throttle on a 390px phone (worst frame 16.8ms, same as before).
- Critic gate: FIX on round one (soon-starting dots inside the live orbit, "Trail Bla…" cut at 375, no bottom edge on
  the group, double ring stroke under reduced motion), all fixed, then SHIP.

What the critic still flags (critique.md): disc small and cropped at 1440x900, grey left half, wedge sweep, ring
labels on the 12 o'clock spoke, no name on mobile (2); CTA bar + Top game + Up next repeat the list (3); 40 identical
98px rows with an empty note column (4); timid heat dash in the list (5); five rundown controls, inactive segment
labels at 4.26:1 (6); data-dump copy and naming mismatches, hero says "two weeks" and "13 leagues" vs the 7-day
default and 10 tabs (7); news grid, method accordion, three-column footer (8); game sheet hierarchy (9); dark band
seam (10); tune sheet pills (11); tabs and dividers off the 1080 column (12).

Best next moves:
1. Rundown rows (items 3 and 4): drop Up next and the CTA bar's count-up; note as a muted second line under the teams
   (UFC event name too), rows ~76px, 20 rows by default. The live lines now show what a compact row can look like.
2. Copy and controls pass (items 6 and 7): hero matches the window and league count; plain reasons instead of
   "Wikipedia views up 2.3×"; one league name set; inactive segment labels to ≥ #5E5E63; fold My teams/Show finished.
3. Stale live data (WWDC26 staleDate): if the live loop hasn't heard back in ~3 minutes, stop the pulse and show
   "updated 3m ago" on the Live now heading. Small, honest, and keeps "alive" from lying.

## Run 7, Dec 3 6:56 AM ET (commit 7e5a0c6)

What changed (critique items 1, 6 and 7; research: Wilke on direct labels, the Vega-Lite label layout paper, Muth
on annotations, Superhuman on dark text; also run 6's best next move 1):
- The radar names its hottest games on the disc: "Texas Tech–Utah 82" (name white 90%, score 58%, 11px tabular,
  dark outline, hairline leader when offset). `nameLabels()` in radar.js tries 8 spots at 3 distances around each dot
  and takes the first that stays inside the disc (corners within R − 6·ks), clears warm dots, ring and league labels,
  earlier names and leaders, and, without a leader, sits nearer its own dot than any other warm dot. Only 55+ games
  (same rule as colour), hottest first, live games skipped, and it stops at the first name that won't fit, so a named
  dot is always one of the very hottest. Up to three per view; cold or crowded views (EPL, home on a phone) show none.
  Names fade in after the dots land (1100ms delay) and are static under reduced motion.
- Warm dots in the same league that overlap are eased apart along their ring (angle only, radius is still start
  time; hottest moves least), so the home CFB clump reads as separate dots instead of halos on halos.
- Ring labels sit on whichever side of the 12 o'clock spoke has fewer dots under them (warm dots count triple). On
  the sample data that's the left on home and NBA, the right on NHL. This freed the CFB clump so the #1 game gets named.
- Tertiary grey `color-ink-3` #7A7A7F → #707075 (4.72:1 on the page, was 4.09). contrast.mjs floor for ink-3 raised
  from 3.4 to 4.5, with one exception: 4.3 on `color-bg-grouped` (wells). ink-3 is not used as text on wells today;
  keep it that way or darken it.
- Heat colour and step use the rounded score in the rundown bar and on the radar, so a "55" never shows the cold colour.
- Checks: QA 0 issues at 1440/820/375, acceptance passes (no rule changes), 21 tests, contrast passes. Motion added is
  a one-off opacity fade, so no throttled fps run.
- Critic gate: FIX on round one (names crossing the rim or sitting off the disc because the bounds test used the SVG
  square; leaders not treated as obstacles; names stacking beside the wrong dots), all fixed, then SHIP.

What the critic still flags (critique.md): live games are a knot at the hub and "4 live now" is only text (1, live
part); the first screen still crops the NHL label and caption at 1440x900 and ends in ~150px of black (2); Top game +
Up next repeat rundown rows 1–5 (3); the 40-row rundown with an empty reason column (4); data-dump copy in reasons,
top card and sheet (5); dark-mode band seam (8); naming mismatch rim vs tabs, tab bar wider than the column (9); tune
sheet pills (10); news grid and three-column footer (11); game sheet header and mobile row wrapping (12). Gate notes:
on home 1440 "Texas Tech–Utah 82" sits on the same line as the "2 days" ring label (add ~4·ks vertical clearance to
ring-label boxes); text width is estimated at 0.6em per character (safe, slightly wide).

Best next moves:
1. Rundown as the alive part (items 3 and 4, scorebug research): drop Up next and fold the top game into an expanded
   first row; rows ~64–72px with matchup and time/live score on one line, reason as a quiet second line or nothing;
   live games in a "Now" group at the top; break after 12 rows by day using the existing `day-head`.
2. Live on the radar (item 1): fan live games on a small "now" orbit instead of stacking them on the hub, with a tiny
   score tag, and make "4 live now" a control that jumps to the Now group. Saarinen's test: motion from data, not loops.
3. Dark mode stage (item 8) plus first-screen fit (item 2): page ~#161618 in dark or hairline band edges; move the
   caption into the CTA bar and end the band where the content ends.

## Run 6, Dec 3 5:56 AM ET (commit 637f66d)

No run 5 entry or commit exists: the 4:56 AM run left nothing in the repo, so this run picked up from run 4's notes.

What changed (critique items 1, 2 and part of 9; research: Muth/Datawrapper on grey context and colour only for
highlights, the serif-renaissance piece plus Krebs from run 1; also run 4's best next moves 1 and 3):
- Hero: "The games worth circling." is all sans now. The Instrument Serif italic accent and its font request are gone
  from index.html; app.js sets the tagline as plain text (`accentLast` removed). `type-hero` is fluid 40–64px (was
  48–80) at -0.025em, so it's one line on desktop and two balanced lines on a phone. `.accent-serif` CSS and the
  serif token stay only because design.html still uses them (run 15 updates the style guide and can delete them).
- First screen: hero top padding 64 to 48px on desktop, band margin 64 to 40px, band padding 48/64 to 32/48px, tabs to
  radar gap 32 to 24px. On screens 768px and wider the radar is sized by viewport height,
  `clamp(540px, (100svh - 436px) / .878, 720px)`, so the whole disc fits: at 1440x900 the disc runs y=474 to 882
  (was 673 to 1218, centre below the fold). Tall screens still get the 720px radar. Phones are width-bound as before.
- Radar heat: games under 55 are plain white dots at 30–62% opacity and 3–4.5 radius (smaller and fainter the colder),
  via `--radar-cold` (white on the band, a grey for light-disc radars like the style guide). Warm games keep the heat
  colour, glow and ping. 89% of dots used to be periwinkle; now the colour on the disc is only the games worth
  looking at.
- Ring labels 11px at white 60% (were 10px at 38%, under AA). Radar text scale `ks` now keeps 11px about 11px on screen
  when the radar draws below 720px (min 1.15, was 1), so phone labels went from ~9px to ~11px.
- Tried and dropped: a permanent name label on the hottest dot. It landed on the CFB sector label and the halo clump.
- Checks: QA 0 issues at 1440/820/375, acceptance passes (no rule changes), 21 tests, contrast passes. No new motion,
  so no fps check.
- Critic gate: SHIP on round one. Deploy confirmed (build and deploy jobs green).

What the critic still flags (critique.md): the top five games overlap in one CFB clump with halos on halos (2); the
sweep reads as a grey loading wiper and live games are near-invisible (3); Top game + Up next repeat rundown rows 1–5
(4); 98px spreadsheet rows, time on three lines, live games buried (5); five controls and tune-sheet pills (6); dark
mode band seam (7); news card grid (8); radar names "SERIE"/"LIGA" vs tabs, "7 days" on top of rim dots (9); How it
works accordion (10); loose game sheet (11); floating CTA bar (12). Gate's non-blocking notes: at 1440x900 the disc is
now ~410px with a lot of black either side (cut the 436px reserve to ~400 or let sector labels use the box padding);
move ring labels off the 12 o'clock spoke. Copy note from research: "worth" is on Procopio's list of AI accent words;
the tagline is the brand line, so that's Enoch's call.

Best next moves:
1. Untangle the hot clump and name the top games (item 2 + gate note 1): spread the top 10 within their sector by
   nudging angles apart (keep radius = time), one ring per game, and short names beside the top 3 placed where they
   don't hit sector labels (test both sides, pick the free one). Use sector names that match the tabs (item 9) and move
   ring labels to the emptiest spoke. Then trim the 436px reserve so the disc grows back towards ~460px.
2. Rundown as the alive part (item 5): time on one line ("Fri 8:00 PM · ABC"), live games in a "Now" group at the top
   with a breathing dot, ~72px rows, star only on hover/focus/saved. Fold Top game into row 1 and drop Up next (item 4).
3. Dark mode stage (item 7): page #151517 in dark, hairline band edges, so the band is still the contrast moment.

## Run 4, Dec 3 3:56 AM ET (commit 2f0f79e)

What changed (critique items 6 and 12 plus the scroll-reveal note, and run 3's quick wins; research: Bushell's "Death
to Scroll Fade" HN thread, NN/g on scroll animations, Boone on live-score lists, Dr. Drang on Apple Sports, Soueidan and
Bailey on focus rings):
- No more fade-up on scroll. `data-reveal` is gone from every content section and its CSS/JS; content is simply there,
  so full-page captures and anchor jumps no longer land on blank space. Only the hero copy still rises once on load
  (`.js-reveal .hero-copy`, unchanged; `window.__revealReady` is still set so index.html's fallback stays happy).
- Rundown rows: `rowReason()` skips "NN news stories this week" (about 60% of rows used it). Rows fall through to the
  next real reason ("Bears Wikipedia views up 2.0×") or say nothing. Records use proportional figures, so "11-1" no
  longer reads "1 1 - 1". Live clocks read "6:53 · 4th" (`liveDetail()` on the row badge, top card meta and sheet).
- Focus ring: `color-focus` is now the button's blue deepened to pass 3:1 (#3F6DA6 light, 5.1:1; #8DB2DC dark and on
  the band, 7.7:1+), 2px, 3px offset, 6px corners on links, tabs, summaries and text buttons, `forced-colors` fallback
  to Highlight. contrast.mjs passes.
- The top card's count-up now starts as soon as the numeral is on screen (rootMargin 0px), because without the section
  fade it could sit at "0" along the bottom of the screen.
- Checks: QA 0 issues at 1440/820/375, acceptance passes (no rule changes), 21 tests, contrast passes. No new motion.
- Critic gate: FIX on round one (count-up showing "0" once sections were visible; text-link buttons kept square rings),
  both fixed, then SHIP. Deploy confirmed (build and deploy jobs green).

What the critic still flags (critique.md): disc mostly below the fold and ~40% dead black in the band, CTA bar covering
the caption (1); sonar wedge and a red knot of live rings at the centre (2); ~170 periwinkle heat-1 dots, ring labels
fail AA (3); nothing says "now", hero says "Updated 2 hours ago", no live group (4); serif-italic hero word (5); rows
still 98px with no day groups, network wraps on mobile (6); five controls before row 1 (7); uppercase league
abbreviations and mismatched names (8); top card and sheet reason dumps (9); news grid x4 (10); How it works and footer
templates (11); dark-mode band seam (12).

Best next moves:
1. Make the radar read as heat (item 3) and fix its centre (item 2): cold games as white 30% 4px dots instead of
   heat-1 blue, warm ramp only for 55+, live games fanned on a small "now" orbit, ring labels 11px white 60% on an
   empty spoke. All in radar.js, and it's the centrepiece, so biggest visible win.
2. "Now" in the hero and a live group (item 4): hero meta "4 live now · Next up in 2h 14m" ticking each minute,
   "Updated…" moved to the sources line, live games pinned as a compact group at the top of the rundown (fake one via
   eval in shot.py). Day headings in time sort (Boone) can ride along.
3. Band fit (item 1): hero to ≤240px, drop the figcaption or move it into the bar, trim the band's bottom padding so
   the whole disc fits a 900px screen and the bar never covers text.

## Run 3, Dec 3 2:57 AM ET (commit 10240fb)

What changed (critique item 3 and most of 9; research: Walker/Carta on radar charts as bars, Rutter on tables,
Upstatement on big plain numbers; also run 2's best next move 2):
- The top game card's 148px ring gauge and "Hype score" label are gone. The score is a big numeral (`--num-xl`, 600,
  tabular) over the same heat underline the rundown rows use, 56px wide. It still counts up once on first view and the
  underline draws in. The numeral reserves its final width in `ch` so the count from 0 doesn't reflow the card.
- The pentagon chart (sheet and How it works) is now `signalBars()`: five rows of name, 4px heat bar, value, in the
  fixed SIGNALS order so games compare. Bars grow in once when first seen (`drawWhenSeen`, 700ms transform-only, 60ms
  stagger), drawn straight away under reduced motion. The How it works figure doesn't re-animate on filter changes.
- The sheet score is the same numeral + underline (no conic ring). Its heading "Signal breakdown" is now "The five
  signals".
- Copy and fit: sheet header no longer reads "NBA NBA" (league name only shown when it differs from the badge);
  `fmtAgo` says "yesterday" instead of "1 days ago"; sheet footer buttons fit at 375 (16px side padding on phones).
- Checks: QA 0 issues at 1440/820/375, acceptance passes (no rule changes), 21 tests, contrast passes. Motion is a
  one-off transform transition; no fps check needed beyond that.
- Critic gate: FIX on round one (count-up from "0" to "82" changed the score column width, reflowing the teams column
  by ~50px on desktop; an observer leak in How it works), both fixed and re-measured, then SHIP.

What the critic still flags (critique.md): the serif-italic hero word and the radar centre still below the fold at
1440x900; the same five games twice (CTA card, Top game + Up next, rundown); the rundown is the dead zone (no day
groups, empty gutter, "NN news stories" filler reasons, no live rows); radar polish (ring labels on blips, overlapping
CFB pings, sector names vs tabs); nothing moves below the band; stock fade-up on every section; news as per-league
card grids; Follow indent; time formats; template footer; default-looking focus ring.

Best next moves:
1. Rundown as the alive part (item 4): sticky day headers ("Tonight", "Tomorrow", "Saturday"), drop "NN news stories
   this week" as a row reason in `rowReason()`, close the teams/time gutter, live games pinned first with a breathing
   dot. Link it to the radar: hovering or focusing a row lights its blip (item 6). Fake a live game via eval in shot.py.
2. Kill the repetition (item 2): remove the CTA card in the band and fold Top game into rundown row 1, drop Up next.
3. Quick wins to bundle: remove `data-reveal` fade-ups from content sections (item 7), radar sector labels as tab
   names and ring labels off the 12 o'clock spoke (item 5), focus ring 2px soft blue (item 11).

## Run 2, Dec 3 2:00 AM ET (commit 6f1e354)

What changed (critique items 2, 3 and 6; research: Strom on tables, Capital & Compute on "A · B · C" strings, the HN
density thread, Canatselis's copy test):
- Rundown rows show one plain reason instead of three "·"-joined ones. `rowReason()` in app.js (presentation only) skips
  TV/time-slot reasons and the ones that restate ranks or records ("Top-25 clash", "Two winning sides", "#9 ranked team
  in action"), strips sponsor prefixes (Edward Jones, Cricket…), cuts after a second " - ", drops "(…)" tails and
  rewords "X searches up 2.9× on Wikipedia" to "X Wikipedia views up 2.9×". About half the rows now show no reason: they
  say nothing rather than repeat the row.
- The rank-index column is gone (the list is an `<ol>`; the old number was aria-hidden anyway). The star is pinned to the
  last grid column so rows without a reason keep it aligned. Row padding 20px to 16px (106px to 98px desktop).
- News moved from above the rundown to below it: the ranked list now starts at ~2,100px instead of ~3,700px at 1440
  (~2,000px instead of ~5,000px on a phone).
- Hero says "13 leagues" (all covered leagues) to match the footer, instead of counting only leagues with games.
- Checks: QA 0 issues at 1440/820/375, acceptance passes (no rule changes), 21 tests, contrast passes. No motion touched.
- Critic gate: FIX on round one (star jumped into the reason column on empty rows; rank/record reasons still leaking;
  "NBA Cup Semifinals May be played on Dec. 9"; Cricket sponsor), all fixed, then SHIP.

What the critic still flags (critique.md): the page goes flat after the radar, no live state in rows; rows are one
monotonous density (rows 11+ could use the 64px Up next format); pentagon chart; gauge rings; copy inconsistencies
("7 days" vs "two weeks", "1 days ago", "NBA NBA"); control clutter before row 1; radar polish (ring labels, sector
names, all-blue dots, sweep cone); the CTA card in the band; dark-mode seam; mobile sheet overflow; template footer and
square focus box. Up next still repeats ranks 2-5 from the rundown.

Best next moves:
1. Rundown rhythm and repetition: top 10 rows as now, rows 11+ in the one-line Up next format, and drop Up next (or start
   the rundown at #2). Also render no `<p>` when the reason is empty, and use the same `rowReason` cleaning for the top
   card's "why" line.
2. Replace the pentagon chart and the gauge rings with bare numerals and heat bars (items 4 and 5): removes two
   dashboard tells at once and brings the heat scale back.
3. Alive below the band (item 1): live rows pinned first with a breathing dot and tabular score, and an AG Grid-style
   500ms tint when a live score changes. Needs a live game in the sample (fake one via eval in shot.py).

## Run 1, Dec 3 1:00 AM ET (commit 1794abd)

What changed (critique items 1, 2 and part of 12; research: Krebs on labels above the H1, Brennan's subtraction pass,
Kowalski and Stripe on short transform/opacity motion):
- The radar is on the first screen now. The "Circled" label above the H1 is gone (the header already says it), the
  hero is tighter and its lede sits on one line at desktop, the band's "The week at a glance." heading is screen-reader
  only, and "Closer to the centre starts sooner…" is a small caption under the disc. Disc top went from ~950px to
  ~670px at 1440x900; on a phone most of the disc shows above the fold.
- The floating bar no longer sits on the sport tabs. It stays tucked (opacity 0, no pointer events, 8px down) until the
  tabs reach the top third of the screen, then rises in over 250ms. Still in the tab order: focus brings it up. The
  observer's area runs far above the screen so jumps (anchor links, restored scroll) also show it. Its natural spot is
  now below the caption, no negative margin.
- Sport views read "NBA, ranked by hype." with "46 games in the next 7 days, 4 live now." under it, instead of an
  "NBA" label over "The biggest games coming up." Same for multi-sport ("NBA and NFL, ranked by hype.").
- Checks: QA 0 issues at 1440/820/375, acceptance passes (no rule changes), 21 tests, contrast passes. Throttled (4x)
  scroll fps in the sandbox was the same before and after (~22-27fps both; software rendering here can't reach 60 at
  4x either way, so this only shows no regression).
- Critic gate: FIX on round one (bar unreachable by keyboard with visibility:hidden; bar stayed hidden after instant
  scroll jumps), both fixed, then SHIP.

What the critic still flags (see critique.md): the same five games shown three times (top card, Up next, rundown);
machine-sounding "·"-joined reason strings; dense 106px rundown rows; the score rings read as dashboard widgets; news
as category rails; the pentagon chart in How it works; tune sheet pills and a 375px width bug; sheet header "NBA NBA";
dark-mode seam; "11 leagues" vs "13 leagues"; radar ring labels under dots and clipped sector names.

Best next moves:
1. Rundown rows (items 4 and 5): one human reason per row with duplicates of rank/record/TV filtered out (presentation
   only), drop the index column, ~76px rows, tabular numbers. Biggest "generated" tell left on the page.
2. Kill the repetition (item 3): delete Up next and start the rundown at #2, or fold the top card into the rundown.
3. Quick fixes worth bundling with either: the tune sheet width bug at 375 (styles.css, the `.tune` width rule after
   the phone media query), "11 vs 13 leagues", radar sector names (SERIE, LIGA), and the CTA bar copy that says
   "ranked by hype" a third time.

## Dec 2, before the loop (state at commit 8172a1b, v4.2)

What the site is now: off-white page, minimal frosted header (goes dark over the radar band), hero with the product name
above an 80px headline, a full-width black band with the radar (dark disc, slow phosphor sweep, dots flare as the beam
passes, warm games glow and ping, live games pulse) and a dark glass bar with the game count and "See the rundown".
Below: top game card with an Activity-style score ring and Up next, news by sport, the rundown, How it works, footer.

Known weak spots to look at first (not fixed yet):
- Radar sector labels use clipped abbreviations ("LIGA", "SERIE", "NCAAB") that read oddly; ring labels collide with dots.
- The light sections below the band still feel static and template-like next to the band (news grid, rundown rows,
  How it works). The page loses energy after the radar.
- How it works is an accordion plus a small pentagon; it may read as filler.
- The footer is generic.
- The hero above the band is plain; the jump from hero to band could be more deliberate.
- The style guide page (design.html) and the Circled design system artifact still describe v3.2 (the last run updates them).
