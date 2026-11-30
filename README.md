# Circled

**The games worth circling.** Every game in the next two weeks across 13 leagues, ranked by an explainable hype score, with the latest news for every sport.

Live at **https://enochkimm.github.io/HypeRadar/**

![Circled home page: the headline "The games worth circling." beside the radar of upcoming games](docs/screenshots/home.png)

> *Circled* is the working name chosen in the v3 redesign; the shortlist and reasoning are in [docs/NAMING.md](docs/NAMING.md). The repository is still called HypeRadar until the owner decides. The name lives in one place for the site (`BRAND` in [`site/brand.js`](site/brand.js)) and one for the pipeline (`BRAND_NAME` in [`pipeline/config.py`](pipeline/config.py)); a test keeps them in step.

Circled covers the NFL, college football, NBA, WNBA, men's college basketball, NHL, MLB, the Premier League, Champions League, LaLiga, Serie A, MLS and UFC. No API keys and no server: GitHub Actions rebuilds the data every three hours and publishes a static site to GitHub Pages.

## What's on the site

- **The radar.** Every upcoming game on one screen. Each league gets a slice, distance from the centre is how soon the game starts, and bigger, hotter dots are bigger games. Hover or focus a dot for the matchup; click it for the full story. Keyboard: one tab stop, arrow keys move between games hottest-first.
- **The hype score.** 0 to 100 for every game, always shown with its top reasons in plain words ("SEC Championship", "Near coin-flip odds", "Rams searches up 2.3× on Wikipedia"). See [how it works](#how-the-hype-score-works).
- **Sport views.** The sport switcher under the nav opens one sport (`#/nba`, `#/ufc`, …) with its own radar, top pick, news and rundown. Every view is a link you can share; Back works.
- **Per-sport news.** On the home page, "Latest" shows a row of stories for each sport. A sport view has a lead story, a time-ordered "Latest" list and a story grid. Stories that tag a team link to that team's next game. The game sheet shows the latest stories about either team. News refreshes from ESPN in your browser every few minutes while you're looking, and marks stories that are new since your last visit.
- **The rundown.** Ranked by hype or by start time, filtered by time window (24 hours to 14 days), search (team, player, venue or city), "My teams" and "Show finished".
- **Game sheet.** The five-signal breakdown, reasons, TV, betting line, venue, players to watch, news and two weeks of search traffic for both teams.
- **Tune the score.** Sliders or presets (Big stakes, Nail-biters, Best teams, Talk of the town) reweight the five signals; every ranking on the page updates as you drag.
- **My games.** Star a game or follow a team; "My teams" filters to them. Stored only in your browser.
- **Calendar.** "Add to calendar" downloads an `.ics` file with a 30-minute reminder. "Copy link" shares any game.
- **Live scores.** While games are on, scores and status update in your browser straight from ESPN.
- **Telegram digest (optional).** The top five games for the next 48 hours, every morning.
- **Light and dark**, following your device, plus reduced-motion, reduced-transparency and higher-contrast support.

![Circled on a phone in dark mode: home page with the radar, the NFL news view, and a game sheet](docs/screenshots/mobile.png)

## How the hype score works

Each game gets five signals between 0 and 1:

| Signal | What it measures | Where it comes from |
| --- | --- | --- |
| **Stakes** | Postseason, title games, knockout rounds, rivalries, numbered UFC cards, conference games | ESPN game notes, season type, a built-in rivalry list |
| **Quality** | How good both sides are; the weaker side counts extra | Records (shrunk toward .500 early in the season) and AP/coaches rankings |
| **Closeness** | How even the matchup should be | Moneyline implied odds, then the spread, then the records |
| **Spotlight** | National TV, marquee networks, prime time, holidays | ESPN broadcast listings |
| **Buzz** | How much attention it's getting this week | Wikipedia page views for both teams (and spikes in them), plus Google News coverage of the matchup |

The hype score is the weighted average × 100. Default weights are `WEIGHTS` in [`pipeline/config.py`](pipeline/config.py); visitors can change them on the site with **Tune the score**. On the radar and meters, heat runs cool blue below 55, then jumps to yellow, orange at 76 and red at 90.

![The NBA sport view's news section: a lead story with a link to the related game, and a "Latest" list](docs/screenshots/news.png)

## Project layout

```
pipeline/                Python data pipeline (only dependency: requests)
  config.py              leagues, weights, networks, rivalries, brand name
  espn.py                ESPN scoreboard fetch + normalisation
  buzz.py                Wikipedia page views + Google News coverage per matchup
  news.py                per-league ESPN news -> site/data/news.json (headline, short summary, thumbnail, link)
  scoring.py             the hype model
  build.py               runs everything, writes site/data/hype.json (+ news.json)
  notify.py              optional Telegram digest
site/                    the static site published to GitHub Pages (no build step, plain ES modules)
  index.html
  app.js                 state, routing, hero, top pick, rundown, game and tune sheets, live scores
  radar.js               the radar SVG and its tooltip/keyboard
  news.js                news views, the game sheet's stories, live refresh from ESPN
  util.js                shared helpers (escaping, badges, heat colours, time formatting)
  brand.js               BRAND (name, tagline) and LEAGUES (labels, glyphs)
  tokens.css             design tokens (light + dark)
  components.css         components built only from tokens
  styles.css             page layout
  design.html            living style guide
tests/                   pytest: parsing, scoring, news, brand consistency
dev/                     tooling for working on the site (sample data, screenshots, QA, contrast checks)
docs/                    DESIGN.md (design system), NAMING.md (name shortlist), screenshots
.github/workflows/pages.yml   test, build data, deploy: on push, every 3 hours, and on demand
```

## Run it locally

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt
pytest -q

python -m pipeline.build            # writes site/data/hype.json and news.json, prints the top 10
python -m http.server -d site 8000  # open http://localhost:8000
```

Useful flags: `--leagues nfl,nba` to limit leagues; `--no-news`, `--no-wiki` and `--no-feed` (skip the news feed) for a faster run; `python -m pipeline.news` builds only the news feed.

No network access to ESPN? Use the sample data in `dev/` instead (`gunzip -c dev/sample-hype.json.gz > site/data/hype.json`, same for `sample-news`). `site/data/` is gitignored; CI builds it fresh. [`dev/README.md`](dev/README.md) covers the screenshot and QA scripts (`dev/shot.py`, `dev/qa.py`) and the contrast checker (`dev/contrast.py`).

The design system (tokens, components, accessibility rules) is documented in [docs/DESIGN.md](docs/DESIGN.md), and rendered live at `/design.html`.

## Deploying

`.github/workflows/pages.yml` runs tests and builds the data on every push and pull request; on `main` it also deploys to GitHub Pages. It runs every three hours and on demand (Actions → *Refresh hype data & deploy* → **Run workflow**). One-time setup: **Settings → Pages → Source: GitHub Actions**.

GitHub pauses scheduled workflows after 60 days without repository activity. If the data stops updating, re-enable the workflow from the Actions tab or push any commit.

**Renaming the repository** (Settings → General → Repository name) changes the Pages address to match, for example `https://enochkimm.github.io/<new-name>/`. GitHub redirects the old repository URL, but not the old Pages URL. Nothing in the code depends on the repository name.

### Optional: daily Telegram digest

1. Create a bot with [@BotFather](https://t.me/BotFather) and get your chat ID.
2. Add the repository secrets `TELEGRAM_TOKEN` and `TELEGRAM_CHAT_ID` (Settings → Secrets and variables → Actions).

The daily run at 12:41 UTC then sends the top five games for the next 48 hours with a link to the site. Without the secrets, the step is skipped. Secrets live only in GitHub; never commit them.

## Adding a league

Add a `League(...)` entry to `LEAGUES` in `pipeline/config.py` using ESPN's sport and league slugs (the same ones in `site.api.espn.com/apis/site/v2/sports/{sport}/{league}/scoreboard`), add rivalries to `RIVALRIES` under the league's `group`, then give it a label, glyph and colour in `site/brand.js`, `site/tokens.css` (`--lg-<key>` and `--lg-<key>-tint`, checked by `dev/contrast.py`) and the pre-paint name map in `site/index.html` (a test checks it).

## History

- **v3 (Circled)**: Apple-inspired design system, sport views, dark mode, per-sport news (four scheduled redesign runs; notes in [`dev/HANDOFF.md`](dev/HANDOFF.md)).
- **v2 (HypeRadar)**: the static GitHub Pages site with real schedules and the explainable hype score.
- **v1**: the original Streamlit version (Reddit, Mastodon and YouTube scraping plus GPT guesses), preserved on the [`v1-streamlit`](https://github.com/enochkimm/HypeRadar/tree/v1-streamlit) branch.

Data sources: ESPN's public scoreboard and news APIs, the Wikimedia page views API and Google News RSS. News shows only the headline, the source's short summary and thumbnail, and always links to the full story at the source. Circled isn't affiliated with any of them.
