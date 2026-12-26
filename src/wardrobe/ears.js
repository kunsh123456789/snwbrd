import * as THREE from 'three';
import { brush, erase, outline } from './painted.js';

/**
 * Ears and tails that go with anything: a cat's, a rabbit's (with one that has given up) and a fox's tail. The ears sit on her head and twitch now and
 * then; the tail grows out of the small of her back on bones of its own, curls, and swings after her. Metres, in her rest pose.
 */
const { smoothstep, lerp, clamp } = THREE.MathUtils, PINK = '#eda0ae';
/** Ears: `long`, `wide` (half), where the base is, how far they lean out, how wide they are `u` of the way up, and where they fold over. */
const CAT = { long: 0.092, wide: 0.040, at: [0.070, 1.856, 0.006], lean: 0.34, shape: (u) => 1 - u ** 1.25, tuft: true }, RABBIT = { long: 0.235, wide: 0.032, at: [0.044, 1.868, 0.0], lean: 0.17, shape: (u) => (0.62 + 0.62 * Math.sin(Math.PI * Math.min(1, u * 0.78 + 0.08))) * (u > 0.72 ? Math.sqrt(Math.max(0, 1 - ((u - 0.72) / 0.28) ** 2)) : 1) * 0.82 };
export const EARS = { cat: [CAT, CAT], bunny: [RABBIT, RABBIT], lop: [RABBIT, { ...RABBIT, fold: 0.50, lean: 0.26 }] };
/** Tails: how thick `u` of the way along, how much each bit turns up (radians, all along), and the end's colour. */
export const TAILS = {
  cat: { long: 0.66, bones: 12, r: (u) => 0.021 * (u > 0.93 ? Math.sqrt(Math.max(0.02, 1 - ((u - 0.93) / 0.07) ** 2)) : 1 - 0.12 * u), start: 1.05, curl: (u) => (u < 0.5 ? 0.17 : u < 0.8 ? 0.20 : -0.30), sway: 0.055 },
  fox: { long: 0.60, bones: 10, r: (u) => 0.018 * Math.sqrt(1 - u ** 4) + 0.001 + 0.066 * Math.sin(Math.PI * clamp(u, 0, 1) ** 1.25) ** 0.9 * (1 - 0.15 * u), start: 1.00, curl: (u) => (u < 0.55 ? 0.13 : 0.20), sway: 0.035, tip: '#f4eee4', fluff: 0.16 },
  bunny: { ball: 0.056 },
};
const geometry = (p, c, more = {}) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); if (more.j) { g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(more.j, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(more.w, 4)); } g.computeVertexNormals(); return g; };

