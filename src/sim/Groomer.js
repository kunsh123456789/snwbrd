import * as THREE from 'three';

export const RAMP = 8.5, BODY = 5, HIGH = 2.3, HALF = 1.9;    // m: the ramp it drags behind it, the machine itself, how high both go, half its width
const PACE = 4, SEES = 125, UNDER = 0.75;                     // m/s it goes; m up the hill from which it gets going; m below its top that count as being beside it
const { clamp } = THREE.MathUtils;

/** How high it is `u` metres down from the foot of its ramp. */
export const top = (u) => (u < 0 || u > RAMP + BODY ? 0 : HIGH * Math.min(1, u / RAMP) ** 1.35);

/**
 * The snow groomer crawling down The Washboard (`terrain.groomer`) with a ramp in tow. Up the ramp she goes and over it; to the board it is ground like any
 * other (Terrain.ride asks `deck`). Beside it, or into the side of it, it is a machine: it shoves her out of its way.
 */
export class Groomer {
  /** `on(what)`: 'hit' when she runs into it, 'over' when she has gone over it. */
  constructor(terrain, on = () => {}) { Object.assign(this, { terrain, on }); this.rebuild(); }
  rebuild() { this.plan = this.terrain.laid?.groomer ?? null; this.terrain.groomer = this.plan ? this : null; this.reset(); }
  reset() { this.s = this.plan?.s ?? 0; this.moving = this.under = this.up = this.said = false; this.speed = this.rest = 0; }
  middle(s) { return this.terrain.lane(this.plan.lane, s); }

  /** Height of it above the plain slope at x, s, or null where it is not. */
  deck(x, s) {
    const u = s - this.s; if (!this.plan || this.under || u < 0 || u > RAMP + BODY || Math.abs(x - this.middle(s)) > HALF) return null;
    return this.terrain.height(x, s) + top(u);
  }

  /** `h`: how high she is above the plain slope. Gives how far to the side she has to go to get out of its way, or 0. */
  update(dt, x, s, h) {
    if (!this.plan) return 0;
    this.rest -= dt; if (s > this.plan.s - SEES) this.moving = true;
    this.speed += ((this.moving && this.s < this.plan.to ? PACE : 0) - this.speed) * (1 - Math.exp(-2 * dt)); this.s += this.speed * dt;
    const u = s - this.s, off = x - this.middle(s), inside = u > 0 && u < RAMP + BODY && Math.abs(off) < HALF + 0.3, high = h - this.terrain.height(x, s);
    if (!inside) { this.under = false; if (this.up && u >= RAMP + BODY && !this.said) { this.said = true; this.on('over'); } if (u < 0) this.up = false; return 0; }
    if (!this.under && !this.up && high < top(u) - UNDER) { this.under = true; if (this.rest <= 0) this.on('hit'); this.rest = 1.5; }
    if (!this.under) { if (u > RAMP * 0.7) this.up = true; return 0; }
    return (Math.sign(off) || 1) * clamp(HALF + 0.35 - Math.abs(off), 0, 7 * dt);
  }
}
