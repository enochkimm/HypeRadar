# Design iterations

An hourly loop (Dec 3 2026, about 1 AM to 3 PM ET) that keeps pushing Circled away from anything that reads as
generated and towards a calm, premium, Apple-like site that feels alive. Each run starts with no memory, so this
folder is the shared state. Read all of it before changing anything.

- `handoff.md`: where the last run left off and what it recommends next. Newest entry first.
- `critique.md`: the latest independent critic report (ranked findings). Overwritten each run; the previous one moves to
  the bottom as a short "last time" list so progress is visible.
- `research.md`: every source studied so far (URL, what it says, what we took from it). Don't re-read a source that is
  already listed; find new ones.

## One run

1. Critic first. A reviewer with fresh eyes (no knowledge of the plans) screenshots the site and writes `critique.md`.
2. Research. New videos, forum threads and essays on what makes sites look generated and what premium sites do instead.
   Log each source in `research.md`.
3. Pick one to three changes that the critique and the research agree on. Build them.
4. Verify: `dev/qa.py`, `dev/acceptance.py`, `pytest`, `node dev/design-system/contrast.mjs`, and looking at the screenshots.
5. Critic gate. A second fresh reviewer compares before and after and says ship, fix or revert.
6. Ship to main (the Pages workflow deploys it), then write `handoff.md`.

## Rules that hold across runs

- Data, scoring and fetching logic stay as they are. This is visual, interaction and copy work.
- Enoch's standing calls: minimal sticky header; sport tabs as plain text; content about 1080px wide; colour only in the
  soft blue main button and the hype heat scale (the dark radar band is the one big contrast moment); SF Pro (Apple's
  stack) with Inter as fallback; the radar is the centrepiece and should feel alive; no league icons or chip clutter.
- Accessibility floor: WCAG AA contrast, visible focus, keyboard paths, everything still works under reduced motion.
- No layout shift, no horizontal overflow, 60fps on a throttled phone.
- Commits are authored by Enoch Kim <enochk0919@gmail.com> with plain messages and no co-author or session lines.
