// HypeRadar front end. No build step: plain ES modules, data from data/hype.json.

import { applyBrand } from "./brand.js"; // product name lives in brand.js (BRAND.name)

const DATA_URL = "data/hype.json";
const STORE_KEY = "hyperadar:v2";
const PAGE = 40;

const SIGNALS = [
  { key: "stakes", label: "Stakes", color: "#E0A100", desc: "Postseason, finals, rivalries, title fights and conference games." },
  { key: "quality", label: "Quality", color: "#2541D9", desc: "How good both sides are, from records and rankings." },
  { key: "closeness", label: "Closeness", color: "#7A5AF8", desc: "How even it should be, from the betting line or the records." },
  { key: "spotlight", label: "Spotlight", color: "#14205E", desc: "National TV, marquee networks, prime-time and holiday slots." },
  { key: "buzz", label: "Buzz", color: "#F2542D", desc: "Wikipedia traffic to both teams and news coverage this week." },
];
const SIG = Object.fromEntries(SIGNALS.map((s) => [s.key, s]));

const PRESETS = [
  { name: "Balanced", w: null },
  { name: "Big stakes", w: { stakes: 45, quality: 20, closeness: 10, spotlight: 15, buzz: 10 } },
  { name: "Nail-biters", w: { stakes: 15, quality: 25, closeness: 45, spotlight: 5, buzz: 10 } },
  { name: "Best teams", w: { stakes: 15, quality: 50, closeness: 20, spotlight: 5, buzz: 10 } },
  { name: "Talk of the town", w: { stakes: 15, quality: 10, closeness: 5, spotlight: 20, buzz: 50 } },
];

const DURATION_H = { football: 3.5, basketball: 2.5, hockey: 2.75, baseball: 3, soccer: 2, mma: 5 };

// ------------------------------------------------------------------ state

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const saved = loadStore();
const state = {
  data: null,
  leagues: new Set(saved.leagues || []),
  hours: saved.hours || 168,
  query: "",
  mine: false,
  showFinal: false,
  sort: saved.sort || "hype",
  weights: saved.weights || null, // null = defaults from data
  savedGames: new Set(saved.savedGames || []),
  followed: new Set(saved.followed || []),
  shown: PAGE,
  now: Date.now(),
};

function loadStore() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; }
}
function persist() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      leagues: [...state.leagues], hours: state.hours, sort: state.sort, weights: state.weights,
      savedGames: [...state.savedGames], followed: [...state.followed],
    }));
  } catch { /* private mode etc. */ }
}

function weights() {
  if (state.weights) return state.weights;
  const d = state.data?.weights || { stakes: 0.25, quality: 0.2, closeness: 0.2, spotlight: 0.15, buzz: 0.2 };
  return Object.fromEntries(Object.entries(d).map(([k, v]) => [k, Math.round(v * 100)]));
}

function hype(g) {
  const w = weights();
  const total = Object.values(w).reduce((a, b) => a + b, 0) || 1;
  return Math.round((1000 * SIGNALS.reduce((s, { key }) => s + (g.signals[key] || 0) * (w[key] || 0), 0)) / total) / 10;
}

// ------------------------------------------------------------------ helpers

const leagueOf = (g) => state.data.leagueMap[g.league] || { name: g.league, sport: "" };
const teamKey = (g, side) => `${g.league}:${g[side].id || g[side].name}`;
const isMine = (g) => state.savedGames.has(g.id) || state.followed.has(teamKey(g, "home")) || state.followed.has(teamKey(g, "away"));
const startMs = (g) => Date.parse(g.start);

