// Circled front end (repo: HypeRadar). No build step: plain ES modules, data from data/hype.json.
//
// Modules
//   app.js .... state, routing, hero, top pick, rundown, detail + tune sheets, live scores, events (this file)
//   radar.js .. the radar SVG and its tooltip
//   news.js ... per-sport news: fills #sportPanel and the game sheet's "Latest news" (see connectNews)
//   util.js ... DOM helpers, escaping, league badge, heat colours, time formatting
//   brand.js .. BRAND (name, tagline), LEAGUES (labels, glyphs), heatStep()
//
// Routes (hash based, so GitHub Pages needs no rewrites):
//   #/                 all sports
//   #/nba              one sport: the sport view (radar, news and rundown for that sport)
//   #/nba+nhl          several sports (still parsed; the switcher itself is single-select)
//   #/g/<id>           a game's detail sheet over the all-sports view
//   #/nba/g/<id>       a game's detail sheet over the NBA view
//   #g=<id>            v2 deep link: still opens the game, then rewrites to the new form

import { BRAND, applyBrand, LEAGUES, leagueGlyph, heatStep } from "./brand.js";
import { $, $$, esc, leagueBadge, leagueLabel as leagueLabelText, fmtWhen, fmtDay, fmtAgo, fmtCountdown, timeFmt, longDateFmt, heatFill } from "./util.js";
import { renderRadar, bindRadar, markBlip } from "./radar.js";

import { connectNews, hasNews, relatedTo, compactCard } from "./news.js";

const DATA_URL = "data/hype.json";
const STORE_KEY = "hyperadar:v2"; // kept from v2 so saved games, follows and weights survive the redesign
const PAGE = 12;   // rows shown before "Show more"
const MORE = 25;   // rows each "Show more" adds

