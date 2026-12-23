import * as THREE from 'three';

const { lerp, clamp } = THREE.MathUtils;
const TOP = 0.62, LOG = 0.5, FENCE = 1.14; // m above the snow that a rail, a log and the side fence are ridden at
const RISE = 26;                          // m in which the lift cable gets from the snow up to its first tower
const EVERY = 2;                          // m between the points of a rail
const CATCH = 1.9;                        // m from her middle at which the golden pig is hers

function randomFrom(seed) { let a = (seed * 2246822519 + 77) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/**
 * What there is to play with on a hill: rails and logs to grind, the top bar of the side fences, and one golden pig. Laid out from the hill's own
 * number, after `Terrain` has made it, so the same hill always has the same ones and nothing else about it changes. Drawn by render/ParkView.js.
 */
export class Park {
  constructor(slope, terrain, ground) { Object.assign(this, { slope, terrain, ground }); this.rebuild(); }

  rebuild() {
    const T = this.terrain, rand = randomFrom(T.seed), from = T.style.from ?? 55, end = T.length - 90;
    this.lines = []; this.pig = null;
    const clear = (x, s, r) => T.things.every((t) => Math.hypot(t.x - x, t.s - s) > r + 0.6 * t.size), jump = (s, long, after = 22) => T.features.some((f) => f.type !== 'rollers' && s + long > f.s - 10 && s < f.s + f.length + after);
    // --- rails and logs, off the middle of the run, between the jumps
    for (const r of T.laid?.rails ?? []) { const pts = []; for (let d = 0; d <= r.long; d += EVERY) pts.push([T.lane(r.lane, r.s + d), r.s + d]); this.line(r.kind, pts, (i) => (r.kind === 'log' ? LOG : TOP) * (r.link ? 1 : clamp(0.06 + i / 1.5, 0, 1)), r.branches, r); }
    for (const f of T.features) if (f.type === 'roof') for (const side of [-1, 1]) { const pts = []; for (let d = 0; d <= f.long; d += EVERY) { const s = f.s + f.run + Math.min(d, f.long - 0.4); pts.push([T.lane(f.lane, s) + side * (f.half + 0.05), s]); } this.line('roof', pts, () => 0.14); }
    for (const c of T.laid?.cables ?? []) { // up from the snow to the first tower, then hanging from one to the next
      const pts = [], every = c.every ?? 28; for (let d = 0; d <= c.long; d += EVERY) pts.push([T.lane(c.lane, c.s + d), c.s + d]);
      const level = pts.map(([x, s]) => T.height(x, s)), even = (i) => { let n = 0, sum = 0; for (let j = Math.max(0, i - 5); j <= Math.min(pts.length - 1, i + 5); j++) { sum += level[j]; n++; } return sum / n; };
      this.line('cable', pts, (i) => { const d = i * EVERY, up = clamp(d / RISE, 0, 1), t = d > RISE ? ((d - RISE) / every) % 1 : 0; return lerp(0.06, c.high, up * up * (3 - 2 * up)) - 1.6 * t * (1 - t) + (even(i) - level[i]) * up; });
      Object.assign(this.lines.at(-1), { every, rise: RISE });
    }
    if (!T.laid) for (let s = from + 20 * rand(); s < end; s += 9) {
      const long = lerp(14, 28, rand()), side = rand() < 0.5 ? -1 : 1, off = side * lerp(2.2, Math.max(3, T.half(s) - 5), rand()), kind = T.style.rails ? (rand() < 0.75 ? 'rail' : 'log') : rand() < 0.35 ? 'rail' : 'log';
      if (jump(s, long, 12)) continue;
      const pts = []; for (let d = 0; d <= long; d += EVERY) pts.push([T.centre(s + d) + off, s + d]);
      if (!pts.every(([x, q]) => clear(x, q, 2.2))) continue;
      this.line(kind, pts, (i) => (kind === 'log' ? LOG : TOP) * clamp(0.06 + i / 1.5, 0, 1)); // it starts at the snow, so she can ride straight on
      s += long + 26 + 34 * rand();
    }
    for (const posts of T.rails()) this.line('fence', posts, () => FENCE);
    // --- one golden pig, high over one of the later jumps, or over a roller
    const jumps = T.features.filter((f) => f.type !== 'rollers'), all = jumps.length ? jumps : T.features, f = all[Math.floor(all.length * (0.4 + 0.5 * rand()))];
    if (f) this.hidePig(f.x, f.s + f.run + 7, f.type === 'rollers' ? 3.1 : 4.2, f.s + f.run);
    this.reset();
  }

  /** `h(i)`: how high above the snow its i-th point is. `branches`: m along it that one stands up, to be hopped over. */
  line(kind, at, h, branches = null, { chain, link } = {}) {
    const n = this.slope.normal, pts = at.map(([x, s], i) => this.ground.point(x, s).addScaledVector(n, h(i))), long = [0];
    for (let i = 1; i < pts.length; i++) long.push(long[i - 1] + pts[i].distanceTo(pts[i - 1]));
    if (pts.length > 2) this.lines.push({ kind, branches, chain, link, metal: kind !== 'log' && kind !== 'fence', at, pts, long, total: long.at(-1), from: at[0][1], to: at.at(-1)[1], inward: kind === 'fence' ? Math.sign(this.terrain.centre(at[3][1]) - at[3][0]) : 0 });
  }
  /** `h` above the snow at `foot` metres down, the lip of the jump, less what the hill drops from there. */
  hidePig(x, s, h, foot) {
    const p = this.ground.point(x, s), n = this.slope.normal, T = this.terrain, lift = Math.max(0, 0.75 * (T.height(x, foot) - T.height(x, s)));
    this.pig = { x, s, p: p.addScaledVector(n, h + lift), got: false };
  }

  /** Everything back where it was, for another ride. */
  reset() { if (this.pig) this.pig.got = false; }

  /** The golden pig, if she has just caught it. `p`: her middle. */
  catchPig(p) { const g = this.pig; return g && !g.got && g.p.distanceToSquared(p) < CATCH ** 2 ? (g.got = true, g) : null; }

  /** The place on a line `u` metres along it, and which way it goes there. */
  point(line, u, at, dir) {
    let i = 1; while (i < line.long.length - 1 && line.long[i] < u) i++;
    const a = line.pts[i - 1], b = line.pts[i], k = clamp((u - line.long[i - 1]) / (line.long[i] - line.long[i - 1]), 0, 1);
    at.lerpVectors(a, b, k); dir.subVectors(b, a).normalize();
    return at;
  }
}
