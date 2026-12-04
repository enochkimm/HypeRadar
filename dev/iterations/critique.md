# Critique

Layout run 1, Dec 4 2026, 1 AM ET. Independent critic comparing v4.2 (8172a1b) with the Dec 3 build at 1440x900 and 375x812, light and dark.

> Capture note: the v4.2 full-page shots have long blank stretches (desktop y≈1630–4120, mobile y≈1213–4000). That is the `#feature` top-pick card and the `#sportPanel` news groups, which use `data-reveal` (opacity 0 until scrolled into view), so a full-page capture never shows them. They were judged from the v4.2 code (`renderTopPick` in app.js, `storyCard` in news.js).

## Bring back from the old layout (ranked)

1. **News with photos straight after the radar.** v4.2: band → top game → news → rundown, so the first photos sat about one screen below the band. Dec 3: "Latest news" starts at y≈5350 of an 8174px page on desktop (65% down) and y≈8715 on mobile, after all 40 rundown rows. That is Enoch's "thumbnails are at the very bottom". The thumbnails are also flat grey #F2F1EE boxes (252×142) in every Dec 3 shot: lazy loading never fired, so the photo layout reads as skeletons. Fix: one "Latest news" row directly after the visual lead (4 cards at 16:9 across 1080px on desktop; a 280px scroller with a peek on mobile); first row's images load eagerly in fixed `aspect-ratio` boxes; the per-sport groups go below the shorter rundown or behind "More news".
2. **A visual lead card for the top game.** v4.2's `pick-card` had both team marks, the score in a heat-coloured Activity-style ring that counted up, and an "Up next" list of four runners. Dec 3 goes from the band (ends y=920) straight into a filter toolbar and the Live-now table: the first thing under the radar is about 20 lines of small text. Fix: logos ~64px, the ring with a ~96px number, team names, one meta line ("Tomorrow 1:00 AM · ABC"); no kicker, no "why" sentence. Three runners as compact tiles (logo pair, number, time). Desktop: lead ~640px with runners to its right; mobile: full-width lead, runners stacked.
3. **The soft blue main button.** v4.2 had a "See the rundown" pill (~168×44) in the band. Dec 3 has no soft-blue button anywhere although the colour rules reserve that slot. Fix: one soft-blue button that jumps to the rundown, never floating over the tabs.
4. **A bigger radar with heat glow.** v4.2's disc was ~544px in a 993px band; Dec 3's is ~484px in a 714px band with 4–6px grey low dots. Fix: ~560px disc on desktop, halos on the top ~10 dots, cool heat-scale colour for low dots.
5. **Team marks on every lead/runner surface.** Logos as the main visual in the lead (64px) and runner tiles (32px); the number is the only other big element.
6. **Rank numbers in the rundown gutter (optional).** v4.2 had a muted 13px rank; with many tied scores it helps scanning. Only if it fits without widening rows.

## Keep from the current build (ranked)

1. The compact left-aligned hero (y 85–170, 48px headline); the band starts at y=206 instead of y=637.
2. Sport tabs in one plain-text row at the top of the dark band, nothing overlapping them.
3. The single-line rundown filter bar (Next 7 days / By hype / Search / My teams / Show finished).
4. One short reason per row ("Big 12 Championship"), blank when there is none; v4.2 crammed two truncated lines.
5. Logos on every rundown row.
6. The compact "Live now" score strip.
7. "How the score works" with the top game's signal bars; accordion and footer as they are.

## Don't bring back

1. The 600px centred hero: duplicate "Circled" eyebrow, the serif-italic "circling" (breaks the SF Pro / Inter rule), ~150px of dead space before the band.
2. The floating CTA bar over the sport tabs (v4.2 desktop y 805–880, mobile 722–792): it covers the NBA to Champions League tabs so they can't be clicked.
3. "The week at a glance." jammed against the top of the band with a two-line explainer above the radar.
4. Content hidden until scrolled into view (`data-reveal`) and two-line truncated reasons.

## Plan for this run

1. Reorder: hero → radar band → top-game lead → Latest news (one row) → rundown → per-sport news → How the score works → footer. No reveal hiding on the new sections; reserved heights so nothing shifts.
2. Top-game lead card: 64px logos, heat ring with a big number, team names, one meta line, three runner tiles. Opens the existing game sheet.
3. "Latest news" row under the lead: 4 photo cards at 16:9 on desktop, a peeking scroller on mobile, eager images in fixed boxes.
4. Shorten the rundown to 12 rows then "Show more"; logos and one short line. On mobile merge time, league and TV into one line under the matchup.
5. One soft-blue main button ("See all N games").
6. Bigger radar with halos on the top dots, cool colour for low dots.
7. Per-sport news below the rundown, then How the score works and the footer.
8. QA in light and dark at 1440 and 375: first photo row within ~1.5 screens of the top, AA contrast, CLS 0.

## Last time (run 15 report)

- The rundown is a 40-row wall with no hierarchy, so it reads as a generated table.
- The control bar is pill clutter and contradicts the hero.
- "Latest news" is a templated 4-up card grid, the most AI-looking section.
- Radar game labels are detached from their dots, collide, and vanish on phones.
- Sweep reads as a stock military radar with bloom over grey dust.
- The dark band is mostly empty black and aligns to nothing.
- The Tune sheet repeats the pill cluster, has near-invisible sliders, and breaks on mobile.
- The game sheet drifts and its labels disagree.
- "How the score works" is an accordion hiding one-liners plus a floating duplicate chart.
- The footer is a template that repeats copy.
- "Live now" is a third layout and breaks in sport views.
- The hero is a timid strip with its meta stranded far right.
