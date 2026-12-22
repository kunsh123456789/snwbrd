import * as THREE from 'three';

const { clamp, smoothstep } = THREE.MathUtils;
const INSIDE = 0.12, WIDE = 0.9, EASE = 16, LEAST = 0.42; // where the wall begins and how wide it is, in halves of the run; m over which it rises and goes; how high up counts

/** How high a banked corner stands at x, s, 0 at its foot to 1 at the fence. `w`: { from, to, side, high } */
export const upTheWall = (w, centre, half, x) => clamp((w.side * (x - centre) / half - INSIDE) / WIDE, 0, 1.15);
export const wallAt = (w, centre, half, x, s) => w.high * upTheWall(w, centre, half, x) ** 2 * smoothstep(s, w.from, w.from + EASE) * (1 - smoothstep(s, w.to - EASE, w.to));

/** Watches how high she goes in a banked corner. The higher, the faster she comes out of it. */
export class Banks {
  /** `on(k)`: out of one, having been `k` (0..1) of the way up. */
  constructor(on = () => {}) { this.on = on; this.reset(); }
  reset() { this.wall = null; this.top = 0; }
  update(terrain, x, s, grounded) {
    const w = terrain.walls?.find((b) => s >= b.from && s < b.to) ?? null;
    if (w !== this.wall) { const { top, wall } = this; this.wall = w; this.top = 0; if (wall && s >= wall.to && top >= LEAST) this.on(Math.min(1, (top - LEAST) / (0.95 - LEAST))); }
    if (w && grounded && s > w.from + EASE / 2) this.top = Math.max(this.top, upTheWall(w, terrain.centre(s), terrain.half(s), x));
  }
}
