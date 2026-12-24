import * as THREE from 'three';

/** Optimized for a phone (Scene.setLite): 1 or 0, read by the shaders of the snow and the peaks as well. */
export const LITE = { value: 0 };
const SMALL = 0.0055, OFTEN = 12, JUMP = 12;       // how big something must look to be worth drawing (its radius by how far off it is); pictures between two looks round; m at once that make it look again
const MANY = 6000, ROUND = 26, TURN = Math.cos(0.09), SPARE = 0.2; // triangles from which a lot of the same is gone through one by one; m round her within which each of it stays, for its shadow; how far she turns, and how wide past the picture, rad
const HEAVY = 20000;                               // triangles of many small things that may still throw shadows
const LEVELS = [0.055, 0.15, 0.4, 1.1], PIXEL = 0.0032; // m: how coarse something is drawn; and how far off (times its distance) that is no longer seen
const BUDGET = 3; let spent = 0;                   // ms of making things coarser in one picture; and how many so far
const WHOLE = 3000, BUSY = 400;                    // triangles from which one thing is cut up; how many of something that moves are gone through every picture
const _p = new THREE.Vector3(), _m = new THREE.Matrix4(), _s = new THREE.Vector3(), _d = new THREE.Vector3();

/** The grid lines `keep` leaves in, of a mesh that is `list.length` lines each way. Always the first and the last. */
export const thinned = (list, keep) => list.map((_, i) => i).filter((i) => i === 0 || i === list.length - 1 || keep(list[i], i));
/** The triangles of a grid of `cols` by however many rows, through these lines of it only. */
export function gridIndex(xs, zs, cols) {
  const out = []; for (let j = 1; j < zs.length; j++) for (let i = 1; i < xs.length; i++) { const d = zs[j] * cols + xs[i], c = zs[j] * cols + xs[i - 1], b = zs[j - 1] * cols + xs[i], a = zs[j - 1] * cols + xs[i - 1]; out.push(a, c, b, b, c, d); } return out;
}

const sharing = (g, index) => { const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); if (index) o.setIndex(index); o.boundingSphere = g.boundingSphere; return o; }; // never dispose of one: its numbers belong to the other
const corners = (g) => g.index ? g.index.array : Uint32Array.from({ length: g.attributes.position.count }, (_, i) => i);
/** The same triangles, `size` coarse: points closer together than that become one, and what is left without a surface goes. It uses the points there are. */
export function coarser(g, index, size) {
  const p = g.attributes.position, n = g.attributes.normal, spot = new Float64Array(p.count).fill(-1), as = new Uint32Array(p.count), first = new Map(), out = [], L = 65536;
  const at = (i) => { if (spot[i] >= 0) return; const k = ((Math.round(p.getX(i) / size) + 32768) * L + Math.round(p.getY(i) / size) + 32768) * L + Math.round(p.getZ(i) / size) + 32768, f = k * 27 + (n ? (Math.round(n.getX(i)) + 1) * 9 + (Math.round(n.getY(i)) + 1) * 3 + Math.round(n.getZ(i)) + 1 : 0); spot[i] = k; const o = first.get(f); if (o === undefined) first.set(f, as[i] = i); else as[i] = o; };
  for (let t = 0; t < index.length; t += 3) { const a = index[t], b = index[t + 1], c = index[t + 2]; at(a); at(b); at(c); if (spot[a] !== spot[b] && spot[b] !== spot[c] && spot[a] !== spot[c]) out.push(as[a], as[b], as[c]); }
  return new Uint32Array(out);
}
const level = (d) => { let n = 0; while (n < LEVELS.length && LEVELS[n] < PIXEL * d) n++; return n; };

