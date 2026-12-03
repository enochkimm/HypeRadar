// Circled design system v4: neutral, Bluum-clean. Colour lives only in the primary button (soft blue) and the hype heat scale.
// Names match the CSS custom properties the site and bundle.css already use (minus the leading --).

// [name, light, dark, usage]
export const COLORS = [
  // surfaces: warm off-white page, white cards; a neutral near-black in dark
  ["color-bg", "#FBFAF8", "#161618", "The page. Warm off-white in light, a lifted near-black in dark so the pure-black radar band still reads as its own stage."],
  ["color-bg-grouped", "#F3F2EF", "#1E1E21", "Wells only: inputs, the segmented track. Never a wrapper panel behind content."],
  ["color-elevated", "#FFFFFF", "#222225", "Cards: the top game, rows on hover, popovers."],
  ["color-elevated-2", "#FFFFFF", "#262629", "Sheets and dialogs; one step lighter than elevated in dark."],
  // ink
  ["color-ink", "#1D1D1F", "#F5F5F7", "Primary text, icons, and links (links are text colour, underlined)."],
  ["color-ink-2", "#6E6E73", "#A1A1A6", "Secondary text: subheads, reason lines, metadata."],
  ["color-ink-3", "#6E6E73", "#8E8E93", "Counts and timestamps. Same grey as ink-2 in light (one secondary grey); one step dimmer in dark."],
  ["color-ink-4", "#A1A1A6", "#5A5A5F", "Decoration and disabled only. Never carries information."],
  // brand: no brand colour any more; the mark and solid surfaces are ink
  ["color-brand", "#1D1D1F", "#F5F5F7", "The wordmark tile. Ink, not a colour."],
  ["color-brand-2", "#3A3A3D", "#D2D2D7", "Hover on color-brand surfaces."],
  ["color-on-brand", "#FFFFFF", "#1D1D1F", "Text and marks on color-brand."],
  ["color-on-brand-2", "#D2D2D7", "#48484C", "Secondary marks on color-brand."],
  ["color-signal", "#1D1D1F", "#F5F5F7", "Former yellow highlight, now ink: the saved star, emphasis fills."],
  ["color-on-signal", "#FFFFFF", "#1D1D1F", "Text on color-signal."],
  // the one accent: soft Bluum blue on the primary button
  ["color-accent", "#1D1D1F", "#F5F5F7", "Links and selected text: ink, never blue."],
  ["color-accent-hover", "#6E6E73", "#A1A1A6", "Hover for link text."],
  ["color-accent-fill", "#CFDCEA", "#2E3B4A", "The primary button: soft muted blue. The only accent colour on the page."],
  ["color-accent-fill-hover", "#BED0E2", "#38485A", "Primary button hover."],
  ["color-on-accent", "#1D1D1F", "#F5F5F7", "Text on color-accent-fill."],
  ["color-accent-tint", "#CFDCEA", "#2E3B4A", "Same as the primary fill (kept for the soft-button alias)."],
  ["color-accent-tint-hover", "#BED0E2", "#38485A", "Hover for the soft button."],
  ["color-focus", "#3F6DA6", "#8DB2DC", "The focus ring: the button's blue, deepened to 3:1 or better, 2px, 3px offset."],
  // status
  ["color-live", "#1D1D1F", "#F5F5F7", "The Live label text (its dot is heat-4)."],
  ["color-danger", "#B4231A", "#FF7D73", "Errors only, always with words."],
  ["color-danger-tint", "#FBEAE8", "rgba(255, 125, 115, 0.14)", "Background of error states."],
  ["color-success", "#6E6E73", "#A1A1A6", "Confirmations: grey, always with words."],
  // fills + separators
  ["color-fill-1", "rgba(0, 0, 0, 0.04)", "rgba(255, 255, 255, 0.06)", "Hover wash on rows and text buttons."],
  ["color-fill-2", "rgba(0, 0, 0, 0.06)", "rgba(255, 255, 255, 0.10)", "The segmented track, search field, icon-button hover."],
  ["color-fill-3", "rgba(0, 0, 0, 0.10)", "rgba(255, 255, 255, 0.14)", "Pressed states."],
  ["color-separator", "rgba(0, 0, 0, 0.08)", "rgba(255, 255, 255, 0.10)", "Hairlines between rows, under the header."],
  ["color-separator-strong", "rgba(0, 0, 0, 0.16)", "rgba(255, 255, 255, 0.20)", "The radar's outer ring, control borders that must show."],
  ["color-control-thumb", "#FFFFFF", "#3A3A3E", "The segmented-control thumb."],
  ["color-knob", "#FFFFFF", "#FFFFFF", "Switch and slider knobs."],
  ["color-scrim", "rgba(0, 0, 0, 0.28)", "rgba(0, 0, 0, 0.56)", "Behind sheets and dialogs."],
  // materials
  ["material-thin", "rgba(255, 255, 255, 0.60)", "rgba(28, 28, 31, 0.55)", "Glass over imagery (the play icon on video)."],
  ["material-regular", "rgba(251, 250, 248, 0.78)", "rgba(14, 14, 16, 0.74)", "The sticky header. Pair with blur-regular."],
  ["material-thick", "rgba(255, 255, 255, 0.88)", "rgba(36, 36, 40, 0.88)", "Sheet headers and footers."],
  ["material-brand", "rgba(29, 29, 31, 0.92)", "rgba(245, 245, 247, 0.92)", "Toasts."],
  ["material-solid", "#FBFAF8", "#141416", "Fallback for every material under reduced transparency."],
  // heat (hype): the only colour besides the button
  ["heat-0", "#CBD1E3", "#3A4266", "Hype 0–34, cold. On the score bar and radar dots only."],
  ["heat-1", "#6F85E0", "#6F85E0", "Hype 35–54, cool."],
  ["heat-2", "#FFD23F", "#FFD23F", "Hype 55–75, warm."],
  ["heat-3", "#FF9A2E", "#FF9A2E", "Hype 76–89, hot."],
  ["heat-4", "#F2542D", "#F2542D", "Hype 90+, red hot. Also the live dot."],
  // the same steps as text: hype numerals take their heat from 76 up (below that they stay ink and only the bar is warm), darkened in light for AA
  ["heat-text-3", "#B0470A", "#FF9A2E", "Hot hype numerals (76–89)."],
  ["heat-text-4", "#BF381C", "#FF6A45", "Red-hot hype numerals (90+)."],
  // the five score signals: grey now, told apart by words
  ["signal-stakes", "#86868B", "#86868B", "Reason dot (grey)."],
  ["signal-quality", "#86868B", "#86868B", "Reason dot (grey)."],
  ["signal-closeness", "#86868B", "#86868B", "Reason dot (grey)."],
  ["signal-spotlight", "#86868B", "#86868B", "Reason dot (grey)."],
  ["signal-buzz", "#86868B", "#86868B", "Reason dot (grey)."],
  // radar
  ["radar-disc", "#FFFFFF", "#161618", "The radar disc."],
  ["radar-bezel", "rgba(0, 0, 0, 0.00)", "rgba(255, 255, 255, 0.00)", "No bezel."],
  ["radar-glow", "rgba(0, 0, 0, 0.00)", "rgba(0, 0, 0, 0.00)", "No glow."],
];