// Hype as heat: cool blues below 55, then yellow to orange to red. The jump at 55 is deliberate.
const COOL = [[0, [203, 209, 227]], [55, [111, 133, 224]]];
const HOT = [[55, [255, 210, 63]], [76, [255, 154, 46]], [90, [242, 84, 45]], [100, [242, 84, 45]]];
function heat(score) {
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

const tf = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
const dayf = new Intl.DateTimeFormat(undefined, { weekday: "short" });
const datef = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
const longf = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" });

function dayDiff(ms) {
  const a = new Date(state.now); a.setHours(0, 0, 0, 0);
  const b = new Date(ms); b.setHours(0, 0, 0, 0);
  return Math.round((b - a) / 86400000);
}
function fmtWhen(ms) {
  const d = new Date(ms), diff = dayDiff(ms);
  const t = tf.format(d);
  if (diff === 0) return `${d.getHours() >= 17 ? "Tonight" : "Today"} ${t}`;
  if (diff === 1) return `Tomorrow ${t}`;
  if (diff > 1 && diff < 7) return `${dayf.format(d)} ${t}`;
  return `${datef.format(d)}, ${t}`;
}
function fmtDay(ms) {
  const diff = dayDiff(ms);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return longf.format(new Date(ms));
}
function fmtAgo(ms) {
  const m = Math.round((state.now - ms) / 60000);
  if (m < 2) return "just now";
  if (m < 60) return `${m} minutes ago`;
  const h = Math.round(m / 60);
  return h === 1 ? "an hour ago" : h < 24 ? `${h} hours ago` : `${Math.round(h / 24)} days ago`;
}
function fmtCountdown(ms) {
  const m = Math.round((ms - state.now) / 60000);
  if (m <= 0) return null;
  const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
  if (d) return `Starts in ${d} day${d > 1 ? "s" : ""}${h ? `, ${h} hr` : ""}`;
  if (h) return `Starts in ${h} hr ${mm} min`;
  return `Starts in ${mm} min`;
}

function logo(side, cls = "logo") {
  const initials = esc(side.abbr || side.name.slice(0, 3));
  const bg = side.color && side.color !== "#000000" ? side.color : "";
  const fallback = `<span class="logo-fallback" style="${bg ? `background:${esc(bg)}` : ""}" aria-hidden="true">${initials}</span>`;
  if (!side.logo) return fallback;
  return `<img class="${cls}" src="${esc(side.logo)}" alt="" loading="lazy" width="26" height="26" data-fallback="${esc(fallback)}">`;
}
document.addEventListener("error", (e) => {
  const img = e.target;
  if (img.tagName === "IMG" && img.dataset.fallback) img.outerHTML = img.dataset.fallback;
}, true);

const sideColor = (side, fallback) => {
  const c = side.color;
  if (!c || /^#(000000|ffffff)$/i.test(c)) return side.altColor && !/^#(000000|ffffff)$/i.test(side.altColor) ? side.altColor : fallback;
  return c;
};

function statusLine(g) {
  if (g.status.state === "in") return `<span class="live-badge">Live</span> <span>${esc(g.status.detail)}</span>`;
  if (g.status.state === "post") return `<b>${esc(g.status.detail || "Final")}</b>`;
  return `<b>${esc(fmtWhen(startMs(g)))}</b>`;
}

function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.role = "status"; t.textContent = msg;
  document.body.append(t);
  setTimeout(() => t.remove(), 2200);
}

// ------------------------------------------------------------------ filtering

function windowGames() {
  const end = state.now + state.hours * 3600000;
  return state.data.games.filter((g) => {
    const s = startMs(g);
    if (g.status.state === "in") return true;
    if (g.status.state === "post") return state.showFinal && s > state.now - 18 * 3600000;
    return s <= end && s > state.now - 4 * 3600000;
  });
}

function matchesQuery(g, q) {
  if (!q) return true;
  const hay = [g.home.name, g.away.name, g.home.abbr, g.away.abbr, g.home.short, g.away.short, g.venue, g.city, g.eventName,
    leagueOf(g).name, ...g.home.leaders.map((l) => l.name), ...g.away.leaders.map((l) => l.name)].join(" ").toLowerCase();
  return q.split(/\s+/).every((w) => hay.includes(w));
}

function filtered() {
  const q = state.query.trim().toLowerCase();
  return windowGames()
    .filter((g) => (!state.leagues.size || state.leagues.has(g.league)) && matchesQuery(g, q) && (!state.mine || isMine(g)))
    .map((g) => ((g.score = hype(g)), g))
    .sort(state.sort === "time" ? (a, b) => startMs(a) - startMs(b) || b.score - a.score : (a, b) => b.score - a.score);
}

// ------------------------------------------------------------------ render: chips, freshness

function renderChips() {
  const counts = {};
  for (const g of windowGames()) counts[g.league] = (counts[g.league] || 0) + 1;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const chips = [`<button class="chip" data-league="" aria-pressed="${!state.leagues.size}">All sports <span class="n">${total}</span></button>`];
  for (const lg of state.data.leagues) {
    const n = counts[lg.key] || 0;
    if (!n && !state.leagues.has(lg.key)) continue;
    chips.push(`<button class="chip" data-league="${lg.key}" aria-pressed="${state.leagues.has(lg.key)}">${esc(lg.name)} <span class="n">${n}</span></button>`);
  }
  $("#leagueChips").innerHTML = chips.join("");
  for (const b of $("#windowSeg").children) b.setAttribute("aria-checked", String(+b.dataset.hours === state.hours));
}

function renderFreshness() {
  const gen = Date.parse(state.data.generatedAt);
  const stale = state.now - gen > 8 * 3600000;
  $("#freshness").textContent = `${stale ? "Data may be out of date: last updated" : "Updated"} ${fmtAgo(gen)}`;
}

// ------------------------------------------------------------------ render: radar

const RINGS = {
  24: [[3, "3 hr"], [6, "6 hr"], [12, "12 hr"], [24, "24 hr"]],
  72: [[12, "12 hr"], [24, "1 day"], [48, "2 days"], [72, "3 days"]],
  168: [[24, "1 day"], [48, "2 days"], [96, "4 days"], [168, "7 days"]],
  336: [[24, "1 day"], [72, "3 days"], [168, "7 days"], [336, "14 days"]],
};

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 10000;
}

