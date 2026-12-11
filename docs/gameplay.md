# Propillion: gameplay spec (Daily Flight)

The Daily Flight is the **only** mode. Propillion is seven prompts a day and nothing else: no unlimited play, archive, practice, multiplayer or packs.

It's a completely static site. The day's prompts arrive in one JSON file and results live in the player's browser. See [`architecture.md`](architecture.md) for the file format, storage and daily update.

For the Krillion behavior each rule is modeled on, see [`krillion-research.md`](krillion-research.md).

---

## 1. Overview

| | |
| --- | --- |
| Mode name | **Daily Flight** |
| Prompts | 7 per day, the same for every player |
| Time per prompt | 25 s of **burn time**, after a 3 s countdown preview |
| Answers | Free text, one accepted answer per prompt, unlimited retries until burnout |
| Scoring | Tier points (10 / 15 / 30 / 60 / 85 / 100), 0 for a scrub |
| Altitude | 262.5 m per point. 381 points reaches space (100 km), and 700 points is apogee (183.75 km) |
| Attempts | One flight per day, no recycles |
| Source of truth | `daily.json`, which holds the flight number, date, prompts and every accepted answer |
| Reset | Whenever `daily.json` is replaced, planned for 00:00 America/Los_Angeles |
| Flight number | Read from `daily.json`. It goes up by 1 with each new file. |
| Integrity | **Honor code.** The answers are in a public file, and we trust players not to look. |

## 2. Screens and flow

```
 ┌──────────┐   BEGIN    ┌───────────────── round × 7 ─────────────────┐   ┌──────────┐
 │  INTRO   │ ─────────► │ COUNTDOWN → BURN (answering) → REVEAL → CLIMB│ ─►│ RESULTS  │
 │ (pad)    │            └──────────────────────────────────────────────┘   │          │
 └──────────┘                                                              └──────────┘
      ▲  already played today ───────────────────────────────────────────────────┘
```

### 2.1 Intro (on the pad)

- The scene shows the rocket on the pad at the launch site, venting a little LOX vapor.
- Title **PROPILLION**, tagline *propulsion themed krillion*, and "Flight #N · <date>".
- A collapsible **how to play** section:
  - 7 prompts a day.
  - 25 seconds to name one thing.
  - rare answers fly higher, obvious ones barely clear the tower.
  - every point climbs 262.5 m.
- A primary button: **▲ BEGIN COUNTDOWN ▲**.
- If today's flight is already done, go straight to Results. If a flight is in progress, resume it (see §8).
- If `daily.json` can't be loaded, show "today's flight hasn't rolled out yet. check back soon." with a **RETRY** button. Never fall back to an old or made-up set.

### 2.2 Round state machine

Each of the 7 rounds runs through these states:

