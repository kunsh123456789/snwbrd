const PAR = 60, PER_SECOND = 40; // s: every second under it is worth this much

/** One ride from the top to the finish: its clock, what was landed on the way, and what it all comes to. */
export class RunScore {
  constructor() { this.on = false; this.done = null; }
  /** At the top. `id`: what the best is kept under, or null for a hill nobody comes back to. */
  start({ id = null, name = '' } = {}) { this.on = true; this.done = null; Object.assign(this, { id, name, time: 0, top: 0, points: 0, tricks: 0, best: 0, bestName: '', pig: false, times: 1, falls: 0 }); }
  cancel() { this.on = false; this.done = null; }
  step(dt, speed) { if (!this.on) return; this.time += dt; this.top = Math.max(this.top, speed); }
  /** Came down badly, or into something. */
  fell() { if (this.on) this.falls++; }
  /** The golden pig: what it was worth. */
  gotPig({ score }) { if (!this.on) return; this.points += score; this.pig = true; }
  /** A combo has been counted: { items: [{ label, bonus }], score, sketchy, mult }. */
  banked(c) {
    if (!this.on) return;
    this.points += c.score; if (c.sketchy) return;
    this.tricks += c.items.filter((i) => !i.bonus).length; this.times = Math.max(this.times, c.mult ?? 1);
    if (c.score > this.best) { this.best = c.score; const l = c.items.map((i) => i.label); this.bestName = l.length > 5 ? `${l.slice(0, 4).join(' + ')} and ${l.length - 4} more` : l.join(' + '); }
  }
  /** Over the line. `before`: { points, time } of the best so far, or nothing. Returns what to show, and `keep`: the best from now on. */
  finish(before) {
    if (!this.on) return null;
    this.on = false;
    const bonus = Math.max(0, Math.round((PAR - this.time) * PER_SECOND)), total = this.points + bonus;
    return this.done = {
      id: this.id, name: this.name, time: this.time, top: this.top, tricks: this.tricks, best: this.best, bestName: this.bestName, points: this.points, bonus, total, pig: this.pig, times: this.times, falls: this.falls, ...rank(total),
      newBest: total > (before?.points ?? 0), newTime: !!before && this.time < before.time, before: before ?? null,
      keep: { points: Math.max(total, before?.points ?? 0), time: Math.min(this.time, before?.time ?? Infinity) },
    };
  }
}
/** What a run's total is called: the letter, what she thinks of it, and how far it is to the next one. */
const RANKS = [[0, 'D', 'I\'ve had better.'], [5000, 'C', 'Okay for a first date.'], [15000, 'B', 'Now you\'re getting me going.'], [35000, 'A', 'Don\'t you dare stop.'], [75000, 'S', 'I need to lie down.'], [160000, 'SS', 'Marry me, piggy.']];
export function rank(total) { let i = RANKS.length - 1; while (i && total < RANKS[i][0]) i--; const next = RANKS[i + 1]; return { rank: RANKS[i][1], word: RANKS[i][2], next: next ? { rank: next[1], short: next[0] - total } : null }; }
export const clock = (s) => { const t = Math.floor(s * 100 + 1e-6); return `${Math.floor(t / 6000)}:${String(Math.floor(t / 100) % 60).padStart(2, '0')}.${String(t % 100).padStart(2, '0')}`; };
