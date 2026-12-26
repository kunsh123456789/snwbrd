import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import labB64 from '../../assets/models/lily_lab.glb?base64';
import coat from '../../assets/models/lily_coat.json' with { type: 'json' };
import { FIT } from './sewn.js';

const M = 1e-4, THICK = 0.0032, CLEAR = 0.014, LEAVE = /^(HEAD|EARS|HAIR|BOARD)/, WORN = /^(COAT|GOGGLES)/, { smoothstep, clamp } = THREE.MathUtils;

/**
 * What she wears in the lab, for outdoors: her goggles off the model she is in there, and the coat as it was cut (lab_coat.py), worn
 * properly for once. What is under it is laid on her own body (summer.js: labday). In the lab her shoulders are wider and her head lower: each bit is
 * moved with the bones it hangs on to where they are out here.
 */
export async function labClothes() {
  const { scene } = await new GLTFLoader().parseAsync(Uint8Array.from(atob(labB64), (c) => c.charCodeAt(0)).buffer, ''), bits = []; let bones, inverse;
  scene.traverse((o) => { if (!o.isSkinnedMesh || LEAVE.test(o.name) || LEAVE.test(o.parent.name)) return; bones = o.skeleton.bones.map((b) => b.name); inverse = o.skeleton.boneInverses; const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), n = g.attributes.position.count, col = new Float32Array(n * 3), a = g.attributes.color, w = g.attributes.skinWeight, sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) col[i * 3 + k] = a.getComponent(i, k); for (let k = 0; k < 4; k++) sw[i * 4 + k] = w.getComponent(i, k); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)).setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)).setAttribute('skinIndex', new THREE.BufferAttribute(Uint16Array.from(g.attributes.skinIndex.array), 4)); for (const k of Object.keys(g.attributes)) if (!KEEP.includes(k)) g.deleteAttribute(k); slim(o.name, g.attributes.position); bits.push({ g, name: o.name, skin: /^(SKIN|LEGS|GLOVES)/.test(o.name) }); });
  bits.push({ g: cut(bones, bits.filter((b) => /^(TOP|SHORTS)/.test(b.name)).map((b) => b.g)), name: 'COAT', skin: false }); let made = null;
  return { bits, sewn(skeleton) {
    if (made) return made.clone(); const names = skeleton.bones.map((b) => b.name), to = bones.map((n) => names.indexOf(n)), move = bones.map((_, i) => (to[i] < 0 ? new THREE.Matrix4() : skeleton.boneInverses[to[i]].clone().invert().multiply(inverse[i]))), v = new THREE.Vector3(), u = new THREE.Vector3(), s = new THREE.Vector3(), d = new THREE.Vector3();
    for (const { g, name } of bits) { const { position: p, normal: n, skinIndex: j, skinWeight: w } = g.attributes; for (let i = 0; i < p.count; i++) { s.set(0, 0, 0); d.set(0, 0, 0); for (let k = 0; k < 4; k++) { const x = w.getComponent(i, k), b = j.getComponent(i, k); if (x) { s.addScaledVector(v.fromBufferAttribute(p, i).applyMatrix4(move[b]), x); d.addScaledVector(u.fromBufferAttribute(n, i).transformDirection(move[b]), x); } j.setComponent(i, k, Math.max(0, to[b])); } if (name === 'GOGGLES') s.applyMatrix4(FIT); p.setXYZ(i, s.x, s.y, s.z); n.setXYZ(i, d.x, d.y, d.z); } }
    made = mergeGeometries(bits.filter((b) => WORN.test(b.name)).map((b) => b.g)); { const p = made.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i); if (y < 1.2 && z < 0) p.setZ(i, z - 0.045 * smoothstep(y, 0.62, 0.88) * (1 - smoothstep(y, 0.98, 1.18)) * smoothstep(-z, 0.02, 0.08)); } } /* room for her behind */ return made.clone();
  } };
}
/** What the coat covers takes up less room. */
function slim(name, p) {
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (name === 'SHORTS' && z < 0) p.setZ(i, z * (1 - 0.42 * smoothstep(y, 0.80, 0.90))); if (/^TOP_/.test(name)) { const k = 1 - 0.26 * smoothstep(Math.abs(x), 0.13, 0.19); p.setXYZ(i, x, 1.415 + (y - 1.415) * k, z * k); } }
}
const KEEP = ['position', 'normal', 'color', 'skinIndex', 'skinWeight'];

