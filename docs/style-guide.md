# Propillion: style guide

Look, sound and voice. The goal is the *same feeling* as Krillion, a cozy pixel-art journey where every good answer moves you somewhere, told through **a liquid rocket's flight from the pad to the edge of space**.

---

## Originality guardrails

Propillion is a **genre sibling** of Krillion. It uses the same kind of mechanics with its own identity. To keep it that way:

- **Do not reuse** Krillion's sprites, backgrounds, logo, mascot, sounds, UI strings or exact palette. Every asset and line of copy in Propillion is our own (see the copy deck below).
- **Do not reuse** its tier names (Plankton, Schooler, Deep Cut, One in a Krillion) or its section names ("the catch", "the bearing", "dive log").
- The **mechanics are shared genre conventions** and stay: 7 prompts, 25 s, free text, six tiers including a "too clever" trap, one gem, cumulative distance, and a shareable grid of colored squares.
- Credit the inspiration in an **About** or footer line: *"Inspired by Krillion (krillion.io)."*

## Palette

The world runs from bright launch-site daylight to black space. The UI chrome stays dark throughout.

| Token | Hex | Use |
| --- | --- | --- |
| `--space` | `#07070f` | Page background and theme color |
| `--hull` | `#eef1f7` | Primary text |
| `--haze` | `#8c95b2` | Secondary text and labels |
| `--rule` | `#2a2f45` | Hairlines and panel borders |
| `--panel` | `#11131f` | Card and panel fill (85–92% opacity over the scene) |
| `--lox` | `#86dcff` | Primary accent (LOX really is pale blue): focus rings, the burn bar, links |
| `--flame` | `#ff7b2e` | Secondary accent (alcohol-flame orange): the primary button, the ignition flash |
| `--abort` | `#ff4d5e` | The last 5 s of burn time, rejection shake |

Tier colors:

Tiers are shown by **color only**: no emojis and no tier pictures. In the game each tier is a flat, beveled pixel block in its color; in the share text it's the matching colored square.

| Tier | Hex | Share square |
| --- | --- | :---: |
| Vapor | `#cfd8ea` | ⬜ |
| Overexpanded | `#ff6359` | 🟥 |
| Nominal | `#4fe08c` | 🟩 |
| Hot Fire | `#ffb347` | 🟧 |
| Deep Throttle | `#a68cff` | 🟪 |
| One in a Propillion | `#ffdc4a` | 🟨 (its block also gets a soft gold glow; the rocket itself turns gold at the gem moment) |
| Scrub | `#6b7392` | ⬛ |

For colorblind mode, each tier also gets a unique **shape glyph**, shown next to its name and inside its block: ○ Vapor, ◇ Overexpanded, ● Nominal, ▲ Hot Fire, ◆ Deep Throttle, ★ Gem, ✕ Scrub. The green and orange tier colors swap for a blue/yellow-safe pair. The share squares stay as they are.

## Typography

