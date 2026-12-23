import * as THREE from 'three';

/**
 * Laying things on Lily's own clothes: where the cloth is at a place, and which bones move it there, so what is sewn on lies on
 * her jacket and goes with it. Metres, in her rest pose: feet at 0, facing +z, arms out.
 */
const known = new WeakMap();
function cloth(t, part) {
  const g = t.parts[part]; let c = known.get(g); if (c) return c;
  const p = g.attributes.position, at = (i) => (g.index ? g.index.getX(i) : i), n = g.index ? g.index.count : p.count, tri = []; for (let i = 0; i < n; i += 3) tri.push([0, 1, 2].map((k) => { const q = at(i + k); return [p.getX(q), p.getY(q), p.getZ(q)]; }));
  known.set(g, c = { g, p, tri }); return c;
}
/** How far forward (`side` 1) or back (-1) her clothes reach at x, y. Folds are gone over, not into. */
export function reach(t, x, y, side = 1, part = 'JACKET') {
  let best = null;
  for (const [dx, dy] of [[0, 0], [0.012, 0], [-0.012, 0], [0, 0.012], [0, -0.012]]) for (const [a, b, c] of cloth(t, part).tri) {
    const px = x + dx, py = y + dy, d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-9) continue;
    const u = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / d, v = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / d; if (u < 0 || v < 0 || u + v > 1) continue;
    const z = u * a[2] + v * b[2] + (1 - u - v) * c[2]; if (best === null || z * side > best * side) best = z;
  }
  return best ?? 0;
}
/** Held the way the cloth nearest to it is: [bone, share] pairs, for Tailor.add. */
export function with_(t, part = 'JACKET') {
  const { g, p } = cloth(t, part), { skinIndex: j, skinWeight: w } = g.attributes, names = Object.keys(t.bone);
  return (x, y, z) => { let n = 0, near = Infinity; for (let i = 0; i < p.count; i++) { const d = (p.getX(i) - x) ** 2 + (p.getY(i) - y) ** 2 + (p.getZ(i) - z) ** 2; if (d < near) { near = d; n = i; } } return [0, 1, 2, 3].map((k) => [names[j.getComponent(n, k)], w.getComponent(n, k)]).filter(([, v]) => v > 0.002); };
}
/** Rows of points made into a surface. */
export function sheet(rows) {
  const p = [], tri = (...v) => { for (const q of v) p.push(...q); }, n = rows[0].length;
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = rows[j][i], b = rows[j][i + 1], c = rows[j + 1][i + 1], d = rows[j + 1][i]; tri(a, d, c); tri(a, c, b); }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.userData.quads = true; return g;
}
/** A strip of cloth on her front (`side` 1) or back, from [x, y, half width] to the next, padded in the middle. `color` can be paint(y, x, z). */
export function strip(t, points, color, { side = 1, lift = 0.008, puff = 0.004, part = 'JACKET', step = 0.03, across = 4, vary = 0.04 } = {}) {
  const rows = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b] = [points[i], points[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l;
    for (let k = i ? 1 : 0; k <= n; k++) { const u = k / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, w = a[2] + (b[2] - a[2]) * u; rows.push(Array.from({ length: across + 1 }, (_, q) => { const v = (q / across) * 2 - 1, X = x + nx * v * w, Y = y + ny * v * w; return [X, Y, reach(t, X, Y, side, part) + side * (lift + puff * (1 - v * v))]; })); }
  }
  t.add(sheet(rows), color, with_(t, part), vary); return t;
}
/** All the way round her waist at y, `w` half as high. */
export function belt(t, y, w, color, lift = 0.007) {
  const f = reach(t, 0, y) + lift, b = -reach(t, 0, y, -1) + lift, p = cloth(t, 'JACKET').p, side = lift + Math.max(...Array.from({ length: p.count }, (_, i) => (Math.abs(p.getY(i) - y) < 0.02 ? Math.abs(p.getX(i)) : 0))), at = (a, h) => [Math.sin(a) * side, h, Math.cos(a) * (Math.cos(a) > 0 ? f : b)], n = 24;
  t.add(sheet(Array.from({ length: n + 1 }, (_, i) => { const a = -(i / n) * Math.PI * 2; return [at(a, y + w), at(a, y - w)]; })), color, with_(t), 0.05); return t;
}
/** A roll of fur along points, a tuft at each. */
export function fur(t, points, r, hold, color = '#f4efe6') { points.forEach((p, i) => t.ball(r * (1 + 0.14 * (i % 2)), p, color, typeof hold === 'function' ? hold(...p) : hold, [1, 1, 1], 1)); return t; }
export const ring = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * Math.PI * 2, i));
