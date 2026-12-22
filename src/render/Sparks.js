import * as THREE from 'three';

const MAX = 700, rand = (a, b) => a + Math.random() * (b - a);
export const GOLD = [3.4, 1.7, 0.35], STEEL = [4, 2.6, 1.2], SNOWY = [1.8, 2.0, 2.4], EMBER = [4, 1.1, 0.22];

/** Bright little things that fly off: from a rail, the golden pig, a perfect landing, and from her board when she is on fire. */
export class Sparks {
  constructor(scene) {
    this.p = new Float32Array(MAX * 3); this.c = new Float32Array(MAX * 3); this.a = new Float32Array(MAX * 2); this.v = new Float32Array(MAX * 3); this.life = new Float32Array(MAX); this.span = new Float32Array(MAX).fill(1); this.fall = new Float32Array(MAX); this.i = 0;
    const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', this.p, 3], ['tint', this.c, 3], ['look', this.a, 2]]) g.setAttribute(n, new THREE.BufferAttribute(a, k).setUsage(THREE.DynamicDrawUsage));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uPx: { value: 800 } },
      vertexShader: 'uniform float uPx; attribute vec3 tint; attribute vec2 look; varying vec3 vC; varying float vA; void main() { vec4 mv = viewMatrix * vec4(position, 1.0); vC = tint; vA = look.y; gl_PointSize = look.y > 0.0 ? clamp(look.x * uPx / max(-mv.z, 0.3), 1.5, 60.0) : 0.0; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying vec3 vC; varying float vA; void main() { vec2 q = abs(gl_PointCoord - 0.5) * 2.0; float d = q.x + q.y, a = vA * (smoothstep(1.0, 0.0, d) + 0.8 * smoothstep(0.45, 0.0, d)); if (a < 0.01) discard; gl_FragColor = vec4(vC, a); }' });
    this.object = new THREE.Points(g, m); this.object.frustumCulled = false; scene.add(this.object);
  }
  spawn(x, y, z, vx, vy, vz, size, span, tint, fall = 7) {
    const i = this.i = (this.i + 1) % MAX, k = i * 3; this.p.set([x, y, z], k); this.v.set([vx, vy, vz], k); this.c.set(tint, k); this.a[i * 2] = size; this.life[i] = this.span[i] = span; this.fall[i] = fall;
  }
  /** A burst round a place that is moving with `v` (or part of it). */
  burst(p, v, n, speed, tint, { size = 0.12, span = 0.6, keep = 0.8, up = 1, fall = 7 } = {}) {
    for (let i = 0; i < n; i++) { const a = rand(0, 6.283), y = rand(-0.3, 1) * up, s = speed * rand(0.4, 1); this.spawn(p.x, p.y, p.z, v.x * keep + Math.cos(a) * s, v.y * keep + y * s, v.z * keep + Math.sin(a) * s, size * rand(0.5, 1.2), span * rand(0.5, 1), tint, fall); }
  }
  /** A ring that opens flat round her. */
  ring(p, v, n, speed, tint) { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; this.spawn(p.x, p.y + 0.15, p.z, v.x * 0.9 + Math.cos(a) * speed, v.y * 0.9 + 0.8, v.z * 0.9 + Math.sin(a) * speed, 0.16, 0.5, tint, 1); } }
  update(dt, camera, height) {
    this.object.material.uniforms.uPx.value = height / (2 * Math.tan((camera.fov * Math.PI) / 360));
    for (let i = 0; i < MAX; i++) { if (this.life[i] <= 0) continue; const k = i * 3; this.life[i] -= dt; this.v[k + 1] -= this.fall[i] * dt; for (let j = 0; j < 3; j++) this.p[k + j] += this.v[k + j] * dt; this.a[i * 2 + 1] = Math.max(0, this.life[i] / this.span[i]) ** 0.7; }
    for (const n of ['position', 'tint', 'look']) this.object.geometry.attributes[n].needsUpdate = true;
  }
  clear() { this.life.fill(0); this.a.fill(0); }
}
