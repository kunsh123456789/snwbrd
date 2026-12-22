import * as THREE from 'three';

const { lerp, clamp } = THREE.MathUtils;
const TOP = 0.62, LOG = 0.5, FENCE = 1.14; // m above the snow that a rail, a log and the side fence are ridden at
const EVERY = 2;                          // m between the points of a rail
export const REACH = 1.5;                 // m from her middle at which a coin is hers

function randomFrom(seed) { let a = (seed * 2246822519 + 77) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/**
 * What there is to play with on a hill: rails and logs to grind, the top bar of the side fences, and piggy coins. Laid out from the hill's own
 * number, after `Terrain` has made it, so the same hill always has the same ones and nothing else about it changes. Drawn by render/ParkView.js.
 */
export class Park {
  constructor(slope, terrain, ground) { Object.assign(this, { slope, terrain, ground }); this.rebuild(); }

  rebuild() {
    const T = this.terrain, rand = randomFrom(T.seed), from = T.style.from ?? 55, end = T.length - 90;
    this.lines = []; this.coins = [];
    const clear = (x, s, r) => T.things.every((t) => Math.hypot(t.x - x, t.s - s) > r + 0.6 * t.size), jump = (s, long, after = 22) => T.features.some((f) => f.type !== 'rollers' && s + long > f.s - 10 && s < f.s + f.length + after);
    // --- rails and logs, off the middle of the run, between the jumps
    for (let s = from + 20 * rand(); s < end; s += 9) {
      const long = lerp(14, 28, rand()), side = rand() < 0.5 ? -1 : 1, off = side * lerp(2.2, Math.max(3, T.half(s) - 5), rand()), kind = T.style.rails ? (rand() < 0.75 ? 'rail' : 'log') : rand() < 0.35 ? 'rail' : 'log';
      if (jump(s, long, 12)) continue;
      const pts = []; for (let d = 0; d <= long; d += EVERY) pts.push([T.centre(s + d) + off, s + d]);
      if (!pts.every(([x, q]) => clear(x, q, 2.2))) continue;
      this.line(kind, pts, (i) => (kind === 'log' ? LOG : TOP) * clamp(0.06 + i / 1.5, 0, 1)); // it starts at the snow, so she can ride straight on
      for (let i = 3; i < pts.length; i += 2) this.coin(...pts[i], 1.35 + (kind === 'log' ? LOG : TOP));
      s += long + 26 + 34 * rand();
    }
    for (const posts of T.rails()) this.line('fence', posts, () => FENCE);
    // --- coins: down the run in lazy bends, and in an arc over every jump
    const line = this.lines.filter((l) => l.kind !== 'fence'), near = (x, s) => line.some((l) => s > l.from - 6 && s < l.to + 6 && l.at.some((p) => Math.hypot(p[0] - x, p[1] - s) < 3));
    for (let s = from + 12; s < end; s += 46 + 30 * rand()) {
      const n = 5 + Math.floor(rand() * 4), off = (rand() - 0.5) * T.half(s), bend = (rand() - 0.5) * 7;
      if (jump(s, n * 3.4)) continue;
      for (let i = 0; i < n; i++) { const d = s + i * 3.4, x = T.centre(d) + off + bend * Math.sin((i / (n - 1)) * Math.PI); if (clear(x, d, 1.6) && !near(x, d)) this.coin(x, d, 0.85); }
      s += n * 3.4;
    }
    const jumps = T.features.filter((f) => f.type !== 'rollers');
    for (const f of jumps) for (let i = 0; i < 5; i++) { const u = i / 4; this.coin(f.x, f.s + f.run + 1 + 11 * u, 1.9 + 1.5 * Math.sin(Math.PI * (0.25 + 0.6 * u)), f.s + f.run); }
    // --- and one golden pig, high over one of the later jumps, or over a roller
    const all = jumps.length ? jumps : T.features, f = all[Math.floor(all.length * (0.4 + 0.5 * rand()))];
    if (f) this.coin(f.x, f.s + f.run + 7, f.type === 'rollers' ? 3.1 : 4.2, f.s + f.run, true);
    this.coins.sort((a, b) => a.s - b.s);
    this.total = this.coins.length;
    this.reset();
  }

  /** `h(i)`: how high above the snow its i-th point is. */
  line(kind, at, h) {
    const n = this.slope.normal, pts = at.map(([x, s], i) => this.ground.point(x, s).addScaledVector(n, h(i))), long = [0];
    for (let i = 1; i < pts.length; i++) long.push(long[i - 1] + pts[i].distanceTo(pts[i - 1]));
    if (pts.length > 2) this.lines.push({ kind, at, pts, long, total: long.at(-1), from: at[0][1], to: at.at(-1)[1], inward: kind === 'fence' ? Math.sign(this.terrain.centre(at[3][1]) - at[3][0]) : 0 });
  }
  /** `h` above the snow at `foot` metres down (its own place, if not given): over a jump that is the lip, less what the hill drops from there. */
  coin(x, s, h, foot = s, big = false) {
    const p = this.ground.point(x, s), n = this.slope.normal, T = this.terrain, lift = foot === s ? 0 : Math.max(0, 0.75 * (T.height(x, foot) - T.height(x, s)));
    this.coins.push({ x, s, big, p: p.addScaledVector(n, h + lift), got: false });
  }

  /** Everything back where it was, for another ride. */
  reset() { for (const c of this.coins) c.got = false; this.found = 0; this.version = (this.version ?? 0) + 1; }

  /** Coins she is touching now. `p`: her middle; `s`: how far down she is. */
  collect(p, s) {
    const out = [];
    for (const c of this.coins) { if (c.s < s - 4) continue; if (c.s > s + 4) break; if (!c.got && c.p.distanceToSquared(p) < (c.big ? 1.9 : REACH) ** 2) { c.got = true; this.found++; out.push(c); } }
    return out;
  }

  /** The place on a line `u` metres along it, and which way it goes there. */
  point(line, u, at, dir) {
    let i = 1; while (i < line.long.length - 1 && line.long[i] < u) i++;
    const a = line.pts[i - 1], b = line.pts[i], k = clamp((u - line.long[i - 1]) / (line.long[i] - line.long[i - 1]), 0, 1);
    at.lerpVectors(a, b, k); dir.subVectors(b, a).normalize();
    return at;
  }
}
