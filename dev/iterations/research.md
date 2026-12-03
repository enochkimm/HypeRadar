# Research log

Newest first. One entry per source: link, what it argues, what we took (or rejected) and why.

## Run 15 (Dec 3, 3 PM)

- Apple, Human Interface Guidelines, "Toolbars" (updated Jun and Dec 2025),
  https://developer.apple.com/design/human-interface-guidelines/toolbars. Choose items deliberately, at most three
  groups, fixed space between text-labelled items so words don't run together, no custom toolbar backgrounds or tinted
  controls, one prominent action at most. Took: the rundown toolbar as three groups (menus | search | checks) with no
  fills and no tint; space between groups instead of pills.
- Baymard Institute (Mark Crowley), "Essential Sort Types", Apr 2021, https://baymard.com/blog/essential-sort-types. The
  applied sort must be visible by default; label beside the control, never as an option inside it; drop sorts users
  can't predict. Took: "By hype ⌄" / "By time ⌄" as a pull-down whose text is the current order; only those two sorts.
- Ryo Lu (Cursor) for Y Combinator, "Cursor Head of Design Roasts Startup Websites", Nov 2025,
  https://www.youtube.com/watch?v=RynySryqM_0 (transcript via rosetta.to). AI tells: massive shadows, purple
  gradients, bad type, "boxes and boxes and boxes", motion "when I'm not moving"; fix is cleaning the basics up, one
  main action per scroll, literal copy. Took: removing the boxed controls; the lede now says literally what the list
  shows (the chosen window). Noted for later: the radar's ambient motion beyond the sweep.
- Hacker News, "How our vibe coded website looks like a designer made it" (comments only),
  https://news.ycombinator.com/item?id=49901973. Load animations on body content annoy; glass panels and tabs that
  don't fit the system read as stock; lock tokens and type first. Took: the "does this fit the system or is it a stock
  effect" test for every control surface. Rejected nothing; nothing new to act on beyond that.
- Stripe Docs, "Chart layout for Stripe Apps", https://docs.stripe.com/stripe-apps/patterns/chart-layout. Pair a chart
  with its headline value above it; fixed-height containers so loading, empty and error states don't jump; sparklines
  show shape not numbers. Not built this run; supports the band readout idea (handoff next moves).
- Nathan Curtis (EightShapes), "Documenting Components", Mar 2018, https://medium.com/eightshapes-llc/9fe59b80c015.
  One fixed order per component page (intro, live examples, guidance, code), live rendered examples over pictures,
  same section names throughout. Took: the style guide refresh keeps live components and one order per section.
- Frederick O'Brien, "Designing Web Design Documentation", Smashing Magazine, Nov 2023,
  https://smashingmagazine.com/2023/11/designing-web-design-documentation. Docs should explain the why, be organised
  around tasks, and demonstrate the ethos they describe. Took: the style guide opens with the few rules the site follows.
- Steven Striegel (Mux), "So we redid our charts, part I", Jun 2017,
  https://mux.com/blog/so-we-redid-our-charts-part-i-designs-and-such. No tooltip delay, snap to points, dashed reference
  lines that can't be mistaken for data. Noted for radar hover; not built.

## Run 14 (Dec 3, 2 PM)

- Matt Ström-Awn, "UI Density", May 2024, https://mattstromawn.com/writing/ui-density/ (full text; run 10 only had an
  excerpt). Density is value delivered over the time and space an interface takes; whitespace that groups things
  carries meaning, whitespace inside a unit doesn't; speed is part of density. Took: a 330px block that repeated row 1
  was space with no value, so it went (run 14). Next: tighten space inside rundown rows, keep it between groups.
- Matt Ström-Awn, "The paradox of polish", Apr 2024, https://buttondown.com/mattstromawn/archive/the-paradox-of-polish/ .
  The highest craft is in what nobody notices (hit areas bigger than they look, hover bridges, optical sizing); polish
  is planned in, not added. Took: motion should feel like one system, not a set of effects, so the top-three halos now
  ride the sweep's clock instead of their own (run 14). Next: bigger hit areas on radar dots.
- Y Combinator, "Design Experts Review Vibe Coded Websites" (Epstein, Schaad), Mar 2026, transcript
  https://rosetta.to/u/ycombinator/design-experts-review-vibe-coded-websites?t=0 (probably the episode run 9 read; new
  points only). An extra in-between heading size blurs the hierarchy; keep about four text styles; hover must never dim
  the hovered thing; let content peek below the fold. Took: section titles 26–32px so the hero is the one headline
  (run 14).
- Baymard Institute (Edward Scott), "Horizontal filtering toolbars", updated Mar 2025,
  https://baymard.com/blog/horizontal-filtering-sorting-design . Test-backed: a toolbar above a list works with few
  attributes, fails past 6–8 (overflow buttons get missed); dropdowns hide values and counts. Not built yet: supports
  a 3–4 control rundown toolbar with one result count, never a "More filters".
- Kieran Healy, "Zero Sum Problems", May 2026, https://kieranhealy.org/blog/archives/2026/05/21/zero-sum-problems/ .
  Apple Sports' facing team-stat bars imply shares of a total when none of the stats are zero-sum, each row on its own
  scale: "not a graph, it just looks like one". Not built: the five signal bars are all 0–100, so they stay; never use
  facing bars for team comparisons.
- Michael J. Tsai, "Stats Visualization in Apple Sports", May 2026, https://mjtsai.com/blog/?p=51990 . Gruber: "just
  present these numbers in a table"; values pinned to the far edges read poorly. Not built: if the band gets a readout,
  numbers sit next to the end of their bar.
