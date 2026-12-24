import * as THREE from 'three';

const N = 56, ROWS = 7, LAST = 1.05, GAP = 0.42; // places along it, points across, s each lasts, m from one place to the next
/** Deep snow opens before the board like water: a wave of it stands up on either side, curls over and hangs in the air behind her. */
export class PowderWave {
  constructor(scene) {
    const g = this.geo = new THREE.BufferGeometry(), n = N * ROWS * 2; this.i = 0; this.time = 0; this.much = 0; this.last = new THREE.Vector3(1e9, 0, 0); this.p = new THREE.Vector3(); this.alive = -9;
    for (const [name, k] of [['position', 3], ['out', 3], ['up', 3], ['look', 4]]) g.setAttribute(name, new THREE.BufferAttribute(this[name] = new Float32Array(n * k), k).setUsage(THREE.DynamicDrawUsage)); // look: across, when, how much, how far along
    for (let i = 0; i < n; i++) { this.look[i * 4] = (i % ROWS) / (ROWS - 1); this.look[i * 4 + 1] = -99; }
    this.index = new Uint16Array((N - 1) * (ROWS - 1) * 6 * 2); g.setIndex(new THREE.BufferAttribute(this.index, 1).setUsage(THREE.DynamicDrawUsage)); this.along = 0;
    this.u = { uNow: { value: 0 }, uLit: { value: new THREE.Color() }, uShade: { value: new THREE.Color() } };
    this.object = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `uniform float uNow; attribute vec3 out_, up; attribute vec4 look; varying vec3 vAt; varying float vOld, vMuch;
        float h(float n) { return fract(sin(n * 91.7) * 43758.5); } float n1(float x) { float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h(i), h(i + 1.0), f); }
        void main() {
          float old = clamp((uNow - look.y) / ${LAST.toFixed(2)}, 0.0, 1.0), q = look.x, wild = 0.7 * n1(look.w * 0.9) + 0.3 * n1(look.w * 2.7 + 9.0), high = look.z * (0.55 + 0.8 * wild);
          float rise = 1.0 - pow(1.0 - min(1.0, old * 4.2), 2.0), a = q * (1.25 + 1.5 * old), r = high * rise; // it stands up, and bends over outward
          vec3 p = position + out_ * (0.10 + 0.9 * old * look.z + r * (1.0 - cos(a)) * 0.95) + up * (r * sin(a) * 1.05 - 0.55 * old * old * high);
          vAt = vec3(look.w, q, wild); vOld = old; vMuch = look.z; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: `uniform vec3 uLit, uShade; varying vec3 vAt; varying float vOld, vMuch;
        float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y); }
        void main() {
          vec2 p = vec2(vAt.x * 1.9, vAt.y * 2.6 - vOld * 1.6); float n = 0.55 * noise(p) + 0.3 * noise(p * 2.6 + 3.0) + 0.15 * noise(p * 6.1), worn = 0.08 + 0.75 * vOld + 0.42 * vAt.y * vAt.y;
          float a = smoothstep(worn - 0.16, worn + 0.22, n + 0.12) * (1.0 - smoothstep(0.7, 1.0, vOld)) * smoothstep(0.02, 0.25, vMuch); if (a < 0.01) discard;
          vec3 c = mix(uShade, uLit, smoothstep(0.25, 0.95, 0.5 * n + 0.65 * vAt.y)); gl_FragColor = vec4(c, a * 0.9);
          #include <colorspace_fragment>
        }`.replaceAll('  ', ' ') }));
    g.setAttribute('out_', g.attributes.out); g.deleteAttribute('out'); this.object.frustumCulled = false; this.object.renderOrder = 2; this.object.visible = false; scene.add(this.object);
  }
  /** `s`: how she rides; `off`: there is no deep snow under her at all (a roof, a rail). */
  update(dt, group, s, lit, shade, off = false) {
    this.time += dt; this.u.uNow.value = this.time; this.u.uLit.value.copy(lit); this.u.uShade.value.copy(shade);
    const deep = off || !s.grounded ? 0 : THREE.MathUtils.smoothstep(s.snow.powder, 0.3, 0.85) * THREE.MathUtils.smoothstep(s.speed, 5, 17); this.much += (deep - this.much) * (1 - Math.exp(-(deep > this.much ? 7 : 11) * dt));
    const p = this.p.copy(group.position), far = p.distanceTo(this.last);
    if (this.much > 0.03 && far > GAP) {
      const jump = far > 6; this.last.copy(p); this.along += Math.min(far, 3); if (this.along > 900) this.along -= 900; this.i = (this.i + 1) % N; const n = s.groundNormal, v = s.velocity, l = s.speed || 1;
      const x = (n.y * v.z - n.z * v.y) / l, y = (n.z * v.x - n.x * v.z) / l, z = (n.x * v.y - n.y * v.x) / l, steer = (s.right.x * x + s.right.y * y + s.right.z * z) * Math.max(-1, Math.min(1, s.lean ?? 0));
      for (const side of [0, 1]) for (let r = 0; r < ROWS; r++) {
        const j = (side * N + this.i) * ROWS + r, w = side ? 1 : -1, big = jump ? 0 : this.much * (1.0 + 0.55 * Math.abs(steer)) * (1 + 0.55 * w * Math.sign(steer) * Math.min(1, Math.abs(steer) * 2));
        this.position.set([p.x - v.x / l * 0.35 + x * w * 0.16, p.y - v.y / l * 0.35 + y * w * 0.16, p.z - v.z / l * 0.35 + z * w * 0.16], j * 3); this.out.set([x * w, y * w, z * w], j * 3); this.up.set([n.x, n.y, n.z], j * 3); this.look[j * 4 + 1] = this.time; this.look[j * 4 + 2] = big; this.look[j * 4 + 3] = this.along + side * 37;
      }
      this.alive = this.time;
    } else if (this.much <= 0.03 && far > 2) this.last.set(1e9, 0, 0);
    if (!(this.object.visible = this.time - this.alive < LAST)) return;
    let q = 0; for (const side of [0, 1]) for (let i = 1; i < N; i++) { const a = (side * N + (this.i + i) % N) * ROWS, b = (side * N + (this.i + i + 1) % N) * ROWS; if (this.look[b * 4 + 1] - this.look[a * 4 + 1] > 0.4) { this.index.fill(0, q, q += (ROWS - 1) * 6); continue; } for (let r = 0; r < ROWS - 1; r++) { this.index[q++] = a + r; this.index[q++] = b + r; this.index[q++] = a + r + 1; this.index[q++] = a + r + 1; this.index[q++] = b + r; this.index[q++] = b + r + 1; } }
    for (const a of Object.values(this.geo.attributes)) a.needsUpdate = true; this.geo.index.needsUpdate = true;
  }
  clear() { for (let i = 1; i < this.look.length; i += 4) this.look[i] = -99; this.much = 0; this.alive = -9; this.last.set(1e9, 0, 0); this.object.visible = false; }
}
