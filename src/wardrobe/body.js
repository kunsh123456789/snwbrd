import * as THREE from 'three';

/**
 * Lily's arms and legs at any thickness, for the one costume that is all air, sewn with the Tailor. The others have a body of their own (sewn.js).
 * Metres, in her rest pose: feet at 0, facing +z, arms out. Colours are a colour, or `paint(y, x, z)`.
 */
const { lerp, smoothstep } = THREE.MathUtils;
const ARM = [[0.07, 0.044], [0.10, 0.054], [0.14, 0.057], [0.18, 0.055], [0.23, 0.050], [0.30, 0.047], [0.37, 0.043], [0.42, 0.041], [0.47, 0.042], [0.53, 0.040], [0.60, 0.035], [0.66, 0.031], [0.70, 0.031]];
const LEG = [[0.90, 0.078, 0.092], [0.85, 0.080, 0.092], [0.78, 0.078, 0.088], [0.70, 0.072, 0.081], [0.62, 0.064, 0.072], [0.56, 0.057, 0.064], [0.51, 0.054, 0.061], [0.46, 0.051, 0.057], [0.40, 0.053, 0.060], [0.34, 0.054, 0.062], [0.27, 0.048, 0.054], [0.20, 0.042, 0.047], [0.14, 0.040, 0.045]];
/** The row for `at` in one of those lists, between two if need be. */
const row = (list, at) => { const up = list[0][0] < list.at(-1)[0], f = list.findIndex((r) => (up ? r[0] >= at : r[0] <= at)), i = f < 0 ? list.length - 1 : Math.max(1, f), a = list[i - 1], b = list[i], k = THREE.MathUtils.clamp((at - a[0]) / (b[0] - a[0]), 0, 1); return [at, ...a.slice(1).map((v, n) => lerp(v, b[n + 1], k))]; };
/** The rows from one place to another, those two included. */
const between = (list, from, to) => [row(list, from), ...list.filter((r) => (r[0] - from) * (r[0] - to) < -1e-9).sort((a, b) => (a[0] - b[0]) * (to - from)), row(list, to)];
/** The same with more of them, `step` metres apart, for a pattern with clean edges. */
const fine = (list, from, to, step) => (step ? Array.from({ length: Math.ceil(Math.abs(to - from) / step) + 1 }, (_, i, n = Math.ceil(Math.abs(to - from) / step)) => row(list, lerp(from, to, i / n))) : between(list, from, to));
const armY = (x) => (x < 0.16 ? lerp(1.40, 1.385, x / 0.16) : x < 0.423 ? lerp(1.385, 1.346, (x - 0.16) / 0.263) : lerp(1.346, 1.318, (x - 0.423) / 0.262));

export const onArm = (x) => {
  const a = Math.abs(x), s = x > 0 ? 'L' : 'R', p = smoothstep(a, 0.09, 0.17), q = smoothstep(a, 0.15, 0.24), r = smoothstep(a, 0.37, 0.48), h = smoothstep(a, 0.66, 0.72);
  return [['chest', 1 - p], [`shoulder.${s}`, p * (1 - q)], [`upper_arm.${s}`, q * (1 - r)], [`forearm.${s}`, r * (1 - h)], [`hand.${s}`, r * h]].filter(([, w]) => w > 0.002).slice(0, 4);
};
/** Rows of points, each a ring or an open strip, made into a surface. */
export function sheet(rows, closed = false) {
  const p = [], tri = (...v) => { for (const q of v) p.push(...q); }, n = rows[0].length;
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < (closed ? n : n - 1); i++) { const a = rows[j][i], b = rows[j][(i + 1) % n], c = rows[j + 1][(i + 1) % n], d = rows[j + 1][i]; if ((i + j) % 2) { tri(a, d, b); tri(b, d, c); } else { tri(a, d, c); tri(a, c, b); } }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.userData.quads = true; return g;
}
/** Both arms, from `from` to `to` along them. */
export function arms(t, paint, { from = 0.07, to = 0.70, out = 0, vary = 0.03, sides = 12, flare = 0, step = 0 } = {}) {
  for (const s of [-1, 1]) t.add(sheet(fine(ARM, from, to, step).map(([x, r]) => { const k = r + out + flare * smoothstep(x, lerp(from, to, 0.5), to); return Array.from({ length: sides }, (_, i) => { const a = -s * (i / sides) * 6.28319; return [s * x, armY(x) + Math.cos(a) * k, Math.sin(a) * k]; }); }), true), paint, onArm, vary);
}
/** Both legs. `paint(y, way, z)`: way is 1 on the outside, -1 inside. */
export function legs(t, paint, { from = 0.90, to = 0.14, out = 0, vary = 0.03, sides = 14, flare = 0, step = 0 } = {}) {
  t.trouser(fine(LEG, from, to, step).map(([y, w, d]) => { const k = out + flare * (1 - smoothstep(y, to, lerp(from, to, 0.4))); return [y, w + k, d + k]; }), typeof paint === 'function' ? paint : () => paint, { sides, fold: 0, vary, quads: true });
}
