// Propillion: the Daily Flight. design/gameplay.md + design/architecture.md.
import {
  TIERS, TIER_ORDER, TIER_HEIGHT, BANDS, bandFor, ROUNDS, BURN_MS, M_PER_POINT, SPACE_SCORE,
  SCRUB_TYPED, SCRUB_EMPTY,
} from './tiers.js';
import { buildMatcher, normalize, displayAnswer } from './match.js';
import * as store from './storage.js';
import { Scene } from './scene.js';
import { Sfx } from './audio.js';
import { rocketIconURL } from './sprites.js';
import { CONFIG } from './config.js';

const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const els = {
  hud: $('#hud'), hudAlt: $('#hud-alt'), hudScore: $('#hud-score'), hudRound: $('#hud-round'), hudDots: $('#hud-dots'),
  screens: { loading: $('#screen-loading'), error: $('#screen-error'), intro: $('#screen-intro'), play: $('#screen-play'), results: $('#screen-results') },
  errorMsg: $('#error-msg'), btnRetry: $('#btn-retry'),
  introFlight: $('#intro-flight'), introNotice: $('#intro-notice'), btnBegin: $('#btn-begin'),
  promptCard: $('#prompt-card'), promptLabel: $('#prompt-label'), promptText: $('#prompt-text'),
  reveal: $('#reveal'),
  form: $('#answer-form'), input: $('#answer'), btnFire: $('#btn-fire'), feedback: $('#feedback'),
  burn: $('#burn'), burnFill: $('#burn-fill'), burnSecs: $('#burn-secs'), btnNext: $('#btn-next'),
  results: $('#results'),
  btnSound: $('#btn-sound'), btnHelp: $('#btn-help'), btnSettings: $('#btn-settings'),
  dlgHelp: $('#dlg-help'), dlgSettings: $('#dlg-settings'), settingsForm: $('#settings-form'),
  helpTiers: $('#help-tiers'), flash: $('#flash'), stamp: $('#stamp'), toast: $('#toast'), live: $('#sr-live'),
};

const state = {
  daily: null,
  settings: store.getSettings(),
  cur: null,
  matcher: null,
  view: 'loading',
  raf: 0,
  lastTick: 0,
  autoNext: 0,
  results: null,
  timers: [],
};

const scene = new Scene($('#sky'), $('#fx'));
const sfx = new Sfx();

scene.onAlt = (m) => { if (state.view === 'play') els.hudAlt.textContent = fmtAlt(m); };
scene.onSpace = () => {
  sfx.play('space');
  stamp('SPACE', 'you crossed the kármán line');
};

// ---- formatting ---------------------------------------------------------------------
function fmtAlt(m) {
  return state.settings.units === 'ft'
    ? `${Math.round(m * 3.28084).toLocaleString('en-US')} ft`
    : `${Math.round(m).toLocaleString('en-US')} m`;
}
function fmtAltBig(m) {
  return state.settings.units === 'ft'
    ? `${Math.round(m * 3.28084).toLocaleString('en-US')} ft`
    : `${(m / 1000).toFixed(2)} km`;
}
function fmtDate(iso) {
  const [y, mo, d] = String(iso).split('-').map(Number);
  if (!y) return '';
  return new Date(Date.UTC(y, mo - 1, d)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}
const scoreOf = (results) => results.reduce((s, r) => s + (r ? r.points : 0), 0);
// A tier is shown by its color alone: a flat pixel block (colorblind mode adds the glyph inside).
const icon = (tier, cls = '', label = '') =>
  `<span class="ticon ${cls} t-${tier}"${label ? ` role="img" aria-label="${esc(label)}" title="${esc(label)}"` : ' aria-hidden="true"'}><span class="ticon-glyph">${TIERS[tier]?.glyph ?? ''}</span></span>`;
const glyph = (tier) => `<span class="glyph" aria-hidden="true">${TIERS[tier].glyph}</span>`;

function announce(msg) { els.live.textContent = ''; requestAnimationFrame(() => { els.live.textContent = msg; }); }

let toastTimer = 0;
function toast(msg, ms = 2600) {
  els.toast.textContent = msg;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), ms);
}

