import * as THREE from 'three';
import { with_ } from './body.js';
import { BODY, CUFF, HEM, NECK, PLANE, SLEEVE, across, along, clothOf, down, marks } from './shirt.js';

/** The baggy T-shirt itself: one loose shape with two sleeves (shirt.js has its measures), cut off at the hem, the cuffs and the neck, and the picture that is on it. */
const { abs, atan2, cos, hypot, max, min, PI, sin } = Math, { smoothstep } = THREE.MathUtils;
/** Under 0 inside of it, over 0 outside. */
export function loose(x, y, z) {
  const a = abs(x), W = along(BODY, y), F = along(BODY, y, 2), B = along(BODY, y, 3), turn = atan2(x, z + 0.015), hang = 1 - smoothstep(y, 0.98, 1.30), r = (hypot(a / W, abs(2 * z - F - B) / (F - B)) - 1) * min(W, (F - B) / 2) * 0.96 - hang * 0.0052 * (sin(turn * 9 + 1.3) + 0.6 * sin(turn * 5 - y * 7)) - 0.0026 * sin(y * 58 + a * 26) * (1 - hang) * smoothstep(a, 0.05, 0.16);
  const h = along(SLEEVE, a, 2), d = along(SLEEVE, a, 3), up = (y - (along(SLEEVE, a) - h)) / h, s = max((hypot(up, z / d) - 1) * d - 0.0022 * sin(a * 105 + z * 30) * smoothstep(-up, -0.5, 0.8), 0.09 - a), k = 0.034, m = max(0, 1 - abs(r - s) / k); return min(r, s) - m * m * k / 4;
}
const E = 0.0015, slope = (x, y, z) => { const v = [loose(x + E, y, z) - loose(x - E, y, z), loose(x, y + E, z) - loose(x, y - E, z), loose(x, y, z + E) - loose(x, y, z - E)], l = hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l, l / (2 * E)]; };
const HOLE = (x, y, z) => (y < 1.36 ? 1 : hypot(x / NECK.x, (z - NECK.mid) / NECK.z) - 1), CUTS = [(x, y, z) => y - HEM + 0.010 * smoothstep(-z, 0.02, 0.12), (x) => CUFF - abs(x), HOLE];
/** Its surface: triangles of [x, y, z], outsides out. */
export function surface(step = 0.0165) {
  const lo = [-0.396, HEM - 0.03, -0.245], n = [0.792, 0.70, 0.45].map((l) => Math.ceil(l / step) + 1), at = (i, j, k) => (k * n[1] + j) * n[0] + i, f = new Float32Array(n[0] * n[1] * n[2]), p = (i, j, k) => [lo[0] + i * step, lo[1] + j * step, lo[2] + k * step];
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) f[at(i, j, k)] = loose(...p(i, j, k));
  const cell = new Map(), tri = [], corner = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [c & 1, (c >> 1) & 1, c >> 2]);
  const point = (i, j, k) => { const key = at(i, j, k); let v = cell.get(key); if (v) return v; const s = [0, 0, 0]; let much = 0; for (let a = 0; a < 8; a++) for (const b of [a | 1, a | 2, a | 4]) { if (b === a) continue; const A = corner[a], B = corner[b], u = f[at(i + A[0], j + A[1], k + A[2])], w = f[at(i + B[0], j + B[1], k + B[2])]; if (u < 0 === w < 0) continue; const t = u / (u - w); for (let c = 0; c < 3; c++) s[c] += A[c] + (B[c] - A[c]) * t; much++; }
    v = [i, j, k].map((o, c) => lo[c] + (o + s[c] / much) * step); for (let t = 0; t < 3; t++) { const g = slope(...v), d = loose(...v) / max(0.4, g[3]); v = v.map((o, c) => o - g[c] * d); } cell.set(key, v); return v; };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const here = f[at(i, j, k)] < 0; for (const [q, a, b] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]]) { if (here === f[at(i + q[0], j + q[1], k + q[2])] < 0) continue; const c = (s, t) => point(i - s * a[0] - t * b[0], j - s * a[1] - t * b[1], k - s * a[2] - t * b[2]), Q = [c(1, 1), c(0, 1), c(0, 0), c(1, 0)]; if (!here) Q.reverse(); tri.push([Q[0], Q[1], Q[2]], [Q[0], Q[2], Q[3]]); } }
  let out = tri; for (const on of CUTS) out = out.flatMap((t) => { const g = t.map((v) => on(...v)); if (g.every((v) => v >= 0)) return [t]; if (g.every((v) => v <= 0)) return []; const poly = []; t.forEach((v, i) => { const m = (i + 1) % 3; if (g[i] >= 0) poly.push(v); if (g[i] >= 0 !== g[m] >= 0) { const u = g[i] / (g[i] - g[m]); poly.push(v.map((o, c) => o + (t[m][c] - o) * u)); } }); return poly.slice(2).map((v, i) => [poly[0], poly[i + 1], v]); });
  return out;
}
/** Round the neck: where the hole is. */
const rimAt = (a) => { const x = sin(a) * NECK.x, z = NECK.mid + cos(a) * NECK.z; let lo = 1.30, hi = 1.60; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (loose(x, m, z) < 0) lo = m; else hi = m; } return new THREE.Vector3(x, lo, z); };
let made = null;
/** Sewn once, for all of her: held by the bones that hold her under it, evened out so that it hangs from her and does not stick to her. */
export function tee(t) {
  if (made) return made; const P = [], N = [], U = [], side = (v, back) => [across(v[0], back) / 2000 + (back ? 0.5 : 0), 1 - down(v[1]) / 1000];
  for (const q of surface()) { const g = q.map((v) => slope(...v)), back = g[0][2] + g[1][2] + g[2][2] < 0; q.forEach((v, i) => { P.push(...v); N.push(g[i][0], g[i][1], g[i][2]); U.push(...side(v, back)); }); }
  { const M = 40, K = 6, ring = Array.from({ length: M }, (_, i) => rimAt(i / M * 2 * PI)), up = new THREE.Vector3(), out = new THREE.Vector3(), row = (i, k) => { const c = ring[(i + M) % M], b = ring[(i + 1) % M], a = ring[(i - 1 + M) % M], way = b.clone().sub(a).normalize(); out.set(c.x, 0, c.z - NECK.mid).normalize(); up.crossVectors(way, out).normalize(); out.crossVectors(up, way).normalize(); const w = k / K * 2 * PI, n = out.clone().multiplyScalar(cos(w)).addScaledVector(up, sin(w)); return [c.clone().addScaledVector(out, cos(w) * 0.0046 - 0.002).addScaledVector(up, sin(w) * 0.0092), n]; }; // the collar
    for (let i = 0; i < M; i++) for (let k = 0; k < K; k++) { const a = row(i, k), b = row(i + 1, k), c = row(i + 1, k + 1), d = row(i, k + 1), n = b[0].clone().sub(a[0]).cross(d[0].clone().sub(a[0])), flip = n.dot(a[1]) < 0; for (const q of [[a, b, c], [a, c, d]]) for (const [v, m] of flip ? q.toReversed() : q) { P.push(v.x, v.y, v.z); N.push(m.x, m.y, m.z); U.push(0.015, 0.02); } } }
  // the bones: as she is held, then each a little like its neighbours, over and over
  const count = P.length / 3, ids = new Map(), of = new Uint32Array(count), where = []; for (let i = 0; i < count; i++) { const key = `${Math.round(P[3 * i] * 5000)},${Math.round(P[3 * i + 1] * 5000)},${Math.round(P[3 * i + 2] * 5000)}`; let c = ids.get(key); if (c === undefined) { ids.set(key, c = ids.size); where.push([P[3 * i], P[3 * i + 1], P[3 * i + 2]]); } of[i] = c; }
  const was = t.figure; t.figure = 'bare'; const hold = with_(t, 'BODY'), bones = [...new Set(Object.values(t.bone))], slot = new Map(bones.map((b, i) => [b, i])), B = bones.length; let w = new Float32Array(where.length * B); where.forEach((v, i) => { for (const [b, k] of hold(...v)) w[i * B + slot.get(t.bone[b])] += k; }); t.figure = was;
  const next = where.map(() => new Set()); for (let i = 0; i < count; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { next[of[i + a]].add(of[i + b]); next[of[i + b]].add(of[i + a]); }
  for (let n = 0; n < 9; n++) { const v = new Float32Array(w.length); next.forEach((l, i) => { for (let b = 0; b < B; b++) { let s = 0; for (const o of l) s += w[o * B + b]; v[i * B + b] = (w[i * B + b] + (l.size ? s / l.size : w[i * B + b])) / 2; } }); w = v; }
  const best = where.map((_, i) => { const l = bones.map((b, k) => [b, w[i * B + k]]).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = l.reduce((s, q) => s + q[1], 0) || 1; return l.map(([b, k]) => [b, k / sum]); }), J = new Uint16Array(count * 4), W = new Float32Array(count * 4); for (let i = 0; i < count; i++) best[of[i]].forEach(([b, k], c) => { J[i * 4 + c] = b; W[i * 4 + c] = k; });
  return made = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)).setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)).setAttribute('skinIndex', new THREE.BufferAttribute(J, 4)).setAttribute('skinWeight', new THREE.BufferAttribute(W, 4));
}
/** The picture on it: the front on the left, the back on the right. */
export class Print {
  constructor(px = 1024) { this.px = px; const c = this.canvas = document.createElement('canvas'); c.width = px * 2; c.height = px; this.over = document.createElement('canvas'); this.over.width = this.over.height = px; const t = this.texture = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this.key = ''; }
  draw(look) {
    const key = JSON.stringify([look.teedye, look.teeprint, look.teetwo, look.shirt ?? null]); if (key === this.key) return; this.key = key; const q = this.canvas.getContext('2d'), o = this.over.getContext('2d'), { px } = this;
    [look.shirt?.f, look.shirt?.b].forEach((list, i) => { q.save(); q.beginPath(); q.rect(i * px, 0, px, px); q.clip(); q.translate(i * px, 0); clothOf(q, look, i === 1, px); if (list?.length) { o.clearRect(0, 0, px, px); marks(o, list, px); q.drawImage(this.over, 0, 0, px, px * 0.95, 0, 0, px, px * 0.95); } q.restore(); }); this.texture.needsUpdate = true;
  }
}
