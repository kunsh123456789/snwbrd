import * as THREE from 'three';

/**
 * Lily from close by. Her clothes and hair are cut in large facets, which is how she is meant to look from a few steps away, and her face is drawn
 * in squares. When the camera comes right up to her (the closet, the photo mode) the same shapes are made again rounder, with four or sixteen times the
 * facets, and her face without the squares; and put back as they were when it leaves. The finer paint that goes with it is in painted.js.
 */
const { smoothstep } = THREE.MathUtils, ROUND = 0.75, SMOOTH = 0.88, MOST = 60000, SQUARE = 9; // px of the picture to one square of her face (tools/pixel_face.py)

/** How often to halve the edges of a mesh: by how long they are. */
export function times(g) {
  const p = g.attributes.position, ix = g.index, n = (ix ? ix.count : p.count) / 3, a = new THREE.Vector3(), b = new THREE.Vector3(); let sum = 0, of = 0;
  for (let t = 0; t < n; t += Math.max(1, Math.floor(n / 400))) { const i = ix ? ix.getX(3 * t) : 3 * t, j = ix ? ix.getX(3 * t + 1) : 3 * t + 1; sum += a.fromBufferAttribute(p, i).distanceTo(b.fromBufferAttribute(p, j)); of++; }
  const long = sum / Math.max(1, of), want = long > 0.024 ? 2 : long > 0.010 ? 1 : 0; return n * 4 ** want > MOST ? Math.max(0, want - 1) : want;
}
/** The same thing rounder: every edge halved `k` times and its middle moved out to where a smooth surface would be. It only ever swells: a crease pulled in would let through what is under it. Hard corners (buckles, pockets) stay hard, and neighbours move alike, so nothing tears. */
export function finer(g, k = times(g), much = ROUND) {
  if (!k || Object.keys(g.morphAttributes).length || !g.attributes.smoothed) return null;
  const names = Object.keys(g.attributes), { position: P, smoothed: S } = g.attributes, ix = g.index, n = ix ? ix.count : P.count, at = (i) => (ix ? ix.getX(i) : i), corner = new Uint32Array(P.count), seen = new Map(), u = new THREE.Vector3(), v = new THREE.Vector3(), w = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { const key = (Math.round(P.getX(i) * 4000) + 32768) * 4294967296 + (Math.round(P.getY(i) * 4000) + 32768) * 65536 + Math.round(P.getZ(i) * 4000) + 32768; let c = seen.get(key); if (c === undefined) seen.set(key, c = seen.size); corner[i] = c; }
  const hard = new Float32Array(seen.size).fill(1), sides = Array.from({ length: seen.size }, () => []);
  for (let i = 0; i < n; i += 3) { const t = [at(i), at(i + 1), at(i + 2)]; u.fromBufferAttribute(P, t[0]); v.fromBufferAttribute(P, t[1]).sub(u); w.fromBufferAttribute(P, t[2]).sub(u); v.cross(w); if (v.lengthSq() < 1e-16) continue; v.normalize(); for (const q of t) { const c = corner[q], l = sides[c]; hard[c] = Math.min(hard[c], Math.abs(v.x * S.getX(q) + v.y * S.getY(q) + v.z * S.getZ(q))); if (l.length < 4 && !l.some((o) => o.dot(v) > 0.999)) l.push(v.clone()); } }
  const box = (l) => l.length === 3 && Math.abs(l[0].dot(l[1])) + Math.abs(l[1].dot(l[2])) + Math.abs(l[0].dot(l[2])) < 0.12; // the corner of one
  const by = Float32Array.from(sides, (l, c) => (box(l) ? 0 : smoothstep(hard[c], 0.12, 0.5))), round = Float32Array.from(corner, (c) => by[c]);
  // A corner is one row of numbers: where it is (3), smoothed (3), how round, normal (3), its four bones, how much of each, and whatever else it has.
  const plain = names.filter((m) => !['position', 'smoothed', 'normal', 'skinIndex', 'skinWeight'].includes(m)), sizes = Object.fromEntries(names.map((m) => [m, g.attributes[m].itemSize])), skinned = !!g.attributes.skinIndex, { normal: N, skinIndex: J, skinWeight: W } = g.attributes, wide = 18 + plain.reduce((a, m) => a + sizes[m], 0), most = n * 4 ** k;
  const out = Object.fromEntries(names.map((m) => [m, new (m === 'skinIndex' ? Uint16Array : Float32Array)(most * sizes[m])])), rows = Array.from({ length: 3 + 3 * k }, () => new Float64Array(wide)), bone = new Float64Array(8), much4 = new Float64Array(8); let o = 0;
  const get = (i, q) => {
    q[0] = P.getX(i); q[1] = P.getY(i); q[2] = P.getZ(i); q[3] = S.getX(i); q[4] = S.getY(i); q[5] = S.getZ(i); q[6] = round[i]; q[7] = N ? N.getX(i) : 0; q[8] = N ? N.getY(i) : 1; q[9] = N ? N.getZ(i) : 0;
    if (skinned) for (let c = 0; c < 4; c++) { q[10 + c] = J.getComponent(i, c); q[14 + c] = W.getComponent(i, c); } let x = 18; for (const m of plain) for (let c = 0; c < sizes[m]; c++) q[x++] = g.attributes[m].getComponent(i, c);
  };
  const mid = (a, b, m) => {
    let da = 0, db = 0, l = 0; for (let c = 0; c < 3; c++) { const h = (b[c] - a[c]) / 2; da += h * a[3 + c]; db -= h * b[3 + c]; } da = Math.min(0, da); db = Math.min(0, db); const r = Math.min(a[6], b[6]), f = -0.5 * much * r;
    for (let c = 0; c < 3; c++) { m[c] = (a[c] + b[c]) / 2 + f * (da * a[3 + c] + db * b[3 + c]); m[3 + c] = a[3 + c] + b[3 + c]; l += m[3 + c] ** 2; m[7 + c] = (a[7 + c] + b[7 + c]) / 2; } l = Math.sqrt(l) || 1; m[3] /= l; m[4] /= l; m[5] /= l; m[6] = r; for (let c = 18; c < wide; c++) m[c] = (a[c] + b[c]) / 2;
    if (!skinned) return; let have = 0; for (const q of [a, b]) for (let c = 0; c < 4; c++) { const x = q[14 + c]; if (!(x > 0)) continue; let e = 0; while (e < have && bone[e] !== q[10 + c]) e++; if (e === have) { bone[have] = q[10 + c]; much4[have++] = 0; } much4[e] += x; }
    let all = 0; for (let c = 0; c < 4; c++) { let top = -1; for (let e = 0; e < have; e++) if (much4[e] > 0 && (top < 0 || much4[e] > much4[top])) top = e; m[10 + c] = top < 0 ? 0 : bone[top]; m[14 + c] = top < 0 ? 0 : much4[top]; if (top >= 0) { all += much4[top]; much4[top] = 0; } } if (all) for (let c = 14; c < 18; c++) m[c] /= all;
  };
  const put = (q) => {
    const at3 = o * 3; for (let c = 0; c < 3; c++) { out.position[at3 + c] = q[c]; out.smoothed[at3 + c] = q[3 + c]; } if (N) { const e = SMOOTH * q[6], x = q[7] * (1 - e) + q[3] * e, y = q[8] * (1 - e) + q[4] * e, z = q[9] * (1 - e) + q[5] * e, l = Math.sqrt(x * x + y * y + z * z) || 1; out.normal[at3] = x / l; out.normal[at3 + 1] = y / l; out.normal[at3 + 2] = z / l; }
    if (skinned) for (let c = 0; c < 4; c++) { out.skinIndex[o * 4 + c] = q[10 + c]; out.skinWeight[o * 4 + c] = q[14 + c]; } let i = 18; for (const m of plain) for (let c = 0; c < sizes[m]; c++) out[m][o * sizes[m] + c] = q[i++]; o++;
  };
  const cut = (a, b, c, d) => { if (!d) { put(a); put(b); put(c); return; } const x = rows[3 * d], y = rows[3 * d + 1], z = rows[3 * d + 2]; mid(a, b, x); mid(b, c, y); mid(c, a, z); cut(a, x, z, d - 1); cut(x, b, y, d - 1); cut(z, y, c, d - 1); cut(x, y, z, d - 1); };
  for (let i = 0; i < n; i += 3) { for (let c = 0; c < 3; c++) get(at(i + c), rows[c]); cut(rows[0], rows[1], rows[2], k); }
  const f = new THREE.BufferGeometry(); for (const m of names) f.setAttribute(m, new THREE.BufferAttribute(out[m], sizes[m])); for (const q of g.groups) f.addGroup(q.start * 4 ** k, q.count * 4 ** k, q.materialIndex); return f;
}
/** One mesh finer, or as it was; the ink line round it goes with it. `level`: how often its edges may be halved, 0 for as it was. `much`: how far it may swell; 0: not at all. */
export function closeUp(mesh, level, much) {
  if (!mesh?.geometry || (mesh.userData.level ?? 0) === level) return; const own = mesh.userData.rough ?? mesh.geometry, k = level && Math.min(level, times(own)), had = mesh.userData.rough ? mesh.userData.halved : 0; mesh.userData.level = level; if (k === had) return;
  const g = k ? finer(own, k, much) : null; if (mesh.userData.rough) mesh.geometry.dispose(); mesh.geometry = g ?? own; mesh.userData.rough = g ? own : null; mesh.userData.halved = g ? k : 0;
  if (mesh.ink) mesh.ink.geometry = mesh.geometry;
}

