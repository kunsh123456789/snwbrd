import { WIND, into } from './sites.js';

/** What can happen to her out there. Each of these only keeps count of where things are; `on(what, n)` says what comes of it, and EventsView.js draws it. World metres, seconds. */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

const RUN = { behind: 40, least: 13, most: 27, keeps: 10, lasts: 16, rest: 75, wide: 26 }; // m behind her that it lets go; m/s at least and at most; m it would like to be behind her; s to be outrun in; s before there can be another; m wide
/** The slope lets go behind her, and comes down along the way she went. */
export class Chase {
  constructor(on = () => {}) { this.on = on; this.rest = 0; this.reset(); }
  reset() { this.state = null; this.t = 0; this.at = 0; this.v = 0; this.gap = Infinity; this.trail = []; this.along = 0; }
  /** Every step, whether it is coming or not: which way she has gone. */
  walk(p) {
    const T = this.trail, l = T.at(-1), far = l ? Math.hypot(p.x - l.x, p.z - l.z) : 0; if (far > 60) this.reset(); if (l && far < 2 && this.trail.length) { this.along = l.s + far; return; }
    this.along = l && far <= 60 ? l.s + far : 0; this.trail.push({ x: p.x, z: p.z, s: this.along }); if (this.trail.length > 80) this.trail.shift();
  }
  /** Something heavy came down. `v`: her speed. True when it goes. */
  shake(steep) { if (this.state || this.rest > 0 || steep < 0.16 || this.along < 30) return false; this.state = 'on'; this.t = 0; this.at = this.along - RUN.behind; this.v = 11; this.gap = RUN.behind; this.on('start'); return true; }
  /** 1 when it has her by the heels. */
  get near() { return this.state === 'on' ? clamp(1 - (this.gap - 2) / 38) : 0; }
  step(dt, p, speed) {
    this.walk(p); this.rest -= dt; if (!this.state) return; this.t += dt;
    if (this.state === 'on') {
      const want = clamp(speed * 0.94 + (this.gap - RUN.keeps) * 0.25, RUN.least, RUN.most); this.v += (want - this.v) * (1 - Math.exp(-1.6 * dt)); this.at += this.v * dt; this.gap = this.along - this.at;
      if (this.gap < 1.5) { this.state = 'over'; this.t = 0; this.rest = RUN.rest; this.on('caught'); } else if (this.t > RUN.lasts || this.gap > 95) { this.state = 'done'; this.t = 0; this.rest = RUN.rest; this.on('out'); }
    } else { this.v *= Math.exp(-1.1 * dt); this.at += this.v * dt; if (this.t > 5) this.state = null; }
  }
  /** Where it is `back` m behind its front, and which way it goes there: { x, z, a, b }. */
  spot(back, out = {}) {
    const T = this.trail, s = this.at - back; let i = T.length - 1; while (i > 0 && T[i - 1].s > s) i--; const p = T[Math.max(0, i - 1)], q = T[i] ?? p; if (!q) return null; const l = Math.max(0.01, q.s - p.s), k = (s - p.s) / l, a = (q.x - p.x) / l, b = (q.z - p.z) / l;
    if (!a && !b) return null; out.x = p.x + (q.x - p.x) * k; out.z = p.z + (q.z - p.z) * k; out.a = a; out.b = b; return out;
  }
}
Chase.WIDE = RUN.wide;

