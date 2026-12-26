import * as THREE from 'three';
import { Kit } from '../resort/Kit.js';
import { RAPIER } from '../physics/PhysicsWorld.js';
import { GATES } from './Layout.js';

const V = THREE.Vector3, UP = new V(0, 1, 0), DEEP = 2.3, LINKS = 14, WOOD = '#6b4a34', DARK = '#4a3326', SNOW = '#eef2f6', GLOW = '#ffd89a', RED = '#c23f2f', CREAM = '#efe6d6';
const _o = new THREE.Object3D(), _c = new THREE.Color(), _a = new V(), _b = new V(), wob = (a, b) => 0.5 * Math.sin(a * 1.7 + 1.1 * Math.sin(b * 1.3)) + 0.3 * Math.sin(b * 2.1 + a * 0.6) + 0.2 * Math.sin(a * 3.7 - b * 2.9);

/** What is put up on the hill for the new moves: walls to ride (solid), boards to throw at, gates that light up, the flag of a race, and the rope of her hook. */
export class Props {
  /** `way`: which way things face, and where they stand (Course.js). */
  constructor(scene, physics, way) {
    Object.assign(this, { physics, way }); this.group = new THREE.Group(); scene.add(this.group); this.stand = new THREE.Group(); this.group.add(this.stand); this.up = 1; this.made = []; this.walls = []; this.boards = []; this.body = null;
    this.lights = new THREE.InstancedMesh(new THREE.TorusGeometry(GATES.wide, 0.11, 10, 40, Math.PI), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, toneMapped: false }), 2 * GATES.most); this.posts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.11, 1, 10), this.lights.material, 4 * GATES.most);
    for (const m of [this.lights, this.posts]) { m.count = 0; m.frustumCulled = false; this.stand.add(m); }
    this.rope = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.017, 0.017, 1, 7).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#d8432f', roughness: 0.85 }), LINKS); this.rope.frustumCulled = false; this.rope.castShadow = true; this.rope.count = 0; this.group.add(this.rope);
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 32), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthTest: false })); this.ring.visible = false; this.ring.renderOrder = 5; this.group.add(this.ring);
    this.flag = null; this.t = 0;
  }
  clear() { for (const o of this.made) { o.removeFromParent(); o.traverse((m) => { if (!m.userData.shared) m.geometry?.dispose(); }); } this.made = []; this.walls = []; this.boards = []; this.rows = []; this.lights.count = this.posts.count = 0; this.ring.visible = false; this.rope.count = 0; if (this.flag) this.flag.visible = false; if (this.body) { this.physics.world.removeRigidBody(this.body); this.body = null; } }
  put(k, o) { const g = k.build(); g.traverse((m) => { m.castShadow = m.receiveShadow = true; }); this.stand.add(g); this.made.push(g); return Object.assign(g, o); }
  at(q, out = new V()) { return this.way.point(q.x, q.s, out); }

  /** `rise`: up out of the snow before her eyes, and not there all along. */
  build({ walls, boards, rows }, way = this.way, rise = false) {
    this.clear(); this.way = way; this.up = rise ? 0 : 1; const e = way.e; this.body = this.physics.world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
    this.walls = walls.map((w) => this.wall(w)); this.boards = boards.map((b) => this.board(b)); this.rows = rows; let i = 0, j = 0;
    for (const r of rows) for (const g of r) { const p = this.at(g); _o.position.copy(p).setY(p.y + 1.25); _o.rotation.set(0, way.yaw, 0); _o.scale.set(1, 1, 1); _o.updateMatrix(); this.lights.setMatrixAt(i, _o.matrix); this.lights.setColorAt(i, _c.set('#4a4550')); g.i = i++; for (const side of [-1, 1]) { _o.position.copy(p).addScaledVector(e, side * GATES.wide); _o.position.y = p.y + 0.55; _o.scale.set(1, 1.4, 1); _o.updateMatrix(); this.posts.setMatrixAt(j, _o.matrix); this.posts.setColorAt(j++, _c); } }
    this.lights.count = i; this.posts.count = j; for (const m of [this.lights, this.posts]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }

  /** A face from a to b, upright, and what is behind it. The end she comes from is cut away, so that it turns her aside and does not stop her. */
  wall(w) {
    const e = this.way.e, a = this.at(w.a), b = this.at(w.b), dir = _a.subVectors(b, a), long = dir.length(), flat = new V(dir.x, 0, dir.z).normalize(), n = new V(flat.z, 0, -flat.x); if (n.dot(e) * w.side > 0) n.negate(); dir.normalize();
    const pts = []; for (const [out, along] of [[0, 0], [0, long], [DEEP, long + 1], [DEEP, -4.5]]) for (const y of [-1, w.tall]) pts.push(a.x - n.x * out + dir.x * along, a.y + dir.y * along + y, a.z - n.z * out + dir.z * along);
    const hull = RAPIER.ColliderDesc.convexHull(new Float32Array(pts)); if (hull) this.physics.world.createCollider(hull.setFriction(0).setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min), this.body);
    const x = e.clone().addScaledVector(dir, -dir.dot(e)).normalize(), y = new V().crossVectors(dir, x), g = this.put(w.kind === 'rock' ? this.rock(long, w.tall, w.side, w.a.s) : this.shed(long, w.tall, w.side)); g.position.copy(a); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, dir));
    return { a, b, n, tall: w.tall, s: w.a.s, to: w.b.s, kind: w.kind };
  }
  /** Rock, broken off smooth on the side of the run; `o`: which way is away from it, across. */
  rock(long, tall, o, seed) {
    const k = new Kit(), pos = [], index = [], n = 28, ring = [[0, -1.4], [0, 0.5], [0, 1.5], [0, 2.5], [0, 3.5], [0.12, tall - 0.12], [0.6, tall + 0.25], [1.5, tall + 0.1], [2.5, tall * 0.62], [3.2, tall * 0.2], [3.5, -1.4]], m = ring.length;
    for (let i = 0; i <= n; i++) { const u = i / n, z = -3.6 + u * (long + 5), end = Math.min(1, Math.min(u, 1 - u) * 7), up = 0.35 + 0.65 * Math.sqrt(end); ring.forEach(([x, y], j) => { const r = wob(z * 0.55 + seed, j * 1.4), deep = z < 0 ? -z * 0.55 : 0; pos.push(o * (x + deep + (j < 5 ? 0.05 + 0.10 * Math.max(0, r) : 0.32 * r * (j > 6 ? 1.6 : 1))), y < 0 ? y : y * up + (j > 4 ? 0.3 * r : 0), z + 0.25 * wob(j * 2.2, z)); }); }
    for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const p = i * m + j, q = p + m; if (o > 0) index.push(p, p + 1, q, p + 1, q + 1, q); else index.push(p, q, p + 1, p + 1, q, q + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(index); g.setAttribute('uv', new THREE.Float32BufferAttribute(pos.flatMap((_, i) => (i % 3 ? [] : [pos[i + 2] * 0.3, pos[i + 1] * 0.3])), 2)); const hard = g.toNonIndexed(); hard.computeVertexNormals(); k.add(hard, '#8b8d94', { skin: 'stone', vary: 0.05 });
    for (let i = 0; i < 15; i++) { const z = long * (i + 0.5) / 15 + 0.6 * wob(i, seed), at = wob(seed + i * 2.3, i), high = 0.8 + 0.5 * wob(i * 1.9, seed); k.add(new THREE.DodecahedronGeometry(0.62 + 0.3 * at, 0), i % 3 ? '#8b8d94' : '#75777f', { at: [o * (1.0 + 0.5 * (i % 3)), tall + 0.05 + 0.25 * at, z], rot: [i * 1.3, i * 0.7, i], scale: [0.9, high, 1.5], skin: 'stone' }); } // broken along the top
    for (let i = 0; i < 4; i++) k.box([2.1, 0.42, long / 4 + 0.7], SNOW, { at: [o * (1.35 + 0.1 * wob(i, seed)), tall + 0.12 + 0.12 * wob(seed, i), long * (i + 0.5) / 4], rot: [0, 0, -o * 0.1] });
    this.stripe(k, long, tall, o); return k;
  }
  /** A long shed of logs against the snow that slides, with light in it. */
  shed(long, tall, o) {
    const k = new Kit(); for (let y = 0.1, i = 0; y < tall - 0.2; y += 0.42, i++) k.cyl(0.23, 0.23, long + 0.6, i % 2 ? WOOD : '#5d3f2c', { at: [o * 0.26, y, long / 2], rot: [Math.PI / 2, 0, 0], sides: 12 });
    k.box([0.25, tall + 1, long + 0.4], DARK, { at: [o * 0.55, tall / 2 - 0.5, long / 2] }); for (let i = 0; i <= 4; i++) k.cyl(0.2, 0.2, tall + 1.2, DARK, { at: [o * 0.34, tall / 2 - 0.45, long * i / 4], sides: 10 });
    for (const z of [0.125, 0.375, 0.625, 0.875]) k.box([0.1, 0.8, 1.5], DARK, { at: [o * 0.06, tall * 0.56, long * z] }).box([0.1, 0.62, 1.3], GLOW, { at: [o * 0.04, tall * 0.56, long * z], mat: 'glow', vary: 0.02 }).box([0.12, 0.66, 0.06], DARK, { at: [o * 0.03, tall * 0.56, long * z] });
    k.box([DEEP + 0.9, 0.16, long + 1.2], DARK, { at: [o * 1.35, tall + 0.05, long / 2], rot: [0, 0, -o * 0.16] }).box([DEEP + 0.7, 0.4, long + 1], SNOW, { at: [o * 1.4, tall + 0.28, long / 2], rot: [0, 0, -o * 0.16] });
    k.box([DEEP, tall + 0.6, 0.3], WOOD, { at: [o * 1.4, tall / 2 - 0.4, long] }); { const s = 5.1; k.box([0.3, tall + 0.4, s], WOOD, { at: [o * 1.25, tall / 2 - 0.5, -2.25], rot: [0, -o * 0.47, 0] }).box([0.7, 0.3, s + 0.2], SNOW, { at: [o * 1.3, tall - 0.2, -2.25], rot: [0, -o * 0.47, 0] }); }
    this.stripe(k, long, tall, o); return k;
  }
  /** Painted, to be seen coming: this one can be ridden. */
  stripe(k, long, tall, o) { for (let i = 0; i < 9; i++) k.box([0.05, 0.16, long / 9 - 0.35], i % 2 ? RED : CREAM, { at: [-o * 0.015, 0.95, long * (i + 0.5) / 9], vary: 0.02 }); }

  board(b) {
    this.disc ??= (() => { const k = new Kit(); k.cyl(0.05, 0.06, 1.9, DARK, { at: [0, 0.75, 0.06] }); for (const [r, c, z] of [[0.62, CREAM, 0], [0.47, RED, -0.012], [0.31, CREAM, -0.024], [0.15, RED, -0.036]]) k.cyl(r, r, 0.06, c, { at: [0, 1.75, z - 0.02], rot: [Math.PI / 2, 0, 0], sides: 30 }); k.box([0.5, 0.1, 0.2], SNOW, { at: [0, 2.38, 0] }); return k.build(); })();
    const g = this.disc.clone(); g.traverse((m) => { m.userData.shared = true; m.castShadow = m.receiveShadow = true; }); const p = this.at(b); g.position.copy(p); g.rotation.order = 'YXZ'; g.rotation.y = this.way.yaw + 0.3 * Math.sin(b.s); this.stand.add(g); this.made.push(g); return { ...b, p, g, kind: 'board', down: false, fell: 0, target: { x: p.x, y: p.y + 1.75, z: p.z, r: 0.62, kind: 'board' } };
  }
  knock(b) { if (b.down) return false; b.down = true; b.fell = 1e-6; return true; }
  mend() { for (const b of this.boards) { b.down = false; b.fell = 0; b.g.rotation.x = 0; } for (const w of this.boards) w.g.visible = true; }

  /** The end of a race. */
  finish(q, way = this.way) {
    if (!q) { if (this.flag) this.flag.visible = false; return; }
    this.flag ??= (() => { const k = new Kit(); for (const x of [-4.4, 4.4]) k.cyl(0.09, 0.11, 5, DARK, { at: [x, 2.1, 0] }).ball(0.16, RED, { at: [x, 4.7, 0] }); for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) k.box([0.55, 0.45, 0.04], (i + j) % 2 ? '#23151a' : CREAM, { at: [-4.12 + i * 0.55, 3.75 + j * 0.45, 0], vary: 0 }); const g = k.build(); g.traverse((m) => { m.castShadow = true; }); this.group.add(g); return g; })();
    this.flag.visible = true; way.point(q.x, q.s, this.flag.position); this.flag.rotation.y = way.yaw;
  }

  /** `line`: the gates (Beat.js); `lit`: how brightly; `hook`: what she hangs on, `hand`: from where; `aim`: what she could. */
  update(dt, { line, rows, hook, hand, aim, camera, still = false }) {
    this.t += dt; if (this.up < 1) this.up = still ? 1 : Math.min(1, this.up + dt / 0.8); this.stand.position.y = -6.5 * (1 - this.up) ** 3;
    if (rows && this.lights.count) {
      const on = line.now; for (const r of this.rows) for (const g of r) { const st = line.state.get(g), next = on === r && r[line.i] === g; if (st > 0) _c.setRGB(1.0, 0.78, 0.12); else if (st < 0) _c.setRGB(0.12, 0.1, 0.13); else { const k = 0.16 + (next ? 2.3 : on === r ? 1.3 : 0.7) * (still ? (line.lit ? 0.9 : 0) : line.glow); _c.setRGB(0.10 + 1.0 * k, 0.09 + 0.30 * k, 0.13 + 0.02 * k); } this.lights.setColorAt(g.i, _c); this.posts.setColorAt(2 * g.i, _c); this.posts.setColorAt(2 * g.i + 1, _c); }
      this.lights.instanceColor.needsUpdate = this.posts.instanceColor.needsUpdate = true;
    }
    this.lights.visible = this.posts.visible = !!rows;
    for (const b of this.boards) if (b.fell && b.fell < 1) { b.fell = Math.min(1, b.fell + dt * 2.6); b.g.rotation.x = 1.42 * b.fell * b.fell; }
    this.ring.visible = !!aim && !hook; if (this.ring.visible) { this.ring.position.set(aim.x, aim.top, aim.z); this.ring.quaternion.copy(camera.quaternion); this.ring.scale.setScalar(1 + (still ? 0 : 0.1 * Math.sin(this.t * 6))); }
    if (!hook) { this.rope.count = 0; return; }
    const reach = Math.min(1, hook.t / 0.09), slack = 0.5 * Math.max(0, 1 - hook.t / 0.25); _b.copy(hand).lerp(hook.a, reach); const was = _a.copy(hand); const p = new V();
    for (let i = 1; i <= LINKS; i++) { const u = i / LINKS; p.copy(hand).lerp(_b, u); p.y -= slack * 4 * u * (1 - u); _o.position.copy(was).lerp(p, 0.5); _o.up.copy(UP); _o.lookAt(p); _o.scale.set(1, 1, was.distanceTo(p) * 1.02); _o.updateMatrix(); this.rope.setMatrixAt(i - 1, _o.matrix); was.copy(p); }
    this.rope.count = LINKS; this.rope.instanceMatrix.needsUpdate = true;
  }
}
