# Circled

**The games worth circling.** The biggest games coming up, ranked by hype. Live at **https://enochkimm.github.io/HypeRadar/**

> *Circled* is the working name from the v3 redesign (see [docs/NAMING.md](docs/NAMING.md)); the repository is still called HypeRadar. The name is set in one place for the site (`BRAND` in [`site/brand.js`](site/brand.js)) and one for the pipeline (`BRAND_NAME` in [`pipeline/config.py`](pipeline/config.py)).

Circled scans the next two weeks of games across the NFL, NBA, WNBA, NHL, MLB, college football, men's college basketball, the Premier League, Champions League, LaLiga, Serie A, MLS and UFC. It gives every game a hype score from 0 to 100 and tells you why.

- **The radar** puts every upcoming game on one screen. Each league gets a slice, distance from the centre is how soon the game starts, and the hotter the dot, the bigger the game.
- **The rundown** ranks games by hype or by start time. Pick a sport from the switcher (each sport has its own view and link, like `#/nba`), a time window (24 hours to 14 days) or search for a team, player or city.
- **Every score explains itself**, with a five-signal breakdown, plain-English reasons ("SEC Championship", "Near coin-flip odds", "Rams searches up 2.3× on Wikipedia"), the betting line, TV, players to watch, the latest headlines and two weeks of search traffic.
- **Tune the score** to what you care about with sliders or presets (Big stakes, Nail-biters, Best teams, Talk of the town). The rankings update as you drag.
- **My games**: save games and follow teams. Everything is stored in your browser.
- **Add to calendar** downloads an `.ics` file with a 30-minute reminder. **Copy link** shares any game.
- **Live scores** update in your browser while games are on.
- **Optional Telegram digest** sends the top five for the next 48 hours every morning.

No API keys are needed. Nothing runs on a server: GitHub Actions rebuilds the data every three hours and publishes a static site to GitHub Pages.

## How the hype score works

Each game gets five signals between 0 and 1:

| Signal | What it measures | Where it comes from |
| --- | --- | --- |
| **Stakes** | Postseason, title games, knockout rounds, rivalries, numbered UFC cards, conference games | ESPN game notes, season type, a built-in rivalry list |
| **Quality** | How good both sides are; the weaker side counts extra | Records (shrunk toward .500 early in the season) and AP/coaches rankings |
| **Closeness** | How even the matchup should be | Moneyline implied odds, then the spread, then the records |
| **Spotlight** | National TV, marquee networks, prime time, holidays | ESPN broadcast listings |
| **Buzz** | How much people are paying attention this week | Wikipedia page views for both teams (and spikes in them), plus Google News coverage of the matchup |

The hype score is the weighted average × 100. Default weights are in [`pipeline/config.py`](pipeline/config.py) (`WEIGHTS`). Visitors can change them on the site.

## Project layout

```
pipeline/            Python data pipeline (only dependency: requests)
  config.py          leagues, weights, networks, rivalries
  espn.py            ESPN scoreboard fetch + normalisation
  buzz.py            Wikipedia page views + Google News coverage
  news.py            per-league ESPN news feed -> site/data/news.json (headline, short summary, thumbnail, link)
  scoring.py         the hype model
  build.py           orchestrates everything and writes site/data/hype.json (+ news.json)
  notify.py          optional Telegram digest
site/                the static site published to GitHub Pages (no build step)
  index.html, app.js (games, radar, routing), news.js (news views + live refresh), brand.js
  tokens.css, components.css, styles.css, design.html (living style guide), favicon.svg
tests/               pytest suite for parsing and scoring
.github/workflows/pages.yml   refresh every 3 hours, test, build, deploy
```

## Run it locally

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt
pytest -q

python -m pipeline.build            # writes site/data/hype.json and news.json, prints the top 10
python -m pipeline.news             # just the news feed
python -m http.server -d site 8000  # open http://localhost:8000
```

Useful flags: `--leagues nfl,nba` to limit leagues, `--no-news` / `--no-wiki` for a faster run.

## Deploying

The workflow in `.github/workflows/pages.yml` runs on every push to `main`, every three hours, and on demand from the Actions tab (**Run workflow**). In the repo settings, **Pages → Source** must be set to **GitHub Actions**.

GitHub pauses scheduled workflows after 60 days without repository activity. If the data stops updating, re-enable the workflow from the Actions tab or push any commit.

### Optional: daily Telegram digest

1. Create a bot with [@BotFather](https://t.me/BotFather) and get your chat ID.
2. Add repository secrets `TELEGRAM_TOKEN` and `TELEGRAM_CHAT_ID` (Settings → Secrets and variables → Actions).

The daily run at 12:41 UTC then sends the top five games for the next 48 hours. Without the secrets, the step is skipped.

## Adding a league

Add a `League(...)` entry to `LEAGUES` in `pipeline/config.py` using ESPN's sport and league slugs (the same ones in `site.api.espn.com/apis/site/v2/sports/{sport}/{league}/scoreboard`). Add rivalries to `RIVALRIES` under the league's `group`.

## Version 1

The original Streamlit version (Reddit, Mastodon and YouTube scraping plus GPT guesses) is preserved at the [`v1-streamlit`](https://github.com/enochkimm/HypeRadar/tree/v1-streamlit) branch.

Data sources: ESPN's public scoreboard and news APIs, the Wikimedia page views API and Google News RSS. News shows only the headline, the source's short summary and thumbnail, and always links to the full story at the source. Circled isn't affiliated with any of them.
