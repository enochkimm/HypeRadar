// The radar: the signature element. Every upcoming game is a blip; closer to the centre starts sooner,
// bigger and hotter blips have more hype. League sectors are tinted with each league's colour, with the
// glyph and label outside the rim (click to open that sport's view when more than one sport is shown).
//
// renderRadar(el, games, ctx) draws it; bindRadar(el, opts) wires the tooltip and keyboard once.

import { LEAGUES } from "./brand.js";
import { $$, esc, fmtWhen, heatFill, heatRgb } from "./util.js";

const RINGS = {
  24: [[3, "3 hr"], [6, "6 hr"], [12, "12 hr"], [24, "24 hr"]],
  72: [[12, "12 hr"], [24, "1 day"], [48, "2 days"], [72, "3 days"]],
  168: [[24, "1 day"], [48, "2 days"], [96, "4 days"], [168, "7 days"]],
  336: [[24, "1 day"], [72, "3 days"], [168, "7 days"], [336, "14 days"]],
};

// Stable 0..1 angle offset per game, so a blip doesn't jump between renders.
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 10000;
}

let introTimer;
/**
 * @param {HTMLElement} el     #radar
 * @param {object[]} games     filtered games, each with .score set
 * @param {object} ctx         { hours, now, order: league keys in display order, interactive: sector marks link to
 *                               sports, sport: the one sport in view or null, leagueName(k), intro: play the intro }
 */
