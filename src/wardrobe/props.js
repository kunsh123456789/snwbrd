import * as THREE from 'three';
import { Kit, aside } from '../lab/Kit.js';

/** One finger, where a fist has it standing up (her hands have all four of them in one piece). */
const digits = (n) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) g.add(new Kit().cyl(0.0095, 0.0105, 0.062, '#d3a084', { at: [0, 0.031, 0], sides: 10, vary: 0 }).ball(0.0096, '#d3a084', { at: [0, 0.062, 0], detail: 3, vary: 0 }).build()); return g; };
/** What she has in her hands or sits on for a pose. `carry`: 'board', 'mug', 'phone', 'watch'; `sit`: 'stool', 'sofa', 'bag'. Everything is in her own space, metres. */
const _v = new THREE.Vector3(), HELD = {
  board() { const b = new Kit(); b.box([0.2, 0.27, 0.01], '#b98455', { vary: 0.03 }).box([0.175, 0.225, 0.004], '#f6f0e2', { at: [0, -0.008, 0.007], vary: 0.01 }).box([0.08, 0.025, 0.014], '#c4933f', { at: [0, 0.125, 0.008], mat: 'metal' }); for (let i = 0; i < 5; i++) b.box([0.016, 0.016, 0.002], '#d9693a', { at: [-0.066, 0.07 - i * 0.036, 0.01], vary: 0 }).box([0.1, 0.005, 0.002], '#8b98a3', { at: [0.012, 0.07 - i * 0.036, 0.01], vary: 0 }); const g = b.build(); g.position.set(-0.02, 1.13, 0.31); g.rotation.set(-0.95, Math.PI, 0.1, 'YXZ'); return g; },
  finger: () => digits(1), fingers: () => digits(2),
  mug: () => new Kit().cyl(0.034, 0.038, 0.085, '#d9693a', { sides: 18 }).torus(0.025, 0.007, '#d9693a', { at: [-0.043, 0, 0] }).cyl(0.033, 0.033, 0.004, '#4a2b1d', { at: [0, 0.036, 0], sides: 18 }).build(),
  phone: () => new Kit().box([0.074, 0.15, 0.011], '#23151a', { vary: 0 }).box([0.03, 0.03, 0.004], '#ff9b3d', { at: [0.012, 0.045, -0.007], vary: 0 }).build(),
  watch() { const g = new THREE.Group(), lit = new THREE.Mesh(new THREE.PlaneGeometry(0.047, 0.047), new THREE.MeshBasicMaterial({ color: '#ffd9a8' })); lit.position.z = 0.0505; g.add(new Kit().box([0.058, 0.058, 0.014], '#23151a', { at: [0, 0, 0.043], vary: 0 }).torus(0.04, 0.009, '#d9693a', { sides: 18, rot: [Math.PI / 2, 0, 0] }).build(), lit); return g; },
}, SEATS = { // the top of each is at 0
  stool: () => new Kit().cyl(0.19, 0.2, 0.07, '#b5502f', { at: [0, -0.035, 0], sides: 18 }).cyl(0.03, 0.03, 0.4, '#3a3340', { at: [0, -0.24, 0], sides: 10 }).cyl(0.17, 0.12, 0.04, '#3a3340', { at: [0, -0.42, 0], sides: 18 }).build(),
  sofa: () => new Kit().box([1.7, 0.16, 0.62], '#8a4630', { at: [0, -0.08, -0.03] }).box([1.66, 0.24, 0.58], '#6e3726', { at: [0, -0.28, -0.05] }).box([1.7, 0.42, 0.18], '#8a4630', { at: [0, 0.16, -0.42], rot: [-0.24, 0, 0] }).box([0.18, 0.3, 0.66], '#6e3726', { at: [0.9, 0.0, -0.05] }).box([0.18, 0.3, 0.66], '#6e3726', { at: [-0.9, 0.0, -0.05] }).build(),
  bag: () => new Kit().ball(0.36, '#3f7f86', { at: [0, 0.16, -0.5], scale: [1.15, 0.8, 0.95], detail: 2, vary: 0.05 }).build(),
};
export class Props {
  constructor(group) { this.group = group; this.made = {}; }
  /** `name` in her hand, or nothing. Call it once her bones are where they go. */
  carry(name) {
    for (const [n, o] of Object.entries(this.made)) if (HELD[n]) o.visible = n === name;
    if (!name) return; const o = (this.made[name] ??= this.make(HELD[name])); if (name === 'board') return;
    const hand = (n) => (this[n] ??= this.group.getObjectByName(n) ?? this.group.getObjectByName(n.replace(/([LR])$/, '.$1'))), at = o.position, to = (b, v) => { b.updateWorldMatrix(true, true); return this.group.worldToLocal(b.getWorldPosition(v)); }; this.group.updateWorldMatrix(true, false);
    if (name === 'finger' || name === 'fingers') { let glove = null; this.group.traverse((m) => { if (/GLOVE/.test(m.name) && m.isMesh && m.visible) glove = m; }); o.children.forEach((f, i) => { const s = i ? 'L' : 'R', b = hand(`fingers${s}`), h = hand(`hand${s}`); to(b, f.position); to(h, _v); _v.subVectors(f.position, _v).normalize(); f.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), _v); f.position.addScaledVector(_v, -0.006); f.scale.set(glove ? 1.25 : 1, 1, glove ? 1.25 : 1); f.traverse((m) => { if (m.isMesh) m.material.color?.set(glove ? '#2b2b33' : '#ffffff'); }); }); }
    if (name === 'mug') { to(hand('handR'), at).add(_v.set(0.055, 0.05, 0.055)); o.rotation.set(-0.12, 0, 0); }
    if (name === 'phone') { to(hand('handR'), at).add(_v.set(0.05, 0.075, 0.05)); o.rotation.set(0.45, 0, 0.12); }
    if (name === 'watch') { to(hand('handL'), at); to(hand('forearmL'), _v); _v.subVectors(at, _v).normalize(); at.addScaledVector(_v, -0.012); const z = new THREE.Vector3(0, 0.25, 1).addScaledVector(_v, -(0.25 * _v.y + _v.z)).normalize(); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(_v, z), _v, z)); }
  }
  /** Something to sit on, under hips at height `y`; `k`: how far it has come up out of the floor. */
  sit(name, y = 0, k = 1) {
    for (const [n, o] of Object.entries(this.made)) if (SEATS[n]) o.visible = n === name && k > 0.02;
    if (name) { const o = (this.made[name] ??= this.make(SEATS[name])); o.position.y = name === 'bag' ? 0 : (y - 0.125) * k; o.scale.setScalar(Math.max(0.02, k)); }
  }
  make(how) { const o = aside(how); this.group.add(o); return o; }
  clear() { for (const o of Object.values(this.made)) { o.removeFromParent(); o.traverse((m) => { m.geometry?.dispose(); m.material?.dispose(); }); } this.made = {}; }
}
