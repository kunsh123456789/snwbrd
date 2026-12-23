import * as THREE from 'three';
import { HEAD } from './air.js';

const _d = new THREE.Vector3(), _q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1);
/** The lamp on her head: what it lights is worked out in every material (air.js), and in thick air its beam can be seen. */
export class Headlamp {
  constructor(scene) {
    this.on = false; this.k = 0; this.dir = new THREE.Vector3(0, -0.2, 1); this.beam = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 0.05, 15, 24, 1, true).translate(0, 7.5, 0).rotateX(Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 } },
      vertexShader: 'varying float vZ; varying vec3 vN, vV; void main() { vZ = position.z / 15.0; vec4 e = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-e.xyz); gl_Position = projectionMatrix * e; }',
      fragmentShader: 'uniform float uK; varying float vZ; varying vec3 vN, vV; void main() { float a = uK * pow(1.0 - vZ, 1.7) * pow(abs(dot(normalize(vN), normalize(vV))), 1.5); gl_FragColor = vec4(vec3(1.0, 0.93, 0.78) * a, 1.0); }' }));
    this.beam.frustumCulled = false; this.beam.visible = false; this.beam.renderOrder = 5;
    this.bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4.5, 3.6) })); this.bulb.visible = false; scene.add(this.beam, this.bulb);
  }
  /** `head`: hers. `way`: where she is going. `dark`: 0 by day, 1 at night; `thick`: how much there is in the air. */
  update(dt, on, head, way, dark, thick) {
    this.k += ((on && head ? 1 : 0) - this.k) * (1 - Math.exp(-14 * dt)); const show = this.k > 0.01 && !!head; HEAD.value[3] = 0; this.beam.visible = this.bulb.visible = show; if (!show) return;
    if (way.lengthSq() > 0.5) this.dir.lerp(_d.copy(way).normalize(), 1 - Math.exp(-7 * dt)); _d.copy(this.dir).normalize(); _d.y -= 0.1; _d.normalize();
    const p = this.bulb.position; head.updateWorldMatrix(true, false); p.set(0, 0.17, 0.13).applyQuaternion(head.getWorldQuaternion(_q)).add(this.beam.position.setFromMatrixPosition(head.matrixWorld)); this.beam.position.copy(p); this.beam.quaternion.setFromUnitVectors(Z, _d);
    this.beam.material.uniforms.uK.value = this.k * dark * Math.min(0.2, 0.03 * thick); HEAD.value.set([p.x, p.y, p.z, this.k * (0.12 + 0.88 * dark), _d.x, _d.y, _d.z, 0]);
  }
}
