/**
 * The rules of the sorting belt in the basement: parts come along, each has to go into the crate of its own kind. Nothing here knows about the page or the room (SortBelt.js).
 * `say(what, thing)`: new, right, wrong, missed, more (another crate), life, over.
 */
export const KINDS = ['speed', 'grip', 'air', 'weight', 'bounce', 'show', 'wacky'];   // in the order the crates come out; what the dealer sells is of no kind
export const LIVES = 3, FIRST = 3, MORE_AT = [6, 15, 28, 45], LIL = 5000;              // crates to begin with, after how many right ones there is another, and what Lily makes of it
const SLOW = 9.5, QUICK = 3.4, GOLDEN = 9, KEPT = 25;                                   // s from one end to the other, at first and at the very last; every so many is a golden one; so many in a row give a life back

export class SortGame {
  /** `parts`: [{ id, drawer }]. */
  constructor(parts, say = () => {}, rand = Math.random) { this.parts = parts.filter((p) => KINDS.includes(p.drawer)); this.say = say; this.rand = rand; this.belt = []; this.score = 0; this.sorted = 0; this.run = 0; this.best = 0; this.lives = LIVES; this.over = false; this.n = 0; this.last = []; this.crates = KINDS.slice(0, FIRST); this.t = 0; }
  /** How long one takes to come across, and how far they are apart (1 is the whole belt). */
  get long() { return Math.max(QUICK, SLOW - 0.075 * this.sorted); }
  get gap() { return Math.max(0.27, 0.4 - 0.0016 * this.sorted); }
  get times() { return Math.min(4, 1 + 0.5 * Math.floor(this.run / 5)); }
  /** The one that is nearest to falling off. */
  get front() { return this.belt.reduce((a, b) => (!a || b.u > a.u ? b : a), null); }
  next() {
    const of = this.parts.filter((p) => this.crates.includes(p.drawer) && !this.last.includes(p.id)), kind = this.crates[Math.floor(this.rand() * this.crates.length)], some = of.filter((p) => p.drawer === (this.fresh ?? kind)), list = some.length ? some : of, p = list[Math.floor(this.rand() * list.length)]; this.fresh = null;
    this.last.push(p.id); if (this.last.length > 7) this.last.shift(); this.n++; const it = { id: p.id, drawer: p.drawer, u: 0, gold: this.n % GOLDEN === 0 }; this.belt.push(it); this.say('new', it); return it;
  }
  step(dt) {
    if (this.over) return; this.t += dt; const v = dt / this.long; for (const it of this.belt) it.u += v;
    if (!this.belt.length || Math.min(...this.belt.map((i) => i.u)) >= this.gap) this.next();
    for (const it of this.belt.filter((i) => i.u >= 1)) { this.belt.splice(this.belt.indexOf(it), 1); this.strike('missed', it); if (this.over) return; }
  }
  /** Into that crate with it. True where it belongs there. */
  put(it, kind) {
    if (this.over || !it || !this.belt.includes(it) || !this.crates.includes(kind)) return null; this.belt.splice(this.belt.indexOf(it), 1);
    if (it.drawer !== kind) { this.strike('wrong', it, kind); return false; }
    this.run++; this.best = Math.max(this.best, this.run); this.sorted++; it.points = Math.round((100 + 50 * (1 - it.u)) * (it.gold ? 3 : 1) * this.times); this.score += it.points; this.say('right', it, kind);
    if (this.run % KEPT === 0 && this.lives < LIVES) { this.lives++; this.say('life', it); }
    const n = FIRST + MORE_AT.filter((m) => this.sorted >= m).length; if (n > this.crates.length) { this.crates = KINDS.slice(0, n); this.fresh = this.crates.at(-1); this.say('more', this.fresh); } return true;
  }
  strike(what, it, kind = null) { this.run = 0; this.lives--; if (this.lives <= 0) this.over = true; this.say(what, it, kind); if (this.over) this.say('over'); }
}