function renderRadar(games) {
  const R = 250, W = 300;
  const live = games.filter((g) => g.status.state !== "post");
  const blips = live.slice().sort((a, b) => b.score - a.score).slice(0, 160);
  const leagueKeys = state.data.leagues.map((l) => l.key).filter((k) => blips.some((g) => g.league === k));
  const sectors = leagueKeys.length || 1;
  // sector size follows how many games each league has, with a floor so small leagues stay readable
  const weightsBy = leagueKeys.map((k) => Math.pow(blips.filter((g) => g.league === k).length, 0.6));
  const wsum = weightsBy.reduce((a, b) => a + b, 0) || 1;
  const minShare = Math.min(0.06, 1 / sectors);
  const shares = weightsBy.map((w) => minShare + (1 - minShare * sectors) * (w / wsum));
  const starts = shares.map((_, i) => -Math.PI / 2 + 2 * Math.PI * shares.slice(0, i).reduce((a, b) => a + b, 0));
  const spans = shares.map((sh) => 2 * Math.PI * sh);
  const rad = (g) => {
    const dt = Math.max(0, (startMs(g) - state.now) / 3600000);
    if (g.status.state === "in") return R * 0.05;
    return R * (0.07 + 0.93 * Math.sqrt(Math.min(1, dt / state.hours)));
  };
  const pt = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
  const out = [];

  out.push(`<svg viewBox="${-W} ${-W} ${2 * W} ${2 * W}" xmlns="http://www.w3.org/2000/svg">`);
  out.push(`<defs><linearGradient id="sweepG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2541D9" stop-opacity=".22"/><stop offset="1" stop-color="#2541D9" stop-opacity="0"/></linearGradient></defs>`);
  out.push(`<circle class="disc" r="${R}"/>`);
  const ringLabels = [];
  for (const [h, label] of RINGS[state.hours]) {
    const r = R * (0.07 + 0.93 * Math.sqrt(h / state.hours));
    out.push(`<circle class="ring${h === state.hours ? " outer" : ""}" r="${r.toFixed(1)}"/>`);
    const [x, y] = pt(r, -Math.PI / 2 + 0.06);
    ringLabels.push(`<text class="ring-label" x="${(x + 4).toFixed(1)}" y="${(y + 13).toFixed(1)}">${label}</text>`);
  }
  // sweep (the one ambient motion on the page)
  const a0 = -0.55;
  const [sx, sy] = pt(R, a0);
  out.push(`<g class="sweep"><path d="M0 0 L${R} 0 A${R} ${R} 0 0 0 ${sx.toFixed(1)} ${sy.toFixed(1)} Z" fill="url(#sweepG)" transform="rotate(90)"/><line x1="0" y1="0" x2="${R}" y2="0" stroke="#2541D9" stroke-opacity=".5" stroke-width="1.5" transform="rotate(90)"/></g>`);

  leagueKeys.forEach((k, i) => {
    const a = starts[i], span = spans[i];
    if (sectors > 1) {
      const [x, y] = pt(R, a);
      out.push(`<line class="spoke" x1="0" y1="0" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`);
    }
    const mid = a + span / 2;
    const [lx, ly] = pt(R + 22, mid);
    const anchor = Math.abs(Math.cos(mid)) < 0.25 ? "middle" : Math.cos(mid) > 0 ? "start" : "end";
    const name = state.data.leagueMap[k].short;
    out.push(`<text class="sector-label" x="${lx.toFixed(1)}" y="${(ly + 5).toFixed(1)}" text-anchor="${anchor}">${esc(name)}</text>`);
  });
  out.push(`<circle class="now-dot" r="3.5"/>`);

  const pos = {};
  const drawOrder = blips.slice().sort((a, b) => a.score - b.score);
  for (const g of drawOrder) {
    const i = leagueKeys.indexOf(g.league);
    const span = spans[i];
    const pad = Math.min(0.1, span * 0.12);
    const a = starts[i] + pad + hash(g.id) * (span - 2 * pad);
    const [x, y] = pt(rad(g), a);
    const size = 3.5 + Math.pow(g.score / 100, 2) * 10;
    pos[g.id] = [x, y, size];
    const label = `${g.away.short} at ${g.home.short}, hype ${Math.round(g.score)}, ${g.status.state === "in" ? "live now" : fmtWhen(startMs(g))}`;
    if (g.status.state === "in") out.push(`<circle class="live-ring" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(size + 4).toFixed(1)}"/>`);
    out.push(`<circle class="blip" data-id="${esc(g.id)}" tabindex="0" role="button" aria-label="${esc(label)}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${size.toFixed(1)}" fill="${heat(g.score)}"/>`);
  }
  out.push(...ringLabels);
  // label the hottest blips, skipping any label that would collide with one already placed
  const boxes = [];
  const hits = (b) => boxes.some((o) => b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y);
  let placed = 0;
  for (const g of blips) {
    if (placed >= 7) break;
    const [x, y, size] = pos[g.id];
    const text = `${g.away.abbr}–${g.home.abbr}`;
    const w = text.length * 6.6, h = 13;
    const options = [
      { x: x + size + 4, y: y - h / 2, anchor: "start" },
      { x: x - size - 4 - w, y: y - h / 2, anchor: "end" },
      { x: x - w / 2, y: y - size - 3 - h, anchor: "middle" },
      { x: x - w / 2, y: y + size + 3, anchor: "middle" },
    ];
    const spot = options.find((b) => !hits({ ...b, w, h }) && Math.hypot(b.x + w / 2, b.y + h / 2) < R + 4);
    if (!spot) continue;
    boxes.push({ ...spot, w, h });
    placed++;
    const tx = spot.anchor === "start" ? spot.x : spot.anchor === "end" ? spot.x + w : spot.x + w / 2;
    out.push(`<text class="blip-label" x="${tx.toFixed(1)}" y="${(spot.y + h - 3).toFixed(1)}" text-anchor="${spot.anchor}">${esc(text)}</text>`);
  }
  out.push(`</svg>`);
  $("#radar").innerHTML = out.join("");
  $("#radar").setAttribute("aria-label", `Radar of ${blips.length} upcoming games. Select a dot for details.`);
}

