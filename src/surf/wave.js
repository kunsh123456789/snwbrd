/**
 * The shape of a wave that breaks along itself. It is one sheet of water, seen from the side as a line from the flat in front (a > 0, the beach),
 * down into the trough, up the face, over the lip and down its back. Which line depends only on `q`, how far along the wave a place is from where it breaks:
 * behind it is white water, at it the lip throws over into a tube, ahead of it stands the clean wall, and far ahead only a swell.
 * Metres; `a` is toward the beach, `y` up.
 */
const { min, max, hypot, floor, sin } = Math;
export const ss = (x, a, b) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;

//            far      near    trough      low         mid          high         ceiling      under the lip  tip         outside     crown        back      behind
const SWELL = [[30, 0], [12, 0], [6, 0.08], [3, 0.45], [0.8, 0.95], [-1, 1.4], [-2.2, 1.65], [-2.9, 1.75], [-3.4, 1.8], [-4, 1.8], [-6, 1.6], [-11, 0.7], [-30, 0]];
const WALL = [[30, 0], [10, 0], [3.9, -0.25], [1.5, 0.35], [-0.2, 1.6], [-1.0, 3.0], [-1.25, 4.0], [-1.2, 4.45], [-1.3, 4.62], [-1.9, 4.6], [-3.6, 3.9], [-10, 1.3], [-30, 0]];
const TUBE = [[30, 0], [10, 0], [3.3, -0.3], [0.5, 0.05], [-1.35, 1.4], [-1.55, 3.0], [-0.4, 4.2], [1.7, 4.25], [4.5, 0.3], [3.5, 3.5], [-0.3, 5.15], [-8, 2.1], [-30, 0]];
const FOAM = [[30, 0], [10, 0], [6.6, 0.5], [5.4, 1.4], [4, 2.0], [2.4, 2.3], [1, 2.45], [-0.2, 2.45], [-1, 2.4], [-1.8, 2.3], [-4, 1.8], [-9, 0.8], [-30, 0]];

export const N = 68, TOP = N - 1;                                       // points along the line
const SPREAD = [2, 4, 8, 7, 7, 7, 6, 7, 6, 5, 4, 4], KNOT = [0];        // how many of them between one of those above and the next
for (const n of SPREAD) KNOT.push(KNOT.at(-1) + n);
export const TROUGH = KNOT[2], TIP = KNOT[8];
const curve = (p) => { // through all of them, without corners
  const out = new Float32Array(N * 2), at = (i) => p[min(p.length - 1, max(0, i))];
  for (let k = 0; k < p.length - 1; k++) for (let j = 0; j <= SPREAD[k]; j++) {
    const t = j / SPREAD[k], [p0, p1, p2, p3] = [at(k - 1), at(k), at(k + 1), at(k + 2)], sharp = (n) => (n === 8 ? 0.15 : 0.5);
    for (let c = 0; c < 2; c++) { const m1 = (p2[c] - p0[c]) * sharp(k), m2 = (p3[c] - p1[c]) * sharp(k + 1), t2 = t * t, t3 = t2 * t; out[(KNOT[k] + j) * 2 + c] = (2 * t3 - 3 * t2 + 1) * p1[c] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * p2[c] + (t3 - t2) * m2; }
  }
  return out;
};
const LINES = [SWELL, WALL, TUBE, FOAM].map(curve);

/** How much of each a place is: `foam`, `tube`, and `wall` (what is not swell). */
export const stage = (q, out = {}) => { out.foam = 1 - ss(q, -15, -8); out.tube = ss(q, 14, 3); out.wall = 1 - ss(q, 34, 95); return out; };
/** No two sections of it are as high. */
export const height = (u) => 1 + 0.10 * sin(u * 0.021) + 0.05 * sin(u * 0.057 + 1);

const _s = {};
/** The line at `q`, into `out` (a, y, a, y...). */
export function profile(q, u, out = new Float32Array(N * 2)) {
  const s = stage(q, _s), [w, f, t, m] = LINES, h = height(u), low = mix(1, 0.4, ss(-q, 12, 70));
  for (let i = 0; i < N * 2; i++) { let v = mix(mix(w[i], f[i], s.wall), t[i], s.tube); v = mix(v, m[i] * (i & 1 ? low : 1), s.foam); out[i] = i & 1 ? v * h : v; }
  return out;
}
/** How far along the line every point is, from the trough: less than nothing on the flat in front. */
export function lengths(p, out = new Float32Array(N)) {
  out[0] = 0; for (let i = 1; i < N; i++) out[i] = out[i - 1] + hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]);
  const z = out[TROUGH]; for (let i = 0; i < N; i++) out[i] -= z; return out;
}

const _p = new Float32Array(N * 2), _l = new Float32Array(N);
/** A place on the water: `w` metres up from the trough. { a, y, ta, ty: the way up, na, ny: out of the water, top: the highest anyone can ride, tip: where the lip is }. */
export function place(q, u, w, out = {}) {
  profile(q, u, _p); lengths(_p, _l); const s = _s, cap = mix(KNOT[7] - 0.5, KNOT[5] + 1.5, s.tube), c = floor(cap);
  out.top = mix(_l[c], _l[c + 1], cap - c); let i = 1; while (i < N - 1 && _l[i] < w) i++;
  const k = (w - _l[i - 1]) / (_l[i] - _l[i - 1] || 1); out.a = mix(_p[i * 2 - 2], _p[i * 2], k); out.y = mix(_p[i * 2 - 1], _p[i * 2 + 1], k);
  // the way up is taken a little to both sides, so that it does not jump from one point to the next
  const way = (n) => { const x = max(1, min(N - 2, n)); return [_p[x * 2 + 2] - _p[x * 2 - 2], _p[x * 2 + 3] - _p[x * 2 - 1]]; }, [a0, y0] = way(i - 1), [a1, y1] = way(i), ta = mix(a0, a1, k), ty = mix(y0, y1, k), d = hypot(ta, ty) || 1;
  out.ta = ta / d; out.ty = ty / d; out.na = out.ty; out.ny = -out.ta; out.tipA = _p[TIP * 2]; out.tipY = _p[TIP * 2 + 1]; out.tube = s.tube * (1 - s.foam); out.foam = s.foam; out.wall = s.wall;
  return out;
}
/** Where somebody who falls out of the air at `a` meets the face: { w, y }. Never behind the wave. */
export function under(q, u, a) {
  const at = place(q, u, 0, {}), top = at.top; let w = -16; const p = {}; place(q, u, top, p); if (a <= p.a) return { w: top - 0.25, y: p.y, over: a < p.a - 2.5 };
  for (let x = top; x > -16; x -= 0.25) { place(q, u, x, p); if (p.a >= a) { w = x; break; } } return { w, y: p.y, over: false };
}
