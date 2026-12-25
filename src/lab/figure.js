import * as THREE from 'three';
import data from '../../assets/models/lily_shape.json' with { type: 'json' };

const TAU = Math.PI * 2, { smoothstep } = THREE.MathUtils, WORN = /^(TOP|SHORTS|SHORTS_legs|LEGS|SOCKS|SKIN_chest)$/;
/** How many times as far out it goes, at a height and so far round her (0 is in front). Above and below the table it is as at the end of it. */
export function much({ y: ys, k }, y, turn) {
  const last = ys.length - 1, r = Math.min(last, Math.max(0, (y - ys[0]) / (ys[1] - ys[0]))), i = Math.min(last - 1, Math.floor(r)), n = k[0].length, a = (((turn / TAU) % 1) + 1) % 1 * n, j = Math.floor(a) % n, u = r - i, v = a - Math.floor(a), row = (q) => q[j] * (1 - v) + q[(j + 1) % n] * v;
  return row(k[i]) * (1 - u) + row(k[i + 1]) * u;
}
/** A point of what she wears in the lab, moved to where it is on the body she has in her costumes. Her shoulders and her ankles stay. */
export function shaped(name, [x, y, z]) {
  if (/legs|LEGS|SOCKS/.test(name)) {
    const { leg } = data, s = x < 0 ? -1 : 1, r = Math.min(leg.y.length - 1, Math.max(0, (y - leg.y[0]) / (leg.y[1] - leg.y[0]))), i = Math.min(leg.y.length - 2, Math.floor(r)), at = (c) => leg.mid[i][c] + (leg.mid[i + 1][c] - leg.mid[i][c]) * (r - i), cx = at(0), cz = at(1), dx = s * x - cx, dz = z - cz, k = 1 + (much(leg, y, Math.atan2(dx, dz)) - 1) * smoothstep(y, 0.36, 0.48);
    return [s * Math.max(0.003, cx + dx * k), y, cz + dz * k];
  }
  const turn = Math.atan2(x, z); let k = 1 + (much(data.trunk, y, turn) - 1) * (1 - smoothstep(y, 1.35, 1.44));
  // the back pockets are flat and she isn't: their corners lie against her, or they'd come through her coat
  if (name === 'SHORTS' && z < 0 && y > 0.85 && y < 0.96) { const r = Math.hypot(x, z), most = much(data.out, y, turn) + 0.005; if (r * k > most) k = (most + (r * k - most) * 0.25) / r; }
  return [x * k, y, z * k];
}
/** Gives lab Lily the body she has in her costumes, under the clothes she keeps on. Once, as soon as she is loaded. */
export function figure(model) {
  model.traverse((o) => {
    if (!o.isSkinnedMesh || !WORN.test(o.name)) return; const g = o.geometry = o.geometry.clone(), p = g.attributes.position, n = g.attributes.normal, index = g.index, key = [], sums = new Map(), v = [0, 1, 2].map(() => new THREE.Vector3()), e = new THREE.Vector3(), f = new THREE.Vector3();
    // points that were one point, and were lit as one, still are
    for (let i = 0; i < p.count; i++) { key.push([p.getX(i), p.getY(i), p.getZ(i), n.getX(i) * 0.05, n.getY(i) * 0.05, n.getZ(i) * 0.05].map((q) => Math.round(q * 2000)).join()); if (!sums.has(key[i])) sums.set(key[i], new THREE.Vector3()); }
    for (let i = 0; i < p.count; i++) p.setXYZ(i, ...shaped(o.name, [p.getX(i), p.getY(i), p.getZ(i)]));
    for (let t = 0, all = index ? index.count : p.count; t < all; t += 3) { const at = [0, 1, 2].map((c) => (index ? index.getX(t + c) : t + c)); at.forEach((q, c) => v[c].fromBufferAttribute(p, q)); e.subVectors(v[1], v[0]); f.subVectors(v[2], v[0]); e.cross(f); for (const s of new Set(at.map((q) => key[q]))) sums.get(s).add(e); }
    for (const s of sums.values()) s.normalize(); for (let i = 0; i < p.count; i++) { const s = sums.get(key[i]); if (s.lengthSq() > 0.5) n.setXYZ(i, s.x, s.y, s.z); }
    p.needsUpdate = n.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere();
  });
}
