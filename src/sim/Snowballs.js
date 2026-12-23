const START = 25, SMALL = 0.28, BIG = 0.7, GROWS = 0.1;  // m behind her that one sets off; m, half as big as it is to begin with and at most; m more a second
const FASTER = 6.5, ASIDE = 5, FAR = 95;              // m/s more than she does; m/s it can come across the hill; m it goes on for after her
/**
 * Past the Rope: snowballs that come down after her, growing. Jumped over as they pass they are worth something; the other way round they are not.
 * `terrain.balls`: [{ s, lane }], where she sets one off. The hill's own trees break them.
 */
export class Snowballs {
  /** `on(what, ball)`: 'start', 'near' when it is time to jump, 'over' for one she has jumped, 'past', 'hit', and 'burst' where it ends. */
  constructor(terrain, on = () => {}) { Object.assign(this, { terrain, on }); this.rebuild(); }
  rebuild() { this.balls = (this.terrain.balls ?? []).map((b) => ({ ...b })); this.reset(); }
  reset() { for (const b of this.balls) Object.assign(b, { on: false, done: false, r: SMALL, x: 0, at: 0, v: 0, roll: 0, said: false, past: false, high: false, gone: 0 }); }

  /** Where she is: `x`, `s`, `high` over the snow, and how fast. */
  update(dt, x, s, high, speed) {
    for (const b of this.balls) {
      if (!b.on && !b.done && s > b.s && s < b.s + 20) { Object.assign(b, { on: true, at: s - START, x: this.terrain.lane(b.lane, s - START), v: speed + 4 }); this.on('start', b); }
      if (!b.on) continue;
      const by = b.at - s; b.r = Math.min(BIG, b.r + GROWS * dt); b.v += ((by < 0 ? Math.max(9, speed + FASTER) : Math.max(b.v, 14)) - b.v) * (1 - Math.exp(-2.5 * dt)); b.at += b.v * dt; b.roll += b.v * dt / b.r;
      if (by < -4.5) b.x += Math.max(-ASIDE, Math.min(ASIDE, (x - b.x) * 2.4)) * dt; // it has made up its mind by the time it gets there
      if (!b.said && -by / Math.max(1, b.v - speed) < 0.42 && by < 0) { b.said = true; this.on('near', b); }
      const across = Math.abs(x - b.x), touch = Math.abs(b.at - s) < b.r * 0.8 + 0.25 && across < b.r * 0.85 + 0.25;
      if (!b.past && high > b.r * 1.05 && across < b.r + 1.1 && Math.abs(b.at - s) < b.r + 0.6) b.high = true; if (touch && !b.high) { this.end(b, 'hit'); continue; }
      if (!b.past && b.at - s > b.r + 0.4) { b.past = true; b.from = b.at; this.on(b.high ? 'over' : 'past', b); }
      if (b.at > this.terrain.length - 75 || (b.past && b.at - b.from > FAR) || this.terrain.things.some((t) => Math.abs(t.s - b.at) < b.r && Math.abs(t.x - b.x) < b.r + 0.2)) this.end(b, 'burst');
    }
  }
  end(b, what) { b.on = false; b.done = true; this.on(what, b); }
}
