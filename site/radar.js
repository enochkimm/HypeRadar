// The radar: every upcoming game is a dot; closer to the centre starts sooner, bigger and hotter dots have
// more hype. It sits on a dark instrument disc with a slow phosphor sweep: each dot flares as the beam passes
// and fades until the next turn, and warm games send out a ping. League names sit outside the rim (click to
// open that sport's view when more than one sport is shown). Up to three of the hottest warm
// games are named on the disc; every game is named in the hover tooltip.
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
  // the viewBox is as tall as the stage's CSS aspect ratio allows: square on phones, shorter on wider screens where
  // the side margins hold the league names and the top and bottom only need room for one line of label
  const H = Math.round(W * ((el.clientHeight / el.clientWidth) || 1));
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
  // games being played sit on a small "now" orbit round the hub, at their league's angle, instead of piling up on it
  const LIVE_R = R * 0.13;
  let liveFloor = 0;   // set once sizes are known: with live games on, nothing else sits inside their orbit
  const rad = (g) => (g.status.state === "in" ? LIVE_R : Math.max(liveFloor, radFor(Math.max(0, (startMs(g) - now) / 3600000))));
  const pt = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
  const f = (n) => n.toFixed(1);
  const out = [];

  // everything that moves with the beam shares one clock, so a redraw doesn't restart the sweep
  const phase = performance.now() % SWEEP_MS;
  const beamDelay = (a) => {   // a: radians, 0 = 3 o'clock, clockwise; the beam starts at 12 o'clock
    const turn = (((a + Math.PI / 2) / (2 * Math.PI)) % 1 + 1) % 1;
    return Math.round(((turn * SWEEP_MS - phase) % SWEEP_MS + SWEEP_MS) % SWEEP_MS - SWEEP_MS);
  };
  const discW = (R / W) * 100, discH = (R / H) * 100;

  out.push(`<div class="sweep" aria-hidden="true" style="left:${f(50 - discW / 2)}%;top:${f(50 - discH / 2)}%;width:${f(discW)}%;height:${f(discH)}%;animation-delay:${-Math.round(phase)}ms"></div>`);
  out.push(`<svg viewBox="${-W} ${-H} ${2 * W} ${2 * H}" xmlns="http://www.w3.org/2000/svg">`);
  out.push(`<defs>
    <radialGradient id="discShade" cx="50%" cy="42%" r="62%"><stop offset="0" class="disc-0"/><stop offset="1" class="disc-1"/></radialGradient>
    <linearGradient id="bezel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A5A60"/><stop offset=".45" stop-color="#1E1E22"/><stop offset=".8" stop-color="#121214"/><stop offset="1" stop-color="#2E2E33"/></linearGradient>
    <radialGradient id="rimShade" r="50%"><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".09"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="glare" cx="50%" cy="22%" r="55%"><stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="sheen" cx="34%" cy="28%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".35" stop-color="#fff" stop-opacity=".18"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <clipPath id="discClip"><circle r="${R}"/></clipPath>
    ${[0, 1, 2, 3, 4].map((n) => `<radialGradient id="glow${n}"><stop offset="0" style="stop-color:var(--heat-${n});stop-opacity:.55"/><stop offset="1" style="stop-color:var(--heat-${n});stop-opacity:0"/></radialGradient>`).join("")}
  </defs>`);
  // depth: a machined bezel round a recessed glass face
  out.push(`<circle class="bezel" r="${R + 10}" fill="url(#bezel)"/><circle class="bezel-edge" r="${R + 10}"/><circle class="bezel-inner" r="${R + 1}"/>`);
  out.push(`<circle class="disc" r="${R}" fill="url(#discShade)"/>`);

  // league sectors: alternate ones get a faint grey wash so neighbours read apart
  leagueKeys.forEach((k, i) => {
    if (sectors === 1) { out.push(`<g data-lg="${k}"><circle class="sector" r="${R}"/></g>`); return; }
    const a = starts[i], b = a + spans[i];
    const [x0, y0] = pt(R, a), [x1, y1] = pt(R, b);
    out.push(`<g data-lg="${k}"><path class="sector${i % 2 ? " alt" : ""}" d="M0 0L${f(x0)} ${f(y0)}A${R} ${R} 0 ${spans[i] > Math.PI ? 1 : 0} 1 ${f(x1)} ${f(y1)}Z"/></g>`);
  });

  const blocked = []; // boxes the game names must keep clear of: ring and league labels
  for (const [h] of RINGS[hours]) out.push(`<circle class="ring${h === hours ? " outer" : ""}" r="${f(radFor(h))}"/>`);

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
    blocked.push([hitX, ty - 13 * ks, hitW, 18 * ks]);
    out.push(`<g class="${linked ? "sector-mark" : ""}" data-lg="${k}"${linked ? ` data-route="${k}"` : ""} aria-hidden="true">
      ${linked ? `<rect class="sector-hit" x="${f(hitX)}" y="${f(ty - 14 * ks)}" width="${f(hitW)}" height="${f(20 * ks)}" rx="6"/>` : ""}
      <text class="sector-label" x="${f(tx)}" y="${f(ty)}" text-anchor="${anchor === "end" ? "end" : "start"}" style="${fs(11)}">${esc(label)}</text></g>`);
  });

  // the face is set into the bezel: darker toward the rim
  out.push(`<circle class="rim-shade" r="${R}" fill="url(#rimShade)"/>`);
  out.push(`<circle class="now-ping" r="4"/><circle class="now" r="4"/>`);

  const pos = {};
  const rankOf = new Map(blips.map((g, i) => [g.id, i])); // keyboard order: hottest first
  // Colour is kept for the games that earn it: below 55 a dot is plain white, fainter the colder it is, so the
  // warm ramp is what you see first. Size is one scale for every game, so a 40 is smaller than a 54 and a 54
  // sits just under a 55: "bigger means more hype" holds across the whole disc.
  // (Scores are rounded first so a dot agrees with the number printed next to it.)
  const sc = (g) => Math.round(g.score);
  const isHot = (g) => sc(g) >= 55;
  const sizeOf = (g) => 2.3 + 8.7 * Math.pow(Math.max(0, g.score) / 100, 1.7);
  const bounds = (g) => {
    const i = leagueKeys.indexOf(g.league), span = spans[i], pad = Math.min(0.1, span * 0.12);
    return [starts[i] + pad, starts[i] + span - pad];
  };
  const liveG = blips.filter((g) => g.status.state === "in");
  const ringR = liveG.length ? Math.max(...liveG.map(sizeOf)) + 3 : 0;   // the static live ring's radius
  if (liveG.length) liveFloor = LIVE_R + ringR + 4 * ks;
  const ang = new Map(blips.map((g) => { const [lo, hi] = bounds(g); return [g.id, lo + hash(g.id) * (hi - lo)]; }));
  // Warm dots that land on top of each other are eased apart along their ring (the distance from the centre is
  // the start time, so only the angle moves), hottest games moving least, so the top games read as separate dots.
  const hotDots = blips.filter((g) => isHot(g) && g.status.state !== "in");
  for (let pass = 0; pass < 40; pass++) {
    let moved = false;
    for (let i = 0; i < hotDots.length; i++) for (let j = i + 1; j < hotDots.length; j++) {
      const A = hotDots[i], B = hotDots[j];
      if (A.league !== B.league) continue;
      const ra = rad(A), rb = rad(B), aa = ang.get(A.id), ab = ang.get(B.id);
      const [xa, ya] = pt(ra, aa), [xb, yb] = pt(rb, ab);
      const need = sizeOf(A) + sizeOf(B) + 7, dist = Math.hypot(xa - xb, ya - yb);
      if (dist >= need) continue;
      const dir = ab >= aa ? 1 : -1, step = Math.min(0.08, (need - dist) / Math.max(24, (ra + rb) / 2));
      const [loA, hiA] = bounds(A), [loB, hiB] = bounds(B);
      ang.set(A.id, Math.min(hiA, Math.max(loA, aa - dir * step * 0.3)));
      ang.set(B.id, Math.min(hiB, Math.max(loB, ab + dir * step * 0.7)));
      moved = true;
    }
    if (!moved) break;
  }
  // live games: start at the middle of their league's sector, then step apart round the orbit so no two rings touch
  if (liveG.length) {
    const mid = (g) => { const i = leagueKeys.indexOf(g.league); return sectors === 1 ? -Math.PI / 2 : starts[i] + spans[i] / 2; };
    const order = liveG.slice().sort((a, b) => mid(a) - mid(b) || b.score - a.score);
    const gap = Math.min((2 * Math.PI) / order.length, (2 * ringR + 5) / LIVE_R);
    const a = order.map(mid);
    // same-league games share a start: centre each run on its sector, then push forward so neighbours keep the gap
    for (let i = 0; i < a.length;) {
      let j = i; while (j + 1 < a.length && a[j + 1] === a[i]) j++;
      for (let k = i; k <= j; k++) a[k] = a[i] + (k - i - (j - i) / 2) * gap;
      i = j + 1;
    }
    for (let k = 1; k < a.length; k++) a[k] = Math.max(a[k], a[k - 1] + gap);
    const over = gap - (a[0] + 2 * Math.PI - a[a.length - 1]);
    if (a.length > 1 && over > 0) for (let k = 0; k < a.length; k++) a[k] -= over * (k / (a.length - 1));
    order.forEach((g, k) => ang.set(g.id, a[k]));
  }
  for (const g of blips) { const [x, y] = pt(rad(g), ang.get(g.id)); pos[g.id] = [x, y, sizeOf(g), isHot(g)]; }

  // Ring labels sit on their rings along one radius, like the scale on a dial, at whichever angle has the fewest
  // dots under them (warm dots count triple and want more room, a spoke counts as one, the lower half a little), so they never print over the games or take
  // the space the game names need. Their dark outline cuts the ring line where the text sits.
  const ringBoxes = (th) => RINGS[hours].map(([h, label]) => {
    const hh = 13 * ks, w = label.length * 6 * ks + 4;
    // the outer ring is the rim, so its label sits just inside it rather than half off the disc
    const [x, y] = pt(h === hours ? radFor(h) - hh / 2 - 2 * ks : radFor(h), th);
    return { label, x, y: y + 4 * ks, box: [x - w / 2, y - hh / 2, w, hh] };
  });
  const overlap = (a, b, p) => a[0] < b[0] + b[2] + p && b[0] < a[0] + a[2] + p && a[1] < b[1] + b[3] + p && b[1] < a[1] + a[3] + p;
  const spokeAngles = sectors > 1 ? starts : [];
  const crowd = (th) => {
    const boxes = ringBoxes(th).map((b) => b.box);
    if (boxes.some((b, i) => boxes.some((c, j) => j > i && overlap(b, c, 3 * ks)))) return Infinity;
    if (boxes.some((b) => blocked.some((c) => overlap(b, c, 2 * ks)))) return Infinity;   // league names at the rim
    let n = 0;
    // warm dots keep a wider berth: their names are placed next, beside them
    for (const box of boxes) for (const [x, y, r, hot] of Object.values(pos)) {
      const m = r + (hot ? 28 * ks : 4);
      if (x > box[0] - m && x < box[0] + box[2] + m && y > box[1] - m && y < box[1] + box[3] + m) n += hot ? 3 : 1;
    }
    for (const s of spokeAngles) { const d = Math.abs(Math.atan2(Math.sin(th - s), Math.cos(th - s))); if (d < 0.07) n += 1; }
    // and a nudge towards the top half, so the scale stays in one place from view to view unless the top is busy
    return n + 0.5 * (Math.abs(Math.atan2(Math.sin(th + Math.PI / 2), Math.cos(th + Math.PI / 2))) / (Math.PI / 4));
  };
  let ringAt = -Math.PI / 2, least = Infinity;
  for (let k = 0; k < 48; k++) {   // every 7.5 degrees from 12 o'clock; ties keep the earlier (higher) angle
    const th = -Math.PI / 2 + (k * Math.PI) / 24, n = crowd(th);
    if (n < least) { least = n; ringAt = th; }
  }
  const ringLabels = ringBoxes(ringAt).map(({ label, x, y, box }) => {
    blocked.push(box);
    return `<text class="ring-label" x="${f(x)}" y="${f(y)}" text-anchor="middle" style="${fs(11)}">${label}</text>`;
  });

  const drawOrder = blips.slice().sort((a, b) => a.score - b.score);
  for (const g of drawOrder) {
    const a = ang.get(g.id), r = rad(g);
    const [x, y, size] = pos[g.id];
    const hot = isHot(g);
    const fill = hot ? heatFill(sc(g)) : `rgb(var(--radar-cold, 255 255 255) / ${(0.3 + 0.32 * (g.score / 55)).toFixed(2)})`;
    const d = Math.round((r / R) * 520); // blips land from the centre outwards
    const t = beamDelay(a), step = heatStep(sc(g));
    const label = `${g.away.short} at ${g.home.short}, hype ${sc(g)}, ${g.status.state === "in" ? "live now" : fmtWhen(startMs(g), now)}`;
    // warm dots flare with a soft glow and send out a ping as the beam passes; the glow is gone by mid-turn
    if (hot) {
      out.push(`<circle class="blip-glow" cx="${f(x)}" cy="${f(y)}" r="${f(size * 2.6)}" fill="url(#glow${step})" style="--t:${t}ms"/>`);
      out.push(`<circle class="blip-ping" cx="${f(x)}" cy="${f(y)}" r="${f(size + 1)}" style="--t:${t}ms;stroke:${heatFill(sc(g))}"/>`);
    }
    if (g.status.state === "in") out.push(`<circle class="live-ring" cx="${f(x)}" cy="${f(y)}" r="${f(size + 3)}" style="--d:${d}"/><circle class="live-ring is-pulse" cx="${f(x)}" cy="${f(y)}" r="${f(size + 3)}" style="--d:${d};--k:${liveG.indexOf(g)}"/>`);
    // the three hottest games keep a quiet ring in their heat colour that brightens as the beam crosses it
    const rk = rankOf.get(g.id);
    if (rk < 3 && g.status.state !== "in") out.push(`<circle class="blip-halo" cx="${f(x)}" cy="${f(y)}" r="${f(size + 2.5)}" style="--t:${t}ms;stroke:${heatFill(sc(g))}"/>`);
    // a soft contact shadow under warm dots lifts them off the face
    if (hot) out.push(`<circle class="blip-shadow" cx="${f(x + size * 0.18)}" cy="${f(y + size * 0.42)}" r="${f(size * 1.05)}"/>`);
    out.push(`<circle class="blip" data-id="${esc(g.id)}" data-rank="${rk}" tabindex="${rk === 0 ? 0 : -1}" role="button" aria-label="${esc(label)}" cx="${f(x)}" cy="${f(y)}" r="${f(size)}" fill="${hot ? heatRgb(sc(g)) : "#8A8F99"}" style="--d:${d};--t:${t}ms;fill:${fill}"/>`);
    if (size >= 3) out.push(`<circle class="blip-sheen" cx="${f(x)}" cy="${f(y)}" r="${f(size)}" fill="url(#sheen)" style="--d:${d};--t:${t}ms"/>`);
  }
  out.push(...ringLabels);
  out.push(...nameLabels(blips.filter((g) => g.status.state !== "in").slice(0, 3), pos, { ks, f, W, R, blocked, isLive: (g) => g.status.state === "in", sc }));

  // glass on top: a fixed reflection across the upper half and a glare that follows the pointer (app.js moves it)
  out.push(`<g class="glass-layer" clip-path="url(#discClip)" aria-hidden="true"><ellipse class="glass" cx="0" cy="${f(-R * 0.55)}" rx="${f(R * 0.92)}" ry="${f(R * 0.62)}" fill="url(#glass)"/><circle class="glare" r="${R}" fill="url(#glare)"/></g>`);
  out.push(`</svg>`);

  el.classList.toggle("is-intro", !!intro);
  el.innerHTML = out.join("");
  clearTimeout(introTimer);
  if (intro) introTimer = setTimeout(() => el.classList.remove("is-intro"), 2200);
  el.setAttribute("aria-label", `Radar of ${blips.length} upcoming ${sport ? `${leagueName(sport)} ` : ""}games. Closer to the centre starts sooner; bigger, hotter dots have more hype. Arrow keys move between games, hottest first; Enter opens one.`);
}

