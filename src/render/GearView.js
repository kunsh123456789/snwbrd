import * as THREE from 'three';
import { layout } from '../lab/fit.js';
import { CHOICES, buildPart, hand } from '../lab/parts.js';
import { skin } from '../resort/skins.js';
import { softenSun } from './RiderView.js';

const PARTY = [[4, 0.5, 1.4], [0.6, 2.2, 4], [4, 2.8, 0.4], [0.8, 3.4, 1]], ROUND = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI), PINK = '#f2a0b8', _v = new THREE.Vector3(), _w = new THREE.Vector3(), _d = new THREE.Vector3(), _q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), BACK = new THREE.Vector3(0, 0, 1);

const RISE = { wing: 0.42, outrigger: 0.3, claw: 0.45, bell: 0.3, duck: 0.2 };    // the edge of the board lies in a groove: what sticks out of its side has to clear the snow beside it

const MOVES = ['slosh', 'spin', 'wheel', 'legs', 'flap', 'fist', 'tail', 'rotor', 'turn', 'flutter', 'wands', 'toast', 'swarm'];
/** A part as it looks out of doors. Made once; her board on the snow and the one on her back share its shapes. */
const made = new Map();
function outdoors(id, i) {
  const key = `${id}${i}`; if (!made.has(key)) {
    const p = buildPart(id); p.model.traverse((o) => { if (o.material?.userData?.home) o.material = skin(new THREE.MeshStandardMaterial()); });
    for (const n of MOVES) if (p[n]) p[n].name = `gear_${n}`; p.body.name = 'gear_body'; made.set(key, p.model);
  }
  return made.get(key).clone(true);
}

/** The parts from the lab, on a board out on the hill: hung into the model's own board, so that they go with it through every trick. */
export class GearView {
  constructor() { this.group = new THREE.Group(); this.group.name = 'GEAR'; this.moving = {}; }

  /** `node`: the board in her model. */
  on(node) {
    if (!node || this.node === node) return; this.node = node; node.updateWorldMatrix(true, true);
    const back = node.matrixWorld.clone().invert(), box = new THREE.Box3(), one = new THREE.Box3(), m = new THREE.Matrix4(); this.deck = [];
    node.traverse((o) => { if (!o.isMesh || o.name.startsWith('INK')) return; o.geometry.computeBoundingBox(); box.union(one.copy(o.geometry.boundingBox).applyMatrix4(m.multiplyMatrices(back, o.matrixWorld))); });
    for (const o of node.children) this.deck.push({ o, long: o.scale.z, at: o.position.z });
    const size = box.getSize(_v), turned = size.x > size.z; box.getCenter(this.group.position); this.group.position.y = box.min.y; this.group.rotation.y = turned ? Math.PI / 2 : 0; this.turned = turned; this.middle = this.group.position.z;
    node.add(this.group);
  }

  /** `saved`: the board from the lab. `can(id)`: whether he has that part. */
  dress(saved, can) {
    const l = this.layout = layout(saved, can), scale = CHOICES.length.options[saved?.choice?.length ?? 1]?.scale ?? 1; this.group.clear(); this.moving = {};
    if (!this.turned) for (const { o, long, at } of this.deck ?? []) { o.scale.z = long * scale; o.position.z = this.middle + (at - this.middle) * scale; }
    for (const p of l.parts) {
      const o = outdoors(p.id, 0); p.matrix.decompose(o.position, o.quaternion, _v); if (p.type === 'side') { o.quaternion.premultiply(_q.setFromAxisAngle(BACK, Math.sign(p.matrix.elements[12]) * RISE[p.id])); o.position.y += 0.012; } hand({ body: o.getObjectByName('gear_body') }, p.def, p.socket); this.group.add(o);
      for (const n of MOVES) { const x = o.getObjectByName(`gear_${n}`); if (x) this.moving[p.id] = x; } this.moving[`${p.id} at`] = o;
    }
    this.key = l.parts.map((p) => `${p.i}${p.socket}${p.depth}`).join() + scale;
    this.high = Math.max(0, ...l.parts.filter((p) => p.type === 'top').map((p) => p.depth * 0.055 + p.def.size[1])); this.low = Math.max(0, ...l.parts.filter((p) => p.type === 'under').map((p) => p.def.size[1])); // how far they stand out of the board
  }

