# Critique

Run 2, Dec 3 2026, 2:00 AM ET. Independent critic, fresh eyes, screenshots at 1440x900 and 375x812, light and dark,
home, #/nba and the game sheet. Ranked by impact.

1. **The page goes flat right after the radar.** Below the band (ends ~730px at 1440) everything is static warm-grey:
   big H2, grey subline, grid or list. "4 live now" appears three times but no row shows a live score or state (live API
   is blocked in the sandbox, so production may differ). Fix: pin live games first in the rundown with a 6px red dot
   breathing at 2s, tabular score and clock ("Q3 4:12"), 200ms cross-fade on change; the active row's hype numeral counts
   up once on first view (400ms ease-out).
2. **The rundown is buried under a news wall** (starts ~3,700px desktop, ~5,000px phone, after four 4-card news rows).
   Fix: hero, radar, top game, rundown, then news; cut news to one mixed row with one "More news" link. **Order fixed in
   run 2; news trim still open.**
3. **Rows are monotonous, 106px tall and say everything twice** (rank, score, bar, records, caps league tag, time, TV,
   two lines of "·"-joined reasons that repeat records and TV and get cut off). Fix: drop the rank number, one reason
   that doesn't repeat a visible field, rows 11+ collapse to the 64px "Up next" one-line format. **Rank, reasons and a
   little height fixed in run 2 (98px desktop); the two-density rhythm still open.**
4. **A second "radar" (pentagon spider chart)** in How the score works and the sheet. Fix: five rows of label, 4px heat bar,
   number; bar width animates once on reveal (500ms).
5. **Gauge ring is AI-dashboard furniture** (140px orange ring + "Hype score" on the top card, ring with "hype" in the
   sheet). Fix: bare 96px numeral, weight 600, tabular, 3px heat underline 48px wide; drop the labels.
6. **Copy contradicts itself:** hero "11 leagues" vs footer "13"; "next two weeks" vs "7 days" default; "Updated 2 hours
   ago" vs "2 hr ago"; "1 days ago"; sheet header "NBA NBA". Fix: one source string, one time format, pluralise, label
   once. **League count fixed in run 2; the rest open.**
7. **Control panel before the first game** (segmented sort, 4-option range, 380px search, two checkboxes; ~230px of
   controls on phone). Fix: By hype / By time as text toggles by the H2; range, My teams, Show finished in one "Filter"
   popover; search becomes an icon on phone.
8. **Radar polish:** "7 days" ring label on NFL dots at 12 o'clock; "LIGA", "SERIE", "NCAAB" vs tab names; ~70% of dots
   the same saturated blue; tooltip wraps "hype / 82"; grey sweep wedge reads as a screensaver. Fix: ring labels at 1
   o'clock with a 2px halo, tab names in sentence case, low-hype dots white at 35%, nowrap tooltip, sweep as a 1px line
   with 600ms afterglow on dots.
9. **Template CTA card in the band** repeats the tab count and rundown header. Fix: remove the card, keep the blue button
   centred 32px under the caption.
10. **Dark mode seam** (hero ~#121214 vs band #000 at y=460). Fix: hero #000 in dark, or band #0b0b0d with a 1px #1f1f22 top edge.
11. **Mobile sheet overflows** (copy-link button x=332-376, dialog scrolls 1px sideways); desktop sheet's right column empty
    for ~1,500px. Fix: 16px side padding on the sheet footer; signals and searches in a sticky right column.
12. **Template chrome:** square white focus box; three-column boilerplate footer; GitHub in the primary nav; disc bullets
    under "Why it's on the radar". Fix: focus ring 2px soft blue, offset 3px, radius 6px; one-line footer; plain hairline
    reason lines in the sheet.

Keep: the hero headline with the serif italic "circling"; the black radar band, heat dots and fill-in intro; the
restraint in type and colour, and the "Up next" density.

## Last time (run 1 report)

- Radar below the fold under two heroes: fixed (run 1).
- Floating bar covers the tabs: fixed (run 1); its copy repeating "ranked by hype": open (now item 9).
- Same five games three times (top card, Up next, rundown): open.
- "·"-joined machine reasons: fixed in the rundown (run 2); top card still joins three.
- Dense 106px rows: partly fixed (run 2: no index, one reason, 98px).
- Heat scale gone, rings as widgets: open (item 5).
- News as category rails: moved below the rundown (run 2); trimming open.
- Pentagon chart: open (item 4).
- Tune sheet pills and 375 width bug: open.
- Sheet header "NBA NBA": open.
- Dark-mode seam: open (item 10).
- "11 vs 13 leagues": fixed (run 2); other naming and section-head sameness open.
- Radar ring labels and sector names: open (item 8).