/** In the place of a lot of the same thing: only those of it that can be seen from here, each as fine as can be seen. The thing itself is left as it is, with all its numbers. */
const _known = new WeakMap();
class Some {
  constructor(o, k, group) {
    this.of = o; this.k = k; this.version = -1; this.tiers = []; o.geometry.boundingSphere ?? o.geometry.computeBoundingSphere(); const n = (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3;
    let all = _known.get(o.geometry); if (!all) { all = [o.geometry]; let was = n * 3; const one = most(o), full = n >= 60 && !o.material.transparent && !o.material.alphaTest ? corners(o.geometry) : null; if (full) for (const l of LEVELS) { const c = coarser(o.geometry, full, l / one), less = c.length && c.length < was * 0.8; if (less) was = c.length; all.push(less ? sharing(o.geometry, new THREE.BufferAttribute(c, 1)) : all.at(-1)); } _known.set(o.geometry, all); }
    this.by = all.map((g, i) => { const near = i < 2 && o.castShadow, was = this.tiers.find((m) => m.geometry === g && m.near === near); if (was) return was; const m = new THREE.InstancedMesh(g, o.material, o.instanceMatrix.count); m.frustumCulled = false; m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false; m.customDepthMaterial = o.customDepthMaterial; m.renderOrder = o.renderOrder; m.receiveShadow = o.receiveShadow; if (o.instanceColor) m.instanceColor = o.instanceColor.clone(); group.add(m); m.near = near; this.tiers.push(m); return m; }); o.layers.disable(0);
  }
  get mesh() { return this.tiers[0]; }
  look(on) { for (const m of this.tiers) m.visible = on && m.count > 0; return on; }
  pick(at, way, wide) {
    const { of: o } = this; this.version = o.instanceMatrix.version; const by = o.matrixWorld.getMaxScaleOnAxis(), ball = o.geometry.boundingSphere;
    for (const m of this.tiers) { m.count = 0; m.material = o.material; m.castShadow = o.castShadow && m.near; m.matrixWorld.copy(o.matrixWorld); m.matrix.copy(o.matrixWorld); }
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, _m); _d.copy(ball.center).applyMatrix4(_m).applyMatrix4(o.matrixWorld).sub(at); const d = _d.length(), r = ball.radius * _m.getMaxScaleOnAxis() * by;
      if (!r || (d > ROUND + r && (r < SMALL * d || _d.dot(way) < wide * d - r))) continue;
      const m = this.by[Math.min(this.by.length - 1, level(Math.max(0, d - r)))], n = m.count++;
      m.setMatrixAt(n, _m); if (o.instanceColor) for (let c = 0; c < 3; c++) m.instanceColor.array[n * 3 + c] = o.instanceColor.array[i * 3 + c];
    }
    for (const m of this.tiers) if ((m.visible = m.count > 0)) { m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, m.count * 16); m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
  end() { this.of.layers.enable(0); for (const m of this.tiers) { m.removeFromParent(); m.dispose(); } }
}
const most = (o) => { let s = 0; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, _m); s = Math.max(s, _m.getMaxScaleOnAxis()); } return s || 1; };

/** Triangles put in order by where they are: `parts` of [from, how many, middle, how wide], and all their corners. `polar`: rings and slices round the middle, for what goes along with her. */
export function parted(g, index, size, polar = false) {
  const p = g.attributes.position, n = index.length / 3, bin = new Map(), which = new Uint32Array(n);
  for (let t = 0; t < n; t++) {
    const a = index[3 * t], b = index[3 * t + 1], c = index[3 * t + 2], x = (p.getX(a) + p.getX(b) + p.getX(c)) / 3, y = (p.getY(a) + p.getY(b) + p.getY(c)) / 3, z = (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3;
    const key = polar ? Math.floor(Math.log2(1 + Math.hypot(x, z) / 8)) * 16 + Math.floor((Math.atan2(z, x) / (2 * Math.PI) + 0.5) * 15.999) : ((Math.floor(x / size) + 512) * 1024 + Math.floor(y / size) + 512) * 1024 + Math.floor(z / size) + 512; let o = bin.get(key); if (!o) bin.set(key, o = { n: 0, id: bin.size }); o.n++; which[t] = o.id;
  }
  const parts = [], next = []; let from = 0; for (const o of bin.values()) { next.push(from); parts.push({ from, count: o.n * 3, lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity] }); from += o.n * 3; }
  const out = new Uint32Array(index.length); for (let t = 0; t < n; t++) { const q = parts[which[t]]; for (let k = 0; k < 3; k++) { const i = index[3 * t + k]; out[next[which[t]]++] = i; for (let j = 0; j < 3; j++) { const v = p.getComponent(i, j); if (v < q.lo[j]) q.lo[j] = v; if (v > q.hi[j]) q.hi[j] = v; } } }
  for (const q of parts) { q.mid = new THREE.Vector3().fromArray(q.lo.map((v, j) => (v + q.hi[j]) / 2)); q.r = Math.hypot(...q.lo.map((v, j) => q.hi[j] - v)) / 2; } return { parts, index: out };
}

