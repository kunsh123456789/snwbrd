/** What has just happened that ought to be heard. Each of these watches one thing from frame to frame and returns sounds: { name, gain, rate, pan, delay }. Knows nothing about the page. */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const s = (name, gain = 0.5, rate = 1, more) => ({ name, gain, rate, ...more });
const BANG = 2.2;             // m/s lost all at once: she has run into something
const SWISH = { near: 3.2, fast: 11 };

/** Her on the board. */
export class RideMoments {
  constructor() { this.hits = 0; this.reset(); } // `hits`: how often she has run into something hard
  reset() { this.last = null; this.act = this.whirl = this.press = null; this.half = 0; this.quiet = 0; this.passing = null; }
  /**
   * `r`: { state, ollie: s until she may jump again }, or null when she is not riding. `t`: the Tricks. `near`: { kind: 'tree' | 'rock', d, side } or null.
   * `sketchy`: a bad landing has just slowed her down on purpose.
   */
  update(dt, r, t, near = null, sketchy = false) {
    if (!r) { this.reset(); return []; }
    const out = [], { velocity: v, groundNormal: n, grounded, speed } = r.state, was = this.last;
    this.quiet -= dt; if (sketchy) { this.quiet = 0.25; out.push(s('scrape', 0.6, 0.8), s('cloth', 0.5, 0.8)); }
    if (was && r.ollie > was.ollie + 0.1) out.push(s('pop', 0.75, 0.95), s('whoosh', 0.12, 0.7, { delay: 0.03 }));
    if (was) {
      const x = v.x - was.v.x, y = v.y - was.v.y, z = v.z - was.v.z, up = x * n.x + y * n.y + z * n.z, a = x - up * n.x, b = y - up * n.y, c = z - up * n.z, lost = Math.hypot(a, b, c), along = a * was.v.x + b * was.v.y + c * was.v.z;
      if (lost > BANG && along < 0.3 * lost * was.speed && this.quiet <= 0 && was.speed > 2.5 && lost < 60) {
        const g = clamp(0.25 + lost / 14), kind = near && near.d < 2.4 ? near.kind : 'fence'; this.quiet = 0.35; if (lost > 6) this.hits++;
        if (kind === 'tree') out.push(s('thud', g, 0.75), s('branch', 0.8 * g, 0.9), s('branch', 0.4 * g, 0.7, { delay: 0.18 }));
        else if (kind === 'rock') out.push(s('rock', g, 0.9), s('thud', 0.5 * g, 0.8));
        else out.push(s('fence', 0.8 * g, 0.85));
        if (lost > 6) out.push(s('cloth', 0.6, 0.75, { delay: 0.05 }));
      }
    }
    if (near && speed > SWISH.fast && near.d < SWISH.near) { if (this.passing !== near.id) { this.passing = near.id; out.push(s('whoosh', 0.1 + 0.2 * clamp(speed / 28), 0.6 + 0.2 * clamp(speed / 28), { pan: 0.7 * near.side })); if (near.kind === 'tree' && near.d < 1.7) out.push(s('branch', 0.25, 1.1, { pan: 0.6 * near.side })); } } else if (!near) this.passing = null;
    if (t.act !== this.act) {
      const a = t.act, b = this.act;
      if (b && !a && !b.rush) out.push(...(b.kind === 'flip' ? [s('catch', 0.5, 0.85)] : b.kind === 'grab' ? [s('cloth', 0.3, 1.15)] : [s('catch', 0.55, 0.7), s('note', 0.12, 2)]));
      if (a?.kind === 'flip') out.push(s('whoosh', 0.42, 1.1), s('whoosh', 0.25, 1.35, { delay: 0.17 }));
      if (a?.kind === 'grab') out.push(s('cloth', 0.45, 1), s('catch', 0.28, 1.2, { delay: 0.12 }));
      if (a?.kind === 'wild') out.push(s('wild', 0.6, 1), s('whoosh', 0.35, 0.7));
      this.act = a;
    }
    if (t.whirl !== this.whirl) { if (t.whirl) out.push(s('whoosh', 0.4, 0.62), s('cloth', 0.25, 0.9), s('whoosh', 0.28, 0.75, { delay: 0.3 })); this.whirl = t.whirl; }
    if (t.press !== this.press) { if (t.press) out.push(s('catch', 0.22, 0.6)); this.press = t.press; }
    const half = t.spin?.half ?? 0; if (half > this.half) out.push(s('whoosh', 0.2, 0.75 + 0.09 * Math.min(half, 8))); this.half = half;
    this.last = { v: { x: v.x, y: v.y, z: v.z }, speed, ollie: r.ollie };
    return out;
  }
}

