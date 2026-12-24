import { roofAt, leap } from './roofs.js';

const STEADY = 0.12, SPRING = 7.5; // s before she can be down again; m/s straight up, for whoever comes at one the wrong way

/** On the roofs with the board: what throws her up, keeps her on the way there, and counts them. Before each step of the physics; places are the village's own. */
export class RoofRide {
  /** `on(what, value, more)`: 'spring' (which one, whether onto its roof), 'up' (the roof, how many in a row), 'down'. */
  constructor(roofs, tramps, on = () => {}) { Object.assign(this, { roofs, tramps, on, row: [] }); this.fly = null; }
  reset() { this.fly = null; this.row = []; }
  /** `p`, `v`: where she is and how she goes. Gives { roof, v } : the roof there is to ride on, and how she is to go from now on, or null to leave that be. */
  step(dt, p, v, grounded, g = 9.81) {
    const roof = this.over = this.fly && v.y > 0 ? null : roofAt(this.roofs, p.x, p.y, p.z, this.over); let to = null; const f = this.fly;
    if (f) {
      f.t += dt; const left = f.long - f.t; if ((grounded && f.t > STEADY) || left < 0.02) this.fly = null;
      else if (left > 0.12) to = { x: (f.x - p.x) / left, z: (f.z - p.z) / left }; // whatever she does up there, she comes down on it
    }
    if (!this.fly && v.y < 2.5) {
      const i = this.tramps.findIndex((t) => Math.hypot(t.x - p.x, t.z - p.z) < 1.55 && p.y > t.y - 0.6 && p.y < t.y + 1.2);
      if (i >= 0 && !(this.rest > 0)) {
        const t = this.tramps[i], fast = Math.hypot(v.x, v.z), way = v.x * (t.aim.x - t.x) + v.z * (t.aim.z - t.z), at = way > -0.3 * fast * Math.hypot(t.aim.x - t.x, t.aim.z - t.z);
        if (at) { const l = leap(t.roof, p, 2.6, g); this.fly = { x: l.x, z: l.z, long: l.t, t: 0 }; to = l.v; } else to = { x: v.x, y: SPRING, z: v.z }; this.rest = 0.6; this.on('spring', i, at);
      }
    }
    this.rest = (this.rest ?? 0) - dt;
    if (grounded && !this.fly) {
      if (roof) { if (this.now !== roof) { this.now = roof; if (!this.row.includes(roof)) { this.row.push(roof); this.on('up', roof, this.row.length); } } }
      else if (this.now) { this.now = null; this.row = []; this.on('down'); }
    }
    return { roof, v: to };
  }
}
export const keyOf = (r) => `${Math.round(r.x)},${Math.round(r.z)}`;
