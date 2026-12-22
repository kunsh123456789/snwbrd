import calm from './music/calm.mp3?base64';
import ride from './music/ride.mp3?base64';

// Written by tools/music.py: 40 bars, and the bit of each end that is there twice.
const LENGTH = 40 * 4 * 60 / 84, EDGE = 0.15, LOUD = 0.6;

/** How loud each layer is and how much of its top is heard, for where she is. Knows nothing about the page. */
export function mix(place) {
  return {
    village: { calm: 0.62, ride: 0, tone: 14000 }, inside: { calm: 0.75, ride: 0, tone: 5200 }, lift: { calm: 0.7, ride: 0.18, tone: 14000 },
    ride: { calm: 0.62, ride: 0.85, tone: 16000 }, lab: { calm: 0.5, ride: 0, tone: 1500 }, paused: { calm: 0.4, ride: 0, tone: 800 }, none: { calm: 0, ride: 0, tone: 800 },
  }[place];
}

/** Two layers of one tune that never stop and never drift apart; only how loud they are changes. Plays through the board's output (`base`, a SnowSound). */
export class Music {
  constructor(base) { this.base = base; this.volume = 0.7; this.place = null; base.guests.push((ctx, out) => this.build(ctx, out)); }
  async build(ctx, out) {
    const [a, b] = await Promise.all([calm, ride].map((x) => this.base.decode(ctx, x)));
    const all = this.all = ctx.createGain(), f = this.f = ctx.createBiquadFilter(); all.gain.value = 0; f.type = 'lowpass'; f.Q.value = 0.4; f.frequency.value = 800; all.connect(f).connect(out);
    const at = ctx.currentTime + 0.1, layer = (buffer) => { const s = ctx.createBufferSource(), g = ctx.createGain(); Object.assign(s, { buffer, loop: true, loopStart: EDGE, loopEnd: EDGE + LENGTH }); g.gain.value = 0; s.connect(g).connect(all); s.start(at, EDGE); return g; };
    this.calm = layer(a); this.ride = layer(b); this.ctx = ctx; this.place = null; this.set(this.volume);
  }
  /** 0 to 1. */
  set(volume) { this.volume = volume; this.all?.gain.setTargetAtTime(LOUD * volume ** 1.6, this.ctx.currentTime, 0.1); }
  update(place) {
    if (!this.ctx || place === this.place) return;
    const m = mix(place), t = this.ctx.currentTime, slow = place === 'none' || this.place === 'none' ? 1.6 : place === 'paused' || this.place === 'paused' ? 0.15 : 0.9; this.place = place;
    this.calm.gain.setTargetAtTime(m.calm, t, slow); this.ride.gain.setTargetAtTime(m.ride, t, slow); this.f.frequency.setTargetAtTime(m.tone, t, slow / 2);
  }
}
