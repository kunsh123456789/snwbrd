import * as THREE from 'three';
import { BOARD, RIDER } from '../config.js';

/** Board + pill visuals, posed from the rider's interpolated rigid-body state. */
export class RiderView {
  constructor(rider) {
    this.rider = rider;
    this.group = new THREE.Group();

    const b = BOARD.halfExtents;
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(b.x * 2, b.y * 2, b.z * 2),
      new THREE.MeshStandardMaterial({ color: 0x3a3f45, roughness: 0.6 }),
    );
    board.castShadow = true;

    const pill = new THREE.Mesh(
      new THREE.CapsuleGeometry(RIDER.radius, RIDER.halfHeight * 2, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5 }),
    );
    pill.position.y = rider.pillCenterY;
    pill.castShadow = true;

    this.group.add(board, pill);
    this.attachmentViews = new Map();
    this._pos = new THREE.Vector3();
    this._rot = new THREE.Quaternion();
  }

  /** Add/remove attachment visuals so they match what is mounted. */
  syncAttachments() {
    const mounted = new Set(this.rider.attachments);
    for (const [a, obj] of this.attachmentViews) {
      if (!mounted.has(a)) { this.group.remove(obj); this.attachmentViews.delete(a); }
    }
    for (const a of mounted) {
      if (this.attachmentViews.has(a)) continue;
      const obj = a.createView();
      if (obj) { this.group.add(obj); this.attachmentViews.set(a, obj); }
      else this.attachmentViews.set(a, new THREE.Object3D());
    }
  }

  update(alpha) {
    this.syncAttachments();
    this.rider.getRenderPose(alpha, this._pos, this._rot);
    this.group.position.copy(this._pos);
    this.group.quaternion.copy(this._rot);
  }
}
