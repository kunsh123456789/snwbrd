import * as THREE from 'three';
import { sewn } from './sewn.js';

/**
 * Laying things on Lily's own clothes: where the cloth is at a place, and which bones move it there, so what is sewn on lies on
 * her jacket and goes with it. Metres, in her rest pose: feet at 0, facing +z, arms out.
 */
const known = new WeakMap();
/** Her own shape, from the Blender body. `t.figure`: 'under' is what fits under her winter things, 'bare' what the summer ones are laid on, 'feet' her feet and toes with nothing on (tools/lily_feet.py), from ANKLE down. */
export const ANKLE = 0.158;
function shape(t) { const f = t.figure ?? 'under'; return (t.shapes ??= {})[f] ??= sewn(f, (n) => t.bone[n]); }
function cloth(t, part) {
  const g = part === 'BODY' ? shape(t) : t.parts[part]; let c = known.get(g); if (c) return c;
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
  t.add(sheet(side > 0 ? rows.map((r) => r.reverse()) : rows), color, with_(t, part), vary); return t; // the right side of the cloth out
}
/** All the way round her waist at y, `w` half as high. */
export function belt(t, y, w, color, lift = 0.007) {
  const f = reach(t, 0, y) + lift, b = -reach(t, 0, y, -1) + lift, p = cloth(t, 'JACKET').p, side = lift + Math.max(...Array.from({ length: p.count }, (_, i) => (Math.abs(p.getY(i) - y) < 0.02 ? Math.abs(p.getX(i)) : 0))), at = (a, h) => [Math.sin(a) * side, h, Math.cos(a) * (Math.cos(a) > 0 ? f : b)], n = 24;
  t.add(sheet(Array.from({ length: n + 1 }, (_, i) => { const a = -(i / n) * Math.PI * 2; return [at(a, y + w), at(a, y - w)]; })), color, with_(t), 0.05); return t;
}
/** A roll of fur along points, a tuft at each. */
export function fur(t, points, r, hold, color = '#f4efe6') { points.forEach((p, i) => t.ball(r * (1 + 0.14 * (i % 2)), p, color, typeof hold === 'function' ? hold(...p) : hold, [1, 1, 1], 1)); return t; }
export const ring = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * Math.PI * 2, i));

/**
 * The part of her body where `on(x, y, z)` is above 0, cut clean along the line where it is 0: as skin, or as something thin and
 * tight in `color`, `lift` off her. Her nails keep their own colour. Rounder than her winter things, so it keeps the shading it was modelled with.
 */
