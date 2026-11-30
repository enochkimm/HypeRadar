# Naming

*Run 1 of the v3 redesign, Nov 30 2026. The owner makes the final call. The working name is set in one place: `BRAND.name` in `site/brand.js`.*

## Why rename

"HypeRadar" says what the site does, but it's a compound of two generic words, reads like a feature rather than a product, and "radar" names the mechanism instead of the feeling. The site is about the games you circle on the calendar, so the name should sound like something a fan would say, be one word, and leave room for the radar to stay the signature visual.

What a good name needs here:

- One word, easy to say out loud, easy to spell after hearing it once.
- Says "this game is worth your time," not "statistics."
- Works across 13 leagues and both sides of the Atlantic, so no American-football-only or soccer-only slang.
- Pairs with the visual identity: rings, the radar, heat.
- No obvious conflict with an existing sports app or big sports brand.

## Brainstorm (14)

| Name | Idea | Conflict check (web search, Nov 30 2026) | Verdict |
| --- | --- | --- | --- |
| **Circled** | The games you circle on the calendar; the radar's rings | No sports app found under this name. Nearest: "Circles" (social app) and Circle (fintech, community software), all other categories | **Shortlist, pick** |
| **Blip** | A dot on the radar | No sports app found. Blip.tv (defunct video site) used it; the word also means "minor glitch" | Shortlist |
| **Tentpole** | The industry word for the biggest event on a schedule | No sports app found | Shortlist |
| **Five Alarm** | Hype as heat, matching the heat ramp | No sports app found; two words, chili and fire-service associations | Shortlist |
| **Must-See** | Plain promise | "Must See Tourney" app exists; NBC's "Must See TV" slogan | Shortlist (weak) |
| Heat Check | Basketball slang for a hot streak | "Heat Check: Live Stat Tracker" app exists | Out |
| Sweep | Radar sweep, and winning a series | "Sweep DFS" fantasy app exists | Out |
| Marquee | The headline game | Marquee Sports Network (Cubs TV) | Out |
| Slate | A day's games | Slate magazine; very generic in betting | Out |
| Gametime | When it's on | Gametime ticketing app | Out |
| Primetime | Big-game slot | Deion Sanders' nickname, many products | Out |
| Decibel | How loud the buzz is | "Decibel Match" app and many sound meters | Out |
| Big Time | Big games | "Big Time Sports" app exists | Out |
| Kickoff / Tipoff | Start of a game | Sport-specific and widely used | Out |

The search was a quick screen for obvious collisions (app stores, well-known brands), not a trademark search. Before committing, the owner should run a USPTO/EUIPO search and check domain and handle availability.

## Ranked shortlist

1. **Circled** (pick). Fans say "I've got that one circled." It's a verb people already use for exactly this, it's one word, and it ties straight to the visual system: the radar is rings, and the mark is a pen circle around a scorebug-yellow blip. Works for every sport.
2. **Tentpole**. Precise and ownable: in TV, the tentpole is the event the whole schedule is built around. Less warm than Circled, and some fans won't know the term.
3. **Blip**. Short, friendly, and keeps the radar story, but "blip" also means something small and unimportant, the opposite of hype.
4. **Five Alarm**. Matches the heat ramp ("this one's five-alarm") and is fun to say, but it's two words and leans on fire and chili imagery.
5. **Must-See**. Instantly clear, but generic and close to an old network slogan, so it's hard to own.

## Working name: Circled

- Tagline: **The games worth circling.**
- Mark: the cobalt tile with a white pen-drawn circle, open at the top right, where a scorebug-yellow blip sits on the ring. A faint inner ring keeps the radar. The SVG is inline in `site/design.html` (nav). Run 2 can promote it to `favicon.svg`.
- In copy, "Circled" is a proper noun: "Circled ranks every game…". Avoid puns in UI text ("circle back") beyond the tagline.
- Domains and handles were not checked from this sandbox. `circled.app`, `getcircled.com` and `circled.games` are the obvious ones to look up.

## How to change it

Set `BRAND.name` (and `BRAND.tagline`) in `site/brand.js`. Every element marked `data-brand` / `data-brand-tagline` updates, including the style guide. Run 2 will mark up the main site's wordmark, `<title>`, footer and meta tags with the same attributes, so the switch stays one line. The GitHub repo keeps the name HypeRadar until the owner decides.
