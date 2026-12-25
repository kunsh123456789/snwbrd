import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { WIND } from '../render/air.js';
import { erase, outline } from './painted.js';
import { FIT } from './sewn.js';
import { cap, faces } from './hair.js';

/**
 * Hair that is really loose: pigtails, plaits and manes that only some of the outfits have (famous.js). Each strand is a rope of points tied to her head, with
 * a tube of low facets round it; it falls, trails behind her in the wind of riding, and lies on her back instead of going through it.
 * Also what else goes about with an outfit and isn't sewn on: a small robot, and lights on stalks. Measured in her rest pose, like all her clothes.
 */
const { clamp } = THREE.MathUtils, STEP = 1 / 90, CALL = 3;
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _x = new THREE.Vector3(), _z = new THREE.Vector3(), _w = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _n = new THREE.Vector3(), _s = new THREE.Vector3();
// What a strand can't go through, in her rest pose: [bone, x, y, z, radius].
const BODY = [['head', 0, 1.745, -0.012, 0.125], ['chest', 0, 1.42, -0.015, 0.150], ['spine', 0, 1.22, -0.005, 0.165], ['hips', 0, 1.00, -0.005, 0.165]];
/** How thick a strand is, `u` of the way along it. */
const SHAPES = {
  tail: (u) => (u < 0.10 ? 0.55 + 4.5 * u : 1 - 0.18 * u) * (u > 0.8 ? 1 - 0.92 * ((u - 0.8) / 0.2) ** 1.4 : 1),
  plait: (u, i) => (0.80 + 0.28 * (i % 2)) * (1 - 0.35 * u) * (u > 0.94 ? 0.35 : 1),
  lock: (u) => Math.min(1, 0.6 + 3 * u) * (1 - 0.95 * u ** 5),
};

