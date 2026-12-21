import * as THREE from 'three';
import { rockGeometry, rockMaterial } from '../render/Scenery.js';
import { RAPIER } from '../physics/PhysicsWorld.js';

// Test obstacles: rocks, each a fixed box to the physics, sitting on the slope. [x across, s downhill, size]
const BOXES = [
  [0, 25, 0.6], [-2, 40, 0.8], [2, 55, 0.6], [0, 70, 1.0], [-3, 85, 0.6], [3, 100, 0.8],
];

/** Adds the test boxes to the physics world and returns a group of their meshes. */
export function createObstacles(physics, slope) {
  const group = new THREE.Group();
  const mat = rockMaterial();
  for (const [x, s, size] of BOXES) {
    const p = slope.surfacePoint(x, s).addScaledVector(slope.normal, size / 2);
    const body = physics.world.createRigidBody(
      RAPIER.RigidBodyDesc.fixed().setTranslation(p.x, p.y, p.z).setRotation(slope.rotation),
    );
    physics.world.createCollider(RAPIER.ColliderDesc.cuboid(size / 2, size / 2, size / 2), body);
    const mesh = new THREE.Mesh(rockGeometry(s, 3, 0.6), mat);
    mesh.scale.setScalar(size * 1.08);
    mesh.position.copy(p);
    mesh.quaternion.copy(slope.rotation);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}