const SIGNALS = [
  { key: "stakes", label: "Stakes", desc: "Playoffs, finals, rivalries, title fights and conference games score higher." },
  { key: "quality", label: "Quality", desc: "How good both teams are, based on records and rankings." },
  { key: "closeness", label: "Closeness", desc: "How even the game should be, based on the betting line or the records." },
  { key: "spotlight", label: "Spotlight", desc: "Whether it's on national TV or in a prime-time or holiday slot." },
  { key: "buzz", label: "Buzz", desc: "How much people are reading about both teams this week, from Wikipedia and Google News." },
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
  if (hash.length > 1 && !hash.startsWith("#/")) return { sports: null, game: null, legacy: false }; // a page anchor (#rundown), not a route: keep the view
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

// After a sport switch (from the picker under the hero, or a link further down), keep the reader in the list rather than dumping them mid-page.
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

const plainColor = (c) => c && !/^#(000000|ffffff)$/i.test(c);
const sideColor = (side, fallback) => (plainColor(side.color) ? side.color : plainColor(side.altColor) ? side.altColor : fallback);

// Team logo on the 28px .team-mark circle, or a monogram in the team colour if there's no logo (or it fails).
function teamMark(side, { eager = false } = {}) {
  const initials = esc(side.abbr || side.name.slice(0, 3));
  const c = plainColor(side.color) ? `--team:${esc(side.color)};` : "";
  const small = initials.length > 3 ? "font-size:8px;" : "";
  const fallback = `<span class="team-mark" style="${c}${small}" aria-hidden="true">${initials}</span>`;
  if (!side.logo) return fallback;
  return `<img class="team-mark" src="${esc(side.logo)}" alt="" loading="${eager ? "eager" : "lazy"}" width="28" height="28" data-fallback="${esc(fallback)}">`;
}
document.addEventListener("error", (e) => {
  const img = e.target;
  if (img.tagName === "IMG" && img.dataset.fallback) img.outerHTML = img.dataset.fallback;
}, true);

const badge = leagueBadge;

function statusLine(g) {
  if (g.status.state === "in") return `<span class="live-badge">Live · ${esc(liveDetail(g.status.detail))}</span>`;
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
  const chips = [`<a class="tab" href="#/" data-all="all"${all ? ' aria-current="page"' : ""}>All <span class="n">${total}</span></a>`];
  for (const lg of state.data.leagues) {
    const n = counts[lg.key] || 0, on = state.leagues.has(lg.key);
    if (!n && !on) continue; // only sports with games in this window
    chips.push(`<a class="tab" href="#/${lg.key}" data-league="${lg.key}"${on ? ' aria-current="page"' : ""}>${esc(lg.name)} <span class="n">${n}</span></a>`);
  }
  const bar = $("#leagueChips");
  bar.innerHTML = chips.join("");
  $("#windowSel").value = String(state.hours);
  $("#sortSel").value = state.sort;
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

// ------------------------------------------------------------------ motion helpers
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// The band's (screen-reader) heading follows the window.
function renderBandTitle() {
  const span = { 24: "The next 24 hours", 72: "The next three days", 168: "The week", 336: "The next two weeks" }[state.hours] || "What's coming up";
  $("#radarTitle").textContent = `${span} at a glance.`;
}

// Content is simply there when you scroll to it; only the hero copy rises once on load. index.html drops .js-reveal if
// this script never runs.
window.__revealReady = true;

// ------------------------------------------------------------------ render: hero (sport identity lives here)

const lowerFirst = (t) => t.replace(/^(Tonight|Tomorrow|Today)\b/, (w) => w.toLowerCase());
function renderHero(games) {
  const sports = [...state.leagues], one = viewSport();
  const body = document.body;
  body.dataset.view = one ? "sport" : sports.length ? "multi" : "all";
  if (one) body.dataset.lg = one; else delete body.dataset.lg;

  const live = games.filter((g) => g.status.state === "in").length;
  const n = games.filter((g) => g.status.state !== "post").length;
  const win = WINDOW_LABEL[state.hours];
  const liveText = live ? `, ${live} live now` : "";

  // the second line names the actual game to circle, so the hero says something specific, not a slogan
  const top = games.filter((g) => g.status.state !== "post").sort((a, b) => b.score - a.score)[0];
  const pick = top ? ` The one to circle: ${top.away.short || top.away.name} at ${top.home.short || top.home.name}, ${top.status.state === "in" ? "live now" : lowerFirst(fmtWhen(startMs(top)))}${top.broadcasts?.[0] ? ` on ${top.broadcasts[0]}` : ""}.` : "";
  renderBandTitle();
  if (one) {
    const name = leagueName(one), hasAny = state.data.leagueMap[one]?.count;
    $("#heroTitle").textContent = `${name}, ranked by hype.`;
    $("#lede").textContent = !hasAny
      ? `No ${name} games are on the schedule right now. They'll show up here as soon as ESPN lists them.`
      : n || live
        ? `${n} game${n === 1 ? "" : "s"} in the next ${win}${liveText}.${pick}`
        : `Nothing in the next ${win}. Try a longer window in the rundown.`;
    document.title = `${name} · ${BRAND.name}`;
  } else {
    if (sports.length) {
      $("#heroTitle").textContent = `${sports.map(leagueName).join(" and ")}, ranked by hype.`;
    } else {
      $("#heroTitle").textContent = BRAND.tagline;
    }
    $("#lede").textContent = top ? `${n} games in the next ${win}${liveText}.${pick}` : `Every game in the next ${win}, ranked by hype.`;
    document.title = `${BRAND.name}: ${BRAND.tagline.replace(/\.$/, "").replace(/^./, (c) => c.toLowerCase())}`;
  }
}

function renderFreshness() {
  const gen = Date.parse(state.data.generatedAt);
  const stale = state.now - gen > 8 * 3600000;
  const el = $("#freshness");
  el.classList.toggle("is-stale", stale);
  el.textContent = `${stale ? "Data may be out of date. Last updated" : "Updated"} ${fmtAgo(gen)}`;
}

// ------------------------------------------------------------------ render: top pick

// ESPN writes live clocks as "6:53 - 4th"; read them as "6:53 · 4th".
const liveDetail = (d) => String(d || "").replace(/\s+-\s+/g, " · ");
const reasonsFor = (g, n = 3) => (g.reasons || []).slice(0, n);
// One plain reason for a rundown row. The row already shows ranks, records, the network and the event name, so a
// reason that only repeats one of those is skipped, along with sponsor prefixes and "(…)" tails.
function rowReason(g) {
  const ev = (g.eventName || "").toLowerCase();
  for (const r of g.reasons || []) {
    if (r.signal === "spotlight") continue;                      // TV and time slot are in the row already
    if (/^(top-25 clash|two winning sides)|ranked team in action$/i.test(r.text)) continue;  // ranks and records are too
    if (/news stories this week$/i.test(r.text)) continue;      // a bare story count says nothing; the sheet has it
    const t = r.text.split(/\s+-\s+/).slice(0, 2).join(" ")
      .replace(/^(Edward Jones|Dr Pepper|Allstate|Capital One|Goodyear|Vrbo|Cheez-It|Discover|Baldwin|Cricket)\s+/, "")
      .replace(/^(.+) searches up ([\d.]+×) on Wikipedia$/, "$1 Wikipedia views up $2")
      .replace(/\s*\([^)]*\)\s*$/, "").trim();
    if (!t || (ev && (ev.includes(t.toLowerCase()) || t.toLowerCase().includes(ev)))) continue;
    return t;
  }
  return "";
}

let methodTop = null;   // the top game, drawn as the example in "How it works"
const recordOf = (s) => [s.rank ? `#${s.rank}` : "", s.record?.summary || ""].filter(Boolean).join(" · ");
// The hype meter: a few wide segments lit up to the score in the score's own heat colour, the rest a quiet track,
// like a signal-strength indicator. Same graphic wherever a score appears; the number itself stays ink.
const hypeMeter = (score, segs = 5) => {
  const v = Math.round(score), lit = Math.max(1, Math.round((v / 100) * segs)), c = heatFill(v);
  let out = "";
  for (let i = 0; i < segs; i++) out += i < lit ? `<i style="background:${c}"></i>` : "<i></i>";
  return `<span class="hype-meter" style="--segs:${segs}" aria-hidden="true">${out}</span>`;
};
const heatBar = (score) => hypeMeter(score, 10);
// The visual lead under the band: the top game as two big team marks either side of its score in a heat ring, one
// meta line and the calendar button, with the next three as small tiles beside it. Pictures and numbers, little text.
// It is also the worked example in "How the score works".
const scoreBlock = (score) => `<span class="lead-score"><span class="num">${Math.round(score)}</span>${hypeMeter(score, 10)}<span class="lead-score-label">Hype score</span></span>`;
function renderLead(games) {
  const up = games.filter((g) => g.status.state !== "post");
  const box = $("#lead"), el = $("#leadInner");
  const ranked = state.sort === "hype" ? up : up.slice().sort((a, b) => b.score - a.score);
  methodTop = ranked[0] || null;
  box.hidden = !methodTop;
  if (!methodTop) { el.innerHTML = ""; return; }
  const [top, ...rest] = ranked;
  const s0 = Math.round(top.score), live = top.status.state === "in";
  const team = (s) => `<div class="lead-team">${teamMark(s, { eager: true })}<span class="team-name">${esc(s.short || s.name)}</span>${recordOf(s) ? `<small>${esc(recordOf(s))}</small>` : ""}</div>`;
  const meta = [top.eventName || (!viewSport() ? leagueLabelText(top.league) : ""), live ? `Live · ${liveDetail(top.status.detail)}` : fmtWhen(startMs(top)), top.broadcasts?.[0]].filter(Boolean).map(esc).join(" · ");
  el.innerHTML = `
    <article class="lead-card" data-open="${esc(top.id)}" aria-label="${esc(`Top game: ${top.away.name} at ${top.home.name}, hype ${s0}`)}">
      <div class="lead-teams">${team(top.away)}${scoreBlock(top.score)}${team(top.home)}</div>
      <p class="lead-meta">${meta}</p>
      <div class="lead-actions">
        ${top.status.state === "pre" ? `<button class="btn btn-primary" type="button" data-ics="${esc(top.id)}">${ICON.cal}Add to calendar</button>` : ""}
        <button class="text-link" type="button" data-open="${esc(top.id)}">Why it's No. 1</button>
      </div>
    </article>
    ${rest.length ? `<ol class="lead-next" aria-label="Up next">${rest.slice(0, 3).map((g) => {
      const s = Math.round(g.score);
      return `<li><button class="next-tile" type="button" data-open="${esc(g.id)}" aria-label="${esc(`${g.away.name} at ${g.home.name}, hype ${s}`)}">
        <span class="next-marks">${teamMark(g.away, { eager: true })}${teamMark(g.home, { eager: true })}</span>
        <span class="next-text"><span class="r-title">${esc(g.away.short || g.away.name)} at ${esc(g.home.short || g.home.name)}</span><span class="r-sub">${g.status.state === "in" ? "Live now" : esc(fmtWhen(startMs(g)))}${g.broadcasts?.[0] ? ` · ${esc(g.broadcasts[0])}` : ""}</span></span>
        <span class="next-score"><span class="num">${s}</span>${hypeMeter(s, 5)}</span>
      </button></li>`;
    }).join("")}</ol>` : ""}`;
}

// ------------------------------------------------------------------ render: rundown

function sideRow(g, s, which) {
  const other = which === "home" ? g.away : g.home;
  const done = g.status.state === "post", live = g.status.state === "in";
  const lost = (done || live) && s.score != null && other.score != null && +s.score < +other.score;
  return `<div class="side${lost ? " lost" : ""}">${teamMark(s)}<span class="nm">${esc(s.short || s.name)}</span>${s.rank ? `<span class="rk">#${s.rank}</span>` : ""}${g.status.state !== "pre" && s.score != null ? `<span class="sc">${esc(s.score)}</span>` : ""}</div>`;
}

function gameRow(g, i) {
  const showBadge = !viewSport();
  const tv = g.broadcasts?.length ? g.broadcasts.slice(0, 2).join(", ") : "";
  const s = Math.round(g.score);
  const on = state.savedGames.has(g.id);
  return `<li class="game-row${isMine(g) ? " is-fav" : ""}" data-lg="${esc(g.league)}" data-open="${esc(g.id)}" style="--i:${Math.min(i, 24)}">
    <div class="hype" data-heat="${heatStep(s)}"><span class="num">${s}</span>${hypeMeter(g.score, 5)}</div>
    <a class="matchup" href="${routeHash([...state.leagues], g.id)}" aria-label="${esc(`${g.away.name} at ${g.home.name}, hype ${s}`)}">${sideRow(g, g.away, "away")}${sideRow(g, g.home, "home")}</a>
    <p class="game-why">${esc(g.eventName || rowReason(g))}</p>
    <div class="game-meta">${statusLine(g)}${showBadge || tv ? `<span class="meta-sub">${[showBadge ? badge(g.league) : "", esc(tv)].filter(Boolean).join(" · ")}</span>` : ""}</div>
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

// Games being played right now sit above the ranked list as one compact line each: league, the two teams with the
// score between them, the clock. They leave the ranked list while they're on, so nothing shows twice. A score that
// changed since the last render gets a brief tint (the only motion here, and it comes from the data).
const lastScore = new Map();
function nowRow(g) {
  const a = g.away, h = g.home, as = a.score ?? "", hs = h.score ?? "";
  const lead = as !== "" && hs !== "" && +as !== +hs ? (+as > +hs ? "away" : "home") : null;
  const key = `${as}-${hs}`, prev = lastScore.get(g.id);
  lastScore.set(g.id, key);
  const bump = prev != null && prev !== key;
  const side = (t, s, which) => `<span class="now-side${lead && lead !== which ? " is-behind" : ""}"><span class="now-nm"><span class="full">${esc(t.short || t.name)}</span>${t.abbr ? `<span class="abbr" aria-hidden="true">${esc(t.abbr)}</span>` : ""}</span><b class="now-sc num${bump ? " is-new" : ""}">${esc(s)}</b></span>`;
  const label = `${a.name} ${as}, ${h.name} ${hs}, ${liveDetail(g.status.detail) || "live"}`;
  return `<li><a class="now-game" href="${routeHash([...state.leagues], g.id)}" data-open="${esc(g.id)}" aria-label="${esc(label)}">
    ${!viewSport() ? `<span class="now-lg">${esc(LEAGUES[g.league]?.label || leagueName(g.league))}</span>` : ""}
    ${side(a, as, "away")}<span class="now-dash" aria-hidden="true">–</span>${side(h, hs, "home")}
    <span class="now-clock">${esc(liveDetail(g.status.detail) || "Live")}</span></a></li>`;
}
function renderLive(liveGames) {
  const box = $("#live");
  box.hidden = !liveGames.length;
  $("#liveList").innerHTML = liveGames.map(nowRow).join("");
}

function renderList(allGames, animate) {
  const list = $("#games");
  const liveGames = allGames.filter((g) => g.status.state === "in");
  renderLive(liveGames);
  const games = liveGames.length ? allGames.filter((g) => g.status.state !== "in") : allGames;
  list.classList.toggle("no-anim", !animate);
  list.classList.toggle("is-ranked", state.sort === "hype");
  const shown = games.slice(0, state.shown);
  if (!games.length) {
    list.innerHTML = liveGames.length ? "" : emptyState();
  } else if (state.sort === "time") {
    let day = null;
    list.innerHTML = shown.map((g, i) => {
      const d = fmtDay(startMs(g));
      const head = d !== day ? `<li class="day-head">${esc(d)}</li>` : "";
      day = d;
      return head + gameRow(g, i);
    }).join("");
  } else {
    list.innerHTML = shown.map((g, i) => gameRow(g, i)).join("");
  }
  $("#more").hidden = games.length <= state.shown;
  $("#more").textContent = `Show ${Math.min(MORE, games.length - state.shown)} more games`;
  const live = liveGames.length, total = allGames.length;
  $("#count").textContent = total ? `${total} game${total === 1 ? "" : "s"}${live ? `, ${live} live now` : ""}` : "";
}

function renderMethod() {
  const w = weights(), total = weightTotal(w);
  const box = $("#signalsExplained");
  const open = box.querySelector("details[open]")?.dataset.sig ?? (box.dataset.ready ? null : SIGNALS[0].key);
  box.dataset.ready = "1";
  box.innerHTML = SIGNALS.map((s) => {
    const pct = Math.round((100 * w[s.key]) / total);
    return `<details class="acc" data-sig="${s.key}"${s.key === open ? " open" : ""}><summary>${s.label}<span class="acc-meta" aria-label="${pct} percent of the score">${pct}%</span></summary><div class="acc-body">${s.desc}</div></details>`;
  }).join("");
  const vis = $("#methodVisual");
  if (vis) vis.innerHTML = methodTop
    ? `${signalBars(methodTop)}<figcaption>How the top game, ${esc(methodTop.away.short)} at ${esc(methodTop.home.short)}, rates on each one.</figcaption>`
    : "";
  const bars = vis?.querySelector(".sig-bars");
  vis?._io?.disconnect();
  if (vis?.dataset.drawn) bars?.classList.add("is-drawn"); else if (vis) vis._io = drawWhenSeen(bars, () => { vis.dataset.drawn = "1"; });
}
// light/dark toggle: follows the system until you pick one; the pick is saved (index.html applies it before paint)
{
  const btn = document.getElementById("themeToggle"), root = document.documentElement;
  const sysDark = matchMedia("(prefers-color-scheme: dark)");
  const current = () => root.dataset.theme || (sysDark.matches ? "dark" : "light");
  const sync = () => {
    const t = current();
    btn?.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
    for (const m of document.querySelectorAll('meta[name="theme-color"]')) {
      if (root.dataset.theme) { m.removeAttribute("media"); m.content = t === "dark" ? "#161618" : "#FBFAF8"; }
    }
  };
  btn?.addEventListener("click", () => {
    const next = current() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("circled-theme", next); } catch {}
    sync();
  });
  sysDark.addEventListener("change", sync);
  sync();
}

// the radar tilts a few degrees toward the pointer and its glare follows, so it reads as an object, not a flat chart
{
  const stage = document.querySelector(".radar-stage"), radar = document.getElementById("radar");
  const fine = matchMedia("(hover: hover)"), still = matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0;
  stage?.addEventListener("pointermove", (e) => {
    if (!fine.matches || still.matches || e.pointerType !== "mouse") return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = radar.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      const y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      radar.classList.add("is-tracking");
      radar.style.setProperty("--rx", `${(-y * 5).toFixed(2)}deg`);
      radar.style.setProperty("--ry", `${(x * 6).toFixed(2)}deg`);
      const glare = radar.querySelector("#glare");
      glare?.setAttribute("cx", `${(50 + x * 32).toFixed(1)}%`);
      glare?.setAttribute("cy", `${(30 + y * 30).toFixed(1)}%`);
    });
  });
  stage?.addEventListener("pointerleave", () => {
    cancelAnimationFrame(raf);
    radar.classList.remove("is-tracking");
    radar.style.removeProperty("--rx"); radar.style.removeProperty("--ry");
    const glare = radar.querySelector("#glare");
    glare?.setAttribute("cx", "50%"); glare?.setAttribute("cy", "22%");
  });
}

// the header gets its hairline once the page has scrolled
{
  const head = document.getElementById("siteHead"), band = document.getElementById("radarSection");
  const onScroll = () => {
    head?.classList.toggle("is-scrolled", window.scrollY > 4);
    // over the dark radar band, the header goes dark too
    const r = band?.getBoundingClientRect();
    head?.classList.toggle("is-dark", !!r && r.top <= 26 && r.bottom > 26);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// one explainer open at a time
document.addEventListener("toggle", (e) => {
  const d = e.target;
  if (d.matches?.("#signalsExplained details") && d.open) for (const o of $$("#signalsExplained details")) if (o !== d) o.open = false;
}, true);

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
    renderRadar($("#radar"), games, {
      hours: state.hours, now: state.now, intro, sport: viewSport(), leagueName,
      order: state.data.leagues.map((l) => l.key), interactive: state.leagues.size !== 1,
    });
    renderLead(games);
    renderList(games, animateRows);
    renderMethod();
    renderFreshness();
  });
  renderSportPanel();
  if (intro) requestAnimationFrame(() => revealSelectedChip(true));
}

// ------------------------------------------------------------------ detail sheet

// Each signal as a row: name, a heat bar filled to the value, the value. Same order every game, so games compare.
function signalBars(g) {
  return `<ul class="sig-bars">${SIGNALS.map((s, i) => {
    const v = Math.round((g.signals[s.key] || 0) * 100);
    return `<li style="--i:${i}"><span class="sig-name">${s.label}</span>${heatBar(v)}<span class="sig-val num">${v}</span></li>`;
  }).join("")}</ul>`;
}
// Bars grow in once, when they first come into view (straight away under reduced motion).
function drawWhenSeen(el, done) {
  if (!el || el.classList.contains("is-drawn")) return;
  const draw = () => { el.classList.add("is-drawn"); done?.(); };
  if (calm()) { draw(); return; }
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); draw(); } }, { rootMargin: "0px 0px -10% 0px" });
  io.observe(el);
  return io;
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
    ["When", `${longDateFmt.format(new Date(s))}, ${timeFmt.format(new Date(s))}`],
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
  const status = live ? `<span class="live-badge">Live · ${esc(liveDetail(g.status.detail))}</span>` : done ? `<b>${esc(g.status.detail || "Final")}</b>` : `<b>${esc(fmtWhen(s))}</b><span>${esc(fmtCountdown(s) || "")}</span>`;
  const savedOn = state.savedGames.has(g.id);
  const sc = Math.round(g.score);

  dlg.dataset.id = id;
  dlg.style.setProperty("--away-c", ac);
  dlg.style.setProperty("--home-c", hc);
  dlg.setAttribute("data-lg", g.league);
  dlg.innerHTML = `
    <div class="sheet-grabber" aria-hidden="true"></div>
    <div class="sheet-head">
      <div class="d-kicker"><span>${esc([lg.name || leagueLabelText(g.league), g.eventName].filter(Boolean).join(" · "))}</span></div>
      <button class="icon-btn is-filled" type="button" data-close aria-label="Close">${ICON.close}</button>
    </div>
    <div class="d-band" aria-hidden="true"></div>
    <h2 class="sr-only" id="detailTitle" tabindex="-1" data-autofocus autofocus>${esc(`${g.away.name} at ${g.home.name}`)}</h2>
    <div class="d-hero">
      <div class="d-teams">${team("away", "h3")}${team("home", "h3")}</div>
      <div class="d-score" data-heat="${heatStep(Math.round(g.score))}" role="img" aria-label="Hype score ${sc} out of 100"><span class="num">${sc}</span>${heatBar(g.score)}</div>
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
        <section class="d-section"><h4>The five signals</h4><div class="d-card">${signalBars(g)}</div></section>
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
  drawWhenSeen(dlg.querySelector(".d-score")); drawWhenSeen(dlg.querySelector(".sig-bars"));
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
    // In-page links (#rundown, #method) scroll without touching the URL, so a sport page stays a sport page.
    const href = t.matches("a[href^='#']") && t.getAttribute("href");
    if (href && href.length > 1 && !href.startsWith("#/")) {
      const target = document.getElementById(href.slice(1));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        if (target.hasAttribute("tabindex")) target.focus({ preventScroll: true });
        return;
      }
    }
    if (!state.data) { if (t.matches("[data-action]")) act(t.dataset.action); return; }
    if (t.matches("[data-league], [data-all]")) {
      return; // plain links: the hashchange handler applies the route
    } else if (t.matches("[data-route]")) {
      location.hash = routeHash([t.dataset.route]);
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
    } else if (t.matches("[data-open-tune]")) {
      renderTune(); $("#tune").showModal();
    } else if (t.matches("[data-preset]")) {
      const p = PRESETS.find((x) => x.name === t.dataset.preset);
      state.weights = p.w ? { ...p.w } : null;
      persist(); syncSliders(); render();
    } else if (t.id === "resetWeights") {
      state.weights = null; persist(); syncSliders(); render();
    } else if (t.id === "more") {
      state.shown += MORE; render();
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

  bindRadar($("#radar"), {
    tip: $("#tip"), stage: $(".radar-stage"), leagueName,
    getGame: (id) => state.byId?.[id], onOpen: (id) => openDetail(id),
    // a dot under the pointer lights its row, the top game or its live line, if one is on screen
    onHover: (id) => {
      $$("main [data-open].is-linked").forEach((n) => n.classList.remove("is-linked"));
      if (id) $$(`main .game-row[data-open="${CSS.escape(id)}"], main .now-game[data-open="${CSS.escape(id)}"], main .lead-card[data-open="${CSS.escape(id)}"], main .next-tile[data-open="${CSS.escape(id)}"]`).forEach((n) => n.classList.add("is-linked"));
    },
  });
  // and the other way: hovering or focusing a game below rings its dot on the radar
  const linkFrom = (e) => {
    const n = e.target.closest?.(".game-row, .now-game, .lead-card, .next-tile");
    markBlip($("#radar"), n ? n.dataset.open : null);
  };
  for (const sel of ["#rundown", "#live"]) {
    const box = $(sel);
    if (!box) continue;
    box.addEventListener("pointerover", linkFrom);
    box.addEventListener("focusin", linkFrom);
    box.addEventListener("pointerleave", () => markBlip($("#radar"), null));
    box.addEventListener("focusout", (e) => { if (!box.contains(e.relatedTarget)) markBlip($("#radar"), null); });
  }

  let qTimer;
  $("#search").addEventListener("input", (e) => {
    clearTimeout(qTimer);
    qTimer = setTimeout(() => { state.query = e.target.value; state.shown = PAGE; render(); }, 120);
  });
  $("#windowSel").addEventListener("change", (e) => { state.hours = +e.target.value; state.shown = PAGE; persist(); render({ animateRows: true }); });
  $("#sortSel").addEventListener("change", (e) => { state.sort = e.target.value; state.shown = PAGE; persist(); render({ animateRows: true }); });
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