- David Samuels, "Design Critique: Sofascore (iOS App)", Pratt IxD, Sep 2026,
  https://ixd.prattsi.org/2026/09/design-critique-sofascore-ios-app/ . Student critique (weighted low): an unordered
  grid and icon-only sport filters confuse. Took nothing new; supports "By hype ⌄" as the stated order.
- Not reachable this run: Observable, "Five techniques to improve chart annotations" (permission timeout, second try).

## Run 13 (Dec 3, 1 PM)

- Wallinger, Bonerath, Terziadis, Wulms, Nöllenburg, "Clarity and Computational Efficiency of Orbital Boundary
  Labeling", arXiv, Mar 2026, https://arxiv.org/html/2603.08657v1 . Labels for points in a circle go on a ring outside
  it with short non-crossing leaders; straight leaders read faster than bent ones; about 10–16 labels fit a ~460px
  disc. Took: the principle that labels belong where nothing else is (ring labels now go to the emptiest angle, run 13)
  and straight hairline leaders for game names (already in place). Not taken: moving game names outside the rim (the
  league names live there).
- Displayr, "rhtmlDonut label layout algorithm", https://rdrr.io/github/Displayr/rhtmlDonut/f/docs/layout_algorithm.md .
  A fallback ladder for dense radial labels: nudge apart, shrink to a floor, then drop the smallest; never overlap;
  labels near 12 and 6 o'clock collide most. Took: ring labels are scored by what sits under them and never overlap
  each other or the league names (run 13); the existing "stop at the first name with no clean spot" rule matches its
  drop-the-smallest step.
- d3fc-label-layout README, https://cdn.jsdelivr.net/npm/d3fc-label-layout@5.1.0/README.md . Greedy placement plus
  remove-overlaps, fed in priority order; simulated annealing gives different output each run. Took: keep placement
  deterministic (hottest first, angles from a hash) so labels never jump between redraws. Rejected: annealing.
- Paul Bakaus, "Impeccable" anti-patterns, 2026, https://www.mintlify.com/pbakaus/impeccable/concepts/anti-patterns .
  Concrete AI tells as DON'Ts: "DON'T default to dark mode with glowing accents", cards in cards, same spacing
  everywhere, bounce easing, sparklines as decoration. Took: the permanent glow under ~20 warm dots is gone; a glow
  now only flares as the sweep passes and is gone by mid-turn (run 13). Next: the rundown's uniform spacing.
- Richard MacManus with Paul Bakaus, "Skill engineering and the case against one-shot AI design", Latent Space,
  https://www.latent.space/p/skill-engineering-design . Models asked for "bolder" reach for "gradients, neon effects or
  glass-like surfaces"; real boldness is hierarchy and scale. Took: emphasis on the radar comes from size on one
  honest scale plus heat colour, not effects (run 13).
- Stripe Apps, "Filter controls", https://docs.stripe.com/stripe-apps/patterns/filter-controls . One control per
  attribute, a value with a clear × when set, "Clear filters" only when something is set, labels that match the
  column words. Not built yet: the rundown toolbar plan (critique item 5).
- Vitaly Friedman, "Designing Filters That Work", Smashing Magazine, Jul 2021,
  https://smashingmagazine.com/2021/07/frustrating-design-patterns-broken-frozen-filters/ . Sorting only reorders and
  filters are hard boundaries; no layout shift on filter input; show counts right away. Not built yet: supports "By
  hype ⌄" as one quiet text toggle rather than a segmented control.
- Taliesin Smith, "Re: Animation conveying information", W3C WAI-IG list, Aug 2024,
  https://lists.w3.org/Archives/Public/w3c-wai-ig/2024JulSep/0069.html . A pulse is decoration; the state must also
  exist in text, and the real risk is distraction. Took: under reduced motion the top three keep a still ring rather
  than losing their mark (run 13); live state already has text in the tooltip and the live strip.
- Skipped: Observable's "avoid radar charts" (fetch blocked), Vercel's 2019 dashboard post (features, not design),
  Linear's 2021 filters changelog (power, not restraint), second-hand Impeccable write-ups, SEO "AI website" detectors
  and listicles, a paywalled uxplanet post, SAP Fiori/agency filter docs (generic), spider-chart critiques (wrong
  chart type).

## Run 12 (Dec 3, noon)

- Rauno Freiberg, "What will you ship?" (the Vercel homepage write-up), Dec 2023, https://rauno.me/craft/vercel . A
  short headline over a visual that is the hero; the core of it paints with no client code and motion is layered on
  after; everything on a fixed 1080px grid that collapses cleanly. Took: the headline is a quiet label and the radar
  is the hero (run 12); the radar keeps one frame across widths. Not taken yet: server-drawn static radar.
- Rebekah Bek, "How to ship a homepage in 2026", Mobbin, Sep 2026, https://mobbin.com/blog/how-to-ship-a-homepage-in-2026 .
  The headline bar: "does a stranger know what Mobbin is and does within 5 seconds?"; subtitles trimmed to fit the
  layout, single words at line ends fixed. Took: one headline line, one plain lede with no count, meta on the lede's
  baseline (run 12); checked line ends at 375 and 1440 (the old 46ch lede orphaned "by hype.").
