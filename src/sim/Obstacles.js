import * as THREE from 'three';
import { RAPIER } from '../physics/PhysicsWorld.js';
import { GROUPS } from './Grind.js';
import { WIDE } from './Gaps.js';

/** Corners of one half of a split boulder: a dome cut down the middle, its flat side to the gap. */
export function half(size, side) {
  const out = []; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 6; j++) { const a = (i / 8 - 0.5) * Math.PI, b = (j / 6) * Math.PI / 2, k = 1 + 0.09 * Math.sin(i * 2.3 + j * 1.7 + side); out.push(side * (WIDE / 2 + 0.05 + size * 0.95 * k * Math.cos(a) * Math.cos(b) + 0.12 * Math.sin(b)), size * 1.35 * k * Math.sin(b) - 0.4, size * 1.05 * k * Math.sin(a) * Math.cos(b)); }
  return new Float32Array(out);
}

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
    this.list = []; const stands = (kind, x, y, z, r, tall, size, solid, more) => this.list.push({ kind, x, y, z, r, tall, size, solid, ...more }); // what she can go through (Smash.js)
    const up = new THREE.Vector3(), at = new THREE.Vector3(), turn = new THREE.Quaternion(), axis = new THREE.Vector3(0, 1, 0);
    this.bodies = this.terrain.things.map((t) => {
      this.ground.point(t.x, t.s, at);
      const tree = t.kind === 'tree', foot = at.y;
      if (tree) at.y += 1.5; // trees stand straight up, whatever the hill does
      else { up.copy(this.slope.normal); at.addScaledVector(up, t.size * 0.28); }
      const body = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(at.x, at.y, at.z).setRotation(turn.setFromAxisAngle(axis, t.turn)));
      const c = world.createCollider(tree ? RAPIER.ColliderDesc.capsule(1.6, 0.2 * t.size) : RAPIER.ColliderDesc.ball(t.size * 0.46), body);
      stands(t.kind, at.x, foot, at.z, (tree ? 0.2 : 0.46) * t.size, tree ? 3.1 + 0.2 * t.size : 0.76 * t.size, t.size, c, { thing: t });
      return body;
    });
    for (const [x, s] of this.terrain.poles) { // the towers of the old lift
      this.ground.point(x, s, at); const body = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(at.x, at.y + 2.5, at.z)); stands('tower', at.x, at.y, at.z, 0.2, 5.2, 1, world.createCollider(RAPIER.ColliderDesc.capsule(2.5, 0.2), body)); this.bodies.push(body);
    }
    for (const t of this.terrain.snags) { this.ground.point(t.x, t.s, at); const body = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(at.x, at.y + t.tall / 2, at.z)); stands('snag', at.x, at.y, at.z, 0.26, t.tall + 0.26, 1, world.createCollider(RAPIER.ColliderDesc.capsule(t.tall / 2, 0.26), body)); this.bodies.push(body); }
    for (const b of this.terrain.splits) for (const side of [-1, 1]) { // the two halves of a boulder
      this.ground.point(b.x, b.s, at); const body = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(at.x, at.y, at.z).setRotation(this.slope.rotation)); stands('split', at.x + side * (WIDE / 2 + 0.5 * b.size), at.y, at.z, 0.5 * b.size, 1.3 * b.size, b.size, world.createCollider(RAPIER.ColliderDesc.convexHull(half(b.size, side)).setFriction(0.1), body), { of: b, side }); this.bodies.push(body);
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