function showTip(el) {
  const g = state.byId[el.dataset.id];
  if (!g) return;
  const tip = $("#tip");
  tip.innerHTML = `<b>${esc(g.away.name)} at ${esc(g.home.name)}</b><span>${esc(leagueOf(g).name)}: ${g.status.state === "in" ? "live now" : esc(fmtWhen(startMs(g)))}. Hype ${Math.round(g.score)}</span>`;
  tip.hidden = false;
  const wrap = $(".radar-wrap").getBoundingClientRect(), r = el.getBoundingClientRect();
  let left = r.left - wrap.left + r.width / 2 + 12, top = r.top - wrap.top - 8;
  if (left + 260 > wrap.width) left = r.left - wrap.left - 12 - Math.min(260, tip.offsetWidth);
  tip.style.left = `${Math.max(0, left)}px`;
  tip.style.top = `${top}px`;
}

// ------------------------------------------------------------------ render: top pick

function reasonsFor(g, n = 3) {
  return (g.reasons || []).slice(0, n);
}

function renderTopPick(games) {
  const up = games.filter((g) => g.status.state !== "post");
  const el = $("#topPick");
  if (!up.length) { el.innerHTML = ""; return; }
  const [top, ...rest] = state.sort === "hype" ? up : up.slice().sort((a, b) => b.score - a.score);
  const ac = sideColor(top.away, "#FFD23F"), hc = sideColor(top.home, "#F2542D");
  const side = (s) => `<div class="pick-team">${logo(s)}<span>${esc(s.short)}${s.rank ? ` <small>#${s.rank}</small>` : ""} <small>${esc(s.record?.summary || "")}</small></span></div>`;
  const tv = top.broadcasts?.length ? `, ${esc(top.broadcasts.slice(0, 2).join(" / "))}` : "";
  el.innerHTML = `
    <button class="pick-main" data-open="${esc(top.id)}" style="--away-c:${esc(ac)};--home-c:${esc(hc)}">
      <p class="pick-label">${top.status.state === "in" ? "Live and top of the radar" : "Top of the radar"}: ${esc(leagueOf(top).name)}</p>
      <div class="pick-score"><b>${Math.round(top.score)}</b><span>hype</span></div>
      <div class="pick-teams">${side(top.away)}${side(top.home)}</div>
      <p class="pick-meta">${top.status.state === "in" ? `Live: ${esc(top.status.detail)}` : esc(fmtWhen(startMs(top)))}${tv}</p>
      <ul class="pick-why">${reasonsFor(top).map((r) => `<li>${esc(r.text)}</li>`).join("")}</ul>
    </button>
    <ol class="runners">${rest.slice(0, 3).map((g) => `
      <li><button class="runner" data-open="${esc(g.id)}">
        <span class="mini-score" style="color:${g.score >= 65 ? "var(--ink)" : "var(--ink-2)"}">${Math.round(g.score)}</span>
        <span><span class="r-title">${esc(g.away.short)} at ${esc(g.home.short)}</span><br><span class="r-sub">${g.status.state === "in" ? "Live now" : esc(fmtWhen(startMs(g)))}</span></span>
        <span class="r-league">${esc(leagueOf(g).short)}</span>
      </button></li>`).join("")}
    </ol>`;
}

// ------------------------------------------------------------------ render: rundown

