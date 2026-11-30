# Dev notes for the scheduled redesign runs

- `sample-hype.json.gz`: a real data snapshot (Nov 30 2026). The cloud sandbox can't reach ESPN/Wikipedia/Google News,
  so for local work: `gunzip -c dev/sample-hype.json.gz > site/data/hype.json` (gitignored) and serve `site/`.
- `sample-news.json.gz`: real ESPN news from the same day (Run 3 CI output, run through today's trimming rules):
  `gunzip -c dev/sample-news.json.gz > site/data/news.json` (gitignored).
- `shot.py`: Playwright screenshot helper. Google Fonts/ESPN are blocked in the sandbox, so it serves fonts from local
  fontsource packages (`npm pack @fontsource-variable/inter @fontsource/big-shoulders-display` into /home/claude/fonts
  and extract each into a folder named after the tarball; adjust paths/fonts if the design system changes typefaces) and aborts ESPN requests.
  Usage: `python3 -m http.server -d site 8765 &` then `python3 dev/shot.py http://localhost:8765/ out.png 1400 900 [--full] [--dpr2] [--motion] [--fake-images] [click:SEL] [eval:JS] [scheme:dark] [scroll:SEL] [wait:MS]`.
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
