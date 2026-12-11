// The launch-to-space backdrop. design/style-guide.md "The scene" and "Altitude ladder".
// World art is drawn on a low-res canvas (#sky) that CSS scales up with crisp pixels;
// marker text is drawn on a full-res overlay (#fx).
import { drawMap, ROCKET_MAP, ROCKET_PALETTE, ROCKET_GOLD, ROCKET_W, ROCKET_H } from './sprites.js';

const SKY_STOPS = [
  [0, '#8fd0ff'], [3, '#5fb2ef'], [12, '#2f6fb8'], [25, '#173c78'],
  [40, '#0d1f45'], [60, '#070b1e'], [100, '#04040b'], [200, '#04040b'],
];

// [km, side, text, isHeader]
export const LADDER = [
  [0.33, 'L', 'Eiffel Tower height (330 m)'],
  [0.83, 'R', 'Burj Khalifa: 828 m'],
  [3.05, 'L', '10,000 ft: a classic student-rocket target'],
  [8.85, 'R', 'summit of Everest: 8,849 m'],
  [10.7, 'L', 'airliners cruise here (~35,000 ft)'],
  [12, 'R', 'THE STRATOSPHERE', true],
  [13, 'L', 'big launch vehicles hit max-Q around here'],
  [18, 'R', 'Concorde cruised up here (~60,000 ft)'],
  [19, 'L', 'Armstrong limit: water boils at body temperature'],
  [21, 'R', 'U-2 spy planes fly this high'],
  [25, 'L', 'the ozone layer is thickest around here'],
  [30, 'R', 'most weather balloons pop around here'],
  [39, 'L', 'Felix Baumgartner jumped from here (2012)'],
  [41.4, 'R', 'Alan Eustace jumped from higher still (2014)'],
  [50, 'L', 'THE MESOSPHERE', true],
  [80.5, 'R', '50 miles: U.S. astronaut wings'],
  [83, 'L', 'noctilucent clouds glow at twilight up here'],
  [86, 'R', 'THE THERMOSPHERE', true],
  [90, 'L', 'shooting stars burn up around here'],
  [100, 'R', 'THE KÁRMÁN LINE: this is space', true],
  [103.6, 'L', 'the first student-built rocket to reach space got about this high (2019)'],
  [108, 'R', 'highest X-15 rocket-plane flight: 108 km (1963)'],
  [122, 'L', 'entry interface (400,000 ft): returning capsules start to feel the air'],
  [130, 'R', 'the green glow of the auroras sits around here'],
  [160, 'L', 'about the lowest orbit possible, and it decays in days'],
  [183.75, 'R', 'apogee. a perfect flight ends here.', true],
];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const SKY_RGB = SKY_STOPS.map(([k, c]) => [k, hex(c)]);