/** In the place of one big thing, a house with all that is in it: the parts of it that can be seen, each as fine as can be seen from here. */
class Cut {
  constructor(o, group) {
    this.of = o; const g = o.geometry; let k = _known.get(g);
    if (!k) { const { parts, index } = parted(g, corners(g), Math.max(4, g.boundingSphere.radius / 6)); k = { size: index.length, scale: o.matrixWorld.getMaxScaleOnAxis(), parts: parts.map((q) => ({ ...q, at: [index.subarray(q.from, q.from + q.count)] })) }; _known.set(g, k); }
    this.cut = k; this.index = new THREE.BufferAttribute(new Uint32Array(k.size), 1); this.index.setUsage(THREE.DynamicDrawUsage); this.first = g.attributes.position.version;
    const m = this.mesh = new THREE.Mesh(sharing(g, this.index), o.material); m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false; m.customDepthMaterial = o.customDepthMaterial; m.renderOrder = o.renderOrder; m.name = o.name; group.add(m); o.layers.disable(0); this.was = '';
  }
  get same() { return this.of.geometry.attributes.position.version === this.first && this.of.geometry.attributes.position === this.mesh.geometry.attributes.position; }
  look(on) { this.mesh.visible = on && this.n > 0; if (on) { const { of: o, mesh: m } = this; m.material = o.material; m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; this.moved = !m.matrixWorld.equals(o.matrixWorld); if (this.moved) m.matrix.copy(m.matrixWorld.copy(o.matrixWorld)); } return on; }
  pick(at, way, wide) {
    const { parts, scale } = this.cut, w = this.of.matrixWorld, by = w.getMaxScaleOnAxis(), pick = parts.map((q) => { _d.copy(q.mid).applyMatrix4(w).sub(at); const d = _d.length(), r = q.r * by; return d > ROUND + r && (r < SMALL * d || _d.dot(way) < wide * d - r) ? -1 : level(Math.max(0, d - r)); }), now = pick.join(); if (now === this.was) return; this.was = now; this.late = false;
    let n = 0; pick.forEach((l, i) => { if (l < 0) return; const { at: of } = parts[i]; if (!of[l]) { if (spent < BUDGET) { const t = performance.now(); of[l] = coarser(this.of.geometry, of[0], LEVELS[l - 1] / scale); spent += performance.now() - t; } else { this.late = true; while (!of[l]) l--; } } this.index.array.set(of[l], n); n += of[l].length; }); if (this.late) this.was = ''; this.n = n; this.mesh.visible = n > 0; this.mesh.geometry.setDrawRange(0, n); this.index.clearUpdateRanges(); this.index.addUpdateRange(0, n); this.index.needsUpdate = true;
  }
  end() { this.of.layers.enable(0); this.mesh.removeFromParent(); }
}

/** A sheet of snow, whose height only the graphics card knows: the slices of it that lie ahead. `mesh.userData.sheet`: { round: it goes along with her, at: how far it has been moved, x and z }. */
class Sheet {
  constructor(o) { this.of = o; }
  pick(at, yaw, half) {
    const { of: o } = this, g = o.geometry, { round, at: by } = o.userData.sheet;
    if (g.index !== this.mine) { this.full = g.index; const k = parted(g, g.index.array, 40, round); this.whole = k; this.far = 0; this.parts = k.parts; this.all = k.index; this.mine = new THREE.BufferAttribute(new Uint32Array(k.index.length), 1); this.mine.setUsage(THREE.DynamicDrawUsage); g.setIndex(this.mine); this.was = ''; }
    if (!round) { // one that stays where it is, and is a long way off: with bigger squares
      const b = (g.boundingBox ?? (g.computeBoundingBox(), g.boundingBox)), d = b.distanceToPoint(_d.copy(at).applyMatrix4(_m.copy(o.matrixWorld).invert())), far = d > 420 ? 2 : d > 160 ? 1 : 0;
      if (far !== this.far) { this.far = far; const k = far ? ((this.wider ??= [])[far] ??= parted(g, coarser(g, this.whole.index, 4 * far), 40)) : this.whole; this.parts = k.parts; this.all = k.index; this.was = ''; }
    }
    const pick = this.parts.map((q) => { _d.copy(q.mid); _d.y = 0; if (by) { _d.x += by.value.x; _d.z += by.value.y; } _d.applyMatrix4(o.matrixWorld).sub(at); const r = q.r + 6, d = Math.hypot(_d.x, _d.z); if (d <= r || half >= Math.PI) return 1; const off = Math.abs(Math.atan2(Math.sin(Math.atan2(_d.x, _d.z) - yaw), Math.cos(Math.atan2(_d.x, _d.z) - yaw))); return +(off - Math.asin(r / d) < half); }), now = pick.join(''); if (now === this.was) return; this.was = now;
    let n = 0; pick.forEach((on, i) => { if (!on) return; const { from, count } = this.parts[i]; this.mine.array.set(this.all.subarray(from, from + count), n); n += count; }); g.setDrawRange(0, n); this.mine.clearUpdateRanges(); this.mine.addUpdateRange(0, n); this.mine.needsUpdate = true;
  }
  end() { const g = this.of.geometry; if (g.index === this.mine) g.setIndex(this.full); g.setDrawRange(0, Infinity); }
}
/** How far to either side of straight ahead there is anything in the picture, however far up or down it is. `way`: where the camera looks. */
export function sideways(way, fov, aspect) { const v = Math.tan(fov * Math.PI / 360), ahead = Math.hypot(way.x, way.z) - v * Math.abs(way.y); return ahead < 0.05 ? Math.PI : Math.atan2(v * aspect, ahead) + SPARE; }

