# Critique

Run 3, Dec 3 2026, 2:57 AM ET. Independent critic, fresh eyes, screenshots at 1440x900 and 375x812, light and dark,
home, #/nba and the game sheet. Ranked by impact.

1. **Serif-italic "circling" in the hero is the most common AI landing tell, and the hero still pushes the radar's
   centre below the fold** (hero takes the first ~461px at 1440; disc centre at y≈945). Fix: whole headline in SF Pro
   Display 600, 56-64px, -0.02em; cut hero padding so the band starts ~y=300 and the disc centre lands ~y=620.
2. **The same five games twice within 900px, in a stack of template sections** (CTA card in the band, Top game + Up
   next, then rundown rows 1-5). "Ranked by hype" in hero, CTA card, rundown header and footer. Fix: delete the CTA
   card; fold the feature into an expanded rundown row #1 and drop Up next.
3. **Dashboard-kit pieces**: count-up ring gauge on the top card and sheet; spider chart in the sheet and How it works
   (two radar shapes next to the real radar). Fix: plain 56px numeral over the rows' heat underline; five horizontal
   bars. **Fixed in run 3.**
4. **The rundown is where the page feels dead**: ~50 identical 98px rows, no grouping, an empty ~100px gutter between
   teams (ends x≈520) and time (x=624), ~60% of rows say "NN news stories this week", no row looks live despite "4 live
   now". Fix: sticky day headers ("Tonight", "Tomorrow", "Saturday"), 72px rows, live games pinned with a breathing
   6px red dot and score, drop bare news counts as reasons, 34px numerals for 75+.
5. **Radar details unfinished**: ring labels on the 12 o'clock spoke over NFL blips (~745,684); three CFB blips at
   ~(905,795) overlap and ping together; sector names (SERIE, LIGA, NCAAB) don't match the tabs. Fix: ring labels on an
   empty spoke (~100°) with a 2px halo, a 2px blip collision pass, ping only the top three per sweep, tab names.
6. **Nothing moves below the band; the 7s grey wedge reads as a spinner.** Fix: ~5s sweep, soft blue wedge at 8%;
   link radar and list (hover/focus a row lights its blip and vice versa); "Updated…" ticks live.
7. **Every section fades up on scroll (900ms, 24px)**, a stock template effect; sections are invisible until the
   observer fires (blank full-page captures, anchor jumps to empty space). Fix: remove `data-reveal` from content.
8. **News is a card grid repeated per league** (four 4-up rows with "See all →", two-line cut headlines, a "Show news
   from 9 more sports" pill). Fix: the NBA view's lead story + text list on All too, three-line headlines, no arrows.
9. **Game sheet slips**: "NBA NBA"; "+ Follow" indented ~6px; empty right column under the chart; "1 days ago";
   "Signal breakdown" jargon; copy-link clipped at 375. **Fixed in run 3 except the Follow indent and the column.**
10. **Copy and footer**: "Updated 2 hours ago" vs "2 hr ago"; "13 leagues" vs 10 tabs; three-column template footer.
    Fix: one time format; a single 13px footer line.
11. **Focus ring looks like a browser default** (square 1px black box). Fix: 2px soft blue, 3px offset, 6px radius.

Keep: the single dark radar band on the warm off-white page; plain-text tabs with quiet counts; the lone soft-blue
button; the heat underline under row scores (reuse it everywhere); blips flaring as the sweep passes; the header going
dark over the band; the sheet's action bar and drag handle; dark-mode parity.

## Last time (run 2 report)

- Page flat after the radar, no live state in rows: open (now items 4 and 6).
- Rundown buried under news: fixed (run 2); news trim open (item 8).
- Monotonous rows: partly fixed (run 2); two densities / day groups open (item 4).
- Pentagon chart: fixed (run 3).
- Gauge ring: fixed (run 3).
- Copy contradictions: league count (run 2), "1 days ago" and "NBA NBA" (run 3) fixed; time formats open.
- Control panel before row 1: open.
- Radar polish (ring labels, sector names, blue dots, wedge): open (item 5).
- CTA card in the band: open (item 2).
- Dark-mode seam: not flagged this time.
- Mobile sheet overflow: fixed (run 3); empty right column open.
- Template chrome (focus box, footer, bullets): open (items 10, 11).
