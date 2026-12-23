import { Tape } from './Tape.js';

const KEY = 'snwbrd-ghost-';
/** A few letters for a hill: another shape, or a game begun again, and the ghosts of before are gone. */
export const nameOf = (...what) => { let h = 2166136261; for (const c of JSON.stringify(what)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0).toString(36); };

/** The fastest ride down every run. In this browser, and in the player's own corner of the account where there is one (`open`: a promise of { read(id), write(id, what) }, or of null). */
export class Ghosts {
  constructor({ store, open = null } = {}) { try { this.store = store ?? window.localStorage; } catch { this.store = null; } this.open = Promise.resolve(open).catch(() => null); this.kept = new Map(); }
  /** The ghost of run `id` on the hill called `of`, or null. `onNews(tape)`: the account knew a faster one. */
  async load(id, of, onNews = () => {}) {
    const mine = this.peek(id, of), cloud = await this.open; if (!cloud) return;
    try {
      const d = await cloud.read(id), there = Tape.load(d, of), now = this.peek(id, of);
      if (there && !(now?.time <= there.time)) { this.kept.set(id, { of, tape: there }); this.put(id, d); onNews(there); }
      else if (now && now === mine && !(there?.time <= now.time)) await cloud.write(id, now.save(of));   // ridden while the account was out of reach
    } catch { /* it is still here */ }
  }
  peek(id, of) {
    const k = this.kept.get(id); if (k?.of === of) return k.tape; let tape = null;
    try { tape = Tape.load(JSON.parse(this.store?.getItem(KEY + id) ?? 'null'), of); } catch { /* unreadable */ }
    this.kept.set(id, { of, tape }); return tape;
  }
  put(id, d) { try { this.store?.setItem(KEY + id, JSON.stringify(d)); } catch { /* full or not allowed */ } }
  /** A run is over. Keeps it if none was faster, and says so. */
  keep(id, of, tape) {
    if (tape.full || tape.m < 11 || !(tape.time > 0) || this.peek(id, of)?.time <= tape.time) return false;
    const d = tape.save(of); this.kept.set(id, { of, tape: Tape.load(d, of) }); this.put(id, d); this.load(id, of); return true; // there it only goes on top of a slower one
  }
}
