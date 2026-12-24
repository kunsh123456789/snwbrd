/**
 * Something big, now and then, behind a tree. Which run, which tree and for how long; what it looks like is render/Yeti.js.
 * `things`: what stands about, { kind, x, y, z, size, down }. `on(what)`: out, seen (she has had a good look), gone.
 */
export const AHEAD = [42, 74], ASIDE = [5, 19], NEAR = 24, LONG = 3.4, LOOKED = 0.55;
export class Sighting {
  constructor({ on = () => {}, random = Math.random, since = 0, ever = 0 } = {}) { Object.assign(this, { on, random, since, ever, due: false, state: null, wait: 0, t: 0 }); }
  /** A new ride. The very first one shows him, after that about one in four, and never more than five without. */
  ride() { this.hide(); this.due = !this.ever || this.since >= 5 || (this.since >= 1 && this.random() < 0.28); this.since++; this.wait = 9 + 12 * this.random(); return this.due; }
  hide() { if (this.state) this.on('gone', this.at); this.state = null; this.looked = 0; }
  /** `p`, `v`: where she is and how fast; `sees(x, y, z)`: whether the camera has that in the picture. */
  update(dt, p, v, things, sees = () => true) {
    const fast = Math.hypot(v.x, v.z); if (!this.state) { if (!this.due || fast < 7 || (this.wait -= dt) > 0) return; const t = this.pick(p, v, fast, things, sees); if (!t) { this.wait = 0.35; return; } this.due = false; this.tree = t.o; this.at = t.at; this.state = 'peek'; this.t = 0; this.looked = 0; this.on('out', this.at); return; }
    this.t += dt; const a = this.at, d = Math.hypot(a.x - p.x, a.z - p.z);
    if (this.state === 'peek') { if (this.t > 0.35 && sees(a.x, a.y + 1.8, a.z)) this.looked += dt; if (this.looked > LOOKED && !this.told) { this.told = true; this.ever++; this.since = 0; this.on('seen', a); } if (this.t > LONG || d < NEAR || this.tree.down || (a.x - p.x) * v.x + (a.z - p.z) * v.z < 0) { this.state = 'duck'; this.t = 0; this.on('duck', a); } }
    else if (this.t > 0.5) { if (!this.told && !this.ever) { this.due = true; this.wait = 4; } this.told = false; this.state = null; this.on('gone', a); }
  }
  /** How far out from behind the tree he is, 0 to 1. */
  get out() { const e = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }; return this.state === 'peek' ? e(this.t / 0.7) : this.state === 'duck' ? 1 - e(this.t / 0.28) : 0; }
  pick(p, v, fast, things, sees) {
    const ux = v.x / fast, uz = v.z / fast; let best = null, least = 1e9; for (const o of things) {
      if (o.down || o.kind !== 'tree' || (o.size ?? 1) < 0.75) continue; const x = o.x - p.x, z = o.z - p.z, on = x * ux + z * uz, off = x * uz - z * ux; if (on < AHEAD[0] || on > AHEAD[1] || Math.abs(off) < ASIDE[0] || Math.abs(off) > ASIDE[1] || !sees(o.x, o.y + 2, o.z)) continue;
      const worth = Math.abs(on - 56) + 0.8 * Math.abs(Math.abs(off) - 9) + 8 * this.random(); if (worth >= least) continue; least = worth; const d = Math.hypot(x, z), bx = x / d, bz = z / d, side = off > 0 ? 1 : -1; // behind it as she sees it, and out on the side of her way
      best = { o, at: { x: o.x + bx * 0.9, y: o.y, z: o.z + bz * 0.9, sx: -uz * side, sz: ux * side, wide: 1.15 + 0.75 * (o.size ?? 1), look: Math.atan2(-x, -z) } };
    } return best;
  }
}