function skyAt(km) {
  if (km <= SKY_RGB[0][0]) return SKY_RGB[0][1];
  for (let i = 1; i < SKY_RGB.length; i++) {
    const [k1, c1] = SKY_RGB[i];
    if (km <= k1) {
      const [k0, c0] = SKY_RGB[i - 1];
      const t = (km - k0) / (k1 - k0);
      return c0.map((v, j) => Math.round(v + (c1[j] - v) * t));
    }
  }
  return SKY_RGB[SKY_RGB.length - 1][1];
}

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Scene {
  constructor(sky, fx) {
    this.sky = sky;
    this.fx = fx;
    this.s = sky.getContext('2d');
    this.f = fx.getContext('2d');
    this.alt = 0;               // metres
    this.tween = null;
    this.mode = 'pad';          // pad | idle | burn | coast | scrub
    this.gold = false;
    this.lowPower = false;
    this.dim = 0;               // 0..1 extra darkening (results)
    this.particles = [];
    this.shakeMag = 0;
    this.shakeUntil = 0;
    this.time = 0;
    this.last = performance.now();
    this.lastEmitAlt = -1;
    this.onAlt = null;
    this.onSpace = null;

    const r = rng(1969);
    this.clouds = Array.from({ length: 22 }, () => {
      const km = 0.5 + Math.pow(r(), 1.3) * 11;
      const cirrus = km > 7.5;
      return {
        km, x: r(), cirrus,
        w: cirrus ? 30 + r() * 40 : 14 + r() * 26,
        h: cirrus ? 2 + Math.round(r()) : 4 + Math.round(r() * 4),
        bumps: Array.from({ length: 5 }, () => [r(), 2 + r() * 4]),
        drift: (r() - 0.5) * 0.004,
      };
    });
    this.noctilucent = Array.from({ length: 6 }, () => ({ km: 82 + r() * 3, x: r(), w: 40 + r() * 50 }));

    this.resize();
    addEventListener('resize', () => this.resize());
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  resize() {
    const w = innerWidth, h = innerHeight;
    this.cssW = w; this.cssH = h;
    this.px = w < 700 ? 2 : 3;
    this.W = Math.ceil(w / this.px);
    this.H = Math.ceil(h / this.px);
    this.sky.width = this.W; this.sky.height = this.H;
    this.sky.style.width = this.W * this.px + 'px';
    this.sky.style.height = this.H * this.px + 'px';
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.fx.width = Math.round(w * this.dpr); this.fx.height = Math.round(h * this.dpr);
    this.fx.style.width = w + 'px'; this.fx.style.height = h + 'px';
    this.pxPerKm = this.H * 0.055;
    this.baseY = Math.round(this.H * (w < 700 ? 0.6 : 0.64));
    this.rs = 2; // rocket sprite scale (sprite px -> low-res px)
    this.rw = ROCKET_W * this.rs;
    this.rh = ROCKET_H * this.rs;
    this.rocketX = Math.round(this.W / 2 - this.rw / 2);

    const r = rng(42);
    this.stars = Array.from({ length: Math.round((this.W * this.H) / 160) }, () => ({
      x: Math.floor(r() * this.W), y: r() * this.H, b: 0.35 + r() * 0.65, tw: 0.5 + r() * 2, ph: r() * 6.28, big: r() < 0.06,
    }));
    this.mountains = Array.from({ length: this.W }, (_, x) => {
      const v = Math.sin(x * 0.045) * 7 + Math.sin(x * 0.11 + 1.3) * 4 + Math.sin(x * 0.019 + 4) * 9;
      return Math.round(14 + v);
    });
    const g = rng(7);
    this.pebbles = Array.from({ length: Math.round(this.W / 4) }, () => [Math.floor(g() * this.W), g(), g() < 0.5]);
  }

  // ---- public API --------------------------------------------------------------
  setAltitude(m) { this.alt = m; this.tween = null; this.emit(); }

  climbTo(m, ms) {
    if (this.tween) { this.tween.res(); }
    return new Promise((res) => {
      if (m <= this.alt + 0.5 || ms <= 0) { this.setAltitude(Math.max(m, this.alt)); res(); return; }
      this.tween = { from: this.alt, to: m, start: performance.now(), dur: ms, res };
    });
  }

  setMode(mode) { this.mode = mode; }
  setGold(on) { this.gold = on; }
  setLowPower(on) { this.lowPower = on; }
  setDim(v) { this.dim = v; }
  shake(mag = 2, ms = 400) {
    if (this.lowPower) return;
    this.shakeMag = mag; this.shakeUntil = performance.now() + ms;
  }

  emit() {
    if (this.onAlt && Math.round(this.alt) !== this.lastEmitAlt) {
      this.lastEmitAlt = Math.round(this.alt);
      this.onAlt(this.alt);
    }
  }

  // ---- frame loop ---------------------------------------------------------------
  loop(now) {
    const dt = Math.min(50, now - this.last);
    this.last = now;
    this.time += dt;
    let climbRate = 0; // low-res px per ms
    if (this.tween) {
      const tw = this.tween;
      const p = clamp((now - tw.start) / tw.dur, 0, 1);
      const prev = this.alt;
      this.alt = tw.from + (tw.to - tw.from) * easeInOut(p);
      climbRate = ((this.alt - prev) / 1000) * this.pxPerKm / Math.max(dt, 1);
      if (prev < 100_000 && this.alt >= 100_000 && this.onSpace) this.onSpace();
      if (p >= 1) { this.tween = null; tw.res(); }
    }
    this.emit();
    this.updateParticles(dt, climbRate);
    this.draw(now, climbRate);
    requestAnimationFrame(this.loop);
  }

  yForKm(km) { return this.baseY - (km - this.alt / 1000) * this.pxPerKm; }

  // ---- particles ------------------------------------------------------------------
  updateParticles(dt, climbRate) {
    const km = this.alt / 1000;
    const scale = this.lowPower ? 0.3 : 1;
    const cx = this.rocketX + 4 * this.rs + this.rs / 2;
    const nozzleY = this.baseY;
    const spawn = (n) => Math.random() < n * scale * (dt / 16);
    const vac = smooth(55, 90, km);

    if (this.mode === 'burn' || this.mode === 'idle') {
      const rate = this.mode === 'burn' ? 3 : 0.8;
      for (let i = 0; i < 4; i++) {
        if (!spawn(rate / 4)) continue;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * (3 + vac * 10), y: nozzleY + 8 + Math.random() * 12,
          vx: (Math.random() - 0.5) * (0.02 + vac * 0.08), vy: 0.04 + Math.random() * 0.05 + climbRate,
          life: 0, max: 500 + Math.random() * 700, size: 1.5, grow: 0.006 + vac * 0.006, kind: vac > 0.6 ? 'vac' : 'smoke',
        });
      }
      // Ground dust while the pad is on screen.
      const gy = this.yForKm(0);
      if (gy < this.H && gy > 0 && this.mode === 'burn' && spawn(1.5)) {
        const dir = Math.random() < 0.5 ? -1 : 1;
        this.particles.push({ x: cx + dir * 10, y: gy, vx: dir * (0.03 + Math.random() * 0.05), vy: -0.005 + climbRate, life: 0, max: 900, size: 2, grow: 0.004, kind: 'dust' });
      }
    } else if (this.mode === 'pad') {
      if (spawn(0.12)) {
        const side = Math.random() < 0.5 ? -1 : 1;
        this.particles.push({
          x: cx + side * 3 * this.rs, y: this.baseY - this.rh + 24 + Math.random() * 12,
          vx: side * (0.004 + Math.random() * 0.006), vy: -0.003 - Math.random() * 0.004,
          life: 0, max: 1600 + Math.random() * 800, size: 1.5, grow: 0.004, kind: 'vapor',
        });
      }
    } else if (this.mode === 'scrub' && spawn(0.3)) {
      this.particles.push({ x: cx + (Math.random() - 0.5) * 2, y: nozzleY + 2, vx: (Math.random() - 0.5) * 0.02, vy: 0.01, life: 0, max: 900, size: 1, grow: 0.003, kind: 'smoke' });
    }

    for (const p of this.particles) {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt + (p.kind === 'vapor' ? 0 : climbRate * dt * 0.6);
      p.size += p.grow * dt;
    }
    this.particles = this.particles.filter((p) => p.life < p.max && p.y < this.H + 10 && p.y > -20);
    if (this.particles.length > 600) this.particles.splice(0, this.particles.length - 600);
  }

  // ---- drawing --------------------------------------------------------------------
  draw(now, climbRate) {
    const s = this.s, W = this.W, H = this.H;
    const km = this.alt / 1000;
    let sx = 0, sy = 0;
    if (now < this.shakeUntil) {
      const m = this.shakeMag * ((this.shakeUntil - now) / 400);
      sx = Math.round((Math.random() - 0.5) * 2 * m);
      sy = Math.round((Math.random() - 0.5) * 2 * m);
    }
    s.setTransform(1, 0, 0, 1, sx, sy);

    // Sky, one row at a time (gives a gentle banded look).
    for (let y = -2; y < H + 2; y++) {
      const rowKm = km + (this.baseY - y) / this.pxPerKm;
      const [r, g, b] = skyAt(rowKm);
      s.fillStyle = `rgb(${r},${g},${b})`;
      s.fillRect(-2, y, W + 4, 1);
    }

    // Stars.
    const starA = smooth(16, 55, km);
    if (starA > 0) {
      for (const st of this.stars) {
        let a = starA * st.b;
        if (!this.lowPower) a *= 0.7 + 0.3 * Math.sin(this.time * 0.002 * st.tw + st.ph);
        const y = Math.floor((st.y + km * 1.6) % H);
        s.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
        s.fillRect(st.x, y, 1, 1);
        if (st.big) {
          s.fillStyle = `rgba(200,225,255,${(a * 0.5).toFixed(3)})`;
          s.fillRect(st.x - 1, y, 3, 1); s.fillRect(st.x, y - 1, 1, 3);
        }
      }
    }

    // Sun.
    const sunX = Math.round(W * 0.16), sunY = Math.round(H * 0.15);
    s.fillStyle = `rgba(255,236,170,${(0.3 * (1 - starA)).toFixed(3)})`;
    this.disc(sunX, sunY, 11);
    s.fillStyle = `rgba(255,250,230,${(0.12 + 0.2 * starA).toFixed(3)})`;
    this.disc(sunX, sunY, 8);
    s.fillStyle = km > 40 ? '#fffbe8' : '#ffe9a6';
    this.disc(sunX, sunY, 6);

    // Earth's limb from high altitude.
    const e = smooth(42, 184, km);
    if (e > 0) {
      const h = e * H * 0.3;
      const R = W * (1.9 - 0.5 * e); // the horizon curves more the higher we go
      const cy = H + R - h;
      s.fillStyle = 'rgba(70,140,230,0.25)';
      s.beginPath(); s.arc(W / 2, cy, R + 5, 0, Math.PI * 2); s.fill();
      s.fillStyle = 'rgba(120,190,255,0.6)';
      s.beginPath(); s.arc(W / 2, cy, R + 2, 0, Math.PI * 2); s.fill();
      s.fillStyle = '#123a75';
      s.beginPath(); s.arc(W / 2, cy, R, 0, Math.PI * 2); s.fill();
      s.fillStyle = 'rgba(240,248,255,0.35)';
      for (let i = 0; i < 9; i++) {
        const x = ((i * 53 + 17) % W);
        const yy = cy - Math.sqrt(Math.max(0, R * R - (x - W / 2) ** 2)) + 3 + (i % 3) * 2;
        s.fillRect(x, Math.round(yy), 10 + (i % 4) * 4, 1);
      }
    }

    // Noctilucent clouds.
    for (const n of this.noctilucent) {
      const y = Math.round(this.yForKm(n.km));
      if (y < -5 || y > H + 5) continue;
      s.fillStyle = 'rgba(140,225,255,0.35)';
      const x = Math.round(n.x * W);
      s.fillRect(x, y, Math.round(n.w), 1);
      s.fillRect(x + 6, y + 1, Math.round(n.w * 0.6), 1);
    }

    // Clouds.
    for (const c of this.clouds) {
      if (!this.lowPower) c.x = (c.x + c.drift * 0.01 + 1) % 1;
      const y = Math.round(this.yForKm(c.km));
      if (y < -20 || y > H + 20) continue;
      const x = Math.round(c.x * (W + 80)) - 40;
      const w = Math.round(c.w), h = c.h;
      const fade = 1 - smooth(10, 16, km) * 0.4;
      if (c.cirrus) {
        s.fillStyle = `rgba(240,246,255,${0.55 * fade})`;
        s.fillRect(x, y, w, 1);
        s.fillRect(x + 5, y + 1, Math.round(w * 0.7), 1);
        s.fillRect(x + 12, y - 1, Math.round(w * 0.4), 1);
        continue;
      }
      s.fillStyle = `rgba(214,226,244,${fade})`;
      s.fillRect(x, y + h - 2, w, 2);
      s.fillStyle = `rgba(248,251,255,${fade})`;
      s.fillRect(x + 1, y, w - 2, h - 2);
      for (const [bx, bh] of c.bumps) {
        const bxp = x + 2 + Math.round(bx * (w - 10));
        s.fillRect(bxp, y - Math.round(bh), 7, Math.round(bh) + 1);
        s.fillRect(bxp + 1, y - Math.round(bh) - 1, 5, 1);
      }
    }

    // Ground, pad and launch site.
    const gy = Math.round(this.yForKm(0)) + 1;
    if (gy < H + 60) this.drawGround(gy, km);

    // Exhaust particles behind the rocket.
    for (const p of this.particles) {
      const t = p.life / p.max;
      let col;
      if (p.kind === 'vapor') col = `rgba(245,250,255,${(0.7 * (1 - t)).toFixed(3)})`;
      else if (p.kind === 'dust') col = `rgba(222,196,150,${(0.7 * (1 - t)).toFixed(3)})`;
      else if (p.kind === 'vac') col = t < 0.2 ? `rgba(255,214,140,${(0.5 * (1 - t)).toFixed(3)})` : `rgba(170,200,255,${(0.25 * (1 - t)).toFixed(3)})`;
      else col = t < 0.12 ? `rgba(255,236,170,${(1 - t).toFixed(3)})` : t < 0.3 ? `rgba(255,140,60,${(0.85 - t).toFixed(3)})` : `rgba(205,210,222,${(0.55 * (1 - t)).toFixed(3)})`;
      s.fillStyle = col;
      const sz = Math.max(1, Math.round(p.size));
      s.fillRect(Math.round(p.x - sz / 2), Math.round(p.y - sz / 2), sz, sz);
    }

    // Flame + rocket.
    this.drawFlame(km);
    drawMap(s, ROCKET_MAP, this.gold ? ROCKET_GOLD : ROCKET_PALETTE, this.rocketX, this.baseY - this.rh + 1, this.rs);

    if (this.dim > 0) {
      s.fillStyle = `rgba(5,6,14,${this.dim})`;
      s.fillRect(-2, -2, W + 4, H + 4);
    }
    s.setTransform(1, 0, 0, 1, 0, 0);

    this.drawMarkers(km);
  }

  disc(cx, cy, r) {
    const s = this.s;
    for (let y = -r; y <= r; y++) {
      const hw = Math.round(Math.sqrt(r * r - y * y));
      s.fillRect(cx - hw, cy + y, hw * 2 + 1, 1);
    }
  }

  drawGround(gy, km) {
    const s = this.s, W = this.W, H = this.H;
    // Distant mountains (parallax).
    const my = Math.round(this.baseY + km * this.pxPerKm * 0.75) + 1;
    s.fillStyle = '#8ea3c7';
    for (let x = 0; x < W; x++) {
      const h = this.mountains[x];
      s.fillRect(x, my - h, 1, h + 2);
    }
    s.fillStyle = '#a9bbd9';
    for (let x = 0; x < W; x++) {
      const h = this.mountains[x];
      if (h > 22) s.fillRect(x, my - h, 1, 2);
    }
    if (my > gy) { s.fillStyle = '#8ea3c7'; s.fillRect(0, gy, W, my - gy); }

    // Desert floor.
    s.fillStyle = '#e3c08a'; s.fillRect(0, gy, W, 2);
    s.fillStyle = '#d2a96f'; s.fillRect(0, gy + 2, W, H - gy + 60);
    s.fillStyle = '#c39a60';
    for (let y = gy + 8; y < H; y += 9) s.fillRect(0, y, W, 1);
    for (const [x, r, dark] of this.pebbles) {
      s.fillStyle = dark ? '#b08550' : '#edd3a6';
      s.fillRect(x, gy + 4 + Math.round(r * (H - gy)), 2, 1);
    }

    const rx = this.rocketX;
    // Pad slab + flame trench.
    s.fillStyle = '#9aa1b5'; s.fillRect(rx - 12, gy, this.rw + 24, 3);
    s.fillStyle = '#6d748a'; s.fillRect(rx - 12, gy + 3, this.rw + 24, 2);
    s.fillStyle = '#2a2f45'; s.fillRect(rx + 3 * this.rs, gy, 3 * this.rs, 4);

    // Launch tower with swing arm.
    const tx = rx + this.rw + 4, th = this.rh + 10;
    s.fillStyle = '#3b4260';
    s.fillRect(tx, gy - th, 1, th); s.fillRect(tx + 5, gy - th, 1, th);
    for (let y = gy - th; y < gy; y += 4) {
      s.fillRect(tx, y, 6, 1);
      for (let i = 0; i < 4; i++) s.fillRect(tx + 1 + i, y + i, 1, 1);
    }
    s.fillStyle = '#ff7b2e'; s.fillRect(tx + 2, gy - th - 2, 2, 2);
    s.fillStyle = '#3b4260'; s.fillRect(rx + 7 * this.rs, gy - this.rh + 12, tx - rx - 7 * this.rs, 1); s.fillRect(rx + 7 * this.rs, gy - this.rh + 30, tx - rx - 7 * this.rs, 1);

    // GSE cart with gas bottles.
    const cx = rx - 32;
    s.fillStyle = '#5a6180'; s.fillRect(cx, gy - 6, 14, 5);
    s.fillStyle = '#2a2f45'; s.fillRect(cx + 1, gy - 1, 2, 1); s.fillRect(cx + 11, gy - 1, 2, 1);
    s.fillStyle = '#3f9a5c'; s.fillRect(cx + 2, gy - 13, 3, 7); s.fillRect(cx + 7, gy - 13, 3, 7);
    s.fillStyle = '#86dcff'; s.fillRect(cx + 11, gy - 10, 3, 4);

    // Blockhouse.
    const bx = Math.round(W * 0.14);
    s.fillStyle = '#7b8199'; s.fillRect(bx, gy - 8, 18, 8);
    s.fillStyle = '#5a6180'; s.fillRect(bx - 1, gy - 9, 20, 2);
    s.fillStyle = '#2a2f45'; s.fillRect(bx + 3, gy - 5, 3, 5);
    s.fillStyle = '#86dcff'; s.fillRect(bx + 10, gy - 6, 5, 2);

    // Distant test stand.
    const sx2 = Math.round(W * 0.84);
    s.fillStyle = '#6a7392';
    s.fillRect(sx2, gy - 16, 1, 16); s.fillRect(sx2 + 6, gy - 16, 1, 16); s.fillRect(sx2, gy - 16, 7, 1); s.fillRect(sx2, gy - 8, 7, 1);
    s.fillStyle = '#eef1f7'; s.fillRect(sx2 + 2, gy - 14, 3, 6);
  }

  drawFlame(km) {
    const s = this.s, u = this.rs;
    const x0 = this.rocketX + 4 * u;      // left edge of the centre sprite column
    const y0 = this.baseY + 1;
    const t = this.time;
    let len = 0;                          // in sprite pixels
    if (this.mode === 'burn') len = 13 + Math.round(Math.sin(t * 0.05) * 2 + Math.random() * 3);
    else if (this.mode === 'idle') len = 5 + Math.round(Math.random() * 2);
    else if (this.mode === 'coast') len = 2 + Math.round(Math.random());
    else if (this.mode === 'scrub') len = Math.random() < 0.3 ? Math.round(Math.random() * 3) : 0;
    if (!len) return;
    const vac = smooth(55, 90, km);
    const row = (dx, i, w, col) => { s.fillStyle = col; s.fillRect(x0 + dx * u, y0 + i * u, w * u, u); };

    if (vac > 0 && (this.mode === 'burn' || this.mode === 'idle')) {
      for (let i = 0; i < len * 1.6; i++) {
        const hw = Math.round(1 + i * 0.7 * vac);
        row(-hw, i, hw * 2 + 1, `rgba(255,200,140,${(0.22 * (1 - i / (len * 1.6))).toFixed(3)})`);
      }
    }
    for (let i = 0; i < len; i++) {
      const f = i / len;
      const hw = f < 0.15 ? 2 : f < 0.4 ? 2 : f < 0.7 ? 1 : 0;
      row(-hw, i, hw * 2 + 1, this.gold ? '#ffd25e' : f < 0.5 ? '#ff9a3c' : '#ff6a2a');
      if (f < 0.8) row(f < 0.25 ? -1 : 0, i, f < 0.25 ? 3 : 1, f < 0.35 ? '#fffbe6' : '#ffd25e');
    }
    if (this.mode === 'burn' && km < 35) {
      for (let i = 3; i < len - 1; i += 4) { row(-1, i, 3, '#ffffff'); row(0, i - 1, 1, '#ffffff'); row(0, i + 1, 1, '#ffffff'); }
    }
  }

  drawMarkers(km) {
    const f = this.f, d = this.dpr, w = this.cssW, h = this.cssH;
    f.setTransform(d, 0, 0, d, 0, 0);
    f.clearRect(0, 0, w, h);
    const narrow = w < 700;
    for (const [mk, side, text, header] of LADDER) {
      const y = this.yForKm(mk) * this.px;
      if (y < -40 || y > h + 40) continue;
      const fade = clamp(Math.min(y + 40, h + 40 - y) / 80, 0, 1) * (1 - this.dim);
      if (fade <= 0) continue;
      const label = mk >= 1 ? `${mk % 1 ? mk.toFixed(1) : mk} km` : `${Math.round(mk * 1000)} m`;
      if (header) {
        f.strokeStyle = `rgba(238,241,247,${0.35 * fade})`;
        f.setLineDash([6, 6]);
        f.lineWidth = 1;
        f.beginPath(); f.moveTo(0, y + 0.5); f.lineTo(w, y + 0.5); f.stroke();
        f.setLineDash([]);
        f.font = `${narrow ? 12 : 15}px Silkscreen, monospace`;
        f.fillStyle = `rgba(238,241,247,${0.95 * fade})`;
        f.textBaseline = 'bottom';
        const x = side === 'L' ? 16 : w - 16;
        f.textAlign = side === 'L' ? 'left' : 'right';
        f.fillText(text.toUpperCase(), x, y - 4);
        f.font = '11px "IBM Plex Mono", monospace';
        f.fillStyle = `rgba(160,170,200,${0.8 * fade})`;
        f.textBaseline = 'top';
        f.fillText(label, x, y + 4);
        continue;
      }
      f.font = `${narrow ? 10 : 12}px "IBM Plex Mono", monospace`;
      f.textBaseline = 'middle';
      const maxW = w * (narrow ? 0.36 : 0.3);
      const lines = wrap(f, text, maxW);
      const x = side === 'L' ? 18 : w - 18;
      f.textAlign = side === 'L' ? 'left' : 'right';
      f.fillStyle = `rgba(214,220,236,${0.85 * fade})`;
      f.strokeStyle = `rgba(214,220,236,${0.5 * fade})`;
      f.beginPath();
      f.moveTo(side === 'L' ? 4 : w - 4, y + 0.5); f.lineTo(side === 'L' ? 12 : w - 12, y + 0.5); f.stroke();
      lines.forEach((ln, i) => f.fillText(ln, x, y + (i - (lines.length - 1) / 2) * 14));
      f.fillStyle = `rgba(140,149,178,${0.75 * fade})`;
      f.font = '10px "IBM Plex Mono", monospace';
      f.fillText(label, x, y + ((lines.length + 1) / 2) * 14);
    }
  }
}

function wrap(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const wd of words) {
    const t = cur ? cur + ' ' + wd : wd;
    if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}
