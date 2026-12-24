import * as THREE from 'three';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _d = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const ease = (u) => u * u * u * (u * (6 * u - 15) + 10), QUICK = 1.0, LONG = 2.5, PACE = 420, HURRY = 5; // s the shortest and the longest one takes; m that add another second
export const poseOf = (at, look) => ({ p: at.clone(), q: new THREE.Quaternion().setFromRotationMatrix(_m.lookAt(at, look, UP)), fov: 50 });

/** The camera's way from one place to another, over the roofs and the trees, where the picture would else have gone dark. Whoever holds the camera goes on holding it: only what is drawn is moved, and put back after. */
export class Flight {
  /** `ground(x, z)`: how high the snow is there. */
  constructor(camera, ground) { Object.assign(this, { camera, ground }); this.a = this.b = null; this.t = 0; this.k = 1; this.kept = { p: new THREE.Vector3(), q: new THREE.Quaternion(), fov: 50 }; }
  now() { const c = this.camera; return { p: c.position.clone(), q: c.quaternion.clone(), fov: c.fov }; }
  get on() { return !!(this.a || this.b); }
  get done() { return this.t >= 1; }
  /** From `pose` to wherever the camera is held from now on. */
  from(pose, long = null) { this.a = pose; this.b = null; this.start(long); }
  /** From here to `pose`, and there it stays until `clear()`. */
  to(pose, long = null) { this.a = this.now(); this.b = pose; this.start(long); }
  start(long) { this.t = 0; this.k = 1; this.long = long; this.first = true; }
  hurry() { this.k = HURRY; }
  clear() { this.a = this.b = null; this.t = 1; }
  /** Before every picture; the camera must have been held where it now is for one, so the first counts for nothing. */
  step(dt) {
    if (!this.on) return; if (this.first) { this.first = false; return; } const c = this.camera; this.long ??= Math.min(LONG, QUICK + this.a.p.distanceTo(this.b?.p ?? c.position) / PACE);
    this.t = Math.min(1, this.t + Math.min(dt, 0.05) * this.k / this.long); if (this.t >= 1 && !this.b) this.clear();
  }
  put() {
    if (!this.on) return false; const c = this.camera, was = this.kept; was.p.copy(c.position); was.q.copy(c.quaternion); was.fov = c.fov;
    const a = this.a, b = this.b ?? was, far = a.p.distanceTo(b.p);
    const e = ease(this.t), bump = Math.sin(Math.PI * e); c.position.lerpVectors(a.p, b.p, e); c.position.y += bump * Math.min(0.11 * far, 60); const low = this.ground(c.position.x, c.position.z) + 1.2; if (far > 12 && c.position.y < low) c.position.y = low + 0; c.quaternion.copy(a.q).slerp(b.q, e);
    if (far > 40) { _d.subVectors(b.p, a.p).normalize(); _d.y -= 0.12; _q.setFromRotationMatrix(_m.lookAt(a.p, _d.add(a.p), UP)); c.quaternion.slerp(_q, 0.72 * bump * bump); } // on the way, where it is going
    c.fov = a.fov + (b.fov - a.fov) * e + Math.min(16, far * 0.05) * bump; c.updateProjectionMatrix(); c.updateMatrixWorld(true); return true;
  }
  back() { const c = this.camera, w = this.kept; c.position.copy(w.p); c.quaternion.copy(w.q); c.fov = w.fov; c.updateProjectionMatrix(); c.updateMatrixWorld(true); }
}
