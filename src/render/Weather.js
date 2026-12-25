import * as THREE from 'three';
import { AIR, EVENING, WIND, FLAP, FIRES } from './air.js';

/**
 * Weather and the time of day. The sun, or the moon, always stands in the same place, since the shade of the peaks and the hill is worked
 * out for it once (Scenery.js): what changes is its light, the sky, the haze, the wind and what falls. `air` is read by every material
 * (air.js); `sky` paints the sky (Scenery.js); `sea` is how much cloud fills the valley (CloudSea.js); the rest is for the lights, the snow in the air and the sounds.
 */
const air = (o) => ({ away: [0.30, 0.37, 0.54], thick: 1, toward: [0.95, 0.56, 0.27], much: 0.75, up: [0.20, 0.31, 0.55], glow: 1, sun: [1, 1, 1], drift: 0, shade: [1, 1, 1], lamps: 0, night: 0, ...o });
const sky = (o) => ({ low: [0.44, 0.50, 0.64], high: [0.13, 0.23, 0.45], glow: [1.35, 0.78, 0.32], blaze: [1.0, 0.62, 0.28], shade: [0.24, 0.27, 0.37], shadeSun: [0.62, 0.42, 0.33], lit: [0.78, 0.70, 0.70], litSun: [2.0, 1.28, 0.66], cover: [0.44, 0.72], thick: 1, ...o });
export const KINDS = {
  sunset: { air: air({ lamps: 0.32, glow: 1.2 }), sky: sky({ low: [0.50, 0.48, 0.62], high: [0.10, 0.21, 0.47], glow: [1.45, 0.76, 0.30], lit: [0.92, 0.70, 0.66], cover: [0.48, 0.74] }), disc: [26, 20.8, 13.5], halo: 1, dome: [0.40, 0.56, 0.95], ground: [0.66, 0.62, 0.68], fill: [0.397, 0.539, 1], loose: [1, 1, 1], fall: 900, wind: 0.8, gale: 0, shine: 1, sea: 1 },
  day: {
    air: air({ away: [0.40, 0.56, 0.82], thick: 0.7, toward: [0.92, 0.90, 0.86], much: 0.6, up: [0.12, 0.29, 0.66], glow: 0.75, sun: [1.0, 1.24, 1.72], shade: [1.05, 1.12, 1.10] }),
    sky: sky({ low: [0.46, 0.66, 0.94], high: [0.055, 0.17, 0.50], glow: [1.0, 0.98, 0.92], blaze: [1.0, 0.95, 0.84], shade: [0.55, 0.62, 0.74], shadeSun: [0.78, 0.78, 0.80], lit: [1.15, 1.17, 1.20], litSun: [1.9, 1.8, 1.65], cover: [0.55, 0.78], thick: 0.85 }),
    disc: [30, 28, 24], halo: 0.7, dome: [0.48, 0.70, 1.06], ground: [0.70, 0.73, 0.80], fill: [0.50, 0.62, 0.95], loose: [0.92, 1.12, 1.38], fall: 160, wind: 0.6, gale: 0, shine: 0.7, sea: 1,
  },
  snow: {
    air: air({ away: [0.46, 0.51, 0.59], thick: 6.5, toward: [0.60, 0.61, 0.62], much: 0.6, up: [0.44, 0.48, 0.55], glow: 1.35, sun: [0.13, 0.17, 0.26], drift: 1, shade: [1.75, 1.42, 0.98], lamps: 0.45 }),
    sky: sky({ low: [0.52, 0.57, 0.64], high: [0.36, 0.40, 0.47], glow: [0.70, 0.69, 0.67], blaze: [0.10, 0.10, 0.09], shade: [0.38, 0.42, 0.49], shadeSun: [0.52, 0.54, 0.57], lit: [0.58, 0.62, 0.68], litSun: [0.74, 0.74, 0.74], cover: [0.18, 0.62], thick: 1.1 }),
    disc: [0, 0, 0], halo: 0, dome: [1.12, 1.20, 1.34], ground: [0.82, 0.86, 0.94], fill: [0.56, 0.64, 0.80], loose: [0.60, 0.79, 1.08], fall: 7000, wind: 6.5, gale: 1, shine: 0, sea: 0,
  },
  night: {
    air: air({ away: [0.022, 0.038, 0.085], thick: 0.8, toward: [0.075, 0.105, 0.175], much: 0.8, up: [0.010, 0.020, 0.055], glow: 1.5, sun: [0.095, 0.185, 0.46], shade: [0.17, 0.22, 0.30], lamps: 1, night: 1 }),
    sky: sky({ low: [0.030, 0.050, 0.105], high: [0.004, 0.009, 0.028], glow: [0.10, 0.14, 0.23], blaze: [0.10, 0.13, 0.19], shade: [0.012, 0.018, 0.034], shadeSun: [0.045, 0.060, 0.095], lit: [0.045, 0.062, 0.10], litSun: [0.34, 0.42, 0.56], cover: [0.52, 0.80], thick: 0.8 }),
    disc: [4.2, 4.6, 5.2], halo: 0.10, dome: [0.085, 0.140, 0.30], ground: [0.075, 0.095, 0.16], fill: [0.62, 0.66, 0.86], loose: [0.13, 0.20, 0.38], fall: 240, wind: 1.1, gale: 0.12, shine: 0.25, sea: 1,
  },
  /** What a ride that sets off at sunset comes down into: the sun as good as gone, pink over blue, and the lamps on. */
  dusk: {
    air: air({ away: [0.150, 0.170, 0.360], thick: 0.95, toward: [0.66, 0.290, 0.300], much: 0.8, up: [0.070, 0.105, 0.300], glow: 1.55, sun: [0.42, 0.33, 0.62], shade: [0.62, 0.58, 0.74], lamps: 0.9, night: 0.38 }),
    sky: sky({ low: [0.50, 0.270, 0.430], high: [0.030, 0.055, 0.205], glow: [1.25, 0.43, 0.27], blaze: [0.85, 0.24, 0.20], shade: [0.095, 0.095, 0.200], shadeSun: [0.42, 0.165, 0.225], lit: [0.44, 0.27, 0.42], litSun: [1.75, 0.60, 0.46], cover: [0.50, 0.78], thick: 0.9 }),
    disc: [9, 3.4, 1.9], halo: 0.35, dome: [0.255, 0.300, 0.640], ground: [0.370, 0.310, 0.450], fill: [0.50, 0.50, 0.95], loose: [0.50, 0.42, 0.70], fall: 500, wind: 0.6, gale: 0, shine: 0.6, sea: 1,
  },
  /** Only on The Quiet Side: the same night, in fog. */
  mist: {
    air: air({ away: [0.082, 0.106, 0.158], thick: 12, toward: [0.150, 0.180, 0.235], much: 0.7, up: [0.030, 0.042, 0.078], glow: 1.5, sun: [0.062, 0.088, 0.15], shade: [0.24, 0.215, 0.175], lamps: 1, night: 1 }),
    sky: sky({ low: [0.082, 0.106, 0.158], high: [0.040, 0.055, 0.092], glow: [0.11, 0.135, 0.185], blaze: [0.03, 0.04, 0.06], shade: [0.030, 0.042, 0.070], shadeSun: [0.055, 0.070, 0.10], lit: [0.055, 0.072, 0.11], litSun: [0.12, 0.15, 0.20], cover: [0.2, 0.7], thick: 1.1 }),
    disc: [1.2, 1.35, 1.6], halo: 0.25, dome: [0.140, 0.168, 0.225], ground: [0.105, 0.120, 0.155], fill: [0.62, 0.66, 0.78], loose: [0.17, 0.21, 0.31], fall: 900, wind: 0.5, gale: 0.05, shine: 0.05, sea: 0,
  },
};
export const ORDER = ['sunset', 'snow', 'night', 'day'];
const LASTS = 260, SLOW = 28, FALLS = 0.07, RESTART = 0.3; // s: how long one stays when you do nothing about it, and how long the next takes to come; how much of the dusk can come in a second; and further back than this it is a new ride

