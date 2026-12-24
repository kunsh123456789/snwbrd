/**
 * A look at her from in front, in the middle of a long chain of tricks. Only while she is well up in the air, and the camera is
 * back behind her before she lands: she never has to steer at something that isn't in the picture. Once a combo at most.
 */
export const LONG = 4, ROOM = 1.4, BACK = 0.72, REST = 14; // tricks in a row; s in the air there must be left to begin; s before the snow that it lets go; s from one to the next
const MOST = 1.5; // s it lasts
export class FrontShot {
  constructor() { this.enabled = true; this.clear(); }
  clear() { this.on = false; this.t = 0; this.rest = 0; this.combo = null; }
  /** `combo`: the tricks in a row (Tricks.combo) or null; `up`: in the air; `left()`: s until she is down; `ok`: nothing else wants the camera. */
  update(dt, { combo, up, left, ok = true }) {
    this.rest = Math.max(0, this.rest - dt);
    if (this.on) { this.t += dt; if (!up || !ok || !this.enabled || !combo || this.t > MOST || left() < BACK) { this.on = false; this.rest = REST; } return this.on; }
    if (!this.enabled || !ok || !up || !combo || combo === this.combo || this.rest || combo.items.filter((i) => !i.bonus).length < LONG || left() < ROOM) return false;
    this.combo = combo; this.t = 0; return this.on = true;
  }
}
