import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0);

/** Chase camera that follows the direction of travel, smoothed. */
export class CameraRig {
  constructor(camera, riderView) {
    this.camera = camera;
    this.view = riderView;
    this.distance = 7;
    this.height = 2.6;
    this.lookAhead = 0.8;          // small, so turning doesn't swing her across the screen
    this.heading = new THREE.Vector3(0, 0, 1);
    this.target = new THREE.Vector3();
    this._desired = new THREE.Vector3();
    this._dir = new THREE.Vector3();
    this.snap();
  }

  snap() {
    this.heading.set(0, 0, 1);
    this.update(1, true);
  }

  update(dt, snap = false) {
    const rider = this.view.rider;
    const pos = this.view.group.position;

    // Heading: horizontal velocity when moving, board nose otherwise.
    const v = rider.state.velocity;
    this._dir.set(v.x, 0, v.z);
    if (this._dir.lengthSq() < 1) this._dir.set(rider.state.forward.x, 0, rider.state.forward.z);
    if (this._dir.lengthSq() > 1e-6) {
      this._dir.normalize();
      this.heading.lerp(this._dir, snap ? 1 : 1 - Math.exp(-4 * dt)).normalize();
    }

    this._desired.copy(pos).addScaledVector(this.heading, -this.distance).addScaledVector(UP, this.height);
    const k = snap ? 1 : 1 - Math.exp(-6 * dt);
    this.camera.position.lerp(this._desired, k);
    this.target.copy(pos).addScaledVector(this.heading, this.lookAhead).addScaledVector(UP, 0.8);
    this.camera.lookAt(this.target);
  }
}