// sport identity: accent + tint per league (values from the site, re-checked on the v3.1 grounds)
// sport identity is a small grey uppercase label now, so every league maps to the same neutral pair
export const LEAGUE_COLORS = {
  nfl: ["#6E6E73", "#A1A1A6", "#F3F2EF", "#1C1C1F"],
  cfb: ["#6E6E73", "#A1A1A6", "#F3F2EF", "#1C1C1F"],
  nba: ["#6E6E73", "#A1A1A6", "#F3F2EF", "#1C1C1F"],
  wnba: ["#6E6E73", "#A1A1A6", "#F3F2EF", "#1C1C1F"],
  mcbb: ["#6E6E73", "#A1A1A6", "#F3F2EF", "#1C1C1F"],
  nhl: ["#6E6E73", "#A1A1A6", "#F3F2EF", "#1C1C1F"],
  mlb: ["#6E6E73", "#A1A1A6", "#F3F2EF", "#1C1C1F"],
  epl: ["#6E6E73", "#A1A1A6", "#F3F2EF", "#1C1C1F"],
  ucl: ["#6E6E73", "#A1A1A6", "#F3F2EF", "#1C1C1F"],
  laliga: ["#6E6E73", "#A1A1A6", "#F3F2EF", "#1C1C1F"],
  seriea: ["#6E6E73", "#A1A1A6", "#F3F2EF", "#1C1C1F"],
  mls: ["#6E6E73", "#A1A1A6", "#F3F2EF", "#1C1C1F"],
  ufc: ["#6E6E73", "#A1A1A6", "#F3F2EF", "#1C1C1F"],
};

