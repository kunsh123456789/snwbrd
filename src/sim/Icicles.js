const HANGS = 7.2, CRACKS = 0.5, G = 19;                 // m up; s between the noise and the fall; m/s^2, ice does not hang about
const SEES = [16, 75], CALMS = 0.55, WIDE = 0.75, TALL = 1.5; // m ahead that can come down; how fast it goes quiet again, 1/s; m from the middle of one that counts as into it; m of it that stick out of the snow
/** What a skid that takes `scrub` m/s^2 off her sounds like; a clean carve is as good as silent. */
export const noise = (scrub) => Math.max(0, Math.min(1, (scrub - 2) / 2.6));
/** The Throat: icicles over the way down. They hold as long as nobody makes a noise. Skidding, braking and coming down hard is noise; a clean carve is not. */
export class Icicles {
  /** `on(what, row)`: 'crack', 'fall' for each, 'hit' for one she rides into, 'quiet' when she has passed under a row that is still up. */
  constructor(terrain, on = () => {}) { Object.assign(this, { terrain, on }); this.rebuild(); }
  rebuild() {
    this.rows = (this.terrain.icicles ?? []).map((r) => ({ s: r.s, all: Array.from({ length: r.n }, (_, i) => { const l = r.n === 1 ? 0 : (i / (r.n - 1)) * 1.9 - 0.95, s = r.s + 1.1 * Math.sin(i * 2.7); return { x: this.terrain.lane(l, s), s, size: 0.8 + 0.5 * Math.abs(Math.sin(i * 4.3 + r.s)), late: 0.16 * ((i * 3) % r.n) }; }) })); this.reset();
  }
  reset() { this.loud = 0; for (const r of this.rows) { r.t = null; r.past = false; for (const i of r.all) Object.assign(i, { y: HANGS, v: 0, state: 'up' }); } }
  /** `noise`: how much of it she makes, 1 is a skid with everything she has. `high`: she is over the snow. */
  update(dt, x, s, high, noise) {
    if (!this.rows.length) return; this.loud = Math.max(0, Math.min(1.4, this.loud + (noise * 7 - CALMS) * dt));
    if (this.loud >= 1) { const r = this.rows.find((q) => q.t === null && q.s - s > SEES[0] && q.s - s < SEES[1]); if (r) { r.t = 0; this.loud = 0; this.on('crack', r); } }
    for (const r of this.rows) {
      if (r.t !== null) { r.t += dt; for (const i of r.all) if (i.state === 'up' && r.t > CRACKS + i.late) i.state = 'falls'; }
      for (const i of r.all) {
        if (i.state === 'falls') { i.v += G * dt; i.y -= i.v * dt; if (i.y <= 0) { i.y = 0; i.state = 'down'; this.on('fall', i); } }
        if (i.state === 'down' && Math.abs(i.s - s) < 0.7 && Math.abs(i.x - x) < WIDE && high < TALL) { i.state = 'gone'; this.on('hit', i); }
      }
      if (!r.past && s > r.s + 2) { r.past = true; if (r.t === null) this.on('quiet', r); }
    }
  }
}
