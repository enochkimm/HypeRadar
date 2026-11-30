// Circled front end (repo: HypeRadar). No build step: plain ES modules, data from data/hype.json.
//
// Map of this file
//   state + routing ........ the URL is the source of truth for which sport you're looking at
//   render() ............... hero (sport identity), radar, top pick, rundown, method tiles
//   detail / tune sheets ... <dialog class="sheet">
//   live scores ............ progressive enhancement from ESPN while games are on
//   news ................... site/news.js fills #sportPanel and the sheet's "Latest news" (see connectNews)
//
// Routes (hash based, so GitHub Pages needs no rewrites):
//   #/                 all sports
//   #/nba              one sport: the sport view (radar, news and rundown for that sport)
//   #/nba+nhl          several sports (still parsed; the switcher itself is single-select)
//   #/g/<id>           a game's detail sheet over the all-sports view
//   #/nba/g/<id>       a game's detail sheet over the NBA view
//   #g=<id>            v2 deep link: still opens the game, then rewrites to the new form

import { BRAND, applyBrand, LEAGUES, leagueGlyph, heatStep } from "./brand.js";
import { connectNews, hasNews, relatedTo, compactCard } from "./news.js";

const DATA_URL = "data/hype.json";
const STORE_KEY = "hyperadar:v2"; // kept from v2 so saved games, follows and weights survive the redesign
const PAGE = 40;

const SIGNALS = [
  { key: "stakes", label: "Stakes", desc: "Postseason, finals, rivalries, title fights and conference games." },
  { key: "quality", label: "Quality", desc: "How good both sides are, from records and rankings." },
  { key: "closeness", label: "Closeness", desc: "How even it should be, from the betting line or the records." },
  { key: "spotlight", label: "Spotlight", desc: "National TV, marquee networks, prime-time and holiday slots." },
  { key: "buzz", label: "Buzz", desc: "Wikipedia traffic to both teams and news coverage this week." },
];

const PRESETS = [
  { name: "Balanced", w: null },
  { name: "Big stakes", w: { stakes: 45, quality: 20, closeness: 10, spotlight: 15, buzz: 10 } },
  { name: "Nail-biters", w: { stakes: 15, quality: 25, closeness: 45, spotlight: 5, buzz: 10 } },
  { name: "Best teams", w: { stakes: 15, quality: 50, closeness: 20, spotlight: 5, buzz: 10 } },
  { name: "Talk of the town", w: { stakes: 15, quality: 10, closeness: 5, spotlight: 20, buzz: 50 } },
];

const WINDOWS = [[24, "24 hours"], [72, "3 days"], [168, "7 days"], [336, "14 days"]];
const WINDOW_LABEL = Object.fromEntries(WINDOWS);
const DURATION_H = { football: 3.5, basketball: 2.5, hockey: 2.75, baseball: 3, soccer: 2, mma: 5 };

const ICON = {
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
  cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  telescope: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M8.5 11h5"/></svg>',
  cloud: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18.5h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 9.6 4.5 4.5 0 0 0 7 18.5z"/><path d="M12 11v3.5M12 17h.01"/></svg>',
  calendarOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M9.5 13.5l5 4M14.5 13.5l-5 4"/></svg>',
};

// ------------------------------------------------------------------ state

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const saved = loadStore();
const state = {
  data: null,
  leagues: new Set(), // the selected sport(s); always set from the route, never from storage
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
      hours: state.hours, sort: state.sort, weights: state.weights,
      savedGames: [...state.savedGames], followed: [...state.followed],
    }));
  } catch { /* private mode etc. */ }
}

function weights() {
  if (state.weights) return state.weights;
  const d = state.data?.weights || { stakes: 0.25, quality: 0.2, closeness: 0.2, spotlight: 0.15, buzz: 0.2 };
  return Object.fromEntries(Object.entries(d).map(([k, v]) => [k, Math.round(v * 100)]));
}
const weightTotal = (w) => Object.values(w).reduce((a, b) => a + b, 0) || 1;

function hype(g) {
  const w = weights();
  return Math.round((1000 * SIGNALS.reduce((s, { key }) => s + (g.signals[key] || 0) * (w[key] || 0), 0)) / weightTotal(w)) / 10;
}

// ------------------------------------------------------------------ routing

