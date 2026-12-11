# Propillion

**A daily liquid-rocket-propulsion trivia game where rare answers fly you higher.**

Propillion is a rocket-themed take on the *rarity trivia* format popularized by [Krillion](https://krillion.io). Krillion is a daily web game in which a krill dives toward the ocean floor, and the more obscure your answer, the deeper it sinks. Propillion keeps that core loop and flips the direction. A liquid rocket climbs from the launch pad toward the Kármán line, and the rarer your answer, the higher it flies.

The prompts are about **liquid rocket engines and the work around them**: propellants and cryogenics, pressure-fed feed systems, injectors, chambers and nozzles, plumbing and P&IDs, ground support equipment, instrumentation and DAQ, test operations, safety, fabrication, and the physics underneath. Every prompt asks for *kinds* of things (a type of valve, a part of an engine, an injector element), never proper names of particular engines, rockets or people. The audience is a university liquid-rocketry team: brand-new members and veterans playing the same seven prompts. The questions draw on the *kinds of things such a team does*, never on one team's internal details. (Berkeley STAR's LE4 program is the reference point. See [`design/question-writing.md`](design/question-writing.md#star-relevance-policy).)

> **Status:** first playable build. The Daily Flight runs end to end as a static site: intro, 7 timed prompts, answer matching with typo corrections, scoring, the launch-to-space scene, results, stats and sharing.
>
> **Scope:** the Daily Flight, 7 prompts a day, is the *entire* game. There's no unlimited mode, archive or replay, multiplayer, packs, accounts or leaderboards.

## Run it locally

```sh
python3 tools/serve.py          # http://localhost:8000/  (serves docs/, caching off)
```

No build step and no dependencies: plain HTML, CSS and JS modules, with fonts and art bundled. To reset your local progress, clear the site data for `localhost:8000` (or run `localStorage.clear()` in the browser console).

## Project layout

| Path | What it is |
| --- | --- |
| `docs/` | **The static site, served by GitHub Pages.** Everything the browser needs, and nothing else. (It's named `docs/` because that's the folder GitHub Pages can serve from.) |
| `docs/index.html` | The page: HUD, intro, play, results, help and settings dialogs |
| `docs/daily.json` | Today's flight (replaced daily; see below) |
| `docs/assets/js/` | `main.js` (game flow), `match.js` (normalization and fuzzy matching), `scene.js` (canvas sky, rocket, altitude ladder), `sprites.js` (pixel art), `audio.js` (synthesized sounds), `storage.js` (localStorage), `tiers.js` (tiers, bands, timings), `config.js` (feedback link and data URL) |
| `docs/assets/css/style.css` | All styles |
| `docs/assets/fonts/` | Silkscreen and IBM Plex Mono (SIL OFL, licenses included) |
| `docs/.nojekyll` | Tells GitHub Pages to serve the files as-is, without Jekyll |
| `queue/NNNN.json` | **Private** prompt queue, one file per flight. Never deployed. |
| `tools/validate.py` | Checks a day file against every rule in [`design/architecture.md`](design/architecture.md#rules-a-file-must-pass-before-its-published) |
| `tools/rollout.py` | Validates the next queue file and copies it to `docs/daily.json` |
| `tools/serve.py` | The local dev server |
| `design/` | The design docs (below). Not part of the site. |

## Hosting (GitHub Pages)

The site is the `docs/` folder on `main`, served by GitHub Pages with no build step and no GitHub Action. To turn it on once: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main`, folder: `/docs` → Save.** The game then lives at `https://<user>.github.io/propillion/`. Every push to `main` that changes `docs/` redeploys it.

All paths in the site are relative, so it works under the `/propillion/` subpath. GitHub Pages caches files for about 10 minutes and that can't be configured. The game fetches `daily.json` with `no-store`, but a new day can still take up to about 10 minutes to reach everyone after the push.

## The daily routine

```sh
python3 tools/validate.py queue/0002.json    # check a queued day any time
python3 tools/rollout.py                     # at 00:00 PT: next queue file -> docs/daily.json
git add docs/daily.json && git commit -m "Flight N" && git push   # Pages redeploys in a minute or two
```

`rollout.py` refuses to publish a file that fails validation, for example one with two gems, a missing story, a skipped flight number, or two answers in different tiers that are one typo apart. To write a new day, copy `queue/0001.json`, follow [`design/question-writing.md`](design/question-writing.md), and run the validator.

---

## The game in 30 seconds

- **7 prompts a day**, the same for everyone. Each is a category: *"Name an oxidizer that has been used in a liquid rocket engine."*
- **25 seconds of burn time** per prompt to type **one** answer (free text, no multiple choice).
- Every accepted answer has a **rarity tier**. Obvious answers barely count. Obscure-but-correct answers score big:

  | Tier | Points | Color | Means |
  | --- | ---: | :---: | --- |
  | Vapor | 10 | ⬜ | The answer everyone blurts out. |
  | Overexpanded | 15 | 🟥 | Too clever by half: the famous "obscure" pick that everyone reaches for. |
  | Nominal | 30 | 🟩 | Solid, right on the predicted curve. |
  | Hot Fire | 60 | 🟧 | Genuinely uncommon. Burned all the way. |
  | Deep Throttle | 85 | 🟪 | True obscurity. Few throttle this deep. |
  | **One in a Propillion** | 100 | 🟨 | The designated gem for that prompt. |
  | *Scrub* | 0 | ⬛ | No accepted answer before burnout. |

- Each point lifts the rocket **262.5 m**. **381 points crosses the Kármán line (100 km)**, and a perfect 700 reaches apogee at 183.75 km.
- One flight per day, with no recycles. At the end you get your altitude, a flight log, every answer you could have given, and a grid of colored squares to share:

  ```
  Propillion #12 · 345  ⬜🟩🟧🟪🟥🟨⬛
  ```

---

## How it's built

- **Completely static site.** HTML, CSS, JS and art served from any static host. There's no server, database, accounts or analytics.
- **One data file, `daily.json`, replaced once a day.** It holds the flight number, the 7 prompts, and every accepted answer with its tier. The game checks answers in the browser.
- **Results live in browser storage** (`localStorage`): the in-progress flight, completed results, streaks, stats and settings. There's no cross-device sync.
- **Honor code.** Anyone can open `daily.json` and read the answers. We trust players not to. Only *today's* file is ever published, and the queue of future days is never deployed.
- **Only today's flight is playable.** Once you've flown it, you see your results until the next file rolls out.

Details: [`design/architecture.md`](design/architecture.md).

---

## Documents

| Doc | What's in it |
| --- | --- |
| [`design/krillion-research.md`](design/krillion-research.md) | What Krillion actually is and does: the loop, timer, tiers and points, answer matching, how rarity is decided, the results screen, share format, visual and sound style, and UI copy. Includes sources, and what was verified versus inferred. |
| [`design/architecture.md`](design/architecture.md) | The static build: the `daily.json` format and its pre-publish checks, the daily roll-out and caching, the client load sequence, browser-storage keys, the honor code, and failure modes. |
| [`design/gameplay.md`](design/gameplay.md) | The Propillion game spec: the Daily Flight loop, the round state machine, answer validation and corrections, scoring and altitude, score bands, the results screen, stats, sharing, persistence, settings, and what's deliberately not included. |
| [`design/style-guide.md`](design/style-guide.md) | Look, sound and voice: palette, type, the launch-to-space scene, altitude markers, tier colors, HUD layout, animation, sound cues, the full UI copy deck, and originality guardrails (how we stay a *genre sibling* of Krillion rather than a reskin). |
| [`design/question-writing.md`](design/question-writing.md) | How to write and tier prompts: prompt types, the "floor and ceiling" rule, answer-set curation, aliases, the tier rubric, choosing the gem, composing a daily set, and the STAR-relevance policy. |
| [`design/sample-prompts.md`](design/sample-prompts.md) | 31 example prompts across 10 categories (all common-noun categories), each with expected answers per tier, aliases, near-misses and validation notes, plus one fully worked sample Daily Flight. |

---

## Design pillars

1. **Everyone can answer; few can answer *well*.** Every prompt has an obvious answer that a first-week member can get (the floor) and a long tail that rewards a senior propulsion lead (the ceiling).
2. **Rarity, not correctness, is the game.** Being right is table stakes. The fun is choosing between the safe 30 and the risky 85 with the clock running.
3. **Liquid-rocket specific and truthful.** Every accepted answer must be defensible with a source. Prompts teach real things, like which materials are LOX-incompatible, what an injector element is, or why helium beats nitrogen as a pressurant.
4. **About the craft, not the club.** Prompts cover what liquid-rocket teams *do*, never one team's internal tags, numbers or people.
5. **Common nouns, not proper nouns.** "Name a type of valve", never "name an engine". The one possible exception is STAR's own engine names, if there are ever enough of them to tier.
6. **Daily, short and shareable.** About 3 minutes a day, one shot, and a spoiler-free grid of colored squares for the group chat.
7. **Our own identity.** Same genre as Krillion, but with original art, copy, tier names, palette and theme (see [originality guardrails](design/style-guide.md#originality-guardrails)).

---

## Open decisions (to settle before building)

- **Daily roll-out.** `tools/rollout.py` does the copy-and-check. Should it run by hand or from a scheduled job (CI cron) at 00:00 America/Los_Angeles? Where does the private `queue/` live (it must not be in the deployed folder)?
- **Units.** Metric is the default, and a feet option is built into Settings. Which should be the default?
- **Feedback channel.** Where does "think we missed an answer? tell us" point: a form, an email address or a team channel? Set it in `docs/assets/js/config.js`. The link stays hidden until it's set.
- **Content pipeline.** Who writes prompts, who verifies them (two-person rule), and how far ahead the queue runs.

Settled: no backend (static site plus browser storage), hosted on GitHub Pages from `docs/`, honor-code answers in `daily.json`, curator-assigned tiers only, and no modes beyond the daily 7.