const triangles = (g) => (g.index?.count ?? g.attributes.position.count) / 3, own = (o) => Array.isArray(o.material) || Object.values(o.geometry.attributes).some((a) => a.isInstancedBufferAttribute);
const whole = (o) => !o.isInstancedMesh && !o.isSkinnedMesh && o.frustumCulled && !Array.isArray(o.material) && !o.material.transparent && !o.material.alphaTest && !o.material.isShaderMaterial && !o.morphTargetInfluences && o.geometry.drawRange.count === Infinity && o.onBeforeRender === THREE.Object3D.prototype.onBeforeRender && o.geometry.type !== 'PlaneGeometry' && triangles(o.geometry) > WHOLE;

/** Where everything in the world is, but for what is hidden: that is worked out when it is shown. */
const NORMAL = THREE.Object3D.prototype.updateMatrixWorld;
export function whereabouts(o, force = false) {
  if (!o.visible) { if (force) o.matrixWorldNeedsUpdate = true; return; }
  if (o.updateMatrixWorld !== NORMAL && !o.isScene) { o.updateMatrixWorld(force); return; }
  if (o.matrixAutoUpdate) o.updateMatrix(); if (o.matrixWorldNeedsUpdate || force) { if (o.matrixWorldAutoUpdate) { if (o.parent) o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); else o.matrixWorld.copy(o.matrix); } o.matrixWorldNeedsUpdate = false; force = true; }
  for (const c of o.children) whereabouts(c, force);
}