const BOOKMARK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/></svg>`;

function sideRow(g, s, which) {
  const other = which === "home" ? g.away : g.home;
  const done = g.status.state === "post";
  const lost = done && s.score != null && other.score != null && +s.score < +other.score;
  return `<div class="side${lost ? " lost" : ""}">${logo(s)}
    <span class="nm">${s.rank ? `<span class="rk">${s.rank}</span> ` : ""}${esc(s.name)}</span>
    <span class="rec">${esc(s.record?.summary || "")}</span>
    ${g.status.state !== "pre" && s.score != null ? `<span class="sc">${esc(s.score)}</span>` : ""}
  </div>`;
}

function gameRow(g, rank) {
  const lg = leagueOf(g);
  const tv = g.broadcasts?.length ? g.broadcasts.slice(0, 2).join(", ") : "";
  return `<li class="game${isMine(g) ? " is-fav" : ""}" data-open="${esc(g.id)}">
    <span class="rank" aria-hidden="true">${rank ?? ""}</span>
    <span class="hype"><b style="color:${g.score >= 60 ? "var(--ink)" : "var(--ink-2)"}">${Math.round(g.score)}</b><span class="meter"><i style="width:${g.score}%;background:${heat(g.score)}"></i></span></span>
    <a class="matchup" href="#g=${encodeURIComponent(g.id)}" aria-label="${esc(`${g.away.name} at ${g.home.name}, hype ${Math.round(g.score)}`)}">
      ${g.eventName ? `<span class="league-tag">${esc(g.eventName)}</span>` : ""}
      ${sideRow(g, g.away, "away")}${sideRow(g, g.home, "home")}
    </a>
    <span class="when">${statusLine(g)}<span>${esc(lg.name)}${tv ? `, ${esc(tv)}` : ""}</span></span>
    <span class="why">${reasonsFor(g, 2).map((r) => `<span data-s="${r.signal}">${esc(r.text)}</span>`).join("")}</span>
    <button class="fav-btn" data-save="${esc(g.id)}" aria-pressed="${state.savedGames.has(g.id)}" aria-label="${state.savedGames.has(g.id) ? "Remove from my games" : "Save to my games"}">${BOOKMARK}</button>
  </li>`;
}

function renderList(games) {
  const list = $("#games");
  const shown = games.slice(0, state.shown);
  if (!games.length) {
    list.innerHTML = `<li class="empty"><p>${state.mine ? "No saved games or followed teams in this window. Save a game with the star, or follow a team from a game's details." : "No games match these filters."}</p><button class="btn" id="clearFilters">Clear filters</button></li>`;
  } else if (state.sort === "time") {
    let day = null;
    list.innerHTML = shown.map((g) => {
      const d = fmtDay(startMs(g));
      const head = d !== day ? `<li class="day-head" aria-hidden="false">${esc(d)}</li>` : "";
      day = d;
      return head + gameRow(g, null);
    }).join("");
  } else {
    list.innerHTML = shown.map((g, i) => gameRow(g, i + 1)).join("");
  }
  $("#more").hidden = games.length <= state.shown;
  $("#more").textContent = `Show ${Math.min(PAGE, games.length - state.shown)} more games`;
  const live = games.filter((g) => g.status.state === "in").length;
  $("#count").textContent = `${games.length} game${games.length === 1 ? "" : "s"}${live ? `, ${live} live now` : ""}`;
}

function render() {
  state.now = Date.now();
  const games = filtered();
  renderChips();
  renderRadar(games);
  renderTopPick(games);
  renderList(games);
  renderFreshness();
}

// ------------------------------------------------------------------ detail dialog

function pentagon(g) {
  const R = 70, cx = 130, cy = 108;
  const pts = (scale) => SIGNALS.map((s, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / SIGNALS.length;
    const v = typeof scale === "number" ? scale : Math.max(0.04, g.signals[s.key] || 0);
    return [cx + R * v * Math.cos(a), cy + R * v * Math.sin(a), a, s];
  });
  const poly = (p) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const grid = [0.33, 0.66, 1].map((v) => `<polygon class="grid" points="${poly(pts(v))}"/>`).join("");
  const labels = pts(1.28).map(([x, y, a, s]) => {
    const anchor = Math.abs(Math.cos(a)) < 0.3 ? "middle" : Math.cos(a) > 0 ? "start" : "end";
    return `<text class="lbl" x="${x.toFixed(1)}" y="${(y - 2).toFixed(1)}" text-anchor="${anchor}">${s.label}</text>
            <text class="val" x="${x.toFixed(1)}" y="${(y + 12).toFixed(1)}" text-anchor="${anchor}">${Math.round(g.signals[s.key] * 100)}</text>`;
  }).join("");
  return `<svg viewBox="0 0 260 216" role="img" aria-label="Signal breakdown: ${SIGNALS.map((s) => `${s.label} ${Math.round(g.signals[s.key] * 100)}`).join(", ")}">${grid}<polygon class="shape" points="${poly(pts())}"/>${labels}</svg>`;
}

function spark(values) {
  if (!values?.length) return "";
  const max = Math.max(...values, 1), w = 220, h = 30;
  const step = w / Math.max(1, values.length - 1);
  const d = values.map((v, i) => `${i ? "L" : "M"}${(i * step).toFixed(1)} ${(h - (v / max) * (h - 3) - 1.5).toFixed(1)}`).join(" ");
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#2541D9" stroke-width="1.8"/></svg>`;
}