function stamp(big, small) {
  els.stamp.innerHTML = `<div class="stamp-big">${esc(big)}</div><div class="stamp-small">${esc(small)}</div>`;
  els.stamp.classList.remove('show');
  void els.stamp.offsetWidth;
  els.stamp.classList.add('show');
}

function flash(kind = 'ignite') {
  els.flash.className = 'flash';
  void els.flash.offsetWidth;
  els.flash.classList.add(kind);
}

function show(view) {
  state.view = view;
  for (const [k, el] of Object.entries(els.screens)) el.hidden = k !== view;
  els.hud.hidden = view !== 'play';
  document.body.dataset.view = view;
}

// ---- settings -----------------------------------------------------------------------
function applySettings() {
  const s = state.settings;
  sfx.setEnabled(s.sound);
  scene.setLowPower(s.lowPower);
  document.documentElement.classList.toggle('cb', s.colorblind);
  document.documentElement.classList.toggle('lowpower', s.lowPower);
  els.btnSound.textContent = s.sound ? '♪' : '×';
  els.btnSound.setAttribute('aria-pressed', String(s.sound));
  els.btnSound.title = s.sound ? 'sound on' : 'sound off';
  if (state.view === 'play') els.hudAlt.textContent = fmtAlt(scene.alt);
}

function saveSettings() { store.setSettings(state.settings); applySettings(); }

function initSettingsForm() {
  const f = els.settingsForm;
  for (const input of f.querySelectorAll('input[type=checkbox]')) input.checked = !!state.settings[input.name];
  f.querySelector('select[name=units]').value = state.settings.units;
  f.addEventListener('change', (e) => {
    const t = e.target;
    state.settings[t.name] = t.type === 'checkbox' ? t.checked : t.value;
    saveSettings();
    if (state.view === 'results' && state.results) renderResults(state.results, false);
  });
}

function initHelp() {
  els.helpTiers.innerHTML = TIER_ORDER.map((t) => `
    <tr class="t-${t}"><td>${icon(t)}</td><td class="tname">${glyph(t)}${esc(TIERS[t].name)}</td><td class="num">${TIERS[t].points}</td><td>${esc(TIERS[t].blurb)}</td></tr>`).join('')
    + `<tr class="t-scrub"><td>${icon('scrub')}</td><td class="tname">${glyph('scrub')}Scrub</td><td class="num">0</td><td>No accepted answer before burnout.</td></tr>`;
}

// ---- boot & routing -------------------------------------------------------------------
async function loadDaily() {
  let res;
  try { res = await fetch(CONFIG.dataUrl, { cache: 'no-store' }); } catch { throw { kind: 'missing' }; }
  if (!res.ok) throw { kind: 'missing' };
  let d;
  try { d = await res.json(); } catch { throw { kind: 'missing' }; }
  if (d.format !== 1) throw { kind: 'format' };
  if (!Number.isInteger(d.flight) || !Array.isArray(d.prompts) || d.prompts.length !== ROUNDS) throw { kind: 'missing' };
  return d;
}

async function boot() {
  show('loading');
  try {
    await document.fonts?.ready;
  } catch { /* fonts are optional */ }
  try {
    state.daily = await loadDaily();
  } catch (e) {
    showError(e.kind);
    return;
  }
  if (!store.available()) toast("your results won't be saved in this browser.", 5000);
  route();
}

function showError(kind) {
  show('error');
  scene.setMode('pad');
  els.errorMsg.textContent = kind === 'format'
    ? 'please refresh: propillion was updated.'
    : "today's flight hasn't rolled out yet. check back soon.";
}

