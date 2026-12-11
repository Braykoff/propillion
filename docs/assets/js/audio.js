// Synthesized sound cues (WebAudio, no files). design/style-guide.md "Sound".
export class Sfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
  }

  /** Must be called from a user gesture (e.g. BEGIN) before sounds can play. */
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.55;
    this.master.connect(this.ctx.destination);
  }

  setEnabled(on) { this.enabled = on; }

  get ready() { return this.enabled && this.ctx && this.ctx.state !== 'closed'; }

  tone({ f0 = 440, f1 = f0, dur = 0.15, type = 'square', peak = 0.12, delay = 0, attack = 0.005 } = {}) {
    if (!this.ready) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  noise({ dur = 0.4, lp = 800, lpTo = lp, peak = 0.15, delay = 0, attack = 0.02 } = {}) {
    if (!this.ready) return;
    const t = this.ctx.currentTime + delay;
    const len = Math.ceil(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(lp, t);
    filt.frequency.exponentialRampToValueAtTime(Math.max(20, lpTo), t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filt).connect(g).connect(this.master);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  play(cue, arg) {
    if (!this.ready) return;
    switch (cue) {
      case 'count':   this.tone({ f0: 660, dur: 0.09, type: 'square', peak: 0.08 }); break;
      case 'go':      this.tone({ f0: 990, dur: 0.18, type: 'square', peak: 0.09 }); this.noise({ dur: 0.5, lp: 300, lpTo: 900, peak: 0.12 }); break;
      case 'tick':    this.tone({ f0: 1200, dur: 0.03, type: 'square', peak: 0.04 }); break;
      case 'warn':    this.tone({ f0: 880, dur: 0.06, peak: 0.07 }); this.tone({ f0: 880, dur: 0.06, peak: 0.07, delay: 0.1 }); break;
      case 'submit':  this.tone({ f0: 520, f1: 760, dur: 0.06, type: 'triangle', peak: 0.06 }); break;
      case 'reject':  this.noise({ dur: 0.22, lp: 2200, lpTo: 200, peak: 0.08 }); this.tone({ f0: 300, f1: 140, dur: 0.18, type: 'sawtooth', peak: 0.04 }); break;
      case 'correct': this.tone({ f0: 700, dur: 0.05, type: 'triangle', peak: 0.06 }); this.tone({ f0: 700, dur: 0.05, type: 'triangle', peak: 0.06, delay: 0.08 }); break;
      case 'ignite':  this.noise({ dur: 1.3, lp: 180, lpTo: 1400, peak: 0.22, attack: 0.25 }); break;
      case 'tier': {
        const steps = { vapor: 0, overexpanded: 1, nominal: 2, hotfire: 4, deepthrottle: 6 };
        const base = 392 * Math.pow(2, (steps[arg] ?? 0) / 12);
        this.tone({ f0: base, dur: 0.12, type: 'triangle', peak: 0.1 });
        this.tone({ f0: base * 1.5, dur: 0.2, type: 'triangle', peak: 0.08, delay: 0.09 });
        break;
      }
      case 'gem':
        [523, 659, 784, 1046].forEach((f, i) => this.tone({ f0: f, dur: 0.22, type: 'triangle', peak: 0.1, delay: i * 0.09 }));
        this.tone({ f0: 2093, dur: 0.5, type: 'sine', peak: 0.04, delay: 0.36 });
        break;
      case 'scrub':   this.tone({ f0: 220, dur: 0.22, type: 'square', peak: 0.07 }); this.tone({ f0: 165, dur: 0.35, type: 'square', peak: 0.07, delay: 0.2 }); break;
      case 'space':   this.noise({ dur: 2.2, lp: 400, lpTo: 4000, peak: 0.08, attack: 0.6 }); [392, 494, 587, 784].forEach((f, i) => this.tone({ f0: f, dur: 1.4, type: 'sine', peak: 0.05, delay: i * 0.15, attack: 0.3 })); break;
      case 'click':   this.tone({ f0: 900, dur: 0.03, type: 'square', peak: 0.04 }); break;
      default: break;
    }
  }
}
