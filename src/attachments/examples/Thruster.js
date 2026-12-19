import * as THREE from 'three';
import { RAPIER } from '../../physics/PhysicsWorld.js';
import { Attachment } from '../Attachment.js';

/**
 * EXAMPLE ONLY (not mounted by default). A small rocket on the tail that
 * pushes the board along its nose while a key is held. Shows both halves of
 * the attachment API: it adds 3 kg at the tail, and applies a force at its
 * mount point every step.
 *
 *   import { Thruster } from './attachments/examples/Thruster.js';
 *   rider.mount(new Thruster());
 */
export class Thruster extends Attachment {
  constructor({ thrust = 250, key = 'KeyE' } = {}) {
    super({
      name: 'thruster',
      mass: 3,
      offset: new THREE.Vector3(0, 0.08, -0.7),
      shape: () => RAPIER.ColliderDesc.cylinder(0.12, 0.05).setRotation(
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2),
      ),
    });
    this.thrust = thrust;
    this.key = key;
    this.firing = false;
  }

  update(_dt, rider) {
    this.firing = rider.input.keys.has(this.key);
    if (this.firing) {
      rider.applyLocalForce(new THREE.Vector3(0, 0, this.thrust), this.offset, 0xffcc00);
    }
  }

  createView() {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.24, 16),
      new THREE.MeshStandardMaterial({ color: 0x884422 }),
    );
    mesh.rotation.x = Math.PI / 2;
    mesh.position.copy(this.offset);
    mesh.castShadow = true;
    return mesh;
  }
}
