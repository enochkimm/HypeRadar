# Critique

Run 8, Dec 3 2026, 8 AM ET. Independent critic, fresh eyes. Home at 1440x900 and 375x812, light and dark, full pages
and scroll-through frames with motion on and off, 10 seconds of radar frames, #/nba, the game sheet (desktop, mobile,
dark), the "Why it's No. 1" and Tune sheets, keyboard tab order, CLS, overflow and contrast. Team logos and news photos
were stand-ins and not judged. Ranked by impact.

1. **The page says "4 live now" but never shows a live game. The biggest reason it feels dead.** Three places count live games (CTA bar "Next 7 days · 4 live now", Rundown subtitle "204 games, 4 live now", the #/nba hero). On the radar all 4 live games are 32px red rings stacked within 6px of each other at about (714, 661), under the white hub dot. In the rundown they rank by hype (48), so the first live row (Hawks 116 – Knicks 90, "Live · 6:53 · 4th") only appears after "Show 40 more games", at y=6730, about row 50. Fix: live games above the ranked list, one compact line per game with score and clock, refreshed by the existing live loop; on the radar spread them on a small inner ring (r ≈ 24–40px) at their league's angle with a slow pulse; make "4 live now" a link that scrolls to them.
2. **The radar is cropped, small and half grey.** At 1440x900 the disc is 410px inside an 843px band; bottom edge y≈882, "NHL" label y≈908, caption and CTA below the fold. 137 of 160 dots are 6–7px neutral grey, so the left half reads as dust. The sweep is a flat grey ~30° wedge (stock military radar). Ring labels on the 12 o'clock spoke: "7 days" sits on the UFC dot at (695, 496); "2 days" ends ~7px before "Texas Tech–Utah 82". On mobile (~250px disc) the top-game name is missing. Fix: tighter hero so disc and labels fit 900px at ~500–520px; a thin bright leading line with a short fading trail instead of the wedge; cold dots in the scale's cool end; day labels on a quiet spoke (7–8 o'clock); keep the top name on mobile.
3. **Between radar and rundown, a stack of repeats.** A pill CTA card in the band ("204 games, ranked by hype / Next 7 days · 4 live now / See the rundown", 560x76) is a stock landing-page strip. Top game + Up next (y 1295–1656) repeat rundown rows 1–5 (from y=1971). "204" appears three times. The Top game score counts up 0→82 on scroll (a full-page capture shows "0"). Fix: delete the CTA bar; one featured game and start the list at #2, or drop Up next; plain score.
4. **The rundown is 4,000px of identical rows.** 40 rows x 98px = 3,951px; mobile rows ~140px, page 12,215px. Note column (x≈860) empty in ~40% of rows. The UFC row grows to 142px because "UFC Fight Night: Adesanya vs Magomedov" wraps into the time column. Fix: note as one muted line under the teams (UFC event name too), rows ~76px, 20 rows by default, top 3 rows larger.
5. **Heat colour too timid in the list.** The 40x3px dash is the only colour; yellow (#FFD23F, 64–75) is 1.38:1 on #FBFAF8; the 50s in heat-1 blue read like the button. Fix: a 2.5px heat arc around each score numeral, length = score, deeper light-mode yellow.
6. **Rundown controls are clutter; two fail contrast.** Two segmented pills (y=1811, y=1893), a 380px search, two checkboxes: five controls on two rows. Inactive labels #6E6E73 on a 6% fill, 4.26:1 at 13.8px. Fix: window as text in the subtitle ("204 games in the next 7 days ▾"), sort as a text toggle, search as an expanding icon, My teams/Show finished in one menu; inactive labels ≥ #5E5E63.
7. **Copy reads machine-made or contradicts itself.** "Rams Wikipedia views up 2.3×", "Among the most-searched teams this week"; sheet "Searches, last 14 days" over "76ers: 11,978 views this week"; "NBA Cup - Quarterfinals" hyphen; hero "next two weeks across 13 leagues" vs default "Next 7 days" and 10 tabs; EPL/LIGA/SERIE/NCAAB vs tab names; "Updated 2 hours ago" vs "Updated 2 hr ago"; "Tune the score" vs "Change the weights". Fix: plain sentences or no note; one league name set; hero matches the window and league count; one name for tuning.
8. **Below the rundown, templates.** Latest news 1,674px: four 4-up card grids with "See all →", then "Show news from 9 more sports". How the score works is an accordion + bar chart repeating the Tune sheet and game sheet, bars draw in on scroll. Three-column footer with a public "Design system" link. Fix: one row of 3 stories about listed games; one paragraph linking to Tune; one-line footer.
9. **Game sheet lacks hierarchy.** 68px sticky header with only an 11px "NBA" and a close button; "+ Follow" ghost buttons under each team (x≈410, y=231/342); score "69" pinned far right (x≈1035–1095) with ~350px gap; grey-bulleted reasons; "Game info" cut after "Where" by the action bar; "CFB College Football" doubled. Fix: matchup in the sticky header, score beside it; Follow into the Save star; reasons as plain lines.
10. **Dark mode loses the contrast moment.** Hero #0E0E10, band #000, page #0E0E10 again below y≈1151: ~1.1:1 seams, three blacks. Fix: #000 page behind the band with lifted surfaces, or a deliberate soft fade at band edges and a faint rim on the disc (#161618).
11. **Tune sheet chip clutter.** Five preset pills wrap ("Talk of the town" alone); "Best teams" darker than the other unselected pills; unlabelled 5-segment grey bar; white thumbs on white. Fix: ≤4 presets on one row or a text list; label or remove the bar; thumbs with 0.5px border and small shadow.
12. **Elements break the 1080 column.** Tabs x=159–1281, hairline x=40–1400; rundown dividers x=192–1248 vs heading x=180; hover fill x=180–1260. Fix: align all to 180–1260.

Keep: "The games worth circling." (64px, 600, tight); "NBA, ranked by hype." with "46 games in the next 7 days, 4 live now."; the minimal header that turns dark over the band; plain-text tabs with counts and a single underline; the continuous sweep, phosphor brightening and pings; the complete static reduced-motion radar; CLS 0 and no overflow at 375/1440; skip link, 2px focus rings (#3F6DA6 5.1:1, #8DB2DC on the band), 44px targets, one tab stop into the radar; restrained soft-blue buttons; the sheet's countdown, five signal bars and sparkline.

## Last time (run 7 report)

- Radar names no game: fixed in run 7 (top names on the disc); live part still open (item 1); mobile name missing (item 2).
- First screen crops NHL label and caption, dead black under band: still open (item 2).
- Same games three times before the rundown: still open (item 3).
- 40-row wall with an empty reason column: still open (item 4).
- Data-dump copy: still open (item 7).
- Tertiary grey under AA: fixed in run 7 (the critic now flags inactive segmented labels at 4.26:1, item 6).
- Heat scale step mismatch: fixed in run 7; timid colour in the list still open (item 5).
- Dark-mode band seam: still open (item 10).
- Naming mismatch and tab bar wider than the column: still open (items 7, 12).
- Tune sheet pills: still open (item 11).
- News grid and three-column footer: still open (item 8).
- Game sheet header and mobile wrapping: still open (item 9).
