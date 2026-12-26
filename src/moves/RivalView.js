import * as THREE from 'three';
import { painted } from '../wardrobe/painted.js';
import { LITE } from '../render/Lite.js';

const V = THREE.Vector3, _p = new V(), _u = new V(), _f = new V(), _x = new V(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), COATS = { teal: ['#d9643a', '#23262c'], violet: ['#efe6d6', '#6a4a9a'], racer: ['#2c56a0', '#f0ebe0'] };
const { sin, cos, PI, min, max } = Math, ease = (u) => u * u * (3 - 2 * u);

/** A rival as they are seen: somebody of the village's, sideways on a board, with their arms out. */
export class RivalView {
  constructor(scene, people) { Object.assign(this, { people }); this.group = new THREE.Group(); this.group.visible = false; scene.add(this.group); this.tilt = new THREE.Group(); this.group.add(this.tilt); this.all = {}; this.face = new V(0, 1, 0); }
  /** Made when they are first needed: there may be no model yet. */
  figure(id) {
    if (this.all[id] || !this.people.figure) return this.all[id]; const v = this.people.figure(id), [base, mark] = COATS[id], shape = new THREE.Shape(), w = 0.15, l = 0.62; shape.moveTo(-w, -l); shape.absarc(0, -l, w, PI, 2 * PI); shape.lineTo(w, l); shape.absarc(0, l, w, 0, PI); shape.lineTo(-w, -l);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.018, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 16 }).rotateX(PI / 2); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const o = max(0, Math.abs(P.getZ(i)) - 0.52); P.setY(i, P.getY(i) + 0.9 * o * o + 0.12 * o); } geo.computeVertexNormals();
    const board = new THREE.Group(), deck = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: base, roughness: 0.45 })), band = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.004, 0.1), new THREE.MeshStandardMaterial({ color: mark, roughness: 0.5 })); deck.castShadow = true; deck.receiveShadow = true; band.position.y = 0.006; const band2 = band.clone(); band.position.z = 0.1; band2.position.z = -0.1; board.add(deck, band, band2); board.position.y = 0.03;
    const g = new THREE.Group(); g.add(board, v.g); v.g.rotation.y = PI / 2; v.g.visible = true; this.tilt.add(g); g.visible = false; return this.all[id] = { v, g, board };
  }
  /** `r`: Rival.js. `way`: where it goes (Course.js); `normal`: which way is up in the air. */
  update(dt, r, way, normal) {
    const on = !!r.state, f = on && this.figure(r.who); this.group.visible = !!f; if (!f) return; for (const o of Object.values(this.all)) o.g.visible = o === f;
    way.point(r.x, r.s, _p); way.point(r.x, r.s + 1.4, _f); way.point(r.x + 0.7, r.s, _x).sub(_p); _f.sub(_p).normalize(); _f.addScaledVector(way.e, r.vx / max(6, r.v)); _f.normalize(); _u.crossVectors(_f, _x).normalize(); if (_u.y < 0) _u.negate(); this.face.lerp(r.up ? normal : _u, 1 - Math.exp(-9 * dt)).normalize();
    _f.addScaledVector(this.face, -_f.dot(this.face)).normalize(); _x.crossVectors(this.face, _f); this.group.position.copy(_p).addScaledVector(UP, r.y); this.group.quaternion.slerp(_q.setFromRotationMatrix(_m.makeBasis(_x, this.face, _f)), 1 - Math.exp(-14 * dt));
    // over on an edge, over in the air, or over on their face
    const a = r.up ? r.act : null, u = a ? ease(min(1, a.u)) : 0, fell = r.down ? min(1, (1.6 - r.down) / 0.2, r.down / 0.35) : 0; let x = 0, y = 0, z = -r.lean * 0.8, roll = 0, lift = 0; if (a) { if (a.name === 'Backflip') { x = -2 * PI * u; lift = 0.9 * sin(PI * u); } else if (a.name === '360') y = 2 * PI * u; else if (/ickflip/.test(a.name)) roll = 2 * PI * u * (/Double/.test(a.name) ? 2 : 1); }
    this.tilt.rotation.set(x, y, z); this.tilt.position.set(0, 0, 0); if (lift) { _p.set(0, 0.95, 0).applyEuler(_e.set(x, 0, 0)); this.tilt.position.set(0, 0.95 - _p.y, -_p.z); } if (fell) { this.tilt.rotation.x += 1.25 * fell; this.tilt.position.y += 0.12 * fell; }
    this.pose(dt, f, r, a, u, fell); f.board.rotation.z = roll; if (roll) f.board.position.y = 0.03 - 0.14 * sin(PI * u);
  }
  pose(dt, { v, board }, r, a, u, fell) {
    const { g, at } = v, t = performance.now() / 1000, grab = a && /Indy|Method/.test(a.name) ? sin(PI * min(1, u * 1.1)) : 0, tuck = r.up ? 0.35 + 0.55 * (a ? sin(PI * u) : 0) : 0.25 + 0.12 * sin(t * 1.7 + v.seed), w = v.seed;
    for (const b of v.moved) b.quaternion.copy(b.userData.clean); v.rest.setEffectiveWeight(1); v.walk.setEffectiveWeight(0); v.mixer.update(dt); for (const b of v.moved) b.userData.clean.copy(b.quaternion);
    g.position.set(0, 0, 0); at.spine.quaternion.multiply(_q.setFromAxisAngle(_u.set(1, 0, 0), 0.32 + 0.5 * grab)); at.neck.quaternion.multiply(_q.setFromAxisAngle(_u.set(0, 1, 0), -0.5)); at.head.quaternion.multiply(_q.setFromAxisAngle(_u, -0.75));
    this.tilt.updateWorldMatrix(true, true); const P = this.people, k = 1, leg = (s, x) => P.point(at, [[`thigh${s}`, `shin${s}`, [x * 0.62, -1, 0.35 + 1.1 * tuck]], [`shin${s}`, `foot${s}`, [x * 0.12, -1, -0.45 - 0.8 * tuck]]], k, g); leg('L', 1); leg('R', -1);
    const flail = fell * 0.5 * sin(t * 17); P.aim(at, 'L', [0.85, -0.42 + 0.2 * sin(t * 1.3 + w) + flail - 0.6 * grab, 0.32], [0.8, 0.1 + flail - 1.1 * grab, 0.5], k, g); P.aim(at, 'R', [-0.85, -0.4 + 0.2 * sin(t * 1.6 + w) - flail + 0.5 * grab, 0.25], [-0.8, 0.12 - flail + 0.5 * grab, 0.5], k, g);
    g.updateWorldMatrix(false, true); let low = 9; for (const s of ['L', 'R']) { at[`foot${s}`].getWorldPosition(_p); g.worldToLocal(_p); low = min(low, _p.y); } g.position.y = 0.03 + 0.09 - low * g.scale.y; board.position.y = 0.03;
    for (const m of v.meshes) { m.castShadow = !LITE.value; m.ink.visible = painted.on.value > 0.5; }
  }
}
const UP = new V(0, 1, 0);