function route() {
  clearTimers();
  const d = state.daily;
  const flights = store.getFlights();
  let cur = store.getCurrent();
  let notice = '';
  if (cur && flights[cur.flight]) { store.clearCurrent(); cur = null; }
  if (cur && cur.flight < d.flight) {
    closeOut(cur);
    cur = null;
    notice = 'your last flight ended before you finished it. unflown burns were scrubbed.';
  }
  if (cur) { resume(cur); return; }
  const done = store.getFlights()[d.flight];
  if (done) { showResults(done, false); return; }
  showIntro(notice);
}

function clearTimers() {
  cancelAnimationFrame(state.raf);
  clearTimeout(state.autoNext);
  state.timers.forEach(clearInterval);
  state.timers = [];
}

// ---- intro ----------------------------------------------------------------------------
function showIntro(notice = '') {
  show('intro');
  state.cur = null;
  scene.setDim(0);
  scene.setGold(false);
  scene.setAltitude(0);
  scene.setMode('pad');
  els.introFlight.textContent = `Flight #${state.daily.flight} · ${fmtDate(state.daily.date)}`;
  els.introNotice.textContent = notice;
  els.introNotice.hidden = !notice;
  els.btnBegin.focus({ preventScroll: true });
}

function begin() {
  sfx.unlock();
  sfx.play('click');
  store.requestPersistence();
  const d = state.daily;
  state.cur = {
    flight: d.flight, date: d.date, snapshot: d,
    round: 0, phase: 'burning', clockStart: Date.now(),
    draft: '', pending: null, results: [], startedAt: Date.now(),
  };
  saveCur();
  startRound(true);
}

function saveCur() { if (state.cur) store.setCurrent(state.cur); }

// ---- rounds ---------------------------------------------------------------------------
function renderDots() {
  const cur = state.cur;
  els.hudDots.innerHTML = Array.from({ length: ROUNDS }, (_, i) => {
    const r = cur.results[i];
    const cls = r ? `dot done t-${r.tier}` : i === cur.round ? 'dot current' : 'dot';
    return `<span class="${cls}" title="burn ${i + 1}${r ? ': ' + TIERS[r.tier].name : ''}"></span>`;
  }).join('');
}

// fresh = the round's clock just started (not a resume after a reload).
function startRound(fresh = false) {
  clearTimers();
  show('play');
  const cur = state.cur;
  const p = cur.snapshot.prompts[cur.round];
  state.matcher = buildMatcher(p);
  const score = scoreOf(cur.results);
  scene.setDim(0);
  scene.setGold(false);
  scene.setAltitude(score * M_PER_POINT);
  if (cur.phase !== 'burning') { cur.phase = 'burning'; saveCur(); } // older saves had a preview phase
  scene.setMode('idle');

  els.hudScore.textContent = score;
  els.hudAlt.textContent = fmtAlt(score * M_PER_POINT);
  els.hudRound.textContent = `BURN ${cur.round + 1} OF ${ROUNDS}`;
  renderDots();

  els.promptLabel.textContent = `BURN ${cur.round + 1} OF ${ROUNDS}`;
  els.promptText.textContent = p.text;
  els.promptCard.classList.remove('enter');
  void els.promptCard.offsetWidth;
  els.promptCard.classList.add('enter');

  els.reveal.hidden = true;
  els.reveal.className = 'reveal';
  els.btnNext.hidden = true;
  els.form.hidden = false;
  els.burn.hidden = false;
  els.input.value = cur.draft || '';
  els.input.disabled = false;
  els.btnFire.disabled = false;
  setFeedback('');
  if (cur.pending) showCorrection(cur.pending.typed, cur.pending.index);
  state.lastTick = 0;
  els.burn.classList.remove('low');
  els.input.focus({ preventScroll: true });
  if (fresh) { sfx.play('go'); flash('ignite'); }
  announce(`burn ${cur.round + 1} of ${ROUNDS}. ${p.text} 25 seconds.`);
  tick();
}

