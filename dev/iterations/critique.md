# Critique

Run 4, Dec 3 2026, 3:56 AM ET. Independent critic, fresh eyes, screenshots at 1440x900 and 375x812, light and dark,
home, #/nba, the game sheet, radar motion frames, hover, focus and reduced motion. Ranked by impact.

1. **The centrepiece starts below the fold and the band is ~40% dead black.** At 1440x900 only the top ~228px of the
   545px disc shows on load; band runs y=461→1532, ~120px empty between tabs and first sector label, 172px empty under
   the caption; the risen CTA bar covers the caption ("more hype." peeks out at y≈893). Fix: hero ≤240px (h1 + one meta
   line), band starts ≈300, whole disc + tabs inside 900px, drop the figcaption (or 12px inside the bar), 56px bottom
   padding, the bar never overlaps text.
2. **Radar motion is stock "military sonar"; the live games are a red knot at the centre.** Hard-edged grey wedge on a
   7s rotation; four overlapping live rings hide the "now" dot (715–750, 470–505). Fix: drop the leading edge, ≤3%
   conic trail or none; fan live games on a small "now" orbit (r≈26) as distinct 7px dots with one 2.4s ring; dots ease
   in from the rim on load; hottest dot carries one quiet label; hover scales ×1.4.
3. **The radar reads as periwinkle noise, not heat.** ~170 of 204 dots are heat-1 #6F85E0 (the stock dashboard blue);
   blue→yellow has no ramp. Ring labels 10px at white 38% (≈3.2:1, fails AA), "7 days" collides with NFL dots. Fix:
   cold games as neutral white 28–35% at 4px, warm ramp only for games that earn it; ring labels 11px white 60% on a
   quiet spoke.
4. **Nothing says "now"; the hero says "Updated 2 hours ago".** 4 live games but the live Hawks–Knicks game is row 10
   on NBA and missing from the home top 40; status "Live · 6:53 - 4th". Fix: hero meta "4 live now · Next up in 2h 14m"
   ticking each minute, "Updated…" to the sources line, a compact "Live now" group atop the rundown with a 200ms digit
   roll on poll updates, "6:53 · 4th". **Status format fixed in run 4.**
5. **"worth *circling*." serif-italic accent word** (Instrument Serif in an SF headline; extra font request); footer
   repeats the lede. Fix: all SF Pro Display semibold ~64/40px, -0.025em, "circling." in ink-2 at most; drop the serif
   load; rewrite the footer line; `text-wrap: balance` on the NBA lede widow.
6. **Rundown: 3,900px of identical 98px rows padded with filler.** 23 of 40 reasons were "N news stories this week";
   tabular records render gappy ("1 1 - 1"); mobile rows ragged (142 vs 96px) when the network wraps. Fix: 15 rows then
   "Show all 204"; day headings in time sort; no news counts as reasons; proportional records; network inline ("Fri 8:00
   PM · ABC") for ~76px rows; star only on hover/focus unless saved. **News-count reasons and records fixed in run 4.**
7. **Five controls in two segmented styles above the list** (~250px on mobile before row 1). Fix: one row of window
   control + search; sort as a text toggle by the count; "My teams" and "Show finished" in one Filter popover.
8. **Tiny uppercase league abbreviations everywhere, and naming disagrees** (row eyebrows, top card kicker, sheet "CFB
   College Football", news meta "CFB · 9h ago · ESPN", radar "SERIE", "LIGA" vs tabs "Serie A", "LaLiga"). Fix: tab
   names in sentence case, 12px medium; league in the normal meta line on All, dropped in sport views; drop "ESPN".
9. **Top pick and sheet read as reason dumps.** The only elevated card on the page; "·"-joined reasons repeat ranks and
   records 60px above; sheet repeats them as bullets, two "+ Follow" buttons, ~600px white void in the right column.
   Fix: editorial lead (kicker, 40px matchup, one sentence); sheet reasons as one paragraph, one star per team; single
   column below the signals or sticky right column.
10. **News is a stock card grid repeated four times** (~1,700px, "See all →", mid-word truncation, tiny grey play
    dots). Fix: the NBA view's lead + "Latest" text list for all sports, 3-line clamp, "Video · 1:42" in the meta.
11. **"How it works" and footer are template sections** (closed accordion items look disabled, chart floats in
    whitespace; SaaS 3-column footer). Fix: one five-row table with weights and inline bars; a two-line footer; move
    design system/raw data links to the README; GitHub out of the header.
12. **Dark mode erases the one contrast moment; focus ring is a square box.** Page #0E0E10 vs band #000 (edge nearly
    invisible). Fix: page #161618 in dark, 1px white 8% hairlines at the band edges, faint radial lift behind the disc;
    soft-blue 2px focus ring, 3px offset, radius matched. **Focus ring fixed in run 4.**

Also flagged: every content section faded up on scroll and was blank in plain full-page captures. **Fixed in run 4.**

Keep: the dark radar band and the disc's sector/ring geometry; minimal sticky header that goes dark over the band;
plain-text tabs with counts and white underline; heat underline under scores; soft-blue primary button; the floating
CTA bar idea (once it stops covering the caption); the NBA view's news layout; the sheet's five signal bars and the
14-day sparkline; "Tune the score"; reduced-motion behaviour; no horizontal overflow.

## Last time (run 3 report)

- Serif-italic hero word, radar centre below the fold: open (items 1, 5).
- Same five games twice (CTA card, Top game + Up next, rundown): open (item 9 and 1).
- Dashboard-kit ring gauge and spider chart: fixed (run 3).
- Rundown dead zone: news-count filler fixed (run 4); day groups, live rows, density open (items 4, 6).
- Radar details (ring labels, CFB overlap, sector names): open (items 3, 8).
- Nothing moves below the band / sweep reads as a spinner: open (item 2).
- Stock fade-up on every section: fixed (run 4).
- News as per-league card grid: open (item 10).
- Game sheet slips: mostly fixed (run 3); Follow and empty column open (item 9).
- Copy and footer: open (items 4, 11).
- Default-looking focus ring: fixed (run 4).
