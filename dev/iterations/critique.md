# Critique

Run 1, Dec 3 2026, 1:00 AM ET. Independent critic, fresh eyes, screenshots at 1440x900 and 375x812, light and dark,
home, #/nba and the game sheet. Ranked by impact.

1. **Radar below the fold under two heroes in a row.** Light hero to ~637px, its "Circled" eyebrow repeats the wordmark,
   then the dark band opens with a second giant headline and a two-line instruction; the disc starts ~950px. Fix: drop
   the eyebrow, tighten the hero, make the band h2 sr-only, move the instruction to a caption under the disc. **Fixed in run 1.**
2. **Floating CTA bar covers the sport tabs on load** (sticky bottom + negative margin lands on the tab row). Fix: show the
   bar only once the tabs scroll up, opacity/transform only. Copy repeats "ranked by hype" a third time; use the next game
   worth watching instead. **Bar fixed in run 1; copy still open.**
3. **The same five games appear three times** (top game card, Up next ranks 2-5, rundown ranks 1-5). Fix: delete Up next,
   start the rundown at #2 or make the card its expanded first row; move news below the rundown.
4. **"·"-joined reason strings read as machine output** ("Edward Jones Big 12 Championship · Top-25 clash: #11 vs #2 ·
   Two winning sides (11-1 vs 12-0)"), repeating fields already on screen, truncated with "…". Fix: one human reason per
   row, filter duplicates of rank/record/TV, strip sponsor prefixes, full list only in the sheet.
5. **Rundown rows too dense and too long** (index, score, bar, swatches, rank, record, caps league tag, time, network,
   two-line blurb, star; 106px desktop / ~180px phone, 40 rows). Fix: drop the index, 76px rows, one reason line, star on
   hover/focus (always on touch), 15 rows then "Show 25 more", records in the text face with tabular-nums.
6. **Heat scale nearly gone; progress rings look like dashboard widgets.** Fix: big tabular numeral plus a 120x6 heat
   track in the card and sheet; a 4x32 vertical heat bar beside rundown scores.
7. **News section is a "category rails" template** (four identical 4-up rows with "See all →", ~1400px desktop, ~2000px
   of carousels on phone, chip-like meta). Fix: one block, a lead story plus five headline rows, meta just "6h ago",
   placed after the rundown.
8. **A second "radar" (pentagon spider chart) competes with the real one** in How it works and the sheet; the accordion
   is a second template. Fix: five horizontal heat bars; weights as one stacked bar; a static definition list.
9. **Tune sheet: preset pill clutter, and a phone layout bug** (`.tune { width: min(560px, calc(100vw - 32px)) }` after the
   phone rule leaves a 32px strip on the right at 375). Fix: reorder the rule; a 3-option segmented control or a select.
10. **Game sheet header unfinished** ("NBA NBA", loose "+ Follow" links, "Starts in 4 days, 21 hr"). Fix: "NBA · NBA Cup
    Quarterfinal" once, star toggles after team names, "In 4 days".
11. **Dark mode loses the contrast moment** (band #000 vs page #0E0E10 reads as a seam). Fix: page #161618 in dark, 1px
    6% white hairlines on the band, light pool .10 in dark only.
12. **Names, counts and headings inconsistent and generic** (hero "11 leagues" vs footer "13"; radar "SERIE", "LIGA",
    "NCAAB" vs tabs; every section opens with the same 64px H2 + grey subline, ~160px gaps; NBA headline generic).
    Fix: one set of short names, 34px section heads, 96/64px gaps, "NBA, ranked by hype." **NBA headline fixed in run 1;
    the rest open.**
13. **Radar details:** ring labels sit on the 12 o'clock spoke under NFL/UFC dots; empty black under the disc; phone disc
    ~280px with ~9px labels; tab underline runs past 1080px. Fix: move ring labels to a free angle with a knockout
    stroke, 56/40px bottom padding, disc at 100vw-32px on phone, 11px labels, clamp the underline.

## Last time

First report; nothing to carry over. The pre-loop handoff list (clipped radar labels, static sections below the band,
How it works as filler, generic footer, plain hero) is covered by items 1, 7, 8, 12 and 13 above.
