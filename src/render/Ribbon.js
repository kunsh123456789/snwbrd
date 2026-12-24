import * as THREE from 'three';

const N = 90, LAST = 0.95, STEP = 1 / 75; // places to each ribbon, s one stays, s between two of them
export const HUES = { air: [0.55, 0.95, 1.5], grab: [0.12, 1.25, 2.3], flip: [2.6, 0.75, 0.12], whirl: [2.3, 0.22, 1.5], wild: [2.7, 1.7, 0.18], cork: [1.1, 2.3, 0.3] };

/** Ribbons of light that both ends of her board leave in the air: another colour for every sort of trick, wider and brighter the longer the combo. */
export class Ribbons {
  constructor(scene) {
    const n = N * 2 * 2, g = this.geo = new THREE.BufferGeometry(); this.at = [0, 0]; this.time = 0; this.next = 0; this.on = false; this.wait = 0;
    for (const [name, k] of [['position', 3], ['dir', 3], ['tint', 3], ['look', 3]]) g.setAttribute(name, new THREE.BufferAttribute(this[name] = new Float32Array(n * k), k).setUsage(THREE.DynamicDrawUsage)); // look: which side, when it was made, how much of it
    this.index = new Uint16Array((N - 1) * 6 * 2); g.setIndex(new THREE.BufferAttribute(this.index, 1).setUsage(THREE.DynamicDrawUsage));
    for (let i = 0; i < n; i++) { this.look[i * 3] = i % 2 ? 1 : -1; this.look[i * 3 + 1] = -99; }
    this.uniforms = { uNow: { value: 0 }, uWide: { value: 0.08 } };
    this.object = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: this.uniforms,
      vertexShader: `uniform float uNow, uWide; attribute vec3 dir, tint, look; varying vec3 vC; varying vec2 vAt;
        void main() {
          float left = 1.0 - clamp((uNow - look.y) / ${LAST.toFixed(2)}, 0.0, 1.0); vec3 eye = cameraPosition - position; vec3 side = cross(dir, eye); float l = length(side); side = l > 1e-4 ? side / l : vec3(0.0);
          float wide = uWide * (0.25 + 0.75 * left) * smoothstep(0.0, 0.12, look.z) * (1.0 + 0.8 * (1.0 - left) * (1.0 - left)); vC = tint; vAt = vec2(look.x, left * left * look.z);
          gl_Position = projectionMatrix * viewMatrix * vec4(position + side * look.x * wide, 1.0);
        }`,
      fragmentShader: `varying vec3 vC; varying vec2 vAt;
        void main() { float x = abs(vAt.x), core = exp(-x * x * 26.0), glow = (1.0 - x) * (1.0 - x) * 0.8, a = vAt.y * (core + glow); if (a < 0.004) discard; gl_FragColor = vec4(vC * (0.75 + 0.9 * core) * a + core * 0.18 * a, a * 0.55); }` }));
    this.object.frustumCulled = false; this.object.renderOrder = 4; scene.add(this.object); this.object.visible = false; this.was = [new THREE.Vector3(), new THREE.Vector3()]; this._d = new THREE.Vector3(); this._n = new THREE.Vector3(); this.hue = [...HUES.air];
  }
  put(k, p, much) {
    const i = this.at[k] = (this.at[k] + 1) % N, base = (k * N + i) * 2, d = this._d.subVectors(p, this.was[k]); if (d.lengthSq() < 1e-8) d.set(0, 0, 1); d.normalize(); this.was[k].copy(p);
    for (let s = 0; s < 2; s++) { const j = base + s; p.toArray(this.position, j * 3); d.toArray(this.dir, j * 3); this.tint.set(this.hue, j * 3); this.look[j * 3 + 1] = this.time; this.look[j * 3 + 2] = much; }
  }
  /** `kind`: what sort of trick it is, or null for none; `ends`: where the ends of her board are; `much`: 0 to 1, how long the combo is. */
  update(dt, kind, ends, much = 0) {
    this.time += dt; this.uniforms.uNow.value = this.time; const on = !!kind; if (on) { const h = HUES[kind] ?? HUES.air, k = 1 - Math.exp(-14 * dt); for (let i = 0; i < 3; i++) this.hue[i] += (h[i] * (0.75 + 0.6 * much) - this.hue[i]) * (this.on ? k : 1); }
    this.uniforms.uWide.value = 0.13 + 0.13 * much; this.next -= dt;
    if (on !== this.on) { for (const k of [0, 1]) { if (on) this.was[k].copy(ends[k]); this.put(k, on ? ends[k] : this.was[k], 0); } this.on = on; this.next = 0; this.rise = 0; }
    if (on) { this.rise = Math.min(1, this.rise + dt * 6); if (this.next <= 0) { this.next = STEP; for (const k of [0, 1]) this.put(k, ends[k], this.rise); } this.last = this.time; }
    const live = this.object.visible = this.last !== undefined && this.time - this.last < LAST; if (!live) return;
    let q = 0; for (const k of [0, 1]) for (let i = 1; i < N; i++) { const a = (this.at[k] + i) % N, b = (a + 1) % N, u = (k * N + a) * 2, v = (k * N + b) * 2; this.index.set([u, u + 1, v, v, u + 1, v + 1], q); q += 6; } // the oldest first; the newest has nothing after it
    for (const n of ['position', 'dir', 'tint', 'look']) this.geo.attributes[n].needsUpdate = true; this.geo.index.needsUpdate = true;
  }
  clear() { for (let i = 0; i < this.look.length; i += 3) this.look[i + 1] = -99; this.on = false; this.last = undefined; this.object.visible = false; }
}