export const FAMILIES = {
  // Apple's own stack: SF Pro Display for 20px and up, SF Pro Text below. Apple devices render real SF Pro
  // (named directly, or through -apple-system); everyone else gets Inter, the closest free match.
  display: '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Inter", "Helvetica Neue", Helvetica, Arial, sans-serif',
  text: '"SF Pro Text", -apple-system, BlinkMacSystemFont, "Inter", "Helvetica Neue", Helvetica, Arial, sans-serif',
  numeric: '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Inter", "Helvetica Neue", Helvetica, Arial, sans-serif',
  mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  serif: '"Instrument Serif", "Iowan Old Style", "Palatino Linotype", Georgia, serif',
};

// [style, family, px, lineHeight, tracking, weight, sample, usage]
export const TYPE_GROUPS = [
  ["Display", "display", [
    ["t-hero", 44, 1.08, "-0.022em", 600, "The games worth circling.", "One per page: the hero headline, left-aligned on one line above the radar band, all sans. Deliberately quiet so the radar is the hero. Fluid 36–44px via type-hero-size."],
    ["t-title1", 32, 1.12, "-0.008em", 600, "Rundown", "Section titles. Fluid 26–32px: smaller than the hero, so the page has one headline; the space above a section does the separating."],
    ["t-title2", 40, 1.1, "-0.022em", 600, "How the hype score works", "Sub-section titles, sport-view headers. Fluid 26–40px."],
    ["t-title3", 28, 1.14, "-0.016em", 600, "Texas Tech at Utah", "Sheet titles, matchup names in the detail sheet."],
    ["t-accent", 80, 1.02, "-0.01em", 400, "circling", "Retired from the site (Dec 3 2026): headlines are all sans now. Kept only for the style guide until it is updated.", "serif"],
  ]],
  ["Text", "text", [
    ["t-headline", 19, 1.26, "-0.012em", 600, "Big 12 Championship, with a playoff place on the line", "Card titles, news headlines, emphasised lines."],
    ["t-body", 17, 1.47, "-0.022em", 400, "Every game in the next two weeks, scored on what's at stake and how close it should be.", "Body copy. Lines no longer than measure."],
    ["t-callout", 15, 1.4, "-0.012em", 400, "Fri 8:00 PM, ABC, AT&T Stadium, Arlington", "Controls, chips, game meta, buttons."],
    ["t-footnote", 13, 1.38, "-0.006em", 400, "Data refreshes every three hours.", "Records, reasons, timestamps, footers."],
    ["t-caption", 12, 1.33, "0em", 500, "Hype score", "Labels under numbers."],
    ["t-eyebrow", 12, 1.25, "0em", 500, "NFL", "League short names (NFL, LaLiga, Serie A) as written: no uppercase transform, no added tracking. Never for headings."],
  ]],
  ["Numerals", "numeric", [
    ["numeral-xl", 112, 0.9, "-0.04em", 700, "82", "The hero hype score. Tabular figures. Fluid 72–112px via num-xl."],
    ["numeral-l", 56, 0.92, "-0.035em", 700, "72", "The hype score in the detail sheet."],
    ["numeral-m", 36, 1, "-0.03em", 700, "69", "The hype score in a rundown row."],
    ["numeral-s", 22, 1, "-0.02em", 600, "21", "Live game scores in a row."],
    ["numeral-xs", 17, 1, "-0.01em", 600, "#2", "Ranks, mini scores."],
  ]],
];

