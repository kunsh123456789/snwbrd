import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rockGeometry, rockMaterial } from './Scenery.js';

/** A snow-laden fir, about 5 m tall: ragged skirts of branches round a trunk. */
export function treeGeometry(seed) {
  const parts = [], green = [0.034, 0.066, 0.048], snow = [0.80, 0.84, 0.90], wob = (a, k) => Math.sin(a * 3 + seed * 1.7 + k) + 0.6 * Math.sin(a * 7 + seed * 3.1 + k * 2.3);
  const paint = (geo, colorAt) => {
    const pos = geo.attributes.position, color = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) color.set(colorAt(pos.getX(i), pos.getY(i), pos.getZ(i), i), i * 3);
    geo.setAttribute('color', new THREE.BufferAttribute(color, 3)); geo.deleteAttribute('uv');
    return geo;
  };
  parts.push(paint(new THREE.CylinderGeometry(0.09, 0.16, 1.6, 6).translate(0, 0.5, 0).toNonIndexed(), () => [0.06, 0.042, 0.034]));
  const tiers = 10, seg = 18;
  for (let k = 0; k < tiers; k++) {
    const t = k / (tiers - 1), r = 1.35 * (1 - t) ** 0.8 + 0.13, y = 0.7 + 3.85 * t ** 0.95, high = 0.95 - 0.25 * t, geo = new THREE.ConeGeometry(r, high, seg, 2, true).rotateY(k * 2.4), pos = geo.attributes.position, color = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), a = Math.atan2(z, x), rim = Math.hypot(x, z) / r, tip = i % (seg + 1) % 2 ? 1.16 : 0.74; // pointed branch ends
      const w = 1 + rim * ((tip - 1) + 0.13 * wob(a, k));
      pos.setXYZ(i, x * w, pos.getY(i) - rim * rim * (0.2 * tip + 0.05 * wob(a, k + 3)) + y + high / 2 - 0.3, z * w);
      // Snow lies along the tops of the branches; the gaps between them and the tips stay dark.
      const cover = rim < 0.2 ? (t > 0.9 ? 0.9 : 0.1) : THREE.MathUtils.clamp((rim < 0.8 ? 0.5 : tip > 1 ? 0.2 : -0.1) + 0.3 * wob(a * 2, k * 1.9), 0, 0.95);
      for (let c = 0; c < 3; c++) color[i * 3 + c] = green[c] + (snow[c] - green[c]) * cover;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(color, 3)); geo.deleteAttribute('uv');
    parts.push(geo.toNonIndexed());
  }
  const geo = mergeGeometries(parts.map((p) => { p.computeVertexNormals(); return p; }));
  // Lit as one soft shape rather than by each facet, half and half.
  const pos = geo.attributes.position, nor = geo.attributes.normal, v = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { v.set(pos.getX(i), 0.35, pos.getZ(i)).normalize(); n.fromBufferAttribute(nor, i).lerp(v, 0.5).normalize(); nor.setXYZ(i, n.x, n.y, n.z); }
  return geo;
}

/** Draws the trees and rocks that `Terrain` placed. Their solid parts are in `sim/Obstacles.js`. */
export class Things {
  constructor(scene, slope, terrain, ground) {
    Object.assign(this, { slope, terrain, ground });
    const tree = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), rock = rockMaterial();
    this.meshes = [
      ...[1, 2, 3].map((n) => ['tree', treeGeometry(n), tree]), ...[1, 2, 3].map((n) => ['rock', rockGeometry(n * 5.1, 3, 0.25), rock]),
    ].map(([kind, geo, mat]) => {
      const mesh = new THREE.InstancedMesh(geo, mat, 200);
      mesh.userData.kind = kind; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
      scene.add(mesh);
      return mesh;
    });
    this.rebuild();
  }

  rebuild() {
    const o = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), lean = new THREE.Quaternion();
    for (const kind of ['tree', 'rock']) {
      const meshes = this.meshes.filter((m) => m.userData.kind === kind);
      for (const m of meshes) m.count = 0;
      this.terrain.things.filter((t) => t.kind === kind).forEach((t, i) => {
        const mesh = meshes[i % meshes.length];
        this.ground.point(t.x, t.s, o.position);
        o.quaternion.setFromAxisAngle(up, t.turn);
        if (kind === 'rock') { o.position.addScaledVector(this.slope.normal, t.size * 0.28); o.quaternion.premultiply(lean.setFromUnitVectors(up, this.slope.normal)); }
        else o.position.y -= 0.05;
        o.scale.setScalar(t.size);
        o.updateMatrix();
        mesh.setMatrixAt(mesh.count++, o.matrix);
      });
      for (const m of meshes) m.instanceMatrix.needsUpdate = true;
    }
  }
}
