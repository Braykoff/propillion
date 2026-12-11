// Answer normalization and matching. design/gameplay.md §3.
// Keep normalize(), loose() and fuzzyLimit() identical to tools/validate.py.

export function normalize(text) {
  let s = String(text ?? '').normalize('NFKD').replace(/[̀-ͯ]/g, '');
  s = s.toLowerCase().replace(/&/g, ' and ');
  s = s.replace(/[^a-z0-9+* ]/g, ' ').replace(/\s+/g, ' ').trim();
  const m = s.match(/^(the|a|an) (.+)$/);
  return m ? m[2] : s;
}

export function loose(text) {
  return normalize(text).replace(/\+/g, ' ').replace(/\band\b/g, ' ').replace(/\s+/g, ' ').trim();
}

export function fuzzyLimit(key) {
  const n = key.length;
  if (n <= 4) return 0;
  if (n <= 8) return 1;
  return 2;
}

// Optimal string alignment distance, with an early exit once it exceeds `max`.
export function osaDistance(a, b, max = Infinity) {
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > max) return max + 1;
  let prev2 = null, prev = Array.from({ length: lb + 1 }, (_, j) => j), cur;
  for (let i = 1; i <= la; i++) {
    cur = [i];
    let rowMin = i;
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev2 = prev; prev = cur;
  }
  return prev[lb];
}

function variants(norm) {
  const out = [norm, norm.replace(/ /g, '')];
  if (norm.length > 3 && norm.endsWith('es')) out.push(norm.slice(0, -2));
  if (norm.length > 3 && norm.endsWith('s')) out.push(norm.slice(0, -1));
  return out;
}

/** Display text for an answer (pairs joined with " + "). */
export function displayAnswer(answer) {
  if (!Array.isArray(answer.answer)) return answer.answer;
  return answer.answer.map((p) => (p === '*' ? 'anything' : p)).join(' + ');
}

/**
 * Build a matcher for one prompt. match(input) returns one of:
 *   { type: 'ignore' }                       too short / empty
 *   { type: 'accept', index }                exact
 *   { type: 'fuzzy', index, norm }           needs confirmation (or auto-accept)
 *   { type: 'ambiguous' }                    close to answers of different tiers
 *   { type: 'custom', message }              a prompt-specific near-miss
 *   { type: 'needPair' }                     pair prompt, only one half given
 *   { type: 'reject' }                       nothing matched
 */
export function buildMatcher(prompt) {
  const answers = prompt.answers;
  const rejections = new Map();
  for (const r of prompt.rejections ?? []) {
    for (const m of r.match ?? []) rejections.set(loose(m), r.message);
  }
  const customFor = (input) => rejections.get(loose(input));

  if (prompt.kind === 'pair') return pairMatcher(answers, customFor);

  // single
  const exact = new Map();           // key -> answer index
  const keys = [];                   // [key, index]
  answers.forEach((a, i) => {
    for (const raw of [a.answer, ...(a.aliases ?? [])]) {
      const k = normalize(raw);
      if (k.length < 2) continue;
      for (const v of [k, k.replace(/ /g, '')]) {
        if (!exact.has(v)) { exact.set(v, i); keys.push([v, i]); }
      }
    }
  });

  return {
    match(input) {
      const norm = normalize(input);
      if (norm.length < 2) return { type: 'ignore' };
      for (const v of variants(norm)) if (exact.has(v)) return { type: 'accept', index: exact.get(v) };
      const custom = customFor(input);
      if (custom) return { type: 'custom', message: custom };
      const f = fuzzyFind(norm, keys, answers);
      if (f) return f.ambiguous ? { type: 'ambiguous' } : { type: 'fuzzy', index: f.index, norm };
      return { type: 'reject' };
    },
  };
}

function fuzzyFind(norm, keys, answers) {
  let best = Infinity, hits = [];
  for (const [k, i] of keys) {
    const lim = fuzzyLimit(k);
    if (!lim) continue;
    const d = osaDistance(norm, k, lim);
    if (d > lim) continue;
    if (d < best) { best = d; hits = [i]; } else if (d === best && !hits.includes(i)) hits.push(i);
  }
  if (!hits.length) return null;
  const tiers = new Set(hits.map((i) => answers[i].tier));
  if (tiers.size > 1) return { ambiguous: true };
  return { index: hits[0] };
}

function pairMatcher(answers, customFor) {
  // For each answer, two key sets (one per half). '*' means "anything".
  const sides = answers.map((a) => {
    const al = a.aliases ?? [[], []];
    return [0, 1].map((s) => {
      if (a.answer[s] === '*') return { any: true, keys: [] };
      const ks = [a.answer[s], ...(al[s] ?? [])].map(normalize).filter((k) => k.length >= 2);
      return { any: false, keys: [...new Set(ks.flatMap((k) => [k, k.replace(/ /g, '')]))] };
    });
  });

  // 0 = exact, 1 = fuzzy, -1 = no match
  const partScore = (side, part) => {
    if (side.any) return part.length >= 1 ? 0 : -1;
    for (const v of variants(part)) if (side.keys.includes(v)) return 0;
    for (const k of side.keys) {
      const lim = fuzzyLimit(k);
      if (lim && osaDistance(part, k, lim) <= lim) return 1;
    }
    return -1;
  };

  return {
    match(input) {
      const norm = normalize(input);
      if (norm.length < 2) return { type: 'ignore' };
      const custom = customFor(input);
      const raw = String(input).split(/\s*(?:\+|\/|,|&|;|\band\b|\bwith\b|\bvs\.?\b)\s*/i).map((p) => normalize(p)).filter(Boolean);
      if (raw.length !== 2) return custom ? { type: 'custom', message: custom } : { type: 'needPair' };
      const [p, q] = raw;
      const exactHits = [], fuzzyHits = [];
      answers.forEach((a, i) => {
        const [s0, s1] = sides[i];
        const opts = [[partScore(s0, p), partScore(s1, q)], [partScore(s0, q), partScore(s1, p)]];
        for (const [x, y] of opts) {
          if (x < 0 || y < 0) continue;
          if (x === 0 && y === 0) { if (!exactHits.includes(i)) exactHits.push(i); }
          else if (!fuzzyHits.includes(i)) fuzzyHits.push(i);
        }
      });
      // Prefer an exact match on a specific pair over the "anything" wildcard.
      if (exactHits.length) {
        const specific = exactHits.find((i) => !answers[i].answer.includes('*'));
        return { type: 'accept', index: specific ?? exactHits[0] };
      }
      if (custom) return { type: 'custom', message: custom };
      if (fuzzyHits.length) {
        const tiers = new Set(fuzzyHits.map((i) => answers[i].tier));
        if (tiers.size > 1) return { type: 'ambiguous' };
        return { type: 'fuzzy', index: fuzzyHits[0], norm };
      }
      return { type: 'reject' };
    },
  };
}