const ts = (k, size, lead, track, weight) => [
  [`type-${k}-size`, size, `Font size for .t-${k} and any component set at ${k} size.`],
  [`type-${k}-leading`, String(lead), `Line height for .t-${k}.`],
  [`type-${k}-tracking`, track, `Letter spacing for .t-${k}: tighter as size grows.`],
  [`type-${k}-weight`, String(weight), `Weight for .t-${k}.`],
];
export const OTHER = {
  typescale: {
    note: "The CSS variables behind the type styles, with the fluid sizes. bundle.css reads these; keep them equal to the Typography styles.",
    tokens: [
      ...ts("hero", "clamp(2.25rem, 1.9rem + 1vw, 2.75rem)", 1.08, "-0.022em", 600),
      ...ts("title1", "clamp(1.625rem, 1.45rem + .6vw, 2rem)", 1.12, "-0.008em", 600),
      ...ts("title2", "clamp(1.5rem, 1.35rem + .5vw, 1.75rem)", 1.14, "-0.005em", 600),
      ...ts("title3", "1.375rem", 1.2, "-0.004em", 600),
      ...ts("headline", "1.0625rem", 1.35, "-0.022em", 600),
      ...ts("body", "1.0625rem", 1.47, "-0.022em", 400),
      ...ts("callout", "0.9375rem", 1.4, "-0.016em", 400),
      ...ts("footnote", "0.8125rem", 1.38, "-0.008em", 400),
      ...ts("caption", "0.75rem", 1.33, "0em", 500),
      ...ts("eyebrow", "0.75rem", 1.25, "0em", 500),
      ["accent-scale", "1.08", "Font-size multiplier for .accent-serif so the serif's smaller x-height matches the sans."],
      ["weight-medium", "500", "Chip labels, metadata emphasis."],
      ["weight-semibold", "600", "Team names, button labels, headings."],
      ["weight-bold", "600", "Kept for old call sites: 600, nothing on the page is bolder."],
    ].map(([name, value, usage]) => ({ name, value, usage })),
  },
  numeral: {
    note: "Numbers use the same family as words (font-numeric), with tabular figures.",
    tokens: [
      ["num-xl", "clamp(3.5rem, 2.6rem + 3vw, 5rem)", "The top game's hype score."],
      ["num-l", "3rem", "Detail-sheet hype score."],
      ["num-m", "1.75rem", "Rundown-row hype score."],
      ["num-s", "1.375rem", "Live scores in a row."],
      ["num-xs", "1.0625rem", "Ranks, mini scores."],
      ["num-leading", "0.9", "Line height for every numeral."],
      ["num-tracking", "-0.02em", "Letter spacing for numerals 36px and up; smaller numerals use -0.01em."],
    ].map(([name, value, usage]) => ({ name, value, usage })),
  },
  layout: {
    note: "Page-level measures.",
    tokens: [
      ["wrap", "calc(1080px + 2 * var(--gutter))", "Content max width: 1080px of content."],
      ["gutter", "clamp(20px, 5vw, 40px)", "Page side padding."],
      ["section-gap", "clamp(80px, 10vw, 144px)", "Space between major sections. Apple-scale air: never squeeze it."],
      ["measure", "66ch", "Longest line of body copy."],
      ["measure-narrow", "46ch", "Ledes and card text."],
      ["hit-min", "44px", "Minimum touch target."],
      ["press-scale", "0.97", "Scale on :active for buttons and cards."],
      ["motion-distance", "1", "Multiply translate offsets by this; 0 under reduced motion."],
    ].map(([name, value, usage]) => ({ name, value, usage })),
  },
  duration: {
    note: "State changes use durations; movement uses the spring easings with dur-spring.",
    tokens: [
      ["dur-instant", "100ms", "Press feedback."],
      ["dur-fast", "180ms", "Hover, colour, small fades."],
      ["dur-base", "280ms", "Toggles, segmented thumb, chips."],
      ["dur-slow", "420ms", "Sheets and cards entering."],
      ["dur-spring", "600ms", "Settle time for the spring easings."],
      ["dur-sweep", "0s", "Retired: no ambient motion."],
    ].map(([name, value, usage]) => ({ name, value, usage })),
  },
  easing: {
    note: "Springs are sampled Apple-style springs written with linear().",
    tokens: [
      ["ease-standard", "cubic-bezier(0.25, 0.1, 0.25, 1)", "Colour and opacity."],
      ["ease-out", "cubic-bezier(0.22, 1, 0.36, 1)", "Content entering."],
      ["ease-in-out", "cubic-bezier(0.65, 0, 0.35, 1)", "Loops such as the live pulse."],
      ["ease-spring", "linear(0, 0.082, 0.243, 0.413, 0.562, 0.682, 0.774, 0.841, 0.89, 0.925, 0.949, 0.965, 0.977, 0.984, 0.99, 0.993, 0.995, 0.997, 0.998, 0.999, 1)", "Default for movement: no overshoot."],
      ["ease-spring-bouncy", "linear(0, 0.082, 0.256, 0.448, 0.621, 0.76, 0.861, 0.93, 0.974, 0.999, 1.011, 1.015, 1.015, 1.013, 1.01, 1.007, 1.004, 1.003, 1.001, 1.001, 1)", "Only after a flick or drag."],
    ].map(([name, value, usage]) => ({ name, value, usage })),
  },
  blur: {
    note: "backdrop-filter recipes; always paired with the matching material colour.",
    tokens: [
      ["blur-thin", "saturate(160%) blur(12px)", "With material-thin."],
      ["blur-regular", "saturate(180%) blur(20px)", "With material-regular: the nav."],
      ["blur-thick", "saturate(190%) blur(32px)", "With material-thick: sheet chrome."],
    ].map(([name, value, usage]) => ({ name, value, usage })),
  },
  zIndex: {
    note: "Sheets and dialogs use the browser's top layer and need no z-index.",
    tokens: [
      ["z-nav", "200", "The sticky header."],
      ["z-popover", "300", "Radar tooltips, menus."],
      ["z-toast", "600", "Toasts."],
      ["z-skip", "700", "The skip link."],
    ].map(([name, value, usage]) => ({ name, value, usage })),
  },
};

