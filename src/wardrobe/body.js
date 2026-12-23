import * as THREE from 'three';

/**
 * Lily herself, for costumes that don't go over her winter clothes: her body, arms and legs at any thickness, sewn with the Tailor.
 * Metres, in her rest pose: feet at 0, facing +z, arms out. Colours are a colour, or `paint(y, x, z)`.
 */
const { lerp, smoothstep } = THREE.MathUtils;
export const SKIN = new THREE.Color('#d3a084');
const TORSO = [ // height, half width, front, back
  [0.79, 0.03, 0.02, 0.03], [0.805, 0.12, 0.07, 0.08], [0.83, 0.158, 0.096, 0.108], [0.86, 0.164, 0.103, 0.118], [0.895, 0.159, 0.104, 0.118], [0.94, 0.146, 0.102, 0.112], [0.985, 0.129, 0.097, 0.102], [1.03, 0.110, 0.087, 0.089], [1.08, 0.097, 0.080, 0.079], [1.125, 0.094, 0.078, 0.076],
  [1.17, 0.098, 0.082, 0.079], [1.215, 0.107, 0.091, 0.086], [1.255, 0.118, 0.103, 0.094], [1.29, 0.128, 0.113, 0.099], [1.325, 0.135, 0.116, 0.102], [1.36, 0.140, 0.110, 0.104], [1.395, 0.143, 0.099, 0.103], [1.425, 0.138, 0.087, 0.098], [1.45, 0.116, 0.074, 0.088], [1.472, 0.080, 0.060, 0.074], [1.49, 0.052, 0.048, 0.056]];
const ARM = [[0.07, 0.044], [0.10, 0.054], [0.14, 0.057], [0.18, 0.055], [0.23, 0.050], [0.30, 0.047], [0.37, 0.043], [0.42, 0.041], [0.47, 0.042], [0.53, 0.040], [0.60, 0.035], [0.66, 0.031], [0.70, 0.031]];
const LEG = [[0.90, 0.078, 0.092], [0.85, 0.080, 0.092], [0.78, 0.078, 0.088], [0.70, 0.072, 0.081], [0.62, 0.064, 0.072], [0.56, 0.057, 0.064], [0.51, 0.054, 0.061], [0.46, 0.051, 0.057], [0.40, 0.053, 0.060], [0.34, 0.054, 0.062], [0.27, 0.048, 0.054], [0.20, 0.042, 0.047], [0.14, 0.040, 0.045]];
/** The row for `at` in one of those lists, between two if need be. */
const row = (list, at) => { const up = list[0][0] < list.at(-1)[0], f = list.findIndex((r) => (up ? r[0] >= at : r[0] <= at)), i = f < 0 ? list.length - 1 : Math.max(1, f), a = list[i - 1], b = list[i], k = THREE.MathUtils.clamp((at - a[0]) / (b[0] - a[0]), 0, 1); return [at, ...a.slice(1).map((v, n) => lerp(v, b[n + 1], k))]; };
/** The rows from one place to another, those two included. */
const between = (list, from, to) => [row(list, from), ...list.filter((r) => (r[0] - from) * (r[0] - to) < -1e-9).sort((a, b) => (a[0] - b[0]) * (to - from)), row(list, to)];
/** The same with more of them, `step` metres apart, for a pattern with clean edges. */
const fine = (list, from, to, step) => (step ? Array.from({ length: Math.ceil(Math.abs(to - from) / step) + 1 }, (_, i, n = Math.ceil(Math.abs(to - from) / step)) => row(list, lerp(from, to, i / n))) : between(list, from, to));
/** How far out her side is there. */
export const widest = (y) => row(TORSO, y)[1];
const armY = (x) => (x < 0.16 ? lerp(1.40, 1.385, x / 0.16) : x < 0.423 ? lerp(1.385, 1.346, (x - 0.16) / 0.263) : lerp(1.346, 1.318, (x - 0.423) / 0.262));

export const onBody = (x, y) => {
  const up = smoothstep(y, 1.05, 1.13), ch = smoothstep(y, 1.18, 1.29), sh = smoothstep(Math.abs(x), 0.11, 0.19) * smoothstep(y, 1.27, 1.36) * 0.55, side = x > 0 ? 'L' : 'R', leg = (1 - smoothstep(y, 0.80, 0.93)) * smoothstep(Math.abs(x), 0.01, 0.07) * 0.8, k = 1 - sh;
  return [['hips', (1 - up) * (1 - leg) * k], [`thigh.${side}`, (1 - up) * leg * k], ['spine', up * (1 - ch) * k], ['chest', up * ch * k], [`shoulder.${side}`, sh]].filter(([, w]) => w > 0.002).slice(0, 4);
};
export const onArm = (x) => {
  const a = Math.abs(x), s = x > 0 ? 'L' : 'R', p = smoothstep(a, 0.09, 0.17), q = smoothstep(a, 0.15, 0.24), r = smoothstep(a, 0.37, 0.48), h = smoothstep(a, 0.66, 0.72);
  return [['chest', 1 - p], [`shoulder.${s}`, p * (1 - q)], [`upper_arm.${s}`, q * (1 - r)], [`forearm.${s}`, r * (1 - h)], [`hand.${s}`, r * h]].filter(([, w]) => w > 0.002).slice(0, 4);
};
/** Skirts and coat tails swing with both legs. */
export const onSkirt = (x, y) => { const k = (1 - smoothstep(y, 0.70, 0.98)) * 0.62, s = smoothstep(x, -0.09, 0.09); return [['hips', 1 - k], ['thigh.L', k * s], ['thigh.R', k * (1 - s)]]; };