  /** `gear`: sim/Gear.js, where they are at work; none on her back. */
  update(dt, gear = null, speed = 0) {
    const m = this.moving; this.time = (this.time ?? 0) + dt;
    if (m.fan) m.fan.rotation.z += dt * (3 + 1.6 * Math.min(25, speed)) * (gear ? 1 : 0);
    if (m.gyro) m.gyro.rotation.y += dt * (gear ? 26 : 2);
    if (m.flywheel) m.flywheel.rotation.x += dt * (gear ? 1 + 40 * gear.wound + (gear.giving > 0 ? 30 : 0) : 0);
    if (m.spider) { const up = this.up = (this.up ?? 0) + ((gear?.walking ? 1 : 0) - (this.up ?? 0)) * (1 - Math.exp(-14 * dt)); m.spider.children.forEach((l, i) => { const w = (gear?.gait ?? 0) * 2.2 + (i % 2 ? Math.PI : 0) + (i > 3 ? Math.PI : 0); l.scale.setScalar(1 + 2.3 * up); l.rotation.y = l.userData.yaw + up * 0.34 * Math.sin(w); l.rotation.z = up * 0.3 * Math.max(0, Math.cos(w)); }); }
    if (m.dragon) { const open = this.wide = (this.wide ?? 0) + ((gear && gear.airborne > 0.12 ? 1 : 0) - (this.wide ?? 0)) * (1 - Math.exp(-9 * dt)), b = gear?.beat ?? 9, beat = b < 0.5 ? Math.sin(b / 0.5 * Math.PI * 2) * -0.9 : 0.08 * Math.sin(this.time * 5); for (const l of m.dragon.children) { l.rotation.z = l.userData.side * (1.42 - 1.2 * open + open * beat); l.scale.setScalar(0.42 + 0.95 * open); } }
    if (m.glove) { const t = gear?.hit ?? 9; m.glove.position.y = 0.045 + (t < 0.35 ? 0.55 * Math.sin(Math.min(1, t / 0.35) * Math.PI) : 0); m.glove.scale.setScalar(t < 0.35 ? 1 + 1.1 * Math.sin(t / 0.35 * Math.PI) : 1); }
    if (m.tank) m.tank.rotation.z = gear ? 1.6 * gear.slosh.x + 0.06 * Math.sin(this.time * 7) * Math.min(1, speed / 6) : 0;
    const t = this.time, go = gear ? Math.min(1, speed / 12) : 0, me = (id) => gear?.more[id]?.me;
    if (m.jelly) { const a = gear ? 0.9 * gear.slosh.x : 0, w = 0.05 + 0.1 * go; m.jelly.rotation.set(w * Math.sin(t * 13), 0, a + w * Math.sin(t * 11)); m.jelly.scale.set(1 - 0.5 * w * Math.sin(t * 15), 1 + w * Math.sin(t * 15), 1 - 0.5 * w * Math.sin(t * 15)); }
    if (m.kite) { m.kite.rotation.y = (0.1 + 0.4 * go) * Math.sin(t * 7); m.kite.rotation.x = 0.5 * (1 - go); }
    if (m.rotor) m.rotor.rotation.y += dt * (me('rotor')?.on ? 46 : gear ? 6 : 0);
    if (m.disco) m.disco.rotation.y += dt * 1.7; if (m.ufo) m.ufo.rotation.y += dt * (gear?.airborne > 0.1 ? 9 : 2);
    if (m.flag) { m.flag.rotation.y = (0.12 + 0.2 * go) * Math.sin(t * (5 + 9 * go)); m.flag.rotation.x = -0.7 * (1 - go); }
    if (m.bubbles) m.bubbles.rotation.x += dt * 2.2; if (m.bees) { m.bees.rotation.y += dt * (me('bees')?.on ? 13 : 3); m.bees.position.y = 0.11 + 0.012 * Math.sin(t * 9); m.bees.scale.setScalar(me('bees')?.on ? 1.35 : 1); }
    if (m.toaster) { const u = me('toaster')?.up ?? 9; m.toaster.position.y = 0.1 + (u < 0.9 ? 1.5 * Math.sin((u / 0.9) * Math.PI) : 0); m.toaster.rotation.x = u < 0.9 ? u * 14 : 0; }
  }
}

