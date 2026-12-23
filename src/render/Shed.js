import * as THREE from 'three';

const _p = new THREE.Vector3(), _v = new THREE.Vector3();

/** Snow coming down off a fir that has been brushed against, run into, or has just had enough of it. The top ones first, and what is under them takes theirs with it. */
export class Shed {
  constructor(random = Math.random) { this.random = random; this.falls = []; this.wait = 6; }
  /** `tree`: { x, y, z, s } where it stands and its size; `much`: 0 to 1; `v`: what hit it, if anything did. */
  add(tree, much, v = null) { this.falls.push({ tree, t: 0, long: 0.45 + 0.5 * much, much, owed: 0, vx: (v?.x ?? 0) * 0.12, vz: (v?.z ?? 0) * 0.12 }); if (this.falls.length > 5) this.falls.shift(); }
  /** `fx`: the spray and the lumps of the snow there (SnowFX). */
  update(dt, fx) {
    const r = this.random;
    for (const f of this.falls) {
      f.t += dt; const u = f.t / f.long; f.owed += (dt / f.long) * (50 + 300 * f.much) * f.tree.s;
      for (; f.owed >= 1; f.owed--) {
        const h = Math.max(0.12, Math.min(0.95, 1 - u + 0.5 * (r() - 0.5))), wide = 1.35 * (1 - h) ** 0.86 + 0.1, a = r() * 6.283, d = wide * (0.45 + 0.6 * r()), kind = r();
        _p.set(f.tree.x + Math.cos(a) * d * f.tree.s, f.tree.y + (0.35 + 4.2 * h) * f.tree.s, f.tree.z + Math.sin(a) * d * f.tree.s);
        _v.set(f.vx + (r() - 0.5) * 0.9, -0.3 - 1.4 * r(), f.vz + (r() - 0.5) * 0.9);
        if (kind < 0.16) fx.lumps.spawn(_p, _v, 0.02 + 0.055 * r() ** 2); else if (kind < 0.42) fx.spray.spawn(_p, _v, 0.2 + 0.36 * r(), 0.9 + 0.9 * r()); else fx.spray.spawn(_p, _v, 0.02 + 0.05 * r(), 1 + 0.6 * r());
      }
    }
    this.falls = this.falls.filter((f) => f.t < f.long);
  }
  /** Now and then one lets go by itself, somewhere in sight. Returns it. */
  idle(dt, forest, from, ahead) {
    if ((this.wait -= dt) > 0) return null; this.wait = 5 + 9 * this.random();
    const o = forest.parent.position, some = forest.at.filter((t) => { const x = t.x + o.x - from.x, z = t.z + o.z - from.z, d = Math.hypot(x, z); return !t.gone && d > 7 && d < 34 && x * ahead.x + z * ahead.z > 0.5 * d; });
    return some.length ? some[Math.floor(this.random() * some.length)] : null;
  }
}
