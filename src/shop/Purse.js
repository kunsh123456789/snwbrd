import { good } from './goods.js';

/** His money: every point of every run, less what has been spent. In the save: `earned` and `spent` (all there ever was), `bought` { id: 1 }, `snack`. */
export class Purse {
  constructor(save) { this.save = save; }
  get p() { return this.save.progress; }
  /** Before there was anything to buy only the best of each run was written down: that is what he starts with. */
  get earned() { return this.p.earned ?? Object.values(this.p.runs ?? {}).reduce((n, r) => n + (r.points || 0), 0); }
  get left() { return Math.max(0, Math.round(this.earned - (this.p.spent ?? 0))); }
  get snack() { return this.p.snack ?? null; }
  /** Before the run itself is noted. */
  earn(points) { this.save.note({ earned: Math.round(this.earned + Math.max(0, points)) }); }
  /** What it costs today: `deals` are the market's offers, { id: price }. */
  price(id) { return this.deals?.[id] ?? good(id).price; }
  has(id) { return !!this.p.bought?.[id]; }
  /** Whether one may have several at the bar, the last of them the one that counts: a function. */
  rounds = null;
  /** 'have', 'eaten' (a snack is still at work), 'short' or null: why it cannot be bought now. */
  why(id) { const g = good(id), price = this.price(id); const short = this.left < price ? 'short' : null; return g.kind === 'snack' ? (this.snack && !(this.rounds?.() && id.startsWith('bar.')) ? 'eaten' : short) : g.kind === 'bake' ? short : this.has(id) ? 'have' : short; }
  buy(id) {
    if (this.why(id)) return false; const g = good(id), paid = { earned: this.earned, spent: (this.p.spent ?? 0) + this.price(id) };
    this.save.note(g.kind === 'bake' ? paid : g.kind === 'snack' ? { ...paid, snack: id } : { ...paid, bought: { ...this.p.bought, [id]: 1 } }); return true;
  }
  /** For something that is not on a list: a print from the photo booth. */
  pay(n) { if (this.left < n) return false; this.save.note({ earned: this.earned, spent: (this.p.spent ?? 0) + n }); return true; }
  /** The run is over. */
  digest() { if (this.snack) this.save.note({ snack: null }); }
  /** Boards could once be hired for a run: whoever still has one out gets the points back. */
  refund() { const n = { 'hire.race': 5000, 'hire.park': 4000, 'hire.powder': 4500 }[this.p.hired]; if (n) this.save.note({ earned: this.earned + n, hired: null }); }
}
