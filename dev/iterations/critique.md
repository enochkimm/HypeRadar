# Critique

Layout run 2, Dec 4 2026, 2 AM ET. Independent critic comparing the run 1 build (2c8dc7f) with v4.2 (8172a1b) at 1440 and 375, light and dark, full-page captures with stand-in photos (`--fake-images`) and lazy images forced eager.

> Capture note: team logos also come from ESPN, so in the sandbox they are stand-in gradients in a 16:9 box. Real marks are square, transparent PNGs, so "logos read as colour chips" is mostly a capture artifact; size still matters.

## Still text heavy / misses the old rhythm (ranked)

1. **News is a thin band.** One row of four 252x142 cards (y≈1480–1710 of 5,200); v4.2 had ~1,100px of photos. Fix: make the band bigger: a lead story as a 2-column 16:9 card with smaller cards beside it, thumbnails at least ~160px tall; cut the gap above Rundown to ~64px.
2. **Rundown is ~2,400px of three-line rows** (~117px each: two names, a grey `.game-why` line, time/network right). Fix: rows to ~80px (move the grey line out of its own line), fewer rows before "Show more" (10–12).
3. **Logos small in the top block** (lead 72px, tiles 40px). Fix: lead marks ~88px; the tile score stays the biggest thing.
4. **"How the score works" is ~1,000px of prose plus accordion.** Fix: chart full width with one sentence and "Change the weights"; sources line into the footer small print.
5. **Text above the radar.** Hero meta "Data may be out of date. Last updated 4 days ago · Tune the score" is five lines on phones. Fix: "Updated 4d ago · Tune the score" on one line; radar caption to one line or a dot key.
6. **Section titles don't set a rhythm** (34px inline with counts). Fix: stacked display-size titles for News and Rundown.
7. **Live now repeats "NBA" four times.** Fix: hide the league label when every live game is in one league.

## Phones

A long text list: the one photo strip (a sideways scroller showing ~1.3 cards) sits at y≈1700 of 6,240, followed by ~3,000px of four-line rows whose meta ("Tomorrow 12:00 AM · NBA · Prime Video") often wraps. Fix: stack news vertically (lead full width at 16:9, then a 2-column grid of four), one-line row meta, two up-next tiles instead of three, 8–10 rows before "Show more".

## Keep

1. Radar band right under the short hero, sport tabs on top, fully on screen at 1440.
2. The lead card's big heat-coloured score ring between the two teams.
3. The single-line rundown toolbar; no long reason column.
4. The Live now scoreboard where the scores lead.

## Last time (layout run 1 report)

- News with photos was at 65% of the page, after all 40 rows.
- No visual lead for the top game under the radar.
- No soft-blue main button anywhere.
- Radar disc smaller than v4.2's, grey low dots.
- Team marks missing from lead surfaces.
