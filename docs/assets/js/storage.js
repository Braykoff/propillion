// Browser storage. design/architecture.md "Browser storage".
const PREFIX = 'propillion:v1:';
const KEY = { current: PREFIX + 'current', flights: PREFIX + 'flights', settings: PREFIX + 'settings' };

let ok = true;
try {
  const t = PREFIX + 'probe';
  localStorage.setItem(t, '1');
  localStorage.removeItem(t);
} catch {
  ok = false;
}
const memory = new Map(); // fallback so the session still works when storage is blocked

export const available = () => ok;

function read(key, fallback) {
  try {
    const raw = ok ? localStorage.getItem(key) : memory.get(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  const raw = JSON.stringify(value);
  if (!ok) { memory.set(key, raw); return; }
  try {
    localStorage.setItem(key, raw);
  } catch {
    ok = false;
    memory.set(key, raw);
  }
}

function remove(key) {
  if (ok) { try { localStorage.removeItem(key); } catch { /* ignore */ } }
  memory.delete(key);
}

export function requestPersistence() {
  try { navigator.storage?.persist?.(); } catch { /* optional */ }
}

export const getCurrent = () => read(KEY.current, null);
export const setCurrent = (cur) => write(KEY.current, cur);
export const clearCurrent = () => remove(KEY.current);

export const getFlights = () => read(KEY.flights, {});

/** Save a finished flight. Only the newest flight keeps its full day snapshot. */
export function saveFlight(result) {
  const flights = getFlights();
  for (const f of Object.values(flights)) delete f.snapshot;
  flights[result.flight] = result;
  write(KEY.flights, flights);
}

export const DEFAULT_SETTINGS = {
  sound: true,
  corrections: true,
  clearRejected: false,
  shareLink: false,
  lowPower: typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  colorblind: false,
  units: 'm',
};

export const getSettings = () => ({ ...DEFAULT_SETTINGS, ...read(KEY.settings, {}) });
export const setSettings = (s) => write(KEY.settings, s);
