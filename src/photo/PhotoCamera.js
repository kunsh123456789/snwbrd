import * as THREE from 'three';

const { clamp } = THREE.MathUtils, UP = new THREE.Vector3(0, 1, 0);
export const FAR = 9, NEAR = 0.55, ROAM = 6;   // m: how far off it can stand, how close, and how far aside of her it can look

/**
 * The camera of the photo mode: round a point beside her, nearer and further, with a longer or a wider lens. `ground(x, z)` is how high the
 * snow lies, or null where there is none to mind; `blocked(x, y, z)` says what is inside a wall.
 */
export class PhotoCamera {
  constructor(camera) { this.camera = camera; this.spot = new THREE.Vector3(); this.aim = new THREE.Vector3(); this._d = new THREE.Vector3(); this._p = new THREE.Vector3(); }

  /** From where the game's camera stands now, about `spot`, the middle of her. */
  start(spot, { ground = null, blocked = null, far = FAR } = {}) {
    const c = this.camera; Object.assign(this, { ground, blocked, far }); this.spot.copy(spot); this.was = { p: c.position.clone(), q: c.quaternion.clone(), fov: c.fov, near: c.near };
    this.reset();
  }
  reset() {
    const d = this._d.subVectors(this.was.p, this.spot), r = d.length() || 1; this.aim.copy(this.spot); this.fov = 45; this.roll = 0;
    this.yaw = Math.atan2(d.x, d.z); this.pitch = clamp(Math.asin(clamp(d.y / r, -1, 1)), -0.25, 1.2); this.dist = clamp(r * 0.6, 2, Math.min(4.5, this.far)); // closer than in play, and through a longer lens
    this.place();
  }
  /** Pixels a finger or the mouse has gone. */
  turn(x, y) { this.yaw -= x * 0.006; this.pitch = clamp(this.pitch + y * 0.005, -0.6, 1.45); this.place(); }
  /** `by` more than 1 goes away from her. */
  zoom(by) { this.dist = clamp(this.dist * by, NEAR, this.far); this.place(); }
  /** Sideways, up and forwards, in m as the camera sees it. */
  slide(x, y, z = 0) {
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw); this.aim.x += c * x - s * z; this.aim.z += -s * x - c * z; this.aim.y += y;
    const d = this._d.subVectors(this.aim, this.spot), r = d.length(); if (r > ROAM) this.aim.copy(this.spot).addScaledVector(d, ROAM / r);
    this.place();
  }
  /** The middle of her is somewhere else now: he goes on looking at the same side of it. */
  follow(at) { this.aim.add(this._d.subVectors(at, this.spot)); this.spot.copy(at); this.place(); }
  lens(fov) { this.fov = clamp(fov, 14, 95); this.place(); }
  tilt(rad) { this.roll = clamp(rad, -0.7, 0.7); this.place(); }

  place() {
    const c = this.camera, { aim } = this, out = this._d.set(Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), Math.cos(this.yaw) * Math.cos(this.pitch)); let d = this.dist;
    if (this.ground) { const g = this.ground(aim.x, aim.z); if (aim.y < g + 0.05) aim.y = g + 0.05; }
    if (this.blocked) for (let t = 0.2; t < d; t += 0.1) if (this.blocked(aim.x + out.x * t, aim.y + out.y * t, aim.z + out.z * t)) { d = Math.max(0.3, t - 0.25); break; } // in front of a wall, not behind it
    c.position.copy(aim).addScaledVector(out, d);
    if (this.ground) { const over = this.ground(c.position.x, c.position.z) + 0.22 - c.position.y; if (over > 0) c.position.y += over; }
    c.up.copy(UP); c.lookAt(aim); c.rotateZ(this.roll); c.fov = this.fov; c.near = 0.08; c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
  /** As it was. */
  stop() { const c = this.camera, w = this.was; c.position.copy(w.p); c.quaternion.copy(w.q); c.fov = w.fov; c.near = w.near; c.updateProjectionMatrix(); c.updateMatrixWorld(); }
}
