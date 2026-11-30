// Circled news: per-sport stories from ESPN's public news feed.
//
// Data: data/news.json (built every 3 hours by pipeline/news.py). In the browser we also try ESPN's news
// endpoint directly for the sports on screen, and fall back silently to the snapshot if that fails.
//
// Copyright: we show only the headline, the feed's short description and its thumbnail, and every item links
// out to the source. Article bodies are never fetched or shown.
//
// Where it renders
//   #sportPanel (between the hero and the rundown), driven by app.js's "circled:view" event:
//     all sports  -> "Latest": one row of stories per sport, each card labelled with the sport's badge
//     one sport   -> lead story + latest list, then a story grid
//   game sheet   -> relatedTo(game) returns stories that tag either team (or fighter)

import { LEAGUES, leagueGlyph } from "./brand.js";

const NEWS_URL = "data/news.json";
const SEEN_KEY = "circled:news-seen"; // per-league timestamp of the newest story you've seen
const LIVE_EVERY = 5 * 60000;          // re-check ESPN this often while the page is visible
const LIVE_STALE = 2 * 60000;          // ...and on a view change if the last check is older than this
const GROUPS_FIRST = 4;                // sports shown before "Show more sports" in the all-sports view
const PER_GROUP = 4, GRID = 6, LATEST = 7;
// Only types that tell you something get a tag; plain news (HeadlineNews, Story, unknown) goes untagged.
const TYPE_LABEL = { Video: "Video", Preview: "Preview", Recap: "Recap", Columnist: "Column", Eticket: "Feature" };

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const tsOf = (a) => Date.parse(a.published || "") || 0;

const news = {
  status: "loading",       // loading | ready | failed
  generatedAt: 0,
  byLeague: {},            // key -> articles (own + those tagged via `also`), newest first
  ok: {},                  // key -> the feed loaded (snapshot or live)
  liveAt: {},              // key -> ms of the last successful live refresh
  fresh: new Set(),        // ids marked "New" this session
  since: {},               // key -> "new since" timestamp, fixed once per session per league
  view: null,              // last circled:view detail
  expanded: false,         // all-sports: show every sport group
  app: null,               // set by connectNews(): { leagueMap, findGame, onChange }
};
const listeners = [];

// ------------------------------------------------------------------ public API (used by app.js)

export function connectNews(app) {
  news.app = app;
  if (news.status !== "loading") app.onChange?.();
  if (news.view) { renderPanel(); refreshVisible(); }
}
export const hasNews = (key) => (news.byLeague[key]?.length || 0) > 0;

/** Stories that tag either side of a game: team ids/names for team sports, athlete ids/names for UFC. */
export function relatedTo(g, n = 4) {
  const list = news.byLeague[g.league] || [];
  const athletes = !!g.home?.athlete;
  const sides = ["home", "away"].map((s) => ({ id: String(g[s]?.id || ""), name: norm(g[s]?.name), short: norm(g[s]?.short) }));
  const hit = (tags) => sides.filter((sd) => (tags || []).some((t) => (sd.id && t.id === sd.id) || (sd.name && norm(t.name) === sd.name))).length;
  return list
    .map((a) => ({ a, n: hit(athletes ? a.athletes : a.teams) }))
    .filter((x) => x.n > 0)
    .sort((x, y) => y.n - x.n || tsOf(y.a) - tsOf(x.a))
    .slice(0, n)
    .map((x) => x.a);
}

/** Compact card for the game sheet. */
export function compactCard(a) {
  return `<article class="news-card is-compact${news.fresh.has(a.id) ? " is-new" : ""}" data-lg="${esc(a.league)}">
    ${thumb(a, 28)}
    <div class="news-body">
      <div class="news-eyebrow">${typeTag(a)}<span>ESPN · ${esc(ago(tsOf(a)))}</span>${newTag(a)}</div>
      <h5 class="news-title">${link(a)}</h5>
    </div>
  </article>`;
}

// ------------------------------------------------------------------ loading

