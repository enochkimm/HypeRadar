# Critique

Run 11, Dec 3 2026, 11 AM ET. Independent critic, fresh eyes. Home full-length at 1440x900 and 375x812, light and dark, motion on and reduced; #/nba desktop and mobile; game sheet #/nba/g/nba-401909450 desktop, mobile, dark; Tune panel; radar frames 0.1–9s; hover/focus; computed styles. Fonts rendered as Inter; logos and photos are stand-ins. Ranked by impact.

1. **Below the band the page goes monochrome: that's the "dead" feeling.** ~3,840px of list on desktop (40 rows x 96px), ~7,400px on mobile (185px rows). Its only colour is a 40x3px heat underline under each black numeral; rows 10–40 all score 50–58 and look identical. The radar's sweep and flares get no echo below. Fix: colour the score numeral itself on the heat ramp (AA-safe darker steps in light), lengthen the heat track to ~64px; hovering/focusing a row pulses its blip, a blip flare highlights its row while both are on screen.
2. **The hero is a generic SaaS template and pushes the centrepiece down.** Centred 64px H1, grey subline, "Updated · link": 308px desktop, 362px mobile; at 375x812 the band ends at y=900 so disc bottom and caption fall below the fold; everything after the hero is left-aligned at x=180. Fix: one left-aligned 34–40px line inside or just above the band; "Updated 2 hours ago" by the tabs.
3. **The radar is too small for its stage, and dark mode loses the contrast moment.** Disc ~410px in a 1440x743 band, ~120px of band is caption; mobile disc ~250px in a 335px SVG. Dark page rgb(22,22,24) vs band #000; header rgba(14,14,16,.74) leaves a seam at y=52. Fix: ~600px disc desktop, full-bleed inside the gutter on mobile, caption folded into ring labels; dark page ~#1C1C1E and let a band vignette carry the edge.
4. **Radar labels collide and names don't match the tabs.** "2 days" (x 676–710, y 564) runs into "Texas Tech–Utah 82" (x 717, y 570); "7 days" sits on a dot at (695,496); in NBA "4 days" on a dot at (666,530) and 4 live rings pile up at (698–741, 652–662); sectors say CFB/NCAAB/EPL while tabs say College Football/College Hoops/Premier League. Fix: ring labels at low opacity along a sparse sector, collision checks against game labels, fan out live rings, same names as tabs.
5. **Texas Tech–Utah appears four times in two screens** (radar label, pick block, rundown row 1, method chart); "204 games, 4 live now" repeats the hero subline. Fix: make the pick the expanded first row, or drop row 1 while it shows; give it the five signal bars instead of a dot-joined sentence.
6. **The copy reads machine-generated.** "Edward Jones Big 12 Championship · Top-25 clash: #11 vs #2 · Two winning sides (11-1 vs 12-0)" repeats ranks printed 50px above; "Rams Wikipedia views up 2.3x", "Among the most-searched teams this week", "Near coin-flip odds", "NBA Cup - Quarterfinals" with a hyphen; 17 of 40 rows have an empty reason column (~320px dead at x=860). Fix: one human clause, strongest reason only; no reason, no column for that row.
7. **The controls above the list look like a web form**: two segmented pill groups, filled search, two checkboxes; ~330px stacked on mobile before the first game. Fix: one quiet line: "Next 7 days" text menu, By hype / By time text toggle, expanding search icon, My teams and Show finished in one menu.
8. **"Live now" is the liveliest data and looks the deadest**: 6px dot, two hairline tables, grey "NBA" with ~120px dead space before team names (x 192–315). Fix: clock · score · teams with no gap; brighten a scoring team's number briefly on change; slow 2s breath on the dot (off under reduced motion); consider placing it under the tabs next to the live rings.
9. **The game sheet wastes its first screen.** Stacked "+ Follow" per team (~200px for two names); the 69 floats alone top-right (1035,250); a 68px header bar holds only "NBA"; "Why it's on the radar" is a default grey-bullet list; mobile first screen shows no signals. Fix: record inline, Follow to footer/overflow, kicker merged into header, score baseline-aligned with teams, reasons as rows, signals right after teams.
10. **Tune panel**: presets wrap with "Talk of the town" orphaned (y 295), "Best teams" in a different state from siblings; meaningless 5-segment grey bar (y 211); white-on-white slider thumbs with no ring (679,412). Fix: presets as one text list or one segmented row; label or drop the bar; iOS-style thumb hairline and shadow.
11. **The tab strip breaks the column**: tabs x 159–1279, rule 45–1395 vs content 180–1260; mobile tabs clip hard ("NE…", "10") with no fade; copy says "13 leagues" with 11 tabs and 10 sectors. Fix: align to column, mask fade at overflowing edges, fix the count.
12. **The lower page is template filler**: four identical 4-card news grids each with "See all →"; three 51px section headers; 3-column footer repeating the nav; "Updated 2 hr ago" vs "Updated 2 hours ago". Fix: one news row tied to games on the slate, ~32px section heads, one-line footer, one timestamp format.

Keep: the radar's motion (phosphor sweep, staggered breathing rings on the three hottest, live pulses: alive without busy) and its clean reduced-motion still; plain-text tabs on black; the soft blue primary button; the blurred sticky header; the visible blue focus ring; the restrained type scale (64/51/30, tight tracking); the heat colours on the sheet's five signal bars (the best use of colour on the site; the list should borrow from them); no horizontal overflow at 375 or 1440.

## Last time (run 10 report)

- Radar mostly identical grey dust, hot dots clumped: not re-raised this run (still open in code).
- Below the band dead, heat only 3px lines: still open (item 1).
- 40 identical rows, 3,951px: still open (items 1, 6).
- Rundown header pile of controls: still open (item 7).
- Radar doesn't fit the first screen, tabs off the column: still open (items 2, 3, 11).
- Pipeline copy: still open (item 6).
- Tracked all-caps micro-labels: fixed in run 10 (not re-raised); three league names: still open (item 4).
- Lead block half empty, top game four times: still open (item 5).
- Desktop game sheet dossier: still open (item 9).
- Same template below the rundown: still open (item 12).
- Radar collisions, stacked live rings: still open (item 4).
- Dark band not the contrast moment: still open (item 3).
