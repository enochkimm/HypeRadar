// Small helpers shared by app.js, radar.js and news.js: DOM shortcuts, escaping, the league badge,
// heat colours and time formatting. No state lives here.

import { LEAGUES, leagueGlyph } from "./brand.js";

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/** Lower-case, accent-free text for loose name matching. */
export const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export const leagueLabel = (k) => LEAGUES[k]?.label || String(k).toUpperCase();
/** League identity: a small grey uppercase label (no colour, no glyph). */
export const leagueBadge = (k) => `<span class="lg-label">${esc(leagueLabel(k))}</span>`;

// ------------------------------------------------------------------ heat
// Hype as heat: cool blues below 55, then yellow → orange → red; the jump at 55 is deliberate.
// heatFill() mixes the theme's --heat-* tokens so blips follow light/dark; heatRgb() is the
// fallback for browsers without color-mix() (light-theme values).
const COOL = [[0, [203, 209, 227]], [55, [111, 133, 224]]];
const HOT = [[55, [255, 210, 63]], [76, [255, 154, 46]], [90, [242, 84, 45]], [100, [242, 84, 45]]];
export function heatRgb(score) {
  const s = Math.max(0, Math.min(100, score));
  const stops = s < 55 ? COOL : HOT;
  for (let i = 1; i < stops.length; i++) {
    const [b, cb] = stops[i];
    if (s <= b || i === stops.length - 1) {
      const [a, ca] = stops[i - 1];
      const t = Math.max(0, Math.min(1, (s - a) / (b - a || 1)));
      return `rgb(${ca.map((v, j) => Math.round(v + (cb[j] - v) * t)).join(",")})`;
    }
  }
  return "rgb(242,84,45)";
}
export function heatFill(score) {
  const s = Math.max(0, Math.min(100, score));
  const mix = (a, b, t) => `color-mix(in srgb, var(--heat-${b}) ${Math.round(t * 100)}%, var(--heat-${a}))`;
  if (s < 55) return mix(0, 1, s / 55);
  if (s < 76) return mix(2, 3, (s - 55) / 21);
  if (s < 90) return mix(3, 4, (s - 76) / 14);
  return "var(--heat-4)";
}

// ------------------------------------------------------------------ time
export const timeFmt = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
export const longDateFmt = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" });
const dayFmt = new Intl.DateTimeFormat(undefined, { weekday: "short" });
const dateFmt = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });

function dayDiff(ms, now) {
  const a = new Date(now); a.setHours(0, 0, 0, 0);
  const b = new Date(ms); b.setHours(0, 0, 0, 0);
  return Math.round((b - a) / 86400000);
}
/** "Tonight 8:00 PM", "Tomorrow 1:00 PM", "Sat 3:30 PM", "Dec 14, 7:00 PM". */
export function fmtWhen(ms, now = Date.now()) {
  const d = new Date(ms), diff = dayDiff(ms, now);
  const t = timeFmt.format(d);
  if (diff === 0) return `${d.getHours() >= 17 ? "Tonight" : "Today"} ${t}`;
  if (diff === 1) return `Tomorrow ${t}`;
  if (diff > 1 && diff < 7) return `${dayFmt.format(d)} ${t}`;
  return `${dateFmt.format(d)}, ${t}`;
}
/** Day headings in time sort. */
export function fmtDay(ms, now = Date.now()) {
  const diff = dayDiff(ms, now);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return longDateFmt.format(new Date(ms));
}
/** Sentence form: "12 minutes ago", "an hour ago". */
export function fmtAgo(ms, now = Date.now()) {
  const m = Math.round((now - ms) / 60000);
  if (m < 2) return "just now";
  if (m < 60) return `${m} minutes ago`;
  const h = Math.round(m / 60);
  if (h === 1) return "an hour ago";
  if (h < 24) return `${h} hours ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "yesterday" : `${d} days ago`;
}
/** Compact form for story ages: "12m ago", "3h ago", "yesterday", "Nov 24". */
export function fmtAgoShort(ms, now = Date.now()) {
  if (!ms) return "";
  const m = Math.round((now - ms) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return d === 1 ? "yesterday" : `${d}d ago`;
  return dateFmt.format(new Date(ms));
}
export function fmtCountdown(ms, now = Date.now()) {
  const m = Math.round((ms - now) / 60000);
  if (m <= 0) return null;
  const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
  if (d) return `Starts in ${d} day${d > 1 ? "s" : ""}${h ? `, ${h} hr` : ""}`;
  if (h) return `Starts in ${h} hr ${mm} min`;
  return `Starts in ${mm} min`;
}
