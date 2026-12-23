import * as THREE from 'three';

const { clamp, smoothstep } = THREE.MathUtils, _v = new THREE.Vector3();
const FLAT = 0.3, BEND = 2.2, DECK = 1.2, OUT = 5, EASE = 14;   // where the wall begins, in halves of the pipe, and how it curves; m of deck along the top, m the snow falls away over behind it; m in which it rises and goes
const LIP = 0.62, BACK = 0.8;                                  // how far out counts as going up the wall; and where she is brought back down to
const UP = 1.1, MORE = 0.75, MOST = 6;                         // m/s more up off a wall, for each one in a row, and how many of those count

/** Height of a half-pipe `v` metres from its middle at `s`. `p`: { from, to, half, high } */
export function pipeAt(p, v, s) {
  if (s <= p.from || s >= p.to) return 0; const q = v / p.half, along = smoothstep(s, p.from, p.from + EASE) * (1 - smoothstep(s, p.to - EASE, p.to));
  return along * p.high * (q <= FLAT ? 0 : q <= 1 ? ((q - FLAT) / (1 - FLAT)) ** BEND : 1 - smoothstep(v, p.half + DECK, p.half + DECK + OUT));
}

/**
 * Riding a half-pipe. Off the top of a wall she goes up, not out over the back of it, and comes down on the same wall. Going on to the other one, wall
 * after wall, throws her higher every time. The same wall twice, or a wall let go by, and it starts again.
 */
export class HalfPipe {
  /** `on(n, high)`: down again after the n-th wall in a row, having been `high` metres over it. */
  constructor(rider, on = () => {}) { Object.assign(this, { rider, on }); this.reset(); }
  /** She comes down on a wall, not on the flat: that forgives a board that is not quite in line yet. */
  get flying() { return !!this.air; }
  reset() { this.pipe = null; this.n = 0; this.last = 0; this.air = null; this.side = 0; }

  update(dt, terrain) {
    this.step(dt, terrain); this.rider.piped = this.flying;
  }
  step(dt, terrain) {
    const r = this.rider, s = r.state, { slope, bumps } = r.physics, d = slope.distanceAlong(s.position), p = terrain.pipes?.find((q) => d > q.from && d < q.to + 8) ?? null;
    if (p !== this.pipe) { this.reset(); this.pipe = p; } if (!p) return;
    const v = s.position.x - terrain.lane(p.lane, d), side = Math.sign(v), far = Math.abs(v) / p.half, n = slope.normal;
    if (r.grind.on) { this.air = null; return; }
    if (s.grounded) {
      if (this.air) { const { t, high, n: k } = this.air; this.air = null; if (t > 0.28) this.on(k, high); }
      if (far > 0.45 && far < 1.05) this.side = side; else if (far > 1.15) this.n = 0; // out of it, over the back
      return;
    }
    if (!this.air) {
      if (this.side !== side || far < LIP || far > 1.2 || s.velocity.x * side < 0.8 || d > p.to - EASE) return;
      this.n = side === this.last ? 1 : this.n + 1; this.last = side; this.air = { t: 0, high: 0, side, n: this.n, from: slope.heightOf(s.position) };
      r.applyImpulse(_v.copy(n).multiplyScalar((UP + MORE * (Math.min(MOST, this.n) - 1)) * s.mass));
    }
    const a = this.air; a.t += dt; const over = bumps.above(s.position, s.snow); a.high = Math.max(a.high, slope.heightOf(s.position) - a.from);
    // how long until she is down, and across to where the wall takes her again by then
    const vn = s.velocity.dot(n), left = clamp((vn + Math.sqrt(Math.max(0, vn * vn + 19 * Math.max(0, over)))) / 9.5, 0.25, 2.5), want = (a.side * BACK * p.half - v) / left + slope.along(s.velocity) * (terrain.lane(p.lane, d + 1) - terrain.lane(p.lane, d));
    r.applyImpulse(_v.set((want - s.velocity.x) * (1 - Math.exp(-7 * dt)) * s.mass, 0, 0));
  }
}