/** One strand's cloth, straight along its own bones. `s`: { at, long, r, shape, color, tip, flat, ties: [[u, colour, size]] }. */
function spin(s, first, joints) {
  const p = [], c = [], j = [], w = [], sides = s.flat ? 6 : 7, rings = s.shape === 'plait' ? Math.round(s.long / 0.032) : joints * 2, root = new THREE.Color(s.color), end = new THREE.Color(s.tip ?? s.color), dark = new THREE.Color(), hold = (u) => { const f = u * joints, k = Math.min(joints - 1, Math.floor(f)); return [first + k, first + k + 1, 1 - (f - k), f - k]; };
  const ring = (i) => { const u = i / rings, k = SHAPES[s.shape ?? 'tail'](u, i) * s.r; return Array.from({ length: sides }, (_, n) => { const a = ((n + 0.5 * (i % 2)) / sides) * Math.PI * 2; return [Math.cos(a) * k * (s.flat ?? 1), -u * s.long, Math.sin(a) * k, u]; }); };
  const tri = (a, b, d, tone) => { for (const v of [a, b, d]) { p.push(v[0], v[1], v[2]); c.push(tone.r, tone.g, tone.b); const h = hold(v[3]); j.push(h[0], h[1], 0, 0); w.push(h[2], h[3], 0, 0); } };
  for (let i = 0; i < rings; i++) { const a = ring(i), b = ring(i + 1); for (let n = 0; n < sides; n++) { const m = (n + 1) % sides, shade = 0.82 + 0.30 * (((n * 7 + i * 5) % 6) / 5); dark.copy(root).lerp(end, clamp(((i / rings) - 0.55) / 0.3, 0, 1)).multiplyScalar(shade); if (i % 2) { tri(a[n], a[m], b[m], dark); tri(a[n], b[m], b[n], dark); } else { tri(a[n], a[m], b[n], dark); tri(a[m], b[m], b[n], dark); } } }
  for (const [u, color, size = 1.25, high = 0.030] of s.ties ?? []) { const g = new THREE.CylinderGeometry(s.r * size, s.r * size, high, s.square ? 4 : 9).toNonIndexed(), q = g.attributes.position; dark.set(color); for (let i = 0; i < q.count; i += 3) tri(...[0, 1, 2].map((k) => [q.getX(i + k) * (s.flat ?? 1), q.getY(i + k) - u * s.long, q.getZ(i + k), u]), dark); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(j, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(w, 4)); g.computeVertexNormals(); return g;
}
/** A lock of her new hair (hair.js), straight along its own bones: stripes from end to end, wide in the middle, and a point. One that holds `still` is made where it lies, on the bone of her head. */
const LEAF = { leaf: (u, b) => Math.min(1, 0.62 + 1.5 * u) * (b ? 1 - (1 - b) * u ** 4 : Math.max(0.03, 1 - u ** 2.6)), comb: (u) => 0.45 + 0.62 * Math.sin(Math.PI * (0.12 + 0.76 * u)), band: () => 1, ball: (u) => Math.sin(Math.PI * clamp(0.06 + 0.90 * u, 0, 1)), plait: (u, b, i) => (i % 2 ? 1.12 : 0.74) * (1 - 0.30 * u) * (u > 0.93 ? 0.42 : 1) };
function grow(s, l) {
  const p = [], c = [], j = [], w = [], still = s.still, plait = s.shape === 'plait', sides = s.shape === 'ball' ? 9 : s.shape === 'band' ? 8 : s.curl ? 6 : 6, rings = plait ? Math.max(6, Math.round(l.long / 0.021)) : s.shape === 'ball' ? 6 : s.shape === 'band' ? 1 : still ? 5 : s.curl ? 52 : Math.round(l.n * 1.4), root = new THREE.Color(s.color), end = new THREE.Color(s.tip ?? s.color), q = new THREE.Color(), up = new THREE.Vector3(), out = new THREE.Vector3(), over = new THREE.Vector3(), v = new THREE.Vector3();
  const ring = (i) => {
    const u = i / rings, k = LEAF[s.shape](u, s.blunt, i) * s.r, pts = [], much = clamp((u - (s.late ?? 0)) * 2.5, 0, 1), bx = (s.bend ?? 0) * Math.sin(u * 7.5 + (s.phase ?? 0)) * much * 0.55, bz = (s.bend ?? 0) * Math.sin(u * 7.5 + 1.2) * much;
    for (let n = 0; n < sides; n++) {
      const a = (n / sides) * Math.PI * 2; let x = Math.cos(a) * k * s.flat, z = Math.sin(a) * k;
      if (s.curl) { const turn = u * s.curl * Math.PI * 2, wide = 0.012 + 0.066 * Math.sin(Math.PI * Math.min(1, 0.06 + 0.94 * u ** 0.85)), h = Math.cos(a) * k * 1.55 * (0.7 + 0.6 * u), d = wide + Math.sin(a) * k * 0.22; pts.push([Math.cos(turn) * d, -u * l.long + h * 0.62, Math.sin(turn) * d, u]); continue; }
      if (plait) x += (i % 4 < 2 ? 1 : -1) * k * 0.20;
      if (still) { l.curve.getPointAt(u, v); l.curve.getTangentAt(u, up); faces([v.x, v.y, v.z], out); over.crossVectors(up, out).normalize(); out.crossVectors(over, up).normalize(); pts.push([v.x + over.x * x + out.x * z, v.y + over.y * x + out.y * z, v.z + over.z * x + out.z * z, u]); } else pts.push([x + bx, -u * l.long, z + bz, u]);
    }
    return pts;
  };
  const tri = (a, b, d) => { for (const t of still ? [a, d, b] : [a, b, d]) { p.push(t[0], t[1], t[2]); c.push(q.r, q.g, q.b); if (still) { j.push(0, 0, 0, 0); w.push(1, 0, 0, 0); } else { const f = clamp(t[3], 0, 1) * l.n, k = Math.min(l.n - 1, Math.floor(f)); j.push(l.first + k, l.first + k + 1, 0, 0); w.push(1 - (f - k), f - k, 0, 0); } } }, from = s.from ?? 0.55;
  const rows = Array.from({ length: rings + 1 }, (_, i) => ring(i));
  for (let i = 0; i < rings; i++) for (let n = 0; n < sides; n++) { const a = rows[i], b = rows[i + 1], m = (n + 1) % sides, u = i / rings; q.copy(root).lerp(end, clamp((u - from) / 0.16, 0, 1)).multiplyScalar(plait ? 0.86 + 0.22 * (Math.floor(i / 2) % 2) : (0.90 + 0.17 * ((n * 5) % 3) / 2) * (0.90 + 0.14 * Math.sin(Math.PI * u))); if (s.curl && Math.sin(((n + 0.5) / sides) * Math.PI * 2) < 0) q.multiplyScalar(0.72); tri(a[n], a[m], b[m]); tri(a[n], b[m], b[n]); }
  for (const [u, color, size = 1.1] of s.ties ?? []) { q.set(color); const g = new THREE.CylinderGeometry(s.r * size, s.r * size, 0.028, 9).toNonIndexed(), at = g.attributes.position, from = Math.round(u * l.n) / l.n; for (let i = 0; i < at.count; i += 3) tri(...[0, 1, 2].map((k) => [at.getX(i + k), at.getY(i + k) - from * l.long, at.getZ(i + k), from])); }
  return stitch(p, c, j, w);
}
const stitch = (p, c, j, w) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(j, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(w, 4)); g.computeVertexNormals(); return g; };
/** How hard each point of a lock is held where it was put (the spring's own turns a second, times 2 pi): what lies on her skull hardly moves, and the further down it hangs the more it goes its own way. */
const grip = (s, u) => { const free = clamp((u - s.skull) / Math.max(0.05, 1 - s.skull), 0, 1), end = 34 * (1 - s.loose) ** 1.6 + 5.5; return u <= s.skull ? 75 : end + (46 - end) * Math.exp(-free * (2.2 + 5 * s.loose)); };
const HOOD = ['chest', 0, 1.475, -0.085, 0.150], KEEN = 7, JOLT = [0.42, 0.34]; // how much of a jolt of hers gets to her hair, level and up and down: all of it looks like a mop in a storm
/** The machine that looks after her: a white box with a light in it and two small arms. */
function robot() {
  const put = (g, color) => { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.deleteAttribute('uv'); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.computeVertexNormals(); return g; }, box = (w, h, d, x, y, z, c) => put(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c);
  return mergeGeometries([box(0.17, 0.115, 0.15, 0, 0, 0, '#dfdcd2'), box(0.176, 0.020, 0.156, 0, 0.012, 0, '#4a4846'), box(0.10, 0.030, 0.10, 0, 0.070, 0, '#c2beb2'), put(new THREE.CylinderGeometry(0.030, 0.030, 0.016, 10).rotateX(Math.PI / 2).translate(0, -0.020, 0.078), '#2a2a2e'), put(new THREE.CylinderGeometry(0.016, 0.016, 0.020, 10).rotateX(Math.PI / 2).translate(0, -0.020, 0.082), '#ffd27a'),
    ...[-1, 1].flatMap((s) => [box(0.014, 0.080, 0.016, s * 0.070, -0.090, 0.02, '#8f8b80'), box(0.012, 0.012, 0.055, s * 0.070, -0.128, 0.040, '#c2beb2')])]);
}

