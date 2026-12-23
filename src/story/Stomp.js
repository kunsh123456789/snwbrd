import * as THREE from 'three';
import { bend, born } from '../render/limbs.js';

const NAMES = ['thighR', 'shinR', 'footR', 'spine', 'chest', 'upper_armL', 'upper_armR'];
const _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _e = new THREE.Euler();
const SOLE = 0.3, { lerp } = THREE.MathUtils;             // m, how long her boot is
/** Her body for the Stamp: knee up, sole to his face, and the rest of her keeping her balance. On top of whatever clip she is in (Walker.over). */
export class Stomp {
  /** `lens()`: where his eyes are, in the world. */
  constructor(walker, stamp, lens) { Object.assign(this, { walker, stamp, lens }); walker.over = this; }
  undo() { this.was?.forEach((q, i) => this.bones[i].quaternion.copy(q)); this.was = null; }
  pose() {
    const { up, out } = this.stamp.leg, g = this.walker.group; if (up <= 0) return;
    this.bones ??= NAMES.map((n) => g.getObjectByName(n)); const [thigh, shin, foot, spine, chest, armL, armR] = this.bones; this.rest ??= born(g, foot); this.was = this.bones.map((b) => b.quaternion.clone());
    const q = g.getWorldQuaternion(new THREE.Quaternion()), side = new THREE.Vector3(1, 0, 0).applyQuaternion(q), front = new THREE.Vector3(0, 0, 1).applyQuaternion(q);
    const turn = (b, axis, a) => { b.parent.getWorldQuaternion(_r); b.quaternion.premultiply(_q.copy(_r).invert().multiply(new THREE.Quaternion().setFromAxisAngle(axis, a)).multiply(_r)); b.updateWorldMatrix(false, true); };
    turn(spine, side, -0.1 * up - 0.16 * out); turn(chest, side, -0.05 * up - 0.06 * out); turn(armL, front, 0.55 * up); turn(armR, front, -0.4 * up - 0.2 * out); // leaning back, arms out
    const hip = thigh.getWorldPosition(new THREE.Vector3()), from = foot.getWorldPosition(new THREE.Vector3()), way = this.lens().sub(hip).normalize();
    const knee = g.localToWorld(new THREE.Vector3(-0.07, 0.66, 0.36)), to = from.clone().lerp(knee, up).lerp(hip.clone().addScaledVector(way, 0.86), out);
    const flat = q.clone().multiply(_q.setFromEuler(_e.set(-lerp(0.95, Math.PI / 2 - 0.08, out), 0.1, 0, 'YXZ'))).multiply(this.rest);
    bend([thigh, shin, foot], to, front.clone().addScaledVector(side, -0.22).add(new THREE.Vector3(0, 0.5, 0)), foot.getWorldQuaternion(new THREE.Quaternion()).slerp(flat, up)); this.ankle = foot;
  }
  /** Her sole as he sees it: its middle on the screen, and how long it is there, px. */
  seen(camera) {
    if (!this.ankle) return null; const at = this.ankle.getWorldPosition(new THREE.Vector3()), eye = camera.position; at.addScaledVector(at.clone().sub(eye).normalize(), -0.06).y += 0.07;
    const d = at.distanceTo(eye), s = at.clone().project(camera); return { x: (s.x * 0.5 + 0.5) * window.innerWidth, y: (0.5 - s.y * 0.5) * window.innerHeight, d, long: SOLE * window.innerHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) };
  }
}
