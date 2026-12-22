import * as THREE from 'three';
import { Kit as Real } from '../../resort/Kit.js';
import { Kit as Plain } from '../Kit.js';
import { kindOf, homely } from '../../resort/skins.js';
export { picture, rnd } from '../Kit.js';

const MADE = {}; const say = (kind, list) => { for (const c of list.split(' ')) MADE[`#${c}`] = kind; };
say('wood', '84593b 9a6d48 8a6a45 5d3d28 3a2c25 4e3427 5f4636 6b4a40'); say('enamel', 'f3efe6 cfe0d8 eef6f2 d5dee0 dfe3e4'); say('cloth', 'd9a441 f4f1ea 23232a a585d6 2b6f74 a8324a 7a5aa6 5a83b5 2c4a4d'); say('leaf', '4d7a45 4f7f3f 5f9150'); say('board', '2f6a68 3b7d79');
say('stone', '7a4f45'); say('concrete', '6a6870 2c2b31 38333a 5a5861 4c4a52 4a352b 5d463a 3a2920 7a6a5c'); say('iron', '7a4a36'); say('straw', '9a7446'); say('wood', 'a9835a');
say('card', 'b28a58 c29a68 8d6a40 c9a272'); say('iron', '3b4048 454b54');
const kind = (color, mat) => { const k = MADE[color] ?? kindOf(color, mat); return mat === 'glow' ? 'lamp' : k === 'glass' || k === 'window' || k === 'snow' ? 'paint' : k; };
const flat = (g) => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); return g; };

/** Something soft, squashed out of a ball: a pillow, or clothes in a heap. */
function heap(r) {
  const g = new THREE.SphereGeometry(r, 34, 22), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, m = 1 + 0.05 * Math.sin(5 * x + 4 * z + 2 * y) + 0.035 * Math.sin(9 * z - 7 * x + 5 * y) + 0.02 * Math.sin(17 * x + 13 * z); p.setXYZ(i, p.getX(i) * m, p.getY(i) * m, p.getZ(i) * m); }
  g.computeVertexNormals(); g.type = 'Heap'; return g;
}

/**
 * The village's Kit for Lily's rooms: the same materials, by lamplight, and round things are properly round. `whole`: one stone, not a wall of them.
 * Lights and glass stay the plain ones, since the rooms turn them on and off. Lily, the board and its parts still use the plain Kit (../Kit.js).
 */
export class Kit extends Real {
  box(size, color, o = {}) { const skin = o.skin ?? kind(color, o.mat); return super.box(size, color, { ...o, skin, soft: o.soft ?? (skin === 'cloth' && Math.min(...size) > 0.025 ? Math.min(...size) * 0.42 : 0) }); }
  cyl(r0, r1, h, color, o = {}) { const r = Math.max(r0, r1), n = o.sides ?? 12; return super.cyl(r0, r1, h, color, { ...o, sides: n < 9 ? n : Math.max(n, r > 0.2 ? 44 : r > 0.03 ? 24 : 12) }); }
  ball(r, color, o = {}) { const d = o.detail ?? 1; return super.ball(r, color, { ...o, detail: d && !o.flat ? Math.max(d, r > 0.06 ? 5 : r > 0.02 ? 3 : 2) : d }); }
  torus(r, t, color, o = {}) { return super.torus(r, t, color, { ...o, sides: Math.max(o.sides ?? 0, r > 0.1 ? 40 : 20), tube: Math.max(o.tube ?? 0, t > 0.012 ? 12 : 6) }); }
  pipe(points, r, color, o = {}) { return super.pipe(points, r, color, { sides: r > 0.025 ? 16 : 8, ...o }); }
  add(geo, color, o = {}) {
    let skin = o.skin ?? kind(color, o.mat);
    if (geo.type === 'SphereGeometry' && o.scale) { if (!o.skin) skin = 'cloth'; if (geo.parameters.thetaLength > 3.1) geo = heap(geo.parameters.radius); }
    else if (!o.skin && skin === 'cloth' && geo.type === 'CylinderGeometry') skin = 'paint'; // a bottle
    super.add(o.flat ? flat(geo) : geo, color, { ...o, skin, vary: o.flat || /Box/.test(geo.type) ? o.vary : 0 });
    if (o.whole) this.lists[!o.mat || o.mat === 'metal' ? 'matte' : o.mat].at(-1).attributes.span.array.fill(99);
    return this;
  }
  /** Something with sleeves on a hanger: `size` as a box would have it, narrow at the collar, in folds towards the hem. */
  coat([w, h, d], color, o = {}) {
    const N = 40, rows = [[0, 0.02], [0, 0.34], [0.03, 0.62], [0.1, 0.92], [0.2, 1], [0.4, 0.97], [0.6, 1], [0.8, 1.04], [0.97, 1.08], [1, 1.03], [1, 0.02]], pos = [], index = [], s = o.at?.[0] ?? 0;
    rows.forEach(([v, r], j) => { for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), sq = (t) => Math.sign(t) * Math.abs(t) ** 0.75, fold = 1 + (0.03 + 0.2 * v * v) * Math.sin(a * 6 + s * 31) * (v < 1 ? 1 : 0.8) + 0.05 * v * Math.sin(a * 11 + s * 17); pos.push(sq(c) * w / 2 * Math.min(1, r * 1.15) * fold, h / 2 - v * h + (v >= 0.97 ? 0.012 * Math.sin(a * 3 + s * 9) : 0), sq(q) * d / 2 * r); } if (j) for (let i = 0; i < N; i++) { const a = (j - 1) * (N + 1) + i, b = a + N + 1; index.push(a, a + 1, b, b, a + 1, b + 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(index); g.computeVertexNormals(); g.type = 'Coat';
    return this.add(g, color, { ...o, skin: 'cloth' });
  }
  build(o) { const g = Plain.prototype.build.call(this, o); for (const m of g.children) if (m.material.isMeshStandardMaterial && !m.material.transparent) m.material = homely(); return g; }
}
