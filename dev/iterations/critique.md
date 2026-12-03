# Critique

Run 9, Dec 3 2026, 9 AM ET. Independent critic, fresh eyes. Home at 1440x900 and 375x812, light and dark, full pages,
scroll frames, 9 seconds of radar frames with motion on, #/nba, the game sheet (desktop and mobile). Fonts rendered as
Inter (no SF Pro on Linux); logos and news photos were stand-ins and not judged. Ranked by impact.

1. **The radar is small in a mostly empty black band and cut off at the fold.** Band y=308–1151 (843px); disc ~410px (x 515–925), 49% of the band. 148px of plain black under the caption (ends y=1003), reserved for a CTA bar at opacity 0. At 1440x900 the NHL label (y=901) and caption (y=964) are below the fold. Under reduced motion nothing says "live". Fix: hero top padding down so the band starts ~y=230; radar 520–560px; band sized to tabs + radar + caption with no reserve; under reduced motion keep a still beam pointing at "now".
2. **The floating glass CTA pill is a stock landing-page strip that repeats its surroundings.** `.cta-bar` 560x76, 24px radius, blurred glass `rgb(36 36 40/.72)`, inset hairline, `0 20px 50px` shadow: "182 games, ranked by hype · Next 7 days · 4 live now · See the rundown". "Ranked by hype" appears 3 times on the page, "4 live now" twice. Fix: delete it; if a way into the list is needed, a plain "See all 204" text link.
3. **Most text is grey and 65 tiny caps labels add clutter: the main reason it looks dead.** 293 of ~550 text items are secondary grey; two near-identical greys `#6e6e73` (102) and `#707075` (191). 65 items are 11.7px uppercase +0.7px tracking ("CFB", "CFB · TOP GAME" on every row). Small text tracked −0.027em, ~3× tighter than SF Text. Fix: one secondary grey; scanned info (teams, time, hype) in full ink; drop per-row league tag on single-sport views, sentence case 13px elsewhere; zero or slightly positive tracking on small text.
4. **The rundown is a 4,500px list of identical rows.** `.rundown` 4502px at 1440 (~7,000 mobile); 98px rows with league/time/network stacked; note column empty in 7 of 14 rows on screen two; UFC row 143px. No grouping. Fix: day headers in By time; "Fri 8:00 PM · ABC" on one line; ~72px rows; teams absorb the empty note column; 12 rows by default.
5. **Rundown controls are pill clutter.** 51px title, count, "By hype / By time" segmented pill, "24 hours / 3 days / 7 days / 14 days" segmented pill, 380px filled search pill, two checkboxes: three grey pill containers within 120px. Fix: one row; range as plain text like the sport tabs; search behind an expanding icon; sort and Show finished in one text menu.
6. **The top game appears 4 times and "Up next" means something it isn't.** Radar label, featured card, rundown row 1, How it works chart. "Up next" lists hype ranks 2–5, not time order, identical to rundown rows 2–5. Featured card is a white shadowed 24px-radius card 144px below the band: stock layout. Fix: drop Up next; top game as an open first row or borderless block under the band; method chart uses a different game.
7. **Dark mode loses the band.** Page `#0e0e10` vs band `#000`, ~1.09:1; edges at y=308 and y=1151 invisible. Fix: dark page ~`#161618`, cards `#1f1f22`, band `#000` with `rgba(255,255,255,.08)` hairlines top and bottom.
8. **Reason copy shows the pipeline.** "Rams Wikipedia views up 2.3×", "97 news stories this week", "Near coin-flip odds", "Two winning sides (11-1 vs 12-0)", "ESPN stories that mention either team", news cards under "NFL" starting "NFL ·". Fix: plain phrases ("Steelers interest surging", "Pick'em game", "Unbeaten Utah"); note only when meaningful; no repeated prefixes.
9. **Each league named three ways within 40px.** Tabs "College Football / LaLiga / Serie A / Premier League"; radar "CFB / NCAAB / LIGA / SERIE / EPL"; sheet "CFB  College Football". Fix: one display name per league, a consistent short form only where space forces it.
10. **Desktop game sheet: right column runs out.** 800x774, 2071px scroll; right column ends after screen one, blank for ~64% of the scroll; "82" unlabelled in a 280x110 gap; two ghost "+ Follow" plus a Save. Fix: sticky right column or one 640px column; "Hype 82"; Follow folded into one star.
11. **Below the rundown, stock templates on a uniform 144px rhythm.** News 4-up card grids with "See all →" per sport, 12 of 16 headlines ellipsised; method chart not top-aligned with its accordion; logo + tagline + two link columns footer. Fix: vary rhythm; 2-up headline list; top-align the chart; one-line footer.
12. **Radar and tab alignment.** Tab text x 160–1278 (column 180–1260), divider ~45–1395. "Texas Tech–Utah 82" 7px after "2 days" on the same baseline, reads "2 days Texas Tech–Utah 82". Mobile ring labels 18–29px apart. Caption orphan "…have / more hype.". Fix: tabs and rule inside the column; name on the far side of its dot; only "Today" and "7 days" on mobile; shorter one-line caption.

Keep: "The games worth circling." (64px semibold, tight); heat-coloured blips, alternating sector wedges, live rings near the centre, the 7s sweep with phosphor fade (check fps: ~255 animations at once); plain-text sport tabs with counts and underline on black; the soft blue button (#cfdcea, 12:1; #2e3b4a dark); hype number + heat bar on rows and the five signal bars; the "Live now" strip; the 52px frosted header that goes dark over the band; 2px focus ring and logical tab order; no overflow at 375/1440; all text AA (lowest 4.72:1); the mobile bottom sheet with sticky actions; the lede "46 games in the next 7 days, 4 live now."

## Last time (run 8 report)

- No live game shown: fixed in run 8 (Live now group, now orbit on the radar).
- Radar small, cropped, grey left half, wedge sweep, ring labels on the spoke: still open (items 1, 12).
- CTA bar + Top game + Up next repeat the list: still open (items 2, 6).
- 40 identical rows, empty note column: still open (item 4).
- Timid heat dash in the list: not raised this time (the critic now lists the heat bar under Keep).
- Five rundown controls, inactive labels at 4.26:1: controls still open (item 5); contrast now passes everywhere measured.
- Data-dump copy and naming mismatches: still open (items 8, 9).
- News grid, method accordion, three-column footer: still open (item 11).
- Game sheet hierarchy: still open (item 10).
- Dark band seam: still open (item 7).
- Tune sheet pills: not re-checked this run.
- Tabs and dividers off the 1080 column: still open (item 12).
