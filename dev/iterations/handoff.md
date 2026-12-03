# Handoff

Newest first.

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
