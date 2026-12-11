// Tier, scoring and band constants. See design/gameplay.md §4 and design/style-guide.md.

export const ROUNDS = 7;
export const BURN_MS = 25_000;      // answering window per prompt
export const M_PER_POINT = 262.5;   // altitude per point: 700 points = 183.75 km apogee
export const SPACE_SCORE = Math.ceil(100_000 / M_PER_POINT); // 381: crosses the Kármán line (100 km)
export const MAX_SCORE = 700;

// square = the tier's color in the share grid. Keep the CSS .t-* colors close to these.
export const TIERS = {
  vapor:        { id: 'vapor',        name: 'Vapor',               points: 10,  square: '⬜', glyph: '○', blurb: 'The answer everyone blurts out. Boils off on contact.' },
  overexpanded: { id: 'overexpanded', name: 'Overexpanded',        points: 15,  square: '🟥', glyph: '◇', blurb: 'Too clever by half. Everyone reaches for it.' },
  nominal:      { id: 'nominal',      name: 'Nominal',             points: 30,  square: '🟩', glyph: '●', blurb: 'Solid, right on the predicted curve.' },
  hotfire:      { id: 'hotfire',      name: 'Hot Fire',            points: 60,  square: '🟧', glyph: '▲', blurb: 'Genuinely uncommon. Burned all the way.' },
  deepthrottle: { id: 'deepthrottle', name: 'Deep Throttle',       points: 85,  square: '🟪', glyph: '◆', blurb: 'True obscurity. Few throttle this deep.' },
  gem:          { id: 'gem',          name: 'One in a Propillion', points: 100, square: '🟨', glyph: '★', blurb: 'The designated gem. Edge of space.' },
  scrub:        { id: 'scrub',        name: 'Scrubbed',            points: 0,   square: '⬛', glyph: '✕', blurb: '' },
};

export const TIER_ORDER = ['vapor', 'overexpanded', 'nominal', 'hotfire', 'deepthrottle', 'gem'];

// Height of each tier on the results "flight log" tape (0 = ground, 1 = top).
export const TIER_HEIGHT = { scrub: 0, vapor: 0.07, overexpanded: 0.18, nominal: 0.32, hotfire: 0.6, deepthrottle: 0.85, gem: 1 };

// Score bands; altitudes at 262.5 m per point are in the comments.
export const BANDS = [
  { min: 0,   max: 150, tier: 'vapor',        name: 'Vapor',               verdict: 'Vapor. Plenty of sky left up there.' },             // 0–39 km
  { min: 151, max: 250, tier: 'nominal',      name: 'Nominal',             verdict: 'Nominal. Right on the predicted curve.' },          // 40–66 km
  { min: 251, max: 320, tier: 'hotfire',      name: 'Hot Fire',            verdict: 'Hot fire. Up where shooting stars burn up.' }, // 66–84 km
  { min: 321, max: 380, tier: 'deepthrottle', name: 'Deep Throttle',       verdict: 'Deep throttle. Knocking on the Kármán line.' },     // 84–99.75 km
  { min: 381, max: 549, tier: 'space',        name: 'Space',               verdict: 'Space. You crossed the Kármán line.' },             // 100–144 km
  { min: 550, max: 700, tier: 'gem',          name: 'One in a Propillion', verdict: 'One in a propillion. Higher than the auroras. Absurd.' }, // 144–184 km
];

export function bandFor(score) {
  return BANDS.find((b) => score >= b.min && score <= b.max) ?? BANDS[0];
}

export const SCRUB_TYPED = 'never left the pad.';
export const SCRUB_EMPTY = 'burnout. the clock beat you to it.';
