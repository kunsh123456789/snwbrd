import * as THREE from 'three';
import { RAPIER } from '../physics/PhysicsWorld.js';

// Test obstacles: fixed boxes sitting on the slope. [x across, s downhill, size]
const BOXES = [
  [0, 25, 0.6], [-2, 40, 0.8], [2, 55, 0.6], [0, 70, 1.0], [-3, 85, 0.6], [3, 100, 0.8],
];

/** Adds the test boxes to the physics world and returns a group of their meshes. */
export function createObstacles(physics, slope) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xd9534f, roughness: 0.7 });
  for (const [x, s, size] of BOXES) {
    const p = slope.surfacePoint(x, s).addScaledVector(slope.normal, size / 2);
    const body = physics.world.createRigidBody(
      RAPIER.RigidBodyDesc.fixed().setTranslation(p.x, p.y, p.z).setRotation(slope.rotation),
    );
    physics.world.createCollider(RAPIER.ColliderDesc.cuboid(size / 2, size / 2, size / 2), body);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), mat);
    mesh.position.copy(p);
    mesh.quaternion.copy(slope.rotation);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}
