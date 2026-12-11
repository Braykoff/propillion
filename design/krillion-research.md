# Krillion: research notes

What Krillion is, how its main daily mode plays, and how it looks and sounds. These notes are the reference for Propillion's design. Only the **Daily Dive** is covered in depth. Other modes are listed at the end for context.

**How this was gathered (2026-12-09):**

- The official site, [krillion.io](https://krillion.io), including its [FAQ](https://krillion.io/faq) and [packs](https://krillion.io/packs) pages.
- The site's own public page scripts and stylesheets, read for UI text, tier definitions, colors, fonts, the share format and the depth markers. Facts sourced this way are marked **(site)**.
- Third-party guides: [aiidelist](https://aiidelist.com/blog/krillion-game-guide-how-to-play-rare-answers), [MobileSyrup](https://mobilesyrup.com/2026/11/30/trivia-game-krillion-dive-deep-rare-answers), [TechWiser](https://techwiser.com/krillion-answers-today/) and [Beebom](https://beebom.com/puzzle/krillion/).
- **No screenshots:** the browser extension wasn't connected for this session, so the in-round screen layout below is reconstructed from the page markup and the guides, not from a capture. A good next step is to play one dive and save screenshots of the intro, a round, an answer reveal and the results screen into `design/reference/`.

---

## 1. The pitch

> "Seven prompts a day, same for everyone. Rare answers sink you deeper. Obvious ones barely count. One in a krillion." (site meta description)

- A free, browser-based daily trivia game. It works on desktop and mobile and needs no account.
- It was made by one developer under the pseudonym "kp" ("is krillion developed by a team? No, just me," per the FAQ).
- It launched mid-2026. The site's day-1 date is 2026-07-16, and Dive #147 fell on 2026-12-09.
- Its theme is a krill or submarine diving into the ocean. Score is shown as **depth in meters**.

## 2. Core loop (Daily Dive)

The in-game "how to play" text **(site)**, verbatim:

> - 7 prompts a day. same for everyone.
> - 25 seconds to name one thing.
> - rare answers score big. obvious ones float.
> - the pick that feels clever? the school thought of it too.
> - every point sinks you 10 metres. 700 is the trench.
> - one dive per day. no second chances.
>
> ▼ BEGIN DESCENT ▼

| Mechanic | Detail |
| --- | --- |
| Prompts | 7 per day, the same for everyone. They reset daily on the America/New_York calendar day **(site)**. |
| Timer | 25 s per prompt, which all sources agree on. A short **preview** comes first: the prompt shows with "descending · the clock starts in…" before the clock starts **(site)**. |
| Input | A free-text box ("type one answer…") with a submit button labeled **DIVE** **(site)**. There's no multiple choice. |
| Answers per prompt | One. The first accepted answer ends the round. |
| Retries | Rejected answers can be retried until time runs out, with no penalty. A rejection shows `"<answer>": no echo. try again` **(site)**. |
| Spelling | Fuzzy matching with an alias list. A near-match shows "*X* corrects to *Y*", then "submit again to confirm · or edit" **(site)**. A setting, "Answer corrections", controls this. When it's off, corrections are accepted immediately. |
| Per-prompt rejection reasons | Some prompts give a custom reason instead of the generic one, followed by "Try again." **(site)** |
| Timeout / wrong | 0 points. There are no lives and no negative scoring. The miss chip reads "NOTHING LANDED". Its blurb is "never made it onto the reef." if you typed something, or "the clock beat you to it." if you didn't **(site)**. |
| One shot | Your state is saved locally, so refreshing doesn't reset the clock. If midnight passes while a dive is open, it can't score ("midnight passed / A fresh dive went live while this tab sat open, so this one can no longer score. / DIVE INTO TODAY") **(site)**. |

## 3. Tiers and scoring

Tier definitions **(site)**:

| Tier | Points | Share emoji | Blurb (verbatim) | Color |
| --- | ---: | :---: | --- | --- |
| Plankton | 10 | 🫧 | "The answer everyone blurts out." | `#8fa3c4` grey-blue |
| Too Clever | 15 | 🤡 | "A famously "obscure" pick. Everyone reaches for it." | `#ff9f43` orange |
| Schooler | 30 | 🐟 | "Solid — swims with the school." | `#4de3ff` cyan |
| Rare | 60 | 🦑 | "Genuinely uncommon. Nice pull." | `#ff5252` red |
| Deep Cut | 85 | 🏮 | "True obscurity. Few go this deep." | `#9d7bff` violet |
| One in a Krillion | 100 | 🌟 | "The designated gem. Trench floor." | `#ffd166` gold |
| *(miss)* | 0 | ⬛ | — | `#3d4f6e` slate |

- **Depth = 10 m per point.** The maximum is 7 × 100 = 700 points, or 7,000 m ("the trench floor").
- **Too Clever** is a real tier, not a penalty. The FAQ describes it as "The go-to 'obscure' pick that isn't actually that obscure." It's worth *more* than Plankton but much less than its obscurity "feels" like it should be.
- **One in a Krillion is hand-picked, one per prompt.** From the FAQ: past a certain depth rarity is hard to separate, so the gem is chosen partly for "fun factor: the answer that's most satisfying to land on". It "should be something at least a few of you actually get."
- **Score bands (end-of-dive verdict)** **(site)**:

  | Total | Band | Verdict |
  | --- | --- | --- |
  | 0–150 | Plankton | "Plenty of ocean left down there." |
  | 151–250 | Schooler | "Swimming with the school." |
  | 251–350 | Rare | "Below the thermocline. Nice." |
  | 351–449 | Deep cut | "Seriously deep dive." |
  | 450+ | One in a krillion | "Trench dweller. Absurd." |

- Strategy writing in the guides centers on the risk tradeoff. aiidelist's example: a Deep Cut (85) beats a safe Rare (60) only if you're more than about 71% sure it's on the list.

## 4. Answer sets and rarity (from the FAQ)

- **Curation:** "By aggregating datasets (dictionaries, wiki pages, encyclopedias, whatever sources the question calls for), then merging and cleaning the result into one answer set." Some prompts have *thousands* of accepted answers.
- **Rarity:** "Depends on the question." Some prompts are scored mechanically against a "familiarity database of how often a word or name actually turns up in what people read and write". Others get "a combination of LLM assistance and a manual pass."
- **Missing answers happen:** "why was my answer not listed? Because I didn't find it, sorry."
- **Generous autocorrect:** aliases are matched too, so near-misses can collide. The FAQ's example is "sea monkey" matching "sea donkey", an alias of a fish.
- The results screen sorts answers by real data such as player counts, ratings, vote counts and familiarity scores **(site)**. So rarity is curated up front, and player pick data is collected and shown afterward.

## 5. Prompt style (observed)

Prompts are short, imperative and lowercase-friendly: *"Name a …"*. Real examples from Dive #147 (via TechWiser) and the guides:

| Pattern | Example | What it shows |
| --- | --- | --- |
| Open category | "Name a watch brand" / "Name a car model" | A huge answer space with an obvious head (Rolex) and a long tail (gem: *Tikker*). |
| Category with a qualifier | "Name a current or former member of a band or music group with 1M+ monthly listeners on Spotify" | A threshold makes the set checkable. Gem: *Jason Everman*. |
| Pair / relationship | "Name two countries that share a land border (like USA, Mexico)" | A two-part answer with an inline example. Gem: *Botswana and Zambia* (a ~135 m border). |
| Time-bounded | "Name an actor who played a protagonist in a movie released in theaters in 2026" | A recency anchor. |
| Category with an exclusion | "Name a style of shirt, pants, or shorts (fabric alone doesn't count)" | A parenthetical rules out a lazy answer class. Gem: *Jackie Howe*. |
| Spelling constraint | "Name a country ending in -ia" (India, Australia score low; North Macedonia, Czechia score high) | A form constraint over a closed set. |
| Domain-wide | "Name a player who's played in a men's or women's FIFA World Cup" | A huge set with a story-rich gem (*Héctor Castro*). |

Gems usually carry a **story** (a one-armed World Cup scorer, a sheep-shearer's singlet), which makes them satisfying to reveal.

## 6. Results screen (Daily Dive)

Reconstructed from the page scripts **(site)** and the guides:

1. **Header:** "KRILLION", then "Dive #147 complete".
2. **Big score number**, with depth in meters (score × 10).
3. **Percentile and distribution:** "better than X%" with a histogram of today's scores. This needs a backend.
4. **"dive log · deeper = rarer"**: a vertical chart plotting each round's tier as a depth.
5. **"the catch"**: one row per round showing the round number, tier sprite, prompt, your answer, and how many other players gave the same answer. Tap a row to see every accepted answer, filterable by tier and sortable (A–Z, player counts, familiarity). The section prompt reads "tap a round for every answer".
6. **"the bearing"**: the score-band table with your band highlighted.
7. **Stats:** current streak, games played, average, best.
8. **Share:** "Share…" (native share sheet) and copy-to-clipboard. An optional setting appends a link.
9. **Countdown** to the next dive, plus links to the other modes ("KEEP DIVING ∞", "ARCHIVE ⟲", "THEMED PACKS →").
10. A small "got an idea for a question?" suggestion box ("logged — it might surface in a future dive.").

**Share text format** **(site)**:

```
Krillion #147 🦐 360  🫧🐟🦑🏮🤡🌟⬛
```

That's the name, `#day`, 🦐, the score, two spaces, then one emoji per round in order. A miss is ⬛. Variants use `⟲` for archive dives and `∞` for unlimited dives.

## 7. Look and feel

- **Pixel art:** tier sprites are 256 px pixel-art creatures rendered with `image-rendering: pixelated`. Plankton is a bubble cloud, Schooler a fish, Rare a squid, Deep Cut an anglerfish with a glowing lure, and the gem a hot-pink krill. Each has a gold variant used for the gem moment.
- **Scene:** a full-screen canvas. A bright pixel sky with clouds, a sun and a little boat sits at the surface. Below it the water darkens through color stops, from about `#1d5580` at 0 m to near-black `#02050b` past 5,000 m. Drifting particles ("marine snow"), a vignette, a CRT scanline overlay and a seafloor image fill out the scene.
- **Ambient depth markers** slide past on alternating sides as you sink, with real facts: "most sunlight stops here" (200 m), "deepest scuba dive ever — 332m", "THE MIDNIGHT ZONE" (1,040 m), "the Titanic rests here — 3,800m", "THE ABYSSAL ZONE" (3,000 m), "THE HADAL ZONE" (6,000 m), and "the trench floor — a perfect dive ends here" (7,000 m) **(site)**. Zone names are shown as larger headers.
- **HUD:** a DEPTH pod (left, e.g. "0m"), progress dots with the round label (center: "SURFACE", then "PROMPT 3 OF 7"), and a SCORE pod (right) **(site)**.
- **Prompt card:** "PROMPT n OF 7", the prompt text, and the hint "▼ rarer answers sink deeper ▼" **(site)**.
- **Answer reveal:** a "landed" chip with the tier sprite and tier name, colored by tier. The krill then plunges by the points earned, and a gold "finale" plays for the gem **(site)**.
- **Mascot:** a small "dive buddy" krill in the corner says "blub!" when poked. Alternate buddies unlock at streak milestones: 5, 14, 30, 45 … 150 days **(site)**.
- **Palette (site CSS):** abyss `#050a14` (background and theme color), foam `#e8f1ff` (text), drift `#7d93b8` (secondary text), lumen cyan `#4de3ff`, lumen pink `#ff5d8f`, gold `#ffd166`.
- **Type:** *VT323* (a pixel/terminal monospace font) for both display and UI. Section labels are uppercase, letter-spaced and followed by a dashed rule (e.g. "DIVE LOG ----- deeper = rarer").
- **Voice:** lowercase, terse and wry, with puns on the theme ("no echo", "resurface tomorrow", "sounding the depths…").

## 8. Sound

The sound is synthesized in the browser, with no audio files. The named cues are **(site)**: `begin`, `tick` (an 880 Hz double beep near timeout), `submit`, `reject`, `tierline`, `sink`, `category`, `krillion` (gem), `miss`, and `surface` (a filtered noise sweep). A mute toggle sits on the stage.

## 9. Settings (site)

Low-power mode, colorblind mode, Answer corrections, Clear rejected entries (empty the box after a failed attempt), and Share link (append a URL to shared results).

## 10. Other modes (not part of Propillion, which is the 7 daily prompts only)

- **Unlimited / "The Endless Dive"** ($5 unlock): more dives in the same format.
- **Archive ⟲**: replay past dailies.
- **Themed packs** of 30 prompts each, each with its own re-skin of the descent. Words & Language becomes writing a notebook ("rarer answers write more words"). At the Movies is a night drive ("blocks"). Sports is running a tunnel ("yards"). Geography is an expedition ("leagues"). Music is coming soon. These show that **the descent engine is meant to be re-themed**: the same loop with a different world, units, verbs and miss text. That's essentially what Propillion does with rocketry.
- **Puffer Party**: live multiplayer hot-potato with a pufferfish fuse, 2–16 players.
- Friends, accounts (Google link), a "60 seconds, as many answers as you can" beta mode, merch, and ads (removed by any purchase).

## 11. Takeaways for Propillion

1. **Copy the mechanics, not the skin.** That means 7 prompts, 25 s, free text, retries, fuzzy matching with confirmation, six tiers (including a "too clever" trap), one hand-picked gem, and a cumulative distance metaphor. These are what make the genre work.
2. **The "too clever" tier is the signature twist.** Propillion keeps it and themes it as *Overexpanded*. Every prompt should be checked for an obvious "fake-obscure" answer.
3. **Rarity can start curated.** Krillion itself relies on curation, familiarity data and manual passes, with player counts shown afterward. Propillion has no server and collects no data, so it uses curator tiers throughout.
4. **Distance markers carry the theme.** The depth facts are what make the descent feel like a journey. Propillion's equivalent is an altitude ladder from launch rail to Kármán line (see the [style guide](style-guide.md#altitude-ladder)).
5. **Gems need stories.** Choose gems with a "huh!" fact attached, and show it on reveal.

## Sources

- [krillion.io](https://krillion.io), [krillion.io/faq](https://krillion.io/faq), [krillion.io/packs](https://krillion.io/packs), and the site's public scripts and stylesheets (read 2026-12-09)
- [aiidelist: Krillion Game Guide 2026](https://aiidelist.com/blog/krillion-game-guide-how-to-play-rare-answers)
- [MobileSyrup: trivia game Krillion](https://mobilesyrup.com/2026/11/30/trivia-game-krillion-dive-deep-rare-answers)
- [TechWiser: Krillion answers today (Dive #147)](https://techwiser.com/krillion-answers-today/)
- [Beebom: Krillion](https://beebom.com/puzzle/krillion/)
