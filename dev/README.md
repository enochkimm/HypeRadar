# Dev tooling

For working on the site without network access to the data sources (the cloud sandbox the redesign runs used). The
redesign log is in `HANDOFF.md`; the hourly design iterations keep their shared notes in `iterations/`.

- `sample-hype.json.gz`: a real data snapshot (Nov 30 2026). The cloud sandbox can't reach ESPN/Wikipedia/Google News,
  so for local work: `gunzip -c dev/sample-hype.json.gz > site/data/hype.json` (gitignored) and serve `site/`.
- `sample-news.json.gz`: real ESPN news from the same day (Run 3 CI output, run through today's trimming rules), with its
  timestamps shifted 9 hours earlier in Run 4 so they line up with `sample-hype` (both "built" around 01:00 UTC):
  `gunzip -c dev/sample-news.json.gz > site/data/news.json` (gitignored).
- `qa.py`: the full QA pass. `python3 dev/qa.py http://localhost:8765/ OUT_DIR --fake-images` screenshots all sports, NFL,
  NBA, UFC, the game sheet, the tune sheet and the style guide at 1400/820/390 in light and dark, and flags horizontal
  overflow, console errors, layout shift (CLS > 0.1), images without width/height, empty links and unnamed controls.
  The clock is frozen 90 minutes after the sample data was built (pass `--live` for real time). Exit code 1 if anything failed.
- `shot.py`: Playwright screenshot helper. Google Fonts/ESPN are blocked in the sandbox, so it serves fonts from local
  fontsource packages (`npm pack @fontsource-variable/inter @fontsource/instrument-serif` into your font folder (FONT_DIR, default ~/fonts) and untar
  each there; the files are found anywhere under that folder. Adjust if the design system changes typefaces) and aborts ESPN requests.
  Usage: `python3 -m http.server -d site 8765 &` then `python3 dev/shot.py http://localhost:8765/ out.png 1400 900 [--full] [--dpr2] [--motion] [--fake-images] [click:SEL] [eval:JS] [--freeze=ISO] [scheme:dark] [scroll:SEL] [wait:MS]`.
  `--freeze=2026-11-30T02:35:00Z` fixes the clock so "Updated…" text and countdowns match the sample data.
  ESPN images are blocked here: `--fake-images` serves a stand-in gradient "photo" per image URL so news layouts can be judged
  with pictures; without it they abort and you see the glyph placeholders (also worth a look).
  It emulates reduced motion unless you pass `--motion` (then add `wait:2500` so the radar intro finishes). Routes work in the URL: `http://localhost:8765/#/nba`, `#/nba/g/<gameId>`.
- Real data in CI: GitHub Actions runners can reach every source. Artifacts can't be downloaded from the sandbox, but
  job logs can (`gh api repos/enochkimm/HypeRadar/actions/jobs/<job_id>/logs`). To inspect fresh data from a branch
  build, temporarily add a step that prints `gzip -9c site/data/hype.json | base64 -w 3000` between markers, decode it,
  then remove that step before merging. Decode: `awk '/^[^ ]+ -----BEGIN-----$/{f=1;next}/^[^ ]+ -----END-----$/{f=0}f' log.txt | cut -d' ' -f2- | tr -d '\n\r ' | base64 -d | gunzip`
  (the echo commands also appear in the log, so anchor the markers to whole lines as above). Run 3 did this for news.json and removed the step.
- GitHub access from the sandbox: `gh api` REST works (no GraphQL, no repo-settings endpoints). Open PRs with
  `gh api repos/enochkimm/HypeRadar/pulls -f title=... -f head=... -f base=main -F body=@file`.