const THIN = { holds: 0.9, slow: 5.5, gives: 1.5, long: 22 }; // s before it begins; m/s below which it gives way, and s it takes; m across that count
/** A frozen lake that does not like her: it cracks behind her, and opens up where she is slow. */
export class Thaw {
  constructor(on = () => {}) { this.on = on; this.reset(); }
  reset() { this.t = 0; this.weak = 0; this.long = 0; this.cracks = []; this.on_ = false; this.far = 0; }
  step(dt, on, p, speed, grounded) {
    for (const c of this.cracks) c.t += dt; while (this.cracks.length && this.cracks[0].t > 7) this.cracks.shift();
    if (!on) { if (this.on_ && grounded) { const long = this.long; this.on_ = false; this.t = this.weak = this.long = 0; if (long > THIN.long) this.on('over', long); } return; }
    if (!this.on_) { this.on_ = true; this.last = { x: p.x, z: p.z }; } if (!grounded) return; this.t += dt; if (this.t < THIN.holds) { this.last = { x: p.x, z: p.z }; return; }
    const d = Math.hypot(p.x - this.last.x, p.z - this.last.z); if (d > 1.7) { this.long += d; if (this.long < d * 1.5) this.on('crack'); this.cracks.push({ x: this.last.x, z: this.last.z, way: Math.atan2(p.x - this.last.x, p.z - this.last.z), t: 0, n: this.far++ }); this.last = { x: p.x, z: p.z }; if (this.far % 6 === 0) this.on('creak'); }
    if (speed < THIN.slow) { const was = this.weak; this.weak += dt; if (was < 0.35 && this.weak >= 0.35) this.on('weak'); if (this.weak > THIN.gives) { this.weak = -4; this.long = 0; this.on('dunk'); } } else this.weak = Math.max(Math.min(0, this.weak + dt), this.weak - 1.5 * dt);
  }
}

const HERD = { many: 14, few: 8, first: 26, every: [70, 120], lasts: 24, fast: 26, room: 2.6, in: 11, need: 4 }; // how many; s to the first and between two; s they stay; m/s; m they leave her; m from her in which she is among them; s of it that count
/** Reindeer, all of them at once, going her way. They come up from behind, and she can ride along in the middle. */
export class Herd {
  /** `heightAt(x, z)`; `things()`: what they have to go round. They look like those of Animals.js, so that the same drawing does. */
  constructor({ heightAt, things = () => [], on = () => {}, many = () => HERD.many }) { Object.assign(this, { heightAt, things, on, many }); this.wait = HERD.first; this.all = []; this.reset(); }
  reset() { this.all.length = 0; this.state = null; this.t = 0; this.among = 0; this.told = 0; }
  start(p, v) {
    const f = Math.hypot(v.x, v.z) || 1, a = v.x / f, b = v.z / f, n = this.many(); this.reset(); this.state = 'with'; this.way = Math.atan2(a, b); this.side = Math.random() < 0.5 ? -1 : 1;
    for (let i = 0; i < n; i++) { const w = ((i % 5) - 2) * 4.2 + 1.5 * (Math.random() - 0.5) + (i % 2 ? 1 : -1), l = (Math.floor(i / 5) - 1) * 6.5 + 2.4 * (Math.random() - 0.5), back = -46; this.all.push({ kind: 'deer', w, l, x: p.x + a * (l + back) + b * w, z: p.z + b * (l + back) - a * w, y: 0, turn: this.way, way: this.way, v: f + 5, run: 4 * Math.random(), beat: 9 * Math.random(), look: 0, to: this.way, d: 0, pitch: 0, size: 0.92 + 0.3 * Math.random(), state: 'run', t: 0 }); }
    for (const o of this.all) o.y = this.heightAt(o.x, o.z); this.on('start', n);
  }
  step(dt, p, v, ok) {
    const fast = Math.hypot(v.x, v.z); if (!this.state) { if (ok && fast > 9) this.wait -= dt; if (this.wait <= 0 && ok && fast > 9) { this.wait = HERD.every[0] + Math.random() * (HERD.every[1] - HERD.every[0]); this.start(p, v); } return; }
    this.t += dt; if (fast > 3) this.way = turnTo(this.way, Math.atan2(v.x, v.z), 1 - Math.exp(-2 * dt)); const a = Math.sin(this.way), b = Math.cos(this.way); let round = 0;
    if (this.state === 'with' && (this.t > HERD.lasts || (this.t > 8 && fast < 4))) { this.state = 'off'; this.t = 0; }
    const off = this.state === 'off', things = this.things();
    for (const o of this.all) {
      const catching = off ? 0 : Math.min(1, this.t / 5), wx = p.x + a * (o.l + 3 - 30 * (1 - catching)) + b * o.w, wz = p.z + b * (o.l + 3 - 30 * (1 - catching)) - a * o.w, ex = wx - o.x, ez = wz - o.z, on = ex * a + ez * b, across = ex * b - ez * a;
      const goal = off ? this.way + this.side * 0.75 : this.way + clamp(across * 0.09, -0.55, 0.55); o.way = turnTo(o.way, goal, Math.min(1, 4 * dt)); const want = off ? 15 : clamp(fast + on * 0.7, 3, HERD.fast + 6); o.v += (want - o.v) * Math.min(1, 3 * dt);
      let x = o.x + Math.sin(o.way) * o.v * dt, z = o.z + Math.cos(o.way) * o.v * dt; for (const t of things) { const qx = x - t.x, qz = z - t.z, r = Math.hypot(qx, qz), room = 1.2 * Math.max(1, t.size); if (!t.down && r < room && r > 0) { x = t.x + qx / r * room; z = t.z + qz / r * room; } }
      for (const m of this.all) { if (m === o) continue; const qx = x - m.x, qz = z - m.z, r = Math.hypot(qx, qz); if (r < 2 && r > 0) { const k = Math.min(1, 5 * dt) * (2 - r) * 0.5 / r; x += qx * k; z += qz * k; } }
      const hx = x - p.x, hz = z - p.z, r = Math.hypot(hx, hz); if (r < HERD.room && r > 0) { const s = Math.sign(hx * b - hz * a) || 1, k = (HERD.room - r) * Math.min(1, 10 * dt); x += b * s * k; z -= a * s * k; } // they never touch her
      o.x = x; o.z = z; o.d = r; o.y = this.heightAt(x, z); o.run += o.v * dt; o.beat += dt; o.t += dt; const e = 0.7, ahead = this.heightAt(x + Math.sin(o.way) * e, z + Math.cos(o.way) * e); o.pitch += (Math.atan2(o.y - ahead, e) - o.pitch) * Math.min(1, 9 * dt); o.turn = o.way; o.to = o.way; if (r < HERD.in) round++;
    }
    if (!off && round >= Math.min(5, this.all.length - 2)) { this.among += dt; const n = Math.floor(this.among / HERD.need); if (n > this.told) { this.told = n; this.on('among', n); } }
    if (off && this.t > 9) { this.reset(); this.on('gone'); }
  }
}