function tick() {
  const cur = state.cur;
  if (!cur || state.view !== 'play' || cur.phase === 'between') return;
  const now = Date.now();
  const left = cur.clockStart + BURN_MS - now;
  if (left <= 0) { scrubRound(); return; }
  els.burnFill.style.transform = `scaleX(${(left / BURN_MS).toFixed(4)})`;
  els.burnSecs.textContent = (left / 1000).toFixed(1) + ' s';
  const sec = Math.ceil(left / 1000);
  if (left < 5000) {
    els.burn.classList.add('low');
    if (sec !== state.lastTick) {
      state.lastTick = sec;
      sfx.play(sec === 3 ? 'warn' : 'tick');
      if (sec === 5) announce('5 seconds left');
    }
  }
  state.raf = requestAnimationFrame(tick);
}

function setFeedback(text, kind = '') {
  els.feedback.className = `feedback ${kind}`;
  els.feedback.textContent = text;
}

function showCorrection(typed, index) {
  const a = state.cur.snapshot.prompts[state.cur.round].answers[index];
  els.feedback.className = 'feedback correct';
  els.feedback.innerHTML = `"${esc(typed)}" corrects to <b>${esc(displayAnswer(a))}</b>: submit again to confirm · or edit`;
}

function onSubmit() {
  const cur = state.cur;
  if (!cur || cur.phase !== 'burning') return;
  if (Date.now() >= cur.clockStart + BURN_MS) { scrubRound(); return; }
  const text = els.input.value;
  const norm = normalize(text);
  if (cur.pending && norm === cur.pending.norm) { acceptAnswer(cur.pending.index, text); return; }
  const r = state.matcher.match(text);
  const prompt = cur.snapshot.prompts[cur.round];
  switch (r.type) {
    case 'ignore': return;
    case 'accept': acceptAnswer(r.index, text); return;
    case 'fuzzy':
      if (!state.settings.corrections) { acceptAnswer(r.index, text); return; }
      cur.pending = { norm, index: r.index, typed: text.trim() };
      saveCur();
      showCorrection(text.trim(), r.index);
      sfx.play('correct');
      announce(els.feedback.textContent);
      return;
    case 'ambiguous': reject('close to more than one answer. be more specific.'); return;
    case 'custom': reject(`${r.message} try again`); return;
    case 'needPair': reject(prompt.kind === 'pair' ? 'name both halves of the pair (like "a + b"). try again' : 'try again'); return;
    default: reject(`"${text.trim()}": no ignition. try again`);
  }
}

function reject(msg) {
  const cur = state.cur;
  cur.pending = null;
  sfx.play('reject');
  setFeedback(msg, 'bad');
  announce(msg);
  els.form.classList.remove('shake');
  void els.form.offsetWidth;
  els.form.classList.add('shake');
  if (state.settings.clearRejected) { els.input.value = ''; cur.draft = ''; } else els.input.select();
  saveCur();
}

function acceptAnswer(index, typed) {
  const a = state.cur.snapshot.prompts[state.cur.round].answers[index];
  finishRound({ typed, answer: displayAnswer(a), tier: a.tier, story: a.story || '' });
}

function scrubRound() {
  finishRound({ typed: state.cur.draft || els.input.value || '', answer: null, tier: 'scrub' });
}