/** A trick ridden away from, the moment the board is down: a stomp, heavier and with more ring to it the more there is in the combo. */
export const stomp = (c) => [...weight(c), ...[0, 2, 4].slice(0, Math.min(3, c.items.length)).map((i) => s('bell', 0.05, step(i + Math.min(5, c.items.length - 1)), { delay: 0.02 }))];
const weight = (c) => { const n = Math.min(5, c.items.length), wild = c.items.some((i) => i.points >= 1000); return [s('sub', 0.35 + 0.08 * n, 1), s('thud', 0.4 + 0.07 * n, 0.85), s('pop', 0.3 + 0.06 * n, 0.7), s('drop', 0.3, 0.8), s('note', 0.07 + 0.012 * n, SCALE[Math.min(n, 4)] / 2), ...(n > 2 || wild ? [s('crack', 0.16 + 0.03 * n, 1.5)] : [])]; };

/** Out of a carve, the `n`-th in a row, with `c` (0..1) in it: the edge lets go, and a note that climbs from one to the next. */
export const outOf = (n, c) => [s('scrape', 0.14 + 0.2 * c, 1.7), s('whoosh', 0.16 + 0.3 * c, 0.72 + 0.05 * Math.min(6, n)), s('snow', 0.2 + 0.25 * c, 0.9), ...(c > 0.6 || n > 1 ? [s('bell', 0.035 + 0.03 * c, step(Math.min(9, n - 1)), { delay: 0.03 })] : [])];

/** The board hits the snow, `hard` 0..1: a pat, up to something you feel in your chest with the snow coming down after it. */
export const thump = (hard) => [s('thud', 0.22 + 0.6 * hard, 0.95 - 0.3 * hard), s('land', 0.2 + 0.45 * hard, 0.85), ...(hard > 0.3 ? [s('sub', 0.2 + 0.6 * hard, 1.05 - 0.25 * hard), s('slap', 0.1 + 0.3 * hard, 0.7)] : []), ...(hard > 0.5 ? [s('snow', 0.5 * hard, 0.7, { delay: 0.07 }), s('cloth', 0.35 * hard, 0.75, { delay: 0.03 })] : [])];

/** Down cleanly, and off she shoots: `v` m/s of it. */
export const shove = (v) => { const k = clamp(v / 6); return [s('whoosh', 0.22 + 0.4 * k, 0.6 + 0.15 * k), s('scrape', 0.12 + 0.2 * k, 1.5), ...(k > 0.45 ? [s('whoosh', 0.3 * k, 0.85, { delay: 0.09 })] : [])]; };

/** Something in the village has gone to bits: what it was made of, how fast she went through it, how loud it is from here. */
export function smash(kind, speed, loud = 1) {
  const g = clamp(0.35 + speed / 26) * loud, r = 0.88 + 0.24 * Math.random();
  if (kind === 'metal') return [s('metal', 0.6 * g, 0.9 * r), s('fence', 0.55 * g, 1.1 * r), s('metal', 0.3 * g, 1.3 * r, { delay: 0.22 }), s('clip', 0.25 * g, 0.9, { delay: 0.45 })];
  if (kind === 'snow') return [s('thud', 0.7 * g, 0.7 * r), s('cloth', 0.6 * g, 0.7), s('branch', 0.3 * g, 1.2 * r)];
  if (kind === 'soft') return [s('thud', 0.45 * g, 1.2 * r), s('slap', 0.35 * g, 0.9 * r)];
  return [s('crack', 0.6 * g, r), s('wood', 0.7 * g, 0.85 * r), s('wood', 0.4 * g, 1.1 * r, { delay: 0.16 }), s('branch', 0.35 * g, 0.9 * r, { delay: 0.05 })];
}
/** A boost strip: a rising rush. */
export const boost = () => [s('whoosh', 0.6, 0.62), s('whoosh', 0.45, 0.95, { delay: 0.08 }), s('whoosh', 0.3, 1.3, { delay: 0.18 }), s('note', 0.1, 1), s('note', 0.1, 1.5, { delay: 0.07 }), s('note', 0.12, 2, { delay: 0.14 })];

