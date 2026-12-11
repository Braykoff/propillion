# Propillion: writing and tiering prompts

The game is only as good as its prompts. This guide covers what makes a good prompt, how to build and tier its answer set, how to assemble a day, and where the line sits on team-specific content.

Worked examples are in [`sample-prompts.md`](sample-prompts.md).

---

## What a good prompt looks like

A good Propillion prompt is:

1. **A category, not a question.** It starts "Name a…" and accepts many right answers. *"What is the boiling point of LOX?"* doesn't work, because it has one answer and nothing to be rare about.
2. **Enumerable.** A curator can write down essentially every accepted answer. If the honest answer set is "anything, depending on interpretation", rewrite the prompt.
3. **Floor and ceiling.** A first-week member can name *something* in 25 s (the floor), and a senior propulsion lead can still find an 85-pointer (the ceiling). Test it: if you can't think of a floor answer in 5 s, the prompt is too hard. If you can't name five 60+ answers, it's too shallow.
4. **Unambiguous at the boundary.** Say what's in and out. Krillion does this with parentheticals ("fabric alone doesn't count"). Ours look like "(ratios count)" or "(brands count as their fitting type)".
5. **Readable in 3 seconds.** Keep it to one line, about 90 characters at most, with plain words. Put the qualifier in parentheses at the end.
6. **Truthful.** Every accepted answer is defensible with a citable source, and every gem story is verified.
7. **Common nouns only.** See the next section.

## Common nouns only

**Answers are kinds of things, never names of particular things.** A good prompt asks for a *type, kind, method, material, phenomenon or unit*, the vocabulary of the craft that shows up on many engines and many teams. It never asks for the proper name someone gave to one specific system.

| ✓ Common noun (allowed) | ✗ Proper noun given to a system (not allowed) |
| --- | --- |
| Name a type of valve | Name a liquid rocket engine |
| Name a type of injector element | Name a launch vehicle / a rocket that flew before 1950 |
| Name a part of a liquid rocket engine | Name an engine and the vehicle it flew on |
| Name an engine power cycle | Name a rocket that burned alcohol |
| Name a material used in a combustion chamber | Name a person / a book about rockets |

Rules of thumb:

- If the answer would be capitalized because it's *the name of one thing* (an engine, rocket, vehicle, person or book), it's out.
- **Trade names that work as generic material or product words are fine** when the thing is used in many places: Inconel, Krytox, Swagelok (as compression fitting), Aerozine 50. When in doubt, add the generic alias ("nickel superalloy" for Inconel).
- **Named systems can appear in gem stories and rejection messages** ("flew on the BE-3"), just never as answers.
- **Eponymous terms are a judgment call.** "de Laval nozzle", "Reynolds number" and "Bartz equation" are common technical vocabulary used everywhere, so they're allowed. A prompt that asks for the *person* isn't.
- **The one exception is STAR's own engine names** (see the [STAR relevance policy](#star-relevance-policy)), and only if there's enough of them to tier.

## Prompt types

| Type | Shape | Example | Watch out for |
| --- | --- | --- | --- |
| **Open category** | Name a *X* | Name a liquid rocket fuel. | Make sure the head isn't a single answer that 80% of players give. |
| **Qualified category** | Name a *X* that *Y* | Name a cryogenic liquid (boils below −150 °C at 1 atm). | The qualifier must be checkable ("boils below −150 °C", "used in a liquid engine"). |
| **Exclusion** | Name a *X* (*Z* doesn't count) | Name a valve type used in a feed system (brands don't count). | Write custom rejection messages for the excluded class. |
| **Pair** | Name an *A* and a *B* that *R* | Name a hypergolic propellant pair (fuel + oxidizer). | Accept either order, and keep the tier per *pair*, not per part. |
| **Eponym** | Name a *X* named after a person | Name a rocketry or fluids concept named after a person. | The answer is the *term* (Bartz equation), and the surname alone works as an alias. Never ask for people themselves. |
| **Units / quantities** | Name a unit of *Q* / a quantity on a spec sheet | Name a unit of pressure. | Prefixed units (kPa, MPa) alias to the base unit. |
| **Hazard / practice** | Name something you should never… | Name something you should never let touch LOX. | Correctness matters here. Cite a standard, and reject "folk" answers that are actually fine (e.g., PTFE is LOX-compatible). |
| **Process / method** | Name a way to *do X* | Name a way to join two metal parts in rocket hardware. | Decide up front whether subtypes ("TIG welding") count separately from the parent ("welding"). |
| **Culture / fuzzy** *(at most 1 per day)* | Name a call you'd hear on a test-day comm loop | — | The answer set is soft, so it needs a heavy alias list and a human pass on rejected entries after the first day. |

