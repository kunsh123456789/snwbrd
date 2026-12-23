import * as THREE from 'three';
import { RAPIER } from '../physics/PhysicsWorld.js';
import { GROUPS } from './Grind.js';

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
    for (const [x, s] of this.terrain.poles) { // the towers of the old lift
      this.ground.point(x, s, at); const body = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(at.x, at.y + 2.5, at.z)); world.createCollider(RAPIER.ColliderDesc.capsule(2.5, 0.2), body); this.bodies.push(body);
    }
    // Side rails: smooth, so she slides along them, and to the physics too tall to be thrown over.
    const a = new THREE.Vector3(), b = new THREE.Vector3(), m = new THREE.Matrix4(), dir = new THREE.Vector3(), out = new THREE.Vector3(), n = this.slope.normal;
    for (const posts of this.terrain.rails()) {
      const body = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
      for (let i = 1; i < posts.length; i++) {
        this.ground.point(...posts[i - 1], a); this.ground.point(...posts[i], b);
        const long = dir.subVectors(b, a).length();
        out.crossVectors(n, dir.normalize()).normalize(); up.crossVectors(dir, out);
        turn.setFromRotationMatrix(m.makeBasis(out, up, dir));
        at.addVectors(a, b).multiplyScalar(0.5).addScaledVector(n, 1.2);
        world.createCollider(RAPIER.ColliderDesc.cuboid(0.08, 1.8, long / 2 + 0.05).setTranslation(at.x, at.y, at.z).setRotation(turn).setCollisionGroups(GROUPS.fence).setFriction(0).setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min), body);
      }
      // Across the gorge the fence goes down with the ground, and she could fly over it: there it is also as high as the edges.
      const g = this.terrain.gorge; for (let i = 1; g && i < posts.length; i++) {
        if (posts[i][1] < g.from - 6 || posts[i - 1][1] > g.to + 6) continue;
        this.slope.surfacePoint(...posts[i - 1], a); this.slope.surfacePoint(...posts[i], b); const long = dir.subVectors(b, a).length(), tall = (g.level + 6) / 2;
        out.crossVectors(n, dir.normalize()).normalize(); up.crossVectors(dir, out); turn.setFromRotationMatrix(m.makeBasis(out, up, dir)); at.addVectors(a, b).multiplyScalar(0.5).addScaledVector(n, tall);
        world.createCollider(RAPIER.ColliderDesc.cuboid(0.08, tall, long / 2 + 0.05).setTranslation(at.x, at.y, at.z).setRotation(turn).setCollisionGroups(GROUPS.fence).setFriction(0).setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min), body);
      }
      this.bodies.push(body);
    }
  }
}