function openDetail(id, push = true) {
  const g = state.byId[id];
  if (!g) return;
  g.score = hype(g);
  const lg = leagueOf(g);
  const dlg = $("#detail");
  const ac = sideColor(g.away, "#14205E"), hc = sideColor(g.home, "#2541D9");
  const s = startMs(g);
  const odds = g.odds;
  const oddsText = odds ? [odds.details, odds.overUnder ? `O/U ${odds.overUnder}` : null].filter(Boolean).join(", ") : null;
  const facts = [
    ["When", `${longf.format(new Date(s))}, ${tf.format(new Date(s))}`],
    ["Status", g.status.state === "in" ? `Live: ${g.status.detail}` : g.status.state === "post" ? g.status.detail || "Final" : fmtCountdown(s)],
    ["Where", [g.venue, g.city].filter(Boolean).join(", ")],
    ["Watch", g.broadcasts?.join(", ")],
    ["Line", oddsText],
    ["Note", g.notes?.join("; ")],
  ].filter(([, v]) => v);
  const leaders = [...g.away.leaders.map((l) => ({ ...l, team: g.away.abbr })), ...g.home.leaders.map((l) => ({ ...l, team: g.home.abbr }))];
  const follow = (side) => {
    const k = teamKey(g, side), on = state.followed.has(k);
    return `<button class="btn btn-ghost" data-follow="${esc(k)}" aria-pressed="${on}">${on ? "Following" : "Follow"} ${esc(g[side].short)}</button>`;
  };
  const team = (sd, tag) => `<div class="d-team">${logo(g[sd])}<div><${tag}>${esc(g[sd].name)}</${tag}><small>${[g[sd].rank ? `#${g[sd].rank}` : "", g[sd].record?.summary, sd === "home" && !g.neutral ? "Home" : ""].filter(Boolean).map(esc).join(", ")}</small></div>${g.status.state !== "pre" && g[sd].score != null ? `<span class="sc">${esc(g[sd].score)}</span>` : ""}</div>`;

  dlg.dataset.id = id;
  dlg.style.setProperty("--away-c", ac);
  dlg.style.setProperty("--home-c", hc);
  dlg.innerHTML = `
    <div class="d-band"></div>
    <button class="icon-btn d-close" data-close aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button>
    <div class="d-head">
      <div>
        <p class="d-league">${esc(lg.name)}${g.eventName ? `: ${esc(g.eventName)}` : ""}</p>
        <div class="d-teams" id="detailTitle">${team("away", "h2")}${team("home", "h3")}</div>
      </div>
      <div class="d-score"><b style="color:${g.score >= 65 ? "var(--hot)" : "var(--ink)"}">${Math.round(g.score)}</b><span>hype score</span></div>
    </div>
    <div class="d-body">
      <div>
        <h4>Why it's on the radar</h4>
        ${g.reasons?.length ? `<ul class="d-reasons">${g.reasons.map((r) => `<li style="--c:${SIG[r.signal]?.color}"><i></i>${esc(r.text)}</li>`).join("")}</ul>` : `<p>No standout signals: a regular-season game with average buzz.</p>`}
        <h4>Game info</h4>
        <dl class="facts">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
        ${leaders.length ? `<h4>Players to watch</h4><ul class="leaders">${leaders.map((l) => `<li><b>${esc(l.name)}</b> (${esc(l.team)}): ${esc(l.value)} ${esc(l.stat)}</li>`).join("")}</ul>` : ""}
        ${g.news?.headlines?.length ? `<h4>In the news</h4><ul class="heads">${g.news.headlines.map((h) => `<li><a href="${esc(h.url)}" target="_blank" rel="noopener">${esc(h.title)}</a><span>${esc(h.source)}${h.published ? `, ${esc(fmtAgo(Date.parse(h.published)))}` : ""}</span></li>`).join("")}</ul>` : ""}
      </div>
      <div>
        <div class="pentagon">${pentagon(g)}</div>
        ${["away", "home"].some((k) => g[k].wiki) ? `<h4>Searches, last 14 days</h4>${["away", "home"].map((k) => g[k].wiki ? `<div class="spark-row"><span>${esc(g[k].short)}: ${g[k].wiki.week.toLocaleString()} views this week</span><span class="surge" style="color:${g[k].wiki.surge >= 1.5 ? "var(--hot)" : "var(--muted)"}">${g[k].wiki.surge.toFixed(1)}×</span>${spark(g[k].wiki.spark)}</div>` : "").join("")}` : ""}
      </div>
    </div>
    <div class="d-actions">
      ${g.status.state === "pre" ? `<button class="btn btn-primary" data-ics="${esc(g.id)}">Add to calendar</button>` : ""}
      <button class="btn btn-ghost" data-save="${esc(g.id)}" aria-pressed="${state.savedGames.has(g.id)}">${state.savedGames.has(g.id) ? "Saved to my games" : "Save to my games"}</button>
      ${g.home.athlete ? "" : follow("away") + follow("home")}
      <button class="btn btn-ghost" data-copy="${esc(g.id)}">Copy link</button>
      ${g.link ? `<a class="btn btn-ghost" href="${esc(g.link)}" target="_blank" rel="noopener">Open on ESPN</a>` : ""}
    </div>`;
  if (!dlg.open) dlg.showModal();
  if (push) history.replaceState(null, "", `#g=${encodeURIComponent(id)}`);
}

function closeDetail() {
  const dlg = $("#detail");
  if (dlg.open) dlg.close();
}

