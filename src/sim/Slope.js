import * as THREE from 'three';
import { RAPIER } from '../physics/PhysicsWorld.js';
import { SLOPE } from '../config.js';

/**
 * A single flat, tilted plane of snow. Downhill is world +Z; the top edge of the
 * surface passes through the origin.
 */
export class Slope {
  constructor(physics, opts = {}) {
    const cfg = { ...SLOPE, ...opts };
    this.cfg = cfg;
    this.angle = THREE.MathUtils.degToRad(cfg.angleDeg);

    // Local +Y of the slope becomes the surface normal after this rotation.
    this.rotation = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), this.angle);
    this.normal = new THREE.Vector3(0, 1, 0).applyQuaternion(this.rotation);
    this.downhill = new THREE.Vector3(0, 0, 1).applyQuaternion(this.rotation);

    const center = this.surfacePoint(0, cfg.length / 2).addScaledVector(this.normal, -cfg.thickness / 2);
    this.center = center;

    const bodyDesc = RAPIER.RigidBodyDesc.fixed()
      .setTranslation(center.x, center.y, center.z)
      .setRotation(this.rotation);
    this.body = physics.world.createRigidBody(bodyDesc);

    const colDesc = RAPIER.ColliderDesc.cuboid(cfg.width / 2, cfg.thickness / 2, cfg.length / 2)
      .setFriction(cfg.friction)
      .setRestitution(0);
    this.collider = physics.world.createCollider(colDesc, this.body);
  }

  /** World position on the top surface; x across the slope, s distance downhill. */
  surfacePoint(x, s, out = new THREE.Vector3()) {
    return out.set(x, 0, 0).addScaledVector(this.downhill, s);
  }

  /** Distance travelled downhill for a world position. */
  distanceAlong(p) {
    return this.downhill.x * p.x + this.downhill.y * p.y + this.downhill.z * p.z;
  }

  /** True when a world position has left the slope (off an edge or the bottom). */
  isOff(p) {
    const s = this.distanceAlong(p);
    const h = this.normal.dot(p);
    return s > this.cfg.length + 5 || s < -20 || Math.abs(p.x) > this.cfg.width / 2 + 5 || h < -10;
  }
}
