import * as THREE from 'three';
import { firGeometry, firMaterial, KINDS } from './Trees.js';
import { rockGeometry } from './Scenery.js';
import { surface } from './surfaces.js';

const FIRS = 3, STUMPS = 12, LUMPS = 40, LIE = 3.2, G = 13; // of each kind in the air at once, stumps, bits of rock, s until they go, m/s^2
const NONE = new THREE.Matrix4().makeScale(0, 0, 0), UP = new THREE.Vector3(0, 1, 0), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _o = new THREE.Vector3();
const rand = (a, b) => a + (b - a) * Math.random();

/** What is left of a snapped trunk: bark, splinters all round, and the pale wood in them. */
function stump() {
  const pos = [], col = [], bark = new THREE.Color('#4a3326'), pale = new THREE.Color('#d9a866'), N = 11, tri = (...p) => { for (const [v, c] of p) { pos.push(...v); col.push(c.r, c.g, c.b); } };
  const at = (i, r, y) => [Math.cos(i / N * 6.2832) * r, y, Math.sin(i / N * 6.2832) * r], tip = (i) => 0.3 + 0.3 * Math.abs(Math.sin(i * 2.3 + 0.7));
  for (let i = 0; i < N; i++) { const a = at(i, 0.15, -0.5), b = at(i + 1, 0.15, -0.5), c = at(i, 0.115, 0.26), d = at(i + 1, 0.115, 0.26), t = at(i + 0.5, 0.105, tip(i)), m = [0, 0.2, 0]; tri([a, bark], [c, bark], [b, bark]); tri([b, bark], [c, bark], [d, bark]); tri([c, bark], [t, pale], [d, bark]); tri([c, pale], [m, pale], [t, pale]); tri([t, pale], [m, pale], [d, pale]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}

/** The things she has gone through, on their way: whole firs that fly off turning over, stumps, and rocks in pieces. `ground(x, z)`: how high the snow lies, in the world. */
export class Smashed {
  constructor(scene, ground) {
    this.ground = ground; this.flying = []; this.thrown = new Set(); this.turn = 0;
    const many = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.visible = false; for (let i = 0; i < n; i++) m.setMatrixAt(i, NONE); m.next = 0; scene.add(m); return m; };
    this.firs = Array.from({ length: KINDS }, (_, k) => many(firGeometry(k + 1), firMaterial(), FIRS));
    this.stumps = many(stump(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }), STUMPS); this.lumps = many(rockGeometry(8.3, 2), surface('stone'), LUMPS);
  }
  set(mesh, i, m) { mesh.setMatrixAt(i, m); mesh.instanceMatrix.needsUpdate = true; mesh.visible = true; }
  /** `mid`: its middle, in its own measure; `at`: where that is in the world. It is an instance of `mesh`, or an `object`. */
  fly(f) { if (f.mesh) { f.i = f.mesh.next++ % f.mesh.count; this.flying = this.flying.filter((o) => o.mesh !== f.mesh || o.i !== f.i); } this.flying.push(Object.assign(f, { t: 0, spin: f.spin.normalize() })); }
  /** Head over heels the way she was going, and off to one side of it, out of her sight. */
  off(v, up) { const side = (this.turn++ % 2 ? 1 : -1) * rand(5, 9), fast = Math.hypot(v.x, v.z) || 1, a = v.x / fast, b = v.z / fast; return { v: new THREE.Vector3(v.x * 1.12 + b * side, v.y * 0.9 + up, v.z * 1.12 - a * side), spin: new THREE.Vector3(b + 0.25 * a, 0.12 * Math.sign(side), -a + 0.25 * b) }; }

  /** `m`: the matrix it stood with, in the world; `kind`: which of the firs. */
  tree(m, kind, v) {
    const at = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); m.decompose(at, q, s); const mid = new THREE.Vector3(0, 1.9, 0);
    this.set(this.stumps, this.stumps.next++ % STUMPS, _m.compose(at, q, _s.setScalar(s.x * 1.25)));
    this.fly({ mesh: this.firs[kind], mid, at: at.clone().addScaledVector(UP, 2.4 * s.x), q, size: s.x, half: 0.8 * s.x, rate: rand(4.5, 7), ...this.off(v, rand(10, 13)) });
  }
  rock(x, y, z, size, v) {
    for (let i = 0, n = Math.round(6 + 3 * Math.min(2, size)); i < n; i++) { const { v: way, spin } = this.off(v, rand(2, 8)), big = size * rand(0.2, 0.42); way.multiplyScalar(rand(0.55, 1.05)).add(_p.set(rand(-4, 4), 0, rand(-4, 4)));
      this.fly({ mesh: this.lumps, mid: _o.clone().set(0, 0, 0), at: new THREE.Vector3(x + rand(-0.4, 0.4) * size, y + rand(0.1, 0.7) * size, z + rand(-0.4, 0.4) * size), q: new THREE.Quaternion().setFromAxisAngle(spin.clone().normalize(), rand(0, 6)), size: big, half: 0.4 * big, rate: rand(6, 14), v: way, spin }); }
  }
  /** Something that is drawn by itself, `tall` m high: it goes over and off. Where it stood is kept for `clear`. */
  thing(o, tall, v) {
    if (this.thrown.has(o)) return; this.thrown.add(o); o.userData.stood = { at: o.position.clone(), q: o.quaternion.clone() };
    this.fly({ object: o, mid: new THREE.Vector3(0, tall / 2, 0), at: o.position.clone().addScaledVector(UP, tall / 2), q: o.quaternion.clone(), size: 1, half: 0.4, rate: rand(3, 4.5), ...this.off(v, rand(5, 7)) });
  }

  update(dt) {
    if (!this.flying.length) return;
    for (const f of this.flying) {
      f.t += dt; const { at, v } = f;
      if (!f.still) {
        v.y -= G * dt; at.addScaledVector(v, dt); f.q.premultiply(_q.setFromAxisAngle(f.spin, f.rate * dt));
        const floor = this.ground(at.x, at.z) + f.half; if (at.y < floor) { at.y = floor; if (f.t > 0.1) { v.y = v.y < -3 ? -0.3 * v.y : 0; const k = f.landed ? Math.exp(-4 * dt) : 0.55; v.x *= k; v.z *= k; f.rate *= k; f.landed = true; } if (Math.hypot(v.x, v.z) < 0.5) f.still = true; }
      }
      const size = f.size * (1 - THREE.MathUtils.smoothstep(f.t, LIE, LIE + 0.7)); f.gone = size <= 0.001; _p.copy(f.mid).multiplyScalar(size).applyQuaternion(f.q); _p.subVectors(at, _p);
      if (f.mesh) this.set(f.mesh, f.i, f.gone ? NONE : _m.compose(_p, f.q, _s.setScalar(size))); else { f.object.position.copy(_p); f.object.quaternion.copy(f.q); f.object.scale.setScalar(Math.max(size, 1e-3)); f.object.visible = !f.gone; }
    }
    if (this.flying.some((f) => f.gone)) { this.flying = this.flying.filter((f) => !f.gone); for (const m of [...this.firs, this.lumps]) m.visible = this.flying.some((f) => f.mesh === m); }
  }
  /** Nothing of it left, and what was thrown stands where it stood. */
  clear() {
    this.flying = []; for (const m of [...this.firs, this.lumps, this.stumps]) { for (let i = 0; i < m.count; i++) m.setMatrixAt(i, NONE); m.instanceMatrix.needsUpdate = true; m.visible = false; }
    for (const o of this.thrown) { const { at, q } = o.userData.stood; o.position.copy(at); o.quaternion.copy(q); o.scale.setScalar(1); o.visible = true; } this.thrown.clear();
  }
}
