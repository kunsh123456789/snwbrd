import * as THREE from 'three';

/**
 * Draws every force applied through the rider's force API as an arrow.
 * Arrow length is the force relative to the rider's weight (1 body-weight = 1.5 m).
 */
export class ForceDebug {
  constructor(scene, rider) {
    this.scene = scene;
    this.rider = rider;
    this.pool = [];
    this.enabled = false;
    this._dir = new THREE.Vector3();
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) for (const a of this.pool) a.visible = false;
  }

  update() {
    if (!this.enabled) return;
    const forces = this.rider.debugForces;
    const weight = Math.max(1, this.rider.state.mass * 9.81);
    while (this.pool.length < forces.length) {
      const a = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), 1, 0xffffff, 0.15, 0.08);
      a.line.material.depthTest = false;
      a.cone.material.depthTest = false;
      a.renderOrder = 10;
      this.scene.add(a);
      this.pool.push(a);
    }
    this.pool.forEach((a, i) => {
      const f = forces[i];
      if (!f || f.force.lengthSq() < 1e-6) { a.visible = false; return; }
      const len = (f.force.length() / weight) * 1.5;
      a.visible = len > 0.02;
      a.position.copy(f.origin);
      a.setDirection(this._dir.copy(f.force).normalize());
      a.setLength(Math.max(len, 0.05), Math.min(0.15, len * 0.4), Math.min(0.08, len * 0.25));
      a.setColor(f.color);
    });
  }
}