/** One state between two others: numbers and lists of numbers alike. */
const between = (a, b, k) => (typeof a === 'number' ? a + (b - a) * k : Array.isArray(a) ? a.map((v, i) => between(v, b[i], k)) : Object.fromEntries(Object.keys(a).map((n) => [n, between(a[n], b[n], k)])));
const ease = (k) => k * k * (3 - 2 * k);


/** The sky at any hour, for whoever may turn the sun (hud/LilyTime.js): in between, one goes over into the next. The morning is the evening backwards. */
export const DAY = 1440, HOURS = [[0, 'night'], [285, 'night'], [350, 'dusk'], [420, 'sunset'], [540, 'day'], [900, 'day'], [980, 'sunset'], [1055, 'dusk'], [1185, 'night'], [DAY, 'night']];
const wrap = (t) => ((t % DAY) + DAY) % DAY;
export function hour(t) { t = wrap(t); const i = HOURS.findIndex(([at]) => at > t), [a, was] = HOURS[i - 1], [b, next] = HOURS[i], k = (t - a) / (b - a); return { was, next, k, kind: k < 0.5 ? was : next }; }
const NIGHTSNOW = { ...KINDS.mist, air: air({ ...KINDS.mist.air, thick: 6.5, drift: 1 }), disc: [0, 0, 0], halo: 0, loose: [0.24, 0.30, 0.44], fall: 7000, wind: 6.5, gale: 1, shine: 0 };
const DAYFOG = { ...KINDS.snow, air: air({ ...KINDS.snow.air, thick: 10, drift: 0, lamps: 0.6 }), fall: 160, wind: 0.5, gale: 0.05, shine: 0.05 };
export const WHAT = { clear: null, snow: [KINDS.snow, NIGHTSNOW], fog: [DAYFOG, KINDS.mist] }, PAINTED = { ...KINDS, nightsnow: NIGHTSNOW, fog: DAYFOG }; // PAINTED: every sky there is a picture of (Scenery.js)
/** The two pictures of the sky at that hour, and how far it is from the one to the other. */
export function pair(t, what = 'clear') {
  const { was, next, k } = hour(t); if (!WHAT[what]) return was === next || k <= 0 ? [was, was, 1] : [was, next, k];
  const dark = Math.min(1, skyAt(t).air.night * 1.4), [d, n] = { snow: ['snow', 'nightsnow'], fog: ['fog', 'mist'] }[what]; return dark <= 0 ? [d, d, 1] : dark >= 1 ? [n, n, 1] : [d, n, dark];
}
/** What it looks like at `t` minutes past midnight with `what` going on. */
export function skyAt(t, what = 'clear') {
  const { was, next, k } = hour(t), open = k <= 0 || was === next ? KINDS[was] : between(KINDS[was], KINDS[next], k); if (!WHAT[what]) return open;
  const dark = Math.min(1, open.air.night * 1.4), [d, n] = WHAT[what]; if (dark >= 1) return n; const s = dark ? between(d, n, dark) : d; // through it all comes a little of the colour behind
  const warm = 0.16 * (1 - open.air.night), dye = (a, b) => a.map((v, i) => v + (Math.min(b[i], 1) - v) * warm); return { ...s, air: { ...s.air, away: dye(s.air.away, open.air.away), toward: dye(s.air.toward, open.air.toward) }, sky: { ...s.sky, low: dye(s.sky.low, open.sky.low) }, dome: dye(s.dome, open.dome) };
}
const RATES = { stop: 0, run: 1 / 6, race: 14 }, LOOK = 12, GLIDE = 1.1; // minutes that go by in a second; after how many the snow and the glass are to look at the sky again; and s for another weather to come

