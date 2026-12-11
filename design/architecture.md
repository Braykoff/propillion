# Propillion: architecture

Propillion is a **completely static site**: a handful of HTML, CSS, JS and image files plus **one data file, `daily.json`**, which is replaced once a day. There's no server, database, accounts or analytics. Each player's results live in their own browser storage.

```
              once a day                          every visit
 ┌────────────────────┐  replace    ┌──────────────────────────────┐   fetch    ┌──────────────────────┐
 │ prompt queue       │ ──────────► │ static host                  │ ─────────► │ player's browser     │
 │ (NOT deployed)     │ daily.json  │  index.html, assets/…        │            │  game runs locally   │
 │ one file per day   │             │  daily.json  ← today only    │            │  results → storage   │
 └────────────────────┘             └──────────────────────────────┘            └──────────────────────┘
```

---

## Honor code

`daily.json` contains today's prompts **and every accepted answer with its tier**, so anyone who opens the file can see them. That's a deliberate trade-off for a team game with no server: **Propillion runs on the honor code.**

- The results page says so: *"honor code: the answers are out there. don't look. fly clean."*
- Don't bother obfuscating the file. It would only stop honest people from fixing typos.
- What's actually protected: **only today's file is ever published.** Future days stay in the prompt queue, which never goes on the static host. Nobody can see tomorrow's prompts, honestly or otherwise.

## Site contents

| Path | What it is |
| --- | --- |
| `index.html` | The game (a single page) |
| `assets/` | Scripts, styles, fonts, sprites, scene art |
| `daily.json` | **Today's flight**: flight number, date, the 7 prompts, all accepted answers. Replaced daily. |

The host is **GitHub Pages**, serving the repo's `docs/` folder from `main` (a `.nojekyll` file turns off Jekyll). The site is served from a subpath (`/propillion/`), so every path in it is relative.

## `daily.json`

### Shape

```json
{
  "format": 1,
  "flight": 12,
  "date": "2026-12-21",
  "next_expected": "2026-12-22T00:00:00-08:00",
  "prompts": [
    {
      "id": "C1-injector-element",
      "text": "Name a type of injector element.",
      "category": "injectors",
      "kind": "single",
      "answers": [
        { "answer": "impinging", "tier": "vapor" },
        { "answer": "showerhead", "tier": "vapor" },
        { "answer": "pintle", "tier": "overexpanded" },
        { "answer": "unlike doublet", "tier": "nominal", "aliases": ["unlike impinging doublet"] },
        { "answer": "like doublet", "tier": "nominal", "aliases": ["like-on-like", "like on like doublet"] },
        { "answer": "triplet", "tier": "hotfire" },
        { "answer": "splash plate", "tier": "deepthrottle" },
        { "answer": "platelet", "tier": "gem",
          "story": "stacks of thin photo-etched plates, bonded together to form thousands of tiny passages." }
      ],
      "rejections": [
        { "match": ["orifice", "drilled hole", "hole"], "message": "every element has orifices. which pattern?" }
      ]
    },
    {
      "id": "A5-hypergolic-pair",
      "text": "Name a hypergolic propellant pair (fuel + oxidizer).",
      "category": "propellants",
      "kind": "pair",
      "answers": [
        { "answer": ["hydrazine", "nitrogen tetroxide"], "tier": "vapor",
          "aliases": [["n2h4"], ["nto", "n2o4", "dinitrogen tetroxide"]] },
        { "answer": ["liquid fluorine", "liquid hydrogen"], "tier": "gem",
          "aliases": [["fluorine", "lf2", "f2"], ["hydrogen", "lh2"]],
          "story": "fluorine is so reactive that it lights hydrogen on contact, and both are cryogenic." }
      ],
      "rejections": [
        { "match": ["lox ethanol", "lox and ethanol", "liquid oxygen and ethanol"],
          "message": "not hypergolic: it needs an igniter." }
      ]
    }
  ]
}
```

*(The example is shortened: a real file has 7 prompts with full answer lists.)*

### Fields