/** One ear, standing on (0, 0) and facing +z: a cup of fur, pink inside. `fold`: how far up it flops forward. */
export function ear({ long, wide, shape, fold, tuft }, color) {
  const rows = 16, round = 14, p = [], c = [], fur = new THREE.Color(color), pink = new THREE.Color(PINK), q = new THREE.Color(), line = []; let y = 0, z = 0;
  for (let i = 0; i <= rows; i++) { const u = i / rows, bow = fold ? 2.75 * smoothstep(u, fold - 0.07, fold + 0.09) : -0.10 + 0.22 * u; line.push([y, z, bow, u]); y += Math.cos(bow) * long / rows; z += Math.sin(bow) * long / rows; }
  const ring = line.map(([h, d, bow, u]) => Array.from({ length: round }, (_, n) => { const a = (n / round) * Math.PI * 2, w = Math.max(0.0008, wide * shape(u)), x = Math.sin(a) * w, front = Math.cos(a), k = front > 0 ? front * w * 0.30 - 0.62 * w * Math.max(0, 1 - (x / w / 0.86) ** 2) * smoothstep(u, 0, 0.2) : front * w * 0.52; return [x, h - Math.sin(bow) * k, d + Math.cos(bow) * k, u, front > 0 ? Math.abs(x) / w : 2]; }));
  const tri = (a, b, d) => { const inside = (a[4] + b[4] + d[4]) / 3 < 0.80 && a[3] > 0.02 && a[3] < 0.93, s = 0.94 + 0.10 * ((Math.round(a[0] * 9000) & 3) / 3); q.copy(inside ? pink : fur).multiplyScalar(inside ? 0.86 + 0.2 * a[3] : s); for (const v of [a, b, d]) { p.push(v[0], v[1], v[2]); c.push(q.r, q.g, q.b); } };
  for (let i = 0; i < rows; i++) for (let n = 0; n < round; n++) { const m = (n + 1) % round, a = ring[i], b = ring[i + 1]; tri(a[n], a[m], b[m]); tri(a[n], b[m], b[n]); }
  if (tuft) for (const [x, h, t] of [[-0.010, 0.026, -0.30], [0.000, 0.034, 0.02], [0.010, 0.025, 0.34]]) { const a = [x - 0.004, 0.012, 0.004, 0, 2], b = [x + 0.004, 0.012, 0.004, 0, 2], d = [x + Math.sin(t) * h, h + 0.012, 0.006, 0, 2], e = [x, 0.013, 0.008, 0, 2]; tri(a, e, d); tri(e, b, d); tri(b, a, d); } // a wisp of fur in it
  return geometry(p, c);
}
/** How high these meshes reach over (x, z) in her rest pose; null where there is nothing. */
export function crown(meshes, x, z) {
  let top = null; for (const m of meshes) { const g = m?.userData.rough ?? m?.geometry; if (!g) continue; const p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, at = (i) => (ix ? ix.getX(i) : i); for (let i = 0; i < n; i += 3) {
    const a = at(i), b = at(i + 1), c = at(i + 2), ax = p.getX(a) - x, az = p.getZ(a) - z, bx = p.getX(b) - x, bz = p.getZ(b) - z, cx = p.getX(c) - x, cz = p.getZ(c) - z, u = bx * cz - bz * cx, v = cx * az - cz * ax, w = ax * bz - az * bx, s = u + v + w; if (Math.abs(s) < 1e-12 || u * s < 0 || v * s < 0 || w * s < 0) continue;
    top = Math.max(top ?? -Infinity, (u * p.getY(a) + v * p.getY(b) + w * p.getY(c)) / s);
  } }
  return top;
}
/** A tail, straight down -y along its own bones. */
export function tail({ long, bones, r, tip, fluff = 0 }, color) {
  const rows = bones * 3, round = 12, p = [], c = [], j = [], w = [], fur = new THREE.Color(color), end = new THREE.Color(tip ?? color), q = new THREE.Color(), ring = (i) => { const u = i / rows; return Array.from({ length: round }, (_, n) => { const a = ((n + 0.5 * (i % 2)) / round) * Math.PI * 2, k = r(u) * (1 + fluff * (((n * 5 + i * 3) % 4) / 3 - 0.5)); return [Math.cos(a) * k, -u * long, Math.sin(a) * k, u]; }); };
  const tri = (a, b, d) => { const u = (a[3] + b[3] + d[3]) / 3; q.copy(fur).lerp(end, tip ? smoothstep(u, 0.70, 0.78) : 0).multiplyScalar(0.92 + 0.14 * ((Math.round(a[0] * 7000) & 3) / 3)); for (const v of [a, b, d]) { p.push(v[0], v[1], v[2]); c.push(q.r, q.g, q.b); const f = v[3] * bones, k = Math.min(bones - 1, Math.floor(f)); j.push(k, Math.min(bones - 1, k + 1), 0, 0); const x = smoothstep(f - k, 0.5, 1) * 0.5; w.push(1 - x, x, 0, 0); } };
  for (let i = 0; i < rows; i++) { const a = ring(i), b = ring(i + 1); for (let n = 0; n < round; n++) { const m = (n + 1) % round; tri(a[n], b[m], a[m]); tri(a[n], b[n], b[m]); } } const a = ring(0), b = ring(rows); for (let n = 1; n < round - 1; n++) { tri(a[0], a[n], a[n + 1]); tri(b[0], b[n + 1], b[n]); }
  return geometry(p, c, { j, w });
}
/** A unicorn's horn, standing on (0, 0): wound round and round, to a point. `kind`: its colour (styles.js). */
const HORNS = { pearl: ['#f4ecdf', '#d9c3a6'], gold: ['#eebf52', '#c48a2a'], pink: ['#f7b3d0', '#e07aa8'], ice: ['#c4e6f7', '#82b9de'], black: ['#3a3742', '#1c1a22'] }, RAINBOW = ['#f26d8d', '#f7a45a', '#f7dc5a', '#7fd39a', '#6cb8ee', '#a884e0'];
export function horn(kind, long = 0.215, wide = 0.0215) {
  const rows = 64, round = 18, turns = 5.5, p = [], c = [], a = new THREE.Color(), b = new THREE.Color(), groove = (u, n) => { const f = (n / round + u * turns) % 1; return Math.sin(Math.PI * f) ** 0.55; }; // 0 in the groove, 1 on the ridge
  const at = (i, n) => { const u = i / rows, r = wide * (1 - u) ** 0.92 * (0.80 + 0.20 * groove(u, n)) + 0.0004, q = (n / round) * Math.PI * 2; return [Math.cos(q) * r, u * long, Math.sin(q) * r, u, groove(u, n)]; };
  const tone = (u, g) => { if (kind === 'rainbow') { const f = Math.min(0.999, u) * (RAINBOW.length - 1), k = Math.floor(f); a.set(RAINBOW[k]).lerp(b.set(RAINBOW[k + 1]), f - k); return a.multiplyScalar(0.72 + 0.28 * g); } const [hi, lo] = HORNS[kind] ?? HORNS.pearl; return a.set(lo).lerp(b.set(hi), g); };
  for (let i = 0; i < rows; i++) for (let n = 0; n < round; n++) { const q = [at(i, n), at(i + 1, n), at(i + 1, n + 1), at(i, n + 1)]; for (const k of [0, 1, 2, 0, 2, 3]) { const v = q[k]; p.push(v[0], v[1], v[2]); const { r, g, b: d } = tone(v[3], v[4]); c.push(r, g, d); } }
  return geometry(p, c);
}
/** A rabbit's: a ball of fluff. */
export function puff(r, color) {
  const g = new THREE.IcosahedronGeometry(r, 4), p = g.attributes.position, c = [], fur = new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.35); for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, k = 1 + 0.075 * Math.sin(x * 11 + y * 7) * Math.sin(y * 13 - z * 5) + 0.05 * Math.sin(z * 17 + x * 9); p.setXYZ(i, x * r * k, y * r * k, z * r * k * 0.9); c.push(fur.r, fur.g, fur.b); } g.deleteAttribute('uv'); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}

