import * as THREE from 'three';
import { rockGeometry } from './Scenery.js';
import { surface } from './surfaces.js';
import { Forest } from './Trees.js';

/** Draws the trees and rocks that `Terrain` placed. Their solid parts are in `sim/Obstacles.js`. */
export class Things {
  constructor(scene, slope, terrain, ground) {
    Object.assign(this, { slope, terrain, ground });
    const rock = surface('stone'); this.forest = new Forest(scene, 280);
    this.meshes = [
      ...[1, 2, 3].map((n) => ['rock', rockGeometry(n * 5.1, 6), rock]),
    ].map(([kind, geo, mat]) => {
      const mesh = new THREE.InstancedMesh(geo, mat, 200);
      mesh.userData.kind = kind; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
      scene.add(mesh);
      return mesh;
    });
    this.rebuild();
  }

  rebuild() {
    const o = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), lean = new THREE.Quaternion(), trees = [];
    for (const m of this.meshes) m.count = 0;
    this.trunks = []; // what the camera steps round: where it stands and how much of the view it would fill
    this.terrain.things.forEach((t, i) => {
      this.ground.point(t.x, t.s, o.position);
      o.quaternion.setFromAxisAngle(up, t.turn); o.scale.setScalar(t.size);
      if (t.kind === 'tree') { o.position.y -= 0.05; o.updateMatrix(); trees.push(o.matrix.clone()); this.trunks.push({ x: o.position.x, z: o.position.z, r: 0.35 + 0.95 * t.size, thing: t }); return; }
      const mesh = this.meshes[i % this.meshes.length];
      o.position.addScaledVector(this.slope.normal, t.size * 0.28); o.quaternion.premultiply(lean.setFromUnitVectors(up, this.slope.normal));
      o.updateMatrix(); t.drawn = [mesh, mesh.count]; mesh.setMatrixAt(mesh.count++, o.matrix);
    });
    for (const m of this.meshes) m.instanceMatrix.needsUpdate = true;
    this.forest.set(trees);
  }
}
