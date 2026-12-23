import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit } from '../resort/Kit.js';
import { top, RAMP, BODY, HIGH, HALF } from '../sim/Groomer.js';

const WOOD = '#6b4a34', DARK = '#4a3326', STEEL = '#4a5663', IRON = '#2c343d', SNOW = '#eef2f6', GLOW = '#ffd89a', RED = '#c23f2f';

/** What stands on Harold's Leap and The Washboard: snowed-in cabins, the towers of the old lift with its last chairs, the groomer, and paint along every lip. */
export class RidesView {
  constructor(scene, { slope, terrain, ground, park, groomer, still = () => false }) {
    Object.assign(this, { slope, terrain, ground, park, groomer, still, t: 0, made: [] }); this.group = new THREE.Group(); scene.add(this.group);
    this.paint = new THREE.MeshStandardMaterial({ color: RED, roughness: 0.75 }); this.rebuild();
  }
  add(o) { this.group.add(o); this.made.push(o); return o; }

  rebuild(color = RED) {
    for (const o of this.made) { o.removeFromParent(); o.traverse((m) => m.geometry?.dispose()); } this.made = []; this.paint.color.set(color); this.machine = null;
    const T = this.terrain; for (const f of T.features) if (f.type === 'roof') this.cabin(f, color);
    for (const l of this.park.lines) if (l.kind === 'cable') this.lift(l);
    this.lips(); if (this.groomer.plan) this.machine = this.add(this.build()); this.update(0);
  }

  /** The end of it that looks down the hill; the rest is under the snow. Upright, and its roof falls the way the slope does. */
  cabin(f, color) {
    const s = f.s + f.run + f.long, w = 2 * f.half, k = new Kit(), high = 3.35, tilt = this.slope.angle, foot = this.ground.point(this.terrain.lane(f.lane, s + 1.1), s + 1.1), roof = this.ground.point(this.terrain.lane(f.lane, s - 0.4), s - 0.4), up = roof.y - foot.y;
    k.box([w + 0.5, up + 1.1, 0.3], WOOD, { at: [0, up / 2 - 0.55, -0.32], vary: 0.05 });
    for (let y = 0.3; y < up - 0.1; y += 0.36) k.cyl(0.17, 0.17, w + 1.0, y % 0.72 < 0.36 ? WOOD : '#5d3f2c', { at: [0, y, -0.18], rot: [0, 0, Math.PI / 2], sides: 12 }); // logs, crossing at the corners
    for (const x of [-1, 1]) for (let y = 0.48; y < up - 0.1; y += 0.36) k.cyl(0.16, 0.16, 1.3, DARK, { at: [x * (w / 2 + 0.12), y, -0.55], rot: [Math.PI / 2, 0, 0], sides: 12 });
    k.box([1.05, 1.95, 0.1], color, { at: [0, 0.98, 0.04], vary: 0.03 }).box([1.25, 2.1, 0.06], DARK, { at: [0, 1.02, 0.0] }).ball(0.05, '#c4933f', { at: [0.38, 0.95, 0.13] });
    for (const x of [-2.15, 2.15]) { k.box([1.35, 1.05, 0.06], DARK, { at: [x, 1.45, 0.02] }).box([1.15, 0.85, 0.06], GLOW, { at: [x, 1.45, 0.05], mat: 'glow', vary: 0.02 }).box([0.06, 0.9, 0.08], DARK, { at: [x, 1.45, 0.07] }).box([1.2, 0.06, 0.08], DARK, { at: [x, 1.45, 0.07] }).box([1.5, 0.12, 0.3], SNOW, { at: [x, 0.96, 0.14] }); for (const q of [-1, 1]) k.box([0.34, 1.05, 0.05], color, { at: [x + q * 0.88, 1.45, 0.06], vary: 0.04 }); }
    k.box([w + 0.7, 0.2, 1.5], DARK, { at: [0, up - 0.12, -0.25], rot: [tilt, 0, 0] }).box([w + 0.5, 0.26, 1.3], SNOW, { at: [0, up + 0.05, -0.3], rot: [tilt, 0, 0] });
    for (let i = 0; i < 13; i++) { const l = 0.2 + 0.38 * Math.abs(Math.sin(i * 2.7)); k.cyl(0.035, 0.002, l, '#bfe0ee', { at: [-w / 2 + (i + 0.5) * w / 13, up - 0.34 - l / 2, 0.4], rot: [Math.PI, 0, 0], sides: 6 }); }
    k.box([0.95, 2.4, 0.95], '#8d8f94', { at: [f.half + 1.35, up + 1.1, -4.2], skin: 'stone' }).box([1.1, 0.18, 1.1], '#6f7176', { at: [f.half + 1.35, up + 2.35, -4.2] }).box([1.0, 0.2, 1.0], SNOW, { at: [f.half + 1.35, up + 2.52, -4.2] });
    const g = k.build(); g.position.copy(foot); g.rotation.y = Math.atan2(this.terrain.lane(f.lane, s) - this.terrain.lane(f.lane, s - 8), 8); g.traverse((m) => { m.castShadow = m.receiveShadow = true; }); this.add(g);
  }