- Lisa Charlotte Muth, "What to consider when using text in data visualizations", Datawrapper, Sep 2022,
  https://www.datawrapper.de/blog/text-in-data-visualizations . "Place the words that explain your chart elements as
  close to those elements as possible"; start all text small, thin and grey, emphasise only what can't be missed.
  Took: the radar key sits beside the disc as a chart note at ≥1200px instead of under it (run 12). Next: ring labels
  quieter and out of the game labels' way.
- Apple HIG, "Pull-down buttons", https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons .
  Sort-by menus are Apple's own example; fewer than three choices should be a toggle; a menu title only if it adds
  meaning; don't hide primary actions. Not built yet: the plan for the rundown toolbar ("By hype ⌄", a toggle for My
  teams).
- Linear docs, "Display options", https://linear.app/docs/display-options . Every view setting behind one quiet
  "Display" button, remembered per user, with a reset. Not built yet: candidate for the range/finished/compact
  settings.
- Tanya Donska, "AI Makes Bad Design Look Good Enough", Built In, Nov 2026, https://builtin.com/articles/ai-design-slop-era .
  AI output "points at nothing in particular": gradient blobs, abstract hero illustrations, friendly empty states.
  Took: the radar stays the only image on the first screen; empty states should name the next game rather than
  cheer. Rejected nothing from it, but most of its tells are already gone here.
- Skipped: Ahmad Shadeed's hero-section post (CSS how-to), "The autopsy of an Apple webpage" on uxdesign.cc (thin,
  no measurements), Observable's label-placement notebook (no text) and annotation essay (fetch timed out), Gigazine's
  rewrite of the Krebs post, SEO hero listicles, and AI-prompt "ban lists" on GitHub.

## Run 11 (Dec 3, 11 AM)

- "The Effect of Visual Aids on Reading Numeric Data Tables", IEEE VIS 2024 full paper,
  https://www.ieeevis.org/year/2024/program/paper_v-full-1288.html . Colour and in-cell bars help readers find the
  maximum values; for comparing differences they help less than plain zebra striping. Took: colour on the hype numeral
  is for spotting the top of the list, so it only goes on the hot steps (76+); the bar keeps carrying the value.
- data.europa.eu Data Visualisation Guide, "Table design: integrating visualisations",
  https://data.europa.eu/apps/data-visualisation-guide/table-design-integrating-visualisations . Heatmap cells and
  in-cell bars as ways to let a numeric column show highs and lows. Took: the row heat bar now fills its 64px column
  (was a 40px stub) so its length reads as a proportion. Rejected: background-tinted cells (would be a gradient card).