/** A combo has been counted: a thump, and a note for every trick in it, climbing. */
export function banked(c, top) {
  if (c.sketchy) return [s('note', 0.1, 0.5), s('note', 0.08, 0.42, { delay: 0.1 })];
  const n = Math.min(9, c.items.length), gap = n > 5 ? 0.05 : 0.07, out = [s('thud', 0.35, 1.1)];
  for (let i = 0; i < n; i++) out.push(s('bell', 0.085, step(i), { delay: 0.05 + gap * i }));
  return top ? out.concat(WIN(0.12 + gap * n)) : out;
}
const SCALE = [1, 1.125, 1.25, 1.5, 1.667, 2, 2.25, 2.5]; // five notes to an octave: any of them sound well together
const step = (i) => { const n = Math.min(14, Math.max(0, i)); return SCALE[n % 5] * 2 ** Math.floor(n / 5); }; // up the same five notes for as long as you like
const WIN = (delay) => [1.5, 2, 2.5].map((r, i) => s('note', 0.13, r, { delay: delay + 0.09 * i }));
/** Something very big, a good way off, breathing in and out. `gain`: how near. */
export const breath = (gain) => [{ name: 'whoosh', gain: 0.5 * gain, rate: 0.34 }, { name: 'sub', gain: 0.35 * gain, rate: 0.35 }, { name: 'whoosh', gain: 0.8 * gain, rate: 0.24, delay: 1.35 }, { name: 'sub', gain: 0.5 * gain, rate: 0.27, delay: 1.4 }];
export const chime = { step: () => [s('note', 0.09, 1.25)], learnt: () => [s('note', 0.12, 1.5), s('note', 0.12, 2, { delay: 0.1 })], pip: () => [s('note', 0.1, 1, { delay: 0.35 }), s('note', 0.12, 1.5, { delay: 0.43 }), s('note', 0.12, 2, { delay: 0.51 })], empty: () => [s('thud', 0.2, 1.5)], win: () => WIN(0) };

/** What rings while she is at it. `n`: how many tricks are in the combo, so every one is a step higher than the last. */
export const ring = {
  done: (n) => [s('bell', 0.12, step(n)), s('bell', 0.06, step(n + 2), { delay: 0.05 })],
  round: (n, k) => [s('bell', 0.13, step(n + k)), s('whoosh', 0.25, 0.7 + 0.12 * k)],
  spun: (half) => [s('bell', 0.07, step(half - 1))],
  perfect: (n = 1) => [s('sub', 0.5, 1.2), s('crack', 0.16, 1.7), ...[5, 7, 9, 10].map((i, k) => s('bell', 0.09, step(i + Math.min(4, n - 1)), { delay: 0.04 + 0.045 * k }))],
  special: () => [s('wild', 0.55, 1.1), ...[0, 2, 4, 5, 7, 10].map((i, k) => s('bell', 0.1, step(i), { delay: 0.05 * k }))],
  pig: () => [s('wild', 0.5, 0.9), ...[5, 7, 9, 10, 12, 14].map((i, k) => s('bell', 0.12, step(i), { delay: 0.07 * k })), s('sub', 0.4, 1.4)],
  /** Holding a grab with the snow coming up: now. */
  soon: () => [s('tick', 0.3, 1.5), s('tick', 0.34, 2, { delay: 0.09 })],
  /** The hand comes off the board. `late`: just in time. */
  let: (late) => (late ? [s('clip', 0.4, 1.9), s('pop', 0.3, 1.5)] : [s('clip', 0.12, 1.5)]),
  late: (k, last) => [s('clip', 0.45, 1.6), s('crack', 0.12 + 0.12 * k, 2), s('bell', 0.13, step(9)), s('bell', 0.11, step(last ? 14 : 11), { delay: 0.05 })],
  rail: (steel) => (steel ? [s('metal', 0.4, 1.7), s('clip', 0.4, 1.2), s('sub', 0.3, 1.3)] : [s('wood', 0.7, 0.8), s('thud', 0.5, 0.9), s('sub', 0.3, 1)]),
  offRail: (steel) => [steel ? s('clip', 0.3, 1.4) : s('wood', 0.35, 1.1), s('whoosh', 0.2, 0.9)],
  /** `k`: how close, 0..1; `n`: in a row, and the bell climbs. */
  near: (side = 0, k = 0.3, n = 1) => [s('whoosh', 0.35 + 0.3 * k, 0.8 + 0.35 * k + 0.03 * Math.min(6, n), { pan: 0.7 * side }), ...(k > 0.6 ? [s('branch', 0.14 + 0.2 * k, 1.25, { pan: 0.6 * side })] : []), s('bell', 0.07 + 0.05 * k, step(8 + Math.min(7, n)), { delay: 0.04 })],
  charged: () => [s('rise', 0.1, 1), s('bell', 0.07, step(7), { delay: 0.3 })],
  hot: () => [s('rise', 0.2, 0.8), s('boom', 0.35, 1.5, { delay: 0.38 }), s('sub', 0.6, 0.9, { delay: 0.38 }), ...[5, 7, 9, 10].map((i) => s('bell', 0.07, step(i), { delay: 0.4 }))],
  hurry: (left) => [s('tick', 0.16 + 0.2 * (1 - left), 1.1 + 0.7 * (1 - left))],
};

