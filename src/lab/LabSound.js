/** Small synthesised sounds, so there are no audio files to load. Silent until the first press. */
export class LabSound {
  constructor() { this.on = true; this.ctx = null; this.fx = null; } // `fx`: recorded sounds that go with these (sound/Effects.js)
  rec(name, gain, rate = 1, delay = 0) { if (this.on) this.fx?.play({ name, gain, rate, delay }); }
  wake() { try { this.ctx ??= new AudioContext(); if (this.ctx.state === 'suspended') this.ctx.resume(); } catch { this.on = false; } }

  tone(freq, to, length, gain, type = 'sine', delay = 0) {
    if (!this.on || !this.ctx) return;
    const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + length);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + length);
  }

  lift() { this.rec('catch', 0.2, 1.4); this.tone(280, 420, 0.07, 0.05, 'triangle'); }
  /** Down it goes. */
  gulp() { this.tone(170, 420, 0.09, 0.2, 'sine'); this.tone(300, 95, 0.13, 0.2, 'sine', 0.09); }
  /** Glass. */
  glass() { this.rec('crack', 0.7, 1.7); this.rec('metal', 0.3, 1.9); for (let i = 0; i < 9; i++) { const f = 2400 + 3200 * Math.random(); this.tone(f, f * 0.96, 0.12 + 0.25 * Math.random(), 0.035, 'sine', 0.01 + 0.05 * i * Math.random()); } }
  tick() { this.tone(900, 1100, 0.04, 0.035, 'triangle'); }
  clunk(v = 1) { this.rec('thud', 0.35 * v, 1.1); this.tone(170, 70, 0.12, 0.16 * v, 'triangle'); this.tone(620, 300, 0.04, 0.05 * v, 'square'); }
  /** Skin on skin: a crack of noise with a thump under it, then ringing ears. */
  slap() {
    this.rec('slap', 0.9);
    if (!this.on || !this.ctx) return;
    const c = this.ctx, n = c.sampleRate * 0.16, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.022));
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = 0.6; g.gain.value = 0.7;
    s.connect(f).connect(g).connect(c.destination); s.start();
    this.tone(190, 60, 0.14, 0.3, 'triangle');
    this.tone(2900, 2800, 1.6, 0.012, 'sine', 0.05);
  }
  /** Heavier parts land lower. */
  snap(mass) { this.rec('clip', 0.6, 1.1 - 0.03 * mass); this.rec('thud', 0.3, 1.2 - 0.05 * mass); this.tone(240 / (1 + mass * 0.12), 55, 0.16, 0.24, 'triangle'); this.tone(1500, 700, 0.035, 0.07, 'square'); this.tone(1180, 1180, 0.22, 0.035, 'sine', 0.03); }
  voice() { const f = 330 + Math.random() * 110; this.tone(f, f * 0.9, 0.055, 0.022, 'triangle'); }
}
