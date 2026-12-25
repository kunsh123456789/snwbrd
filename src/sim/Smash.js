/** m/s (120 km/h) above which nothing stops her, and what is enough for a moment after the first one: what stands behind a tree is mostly another tree. */
export const BREAKS = 120 / 3.6, STILL = 65 / 3.6, GOING = 1.2, EARLY = 60 / 3.6; // with antlers on
const LEAST = 0.68, IN_A_ROW = 2.5; // the most one of them takes off her, and s until she is counting from one again
/** The share of her speed she keeps. */
export const keeps = (t) => Math.max(LEAST, t.kind === 'tree' ? 0.9 - 0.05 * t.size : t.kind === 'rock' ? 0.86 - 0.07 * t.size : 0.78);

/** Trees, rocks and whatever else is planted in the snow: fast enough, she goes through them. Each is { kind, x, y, z, r, tall, size, solid }, in the world, `solid` its collider and `down` once it is gone. */
export class Smash {
  /** `on(thing, n, v)`: gone, the n-th in a row, and how she came at it, m/s. */
  constructor(on = () => {}) { this.on = on; this.any = false; /* at any speed */ this.gone = []; this.reset(); }
  reset() { this.going = this.since = this.n = 0; }
  /** Would she go through something now? */
  ready(speed) { if (this.any && speed > 2.5) return true; return speed >= (this.early ? EARLY : BREAKS) || (this.going > 0 && speed >= STILL); }
  /** Something she has gone through that is none of these. */
  count() { this.n = this.since < IN_A_ROW ? this.n + 1 : 1; this.since = 0; this.going = GOING; return this.n; }

  /** Before each step of the physics. */
  step(dt, rider, things) {
    this.going -= dt; this.since += dt; const s = rider.state, v = s.velocity, fast = Math.hypot(v.x, v.z); if (rider.calm || !this.ready(s.speed)) return;
    const p = s.position, a = v.x / fast, b = v.z / fast, across = (q) => q.x * b - q.z * a; // to her left of the way she goes
    const board = 0.78 * Math.abs(across(s.lead)) + 0.13 * Math.abs(across(s.right)), top = 1.24 * across(s.up), lo = Math.min(-board, top - 0.24) - 0.04, hi = Math.max(board, top + 0.24) + 0.04;
    let keep = 1;
    for (const t of things) {
      if (t.down) continue; const x = t.x - p.x, z = t.z - p.z; if (Math.abs(x) > 5 || Math.abs(z) > 5) continue;
      const on = x * a + z * b, w = x * b - z * a; if (on < -0.5 || on > t.r + 0.95 + 2 * fast * dt || w < lo - t.r || w > hi + t.r || p.y > t.y + t.tall || p.y + 1.7 < t.y) continue;
      t.down = true; t.solid?.setEnabled(false); this.gone.push(t); keep *= keeps(t); this.on(t, this.count(), { x: v.x, y: v.y, z: v.z });
    }
    if (keep < 1 && this.any) keep = Math.max(keep, 0.97); if (keep < 1) { const k = (Math.max(0.55, keep) - 1) * s.mass; rider.applyImpulse({ x: v.x * k, y: v.y * k, z: v.z * k }); }
  }
  /** All of them round `p` at once: a yeti has put a foot down. */
  round(p, reach, things) { let n = 0; for (const t of things) { if (t.down || Math.hypot(t.x - p.x, t.z - p.z) > reach + t.r || Math.abs(t.y - p.y) > 6) continue; t.down = true; t.solid?.setEnabled(false); this.gone.push(t); const d = Math.hypot(t.x - p.x, t.z - p.z) || 1; this.on(t, this.count(), { x: 7 * (t.x - p.x) / d, y: 5, z: 7 * (t.z - p.z) / d }); n++; } return n; }
  /** Everything stands again. Returns what did not. */
  mend() { const was = this.gone; for (const t of was) { t.down = false; if (t.solid?.isValid?.() ?? true) t.solid?.setEnabled(true); } this.gone = []; this.reset(); return was; }
}