async function finishRound(res) {
  cancelAnimationFrame(state.raf);
  const cur = state.cur;
  const p = cur.snapshot.prompts[cur.round];
  const tier = TIERS[res.tier];
  cur.results[cur.round] = {
    promptId: p.id, prompt: p.text, typed: String(res.typed || '').trim(),
    answer: res.answer, tier: res.tier, points: tier.points,
  };
  cur.phase = 'between';
  cur.pending = null;
  cur.draft = '';
  saveCur();

  const score = scoreOf(cur.results);
  els.input.disabled = true;
  els.btnFire.disabled = true;
  els.form.hidden = true;
  els.burn.hidden = true;
  setFeedback('');
  renderDots();
  els.hudScore.textContent = score;

  // Reveal chip.
  const scrub = res.tier === 'scrub';
  const blurb = scrub ? (cur.results[cur.round].typed ? SCRUB_TYPED : SCRUB_EMPTY) : res.tier === 'gem' ? res.story : tier.blurb;
  els.reveal.className = `reveal t-${res.tier}${res.tier === 'gem' ? ' gem' : ''}`;
  els.reveal.innerHTML = `
    ${icon(res.tier, 'reveal-icon')}
    <div class="reveal-body">
      <div class="reveal-name">${glyph(res.tier)}${esc(scrub ? 'SCRUBBED' : tier.name)}${scrub ? '' : ` <span class="reveal-pts">+${tier.points}</span>`}</div>
      ${scrub ? '' : `<div class="reveal-answer">${esc(res.answer)}</div>`}
      <div class="reveal-blurb">${esc(blurb)}</div>
    </div>`;
  els.reveal.hidden = false;
  announce(scrub ? `scrubbed. ${blurb}` : `${tier.name}, plus ${tier.points}. ${res.answer}. ${blurb}`);

  if (scrub) {
    sfx.play('scrub');
    scene.setMode('scrub');
    await wait(1100);
    scene.setMode('coast');
  } else {
    sfx.play(res.tier === 'gem' ? 'gem' : 'tier', res.tier);
    sfx.play('ignite');
    flash(res.tier === 'gem' ? 'gold' : 'ignite');
    scene.setGold(res.tier === 'gem');
    scene.shake(res.tier === 'gem' ? 3 : 2, 500);
    scene.setMode('burn');
    await scene.climbTo(score * M_PER_POINT, 900 + tier.points * 16);
    scene.setMode('coast');
    els.hudAlt.textContent = fmtAlt(score * M_PER_POINT);
  }

  if (state.cur !== cur) return;
  if (cur.round >= ROUNDS - 1) {
    await wait(1200);
    scene.setGold(false);
    completeFlight();
    return;
  }
  els.btnNext.hidden = false;
  els.btnNext.focus({ preventScroll: true });
  state.autoNext = setTimeout(next, 5000);
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function next() {
  clearTimeout(state.autoNext);
  const cur = state.cur;
  if (!cur || cur.phase !== 'between') return;
  sfx.play('click');
  cur.round += 1;
  cur.phase = 'burning';
  cur.clockStart = Date.now();
  saveCur();
  startRound(true);
}

function buildResult(cur) {
  const rounds = Array.from({ length: ROUNDS }, (_, i) => cur.results[i] || {
    promptId: cur.snapshot.prompts[i].id, prompt: cur.snapshot.prompts[i].text,
    typed: i === cur.round ? (cur.draft || '') : '', answer: null, tier: 'scrub', points: 0,
  });
  return { flight: cur.flight, date: cur.date, rounds, total: scoreOf(rounds), finishedAt: Date.now(), snapshot: cur.snapshot };
}

function completeFlight() {
  const result = buildResult(state.cur);
  store.saveFlight(result);
  store.clearCurrent();
  state.cur = null;
  showResults(result, true);
}

function closeOut(cur) {
  store.saveFlight(buildResult(cur));
  store.clearCurrent();
}

function resume(cur) {
  state.cur = cur;
  if (cur.phase === 'between') {
    if (cur.results.filter(Boolean).length >= ROUNDS) { completeFlight(); return; }
    next();
    return;
  }
  startRound();
  if (Date.now() >= cur.clockStart + BURN_MS) scrubRound();
}

// ---- results ----------------------------------------------------------------------------
function computeStats(currentFlight) {
  const flights = store.getFlights();
  const nums = Object.keys(flights).map(Number).sort((a, b) => a - b);
  const totals = nums.map((n) => flights[n].total);
  let best = 0, run = 0, prev = null;
  for (const n of nums) { run = prev !== null && n === prev + 1 ? run + 1 : 1; best = Math.max(best, run); prev = n; }
  let current = 0;
  const last = nums[nums.length - 1];
  if (last !== undefined && last >= currentFlight - 1) {
    current = 1;
    for (let i = nums.length - 2; i >= 0 && nums[i] === nums[i + 1] - 1; i--) current++;
  }
  const tiers = Object.fromEntries([...TIER_ORDER, 'scrub'].map((t) => [t, 0]));
  for (const n of nums) for (const r of flights[n].rounds) tiers[r.tier] = (tiers[r.tier] || 0) + 1;
  return {
    flown: nums.length,
    avg: nums.length ? Math.round(totals.reduce((a, b) => a + b, 0) / nums.length) : 0,
    best: totals.length ? Math.max(...totals) : 0,
    streak: current,
    bestStreak: best,
    tiers,
  };
}

function shareText(result) {
  const grid = result.rounds.map((r) => TIERS[r.tier].square).join('');
  let t = `Propillion #${result.flight} · ${result.total}  ${grid}`;
  if (state.settings.shareLink) t += `  ${location.origin}${location.pathname}`;
  return t;
}

function showResults(result, justFinished) {
  clearTimers();
  state.results = result;
  show('results');
  scene.setGold(false);
  if (!justFinished) scene.setAltitude(result.total * M_PER_POINT);
  scene.setMode('coast');
  scene.setDim(0.3);
  renderResults(result, justFinished);
  startResultTimers(result);
}

function renderResults(result, animate) {
  const alt = result.total * M_PER_POINT;
  const band = bandFor(result.total);
  const stats = computeStats(state.daily?.flight ?? result.flight);
  const snap = result.snapshot;
  const space = result.total >= SPACE_SCORE;

  const logCols = result.rounds.map((r, i) => `
    <div class="log-col" style="--x:${((i + 0.5) / ROUNDS) * 100}%; --h:${TIER_HEIGHT[r.tier] * 100}%">
      <div class="log-stem t-${r.tier}"></div>
      ${icon(r.tier, 'log-icon', `burn ${i + 1}: ${TIERS[r.tier].name}`)}
      <div class="log-n">${i + 1}</div>
    </div>`).join('');
  const logAxis = TIER_ORDER.map((t) => `<div class="log-tick t-${t}" style="--h:${TIER_HEIGHT[t] * 100}%"><span>${esc(TIERS[t].name)}</span></div>`).join('');

  const manifest = result.rounds.map((r, i) => {
    const prompt = snap?.prompts?.find((p) => p.id === r.promptId) ?? snap?.prompts?.[i];
    const gem = prompt?.answers?.find((a) => a.tier === 'gem');
    let body;
    if (prompt) {
      const groups = TIER_ORDER.slice().reverse().map((t) => {
        const list = prompt.answers.filter((a) => a.tier === t).map((a) => displayAnswer(a)).sort((a, b) => a.localeCompare(b));
        if (!list.length) return '';
        return `<div class="ans-group t-${t}" data-tier="${t}"><div class="ans-tier">${icon(t)}${glyph(t)}${esc(TIERS[t].name)} <span class="num">${TIERS[t].points}</span></div><ul>${list.map((x) => `<li${x === r.answer ? ' class="mine"' : ''}>${esc(x)}</li>`).join('')}</ul></div>`;
      }).join('');
      const chips = `<div class="chips" role="group" aria-label="Filter answers by tier"><button type="button" class="chip on" data-filter="all">all</button>${TIER_ORDER.slice().reverse().map((t) => `<button type="button" class="chip t-${t}" data-filter="${t}">${icon(t)}<span class="sr-only">${esc(TIERS[t].name)}</span></button>`).join('')}</div>`;
      body = `${gem ? `<p class="gem-line">${icon('gem')}<b>${esc(displayAnswer(gem))}</b>: ${esc(gem.story)}</p>` : ''}${chips}<div class="ans-groups">${groups}</div>`;
    } else {
      body = '<p class="muted">the full answer list is only kept for your latest flight.</p>';
    }
    const yours = r.tier === 'scrub' ? (r.typed ? `scrubbed · you tried "${esc(r.typed)}"` : 'scrubbed') : esc(r.answer);
    return `
      <details class="row t-${r.tier}">
        <summary>
          <span class="row-n">${i + 1}</span>${icon(r.tier, 'row-icon')}
          <span class="row-main"><span class="row-prompt">${esc(r.prompt)}</span><span class="row-answer">${yours}</span></span>
          <span class="row-pts">${r.points ? '+' + r.points : '0'}</span>
        </summary>
        <div class="row-body">${body}</div>
      </details>`;
  }).join('');

  const telemetry = BANDS.map((b) => `
    <tr class="${b === band ? 'here ' : ''}t-${b.tier}"><td>${icon(b.tier)}</td><td class="num">${b.max >= 700 ? `${b.min}+` : `${b.min}–${b.max}`}</td><td>${esc(b.verdict)}</td></tr>`).join('');

  const maxTier = Math.max(1, ...Object.values(stats.tiers));
  const hist = [...TIER_ORDER, 'scrub'].map((t) => `
    <div class="hist-row t-${t}">${icon(t)}<span class="hist-name">${esc(t === 'scrub' ? 'Scrub' : TIERS[t].name)}</span><span class="hist-bar"><span style="width:${(stats.tiers[t] / maxTier) * 100}%"></span></span><span class="num">${stats.tiers[t]}</span></div>`).join('');

  const canShare = typeof navigator.share === 'function';
  els.results.innerHTML = `
    <div class="res-head">
      <span class="res-logo">PROPILLION</span>
      <span class="res-flight">Flight #${result.flight} complete · ${esc(fmtDate(result.date))}</span>
    </div>
    <div id="new-flight" class="new-flight" hidden><span>a new flight is ready.</span><button type="button" class="btn primary" id="btn-new-flight">▲ FLY TODAY'S FLIGHT</button></div>
    <div class="res-score ${animate ? 'pop' : ''}">
      <img class="res-rocket" src="${rocketIconURL(space)}" alt="">
      <div>
        <div class="res-big">${result.total}</div>
        <div class="res-alt">${fmtAltBig(alt)}</div>
      </div>
      ${space ? '<div class="space-badge">SPACE · you crossed the Kármán line</div>' : ''}
    </div>
    <p class="res-verdict t-${band.tier}">${esc(band.verdict)}</p>

    <section class="share">
      <pre class="share-preview" id="share-preview">${esc(shareText(result))}</pre>
      <div class="share-buttons">
        <button type="button" class="btn primary" id="btn-copy">COPY RESULT</button>
        ${canShare ? '<button type="button" class="btn" id="btn-share">SHARE…</button>' : ''}
      </div>
      <p class="next-line" id="next-line"></p>
    </section>

    <section>
      <h3 class="rule"><span>FLIGHT LOG</span><em>higher = rarer</em></h3>
      <div class="flightlog"><div class="log-axis">${logAxis}</div><div class="log-plot">${logCols}<div class="log-ground"></div></div></div>
    </section>

    <section>
      <h3 class="rule"><span>THE MANIFEST</span><em>tap a burn for every answer</em></h3>
      <div class="manifest">${manifest}</div>
    </section>

    <section>
      <h3 class="rule"><span>THE TELEMETRY</span><em>where you landed</em></h3>
      <table class="telemetry"><tbody>${telemetry}</tbody></table>
    </section>

    <section>
      <h3 class="rule"><span>YOUR LOGBOOK</span><em>this browser only</em></h3>
      <div class="stats">
        <div><b>${stats.streak}</b><span>streak</span></div>
        <div><b>${stats.bestStreak}</b><span>best streak</span></div>
        <div><b>${stats.flown}</b><span>flights</span></div>
        <div><b>${stats.avg}</b><span>average</span></div>
        <div><b>${stats.best}</b><span>best</span></div>
      </div>
      <div class="hist">${hist}</div>
    </section>

    <footer class="res-foot">
      ${CONFIG.feedbackUrl ? `<p><a href="${esc(CONFIG.feedbackUrl)}" target="_blank" rel="noopener">think we missed an answer? tell us</a></p>` : ''}
      <p class="muted">honor code: the answers are out there. don't look. fly clean.</p>
      <p class="muted">inspired by <a href="https://krillion.io" target="_blank" rel="noopener">Krillion</a></p>
    </footer>`;

  $('#btn-copy').addEventListener('click', copyShare);
  $('#btn-share')?.addEventListener('click', () => navigator.share({ text: shareText(result) }).catch(() => {}));
  $('#btn-new-flight').addEventListener('click', () => route());
  els.results.querySelectorAll('.chips').forEach((group) => group.addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    group.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c === b));
    const f = b.dataset.filter;
    group.parentElement.querySelectorAll('.ans-group').forEach((g) => { g.hidden = f !== 'all' && g.dataset.tier !== f; });
  }));
  updateNextLine();
  if (animate) els.screens.results.scrollTop = 0;
}