/** What trails after her: fire out of the rocket, the chute, and the pig on its string. In the world, not on the board. */
export class GearTrail {
  constructor(scene) {
    this.group = new THREE.Group(); scene.add(this.group);
    const hot = (c, r, l) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, l, 20, 1, true).translate(0, -l / 2, 0).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); m.castShadow = false; return m; };
    this.fire = new THREE.Group(); this.fire.add(hot(new THREE.Color(5, 1.6, 0.3), 0.055, 0.6), hot(new THREE.Color(6, 4.5, 2), 0.032, 0.34)); this.group.add(this.fire);
    this.makeChute(); this.makePig(); this.at = new THREE.Vector3(); this.hide();
  }
  hide() { this.fire.visible = this.chute.visible = this.cords.visible = this.pig.visible = this.string.visible = false; this.fresh = true; }

  makeChute() {
    const g = new THREE.SphereGeometry(1, 40, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color('#e0703c'), b = new THREE.Color('#f4ead6'); // it opens toward +Z reversed: its crown is at -Z
    for (let i = 0; i < p.count; i++) { const n = Math.floor(((Math.atan2(p.getZ(i), p.getX(i)) / 6.2832 + 1) % 1) * 10 + 1e-3) % 2 ? a : b, r = 1 + 0.03 * Math.cos(Math.atan2(p.getZ(i), p.getX(i)) * 10); p.setXYZ(i, p.getX(i) * r, p.getY(i), p.getZ(i) * r); c.set([n.r, n.g, n.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.translate(0, -0.25, 0); g.rotateX(-Math.PI / 2); g.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }); this.chute = new THREE.Mesh(g, mat); this.chute.castShadow = true; softenSun(this.chute);
    this.cords = this.lines(8); this.group.add(this.chute, this.cords);
  }
  lines(n) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#3a2a30' })); l.frustumCulled = false; return l; }
  makePig() {
    const pig = this.pig = new THREE.Group(), skinOf = (c, r = 0.32) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), pink = skinOf(PINK), dark = skinOf('#d2708f'), black = skinOf('#2a1a20', 0.2);
    const ball = (r, m, x, y, z, s = [1, 1, 1]) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), m); o.position.set(x, y, z); o.scale.set(...s); o.castShadow = true; pig.add(o); return o; };
    ball(0.17, pink, 0, 0, 0, [1, 0.94, 1.12]); ball(0.062, dark, 0, -0.01, 0.185, [1.1, 0.85, 0.55]); for (const s of [-1, 1]) {
      ball(0.013, black, s * 0.026, -0.008, 0.218, [0.8, 1.3, 0.5]); ball(0.017, black, s * 0.065, 0.06, 0.158); ball(0.05, pink, s * 0.1, 0.145, 0.05, [0.9, 1, 0.45]).rotation.z = -s * 0.6;
      for (const z of [-1, 1]) ball(0.04, dark, s * 0.075, -0.145, z * 0.08, [1, 1.1, 1]);
    }
    const tail = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 8, 20, 5), dark); tail.position.set(0, 0.03, -0.2); tail.rotation.y = 1.2; pig.add(tail); softenSun(pig);
    this.string = this.lines(8); this.group.add(pig, this.string);
  }

  /** `view`: the GearView on her board; `s`: the rider's state. */
  update(dt, view, gear, s, show, sparks = null) {
    if (!show || !gear.parts.length) { if (!this.fresh) this.hide(); return; }
    const m = view.moving, t = (this.time = (this.time ?? 0) + dt), v = _d.copy(s.velocity), speed = v.length(); this.fresh = false;
    const party = gear.blast > 0 && !!m['party at'], nitro = gear.more.nitro?.me.burn > 0, hot = nitro ? 'nitro at' : gear.more.exhaust?.me.on ? 'exhaust at' : null, fire = this.fire.visible = party || !!(gear.firing && m['rocket at']) || !!(hot && m[hot]);
    if (sparks && m['bubbles at'] && (this.blown = (this.blown ?? 0) + dt) > 0.09) { this.blown = 0; const o = m['bubbles at']; o.updateWorldMatrix(true, false); _w.set(0, 0.16, 0).applyMatrix4(o.matrixWorld); sparks.spawn(_w.x, _w.y, _w.z, v.x * 0.55 + Math.random() - 0.5, v.y * 0.55 + 1 + Math.random(), v.z * 0.55 + Math.random() - 0.5, 0.14 + 0.12 * Math.random(), 1.6, [1.1, 1.9, 2.4], -0.6); }
    if (fire) {
      const o = m[party ? 'party at' : gear.firing && m['rocket at'] ? 'rocket at' : hot]; o.updateWorldMatrix(true, false); this.fire.position.set(0, 0.075, -0.135).applyMatrix4(o.matrixWorld); o.matrixWorld.decompose(_w, this.fire.quaternion, _v); if (party && gear.way < 0) { this.fire.position.set(0, 0.066, 0.2).applyMatrix4(o.matrixWorld); this.fire.quaternion.multiply(ROUND); }
      this.fire.children.forEach((c, i) => c.scale.set(1 + 0.15 * Math.sin(t * 71 + i), 1 + 0.15 * Math.sin(t * 83), (0.8 + 0.3 * Math.random()) * (party || nitro || gear.firing ? 1 : 0.45)));
      if (sparks) { _v.set(0, 0, -9).applyQuaternion(this.fire.quaternion).add(s.velocity); for (let i = 0; i < (party ? 6 : 2); i++) sparks.spawn(this.fire.position.x, this.fire.position.y, this.fire.position.z, _v.x + 2 * Math.random() - 1, _v.y + 1.5 * Math.random(), _v.z + 2 * Math.random() - 1, 0.1 + 0.08 * Math.random(), party ? 0.8 : 0.35, party ? PARTY[Math.floor(Math.random() * 4)] : [4, 1.1, 0.22], 1); }
    }
    const open = gear.open, out = this.chute.visible = this.cords.visible = open > 0.03 && !!m['chute at'];
    if (out) {
      const o = m['chute at']; o.updateWorldMatrix(true, false); _w.set(0, 0.09, 0).applyMatrix4(o.matrixWorld); if (speed > 1) this.way = (this.way ?? new THREE.Vector3()).lerp(_v.copy(v).divideScalar(speed), 1 - Math.exp(-9 * dt)).normalize(); const way = this.way ??= new THREE.Vector3(0, 0, 1);
      const r = 0.12 + 0.5 * open, long = 0.5 + 1.8 * open; this.chute.position.copy(_w).addScaledVector(way, -long).addScaledVector(UP, 0.35 * open + 0.03 * Math.sin(t * 9)); _q.setFromUnitVectors(BACK, _v.copy(_w).sub(this.chute.position).normalize());
      this.chute.quaternion.copy(_q); this.chute.scale.set(r * (1 + 0.03 * Math.sin(t * 17)), r * (1 + 0.03 * Math.cos(t * 19)), r); this.chute.updateMatrixWorld();
      const a = this.cords.geometry.attributes.position; for (let i = 0; i < 8; i++) { const b = (i / 8) * 6.283 + 0.3; _v.set(Math.cos(b) * 0.97, Math.sin(b) * 0.97, 0).applyMatrix4(this.chute.matrixWorld); a.setXYZ(i * 2, _w.x, _w.y, _w.z); a.setXYZ(i * 2 + 1, _v.x, _v.y, _v.z); } a.needsUpdate = true;
    }
    const pig = this.pig.visible = this.string.visible = !!m['balloon at']; if (!pig) { this.fly = false; return; }
    { const o = m['balloon at']; o.updateWorldMatrix(true, false); _w.set(0, 0.08, 0).applyMatrix4(o.matrixWorld);
      _v.copy(_w).addScaledVector(UP, 0.95).addScaledVector(v, -0.022); _v.x += 0.55 * (this.side ??= 1); // beside her, out of the way of whoever looks on from behind
      if (!this.fly || this.at.distanceTo(_v) > 4) { this.at.copy(_v); this.sway?.set(0, 0, 0); this.fly = true; }
      const n = 3, h = Math.min(dt, 0.05) / n; for (let i = 0; i < n; i++) { this.at.addScaledVector(v, h); this.sway ??= new THREE.Vector3(); this.sway.addScaledVector(_v.clone().sub(this.at), 60 * h).multiplyScalar(Math.exp(-7 * h)); this.at.addScaledVector(this.sway, h); }
      this.pig.position.copy(this.at); this.pig.position.y += 0.02 * Math.sin(t * 2.3); this.pig.rotation.set(0.1 * Math.sin(t * 1.9), Math.atan2(v.x, v.z || 1) + 0.35 * Math.sin(t * 0.8), 0.12 * Math.sin(t * 2.7));
      const a = this.string.geometry.attributes.position; for (let i = 0; i < 8; i++) for (const j of [0, 1]) { const u = (i + j) / 8; a.setXYZ(i * 2 + j, _w.x + (this.at.x - _w.x) * u, _w.y + (this.at.y - 0.16 - _w.y) * u - 0.1 * Math.sin(Math.PI * u), _w.z + (this.at.z - _w.z) * u); } a.needsUpdate = true; }
  }
}
