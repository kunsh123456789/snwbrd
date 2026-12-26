import * as THREE from 'three';

/** Drops and mist thrown off the water. `many`: how many there can be at once. */
export class Spray {
  constructor(scene, many = 900) {
    this.many = many; this.next = 0; this.p = new Float32Array(many * 3); this.v = new Float32Array(many * 3); this.k = new Float32Array(many * 2); this.life = new Float32Array(many); this.age = new Float32Array(many).fill(9); this.fall = new Float32Array(many); this.big = new Float32Array(many);
    const g = this.geometry = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('k', new THREE.BufferAttribute(this.k, 2).setUsage(THREE.DynamicDrawUsage));
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uPx: { value: 500 } },
      vertexShader: 'attribute vec2 k; varying float vA; uniform float uPx; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vA = k.y * smoothstep(0.5, 1.6, -p.z); gl_PointSize = min(k.x * uPx / max(-p.z, 0.3), 160.0); gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying float vA; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.25, d) * vA; if (a < 0.01) discard; gl_FragColor = vec4(mix(vec3(0.80, 0.93, 0.97), vec3(1.05, 1.03, 1.0), 1.0 - d), a); }' })); this.points.frustumCulled = false; this.points.renderOrder = 3; scene.add(this.points);
  }
  /** One drop. `fall`: how much of its weight it has; mist has hardly any. */
  add(x, y, z, vx, vy, vz, size, life, fall = 1, thick = 0.8) { const i = this.next = (this.next + 1) % this.many; this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3); this.life[i] = life; this.age[i] = 0; this.fall[i] = fall; this.big[i] = size; this.k[i * 2 + 1] = thick; }
  /** Some of them at once: from `at`, about `v`, thrown `wide`. */
  burst(at, v, n, wide, size, life, fall = 1, thick = 0.8) { const r = () => Math.random() - 0.5; for (let i = 0; i < n; i++) { const s = 0.4 + 0.9 * Math.random(); this.add(at.x + r() * 0.3, at.y + r() * 0.2, at.z + r() * 0.4, v.x * s + r() * wide, v.y * s + r() * wide, v.z * s + r() * wide, size * (0.5 + Math.random()), life * (0.6 + 0.8 * Math.random()), fall, thick); } }
  clear() { this.age.fill(9); }
  update(dt, px) {
    this.points.material.uniforms.uPx.value = px; const { p, v, k } = this;
    for (let i = 0; i < this.many; i++) { const a = this.age[i] += dt, l = this.life[i]; if (a > l || !l) { k[i * 2] = 0; continue; } const j = i * 3, drag = Math.exp(-(this.fall[i] < 0.4 ? 1.6 : 0.5) * dt); v[j] *= drag; v[j + 1] = v[j + 1] * drag - 9.8 * this.fall[i] * dt; v[j + 2] *= drag; p[j] += v[j] * dt; p[j + 1] += v[j + 1] * dt; p[j + 2] += v[j + 2] * dt; const u = a / l; k[i * 2] = this.big[i] * (this.fall[i] < 0.4 ? 0.6 + 1.6 * u : 1 - 0.4 * u); if (u > 0.5) k[i * 2 + 1] *= Math.exp(-4.5 * dt / l); if (p[j + 1] < -0.4) this.age[i] = 9; }
    this.geometry.attributes.position.needsUpdate = this.geometry.attributes.k.needsUpdate = true;
  }
}
