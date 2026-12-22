import * as THREE from 'three';

const LONG = 3, UNDER = 0.9, HANG = 0.32;                // m of one slab; m below the deck she counts as fallen in; s a slab hangs on after it has cracked
const BEHIND = 5, CHASE = 13, PATIENCE = 0.9;            // m behind her that it breaks; m/s the break goes on by itself once she is on it; s it gives her before it starts to
const ICE = 0.85;

/**
 * The bridge of ice over the gorge on The Icebox (`terrain.gorge`). It holds in front of her and breaks behind her, and if she dawdles the break catches up.
 * To the board it is ground like any other (Bumps asks `deck`), as long as she is not under it.
 */
export class Bridge {
  /** `on(what, slab)`: 'crack', 'fall' for each slab, 'over' when she has made it, 'in' when she has not. */
  constructor(terrain, on = () => {}) { Object.assign(this, { terrain, on }); this.rebuild(); }
  rebuild() {
    const g = this.terrain.gorge; this.slabs = []; this.terrain.bridge = null;
    if (g) { this.terrain.bridge = this; const n = Math.round((g.to - g.from) / LONG), long = (g.to - g.from) / n; for (let i = 0; i < n; i++) { const s = g.from + i * long; this.slabs.push({ i, from: s, to: s + long, x: this.terrain.lane(g.lane, s + long / 2) }); } }
    this.reset();
  }
  reset() { for (const b of this.slabs) { b.t = null; b.gone = false; } this.under = this.met = this.said = false; this.front = null; this.wait = 0; }

  /** Height of the ice above the plain slope there, or null where there is none (any more). */
  deck(x, s) {
    const g = this.terrain.gorge; if (!g || this.under || s < g.from || s >= g.to || Math.abs(x - this.terrain.lane(g.lane, s)) > g.half) return null;
    const b = this.slabs[Math.min(this.slabs.length - 1, Math.floor((s - g.from) / (this.slabs[0].to - this.slabs[0].from)))]; return b.gone ? null : g.level;
  }
  static get ice() { return ICE; }

  /** `h`: how high she is above the plain slope. */
  update(dt, x, s, h) {
    const g = this.terrain.gorge; if (!g) return;
    for (const b of this.slabs) if (b.t !== null && !b.gone && (b.t += dt) > HANG) { b.gone = true; this.on('fall', b); }
    this.under = h < g.level - UNDER && s > g.from - 3 && s < g.to + 6;
    const over = s > g.from && s < g.to && Math.abs(x - this.terrain.lane(g.lane, s)) < g.half + 0.4;
    if (over && !this.under && h < g.level + 2) this.met = true;
    if (this.met && !this.said && this.under) { this.said = true; this.on('in'); }
    if (this.met && !this.said && s >= g.to) { this.said = true; this.on('over'); }
    if (!this.met) return;
    this.wait += dt; this.front ??= g.from; if (this.wait > PATIENCE) this.front += CHASE * dt; this.front = Math.max(this.front, s - BEHIND);
    for (const b of this.slabs) if (b.t === null && b.to < this.front) { b.t = 0; this.on('crack', b); }
  }
}
/** How far the solid snow falls away under the bridge at u metres past its beginning, 0..1: a cliff, and a way back up. */
export const drop = (u, long) => { const { smoothstep } = THREE.MathUtils; return u < 0 ? 0 : smoothstep(u, 0, 1.3) * (1 - smoothstep(u, long * 0.42, long - 1)); };
