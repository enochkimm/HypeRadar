# Critique

Run 7, Dec 3 2026, 7 AM ET. Independent critic, fresh eyes. About 45 captures frozen at 2026-11-30T02:35Z: home at
1440x900 and 375x812, full page light and dark with motion, one reduced-motion view, scroll-through frames so reveals
and count-ups fire, #/nba full page, the game sheet (desktop light and dark, mobile), the Tune sheet and keyboard
focus. Positions and contrast measured in Playwright. Ranked by impact.

1. **The radar moves, but it never names a single game.** The sweep, phosphor fade and pings are good, but no blip carries a label, so the centrepiece says nothing until you hover. The top game (Texas Tech–Utah, 82) is a nameless orange cluster in the CFB sector; the 4 live games are a knot of red rings on the hub. In the NBA view the live games (95–93, "Live · 8:53 · 4th") sit at hype 28, about 30 rows down. "4 live now" is the most alive fact on the site and appears only as text in the CTA bar. Fix: label the top 3 blips with short names and scores in 11px tabular text on a hairline leader; a tiny score tag on live blips ("PHI 95–93"); make "4 live now" a button that filters to live games.
2. **The centrepiece doesn't fit the first screen of a 1440×900 laptop, and the band ends in dead black.** Hero 52–308px (64px title, lede, meta on its own row); the radar runs 408–948, so the NHL label (y 908) and the caption (964–1003) fall below the fold, then ~150px of empty black (1003–1151). Fix: hero to about 180px (title ~52px, freshness and "Tune the score" inline under the lede), band sized to 100svh minus the header, caption moved into the CTA bar ("Closer = sooner · brighter = hotter").
3. **The same games are shown three times before the rundown.** Texas Tech–Utah is on the radar, in the Top game card (1295–1656), as rundown row 1 (y 1955) and again in How the score works. "Up next" (80 Wake Forest, 75 Texas, 69 76ers, 66 Indiana) is rundown rows 2–5 word for word and is in hype order, so "Fri 7:00 PM 76ers" comes after two Saturday games. The 505px featured-card + sidebar block is a template. Fix: drop Up next; fold the top game into an expanded first rundown row. If the card stays, call the list "Also big this week".
4. **The rundown is a 40-row wall with a hole down the middle.** 40 identical 98px rows (3951px desktop; 6497px, ~8 phone screens) before "Show 40 more games". 17 of 40 rows have an empty reason, leaving a blank column x 860–1200 on 42% of rows. Rows inset 12px (192–1248) from the header column (180–1260). Fix: show 12 rows, then break the rest by day with quiet day headings (`day-head` exists) or by hype bands; reason under the matchup; align to the 1080 column.
5. **The copy reads like a data dump.** "Rams Wikipedia views up 2.3×", "Among the most-searched teams this week" twice; top card "Edward Jones Big 12 Championship · Top-25 clash: #11 vs #2 · Two winning sides (11-1 vs 12-0)"; NBA card says "Prime Video" twice; sheet "Searches, last 14 days" over "5,879 views this week"; "Updated 2 hours ago" vs "Updated 2 hr ago". Fix: short human reasons ("Rams buzz is up", "#11 vs #2 for the Big 12 title"), one reason on the card, "Wikipedia views, last 14 days", one freshness format.
6. **Tertiary grey fails WCAG AA in light mode.** `#7A7A7F` on `#FBFAF8` is 4.09:1 at 13.8px: the freshness line, records, rundown count, 11.7px league kickers, sources and footer fine print. News meta 4.27:1 on white. Dark passes. Fix: tertiary to ~`#6E6E73`–`#717176` or darker.
7. **The heat scale contradicts itself.** "55 Nuggets–76ers" and "55 Arsenal–Spurs" show a blue bar, "55 Jaguars–Bears" yellow: `heatStep()` takes the raw score (54.6 → step 1) while the label is rounded. The same 40×3px bar under every number reads as stutter. Fix: `heatStep(Math.round(score))` (display only); consider tinting the number or one 6px heat dot instead of the bar.
8. **Dark mode erases the one big contrast moment.** Hero `#0E0E10` vs band `#000`; the band stops reading as a band. Fix: page ~`#161618` in dark, or 1px top/bottom hairlines (`rgb(255 255 255 / .08)`) plus a faint radial lift behind the disc.
9. **Names don't match, and the tab bar breaks the column.** Rim "SERIE", "LIGA", "CFB", "NCAAB", "EPL" vs tabs "Serie A", "LaLiga", "College Football", "College Hoops", "Premier League"; sheet header "CFB College Football". The switcher is 1360px wide (x 40–1400) with a 1350px hairline while everything else keeps to 180–1260. Fix: one short-name set on rim, rows and sheet; clamp the switcher and hairline to 1080 and scroll inside it.
10. **The Tune sheet falls back on pill clutter.** Five preset pills wrap to two rows ("Talk of the town" alone); selected "Balanced" is solid black, a third accent; the "mix" strip is 5 unlabelled grey segments; white slider thumbs on a white sheet. Fix: presets as a plain list or one segmented row of 4, selected in the soft-blue tint; colour the mix strip with heat or remove it; thumbs with a 0 0.5px 4px shadow and hairline border.
11. **News and footer are template blocks.** Four identical sections (h3, "See all →", four 252×140 cards, 2-line clamps cutting mid-word, "· ESPN" on all 16), then "Show news from 9 more sports". Stock three-column footer repeating header links and linking "Design system" publicly. Fix: one "Latest" block (lead story + 6 headlines, ESPN credited once); one-line footer.
12. **The game sheet header looks assembled, and mobile rows wrap badly.** "+ Follow" alone under each team (+40px each); "82" floats mid-right at y 250; "Texas Tech Red / Raiders" breaks at 375. Mobile rundown meta wraps inconsistently ("NFL Thu 8:15 PM" pushes "Prime Video" down), records drop to their own line, separators (x 32–343) don't line up with content (20–355); "Tune the score" alone on a line in the mobile hero. Fix: scoreboard header with stars inline and the score on the teams' baseline; short names on mobile; record nowrap; truncating network after a middot; separators edge to edge with content.

Keep: the light-mode cut from off-white hero to the black band (the most Apple-like moment); the phosphor sweep, beam pings and the complete reduced-motion radar; plain-text sport tabs, minimal sticky header, no league icons, soft blue only on real actions; the segmented controls, search and clear focus rings; the sheet's "Why it's on the radar" bullets beside the five-signals panel; How the score works adding up correctly (82.2); "The games worth circling." and "NBA, ranked by hype."

## Last time (run 6 report)

- Stock hero with a serif-italic word, disc below the fold: serif fixed in run 6; fit still open (item 2: NHL label and
  caption below a 900px fold, dead black under the band).
- Heat scale as blue noise, hot clump with halos on halos: periwinkle fixed in run 6; clump eased apart and top games
  named in run 7 (item 1); heat-step rounding mismatch fixed in run 7 (item 7).
- Sweep as a grey wiper, live games invisible: open (item 1, live part).
- Same five games twice before the list: open (item 3).
- Spreadsheet rundown: open (item 4).
- Controls and tune-sheet pills: open (item 10).
- Dark-mode band seam: open (item 8).
- News card grid: open (item 11).
- League naming mismatch, labels on rim dots: ring-label collisions partly fixed in run 6; naming open (item 9).
- How it works accordion, loose game sheet, floating CTA bar: open (items 3, 12, 2).
- Tertiary grey under AA: new this run, fixed in run 7 (item 6).