export function renderRadar(el, games, { hours, now, order, interactive, sport, leagueName, intro = false }) {
  const R = 236, W = 312;
  // keep labels legible when the radar is drawn small (phones): scale text in SVG units
  const ks = Math.min(1.9, Math.max(1, 520 / (el.clientWidth || 520)));
  const fs = (px) => `font-size:${(px * ks).toFixed(1)}px`;
  const startMs = (g) => Date.parse(g.start);
  const live = games.filter((g) => g.status.state !== "post");
  const blips = live.slice().sort((a, b) => b.score - a.score).slice(0, 160);
  const leagueKeys = order.filter((k) => blips.some((g) => g.league === k));
  const sectors = leagueKeys.length || 1;
  // sector size follows how many games each league has, with a floor so small leagues stay readable
  const weightsBy = leagueKeys.map((k) => Math.pow(blips.filter((g) => g.league === k).length, 0.6));
  const wsum = weightsBy.reduce((a, b) => a + b, 0) || 1;
  const minShare = Math.min(0.06, 1 / sectors);
  const shares = weightsBy.map((w) => minShare + (1 - minShare * sectors) * (w / wsum));
  const starts = shares.map((_, i) => -Math.PI / 2 + 2 * Math.PI * shares.slice(0, i).reduce((a, b) => a + b, 0));
  const spans = shares.map((sh) => 2 * Math.PI * sh);
  const radFor = (h) => R * (0.07 + 0.93 * Math.sqrt(Math.min(1, h / hours)));
  const rad = (g) => (g.status.state === "in" ? R * 0.05 : radFor(Math.max(0, (startMs(g) - now) / 3600000)));
  const pt = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
  const f = (n) => n.toFixed(1);
  const out = [];

  out.push(`<svg viewBox="${-W} ${-W} ${2 * W} ${2 * W}" xmlns="http://www.w3.org/2000/svg">`);
  out.push(`<defs><linearGradient id="sweepG" x1="0" y1="0" x2="0" y2="1"><stop class="sweep-stop" offset="0" stop-opacity=".24"/><stop class="sweep-stop" offset="1" stop-opacity="0"/></linearGradient></defs>`);
  // the disc: drop shadow + glass bezel give it depth on the page
  out.push(`<g class="disc-wrap"><circle class="disc" r="${R}"/></g><circle class="bezel" r="${R + 5}"/><circle class="bezel-line" r="${R + 10}"/>`);

  // league sectors, tinted with each league's identity colour
  leagueKeys.forEach((k, i) => {
    if (sectors === 1) { out.push(`<g data-lg="${k}"><circle class="sector" r="${R}"/></g>`); return; }
    const a = starts[i], b = a + spans[i];
    const [x0, y0] = pt(R, a), [x1, y1] = pt(R, b);
    out.push(`<g data-lg="${k}"><path class="sector${i % 2 ? " alt" : ""}" d="M0 0L${f(x0)} ${f(y0)}A${R} ${R} 0 ${spans[i] > Math.PI ? 1 : 0} 1 ${f(x1)} ${f(y1)}Z"/></g>`);
  });

  const ringLabels = [];
  for (const [h, label] of RINGS[hours]) {
    const r = radFor(h);
    out.push(`<circle class="ring${h === hours ? " outer" : ""}" r="${f(r)}"/>`);
    const [x, y] = pt(r, -Math.PI / 2 + 0.06);
    ringLabels.push(`<text class="ring-label" x="${f(x + 4)}" y="${f(y + 4 + 9 * ks)}" style="${fs(10)}">${label}</text>`);
  }

  if (sectors > 1) leagueKeys.forEach((k, i) => {
    const [x, y] = pt(R, starts[i]);
    out.push(`<line class="spoke" x1="0" y1="0" x2="${f(x)}" y2="${f(y)}"/>`);
  });

  // the sweep: the one ambient motion on the page
  const a0 = -0.55, [sx, sy] = pt(R, a0);
  out.push(`<g class="sweep"><path class="sweep-wedge" d="M0 0 L${R} 0 A${R} ${R} 0 0 0 ${f(sx)} ${f(sy)} Z" transform="rotate(90)"/><line class="sweep-line" x1="0" y1="0" x2="${R}" y2="0" transform="rotate(90)"/></g>`);

  // league marks outside the rim: glyph + short label, click to open that sport's view
  const linked = interactive && sectors > 1;
  leagueKeys.forEach((k, i) => {
    const mid = sectors === 1 ? -Math.PI / 2 : starts[i] + spans[i] / 2;
    const label = LEAGUES[k]?.label || leagueName(k);
    const cos = Math.cos(mid), sin = Math.sin(mid);
    const anchor = Math.abs(cos) < 0.3 ? "middle" : cos > 0 ? "start" : "end";
    const [px, py] = pt(R + 16 + 6 * ks, mid);
    const tw = label.length * 7.4 * ks, gw = 16 * ks, gap = 4;
    let gx, tx;
    if (anchor === "start") { gx = px; tx = px + gw + gap; }
    else if (anchor === "end") { gx = px - gw; tx = px - gw - gap; }
    else { gx = px - (gw + gap + tw) / 2; tx = gx + gw + gap; }
    const ty = py + 4 * ks + (Math.abs(cos) < 0.3 ? sin * 6 * ks : 0);
    const hitX = Math.min(gx, anchor === "end" ? tx - tw : tx) - 4, hitW = gw + gap + tw + 8;
    out.push(`<g class="${linked ? "sector-mark" : ""}" data-lg="${k}"${linked ? ` data-route="${k}"` : ""} aria-hidden="true">
      ${linked ? `<rect class="sector-hit" x="${f(hitX)}" y="${f(ty - 14 * ks)}" width="${f(hitW)}" height="${f(20 * ks)}" rx="6"/>` : ""}
      <g class="sector-glyph" transform="translate(${f(gx)} ${f(ty - 12 * ks)})"><svg width="${f(gw)}" height="${f(gw)}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${LEAGUES[k]?.glyph || ""}"/></svg></g>
      <text class="sector-label" x="${f(tx)}" y="${f(ty)}" text-anchor="${anchor === "end" ? "end" : "start"}" style="${fs(10)}">${esc(label)}</text></g>`);
  });

  out.push(`<circle class="now-ping" r="4"/><circle class="now" r="4"/>`);

  const pos = {};
  const rankOf = new Map(blips.map((g, i) => [g.id, i])); // keyboard order: hottest first
  const drawOrder = blips.slice().sort((a, b) => a.score - b.score);
  for (const g of drawOrder) {
    const i = leagueKeys.indexOf(g.league);
    const span = spans[i];
    const pad = Math.min(0.1, span * 0.12);
    const a = starts[i] + pad + hash(g.id) * (span - 2 * pad);
    const r = rad(g);
    const [x, y] = pt(r, a);
    const size = 3.5 + Math.pow(g.score / 100, 2) * 10;
    pos[g.id] = [x, y, size];
    const d = Math.round((r / R) * 520); // blips land from the centre outwards
    const label = `${g.away.short} at ${g.home.short}, hype ${Math.round(g.score)}, ${g.status.state === "in" ? "live now" : fmtWhen(startMs(g), now)}`;
    if (g.score >= 76) out.push(`<circle class="blip-glow" cx="${f(x)}" cy="${f(y)}" r="${f(size + 6)}" style="--d:${d}"/>`);
    if (g.status.state === "in") out.push(`<circle class="live-ring" cx="${f(x)}" cy="${f(y)}" r="${f(size + 4)}" style="--d:${d}"/>`);
    out.push(`<circle class="blip" data-id="${esc(g.id)}" data-rank="${rankOf.get(g.id)}" tabindex="${rankOf.get(g.id) === 0 ? 0 : -1}" role="button" aria-label="${esc(label)}" cx="${f(x)}" cy="${f(y)}" r="${f(size)}" fill="${heatRgb(g.score)}" style="--d:${d};fill:${heatFill(g.score)}"/>`);
  }
  out.push(...ringLabels);

  // label the hottest blips, skipping any label that would collide with one already placed
  const boxes = [];
  const hits = (b) => boxes.some((o) => b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y);
  let placed = 0;
  for (const g of blips) {
    if (placed >= (ks > 1.4 ? 4 : 7)) break;
    const [x, y, size] = pos[g.id];
    const text = `${g.away.abbr}–${g.home.abbr}`;
    const w = text.length * 6.8 * ks, h = 13 * ks;
    const options = [
      { x: x + size + 4, y: y - h / 2, anchor: "start" },
      { x: x - size - 4 - w, y: y - h / 2, anchor: "end" },
      { x: x - w / 2, y: y - size - 3 - h, anchor: "middle" },
      { x: x - w / 2, y: y + size + 3, anchor: "middle" },
    ];
    const spot = options.find((b) => !hits({ ...b, w, h }) && Math.hypot(b.x + w / 2, b.y + h / 2) < R - 4);
    if (!spot) continue;
    boxes.push({ ...spot, w, h });
    placed++;
    const tx = spot.anchor === "start" ? spot.x : spot.anchor === "end" ? spot.x + w : spot.x + w / 2;
    out.push(`<text class="blip-label" x="${f(tx)}" y="${f(spot.y + h - 3 * ks)}" text-anchor="${spot.anchor}" style="${fs(11)}">${esc(text)}</text>`);
  }
  out.push(`</svg>`);

  el.classList.toggle("is-intro", !!intro);
  el.innerHTML = out.join("");
  clearTimeout(introTimer);
  if (intro) introTimer = setTimeout(() => el.classList.remove("is-intro"), 2200);
  el.setAttribute("aria-label", `Radar of ${blips.length} upcoming ${sport ? `${leagueName(sport)} ` : ""}games. Closer to the centre starts sooner; bigger, hotter dots have more hype. Arrow keys move between games, hottest first; Enter opens one.`);
}

