# Critique

Run 12, Dec 3 2026, noon ET. Independent critic, fresh eyes. Home, #/nba and the game sheet at 1440x900 and 375x812, light and dark, motion on and reduced, plus radar frames over time, row hover, keyboard focus and measured boxes. Fonts rendered as Inter; photos are stand-ins. Ranked by impact.

1. **The centrepiece is small and gets cut off at the fold.** Disc ~410px (x 516–924) in a 540px SVG in a 743px band starting at y=308. At 1440x900 the disc bottom is at y≈882; the NHL label (y 908) and caption fall below the fold. The hero spends 308px on a headline, one lede line and a meta line. Fix: hero ~200px (less gap above the H1, lede and meta closer), disc 560–600px, so the whole radar and caption fit the first screen.
2. **Live games are the smallest dots, piled on the centre.** Four red-ringed live dots within ~40px of the centre point, overlapping each other and it (home and #/nba). Fix: a "now" ring at r≈36–44px, spread by angle within each league's sector, at hype-60 dot size; slow breathing pulse, static under reduced motion.
3. **The No. 1 game appears twice in a row.** Top game block (y 1115) then rundown row 1 with the same teams, time, network and reason; the block's right half (x 800–1260) is empty; its reason repeats ranks and records printed above. Fix: put the five signal bars in the empty half, cut the reason to the one unseen fact, start the rundown at No. 2.
4. **Copy that exposes the machinery reads as generated.** "Rams Wikipedia views up 2.3×", "Among the most-searched teams this week", "Two winning sides", "NBA Cup - Quarterfinals", sheet "76ers: 11,978 views this week 0.8×". Fix: rewrite display strings only ("Rams interest surging", "Trending", "NBA Cup Quarterfinal"); show nothing rather than a weak signal; sparkline labelled "Search interest" without raw counts.
5. **The rundown controls are a pile of chips.** Two grey segmented pills, a 380px grey search pill, two checkboxes over two rows (y 1519–1640). Fix: one quiet row: window as plain-text tabs, "By hype ▾" text toggle, search icon that expands, "My teams" text toggle, "Show finished" at the end of the list.
6. **The list is a long slog with dead columns.** 96px desktop rows (40 = 3,868px), 185px mobile rows (page 12,496px). Reason column (x 860) empty in about half the rows; 40 identical star outlines down x=1226. Fix: 72px rows with the reason in the meta line; one-line time/league/network on mobile (~120px rows); star on hover/focus or when saved on desktop.
7. **Row hover is heavy and out of line.** Grey rounded card x 180–1260 vs dividers 192–1248 (12px overhang) plus underlined team names. Fix: drop the underline, inset the fill to the dividers, halve the tint.
8. **"Latest news" is a template news portal.** 1,674px of four identical heading + "See all →" + four 16:9 cards blocks, then a "Show news from 9 more sports" pill; flat grey tiles until images load. Fix: one strip of ~6 headlines tied to games on the radar (sideways scroll on mobile), or news inside each game sheet.
9. **The game sheet layout falls apart.** "69" floats alone at (1035, 250); two stacked "+ Follow" buttons; Game info "When" repeats the line above; ~360px of preamble on mobile before any signal. Fix: score on the first team's baseline, Follow as a small star per team, drop the duplicate When, signals before Game info on mobile.
10. **League names don't match across the page.** Tabs "College Football / College Hoops / Premier League", radar and meta "CFB / NCAAB / EPL"; hero says "13 leagues", 10 appear. Fix: one name per league everywhere; count from the data or "every league we track".
11. **The radar band breaks the 1080 grid and has collisions.** Tabs x 161–1278, divider 45–1395 vs column 180–1260; mobile tabs cut mid-word with no fade; ring labels stacked on 12 o'clock clash with dots (UFC dot on "7 days" at 690,490) and the "Texas Tech–Utah 82" callout. Fix: tabs and divider on the 1080 column, 24px right-edge fade on mobile, ring labels in a sector gap at 50% opacity.
12. **The lower page has template leftovers.** "How the score works" chart floats with ~120px empty above; three-column footer with a public "Design system" link; dark header a lighter band with a seam at y=52; dark band barely separates from the page. Fix: top-align the chart, one-line footer, header colour matching the hero in dark, lift the dark page so the band stands out.

Keep: "The games worth circling." and the calm one-line lede; the radar's sweep and pings on the top games (alive) and its complete reduced-motion frame; the header turning dark over the band; the soft-blue "Add to calendar" as the only interface colour besides heat; heat bars under scores; plain-text sport tabs with counts; the compact live strip; AA greys; the 2px blue focus ring; no horizontal overflow at 375px.

## Last time (run 11 report)

- Below the band monochrome, dead: partly fixed in run 11 (hot numerals in heat, row/dot linking); not re-raised as the top item.
- Centred SaaS hero pushing the radar down: still open (item 1).
- Radar too small, dark band contrast: still open (items 1, 12).
- Radar label collisions, names not matching tabs: still open (items 10, 11); live rings piled up: still open (item 2).
- Top game shown four times: still open (item 3).
- Pipeline copy, empty reason column: still open (items 4, 6).
- Rundown controls look like a web form: still open (item 5).
- Live now looks dead: not re-raised (the critic now lists the live strip under Keep).
- Game sheet first screen: still open (item 9).
- Tune panel presets and thumbs: not re-raised this run (still open in code).
- Tabs off the column, "13 leagues": still open (items 10, 11).
- Template news grid and footer: still open (items 8, 12).