async function copyShare() {
  const text = shareText(state.results);
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch { /* ignore */ }
    ta.remove();
  }
  const b = $('#btn-copy');
  if (b) { b.textContent = 'COPIED ✓'; setTimeout(() => { b.textContent = 'COPY RESULT'; }, 2000); }
  toast('copied to clipboard');
}

function updateNextLine() {
  const el = $('#next-line');
  if (!el) return;
  const target = Date.parse(state.daily?.next_expected ?? '');
  if (!target) { el.textContent = ''; return; }
  const ms = target - Date.now();
  if (ms <= 0) { el.textContent = 'next flight is on its way…'; return; }
  const h = Math.floor(ms / 3.6e6), m = Math.floor((ms % 3.6e6) / 6e4), s = Math.floor((ms % 6e4) / 1000);
  el.innerHTML = `next flight expected in <b>${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}</b>`;
}

async function recheckDaily() {
  if (state.view !== 'results' || !state.results) return;
  try {
    const d = await loadDaily();
    if (d.flight > state.results.flight) {
      state.daily = d;
      const nf = $('#new-flight');
      if (nf) nf.hidden = false;
      toast('a new flight is ready.');
    } else if (d.flight === state.daily.flight) {
      state.daily = d; // pick up a corrected next_expected
    }
  } catch { /* offline: try again later */ }
}