/** The coat, sewn from its pattern: two sheets with an edge round them, and the collar, pockets and buttons laid on. */
function cut(bones, under) {
  const at = coat.cut.map((x) => x * M), n = at.length / 3, q = coat.quads, face = [], N = new Float32Array(3 * n), v = (i) => new THREE.Vector3().fromArray(at, 3 * i), sides = new Map();
  for (let k = 0; k < q.length; k += 4) { const [a, b, c, d] = q.slice(k, k + 4); face.push([a, b, c], [a, c, d]); for (const [i, j] of [[a, b], [b, c], [c, d], [d, a]]) if (!sides.delete(j * n + i)) sides.set(i * n + j, [i, j]); }
  for (const [a, b, c] of face) { const o = v(a), m = v(b).sub(o).cross(v(c).sub(o)); for (const i of [a, b, c]) { N[3 * i] += m.x; N[3 * i + 1] += m.y; N[3 * i + 2] += m.z; } } for (let i = 0; i < n; i++) { const m = new THREE.Vector3().fromArray(N, 3 * i).normalize(); m.toArray(N, 3 * i); }
  // off what she has on under it
  const push = new Float32Array(3 * n), next = Array.from({ length: n }, () => new Set()); for (let k = 0; k < q.length; k += 4) for (let c = 0; c < 4; c++) { next[q[k + c]].add(q[k + (c + 1) % 4]); next[q[k + (c + 1) % 4]].add(q[k + c]); }
  for (let i = 0; i < n; i++) { let near = 0.06 ** 2, g = null, k = 0; const x = at[3 * i], y = at[3 * i + 1], z = at[3 * i + 2]; for (const u of under) { const p = u.attributes.position.array; for (let j = 0; j < p.length; j += 3) { const d = (p[j] - x) ** 2 + (p[j + 1] - y) ** 2 + (p[j + 2] - z) ** 2; if (d < near) { near = d; g = u; k = j / 3; } } } if (!g) continue; const m = new THREE.Vector3().fromBufferAttribute(g.attributes.normal, k).normalize(), far = v(i).sub(new THREE.Vector3().fromBufferAttribute(g.attributes.position, k)).dot(m); if (far < CLEAR) m.multiplyScalar(CLEAR - far).toArray(push, 3 * i); }
  for (let t = 0; t < 6; t++) { const was = push.slice(); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { let s = 0; for (const o of next[i]) s += was[3 * o + j]; push[3 * i + j] = (was[3 * i + j] + s / next[i].size) / 2; } } for (let i = 0; i < 3 * n; i++) at[i] += push[i]; // evenly, or it tears
  const P = [], Q = [], C = [], K = [], I = [], white = new THREE.Color('#e6e4df'), put = (p, m, c, kind) => { P.push(p); Q.push(m); C.push(c.r, c.g, c.b); K.push(kind); };
  for (const s of [1, -1]) for (let i = 0; i < n; i++) { const m = new THREE.Vector3().fromArray(N, 3 * i).multiplyScalar(s); put(v(i).addScaledVector(m, THICK), m, s > 0 ? white : white.clone().multiplyScalar(0.86), coat.kind[i]); }
  for (const [a, b, c] of face) I.push(a, b, c, n + a, n + c, n + b); for (const [i, j] of sides.values()) I.push(j, i, n + i, j, n + i, n + j);
  for (const t of coat.trims) { const from = P.length, c = new THREE.Color(`#${t.c}`); for (const m of t.v) { const p = new THREE.Vector3(), d = new THREE.Vector3(); for (let k = 0; k < 4; k++) { const x = m[4 + k]; if (x) { const o = new THREE.Vector3().fromArray(N, 3 * m[k]); p.addScaledVector(v(m[k]).addScaledVector(o, m[8] + THICK), x); d.addScaledVector(o, x); } } put(p, d.normalize(), c, coat.kind[m[0]]); } for (const f of t.f) I.push(...f.map((i) => from + i)); }
  const J = [], W = [], of = (name) => bones.indexOf(name), hang = (p, kind) => {
    const S = p.x > 0 ? 'L' : 'R', x = Math.abs(p.x), out = {}; const give = (b, k) => { if (k > 0.001) out[b] = (out[b] ?? 0) + k; };
    const arm = kind === 'b' ? 0.75 * smoothstep(x, 0.13, 0.20) * smoothstep(p.y, 1.28, 1.40) : 1, fore = smoothstep(x, 0.40, 0.49), top = kind === 'b' ? 0 : 1 - smoothstep(x, 0.15, 0.23);
    give(`forearm${S}`, arm * fore); give(`upper_arm${S}`, arm * (1 - fore) * (1 - 0.5 * top)); give('chest', arm * (1 - fore) * 0.5 * top); const r = 1 - arm; if (r > 0) { const up = smoothstep(p.y, 1.10, 1.26), low = 1 - smoothstep(p.y, 0.93, 1.08), leg = (1 - smoothstep(p.y, 0.55, 0.95)) * (p.z > 0 ? 0.7 : 0.35) * clamp(x / 0.08, 0, 1); give('chest', r * up); give('spine', r * (1 - up) * (1 - low)); give('hips', r * (1 - up) * low * (1 - leg)); give(`thigh${S}`, r * (1 - up) * low * leg); }
    const all = Object.entries(out).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = all.reduce((s, a) => s + a[1], 0); for (let k = 0; k < 4; k++) { J.push(all[k] ? of(all[k][0]) : 0); W.push((all[k]?.[1] ?? 0) / sum); }
  }; P.forEach((p, i) => hang(p, K[i]));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flatMap((p) => p.toArray()), 3)).setAttribute('normal', new THREE.Float32BufferAttribute(Q.flatMap((p) => p.toArray()), 3)).setAttribute('color', new THREE.Float32BufferAttribute(C, 3)).setAttribute('skinIndex', new THREE.Uint16BufferAttribute(J, 4)).setAttribute('skinWeight', new THREE.Float32BufferAttribute(W, 4)); g.setIndex(I); g.computeVertexNormals(); return g.toNonIndexed();
}
