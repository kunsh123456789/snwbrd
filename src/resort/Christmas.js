import * as THREE from 'three';
import { off } from './roofs.js';

const HUES = [[2.6, 0.30, 0.16], [2.5, 1.45, 0.30], [0.22, 1.9, 0.42], [0.25, 0.95, 2.7], [2.4, 0.42, 1.5]], WARM = [2.4, 1.35, 0.48], APART = 0.46, SAG = 0.07; // of the bulbs; m from one to the next; how far the string hangs between two hooks

/** The first `n` of some bulbs take turns in these colours; null: their `own` again. */
export function dye(mesh, hues, n = mesh.count, own = null) { const a = mesh.geometry.attributes.aHue; for (let i = 0; i < n; i++) a.array.set(hues ? hues[i % hues.length] : own.subarray(i * 3, i * 3 + 3), i * 3); a.needsUpdate = true; }
/** Any number of little lamps in one drawing: `at` [x, y, z, colour, size]. All that hang in the village twinkle by the same `u`. */
export function bulbs(at, u) {
  const n = at.length, geo = new THREE.OctahedronGeometry(0.075, 0), hue = new Float32Array(n * 3), own = new Float32Array(n * 2), mesh = new THREE.InstancedMesh(geo, null, n), m = new THREE.Matrix4();
  at.forEach(([x, y, z, c, size], i) => { mesh.setMatrixAt(i, m.makeScale(size, size * 1.3, size).setPosition(x, y, z)); hue.set(c, i * 3); own.set([i % 2, (i * 0.618) % 1], i * 2); });
  geo.setAttribute('aHue', new THREE.InstancedBufferAttribute(hue, 3)); geo.setAttribute('aOwn', new THREE.InstancedBufferAttribute(own, 2));
  mesh.material = new THREE.ShaderMaterial({ uniforms: u,
    vertexShader: `attribute vec3 aHue; attribute vec2 aOwn; varying vec3 vC; uniform float uCount, uMuch, uT, uDay;
      void main() {
        float beat = pow(0.5 + 0.5 * cos(uCount * 6.28318), 1.8), mine = mod(floor(uCount + 0.5), 2.0) == aOwn.x ? 1.0 : 0.0, slow = 0.62 + 0.38 * sin(uT * 1.6 + aOwn.y * 6.283 + aOwn.x * 3.14159), k = mix(slow, 0.22 + beat * (0.35 + 1.25 * mine), uMuch); // every other one on every other beat
        vec4 p = modelViewMatrix * instanceMatrix * vec4(position * (1.0 + 0.5 * uMuch * beat * mine), 1.0); float far = -p.z; p.xyz += (mat3(modelViewMatrix) * position) * clamp(far / 45.0 - 0.6, 0.0, 3.5); // still there from further off
        vC = aHue * k * uDay * (1.0 - 0.55 * smoothstep(40.0, 260.0, far)); gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: 'varying vec3 vC; void main() { gl_FragColor = vec4(vC, 1.0); }' });
  mesh.frustumCulled = false; mesh.castShadow = false; mesh.userData.thick = true; return mesh;
}

/** The village at Christmas: strings of lights along every roof, and the big tree in the square. They keep time with whatever is playing, and twinkle when nothing is. */
export class Christmas {
  constructor(group, roofs, [tx, tz, ty, S]) {
    const at = [], put = (x, y, z, c, size = 1) => at.push([x, y, z, c, size]);
    const string = (from, to, plain, n0) => { const long = from.distanceTo(to), n = Math.max(2, Math.round(long / APART)), p = new THREE.Vector3(); for (let i = 0; i <= n; i++) { p.lerpVectors(from, to, i / n); p.y -= SAG * Math.abs(Math.sin(i * Math.PI / 5)) * 1.6; put(p.x, p.y, p.z, plain ? WARM : HUES[(i + n0) % HUES.length]); } };
    roofs.forEach((r, i) => {
      const plain = i % 3 === 1, u = r.hw + 0.04, v = r.hd + 0.05, low = r.y + r.top - r.k * r.hw + 0.02, high = r.y + r.top + 0.02, point = (a, h, b) => { const [x, z] = off(r, a, b); return new THREE.Vector3(x, h, z); };
      for (const w of [-1, 1]) { string(point(w * u, low, -v), point(w * u, low, v), plain, i); for (const e of [-1, 1]) string(point(w * u, low, e * v), point(0, high, e * v), plain, i + 2); }
    });
    const reach = (y) => S * (1.42 * (1 - y) ** 0.86 + 0.2); this.tree = new THREE.Vector3(tx, ty, tz); // the same shape as the fir (render/Trees.js)
    for (let i = 0; i < 430; i++) { const u = (i / 430) ** 0.85, a = i * 0.225, r = reach(u) * (0.9 + 0.05 * Math.sin(i * 2.1)); put(tx + Math.cos(a) * r, ty + S * (0.36 + 4.08 * u ** 0.86) - 0.1, tz + Math.sin(a) * r, HUES[Math.floor(i / 2) % HUES.length], 1.7); }
    this.roofs = at.length - 430; this.u = { uCount: { value: 0 }, uMuch: { value: 0 }, uT: { value: 0 }, uDay: { value: 1 } };
    const n = this.count = at.length, mesh = this.bulbs = bulbs(at, this.u); this.own = mesh.geometry.attributes.aHue.array.slice(); group.add(mesh);
    this.star = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.u,
      vertexShader: 'varying vec2 vQ; void main() { vQ = position.xy * 2.0; vec4 p = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); p.xy += position.xy * (7.0 + 0.02 * -p.z); p.z += 0.7; gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying vec2 vQ; uniform float uCount, uMuch, uT, uDay; void main() { float r = length(vQ); if (r > 1.0) discard; float beat = pow(0.5 + 0.5 * cos(uCount * 6.28318), 1.8), k = mix(0.8 + 0.2 * sin(uT * 1.3), 0.55 + 0.9 * beat, uMuch); vec2 q = abs(vQ); float rays = exp(-q.x * 34.0) * pow(1.0 - r, 2.2) + exp(-q.y * 34.0) * pow(1.0 - r, 2.6) + 0.5 * exp(-abs(q.x - q.y) * 30.0) * pow(max(1.0 - 2.0 * r, 0.0), 2.0); gl_FragColor = vec4(vec3(1.0, 0.72, 0.30) * (rays * 1.6 + 0.22 * pow(1.0 - r, 3.0)) * k * uDay, 1.0); }' }));
    this.star.position.set(tx, ty + S * 4.95, tz); this.star.renderOrder = 4; group.add(this.star); this.time = 0; this.much = 0;
  }
  /** The strings along the roofs in other colours, or null: as they were. The big tree keeps its own. */
  dye(hues) { dye(this.bulbs, hues, this.roofs, this.own); }
  /** `beat`: { count, much } of the music that is heard, or null. `night`: 0 to 1. */
  update(dt, beat, night) {
    this.time += dt; const want = beat?.much ?? 0; this.much += (want - this.much) * (1 - Math.exp(-(want > this.much ? 2.5 : 5) * dt)); if (beat) this.u.uCount.value = beat.count % 4096; this.u.uMuch.value = this.much; this.u.uT.value = this.time % 3600; this.u.uDay.value = 0.85 + 0.6 * night;
  }
}