/** Rows of points, each a ring or an open strip, made into a surface. */
export function sheet(rows, closed = false) {
  const p = [], tri = (...v) => { for (const q of v) p.push(...q); }, n = rows[0].length;
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < (closed ? n : n - 1); i++) { const a = rows[j][i], b = rows[j][(i + 1) % n], c = rows[j + 1][(i + 1) % n], d = rows[j + 1][i]; if ((i + j) % 2) { tri(a, d, b); tri(b, d, c); } else { tri(a, d, c); tri(a, c, b); } }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.userData.quads = true; return g;
}
const round = (c, k) => Math.sign(c) * Math.abs(c) ** (2 / k);

/** Her body from `from` up to `to`, `out` metres outside the skin. */
export function torso(t, paint, { from = 0.79, to = 1.49, out = 0, vary = 0.03, sides = 22, step = 0 } = {}) {
  const rows = fine(TORSO, to, from, step).map(([y, w, f, b]) => Array.from({ length: sides }, (_, i) => { const a = (i / sides) * 6.28319, s = Math.sin(a), c = Math.cos(a); return [round(s, 2.3) * (w + out), y, round(c, 2.3) * ((c > 0 ? f : b) + out)]; }));
  t.add(sheet(rows, true), paint, onBody, vary);
}
/** Both arms, from `from` to `to` along them. */
export function arms(t, paint, { from = 0.07, to = 0.70, out = 0, vary = 0.03, sides = 12, flare = 0, step = 0 } = {}) {
  for (const s of [-1, 1]) t.add(sheet(fine(ARM, from, to, step).map(([x, r]) => { const k = r + out + flare * smoothstep(x, lerp(from, to, 0.5), to); return Array.from({ length: sides }, (_, i) => { const a = -s * (i / sides) * 6.28319; return [s * x, armY(x) + Math.cos(a) * k, Math.sin(a) * k]; }); }), true), paint, onArm, vary);
}
/** Both legs. `paint(y, way, z)`: way is 1 on the outside, -1 inside. */
export function legs(t, paint, { from = 0.90, to = 0.14, out = 0, vary = 0.03, sides = 14, flare = 0, step = 0 } = {}) {
  t.trouser(fine(LEG, from, to, step).map(([y, w, d]) => { const k = out + flare * (1 - smoothstep(y, to, lerp(from, to, 0.4))); return [y, w + k, d + k]; }), typeof paint === 'function' ? paint : () => paint, { sides, fold: 0, vary, quads: true });
}
/** How far in front of her middle her skin is there (negative `side`: behind). */
export const front = (y, x = 0, side = 1) => { const [, w, f, b] = row(TORSO, y); return side * (side > 0 ? f : b) * (1 - Math.min(0.98, Math.abs(x) / w) ** 2.3) ** (1 / 2.3); };
/** A flat shape laid on her front or back: `pts` are [x, y] rows of equal length. */
export function patch(t, pts, color, { out = 0.012, side = 1, vary = 0.03 } = {}) {
  const wide = pts.reduce((m, r) => m + r.at(-1)[0] - r[0][0], 0); if (Math.abs(wide) > 1e-3 && wide * side < 0) pts = pts.map((r) => [...r].reverse()); // the right side out
  t.add(sheet(pts.map((r) => r.map(([x, y]) => [x, y, front(y, x, side) + side * out]))), color, onBody, vary);
}
/** A belt or band round her body. */
export function band(t, y, high, color, out = 0.012) { const [, w, f, b] = row(TORSO, y), g = 24, ringAt = (h, o) => { const [, w2, f2, b2] = row(TORSO, h); return Array.from({ length: g }, (_, i) => { const a = (i / g) * 6.28319, s = Math.sin(a), c = Math.cos(a); return [round(s, 2.3) * (Math.max(w, w2) + o), h, round(c, 2.3) * ((c > 0 ? Math.max(f, f2) : Math.max(b, b2)) + o)]; }); }; t.add(sheet([ringAt(y + high / 2, 0), ringAt(y + high / 2, out), ringAt(y - high / 2, out), ringAt(y - high / 2, 0)], true), color, onBody, 0.03); }
/** A skirt or the tails of a coat, open in front by `gap` radians. */
export function skirt(t, color, { top = 0.98, to = 0.6, wide = 0.23, gap = 0, wave = 0, sides = 24, zig = 0, vary = 0.04 } = {}) {
  const n = 6, rows = Array.from({ length: n + 1 }, (_, j) => { const k = j / n, y = lerp(top, to, k), body = row(TORSO, Math.max(0.86, y)), w = lerp(body[1] + 0.016, wide, k ** 0.75), d = lerp(body[2] + 0.02, wide * 0.86, k ** 0.75); return Array.from({ length: sides + 1 }, (_, i) => { const a = gap / 2 + (i / sides) * (6.28319 - gap), q = 1 + wave * k * Math.sin(i * 1.5708 * 1.5); return [Math.sin(a) * w * q, y + (j === n ? zig * (i % 2) : 0), Math.cos(a) * d * q]; }); });
  t.add(sheet(rows), color, onSkirt, vary);
}
