/** How far off the bark still counts (m, from her middle), how fast she has to go, and how long the next one may take. */
export const CLOSE = 1.5, QUICK = 11, NEXT = 3.5, NEEDLE = 4;
const tall = (t) => (t.kind === 'tree' ? 4.4 : 0.9) * t.size;

/** 0 to 1: how close `d` metres is. She touches the trunk at about 0.3. */
export const closeness = (d) => Math.min(1, Math.max(0, (CLOSE - d) / (CLOSE - 0.35)));
/** The push for it, m/s. The slalom trees are there for this, and give more. */
export const shaveBurst = (k, n = 1, slalom = false) => (slalom ? 1.5 + 4.5 * k : 0.8 + 2.4 * k) + 0.25 * Math.min(4, n - 1);

/** Trees and rocks she goes by with hardly room for her jacket. One counts once she is past it and still upright. */
export class Shave {
  /** `on({ thing, k, n, needle, side })`: `k` how close, `n` in a row, `needle` right after one on her other side, `side` +1 toward +x. */
  constructor(on = () => {}) { this.on = on; this.reset(); }
  reset() { this.by = new Map(); this.n = 0; this.since = 0; this.last = null; }
  /** Every step. `x`, `s`: across and down the hill; `high`: over the snow, m. */
  step(dt, things, x, s, high, speed, can = true) {
    if ((this.since += dt) > NEXT) this.n = 0;
    if (!can) { this.by.clear(); this.n = 0; return; }
    if (speed > QUICK) for (const t of things) {
      if (t.down) { this.by.delete(t); continue; }
      const z = t.s - s; if (z > 2 || z < -0.8) continue; const w = t.x - x; if (Math.abs(w) > 3 || high > tall(t)) continue;
      const d = Math.hypot(w, z) - 0.3 * t.size, was = this.by.get(t);
      if (was) was.d = Math.min(was.d, d); else if (d < CLOSE) this.by.set(t, { d, v: speed, side: Math.sign(w) || 1 });
    }
    for (const [t, b] of this.by) {
      if (Math.abs(s - t.s) > 12) { this.by.delete(t); continue; } // she was put somewhere else
      if (s < t.s + 0.8) continue;
      this.by.delete(t); if (speed < 0.8 * b.v) { this.n = 0; continue; } // that was the tree itself
      const l = this.last, needle = !!l && this.since < NEXT && l.side !== b.side && Math.abs(l.s - t.s) < NEEDLE;
      this.n++; this.since = 0; this.last = needle ? null : { side: b.side, s: t.s };
      this.on({ thing: t, k: closeness(b.d), n: this.n, needle, side: b.side });
    }
  }
}