async function loadSnapshot() {
  try {
    const res = await fetch(NEWS_URL, { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    news.generatedAt = Date.parse(data.generatedAt) || 0;
    const all = Object.entries(data.leagues || {});
    for (const [key, v] of all) { news.ok[key] = !!v.ok; news.byLeague[key] = [...(v.articles || [])]; }
    for (const [, v] of all) {           // stories stored once under their first league, tagged for others
      for (const a of v.articles || []) for (const k of a.also || []) (news.byLeague[k] ||= []).push(a);
    }
    for (const k in news.byLeague) news.byLeague[k].sort((x, y) => tsOf(y) - tsOf(x));
    news.status = "ready";
  } catch {
    news.status = "failed"; // live refresh may still fill the current sport
  }
  news.app?.onChange?.();
  renderPanel();
  refreshVisible();
}

// Port of pipeline/news.py parse_article, for the live feed. Keep the two in step.
function parseArticle(raw, league) {
  const headline = clean(raw?.headline || raw?.title);
  const url = String(raw?.links?.web?.href || "").replace(/^http:\/\//, "https://");
  if (!headline || !url.startsWith("https://")) return null;
  const img = raw.images?.[0];
  const a = {
    id: String(raw.id ?? raw.dataSourceIdentifier ?? url), league, headline,
    description: clip(clean(raw.description), 280),
    published: raw.published || raw.lastModified || null,
    type: ["Media", "Video", "video"].includes(raw.type) ? "Video" : String(raw.type || "Story"),
    url,
  };
  if (img?.url && /^https?:/.test(img.url)) {
    a.image = { url: img.url.replace(/^http:\/\//, "https://") };
    if (+img.width > 0 && +img.height > 0) { a.image.w = +img.width; a.image.h = +img.height; }
    const alt = clean(img.alt).replace(/\s*\[\d+x\d+\]\s*$/, "");
    if (alt && !(alt.indexOf(" ") < 0 && alt.includes("."))) a.image.alt = clip(alt, 120);
  }
  const tags = (type, idKey) => (raw.categories || []).filter((c) => c?.type === type)
    .map((c) => ({ id: String(c[idKey] ?? c[type]?.id ?? ""), name: clean(c.description || c[type]?.description) }))
    .filter((t) => t.id || t.name).slice(0, 4);
  const teams = tags("team", "teamId"), athletes = tags("athlete", "athleteId");
  if (teams.length) a.teams = teams;
  if (athletes.length) a.athletes = athletes;
  if (raw.premium) a.premium = true;
  return a;
}
function clean(s) { return String(s || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(); }
function clip(s, n) { return s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, "").replace(/[,;:—-]+$/, "")}…`; }

const inflight = {};
async function refreshLeague(key) {
  const lg = news.app?.leagueMap?.[key];
  if (!lg || inflight[key]) return false;
  inflight[key] = true;
  try {
    const res = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${lg.sport}/${lg.slug}/news?limit=30`, { cache: "no-store" });
    if (!res.ok) return false;
    const data = await res.json();
    const live = (data.articles || []).map((r) => { try { return parseArticle(r, key); } catch { return null; } }).filter(Boolean);
    if (!live.length) return false;
    const old = news.byLeague[key] || [];
    const known = new Set(old.map((a) => a.id));
    // Only call something "new" if we already had a list to compare against.
    if (old.length) for (const a of live) if (!known.has(a.id)) news.fresh.add(a.id);
    const ids = new Set(live.map((a) => a.id));
    news.byLeague[key] = [...live, ...old.filter((a) => !ids.has(a.id))].sort((x, y) => tsOf(y) - tsOf(x)).slice(0, 40);
    news.ok[key] = true;
    news.liveAt[key] = Date.now();
    return true;
  } catch {
    return false; // CORS, offline or blocked: keep the snapshot, say nothing
  } finally {
    inflight[key] = false;
  }
}

function visibleLeagues() {
  const v = news.view;
  if (!v) return [];
  if (v.sport) return [v.sport];
  if (v.sports.length) return v.sports.filter(hasNews);
  return groupOrder().slice(0, news.expanded ? 99 : GROUPS_FIRST);
}

let liveTimer = null;
async function refreshVisible({ force = false } = {}) {
  clearTimeout(liveTimer);
  if (!news.app || !news.view) return;
  const keys = visibleLeagues().filter((k) => force || Date.now() - (news.liveAt[k] || 0) > LIVE_STALE);
  if (keys.length) {
    const before = news.fresh.size;
    const results = await Promise.all(keys.map(refreshLeague));
    if (results.some(Boolean)) {
      renderPanel({ keepFocus: true, announce: news.fresh.size - before });
      news.app?.onChange?.();
    }
  }
  if (!document.hidden) liveTimer = setTimeout(() => refreshVisible({ force: true }), LIVE_EVERY);
}

// ------------------------------------------------------------------ "new since your last visit"

function readSeen() { try { return JSON.parse(localStorage.getItem(SEEN_KEY)) || {}; } catch { return {}; } }
function writeSeen(seen) { try { localStorage.setItem(SEEN_KEY, JSON.stringify(seen)); } catch { /* private mode */ } }

// The cut-off is fixed the first time a sport is shown this session, so marks don't vanish while you read.
function markNew(keys) {
  const seen = readSeen();
  let dirty = false;
  for (const k of keys) {
    const list = news.byLeague[k] || [];
    if (!list.length) continue;
    if (!(k in news.since)) news.since[k] = seen[k] ? Date.parse(seen[k]) : Infinity; // first visit: nothing is "new"
    for (const a of list) if (tsOf(a) > news.since[k]) news.fresh.add(a.id);
    const newest = list[0].published;
    if (newest && newest !== seen[k]) { seen[k] = newest; dirty = true; }
  }
  if (dirty) writeSeen(seen);
}

// ------------------------------------------------------------------ formatting

function ago(ms) {
  if (!ms) return "";
  const m = Math.round((Date.now() - ms) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return d === 1 ? "yesterday" : `${d}d ago`;
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(ms));
}
function updatedText(keys) {
  // Honest about the stalest sport on screen: a live-refreshed sport counts from its fetch, others from the snapshot.
  const times = keys.map((k) => news.liveAt[k] || news.generatedAt).filter(Boolean);
  const at = times.length ? Math.min(...times) : news.generatedAt;
  if (!at) return "";
  const m = Math.round((Date.now() - at) / 60000);
  const when = m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hr ago` : ago(at);
  return `Updated ${when}`;
}

const label = (k) => LEAGUES[k]?.label || k.toUpperCase();
const lname = (k) => news.app?.leagueMap?.[k]?.name || LEAGUES[k]?.name || k;
const badge = (k) => `<span class="league-badge" data-lg="${esc(k)}">${leagueGlyph(k, 14)}${esc(label(k))}</span>`;
const typeTag = (a) => {
  const t = TYPE_LABEL[a.type];
  return `${t ? `<span class="news-type${a.type === "Video" ? " is-video" : ""}">${a.type === "Video" ? PLAY_SM : ""}${esc(t)}</span>` : ""}${a.premium ? `<span class="news-type is-plus">ESPN+</span>` : ""}`;
};
const newTag = (a) => (news.fresh.has(a.id) ? `<span class="news-new">New</span>` : "");
const PLAY = `<span class="news-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 7.2v9.6l7.6-4.8z"/></svg></span>`;
const PLAY_SM = `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6.5v11l9-5.5z"/></svg>`;
const OUT = `<svg class="i out" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16L16 8M9.5 8H16v6.5"/></svg>`;
const NEWTAB = `<span class="sr-only"> (opens ESPN in a new tab)</span>`;

function thumb(a, glyph = 40) {
  // Fixed 16:9 box (1:1 in compact rows) so nothing jumps while images stream in. No image -> sport glyph.
  const ph = `<span class="news-ph" data-lg="${esc(a.league)}">${leagueGlyph(a.league, glyph)}</span>`;
  const img = a.image?.url
    ? `<img src="${esc(a.image.url)}" alt="${esc(a.image.alt || "")}" loading="lazy" decoding="async"${a.image.w ? ` width="${a.image.w}" height="${a.image.h}"` : ""}>`
    : "";
  return `<div class="news-thumb${img ? "" : " is-empty"}">${ph}${img}${a.type === "Video" ? PLAY : ""}</div>`;
}
const link = (a) => `<a class="news-link" href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.headline)}${NEWTAB}</a>`;

function gameTie(a) {
  const g = news.app?.findGame?.(a);
  if (!g) return "";
  return `<a class="news-game" href="${esc(g.href)}"><span class="dot" data-heat="${g.heat}" aria-hidden="true"></span><span>${esc(g.label)}</span><span class="when">${esc(g.when)}</span></a>`;
}

function storyCard(a, { lead = false, tie = false } = {}) {
  const tag = lead ? "h3" : "h4";
  return `<article class="news-card story${lead ? " is-lead" : ""}${news.fresh.has(a.id) ? " is-new" : ""}" data-lg="${esc(a.league)}">
    ${thumb(a, lead ? 56 : 40)}
    <div class="news-body">
      <div class="news-eyebrow">${badge(a.league)}${typeTag(a)}<span class="age">${esc(ago(tsOf(a)))}</span>${newTag(a)}</div>
      <${tag} class="news-title">${link(a)}</${tag}>
      ${lead && a.description ? `<p class="news-desc">${esc(a.description)}</p>` : ""}
      <div class="news-foot">${tie ? gameTie(a) : ""}<span class="news-src">ESPN${OUT}</span></div>
    </div>
  </article>`;
}

function latestItem(a) {
  return `<li class="latest-item${news.fresh.has(a.id) ? " is-new" : ""}">
    <span class="latest-time">${esc(ago(tsOf(a)))}</span>
    <div><a class="news-link" href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.headline)}${NEWTAB}</a>
      <span class="latest-meta">${typeTag(a)}${newTag(a)}</span></div>
  </li>`;
}

// ------------------------------------------------------------------ rendering

function groupOrder() {
  const map = news.app?.leagueMap || {};
  const keys = Object.keys(LEAGUES).filter(hasNews);
  // In-season sports first (they have games on the radar), then the rest, each in the usual league order.
  return [...keys.filter((k) => map[k]?.count), ...keys.filter((k) => !map[k]?.count)];
}

// Feature picks favour reporting over the feed's automatic game previews and recaps, and stories with a
// picture, while staying recent (anything older than two days drops behind). The "Latest" list stays in time order.
const AUTO = new Set(["Preview", "Recap"]);
function rank(list) {
  const now = Date.now();
  const score = (a) => (AUTO.has(a.type) ? 2 : 0) + (a.image ? 0 : 1) + (now - tsOf(a) > 2 * 86400000 ? 4 : 0);
  return [...list].sort((x, y) => score(x) - score(y) || tsOf(y) - tsOf(x));
}
function pickLead(list) {
  return rank(list).find((a) => a.image && a.type !== "Video") || rank(list)[0];
}

function head(keys, { eyebrow, title, sub }) {
  return `<header class="section-head news-head">
      <p class="t-eyebrow news-eyebrow-row">${eyebrow}</p>
      <h2 class="t-title1" id="sportPanelTitle">${title}</h2>
      <p class="news-updated" aria-live="polite"><span class="news-live-dot" aria-hidden="true"></span><span data-updated>${esc(updatedText(keys))}</span><span class="news-announce" data-announce></span></p>
      ${sub || ""}
    </header>`;
}

function renderAll(panel, order = groupOrder(), showAll = news.expanded) {
  if (!order.length) return false;
  const shown = showAll ? order : order.slice(0, GROUPS_FIRST);
  markNew(shown);
  const groups = shown.map((k) => {
    const pick = rank(news.byLeague[k]).slice(0, PER_GROUP).sort((x, y) => tsOf(y) - tsOf(x));
    return `<section class="news-group" data-lg="${k}" aria-labelledby="ng-${k}">
      <header class="news-group-head">
        <h3 id="ng-${k}"><span class="news-group-mark">${leagueGlyph(k, 20)}</span>${esc(lname(k))}</h3>
        <a class="news-more-link" href="#/${k}"><span class="long">${esc(label(k))} news and games</span><span class="short" aria-hidden="true">See all</span><span class="sr-only"> (${esc(lname(k))})</span><span aria-hidden="true"> ›</span></a>
      </header>
      <div class="news-row">${pick.map((a) => storyCard(a)).join("")}</div>
    </section>`;
  }).join("");
  const rest = order.length - shown.length;
  panel.innerHTML = `${head(shown, { eyebrow: "News", title: "Latest" })}
    <div class="news-groups">${groups}</div>
    ${rest > 0 ? `<button class="btn news-expand" type="button" data-news-expand>Show news from ${rest} more sport${rest === 1 ? "" : "s"}</button>` : ""}`;
  return true;
}

function renderSport(panel, k) {
  const list = news.byLeague[k] || [];
  if (!list.length) return false;
  markNew([k]);
  const lead = pickLead(list);
  const rest = list.filter((a) => a !== lead);
  const grid = rank(rest).slice(0, GRID);
  const latest = rest.filter((a) => !grid.includes(a)).slice(0, LATEST); // newest first
  panel.innerHTML = `${head([k], {
      eyebrow: `<span class="news-sport">${leagueGlyph(k, 16)}${esc(label(k))}</span> News`,
      title: `Latest ${esc(lname(k))} news`,
    })}
    <div class="news-top">
      ${storyCard(lead, { lead: true, tie: true })}
      <aside class="latest" aria-labelledby="latestTitle-${k}">
        <h3 class="latest-title" id="latestTitle-${k}">Latest</h3>
        ${latest.length ? `<ol class="latest-list">${latest.map(latestItem).join("")}</ol>` : `<p class="latest-empty">That's everything for now.</p>`}
      </aside>
    </div>
    ${grid.length ? `<h3 class="sr-only">More ${esc(lname(k))} stories</h3><div class="news-grid">${grid.map((a) => storyCard(a, { tie: true })).join("")}</div>` : ""}
    <p class="news-credit">Headlines, summaries and images from ESPN. Each story opens on ESPN.</p>`;
  return true;
}

function renderPanel({ keepFocus = false, announce = 0 } = {}) {
  const v = news.view;
  if (!v) return;
  const panel = v.panel;
  // Keep keyboard focus on the same story across a live re-render.
  const active = keepFocus && panel.contains(document.activeElement) ? document.activeElement.getAttribute("href") : null;
  let shown = false;
  if (news.status !== "loading" || Object.keys(news.byLeague).length) {
    shown = v.sport ? renderSport(panel, v.sport) : !v.sports.length ? renderAll(panel) : renderMulti(panel, v.sports);
  }
  panel.hidden = !shown;
  panel.dataset.mode = v.sport ? "sport" : v.sports.length ? "multi" : "all";
  if (active) panel.querySelector(`[href="${CSS.escape(active)}"]`)?.focus({ preventScroll: true });
  if (announce > 0) {
    const el = panel.querySelector("[data-announce]");
    if (el) el.textContent = ` · ${announce} new stor${announce === 1 ? "y" : "ies"}`;
  }
}

// Several sports (#/nba+nhl): the all-sports layout limited to those sports, all shown.
function renderMulti(panel, keys) {
  return renderAll(panel, Object.keys(LEAGUES).filter((k) => keys.includes(k) && hasNews(k)), true);
}

// ------------------------------------------------------------------ events

document.addEventListener("circled:view", (e) => {
  news.view = e.detail;
  renderPanel();
  refreshVisible();
});

document.addEventListener("click", (e) => {
  const b = e.target.closest?.("[data-news-expand]");
  if (!b) return;
  news.expanded = true;
  const panel = news.view?.panel;
  const firstNew = groupOrder()[GROUPS_FIRST];
  renderPanel();
  refreshVisible();
  panel?.querySelector(`#ng-${firstNew}`)?.closest(".news-group")?.querySelector("a")?.focus({ preventScroll: true });
});

// Broken or blocked image: fall back to the sport glyph panel underneath.
document.addEventListener("error", (e) => {
  const img = e.target;
  if (img?.tagName === "IMG" && img.closest(".news-thumb")) { img.closest(".news-thumb").classList.add("is-empty"); img.remove(); }
}, true);

// Keep "Updated X ago" and story ages honest without re-rendering cards.
setInterval(() => {
  const v = news.view;
  if (!v || v.panel.hidden) return;
  const el = v.panel.querySelector("[data-updated]");
  if (el) el.textContent = updatedText(visibleLeagues());
}, 30000);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) clearTimeout(liveTimer);
  else refreshVisible();
});

loadSnapshot();