function parseRoute(hash = location.hash) {
  const legacy = hash.match(/^#g=(.+)$/);
  if (legacy) return { sports: null, game: decodeURIComponent(legacy[1]), legacy: true }; // null = keep the current view
  const path = hash.startsWith("#/") ? hash.slice(2) : "";
  const segs = path.split("/").filter(Boolean);
  let sports = [], game = null;
  if (segs[0] === "g") game = segs.slice(1).join("/");
  else if (segs.length) {
    sports = segs[0].split("+").map((s) => s.toLowerCase()).filter((k) => LEAGUES[k]);
    if (segs[1] === "g") game = segs.slice(2).join("/");
  }
  return { sports, game: game ? decodeURIComponent(game) : null, legacy: false };
}

function routeHash(sports = [...state.leagues], game = null) {
  const s = sports.join("+");
  if (game) return `#/${s ? `${s}/` : ""}g/${encodeURIComponent(game)}`;
  return `#/${s}`;
}

const viewSport = () => (state.leagues.size === 1 ? [...state.leagues][0] : null);

function setRoute(hash, { replace = true } = {}) {
  if (location.hash === hash) return;
  history[replace ? "replaceState" : "pushState"](null, "", hash);
}

function applyRoute({ first = false } = {}) {
  const r = parseRoute();
  let sportChanged = false;
  if (r.sports) {
    const next = r.sports.filter((k) => state.data.leagueMap[k]);
    sportChanged = next.length !== state.leagues.size || next.some((k) => !state.leagues.has(k));
    if (sportChanged) { state.leagues = new Set(next); state.shown = PAGE; }
  }
  if (sportChanged || first) {
    render({ intro: true, animateRows: true });
    if (sportChanged && !first) keepRundownInView();
  }
  if (r.game) {
    const ok = openDetail(r.game, { updateUrl: r.legacy });
    if (!ok) { toast("That game is no longer on the radar"); setRoute(routeHash()); }
  } else if ($("#detail").open) {
    $("#detail").close();
  }
}

// After a sport switch from the sticky switcher, keep the reader in the list rather than dumping them mid-page.
function keepRundownInView() {
  const top = $("#rundown").getBoundingClientRect().top;
  if (top < 0) $("#rundown").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

// ------------------------------------------------------------------ helpers

const leagueOf = (g) => state.data.leagueMap[g.league] || { name: g.league, sport: "", short: g.league };
const teamKey = (g, side) => `${g.league}:${g[side].id || g[side].name}`;
const isMine = (g) => state.savedGames.has(g.id) || state.followed.has(teamKey(g, "home")) || state.followed.has(teamKey(g, "away"));
const startMs = (g) => Date.parse(g.start);
const leagueName = (k) => state.data?.leagueMap[k]?.name || LEAGUES[k]?.name || k;

// Hype as heat: cool blues below 55, then yellow → orange → red; the jump at 55 is deliberate.
// heatFill() mixes the theme's --heat-* tokens so blips follow light/dark; heatRgb() is the
// fallback for browsers without color-mix() (light-theme values, identical to v2).
const COOL = [[0, [203, 209, 227]], [55, [111, 133, 224]]];
const HOT = [[55, [255, 210, 63]], [76, [255, 154, 46]], [90, [242, 84, 45]], [100, [242, 84, 45]]];
function heatRgb(score) {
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
function heatFill(score) {
  const s = Math.max(0, Math.min(100, score));
  const mix = (a, b, t) => `color-mix(in srgb, var(--heat-${b}) ${Math.round(t * 100)}%, var(--heat-${a}))`;
  if (s < 55) return mix(0, 1, s / 55);
  if (s < 76) return mix(2, 3, (s - 55) / 21);
  if (s < 90) return mix(3, 4, (s - 76) / 14);
  return "var(--heat-4)";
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

const plainColor = (c) => c && !/^#(000000|ffffff)$/i.test(c);
const sideColor = (side, fallback) => (plainColor(side.color) ? side.color : plainColor(side.altColor) ? side.altColor : fallback);

// Team logo on the 28px .team-mark circle, or a monogram in the team colour if there's no logo (or it fails).
function teamMark(side) {
  const initials = esc(side.abbr || side.name.slice(0, 3));
  const c = plainColor(side.color) ? `--team:${esc(side.color)};` : "";
  const small = initials.length > 3 ? "font-size:8px;" : "";
  const fallback = `<span class="team-mark" style="${c}${small}" aria-hidden="true">${initials}</span>`;
  if (!side.logo) return fallback;
  return `<img class="team-mark" src="${esc(side.logo)}" alt="" loading="lazy" width="28" height="28" data-fallback="${esc(fallback)}">`;
}
document.addEventListener("error", (e) => {
  const img = e.target;
  if (img.tagName === "IMG" && img.dataset.fallback) img.outerHTML = img.dataset.fallback;
}, true);

const badge = (k) => `<span class="league-badge" data-lg="${esc(k)}">${leagueGlyph(k, 14)}${esc(LEAGUES[k]?.label || k.toUpperCase())}</span>`;

function statusLine(g) {
  if (g.status.state === "in") return `<span class="live-badge">Live · ${esc(g.status.detail)}</span>`;
  if (g.status.state === "post") return `<b>${esc(g.status.detail || "Final")}</b>`;
  return `<b>${esc(fmtWhen(startMs(g)))}</b>`;
}

let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.innerHTML = `${ICON.check}<span>${esc(msg)}</span>`;
  t.hidden = false;
  t.style.animation = "none"; void t.offsetHeight; t.style.animation = ""; // restart the entrance spring
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 3500);
}

// Re-rendering replaces DOM nodes; put keyboard focus back on the equivalent control afterwards.
function keepFocus(fn) {
  const a = document.activeElement;
  let sel = null;
  if (a && a !== document.body) {
    for (const attr of ["data-league", "data-all", "data-save", "data-open", "data-follow", "data-preset", "data-action"]) {
      if (a.hasAttribute(attr)) {
        const scope = a.closest("[id]");
        sel = `${scope ? `#${scope.id} ` : ""}${a.tagName.toLowerCase()}[${attr}="${CSS.escape(a.getAttribute(attr))}"]`;
        break;
      }
    }
  }
  fn();
  if (sel && !document.activeElement?.matches?.(sel)) $(sel)?.focus({ preventScroll: true });
}

// Segmented controls: aria-checked + roving tabindex + the sliding thumb (--i).
function setSegmented(seg, pick) {
  const btns = $$("button", seg);
  btns.forEach((b, i) => {
    const on = pick(b);
    b.setAttribute("aria-checked", String(on));
    b.tabIndex = on ? 0 : -1;
    if (on) seg.style.setProperty("--i", i);
  });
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

// ------------------------------------------------------------------ render: sport switcher

function renderChips() {
  const counts = {};
  for (const g of windowGames()) counts[g.league] = (counts[g.league] || 0) + 1;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const all = !state.leagues.size;
  const chips = [`<a class="chip" href="#/" data-all="all"${all ? ' aria-current="page"' : ""}>All sports <span class="n">${total}</span></a>`];
  for (const lg of state.data.leagues) {
    const n = counts[lg.key] || 0, on = state.leagues.has(lg.key);
    if (!lg.count && !on && !hasNews(lg.key)) continue; // off-season sports show up only if they have news
    chips.push(`<a class="chip${n ? "" : " is-empty"}" href="#/${lg.key}" data-league="${lg.key}" data-lg="${lg.key}"${on ? ' aria-current="page"' : ""}>${leagueGlyph(lg.key, 16)}${esc(lg.name)} <span class="n">${n}</span></a>`);
  }
  const bar = $("#leagueChips");
  bar.innerHTML = chips.join("");
  setSegmented($("#windowSeg"), (b) => +b.dataset.hours === state.hours);
  setSegmented($("#sortSeg"), (b) => b.dataset.sort === state.sort);
  return bar;
}

function revealSelectedChip(smooth) {
  const bar = $("#leagueChips"), c = $('[aria-current="page"]', bar);
  if (!c) return;
  const pad = 24, l = c.offsetLeft - bar.offsetLeft, r = l + c.offsetWidth;
  if (l < bar.scrollLeft + pad || r > bar.scrollLeft + bar.clientWidth - pad) {
    bar.scrollTo({ left: Math.max(0, l - pad * 2), behavior: smooth ? "smooth" : "auto" });
  }
}

// ------------------------------------------------------------------ render: hero (sport identity lives here)

function renderHero(games) {
  const sports = [...state.leagues], one = viewSport();
  const body = document.body;
  body.dataset.view = one ? "sport" : sports.length ? "multi" : "all";
  if (one) body.dataset.lg = one; else delete body.dataset.lg;

  const live = games.filter((g) => g.status.state === "in").length;
  const n = games.filter((g) => g.status.state !== "post").length;
  const win = WINDOW_LABEL[state.hours];
  const liveText = live ? `, ${live} live now` : "";

  const navSport = $("#navSport"), tag = $("#sportTag");
  $("#backAll").hidden = !sports.length;
  if (one) {
    const name = leagueName(one), hasAny = state.data.leagueMap[one]?.count;
    navSport.hidden = false;
    navSport.href = routeHash([one]);
    navSport.setAttribute("aria-current", "page");
    navSport.setAttribute("aria-label", `${name}: current sport`);
    navSport.innerHTML = `${leagueGlyph(one, 20)}<span>${esc(LEAGUES[one]?.label || name)}</span>`;
    tag.hidden = false;
    tag.href = routeHash([one]);
    tag.innerHTML = `${leagueGlyph(one, 16)}${esc(name)}`;
    $("#heroTitle").innerHTML = `The biggest <span class="accent">${esc(name)}</span> games coming up.`;
    $("#lede").textContent = !hasAny
      ? `No ${name} games are on the schedule right now. They'll show up here as soon as ESPN lists them.`
      : n || live
        ? `${n} game${n === 1 ? "" : "s"} in the next ${win}${liveText}, ranked by hype.`
        : `Nothing in the next ${win}. Try a longer window below, or see every sport.`;
    document.title = `${name} · ${BRAND.name}`;
  } else {
    navSport.hidden = true;
    tag.hidden = true;
    if (sports.length) {
      $("#heroTitle").textContent = `The biggest ${sports.map(leagueName).join(" and ")} games coming up.`;
    } else {
      $("#heroTitle").innerHTML = `<span data-brand-tagline>${esc(BRAND.tagline)}</span>`;
    }
    const leagueCount = state.data.leagues.filter((l) => l.count).length;
    $("#lede").textContent = `Every game in the next two weeks across ${leagueCount} leagues, ranked by hype: what's at stake, how good both sides are, how close it should be, the TV spotlight and the buzz.`;
    document.title = `${BRAND.name}: ${BRAND.tagline.replace(/\.$/, "").replace(/^./, (c) => c.toLowerCase())}`;
  }
}

function renderFreshness() {
  const gen = Date.parse(state.data.generatedAt);
  const stale = state.now - gen > 8 * 3600000;
  const el = $("#freshness");
  el.classList.toggle("is-stale", stale);
  el.textContent = `${stale ? "Data may be out of date: last updated" : "Updated"} ${fmtAgo(gen)}`;
}

// ------------------------------------------------------------------ render: radar (the signature element)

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

let introTimer;
function renderRadar(games, intro) {
  const R = 236, W = 312;
  // keep labels legible when the radar is drawn small (phones): scale text in SVG units
  const ks = Math.min(1.9, Math.max(1, 520 / ($("#radar").clientWidth || 520)));
  const fs = (px) => `font-size:${(px * ks).toFixed(1)}px`;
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
  const radFor = (h) => R * (0.07 + 0.93 * Math.sqrt(Math.min(1, h / state.hours)));
  const rad = (g) => (g.status.state === "in" ? R * 0.05 : radFor(Math.max(0, (startMs(g) - state.now) / 3600000)));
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
  for (const [h, label] of RINGS[state.hours]) {
    const r = radFor(h);
    out.push(`<circle class="ring${h === state.hours ? " outer" : ""}" r="${f(r)}"/>`);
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
    const interactive = sectors > 1 && state.leagues.size !== 1;
    out.push(`<g class="${interactive ? "sector-mark" : ""}" data-lg="${k}"${interactive ? ` data-route="${k}"` : ""} aria-hidden="true">
      ${interactive ? `<rect class="sector-hit" x="${f(hitX)}" y="${f(ty - 14 * ks)}" width="${f(hitW)}" height="${f(20 * ks)}" rx="6"/>` : ""}
      <g class="sector-glyph" transform="translate(${f(gx)} ${f(ty - 12 * ks)})"><svg width="${f(gw)}" height="${f(gw)}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${LEAGUES[k]?.glyph || ""}"/></svg></g>
      <text class="sector-label" x="${f(tx)}" y="${f(ty)}" text-anchor="${anchor === "end" ? "end" : "start"}" style="${fs(10)}">${esc(label)}</text></g>`);
  });

  out.push(`<circle class="now-ping" r="4"/><circle class="now" r="4"/>`);

  const pos = {};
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
    const label = `${g.away.short} at ${g.home.short}, hype ${Math.round(g.score)}, ${g.status.state === "in" ? "live now" : fmtWhen(startMs(g))}`;
    if (g.score >= 76) out.push(`<circle class="blip-glow" cx="${f(x)}" cy="${f(y)}" r="${f(size + 6)}" style="--d:${d}"/>`);
    if (g.status.state === "in") out.push(`<circle class="live-ring" cx="${f(x)}" cy="${f(y)}" r="${f(size + 4)}" style="--d:${d}"/>`);
    out.push(`<circle class="blip" data-id="${esc(g.id)}" tabindex="0" role="button" aria-label="${esc(label)}" cx="${f(x)}" cy="${f(y)}" r="${f(size)}" fill="${heatRgb(g.score)}" style="--d:${d};fill:${heatFill(g.score)}"/>`);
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

  const el = $("#radar");
  el.classList.toggle("is-intro", !!intro);
  el.innerHTML = out.join("");
  clearTimeout(introTimer);
  if (intro) introTimer = setTimeout(() => el.classList.remove("is-intro"), 2200);
  const one = viewSport();
  el.setAttribute("aria-label", `Radar of ${blips.length} upcoming ${one ? `${leagueName(one)} ` : ""}games. Closer to the centre starts sooner; bigger, hotter dots have more hype. Select a dot for details.`);
}

function showTip(el) {
  const g = state.byId[el.dataset.id];
  if (!g) return;
  const tip = $("#tip");
  tip.innerHTML = `<b>${esc(g.away.name)} at ${esc(g.home.name)}</b><span>${esc(leagueOf(g).name)} · ${g.status.state === "in" ? "live now" : esc(fmtWhen(startMs(g)))} · hype ${Math.round(g.score)}</span>`;
  tip.hidden = false;
  const wrap = $(".radar-stage").getBoundingClientRect(), r = el.getBoundingClientRect();
  let left = r.left - wrap.left + r.width / 2 + 14, top = r.top - wrap.top - 10;
  if (left + tip.offsetWidth > wrap.width) left = r.left - wrap.left - 14 - tip.offsetWidth;
  tip.style.left = `${Math.max(0, left)}px`;
  tip.style.top = `${Math.max(0, top)}px`;
  $$(".blip.is-active").forEach((b) => b.classList.remove("is-active"));
  el.classList.add("is-active");
}
function hideTip() {
  $("#tip").hidden = true;
  $$(".blip.is-active").forEach((b) => b.classList.remove("is-active"));
}

// ------------------------------------------------------------------ render: top pick

const reasonsFor = (g, n = 3) => (g.reasons || []).slice(0, n);

function renderTopPick(games) {
  const up = games.filter((g) => g.status.state !== "post");
  const el = $("#topPick");
  if (!up.length) { el.innerHTML = ""; el.hidden = true; return; }
  el.hidden = false;
  const [top, ...rest] = state.sort === "hype" ? up : up.slice().sort((a, b) => b.score - a.score);
  const ac = sideColor(top.away, "var(--color-signal)"), hc = sideColor(top.home, "var(--heat-4)");
  const isLive = top.status.state === "in";
  const team = (s) => `<div class="team">${teamMark(s)}<span class="team-name">${esc(s.short)}</span> <small>${[s.rank ? `#${s.rank}` : "", s.record?.summary || ""].filter(Boolean).map(esc).join(" · ")}</small></div>`;
  const meta = [isLive ? `Live: ${top.status.detail}` : fmtWhen(startMs(top)), top.broadcasts?.slice(0, 2).join(" / "), top.venue].filter(Boolean).map(esc).join(" · ");
  const kicker = [isLive ? "Live and top of the radar" : "Top of the radar", top.eventName].filter(Boolean).map(esc).join(" · ");
  const showBadge = !viewSport();
  el.innerHTML = `
    <article class="pick-card" data-open="${esc(top.id)}" style="--away-c:${esc(ac)};--home-c:${esc(hc)}" aria-label="${esc(`Top of the radar: ${top.away.name} at ${top.home.name}, hype ${Math.round(top.score)}`)}">
      <div class="kicker">${badge(top.league)}<span class="t-footnote">${kicker}</span></div>
      <div class="pick-card-main">
        <div class="teams">${team(top.away)}${team(top.home)}</div>
        <div class="score"><span class="num">${Math.round(top.score)}</span><span>Hype score</span></div>
      </div>
      ${reasonsFor(top).length ? `<ul class="why">${reasonsFor(top).map((r) => `<li>${esc(r.text)}</li>`).join("")}</ul>` : ""}
      <p class="meta">${meta}</p>
      <div class="actions">
        <button class="btn btn-signal" type="button" data-open="${esc(top.id)}">Why it's No. 1</button>
        ${top.status.state === "pre" ? `<button class="btn btn-on-brand" type="button" data-ics="${esc(top.id)}">${ICON.cal}Add to calendar</button>` : ""}
      </div>
    </article>
    ${rest.length ? `<div class="runners-wrap"><h3 class="t-eyebrow" id="nextTitle">Next on the radar</h3><ol class="runners" aria-labelledby="nextTitle">${rest.slice(0, 4).map((g) => `
      <li><button class="runner" type="button" data-open="${esc(g.id)}">
        <span class="num">${Math.round(g.score)}</span>
        <span><span class="r-title">${esc(g.away.short)} at ${esc(g.home.short)}</span><span class="r-sub">${g.status.state === "in" ? "Live now" : esc(fmtWhen(startMs(g)))}${g.broadcasts?.[0] ? ` · ${esc(g.broadcasts[0])}` : ""}</span></span>
        ${showBadge ? badge(g.league) : ""}
      </button></li>`).join("")}
    </ol></div>` : ""}`;
}

// ------------------------------------------------------------------ render: rundown

function sideRow(g, s, which) {
  const other = which === "home" ? g.away : g.home;
  const done = g.status.state === "post", live = g.status.state === "in";
  const lost = (done || live) && s.score != null && other.score != null && +s.score < +other.score;
  return `<div class="side${lost ? " lost" : ""}">${teamMark(s)}<span class="nm"><span class="full">${esc(s.name)}</span><span class="short">${esc(s.short || s.name)}</span></span>${s.rank ? `<span class="rk">#${s.rank}</span>` : ""}<span class="rec">${esc(s.record?.summary || "")}</span>${g.status.state !== "pre" && s.score != null ? `<span class="sc">${esc(s.score)}</span>` : ""}</div>`;
}

function gameRow(g, rank, i) {
  const showBadge = !viewSport();
  const tv = g.broadcasts?.length ? g.broadcasts.slice(0, 2).join(", ") : "";
  const s = Math.round(g.score);
  const on = state.savedGames.has(g.id);
  return `<li class="game-row${isMine(g) ? " is-fav" : ""}" data-lg="${esc(g.league)}" data-open="${esc(g.id)}" style="--i:${Math.min(i, 24)}">
    <span class="rank num" aria-hidden="true">${rank ?? ""}</span>
    <div class="hype" data-heat="${heatStep(g.score)}"><span class="num">${s}</span><span class="meter" style="--v:${g.score}"><i></i></span></div>
    <a class="matchup" href="${routeHash([...state.leagues], g.id)}" aria-label="${esc(`${g.away.name} at ${g.home.name}, hype ${s}`)}">${sideRow(g, g.away, "away")}${sideRow(g, g.home, "home")}</a>
    <div class="game-meta">${statusLine(g)}${tv ? `<span>${esc(tv)}</span>` : ""}${showBadge ? badge(g.league) : ""}${g.eventName ? `<span class="event">${esc(g.eventName)}</span>` : ""}</div>
    <div class="game-why">${reasonsFor(g, 3).map((r) => `<span class="reason" data-s="${esc(r.signal)}">${esc(r.text)}</span>`).join("")}</div>
    <button class="icon-btn" type="button" data-save="${esc(g.id)}" aria-pressed="${on}" aria-label="${on ? "Remove from my games" : "Save to my games"}">${ICON.star}</button>
  </li>`;
}

function emptyState() {
  const q = state.query.trim(), one = viewSport(), win = WINDOW_LABEL[state.hours];
  const where = one ? ` ${leagueName(one)}` : "";
  let icon = ICON.telescope, title, text, action, label;
  if (state.mine) {
    title = "None of your games in this window";
    text = "Save a game with the star, or follow a team from a game's details, and it shows up here.";
    action = "mine-off"; label = "Show all games";
  } else if (q) {
    title = `Nothing on the radar for “${q}”`;
    text = `No${where} games match in the next ${win}. Check the spelling or try a longer window.`;
    action = "clear-search"; label = "Clear search";
  } else if (one && !state.data.leagueMap[one]?.count) {
    icon = ICON.calendarOff;
    title = `No ${leagueName(one)} games scheduled`;
    text = "It's the off-season. Games appear here as soon as ESPN lists them.";
    action = "all-sports"; label = "See all sports";
  } else if (state.hours < 336) {
    title = `No${where} games in the next ${win}`;
    text = "Widen the window to see what's coming up later.";
    action = "widen"; label = "Show the next 14 days";
  } else {
    title = "No games match these filters";
    text = "Try another sport or turn off a filter.";
    action = "clear-filters"; label = "Clear filters";
  }
  return `<li class="state">${`<span class="state-icon">${icon}</span>`}<h3>${esc(title)}</h3><p>${esc(text)}</p><button class="btn btn-sm" type="button" data-action="${action}">${label}</button></li>`;
}

function renderList(games, animate) {
  const list = $("#games");
  list.classList.toggle("no-anim", !animate);
  list.classList.toggle("is-ranked", state.sort === "hype");
  const shown = games.slice(0, state.shown);
  if (!games.length) {
    list.innerHTML = emptyState();
  } else if (state.sort === "time") {
    let day = null;
    list.innerHTML = shown.map((g, i) => {
      const d = fmtDay(startMs(g));
      const head = d !== day ? `<li class="day-head">${esc(d)}</li>` : "";
      day = d;
      return head + gameRow(g, null, i);
    }).join("");
  } else {
    list.innerHTML = shown.map((g, i) => gameRow(g, i + 1, i)).join("");
  }
  $("#more").hidden = games.length <= state.shown;
  $("#more").textContent = `Show ${Math.min(PAGE, games.length - state.shown)} more games`;
  const live = games.filter((g) => g.status.state === "in").length;
  $("#count").textContent = games.length ? `${games.length} game${games.length === 1 ? "" : "s"}${live ? `, ${live} live now` : ""}` : "";
}

function renderMethod() {
  const w = weights(), total = weightTotal(w);
  $("#signalsExplained").innerHTML = SIGNALS.map((s) => `<li class="signal-tile" data-sig="${s.key}">
    <div class="top"><span class="dot" aria-hidden="true"></span><span class="share num" aria-label="${Math.round((100 * w[s.key]) / total)} percent of the score">${Math.round((100 * w[s.key]) / total)}<small>%</small></span></div>
    <h3>${s.label}</h3><p>${s.desc}</p></li>`).join("");
}

// Run 3 hook: the sport view's extra content (news) goes in #sportPanel. This keeps it hidden and
// announces the current view; news.js can listen for "circled:view" instead of patching render().
let lastView = null;
function renderSportPanel() {
  const key = [...state.leagues].sort().join("+");
  if (key === lastView) return;
  lastView = key;
  document.dispatchEvent(new CustomEvent("circled:view", { detail: { sports: [...state.leagues], sport: viewSport(), panel: $("#sportPanel") } }));
}

function render({ intro = false, animateRows = false } = {}) {
  state.now = Date.now();
  const games = filtered();
  keepFocus(() => {
    renderChips();
    renderHero(games);
    renderRadar(games, intro);
    renderTopPick(games);
    renderList(games, animateRows);
    renderMethod();
    renderFreshness();
  });
  renderSportPanel();
  if (intro) requestAnimationFrame(() => revealSelectedChip(true));
}

// ------------------------------------------------------------------ detail sheet

function pentagon(g) {
  const R = 70, cx = 130, cy = 108;
  const pts = (scale) => SIGNALS.map((s, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / SIGNALS.length;
    const v = typeof scale === "number" ? scale : Math.max(0.04, g.signals[s.key] || 0);
    return [cx + R * v * Math.cos(a), cy + R * v * Math.sin(a), a, s];
  });
  const poly = (p) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const grid = [0.33, 0.66, 1].map((v) => `<polygon class="grid${v === 1 ? " outer" : ""}" points="${poly(pts(v))}"/>`).join("");
  const axes = pts(1).map(([x, y]) => `<line class="axis" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`).join("");
  const vertices = pts().map(([x, y, , s]) => `<circle class="vertex" data-sig="${s.key}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4"/>`).join("");
  const labels = pts(1.3).map(([x, y, a, s]) => {
    const anchor = Math.abs(Math.cos(a)) < 0.3 ? "middle" : Math.cos(a) > 0 ? "start" : "end";
    return `<text class="lbl" x="${x.toFixed(1)}" y="${(y - 2).toFixed(1)}" text-anchor="${anchor}">${s.label}</text>
            <text class="val" x="${x.toFixed(1)}" y="${(y + 13).toFixed(1)}" text-anchor="${anchor}">${Math.round(g.signals[s.key] * 100)}</text>`;
  }).join("");
  return `<svg viewBox="0 0 260 216" role="img" aria-label="Signal breakdown: ${SIGNALS.map((s) => `${s.label} ${Math.round(g.signals[s.key] * 100)}`).join(", ")}">${grid}${axes}<polygon class="shape" points="${poly(pts())}"/>${vertices}${labels}</svg>`;
}

function spark(values) {
  if (!values?.length) return "";
  const max = Math.max(...values, 1), w = 220, h = 30;
  const step = w / Math.max(1, values.length - 1);
  const p = values.map((v, i) => [i * step, h - (v / max) * (h - 3) - 1.5]);
  const d = p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path class="spark-area" d="${d} L${w} ${h} L0 ${h} Z"/><path class="spark" d="${d}"/></svg>`;
}

function openDetail(id, { updateUrl = true } = {}) {
  const g = state.byId[id];
  if (!g) return false;
  state.now = Date.now();
  g.score = hype(g);
  const lg = leagueOf(g);
  const dlg = $("#detail");
  const ac = sideColor(g.away, "var(--color-brand)"), hc = sideColor(g.home, "var(--color-accent)");
  const s = startMs(g);
  const odds = g.odds;
  const oddsText = odds ? [odds.details, odds.overUnder ? `O/U ${odds.overUnder}` : null].filter(Boolean).join(", ") : null;
  const facts = [
    ["When", `${longf.format(new Date(s))}, ${tf.format(new Date(s))}`],
    ["Where", [g.venue, g.city].filter(Boolean).join(", ")],
    ["Watch", g.broadcasts?.join(", ")],
    ["Line", oddsText],
    ["Note", g.notes?.join("; ")],
  ].filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`);
  if (g.link) facts.push(`<div><dt>More</dt><dd><a href="${esc(g.link)}" target="_blank" rel="noopener">Open on ESPN<span class="sr-only"> (opens in a new tab)</span></a></dd></div>`);
  const leaders = [...g.away.leaders.map((l) => ({ ...l, team: g.away.abbr })), ...g.home.leaders.map((l) => ({ ...l, team: g.home.abbr }))];
  const done = g.status.state === "post", live = g.status.state === "in";
  const follow = (side) => {
    if (g.home.athlete) return "";
    const k = teamKey(g, side), on = state.followed.has(k);
    return `<button class="btn btn-plain btn-sm d-follow" type="button" data-follow="${esc(k)}" aria-pressed="${on}" aria-label="${on ? "Unfollow" : "Follow"} ${esc(g[side].name)}">${on ? ICON.check : ICON.plus}${on ? "Following" : "Follow"}</button>`;
  };
  const team = (sd, tag) => {
    const t = g[sd], o = g[sd === "home" ? "away" : "home"];
    const lost = (done || live) && t.score != null && o.score != null && +t.score < +o.score;
    const sub = [t.rank ? `#${t.rank}` : "", t.record?.summary, sd === "home" && !g.neutral ? "Home" : ""].filter(Boolean).map(esc).join(" · ");
    return `<div class="d-team${lost ? " lost" : ""}">${teamMark(t)}<div><${tag}>${esc(t.name)}</${tag}>${sub ? `<small>${sub}</small>` : ""}${follow(sd)}</div>${g.status.state !== "pre" && t.score != null ? `<span class="sc num">${esc(t.score)}</span>` : ""}</div>`;
  };
  const status = live ? `<span class="live-badge">Live · ${esc(g.status.detail)}</span>` : done ? `<b>${esc(g.status.detail || "Final")}</b>` : `<b>${esc(fmtWhen(s))}</b><span>${esc(fmtCountdown(s) || "")}</span>`;
  const savedOn = state.savedGames.has(g.id);
  const sc = Math.round(g.score);

  dlg.dataset.id = id;
  dlg.style.setProperty("--away-c", ac);
  dlg.style.setProperty("--home-c", hc);
  dlg.setAttribute("data-lg", g.league);
  dlg.innerHTML = `
    <div class="sheet-grabber" aria-hidden="true"></div>
    <div class="sheet-head">
      <div class="d-kicker">${badge(g.league)}<span>${esc(g.eventName || lg.name)}</span></div>
      <button class="icon-btn is-filled" type="button" data-close aria-label="Close">${ICON.close}</button>
    </div>
    <div class="d-band" aria-hidden="true"></div>
    <h2 class="sr-only" id="detailTitle" tabindex="-1" data-autofocus autofocus>${esc(`${g.away.name} at ${g.home.name}`)}</h2>
    <div class="d-hero">
      <div class="d-teams">${team("away", "h3")}${team("home", "h3")}</div>
      <div class="d-score" data-heat="${heatStep(g.score)}" style="--v:${g.score}" role="img" aria-label="Hype score ${sc} out of 100"><span class="num">${sc}</span><small>hype</small></div>
    </div>
    <p class="d-status">${status}</p>
    <div class="d-body">
      <div class="d-col">
        <section class="d-section"><h4>Why it's on the radar</h4>
          ${g.reasons?.length ? `<ul class="d-reasons">${g.reasons.map((r) => `<li data-sig="${esc(r.signal)}">${esc(r.text)}</li>`).join("")}</ul>` : `<p class="d-empty">No standout signals: a regular-season game with average buzz.</p>`}
        </section>
        <section class="d-section"><h4>Game info</h4><dl class="inset-list facts">${facts.join("")}</dl></section>
        ${leaders.length ? `<section class="d-section"><h4>Players to watch</h4><ul class="inset-list leaders">${leaders.map((l) => `<li><b>${esc(l.name)} <span>${esc(l.team)}</span></b><span>${esc(l.value)} ${esc(l.stat)}</span></li>`).join("")}</ul></section>` : ""}
        ${relatedSection(g)}
        ${g.news?.headlines?.length ? `<section class="d-section"><h4>${relatedTo(g, 1).length ? "More headlines" : "In the news"}</h4><ul class="inset-list heads">${g.news.headlines.map((h) => `<li><a href="${esc(h.url)}" target="_blank" rel="noopener">${esc(h.title)}</a><span>${esc(h.source)}${h.published ? ` · ${esc(fmtAgo(Date.parse(h.published)))}` : ""}</span></li>`).join("")}</ul></section>` : ""}
      </div>
      <div class="d-col">
        <section class="d-section"><h4>Signal breakdown</h4><div class="d-card pentagon">${pentagon(g)}</div></section>
        ${["away", "home"].some((k) => g[k].wiki) ? `<section class="d-section"><h4>Searches, last 14 days</h4><div class="d-card">${["away", "home"].map((k) => g[k].wiki ? `<div class="spark-row"><span>${esc(g[k].short)}: ${g[k].wiki.week.toLocaleString()} views this week</span><span class="surge${g[k].wiki.surge >= 1.5 ? " is-hot" : ""}">${g[k].wiki.surge.toFixed(1)}×</span>${spark(g[k].wiki.spark)}</div>` : "").join("")}</div></section>` : ""}
      </div>
    </div>
    <div class="sheet-foot">
      ${g.status.state === "pre" ? `<button class="btn btn-primary" type="button" data-ics="${esc(g.id)}">${ICON.cal}Add to calendar</button>` : ""}
      <button class="btn" type="button" data-save="${esc(g.id)}" aria-pressed="${savedOn}">${ICON.star}${savedOn ? "Saved" : "Save"}</button>
      <span class="spacer"></span>
      <button class="icon-btn is-filled" type="button" data-copy="${esc(g.id)}" aria-label="Copy link to this game">${ICON.link}</button>
    </div>`;
  if (!dlg.open) { dlg.showModal(); dlg.scrollTop = 0; }
  if (updateUrl) setRoute(routeHash([...state.leagues], id));
  return true;
}

function relatedSection(g) {
  const items = relatedTo(g, 4);
  if (!items.length) return "";
  const who = g.home.athlete ? "either fighter" : "either team";
  return `<section class="d-section d-news"><h4>Latest news</h4><p class="d-note">ESPN stories that mention ${who}.</p><div class="d-news-list">${items.map(compactCard).join("")}</div></section>`;
}

// For news cards: the next game on the radar for a team (or fighter) a story tags.
function findGame(a) {
  const leagues = [a.league, ...(a.also || [])];
  const tags = a.teams || [], people = a.athletes || [];
  if (!tags.length && !people.length) return null;
  const now = Date.now();
  let best = null;
  for (const g of state.data.games) {
    if (!leagues.includes(g.league) || g.status.state === "post" || startMs(g) > now + 14 * 86400000) continue;
    const pool = g.home.athlete ? people : tags;
    const hit = pool.some((t) => ["home", "away"].some((s) => (t.id && t.id === String(g[s].id)) || (t.name && t.name === g[s].name)));
    if (hit && (!best || startMs(g) < startMs(best))) best = g;
  }
  if (!best) return null;
  const live = best.status.state === "in";
  return {
    href: routeHash([...state.leagues], best.id),
    label: best.home.athlete ? `${best.away.short || best.away.name} vs ${best.home.short || best.home.name}` : `${best.away.short} at ${best.home.short}`,
    when: live ? "Live" : fmtWhen(startMs(best)),
    heat: heatStep(hype(best)),
  };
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
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", `PRODID:-//${BRAND.name}//EN`, "BEGIN:VEVENT",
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

// ------------------------------------------------------------------ tune sheet

function renderMix(w = weights()) {
  $("#mix").innerHTML = SIGNALS.map((s) => `<i data-sig="${s.key}" style="--w:${w[s.key] || 0}"></i>`).join("");
}

function syncPresets() {
  const w = weights();
  for (const b of $("#presets").children) {
    const p = PRESETS.find((x) => x.name === b.dataset.preset);
    b.setAttribute("aria-pressed", String(p.w ? SIGNALS.every((s) => p.w[s.key] === w[s.key]) : !state.weights));
  }
}

function renderTune() {
  const w = weights(), total = weightTotal(w);
  $("#presets").innerHTML = PRESETS.map((p) => `<button type="button" class="chip" data-preset="${esc(p.name)}" aria-pressed="false">${esc(p.name)}</button>`).join("");
  $("#sliders").innerHTML = SIGNALS.map((s) => `
    <div class="slider" data-sig="${s.key}">
      <label for="w-${s.key}"><i aria-hidden="true"></i>${s.label}</label>
      <output class="num" for="w-${s.key}" id="o-${s.key}">${Math.round((100 * w[s.key]) / total)}<small>%</small></output>
      <p id="d-${s.key}">${s.desc}</p>
      <input class="range" type="range" id="w-${s.key}" data-w="${s.key}" min="0" max="60" step="1" value="${w[s.key]}" aria-describedby="d-${s.key}" style="--p:${(w[s.key] / 60) * 100}%">
    </div>`).join("");
  renderMix(w);
  syncPresets();
}

function syncSliders() {
  const w = weights(), total = weightTotal(w);
  for (const s of SIGNALS) {
    const input = $(`#w-${s.key}`);
    if (!input) continue;
    input.value = w[s.key];
    input.style.setProperty("--p", `${(w[s.key] / 60) * 100}%`);
    $(`#o-${s.key}`).innerHTML = `${Math.round((100 * w[s.key]) / total)}<small>%</small>`;
  }
  renderMix(w);
  syncPresets();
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
    if (dlg.open && dlg.dataset.id) openDetail(dlg.dataset.id, { updateUrl: false });
  }
  return anyLive;
}
async function liveLoop() {
  clearTimeout(liveTimer);
  const live = await refreshLive();
  liveTimer = setTimeout(liveLoop, live ? 45000 : 5 * 60000);
}

// ------------------------------------------------------------------ events

function act(action) {
  if (action === "mine-off") { state.mine = false; $("#favOnly").checked = false; }
  else if (action === "clear-search") { state.query = ""; $("#search").value = ""; }
  else if (action === "widen") { state.hours = 336; persist(); }
  else if (action === "all-sports") { location.hash = "#/"; return; }
  else if (action === "clear-filters") {
    state.query = ""; $("#search").value = ""; state.mine = false; $("#favOnly").checked = false;
    if (state.leagues.size) { location.hash = "#/"; return; }
  } else if (action === "retry") { location.reload(); return; }
  state.shown = PAGE;
  render({ animateRows: true });
}

function bind() {
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, a, [data-open], [data-route], .blip");
    if (!t) return;
    if (!state.data) { if (t.matches("[data-action]")) act(t.dataset.action); return; }
    if (t.matches("[data-league], [data-all], #navSport, #sportTag")) {
      return; // plain links: the hashchange handler applies the route
    } else if (t.matches("[data-route]")) {
      location.hash = routeHash([t.dataset.route]);
    } else if (t.matches("[data-hours]")) {
      state.hours = +t.dataset.hours; state.shown = PAGE; persist(); render({ animateRows: true });
    } else if (t.matches("[data-sort]")) {
      state.sort = t.dataset.sort; state.shown = PAGE; persist(); render({ animateRows: true });
    } else if (t.matches("[data-save]")) {
      e.stopPropagation(); e.preventDefault();
      const id = t.dataset.save;
      const on = !state.savedGames.has(id);
      on ? state.savedGames.add(id) : state.savedGames.delete(id);
      persist(); render(); toast(on ? "Saved to my games" : "Removed from my games");
      if ($("#detail").open) { openDetail($("#detail").dataset.id, { updateUrl: false }); $(`#detail [data-save]`)?.focus(); }
    } else if (t.matches("[data-follow]")) {
      const k = t.dataset.follow;
      const on = !state.followed.has(k);
      on ? state.followed.add(k) : state.followed.delete(k);
      persist(); render(); openDetail($("#detail").dataset.id, { updateUrl: false });
      $(`#detail [data-follow="${CSS.escape(k)}"]`)?.focus();
      toast(on ? "Following" : "Unfollowed");
    } else if (t.matches("[data-ics]")) {
      e.stopPropagation();
      downloadIcs(state.byId[t.dataset.ics]);
    } else if (t.matches("[data-copy]")) {
      const g = state.byId[t.dataset.copy];
      const url = `${location.origin}${location.pathname}${routeHash([g.league], g.id)}`;
      navigator.clipboard?.writeText(url).then(() => toast("Link copied"), () => toast(url));
    } else if (t.matches("[data-close]")) {
      closeDetail();
    } else if (t.matches("[data-open-tune]") || t.id === "tuneBtn") {
      renderTune(); $("#tune").showModal();
    } else if (t.matches("[data-preset]")) {
      const p = PRESETS.find((x) => x.name === t.dataset.preset);
      state.weights = p.w ? { ...p.w } : null;
      persist(); syncSliders(); render();
    } else if (t.id === "resetWeights") {
      state.weights = null; persist(); syncSliders(); render();
    } else if (t.id === "more") {
      state.shown += PAGE; render();
    } else if (t.id === "clearSearch") {
      $("#search").value = ""; state.query = ""; state.shown = PAGE; render(); $("#search").focus();
    } else if (t.matches("[data-action]")) {
      act(t.dataset.action);
    } else if (t.matches(".blip") || t.matches("[data-open]") || t.closest(".matchup")) {
      if (t.tagName === "A" && !t.closest(".matchup")) return; // real links inside rows
      e.preventDefault();
      const id = t.dataset.id || t.dataset.open || t.closest("[data-open]")?.dataset.open;
      openDetail(id);
    }
  });

  // radiogroup keyboard: arrows move the selection, like native radios
  document.addEventListener("keydown", (e) => {
    const seg = e.target.closest?.(".segmented");
    if (!seg || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const btns = $$("button", seg), i = btns.indexOf(e.target.closest("button"));
    const n = e.key === "Home" ? 0 : e.key === "End" ? btns.length - 1 : (i + (["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : -1) + btns.length) % btns.length;
    btns[n].click(); btns[n].focus();
  });

  const radar = $("#radar");
  radar.addEventListener("pointerover", (e) => e.target.matches(".blip") && showTip(e.target));
  radar.addEventListener("pointerout", (e) => e.target.matches(".blip") && hideTip());
  radar.addEventListener("focusin", (e) => e.target.matches(".blip") && showTip(e.target));
  radar.addEventListener("focusout", hideTip);
  radar.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches(".blip")) { e.preventDefault(); openDetail(e.target.dataset.id); }
  });

  let qTimer;
  $("#search").addEventListener("input", (e) => {
    clearTimeout(qTimer);
    qTimer = setTimeout(() => { state.query = e.target.value; state.shown = PAGE; render(); }, 120);
  });
  $("#favOnly").addEventListener("change", (e) => { state.mine = e.target.checked; state.shown = PAGE; render({ animateRows: true }); });
  $("#showFinal").addEventListener("change", (e) => { state.showFinal = e.target.checked; render({ animateRows: true }); });

  $("#sliders").addEventListener("input", (e) => {
    const k = e.target.dataset.w;
    if (!k) return;
    state.weights = { ...weights(), [k]: +e.target.value };
    persist(); syncSliders(); render();
  });

  const detail = $("#detail");
  detail.addEventListener("close", () => { if (parseRoute().game) setRoute(routeHash()); });
  detail.addEventListener("click", (e) => { if (e.target === detail) closeDetail(); });
  $("#tune").addEventListener("click", (e) => { if (e.target === $("#tune")) $("#tune").close(); });
  window.addEventListener("hashchange", () => state.data && applyRoute());
  let lastW = 0, rTimer;
  new ResizeObserver(([e]) => {
    const w = Math.round(e.contentRect.width);
    if (!state.data || Math.abs(w - lastW) < 40) return;
    lastW = w; clearTimeout(rTimer); rTimer = setTimeout(() => render(), 150);
  }).observe($("#radar"));
  document.addEventListener("visibilitychange", () => { if (!document.hidden && state.data) { render(); liveLoop(); } });
  setInterval(() => state.data && render(), 5 * 60000); // keep "starts in" and the radar's clock honest
}

