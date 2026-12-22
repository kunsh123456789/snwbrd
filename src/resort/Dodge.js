import { PROPS } from './props.js';

const FAST = 4, SOON = 0.34;                            // m/s she has to be going, and s before it would have hit that she moves
const BODY = 0.55, WIDE = 0.95;                         // m to either side of her that a wall catches, and that is enough to break something
const EDGE = 0.36, MOST = 1.05;                         // how much of it she may be about to hit for that to be "barely": a share of it, and m
const ROOM = 0.06, REST = 0.12, CHAIN = 4;              // m to spare; s until the next; s in which one more counts with the last
const smooth = (t) => t * t * (3 - 2 * t);

/** On her board in the village: what she would only just have clipped, she slips past at the last moment. What she rides straight at, she hits. Village axes. */
export class Dodge {
  /** `walls`: { boxes, circles, limits }. `props`: things that break. `on(side, n)`: it has begun; `n` in a row. */
  constructor(walls, props, on = () => {}) { this.fixed = [...walls.boxes, ...walls.circles].filter((w) => !w.prop); Object.assign(this, { props, limits: walls.limits, on, spared: null, lean: 0, n: 0, rest: 0, since: 9 }); }
  reset() { this.now = this.spared = null; this.lean = this.n = 0; }

  /** What of `o` lies in her way: how far to either side of her line (`lo`, `hi`), and along it (`near`, `far`). */
  span(o, spec, p, dx, dz) {
    const x = o.x - p.x, z = o.z - p.z, along = x * dx + z * dz, side = x * dz - z * dx, r = spec ? spec.r : o.r; if (r) return { lo: side - r, hi: side + r, near: along - r, far: along + r };
    const [hw, hd] = spec ? spec.box : [o.hw, o.hd], c = Math.cos(o.rot ?? 0), s = Math.sin(o.rot ?? 0), ax = c * dx - s * dz, az = s * dx + c * dz, a = hw * Math.abs(ax) + hd * Math.abs(az), b = hw * Math.abs(c * dz + s * dx) + hd * Math.abs(s * dz - c * dx);
    return { lo: side - b, hi: side + b, near: along - a, far: along + a };
  }
  /** Everything ahead that she could run into. */
  ahead(p, dx, dz, reach) {
    const out = [], see = (o, spec) => {
      const y = o.y ?? 0, h = spec ? spec.h : o.h ?? 3; if (p.y > y + h || p.y < y - 2) return; const size = spec ? 3 : Math.max(o.r ?? 0, (o.hw ?? 0) + (o.hd ?? 0)), x = o.x - p.x, z = o.z - p.z; if (x * x + z * z > (reach + size + 3) ** 2) return;
      const w = this.span(o, spec, p, dx, dz); if (w.far > 0 && w.near < reach + 3) out.push(Object.assign(w, { o, wide: spec ? WIDE : BODY }));
    };
    for (const o of this.fixed) see(o); for (const o of this.props) if (!o.down) see(o, PROPS[o.kind]);
    return out;
  }

  /** Before each step of the physics. `p`, `v`: where she is and how she goes; `can`: she is free to. Gives how far to move her sideways, { x, z }, or null. */
  step(dt, p, v, can = true) {
    this.rest -= dt; this.since += dt; const speed = Math.hypot(v.x, v.z), go = this.now;
    if (go) {
      const was = go.t; go.t = Math.min(1, go.t + dt / go.secs); this.lean = go.way * Math.sin(Math.PI * Math.min(1, go.t * 0.9)); const d = (smooth(go.t) - smooth(was)) * go.far;
      if (go.t === 1) { this.now = null; this.rest = REST; } return { x: go.x * d, z: go.z * d };
    }
    this.lean *= Math.exp(-9 * dt); const o = this.spared; if (o && (o.x - p.x) * v.x + (o.z - p.z) * v.z < 0 && Math.hypot(o.x - p.x, o.z - p.z) > 1.5) this.spared = null;
    if (!can || speed < FAST || this.rest > 0) return null;
    const dx = v.x / speed, dz = v.z / speed, all = this.ahead(p, dx, dz, speed * SOON); let first = null;
    for (const w of all) if (w.o !== this.spared && w.near > -0.2 && w.near - BODY < speed * SOON && w.lo - w.wide < 0 && w.hi + w.wide > 0 && (!first || w.near < first.near)) first = w;
    if (!first) return null; const right = first.hi + first.wide, left = first.lo - first.wide, far = right < -left ? right + ROOM : left - ROOM; // sideways is (dz, -dx)
    if (Math.abs(far) > Math.min(MOST, EDGE * (right - left)) + ROOM) return null;
    const x = p.x + dz * far, z = p.z - dx * far, [x0, x1] = this.limits.x; if (x < x0 || x > x1) return null;
    if (all.some((w) => w !== first && w.lo - BODY < Math.max(0, far) && w.hi + BODY > Math.min(0, far) && w.near < first.far + 1)) return null; // out of the frying pan
    this.n = this.since < CHAIN ? this.n + 1 : 1; this.since = 0; if (first.o.kind) this.spared = first.o;
    this.now = { t: 0, secs: Math.min(0.26, Math.max(0.09, (first.near - 0.2) / speed)), far, x: dz, z: -dx, way: Math.sign(far) }; this.on(this.now.way, this.n); return this.step(dt, p, v);
  }
}
