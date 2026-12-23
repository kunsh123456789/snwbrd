import glide from './files/glide.mp3?base64';
import carve from './files/carve.mp3?base64';
import wind from './files/wind.mp3?base64';
import land1 from './files/land1.mp3?base64';
import land2 from './files/land2.mp3?base64';
import land3 from './files/land3.mp3?base64';
import { levels, Landing } from './levels.js';

// Where these came from: files/CREDITS.md
const LOOPS = { glide: [glide, 9], carve: [carve, 8], wind: [wind, 10] }, LANDS = [land1, land2, land3];
const EDGE = 0.15;            // s of every loop that is there twice, so a decoder's own padding does not matter
const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;

/** What her board, the wind and the snow sound like. Starts with the first key or click: a browser allows none before that. */
export class SnowSound {
  constructor() {
    this.on = true; this.ctx = null; this.landing = new Landing(); this.guests = []; // others who play through the same output: (ctx, out) => …, and music through `tunes`
    for (const e of ['pointerdown', 'keydown']) window.addEventListener(e, () => this.wake(), true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.ctx?.suspend(); else if (this.on) this.ctx?.resume(); });
  }
  set(on) { this.on = on; if (!on) this.ctx?.suspend(); else this.ctx?.resume(); }
  wake() {
    if (!this.on) return;
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try { this.ctx = new AudioContext(); } catch { this.on = false; return; }
    this.build(this.ctx).catch(() => {}); // a sound that will not play must not stop the game
  }

  async build(ctx) {
    const get = (b) => this.decode(ctx, b), names = Object.keys(LOOPS);
    const out = this.out = ctx.createGain(), squash = ctx.createDynamicsCompressor(), last = ctx.createDynamicsCompressor(); out.gain.value = 0.9;
    last.threshold.value = -1.5; last.knee.value = 0; last.ratio.value = 20; last.attack.value = 0.001; last.release.value = 0.12; const trim = ctx.createGain(); trim.gain.value = 0.9; last.connect(trim).connect(ctx.destination); out.connect(squash).connect(last); // however loud: nothing crackles
    const tunes = this.tunes = ctx.createGain(), even = ctx.createDynamicsCompressor(); this.boost = ctx.createGain(); tunes.gain.value = 0.9; tunes.connect(even).connect(this.boost).connect(last); this.blast(this.blasted ?? 1); // the music has a way of its own: through the same squeeze as the rest, louder would not be louder
    const others = Promise.all(this.guests.map((g) => g(ctx, out))); others.catch(() => {}); // first in line: the music starts with the click, not after all of this is unpacked
    const [loops, lands] = await Promise.all([Promise.all(names.map((n) => get(LOOPS[n][0]))), Promise.all(LANDS.map(get))]);
    this.lands = lands;
    this.voices = Object.fromEntries(names.map((n, i) => [n, this.voice(ctx, loops[i], LOOPS[n][1], 'lowpass', out)]));
    this.voices.glove = this.voice(ctx, loops[0], LOOPS.glide[1], 'highpass', out);
    await others;
  }
  /** The upper half of the music slider, 1 to 2. What is below 1 the music does itself. */
  blast(volume) { this.blasted = volume; this.boost?.gain.setTargetAtTime(Math.max(1, volume) ** 1.6, this.ctx.currentTime, 0.1); }
  decode(ctx, b64) { return ctx.decodeAudioData(bytes(b64)); }
  /** A loop that is always running, silent until its gain is turned up. */
  voice(ctx, buffer, length, type, out) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buffer; s.loop = true; s.loopStart = EDGE; s.loopEnd = EDGE + length; f.type = type; f.Q.value = 0.5; g.gain.value = 0;
    s.connect(f).connect(g).connect(out); s.start(0, EDGE + Math.random() * length); return { s, f, g };
  }

  /** `s`: rider.state, or null when she is not riding. `glove`: it runs along the snow. */
  update(s, glove = false, gale = 0, dig = 0, high = 0) {
    const hit = this.landing.update(s);
    if (!this.voices || !this.on) return;
    const now = this.ctx.currentTime, want = levels(s, glove, gale, dig, high);
    for (const n in this.voices) {
      const v = this.voices[n], w = want[n]; v.g.gain.setTargetAtTime(w.gain, now, s ? 0.06 : 0.12);
      if (w.gain > 0) { v.f.frequency.setTargetAtTime(w.tone, now, 0.08); v.s.playbackRate.setTargetAtTime(w.rate, now, 0.1); }
    }
    if (hit) this.land(hit);
  }
  land(hit) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.lands[Math.floor(Math.random() * this.lands.length)]; s.playbackRate.value = 0.62 + 0.2 * Math.random(); // slowed down: a snowball is smaller than she is
    f.type = 'lowpass'; f.frequency.value = 1400 + 3200 * hit; g.gain.value = 0.25 + 0.75 * hit;
    s.connect(f).connect(g).connect(this.out); s.start();
  }
}