/** A picture drawn in squares, twice as fine: where two neighbours agree their corner goes with them, so steps become slopes (Scale2x). `d`: its RGBA. */
export function twice(d, w, h) {
  const out = new Uint8ClampedArray(w * h * 16), at = (x, y) => (Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))) * 4, same = (a, b) => Math.abs(d[a] - d[b]) + Math.abs(d[a + 1] - d[b + 1]) + Math.abs(d[a + 2] - d[b + 2]) < 30;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = at(x, y), a = at(x, y - 1), b = at(x + 1, y), c = at(x - 1, y), e = at(x, y + 1), ca = same(c, a), ab = same(a, b), ec = same(e, c), be = same(b, e);
    const four = [ca && !ec && !ab ? a : p, ab && !ca && !be ? b : p, ec && !be && !ca ? c : p, be && !ab && !ec ? e : p]; for (let k = 0; k < 4; k++) { const o = ((y * 2 + (k >> 1)) * w * 2 + x * 2 + (k & 1)) * 4; for (let i = 0; i < 4; i++) out[o + i] = d[four[k] + i]; }
  }
  return out;
}
/** `clear`: every face she makes is shown without squares (RiderFace.show). */
export const faces = { clear: false };
const drawn = new Map(), shown = new Set();
/** Her face without the squares. It is worked out once for each expression, when it is first wanted. */
export function clearFace(t) {
  if (!t?.image?.width || shown.has(t) || t.magFilter !== THREE.NearestFilter || typeof document === 'undefined') return; const id = t.image.src ?? t; let c = drawn.get(id); // each Lily has her own copies of the same pictures
  if (!c) {
    let w = Math.round(t.image.width / SQUARE), h = Math.round(t.image.height / SQUARE); const from = document.createElement('canvas'); from.width = w; from.height = h; const q = from.getContext('2d', { willReadFrequently: true }); q.imageSmoothingEnabled = false; q.drawImage(t.image, 0, 0, w, h); let d = q.getImageData(0, 0, w, h).data; while (w < 512) { d = twice(d, w, h); w *= 2; h *= 2; }
    const big = document.createElement('canvas'); big.width = w; big.height = h; big.getContext('2d').putImageData(new ImageData(d, w, h), 0, 0); c = document.createElement('canvas'); c.width = w; c.height = h; const s = c.getContext('2d'); s.filter = `blur(${(w * SQUARE / t.image.width * 0.24).toFixed(2)}px)`; s.drawImage(big, 0, 0); drawn.set(id, c);
  }
  t.userData.squares = t.image; t.dispose(); t.image = c; t.magFilter = THREE.LinearFilter; t.needsUpdate = true; shown.add(t);
}
/** And all of them with squares again. */
export function squareFaces() { for (const t of shown) { t.dispose(); t.image = t.userData.squares; t.magFilter = THREE.NearestFilter; t.needsUpdate = true; } shown.clear(); }
