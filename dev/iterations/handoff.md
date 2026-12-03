# Handoff

Newest first.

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
