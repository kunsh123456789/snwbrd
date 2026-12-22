/** The film's sounds, made on the spot so there are no files to load: clapping, a snow machine in pain, and a very big bang. */
export class MovieSound {
  constructor() { this.on = true; this.ctx = null; this.fx = null; this.applause = null; } // `fx`: recorded sounds to go with the made ones, `applause(loud)`: a real crowd
  wake() {
    if (!this.on) return;
    try { this.ctx ??= new AudioContext(); this.ctx.resume?.(); } catch { this.on = false; return; }
    this.end(true);
    this.out = this.ctx.createGain(); this.out.gain.value = 0.55; const squash = this.ctx.createDynamicsCompressor(); this.out.connect(squash).connect(this.ctx.destination);
    if (!this.noise) { const n = this.ctx.sampleRate * 2; this.noise = this.ctx.createBuffer(1, n, n / 2); const d = this.noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
  }
  /** A stretch of filtered noise: loud at once, then dying away over `length`. */
  hiss(type, from, to, length, gain, { delay = 0, attack = 0.002, q = 0.7 } = {}) {
    if (!this.on || !this.out) return;
    const c = this.ctx, t = c.currentTime + delay, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + length);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    s.connect(f).connect(g).connect(this.out); s.start(t, Math.random()); s.stop(t + length + 0.05);
  }
  tone(type, from, to, length, gain, { delay = 0, attack = 0.01, wobble = 0, rate = 7 } = {}) {
    if (!this.on || !this.out) return;
    const c = this.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + length);
    if (wobble) { const w = c.createOscillator(), a = c.createGain(); w.frequency.value = rate; a.gain.value = wobble; w.connect(a).connect(o.frequency); w.start(t); w.stop(t + length); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    o.connect(g).connect(this.out); o.start(t); o.stop(t + length + 0.05);
  }
  /** Called every frame while they clap. */
  clap(dt, loud = 1) { if (this.applause) return this.applause(loud); for (let n = dt * 46; n > Math.random(); n--) this.hiss('bandpass', 900 + Math.random() * 1300, 800, 0.05, (0.05 + 0.10 * Math.random()) * loud, { delay: Math.random() * 0.03, q: 1.1 }); }
  rec(name, gain, rate = 1, delay = 0) { if (!this.on || !this.fx?.ready) return false; this.fx.play({ name, gain, rate, delay }); return true; }
  cheer() { if (this.rec('cheer', 0.8)) return; for (let i = 0; i < 9; i++) { const f = 300 + Math.random() * 380; this.tone('sawtooth', f, f * (1.25 + Math.random() * 0.3), 0.9 + Math.random() * 0.8, 0.012, { delay: Math.random() * 0.5, attack: 0.18, wobble: 9, rate: 5 }); } this.hiss('bandpass', 900, 1300, 1.9, 0.12, { attack: 0.3 }); }
  carve() { this.hiss('highpass', 1600, 700, 0.9, 0.24, { attack: 0.08 }); }
  thud() { this.rec('thud', 0.5, 0.9); this.rec('cloth', 0.4, 0.9); this.tone('triangle', 150, 60, 0.18, 0.55); this.hiss('lowpass', 700, 200, 0.12, 0.4); }
  /** Metal giving way, somewhere up there. */
  groan() { this.rec('metal', 0.6, 0.62); this.tone('sawtooth', 74, 41, 2.3, 0.22, { attack: 0.25, wobble: 9, rate: 5 }); this.tone('square', 311, 190, 1.7, 0.035, { attack: 0.3, wobble: 34, rate: 11, delay: 0.15 }); this.hiss('bandpass', 420, 240, 2.2, 0.2, { attack: 0.3, q: 5 }); }
  whine(length) { this.tone('sawtooth', 150, 1150, length, 0.06, { attack: length * 0.8, wobble: 26, rate: 17 }); this.tone('sine', 420, 2300, length, 0.05, { attack: length * 0.9 }); }
  bang(big) { this.rec('boom', 0.8 * big + 0.1, 0.7); this.rec('crack', 0.7 * big, 0.75); this.hiss('lowpass', 2600 * big + 400, 70, 0.6 + 2.6 * big, 0.5 + 0.9 * big); this.tone('sine', 120, 26, 0.5 + 1.6 * big, 0.5 + 0.7 * big); this.hiss('highpass', 2500, 900, 0.18, 0.4 * big); }
  end(now = false) { const g = this.out; if (!g) return; this.out = null; const t = this.ctx.currentTime; g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0.0001, t + (now ? 0.02 : 0.5)); setTimeout(() => g.disconnect(), 700); }
}
