import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { FIRES, FIRES_MOST } from './air.js';
import { LITE } from './Lite.js';

const EVERY = 26, MOST = 72, FLOODS = 26, OUT = 1.3, TALL = 2.35, POLE = 8; // m between two torches on the same side; how many; m beyond the fence; how high
const FIRE = [1.0, 0.46, 0.14], HUES = [[0.10, 0.75, 1.0], [1.0, 0.16, 0.62], [1.0, 0.62, 0.12], [0.35, 1.0, 0.35]], TORCHES = 5; // of all the lights that light anything, how many torches
const lights = (f) => ['kicker', 'table', 'quarter', 'roof', 'gap'].includes(f.type);

/** What a run is ridden by in the dark: torches down both sides, a coloured floodlight on every jump, and the glow of the village down below. */
export class NightRide {
  constructor(scene, terrain, ground, village) {
    Object.assign(this, { terrain, ground }); this.list = []; this.time = 0; this.k = 0; this.group = new THREE.Group(); scene.add(this.group); this.look = { uT: { value: 0 }, uK: { value: 0 } };
    const paint = (g, c) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); return g.setAttribute('color', new THREE.BufferAttribute(a, 3)); };
    const wood = [0.10, 0.055, 0.03], iron = [0.03, 0.03, 0.035], make = (g, m, n, order = 0) => { const o = new THREE.InstancedMesh(g, m, n); o.count = 0; o.frustumCulled = false; o.renderOrder = order; this.group.add(o); return o; }, solid = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
    this.torches = make(mergeGeometries([paint(new THREE.CylinderGeometry(0.045, 0.06, TALL + 0.6, 6).translate(0, TALL / 2 - 0.3, 0), wood), paint(new THREE.CylinderGeometry(0.17, 0.08, 0.3, 8).translate(0, TALL + 0.05, 0), iron), paint(new THREE.TorusGeometry(0.17, 0.02, 4, 10).rotateX(Math.PI / 2).translate(0, TALL + 0.2, 0), iron)]), solid, MOST);
    this.poles = make(mergeGeometries([paint(new THREE.CylinderGeometry(0.08, 0.13, POLE + 1, 8).translate(0, POLE / 2 - 0.5, 0), iron), paint(new THREE.BoxGeometry(1.5, 0.1, 0.1).translate(0, POLE, 0), iron), paint(new THREE.BoxGeometry(0.5, 0.42, 0.3).translate(-0.42, POLE + 0.1, 0.12), iron), paint(new THREE.BoxGeometry(0.5, 0.42, 0.3).translate(0.42, POLE + 0.1, 0.12), iron)]), solid, FLOODS); this.torches.castShadow = this.poles.castShadow = true;
    const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.look }, noise = `float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.0), f.x), f.y); }`;
    this.fires = make(new THREE.PlaneGeometry(2.6, 2.6), new THREE.ShaderMaterial({ ...add, // a flame and the glow round it, always facing you
      vertexShader: 'varying vec2 vQ; varying float vOwn; void main() { vQ = position.xy; vOwn = fract(instanceMatrix[3].z * 0.137) * 40.0; vec4 p = viewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); p.xy += position.xy; p.z += 0.2; gl_Position = projectionMatrix * p; }',
      fragmentShader: `varying vec2 vQ; varying float vOwn; uniform float uT, uK; ${noise} void main() {
        vec2 q = vQ * vec2(3.6, 1.35) + vec2(0.0, 0.42); float t = uT * 2.4 + vOwn; q.x += (n2(vec2(q.x * 1.6 + vOwn, q.y * 2.6 - t)) - 0.5) * 0.95 * max(q.y, 0.0);
        float wide = max(0.62 * (1.0 - 0.75 * q.y), 0.04), heat = (1.0 - pow(abs(q.x) / wide, 2.0)) * (1.05 - 0.6 * q.y) + (n2(vec2(q.x * 3.0 + vOwn, q.y * 2.2 - t * 1.3)) - 0.6) * (0.7 + 1.4 * q.y), a = smoothstep(0.0, 0.35, heat) * smoothstep(0.0, 0.12, q.y) * smoothstep(1.35, 0.9, q.y);
        vec3 c = mix(vec3(2.2, 0.35, 0.03), vec3(4.2, 1.9, 0.35), smoothstep(0.2, 0.9, heat)) * a; float r = length(vQ) / 1.3; c += vec3(1.0, 0.42, 0.12) * 0.5 * pow(max(1.0 - r, 0.0), 2.6); gl_FragColor = vec4(c * uK, 1.0); }` }), MOST, 4);
    const cone = new THREE.CylinderGeometry(0.16, 1, 1, 20, 1, true).translate(0, -0.5, 0); // from its lamp down: scaled to how far, and how wide it is there
    this.beams = make(cone, new THREE.ShaderMaterial({ ...add, side: THREE.DoubleSide,
      vertexShader: 'attribute vec3 aHue; varying vec3 vC; varying float vD; varying float vF; void main() { vC = aHue; vD = -position.y; vec4 w = instanceMatrix * vec4(position, 1.0); vec3 n = normalize(mat3(instanceMatrix) * vec3(position.x, 0.0, position.z)); vF = abs(dot(n, normalize(cameraPosition - w.xyz))); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'varying vec3 vC; varying float vD, vF; uniform float uK; void main() { float a = pow(vF, 1.8) * pow(1.0 - vD, 1.5) * 0.30 * uK; gl_FragColor = vec4(vC * a, 1.0); }' }), FLOODS, 4); this.beams.geometry.setAttribute('aHue', this.hues = new THREE.InstancedBufferAttribute(new Float32Array(FLOODS * 3), 3));
    this.lamps = make(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ ...add, vertexShader: 'attribute vec3 aHue; varying vec3 vC; varying vec2 vQ; void main() { vC = aHue; vQ = position.xy * 2.0; vec4 p = viewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); p.xy += position.xy * 5.5; p.z += 0.4; gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying vec3 vC; varying vec2 vQ; uniform float uK; void main() { float r = length(vQ); if (r > 1.0) discard; gl_FragColor = vec4((vC * 0.55 * pow(1.0 - r, 3.0) + (vC + 0.5) * 2.4 * exp(-r * r * 240.0) + vC * 0.6 * exp(-abs(vQ.y) * 60.0) * pow(1.0 - r, 2.0)) * uK, 1.0); }' }), FLOODS, 4); this.lamps.geometry.setAttribute('aHue', this.hues);
    this.glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ ...add, uniforms: { uK: { value: 0 } }, vertexShader: 'varying vec2 vQ; void main() { vQ = position.xy * 2.0; vec4 p = viewMatrix * modelMatrix * vec4(0.0, 0.0, 0.0, 1.0); p.xy += position.xy * vec2(430.0, 150.0); gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec2 vQ; uniform float uK; void main() { float r = length(vQ); if (r > 1.0) discard; gl_FragColor = vec4(vec3(1.0, 0.52, 0.22) * 0.30 * uK * pow(1.0 - r, 2.0), 1.0); }' }));
    this.glow.position.copy(village); this.glow.frustumCulled = false; this.glow.renderOrder = 5; this.group.add(this.glow);
  }
  rebuild(marked, seed = 0) {
    const o = new THREE.Object3D(), p = new THREE.Vector3(), q = new THREE.Vector3(), { terrain, ground } = this; this.list = []; let n = 0, m = 0; if (marked) {
      const sides = terrain.rails(4); sides.forEach((posts, side) => { let next = 30 + side * EVERY / 2; for (const [x, s] of posts) { if (s < next || n >= MOST || s > terrain.length - 30) continue; next = s + EVERY; const w = side ? 1 : -1; ground.point(x + w * OUT, s, p); o.position.copy(p); o.quaternion.identity(); o.rotation.set(0, s, 0.05 * w); o.scale.setScalar(1); o.updateMatrix(); this.torches.setMatrixAt(n, o.matrix); o.rotation.set(0, 0, 0); o.position.y += TALL + 0.62; o.updateMatrix(); this.fires.setMatrixAt(n++, o.matrix); this.list.push({ x: p.x, y: p.y + TALL + 0.5, z: p.z, far: 15, c: FIRE, much: 1.15, own: s }); } });
      for (const f of terrain.features) {
        if (!lights(f) || m >= FLOODS) continue; const lip = f.s + f.run, w = (m + seed) % 2 ? 1 : -1, posts = sides[w > 0 ? 1 : 0], post = posts.reduce((a, b) => (Math.abs(b[1] - lip) < Math.abs(a[1] - lip) ? b : a), posts[0]); if (!post) continue; const c = HUES[(m + seed) % HUES.length];
        ground.point(post[0] + w * 1.8, lip, p); ground.point(terrain.middle(f, lip), lip + 1, q); o.position.copy(p); o.scale.setScalar(1); o.rotation.set(0, Math.atan2(q.x - p.x, q.z - p.z), 0); o.updateMatrix(); this.poles.setMatrixAt(m, o.matrix);
        o.position.y += POLE + 0.1; o.quaternion.identity(); o.updateMatrix(); this.lamps.setMatrixAt(m, o.matrix); const d = q.clone().sub(o.position), l = d.length(); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize()); o.scale.set(4.2, l, 4.2); o.updateMatrix(); this.beams.setMatrixAt(m, o.matrix); this.hues.array.set(c, m * 3); m++;
        this.list.push({ x: q.x + (p.x - q.x) * 0.22, y: q.y + 4.2, z: q.z, far: 17, c, much: 1.5, flood: true });
      }
    }
    this.torches.count = this.fires.count = n; this.poles.count = this.beams.count = this.lamps.count = m; for (const i of [this.torches, this.fires, this.poles, this.beams, this.lamps]) i.instanceMatrix.needsUpdate = true; this.hues.needsUpdate = true;
  }
  /** `at`: her; `lamps`: how much the lamps are on, 0 to 1. */
  update(dt, at, lamps, on = true) {
    this.time += dt; const k = this.k = on ? THREE.MathUtils.clamp(lamps, 0, 1) : 0; this.look.uT.value = this.time % 600; this.look.uK.value = k; this.fires.visible = this.beams.visible = this.lamps.visible = k > 0.01; this.group.visible = on; this.glow.material.uniforms.uK.value = k * THREE.MathUtils.smoothstep(Math.hypot(at.x - this.glow.position.x, at.z - this.glow.position.z), 160, 420); this.glow.visible = this.glow.material.uniforms.uK.value > 0.01;
    const out = FIRES.value; if (k < 0.01) { out.fill(0); return; }
    const few = LITE.value ? 4 : FIRES_MOST, near = (l) => { const d = Math.hypot(l.x - at.x, l.y - at.y, l.z - at.z); return (l.d = d); }, top = (flood, n) => this.list.filter((l) => !!l.flood === flood && near(l) < 80).sort((a, b) => a.d - b.d).slice(0, n), torches = Math.round(few * TORCHES / FIRES_MOST); let i = 0;
    for (const l of [...top(true, few - torches), ...top(false, torches)]) { const f = k * l.much * (1 - THREE.MathUtils.smoothstep(l.d, 40, 62)) * (l.flood ? 1 : 0.86 + 0.14 * Math.sin(this.time * 9 + l.own) * Math.sin(this.time * 5.3 + l.own * 2)); if (f < 0.01) continue; out.set([l.x, l.y, l.z, l.far, l.c[0] * f, l.c[1] * f, l.c[2] * f, 1], i++ * 8); }
    out.fill(0, i * 8);
  }
}