  /** Towers beside the cable, holding it up from below, and a few chairs nobody came back for. */
  lift(l) {
    const at = new THREE.Vector3(), dir = new THREE.Vector3(), foot = new THREE.Vector3(), n = l.pts.length, place = (d) => { const i = Math.min(n - 1, Math.round(d / 2)); at.copy(l.pts[i]); dir.subVectors(l.pts[Math.min(n - 1, i + 1)], l.pts[Math.max(0, i - 1)]); this.ground.point(...l.at[i], foot); return Math.atan2(dir.x, dir.z); };
    const put = (k, yaw, p) => { const g = k.build(); g.position.copy(p); g.rotation.y = yaw; g.traverse((m) => { m.castShadow = m.receiveShadow = true; }); return this.add(g); };
    { const yaw = place(0), k = new Kit(); k.box([1.5, 0.7, 1.1], '#8d8f94', { at: [0, 0.02, -1.1], skin: 'stone' }).box([1.3, 0.14, 0.9], SNOW, { at: [0, 0.42, -1.1] }).cyl(0.06, 0.06, 0.5, IRON, { at: [0, 0.2, -0.45], rot: [Math.PI / 2, 0, 0], mat: 'metal' }); put(k, yaw, foot); }
    const long = 2 * (n - 1);
    for (const d of this.terrain.towers(long, l.every)) {
      const yaw = place(d), k = new Kit(), h = at.y - foot.y, x = -1.6; k.cyl(0.24, 0.17, h + 1.9, STEEL, { at: [x, h / 2 - 0.45, 0], sides: 10, mat: 'metal' }).box([1.75, 0.16, 0.2], STEEL, { at: [x / 2 - 0.02, h - 0.32, 0], mat: 'metal' }).box([0.12, 0.14, 1.3], IRON, { at: [0, h - 0.2, 0], mat: 'metal' });
      for (const z of [-0.45, 0, 0.45]) k.cyl(0.085, 0.085, 0.07, '#23262c', { at: [0, h - 0.1, z], rot: [0, 0, Math.PI / 2], sides: 14 }); for (let y = 0.6; y < h; y += 0.42) k.box([0.34, 0.03, 0.03], '#8a949e', { at: [x, y, -0.25] });
      k.box([0.5, 0.14, 0.5], SNOW, { at: [x, h + 0.55, 0] }).cyl(0.55, 0.45, 0.5, '#8d8f94', { at: [x, 0.1, 0], sides: 8 }); put(k, yaw, foot).userData.breaks = h;
    }
    for (let d = 26 + l.every * 0.55, i = 0; d < long - 4; d += l.every, i++) { // under the cable, where she does not come
      if (i % 3 === 2) continue; const yaw = place(d), k = new Kit(), seat = '#7b4a2f', askew = [0.14, -0.22, 0.05][i % 3];
      k.pipe([[0, -0.03, 0], [0.12, -0.4, 0], [0, -0.9, -0.2]], 0.035, '#58636f', { mat: 'metal' }); for (const s of [-1, 1]) k.pipe([[0, -0.9, -0.2], [s * 0.6, -1.0, -0.22], [s * 0.6, -1.75, -0.2], [s * 0.6, -1.78, 0.25]], 0.026, '#58636f', { mat: 'metal' });
      for (const y of [-1.18, -1.4]) k.box([1.22, 0.14, 0.035], seat, { at: [0, y, -0.2] }); for (const z of [-0.08, 0.08, 0.24]) k.box([1.22, 0.035, 0.13], seat, { at: [0, -1.76, z] }); k.box([1.15, 0.16, 0.42], SNOW, { at: [0, -1.65, 0.08] });
      const g = k.build(); g.position.copy(at); g.rotation.set(0, yaw, askew); g.traverse((m) => { m.castShadow = true; }); this.add(g);
    }
  }

