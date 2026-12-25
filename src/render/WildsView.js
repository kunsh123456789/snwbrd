import * as THREE from 'three';
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit } from '../resort/Kit.js';
import { rockGeometry } from './Scenery.js';
import { surface } from './surfaces.js';
import { AIR, AIR_GLSL } from './air.js';
import { half } from '../sim/Obstacles.js';
import { R } from '../sim/Tube.js';

const UP = new THREE.Vector3(0, 1, 0), HIDE = new THREE.Matrix4().makeScale(0, 0, 0), dice = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const PUFFS = 900; const CLODS = 170, STRIDE = 1.9, PRINTS = 90; // of the avalanche; m of a step of something that is not a person, and how many at once
const _o = new THREE.Object3D(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion();

/** What there is out past the rope: rocks to jump between, split boulders, scratched trees, snowballs, icicles, the giant pipe, the avalanche, and footprints. */
export class WildsView {
  /** `spray(p, v, size, span)`: loose snow. */
  constructor(scene, { slope, terrain, ground, balls, icicles, slide, tube, spray, still = () => false }) {
    Object.assign(this, { slope, terrain, ground, balls, icicles, slide, tube, spray, still, made: [], t: 0 }); this.group = new THREE.Group(); scene.add(this.group);
    this.stone = surface('stone'); this.snow = surface('snow'); this.rocks = [1, 2, 3].map((n) => rockGeometry(n * 3.7 + 2, 5));
    this.ice = new THREE.MeshPhysicalMaterial({ color: 0xbfe2f2, emissive: 0x1c4a68, emissiveIntensity: 0.12, roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.2, flatShading: true });
    this.wall = this.pipeSkin(); this.balled = new THREE.InstancedMesh(rockGeometry(9.3, 8), this.snow, 8); this.balled.castShadow = this.balled.receiveShadow = true; this.balled.frustumCulled = false;
    this.hung = new THREE.InstancedMesh(new THREE.ConeGeometry(0.2, 1.9, 8, 5).rotateX(Math.PI).translate(0, 0.95, 0), this.ice, 80); { const p = this.hung.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + 0.16 * Math.sin(y * 9); p.setXYZ(i, p.getX(i) * k, y, p.getZ(i) * k); } this.hung.geometry.computeVertexNormals(); } this.hung.castShadow = true; this.hung.frustumCulled = false;
    this.feet = new THREE.InstancedMesh(sole(), new THREE.MeshStandardMaterial({ color: 0x5d7da8, roughness: 1, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, transparent: true, opacity: 0.8, depthWrite: false }), PRINTS); this.feet.frustumCulled = false; this.feet.renderOrder = 2;
    this.clods = new THREE.InstancedMesh(rockGeometry(4.1, 3), this.snow, CLODS); this.clods.frustumCulled = false; this.clods.castShadow = true; this.cloud = puffs(); this.group.add(this.balled, this.hung, this.feet, this.clods, this.cloud); this.rebuild();
  }
  add(o) { this.group.add(o); this.made.push(o); return o; }
  /** Rocks of one shape at once: [x, s, over the snow, how big across, up, along, turned]. */
  strew(list) {
    this.rocks.forEach((geo, n) => { const mine = list.filter((_, i) => i % this.rocks.length === n); if (!mine.length) return; const m = new THREE.InstancedMesh(geo, this.stone, mine.length); mine.forEach(([x, s, h, a, b, c, turn], i) => { this.ground.point(x, s, _o.position).y += h; _o.scale.set(a, b, c); _o.rotation.set(0, turn, 0); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.add(m); });
  }

  rebuild(part = null) {
    for (const o of this.made) { o.removeFromParent(); o.traverse((m) => { if (m.geometry && !this.rocks.includes(m.geometry)) m.geometry.dispose(); m.dispose?.(); }); } this.made = [];
    const T = this.terrain, rocks = [];
    for (const f of T.features) if (f.type === 'gap') { // the face she jumps off, and the one she would rather not meet
      const lip = f.s + f.run, end = lip + f.wide; let i = 0;
      for (let v = -f.half - 0.6; v <= f.half + 0.61; v += 1.15, i++) { rocks.push([T.middle(f, lip + 0.9) + v, lip + 0.75 + 0.25 * dice(i, f.s), 0.25 + 0.32 * f.high, 1.15 + 0.3 * dice(i, 3), f.high * (0.72 + 0.12 * dice(i, 4)), 0.8, dice(i, 5) * 6]); rocks.push([T.middle(f, end) + v, end - 3.4 + 0.3 * dice(i, f.s + 1), 0.1, 1.15 + 0.3 * dice(i, 6), f.high * (0.45 + 0.15 * dice(i, 7)), 1.0, dice(i, 8) * 6]); }
      for (const side of [-1, 1]) for (let u = 3; u < f.run; u += 2.3, i++) rocks.push([T.middle(f, f.s + u) + side * (f.half + 1.5 + dice(i, 9)), f.s + u, 0, 0.7 + 0.8 * dice(i, 1), 0.7 + 0.9 * u / f.run, 1.1, dice(i, 2) * 6]);
    }
    if (part?.up) { const x = T.lane(0, part.s); for (const [dx, ds, k] of [[0, 0, 1], [1.3, 0.5, 0.42], [-1.1, 0.9, 0.5]]) rocks.push([x + dx, part.s + ds, 0.22, 1.6 * k, 1.05 * k, 1.4 * k, dx]); }
    this.strew(rocks);
    for (const b of T.splits) for (const side of [-1, 1]) {
      const pts = [], raw = half(b.size, side); for (let i = 0; i < raw.length; i += 3) pts.push(new THREE.Vector3(raw[i], raw[i + 1], raw[i + 2])); const m = new THREE.InstancedMesh(cracked(new ConvexGeometry(pts)), this.stone, 1);
      this.ground.point(b.x, b.s, _o.position); _o.quaternion.copy(this.slope.rotation); _o.scale.set(1, 1, 1); _o.updateMatrix(); m.setMatrixAt(0, _o.matrix); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.split = [b, side]; this.add(m);
    }
    for (const t of T.snags) this.snag(t);
    for (const t of T.tubes) this.pipe(t);
    for (const r of T.icicles) this.arch(r);
    this.found = part; this.reset();
  }
  reset() { this.steps = []; this.last = -1; this.on = 0; this.cloud.visible = this.clods.visible = false; for (let i = 0; i < CLODS; i++) this.clods.setMatrixAt(i, HIDE); this.update(0, null); }

  /** A dead tree, and what somebody has done to it, far too high up. */
  snag(t) {
    const k = new Kit(), bark = '#3b2a20', wood = '#c9a06a', at = this.ground.point(t.x, t.s, new THREE.Vector3()), h = t.tall;
    k.cyl(0.34, 0.13, h, bark, { at: [0, h / 2 - 0.3, 0], sides: 11 }).cyl(0.13, 0.02, 0.9, '#8a6a48', { at: [0.02, h + 0.05, 0], sides: 6, rot: [0.1, 0, 0.12] });
    for (let i = 0; i < 6; i++) { const y = 1.7 + (h - 2.3) * dice(i, t.s), a = dice(i, t.s + 1) * 6.28, l = 0.5 + 1.1 * dice(i, t.s + 2); k.cyl(0.06, 0.02, l, bark, { at: [Math.cos(a) * l * 0.45, y + l * 0.18, Math.sin(a) * l * 0.45], rot: [Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15], sides: 5 }); }
    if (t.scratched) for (const [y, turn, w] of [[h - 2.0, 0.3, 1], [h - 3.0, -0.75, 0.85]]) for (let i = 0; i < 4; i++) { const a = turn + (i - 1.5) * 0.36, r = 0.30 - 0.2 * y / h + 0.045; k.box([0.085, (1.15 - 0.14 * Math.abs(i - 1.2)) * w, 0.05], wood, { at: [Math.sin(a) * r, y - 0.05 * i, -Math.cos(a) * r], rot: [0, -a, 0.17] }); } // to her as she comes down
    const g = k.build(); g.position.copy(at); g.rotation.y = 0.4 * (dice(t.s) - 0.5); g.userData.breaks = h; g.traverse((m) => { m.castShadow = m.receiveShadow = true; }); this.add(g);
  }

  /** Lit by what comes in at its ends, and by whatever lamp she has on. */
  pipeSkin() {
    const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.3, vertexColors: true });
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float deep; varying float vDeep;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDeep = deep;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDeep;').replace('#include <lights_fragment_end>', `
        float inIt = mix(1.0, 0.30, smoothstep(0.0, 26.0, vDeep)); reflectedLight.directDiffuse *= 0.04; reflectedLight.directSpecular *= 0.05; reflectedLight.indirectDiffuse *= 0.85 * inIt; reflectedLight.indirectSpecular *= 0.5 * inIt; clearcoatSpecularDirect *= 0.05;
        #include <lights_fragment_end>`);
    };
    mat.customProgramCacheKey = () => 'pipe'; return mat;
  }
  pipe(t) {
    const N = 48, a = new THREE.Vector3(), dir = new THREE.Vector3(), l = new THREE.Vector3(), u = new THREE.Vector3(), pos = [], col = [], deep = [], uv = [], index = [], rows = []; for (let s = t.from; s < t.to; s += 0.8) rows.push(s); rows.push(t.to);
    const mine = this.tube.tubes.find((q) => q.from === t.from) ?? { ...t, pts: [] }; if (!mine.pts.length) return;
    rows.forEach((s, j) => {
      this.tube.axis(mine, s, a, dir); l.crossVectors(UP, dir).normalize(); u.crossVectors(dir, l);
      for (let i = 0; i <= N; i++) {
        const w = (i % N) / N * 2 * Math.PI, low = 0.5 + 0.5 * Math.cos(w), rough = 0.05 + 0.32 * (1 - low), r = R + rough * (0.5 + 0.5 * Math.sin(w * 5 + s * 0.21) * Math.sin(s * 0.47 + w * 2)) + (j % 10 === 0 ? 0.12 : 0), n = dice(i % N, j), seam = j % 10 < 1 ? 0.55 : 1;
        pos.push(a.x + r * (l.x * Math.sin(w) - u.x * Math.cos(w)), a.y + r * (l.y * Math.sin(w) - u.y * Math.cos(w)), a.z + r * (l.z * Math.sin(w) - u.z * Math.cos(w))); deep.push(Math.min(s - t.from, t.to - s)); uv.push(i / N, s);
        const k = seam * (0.82 + 0.25 * n) * (0.75 + 0.35 * low); col.push(0.42 * k + 0.2 * low, 0.72 * k + 0.12 * low, 0.94 * k + 0.05 * low);
      }
      if (j) for (let i = 0; i < N; i++) { const p = (j - 1) * (N + 1) + i, q = p + N + 1; index.push(p, q, p + 1, p + 1, q, q + 1); }
    });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('deep', new THREE.Float32BufferAttribute(deep, 1)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(index); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, this.wall); m.frustumCulled = false; m.receiveShadow = true; this.add(m);
    for (const [s, out] of [[t.from, -1], [t.to, 1]]) { // the mountain round its mouth, and what hangs over it
      this.tube.axis(mine, s, a, dir); const g = new THREE.Group(), e = new THREE.Shape(), W = 15, H = 13.5; e.moveTo(-W, -R - 1); for (let i = 0; i <= 14; i++) e.lineTo(-W + (i / 14) * 2 * W, H - 1.6 * Math.abs(i / 7 - 1) + 1.1 * dice(i, s)); e.lineTo(W, -R - 1); const hole = new THREE.Path(); hole.absarc(0, 0, R + 0.02, 0, Math.PI * 2, true); e.holes.push(hole);
      const slab = new THREE.InstancedMesh(rugged(new THREE.ExtrudeGeometry(e, { depth: 2.2, bevelEnabled: false, curveSegments: 40 })), this.stone, 1); slab.setMatrixAt(0, _o.matrix.makeTranslation(0, 0, -1.1)); slab.frustumCulled = false; slab.receiveShadow = true; g.add(slab);
      const teeth = []; for (let i = 0; i < 17; i++) { const w = (i / 16 - 0.5) * 2.3, long = 0.5 + 1.5 * dice(i, s + 1); teeth.push(new THREE.ConeGeometry(0.1 + 0.07 * long, long, 7).rotateX(Math.PI).translate(Math.sin(w) * (R - 0.05), Math.cos(w) * (R - 0.05) - long / 2 + 0.1, out * 1.0)); } g.add(new THREE.Mesh(mergeGeometries(teeth), this.ice));
      g.position.copy(a); g.rotation.y = Math.atan2(dir.x, dir.z); g.traverse((q) => { q.castShadow = true; }); this.add(g);
    }
    { const cover = [], n = Math.ceil((t.to - t.from) / 6); for (let i = 0; i < n; i++) { const s = t.from + (i + 0.5) * (t.to - t.from) / n; this.tube.axis(mine, s, a, dir); cover.push([a.clone(), Math.atan2(dir.x, dir.z), dice(i, 5)]); } const roof = new THREE.InstancedMesh(this.rocks[0], this.snow, cover.length); cover.forEach(([p, yaw, d], i) => { _o.position.copy(p); const tall = 3.4 + 0.6 * d; _o.position.y += R + 0.9 + tall; _o.rotation.set(this.slope.angle, yaw, 0); _o.scale.set(15, tall, 7.5); _o.updateMatrix(); roof.setMatrixAt(i, _o.matrix); }); roof.castShadow = true; roof.frustumCulled = false; this.add(roof); } // snow over the top of it
  }
  /** What a row of icicles hangs from: a bow of ice from one side of the gorge to the other. */
  arch(r) {
    const T = this.terrain, c = T.centre(r.s), w = T.half(r.s) + 7, at = []; for (let i = 0; i <= 14; i++) { const u = i / 7 - 1; at.push(this.ground.point(c, r.s, new THREE.Vector3()).add(_v.set(u * w, 9.1 - 2.6 * u * u + 0.3 * dice(i, r.s), 0.5 * Math.sin(i * 2 + r.s)))); }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(at), 60, 0.62, 9), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 0.22 * Math.sin(p.getX(i) * 2.1) * Math.sin(p.getZ(i) * 3)); const flat = geo.toNonIndexed(); flat.computeVertexNormals(); const m = new THREE.Mesh(flat, this.ice); m.castShadow = true; this.add(m);
  }

  /** The front of it, as wide as the run, and what rolls along in it. */
  flood(dt, px) {
    const a = this.slide, T = this.terrain, live = !!a.state && (a.state !== 'done' || a.t < 6); this.cloud.visible = this.clods.visible = live; if (!live) return;
    const P = this.cloud.geometry.attributes.position, L = this.cloud.geometry.attributes.look, fade = a.state === 'done' ? Math.max(0, 1 - a.t / 6) : Math.min(1, a.t * 1.6), u = this.cloud.material.uniforms; u.uT.value += dt * (this.still() ? 0.35 : 1); u.uPx.value = px; u.uIn.value = fade;
    for (let i = 0; i < PUFFS; i++) { const k = L.getZ(i) ** 1.6, side = L.getX(i) * 2 - 1, s = Math.max(2, a.at - k * 34 - 3.5 * side * side + 1.5 * Math.sin(side * 7 + a.at * 0.15)); this.ground.point(T.centre(s) + side * (T.half(s) + 6), s, _v); P.setXYZ(i, _v.x, _v.y + 0.3, _v.z); } P.needsUpdate = true;
    for (let i = 0; i < CLODS; i++) { const side = dice(i, 1) * 2 - 1, u2 = (dice(i, 2) + u.uT.value * (0.5 + 0.4 * dice(i, 3))) % 1, s = Math.max(2, a.at - 7 * u2 * u2 - 3.5 * side * side + 1.5 * Math.sin(side * 7 + a.at * 0.15) + 0.8), size = (0.25 + 0.75 * dice(i, 4) ** 2) * fade; this.ground.point(T.centre(s) + side * (T.half(s) + 5), s, _o.position).y += size * 0.5 + 2.1 * Math.sin(u2 * Math.PI) * dice(i, 5); _o.rotation.set(u.uT.value * 6 + i, i * 2.1, 0); _o.scale.setScalar(size); _o.updateMatrix(); this.clods.setMatrixAt(i, _o.matrix); } this.clods.instanceMatrix.needsUpdate = true;
  }
  /** Steps of something heavy that keeps beside her, to `x`, `s`; once she is out from under the avalanche it has been there before her. */
  tracks(x, s) {
    if (!this.found?.up) return; const T = this.terrain, end = this.found.s;
    for (let q = Math.floor(s / STRIDE); this.last < q; this.last++) if (this.last * STRIDE > 120 && this.last * STRIDE < 450 && s - this.last * STRIDE < 12) this.step(x + 2.3 + 0.32 * (this.last % 2 ? 1 : -1), this.last * STRIDE, 0);
    if (s > end - 70 && !this.ahead) { this.ahead = true; for (let q = end - 46; q < end - 3; q += STRIDE) this.step(T.lane(0, end) + 0.32 * (Math.round((q - end) / STRIDE) % 2 ? 1 : -1) + 0.9 * Math.sin(q * 0.12), q, 0); }
  }
  step(x, s, turn) { this.steps.push([x, s, turn]); if (this.steps.length > PRINTS) this.steps.shift(); this.stale = true; }

  /** `at`: { x, s } of her, while she is on this hill. */
  update(dt, at, px = 800, loose = null) {
    this.t += dt; if (loose) this.cloud.material.uniforms.uLoose.value.copy(loose);
    this.balls.balls.forEach((b, i) => { if (!b.on) return this.balled.setMatrixAt(i, HIDE); this.ground.point(b.x, b.at, _o.position).y += b.r * 0.8 + 0.12; _o.rotation.set(b.roll, 0.3 * i, 0); _o.scale.setScalar(b.r * 1.45); _o.updateMatrix(); this.balled.setMatrixAt(i, _o.matrix); if (dt && Math.random() < dt * 50) this.spray(_v.copy(_o.position).setY(_o.position.y - b.r * 0.7), _w.set(3 * (Math.random() - 0.5), 1 + 2 * Math.random(), b.v * 0.6), 0.1 + 0.2 * Math.random(), 0.5); }); this.balled.count = this.balls.balls.length; this.balled.visible = !!this.balled.count; this.balled.instanceMatrix.needsUpdate = true;
    let n = 0; for (const r of this.icicles.rows) for (const i of r.all) { if (n >= 80) break; if (i.state === 'gone') this.hung.setMatrixAt(n++, HIDE); else { const q = r.t !== null && i.state === 'up' && !this.still() ? 0.05 * Math.sin(this.t * 70 + n) : 0; this.ground.point(i.x, i.s, _o.position); _o.position.x += q; _o.position.y += i.y - (i.state === 'down' ? 0.35 : 0); _o.rotation.set(i.state === 'down' ? 0.12 * Math.sin(n) : 0, n, i.state === 'down' ? 0.12 * Math.cos(n * 2) : 0); _o.scale.set(i.size, i.size, i.size); _o.updateMatrix(); this.hung.setMatrixAt(n++, _o.matrix); } } this.hung.count = n; this.hung.visible = !!n; this.hung.instanceMatrix.needsUpdate = true;
    if (!at) { this.ahead = false; this.steps = []; this.stale = true; } else this.tracks(at.x, at.s);
    if (this.stale) { this.stale = false; this.steps.forEach(([x, s], i) => { this.ground.point(x, s, _o.position).addScaledVector(this.slope.normal, 0.235); _o.quaternion.copy(this.slope.rotation); _o.scale.set(i % 2 ? 1 : -1, 1, 1); _o.updateMatrix(); this.feet.setMatrixAt(i, _o.matrix); }); this.feet.count = this.steps.length; this.feet.visible = !!this.feet.count; this.feet.instanceMatrix.needsUpdate = true; }
    this.flood(dt, px);
  }
}
/** The underside of something with four toes and no shoes, half a metre long, seen in the snow. */
function sole() {
  const parts = [new THREE.CircleGeometry(0.2, 22).scale(0.85, 1.15, 1).translate(0, 0.17, 0), new THREE.CircleGeometry(0.15, 18).scale(0.9, 1.1, 1).translate(0.02, -0.14, 0)]; for (let i = 0; i < 4; i++) parts.push(new THREE.CircleGeometry(0.066 - 0.007 * i, 12).scale(1, 1.25, 1).translate(-0.17 + 0.105 * i, 0.44 - 0.012 * i * i, 0));
  return mergeGeometries(parts).rotateX(Math.PI / 2).scale(1.15, 1, 1.15).toNonIndexed().applyMatrix4(new THREE.Matrix4()).translate(0, 0, 0);
}
/** Finer, and no two faces the same. */
function rugged(geo) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); if (Math.hypot(x, y) > R + 0.5) p.setZ(i, p.getZ(i) + 0.9 * Math.sin(x * 1.7 + y) * Math.sin(y * 1.3)); } geo.computeVertexNormals(); return geo; }
function cracked(geo) { geo.deleteAttribute('uv'); const n = geo.attributes.position.count; geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); return geo; }
/** A bank of loose snow that boils up: PUFFS points, to be put where it is. */
export function puffs() {
  const g = new THREE.BufferGeometry(), look = new Float32Array(PUFFS * 4); for (let i = 0; i < look.length; i++) look[i] = Math.random(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PUFFS * 3), 3)); g.setAttribute('look', new THREE.BufferAttribute(look, 4));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uAir: AIR, uT: { value: 0 }, uPx: { value: 800 }, uIn: { value: 0 }, uLoose: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: `attribute vec4 look; uniform float uT, uPx; varying float vA, vR; varying vec2 vS; void main() { float age = fract(uT * (0.25 + 0.25 * look.x) + look.y); vec3 p = position; p.y += age * (2.0 + 6.5 * look.z); vec4 e = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * e; gl_PointSize = min(uPx * (2.0 + 5.5 * age * (0.5 + look.w)) / max(-e.z, 0.5), 900.0); vA = smoothstep(0.0, 0.12, age) * (1.0 - age) * smoothstep(0.6, 3.0, -e.z); vR = look.w * 6.28; vS = look.xy; }`,
    fragmentShader: `uniform float uIn; uniform vec3 uLoose; varying float vA, vR; varying vec2 vS;
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.0), f.x), f.y); }
      void main() { vec2 c = gl_PointCoord * 2.0 - 1.0; float cs = cos(vR), sn = sin(vR); vec2 q = mat2(cs, sn, -sn, cs) * c; float d = length(c), cl = n(q * 2.2 + vS * 40.0) * 0.6 + n(q * 5.0 + vS * 90.0) * 0.4; float a = (1.0 - smoothstep(0.35, 1.0, d + 0.55 * (cl - 0.5))) * vA * 0.62 * uIn; if (a < 0.01) discard;
      gl_FragColor = vec4(uLoose * mix(0.42, 1.0, clamp(0.55 - 0.5 * c.y + 0.6 * (cl - 0.5), 0.0, 1.0)), a);\n#include <colorspace_fragment>\n}` });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 4; return p;
}