/** Once round her and up, when an outfit is that sort of outfit: stars and ribbons of light, gone in a moment. */
const TWIRL = 1.7, STARS = 64, HUES = ['#ffe27a', '#ffffff', '#f7a9cf', '#8fd0ff'];
class Twirl {
  constructor(at, size) {
    const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const k = i % 2 ? 0.32 : 1; s[i ? 'lineTo' : 'moveTo'](Math.sin(i * 0.7854) * k, Math.cos(i * 0.7854) * k); } this.t = 0; this.size = size;
    const m = this.mesh = new THREE.InstancedMesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), STARS); m.name = 'LOOSE_twirl'; m.frustumCulled = false; for (let i = 0; i < STARS; i++) m.setColorAt(i, new THREE.Color(HUES[i % 4]).multiplyScalar(1.5)); at.add(m); this.o = new THREE.Object3D();
  }
  /** False when it is over. `at`: her feet. */
  update(dt, at, calm) {
    this.t += dt; const { o, mesh, size } = this, u = this.t / TWIRL; if (u >= 1 || calm) { this.remove(); return false; }
    for (let i = 0; i < STARS; i++) { const v = i / STARS, own = clamp((u - v * 0.45) / 0.55, 0, 1), a = v * 14 + own * 5 + (i % 2) * Math.PI, r = (0.52 - 0.22 * own + 0.05 * (i % 3)) * size; o.position.set(at.x + Math.sin(a) * r, at.y + (v * 1.5 + own * 0.55) * size, at.z + Math.cos(a) * r); o.rotation.set(0, a, own * 6); o.scale.setScalar(Math.max(1e-4, (0.020 + 0.018 * (i % 3)) * size * Math.sin(own * Math.PI))); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }
    mesh.instanceMatrix.needsUpdate = true; return true;
  }
  remove() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.mesh.dispose(); }
}

