import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0);

/** Chase camera that follows the direction of travel, smoothed. Set `front` to ride ahead of her, looking back. */
export class CameraRig {
  constructor(camera, riderView, ground) {
    this.ground = ground;          // height of a world position above the snow
    this.up = new THREE.Vector3(0, 1, 0); // the lie of the land, smoothed: rollers and lips don't nod the camera
    this.camera = camera;
    this.view = riderView;
    this.distance = 6;
    this.height = 2.1;
    this.lookAhead = 0.8;          // small, so turning doesn't swing her across the screen
    this.heading = new THREE.Vector3(0, 0, 1); // along the slope, so the hill behind her never rises into view
    this.target = new THREE.Vector3();
    this._desired = new THREE.Vector3();
    this._dir = new THREE.Vector3();
    this.tilt = 0.25;              // rad, looks up from her toward the mountains
    this.baseFov = camera.fov;
    this.roll = 0;
    this.front = false;
    this.frontMix = 0;             // 0 = behind her, 1 = in front
    this._chest = new THREE.Vector3();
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
    const { velocity: v } = rider.state, n = this.up.lerp(rider.state.groundNormal, snap ? 1 : 1 - Math.exp(-1.5 * dt)).normalize();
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
    // In front: off the leading end of the board, round on the side her chest faces, and close.
    this.frontMix += ((this.front ? 1 : 0) - this.frontMix) * (snap ? 1 : 1 - Math.exp(-7 * dt));
    if (this.frontMix > 0.001) {
      this._chest.set(-1, 0, 0).applyQuaternion(this.view.group.quaternion);
      this._desired.copy(pos).addScaledVector(rider.state.lead, 1.9).addScaledVector(this._chest, 1.5).addScaledVector(UP, 1.15);
      this.frontPos = (this.frontPos ?? this._desired.clone().sub(pos)).lerp(this._desired.sub(pos), 1 - Math.exp(-5 * dt));
      this._dir.subVectors(this.camera.position, pos).lerp(this.frontPos, this.frontMix);
      this._dir.setLength(Math.max(this._dir.length(), 2.2)); // swing round her, not through her
      this.camera.position.copy(pos).add(this._dir);
      this.target.lerp(this._desired.copy(pos).addScaledVector(UP, 0.72), this.frontMix);
    } else this.frontPos = null;
    const clear = 1.1 - this.ground(this.camera.position); // over a crest, not through it
    if (clear > 0) this.camera.position.y += clear;
    this.camera.lookAt(this.target);
    this.camera.rotateX(this.tilt * (1 - this.frontMix));

    // Bank slightly into the lean and widen with speed.
    const s = rider.state;
    this.roll += (-0.07 * (s.grounded ? s.lean : 0) - this.roll) * (snap ? 1 : 1 - Math.exp(-5 * dt));
    this.camera.rotateZ(this.roll);
    const fov = this.baseFov + 13 * THREE.MathUtils.smoothstep(s.speed, 6, 26);
    this.camera.fov += (fov - this.camera.fov) * (snap ? 1 : 1 - Math.exp(-3 * dt));
    this.camera.updateProjectionMatrix();
  }
}