function startResultTimers() {
  state.timers.push(setInterval(updateNextLine, 1000));
  state.timers.push(setInterval(recheckDaily, CONFIG.recheckMs));
}

// ---- wiring -------------------------------------------------------------------------------
els.btnBegin.addEventListener('click', begin);
els.btnRetry.addEventListener('click', boot);
els.form.addEventListener('submit', (e) => { e.preventDefault(); onSubmit(); });
els.input.addEventListener('input', () => {
  const cur = state.cur;
  if (!cur) return;
  cur.draft = els.input.value;
  if (cur.pending && normalize(els.input.value) !== cur.pending.norm) { cur.pending = null; setFeedback(''); }
  saveCur();
});
els.btnNext.addEventListener('click', next);
els.btnSound.addEventListener('click', () => {
  state.settings.sound = !state.settings.sound;
  saveSettings();
  if (state.settings.sound) { sfx.unlock(); sfx.play('click'); }
  const box = els.settingsForm.querySelector('input[name=sound]');
  if (box) box.checked = state.settings.sound;
});
els.btnHelp.addEventListener('click', () => els.dlgHelp.showModal());
els.btnSettings.addEventListener('click', () => els.dlgSettings.showModal());
document.querySelectorAll('dialog [data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));
addEventListener('pointerdown', () => sfx.unlock(), { once: true });
addEventListener('keydown', () => sfx.unlock(), { once: true });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  if (state.view === 'play' && state.cur && state.cur.phase !== 'between') { cancelAnimationFrame(state.raf); tick(); }
  if (state.view === 'results') recheckDaily();
});

initHelp();
initSettingsForm();
applySettings();
boot();