// The hottest games are named on the disc, so the radar says something before you hover. Only warm games (55+)
// get a name, the same rule as colour. Each name tries eight spots around its dot, close first, then a little
// further out on a hairline leader, and takes the first that stays inside the disc, keeps clear of the warm dots,
// the ring and league labels and the names and leaders already placed, and (without a leader) sits nearer its own
// dot than any other warm dot (white dots may sit under a name; its dark outline keeps it legible). Names go hottest first and stop
// at the first one with no clean spot, so a named dot is always one of the very hottest; the tooltip has the rest.
function nameLabels(games, pos, { ks, f, R, blocked, sc }) {
  const out = [], placed = blocked.slice(), leaders = [];
  const fsz = 11 * ks, h = 13 * ks, cw = 0.6 * fsz, pad = 5 * ks, rim = R - 6 * ks;
  const dots = Object.entries(pos);
  const warm = dots.filter(([, d]) => d[3]);
  const hits = (a, b, p = pad) => a[0] < b[0] + b[2] + p && b[0] < a[0] + a[2] + p && a[1] < b[1] + b[3] + p && b[1] < a[1] + a[3] + p;
  const gapTo = (bx, cx, cy) => {
    const nx = Math.max(bx[0], Math.min(cx, bx[0] + bx[2])), ny = Math.max(bx[1], Math.min(cy, bx[1] + bx[3]));
    return Math.hypot(cx - nx, cy - ny);
  };
  const segHits = (x1, y1, x2, y2, cx, cy, r) => {
    const vx = x2 - x1, vy = y2 - y1, t = Math.max(0, Math.min(1, ((cx - x1) * vx + (cy - y1) * vy) / (vx * vx + vy * vy || 1)));
    return Math.hypot(x1 + t * vx - cx, y1 + t * vy - cy) < r;
  };
  const segBox = ([x1, y1, x2, y2], bx, p) => {
    for (let i = 0; i <= 12; i++) {
      const x = x1 + ((x2 - x1) * i) / 12, y = y1 + ((y2 - y1) * i) / 12;
      if (x > bx[0] - p && x < bx[0] + bx[2] + p && y > bx[1] - p && y < bx[1] + bx[3] + p) return true;
    }
    return false;
  };
  const DIRS = [[1, 0], [-1, 0], [0.71, -0.71], [0.71, 0.71], [-0.71, -0.71], [-0.71, 0.71], [0, -1], [0, 1]];
  for (const g of games) {
    if (sc(g) < 55) break;
    const p = pos[g.id];
    if (!p) continue;
    const [x, y, size] = p;
    const name = `${g.away.short}\u2013${g.home.short}`, score = String(sc(g));
    const w = (name.length + 1 + score.length) * cw;
    let best = null;
    [8, 18, 34].map((n) => size + n * Math.max(1, ks / 1.5)).forEach((d, far) => DIRS.forEach(([dx, dy], k) => {
      const ax = x + dx * d, ay = y + dy * d;
      const box = [dx > 0.3 ? ax : dx < -0.3 ? ax - w : ax - w / 2, dy > 0.3 ? ay : dy < -0.3 ? ay - h : ay - h / 2, w, h];
      // inside the disc, clear of the rim
      if ([[0, 0], [w, 0], [0, h], [w, h]].some(([ox, oy]) => Math.hypot(box[0] + ox, box[1] + oy) > rim)) return;
      if (placed.some((b) => hits(box, b))) return;
      if (leaders.some((sg) => segBox(sg, box, 2 * ks))) return;
      const own = gapTo(box, x, y);
      let cold = 0;
      for (const [id, dot] of dots) {
        if (id === g.id) continue;
        const gap = gapTo(box, dot[0], dot[1]);
        // close to its dot a name must be nearer that dot than any other warm one; further out the leader
        // says which dot it belongs to, so it only needs clear space around the other warm dots
        if (dot[3]) { if (far ? gap < dot[2] + 4 * ks : gap < dot[2] + 1.5 || gap < own) return; }
        else if (gap < dot[2] + 1.5) cold++;
      }
      const seg = far ? [x + dx * (size + 2.5), y + dy * (size + 2.5), x + dx * (d - 3), y + dy * (d - 3)] : null;
      if (seg) {
        // a leader must not run through another warm dot, a label or a name
        if (warm.some(([id, [cx, cy, r]]) => id !== g.id && segHits(...seg, cx, cy, r + 1.5))) return;
        if (placed.some((b) => segBox(seg, b, 1))) return;
      }
      const cost = far * 10 + k + cold * 3;
      if (!best || cost < best.cost) best = { cost, box, seg };
    }));
    if (!best) break; // once one can't be placed cleanly, the rest stay in the tooltip
    placed.push(best.box);
    const { box, seg } = best;
    if (seg) {
      leaders.push(seg);
      out.push(`<line class="blip-leader" x1="${f(seg[0])}" y1="${f(seg[1])}" x2="${f(seg[2])}" y2="${f(seg[3])}"/>`);
    }
    out.push(`<text class="blip-name" aria-hidden="true" x="${f(box[0])}" y="${f(box[1] + 10 * ks)}" style="font-size:${fsz.toFixed(1)}px">${esc(name)}<tspan class="blip-name-score" dx="${f(4 * ks)}">${score}</tspan></text>`);
  }
  return out;
}

