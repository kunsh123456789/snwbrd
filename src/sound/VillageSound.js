import fire from './files/fire.mp3?base64';
import lift from './files/lift.mp3?base64';
import people from './files/people.mp3?base64';
import air from './files/air.mp3?base64';
import inside from './files/inside.mp3?base64';
import flags from './files/flags.mp3?base64';
import gun from './files/gun.mp3?base64';
import claps from './files/claps.mp3?base64';
import door from './files/door.mp3?base64';
import snow1 from './files/snow1.mp3?base64';
import snow2 from './files/snow2.mp3?base64';
import snow3 from './files/snow3.mp3?base64';
import snow4 from './files/snow4.mp3?base64';
import snow5 from './files/snow5.mp3?base64';
import snow6 from './files/snow6.mp3?base64';
import wood1 from './files/wood1.mp3?base64';
import wood2 from './files/wood2.mp3?base64';
import wood3 from './files/wood3.mp3?base64';
import wood4 from './files/wood4.mp3?base64';
import wood5 from './files/wood5.mp3?base64';
import { around, Feet } from './village.js';

const LOOPS = { fire: [fire, 10], lift: [lift, 12], people: [people, 16], air: [air, 16], inside: [inside, 16], flags: [flags, 10], gun: [gun, 5], claps: [claps, 6] };
const SHOTS = { snow: [snow1, snow2, snow3, snow4, snow5, snow6], wood: [wood1, wood2, wood3, wood4, wood5], door: [door] };

/** The village round her, and her own feet. Shares the board's sound output (`base`, a SnowSound). */
export class VillageSound {
  constructor(base) { this.base = base; this.feet = new Feet(); this.room = null; base.guests.push((ctx, out) => this.build(ctx, out)); }
  async build(ctx, out) {
    const { decode, voice } = this.base, names = Object.keys(LOOPS), kinds = Object.keys(SHOTS);
    const [loops, shots] = await Promise.all([Promise.all(names.map((n) => decode(ctx, LOOPS[n][0]))), Promise.all(kinds.map((k) => Promise.all(SHOTS[k].map((b) => decode(ctx, b)))))]);
    this.ctx = ctx; this.out = out; this.shots = Object.fromEntries(kinds.map((k, i) => [k, shots[i]]));
    this.voices = Object.fromEntries(names.map((n, i) => { const v = voice(ctx, loops[i], LOOPS[n][1], 'lowpass', out), pan = ctx.createStereoPanner(); v.g.disconnect(); v.g.connect(pan).connect(out); return [n, { ...v, pan }]; }));
  }

  /** The film's crowd, clapping: 0 to 1, for as long as it is told every frame. */
  clap(loud) { this.clapping = loud; }
  /** `here`: what `around` wants, { at, right, spots, room, riding }, or null where the village is not to be heard. `walk`: see Feet. */
  update(here, walk) {
    const hit = this.feet.update(walk), room = here?.room?.name ?? null, through = here && this.was && room !== this.room;
    this.was = !!here; this.room = room;
    if (!this.voices || !this.base.on) return;
    const t = this.ctx.currentTime, want = here && around(here.at, here.right, here.spots, here);
    for (const n in this.voices) {
      const v = this.voices[n], w = n === 'claps' ? { gain: 0.6 * (this.clapping ?? 0), tone: 7000, pan: 0 } : want?.[n]; v.g.gain.setTargetAtTime(w?.gain ?? 0, t, 0.25);
      if (w) { v.f.frequency.setTargetAtTime(w.tone, t, 0.25); v.pan.pan.setTargetAtTime(w.pan, t, 0.12); }
    }
    this.clapping = 0;
    if (hit) this.shot(room ? 'wood' : 'snow', (room ? 0.3 : 0.42) * (hit === 1 ? 1.5 : 0.6 + 0.8 * hit), hit === 1 ? 0.8 : 0.92 + 0.12 * hit);
    if (through) this.shot('door', 0.45, 1);
  }
  shot(kind, gain, rate) {
    const all = this.shots[kind]; let i = Math.floor(Math.random() * all.length); if (all.length > 1 && i === this.prev) i = (i + 1) % all.length; this.prev = i;
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = all[i]; s.playbackRate.value = rate * (0.94 + 0.12 * Math.random()); g.gain.value = gain * (0.85 + 0.3 * Math.random());
    s.connect(g).connect(this.out); s.start();
  }
}