- **Display:** a chunky pixel face such as [Silkscreen](https://fonts.google.com/specimen/Silkscreen) or [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans) (both OFL). Use it for the title, score, altitude numbers and tier names.
- **UI and body:** a clean monospace such as IBM Plex Mono or JetBrains Mono (OFL). Use it for prompts, input, labels and tables.
- Deliberately avoid VT323, which is Krillion's face.
- **Section labels** are uppercase, letter-spaced (`0.14em`) and in `--haze`, with a thin solid rule and a lowercase subtitle, e.g. `FLIGHT LOG ──────── higher = rarer`. (Krillion uses a dashed rule. Ours is solid.)
- Use tabular numerals for every counter.

## The scene

The stage is a full-screen canvas behind the UI, with parallax layers from back to front:

1. **Sky gradient** keyed to altitude (color stops below).
2. **Far layer:** distant mountains and desert at ground level. From about 60 km the **curve of the Earth** appears at the bottom, with a thin blue limb.
3. **Mid layer:** clouds from 0 to 12 km, a few contrails around 10–12 km, and noctilucent clouds near 83 km. From about 25 km, **stars** fade in, and they're fully on by 60 km.
4. **Rocket:** centered horizontally and slightly below center vertically. It's a pixel-art liquid rocket: white body, orange interstage band, black fins, and a visible pale-blue LOX tank frost line on the pad. Idle on the pad, it vents a little vapor. During `climb` it shows a bright plume with flickering shock diamonds. Between rounds it coasts with a dim plume.
5. **Foreground particles:** dust at ground level, cloud wisps when passing through clouds, and nothing in space.
6. **Overlays:** a soft vignette and an optional scanline/pixel-grid overlay at 4–6% opacity (off in low-power mode).

**Ground level** (intro): a desert launch site with a launch rail tower, a small block-house, a GSE cart with gas bottles, and a test stand in the distance. Keep it generic, not any specific real site.

### Sky color stops (altitude → color)

| Altitude | Color | |
| --- | --- | --- |
| 0 km | `#8fd0ff` | Bright day sky |
| 3 km | `#5fb2ef` | |
| 12 km | `#2f6fb8` | Tropopause |
| 25 km | `#173c78` | |
| 40 km | `#0d1f45` | |
| 60 km | `#070b1e` | Effectively black |
| 100 km | `#04040b` | Space |

### Altitude ladder

Ambient markers slide past on alternating sides while climbing. **CAPS** entries are zone headers (larger, with a horizontal line across the screen). Entries marked † should be re-verified before shipping.

| km | Side | Text |
| ---: | :---: | --- |
| 0.33 | L | Eiffel Tower height (330 m) |
| 0.83 | R | Burj Khalifa: 828 m |
| 3.05 | L | 10,000 ft: a classic student-rocket target |
| 8.85 | R | summit of Everest: 8,849 m |
| 10.7 | L | airliners cruise here (~35,000 ft) |
| 12 | R | **THE STRATOSPHERE** |
| 13 | L | big launch vehicles hit max-Q around here † |
| 18 | R | Concorde cruised up here (~60,000 ft) |
| 19 | L | Armstrong limit: water boils at body temperature |
| 21 | R | U-2 spy planes fly this high |
| 25 | L | the ozone layer is thickest around here |
| 30 | R | most weather balloons pop around here † |
| 39 | L | Felix Baumgartner jumped from here (2012) |
| 41.4 | R | Alan Eustace jumped from higher still (2014) |
| 50 | L | **THE MESOSPHERE** |
| 80.5 | R | 50 miles: U.S. astronaut wings |
| 83 | L | noctilucent clouds glow at twilight up here |
| 86 | R | **THE THERMOSPHERE** |
| 90 | L | shooting stars burn up around here |
| 100 | R | **THE KÁRMÁN LINE: this is space** |
| 103.6 | L | the first student-built rocket to reach space got about this high (2019) † |
| 108 | R | highest X-15 rocket-plane flight: 108 km (1963) |
| 122 | L | entry interface (400,000 ft): returning capsules start to feel the air |
| 130 | R | the green glow of the auroras sits around here † |
| 160 | L | about the lowest orbit possible, and it decays in days † |
| 183.75 | R | **apogee. a perfect flight ends here.** |

At 262.5 m per point, most players should finish between 40 and 100 km. A Vapor answer alone clears 2.6 km, so the dense low markers fly past in the first round or two.

## HUD layout

```
┌──────────────────────────────────────────────────────────────┐
│ ┌──────────┐        ● ● ● ○ ○ ○ ○        ┌──────────┐ [🔊]   │
│ │ ALTITUDE │         BURN 4 OF 7         │  SCORE   │        │
│ │ 18,000 m │                             │   120    │        │
│ └──────────┘                             └──────────┘        │
│                                                              │
│             · · ·  (sky / clouds / stars)  · · ·             │
│                                                              │
│         ┌──────────────────────────────────────────┐         │
│         │ BURN 4 OF 7                              │         │
│         │ Name a type of injector element.         │         │
│         │ ▲ rarer answers fly higher ▲             │         │
│         └──────────────────────────────────────────┘         │
│                            /\                                │
│                           |  |   ← rocket                    │
│                           /||\                               │
│                            ''                                │
│         ┌──────────────────────────────────┐ ┌──────┐        │
│         │ name one thing…                  │ │ FIRE │        │
│         └──────────────────────────────────┘ └──────┘        │
│         ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░  14.2 s  (burn bar)     │
└──────────────────────────────────────────────────────────────┘
```

- The **progress dots** fill with each round's tier color as rounds finish. The current round pulses, and scrubs show as dark dots.
- On mobile the prompt card sits above the rocket, and the input and burn bar dock to the bottom above the keyboard. The HUD pods shrink to one line each.

## Animation

| Moment | Motion |
| --- | --- |
| Begin / each new prompt | No preview countdown: the prompt appears with an **IGNITION** flash in `--flame` and the clock starts at once. |
| Burn bar | Drains linearly. Under 5 s it turns `--abort` and pulses once per second. |
| Reject | The input shakes horizontally (about 6 px, 200 ms) and the rejection message types in below it. |
| Correction | The suggested answer appears in `--lox` with a blinking caret, plus the hint "submit again to confirm · or edit". |
| Reveal | The tier chip pops in (scales from 0.8 to 1 with a slight overshoot), the color block bobs, and "+60" floats up. |
| Climb | The camera tracks the rocket upward with ease-in-out over about 1.2–2.5 s, scaled by points. The altitude counter rolls up, and the markers crossed slide in from their side. |
| Gem | Gold mode: the rocket and chip turn gold, a sparkle burst plays, and the gem's story line appears under the chip. |
| Scrub | The plume sputters out, the chip reads SCRUBBED, and the rocket doesn't move. |
| Kármán line | A one-off horizontal "line" sweep, a **SPACE** stamp and a star burst. The sky goes fully black. |
| Results | The rocket hangs at final altitude in the background, and the results panel slides up. |

Low-power mode and reduced motion: no shake or parallax, crossfades instead of tracking, and no particles.

## Sound

Synthesize everything with WebAudio so there are no files to license. Keep sounds short and soft, with a master volume of about 0.6.

| Cue | Sound |
| --- | --- |
| `countdown` | Three short sine beeps (~660 Hz), then a fourth higher beep (~990 Hz) at T-0 |
| `ignition` / `submit` | A low filtered-noise rumble swelling over 400 ms |
| `tick` | A soft click every second for the last 5 s, plus a double beep at 3 s |
| `reject` | A short downward "fizzle" (noise burst with a falling filter) |
| `tier` | A chime whose pitch rises with tier (Vapor lowest, Deep Throttle highest) |
| `gem` | A three-note rising arpeggio with shimmer |
| `scrub` | A dull two-tone "bwomp" |
| `climb` | A whoosh, louder for bigger climbs |
| `space` | A wide airy pad swell when crossing 100 km |

## Voice and tone

- **lowercase, short, dry, a little nerdy.** Rocket jargon is welcome if a first-week member can still follow from context.
- Puns stay inside the theme: ignition, burnout, scrub, nominal, T-minus, telemetry, manifest, launch window.
- Never mock the player. Misses are "scrubs", not failures.

## Copy deck

| Element | Propillion copy |
| --- | --- |
| Page title | Propillion · the daily flight |
| Meta description | Seven prompts a day, same for everyone. Rare answers fly you higher. Obvious ones barely clear the tower. |
| Title / tagline | PROPILLION / *propulsion themed krillion* |
| Boot / loading | chilling down… |
| Begin button | ▲ BEGIN COUNTDOWN ▲ |
| Prompt card label | BURN 4 OF 7 |
| Hint | ▲ rarer answers fly higher ▲ |
| Input placeholder | name one thing… |
| Submit button | FIRE |
| Rejection | "*input*": no ignition. try again |
| Spelling nudge | check your spelling. |
| Correction | "*input*" corrects to **Answer**: submit again to confirm · or edit |
| Ambiguous fuzzy | close to more than one answer. be more specific. |
| Network error | telemetry lost. resend |
| Scrub chip | SCRUBBED |
| Scrub blurb (typed) | never left the pad. |
| Scrub blurb (empty) | burnout. the clock beat you to it. |
| Next button | CLIMB ▲ |
| HUD | ALTITUDE · BURN n OF 7 · SCORE (before round 1, the center reads ON THE PAD) |
| Flight complete | FLIGHT COMPLETE / Flight #N complete |
| Results sections | FLIGHT LOG · higher = rarer / THE MANIFEST · tap a burn for every answer / THE TELEMETRY |
| Reveal loading | downlinking… |
| Next day | next flight expected in 04:12:09 |
| Update is late | next flight is on its way… |
| `daily.json` missing / offline | today's flight hasn't rolled out yet. check back soon. **RETRY** |
| Unfinished flight closed out | your last flight ended before you finished it. unflown burns were scrubbed. |
| Honor code (results footer) | honor code: the answers are out there. don't look. fly clean. |
| Storage blocked | your results won't be saved in this browser. |
| No sync (settings) | your history lives only in this browser. clearing site data resets it. |
| Feedback link | think we missed an answer? tell us |
| Share buttons | COPY RESULT / SHARE… / *copied ✓* |
| Space badge | SPACE · you crossed the Kármán line |
| Credit | inspired by Krillion · krillion.io |

### Tier blurbs

| Tier | Blurb |
| --- | --- |
| ⬜ Vapor | The answer everyone blurts out. Boils off on contact. |
| 🟥 Overexpanded | Too clever by half. Everyone reaches for it. |
| 🟩 Nominal | Solid, right on the predicted curve. |
| 🟧 Hot Fire | Genuinely uncommon. Burned all the way. |
| 🟪 Deep Throttle | True obscurity. Few throttle this deep. |
| 🟨 One in a Propillion | The designated gem. Edge of space. |

*Why these names:* **Vapor** is LOX boil-off, there and gone, everywhere. **Overexpanded** is a nozzle pushed past what it can handle, so it is literally "trying too hard". **Nominal** is mission-control for "as predicted". **Hot Fire** is the hotfire that runs its whole planned burn, which is uncommon and earned. **Deep Throttle** is something only liquid engines can do, and it echoes "deep cut".

## Optional mascot

A little pixel **LOX tank buddy** sits in a corner of the stage and goes "pssht!" (venting) when poked. It's pure decoration: no unlocks, no variants to earn.
