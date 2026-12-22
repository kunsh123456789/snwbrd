import * as THREE from 'three';
import { SUN_COLOR } from '../render/Scenery.js';

const { smoothstep } = THREE.MathUtils, V = (x, y, z) => new THREE.Vector3(x, y, z), rand = (a, b) => a + Math.random() * (b - a);
const SUN = V(0.58, 0.28, 0.75).normalize();            // the village's, as in Scene.js
const WIND = V(-1.5, 0, 0.7);                           // m/s, what smoke ends up doing once it has lost its push
const vec = (c) => c.toArray().map((v) => v.toFixed(4)).join(',');

/** Black-body colours, in full brightness range: 0 is out, 1 is white hot. */
const HEAT = `vec3 heat(float t) {
  vec3 c = mix(vec3(0.0), vec3(0.5, 0.03, 0.003), smoothstep(0.05, 0.28, t));
  c = mix(c, vec3(3.4, 0.62, 0.035), smoothstep(0.24, 0.5, t)); c = mix(c, vec3(7.0, 2.7, 0.35), smoothstep(0.48, 0.78, t));
  return mix(c, vec3(12.0, 8.5, 4.6), smoothstep(0.78, 1.1, t));
}`;

/** Cauliflower lumps that tile: how high in r and g (coarse, fine), and which way the coarse ones slope in b and a. */
let lumps;
function lumpy() {
  if (lumps) return lumps;
  const N = 256, h = new Float32Array(N * N), fine = new Float32Array(N * N), at = (x, y) => h[((y + N) % N) * N + ((x + N) % N)];
  [[6, 0.55, 0.1], [13, 0.28, 0.35], [29, 0.17, 0.55]].forEach(([cells, much, muchFine]) => {
    const pts = Array.from({ length: cells * cells * 2 }, () => Math.random());
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N * cells, v = y / N * cells, cx = Math.floor(u), cy = Math.floor(v); let near = 9;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const k = (((cy + j + cells) % cells) * cells + ((cx + i + cells) % cells)) * 2, dx = cx + i + pts[k] - u, dy = cy + j + pts[k + 1] - v; near = Math.min(near, dx * dx + dy * dy); }
      const lump = Math.sqrt(Math.max(0, 1 - near)); h[y * N + x] += much * lump; fine[y * N + x] += muchFine * lump;
    }
  });
  for (const f of [h, fine]) { let lo = 9, hi = -9; for (const v of f) { lo = Math.min(lo, v); hi = Math.max(hi, v); } lo += 0.25 * (hi - lo); for (let i = 0; i < f.length; i++) f[i] = Math.max(0, (f[i] - lo) / (hi - lo)); } // the deepest creases are few
  const d = new Uint8Array(N * N * 4), byte = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; d[i * 4] = byte(h[i]); d[i * 4 + 1] = byte(fine[i]); d[i * 4 + 2] = byte(0.5 + 3 * (at(x + 1, y) - at(x - 1, y))); d[i * 4 + 3] = byte(0.5 + 3 * (at(x, y + 1) - at(x, y - 1))); }
  lumps = new THREE.DataTexture(d, N, N); lumps.wrapS = lumps.wrapT = THREE.RepeatWrapping; lumps.magFilter = THREE.LinearFilter; lumps.minFilter = THREE.LinearMipmapLinearFilter; lumps.generateMipmaps = true; lumps.needsUpdate = true;
  return lumps;
}

/** A square per instance, that the shaders turn to the camera. `sizes` are how many numbers each attribute has. */
function squares(max, sizes) {
  const g = new THREE.InstancedBufferGeometry(); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  for (const [name, n] of Object.entries(sizes)) g.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(max * n), n).setUsage(THREE.DynamicDrawUsage));
  g.instanceCount = 0; return g;
}
const drawn = (g, n) => { g.instanceCount = n; for (const name in g.attributes) if (name !== 'position') { const a = g.attributes[name]; a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = n > 0; } };