function downloadIcs(g) {
  const s = new Date(startMs(g));
  const e = new Date(+s + (DURATION_H[leagueOf(g).sport] || 3) * 3600000);
  const z = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const icsEsc = (t) => String(t || "").replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  const desc = [`Hype score ${Math.round(hype(g))}`, ...(g.reasons || []).map((r) => r.text), g.broadcasts?.length ? `Watch: ${g.broadcasts.join(", ")}` : "", g.link || ""].filter(Boolean).join("\n");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//HypeRadar//EN", "BEGIN:VEVENT",
    `UID:${g.id}@hyperadar`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(s)}`, `DTEND:${z(e)}`,
    `SUMMARY:${icsEsc(`${g.away.name} at ${g.home.name} (${leagueOf(g).name})`)}`,
    `LOCATION:${icsEsc([g.venue, g.city].filter(Boolean).join(", "))}`, `DESCRIPTION:${icsEsc(desc)}`,
    "BEGIN:VALARM", "TRIGGER:-PT30M", "ACTION:DISPLAY", "DESCRIPTION:Game starts in 30 minutes", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = `${g.away.abbr}-at-${g.home.abbr}.ics`.replace(/[^\w.-]/g, "");
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast("Calendar file downloaded");
}

// ------------------------------------------------------------------ tune dialog

function renderTune() {
  const w = weights();
  $("#presets").innerHTML = PRESETS.map((p) => {
    const active = p.w ? SIGNALS.every((s) => p.w[s.key] === w[s.key]) : !state.weights;
    return `<button type="button" class="chip" data-preset="${esc(p.name)}" aria-pressed="${active}">${esc(p.name)}</button>`;
  }).join("");
  $("#sliders").innerHTML = SIGNALS.map((s) => `
    <div class="slider" style="--c:${s.color}">
      <label for="w-${s.key}"><i></i>${s.label}</label><output for="w-${s.key}" id="o-${s.key}">${w[s.key]}</output>
      <p>${s.desc}</p>
      <input type="range" id="w-${s.key}" data-w="${s.key}" min="0" max="60" step="1" value="${w[s.key]}">
    </div>`).join("");
}

function renderMethod() {
  $("#signalsExplained").innerHTML = SIGNALS.map((s) => `<div style="--c:${s.color}"><dt>${s.label}</dt><dd>${s.desc}</dd></div>`).join("");
}

// ------------------------------------------------------------------ live scores (progressive enhancement)

let liveTimer = null;
async function refreshLive() {
  const now = Date.now();
  const soon = state.data.games.filter((g) => g.status.state === "in" || (g.status.state === "pre" && Math.abs(startMs(g) - now) < 4 * 3600000 && startMs(g) < now + 10 * 60000));
  const leagues = [...new Set(soon.map((g) => g.league))];
  if (!leagues.length) return false;
  let changed = false, anyLive = false;
  await Promise.all(leagues.map(async (key) => {
    const lg = state.data.leagueMap[key];
    try {
      const res = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${lg.sport}/${lg.slug}/scoreboard`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      for (const ev of data.events || []) {
        const g = state.byId[`${key}-${ev.id}`];
        const comp = ev.competitions?.[lg.sport === "mma" ? ev.competitions.length - 1 : 0];
        if (!g || !comp) continue;
        const st = comp.status?.type || ev.status?.type || {};
        const next = { state: st.state || g.status.state, detail: st.shortDetail || st.detail || g.status.detail, completed: !!st.completed };
        if (next.state !== g.status.state || next.detail !== g.status.detail) changed = true;
        g.status = next;
        for (const c of comp.competitors || []) {
          const side = c.homeAway === "away" ? "away" : "home";
          if (c.score != null && c.score !== "" && g[side].score !== c.score) { g[side].score = c.score; changed = true; }
        }
        if (next.state === "in") anyLive = true;
      }
    } catch { /* CORS or network: keep the snapshot */ }
  }));
  if (changed) {
    render();
    const dlg = $("#detail");
    if (dlg.open && dlg.dataset.id) openDetail(dlg.dataset.id, false);
  }
  return anyLive;
}
async function liveLoop() {
  clearTimeout(liveTimer);
  const live = await refreshLive();
  liveTimer = setTimeout(liveLoop, live ? 45000 : 5 * 60000);
}

// ------------------------------------------------------------------ events

