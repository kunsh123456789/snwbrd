import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0);

/** Chase camera that follows the direction of travel, smoothed. */
export class CameraRig {
  constructor(camera, riderView) {
    this.camera = camera;
    this.view = riderView;
    this.distance = 6;
    this.height = 2.1;
    this.lookAhead = 0.8;          // small, so turning doesn't swing her across the screen
    this.heading = new THREE.Vector3(0, 0, 1); // along the slope, so the hill behind her never rises into view
    this.target = new THREE.Vector3();
    this._desired = new THREE.Vector3();
    this._dir = new THREE.Vector3();
    this.baseFov = camera.fov;
    this.roll = 0;
    this.snap();
  }

  snap() {
    this.heading.set(0, 0, 1);
    this.update(1, true);
  }

  update(dt, snap = false) {
    const rider = this.view.rider;
    const pos = this.view.group.position;

    // Heading: velocity along the snow when moving; when stopped, keep looking the way we were.
    const { velocity: v, groundNormal: n } = rider.state;
    this._dir.copy(v).addScaledVector(n, -v.dot(n));
    if (this._dir.lengthSq() < 1) {
      this._dir.copy(snap ? rider.state.forward : this.heading);
      this._dir.addScaledVector(n, -this._dir.dot(n));
    }
    if (this._dir.lengthSq() > 1e-6) {
      this._dir.normalize();
      this.heading.lerp(this._dir, snap ? 1 : 1 - Math.exp(-4 * dt)).normalize();
    }

    this._desired.copy(pos).addScaledVector(this.heading, -this.distance).addScaledVector(UP, this.height);
    const k = snap ? 1 : 1 - Math.exp(-6 * dt);
    this.camera.position.lerp(this._desired, k);
    this.target.copy(pos).addScaledVector(this.heading, this.lookAhead).addScaledVector(UP, 0.8);
    this.camera.lookAt(this.target);

    // Bank slightly into the lean and widen with speed.
    const s = rider.state;
    this.roll += (-0.07 * (s.grounded ? s.lean : 0) - this.roll) * (snap ? 1 : 1 - Math.exp(-5 * dt));
    this.camera.rotateZ(this.roll);
    const fov = this.baseFov + 13 * THREE.MathUtils.smoothstep(s.speed, 6, 26);
    this.camera.fov += (fov - this.camera.fov) * (snap ? 1 : 1 - Math.exp(-3 * dt));
    this.camera.updateProjectionMatrix();
  }
}
