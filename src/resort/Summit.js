import * as THREE from 'three';
import { RAPIER } from '../physics/PhysicsWorld.js';
import { Kit, picture } from './Kit.js';
import { board } from './Village.js';
import { calm } from './calm.js';
import { flames } from '../render/flames.js';
import { ground } from '../wild/land.js';
import { GATES, TOP, edge, gateOf, drawMountain } from './trails.js';

const WOOD = '#7a5236', DARK = '#4c3527', SNOW = '#eef2f6', IRON = '#30363e', RED = '#a63d2f', STONE = '#77757c', GLOW = '#ffc873', ROPE = '#c8902f';
const EVERY = 3.2, MAP = { x: 21, z: -31, rot: 0.85 }, HUT = { x: -44.5, z: -64.5, rot: 1.885 }, FIRE = { x: -13, z: -56 };

/** The top of the mountain: where the lifts let her off, with a gate for every run round its edge (trails.js). */
export class Summit {
  constructor(scene, physics) {
    this.group = new THREE.Group(); scene.add(this.group); this.t = 0;
    this.walls = { boxes: [], circles: [], limits: { x: [-63, 63], z: [-107, 0.3] } };
    this.home = new THREE.Group(); this.group.add(this.home);
    this.gates = GATES.map((g) => this.gate(g)); this.rope(); this.post(); this.mapBoard(); this.hut(); this.fire();
    calm(this.group); this.solid(physics); this.frame('green');
  }
  height(x, z) { return ground(x, z); }
  /** Something built by itself, standing at x, z. `box`: [half width, half depth, height] of what of it is solid. */
  put(kit, x, z, rot = 0, box = null, to = this.home) {
    const g = kit.build(), y = this.height(x, z); g.position.set(x, y, z); g.rotation.y = rot; to.add(g);
    for (const m of g.children) m.castShadow = m.receiveShadow = true;
    if (box) this.walls.boxes.push({ x, z, hw: box[0], hd: box[1], h: box[2], rot, y });
    return g;
  }

  /** Two tree trunks with a beam across, the name of the run on it both ways, and small flags in its colour that show the way out. */
  gate(g) {
    const { run } = g, w = TOP.wide, k = new Kit(), out = new Kit();
    for (const s of [-1, 1]) {
      k.cyl(0.3, 0.25, 5.8, WOOD, { at: [s * w, 2.6, 0], sides: 10 }).ball(0.75, SNOW, { at: [s * w, 0.05, 0], scale: [1.25, 0.6, 1.1] }).cyl(0.29, 0.25, 0.22, SNOW, { at: [s * w, 5.58, 0], sides: 10 });
      k.cyl(0.33, 0.33, 0.55, run.color, { at: [s * w, 1.9, 0], sides: 12, skin: 'paint' }).cyl(0.33, 0.33, 0.12, '#ffffff', { at: [s * w, 2.3, 0], sides: 12, skin: 'paint' });
      k.box([0.12, 1.5, 0.12], DARK, { at: [s * (w - 0.55), 4.55, 0], rot: [0, 0, s * 0.8] });
    }
    k.cyl(0.22, 0.2, 2 * w + 1.5, WOOD, { at: [0, 5.15, 0], rot: [0, 0, Math.PI / 2], sides: 10 }).box([2 * w + 1.2, 0.16, 0.42], SNOW, { at: [0, 5.4, 0] });
    for (const s of [-1, 1]) k.box([0.05, 0.5, 0.05], IRON, { at: [s * 2.3, 4.8, 0] });
    if (run.off) for (const s of [-1, 1]) { // roped off, more or less
      k.cyl(0.05, 0.05, 1.3, '#e0b02a', { at: [s * 2.9, 0.6, 0.2], sides: 8 }).pipe([[s * w, 1.0, 0.1], [s * 3.8, 0.75, 0.2], [s * 2.9, 1.05, 0.2]], 0.03, '#e0b02a').pipe([[s * 2.9, 1.05, 0.2], [s * 2.8, 0.3, 0.3], [s * 2.2, 0.04, 0.7]], 0.03, '#e0b02a');
    }
    for (let i = 1; i <= 7; i++) for (const s of [-1, 1]) { // and on down, until it is out of sight
      const a = i * 6.5, side = s * (w + 0.4 + a * 0.05), x = g.x + g.dx * a + g.dz * side, z = g.z + g.dz * a - g.dx * side; if (run.id === 'green' && z > 0) continue; const y = this.height(x, z), h = 2;
      out.cyl(0.035, 0.03, h, '#e8e2d6', { at: [x, y + h / 2 - 0.2, z], sides: 6 }).box([0.62, 0.36, 0.02], run.color, { at: [x + 0.32 * g.dz, y + h - 0.42, z - 0.32 * g.dx], rot: [0, g.turn, 0], skin: 'paint' });
    }
    const group = this.put(k, g.x, g.z, g.turn, null, this.group), name = board(`${run.sign}  ${run.name.toUpperCase()}`, 6.2, 1.05, run.color, '#ffffff'); name.position.set(0, 4.1, 0.03); group.add(name);
    const small = board(run.off ? 'CLOSED. KEEP OUT' : `${run.level.toUpperCase()} RUN`, 2.7, 0.42, run.off ? '#e0b02a' : '#23262c', run.off ? '#23262c' : '#f4ecd9'); small.position.set(0, 3.36, 0.03); group.add(small);
    const flags = out.build(); this.home.add(flags); for (const m of flags.children) m.castShadow = true;
    for (const s of [-1, 1]) this.walls.circles.push({ x: g.x + s * g.dz * w, z: g.z - s * g.dx * w, r: 0.32, h: 5, y: group.position.y });
    return { ...g, group, y: group.position.y };
  }

