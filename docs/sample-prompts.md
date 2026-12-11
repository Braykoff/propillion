# Propillion: sample prompts and expected answers

Thirty-one example prompts across ten categories, each with expected answers by tier, plus one fully worked Daily Flight at the end.

**Read these as drafts:**

- **The tiers are first-pass curator guesses** for a university liquid-rocketry audience (see the [tier rubric](question-writing.md#assigning-tiers)). Calibrate them with a few cold play-tests before shipping.
- **The answer lists are representative, not complete.** A shipped prompt needs the full set and alias list (see [building the answer set](question-writing.md#building-the-answer-set)).
- **†** marks a claim or tier call that a second reviewer should verify against a source before the prompt goes live.
- **Every answer is a common noun**: a type, kind, method or material, never a proper name given to one particular engine, rocket or vehicle. Named systems can still appear in the gem stories, but they're never answers. (See [common nouns only](question-writing.md#common-nouns-only).)
- *Aliases* are in parentheses. **✗** lists plausible near-misses with the custom rejection message to show. **Gem story** is the one-liner shown when someone lands the gem.

Legend: ⬜ Vapor 10 · 🟥 Overexpanded 15 · 🟩 Nominal 30 · 🟧 Hot Fire 60 · 🟪 Deep Throttle 85 · 🟨 One in a Propillion 100

---

## Contents

- [A. Propellants and fluids](#a-propellants-and-fluids)
- [B. Engine architecture](#b-engine-architecture)
- [C. Injectors and combustion](#c-injectors-and-combustion)
- [D. Chambers, nozzles and materials](#d-chambers-nozzles-and-materials)
- [E. Feed systems and plumbing](#e-feed-systems-and-plumbing)
- [F. GSE, safety and test ops](#f-gse-safety-and-test-ops)
- [G. Instrumentation and DAQ](#g-instrumentation-and-daq)
- [H. Fabrication and assembly](#h-fabrication-and-assembly)
- [I. Physics and math](#i-physics-and-math)
- [J. Wildcard](#j-wildcard)
- [A worked Daily Flight](#a-worked-daily-flight)

---

## A. Propellants and fluids

### A1 · Name an oxidizer that has been used in a liquid rocket engine.
*Type: qualified category · floor: easy · ceiling: deep*

| Tier | Answers |
| --- | --- |
| ⬜ | liquid oxygen (LOX, O2, oxygen) |
| 🟥 | chlorine trifluoride (ClF3, CTF) |
| 🟩 | nitrous oxide (N2O, NOS) · hydrogen peroxide (H2O2, HTP, high-test peroxide) |
| 🟧 | nitrogen tetroxide (NTO, N2O4, dinitrogen tetroxide) · red fuming nitric acid (RFNA, IRFNA, nitric acid) · mixed oxides of nitrogen (MON, MON-3, MON-25) |
| 🟪 | liquid fluorine (F2, LF2) · FLOX · white fuming nitric acid (WFNA) · oxygen difluoride (OF2) † |
| 🟨 | **tetranitromethane** (TNM) |

- **Gem story:** used in some of Valentin Glushko's earliest Soviet engines in the 1930s. †
- **✗** *ammonium perchlorate:* "that's a solid-motor oxidizer. liquids only." · *air:* "air-breathers aren't rockets." · *nitrocellulose:* "solid propellant."

### A2 · Name a liquid rocket fuel.
*Type: open category*

| Tier | Answers |
| --- | --- |
| ⬜ | RP-1 (kerosene, rocket propellant 1) · liquid hydrogen (LH2, hydrogen) |
| 🟩 | methane (LCH4, liquid natural gas, LNG) · ethanol (ethyl alcohol, alcohol) · hydrazine (N2H4) · isopropyl alcohol (IPA, isopropanol) · gasoline |
| 🟧 | UDMH · MMH (monomethylhydrazine) · Aerozine 50 · methanol · propane · ammonia (the X-15's fuel) · furfuryl alcohol · aniline |
| 🟪 | syntin · Tonka-250 · turpentine † · pentaborane · diborane |
| 🟨 | **Hydyne** |

- **Gem story:** invented by Mary Sherman Morgan. It powered the Jupiter-C that put Explorer 1, the first U.S. satellite, into orbit in 1958.
- **Note:** *gasoline* is Nominal because it was the fuel of Goddard's first liquid rocket (1926).
- **✗** *HTPB / paraffin:* "that's a solid or hybrid fuel grain. liquids only." · *black powder:* "solid." · *nitromethane:* decide explicitly. It's a monopropellant studied for rockets, so accept it at 🟪 or reject it, and record the decision. †

### A3 · Name a cryogenic liquid (boils below −150 °C at 1 atm).
*Type: qualified category with a hard boundary*

| Tier | Answers |
| --- | --- |
| ⬜ | liquid nitrogen (LN2) · liquid oxygen (LOX) |
| 🟩 | liquid hydrogen (LH2) · liquid helium (LHe) · liquid methane (LNG) |
| 🟧 | liquid argon · liquid neon · liquid air |
| 🟪 | liquid fluorine · liquid carbon monoxide · slush hydrogen · liquid deuterium |
| 🟨 | **liquid krypton** |

- **Gem story:** it boils at about −153 °C, just squeaking under the −150 °C line.
- **✗** *nitrous oxide:* "cold, but not cryogenic: it boils at −88 °C." · *liquid CO2:* "CO2 can't stay liquid at 1 atm. it sublimes." · *xenon:* "close: −108 °C isn't cold enough." · *ethane:* "−89 °C. not cryogenic."

### A4 · Name something you should never let touch LOX.
*Type: hazard / practice · the correctness bar is high (cite ASTM G63/G94 or NASA oxygen-safety guidance)*

| Tier | Answers |
| --- | --- |
| ⬜ | oil · grease |
| 🟥 | asphalt (blacktop) |
| 🟩 | hydrocarbons (gasoline, kerosene) · rubber · wood · paper (cardboard) · cotton rags (cloth) |
| 🟧 | nitrile rubber (Buna-N) · hydrocarbon pipe dope (thread sealant) · skin oil (fingerprints) |
| 🟪 | metal chips (particulates, shavings) · non-oxygen-rated threadlocker † · silicone grease † |
| 🟨 | **titanium** |

- **Gem story:** titanium can ignite in LOX from a mechanical impact alone, which is why it's kept out of oxygen systems.
- **✗** (these are oxygen-compatible, so reject them and teach): *PTFE / Teflon:* "PTFE is LOX-compatible. it's the standard seal material." · *Krytox:* "Krytox is the go-to oxygen-safe grease." · *stainless steel / copper / brass / Monel / aluminum:* "that metal is used in LOX systems all the time."

### A5 · Name a hypergolic propellant pair (fuel + oxidizer).
*Type: pair · accept either order and any separator (+, /, and) · the tier belongs to the pair*

| Tier | Answers |
| --- | --- |
| ⬜ | hydrazine + nitrogen tetroxide (N2H4 + NTO / N2O4) |
| 🟥 | chlorine trifluoride + anything (ClF3 + sand, asbestos, test engineers…) |
| 🟩 | MMH + NTO · UDMH + NTO |
| 🟧 | Aerozine 50 + NTO · UDMH + red fuming nitric acid (RFNA, IRFNA) · TEA-TEB + LOX |
| 🟪 | aniline + nitric acid · furfuryl alcohol + nitric acid · xylidine + nitric acid · hydrazine + hydrogen peroxide † |
| 🟨 | **liquid fluorine + liquid hydrogen** |

- **Gem story:** fluorine is so reactive that it lights hydrogen on contact, and both are cryogenic.
- **Matching note:** "chlorine trifluoride + *anything*" means ClF3 paired with any second word counts (it really is hypergolic with almost everything).
- **✗** *LOX + ethanol:* "not hypergolic: it needs an igniter. (that's why the igniter exists.)" · *LOX + RP-1:* "not hypergolic: it needs TEA-TEB, a spark or a torch." · a single propellant: "name both: a fuel *and* an oxidizer."

---

## B. Engine architecture

### B1 · Name a liquid rocket engine power cycle.
*Type: open category · a small closed set, so the tiering matters a lot*

| Tier | Answers |
| --- | --- |
| ⬜ | gas generator (open cycle) · pressure-fed |
| 🟥 | full-flow staged combustion (FFSC) |
| 🟩 | staged combustion (closed cycle) · expander (closed expander) |
| 🟧 | electric pump-fed · oxidizer-rich staged combustion · fuel-rich staged combustion · blowdown |
| 🟪 | expander bleed (open expander) · dual expander · piston pump-fed |
| 🟨 | **combustion tap-off** (tap-off) |

- **Gem story:** it bleeds hot gas from the main chamber to spin the turbine. It flew on Blue Origin's BE-3 and was tested on the J-2S.
- **✗** *turbopump:* "that's a component. name the cycle." · *aerospike:* "that's a nozzle." · *regenerative:* "that's a cooling method."

### B2 · Name a part of a liquid rocket engine.
*Type: open category · a good warm-up*

| Tier | Answers |
| --- | --- |
| ⬜ | nozzle · combustion chamber (thrust chamber) · injector |
| 🟩 | throat · igniter · turbopump · main valve · manifold |
| 🟧 | regenerative cooling channels (cooling jacket) · gimbal · injector faceplate · baffles · thrust plate (thrust mount) · injector dome |
| 🟪 | throat insert · augmented spark igniter (ASI) · film-cooling ring · nozzle extension · heat exchanger |
| 🟨 | **acoustic cavity** (Helmholtz resonator) |

- **Gem story:** tuned pockets around the injector face that soak up the pressure waves that drive combustion instability.
- **✗** *fins / nose cone:* "that's the vehicle, not the engine." · *COPV:* "that's part of the feed system, not the engine."

---

## C. Injectors and combustion

### C1 · Name a type of injector element.
*Type: open category · very relevant to doublet-injector teams*

| Tier | Answers |
| --- | --- |
| ⬜ | impinging · showerhead |
| 🟥 | pintle |
| 🟩 | unlike doublet · like doublet (like-on-like) · coaxial (shear coaxial) · swirl coaxial |
| 🟧 | triplet · pentad · simplex swirl |
| 🟪 | splash plate · premix · vortex · gas-centered swirl coaxial (GCSC) · quadlet |
| 🟨 | **platelet** |

- **Gem story:** stacks of thin photo-etched plates, bonded together to form thousands of tiny passages. Aerojet's signature.
- **✗** *orifice / drilled hole:* "every element has orifices. which pattern?" · *spray nozzle:* "be more specific: which element?"

### C2 · Name a way an injector or combustion chamber can misbehave during a burn.
*Type: open category · fun because of the meme answer*

| Tier | Answers |
| --- | --- |
| ⬜ | hard start · explosion · burnthrough |
| 🟥 | RUD (rapid unscheduled disassembly) |
| 🟩 | chugging · combustion instability · throat erosion · incomplete combustion |
| 🟧 | screech (screaming) · buzzing · wall streaking · injector face erosion (face burning) · flashback · cavitation · pogo |
| 🟪 | popping · tangential-mode instability · freeze-up (iced orifices or valves) |
| 🟨 | **hydraulic flip** |

- **Gem story:** the liquid jet suddenly detaches from a sharp orifice's wall, and the flow rate and spray change in an instant.
- **✗** *leak:* "that's plumbing, not the chamber." · *overexpansion:* "that's a nozzle condition, not a failure."

### C3 · Name a method of igniting a liquid rocket engine.
*Type: open category*

| Tier | Answers |
| --- | --- |
| ⬜ | spark plug (spark igniter) |
| 🟥 | TEA-TEB (triethylaluminum-triethylborane) |
| 🟩 | pyrotechnic igniter (pyro) · hypergolic propellants · torch igniter · electric match (e-match) |
| 🟧 | augmented spark igniter (ASI) · catalytic ignition (catalyst bed) · laser ignition · glow plug |
| 🟪 | hypergolic slug (cartridge) · exploding bridgewire |
| 🟨 | **resonance ignition** (acoustic ignition) |

- **Gem story:** a gas jet aimed into a dead-end cavity heats itself through shock oscillations until it's hot enough to light. No spark needed.
- **Why TEA-TEB is Overexpanded:** everyone knows the green flash at a Merlin start.

---

## D. Chambers, nozzles and materials

### D1 · Name a material used in a rocket combustion chamber, throat or nozzle.
*Type: qualified category*

| Tier | Answers |
| --- | --- |
| ⬜ | copper · stainless steel |
| 🟥 | Inconel |
| 🟩 | graphite · aluminum · phenolic · niobium (C-103) · carbon-carbon |
| 🟧 | silica phenolic · tungsten · molybdenum · tellurium copper (C145) · GRCop (GRCop-84, GRCop-42) · copper-chromium-zirconium (CuCrZr) |
| 🟪 | rhenium (iridium-coated rhenium) · Haynes 230 / 188 · zirconium copper (AMZIRC) · pyrolytic graphite · glass phenolic |
| 🟨 | **NARloy-Z** |

- **Gem story:** the copper–silver–zirconium alloy that lined the Space Shuttle Main Engine's combustion chamber.
- **✗** *plastic:* "be more specific. phenolic counts!" · *Kevlar:* "that's a solid-motor case material."

### D2 · Name a way to cool a rocket combustion chamber.
*Type: small closed set*

| Tier | Answers |
| --- | --- |
| ⬜ | regenerative cooling (regen) · ablative cooling (ablation) |
| 🟩 | film cooling (boundary-layer cooling) · radiative cooling · heat sink (capacitive / heat-soak) |
| 🟧 | transpiration cooling (sweat cooling) · thermal barrier coating (TBC) · water cooling (test-stand chambers) |
| 🟨 | **dump cooling** |

- **Gem story:** coolant runs through the wall and is then dumped overboard instead of being burned. †
- **Note:** there's no 🟪 answer here, which is fine for a small set. The gem carries the ceiling.
- **✗** *air cooling / fans:* "not at 3,000 K."

### D3 · Name a type of rocket nozzle.
*Type: open category*

| Tier | Answers |
| --- | --- |
| ⬜ | converging-diverging (de Laval, CD) · bell · conical |
| 🟥 | aerospike |
| 🟩 | dual-bell · plug · extendible nozzle |
| 🟧 | expansion-deflection (E-D) · linear aerospike · truncated ideal contour (TIC) · thrust-optimized parabolic (TOP) |
| 🟪 | minimum-length nozzle (method of characteristics) · scarfed nozzle |
| 🟨 | **Rao nozzle** (Rao bell) |

- **Gem story:** G.V.R. Rao's 1958 method for the thrust-optimized bell contour. It's still how most bells are drawn.
- **✗** *venturi:* "a venturi is a flow meter: the nozzle's cousin."

### D4 · Name a phenomenon you can see or hear in a rocket exhaust plume.
*Type: open category*

| Tier | Answers |
| --- | --- |
| ⬜ | shock diamonds (Mach diamonds) |
| 🟥 | Mach disk |
| 🟩 | afterburning · flow separation · contrail (condensation trail) · overexpansion (yes, a tier shares the name) |
| 🟧 | barrel shock · expansion fan (Prandtl–Meyer expansion) · base recirculation · underexpansion |
| 🟪 | free shock separation (FSS) · crackle |
| 🟨 | **restricted shock separation** (RSS) |

- **Gem story:** separated flow reattaches to the nozzle wall, and the side loads that come with it have damaged big engine nozzles during sea-level tests.
- **✗** *fire / flame:* "be more specific." · *smoke:* decide explicitly. Kerosene engines can smoke at start, so accept it at ⬜ or reject it, and record the decision.

---

## E. Feed systems and plumbing

### E1 · Name a component you'd find on the P&ID of a pressure-fed liquid rocket.
*Type: open category · generic words are allowed at the Vapor tier*

| Tier | Answers |
| --- | --- |
| ⬜ | valve · tank · pressure transducer (PT) |
| 🟩 | regulator · check valve · relief valve · COPV · quick disconnect (QD) · solenoid valve · thermocouple (TC) · burst disk (rupture disc) |
| 🟧 | dome-loaded regulator · filter · orifice · flex hose · manifold · pressure gauge · needle valve · RTD · load cell |
| 🟪 | excess-flow valve · pyro valve · pneumatic actuator · cryogenic dewar |
| 🟨 | **cavitating venturi** |

- **Gem story:** once the throat flow cavitates, the flow rate stops depending on downstream pressure. It's a passive flow controller with no moving parts.
- **✗** *pump / turbopump:* "not in a pressure-fed system: the gas does the pushing." · *engine:* "that's on there, but name a component."

### E2 · Name a type of valve used in a rocket feed system or GSE (brands don't count).
*Type: exclusion*

| Tier | Answers |
| --- | --- |
| ⬜ | ball valve · solenoid valve |
| 🟩 | check valve · relief valve · needle valve · butterfly valve · gate valve · globe valve |
| 🟧 | poppet valve · motorized valve (MOV) · pneumatically actuated valve · three-way valve · plug valve |
| 🟪 | sleeve valve · excess-flow valve · extended-bonnet cryogenic valve |
| 🟨 | **pyro valve** (squib valve, explosively actuated valve) |

- **Gem story:** a tiny charge opens it (or slams it shut) exactly once. Until then it's perfectly leak-tight.
- **✗** *regulator:* "close, but a regulator isn't a valve type here." · *Swagelok / Marotta:* "that's a brand. which kind of valve?"

### E3 · Name a type of fitting or thread used in high-pressure rocket plumbing (brands count as their fitting type).
*Type: qualified category with an exclusion*

| Tier | Answers |
| --- | --- |
| ⬜ | NPT (pipe thread) · compression fitting (Swagelok) |
| 🟩 | AN (37° flare, MS33656) · JIC · BSPP · flare fitting |
| 🟧 | O-ring boss (ORB, SAE straight thread) · VCR (metal face seal) · O-ring face seal (ORFS) · BSPT · NPS |
| 🟪 | KF flange · ConFlat (CF) · MS flareless † |
| 🟨 | **cone-and-thread** (autoclave fitting) |

- **Gem story:** a coned tube end and a threaded collar, rated for tens of thousands of psi.
- **✗** *hose barb:* "not for high pressure!" · *push-to-connect:* "fine for shop air, not rocket plumbing."

### E4 · Name a reason a pressure-fed rocket's tank pressure might drop during a burn.
*Type: open-ended (the fuzzy slot) · tag answers by concept and keep a big alias list*

| Tier | Answers |
| --- | --- |
| ⬜ | leak · running out of pressurant (empty COPV) |
| 🟩 | regulator droop · blowdown (no regulator) · ullage gas cooling (expansion cooling) · undersized regulator (low Cv) |
| 🟧 | ullage collapse · pressurant condensing · regulator freezing · slosh |
| 🟪 | Joule–Thomson cooling across the regulator † · regulator supply-pressure effect (outlet falls as inlet falls) |
| 🟨 | **pressurant dissolving into LOX** (nitrogen absorption) |

- **Gem story:** cold LOX absorbs nitrogen, which is one reason helium is the classic pressurant.

---

## F. GSE, safety and test ops

### F1 · Name a piece of PPE you'd wear for LOX handling.
*Type: practice · the correctness bar is high*

| Tier | Answers |
| --- | --- |
| ⬜ | face shield · cryogenic gloves (cryo gloves) |
| 🟩 | safety glasses (goggles) · cryogenic apron · closed-toe shoes · long pants · long sleeves |
| 🟧 | flame-resistant clothing (FR) · personal oxygen monitor |
| 🟪 | loose-fitting gloves (so you can fling them off) |
| 🟨 | **pants worn over the boots** (cuffless pants) |

- **Gem story:** a splash runs off your leg instead of pooling inside your shoe.
- **✗** *nitrile gloves:* "thin gloves can freeze to your skin. use loose cryo gloves." · *polyester / fleece:* "synthetics melt, and burn fiercely in oxygen-rich air."

### F2 · Name a test you'd run before a liquid engine's first hotfire.
*Type: open category*

| Tier | Answers |
| --- | --- |
| ⬜ | leak check · cold flow |
| 🟩 | hydrostatic proof test · pneumatic proof (press test) · dry run (valve cycling) · water flow test |
| 🟧 | igniter test · LN2 cold flow (cryogenic proofing) · injector spray / Cd test · sensor calibration · burst test |
| 🟪 | abort / failsafe test · regulator lock-up test · chill-down test · helium mass-spec leak test · solvent rinse / NVR test |
| 🟨 | **black-light (UV) cleanliness inspection** |

- **Gem story:** many hydrocarbons glow under UV light, so a black light can find the oil that a LOX system must never see.

### F3 · Name a word or call you'd hear on a test-day comm loop.
*Type: culture (the fuzzy slot) · needs a hand review of rejected entries after its first run*

| Tier | Answers |
| --- | --- |
| ⬜ | GO · abort · T-minus (countdown) |
| 🟩 | NO-GO · hold · scrub · copy · standby · vent · fire · ignition |
| 🟧 | clear the pad (pad clear) · safe (safing) · armed · recycle · nominal · terminal count |
| 🟪 | mainstage · chill-down complete · wilco · range is clear (range green) |
| 🟨 | **say again** |

- **Gem story:** the radio-standard way to ask for a repeat. In artillery, "repeat" can mean "fire again", which is why "say again" exists.

---

## G. Instrumentation and DAQ

### G1 · Name a sensor you'd put on a liquid rocket engine test stand.
*Type: open category*

| Tier | Answers |
| --- | --- |
| ⬜ | pressure transducer (PT) · thermocouple (TC) · load cell |
| 🟩 | RTD · flow meter · accelerometer · strain gauge · high-speed camera |
| 🟧 | turbine flow meter · Coriolis flow meter · LVDT (position sensor) · microphone (acoustic sensor) · dynamic (high-frequency) pressure sensor · capacitive level sensor |
| 🟪 | pyrometer (IR thermometer) · venturi flow meter · photodiode (flame detector) · gas detector (O2 / LEL) |
| 🟨 | **heat-flux gauge** (Gardon gauge) |

- **Gem story:** a thin constantan disc on a copper heat sink. Heat flux goes in and a millivolt signal comes out.

### G2 · Name something that can make a sensor reading wrong.
*Type: open category · semi-fuzzy*

| Tier | Answers |
| --- | --- |
| ⬜ | noise · bad calibration |
| 🟩 | drift · loose wire (bad connection) · ground loop · temperature effects |
| 🟧 | aliasing · EMI · saturation (out of range) · zero offset · thermal shock |
| 🟪 | water hammer spikes · 60 Hz mains hum · excitation (reference) voltage drift · trapped gas in a sense line |
| 🟨 | **cold-junction compensation error** |

- **Gem story:** a thermocouple only measures a temperature *difference*. Get the reference junction wrong and every reading shifts.

---

## H. Fabrication and assembly

### H1 · Name a manufacturing process used to make liquid rocket engine parts.
*Type: open category*

| Tier | Answers |
| --- | --- |
| ⬜ | CNC machining (machining, milling) · 3D printing (additive manufacturing) |
| 🟩 | turning (lathe) · welding · casting · brazing · drilling · waterjet cutting |
| 🟧 | electrical discharge machining (EDM, wire EDM) · laser powder bed fusion (DMLS, SLM) · spin forming · investment casting · directed energy deposition (DED) |
| 🟪 | explosive forming · diffusion bonding · hot isostatic pressing (HIP) · chemical milling (photo-etching) |
| 🟨 | **electroforming** (electrodeposition) |

- **Gem story:** growing a metal shell atom by atom in a plating bath. It's how classic regeneratively cooled chambers got the outer jacket that closes their cooling channels.
- **✗** *anodizing / painting:* "that's a surface finish, not how the part gets made." · *assembly:* "be more specific: which process?"

### H2 · Name a type of seal used in rocket plumbing or engine joints.
*Type: open category*

| Tier | Answers |
| --- | --- |
| ⬜ | O-ring · PTFE tape (thread tape, Teflon tape) |
| 🟩 | gasket · crush washer · thread sealant (pipe dope) · backup ring |
| 🟧 | face seal · spring-energized seal · metal C-seal · lip seal · valve stem packing (packing) · copper gasket |
| 🟪 | knife-edge seal · bellows seal · metal E-seal |
| 🟨 | **labyrinth seal** |

- **Gem story:** a maze of tiny teeth that never touches the spinning shaft. It just makes leaking very hard. Turbopumps depend on them.
- **✗** *Krytox / grease:* "that's a lubricant, not a seal." · *duct tape:* "please no."

### H3 · Name a way to join two metal parts in rocket hardware.
*Type: open category · subtypes (TIG, orbital) count separately from "welding"*

| Tier | Answers |
| --- | --- |
| ⬜ | welding · bolting (bolts, fasteners) |
| 🟩 | TIG welding · MIG welding · brazing · threaded joint (threading) · soldering · adhesive bonding |
| 🟧 | orbital welding · rivets (riveting) · press fit (interference fit) · flanged joint · electron beam welding |
| 🟪 | diffusion bonding · friction stir welding · shrink fit · inertia (friction) welding · laser welding |
| 🟨 | **explosive welding** (explosion bonding) |

- **Gem story:** a sheet of explosive slams one metal plate into another so fast that they bond. It even joins metals that can't normally be welded together.
- **✗** *duct tape:* "it holds the universe together, but not pressure hardware." · *zip ties:* "not for metal parts."
- **Scheduling:** don't run this on the same day as H1 (both accept diffusion bonding).

---

## I. Physics and math

### I1 · Name a unit of pressure.
*Type: open category · a great warm-up · prefixed units alias to the base unit*

| Tier | Answers |
| --- | --- |
| ⬜ | psi (psia, psig, psid) · pascal (Pa, kPa, MPa) |
| 🟥 | torr |
| 🟩 | bar (mbar) · atmosphere (atm) · millimeters of mercury (mmHg) |
| 🟧 | inches of mercury (inHg) · ksi · technical atmosphere (at, kgf/cm²) · inches of water (inH2O) · pounds per square foot (psf) |
| 🟪 | barye (dyn/cm²) · centimeters of water (cmH2O) · micron of mercury (millitorr) |
| 🟨 | **pièze** (pz) |

- **Gem story:** the pressure unit of the old French metre–tonne–second system, exactly one kilopascal.
- **✗** *newton:* "that's force. pressure is force per area." · *joule:* "energy."

### I2 · Name a dimensionless number or ratio used in rocket engine or fluid design (ratios count).
*Type: open category*

| Tier | Answers |
| --- | --- |
| ⬜ | Mach number · Reynolds number |
| 🟩 | Prandtl · Nusselt · mixture ratio (O/F) · expansion ratio · thrust coefficient (Cf) |
| 🟧 | Weber · Strouhal · Stanton · Froude · Biot · Knudsen · contraction ratio · discharge coefficient (Cd) |
| 🟪 | Damköhler · Bond · cavitation number · Euler · Lewis · Grashof · Péclet |
| 🟨 | **Ohnesorge number** |

- **Gem story:** it weighs viscosity against inertia and surface tension, and predicts how a liquid jet breaks into droplets.
- **✗** *specific impulse:* "Isp has units: seconds." · *c\*:* "that has units (m/s)."

### I3 · Name a quantity you'd find on a liquid rocket engine's spec sheet.
*Type: open category*

| Tier | Answers |
| --- | --- |
| ⬜ | thrust · specific impulse (Isp) |
| 🟩 | chamber pressure (Pc) · mass flow rate · mixture ratio (O/F) · burn time · expansion ratio · dry mass · total impulse |
| 🟧 | characteristic velocity (c\*) · thrust coefficient (Cf) · throat diameter · characteristic length (L\*) · contraction ratio · thrust-to-weight · throttle range |
| 🟪 | restart count · gimbal range · exit pressure · NPSH (net positive suction head) · combustion efficiency (ηc\*) |
| 🟨 | **injector stiffness** (ΔP/Pc) |

- **Gem story:** the injector's pressure drop as a fraction of chamber pressure. Too low, and the chamber "chugs" against the feed system.

### I4 · Name a rocketry or fluid-mechanics concept named after a person (the person or the concept both count).
*Type: eponym · don't schedule it on the same day as I2*

| Tier | Answers |
| --- | --- |
| ⬜ | Tsiolkovsky (rocket equation) · Bernoulli (principle / equation) |
| 🟩 | de Laval (nozzle) · Venturi · Mach · Reynolds · Joule–Thomson (effect) · Hohmann (transfer) |
| 🟧 | Bartz (equation) · Rayleigh (flow / criterion) · Fanno (flow) · Prandtl–Meyer · Darcy–Weisbach · Moody (chart) · Navier–Stokes |
| 🟪 | Rao (nozzle) · Crocco (n–τ model) · Gordon–McBride (CEA) · Dittus–Boelter · Colebrook |
| 🟨 | **Summerfield** (criterion) |

- **Gem story:** a rule of thumb for when flow separates inside an overexpanded nozzle: roughly when wall pressure falls to a third or so of ambient.

---

## J. Wildcard

### J1 · Name something a rocket team always runs out of.
*Type: culture (the fuzzy slot) · brands count · hand-review the rejected entries*

| Tier | Answers |
| --- | --- |
| ⬜ | zip ties · PTFE tape (Teflon tape) |
| 🟩 | O-rings · fittings · nitrogen · LOX · gloves · duct tape · time |
| 🟧 | Kapton tape · isopropyl alcohol (IPA) · Krytox · heat-shrink · ferrules |
| 🟪 | thread sealant · coffee · sleep · funding |
| 🟨 | **Snoop** (leak-detection fluid) |

- **Gem story:** the brand-name bubble liquid you squirt on fittings to find leaks. Every team's bottle is somehow always empty.

---

## A worked Daily Flight

This sample day follows the [composition rules](question-writing.md#composing-a-daily-flight): seven different categories, warm-up first, one physics prompt, one fabrication prompt.

| Burn | Prompt | Category |
| ---: | --- | --- |
| 1 | B2 · Name a part of a liquid rocket engine. | Engine architecture |
| 2 | A1 · Name an oxidizer that has been used in a liquid rocket engine. | Propellants |
| 3 | C1 · Name a type of injector element. | Injectors |
| 4 | E1 · Name a component you'd find on the P&ID of a pressure-fed liquid rocket. | Feed systems |
| 5 | H1 · Name a manufacturing process used to make liquid rocket engine parts. | Fabrication |
| 6 | I2 · Name a dimensionless number or ratio used in rocket engine or fluid design (ratios count). | Physics |
| 7 | F2 · Name a test you'd run before a liquid engine's first hotfire. | Test ops |

**One player's flight:**

| Burn | What happened | Tier | Points | Altitude |
| ---: | --- | --- | ---: | ---: |
| 1 | Types **nozzle** and it's accepted in 3 s. | ⬜ Vapor | 10 | 2,625 m |
| 2 | Weighs *LOX* (a sure 10) against something riskier, and types **nitrous oxide**. | 🟩 Nominal | 30 | 10,500 m |
| 3 | Thinks they're being clever with **pintle**… | 🟥 Overexpanded | 15 | 14,438 m |
| 4 | Types *cavitating venturie*, which shows "corrects to **cavitating venturi**: submit again to confirm". They resubmit, and the gold reveal plays with the story. | 🟨 One in a Propillion | 100 | 40,688 m |
| 5 | Tries *anodizing*, which shows "that's a surface finish, not how the part gets made. try again". Then types **EDM**. | 🟧 Hot Fire | 60 | 56,438 m |
| 6 | Tries *Isp*, which shows "Isp has units: seconds. try again". Then types **Weber**. | 🟧 Hot Fire | 60 | 72,188 m |
| 7 | Second-guesses between *cold flow* and something deeper, and the clock runs out. "burnout. the clock beat you to it." | ⬛ Scrub | 0 | 72,188 m |

The rocket passes these markers on the way up: Eiffel Tower, Burj Khalifa, 10,000 ft, Everest, airliners, **THE STRATOSPHERE**, max-Q, Concorde, the Armstrong limit, the U-2, ozone, weather balloons, Baumgartner's and Eustace's jumps, and **THE MESOSPHERE**.

**Results:**

- Score **275**, altitude **72.19 km**.
- Band: 🟧 Hot Fire, *"Hot fire. Up where shooting stars burn up."*
- The manifest shows, for burn 7, that *black-light (UV) cleanliness inspection* was the gem.

**Share text:**

```
Propillion #1 · 275  ⬜🟩🟥🟨🟧🟧⬛
```
