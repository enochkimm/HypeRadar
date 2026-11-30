// Circled design system v3.1: tokens, tuned against Apple, Flite, ChatGPT and Bluum.
// Names match the CSS custom properties the site and bundle.css already use (minus the leading --).

// [name, light, dark, usage]
export const COLORS = [
  // surfaces
  ["color-bg", "#F5F5F7", "#0B0B0E", "The page. A neutral grey in light, near-black in dark. Never tint it toward cobalt."],
  ["color-bg-grouped", "#EFEFF3", "#131317", "Sunken areas: grouped lists, inputs, wells, the radar's backdrop tile."],
  ["color-elevated", "#FFFFFF", "#1C1C20", "Cards, tiles, rows on hover, popovers."],
  ["color-elevated-2", "#FFFFFF", "#26262B", "Sheets and dialogs; one step lighter than elevated in dark."],
  // ink
  ["color-ink", "#1D1D1F", "#F5F5F7", "Primary text and icons on color-bg, color-bg-grouped, color-elevated and color-elevated-2."],
  ["color-ink-2", "#48484C", "#C7C7CC", "Secondary text: ledes, metadata lines, inactive controls. On every surface token."],
  ["color-ink-3", "#68686D", "#98989E", "Tertiary text: records, timestamps, placeholder text. Meets 4.5:1 on every surface token."],
  ["color-ink-4", "#AEAEB2", "#4A4A50", "Disabled and decoration only. Never carries information."],
  // brand
  ["color-brand", "#14205E", "#18267A", "Cobalt: the top-pick card and the wordmark tile. The one large block of colour on a page."],
  ["color-brand-2", "#1C2C7C", "#22329A", "Hover and gradient end on color-brand surfaces."],
  ["color-on-brand", "#FFFFFF", "#FFFFFF", "Primary text on color-brand."],
  ["color-on-brand-2", "#C9D1F2", "#C9D1F2", "Secondary text on color-brand."],
  ["color-signal", "#FFD23F", "#FFD23F", "Scorebug yellow: the blip in the mark, a highlight on color-brand. As a fill, always with color-on-signal text."],
  ["color-on-signal", "#14205E", "#14205E", "Text on color-signal."],
  ["color-accent", "#2541D9", "#8DA2FF", "Links, focus rings, selected icons. Text-safe on every surface token."],
  ["color-accent-hover", "#1A33B5", "#AEBDFF", "Hover for color-accent text."],
  ["color-accent-fill", "#2541D9", "#3B57EC", "The primary button's fill. One primary button per view."],
  ["color-accent-fill-hover", "#1A33B5", "#4762EF", "Primary button hover."],
  ["color-on-accent", "#FFFFFF", "#FFFFFF", "Text on color-accent-fill."],
  ["color-accent-tint", "#E8ECFC", "rgba(141, 162, 255, 0.16)", "Selected wash, plain-button hover."],
  ["color-accent-tint-hover", "#DCE2FA", "rgba(141, 162, 255, 0.24)", "Hover for the soft button (.btn-soft)."],
  ["color-focus", "#2541D9", "#8DA2FF", "The 3px solid focus ring. At least 3:1 on every surface token."],
  // status
  ["color-live", "#C7361A", "#FF8466", "The LIVE label. Its dot uses heat-4."],
  ["color-danger", "#B4231A", "#FF7D73", "Errors and destructive actions, always with a word."],
  ["color-danger-tint", "#FDE8E6", "rgba(255, 125, 115, 0.14)", "Background of the danger button and error states."],
  ["color-success", "#127A3E", "#5FD08A", "Confirmations, always with a word or a check icon."],
  // fills + separators
  ["color-fill-1", "rgba(118, 118, 128, 0.08)", "rgba(118, 118, 128, 0.18)", "Faintest fill: reason pills, nav-link hover."],
  ["color-fill-2", "rgba(118, 118, 128, 0.12)", "rgba(118, 118, 128, 0.24)", "Chips, the segmented track, search field, icon-button hover."],
  ["color-fill-3", "rgba(118, 118, 128, 0.18)", "rgba(118, 118, 128, 0.32)", "Pressed and hovered chips and buttons."],
  ["color-separator", "rgba(0, 0, 0, 0.10)", "rgba(255, 255, 255, 0.12)", "Hairlines between rows, under the nav, around tiles."],
  ["color-separator-strong", "rgba(0, 0, 0, 0.22)", "rgba(255, 255, 255, 0.24)", "The radar's outer ring, control borders that must show."],
  ["color-control-thumb", "#FFFFFF", "#636366", "The segmented-control thumb."],
  ["color-knob", "#FFFFFF", "#FFFFFF", "Switch and slider knobs, white in both themes."],
  ["color-scrim", "rgba(0, 0, 0, 0.32)", "rgba(0, 0, 0, 0.56)", "Behind sheets and dialogs."],
  // materials
  ["material-thin", "rgba(255, 255, 255, 0.55)", "rgba(28, 28, 32, 0.52)", "Glass over imagery: chips on photos. Pair with blur-thin."],
  ["material-regular", "rgba(250, 250, 252, 0.72)", "rgba(22, 22, 26, 0.72)", "The frosted nav and sticky filters. Pair with blur-regular."],
  ["material-thick", "rgba(250, 250, 252, 0.86)", "rgba(28, 28, 32, 0.86)", "Sheet headers and footers. Pair with blur-thick."],
  ["material-brand", "rgba(20, 32, 94, 0.80)", "rgba(24, 38, 122, 0.80)", "Toasts."],
  ["material-solid", "#F7F7F9", "#141417", "Fallback for every material under reduced transparency or no backdrop-filter."],
  // heat (hype)
  ["heat-0", "#CBD1E3", "#3A4266", "Hype 0–34, cold. A fill only: radar blips, meters, glows."],
  ["heat-1", "#6F85E0", "#6F85E0", "Hype 35–54, cool."],
  ["heat-2", "#FFD23F", "#FFD23F", "Hype 55–75, warm. The jump from blue to yellow at 55 is deliberate."],
  ["heat-3", "#FF9A2E", "#FF9A2E", "Hype 76–89, hot."],
  ["heat-4", "#F2542D", "#F2542D", "Hype 90+, red hot. Also the live dot."],
  // the five score signals
  ["signal-stakes", "#9A6B00", "#F0BF3A", "Dot colour for stakes reasons (finals, rivalries)."],
  ["signal-quality", "#2541D9", "#8DA2FF", "Dot colour for quality reasons (rankings, records)."],
  ["signal-closeness", "#6A47E8", "#B39CFF", "Dot colour for closeness reasons (odds)."],
  ["signal-spotlight", "#14205E", "#DDE3FA", "Dot colour for spotlight reasons (national TV, prime time)."],
  ["signal-buzz", "#C7361A", "#FF8466", "Dot colour for buzz reasons (searches, news)."],
  // radar
  ["radar-disc", "#FFFFFF", "#141417", "The radar disc."],
  ["radar-bezel", "rgba(255, 255, 255, 0.60)", "rgba(255, 255, 255, 0.05)", "The glassy ring around the radar's rim."],
  ["radar-glow", "rgba(37, 65, 217, 0.14)", "rgba(59, 87, 236, 0.30)", "The soft cobalt glow behind the radar tile."],
];

