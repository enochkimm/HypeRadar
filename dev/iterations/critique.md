# Critique

Run 6, Dec 3 2026, 5:56 AM ET. Independent critic, fresh eyes, screenshots at 1440x900 and 375x812, light and dark,
with and without motion, home, #/nba, the game sheet, the tune sheet, radar hover, sweep frames and keyboard focus.
Ranked by impact.

1. **The hero is the stock AI landing-page pattern and it hides the radar.** "The games worth *circling*." (huge sans
   with one Instrument Serif italic word), grey lede, "Updated 2 hours ago · Tune the score". Hero is 345px, so the
   disc starts at y≈672 and its centre (y≈945) is below the 900px fold. Fix: drop the serif accent, cut the hero to one
   line plus the freshness note, pull the band up so the whole disc shows on the first screen.
2. **The radar's heat scale collapses into blue noise plus one orange blob.** 182 of 204 dots (89%) are the same
   periwinkle (#5361A0 to #6E84DD), 22 yellow/orange, almost nothing between. The five hottest games overlap in one
   clump (x 885–935, y 370–420, CFB sector), halos on halos. Fix: colour by rank percentile on a continuous ramp, cold
   dots a quiet grey-blue at low opacity, spread the top 10, short team names beside the top 3.
3. **The "alive" layer is a grey wiper; what really moves is invisible.** Translucent grey wedge on a fixed 7s loop
   reads as a loading spinner; the 4 live games are 6px dots near the centre with a faint ring. Fix: let real time
   drive motion: live games pulse with their score, dots creep inward towards kickoff, rundown hover lights its dot
   and vice versa; warm the beam slightly.
4. **The same five games appear twice before the list.** Top-game card + "Up next" (80/75/69/66) repeats rundown rows
   1–5; first rundown row at y=2336 (2.6 screens desktop, 2.9 mobile). Featured card + up-next list is a stock
   template section. Fix: remove Up next; the top pick becomes an expanded first rundown row.
5. **The rundown reads like a dead spreadsheet.** 40 identical 98px rows, time stacked on three lines ("CFB / Fri 8:00
   PM / ABC"), reason empty in about half the rows (ragged holes), an outline star on every row; on #/nba the live
   Hawks 116–90 Knicks game sits at row 10 with only a 7px dot. Fix: ~64px rows, time on one line, reason as a second
   line under the teams, star on hover or once set, live games pinned in a "Now" group with ticking scores.
6. **Too many controls before the list; pill clutter in the tune sheet.** Two segmented controls, a 380px search field
   and two checkboxes (~250px on mobile before row 1); five preset pills with "Talk of the town" wrapping alone, an
   unlabelled five-segment grey bar. Fix: one quiet row ("By hype / By time" as text, "Next 7 days" menu, search
   icon that expands, checkboxes in a menu); presets in one row or gone.
7. **Dark mode removes the one big contrast moment.** Hero ≈#0E0E10 vs band #000; the band edge at y=461 vanishes.
   Fix: page ≈#151517 in dark, hairline band edges, a soft lift under the disc.
8. **News is template filler.** 4×4 grid of identical cards, "See all →" per group, "NFL · 4h ago · ESPN" under an NFL
   heading, nearly every headline cut mid-phrase, and without images a field of 252×141 beige boxes that look like a
   skeleton that never loads. Fix: on All, 5–6 text headlines tied to ranked games; images only once loaded.
9. **League names disagree and labels collide.** Radar "SERIE", "LIGA", "CFB", "NCAAB", "EPL" vs tabs "Serie A",
   "LaLiga", "College Football"…; dots print over "7 days" (757,284) and "1 day" (737,433); sheet header "CFB College
   Football"; tooltip "hype 82" wraps. Fix: one naming scheme, a clear zone around ring labels, drop the abbreviation
   in the sheet header.
10. **The method section is an FAQ accordion.** Five chevron rows, bar chart vertically centred with ~120px empty above;
    "Change the weights" duplicates "Tune the score"; Rundown / Latest news / How the score works all use the same
    56px title (templated rhythm). Fix: weight sliders inline here, the top game's bars and rank react live.
11. **The game sheet layout is loose.** "+ Follow" alone under each team name; "82" alone in a ~300px empty right
    column; the footer bar covers "Game info" at y≈765. Fix: follow star inline with the team name, score atop the
    signal bars, bottom padding to clear the footer.
12. **The floating glass bar is a stock sticky CTA.** "204 games, ranked by hype · See the rundown" covers the NHL
    sector (y 805–880) and duplicates the header's Rundown link. Fix: remove it or make it a quiet scroll cue.

Keep: minimal blurred sticky header and plain-text tabs with grey counts; the sparing soft-blue button; the dark disc
with faint sector shading and the radar mechanic; tabular score numerals and the full-width row hover; the 2px focus
ring; the complete, still reduced-motion radar; no horizontal overflow at 375; plain human copy like "Closer to the
centre starts sooner. Bigger, brighter dots have more hype." and "Drag to choose what matters to you."

## Last time (run 4 report)

- Disc below the fold, dead black in the band, CTA bar over the caption: open (items 1, 12).
- Stock sonar wedge, red knot of live rings at the centre: open (item 3).
- Radar reads as periwinkle noise, ring labels fail AA: open (items 2, 9).
- Nothing says "now", no live group: open (items 3, 5). Live status format fixed in run 4.
- Serif-italic hero word: open (item 1).
- Rundown 98px rows with filler: news-count filler and records fixed in run 4; density, day groups open (item 5).
- Five controls above the list: open (item 6).
- Uppercase league abbreviations, naming mismatch: open (item 9).
- Top card and sheet reason dumps, repetition: open (items 4, 11).
- News card grid: open (item 8).
- How it works and footer templates: open (item 10).
- Dark-mode band seam: open (item 7). Focus ring fixed in run 4.