/** The total on the results sheet counting up, and what it lands on. */
export class CountMoments {
  update(sheet) {
    if (!sheet?.on) { this.n = null; return []; }
    if (this.n === null) { this.n = 0; return [s('paper', 0.5, 0.9)]; }
    const u = Math.min(1, sheet.t / 0.9), n = Math.floor(u * 14), out = [];
    if (n > this.n && u < 1 && sheet.r.total) out.push(s('tick', 0.2, 0.8 + 0.7 * u));
    if (u === 1 && this.n < 14) { out.push(s('thud', 0.5, 0.95)); if (sheet.r.newBest) out.push(...WIN(0.08)); }
    this.n = n; return out;
  }
}

/** Her getting on and off the board, and into the air on foot. */
const BOARDING = { // when, in frames of 24 to the second
  Mount: [[1, s('cloth', 0.4, 0.9)], [10, s('drop', 0.5, 0.9)], [17, s('step', 0.4, 0.8)], [18.5, s('clip', 0.5, 1)], [20.5, s('clip', 0.45, 1.08)]],
  Leap: [[0.5, s('cloth', 0.45, 1)], [2, s('whoosh', 0.35, 0.8)], [8, s('clip', 0.45, 1.05)]],
  Stow: [[0.5, s('clip', 0.5, 0.95)], [3, s('clip', 0.4, 1.05)], [5, s('whoosh', 0.18, 0.8)], [9, s('cloth', 0.45, 0.85)], [13, s('ratchet', 0.25, 1)]],
};
export class FootMoments {
  constructor() { this.shot = null; this.f = 0; this.air = null; }
  /** `w`: the Walker, or null. */
  update(w) {
    if (!w) { this.shot = this.air = null; return []; }
    const out = [];
    if (w.shot !== this.shot) { this.shot = w.shot; this.f = -1; }
    if (w.shot) { const f = w.shot.t * 24; for (const [at, x] of BOARDING[w.shot.name] ?? []) if (at > this.f && at <= f) out.push(x); this.f = f; }
    if (w.air && !this.air) out.push(s('cloth', 0.3, 1.1), s('step', 0.3, 1.15)); this.air = w.air;
    return out;
  }
}

/** Somebody's words appearing on the screen: a small sound for every few letters. `line`: { text, shown } or null. */
export class Mumble {
  constructor(every = 3) { this.every = every; this.line = null; this.n = 0; }
  update(line) {
    if (line !== this.line) { this.line = line; this.n = -1; }
    if (!line || line.shown >= line.text.length) return false;
    const n = Math.floor(line.shown / this.every); if (n === this.n) return false;
    this.n = n; return /[a-z0-9]/i.test(line.text.slice(n * this.every, (n + 1) * this.every));
  }
}
/** How deep somebody speaks, always the same for the same person: Hz. */
export const pitch = (id) => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997; return 150 + 170 * (h / 997); };

/** Other people's feet in the snow, near enough to hear. */
export class OtherFeet {
  constructor() { this.gone = new Map(); }
  update(dt, people, at, right) {
    const out = [];
    for (const p of people) {
      const x = p.x - at.x, z = p.z - at.z, d = Math.hypot(x, z); if (d > 11 || !(p.speed > 0.3)) continue;
      const g = (this.gone.get(p) ?? 0) + p.speed * dt; this.gone.set(p, g % 0.72);
      if (g >= 0.72) out.push(s('step', 0.2 * (1 - d / 11) ** 1.5, 0.9, { pan: d < 0.5 ? 0 : (0.7 * (x * right.x + z * right.z)) / d }));
    }
    return out;
  }
}
