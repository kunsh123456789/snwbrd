/** What fills it, of all of it: the more a trick is worth the more it gives. */
const GIVES = { trick: 0.022, wild: 0.07, near: 0.035, perfect: 0.05, special: 0.08, bounce: 0.05, wall: 0.045, hook: 0.03, slam: 0.05, plant: 0.06, drag: 0.02, hit: 0.045, gate: 0.035, dare: 0.3, rival: 0.35, bank: 0.05 };
export const RUSH = { drains: 0.24, push: 13, top: 47, least: 0.06 }, LILY = 10; // of it a second while she spends it, m/s2, the m/s above which it does nothing, and what there must be to begin; s Lily Mode lasts

/** The flow: every trick fills it. Spend it on speed, or save all of it for Lily Mode, where everything counts double and nothing stands in her way. */
export class Flow {
  /** `on(what)`: 'full', 'rush', 'spent', 'lily', 'over'. */
  constructor(on = () => {}) { this.on = on; this.open = false; /* learnt */ this.lilyOpen = false; this.level = 0; this.reset(); }
  reset() { this.rushing = false; this.left = 0; }
  get full() { return this.level >= 1; }
  get mode() { return this.left > 0; }
  add(what, n = 1) { if (!this.open || this.mode) return; const was = this.level; this.level = Math.min(1, was + (GIVES[what] ?? 0) * n); if (was < 1 && this.level >= 1) this.on('full'); }
  /** `hold`: she wants to spend it. Gives the m/s2 she is pushed with now. */
  update(dt, hold, speed, grounded) {
    if (this.left > 0 && (this.left -= dt) <= 0) { this.left = 0; this.on('over'); }
    const go = hold && this.open && grounded && (this.mode || this.level > (this.rushing ? 0 : RUSH.least)); if (go !== this.rushing) { this.rushing = go; this.on(go ? 'rush' : 'spent'); }
    if (!go) return 0; if (!this.mode) this.level = Math.max(0, this.level - RUSH.drains * dt); return RUSH.push * Math.min(1, Math.max(0, (RUSH.top - speed) / 10));
  }
  /** All of it at once. */
  lily() { if (!this.lilyOpen || !this.full || this.mode) return false; this.level = 0; this.left = LILY; this.on('lily'); return true; }
}