function bind() {
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, a, [data-open], .blip");
    if (!t) return;
    if (t.matches("[data-league]")) {
      const k = t.dataset.league;
      if (!k) state.leagues.clear();
      else state.leagues.has(k) ? state.leagues.delete(k) : state.leagues.add(k);
      state.shown = PAGE; persist(); render();
    } else if (t.matches("[data-hours]")) {
      state.hours = +t.dataset.hours; state.shown = PAGE; persist(); render();
    } else if (t.matches("[data-save]")) {
      e.stopPropagation(); e.preventDefault();
      const id = t.dataset.save;
      const on = !state.savedGames.has(id);
      on ? state.savedGames.add(id) : state.savedGames.delete(id);
      persist(); render(); toast(on ? "Saved to my games" : "Removed from my games");
      if ($("#detail").open) openDetail(id, false);
    } else if (t.matches("[data-follow]")) {
      const k = t.dataset.follow;
      const on = !state.followed.has(k);
      on ? state.followed.add(k) : state.followed.delete(k);
      persist(); render(); openDetail($("#detail").dataset.id, false);
      toast(on ? "Following" : "Unfollowed");
    } else if (t.matches("[data-ics]")) {
      downloadIcs(state.byId[t.dataset.ics]);
    } else if (t.matches("[data-copy]")) {
      const url = `${location.origin}${location.pathname}#g=${encodeURIComponent(t.dataset.copy)}`;
      navigator.clipboard?.writeText(url).then(() => toast("Link copied"), () => toast(url));
    } else if (t.matches("[data-close]")) {
      closeDetail();
    } else if (t.matches("[data-open-tune]") || t.id === "tuneBtn") {
      renderTune(); $("#tune").showModal();
    } else if (t.matches("[data-preset]")) {
      const p = PRESETS.find((x) => x.name === t.dataset.preset);
      state.weights = p.w ? { ...p.w } : null;
      persist(); renderTune(); render();
    } else if (t.id === "resetWeights") {
      state.weights = null; persist(); renderTune(); render();
    } else if (t.id === "more") {
      state.shown += PAGE; render();
    } else if (t.id === "clearFilters") {
      state.leagues.clear(); state.query = ""; $("#search").value = ""; state.mine = false; $("#favOnly").checked = false;
      persist(); render();
    } else if (t.matches(".blip") || t.matches("[data-open]") || t.closest(".matchup")) {
      if (t.tagName === "A" && !t.closest(".matchup")) return; // real links inside rows
      e.preventDefault();
      const id = t.dataset.id || t.dataset.open || t.closest("[data-open]")?.dataset.open;
      openDetail(id);
    }
  });

  $("#radar").addEventListener("pointerover", (e) => e.target.matches(".blip") && showTip(e.target));
  $("#radar").addEventListener("pointerout", (e) => e.target.matches(".blip") && ($("#tip").hidden = true));
  $("#radar").addEventListener("focusin", (e) => e.target.matches(".blip") && showTip(e.target));
  $("#radar").addEventListener("focusout", () => ($("#tip").hidden = true));
  $("#radar").addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches(".blip")) { e.preventDefault(); openDetail(e.target.dataset.id); }
  });

  let qTimer;
  $("#search").addEventListener("input", (e) => {
    clearTimeout(qTimer);
    qTimer = setTimeout(() => { state.query = e.target.value; state.shown = PAGE; render(); }, 120);
  });
  $("#favOnly").addEventListener("change", (e) => { state.mine = e.target.checked; state.shown = PAGE; render(); });
  $("#showFinal").addEventListener("change", (e) => { state.showFinal = e.target.checked; render(); });
  $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; persist(); render(); });

  $("#sliders").addEventListener("input", (e) => {
    const k = e.target.dataset.w;
    if (!k) return;
    state.weights = { ...weights(), [k]: +e.target.value };
    $(`#o-${k}`).textContent = e.target.value;
    persist(); render();
    for (const b of $("#presets").children) {
      const p = PRESETS.find((x) => x.name === b.dataset.preset);
      b.setAttribute("aria-pressed", String(!!p.w && SIGNALS.every((s) => p.w[s.key] === state.weights[s.key])));
    }
  });

  const detail = $("#detail");
  detail.addEventListener("close", () => { if (location.hash.startsWith("#g=")) history.replaceState(null, "", location.pathname + location.search); });
  detail.addEventListener("click", (e) => { if (e.target === detail) closeDetail(); });
  $("#tune").addEventListener("click", (e) => { if (e.target === $("#tune")) $("#tune").close(); });
  window.addEventListener("hashchange", fromHash);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { render(); liveLoop(); } });
  setInterval(render, 5 * 60000); // keep "starts in" and the radar's clock honest
}

function fromHash() {
  const m = location.hash.match(/^#g=(.+)$/);
  if (m) openDetail(decodeURIComponent(m[1]), false);
}

// ------------------------------------------------------------------ boot

const SHORT = { "College Football": "CFB", "College Hoops": "NCAAB", "Premier League": "EPL", "Champions League": "UCL", "LaLiga": "LaLiga", "Serie A": "Serie A" };

async function boot() {
  applyBrand(); // no-op until Run 2 marks the wordmark etc. with [data-brand]
  bind();
  renderMethod();
  $("#sort").value = state.sort;
  try {
    const res = await fetch(DATA_URL, { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.data = await res.json();
  } catch (err) {
    $("#freshness").textContent = "Couldn't load game data.";
    $("#games").innerHTML = `<li class="empty"><p>The game data didn't load (${esc(err.message)}). Refresh the page to try again. If you're running HypeRadar yourself, build the data first with <code>python -m pipeline.build</code>.</p></li>`;
    return;
  }
  state.data.leagueMap = Object.fromEntries(state.data.leagues.map((l) => [l.key, { ...l, short: SHORT[l.name] || l.name }]));
  state.byId = Object.fromEntries(state.data.games.map((g) => [g.id, g]));
  for (const k of [...state.leagues]) if (!state.data.leagueMap[k]) state.leagues.delete(k);
  const leagueCount = state.data.leagues.filter((l) => l.count).length;
  $("#lede").textContent = `Every game in the next two weeks across ${leagueCount} leagues, scored on what's at stake, how good both sides are, how close it should be, who's televising it and how much people are talking about it.`;
  render();
  fromHash();
  liveLoop();
}

boot();