// sport identity: accent + tint per league (values from the site, re-checked on the v3.1 grounds)
export const LEAGUE_COLORS = {
  nfl: ["#C03B41", "#F58B88", "#FFE9E7", "#3B1C1B"],
  cfb: ["#8F6304", "#DBA341", "#FCEEDA", "#342305"],
  nba: ["#AD5108", "#EF945F", "#FFEBDF", "#3A1E0E"],
  wnba: ["#A246A6", "#D890DA", "#FBEAFB", "#331D33"],
  mcbb: ["#7E54C5", "#B89BF5", "#F2ECFF", "#29213C"],
  nhl: ["#107680", "#18C4D3", "#DAF6FA", "#002D32"],
  mlb: ["#736E07", "#B9B345", "#F2F2DB", "#2A2806"],
  epl: ["#247C02", "#80C271", "#E6F6E3", "#192C14"],
  ucl: ["#0B6ACB", "#73B1FF", "#E3F2FF", "#15273E"],
  laliga: ["#B93B75", "#EE89B1", "#FFE8F1", "#391B27"],
  seriea: ["#0A72A1", "#4DBAF5", "#DEF4FF", "#082A3B"],
  mls: ["#007A5C", "#44C89E", "#DEF7EC", "#052E22"],
  ufc: ["#4F5468", "#B8BDCB", "#ECEEF4", "#282B33"],
};