const GUST = { lift: 0.78, most: 24, push: 7, up: 3.2 }; // most of her weight it carries; m/s it blows her along at, at most; m/s^2; m/s she may still go up at before it lets her be
/** The Bellows: between the two ridges the wind takes whoever is in the air. `body.push(x, y, z)`: m/s^2. */
export class Bellows {
  constructor(on = () => {}) { this.on = on; this.t = 0; this.much = 0; }
  step(dt, site, p, v, air, push) {
    let k = 0; if (site?.kind === 'wind') { const [u, w] = into(site, p.x, p.z); if (u > WIND.from && u < WIND.to && Math.abs(w) < WIND.half + 6) k = 1; } this.much += (k - this.much) * (1 - Math.exp(-3 * dt));
    if (!k || !air) { if (this.t > 1.6 && !air) this.on('rode', this.t); this.t = 0; return 0; }
    const was = this.t; this.t += dt; if (was < 0.25 && this.t >= 0.25) this.on('caught'); const d = site.dir, along = v.x * d.x + v.z * d.z, hold = GUST.lift * clamp(1 - (this.t - 4.5) / 2);
    push(d.x * GUST.push * clamp(1 - along / GUST.most), v.y < GUST.up ? 9.81 * hold + Math.max(0, -v.y - 3) * 1.6 : 0, d.z * GUST.push * clamp(1 - along / GUST.most)); return k;
  }
}