export class Loose {
  /** `whole`: the outfit; `skin`: any skinned mesh of hers, for the bones; `material`: what hair is made of; `fresh`: she has just changed into it. */
  constructor(whole, skin, material, fresh = false) {
    this.whole = whole; this.skin = skin; const { bones, boneInverses } = skin.skeleton; this.strands = []; this.fresh = true; this.t = 0; this.left = 0; this.lit = 0; this.show = fresh && !!whole.sparkles; this.at = new THREE.Vector3();
    /** From her rest pose to a bone's own space, so that anything can be tied to any bone. */
    const own = (name) => { const n = bones.findIndex((b) => b.name === name); return { bone: bones[n], to: boneInverses[n].clone().multiply(skin.bindMatrix).multiply(name === 'head' && whole.fits ? FIT : new THREE.Matrix4()).multiply(name === 'head' && whole.lift ? new THREE.Matrix4().makeTranslation(0, whole.lift, 0) : new THREE.Matrix4()) }; }, seen = {}; this.rest = (name) => seen[name] ??= own(name);
    this.spheres = (whole.locks && whole.back === 'hood' ? [...BODY, HOOD] : BODY).map(([b, x, y, z, r]) => { const { bone, to } = this.rest(b); return { bone, r: whole.fits && b !== 'head' ? r * 0.68 : r, at: new THREE.Vector3(x, y, z).applyMatrix4(to), now: new THREE.Vector3() }; });
    const list = whole.mane ?? [], geos = [], inverses = []; this.bones = [];
    if (whole.locks) this.plant(whole, geos, inverses); else for (const s of list) {
      const n = s.joints ?? 6, first = this.bones.length, { bone, to } = this.rest('head'), size = s.long / n; geos.push(spin(s, first, n));
      for (let i = 0; i <= n; i++) { this.bones.push(new THREE.Bone()); inverses.push(new THREE.Matrix4().makeTranslation(0, (i / n) * s.long, 0)); }
      this.strands.push({ s, first, n, size, bone, root: new THREE.Vector3(...s.at).applyMatrix4(to), way: new THREE.Vector3(...(s.way ?? [0, -1, -0.2])).normalize().transformDirection(to), p: Array.from({ length: n + 1 }, () => new THREE.Vector3()), o: Array.from({ length: n + 1 }, () => new THREE.Vector3()) });
    }
    if (geos.length) {
      const m = this.mesh = new THREE.SkinnedMesh(mergeGeometries(geos), material); m.name = 'LOOSE_hair'; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; for (const b of this.bones) { b.matrixAutoUpdate = false; b.updateMatrixWorld = () => {}; }
      m.position.copy(skin.position); m.quaternion.copy(skin.quaternion); m.scale.copy(skin.scale); m.bind(new THREE.Skeleton(this.bones, inverses), new THREE.Matrix4()); skin.parent.add(m); outline(m);
    }
    if (whole.friend) { const m = this.friend = new THREE.Mesh(robot(), material); m.name = 'LOOSE_friend'; m.castShadow = true; m.frustumCulled = false; skin.parent.add(m); outline(m); this.near = { bone: this.rest('chest').bone, at: new THREE.Vector3(...whole.friend).applyMatrix4(this.rest('chest').to) }; }
    if (whole.lights) { const { bone, to } = this.rest('head'); this.bulbs = whole.lights.map((l) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(l.r ?? 0.020, 2), new THREE.MeshBasicMaterial({ color: l.color })); m.name = 'LOOSE_light'; to.clone().multiply(new THREE.Matrix4().makeTranslation(...l.at)).decompose(m.position, m.quaternion, m.scale); m.userData.size = m.scale.x; m.userData.dim = new THREE.Color(l.color); bone.add(m); return m; }); }
  }
  /** Her new hair: a cap on the bone of her head, and every lock along its own bones, each with the place it goes back to. */
  plant(whole, geos, inverses) {
    const { bone, to } = this.rest('head'), much = whole.fits ? FIT.elements[0] : 1; this.much = much; this.head = { bone, to }; this.bones.push(new THREE.Bone()); inverses.push(new THREE.Matrix4());
    { const { p, c } = cap(whole.cap), n = p.length / 3; geos.push(stitch(p, c, new Array(n * 4).fill(0), Array.from({ length: n * 4 }, (_, i) => (i % 4 ? 0 : 1)))); }
    const over = whole.fits ? FIT.clone() : new THREE.Matrix4(); if (whole.lift) over.multiply(_m.makeTranslation(0, whole.lift, 0)); // from where a lock was drawn to where that is on her
    for (const s of whole.locks) {
      const curve = new THREE.CatmullRomCurve3(s.path.map((v) => new THREE.Vector3(...v)), false, 'centripetal'), long = curve.getLength(); if (s.still) { geos.push(grow(s, { curve, long })); continue; }
      const n = s.joints, first = this.bones.length, pts = curve.getSpacedPoints(n); for (let i = 0; i <= n; i++) { this.bones.push(new THREE.Bone()); inverses.push(new THREE.Matrix4().makeTranslation(0, (i / n) * long, 0)); }
      const l = { s, first, n, size: long * much / n, bone, root: pts[0].clone().applyMatrix4(to), home: pts.map((v) => v.clone().applyMatrix4(to)), face: pts.map((v) => faces([v.x, v.y, v.z]).transformDirection(to)), pull: pts.map((_, i) => grip(s, i / n)), t: pts.map(() => new THREE.Vector3()), was: pts.map(() => new THREE.Vector3()), p: pts.map(() => new THREE.Vector3()), o: pts.map(() => new THREE.Vector3()), v: pts.map(() => new THREE.Vector3()) };
      l.keep = this.spheres.map((b, k) => { const mid = _a.set(...(k < BODY.length ? BODY[k] : HOOD).slice(1, 4)); if (k === 0) mid.applyMatrix4(over); return pts.map((v) => Math.min(b.r + s.r * 0.6, _b.copy(v).applyMatrix4(over).distanceTo(mid) * 0.985)); }); // no nearer than it would go, or than it was put
      geos.push(grow(s, { first, n, long })); this.strands.push(l);
    }
  }
  /** A step of the new hair, `h` seconds of it: each point is a mass on a spring to its own place, in moving air, tied to the next one. `o` is where it was, `v` how fast it goes. */
  spring(h, size, calm, beat, u, part) {
    const wind = WIND.value, { x: vx, y: vy, z: vz } = this.fly, jolt = this.jolt, drag = calm ? 1.8 : 2.8, gust = calm ? 0 : 1; this.gust = ((this.gust ?? 0) + h) % 628.3185; _n.setFromMatrixColumn(this.head.now, 1).normalize();
    this.strands.forEach((l, k) => {
      const { p, o, v, n } = l, seg = l.size * size; p[0].lerpVectors(l.was[0], l.t[0], u); _c.copy(this.went).multiplyScalar(part); for (let i = 1; i <= n; i++) p[i].add(_c); // it goes where she goes; what is left is how it moves about her
      for (let i = 1; i <= n; i++) {
        _x.lerpVectors(l.was[i], l.t[i], u); _z.subVectors(l.t[i], l.was[i]).multiplyScalar(part / h); const w = Math.min(l.pull[i], 0.55 / h), own = Math.min(1, w / 20), damp = 2 * w * (w > 60 ? 0.7 : 0.17), kick = beat * (i % 2 ? 60 : 30) * size * (1 - own);
        _w.copy(v[i]); o[i].copy(p[i]); const ax = wind.x * 1.2 - _w.x - vx, ay = -_w.y - vy, az = wind.z * 1.2 - _w.z - vz, fast = Math.hypot(ax, ay, az), soft = drag * KEEN * (1 - Math.exp(-fast / KEEN)) / (fast || 1), f = Math.sin(this.gust * 9 + i * 0.9 + k * 1.7) * gust * Math.min(1, fast / 9) * (1.15 - own), g = 16 * size;
        _w.x += (-jolt.x + w * w * (_x.x - p[i].x) + damp * (_z.x - vx - _w.x) + soft * ax + 9 * f + g * own * _n.x) * h; _w.y += (-jolt.y + w * w * (_x.y - p[i].y) + damp * (_z.y - vy - _w.y) + soft * ay + 6 * f - g * (1 - own * _n.y) + kick) * h; _w.z += (-jolt.z + w * w * (_x.z - p[i].z) + damp * (_z.z - vz - _w.z) + soft * az + g * own * _n.z) * h; p[i].addScaledVector(_w.clampLength(0, 80), h);
      }
      for (let r = 0; r < 3; r++) {
        for (let i = 1; i <= n; i++) { _x.subVectors(p[i], p[i - 1]); const d = _x.length() || 1e-6, off = (d - seg) / d; if (i === 1) p[i].addScaledVector(_x, -off); else { p[i].addScaledVector(_x, -0.5 * off); p[i - 1].addScaledVector(_x, 0.5 * off); } }
        p[0].lerpVectors(l.was[0], l.t[0], u); for (let b = 0; b < this.spheres.length; b++) { const s = this.spheres[b], keep = l.keep[b]; for (let i = 1; i <= n; i++) { const R = keep[i] * size; _x.subVectors(p[i], s.now); const d = _x.lengthSq(); if (d < R * R && d > 1e-12) p[i].addScaledVector(_x, R / Math.sqrt(d) - 1); } }
      }
      for (let i = 1; i <= n; i++) { _x.subVectors(p[i], p[i - 1]); p[i].copy(p[i - 1]).addScaledVector(_x, seg / (_x.length() || 1)); v[i].subVectors(p[i], o[i]).divideScalar(h); }
    });
  }
  /** Where every point would be if her hair were stiff; then what it does instead. */
  bounce(dt, size, calm, beat) {
    const now = this.head.now ??= new THREE.Matrix4(), { strands } = this; for (const l of strands) for (let i = 0; i <= l.n; i++) l.t[i].copy(l.home[i]).applyMatrix4(this.head.bone.matrixWorld); now.multiplyMatrices(this.head.bone.matrixWorld, this.head.to);
    if (this.fresh) { for (const l of strands) for (let i = 0; i <= l.n; i++) { l.p[i].copy(l.t[i]); l.was[i].copy(l.t[i]); l.v[i].set(0, 0, 0); } this.fresh = false; this.nod = null; }
    const went = this.went ??= new THREE.Vector3(), fly = this.fly ??= new THREE.Vector3(), jolt = this.jolt ??= new THREE.Vector3(); // how far her head has come, how fast, and how suddenly
    if (dt > 0) { _a.setFromMatrixPosition(this.head.bone.matrixWorld); went.set(0, 0, 0); if (this.nod) { went.subVectors(_a, this.nod); _b.copy(went).divideScalar(dt); _c.subVectors(_b, fly).divideScalar(dt); _c.x *= JOLT[0]; _c.y *= JOLT[1]; _c.z *= JOLT[0]; jolt.lerp(_c.clampLength(0, 34 * size), 1 - Math.exp(-28 * dt)); fly.copy(_b); } else { this.nod = new THREE.Vector3(); fly.set(0, 0, 0); jolt.set(0, 0, 0); } this.nod.copy(_a); }
    const steps = dt > 0 ? clamp(Math.ceil(dt / STEP - 0.2), 2, 5) : 0; for (let k = 0; k < steps; k++) this.spring(dt / steps, size, calm, beat, (k + 1) / steps, 1 / steps);
    this.bones[0].matrixWorld.copy(now); const much = _s.setScalar(size * this.much);
    for (const l of strands) {
      const { p, n } = l, slip = steps ? _n.set(0, 0, 0) : _n.subVectors(l.t[0], p[0]); // when time stands still it goes along as it is
      for (let i = 0; i <= n; i++) { _z.copy(l.face[i]).transformDirection(this.head.bone.matrixWorld); _b.subVectors(p[Math.max(0, i - 1)], p[Math.min(n, i + 1)]).normalize(); _x.crossVectors(_b, _z); if (_x.lengthSq() < 1e-4) _x.set(1, 0, 0); _x.normalize(); _w.crossVectors(_x, _b).normalize(); this.bones[l.first + i].matrixWorld.makeBasis(_x, _b, _w).scale(much).setPosition(_a.copy(p[i]).add(slip)); }
      if (steps) for (let i = 0; i <= n; i++) l.was[i].copy(l.t[i]);
    }
  }
  /** A sign that comes and goes: a butterfly of light in front of her face, or a bubble all round her. */
  flash() {
    const kind = this.whole.flare; if (!kind || !this.seen()) return; this.glow = 1; if (this.sign) return; const { bone, to } = this.rest(kind === 'bubble' ? 'spine' : 'head'), wing = new THREE.Shape(); wing.moveTo(0, -0.01); wing.bezierCurveTo(0.03, 0.10, 0.12, 0.15, 0.17, 0.12); wing.bezierCurveTo(0.17, 0.05, 0.12, 0.01, 0.07, 0); wing.bezierCurveTo(0.13, -0.02, 0.12, -0.10, 0.08, -0.11); wing.bezierCurveTo(0.04, -0.10, 0.01, -0.05, 0, -0.01);
    const shape = kind === 'bubble' ? new THREE.SphereGeometry(1, 28, 18).scale(0.66, 1.0, 0.66).translate(0, 0.92, 0) : mergeGeometries([-1, 1].flatMap((s) => [1, 0.7].map((k) => { const p = wing.getPoints(10).map((v) => new THREE.Vector2(v.x * s * k + s * 0.012, v.y * k)), n = p.length, g = new THREE.BufferGeometry(), at = []; for (let i = 0; i < n - 1; i++) { const a = p[i], b = p[i + 1], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, x = (-(b.y - a.y) / l) * 0.0045, y = ((b.x - a.x) / l) * 0.0045; for (const [u, v] of [[a.x - x, a.y - y], [b.x - x, b.y - y], [b.x + x, b.y + y], [a.x - x, a.y - y], [b.x + x, b.y + y], [a.x + x, a.y + y]]) at.push(u, v, 0); } return g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); }))).scale(1.5, 1.5, 1).translate(0, 1.74, 0.20);
    const m = this.sign = new THREE.Mesh(shape, kind === 'bubble' ? new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 } }, vertexShader: 'varying float e; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); e = 1.0 - abs(dot(normalize(normalMatrix * normal), normalize(-p.xyz))); gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform float k; varying float e; void main() { gl_FragColor = vec4(0.55, 0.88, 1.0, k * (0.05 + 0.75 * e * e * e)); }' }) : new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff5fc8').multiplyScalar(1.7), transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    m.name = 'LOOSE_sign'; m.frustumCulled = false; m.renderOrder = 4; to.clone().decompose(m.position, m.quaternion, m.scale); m.userData.size = m.scale.x; bone.add(m);
  }
  /** The outfit has just been put on. */
  twirl() { let top = this.skin; while (top.parent) top = top.parent; this.stars = new Twirl(top, this.size); }
  /** How big she is here: she isn't the same size everywhere. */
  get size() { return this.scale ??= _a.setFromMatrixColumn(_m.multiplyMatrices(this.skin.matrixWorld, this.skin.bindMatrix), 1).length() || 1; }
  seen() { for (let o = this.skin.parent; o; o = o.parent) if (!o.visible) return false; return true; }

  /** `beat`: 0 to 1, how much the music kicks just now; `calm`: hardly any wind. */
  update(dt, { air = false, calm = false, beat = 0 } = {}) {
    if (!this.seen()) { this.fresh = true; return; } this.t = (this.t + dt) % 1000;
    this.spheres[0].bone.updateWorldMatrix(true, false); this.skin.updateWorldMatrix(true, false);
    if (this.bulbs) { this.lit += ((air ? 1 : 0.18 + 0.12 * Math.sin(this.t * 2)) - this.lit) * (1 - Math.exp(-6 * dt)); for (const b of this.bulbs) { b.material.color.copy(b.userData.dim).multiplyScalar(0.55 + 1.5 * this.lit); b.scale.setScalar(b.userData.size * (1 + 0.35 * this.lit)); } }
    if (this.show && !this.stars) { this.show = false; this.twirl(); } if (this.stars && !this.stars.update(dt, _b.set(0, 0, 0).applyMatrix4(_m.multiplyMatrices(this.skin.matrixWorld, this.skin.bindMatrix)), calm)) this.stars = null;
    if (this.sign) { this.glow = Math.max(0, this.glow - dt / 0.8); const { sign, glow } = this, k = glow * glow * (3 - 2 * glow); sign.visible = glow > 0; if (sign.material.uniforms) sign.material.uniforms.k.value = k; else sign.material.opacity = k; }
    if (this.friend) this.follow(dt, calm); if (!this.mesh) return; if (!this.whole.bops) beat = 0;
    for (const s of this.spheres) s.now.copy(s.at).applyMatrix4(s.bone.matrixWorld);
    const size = this.size, head = this.strands[0], now = _a.copy(head.root).applyMatrix4(head.bone.matrixWorld); if (this.fresh || now.distanceTo(this.at) > 3 || !(dt < 0.5)) { this.fresh = true; } this.at.copy(now);
    if (this.head) { this.bounce(dt, size, calm, beat); return; }
    if (this.fresh) { for (const l of this.strands) { _a.copy(l.root).applyMatrix4(l.bone.matrixWorld); _b.copy(l.way).transformDirection(l.bone.matrixWorld); for (let i = 0; i <= l.n; i++) { l.p[i].copy(_a).addScaledVector(_b, i * l.size * size); l.o[i].copy(l.p[i]); } } this.left = 0; this.fresh = false; }
    this.left = Math.min(this.left + dt, CALL * STEP * 2); let steps = 0;
    if (dt > 0) { const from = this.from ??= this.strands.map((l) => l.p[0].clone()); steps = Math.floor(this.left / STEP); for (let k = 0; k < steps; k++) this.step(size, calm, beat, (k + 1) / steps, from); this.left -= steps * STEP; if (steps) this.strands.forEach((l, i) => from[i].copy(l.p[0])); else this.strands.forEach((l) => l.p[0].copy(l.root).applyMatrix4(l.bone.matrixWorld)); }
    this.lay(size);
  }
  /** Gravity, air standing in its way, and never longer than it is. The air is what makes it trail: a point gives up its speed to the air round it. */
  step(size, calm, beat, u, from) {
    const drag = calm ? 1.6 : 2.6, wind = WIND.value, gust = calm ? 0 : 1; this.gust = (this.gust ?? 0) + STEP;
    this.strands.forEach((l, k) => {
      const { p, o, n } = l, long = l.size * size; o[0].copy(p[0]); p[0].copy(_a.copy(l.root).applyMatrix4(l.bone.matrixWorld)).lerpVectors(from[k], _a, u);
      for (let i = 1; i <= n; i++) {
        _w.subVectors(p[i], o[i]).divideScalar(STEP); o[i].copy(p[i]); const f = Math.sin(this.gust * 9 + i * 0.9 + k * 1.7) * gust * Math.min(1, _w.length() / 9); // it ripples, the more the faster she goes
        _w.x += (drag * (wind.x * 1.2 - _w.x) + 9 * f) * STEP; _w.z += drag * (wind.z * 1.2 - _w.z) * STEP; _w.y += (-16 * size - drag * 0.7 * _w.y + 6 * f + beat * (i % 2 ? 70 : 38) * size) * STEP; p[i].addScaledVector(_w.clampLength(0, 60), STEP);
      }
      // the first of it stands off her head the way it was tied; after that it only hangs
      if (l.s.firm !== 0) { _b.copy(l.way).transformDirection(l.bone.matrixWorld); p[1].lerp(_x.copy(p[0]).addScaledVector(_b, long), l.s.firm ?? 0.35); }
      for (let r = 0; r < 4; r++) {
        for (let i = 1; i <= n; i++) { _x.subVectors(p[i], p[i - 1]); const d = _x.length() || 1e-6, off = (d - long) / d; if (i === 1) p[i].addScaledVector(_x, -off); else { p[i].addScaledVector(_x, -0.5 * off); p[i - 1].addScaledVector(_x, 0.5 * off); } }
        for (let i = 1; i <= n; i++) for (const s of this.spheres) { const R = (s.r + l.s.r * 0.7) * size; _x.subVectors(p[i], s.now); const d = _x.length(); if (d < R && d > 1e-6 && !(i === 1 && s === this.spheres[0])) p[i].addScaledVector(_x, (R - d) / d); }
      }
      for (let i = 1; i <= n; i++) { _x.subVectors(p[i], p[i - 1]); p[i].copy(p[i - 1]).addScaledVector(_x, long / (_x.length() || 1)); } // and it doesn't stretch at all
    });
  }
  /** The bones along the points: every one looks down its strand, and is turned the way her head is. */
  lay(size) {
    for (const l of this.strands) {
      _z.set(0, 0, 1).transformDirection(_m.multiplyMatrices(l.bone.matrixWorld, this.rest('head').to));
      for (let i = 0; i <= l.n; i++) { const a = l.p[Math.max(0, i - 1)], b = l.p[Math.min(l.n, i + 1)]; _b.subVectors(a, b).normalize(); _x.crossVectors(_b, _z); if (_x.lengthSq() < 1e-4) _x.set(1, 0, 0); _x.normalize(); _w.crossVectors(_x, _b).normalize(); this.bones[l.first + i].matrixWorld.makeBasis(_x, _b, _w).scale(_a.setScalar(size)).setPosition(l.p[i]); }
    }
  }
  /** Beside her shoulder, a little late, and never quite still. */
  follow(dt, calm) {
    const m = this.friend, up = m.parent; _a.copy(this.near.at).applyMatrix4(this.near.bone.matrixWorld); _a.y += (calm ? 0.01 : 0.045) * Math.sin(this.t * 2.1) * this.size; this.spot ??= _a.clone(); if (this.spot.distanceTo(_a) > 4) this.spot.copy(_a); this.spot.lerp(_a, 1 - Math.exp(-11 * dt)); if (this.spot.distanceTo(_a) > 0.55 * this.size) this.spot.sub(_a).setLength(0.55 * this.size).add(_a);
    up.getWorldQuaternion(_q).invert(); _z.set(0, 0, 1).transformDirection(_m.multiplyMatrices(this.near.bone.matrixWorld, this.rest('chest').to)); m.position.copy(up.worldToLocal(_b.copy(this.spot))); m.quaternion.setFromAxisAngle(_x.set(0, 1, 0), Math.atan2(_z.x, _z.z)).premultiply(_q); m.scale.setScalar(this.size / up.getWorldScale(_w).x);
  }
  remove() { this.stars?.remove(); if (this.sign) { this.sign.removeFromParent(); this.sign.geometry.dispose(); this.sign.material.dispose(); } for (const m of [this.mesh, this.friend]) if (m) { erase(m); m.removeFromParent(); m.geometry.dispose(); m.skeleton?.dispose(); } for (const b of this.bulbs ?? []) { b.removeFromParent(); b.geometry.dispose(); b.material.dispose(); } }
}