## Building the answer set

1. **Gather widely.** Use textbooks (Sutton's *Rocket Propulsion Elements*, Huzel & Huang), NASA SPs and technical reports, Wikipedia category pages and lists, vendor catalogs (fitting and valve types), standards (ASTM G63/G94 and NASA oxygen-compatibility guidance), and manufacturing references.
2. **Merge and clean.** Collapse duplicates into one **canonical answer** plus **aliases**: abbreviations, formulas, common misspellings, and alternate names. *Canonical:* "nitrogen tetroxide"; *aliases:* NTO, N2O4, dinitrogen tetroxide.
3. **Decide the edge cases explicitly**, and record each decision in the prompt's notes:
   - Is a *subtype* its own answer? ("linear aerospike" vs "aerospike"). Default: yes, if it's a commonly named distinct thing, and in that case it isn't an alias.
   - Are brands accepted? Default: only when the brand *is* the common name for the thing (Swagelok → compression fitting, alias).
   - Are generic words accepted? ("valve" for a P&ID prompt). Default: yes, at the Vapor tier, so newcomers still score.
4. **Write near-miss rejections.** List the plausible wrong answers and give each a one-line reason, which teaches people something. *"LOX + ethanol" (for hypergolic pairs) → "not hypergolic: it needs an igniter."*
5. **Sanity-check size.** Aim for at least 15 accepted answers, with no upper limit. Fewer than about 10 makes the tail too thin for rarity to matter.

## Assigning tiers

Before launch there's no player data, so tiers are **curator estimates for the target audience**: a university liquid-rocketry team, from first-semester members to senior leads. Estimate *what fraction of that audience would type this answer first*, under a 25 s clock.

| Tier | Points | Rule of thumb |
| --- | ---: | --- |
| ⬜ Vapor | 10 | ≥ 20% would say it. The first thing anyone thinks of. |
| 🟥 Overexpanded | 15 | Feels obscure or impressive, but ≥ 10% will say it *because* it's the famous "fancy" pick (e.g., chlorine trifluoride for oxidizers, aerospike for nozzles). Leave the tier empty if no such answer exists. |
| 🟩 Nominal | 30 | 5–20%. The answers a member gives after a semester. |
| 🟧 Hot Fire | 60 | 1–5%. Needs real familiarity with the topic. |
| 🟪 Deep Throttle | 85 | < 1%. Specialist or historian knowledge, but still correct and checkable. |
| 🟨 One in a Propillion | 100 | **Exactly one** answer, hand-picked from the Deep Throttle–level tail (see below). |

Calibration aids:

- **Ask three people** of different seniority to answer cold in 25 s, and log what they type. The answers that come up repeatedly are Vapor or Nominal.
- **Familiarity proxies:** Wikipedia page views, Google Ngram frequency, and whether the term appears in an intro textbook index or only in specialist reports.
- **The Overexpanded check:** for every prompt, ask *"what would a show-off type?"* If that answer is common, it goes here.

**After launch:** Propillion is a static site and collects no answer data, so **tiers stay curator-assigned**. To improve calibration, look at the share grids players post (they show tiers, not answers), take reports from the feedback link, and run a quick team poll on a past day's prompts. Use what you learn to tier *future* prompts. Never change tiers on a day that has already been played.

### Choosing the gem (One in a Propillion)

- It must be **correct beyond doubt** and **satisfying to land on**, the kind of answer where someone says "oh, *nice*."
- It **comes with a story**: a one-line fact shown on reveal. *"Hydyne: invented by Mary Sherman Morgan; it got the first U.S. satellite into orbit."*
- **At least a few players could plausibly get it.** A gem nobody will ever type is wasted.
- It shouldn't be a gotcha technicality (a misspelling-like variant or an alias trick).

## Composing a Daily Flight

There are seven prompts per day:

| Slot | Intent |
| --- | --- |
| 1 | **Warm-up:** a big, friendly category with a fat floor (e.g., units of pressure, engine parts) |
| 2–3 | **Core hardware:** propellants, injectors, chamber, feed system, fittings |
| 4 | **Systems / ops:** P&ID, GSE, test operations, safety, DAQ and sensors |
| 5 | **Fabrication and assembly:** manufacturing processes, seals, joining methods |
| 6 | **Physics / math:** dimensionless numbers, eponyms, spec-sheet quantities |
| 7 | **Closer:** the deepest prompt of the day, or the one fuzzy/culture prompt |

Rules:

- No two prompts from the same category on one day.
- No answer that's the gem on one prompt should be an accepted answer on another prompt that same day.
- Don't reuse a prompt within 60 days. Near-variants ("oxidizer" vs "fuel") should be at least 7 days apart.
- At most one fuzzy prompt per day.
- Mix "has a famous Overexpanded trap" prompts in with ones that don't, so the trap stays surprising.

## Review checklist (two-person rule)

Before a prompt goes in the queue, a second person checks that:

- [ ] The floor answer comes to mind in 5 s.
- [ ] There are at least five answers at 60 or above.
- [ ] The qualifier or exclusion is clear, with custom rejections for the excluded class.
- [ ] Aliases cover abbreviations, formulas, plurals and common misspellings, and fuzzy matching won't cross-match two answers with different tiers.
- [ ] Every 85+ answer and the gem story has a source link in the notes.
- [ ] Every answer is a common noun, not the name of a particular engine, vehicle, person or book.
- [ ] There's no team-internal knowledge (see below).
- [ ] It isn't harmful: no prompts that amount to instructions for making something dangerous. Rocketry hazards are framed as safety knowledge ("never let X touch LOX"), never as recipes.

## STAR relevance policy

Propillion is built for a team like Berkeley's STAR, whose program is a pressure-fed LOX/ethanol engine with a doublet impinging injector, ablative chamber, graphite throat, COPV and dome-loaded regulator, a GSE cart, a custom DAQ and state machine, and formal test-day procedures. **Prompts should feel like home to that team without requiring membership in it.**

**Do:** write prompts about the *kinds of things* that work involves, which any liquid-rocketry student should be able to learn.

| What a team like STAR does | Prompt territory it suggests |
| --- | --- |
| Burns LOX and an alcohol fuel | Oxidizers, fuels, hypergolic vs. non-hypergolic pairs, cryogenics, LOX compatibility and cleaning |
| Pressure-feeds from a COPV through a regulator | Pressurants, engine cycles, reasons tank pressure drops, regulator types |
| Uses impinging-doublet injectors with drilled orifices | Injector element types, atomization terms, injector failure modes |
| Builds ablative chambers with graphite throats and copper injector faces | Chamber and nozzle materials, cooling methods, nozzle types |
| Draws P&IDs with solenoids, pneumatic ball valves, reliefs and QDs | P&ID components, valve types, fitting and thread types, seal types |
| Machines, welds and assembles its own hardware | Manufacturing processes, joining methods |
| Runs a GSE cart, K-bottles and a LOX dewar | GSE equipment, cryogenic PPE, handling hazards |
| Instruments with PTs, TCs, RTDs and load cells on a custom DAQ | Test-stand sensors, measurement error sources |
| Runs dry runs, press proofs, cold flows and hotfires with GO/NO-GO polls | Pre-hotfire tests, test-day calls, scrub reasons |
| Uses a torch igniter (augmented spark igniter) | Ignition methods |
| Designs with CEA, c\*, Cf, L\* and thermal/CFD sims | Spec-sheet quantities, dimensionless numbers, eponyms |
| Flies to student-competition altitudes (10k ft class) | Altitude-ladder markers (scenery, not prompts) |

**Don't:** write anything that only insiders could answer, or that leaks internal details.

- ✗ Internal tags, channel numbers, part numbers, set-points or test results (e.g., "Name a valve on the LOX fill panel," with its tag names).
- ✗ Design numbers, vehicle names and other team proper nouns as answers.
- ⚠ **Exception: STAR engine names.** A "Name a STAR engine" prompt is allowed *if* there are enough names to support the tiers. Right now there aren't: the team notes list four engines (ELLIE, LE2, LE3, LE4), and the tiers need about 15 or more accepted answers. With four, every answer would be Vapor or Nominal, so there'd be nothing rare to find. Revisit it if the list grows. Counting sub-scale or prototype engines, or widening the prompt to "a STAR engine, vehicle or test article", might get there.
- ✗ Members, leads, alumni or sponsors.
- ✗ Internal software, repo or tool names.
- ✓ It's fine for a team practice to *appear* among the answers when it's a general term. "Augmented spark igniter" is a fine answer for ignition methods, and "tellurium copper" a fine answer for chamber materials. The prompt just mustn't hinge on knowing that the team uses them.
