// The radar: every upcoming game is a dot; closer to the centre starts sooner, bigger and hotter dots have
// more hype. It sits on a dark instrument disc with a slow phosphor sweep: each dot flares as the beam passes
// and fades until the next turn, and warm games send out a ping. League names sit outside the rim (click to
// open that sport's view when more than one sport is shown). Games are named in the hover tooltip.
//
// renderRadar(el, games, ctx) draws it; bindRadar(el, opts) wires the tooltip and keyboard once.

import { LEAGUES, heatStep } from "./brand.js";
import { $$, esc, fmtWhen, heatFill, heatRgb } from "./util.js";

export const SWEEP_MS = 7000; // one turn of the beam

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
  // keep labels legible when the radar is drawn small: scale text in SVG units so 11px stays about 11px on screen
  // (the 624-unit viewBox shrinks below 1:1 under ~720px wide)
  const ks = Math.min(1.9, Math.max(1.15, 624 / (el.clientWidth || 624)));
  const fs = (px) => `font-size:${(px * ks).toFixed(1)}px`;
  const startMs = (g) => Date.parse(g.start);
  const live = games.filter((g) => g.status.state !== "post");
  // the 160 hottest games, but games being played right now always make the cut
  const byHype = live.slice().sort((a, b) => b.score - a.score);
  const blips = [...byHype.filter((g) => g.status.state === "in"), ...byHype.filter((g) => g.status.state !== "in")].slice(0, 160).sort((a, b) => b.score - a.score);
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

  // everything that moves with the beam shares one clock, so a redraw doesn't restart the sweep
  const phase = performance.now() % SWEEP_MS;
  const beamDelay = (a) => {   // a: radians, 0 = 3 o'clock, clockwise; the beam starts at 12 o'clock
    const turn = (((a + Math.PI / 2) / (2 * Math.PI)) % 1 + 1) % 1;
    return Math.round(((turn * SWEEP_MS - phase) % SWEEP_MS + SWEEP_MS) % SWEEP_MS - SWEEP_MS);
  };
  const discPct = ((2 * R) / (2 * W)) * 100, discOff = (100 - discPct) / 2;

  out.push(`<div class="sweep" aria-hidden="true" style="left:${discOff}%;top:${discOff}%;width:${discPct}%;height:${discPct}%;animation-delay:${-Math.round(phase)}ms"></div>`);
  out.push(`<svg viewBox="${-W} ${-W} ${2 * W} ${2 * W}" xmlns="http://www.w3.org/2000/svg">`);
  out.push(`<defs>
    <radialGradient id="discShade" cx="50%" cy="42%" r="62%"><stop offset="0" class="disc-0"/><stop offset="1" class="disc-1"/></radialGradient>
    ${[0, 1, 2, 3, 4].map((n) => `<radialGradient id="glow${n}"><stop offset="0" style="stop-color:var(--heat-${n});stop-opacity:.55"/><stop offset="1" style="stop-color:var(--heat-${n});stop-opacity:0"/></radialGradient>`).join("")}
  </defs>`);
  out.push(`<circle class="disc" r="${R}" fill="url(#discShade)"/>`);

  // league sectors: alternate ones get a faint grey wash so neighbours read apart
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
    ringLabels.push(`<text class="ring-label" x="${f(x + 4)}" y="${f(y + 4 + 9 * ks)}" style="${fs(11)}">${label}</text>`);
  }

  if (sectors > 1) leagueKeys.forEach((k, i) => {
    const [x, y] = pt(R, starts[i]);
    out.push(`<line class="spoke" x1="0" y1="0" x2="${f(x)}" y2="${f(y)}"/>`);
  });

  // league names outside the rim, click to open that sport's view
  const linked = interactive && sectors > 1;
  leagueKeys.forEach((k, i) => {
    const mid = sectors === 1 ? -Math.PI / 2 : starts[i] + spans[i] / 2;
    const label = LEAGUES[k]?.label || leagueName(k);
    const cos = Math.cos(mid), sin = Math.sin(mid);
    const anchor = Math.abs(cos) < 0.3 ? "middle" : cos > 0 ? "start" : "end";
    const [px, py] = pt(R + 16 + 6 * ks, mid);
    const tw = label.length * 8 * ks, gw = 0, gap = 0;
    let gx, tx;
    if (anchor === "start") { gx = px; tx = px + gw + gap; }
    else if (anchor === "end") { gx = px - gw; tx = px - gw - gap; }
    else { gx = px - (gw + gap + tw) / 2; tx = gx + gw + gap; }
    const ty = py + 4 * ks + (Math.abs(cos) < 0.3 ? sin * 6 * ks : 0);
    const hitX = Math.min(gx, anchor === "end" ? tx - tw : tx) - 4, hitW = gw + gap + tw + 8;
    out.push(`<g class="${linked ? "sector-mark" : ""}" data-lg="${k}"${linked ? ` data-route="${k}"` : ""} aria-hidden="true">
      ${linked ? `<rect class="sector-hit" x="${f(hitX)}" y="${f(ty - 14 * ks)}" width="${f(hitW)}" height="${f(20 * ks)}" rx="6"/>` : ""}
      <text class="sector-label" x="${f(tx)}" y="${f(ty)}" text-anchor="${anchor === "end" ? "end" : "start"}" style="${fs(11)}">${esc(label)}</text></g>`);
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
    // Colour is kept for the games that earn it: below 55 a dot is plain white, fainter and smaller the colder it
    // is, so the warm ramp is what you see first. 55 and up keep the heat colour and grow with the score.
    const hot = g.score >= 55;
    const size = hot ? 3.5 + Math.pow(g.score / 100, 2) * 10 : 3 + 1.5 * (g.score / 55);
    const fill = hot ? heatFill(g.score) : `rgb(var(--radar-cold, 255 255 255) / ${(0.3 + 0.32 * (g.score / 55)).toFixed(2)})`;
    pos[g.id] = [x, y, size];
    const d = Math.round((r / R) * 520); // blips land from the centre outwards
    const t = beamDelay(a), step = heatStep(g.score);
    const label = `${g.away.short} at ${g.home.short}, hype ${Math.round(g.score)}, ${g.status.state === "in" ? "live now" : fmtWhen(startMs(g), now)}`;
    // a soft glow under warm dots, and a ping that goes out as the beam passes
    if (hot) {
      out.push(`<circle class="blip-glow" cx="${f(x)}" cy="${f(y)}" r="${f(size * 3.2)}" fill="url(#glow${step})" style="--t:${t}ms"/>`);
      out.push(`<circle class="blip-ping" cx="${f(x)}" cy="${f(y)}" r="${f(size + 1)}" style="--t:${t}ms;stroke:${heatFill(g.score)}"/>`);
    }
    if (g.status.state === "in") out.push(`<circle class="live-ring" cx="${f(x)}" cy="${f(y)}" r="${f(size + 4)}" style="--d:${d}"/>`);
    // the three hottest games breathe: a soft ring in their heat colour, staggered
    const rk = rankOf.get(g.id);
    if (rk < 3) out.push(`<circle class="blip-halo" cx="${f(x)}" cy="${f(y)}" r="${f(size + 2)}" style="--k:${rk};stroke:${heatFill(g.score)}"/>`);
    out.push(`<circle class="blip" data-id="${esc(g.id)}" data-rank="${rankOf.get(g.id)}" tabindex="${rankOf.get(g.id) === 0 ? 0 : -1}" role="button" aria-label="${esc(label)}" cx="${f(x)}" cy="${f(y)}" r="${f(size)}" fill="${hot ? heatRgb(g.score) : "#8A8F99"}" style="--d:${d};--t:${t}ms;fill:${fill}"/>`);
  }
  out.push(...ringLabels);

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