/**
 * Tooltip on hover/focus, Enter/Space to open. Bind once.
 * @param {object} opts { tip: #tip, stage: .radar-stage, getGame(id), leagueName(k), onOpen(id) }
 */
/**
 * Mark one game's dot with a white ring while its row, the top game or a live line is hovered or focused below,
 * so the list and the radar point at each other. markBlip(el, null) clears it.
 */
export function markBlip(el, id) {
  if ((el.querySelector(".blip.is-linked")?.dataset.id ?? null) === (id || null)) return; // same game: leave the ring be
  el.querySelector(".blip-mark")?.remove();
  el.querySelectorAll(".blip.is-linked").forEach((b) => b.classList.remove("is-linked"));
  const blip = id && el.querySelector(`.blip[data-id="${CSS.escape(id)}"]`);
  if (!blip) return;
  blip.classList.add("is-linked");
  const ring = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  ring.setAttribute("class", "blip-mark");
  for (const a of ["cx", "cy"]) ring.setAttribute(a, blip.getAttribute(a));
  ring.setAttribute("r", (+blip.getAttribute("r") + 6).toFixed(1));
  blip.ownerSVGElement.appendChild(ring);
}

export function bindRadar(el, { tip, stage, getGame, leagueName, onOpen, onHover }) {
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
    onHover?.(blip.dataset.id);
  };
  const hide = () => {
    tip.hidden = true;
    $$(".blip.is-active", el).forEach((b) => b.classList.remove("is-active"));
    onHover?.(null);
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