export const SPACING = [
  ["space-1", "4px", "Icon-to-label gaps inside badges."],
  ["space-2", "8px", "Gaps between chips and pills."],
  ["space-3", "12px", "Gaps inside rows and controls."],
  ["space-4", "16px", "Card padding on phones, control padding."],
  ["space-5", "20px", "Row padding."],
  ["space-6", "24px", "Card padding."],
  ["space-8", "32px", "Hero-card padding, gaps between cards."],
  ["space-10", "40px", "Space under section headings."],
  ["space-12", "48px", "Space between groups inside a section."],
  ["space-16", "64px", "Large tile padding on desktop."],
  ["space-20", "80px", "Minimum gap between sections."],
  ["space-32", "128px", "Hero top padding on desktop."],
];

export const RADIUS = [
  ["radius-xs", "4px", "Meters, the heat bar."],
  ["radius-sm", "8px", "Team logo plates, small thumbnails."],
  ["radius-md", "12px", "Rows on hover."],
  ["radius-lg", "16px", "Cards and images."],
  ["radius-xl", "16px", "Same as lg: one card radius."],
  ["radius-2xl", "20px", "Sheets."],
  ["radius-pill", "999px", "Only the primary button and the segmented control."],
];

// [name, light, dark, usage]
export const SHADOWS = [
  ["shadow-1", "0 1px 2px rgba(0, 0, 0, 0.04), 0 8px 24px rgba(0, 0, 0, 0.04)", "0 1px 2px rgba(0, 0, 0, 0.30), 0 8px 24px rgba(0, 0, 0, 0.30)", "The one soft shadow: cards. Never with a border."],
  ["shadow-2", "0 1px 2px rgba(0, 0, 0, 0.05), 0 12px 32px rgba(0, 0, 0, 0.06)", "0 1px 2px rgba(0, 0, 0, 0.35), 0 12px 32px rgba(0, 0, 0, 0.40)", "Popovers, card hover."],
  ["shadow-3", "0 1px 2px rgba(0, 0, 0, 0.05), 0 12px 32px rgba(0, 0, 0, 0.06)", "0 1px 2px rgba(0, 0, 0, 0.35), 0 12px 32px rgba(0, 0, 0, 0.40)", "Same as shadow-2."],
  ["shadow-4", "0 10px 30px rgba(0, 0, 0, 0.10), 0 40px 90px rgba(0, 0, 0, 0.16)", "0 10px 30px rgba(0, 0, 0, 0.50), 0 40px 90px rgba(0, 0, 0, 0.60)", "Sheets and dialogs."],
  ["edge-highlight", "inset 0 0 0 0 rgba(0, 0, 0, 0)", "inset 0 0 0 0 rgba(0, 0, 0, 0)", "Retired."],
];