- Baymard Institute, "Accommodations split view" (Sally Collins, Feb 2022), https://baymard.com/blog/accommodations-split-view .
  When a list and a map show the same items, users engage far more when both are on one page and respond to each other
  (95% used the map on Hilton's split view). Took: the list and the radar now point at each other: hovering or
  focusing a row, the top game or a live line rings its dot; hovering a dot lights its row (run 11).
- Tom May, "This new app from Apple has something important to teach us about designing data", Creative Boom, Jun 2026,
  https://www.creativeboom.com/inspiration/this-new-app-from-apple-has-something-important-to-teach-us-about-designing-data/ .
  "Meaningful use of colour and restraint"; every addition "has to earn its place without complicating the core
  experience". Took: the gate's call to colour only hot numerals (2 of the first 40 rows in the sample) rather than
  every warm one (23 of 40), which turned the list brown.
- Skipped: the linked-brushing writing on Observable (fetch needed approval), the ApexCharts and Plotly linked-view docs
  (library docs, no design argument), and the "make your site not look AI generated" posts on dev.to, 21st.dev and
  MindStudio (listicles and SEO).

## Run 10 (Dec 3, 10 AM)

- Apple, "The Details of UI Typography", WWDC20 session 10175, https://developer.apple.com/videos/play/wwdc2020/10175/ .
  Tracking is tied to point size: "When type becomes smaller, letters tend to need more space between them", but
  "there is such a thing as too much tracking", and custom tracking "should be size specific". Emphasis by weight at
  the same size ("emphasized" styles), not by caps. Took: league tags are 12px medium with no caps transform or added
  tracking (run 10); the base letter-spacing now uses the small-text value so 13px text stops inheriting 17px tracking.
- Apple HIG, "Typography", https://developer.apple.com/design/human-interface-guidelines/typography . SF tracking table:
  11pt +0.06pt, 12pt 0, 13pt −0.08pt; even 6pt only reaches about +0.04em. Our old eyebrow was +0.06em at 11px,
  uppercase. Took: 0em at 12px; caption and footnote styles as the model (Footnote 13/18, Caption 1 12/16).
- Vercel, "Geist Colors", https://vercel.com/geist/colors . The grey scale has exactly two text steps: 900 "Secondary
  text and icons" and 1000 "Primary text and icons"; lower steps are backgrounds and borders. Took: light-mode ink-3
  (#707075) merged into ink-2 (#6E6E73), one secondary grey (run 10). Dark keeps Apple's two steps for now.
- Peter Hilton, "Dark grey text", Apr 2022, https://hilton.org.uk/blog/dark-grey-text . Grey text fails in real
  conditions (privacy filter, sunny café); "Inexperienced designers tend to make the mistake of designing for their own
  experience." Noted for a later pass: put scanned info (times, teams) in full ink; times already are.
- Apple HIG, "Lists and tables", https://developer.apple.com/design/human-interface-guidelines/lists-and-tables .
  "Keep item text succinct"; groups separated by headers and space, not boxes; long lists show "the most relevant items
  and a way to view more". Took: one metadata line per row under the time ("CFB · ABC", run 10). Next: day headers in
  By time and a shorter default list.
- Jakob Nielsen, "Progressive Disclosure", NN/g, Dec 2006, https://nngroup.com/articles/progressive-disclosure/ . One
  disclosure level, a clearly labelled "more" control, never two routes to the same secondary content. Kept for the
  rundown-length move (show 15, "Show 25 more").
- Jim Nielsen, "The AI Aesthetic", Jul 2026, https://blog.jim-nielsen.com/2026/ai-aesthetic/ , and its HN thread,
  https://news.ycombinator.com/item?id=49117099 . Commenters name "tiny capitalized monospaced micro-type everywhere",
  one-sided borders and busy-ness as tells. Took: the uppercase micro-labels are gone from rows, the live strip, the
  top-game kicker and the radar sectors (run 10).
- Skipped: Matt Ström-Awn "UI Density" (only an excerpt reachable; revisit), HN svelte mirror of "every vibe-coded site
  is the same" (no type content), Built In "AI Makes Bad Design Look Good Enough" (no fixes), Refactoring UI tips
  (fetch blocked; worth reading by hand), data-table listicles (SEO).

## Run 9 (Dec 3, 9 AM)

- Apple HIG, "Dark Mode", https://developer.apple.com/design/human-interface-guidelines/dark-mode . Dark mode uses
  two background sets, *base* (dimmer, recedes) and *elevated* (brighter, advances), "to enhance the perception of
  depth when one dark interface is layered above another"; dark colours "aren't necessarily inversions"; 4.5:1 minimum,
  aim for 7:1 on small text. Took: the band stays pure black as the base stage and the page lifts to #161618, with
  cards, wells and sheets each one step up (run 9). Kept tertiary grey at AA on the sheet by stopping elevated-2 at
  #262629 rather than #2A2A2E.
- Anthony (UX Movement), "When to Use a Floating Call-to-Action Button", Feb 2020,
  https://uxmovement.com/mobile/when-to-use-a-floating-call-to-action-button/ , and Adrian Roselli's reply in its
  comments. Article: float a CTA only on long landing pages, keep it small. Roselli: floating controls obstruct content,
  get mis-tapped, trouble zoom and screen-reader users; "Using a floating CTA approach should be a signal that the
  necessary work was not done up-front." Took Roselli's side: our page isn't a sales page and the rundown is one
  scroll away, so the floating glass bar is gone (run 9).
- Christopher Butler, "Less Doesn't Have to Be More. It Can Just Be Less.", Sep 2021,
  https://www.chrbutler.com/less-doesnt-have-to-be-more . Excess options come from "someone else's indecision"; one
  primary action per screen; "every 'maybe people will want this'… must be removed." Took: removed "Up next" (ranks
  2–5 shown a second time, a screen above the same rows in the rundown) rather than restyling it.
- Y Combinator Design Review, "Common Mistakes With Vibe Coded Websites" (Aaron Epstein, Raphael Schaad),
  https://www.youtube.com/watch?v=DNSXlBmukck , read via the summary at https://videohighlight.com/v/DNSXlBmukck .
  Named: fade-ins that hide content from fast scrollers ("scrolling already provides motion"), hover-only info,
  detached plus fixed headers at once, repeated bento boxes. Took: the top score no longer counts up from 0 on scroll
  (full-page captures and fast scrollers saw "0"); only the heat underline draws in.
- Skipped: aura.build "avoid AI slop" page (product SEO metadata only), saasframe and WordPress floating-CTA plugin
  pages (pattern galleries, no argument), dev.to / toptal dark-mode tips (generic roundups).

## Run 8 (Dec 3, 8 AM)

- Formula 1, "You speak, we listen – the latest F1 Live Timing improvements", Jul 2019,
  https://www.formula1.com/en/latest/article/you-speak-we-listen-the-latest-f1-live-timing-improvements.G9HzG04abEZ7wSosVjUfg .
  F1 removed the flash on gap and interval values (about 1,000 animations in 90 seconds): "Visual overload was what you
  told us, so we've removed the animation." Took: no animation on the live lines except a brief neutral tint on a score
  that actually changed; the clock just updates.
- Apple HIG, "Live Activities", updated Oct 2026, https://developer.apple.com/design/human-interface-guidelines/live-activities .
  Compact view = "two team logos and the score", "as narrow as possible", medium weight or heavier, numeric transitions
  for score changes, update only when there's new content, drop it soon after the game ends. Took: the "Live now" line
  (league, team, score – score, team, clock), abbreviations on small phones, the leader in full weight and the trailing
  side in grey. Not yet: a rolling digit transition.
- Apple WWDC23 "Design dynamic Live Activities", https://developer.apple.com/videos/play/wwdc2023/10194/ , and WWDC26
  "Live Activities essentials", https://developer.apple.com/videos/play/wwdc2026/223/ . Layout follows game state
  (collapse at a break); show when data has gone stale (`staleDate`). Next: dim the live dot and say "updated 3m ago"
  when the live loop hasn't heard back, rather than pulsing over old data.
- "Live score apps only work if fans believe them", HackerNoon, Mar 2026,
  https://hackernoon.com/live-score-apps-only-work-if-fans-believe-them . Secondary, kept for one point: "'nothing
  happened' can look exactly like 'nothing updated'"; score, clock and status in fixed positions. Took: score and clock
  in fixed grid columns so a refresh never moves anything.
- Scott O'Hara, "Are we live?", Feb 2022, https://www.scottohara.me/blog/2022/02/05/are-we-live.html . One persistent
  live region, filled as needed; frequently updating content should not be a live region. Took: the live lines are not
  aria-live (each link carries a full label instead). Next: one polite region that announces score changes for saved
  teams only.
- Charlie Aufmann and Maxime Heckel, "A calmer interface for a product in motion", Linear, Mar 2026,
  https://linear.app/now/behind-the-latest-design-refresh . Every feature adds a control; dim the chrome, cut icons and
  borders, "structure should be felt not seen". Took: the live group uses hairlines and space, no card or chips. Next:
  the rundown toolbar (critique 6) is the obvious place to apply it.
- Tried and not usable: an HN "every vibe-coded site is the same" thread (only mode-collapse comments), ESPN and theScore
  press releases, a FotMob student critique, a Creative Boom piece on Apple Sports (thin).

## Run 7 (Dec 3, 7 AM)

- Claus O. Wilke, "Redundant coding", ch. 20 of *Fundamentals of Data Visualization* (O'Reilly 2019),
  https://clauswilke.com/dataviz/redundant-coding.html . "Legends always put an extra mental burden on the reader";
  label the data directly, label groups on crowded scatters, drop grid lines once labels carry the meaning. Took: the
  radar now names its hottest warm games on the disc instead of relying on the hover tooltip (run 7). Not yet: group
  labels for a clump, thinning rings once names are there.
- Chanwut Kittivorawong, Jeffrey Heer et al., "Legible Label Layout for Data Visualization" (UW IDL, Vega-Lite),
  https://arxiv.org/html/2405.10953v2 . Occupancy bitmap; points in priority order; try 8 candidate spots around each
  mark and take the first free one; labels that can't be placed are dropped. Took: the placement recipe in
  `nameLabels()` (8 spots, 3 distances, hottest first), plus our own rule to stop at the first name that won't fit so a
  named dot is always one of the very hottest (run 7).
- Lisa Charlotte Muth, "Better, more responsive annotations", Datawrapper, Nov 2020,
  https://www.datawrapper.de/blog/better-more-responsive-annotations-in-Datawrapper-data-visualizations/ . Text
  outlines so labels survive busy marks; leader lines to the important points; on small screens number the annotations
  instead. Took: the dark paint-order outline and hairline leaders on radar names. Rejected for now: numbered markers on
  phones (the rundown would have to act as the key); phones just show fewer names.
- Teresa Man, "How to design delightful dark themes", Superhuman, Oct 2019,
  https://blog.superhuman.com/how-to-design-delightful-dark-themes/ . Don't invert; nearer layers lighter, farther
  darker, 4–5 grey steps; no pure black, no pure white text (65–90% white); accents keep hue, lose lightness, gain
  saturation. Took: names at white 90%, scores at 58%. Next: the dark-mode band seam (critique 8) — page and band need
  a visible step.
- Karri Saarinen reviewing startup sites, Y Combinator, Jul 2025, https://www.youtube.com/watch?v=uEeFsW9343g (read
  via the transcript at rosetta.to). "If that moving grid went away, I don't think anything would be lost"; standard
  body type; plain specific copy; don't copy big companies. Took: the test for decorative motion. Not acted on yet: it
  argues motion should come from data (a dot closing in, a score changing) more than from the sweep.
- Brandon Costa, "Designing the Modern Scorebug", Sports Video Group, Jun 9 2026,
  https://www.sportsvideo.org/2026/06/09/designing-the-modern-scorebug-how-broadcast-graphics-teams-are-rethinking-the-most-important-element-on-screen/ .
  Score and clock are the protected core ("Protect that at all costs"); gradients and dimension gone; "a smaller bug
  can be more legible than a larger one"; expand briefly, then return. Next: rundown rows with matchup and time or live
  score on one line, well under 98px (critique 4).
- Sam Henri Gold, "Our Apple Sports design critique", Lickability, Mar 2024, https://lickability.com/blog/apple-sports/ .
  Compact bold tabular scores, a deliberately quiet day switcher, names truncate before columns break; ambient motion
  keeps static data from feeling lifeless. Next: quieter controls (critique 10) and one-line rows.
- Tildes thread on Kyle Chayka's "The AI design aesthetic that is taking over the internet" (New Yorker, Jun 2026),
  https://tildes.net/~comp/1vdl/the_ai_design_aesthetic_that_is_taking_over_the_internet . Tells named: "layouts with
  top cards", tiny monospace menu text, font mixing, random one-pixel borders, filler copy; "small visual oddities
  accumulate the same way bad code does". Took: supports dropping the Top game card + Up next block (critique 3).
- Also read, thinner: Gruber on Apple Sports (https://daringfireball.net/2024/02/apple_sports), Snell on Apple's sports
  apps (https://sixcolors.com/post/2024/02/simple-complexity-apples-trio-of-sports-apps/: news deliberately left out,
  "just display scores, fast", which backs demoting news), EU data viz guide on labelling scatter plots
  (https://data.europa.eu/apps/data-visualisation-guide/labelling-scatter-plots: label only the points that carry the
  story), Google Design "Into the Dark" (https://design.google/library/material-design-dark-theme), Hassan El Mghari's
  AI Engineer talk page (https://www.ai.engineer/talks/7GMKdpLsxwU-missing-layer-design-taste-in-ai-agents, write-up
  only). Unusable: Reddit searches (proxy rejected site: queries), Material dark-theme spec (JS shell), Recapio digest
  (service closed), The Athletic/live-list searches (portfolio pieces only).

## Run 6 (Dec 3, 6 AM)

- Lisa Charlotte Muth, "Emphasize what you want readers to see with color", Datawrapper, Jul 2023,
  https://www.datawrapper.de/blog/emphasize-with-color-in-data-visualizations . Decide what matters, grey everything
  else first, then give colour back only to the highlights; de-emphasised data gets grey or a lighter tint, never a
  separate hue ("Don't use a separate hue for de-emphasized data"). Took: radar games under 55 are now plain white at
  30–62% opacity instead of periwinkle, so only warm games carry colour (run 6). The periwinkle was exactly the
  "separate hue for the unimportant" she warns about. Next: the same treatment for heat-0/1 in the rundown underline.
- Joe Procopio, "Everyone Sees the AI Slop On Your Website", Inc., Nov 20 2026,
  https://www.inc.com/joe-procopio/everyone-sees-the-ai-slop-on-your-website/91439980 . Readers spot generated copy
  instantly and read it as not caring; tells are mostly verbal: "threesomes" ("No setup. No friction. Just
  results."), "it's not X, it's Y", answered rhetorical questions, and accent words like "actually", "real", "worth",
  "quietly". Took: an audit list for copy. Noted, not acted on: our tagline "The games worth circling." uses "worth";
  it's the brand line, so changing it is Enoch's call (flagged in the handoff).
- "AI Has Come for Serif Fonts" (WIRED piece reposted by UGA AgTech, quoting Keya Vadgama's "serif renaissance"),
  https://agtechdata.uga.edu/ai-has-come-for-serif-fonts/ . AI companies reach for serifs to look warm and human;
  critics call the look generic. With Krebs (run 1) listing Instrument Serif as a top tell, enough to act. Took: the
  hero's Instrument Serif italic accent word is gone and the serif is no longer loaded on the main page (run 6).
- Searched, not usable: NASA Earth Observatory "Subtleties of color" series (old URLs now redirect to the section
  home), a lemmy.world thread on AI website tells (fetch failed), YouTube "designer reacts to AI websites" searches
  (only LinkedIn reposts and SEO roundups surfaced: mikareyes.com, 21st.dev, androidexperto, managed-code; skipped as
  listicles). No Reddit thread came back readable again this run.

## Run 4 (Dec 3, 4 AM)

- David Bushell, "Death to Scroll Fade", Jan 2026, https://dbushell.com/2026/01/09/death-to-scroll-fade/ , read via the
  HN thread https://hn.nuxt.dev/item/47426932 (412 points; the article itself was blocked). Fade-on-scroll slows
  skimming, breaks scrolling back up, ignores reduced motion, and now reads as a template tell; defenders only
  accept 100–300ms fades on headings. Took: removed `data-reveal` from every content section (run 4).
- Aurora Harley, "Scroll-Triggered Text Animations Delay Users", NN/g, 2017,
  https://www.nngroup.com/articles/scroll-animations/ . In testing, reveals made people wait like a slow page; if used
  at all, only on secondary content and only on the first pass. Took: task content (rundown, news, How it works) gets no
  reveal; only the hero copy rises once on load.
- Boone, "Live Scores App Design: A Sports Home Screen Redesign", Nov 2026,
  https://brainy.ink/paper/live-scores-app-design . Organise by time first (Yesterday/Today/Tomorrow), leagues as group
  headers so they aren't repeated per row, live shown once with red reserved for live minute and score, ~56px one-line
  rows with scores in a fixed column. Took: confirms cutting filler from rows. Next: day groups in time sort, league
  once per group, live group at the top.
- Dr. Drang, "A tardy assessment of the Apple Sports app", Apr 2024,
  https://leancrew.com/all-this/2024/04/a-tardy-assessment-of-the-apple-sports-app/ . Chronological with favourites
  pinned works; misaligned columns and missing data don't, whatever the polish. Took: records stay next to the name
  (proportional figures, not a column). Next: pin saved teams within each day group.
- Eric Bailey, "Taking a shot at the double focus ring problem using modern CSS", Piccalil, Sep 2025,
  https://piccalil.li/blog/taking-a-shot-at-the-double-focus-ring-problem-using-modern-css/ . Layered zero-blur rings
  under `:where(:focus-visible)` with a `forced-colors` fallback. Took: the `:where()` scoping and the forced-colors
  fallback. Rejected: the two-tone ring, too loud for this page.
- Sara Soueidan, "A guide to designing accessible, WCAG-conformant focus indicators", 2021/2023,
  https://www.sarasoueidan.com/blog/focus-indicators/ . 2px solid minimum, offset for breathing room, 3:1 against
  neighbours. Took: the ring is now 2px in a deepened button blue (#3F6DA6 / #8DB2DC, 5.1:1 and 7.7:1+), 3px offset,
  6px corners on links, tabs and text buttons (run 4).
- Stripe Sessions 2024, "Craft and beauty: the business value of form in function" (Dill, Saarinen, Yamashita),
  https://stripe.com/en-si/sessions/2024/craft-and-beauty-the-business-value-of-form-in-function (page summary only).
  Quality is layered; polish the core and keep the edges minimal. Took: spend effort on rundown and radar; keep footer
  and chrome deliberately small.
- Seen only in search results, not read: Six Colors "The poor design of Apple Sports", Lickability Apple Sports
  teardown, Daring Fireball on Apple Sports, Ad Hoc themable focus styles. No YouTube transcript or Reddit thread worth
  citing turned up.

## Run 3 (Dec 3, 3 AM)

- Peter Walker (Carta), "Most Radar Charts Should Just Be Bar Charts", Mar 2026,
  https://carta.com/data/linkedin-radar-charts-should-be-bar-charts/ . Radar charts hide comparisons; the same data as
  bars, value printed at the end, reads faster across categories and between series. Took: the five-signal pentagon is
  now five heat bars with the value at the end, same order every game so sheets compare (run 3). Rejected: sorting by
  value, since a fixed order lets you compare two games.
- Richard Rutter, "Web Typography: Designing Tables to be Read, Not Looked At", A List Apart,
  https://alistapart.com/article/web-typography-tables/ . Strip everything that isn't data, tabular lining numerals
  right-aligned, light rules one way only, separate groups with space not lines. Took: signal values right-aligned in
  tabular figures, no gridlines. Next: rank groups (top 3, 4-10, 11+) separated by space in the rundown.
- Anna Scalamogna (Development Seed), "Designing for Live Election Data", 2016,
  https://developmentseed.org/blog/2016-03-15-designing-for-live-election-data/ . People watch live data on a phone
  beside another screen; give overview then drill-down, and show what changed since the last update. Only meaningful
  events get a cue (lead change, race called), everything else stays still. Next: flash a row only when its rank or a
  live score changes.
- Upstatement, "Designing Results: The 2018 Midterms in Web Design",
  https://medium.com/stories-from-upstatement/midterms-web-design-b2ef6cb68fae . The best results pages used big plain
  numbers, kept data apart from articles, changed modules by state (preview, live, final), and kept a small persistent
  summary on screen. Took: big plain numeral for the top game. Next: modules that change with game state.
- Daryl Ginn, "The Linear Effect", Rectangle, Jan 2023, https://rectangle.substack.com/p/the-linear-effect . Linear's
  dark glass, gradient blobs and glow borders became a template; copying the surface reads as a copy. Borrow the care,
  not the look. Took: confirms keeping glows and glass out; our dark band stays flat black.
- Anthony Hobday, "A critique of the Linear website", https://anthonyhobday.com/blog/20230119.html . Linear's lighting
  effects work because they're held back; section headings carry barely-noticed tints for identity. Rejected for now:
  per-section tints would fight the "colour only in the button and heat scale" rule.
- Hacker News, "Ask HN: Why does every B2B SaaS have to look like Linear/Stripe?", https://hn.svelte.dev/item/46179202 .
  Convention lowers friction; the sameness comes partly from AI and shadcn defaults. Keep structure conventional and
  put distinctiveness in type, numerals and motion. Took: the numeral-led score as the distinct element, not a widget.
- Seen only in search results, not read: Observable "Avoid radar charts", YC "Design Experts Review Vibe Coded
  Websites" (rosetta.to summary), FiveThirtyEight 2020 forecast design (moved), Stamen and NPR Apps election posts,
  Peltier Tech spider chart alternatives, Rutter on numerals, Apple HIG Game Center leaderboards. No readable YouTube
  transcript or Reddit thread turned up this run.

## Run 2 (Dec 3, 2 AM)

- Matt Strom, "Design better data tables", https://mattstromawn.com/writing/tables/ . Once data is aligned most table
  chrome is redundant: tabular lining figures, numbers right-aligned, text left, very light rules, no zebra, monochrome,
  units on the first row only. Took: removed the rank column and the redundant reason text so alignment carries the
  rows (run 2). Next: records in the text face with tabular-nums rather than the numeric face.
- Kosta Canatselis, "Spot the slop: a UI designer's guide to fixing AI defaults", HEY World, Jul 2026,
  https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c . AI defaults are
  sameness (same padding, radius, card height, same fade-in on everything) and happy-path-only states; break it on
  purpose, primary element bigger and the rest receding; copy test: "would the founder say this out loud?". Took: the
  copy test for row reasons ("Wikipedia views up 2.9×" over "searches up 2.9× on Wikipedia"). Next: two row densities.
- Hacker News, "Ask HN: What are good high-information density UIs?", https://news.ycombinator.com/item?id=43925732 .
  Density works only when every column earns its place: few columns, many rows, cut metadata before shrinking text, no
  hover-only actions. Took: cut the rank column and redundant reasons rather than shrinking type.
- Apple, "Animating data updates in widgets and Live Activities",
  https://developer.apple.com/tutorials/data/documentation/widgetkit/animating-data-updates-in-widgets-and-live-activities.md .
  Animate only the value that changed (numericText content transition, ~0.2s spring), switch animation off elsewhere,
  none in low-power states. Noted for the live-row work (critique item 1).
- AG Grid, "Flashing Cells", https://www.ag-grid.com/react-grid/flashing-cells/ . The finance-grid refresh cue: tint a
  changed cell ~500ms then fade ~1000ms, only on real data changes, never on sort or filter. Noted for live scores.
- NumberFlow (Max Barvian), https://github.com/barvian/number-flow (docs via a mirror; the docs site is still blocked).
  Intl-formatted ticking numbers, digits spin, `trend` sets direction, separate timings for layout/spin/fade, respects
  reduced motion, ships a web component. Noted; rejected as a dependency for now (our countUp covers the one use).
- Syntax #1006, "Can AI Make Good Design?", https://syntax.fm/show/1006/can-ai-make-good-design/transcript . Tells:
  cards in cards, spacing and type drifting after many small edits; lock a small token set, `text-wrap: balance` on
  headings. Took: no new tokens this run.
- Capital & Compute, "How to Fix AI Slop in Web Design, Tell by Tell", https://capitalandcompute.net/blog/fix-ai-slop-design/ .
  Secondary roundup, weighted lower, but it names our exact tell: "A · B · C" meta strings, plus tracked all-caps eyebrows
  and one orchestrated motion moment at most. Took: the rundown no longer joins reasons with "·" (run 2). Still open:
  the top card's kicker and meta lines, the caps league tags.
- Seen only in search results, not read: an "AI slop ban list" wiki (github.com/Laith0003/ux-skill), a pixelslop pattern
  catalogue, a dev.to post on Tailwind indigo-500, YC's "Design Experts Review Vibe Coded Websites" (recap site gone).

## Run 1 (Dec 3, 1 AM)

- Adrian Krebs, "Scoring Show HN submissions for AI design patterns", https://adriankrebs.ch/blog/design-slop/ . Ran
  ~1,590 Show HN landing pages through DOM/computed-style checks; 22% hit 4+ "AI design" patterns. Tells: Inter
  everywhere, Instrument Serif/Geist combos, a badge or pill above the H1, coloured card borders, icon-on-top feature
  cards, numbered 1-2-3 steps, stat banners, all-caps section labels, mid-grey body text on dark, glows, glass. One
  pattern proves nothing; stacking does. Took: removed the label above the H1 (run 1). Noted for later: our all-caps
  kickers ("CFB · TOP GAME") and the Instrument Serif accent word are both on his list.
- Hacker News, "How do you spot vibe-coded sites?", https://news.ycombinator.com/item?id=49290499 . Practitioners' tells:
  dark backgrounds with offset glows, 1px border plus 40px blur shadow, over-rounded corners, em dashes in copy, emoji
  icons. Asking a model to "be different" fails; deterministic linters work. Took: one shadow recipe, one radius scale,
  no em dashes in copy (to audit next).
- Maya Brennan, "How to de-slopify your designs", UX Collective, https://uxdesign.cc/how-to-de-slopify-your-designs-4c40c57c1dc9 .
  A subtraction pass first (cut elements and density), then pin palette/type/icons, then real references. Took: the
  subtraction framing for run 1 (one fewer headline, one fewer label on the first screen).
- Linear, "How we redesigned the Linear UI (Part II)", https://linear.app/now/how-we-redesigned-the-linear-ui . Themes
  from 3 LCH inputs, accent cut back on purpose, darker text in light mode, alignment "felt more than seen". Took: keep
  accent to live state and heat only. Rejected for now: rebuilding tokens in LCH (too big for one run).
- Emil Kowalski, "You Don't Need Animations" and "Great Animations", https://emilkowal.ski/ui/you-dont-need-animations ,
  https://emilkowal.ski/ui/great-animations . Animate by purpose and frequency; frequent things get none or ~150ms;
  UI motion under 300ms, ease-out, transform/opacity only. Took: the floating bar's 250ms ease-out fade and 8px rise.
- Rauno Freiberg, "Invisible Details of Interaction Design", https://rauno.me/craft/interaction-design . Motion should
  be interruptible (transitions, not keyframes), frequency decides whether to animate, a brief low-opacity flash can
  confirm a change. Took: the bar uses a reversible transition. Idea for later: flash a rundown row when its data refreshes.
- Vercel, "Web Interface Guidelines", https://vercel.com/design/guidelines . tabular-nums on compared numbers, never
  `transition: all`, nested radii concentric, loading states delayed 150-300ms, curly quotes and the … character.
  Took: checklist for the rundown pass (tabular numbers, right-aligned scores).
- Apple HIG, "Motion", https://developer.apple.com/design/human-interface-guidelines/motion . Purposeful, brief motion,
  never the only carrier of meaning; avoid sustained oscillation around 0.2 Hz. Took: our live dot pulses at 1.6s, which
  is outside the 5s band; keep it. Keep the sweep low-contrast.
- Benjamin De Cock, Stripe, "Connect: behind the front-end experience", https://stripe.com/blog/connect-front-end-experience .
  Transform/opacity only, custom shared easing curves (signature `cubic-bezier(.2, 1, .2, 1)`), scroll animations fire
  once then disconnect, reduced-motion gating in CSS and JS. Took: reused our shared `--ease-out` token, no new curves.
- Skipped: "Stop Building AI Slop Websites (Do This Instead)" (YouTube, https://videohighlight.com/v/uPIIJDmq5OU), an
  AI-tool workflow rather than design principles. Number Flow docs (https://number-flow.barvian.me) could not be fetched;
  worth reading for ticking numbers.

## Before the loop (Nov 30 to Dec 1)

- Enoch's redesign brief (from another chat): the main tells of generated sites are too many colours, pill overload,
  boxes inside boxes, dark gradient hero cards with a glow, noise (badges, chips, zero-count filters), truncated text, the
  serif-italic accent word on every heading, and no real header. Applied in v4.
- apple.com (iPhone page, read in a browser): SF Pro Display at 20px and up, SF Pro Text below; 600 weight headlines with
  slightly tight tracking (about -0.015em at 80px), 17px body at -0.022em; a semibold product name above the headline;
  the product shot as the centrepiece; a floating bar holding price and the Buy button. Applied in v4.1.
- bluumpeptides.com, flite.bike, chatgpt.com/download: off-white grounds, generous space, one soft accent, quiet type.