/**
 * Fire, smoke, steam and blown snow: soft billows, lit by the sun, torn at the edges. One that has `heat` burns in its creases and
 * is fire until it has cooled, and then the smoke that the fire leaves. They swell and fray away; they never shrink.
 */
export class Billows {
  constructor(scene, max) {
    this.max = max; this.list = []; this.eye = V(0, 0, 0); this.centre = V(0, 0, 0); this.vortex = null; this.flash = 0;
    this.geometry = squares(max, { aPos: 4, aLook: 4, aTint: 4, aWear: 3 });
    this.mesh = new THREE.Mesh(this.geometry, new THREE.ShaderMaterial({
      uniforms: { uLumps: { value: lumpy() } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, // colour already times alpha, so fire can shine and hide nothing
      vertexShader: `attribute vec4 aPos, aLook, aTint; attribute vec3 aWear; varying vec2 vAt; varying vec4 vLook, vTint; varying vec3 vWear, vSun, vUp;
        void main() { vAt = position.xy; vLook = aLook; vTint = aTint; vWear = aWear; vSun = (viewMatrix * vec4(${vec(SUN)}, 0.0)).xyz; vUp = viewMatrix[1].xyz;
          vec4 p = viewMatrix * vec4(aPos.xyz, 1.0); p.xy += position.xy * aPos.w; gl_Position = projectionMatrix * p; }`,
      fragmentShader: `uniform sampler2D uLumps; varying vec2 vAt; varying vec4 vLook, vTint; varying vec3 vWear, vSun, vUp; ${HEAT}
        void main() {
          float r2 = dot(vAt, vAt); if (r2 > 1.0) discard;
          float c = cos(vLook.x), s = sin(vLook.x); mat2 turn = mat2(c, s, -s, c);
          vec2 uv = turn * vAt * (0.15 + 0.05 * r2) * vWear.z + vec2(fract(vLook.y * 7.13), fract(vLook.y * 3.71)); // wrapped round a ball
          vec4 big = texture2D(uLumps, uv); float h = mix(big.r, texture2D(uLumps, uv * 2.7 + 0.37).g, 0.4);
          float thick = 1.75 * (1.0 - r2) - 1.25 * (1.0 - h) - 1.1 * vWear.x; // nothing is left at the rim, so no puff ends in a circle
          float a = smoothstep(0.0, 0.42 + 0.5 * vWear.x, thick) * vLook.w; if (a < 0.004) discard;
          vec3 n = normalize(vec3(vAt * 0.8 - ((big.ba - 0.5) * 2.0) * turn * 0.75, sqrt(1.0 - r2) + 0.15));
          float crease = mix(0.22, 1.15, smoothstep(0.1, 0.9, h));
          vec3 light = vec3(${vec(SUN_COLOR)}) * 2.1 * clamp(dot(n, vSun) * 0.65 + 0.35, 0.0, 1.0) * vTint.a + vec3(0.20, 0.27, 0.42) * (0.62 + 0.38 * dot(n, vUp));
          light += vec3(5.0, 1.5, 0.28) * vWear.y;                                  // lit from inside by what still burns
          float hot = vLook.z * (1.35 - 0.95 * smoothstep(0.1, 0.95, h)) * (0.7 + 0.3 * n.z);
          gl_FragColor = vec4((vTint.rgb * light * crease + heat(hot)) * a, a);
        }` }));
    this.mesh.frustumCulled = false; this.mesh.onBeforeRender = (_, __, camera) => this.eye.setFromMatrixPosition(camera.matrixWorld);
    scene.add(this.mesh);
  }
  /** `size` is how big it gets and `from` what part of that it starts at; `rolls` if the rising ring carries it round. */
  add(p, v, life, size, tint, { heat = 0, cool = 1.5, alpha = 1, from = 0.35, swell = 3, fall = 0, drag = 1.2, delay = 0, rolls = 0 } = {}) {
    if (this.list.length < this.max) this.list.push({ p: p.clone(), v: v.clone(), t: -delay, life, size, tint, heat, cool, alpha, from, swell, fall, drag, rolls, turn: rand(0, 6.28), spin: rand(-0.25, 0.25), seed: Math.random(), scale: rand(0.85, 1.25), far: 0 });
  }
  /** Whatever hangs in the air already is swept away from `at`. */
  blast(at, speed) { for (const q of this.list) { const away = q.p.clone().sub(at), far = away.length() + 1e-3; q.v.addScaledVector(away, speed * Math.exp(-far / 22) / far); q.drag = Math.max(q.drag, 1.6); q.life = Math.min(q.life, q.t + rand(0.25, 0.8)); } }
  update(dt) {
    const ring = this.vortex, { aPos, aLook, aTint, aWear } = this.geometry.attributes, d = V(0, 0, 0);
    if (ring) { ring.t += dt; ring.at.y += ring.rise * Math.exp(-ring.t * 0.22) * dt; ring.at.addScaledVector(WIND, dt * smoothstep(ring.t, 0.5, 3)); ring.r += ring.spread * Math.exp(-ring.t * 0.35) * dt; }
    this.list = this.list.filter((q) => (q.t += dt) < q.life);
    for (const q of this.list) {
      if (q.t < 0) continue;
      const keep = Math.exp(-q.drag * dt); q.v.x = WIND.x + (q.v.x - WIND.x) * keep; q.v.z = WIND.z + (q.v.z - WIND.z) * keep; q.v.y = q.v.y * keep - q.fall * dt;
      q.p.addScaledVector(q.v, dt);
      if (ring && q.rolls) { // up through the middle, out over the top and down the sides, as a hot cloud turns over
        d.subVectors(q.p, ring.at); const out = Math.hypot(d.x, d.z) || 1e-3, a = out - ring.r, b = d.y, push = q.rolls * ring.turn * Math.exp(-ring.t * 0.3) * smoothstep(ring.t, 0.1, 0.9) / (1 + (a * a + b * b) / (ring.r * ring.r)) / ring.r * dt;
        q.p.x += d.x / out * b * push; q.p.z += d.z / out * b * push; q.p.y -= a * push; q.p.y += ring.rise * Math.exp(-ring.t * 0.22) * 0.75 * q.rolls * dt;
      }
      q.far = q.p.distanceToSquared(this.eye);
    }
    this.list.sort((a, b) => b.far - a.far);             // far ones first, for the near ones to cover
    let n = 0;
    for (const q of this.list) {
      if (q.t < 0) continue;
      const k = q.t / q.life, grown = q.from + (1 - q.from) * (1 - Math.exp(-q.swell * q.t)) + 0.35 * k, hot = q.heat * Math.exp(-q.cool * q.t);
      d.subVectors(q.p, this.centre); const near = d.length(), sunny = 0.3 + 0.7 * smoothstep(d.dot(SUN) / (near + 1.5), -0.7, 0.8); // the cloud shades its own far side
      aPos.setXYZW(n, q.p.x, q.p.y, q.p.z, q.size * grown);
      aLook.setXYZW(n, q.turn + q.spin * q.t, q.seed, hot, q.alpha * smoothstep(q.t, 0, 0.05) * (1 - smoothstep(k, 0.7, 1)));
      aTint.setXYZW(n, q.tint.r, q.tint.g, q.tint.b, sunny);
      aWear.setXYZ(n++, 0.5 * k * k + 0.1 * k, this.flash * Math.exp(-near / 9), q.scale);
    }
    drawn(this.geometry, n);
  }
  clear() { this.list = []; this.vortex = null; this.flash = 0; drawn(this.geometry, 0); }
}

/** Things too quick and bright to see as more than a streak, and the flash itself, which has no speed and so is round. */
export class Sparks {
  constructor(scene, max) {
    this.max = max; this.list = []; this.geometry = squares(max, { aPos: 4, aGo: 4 });
    this.mesh = new THREE.Mesh(this.geometry, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      vertexShader: `attribute vec4 aPos, aGo; varying vec2 vAt; varying float vHeat;
        void main() { vAt = position.xy; vHeat = aGo.w; vec4 p = viewMatrix * vec4(aPos.xyz, 1.0); vec2 go = (viewMatrix * vec4(aGo.xyz, 0.0)).xy * 0.022; // as long as a film camera's shutter
          float l = length(go); vec2 along = l > 1e-4 ? go / l : vec2(1.0, 0.0);
          p.xy += along * position.x * (aPos.w + l) + vec2(-along.y, along.x) * position.y * aPos.w; gl_Position = projectionMatrix * p; }`,
      fragmentShader: `varying vec2 vAt; varying float vHeat; ${HEAT} void main() { float g = max(0.0, 1.0 - dot(vAt, vAt)); gl_FragColor = vec4(heat(vHeat) * g * g * g, 0.0); }` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 1; scene.add(this.mesh);
  }
  add(p, v, life, size, heat = 1.1, { fall = 9.8, drag = 0.6, delay = 0 } = {}) { if (this.list.length < this.max) this.list.push({ p: p.clone(), v: v.clone(), t: -delay, life, size, heat, fall, drag }); }
  update(dt) {
    const { aPos, aGo } = this.geometry.attributes; let n = 0;
    this.list = this.list.filter((q) => (q.t += dt) < q.life);
    for (const q of this.list) {
      if (q.t < 0) continue;
      q.v.multiplyScalar(Math.exp(-q.drag * dt)); q.v.y -= q.fall * dt; q.p.addScaledVector(q.v, dt);
      const k = q.t / q.life; aPos.setXYZW(n, q.p.x, q.p.y, q.p.z, q.size * (1 - 0.5 * k)); aGo.setXYZW(n++, q.v.x, q.v.y, q.v.z, q.heat * (1 - k * k));
    }
    drawn(this.geometry, n);
  }
  clear() { this.list = []; drawn(this.geometry, 0); }
}

/** Torn bits of sheet and bar, too many to have been modelled. They tumble down as far as `floor`. */
export class Shards {
  constructor(scene, max, floor) {
    const g = new THREE.TetrahedronGeometry(1); g.scale(1, 0.28, 0.7);
    this.mesh = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0.3, flatShading: true }), max); this.mesh.frustumCulled = false; this.mesh.count = 0; scene.add(this.mesh);
    this.max = max; this.floor = floor; this.list = []; this.o = new THREE.Object3D(); this.mesh.setColorAt(0, new THREE.Color());
  }
  add(p, v, size, color) { if (this.list.length < this.max) this.list.push({ p: p.clone(), v: v.clone(), r: V(rand(-14, 14), rand(-14, 14), rand(-14, 14)), a: V(0, 0, 0), size, color }); }
  update(dt) {
    this.list = this.list.filter((q) => q.p.y > this.floor); let n = 0;
    for (const q of this.list) { q.v.multiplyScalar(Math.exp(-0.35 * dt)); q.v.y -= 9.8 * dt; q.p.addScaledVector(q.v, dt); q.a.addScaledVector(q.r, dt); this.o.position.copy(q.p); this.o.rotation.set(q.a.x, q.a.y, q.a.z); this.o.scale.setScalar(q.size); this.o.updateMatrix(); this.mesh.setMatrixAt(n, this.o.matrix); this.mesh.setColorAt(n++, q.color); }
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = this.mesh.instanceColor.needsUpdate = true;
  }
  clear() { this.list = []; this.mesh.count = 0; }
}

/** The pressure wave: a thin shell of squeezed air, seen only where you look along it. */
export function shell(scene) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.ShaderMaterial({ uniforms: { uFade: { value: 0 } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vN, vP; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform float uFade; varying vec3 vN, vP; void main() { float f = 1.0 - abs(dot(normalize(vN), normalize(vP))); gl_FragColor = vec4(vec3(0.95, 0.97, 1.05), uFade * smoothstep(0.35, 0.93, f) * (1.0 - smoothstep(0.93, 1.0, f)) ); }' }));
  m.visible = false; scene.add(m); return m;
}
