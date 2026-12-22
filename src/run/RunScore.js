const PAR = 60, PER_SECOND = 40; // s: every second under it is worth this much

/** One ride from the top to the finish: its clock, what was landed on the way, and what it all comes to. */
export class RunScore {
  constructor() { this.on = false; this.done = null; }
  /** At the top. `id`: what the best is kept under, or null for a hill nobody comes back to. */
  start({ id = null, name = '' } = {}) { this.on = true; this.done = null; Object.assign(this, { id, name, time: 0, top: 0, points: 0, tricks: 0, best: 0, bestName: '' }); }
  cancel() { this.on = false; this.done = null; }
  step(dt, speed) { if (!this.on) return; this.time += dt; this.top = Math.max(this.top, speed); }
  /** A combo has been counted: { items: [{ label }], score, sketchy }. */
  banked(c) {
    if (!this.on) return;
    this.points += c.score; if (c.sketchy) return;
    this.tricks += c.items.length;
    if (c.score > this.best) { this.best = c.score; this.bestName = c.items.map((i) => i.label).join(' + '); }
  }
  /** Over the line. `before`: { points, time } of the best so far, or nothing. Returns what to show, and `keep`: the best from now on. */
  finish(before) {
    if (!this.on) return null;
    this.on = false;
    const bonus = Math.max(0, Math.round((PAR - this.time) * PER_SECOND)), total = this.points + bonus;
    return this.done = {
      id: this.id, name: this.name, time: this.time, top: this.top, tricks: this.tricks, best: this.best, bestName: this.bestName, points: this.points, bonus, total,
      newBest: total > (before?.points ?? 0), newTime: !!before && this.time < before.time, before: before ?? null,
      keep: { points: Math.max(total, before?.points ?? 0), time: Math.min(this.time, before?.time ?? Infinity) },
    };
  }
}
export const clock = (s) => { const t = Math.floor(s * 100 + 1e-6); return `${Math.floor(t / 6000)}:${String(Math.floor(t / 100) % 60).padStart(2, '0')}.${String(t % 100).padStart(2, '0')}`; };
