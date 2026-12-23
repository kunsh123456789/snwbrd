import * as THREE from 'three';
import { Kit } from './Kit.js';
import { hillside } from './runs.js';
import { calm } from './calm.js';
import { Swings } from './LiftBodies.js';

const X = 57, BOTTOM = 786, TOP = 4, HALF = 1.9;         // world: where the line runs, its two ends, half the gap between the ropes
const EVERY = 48, GAP = 17, SPEED = 5;
const RIDE_HIGH = 3.75;                                // rope above the ground at the stations, so a seat passes at sitting height
const LENGTH = BOTTOM - TOP, LOOP = 2 * LENGTH + 2 * Math.PI * HALF;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How far to the side a lift has gone where the run beside it is another than its own: `off` m in the end, over the shoulder of the hill and out of sight. */
export const aside = (off, z) => off * (1 - smooth(330, 660, z));
export const sunk = (off, z) => { const d = Math.abs(aside(off, z)); return d * (0.05 + 0.0026 * d); };
const ground = (z) => hillside(z) - 0.1;
export const STATION = { x: X, z: BOTTOM };

/** The chairlift: a loop of chairs that never stops, up one side and down the other. */
export class Lift {
  constructor(scene) {
    this.group = new THREE.Group();
    scene.add(this.group);
    this.offset = 0;
    this.towers = [];
    for (let z = BOTTOM - 26; z > TOP + 20; z -= EVERY) this.towers.push(z);
    this.x = X; this.pace = SPEED; this.swings = new Swings(2.2);
    this.off = 0; const back = (z, way) => [...[-1, 1].map((s) => ({ x: X + s * 3.3, y: ground(z) + 2.2, z: z + way * 2.48, half: 2.2, r: 0.25 })), { x: X, y: ground(z) + 2.2, z, half: 2.2, r: 0.32 }, { x: X - 5.2, y: ground(z) + 1.3, z: z + way * 0.93, half: [1.05, 1.3, 0.95] }];
    this.solid = { name: 'chair', give: 0.5, parts: [{ at: [0, -2.5, -0.1], half: [0.64, 0.05, 0.24] }, { at: [0, -2.05, -0.36], half: [0.66, 0.5, 0.08] }, { at: [0, -2.2, -0.12], half: [0.66, 0.36, 0.3] }], // the last is what a walker goes by
      fixed: [...this.towers.map((z) => ({ x: X, y: ground(z) + 4.3, z, half: 4.8, r: 0.24 })), ...this.towers.map((z) => ({ x: X, y: ground(z) + 0.1, z, half: 0.35, r: 0.52 })), ...back(BOTTOM, 1), ...back(TOP, -1)] };
    this.buildTowers(); this.buildRope(); this.buildStation(BOTTOM, 1); this.buildStation(TOP, -1); this.buildChairs();
    this.lean(0); calm(this.group);
  }

  /** Height of the rope: up over the towers, hanging a little between them, and low at the stations. */
  rope(z) {
    const near = Math.min(BOTTOM - z, z - TOP), high = RIDE_HIGH + 5.2 * smooth(5, 26, near), t = ((BOTTOM - 26 - z) / EVERY) % 1;
    return ground(z) - sunk(this.off, z) + high - (near > 26 ? 2.6 * t * (1 - t) : 0);
  }

  buildTowers() {
    const k = new Kit(), steel = '#4a5663';
    k.cyl(0.24, 0.17, 9.6, steel, { at: [0, 4.3, 0], sides: 10, mat: 'metal' }).cyl(0.24, 0.24, 7, steel, { at: [0, -3.9, 0], sides: 10, mat: 'metal' }).box([2 * HALF + 0.9, 0.2, 0.26], steel, { at: [0, 8.95, 0], mat: 'metal' });
    for (const s of [-1, 1]) k.box([0.16, 0.16, 1.7], '#2c343d', { at: [s * HALF, 8.78, 0], mat: 'metal' });
    for (let y = 0.6; y < 8; y += 0.42) k.box([0.34, 0.03, 0.03], '#8a949e', { at: [0, y, -0.25] });
    k.cyl(0.55, 0.45, 0.7, '#8d8f94', { at: [0, 0.1, 0], sides: 8 }).box([0.5, 0.14, 0.5], '#eef2f6', { at: [0, 9.12, 0] }).box([2 * HALF + 0.8, 0.09, 0.32], '#eef2f6', { at: [0, 9.09, 0] });
    this.masts = []; for (const m of k.build().children) {
      const mesh = new THREE.InstancedMesh(m.geometry, m.material, this.towers.length); this.masts.push(mesh);
      mesh.castShadow = true; mesh.frustumCulled = false; this.group.add(mesh);
    }
  }