/** Leaves out what is too small to be seen from here. It uses layers, so that nobody's `visible` is touched. */
export class Thin {
  constructor() { this.hidden = new Set(); this.quiet = new Set(); this.known = new WeakMap(); this.some = new Map(); this.sheets = new Map(); this.group = new THREE.Group(); this.way = new THREE.Vector3(); this.n = 0; this.at = new THREE.Vector3(1e9, 0, 0); }
  /** Of one thing: how big, and round where. Null for what comes and goes, or has no fixed shape. */
  size(o) {
    let k = this.known.get(o); if (!k) { k = { version: -1, times: 0 }; this.known.set(o, k); }
    if (k.times > 4) return null;
    if (o.isInstancedMesh) {
      if (k.version !== o.instanceMatrix.version || k.count !== o.count) {
        k.version = o.instanceMatrix.version; k.count = o.count; if (++k.times > 4) return null;
        o.geometry.boundingSphere ?? o.geometry.computeBoundingSphere(); o.computeBoundingSphere(); let most = 0; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, _m); most = Math.max(most, _m.getMaxScaleOnAxis()); }
        k.one = o.geometry.boundingSphere.radius * most; k.mid = o.boundingSphere.center.clone(); k.wide = Math.max(0, o.boundingSphere.radius);
      }
    } else if (!k.mid) { if (!o.frustumCulled) { k.times = 9; return null; } const b = o.geometry.boundingSphere ?? (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere); k.one = b.radius; k.mid = b.center; k.wide = 0; }
    return Number.isFinite(k.one) ? k : null;
  }
  update(scene, camera) {
    spent = 0; camera.getWorldPosition(_p); camera.getWorldDirection(_s); const round = !(this.n++ % OFTEN) || this.at.distanceTo(_p) >= JUMP, turned = _s.dot(this.way) < TURN;
    if (this.group.parent !== scene) scene.add(this.group);
    if (round || turned) { this.way.copy(_s); this.half = sideways(this.way, camera.fov, camera.aspect) + 0.09; this.wide = Math.cos(Math.min(3, Math.atan(Math.tan(camera.fov * Math.PI / 360) * Math.hypot(1, camera.aspect)) + SPARE)); }
    const seen = (o) => { let p = o, on = true; for (; p.parent; p = p.parent) if (!p.visible) on = false; return p === scene ? on : null; }; // null: it is no longer in the world
    for (const [o, s] of this.some) {
      const on = seen(o); if (on === null || (s instanceof Cut && !s.same)) { s.end(); this.some.delete(o); this.known.set(o, { times: 9 }); continue; } if (!s.look(on)) continue;
      if (s instanceof Cut) { if (round || turned || s.moved || s.late) s.pick(_p, this.way, this.wide); continue; }
      const news = s.version !== o.instanceMatrix.version || s.count !== o.count; s.count = o.count; if (news || round || turned) s.pick(_p, this.way, this.wide);
    }
    for (const [o, s] of this.sheets) { const on = seen(o); if (on === null) { s.end(); this.sheets.delete(o); } else if (on && (turned || round || o.userData.sheet.at || s.of.geometry.index !== s.mine)) s.pick(_p, Math.atan2(this.way.x, this.way.z), this.half); }
    if (!round) return; this.at.copy(_p); let cut = 0;
    scene.traverseVisible((o) => {
      if (!o.isMesh || o.parent === this.group || this.some.has(o) || this.sheets.has(o)) return; if (o.userData.sheet) { const s = new Sheet(o); this.sheets.set(o, s); s.pick(_p, Math.atan2(this.way.x, this.way.z), this.half); return; }
      if (this.moves(o)) { this.show(o); const s = new Some(o, {}, this.group); s.count = o.count; this.some.set(o, s); s.pick(this.at, this.way, this.wide); return; } const k = this.size(o); if (!k) { if (this.hidden.has(o)) this.show(o); return; }
      const far = _s.copy(k.mid).applyMatrix4(o.matrixWorld).distanceTo(this.at), scale = o.matrixWorld.getMaxScaleOnAxis(), tiny = k.one * scale < SMALL * Math.max(0, far - k.wide * scale) * (this.hidden.has(o) ? 1.15 : 1);
      if (tiny !== this.hidden.has(o)) { if (tiny) { this.hidden.add(o); o.layers.disable(0); } else this.show(o); }
      if (o.isInstancedMesh && o.castShadow && k.one < 2.2 && o.count >= 12 && o.count * (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 > HEAVY) { this.quiet.add(o); o.castShadow = false; }
      if (o.isInstancedMesh && !tiny && o.count > 7 && o.count * (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 > MANY && !own(o)) { const s = new Some(o, k, this.group); s.count = o.count; this.some.set(o, s); s.pick(this.at, this.way, this.wide); }
      if (!tiny && !cut && spent < BUDGET && whole(o)) { cut++; const s = new Cut(o, this.group); this.some.set(o, s); s.look(true); s.pick(this.at, this.way, this.wide); } // one at a time, and its parts as they are needed: it takes a moment
    });
  }
  /** A handful of heavy things that never keep still, such as the chairs of a lift: gone through every picture. */
  moves(o) { return o.isInstancedMesh && this.known.get(o)?.times > 4 && o.count > 3 && o.count <= BUSY && o.count * triangles(o.geometry) > MANY && !own(o); }
  show(o) { this.hidden.delete(o); o.layers.enable(0); }
  /** All of it again. */
  clear() { for (const s of [...this.some.values(), ...this.sheets.values()]) s.end(); this.some.clear(); this.sheets.clear(); this.group.removeFromParent(); for (const o of [...this.hidden]) this.show(o); for (const o of this.quiet) o.castShadow = true; this.quiet.clear(); this.at.set(1e9, 0, 0); this.n = 0; }
}
