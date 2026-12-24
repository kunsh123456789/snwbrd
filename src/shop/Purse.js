import { good } from './goods.js';

/** His money: every point of every run, less what has been spent. In the save: `earned` and `spent` (all there ever was), `bought` { id: 1 }, `snack`, `hired`. */
export class Purse {
  constructor(save) { this.save = save; }
  get p() { return this.save.progress; }
  /** Before there was anything to buy only the best of each run was written down: that is what he starts with. */
  get earned() { return this.p.earned ?? Object.values(this.p.runs ?? {}).reduce((n, r) => n + (r.points || 0), 0); }
  get left() { return Math.max(0, Math.round(this.earned - (this.p.spent ?? 0))); }
  get snack() { return this.p.snack ?? null; }
  /** The board that is out on hire, until the end of a run. */
  get hired() { return this.p.hired ?? null; }
  /** Before the run itself is noted. */
  earn(points) { this.save.note({ earned: Math.round(this.earned + Math.max(0, points)) }); }
  has(id) { return !!this.p.bought?.[id]; }
  /** 'have', 'eaten' (a snack is still at work), 'out' (a hired board is), 'short' or null: why it cannot be bought now. */
  why(id) { const g = good(id); const short = this.left < g.price ? 'short' : null; return g.kind === 'snack' ? (this.snack ? 'eaten' : short) : g.kind === 'hire' ? (this.hired ? 'out' : short) : g.kind === 'bake' ? short : this.has(id) ? 'have' : this.left < g.price ? 'short' : null; }
  buy(id) {
    if (this.why(id)) return false; const g = good(id), paid = { earned: this.earned, spent: (this.p.spent ?? 0) + g.price };
    this.save.note(g.kind === 'bake' ? paid : g.kind === 'snack' ? { ...paid, snack: id } : g.kind === 'hire' ? { ...paid, hired: id } : { ...paid, bought: { ...this.p.bought, [id]: 1 } }); return true;
  }
  /** For something that is not on a list: a print from the photo booth. */
  pay(n) { if (this.left < n) return false; this.save.note({ earned: this.earned, spent: (this.p.spent ?? 0) + n }); return true; }
  /** The run is over. */
  digest() { if (this.snack || this.hired) this.save.note({ snack: null, hired: null }); }
}