/**
 * Tooltip on hover/focus, Enter/Space to open. Bind once.
 * @param {object} opts { tip: #tip, stage: .radar-stage, getGame(id), leagueName(k), onOpen(id) }
 */
export function bindRadar(el, { tip, stage, getGame, leagueName, onOpen }) {
  const show = (blip) => {
    const g = getGame(blip.dataset.id);
    if (!g) return;
    tip.innerHTML = `<b>${esc(g.away.name)} at ${esc(g.home.name)}</b><span>${esc(leagueName(g.league))} · ${g.status.state === "in" ? "live now" : esc(fmtWhen(Date.parse(g.start)))} · hype ${Math.round(g.score)}</span>`;
    tip.hidden = false;
    const wrap = stage.getBoundingClientRect(), r = blip.getBoundingClientRect();
    let left = r.left - wrap.left + r.width / 2 + 14;
    const top = r.top - wrap.top - 10;
    if (left + tip.offsetWidth > wrap.width) left = r.left - wrap.left - 14 - tip.offsetWidth;
    tip.style.left = `${Math.max(0, left)}px`;
    tip.style.top = `${Math.max(0, top)}px`;
    $$(".blip.is-active", el).forEach((b) => b.classList.remove("is-active"));
    blip.classList.add("is-active");
  };
  const hide = () => {
    tip.hidden = true;
    $$(".blip.is-active", el).forEach((b) => b.classList.remove("is-active"));
  };
  el.addEventListener("pointerover", (e) => e.target.matches(".blip") && show(e.target));
  el.addEventListener("pointerout", (e) => e.target.matches(".blip") && hide());
  el.addEventListener("focusin", (e) => e.target.matches(".blip") && show(e.target));
  el.addEventListener("focusout", hide);
  // One tab stop for the whole radar (roving tabindex), so keyboard users aren't walked through 160 dots.
  el.addEventListener("keydown", (e) => {
    if (!e.target.matches(".blip")) return;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(e.target.dataset.id); return; }
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const all = $$(".blip", el);
    const cur = +e.target.dataset.rank;
    const next = e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : step ? Math.max(0, Math.min(all.length - 1, cur + step)) : null;
    if (next === null) return;
    e.preventDefault();
    const target = el.querySelector(`.blip[data-rank="${next}"]`);
    if (!target) return;
    e.target.tabIndex = -1;
    target.tabIndex = 0;
    target.focus();
  });
}