  buildRope() {
    this.cable = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x1c222a })); this.cable.frustumCulled = false; this.group.add(this.cable);
  }
  /** Where the line runs: straight up beside its own run, or away over the shoulder of the hill, `off` m to the side at the top. */
  lean(off) {
    this.off = off; const pts = [], o = new THREE.Object3D(), x = (z) => X + aside(off, z);
    for (const s of [-1, 1]) for (let z = TOP; z < BOTTOM; z += 4) { const b = Math.min(BOTTOM, z + 4); pts.push(x(z) + s * HALF, this.rope(z), z, x(b) + s * HALF, this.rope(b), b); }
    this.cable.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    for (const m of this.masts) { this.towers.forEach((z, i) => { o.position.set(x(z), ground(z) - sunk(off, z), z); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }
    if (this.top) this.top.visible = !off;
  }

  buildStation(z, way) {
    const k = new Kit(), RED = '#a63d2f', WOOD = '#6b4a34';
    k.torus(HALF, 0.09, '#23262c', { at: [0, RIDE_HIGH, 0], rot: [Math.PI / 2, 0, 0], sides: 32, tube: 8 }).cyl(HALF, HALF, 0.22, '#39434d', { at: [0, RIDE_HIGH, 0], sides: 24, mat: 'metal' }).cyl(HALF * 0.82, HALF * 0.82, 0.24, '#5d6873', { at: [0, RIDE_HIGH, 0], sides: 24 }).cyl(0.3, 0.3, RIDE_HIGH + 0.9, '#39434d', { at: [0, RIDE_HIGH / 2 + 0.4, 0], mat: 'metal' });
    const back = way * 3.1;                             // the machine house stands behind the wheel
    k.box([7.4, 2.5, 3.4], RED, { at: [0, RIDE_HIGH + 1.75, back * 0.42], skin: 'sheet' }).box([7.8, 0.34, 6.2], '#eef2f6', { at: [0, RIDE_HIGH + 3.14, back * 0.42] }).box([7.45, 0.16, 3.45], '#e9dfc8', { at: [0, RIDE_HIGH + 0.62, back * 0.42] });
    k.box([5.4, 0.8, 0.05], '#ffd89a', { at: [0, RIDE_HIGH + 2, back * 0.42 - way * 1.72], mat: 'glow', vary: 0.02 });
    { // its steel frame, a walkway with a rail under the machinery, vents, a lamp each side, and the motor showing below
      const y = RIDE_HIGH + 0.5, zc = back * 0.42; for (const s of [-1, 1]) for (const q of [-1, 1]) k.box([0.16, 2.6, 0.16], '#39434d', { at: [s * 3.72, RIDE_HIGH + 1.78, zc + q * 1.72] });
      for (const q of [-1, 1]) k.box([7.6, 0.22, 0.2], '#39434d', { at: [0, y, zc + q * 1.72] }).box([7.6, 0.14, 0.2], '#39434d', { at: [0, RIDE_HIGH + 2.96, zc + q * 1.76] });
      for (const s of [-1, 1]) { k.box([0.06, 0.9, 1.3], '#2c343d', { at: [s * 3.74, RIDE_HIGH + 1.8, zc] }); for (let i = 0; i < 6; i++) k.box([0.1, 0.05, 1.2], '#8a949e', { at: [s * 3.77, RIDE_HIGH + 1.45 + i * 0.14, zc], rot: [0, 0, s * -0.5] }); k.box([0.5, 0.05, 2.6], '#8a949e', { at: [s * 4.05, y, zc] }); for (const q of [-1.25, 0, 1.25]) k.pipe([[s * 4.28, y, zc + q], [s * 4.28, y + 1, zc + q]], 0.022, '#39434d'); for (const h of [0.5, 1]) k.pipe([[s * 4.28, y + h, zc - 1.25], [s * 4.28, y + h, zc + 1.25]], 0.022, '#39434d'); k.box([0.16, 0.16, 0.1], '#fff0cf', { at: [s * 3.2, RIDE_HIGH + 0.75, zc - way * 1.86], mat: 'glow' }); }
      k.box([1.5, 0.7, 1.0], '#4a5663', { at: [0, RIDE_HIGH + 0.38, 0] }).cyl(0.34, 0.34, 1.1, '#4a5663', { at: [1.1, RIDE_HIGH + 0.4, 0], rot: [0, 0, Math.PI / 2], sides: 16 }); for (let i = 0; i < 14; i++) { const a = i * 0.449; k.box([HALF * 0.92, 0.1, 0.09], '#8a949e', { at: [Math.cos(a) * HALF * 0.5, RIDE_HIGH - 0.14, Math.sin(a) * HALF * 0.5], rot: [0, -a, 0] }); } k.cyl(0.72, 0.6, 0.5, '#8d8f94', { at: [0, 0.2, 0], sides: 16 });
    }
    for (const s of [-1, 1]) k.box([0.36, RIDE_HIGH + 0.6, 0.36], WOOD, { at: [s * 3.3, (RIDE_HIGH + 0.6) / 2, back * 0.8] });
    k.box([2.1, 2.5, 1.9], WOOD, { at: [-5.2, 1.2, back * 0.3], vary: 0.09 }).box([2.5, 0.22, 2.3], '#eef2f6', { at: [-5.2, 2.55, back * 0.3] }).box([1.3, 0.75, 0.05], '#ffd89a', { at: [-5.2, 1.65, back * 0.3 - 0.97], mat: 'glow' }).box([1.3, 0.75, 0.05], '#ffd89a', { at: [-5.2, 1.65, back * 0.3 + 0.97], mat: 'glow' });
    const g = k.build();
    g.position.set(X, ground(z) + 0.1, z);
    this.group.add(g);
    if (way > 0) this.wheel = g; else this.top = g;
  }

  buildChairs() {
    const k = new Kit(), pipe = '#58636f', seat = '#7b4a2f', r = 0.028;
    k.pipe([[0, 0, 0], [0, -0.7, 0], [0, -0.95, -0.42], [0, -1.55, -0.42]], 0.04, pipe, { mat: 'metal' }).pipe([[-0.62, -1.55, -0.42], [0.62, -1.55, -0.42]], r, pipe, { mat: 'metal' });
    for (const s of [-1, 1]) k.pipe([[s * 0.62, -1.55, -0.42], [s * 0.62, -2.5, -0.34], [s * 0.62, -2.52, 0.12]], r, pipe, { mat: 'metal' }).pipe([[s * 0.62, -2.18, -0.36], [s * 0.62, -2.2, 0.1]], r, pipe, { mat: 'metal' });
    for (const [y, z] of [[-1.72, -0.4], [-1.96, -0.38], [-2.2, -0.36]]) k.box([1.26, 0.15, 0.035], seat, { at: [0, y, z], rot: [0.08, 0, 0] });
    for (const s of [-1, 1]) k.pipe([[s * 0.62, -1.9, -0.38], [s * 0.62, -1.96, 0.1], [s * 0.62, -2.02, 0.3]], 0.018, pipe, { mat: 'metal' }); k.pipe([[-0.62, -2.02, 0.3], [0.62, -2.02, 0.3]], 0.018, pipe, { mat: 'metal' }); // the bar across their laps
    for (const z of [-0.26, -0.1, 0.06]) k.box([1.26, 0.035, 0.13], seat, { at: [0, -2.5, z] });
    this.count = Math.floor(LOOP / GAP);
    this.pitch = LOOP / this.count;
    this.chairs = k.build().children.map((m) => { const mesh = new THREE.InstancedMesh(m.geometry, m.material, this.count); mesh.castShadow = true; mesh.frustumCulled = false; this.group.add(mesh); return mesh; });
    this.dummy = new THREE.Object3D(); this.dummy.rotation.order = 'YXZ';
  }

  /** Where the hanger of a chair is, `along` metres round the loop: up the left rope first, seen from the village. */
  at(along, out) {
    let d = ((along % LOOP) + LOOP) % LOOP;
    const bend = Math.PI * HALF;
    let x, z, face;
    if (d < LENGTH) { x = -HALF; z = BOTTOM - d; face = Math.PI; }
    else if ((d -= LENGTH) < bend) { const a = d / HALF; x = -HALF * Math.cos(a); z = TOP - HALF * Math.sin(a); face = Math.PI - a; }
    else if ((d -= bend) < LENGTH) { x = HALF; z = TOP + d; face = 0; }
    else { const a = (d - LENGTH) / HALF; x = HALF * Math.cos(a); z = BOTTOM + HALF * Math.sin(a); face = -a; }
    out.position.set(X + x + aside(this.off, Math.min(BOTTOM, Math.max(TOP, z))), this.rope(Math.min(BOTTOM, Math.max(TOP, z))), z);
    out.rotation.set(0, face, 0);
    return out;
  }

  update(dt, shown = true) {
    this.offset = (this.offset + SPEED * dt) % LOOP;
    this.swings.update(dt); if (!shown) return;
    for (let i = 0; i < this.count; i++) {
      this.swings.turn(i, this.at(this.offset + i * this.pitch, this.dummy)).updateMatrix();
      for (const m of this.chairs) m.setMatrixAt(i, this.dummy.matrix);
    }
    for (const m of this.chairs) m.instanceMatrix.needsUpdate = true;
  }

  /** Bring some chair to exactly `along` metres, and say which one it is. */
  line(along) { const i = Math.round((((along - this.offset) % LOOP) + LOOP) / this.pitch) % this.count; this.offset = (along - i * this.pitch + 2 * LOOP) % LOOP; return i; }
  along(i) { return (this.offset + i * this.pitch) % LOOP; }
}
export const LIFT_LENGTH = LENGTH;