export class Weather {
  constructor() {
    this.was = this.kind = 'sunset'; this.k = 1; this.choice = 'auto'; this.age = 0; this.time = 0; this.blown = [0, 0];
    this.state = KINDS.sunset; this.gust = 1; this.news = null; this.cloud = 0; this.over = 0; this.goal = null; this.glow = [0, 0, 0]; this.haze = [1, 1, 1]; // `haze`: what the run's own look makes of the distance (looks.js); `over`: how far the evening has turned to dusk; `glow`: light from things in the sky
    this.held = null; this.free = true; // `held`: { t, what, rate } where the player has taken the sun in hand; `free`: whether he may just now
    this.version = 0; // `version` counts the times it has settled: what mirrors the sky is looked at again
  }
  /** `kind` from now on: at once, where a cut or a fade hides it, or slowly. */
  to(kind, slowly = false) {
    if (this.ruled) return;
    this.age = 0; if (this.over && !slowly) { this.over = 0; this.version++; this.mix(); }
    if (kind === this.kind && (this.k >= 1 || slowly)) return;
    if (slowly) { if (this.k < 1) return; this.was = this.sky; this.over = 0; this.kind = kind; this.k = 0; this.news = kind; } // one after the other
    else { if (kind !== this.kind) this.news = kind; this.was = this.kind = kind; this.k = 1; this.version++; }
    this.mix();
  }
  /** The player's wish: 'auto', or one of KINDS. */
  choose(choice) { this.held = this.glide = null; this.choice = choice in KINDS ? choice : 'auto'; if (this.choice !== 'auto') this.to(this.choice); this.age = 0; }
  /** A new run: other weather, if it is free to change. */
  turn() { this.to(this.choice === 'auto' ? this.next : this.choice); }
  get next() { return ORDER[(ORDER.indexOf(this.kind) + 1) % ORDER.length]; }
  /** The kind it looks like just now. */
  get sky() { if (this.ruled) return this.kind; return this.over > 0.5 ? 'dusk' : this.kind; }
  /** Whether it is an evening that may turn to dusk: not one the player has picked. */
  get turns() { return this.kind === 'sunset' && this.k >= 1 && this.choice === 'auto' && !this.ruled; }
  /** She is `u` of the way down, 0 to 1: the evening goes with her. To be told before every `update`. */
  ride(u) { if (this.turns) this.goal = Math.min(1, Math.max(0, u)); }
  /** Said once, when it has changed. */
  told() { const n = this.news; this.news = null; return n; }

