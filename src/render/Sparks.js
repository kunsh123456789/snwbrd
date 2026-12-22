import * as THREE from 'three';

const MAX = 700, rand = (a, b) => a + Math.random() * (b - a);
export const GOLD = [3.4, 1.7, 0.35], STEEL = [4.4, 2.0, 0.5], SNOWY = [1.8, 2.0, 2.4], EMBER = [4, 1.1, 0.22];

/** Bright little things that fly off: from a rail, the golden pig, a perfect landing, and from her board when she is on fire. */
export class Sparks {
  constructor(scene) {
    this.p = new Float32Array(MAX * 3); this.c = new Float32Array(MAX * 3); this.a = new Float32Array(MAX * 2); this.v = new Float32Array(MAX * 3); this.life = new Float32Array(MAX); this.span = new Float32Array(MAX).fill(1); this.fall = new Float32Array(MAX); this.i = 0;
    const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', this.p, 3], ['tint', this.c, 3], ['look', this.a, 2], ['velocity', this.v, 3]]) g.setAttribute(n, new THREE.BufferAttribute(a, k).setUsage(THREE.DynamicDrawUsage));
    // each is drawn as the streak it makes while a shutter is open, as seen from a moving camera; hot ones start nearly white and cool to red
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uPx: { value: 800 }, uAspect: { value: 1 }, uCamVel: { value: new THREE.Vector3() } },
      vertexShader: `uniform float uPx, uAspect; uniform vec3 uCamVel; attribute vec3 tint, velocity; attribute vec2 look; varying vec3 vC; varying float vA, vLong; varying vec2 vDir;
        void main() {
          vec4 mv = viewMatrix * vec4(position, 1.0), at = projectionMatrix * mv, was = projectionMatrix * (viewMatrix * vec4(position - (velocity - uCamVel) * 0.022, 1.0));
          float left = look.y, tall = 2.0 * uPx / projectionMatrix[1][1], warm = step(tint.b * 1.2, tint.r);
          vec2 streak = (at.xy / at.w - was.xy / max(was.w, 0.05)) * 0.5 * tall * vec2(uAspect, 1.0); float len = min(length(streak), 90.0), thick = clamp(look.x * 0.62 * (0.45 + 0.55 * left) * uPx / max(-mv.z, 0.3), 2.2, 40.0);
          vC = mix(tint, mix(tint * vec3(0.75, 0.22, 0.08), tint * vec3(1.15, 1.25, 1.7), left * left), warm); vA = left > 0.0 ? min(1.0, left * 2.2) * mix(1.0, 0.6, smoothstep(2.0, 12.0, len / thick)) : 0.0;
          vDir = len > 0.5 ? normalize(vec2(streak.x, -streak.y)) : vec2(1.0, 0.0); vLong = len / (len + thick); gl_PointSize = left > 0.0 ? len + thick : 0.0; gl_Position = at;
        }`,
      fragmentShader: `varying vec3 vC; varying float vA, vLong; varying vec2 vDir;
        void main() { vec2 c = gl_PointCoord * 2.0 - 1.0; float along = clamp(dot(c, vDir), -vLong, vLong), r = length(c - vDir * along) / max(1.0 - vLong, 0.02), head = mix(1.0, 0.35 + 0.65 * (along / max(vLong, 0.01) * 0.5 + 0.5), smoothstep(0.1, 0.5, vLong));
          float a = vA * head * (exp(-r * r * 9.0) + 0.28 * max(0.0, 1.0 - r) * max(0.0, 1.0 - r)); if (a < 0.008) discard; gl_FragColor = vec4(vC * (1.0 + exp(-r * r * 30.0)) * a, min(1.0, a * 1.15)); } // it covers what is behind it, or it would be lost against bright snow` });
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
    const u = this.object.material.uniforms, eye = this.eye ??= camera.position.clone(), seen = u.uCamVel.value; u.uPx.value = height / (2 * Math.tan((camera.fov * Math.PI) / 360)); u.uAspect.value = camera.aspect;
    seen.subVectors(camera.position, eye).divideScalar(Math.max(dt, 1e-3)); if (seen.length() > 60) seen.set(0, 0, 0); eye.copy(camera.position);
    for (let i = 0; i < MAX; i++) { if (this.life[i] <= 0) continue; const k = i * 3; this.life[i] -= dt; this.v[k + 1] -= this.fall[i] * dt; for (let j = 0; j < 3; j++) this.p[k + j] += this.v[k + j] * dt; this.a[i * 2 + 1] = Math.max(0, this.life[i] / this.span[i]) ** 0.7; }
    for (const n of ['position', 'tint', 'look', 'velocity']) this.object.geometry.attributes[n].needsUpdate = true;
  }
  clear() { this.life.fill(0); this.a.fill(0); }
}
