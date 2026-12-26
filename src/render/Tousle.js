import * as THREE from 'three';

/** Hair that has given up: a few loose strands out of the rest of it, on the bone of her head. Where each starts, which way it sets off, how far it hangs (all in her rest pose, m); `top`: not under a hat. */
const LOCKS = [
  { at: [0.015, 1.858, -0.03], to: [0.35, 0.75, 0.15], fall: 0.9, long: 0.105, top: true }, { at: [-0.04, 1.856, -0.045], to: [-0.8, 0.75, -0.2], fall: 1.1, long: 0.11, top: true }, { at: [0.06, 1.845, -0.05], to: [0.9, 0.55, -0.2], fall: 1.2, long: 0.1, top: true }, { at: [-0.01, 1.855, 0.03], to: [-0.45, 0.6, 0.7], fall: 1.2, long: 0.095, top: true },
  { at: [0.1, 1.79, 0.0], to: [0.9, 0.1, 0.25], fall: 1.5, long: 0.12 }, { at: [-0.1, 1.77, -0.01], to: [-0.95, 0.15, 0.1], fall: 1.4, long: 0.13 }, { at: [0.1, 1.735, -0.04], to: [0.8, -0.2, -0.3], fall: 1.1, long: 0.13 }, { at: [-0.104, 1.72, -0.03], to: [-0.7, -0.3, 0.2], fall: 1.1, long: 0.12 },
];
const _c = new THREE.Vector3(), _v = new THREE.Vector3();
/** One strand from where it starts, thin at both ends, its own start at 0. */
function strand({ to, fall, long }) {
  const way = new THREE.Vector3(...to).normalize().multiplyScalar(long), curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), way.clone().multiplyScalar(0.62), way.clone().add(new THREE.Vector3(0, -fall * long * 0.75, 0))), g = new THREE.TubeGeometry(curve, 8, 0.0075, 5), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const u = uv.getX(i); curve.getPointAt(u, _c); _v.fromBufferAttribute(p, i).sub(_c).multiplyScalar(u > 0.35 ? 1 - ((u - 0.35) / 0.65) ** 1.6 * 0.95 : 1).add(_c); p.setXYZ(i, _v.x, _v.y, _v.z); } g.computeVertexNormals(); return g;
}
export class Tousle {
  constructor(model) {
    this.group = new THREE.Group(); this.material = new THREE.MeshStandardMaterial({ color: '#4a2c1c', roughness: 0.85 }); this.much = 0; this.t = 0; let skin = null; model.traverse((o) => { if (!skin && o.isSkinnedMesh) skin = o; });
    const i = skin?.skeleton.bones.findIndex((b) => b.name === 'head') ?? -1; if (i < 0) return; const rest = new THREE.Group(); rest.matrixAutoUpdate = false; rest.matrix.copy(skin.skeleton.boneInverses[i]); skin.skeleton.bones[i].add(rest); rest.add(this.group);
    this.locks = LOCKS.map((l) => { const m = new THREE.Mesh(strand(l), this.material); m.position.set(...l.at); m.castShadow = true; m.userData.top = !!l.top; this.group.add(m); return m; }); this.group.visible = false;
  }
  /** `want`: 0 to 1. `hat`: something is on her head. */
  update(dt, want, color, hat) {
    if (!this.locks) return; this.much += (want - this.much) * (1 - Math.exp(-1.5 * dt)); this.group.visible = this.much > 0.02; if (!this.group.visible) return; this.t += dt; if (color && this.dyed !== color) this.material.color.set(this.dyed = color).multiplyScalar(1.25);
    this.locks.forEach((m, i) => { m.visible = !(hat && m.userData.top); m.scale.setScalar(Math.max(0.01, this.much)); m.rotation.set(0.1 * Math.sin(this.t * 1.7 + i), 0, 0.12 * Math.sin(this.t * 2.3 + i * 1.9)); });
  }
}