  /** A painted line along the top of every wall, so that it can be seen coming. */
  lips() {
    const T = this.terrain, n = this.slope.normal, geos = [], rope = (list) => geos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(list.map(([x, s]) => this.ground.point(x, s).addScaledVector(n, 0.07))), list.length * 2, 0.045, 7));
    for (const p of T.pipes) for (const side of [-1, 1]) { const at = []; for (let s = p.from + 10; s <= p.to - 9; s += 3) at.push([T.lane(p.lane, s) + side * (p.half + 0.1), s]); rope(at); }
    for (const f of T.features) if (f.type === 'quarter') { const s = f.s + f.run - 0.3, at = []; for (let v = -f.half; v <= f.half + 0.01; v += f.half / 4) at.push([T.middle(f, s) + v, s]); rope(at); }
    if (geos.length) { const m = new THREE.Mesh(mergeGeometries(geos), this.paint); m.receiveShadow = true; this.add(m); }
  }

  /** The groomer and its ramp. Its foot is at 0, it goes along +z. */
  build() {
    const k = new Kit(), z0 = RAMP, mid = RAMP + BODY / 2, body = '#c8402c';
    for (const s of [-1, 1]) { k.box([0.62, 0.85, BODY + 0.3], '#23262c', { at: [s * 1.5, 0.45, mid], soft: 0.2 }); for (let i = 0; i < 12; i++) k.box([0.72, 0.07, 0.1], '#8a949e', { at: [s * 1.5, 0.9, z0 + 0.15 + i * 0.43], mat: 'metal' }); for (let i = 0; i < 5; i++) k.cyl(0.3, 0.3, 0.66, '#39434d', { at: [s * 1.5, 0.42, z0 + 0.55 + i * 0.98], rot: [0, 0, Math.PI / 2], sides: 16, mat: 'metal' }); }
    k.box([2.3, 0.75, BODY - 0.2], body, { at: [0, 1.1, mid], soft: 0.08 }).box([2.5, 0.7, 2.1], body, { at: [0, 1.72, z0 + BODY - 1.35], soft: 0.08 }).box([2.2, 0.5, 0.06], '#34495a', { at: [0, 1.78, z0 + BODY - 0.29] }); for (const s of [-1, 1]) k.box([0.06, 0.45, 1.5], '#34495a', { at: [s * 1.26, 1.78, z0 + BODY - 1.4] });
    k.box([2 * HALF, 0.12, BODY + 0.1], '#e0a33c', { mat: 'metal', at: [0, HIGH - 0.06, mid] }); for (let i = 0; i < 6; i++) k.box([0.34, 0.012, BODY - 0.2], '#23262c', { at: [-1.6 + i * 0.64, HIGH + 0.004, mid] }); // the plank over it all
    for (const s of [-1, 1]) for (const z of [z0 + 0.4, z0 + 2.2]) k.box([0.1, 0.9, 0.1], IRON, { at: [s * 1.1, HIGH - 0.55, z] });
    k.box([3.9, 0.95, 0.16], '#8a949e', { at: [0, 0.5, z0 + BODY + 0.75], rot: [-0.18, 0, 0], mat: 'metal' }).box([0.16, 0.16, 0.9], IRON, { at: [0.8, 0.55, z0 + BODY + 0.3] }).box([0.16, 0.16, 0.9], IRON, { at: [-0.8, 0.55, z0 + BODY + 0.3] });
    const N = 17; for (let i = 0; i < N; i++) { const a = i * RAMP / N, b = (i + 1) * RAMP / N, ya = top(a), yb = top(b), slant = Math.atan2(yb - ya, b - a); k.box([2 * HALF, 0.07, Math.hypot(b - a, yb - ya) - 0.03], i % 2 ? '#9aa3ad' : '#828b96', { mat: 'metal', at: [0, (ya + yb) / 2 - 0.035, (a + b) / 2], rot: [-slant, 0, 0], vary: 0.05 }); for (const s of [-1, 1]) k.box([0.1, 0.16, Math.hypot(b - a, yb - ya) + 0.02], body, { at: [s * (HALF + 0.02), (ya + yb) / 2 - 0.05, (a + b) / 2], rot: [-slant, 0, 0] }); }
    for (const u of [3, 5, 7.2]) { const y = top(u) - 0.1; for (const s of [-1, 1]) k.box([0.09, y, 0.09], IRON, { at: [s * 1.6, y / 2, u] }); k.box([3.2, 0.08, 0.08], IRON, { at: [0, y * 0.5, u] }); } k.box([3.4, 0.09, 1.3], '#8a949e', { at: [0, 0.06, 6.9], mat: 'metal' });
    const g = k.build(); g.traverse((m) => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; });
    this.lamp = new THREE.MeshBasicMaterial({ color: 0xffa020 }); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.2, 12), this.lamp); m.position.set(s * 1.75, HIGH - 0.02, z0 + BODY - 0.3); g.add(m); } return g;
  }

  update(dt) {
    const g = this.machine; if (!g) return; this.t += dt; const { groomer: G } = this, s = G.s, a = this.ground.point(G.middle(s + RAMP * 0.3), s + RAMP * 0.3), b = this.ground.point(G.middle(s + RAMP + BODY * 0.6), s + RAMP + BODY * 0.6), way = b.sub(a).normalize();
    const up = this.slope.normal.clone().addScaledVector(way, -this.slope.normal.dot(way)).normalize(), x = new THREE.Vector3().crossVectors(up, way); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, up, way)); g.position.copy(a).addScaledVector(way, -RAMP * 0.3);
    const on = this.still() || Math.sin(this.t * 7) > 0; this.lamp.color.setRGB(on ? 3.2 : 0.35, on ? 1.5 : 0.16, on ? 0.2 : 0.02);
  }
}