export function flesh(t, on, color = null, lift = 0, deep = 2) { // `deep`: how often it may be halved; more for thin lines
  const g = shape(t), { position: p, normal: n, skinIndex: j, skinWeight: w, color: own } = g.attributes, bare = g.groups.find((q) => q.materialIndex === 0)?.count ?? 0, tone = [0, 1, 2].map((k) => own.array[3 * g.index.array[bare] + k]), out = { position: [], normal: [], color: [], skinIndex: [], skinWeight: [] }; let ids = 0; const polish = t.figure === 'feet' && t.polish ? new THREE.Color(t.polish).toArray() : null, paint = typeof color === 'function' ? color : null, c = color && !paint && (t.dye(color)), at = []; // `color` can be paint(x, y, z)
  const point = (i) => at[i] ??= (() => { const v = [p.getX(i) + n.getX(i) * lift, p.getY(i) + n.getY(i) * lift, p.getZ(i) + n.getZ(i) * lift]; return { v, n: [n.getX(i), n.getY(i), n.getZ(i)], j: [0, 1, 2, 3].map((k) => j.getComponent(i, k)), w: [0, 1, 2, 3].map((k) => w.getComponent(i, k)), c: t.figure === 'feet' ? (polish && Math.abs(own.array[3 * i] - tone[0]) > 0.01 ? polish : [0, 1, 2].map((k) => own.array[3 * i + k])) : tone, f: on(...v) }; })();
  const mid = (a, b) => { const u = a.f / (a.f - b.f), mix = (q, r) => q.map((x, k) => x + (r[k] - x) * u), near = u < 0.5 ? a : b; return { v: mix(a.v, b.v), n: mix(a.n, b.n), j: near.j, w: near.w, c: near.c }; }, put = (q) => { out.position.push(...q.v); out.normal.push(...q.n); if (paint) { const k = paint(...q.v); out.color.push(k.r, k.g, k.b); } else out.color.push(...(c ? [c.r, c.g, c.b] : q.c)); out.skinIndex.push(...q.j); out.skinWeight.push(...q.w); };
  const clip = (q) => { const poly = []; q.forEach((a, k) => { const b = q[(k + 1) % 3]; if (a.f > 0) poly.push(a); if (a.f > 0 !== b.f > 0) poly.push(mid(a, b)); }); for (let k = 2; k < poly.length; k++) [poly[0], poly[k - 1], poly[k]].forEach(put); };
  // near its edge the cloth is cut finer than she is made, or narrow straps come out in pieces. Which sides are halved is up to the side alone, so that its neighbour does the same
  const halves = new Map(), half = (a, b) => { const l = Math.hypot(a.v[0] - b.v[0], a.v[1] - b.v[1], a.v[2] - b.v[2]); if (l < (deep > 2 ? 0.0042 : 0.008) || Math.min(Math.abs(a.f), Math.abs(b.f)) > l) return null; a.id ??= ++ids; b.id ??= ++ids; const key = a.id < b.id ? a.id * 1e6 + b.id : b.id * 1e6 + a.id; if (!halves.has(key)) { const e = (p_, r) => p_.map((x, k) => (x + r[k]) / 2), v = e(a.v, b.v), [p0, p1] = a.id < b.id ? [a, b] : [b, a]; halves.set(key, { v, n: e(a.n, b.n), ...blend(p0, p1), c: p0.c, f: on(...v) }); } return halves.get(key); };
  const blend = (a, b) => { const all = new Map(); for (const q of [a, b]) q.j.forEach((x, k) => all.set(x, (all.get(x) ?? 0) + q.w[k] / 2)); const top = [...all].sort((x, y) => y[1] - x[1]).slice(0, 4), sum = top.reduce((x, y) => x + y[1], 0); while (top.length < 4) top.push([0, 0]); return { j: top.map((x) => x[0]), w: top.map((x) => x[1] / sum) }; };
  const fine = (q, left) => {
    const [a, b, c] = q, h = left ? [half(a, b), half(b, c), half(c, a)] : [], n = h.filter(Boolean).length; if (!n) { clip(q); return; }
    if (n === 3) for (const t_ of [[a, h[0], h[2]], [h[0], b, h[1]], [h[2], h[1], c], [h[0], h[1], h[2]]]) fine(t_, left - 1);
    else if (n === 1) { const k = h.findIndex(Boolean); fine([q[k], h[k], q[(k + 2) % 3]], left - 1); fine([h[k], q[(k + 1) % 3], q[(k + 2) % 3]], left - 1); }
    else { const k = (h.findIndex((x) => !x) + 1) % 3, A = q[k], B = q[(k + 1) % 3], C = q[(k + 2) % 3], p1 = h[k], p2 = h[(k + 1) % 3]; fine([p1, B, p2], left - 1); fine([A, p1, p2], left - 1); fine([A, p2, C], left - 1); }
  };
  for (let i = 0; i < g.index.count; i += 3) {
    const q = [0, 1, 2].map((k) => point(g.index.getX(i + k))); if (i < bare && (q[0].v[1] < 0.3 || q[0].v[1] > 1.432)) continue; // no sandals, and no strings round her neck
    fine(q, (t.figure ?? 'under') !== 'under' ? deep : 0);
  }
  const G = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(out)) G.setAttribute(k, k === 'skinIndex' ? new THREE.Uint16BufferAttribute(a, 4) : new THREE.Float32BufferAttribute(a, k === 'skinWeight' ? 4 : 3)); (color ? t.tight : t.skin).push(G); return t;
}
/** Points along the edge of the part of her where `on` is above 0, about `gap` apart, `lift` off her. */
export function hem(t, on, gap, lift) {
  const g = shape(t), { position: p, normal: n } = g.attributes, f = [], got = []; const val = (i) => f[i] ??= on(p.getX(i), p.getY(i), p.getZ(i));
  for (let i = 0; i < g.index.count; i += 3) for (let k = 0; k < 3; k++) { const a = g.index.getX(i + k), b = g.index.getX(i + (k + 1) % 3), u = val(a), v = val(b); if (a > b || u > 0 === v > 0) continue; const m = u / (u - v), q = ['getX', 'getY', 'getZ'].map((w) => p[w](a) + (p[w](b) - p[w](a)) * m + n[w](a) * lift); if (Math.abs(u) + Math.abs(v) < 0.05 && !got.some((o) => Math.hypot(o[0] - q[0], o[1] - q[1], o[2] - q[2]) < gap)) got.push(q); }
  return got;
}
/** Her middle, below a short jacket, belly button and all. `top`: where the jacket ends. */
export function waist(t, top) {
  flesh(t, (x, y) => (Math.abs(x) > 0.2 ? -1 : Math.min(y - 1.036, top + 0.05 - y))); return navel(t);
}
/** Her belly button. */
export function navel(t) {
  const y = 1.098, z = reach(t, 0, y, 1, 'BODY'), hold = with_(t, 'BODY')(0, y, z), n = t.list.length;
  t.ball(0.0115, [0, y, z - 0.0030], '#6b3a2a', hold, [0.62, 1.15, 0.42], 2).tube([[-0.0100, y + 0.005, z], [-0.0055, y + 0.0145, z + 0.0012], [0.0055, y + 0.0145, z + 0.0012], [0.0100, y + 0.005, z]], [0.0014, 0.0032, 0.0032, 0.0014], '#b3795a', hold, 6);
  for (const g of t.list.splice(n)) { g.computeVertexNormals(); t.skin.push(g); } return t;
}
/** Closes the end of something wide round something narrow: a flat ring at y, from the edge of `part` in to her body. */
export function rim(t, part, y, color, down = 0, lift = 0.004) {
  const wide = (q) => { const { p } = cloth(t, q); return Math.max(...Array.from({ length: p.count }, (_, i) => (Math.abs(p.getY(i) - y) < 0.02 && Math.abs(p.getX(i)) < 0.22 ? Math.abs(p.getX(i)) : 0))); }, W = wide(part) + lift, f = reach(t, 0, y, 1, part) + lift, b = -reach(t, 0, y, -1, part) + lift, n = 28, at = (a, k, h) => [Math.sin(a) * W * k, h, Math.cos(a) * (Math.cos(a) > 0 ? f : b) * k];
  t.add(sheet(Array.from({ length: n + 1 }, (_, i) => { const a = -(i / n) * Math.PI * 2; return [at(a, 1, y + 0.014), at(a, 1.01, y), at(a, 0.96, y - down), at(a, 0.5, y - down)]; })), color, with_(t, part), 0.05); return t;
}