// ------------------------------------------------------------------ boot

const SHORT = { "College Football": "CFB", "College Hoops": "NCAAB", "Premier League": "EPL", "Champions League": "UCL", "LaLiga": "LaLiga", "Serie A": "Serie A" };

async function boot() {
  applyBrand();
  bind();
  try {
    const res = await fetch(DATA_URL, { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.data = await res.json();
  } catch (err) {
    const fresh = $("#freshness");
    fresh.textContent = "Couldn't load game data";
    fresh.classList.add("is-error");
    $("#topPick").hidden = true;
    $(".radar-stage").hidden = true;
    $("#games").innerHTML = `<li class="state is-error"><span class="state-icon">${ICON.cloud}</span><h3>The slate didn't load</h3><p>We couldn't reach the latest game data (${esc(err.message)}). Check your connection and try again. Running ${esc(BRAND.name)} yourself? Build the data first with <code>python -m pipeline.build</code>.</p><button class="btn btn-primary btn-sm" type="button" data-action="retry">Try again</button></li>`;
    return;
  }
  state.data.leagueMap = Object.fromEntries(state.data.leagues.map((l) => [l.key, { ...l, short: SHORT[l.name] || l.name }]));
  state.byId = Object.fromEntries(state.data.games.map((g) => [g.id, g]));
  $("#favOnly").checked = state.mine;
  $("#showFinal").checked = state.showFinal;
  applyRoute({ first: true });
  connectNews({
    leagueMap: state.data.leagueMap,
    findGame,
    onChange: () => {
      keepFocus(() => renderChips());
      const dlg = $("#detail");
      if (dlg.open && dlg.dataset.id && !$(".d-news", dlg) && relatedTo(state.byId[dlg.dataset.id] || {}, 1).length) openDetail(dlg.dataset.id, { updateUrl: false });
    },
  });
  liveLoop();
}

boot();