export const FAMILIES = {
  display: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", "Segoe UI Variable Display", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  text: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI Variable Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  numeric: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", "Segoe UI Variable Display", "Segoe UI", Roboto, sans-serif',
  mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  serif: '"Instrument Serif", "Iowan Old Style", "Palatino Linotype", Georgia, serif',
};

// [style, family, px, lineHeight, tracking, weight, sample, usage]
export const TYPE_GROUPS = [
  ["Display", "display", [
    ["t-hero", 80, 1.02, "-0.03em", 600, "The games worth circling.", "One per page: the hero headline. Fluid 44–80px via type-hero-size."],
    ["t-title1", 56, 1.06, "-0.026em", 600, "The rundown", "Section titles. Fluid 34–56px."],
    ["t-title2", 40, 1.1, "-0.022em", 600, "How the hype score works", "Sub-section titles, sport-view headers. Fluid 26–40px."],
    ["t-title3", 28, 1.14, "-0.016em", 600, "Texas Tech at Utah", "Sheet titles, matchup names in the detail sheet."],
    ["t-accent", 80, 1.02, "-0.01em", 400, "circling", "The italic serif accent: ONE word inside a hero or section headline, set with .accent-serif. Inherits the headline's size; italic.", "serif"],
  ]],
  ["Text", "text", [
    ["t-headline", 19, 1.26, "-0.012em", 600, "Big 12 Championship, with a playoff place on the line", "Card titles, news headlines, emphasised lines."],
    ["t-body", 17, 1.47, "-0.022em", 400, "Every game in the next two weeks, scored on what's at stake and how close it should be.", "Body copy. Lines no longer than measure."],
    ["t-callout", 15, 1.4, "-0.012em", 400, "Fri 8:00 PM, ABC, AT&T Stadium, Arlington", "Controls, chips, game meta, buttons."],
    ["t-footnote", 13, 1.38, "-0.006em", 400, "Data refreshes every three hours.", "Records, reasons, timestamps, footers."],
    ["t-caption", 12, 1.33, "0em", 500, "Hype score", "Labels under numbers."],
    ["t-eyebrow", 11, 1.2, "0.06em", 700, "NFL", "League codes and the LIVE label only (they are acronyms); never for headings."],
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
      ...ts("hero", "clamp(2.75rem, 1.4rem + 4.8vw, 5rem)", 1.02, "-0.03em", 600),
      ...ts("title1", "clamp(2.125rem, 1.5rem + 2.4vw, 3.5rem)", 1.06, "-0.026em", 600),
      ...ts("title2", "clamp(1.625rem, 1.3rem + 1.2vw, 2.5rem)", 1.1, "-0.022em", 600),
      ...ts("title3", "1.75rem", 1.14, "-0.016em", 600),
      ...ts("headline", "1.1875rem", 1.26, "-0.012em", 600),
      ...ts("body", "1.0625rem", 1.47, "-0.022em", 400),
      ...ts("callout", "0.9375rem", 1.4, "-0.012em", 400),
      ...ts("footnote", "0.8125rem", 1.38, "-0.006em", 400),
      ...ts("caption", "0.75rem", 1.33, "0em", 500),
      ...ts("eyebrow", "0.6875rem", 1.2, "0.06em", 700),
      ["accent-scale", "1.08", "Font-size multiplier for .accent-serif so the serif's smaller x-height matches the sans."],
      ["weight-medium", "500", "Chip labels, metadata emphasis."],
      ["weight-semibold", "600", "Team names, button labels, headings."],
      ["weight-bold", "700", "Numerals, the wordmark."],
    ].map(([name, value, usage]) => ({ name, value, usage })),
  },
  numeral: {
    note: "Numbers use the same family as words (font-numeric), with tabular figures.",
    tokens: [
      ["num-xl", "clamp(4.5rem, 3rem + 5vw, 7rem)", "Hero hype score."],
      ["num-l", "3.5rem", "Detail-sheet hype score."],
      ["num-m", "2.25rem", "Rundown-row hype score."],
      ["num-s", "1.375rem", "Live scores in a row."],
      ["num-xs", "1.0625rem", "Ranks, mini scores."],
      ["num-leading", "0.9", "Line height for every numeral."],
      ["num-tracking", "-0.03em", "Letter spacing for numerals 36px and up; smaller numerals use -0.01em."],
    ].map(([name, value, usage]) => ({ name, value, usage })),
  },
  layout: {
    note: "Page-level measures.",
    tokens: [
      ["wrap", "calc(1600px + 2 * var(--gutter))", "Content max width: content is 80% of the window, capped at 1600px on very large screens."],
      ["gutter", "max(20px, 10vw)", "Page side padding: 10% each side, so content fills 80% of the window."],
      ["section-gap", "clamp(80px, 10vw, 160px)", "Space between major sections. Apple-scale air: never squeeze it."],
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
      ["dur-sweep", "9s", "One turn of the radar sweep: the page's one ambient motion."],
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
      ["z-nav", "200", "The frosted top nav."],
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
  ["radius-xs", "6px", "Tags, meters."],
  ["radius-sm", "10px", "Inputs that are not pills, small tiles, team logos' plate."],
  ["radius-md", "14px", "Rows on hover, news thumbnails."],
  ["radius-lg", "22px", "Cards: game cards, news cards."],
  ["radius-xl", "28px", "Tiles: the hero top-pick card, the radar tile, sheets."],
  ["radius-2xl", "36px", "Page-level feature tiles."],
  ["radius-pill", "980px", "Buttons, chips, segmented controls, search fields."],
];

// [name, light, dark, usage]
export const SHADOWS = [
  ["shadow-1", "0 1px 2px rgba(0, 0, 0, 0.06), 0 0 0 1px rgba(0, 0, 0, 0.04)", "0 1px 2px rgba(0, 0, 0, 0.40), 0 0 0 1px rgba(255, 255, 255, 0.05)", "Rows on hover, resting cards."],
  ["shadow-2", "0 2px 6px rgba(0, 0, 0, 0.05), 0 8px 24px rgba(0, 0, 0, 0.06), 0 0 0 1px rgba(0, 0, 0, 0.04)", "0 2px 6px rgba(0, 0, 0, 0.35), 0 8px 24px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(255, 255, 255, 0.06)", "Card hover, popovers."],
  ["shadow-3", "0 4px 12px rgba(0, 0, 0, 0.07), 0 20px 48px rgba(0, 0, 0, 0.10), 0 0 0 1px rgba(0, 0, 0, 0.04)", "0 4px 12px rgba(0, 0, 0, 0.40), 0 20px 48px rgba(0, 0, 0, 0.50), 0 0 0 1px rgba(255, 255, 255, 0.07)", "The hero top-pick card, menus."],
  ["shadow-4", "0 10px 30px rgba(0, 0, 0, 0.12), 0 40px 90px rgba(0, 0, 0, 0.20)", "0 10px 30px rgba(0, 0, 0, 0.50), 0 40px 90px rgba(0, 0, 0, 0.60)", "Sheets and dialogs."],
  ["edge-highlight", "inset 0 1px 0 rgba(255, 255, 255, 0.70)", "inset 0 1px 0 rgba(255, 255, 255, 0.07)", "A 1px top highlight on raised surfaces; in dark it replaces shadow as the cue for depth."],
];
