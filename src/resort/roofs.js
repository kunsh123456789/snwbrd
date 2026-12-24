import * as THREE from 'three';
import { TERRACE } from './runs.js';
import { Kit } from './Kit.js';

/**
 * The roofs of the village, to ride and to walk on. Every one is the same shape: a ridge from the back to the front, and the snow falling away
 * to both sides past the walls. Heights are the village's own (land.js). Trampolines throw her up: each knows the one roof it is for.
 */
const OVER = 1.1, OUT = 1.3, SNOW = 0.68, ROUND = 0.3;       // m the eaves stand out, at the sides and at the ends; the snow on it; how blunt the ridge is
const LOW = 0.9;                                             // m under a roof that still counts as on it, for whoever was on it already
export const roofOf = ({ w, d, floors = 1, roof = 0.72 }, x, y, z, rot, name = '') => { const wall = 0.75 + floors * 2.75; return { x, y, z, rot, name, hw: w / 2 + OVER, hd: d / 2 + OUT, k: roof, top: wall + (w / 2) * roof, wall }; };
/** From the village's axes to the roof's own: across the ridge, along it. */
export function onto(r, x, z) { const c = Math.cos(r.rot), s = Math.sin(r.rot), dx = x - r.x, dz = z - r.z; return [dx * c - dz * s, dx * s + dz * c]; }
export function off(r, u, v) { const c = Math.cos(r.rot), s = Math.sin(r.rot); return [r.x + u * c + v * s, r.z - u * s + v * c]; }
/** How high the snow lies on it there, or null beside it. */
export function snowOn(r, x, z) {
  const dx = x - r.x, dz = z - r.z; if (dx * dx + dz * dz > 170) return null;
  const [u, v] = onto(r, x, z); return Math.abs(u) > r.hw || Math.abs(v) > r.hd ? null : r.y + r.top + SNOW - r.k * (Math.sqrt(u * u + ROUND * ROUND) - ROUND);
}
/** The roof that something at x, y, z is on or over, or null: under the eaves is not on it. */
export function roofAt(roofs, x, y, z, was = null) { let best = null, top = -Infinity; for (const r of roofs) { const h = snowOn(r, x, z); if (h !== null && y > h - (r === was ? LOW : 0.12) && h > top) { best = r; top = h; } } return best; }
/** The corners of the solid part, a little under the snow: nothing falls into the loft. In the world. */
export function corners(r, under = 0.32) {
  const out = []; for (const v of [-r.hd, r.hd]) for (const [u, h] of [[-r.hw, r.top + SNOW - r.k * r.hw], [0, r.top + SNOW], [r.hw, r.top + SNOW - r.k * r.hw], [-r.hw, r.top - r.k * r.hw - 0.1], [r.hw, r.top - r.k * r.hw - 0.1]]) { const [x, z] = off(r, u, v); out.push(x, TERRACE.y + r.y + h - (h > r.top - r.k * r.hw ? under : 0), z + TERRACE.z); }
  return new Float32Array(out);
}

export const TRAMP = { r: 1.55, high: 0.42 };
/** `at`: in the village; `to`: which roof, by the middle of its house; `up`: it stands on this one. She comes down just past the ridge. */

const G = 9.81;
/** From `p` onto the roof `r`: how she has to leave, and for how long she flies. `lift`: m over the ridge she goes. The way she goes is over the ridge, from the side she is on. */
export function leap(r, p, lift = 2.6, g = G) {
  const [u, v] = onto(r, p.x, p.z), side = Math.sign(u) || 1, along = Math.max(-r.hd + 2, Math.min(r.hd - 2, v + 0.25 * r.hd)), [x, z] = off(r, -side * r.hw * 0.22, along), y = snowOn(r, x, z), top = Math.max(p.y + 1, r.y + r.top + SNOW + lift);
  const vy = Math.sqrt(2 * g * (top - p.y)), t = (vy + Math.sqrt(2 * g * (top - y))) / g; return { x, y, z, t, v: { x: (x - p.x) / t, y: vy, z: (z - p.z) / t } };
}

/** The trampolines themselves: a sprung bed in a striped ring, each with a sign. */
export class Tramps {
  constructor(group, list) {
    this.list = list; this.beds = []; const sky = new THREE.MeshStandardMaterial({ color: '#12151c', roughness: 0.6 }), ring = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 2.1, 2.6), toneMapped: false });
    for (const t of list) {
      const g = new THREE.Group(), k = new Kit(), n = 16; g.position.set(t.x, t.y, t.z);
      for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2; k.box([0.62, 0.13, 0.36], i % 2 ? '#e8622c' : '#f4ecd9', { at: [Math.cos(a) * (TRAMP.r - 0.06), TRAMP.high, Math.sin(a) * (TRAMP.r - 0.06)], rot: [0, -a + Math.PI / 2, 0], vary: 0.03 }); if (i % 4 === 0) k.box([0.1, TRAMP.high + 0.3, 0.1], '#59636d', { at: [Math.cos(a) * (TRAMP.r - 0.05), TRAMP.high / 2 - 0.15, Math.sin(a) * (TRAMP.r - 0.05)] }); }
      const [dx, dz] = [t.aim.x - t.x, t.aim.z - t.z], far = Math.hypot(dx, dz) || 1, a = Math.atan2(dx, dz), sx = -dz / far * (TRAMP.r + 0.55), sz = dx / far * (TRAMP.r + 0.55); // the sign beside it: an arrow up
      k.box([0.09, 2.1, 0.09], '#3a2a1e', { at: [sx, 1.05, sz] }).box([1.0, 0.62, 0.07], '#e8622c', { at: [sx, 1.95, sz], rot: [0, a + Math.PI, 0] });
      const made = k.build(); g.add(made);
      const arrow = new THREE.Shape([[-0.3, -0.05], [-0.1, -0.05], [-0.1, -0.24], [0.1, -0.24], [0.1, -0.05], [0.3, -0.05], [0, 0.25]].map(([x, y]) => new THREE.Vector2(x, y))), white = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.4, 1.2), side: THREE.DoubleSide });
      for (const s of [0, Math.PI]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(arrow), white), b = a + Math.PI + s; m.rotation.y = b; m.position.set(sx + Math.sin(b) * 0.045, 1.95, sz + Math.cos(b) * 0.045); g.add(m); }
      const bed = new THREE.Mesh(new THREE.CircleGeometry(TRAMP.r - 0.26, 28, 0, Math.PI * 2).rotateX(-Math.PI / 2), sky); bed.position.y = TRAMP.high; g.add(bed);
      const mark = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.78, 28).rotateX(-Math.PI / 2), ring); mark.position.y = 0.012; bed.add(mark); this.beds.push({ bed, t: 9 }); group.add(g);
    }
  }
  /** Which one is under x, y, z, if any. */
  at(x, y, z) { return this.list.findIndex((t) => Math.hypot(t.x - x, t.z - z) < TRAMP.r && y > t.y - 0.6 && y < t.y + 1.5); }
  hit(i) { this.beds[i].t = 0; }
  update(dt) { for (const b of this.beds) { if (b.t > 2) continue; b.t += dt; const k = Math.exp(-3.4 * b.t) * Math.cos(b.t * 19); b.bed.position.y = TRAMP.high - 0.26 * k; } }
}