  /** Posts and rope round the edge. */
  rope() {
    const k = new Kit(); this.fence = [];
    for (const way of edge()) for (let i = 1; i < way.length; i++) {
      const [a, b] = [way[i - 1], way[i]], long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(long / EVERY)), at = (t) => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return [x, this.height(x, z), z]; };
      for (let j = 0; j < n; j++) {
        const [x, y, z] = at(j / n), [u, v, w] = at((j + 1) / n); k.cyl(0.075, 0.06, 1.45, WOOD, { at: [x, y + 0.52, z], sides: 7 }).cyl(0.09, 0.07, 0.09, SNOW, { at: [x, y + 1.27, z], sides: 7 });
        for (const h of [1.05, 0.62]) k.pipe([[x, y + h, z], [(x + u) / 2, (y + v) / 2 + h - 0.1, (z + w) / 2], [u, v + h, w]], 0.022, ROPE);
      }
      const mid = at(0.5); this.walls.boxes.push({ x: mid[0], z: mid[2], hw: long / 2, hd: 0.1, h: 1.3, rot: Math.atan2(a[1] - b[1], b[0] - a[0]), y: Math.min(at(0)[1], at(1)[1]), rail: true, prop: {} }); // `prop`: the camera looks over it
    }
    this.put(k, 0, 0).position.set(0, 0, 0);
  }

  /** The highest stone, a flag, and a post with a hand for every run. */
  post() {
    const k = new Kit(), at = [1.5, -50];
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 1.5 * (1 - i / 34), s = 0.62 - i * 0.012; k.ball(s, STONE, { at: [Math.cos(a) * r - 2.6, 0.12 + i * 0.075, Math.sin(a) * r], scale: [1.15, 0.72, 1], detail: 1, vary: 0.12 }); }
    k.ball(0.75, SNOW, { at: [-2.6, 2.05, 0], scale: [1, 0.45, 1] }).cyl(0.07, 0.05, 6.4, IRON, { at: [-2.6, 4.6, 0], sides: 10, mat: 'metal' }).ball(0.12, '#ffd89a', { at: [-2.6, 7.85, 0] });
    k.cyl(0.17, 0.13, 5.1, WOOD, { at: [1.8, 2.4, 0], sides: 10 }).cyl(0.17, 0.12, 0.16, SNOW, { at: [1.8, 5.0, 0], sides: 10 });
    const g = this.put(k, ...at); this.walls.circles.push({ x: at[0] - 2.6, z: at[1], r: 1.7, h: 3, y: this.height(...at) }, { x: at[0] + 1.8, z: at[1], r: 0.25, h: 4, y: this.height(...at) });
    GATES.forEach((t, i) => { // a hand points along its own x; read from either side
      const s = board(t.run.name, 1.75, 0.34, t.run.color, '#ffffff', true), hand = new THREE.Group(), to = Math.atan2(t.x - at[0] - 1.8, t.z - at[1]); s.position.set(1.0, 0, 0); hand.add(s); hand.position.set(1.8, 4.62 - i * 0.4, 0); hand.rotation.y = to - Math.PI / 2; g.add(hand);
    });
    const cloth = new THREE.PlaneGeometry(1.7, 1, 14, 6).translate(0.85, 0, 0); this.flag = new THREE.Mesh(cloth, new THREE.MeshStandardMaterial({ color: RED, side: THREE.DoubleSide, roughness: 0.9 })); this.flag.position.set(-2.55, 7.2, 0); this.flag.castShadow = true; this.rest = cloth.attributes.position.array.slice(); g.add(this.flag);
  }

  mapBoard() {
    const k = new Kit(), { x, z, rot } = MAP; for (const s of [-2.8, 2.8]) k.box([0.24, 4.7, 0.24], DARK, { at: [s, 2.2, -0.14] });
    k.box([5.9, 3.75, 0.1], DARK, { at: [0, 2.6, -0.08] }).box([6.5, 0.12, 1.1], DARK, { at: [0, 4.65, 0] }).box([6.6, 0.28, 1.2], SNOW, { at: [0, 4.84, 0] });
    const g = this.put(k, x, z, rot, [2.95, 0.2, 5]), map = picture(1200, 760, 5.6, 3.55, (c, w, h) => drawMountain(c, w, h)); map.position.set(0, 2.62, 0.01); g.add(map);
    this.mapAt = [x + Math.sin(rot) * 1.8, z + Math.cos(rot) * 1.8];
  }

  /** The patrol's hut, with a bench along its front. */
  hut() {
    const k = new Kit(), { x, z, rot } = HUT; k.box([5.4, 0.7, 4], STONE, { at: [0, 0.1, 0] }).box([5, 2.5, 3.6], WOOD, { at: [0, 1.65, 0], vary: 0.08 });
    for (let i = 0; i < 9; i++) k.box([5.06, 0.03, 3.66], DARK, { at: [0, 0.6 + i * 0.27, 0] });
    for (const s of [-1, 1]) k.box([6, 0.14, 2.75], DARK, { at: [0, 3.55, s * 1.16], rot: [s * 0.5, 0, 0] }).box([6.1, 0.34, 2.7], SNOW, { at: [0, 3.78, s * 1.16], rot: [s * 0.5, 0, 0] });
    k.box([5, 0.9, 1.7], WOOD, { at: [0, 3.2, 0] }).box([1.05, 1.95, 0.08], RED, { at: [-1.2, 1.4, 1.82] }).box([1.3, 0.85, 0.06], GLOW, { at: [1.1, 1.75, 1.82], mat: 'glow' }).box([1.44, 0.09, 0.12], DARK, { at: [1.1, 1.29, 1.85] }).box([1.44, 0.09, 0.12], DARK, { at: [1.1, 2.21, 1.85] }).box([0.06, 0.85, 0.09], DARK, { at: [1.1, 1.75, 1.85] });
    k.box([0.5, 1.6, 0.5], STONE, { at: [1.8, 4.3, -0.5] }).box([0.62, 0.16, 0.62], SNOW, { at: [1.8, 5.15, -0.5] }).box([2.3, 0.09, 0.5], WOOD, { at: [1.2, 0.5, 2.3] }); for (const s of [0.3, 2.1]) k.box([0.1, 0.5, 0.42], DARK, { at: [s, 0.25, 2.3] });
    const g = this.put(k, x, z, rot, [2.75, 2.1, 4.4]), s = board('SUMMIT HUT', 2.4, 0.44, '#23262c', '#f4ecd9'); s.position.set(0.2, 2.72, 1.86); g.add(s);
  }

  /** A fire in an iron bowl with logs to sit on, for whoever cannot make up their mind. */
  fire() {
    const k = new Kit(), { x, z } = FIRE; k.cyl(0.75, 0.5, 0.5, IRON, { at: [0, 0.35, 0], sides: 16, mat: 'metal' }); for (let i = 0; i < 5; i++) k.cyl(0.09, 0.09, 0.9, DARK, { at: [0, 0.6, 0], rot: [1.4, i * 1.257, 0], sides: 7 });
    for (const a of [0.4, 1.9, 3.5, 5]) k.cyl(0.27, 0.27, 1.9, WOOD, { at: [Math.sin(a) * 2.3, 0.22, Math.cos(a) * 2.3], rot: [0, a, Math.PI / 2], sides: 10 }).box([1.5, 0.1, 0.36], SNOW, { at: [Math.sin(a) * 2.3, 0.49, Math.cos(a) * 2.3], rot: [0, a, 0] });
    this.put(k, x, z); this.walls.circles.push({ x, z, r: 0.85, h: 1, y: this.height(x, z) }); this.fireAt = new THREE.Vector3(x, this.height(x, z) + 0.6, z);
    this.blaze = flames(1.05, 0.9, 1.5); this.blaze.group.position.copy(this.fireAt); this.home.add(this.blaze.group);
  }

  /** What she can ride into: gate posts, ropes, hut and stones. The way out is always by a gate. */
  solid(physics) {
    const body = physics.world.createRigidBody(RAPIER.RigidBodyDesc.fixed()), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
    const add = (shape, x, y, z, rot = 0) => physics.world.createCollider(shape.setTranslation(x, y, z).setRotation(q.setFromAxisAngle(up, rot)).setFriction(0.05).setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min), body);
    for (const b of this.walls.boxes) { const h = b.rail ? 4 : b.h, thick = b.rail ? 0.15 : b.hd; add(RAPIER.ColliderDesc.cuboid(b.hw, h / 2 + 0.5, thick), b.x, b.y + h / 2 - 0.5, b.z, b.rot); }
    for (const c of this.walls.circles) add(RAPIER.ColliderDesc.cylinder(c.h / 2 + 0.3, c.r), c.x, c.y + c.h / 2 - 0.3, c.z);
  }

  /** The hill below is always the one she is on. So that the right gate stands above it, all the others are put away on a run that is not the one under the lift. `id`: the run, or null: no gate at all. */
  frame(id) {
    const home = id === 'green'; this.home.visible = home; this.id = id;
    for (const g of this.gates) { const mine = g.run.id === id, o = g.group; o.visible = home || mine; if (home) { o.position.set(g.x, g.y, g.z); o.rotation.y = g.turn; } else if (mine) { const s = gateOf('green'); o.position.set(s.x, this.height(s.x, s.z), s.z); o.rotation.y = 0; } }
  }

  update(dt, eye) {
    this.group.visible = eye.z < 330 || eye.y > -60; if (!this.group.visible || !this.home.visible) return; this.t += dt; const { t } = this, p = this.flag.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = this.rest[i * 3], y = this.rest[i * 3 + 1]; p.setXYZ(i, x * 0.97, y - 0.05 * x * x + 0.05 * Math.sin(t * 5 - x * 3), 0.2 * Math.min(1, x) * Math.sin(t * 6.3 - x * 4.2 + y)); } p.needsUpdate = true; this.flag.rotation.y = -0.5 + 0.2 * Math.sin(t * 0.6); this.blaze.set(t, 1 + 0.12 * Math.sin(t * 7) * Math.sin(t * 2.3));
  }
  /** On the little map, in world metres. */
  draw(g) {
    if (!this.home.visible) return; g.fillStyle = '#f8f1ea'; g.beginPath(); g.arc(TOP.x, TOP.z, TOP.r + 2, 0, 7); g.fill(); g.fillRect(-60, -14, 120, 14); g.strokeStyle = '#c8902f'; g.lineWidth = 0.8; for (const w of edge()) { g.beginPath(); w.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z))); g.stroke(); }
    for (const t of GATES) { g.strokeStyle = t.run.color; g.lineWidth = 3.4; g.beginPath(); g.moveTo(t.x - t.dz * TOP.wide, t.z + t.dx * TOP.wide); g.lineTo(t.x + t.dz * TOP.wide, t.z - t.dx * TOP.wide); g.stroke(); }
    g.fillStyle = '#7a4a34'; g.fillRect(51, 1, 11, 7); g.fillRect(-62, 0, 12, 9); g.beginPath(); g.arc(HUT.x, HUT.z, 2.6, 0, 7); g.arc(MAP.x, MAP.z, 1.6, 0, 7); g.fill();
  }
}