  /** For the picture of the sky: from which, to which, how far, and whether that is still to be eased. */
  get paint() {
    if (this.ruled) { const p = pair(this.held.t, this.held.what); return this.glide ? [this.glide.sky, p[2] < 0.5 ? p[0] : p[1], this.glide.k, true] : [...p, false]; }
    return this.turns ? ['sunset', 'dusk', this.over, true] : [typeof this.was === 'string' ? this.was : this.left, this.kind, this.k, true];
  }
  get top() { const [a, b, k] = this.paint; return k < 0.5 ? a : b; }

  // --- the sun in hand
  get ruled() { return !!this.held && this.free; }
  /** Any of { t, what, rate }, and the rest as it was. A turn of the hand is seen at once; other weather comes over in a second. `smooth`: so does another hour. */
  hold({ t, what, rate }, smooth = false) {
    const had = this.held, now = { t: 720, what: 'clear', rate: 'stop', ...had }; if (Number.isFinite(t)) now.t = wrap(t); if (what in WHAT) now.what = what; if (rate in RATES) now.rate = rate;
    if (this.free && (smooth || !had || now.what !== had.what)) this.glide = { from: this.state, sky: this.top, k: 0 };
    this.held = now; if (!this.free) return; this.over = 0; this.was = this.kind; this.k = 1; this.rule();
  }
  rule() {
    const { t, what } = this.held, kind = { snow: 'snow', fog: 'mist' }[what] ?? hour(t).kind, all = skyAt(t, what); if (kind !== this.kind) { this.was = this.kind = kind; this.news = this.held.rate === 'race' ? null : kind; }
    this.state = this.glide ? between(this.glide.from, all, ease(this.glide.k)) : all;
    const off = Math.abs(t - (this.seen?.t ?? -99)); if (!this.glide && (this.seen?.what !== what || Math.min(off, DAY - off) > LOOK)) { this.seen = { t, what }; this.version++; }
  }
  /** Lets go of it: from here the weather finds its own way again. */
  let() {
    if (!this.held) return; const from = this.state, top = this.top, was = this.free, kind = this.choice !== 'auto' ? this.choice : ORDER.includes(this.kind) ? this.kind : 'night'; this.held = this.glide = this.seen = null; if (!was) return;
    this.was = from; this.left = top; this.kind = kind; this.k = 0; this.over = 0; this.age = 0; this.mix();
  }
  /** Some places have weather of their own: there he may not. */
  allow(yes) { if (yes === this.free) return; this.free = yes; if (!this.held) return; this.glide = this.seen = null; this.over = 0; if (yes) this.rule(); else { this.was = this.kind; this.k = 1; this.mix(); this.version++; } }

