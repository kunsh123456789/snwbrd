import * as THREE from 'three';

const RINGS = 3, AROUND = 72, OUT = 7;
/** What a landing does to the snow: a wall of it runs out from under her in a ring. And to the picture: a push of the lens, and colour round its edge. */
export class Landing {
  constructor(scene) {
    const pos = [], index = []; for (let j = 0; j <= OUT; j++) for (let i = 0; i <= AROUND; i++) pos.push(i / AROUND * Math.PI * 2, j / OUT, 0);
    for (let j = 0; j < OUT; j++) for (let i = 0; i < AROUND; i++) { const a = j * (AROUND + 1) + i, b = a + AROUND + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(index);
    this.rings = Array.from({ length: RINGS }, () => {
      const u = { uT: { value: 1 }, uFar: { value: 5 }, uHigh: { value: 1 }, uLit: { value: new THREE.Color() }, uShade: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uOwn: { value: 0 } };
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
        vertexShader: `uniform float uT, uFar, uHigh, uOwn; varying vec3 vAt; varying float vUp;
          float h(float n) { return fract(sin(n * 127.1 + uOwn) * 43758.5); } float n1(float x) { float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h(mod(i, 24.0)), h(mod(i + 1.0, 24.0)), f); }
          void main() {
            float a = position.x, q = position.y, wild = n1(a / 6.28318 * 24.0), go = 1.0 - pow(1.0 - uT, 2.6), r = 0.35 + uFar * go * (0.86 + 0.28 * wild);
            float high = uHigh * (0.45 + 0.9 * wild) * sin(3.1416 * min(1.0, 0.12 + uT * 1.05)) * (1.0 - 0.45 * uT), curl = q * q;
            vec3 p = vec3(sin(a) * (r + (0.55 * curl - 0.35 * (1.0 - q)) * high), q * high * (1.0 - 0.25 * curl), cos(a) * (r + (0.55 * curl - 0.35 * (1.0 - q)) * high)); vAt = vec3(a, q, wild); vUp = q;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }`,
        fragmentShader: `uniform float uT, uOwn; uniform vec3 uLit, uShade, uGlow; varying vec3 vAt; varying float vUp;
          float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
          float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y); }
          void main() {
            vec2 p = vec2(vAt.x * 7.0 + uOwn, vUp * 1.8 - uT * 2.4); float n = 0.34 * noise(p) + 0.33 * noise(p * 3.1 + 5.0) + 0.33 * noise(p * 8.5 + 9.0), worn = 0.20 + 0.75 * uT * uT + 0.55 * vUp;
            float a = smoothstep(worn - 0.14, worn + 0.30, n + 0.14) * (1.0 - smoothstep(0.62, 1.0, uT)) * smoothstep(0.0, 0.10, vUp + 0.04); if (a < 0.01) discard;
            vec3 c = mix(uShade, uLit, smoothstep(0.2, 0.9, 0.55 * n + 0.6 * vUp)) + uGlow * (1.0 - uT) * (0.35 + 0.65 * vUp); gl_FragColor = vec4(c, a * 0.92);
            #include <colorspace_fragment>
          }` }));
      m.frustumCulled = false; m.visible = false; m.renderOrder = 3; scene.add(m); return { mesh: m, u, t: 9, long: 1 };
    });
    this.i = 0; this.flash = new THREE.Vector4(); this.q = new THREE.Quaternion(); this.up = new THREE.Vector3(0, 1, 0);
  }
  /** `hard`: 0 to 1. `glow`: light that runs along with it, or null. `v`: how she goes: it comes a little of the way. */
  ring(p, normal, v, hard, glow = null) {
    const r = this.rings[this.i = (this.i + 1) % RINGS]; r.t = 0; r.long = 0.55 + 0.35 * hard; r.mesh.position.copy(p); r.mesh.quaternion.setFromUnitVectors(this.up, normal); r.v = { x: v.x * 0.45, y: v.y * 0.45, z: v.z * 0.45 };
    r.u.uFar.value = 2.6 + 4.4 * hard; r.u.uHigh.value = 0.4 + 0.7 * hard; r.u.uGlow.value.setRGB(...(glow ?? [0, 0, 0])); r.u.uOwn.value = Math.random() * 40;
  }
  /** Colour round the edge of the picture. */
  flare(c, much) { if (much < this.flash.w) return; this.flash.set(c[0], c[1], c[2], much); }
  update(dt, lit, shade) {
    for (const r of this.rings) {
      if (r.t >= 1) { r.mesh.visible = false; continue; } r.t += dt / r.long; r.mesh.visible = r.t < 1; const slow = Math.exp(-2.4 * r.t); r.mesh.position.x += r.v.x * dt * slow; r.mesh.position.y += r.v.y * dt * slow; r.mesh.position.z += r.v.z * dt * slow;
      r.u.uT.value = Math.min(1, r.t); r.u.uLit.value.copy(lit); r.u.uShade.value.copy(shade);
    }
    this.flash.w *= Math.exp(-4.2 * dt); if (this.flash.w < 0.004) this.flash.w = 0;
  }
  clear() { for (const r of this.rings) { r.t = 9; r.mesh.visible = false; } this.flash.w = 0; }
}
/** In the finished picture (Post.js): brightest at the edges, nothing in the middle where she is. */
export const FLASH_GLSL = `
  uniform vec4 uFlash;
  vec3 flashed(vec2 uv, vec3 c) { vec2 d = (uv - 0.5) * vec2(1.15, 1.0); float k = uFlash.w * smoothstep(0.24, 0.78, length(d)); return 1.0 - (1.0 - c) * (1.0 - clamp(uFlash.rgb * k, 0.0, 1.0)); }`;