| State | Duration | What the player sees | Exits to |
| --- | --- | --- | --- |
| `burning` | 25 s | The prompt card appears ("BURN n OF 7", the prompt, the hint "▲ rarer answers fly higher ▲") and the clock starts at once, with an ignition flash. There's no preview: the input is focused straight away and the burn bar drains. The last 5 s tick, and the bar turns amber, then red. | `reveal` on an accepted answer, or `scrub` at 0 s |
| `confirming` | (inside `burning`; the clock keeps running) | Fuzzy match found: "*injecter* corrects to **injector**: submit again to confirm · or edit". | Submitting again → `reveal`. Editing → `burning`. |
| `reveal` | about 2 s | A tier chip with the tier's color block, name and "+60", plus the tier sound. The gem gets the gold treatment. Engine ignition. | `climb` |
| `scrub` | about 1.5 s | Chip reads **SCRUBBED**, with blurb "never left the pad." (if they typed something) or "burnout. the clock beat you to it." (if they didn't). | `climb` (0 m) |
| `climb` | until the player continues, or about 2.5 s automatically | The rocket climbs by `points × 262.5 m`. The altitude counter rolls up, and any altitude markers crossed slide past. The button reads **CLIMB ▲**. | The next round's `burning`, or Results after round 7 |

Notes:

- **The clock never pauses**: not on submit, and not in `confirming`. (Answers are checked locally, so there's no network wait.) If time runs out while confirming, it's a scrub.
- **Enter key** submits. An empty or whitespace-only submit does nothing (no rejection message).
- **Fewer than 2 characters** after normalization does nothing.
- There's no skip button, matching Krillion. The only way past a prompt is an accepted answer or burnout.

### 2.3 Results

See §6.

## 3. Answer validation

Validation runs entirely in the browser against the answer sets in `daily.json`. There's no server, by design (honor code).

### 3.1 Normalization (applied to both the input and every canonical answer and alias)

1. Unicode NFKD, then strip diacritics (Kármán → karman).
2. Lowercase.
3. Make `&` equivalent to `and`.
4. Strip punctuation except `+` and `*` (so `c*` survives), keeping letters and digits. `N2O4`, `N₂O₄` and `n2o4` all become `n2o4`. Map subscript digits to normal digits.
5. Collapse whitespace and drop leading articles (`the`, `a`, `an`).
6. Optionally drop a trailing plural `s` when the singular is in the set (*valves* → *valve*).

### 3.2 Matching order

1. **Exact match** on a normalized canonical answer or alias → accept.
2. **Pair prompts** (*"Name a hypergolic propellant pair"*): split on `and`, `/`, `,`, `+` or `&`, match each part, and accept if the pair exists in either order.
3. **Fuzzy match**, using Damerau–Levenshtein distance:
   - Length ≤ 4: exact only. Acronyms like `NPT`, `ASI` and `RTD` must be exact.
   - Length 5–8: distance ≤ 1.
   - Length ≥ 9: distance ≤ 2.
   - Take the closest candidate. If two candidates tie and have **different tiers**, reject as ambiguous ("be more specific").
   - With the **Answer corrections** setting on (the default), enter `confirming`. With it off, accept immediately.
4. **Custom rejection rules** (per prompt): a pattern list with tailored messages. *"ammonium perchlorate" → "that's a solid oxidizer. this one's liquids only."* Shown as `<message> try again`.
5. Otherwise → the generic rejection: `"<input>": no ignition. try again`.

### 3.3 Retries

- Unlimited until burnout, with no penalty.
- With the **Clear rejected entries** setting on, the box empties after a rejection. Otherwise the text stays selected so it's easy to edit.
- Rejected entries aren't collected anywhere, since there's no server. Instead, the results screen links to a feedback channel ("think we missed an answer? tell us"), such as a form or team channel, so players can report missing answers by hand.

### 3.4 Aliases share a tier

All aliases of an answer resolve to the canonical answer and its tier. *LOX*, *liquid oxygen* and *O2* are one answer. If two spellings should score differently, they're **separate answers**, never aliases. Example: *pressure-fed* (Vapor) and *blowdown* (Nominal) are separate.

## 4. Scoring and altitude

| Tier | Points | Altitude gained |
| --- | ---: | ---: |
| Vapor | 10 | 2.63 km |
| Overexpanded | 15 | 3.94 km |
| Nominal | 30 | 7.88 km |
| Hot Fire | 60 | 15.75 km |
| Deep Throttle | 85 | 22.31 km |
| One in a Propillion | 100 | 26.25 km |
| Scrub | 0 | 0 |

- **Day score** = the sum of the 7 rounds, from 0 to 700.
- **Altitude** = score × 262.5 m, displayed as `72,188 m` while climbing and `72.19 km` on results.
- **Space** is reached at score ≥ 381 (100,013 m), which plays a one-off **SPACE** stamp as the Kármán line passes, mid-flight if it happens before round 7.
- **Apogee** is reached at a perfect 700 (183.75 km): "apogee. a perfect flight ends here."

Why 262.5 m per point: every answer makes a big, visible climb (even a Vapor answer is 2.6 km, and a gem is 26 km), so the flight feels fast and flashy. Space at 381 is a strong day rather than a near-perfect one, and the run above it (auroras, entry interface, the lowest orbits) gives great days somewhere to go.

### 4.1 Score bands (end-of-flight verdict)

| Score | Band | Altitude | Verdict |
| --- | --- | --- | --- |
| 0–150 | ⬜ Vapor | 0–39.4 km | "Vapor. Plenty of sky left up there." |
| 151–250 | 🟩 Nominal | 39.6–65.6 km | "Nominal. Right on the predicted curve." |
| 251–320 | 🟧 Hot Fire | 65.9–84 km | "Hot fire. Up where shooting stars burn up." |
| 321–380 | 🟪 Deep Throttle | 84.3–99.75 km | "Deep throttle. Knocking on the Kármán line." |
| 381–549 | Space | 100–144.1 km | "Space. You crossed the Kármán line." |
| 550–700 | 🟨 One in a Propillion | 144.4–183.75 km | "One in a propillion. Higher than the auroras. Absurd." |

The Space band is a Propillion-only extra. It sits below the top band because the Kármán line comes at 381 points.

## 5. Daily set composition

There are seven prompts per day, ordered roughly from warm-up to hardest. Rules are in [`question-writing.md`](question-writing.md#composing-a-daily-flight). In short: no two prompts from the same category, at least one hardware prompt, and at most one "fuzzy" (hand-moderated) prompt. Every answer is a common noun, never the proper name of a particular engine, vehicle, person or book (see [common nouns only](question-writing.md#common-nouns-only)).

## 6. Results screen

Top to bottom:

1. **Header:** "PROPILLION", then "Flight #N complete".
2. **Score**, large, with the altitude below (e.g. `345 · 90.56 km`). If space was reached, the SPACE badge.
3. **"FLIGHT LOG · higher = rarer"**: an altitude-tape chart. Each round is a marker at its tier's height on a vertical scale, colored by tier, with scrubs shown on the ground line.
4. **"THE MANIFEST · tap a burn for every answer"**: seven rows, each with the burn number, tier color, prompt, your answer, and the gem with its one-line story.
   - Expanding a row shows the **full accepted-answer list** for that prompt, from the saved copy of the day's file. Answers are grouped by tier, with a filter by tier and A–Z sorting.
5. **"THE TELEMETRY"**: the score-band table with your band highlighted.
6. **Stats** (from browser storage): current streak, best streak, flights flown, average score, best score, and a tier histogram (how many of each tier you've ever landed).
7. **Share:** "COPY RESULT" and "SHARE…" (native share sheet). Comparing scores happens wherever players paste their grids, since there are no leaderboards.
8. **Countdown:** "next flight expected in HH:MM:SS", counting to the planned update time. If that time passes and the file hasn't changed, it reads "next flight is on its way…" and re-checks `daily.json` when the tab regains focus and every few minutes.
9. A small **feedback link:** "think we missed an answer? tell us".

There are no percentiles, histograms of other players, or "N others said this" counts, because those would need a server.

### 6.1 Share text

```
Propillion #12 · 345  ⬜🟩🟧🟪🟥🟨⬛
```

- Format: `Propillion #<flight> · <score>`, two spaces, then one colored square per round in order. No other emojis.
- Squares: ⬜ Vapor · 🟥 Overexpanded · 🟩 Nominal · 🟧 Hot Fire · 🟪 Deep Throttle · 🟨 Gem · ⬛ Scrub.
- With the **Share link** setting on, append two spaces and the URL.
- **No spoilers**: the share text never includes prompts or answers.

## 7. Stats and streaks

- A **streak** counts consecutive flight numbers completed. Playing a flight counts even if every round scrubs.
- Missing a flight resets the current streak, and the best streak is kept. Streaks follow flight numbers, not calendar dates, so a late or skipped file update never breaks anyone's streak.
- Every stat is computed from the saved flight results in browser storage (see [`architecture.md`](architecture.md#browser-storage)). There are no accounts and no cross-device sync. Clearing site data or using a private window loses the history.

## 8. Persistence and integrity

- Save the game state to browser storage after every state change: the flight number, round index, phase, when the clock started, the draft text, any pending correction, and the per-round results.
- **Snapshot the day's file** when a flight starts, and save the full prompt set with it. The rest of the flight and its results screen use the snapshot, so a file update mid-flight changes nothing.
- **A refresh doesn't restart the clock.** When resuming, compute the remaining burn time from the stored start time. If it has expired, record a scrub and move on.
- **The file rolls over before a flight is finished:** suppose a player left mid-flight and comes back after `daily.json` has moved to a new flight number. The old flight is closed out: rounds not yet answered become scrubs, the result is saved (it counts for the streak), and the new flight is offered.
- **One flight per flight number.** Once a flight number has a saved result, the game only shows its results. It never offers to replay it.
- **Honor code, not anti-cheat.** The whole day's answers are readable in `daily.json`, and that's accepted. The one real protection is that **future days' files are never deployed** until their day. The prompt queue lives outside the published site (see [`architecture.md`](architecture.md#daily-update)).

## 9. Settings

| Setting | Default | Effect |
| --- | --- | --- |
| Sound | on | Mute toggle on the stage too |
| Answer corrections | on | Fuzzy matches need a confirming second submit |
| Clear rejected entries | off | Empty the input after a rejection |
| Share link | off | Append the URL to shared results |
| Low-power mode | off | No particles or parallax, and simpler animations (also follows `prefers-reduced-motion`) |
| Colorblind mode | off | Tier chips show the name and a shape glyph, not just color. The palette switches to a CVD-safe set. |
| Units | metric | *Optional:* show feet (1 pt = 492 ft) |

## 10. Accessibility

- All gameplay is keyboard-operable, and focus moves to the input when a burn starts.
- The prompt, reveal and remaining time are announced through an `aria-live="polite"` region, with an assertive announcement at 5 s left.
- Tiers are shown by color, with the tier name beside the color wherever there's room. Colorblind mode adds a shape glyph inside every color block. The share grid is color only, by design.
- Minimum text contrast is 4.5:1 against the scene. A scrim sits behind the prompt card when the sky is bright (ground level).

## 11. Not part of Propillion

These are deliberately excluded. They're not deferred.

- Any way to play beyond the day's 7 prompts: unlimited mode, archive or replay of past flights, practice rounds, themed packs, or a rapid mode.
- Multiplayer, friends, leaderboards, percentiles and accounts.
- Any server, database, analytics backend or server-side validation.
- Ads, purchases and cosmetic unlocks.
