import * as THREE from 'three';
import { Kit } from './Kit.js';
import { hillside, TERRACE } from './runs.js';
import { calm } from './calm.js';
import { Swings } from './LiftBodies.js';
import { aside, sunk } from './Lift.js';

const X = -56, BOTTOM = 785, TOP = 8, HALF = 2.3, EVERY = 70, SPEED = 4.5, GAP = 33;  // world metres, as in Lift.js
const LOW = 3.55, HIGH = 10.6;                          // the rope over the snow: in the stations, and out on the line
const LENGTH = BOTTOM - TOP, BEND = Math.PI * HALF, LOOP = 2 * (LENGTH + BEND);
const STEEL = '#59636d', IRON = '#2c343d', SNOW = '#eef2f6', RED = '#a63d2f', CREAM = '#e9dfc8', GLOW = '#ffd89a';
const ground = (z) => hillside(z) - 0.1;
const { smoothstep, clamp } = THREE.MathUtils;
/** Where its lower station stands, in the village's axes, and half its size. */
export const GONDOLA = { x: X, z: BOTTOM - TERRACE.z + 1, hw: 5.6, hd: 8 };

/** The gondola, on the other side of the slope from the chairlift: a glass-vaulted station and a loop of cabins. Scenery for now. */
export class Gondola {
  constructor(scene) {
    this.group = new THREE.Group(); scene.add(this.group);
    this.offset = 0; this.off = 0; this.o = new THREE.Object3D(); this.o.rotation.order = 'YXZ'; this.x = X; this.pace = SPEED; this.swings = new Swings(3.1);
    this.towers = []; for (let z = BOTTOM - 34; z > TOP + 25; z -= EVERY) this.towers.push(z);
    const { hw, hd } = GONDOLA, top = ground(TOP);
    this.solid = { name: 'cabin', give: 0.3, parts: [{ at: [0, -3.05, 0], half: [0.88, 1.16, 1.0] }],
      fixed: [...this.towers.map((z) => ({ x: X, y: ground(z) + HIGH / 2, z, half: HIGH / 2 + 0.3, r: 0.42 })), ...this.towers.map((z) => ({ x: X, y: ground(z) + 0.1, z, half: 0.45, r: 0.9 })), ...[-1, 1].map((s) => ({ x: X + s * hw, y: top + 1.6, z: TOP - 1, half: [0.2, 1.6, hd] })), { x: X, y: top + 1.6, z: TOP - 1 - hd, half: [hw, 1.6, 0.3] }] };
    this.line(); this.station(BOTTOM, 1); this.station(TOP, -1); this.cabins();
    this.lean(0); calm(this.group); this.update(0);
  }
  rope(z) {
    const near = Math.min(BOTTOM - z, z - TOP), t = (((BOTTOM - 34 - z) / EVERY) % 1 + 1) % 1;
    return ground(z) - sunk(this.off, z) + LOW + (HIGH - LOW) * smoothstep(near, 7, 34) - (near > 34 ? 5 * t * (1 - t) : 0);
  }
  many(kit, count, set) {
    return kit.build().children.map((m) => { const mesh = new THREE.InstancedMesh(m.geometry, m.material, count); mesh.castShadow = m.castShadow; mesh.frustumCulled = false; set?.(mesh); this.group.add(mesh); return mesh; });
  }
  line() {
    const k = new Kit(), H = HIGH + 0.2;
    k.cyl(0.5, 0.32, H, STEEL, { at: [0, H / 2 - 0.4, 0], sides: 12, mat: 'metal' }).cyl(0.5, 0.5, 7, STEEL, { at: [0, -3.8, 0], sides: 12, mat: 'metal' }).box([2 * HALF + 1.4, 0.34, 0.45], STEEL, { at: [0, H - 0.4, 0], mat: 'metal' }).box([2 * HALF + 1.4, 0.12, 0.5], SNOW, { at: [0, H - 0.17, 0] }).cyl(0.95, 0.8, 0.9, '#8d8f94', { at: [0, 0.1, 0], sides: 8 });
    for (const s of [-1, 1]) { k.box([0.2, 0.2, 2.8], IRON, { at: [s * HALF, H - 0.32, 0] }); for (let i = 0; i < 6; i++) k.cyl(0.2, 0.2, 0.12, IRON, { at: [s * HALF, H - 0.46, -1.2 + i * 0.48], rot: [0, 0, Math.PI / 2], sides: 8 }); }
    for (let y = 0.8; y < H - 1; y += 0.45) k.box([0.36, 0.03, 0.03], '#8a949e', { at: [0, y, -0.45] });
    this.masts = this.many(k, this.towers.length);
    this.cable = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x1c222a })); this.cable.frustumCulled = false; this.group.add(this.cable);
  }
  /** As in Lift.js. */
  lean(off) {
    this.off = off; const o = new THREE.Object3D(), x = (z) => X + aside(off, z); for (const m of this.masts) { this.towers.forEach((z, i) => { o.position.set(x(z), ground(z) - sunk(off, z), z); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }
    const pts = []; for (const s of [-1, 1]) for (let z = TOP; z < BOTTOM; z += 5) { const b = Math.min(BOTTOM, z + 5); pts.push(x(z) + s * HALF, this.rope(z), z, x(b) + s * HALF, this.rope(b), b); }
    this.cable.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); if (this.top) this.top.visible = !off;
  }
  /** Ribs of steel carrying a glass vault, open at the end the cabins come in by. */
  station(z, way) {
    const k = new Kit(), { hw, hd } = GONDOLA, up = 2.6, R = hw, rise = 0.86, mid = way * 1;
    k.box([2 * hw + 1, 0.3, 2 * hd + 1], '#77757c', { at: [0, 0.02, mid], vary: 0.03 });
    for (const s of [-1, 1]) { // stone plinth, and glazing above it with light behind
      k.box([0.4, 1.1, 2 * hd], '#77757c', { at: [s * hw, 0.6, mid], vary: 0.1 }).box([0.1, up - 1.1, 2 * hd - 0.2], '#9fc3d4', { at: [s * hw, 1.15 + (up - 1.1) / 2, mid], mat: 'metal', vary: 0.04 });
      k.box([0.5, 0.26, 2 * hd + 0.3], RED, { at: [s * hw, up, mid], vary: 0.02 });
    }
    for (let i = 0; i <= 8; i++) { const v = mid - hd + i * (hd / 4); k.torus(R, 0.13, i % 8 ? CREAM : RED, { at: [0, up, v], scale: [1, rise, 1], arc: Math.PI, sides: 22, tube: 5 }); for (const s of [-1, 1]) k.box([0.24, up, 0.26], IRON, { at: [s * hw, up / 2, v] }); }
    for (const a of [0.55, 1.05, 1.571, 2.09, 2.59]) k.box([0.1, 0.1, 2 * hd], CREAM, { at: [Math.cos(a) * R, up + Math.sin(a) * R * rise, mid] });
    k.add(new THREE.CylinderGeometry(R, R, 2 * hd - 0.1, 26, 1, true, -Math.PI / 2, Math.PI), '#bfe0ee', { at: [0, up, mid], rot: [-Math.PI / 2, 0, 0], scale: [1, 1, rise], mat: 'glass', vary: 0 });
    for (let i = 0; i < 7; i++) { const a = 1.571 + (i - 3) * 0.17; k.box([1.02, 0.22, 2 * hd + 0.5], SNOW, { at: [Math.cos(a) * (R + 0.16), up + Math.sin(a) * (R + 0.16) * rise, mid], rot: [0, 0, (a - 1.571) * rise], vary: 0.01 }); } // snow lies along the top
    k.cyl(HALF, HALF, 0.26, IRON, { at: [0, LOW + 0.25, 0], sides: 24, mat: 'metal' }).cyl(HALF * 0.8, HALF * 0.8, 0.3, STEEL, { at: [0, LOW + 0.25, 0], sides: 24 }).cyl(0.4, 0.4, LOW + 1.4, STEEL, { at: [0, (LOW + 1.4) / 2, 0] }).box([3, 1, 5], RED, { at: [0, LOW + 1.5, way * -1.2], vary: 0.03 });
    const f = mid + way * hd; // the front people go in by
    for (let i = 0; i < 8; i++) { const x = -hw + (i + 0.5) * (hw / 4), top = up + Math.sqrt(Math.max(0, 1 - (x / R) ** 2)) * R * rise - 0.15; if (Math.abs(x) > 2.2) k.box([hw / 4 - 0.14, top - 0.2, 0.08], '#ffd89a', { at: [x, top / 2 + 0.1, f], mat: 'glow', vary: 0.05 }); else k.box([hw / 4 - 0.14, top - 2.9, 0.08], '#ffd89a', { at: [x, 2.9 + (top - 2.9) / 2, f], mat: 'glow', vary: 0.05 }); k.box([0.14, top, 0.2], IRON, { at: [x - hw / 8, top / 2, f] }); }
    k.box([2 * hw, 0.24, 0.3], IRON, { at: [0, 2.8, f] }).box([5.6, 2.6, 0.06], '#2b3440', { at: [0, 1.4, f - way * 0.5] }).box([6.2, 0.16, 2], RED, { at: [0, 2.95, f + way * 0.9], vary: 0.02 }).box([6.3, 0.2, 2.1], SNOW, { at: [0, 3.13, f + way * 0.9] });
    const g = k.build(); g.position.set(X, ground(z) + 0.1, z); this.group.add(g); if (way < 0) this.top = g;
  }
  cabins() {
    const k = new Kit(), Y = -3.05;                       // the middle of the cabin under the rope
    k.pipe([[0, 0, 0], [0, -1.0, 0.0], [0, -1.55, 0]], 0.06, STEEL, { mat: 'metal' }).box([0.3, 0.3, 0.9], IRON, { at: [0, 0.02, 0] });
    k.box([1.75, 0.6, 2.0], RED, { at: [0, Y - 0.75, 0], vary: 0.02 }).box([1.6, 0.16, 1.86], IRON, { at: [0, Y - 1.1, 0] }).box([1.7, 0.14, 1.95], RED, { at: [0, Y + 1.02, 0] }).box([1.5, 0.14, 1.75], SNOW, { at: [0, Y + 1.16, 0] }).box([1.62, 1.32, 1.86], '#33424f', { at: [0, Y + 0.24, 0], mat: 'metal', vary: 0.02 });
    for (const s of [-1, 1]) for (const t of [-1, 1]) k.box([0.12, 1.5, 0.12], CREAM, { at: [s * 0.82, Y + 0.25, t * 0.94] });
    for (const s of [-1, 1]) k.box([0.03, 1.2, 0.05], CREAM, { at: [s * 0.83, Y + 0.25, 0] }).box([0.06, 1.0, 0.3], IRON, { at: [s * 0.94, Y - 0.5, 0.62] });
    this.count = Math.floor(LOOP / GAP); this.pitch = LOOP / this.count; this.meshes = this.many(k, this.count);
  }
  at(along, out = this.o) {
    let d = ((along % LOOP) + LOOP) % LOOP, x, z, face;
    if (d < LENGTH) { x = HALF; z = BOTTOM - d; face = Math.PI; }
    else if ((d -= LENGTH) < BEND) { const a = d / HALF; x = HALF * Math.cos(a); z = TOP - HALF * Math.sin(a); face = Math.PI + a; }
    else if ((d -= BEND) < LENGTH) { x = -HALF; z = TOP + d; face = 0; }
    else { const a = (d - LENGTH) / HALF; x = -HALF * Math.cos(a); z = BOTTOM + HALF * Math.sin(a); face = a; }
    out.position.set(X + x + aside(this.off, clamp(z, TOP, BOTTOM)), this.rope(clamp(z, TOP, BOTTOM)), z); out.rotation.set(0, face, 0);
    return out;
  }
  along(i) { return (this.offset + i * this.pitch) % LOOP; }
  update(dt) {
    this.swings.update(dt);
    this.offset = (this.offset + SPEED * dt) % LOOP;
    for (let i = 0; i < this.count; i++) { this.swings.turn(i, this.at(this.offset + i * this.pitch)).updateMatrix(); for (const m of this.meshes) m.setMatrixAt(i, this.o.matrix); }
    for (const m of this.meshes) m.instanceMatrix.needsUpdate = true;
  }
}
