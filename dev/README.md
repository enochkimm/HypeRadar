# Dev notes for the scheduled redesign runs

- `sample-hype.json.gz`: a real data snapshot (Nov 30 2026). The cloud sandbox can't reach ESPN/Wikipedia/Google News,
  so for local work: `gunzip -c dev/sample-hype.json.gz > site/data/hype.json` (gitignored) and serve `site/`.
- `shot.py`: Playwright screenshot helper. Google Fonts/ESPN are blocked in the sandbox, so it serves fonts from local
  fontsource packages (`npm pack @fontsource-variable/archivo @fontsource/big-shoulders-display` into /home/claude/fonts
  and extract; adjust paths/fonts if the design system changes typefaces) and aborts ESPN requests.
  Usage: `python3 -m http.server -d site 8765 &` then `python3 dev/shot.py http://localhost:8765/ out.png 1400 900 [--full] [click:SEL] [eval:JS]`.
- Real data in CI: GitHub Actions runners can reach every source. Artifacts can't be downloaded from the sandbox, but
  job logs can (`gh api repos/enochkimm/HypeRadar/actions/jobs/<job_id>/logs`). To inspect fresh data from a branch
  build, temporarily add a step that prints `gzip -9c site/data/hype.json | base64 -w 3000` between markers, decode it,
  then remove that step before merging.
- GitHub access from the sandbox: `gh api` REST works (no GraphQL, no repo-settings endpoints). Open PRs with
  `gh api repos/enochkimm/HypeRadar/pulls -f title=... -f head=... -f base=main -F body=@file`.
