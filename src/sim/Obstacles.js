import * as THREE from 'three';
import { RAPIER } from '../physics/PhysicsWorld.js';

/** The solid parts of the trees and rocks on the generated hill. Drawing them is up to `render/Things.js`. */
export class Obstacles {
  constructor(physics, slope, terrain, ground) {
    Object.assign(this, { physics, slope, terrain, ground, bodies: [] });
    this.rebuild();
  }

  /** Call after the terrain has been generated again. */
  rebuild() {
    const { world } = this.physics;
    for (const b of this.bodies) world.removeRigidBody(b);
    const up = new THREE.Vector3(), at = new THREE.Vector3(), turn = new THREE.Quaternion(), axis = new THREE.Vector3(0, 1, 0);
    this.bodies = this.terrain.things.map((t) => {
      this.ground.point(t.x, t.s, at);
      const tree = t.kind === 'tree';
      if (tree) at.y += 1.5; // trees stand straight up, whatever the hill does
      else { up.copy(this.slope.normal); at.addScaledVector(up, t.size * 0.28); }
      const body = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(at.x, at.y, at.z).setRotation(turn.setFromAxisAngle(axis, t.turn)));
      world.createCollider(tree ? RAPIER.ColliderDesc.capsule(1.6, 0.2 * t.size) : RAPIER.ColliderDesc.ball(t.size * 0.46), body);
      return body;
    });
  }
}
