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
  /** He screams: a voice with a throat (three bands of a buzz), up, cracking, and down. `loud` 0 to 3; at 3 it comes in sobs. */
  yell(loud) {
    if (!loud) { this.tone(1150, 1750, 0.09, 0.09, 'sine'); this.tone(1700, 1300, 0.08, 0.05, 'sine', 0.09); return; }
    if (!this.on || !this.ctx) return; const c = this.ctx, t = c.currentTime, long = [0, 1.0, 1.55, 2.2][loud], o = c.createOscillator(), g = c.createGain(), wob = c.createOscillator(), deep = c.createGain(), top = 330 + 95 * loud;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(top, t + 0.12); o.frequency.setValueAtTime(top * 1.42, t + 0.42 * long); o.frequency.setValueAtTime(top * 0.95, t + 0.5 * long); o.frequency.exponentialRampToValueAtTime(150, t + long);
    wob.frequency.value = 7.5 + 2 * loud; deep.gain.value = 16 + 9 * loud; wob.connect(deep).connect(o.frequency); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2 + 0.06 * loud, t + 0.05);
    if (loud > 2) for (let i = 0; i < 4; i++) { g.gain.setTargetAtTime(0.05, t + 0.55 + i * 0.2, 0.025); g.gain.setTargetAtTime(0.38, t + 0.64 + i * 0.2, 0.025); }
    g.gain.setTargetAtTime(0.0001, t + 0.8 * long, 0.07 * long); for (const [f, q, v] of [[780, 7, 1], [1250, 9, 0.7], [2700, 11, 0.35]]) { const b = c.createBiquadFilter(), a = c.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; a.gain.value = v; o.connect(b).connect(a).connect(g); }
    g.connect(c.destination); o.start(t); wob.start(t); o.stop(t + long + 0.3); wob.stop(t + long + 0.3);
  }
  /** She hums to herself. */
  /** The skier, through the floor. */
  mmf() { [190, 235, 290].forEach((f, i) => this.tone(f, f * 1.12, 0.17, 0.09, 'triangle', i * 0.15)); }
  hum() { [392, 440, 494, 392, 330, 392].forEach((f, i) => { this.tone(f, f * 0.995, 0.24, 0.05, 'triangle', i * 0.2); this.tone(f * 2, f * 1.99, 0.18, 0.01, 'sine', i * 0.2); }); }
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
