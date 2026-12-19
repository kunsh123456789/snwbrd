import * as THREE from 'three';
import { RAPIER } from '../physics/PhysicsWorld.js';

/**
 * Base class for anything bolted onto the snowboard.
 *
 * An attachment affects the ride in two physical ways:
 *   - mass: give it `mass` (and optionally a shape). It becomes a collider on
 *     the rider's rigid body, so the centre of mass and inertia change.
 *   - forces: override `update(dt, rider)` and call rider.applyForce /
 *     rider.applyLocalForce / rider.applyTorque. It runs every physics step,
 *     after snow and rider-control forces. Read `rider.state` and
 *     `rider.input` for context (velocity, grounded, ground normal, keys...).
 *
 * `offset` is in the body-local frame: +Z nose, +Y up from the base, +X right
 * edge, origin at the middle of the board.
 */
export class Attachment {
  constructor({
    name = 'attachment',
    mass = 0,
    offset = new THREE.Vector3(),
    rotation = new THREE.Quaternion(),
    shape = null,       // a RAPIER.ColliderDesc factory: () => ColliderDesc
    collides = false,   // whether the shape touches the world
    friction = 0.3,
  } = {}) {
    this.name = name;
    this.mass = mass;
    this.offset = offset.clone();
    this.rotation = rotation.clone();
    this.shape = shape;
    this.collides = collides;
    this.friction = friction;
    this.rider = null;
    this.collider = null;
  }

  /** Called by Rider.mount. Creates the collider that carries the mass. */
  mount(rider) {
    this.rider = rider;
    if (this.mass > 0 || this.shape) {
      const desc = (this.shape ? this.shape() : RAPIER.ColliderDesc.ball(0.05))
        .setTranslation(this.offset.x, this.offset.y, this.offset.z)
        .setRotation(this.rotation)
        .setFriction(this.friction);
      if (this.mass > 0) desc.setMass(this.mass);
      else desc.setDensity(0);
      // Collision groups 0/0: contributes mass but never touches anything.
      if (!this.collides) desc.setCollisionGroups(0x0000_0000);
      this.collider = rider.physics.world.createCollider(desc, rider.body);
      rider.body.recomputeMassPropertiesFromColliders();
    }
    this.onMount(rider);
  }

  unmount() {
    this.onUnmount(this.rider);
    if (this.collider) {
      this.rider.physics.world.removeCollider(this.collider, true);
      this.rider.body.recomputeMassPropertiesFromColliders();
      this.collider = null;
    }
    this.rider = null;
  }

  /** Hooks for subclasses. */
  onMount(_rider) {}
  onUnmount(_rider) {}

  /** Apply forces here. Called every physics step while mounted. */
  update(_dt, _rider) {}

  /**
   * Optional visual. Return a THREE.Object3D positioned in the body-local
   * frame; the renderer parents it to the board. Return null for none.
   */
  createView() {
    return null;
  }
}