const _m = new THREE.Matrix4();
/** What of these one model of hers has on. `head`: her head's mesh, the ears go where it does; `at`: { top, back }: how high she reaches over a spot (x, z), hair and hat and all, and how far back she reaches at her waist. */
export class Critter {
  constructor(ears, back, color, head, at, soft, horned = null) {
    this.t = 0; this.twitch = 3; this.swing = this.lag = 0; this.parts = []; const material = this.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }); material.name = 'CRITTER'; material.onBeforeCompile = soft; brush(material, 'hair');
    const { bones, boneInverses } = head.skeleton, tie = (name, bind) => { const n = bones.findIndex((b) => b.name === name), g = new THREE.Group(); g.name = 'CRITTER'; _m.copy(boneInverses[n]).multiply(bind).decompose(g.position, g.quaternion, g.scale); bones[n].add(g); this.parts.push(g); return g; }, put = (m, on) => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; on.add(m); outline(m); return m; };
    this.ears = !EARS[ears] ? [] : EARS[ears].map((e, i) => { const s = i ? -1 : 1, g = new THREE.Group(), on = (this.crown ??= tie('head', head.bindMatrix)); g.position.set(s * e.at[0], at.top(s * e.at[0], e.at[2]), e.at[2]); g.rotation.set(e.fold ? 0.05 : -0.04, -s * 0.18, -s * e.lean, 'YZX'); put(new THREE.Mesh(ear(e, color), material), g).name = 'EAR'; on.add(g); return { s, g, x: g.rotation.x, z: g.rotation.z }; });
    if (horned) { const g = new THREE.Group(), m = this.shine = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: horned === 'gold' ? 0.25 : 0 }); m.name = 'CRITTER_horn'; m.onBeforeCompile = soft; brush(m, 'board'); g.position.set(0, at.top(0, 0.070) - 0.016, 0.070); g.rotation.x = 0.52; put(new THREE.Mesh(horn(horned), m), g).name = 'HORN'; (this.crown ??= tie('head', head.bindMatrix)).add(g); }
    const T = this.kind = TAILS[back]; this.chain = []; if (!T) return; const root = new THREE.Group(); tie('hips', head.userData.bind ?? head.bindMatrix).add(root); root.position.set(0, 1.005, at.back); this.root = root;
    if (T.ball) { root.position.y = 0.965; root.position.z -= T.ball * 0.55; put(new THREE.Mesh(puff(T.ball, color), material), root).name = 'TAIL'; return; }
    const step = T.long / T.bones, inverses = []; let on = root; for (let i = 0; i < T.bones; i++) { const b = new THREE.Bone(); if (i) b.position.y = -step; on.add(b); this.chain.push(b); inverses.push(new THREE.Matrix4().makeTranslation(0, i * step, 0)); on = b; }
    const m = new THREE.SkinnedMesh(tail(T, color), material); m.name = 'TAIL'; m.bind(new THREE.Skeleton(this.chain, inverses), new THREE.Matrix4()); put(m, root); this.update(0, {});
  }
  get meshes() { const out = []; for (const g of this.parts) g.traverse((o) => { if (o.isMesh && /^(EAR|TAIL|HORN)$/.test(o.name)) out.push(o); }); return out; }
  /** `speed`, m/s; `air`: she is off the ground; `calm`: as little as can be. */
  update(dt, { air = false, speed = 0, calm = false }) {
    this.t = (this.t + dt) % 1000; const t = this.t, fast = smoothstep(speed, 3, 20); if ((this.twitch -= dt) < -0.35) this.twitch = 2.5 + 4 * Math.abs(Math.sin(t * 7.3)); const flick = this.twitch < 0 && !calm ? Math.sin((-this.twitch / 0.35) * Math.PI * 3) * 0.16 : 0;
    for (const { s, g, x, z } of this.ears) { g.rotation.x = x - 0.42 * fast - (air ? 0.12 : 0); g.rotation.z = z + (s > 0 ? flick : 0); }
    if (!this.root) return; const T = this.kind; if (T.ball) { this.root.rotation.z = calm ? 0 : 0.10 * Math.sin(t * 9) * Math.max(0, Math.sin(t * 0.9)); return; }
    this.lag += ((air ? 1 : 0) - this.lag) * (1 - Math.exp(-6 * dt)); const wave = calm ? 0.25 : 1; this.chain.forEach((b, i) => { const u = i / (T.bones - 1), sway = T.sway * wave * (0.35 + u) * (1 + 0.5 * fast) * Math.sin(t * (1.7 + 3 * fast) - u * 2.6); b.rotation.set(i ? T.curl(u) * lerp(1, 0.35, fast) * lerp(1, 0.6, this.lag) : T.start, 0, i ? sway : 0.16 * wave * Math.sin(t * 1.7)); });
  }
  remove() { for (const m of this.meshes) { erase(m); m.geometry.dispose(); m.skeleton?.dispose(); } this.material.dispose(); this.shine?.dispose(); for (const g of this.parts) g.removeFromParent(); }
}
