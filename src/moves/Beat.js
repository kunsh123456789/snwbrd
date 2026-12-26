export const AHEAD = 60, PULSE = 2; // m from the first gate it wakes at, and beats a second where there is no music

/** A row of gates that light up on every other beat: on those that fall when she would get to the next one if she keeps her pace. Through one while it is lit counts; each further one in a row counts more. */
export class BeatLine {
  /** `on(what, n)`: 'lit' (a beat, while she is at it), 'hit' (n in a row), 'miss', 'whole'. */
  constructor(on = () => {}) { this.on = on; this.rows = []; this.reset(); }
  reset(rows = this.rows) { this.rows = rows; this.now = null; this.i = 0; this.run = 0; this.count = 0; this.rate = PULSE; this.on_ = 0; this.v = 0; this.was = null; this.done = new Set(); this.glow = 0; this.state = new Map(); }
  /** `x`, `s`: where she is; `beat`: the beats of the song gone by, or null. */
  update(dt, x, s, beat) {
    const had = this.count; this.count = beat ?? this.count + dt * PULSE; const rate = (this.count - had) / dt; if (rate > 0.6 && rate < 5) this.rate += (rate - this.rate) * Math.min(1, 2 * dt); const p = (((this.count - this.on_) % 2) + 2) % 2, off = Math.min(p, 2 - p); this.lit = off < 0.5; this.glow = Math.max(0, 1 - off / 0.8);
    const was = this.was; this.was = s; if (was === null || s < was || s - was > 3) return; this.v += ((s - was) / dt - this.v) * Math.min(1, 8 * dt); if (!this.v) this.v = (s - was) / dt;
    if (!this.now) { const i = this.rows.findIndex((r, k) => !this.done.has(k) && r[0].s - s < AHEAD && r[0].s > s); if (i < 0) return; this.now = this.rows[i]; this.done.add(i); this.i = 0; this.run = 0; this.set = false; this.on('row', this.now.length); }
    if (this.lit && !this.wasLit) this.on('lit'); this.wasLit = this.lit;
    const g = this.now[this.i]; if (!this.set && g.s - s < 24 && this.v > 2) { this.set = true; this.on_ = Math.round(2 * (this.count + this.rate * (g.s - s) / this.v)) / 2; } if (was < g.s && s >= g.s) { const good = Math.abs(x - g.x) < 2.3 && this.lit; this.state.set(g, good ? 1 : -1); if (good) this.on('hit', ++this.run); else { this.on('miss', this.run); this.run = 0; } this.set = false; if (++this.i >= this.now.length) { if (this.run === this.now.length) this.on('whole', this.run); this.now = null; } }
  }
}