| Field | Type | Meaning |
| --- | --- | --- |
| `format` | integer | Schema version. It's `1` for now, and the client refuses formats it doesn't know. |
| `flight` | integer | The flight number. It goes up by exactly 1 each new day and is **the identity of a day**: storage, streaks and the share text all key on it. |
| `date` | `YYYY-MM-DD` | The display date for the flight ("Flight #12 · Dec 21"). Display only. |
| `next_expected` | ISO-8601 time | When the next file is planned. It drives the results-screen countdown. Optional. |
| `prompts` | array | **Exactly 7**, in play order |
| `prompts[].id` | string | A stable ID from the prompt queue (e.g., `C1-injector-element`) |
| `prompts[].text` | string | The prompt exactly as shown |
| `prompts[].category` | string | One of the categories in [`question-writing.md`](question-writing.md#composing-a-daily-flight). It's used for checks, not shown. |
| `prompts[].kind` | `"single"` or `"pair"` | Pair prompts take two-part answers (see [gameplay §3.2](gameplay.md#32-matching-order)). |
| `answers[].answer` | string, or `[string, string]` for pairs | The canonical answer, as displayed on the results screen |
| `answers[].tier` | `vapor` · `overexpanded` · `nominal` · `hotfire` · `deepthrottle` · `gem` | The rarity tier |
| `answers[].aliases` | string array, or a pair of arrays for pairs | Alternate spellings, abbreviations and formulas. They share the answer's tier. |
| `answers[].story` | string | **Required on the gem and only on the gem.** It's shown when someone lands it and on the results screen. |
| `rejections[]` | array, optional | Near-miss inputs (`match`, compared after normalization) with a tailored `message` |

### Rules a file must pass before it's published

- [ ] `format` is known, and `flight` is the previous file's `flight + 1`.
- [ ] Exactly 7 prompts with unique `id`s, and no two from the same category.
- [ ] Every prompt has **exactly one** `gem`, the gem has a `story`, and nothing else does.
- [ ] Every tier value is one of the six IDs.
- [ ] After [normalization](gameplay.md#31-normalization-applied-to-both-the-input-and-every-canonical-answer-and-alias), no two answers or aliases in a prompt collide, and no `rejections.match` entry equals an accepted answer.
- [ ] No fuzzy-match ambiguity: two answers with **different tiers** must not be within the fuzzy distance of each other. Rename one or add a disambiguating alias.
- [ ] Every answer is a common noun ([common nouns only](question-writing.md#common-nouns-only)).
- [ ] The file is valid JSON and UTF-8.

These checks should be a script that runs before every update. Writing that script is part of the build, not of this spec.

## Daily update

1. **Prompt queue:** upcoming days are prepared ahead of time as one file per flight (e.g., `queue/0013.json`, with the same shape as `daily.json`), reviewed under the [two-person rule](question-writing.md#review-checklist-two-person-rule). **The queue is never deployed.** Keep it in a private repo, a folder excluded from the build, or a shared drive.
2. **Roll-out**, once a day, at the planned time (00:00 America/Los_Angeles):
   - Copy the next queue file to `daily.json`.
   - Run the checks above.
   - Commit and push `docs/daily.json`. GitHub Pages redeploys on its own.

   This can be manual (someone runs `tools/rollout.py`, commits and pushes) or a scheduled job (a GitHub Actions cron that does the same). If a roll-out is late, nothing breaks: players see yesterday's flight (already played) and the "next flight is on its way…" countdown.
3. **Fixing a live day:** if a valid answer is missing, add it to `daily.json` and redeploy the same `flight` number. Players who haven't started yet get the fix. Players already mid-flight or finished keep their snapshot, and the day isn't re-scored.

### Caching

- GitHub Pages sends `Cache-Control: max-age=600` on everything and doesn't let you change it. The client fetches `daily.json` with `cache: "no-store"`, which skips the browser cache, but the CDN can still serve the old file for up to about 10 minutes after a push. Push the roll-out a little before the planned time if that matters.
- Because the flight number in the file (not the clock) identifies the day, a late file only delays the new flight. It never breaks a streak.

## Client load sequence

1. Load the page, then read browser storage.
2. Fetch `daily.json` (no-store). On failure, use the "hasn't rolled out yet / RETRY" state. If the format is unknown, show "please refresh: propillion was updated."
3. Compare the file's `flight` with storage:
   - There's a **saved result** for this flight: show Results.
   - There's an **in-progress flight with the same number**: resume it from its snapshot.
   - There's an **in-progress flight with an older number**: close it out (unanswered rounds become scrubs), save it, then show the intro for the new flight.
   - Otherwise: show the intro for the new flight.
4. On **BEGIN**, snapshot the file into the in-progress record and start round 1.

## Browser storage

Use `localStorage` under a versioned prefix. It's small, synchronous, and plenty for years of daily results (about 1–2 KB per flight including the snapshot). Call `navigator.storage.persist()` once, when it's available, to ask the browser not to evict the data.

| Key | Contents |
| --- | --- |
| `propillion:v1:current` | The in-progress flight: the `flight`, a **snapshot of that day's file**, the round index, the phase, when the clock started, the draft text, any pending correction, and the results so far. It's removed when the flight finishes. |
| `propillion:v1:flights` | A map from flight number to **completed result**: the date, per-round `{promptId, prompt text, answer typed, matched answer, tier, points}`, the total, and the finish time. It keeps the day's snapshot so the results screen can show every answer for that day, but only for the **most recent** flight (older entries keep just the player's own rounds to save space). |
| `propillion:v1:settings` | Sound, answer corrections, clear rejected entries, share link, low-power mode, colorblind mode, units |

- **Stats are computed** from `flights` (streaks, average, best, tier histogram) rather than stored separately, so they can't drift out of sync.
- **No cross-device sync, and no recovery.** Clearing site data, private browsing, or switching browsers or devices starts a fresh history. The settings screen should say so.
- *Optional:* "export / import my history" in settings, as a JSON download and upload. It stays fully static.
- **Only the current flight is playable.** Storage holds past results for stats and the results screen, but there's no UI to replay a past flight, and the site never hosts past days' files.

## Failure modes

| Situation | What happens |
| --- | --- |
| `daily.json` is missing or the network is down | "today's flight hasn't rolled out yet. check back soon." with **RETRY**. Results from earlier flights still show. |
| The file hasn't been updated yet today | The player sees the previous flight. If they've already played it, they get Results and "next flight is on its way…". |
| The file changes mid-flight | Nothing changes for that player: they finish on their snapshot. |
| A fix is published for today | New players get the fix, and existing results stand. |
| The player's clock or timezone is wrong | Doesn't matter: the day is defined by `flight` in the file, not the device clock. (The burn timer uses the clock only for elapsed time.) |
| Storage is full or blocked (some private modes) | The game is still playable for the session. Show "your results won't be saved in this browser." |
| The player edits storage to fake a score | Honor code. The only person affected is the player, since there are no leaderboards. |
