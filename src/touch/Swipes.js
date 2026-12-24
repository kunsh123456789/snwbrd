const REACH = 26, HOLD = 0.17, STILL = 0.24, TAP = 0.22;   // px that make it a swipe; s after which it is held and not flicked; s without moving that are a hold; s that are a tap
const SOON = 0.13;                                         // s before she lands in which a tap is still a jump
const FLICK = 0.3;                                         // s the left thumb has for a flick
const { atan2, hypot, PI, round, min, max, abs } = Math;
/** Which way a swipe goes, as the trick keys have it: '', W up, S down, A left, D right, or two of them. */
const WAYS = ['D', 'SD', 'S', 'SA', 'A', 'WA', 'W', 'WD'];
export const wayOf = (x, y, least = REACH) => (hypot(x, y) < least ? '' : WAYS[(round(atan2(y, x) / (PI / 4)) + 8) % 8]);
export const RADIUS = 54;                                  // px the thumb moves for all of it

/**
 * What two thumbs mean while she rides. The left one steers where it lies (up: tuck, down: brake), and flicked in the air it turns her over.
 * The right one: down on the snow jumps, at once, and higher the longer it stays. In the air a flick flips the board, and a swipe that stays
 * is a grab until it is let go. Begun on the meter (`wild`) it is a wild trick. Knows nothing about the page: Touch.js gives it the fingers.
 */
export class Swipes {
  constructor() { this.clear(); }
  clear() { this.left = this.right = this.meter = null; this.tricks = []; this.jump = false; this.t = 0; this.soon = 0; }
  down(id, side, x, y, air) {
    const f = { id, x0: x, y0: y, x, y, t: this.t, air };
    if (side === 'wild') this.meter ??= f; else if (side === 'left') this.left ??= f; else if (!this.right) { this.right = f; if (!air) { this.jump = true; f.jumped = true; } }
  }
  move(id, x, y) { for (const f of [this.left, this.right, this.meter]) if (f?.id === id) { f.x = x; f.y = y; f.far = max(f.far ?? 0, hypot(x - f.x0, y - f.y0)); if (f.far >= REACH) f.swiped ??= this.t; } }
  up(id, air) {
    const { left: l, right: r, meter: m } = this;
    if (l?.id === id) { this.left = null; const way = wayOf(l.x - l.x0, l.y - l.y0); if (air && way && this.t - l.t < FLICK) this.do('whirl', way); }
    if (r?.id === id) { this.right = null; if (!r.held) { const way = wayOf(r.x - r.x0, r.y - r.y0); if (way) this.do('flip', way); else if (r.air && this.t - r.t < TAP) { this.do('flip', ''); this.soon = SOON; } } }
    if (m?.id === id) { this.meter = null; this.do('wild', wayOf(m.x - m.x0, m.y - m.y0, 20)); }
  }
  cancel(id) { for (const k of ['left', 'right', 'meter']) if (this[k]?.id === id) this[k] = null; }
  do(kind, dir) { this.tricks.push({ kind, dir, t: this.t }); }
  /** `air`: she is off the snow. */
  update(dt, air) {
    this.t += dt; const r = this.right; while (this.tricks.length && this.t - this.tricks[0].t > 0.3) this.tricks.shift();
    if (this.soon > 0) { this.soon -= dt; if (!air) { this.jump = true; this.soon = 0; this.tricks = this.tricks.filter((k) => k.kind !== 'flip'); } }
    if (r && !r.held && air) { const way = wayOf(r.x - r.x0, r.y - r.y0); if (way ? this.t - r.swiped > HOLD : r.air && this.t - r.t > STILL) { r.held = true; this.do('grab', way); } }
  }
  /** The next trick asked for, once. */
  take() { return this.tricks.shift() ?? null; }
  takeJump() { const j = this.jump; this.jump = false; return j; }
  /** The left thumb, -1 to 1 each way, y down. */
  get stick() { return this.left ? stick(this.left) : { x: 0, y: 0 }; }
  get holding() { return !!this.right?.held; }
  get high() { return !!this.right?.jumped; }
}
/** A thumb that has gone from where it came down, as a stick: nothing for the first bit of it. */
export function stick(f, dead = 0.14) { const x = (f.x - f.x0) / RADIUS, y = (f.y - f.y0) / RADIUS, d = hypot(x, y); if (d < dead) return { x: 0, y: 0 }; const k = min(1, (d - dead) / (1 - dead)) / d; return { x: x * k, y: y * k }; }