  mix() { this.state = this.k >= 1 ? KINDS[this.kind] : between(typeof this.was === 'string' ? KINDS[this.was] : this.was, KINDS[this.kind], ease(this.k)); if (this.over) this.state = between(this.state, KINDS.dusk, ease(this.over)); }
  /** The dusk comes as she rides; once it has begun it comes by itself where she stops. */
  fall(dt) {
    const { over } = this, to = this.goal ?? (over > 0 ? 1 : 0); this.over = to < over - RESTART ? to : over + Math.max(-FALLS * dt, Math.min(FALLS * dt, to - over)); if (this.over === over) return;
    if (over < 0.7 && this.over >= 0.7) this.news = 'dusk'; if (this.over === 1 || this.over < over - RESTART) this.version++; this.mix();
  }
  /** `still`: not to change by itself just now. */
  update(dt, still = false) {
    this.time += dt;
    if (this.ruled) { const h = this.held, by = RATES[h.rate] * dt; if (by || this.glide) { h.t = wrap(h.t + by); if (this.glide && (this.glide.k += dt / GLIDE) >= 1) this.glide = null; this.rule(); } }
    else if (this.k < 1) { this.k = Math.min(1, this.k + dt / SLOW); this.mix(); if (this.k >= 1) this.version++; }
    else if (this.turns) this.fall(dt);
    const riding = this.goal !== null; this.goal = null;
    if (this.k >= 1 && this.choice === 'auto' && !this.ruled && !still && !riding && !(this.over > 0 && this.over < 1) && (this.age += dt) > LASTS) this.to(this.next, true);
    const t = this.time, s = this.state; this.gust = 1 + (0.28 * Math.sin(t * 0.53) + 0.22 * Math.sin(t * 1.27 + 2)) * Math.min(1, s.wind / 3);
    const v = s.wind * this.gust; this.blown[0] = (this.blown[0] + 0.80 * v * 1.6 * dt) % 4000; this.blown[1] = (this.blown[1] - 0.60 * v * 1.6 * dt) % 4000; // across the hill, and up it
  }
  /** For every material out of doors: before each picture. */
  write(to = AIR.value) {
    const a = this.state.air, up = this.glow;
    to.set([...a.away, a.thick, ...a.toward, a.much, ...a.up, a.glow, ...a.sun, a.drift, ...a.shade.map((v, i) => v + up[i]), a.lamps, ...this.blown, a.night, this.time % 3600]);
    for (let i = 0; i < 3; i++) { to[i] *= this.haze[i]; to[4 + i] *= 0.5 + 0.5 * this.haze[i]; to[8 + i] *= this.haze[i]; }
    if (this.cloud > 0) { // in the cloud: white all round, lit from everywhere, and hardly any sun
      const k = this.cloud, light = [0, 1, 2].map((i) => 0.72 * a.toward[i] + 0.95 * a.away[i]), to_ = (i, v) => { to[i] += (v - to[i]) * k; };
      for (let i = 0; i < 3; i++) { to_(i, light[i] * 1.1); to_(4 + i, light[i] * 1.1 + 0.25 * a.toward[i]); to_(12 + i, a.sun[i] * 0.55); to_(16 + i, a.shade[i] * [2.3, 1.75, 1.05][i]); }
      to[3] += (34 - to[3]) * k ** 2;
    }
    const v = this.state.wind * this.gust; WIND.value.set(0.80 * v, 0, -0.60 * v, this.time % 3600);
  }
  /** In a room there is none of it. */
  static indoors() { AIR.value.set(EVENING); FIRES.value.fill(0); WIND.value.set(0, 0, 0, 0); FLAP.value.set(0, 0, 0, 0); }
}

/** The colour of something white and loose in this light, `lit` or in the shade, for what is not lit by the lamps of the scene. */
export function inLight(state, c, out = new THREE.Color()) { const k = state.loose; return out.setRGB(c[0] * k[0], c[1] * k[1], c[2] * k[2]); }
export function inShade(state, c, out = new THREE.Color()) { const { shade } = state.air; return out.setRGB(c[0] * shade[0], c[1] * shade[1], c[2] * shade[2]); }
