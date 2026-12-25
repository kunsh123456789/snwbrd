import * as THREE from 'three';
import { Kit, aside } from '../resort/Kit.js';
import { rockGeometry } from '../render/Scenery.js';
import { surface } from '../render/surfaces.js';
import { PUFFS, puffs } from '../render/WildsView.js';
import { Chase } from './Events.js';
import { POOL } from './regions.js';
import { poolAt } from './land.js';
import { heightAt } from './Wild.js';

const { sin, cos, PI, max, min } = Math, dice = (i, k = 0) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const CLODS = 120, SPLITS = 60, STREAKS = 90, POOLS = 40, STEAM = 420, NONE = new THREE.Matrix4().makeScale(0, 0, 0), _o = new THREE.Object3D(), _s = {}, _n = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

/** Cracks that run out from one spot, flat on the ground, about 3 m across. */
function split(seed) {
  const pos = []; for (let k = 0; k < 7; k++) { let a = k * 0.9 + dice(k, seed), x = 0, z = 0, w = 0.075; for (let i = 0; i < 4; i++) { const l = 0.32 + 0.45 * dice(k * 5 + i, seed), nx = x + sin(a) * l, nz = z + cos(a) * l, w1 = w * 0.6, c = cos(a), s = sin(a); pos.push(x - c * w, 0, z + s * w, x + c * w, 0, z - s * w, nx + c * w1, 0, nz - s * w1, x - c * w, 0, z + s * w, nx + c * w1, 0, nz - s * w1, nx - c * w1, 0, nz + s * w1); x = nx; z = nz; w = w1; a += 1.3 * (dice(k * 7 + i, seed) - 0.5); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
/** What lies at a landmark for her to find: each about a metre across. */
const LIES = {
  prints(k) { for (let i = 0; i < 5; i++) { const x = i % 2 ? 0.3 : -0.3, z = -1.5 + i * 0.75; k.cyl(0.24, 0.2, 0.3, '#3d5a86', { at: [x, 0.0, z], sides: 18, skin: 'paint' }); for (let j = 0; j < 4; j++) k.cyl(0.06, 0.05, 0.3, '#3d5a86', { at: [x - 0.18 + j * 0.12, 0.0, z + 0.3 - 0.03 * Math.abs(j - 1.5)], sides: 10, skin: 'paint' }); } for (let i = 0; i < 8; i++) k.box([0.1, 0.3, 0.26], '#4a6794', { at: [1.05 + (i % 2 ? 0.1 : -0.1), 0.0, -1.6 + i * 0.45], soft: 0.02, skin: 'paint' }); },
  crate(k) { k.box([0.95, 0.6, 0.65], '#8a5a3c', { at: [0, 0.3, 0] }).box([1, 0.08, 0.7], '#6b4430', { at: [0.12, 0.66, -0.06], rot: [0, 0.2, 0.12] }).box([0.1, 0.62, 0.68], '#5a3826', { at: [-0.36, 0.3, 0] }).box([0.1, 0.62, 0.68], '#5a3826', { at: [0.36, 0.3, 0] }); },
  cage(k) { k.box([2.4, 0.14, 1.9], '#3a3f49', { at: [0, 0.07, 0] }).box([2.4, 0.12, 1.9], '#3a3f49', { at: [0, 2.2, 0] }); for (let i = 0; i < 9; i++) { const x = -1.1 + i * 0.275, open = i > 2 && i < 6; k.cyl(0.035, 0.035, 2.1, '#5b626d', { at: [x, 1.12, -0.88], sides: 7, mat: 'metal' }); if (!open) k.cyl(0.035, 0.035, 2.1, '#5b626d', { at: [x, 1.12, 0.88], sides: 7, mat: 'metal' }); else k.pipe([[x, 0.1, 0.88], [x + (i - 4) * 0.25, 0.8, 1.2], [x + (i - 4) * 0.4, 1.4, 1.35 + 0.2 * (i % 2)]], 0.035, '#5b626d', { mat: 'metal' }); } for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.cyl(0.035, 0.035, 2.1, '#5b626d', { at: [s * 1.15, 1.12, -0.75 + i * 0.3], sides: 7, mat: 'metal' }); k.box([0.55, 0.32, 0.03], '#e8c12c', { at: [-0.75, 1.6, 0.94], vary: 0 }).box([0.07, 0.16, 0.035], '#1d1b22', { at: [-0.75, 1.64, 0.95], vary: 0 }).box([0.07, 0.05, 0.035], '#1d1b22', { at: [-0.75, 1.5, 0.95], vary: 0 }); },
  case(k) { k.box([0.95, 0.24, 0.62], '#7a4b2e', { at: [0, 0.16, 0], soft: 0.04 }).box([0.95, 0.62, 0.2], '#7a4b2e', { at: [0, 0.52, -0.36], rot: [-0.25, 0, 0], soft: 0.04 }).box([0.82, 0.1, 0.5], '#efe4cb', { at: [0, 0.29, 0.02], soft: 0.03 }).torus(0.1, 0.035, '#b98a3c', { at: [-0.13, 0.38, 0.05], rot: [PI / 2, 0, 0] }).torus(0.1, 0.035, '#b98a3c', { at: [0.13, 0.38, 0.05], rot: [PI / 2, 0, 0] }).box([0.24, 0.12, 0.16], '#c8402f', { at: [0.28, 0.35, -0.1], soft: 0.03 }); },
  tyres(k) { for (const s of [-1, 1]) for (let i = 0; i < 17; i++) for (const d of [-1, 1]) k.box([0.2, 0.3, 0.1], '#3a4a66', { at: [s * 0.95 + d * 0.1, 0.0, -2.6 + i * 0.32], rot: [0, d * 0.6, 0], vary: 0 }); k.cyl(0.13, 0.13, 0.34, '#c8402f', { at: [0.1, 0.18, 0.4], rot: [0, 0, 1.4], sides: 12 }).cyl(0.05, 0.05, 0.1, '#23232a', { at: [0.28, 0.21, 0.4], rot: [0, 0, 1.4], sides: 10 }); },
  logo(k) { k.box([1.3, 1.0, 1.0], '#39424f', { at: [0, 0.48, 0], rot: [0.08, 0.2, 0.1], soft: 0.04 }).box([1.34, 0.1, 1.04], '#e0703c', { at: [0, 0.82, 0], rot: [0.08, 0.2, 0.1] }); const o = { rot: [PI / 2 + 0.08, 0.1, 0.0] }; k.cyl(0.26, 0.26, 0.04, '#f4efe6', { at: [0.1, 0.45, 0.53], ...o, sides: 26, vary: 0 }).box([0.3, 0.08, 0.05], '#e0703c', { at: [0.1, 0.5, 0.555], rot: [0, 0.2, 0.75], vary: 0 }).box([0.3, 0.08, 0.05], '#39424f', { at: [0.1, 0.4, 0.555], rot: [0, 0.2, 0.75], vary: 0 }); },
  collar(k) { k.torus(0.55, 0.075, '#5a2f24', { at: [0, 0.18, 0], rot: [PI / 2 - 0.25, 0, 0], sides: 28 }); for (let i = 0; i < 9; i++) { const a = i * 0.7; k.cyl(0.035, 0.004, 0.12, '#b9bfc8', { at: [0.64 * cos(a), 0.18 + 0.13 * sin(a), 0.62 * sin(a)], rot: [sin(a) * 1.5, 0, -cos(a) * 1.5], sides: 8, mat: 'metal' }); } k.cyl(0.17, 0.17, 0.03, '#d9b04a', { at: [0, 0.12, 0.78], rot: [1.2, 0, 0], sides: 22, mat: 'metal' }); },
};

/** Loose snow after her, ice that breaks, wind to be seen, steam over the pools, her flags, and what is hidden. */
export class EventsView {
  constructor(scene, { chase, thaw }) {
    Object.assign(this, { chase, thaw, t: 0, scene }); this.group = new THREE.Group(); scene.add(this.group); const add = (m) => { m.frustumCulled = false; m.visible = false; this.group.add(m); return m; };
    this.cloud = add(puffs()); this.clods = add(new THREE.InstancedMesh(rockGeometry(4.1, 3), surface('snow'), CLODS)); this.clods.castShadow = true;
    const dark = new THREE.MeshBasicMaterial({ color: 0x153a55, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12, transparent: true, opacity: 0.85, depthWrite: false }); this.cracks = add(new THREE.InstancedMesh(split(3), dark, SPLITS)); this.cracks.renderOrder = 2;
    const slab = new THREE.CylinderGeometry(0.75, 0.68, 0.16, 6); this.floes = add(new THREE.InstancedMesh(slab, new THREE.MeshPhysicalMaterial({ color: 0xcfeaf5, roughness: 0.25, clearcoat: 0.6, flatShading: true }), SPLITS)); this.floes.castShadow = true;
    this.wind = add(this.streaks()); this.water = add(new THREE.InstancedMesh(new THREE.CircleGeometry(1, 40).rotateX(-PI / 2), this.pool(), POOLS)); this.steam = add(this.steamy());
    this.flags = [this.flag('#ff7a2a', true), this.flag('#efe6da', false)]; this.found = null; this.pools = []; this.at = { x: 1e9, z: 1e9 };
  }
  streaks() {
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1, 14, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); const own = new Float32Array(STREAKS * 4); for (let i = 0; i < own.length; i++) own[i] = Math.random(); g.setAttribute('own', new THREE.InstancedBufferAttribute(own, 4)); g.instanceCount = STREAKS;
    return new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uAt: { value: new THREE.Vector3() }, uWay: { value: new THREE.Vector3(0, -0.2, 1) }, uK: { value: 1 } },
      vertexShader: `attribute vec4 own; uniform float uT; uniform vec3 uAt, uWay; varying float vA; void main() { float t = fract(uT * (0.13 + 0.10 * own.w) + own.x), far = -90.0 + 190.0 * t + position.x * (9.0 + 9.0 * own.z); vec3 s = normalize(vec3(uWay.z, 0.0, -uWay.x)); float side = (own.y - 0.5) * 40.0, up = 2.0 + 15.0 * own.z * own.z + 1.2 * sin(far * 0.09 + own.w * 20.0);
        vec3 p = uAt + uWay * far + s * (side + 1.5 * sin(far * 0.06 + own.x * 20.0)) + vec3(0.0, up, 0.0); vec4 e = viewMatrix * vec4(p, 1.0); e.y += position.y * 0.09 * (1.0 + own.w); vA = sin(3.14159 * t) * (1.0 - abs(position.x * 2.0)) * smoothstep(2.0, 8.0, -e.z); gl_Position = projectionMatrix * e; }`,
      fragmentShader: 'uniform float uK; varying float vA; void main() { gl_FragColor = vec4(vec3(0.95, 0.98, 1.0), vA * 0.62 * uK);\n#include <colorspace_fragment>\n}' }));
  }
  pool() { const m = new THREE.MeshPhysicalMaterial({ color: 0x3fb8b4, emissive: 0x0f5a5c, emissiveIntensity: 0.35, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.93 }); this.wet = { value: 0 }; m.onBeforeCompile = (sh) => { sh.uniforms.uT = this.wet; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT; varying vec3 vP;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat r = length(vP.xz); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.78, 0.50), smoothstep(0.78, 0.98, r) * 0.7); diffuseColor.rgb *= 1.0 + 0.16 * sin(r * 30.0 - uT * 2.0) * sin(vP.x * 14.0 + uT) ;'); }; return m; }
  steamy() {
    const g = new THREE.BufferGeometry(), own = new Float32Array(STEAM * 4); for (let i = 0; i < own.length; i++) own[i] = Math.random(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(STEAM * 3), 3)); g.setAttribute('own', new THREE.BufferAttribute(own, 4));
    return new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uPx: { value: 800 }, uC: { value: new THREE.Color(1, 1, 1) } },
      vertexShader: 'attribute vec4 own; uniform float uT, uPx; varying float vA, vR; void main() { float t = fract(uT * (0.09 + 0.06 * own.w) + own.x); vec3 p = position + vec3(1.6 * t * sin(uT * 0.4 + own.y * 9.0) + 1.5 * t, 0.3 + 5.5 * t * (0.5 + own.z), 1.2 * t * cos(uT * 0.3 + own.x * 9.0)); vec4 e = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * e; gl_PointSize = min(uPx * 0.55, uPx * (1.2 + 3.4 * t) / max(1.0, -e.z)); vA = sin(3.14159 * sqrt(t)) * smoothstep(1.5, 7.0, -e.z) * (1.0 - smoothstep(110.0, 170.0, -e.z)); vR = own.y * 6.28 + uT * 0.1; }',
      fragmentShader: 'uniform vec3 uC; varying float vA, vR; float h(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.0), f.x), f.y); } void main() { vec2 c = gl_PointCoord * 2.0 - 1.0; float s = sin(vR), k = cos(vR); vec2 q = mat2(k, s, -s, k) * c; float d = length(c), a = (1.0 - smoothstep(0.2, 1.0, d + 0.5 * (n(q * 2.4 + vR * 7.0) - 0.5))) * vA * 0.22; if (a < 0.004) discard; gl_FragColor = vec4(uC, a);\n#include <colorspace_fragment>\n}' }));
  }
  flag(color, big) {
    const g = new THREE.Group(), k = new Kit(), h = big ? 3.6 : 2.2; aside(() => { k.cyl(0.045, 0.03, h, big ? '#e9e4d8' : '#8a5a3c', { at: [0, h / 2 - 0.2, 0], sides: 8 }); if (big) k.ball(0.09, '#d9b04a', { at: [0, h - 0.18, 0] }); g.add(k.build()); });
    const c = new THREE.PlaneGeometry(big ? 1.5 : 0.9, big ? 0.9 : 0.55, 10, 4).translate(big ? 0.75 : 0.45, h - (big ? 0.72 : 0.55), 0), m = new THREE.Mesh(c, new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.9 })); m.castShadow = true; m.userData.rest = c.attributes.position.array.slice(); g.add(m); g.userData.cloth = m; g.visible = false; this.group.add(g); return g;
  }
  /** Where the two flags stand: her best, and where she last fell. { x, z } or null. */
  plant(best, fell) { [best, fell].forEach((p, i) => { const f = this.flags[i]; f.visible = !!p; if (p) f.position.set(p.x, heightAt(p.x, p.z), p.z); }); }
  /** `f`: one of FINDS, lying at `p`; null: nothing does. */
  hide(f, p) {
    if (this.found && (!f || this.found.id !== f.id || this.found.x !== p.x)) { this.found.g.removeFromParent(); this.found.g.traverse((o) => o.geometry?.dispose()); this.found = null; } if (!f || this.found) return;
    const g = new THREE.Group(); aside(() => { const k = new Kit(); LIES[f.see](k); g.add(k.build()); }); const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.9, 26, 20, 1, true).translate(0, 13, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 } }, vertexShader: 'varying vec3 vP, vN; void main() { vP = position; vec4 e = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vN.z = abs(dot(vN, normalize(e.xyz))); gl_Position = projectionMatrix * e; }', fragmentShader: 'uniform float uT; varying vec3 vP, vN; void main() { float a = vN.z * vN.z * pow(1.0 - vP.y / 26.0, 1.6) * (0.55 + 0.2 * sin(vP.y * 1.4 - uT * 3.0)); gl_FragColor = vec4(vec3(1.0, 0.62, 0.22) * a, a);\n}' }));
    g.add(beam); g.position.set(p.x, p.y, p.z); const e = 1; _n.set(heightAt(p.x - e, p.z) - heightAt(p.x + e, p.z), 2 * e, heightAt(p.x, p.z - e) - heightAt(p.x, p.z + e)).normalize(); if (f.see === 'prints' || f.see === 'tyres') g.traverse((o) => { // flat things lie on every bump of the snow
      if (!o.isMesh || o === beam) return; const q = o.geometry.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, q.getY(i) + heightAt(p.x + q.getX(i), p.z + q.getZ(i)) - p.y + 0.16); q.needsUpdate = true; o.geometry.computeBoundingSphere();
    }); else g.quaternion.setFromUnitVectors(UP, _n); this.group.add(g); this.found = { id: f.id, x: p.x, g, beam };
  }
  /** The warm pools within sight. */
  springs(x, z) {
    this.at = { x, z }; this.pools = []; const r = 170, S = POOL.every; for (let j = Math.floor((z - r) / S); j <= (z + r) / S; j++) for (let i = Math.floor((x - r) / S); i <= (x + r) / S; i++) { const p = poolAt((i + 0.5) * S, (j + 0.5) * S); if (p && Math.hypot(p.x - x, p.z - z) < r) this.pools.push(p); }
    this.pools.sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)); this.pools.length = min(this.pools.length, POOLS); const n = this.pools.length; this.water.visible = this.steam.visible = n > 0; if (!n) return;
    this.pools.forEach((p, i) => { _o.position.set(p.x, p.y + 0.06, p.z); _o.rotation.set(0, i, 0); _o.scale.set(p.r + 0.2, 1, p.r + 0.2); _o.updateMatrix(); this.water.setMatrixAt(i, _o.matrix); }); this.water.count = n; this.water.instanceMatrix.needsUpdate = true;
    const P = this.steam.geometry.attributes.position, W = this.steam.geometry.attributes.own; for (let i = 0; i < STEAM; i++) { const p = this.pools[Math.floor((i / STEAM) ** 1.5 * n)], a = W.getY(i) * 6.28, q = p.r * 0.8 * Math.sqrt(W.getZ(i)); P.setXYZ(i, p.x + sin(a) * q, p.y, p.z + cos(a) * q); } P.needsUpdate = true;
  }
  /** `p`: where she is, or null when she is not out there. `gorge`: the place with the wind, if she is close. */
  update(dt, p, { px = 800, light, still = false, gorge = null } = {}) {
    this.group.visible = !!p; if (!p) return; this.t += dt; const slow = still ? 0.35 : 1; if (Math.hypot(p.x - this.at.x, p.z - this.at.z) > 24) this.springs(p.x, p.z);
    if (this.steam.visible) { const u = this.steam.material.uniforms; u.uT.value += dt * slow; u.uPx.value = px; if (light) u.uC.value.copy(light); this.wet.value += dt * slow; }
    if ((this.wind.visible = !!gorge)) { const u = this.wind.material.uniforms; u.uT.value += dt * slow; u.uAt.value.set(gorge.x, gorge.y, gorge.z); u.uWay.value.set(gorge.dir.x, -gorge.slope, gorge.dir.z); u.uK.value = still ? 0.5 : 1; }
    for (const f of this.flags) if (f.visible) { const m = f.userData.cloth, P = m.geometry.attributes.position, R = m.userData.rest; if (Math.hypot(f.position.x - p.x, f.position.z - p.z) < 160) { for (let i = 0; i < P.count; i++) { const x = R[i * 3]; P.setZ(i, 0.16 * x * sin(x * 5 - this.t * 7 * slow) + 0.05 * x * sin(this.t * 3)); } P.needsUpdate = true; } }
    if (this.found) this.found.beam.material.uniforms.uT.value = still ? 0 : this.t;
    this.flood(dt * slow, px, light); this.broken();
  }
  flood(dt, px, light) {
    const a = this.chase, live = !!a.state; this.cloud.visible = this.clods.visible = live; if (!live) return; const u = this.cloud.material.uniforms, fade = a.state === 'on' ? min(1, a.t * 1.6) : max(0, 1 - a.t / 5); u.uT.value += dt; u.uPx.value = px; u.uIn.value = fade; if (light) u.uLoose.value.copy(light);
    const P = this.cloud.geometry.attributes.position, L = this.cloud.geometry.attributes.look, W = Chase.WIDE, put = (side, back) => { const s = a.spot(back + 3.5 * side * side - 1.5 * sin(side * 7 + a.at * 0.15), _s); if (!s) return false; _o.position.x = s.x + s.b * side * W; _o.position.z = s.z - s.a * side * W; _o.position.y = this.low(_o.position.x, _o.position.z); return true; };
    this.lows = this.lows?.size > 5000 ? new Map() : this.lows ?? new Map(); for (let i = 0; i < PUFFS; i++) { if (put(L.getX(i) * 2 - 1, L.getZ(i) ** 1.6 * 34)) P.setXYZ(i, _o.position.x, _o.position.y + 0.3, _o.position.z); } P.needsUpdate = true;
    for (let i = 0; i < CLODS; i++) { const u2 = (dice(i, 2) + u.uT.value * (0.5 + 0.4 * dice(i, 3))) % 1, size = (0.25 + 0.75 * dice(i, 4) ** 2) * fade; if (!put(dice(i, 1) * 2 - 1, 7 * u2 * u2 - 0.8)) { this.clods.setMatrixAt(i, NONE); continue; } _o.position.y += size * 0.5 + 1.8 * sin(PI * u2) * dice(i, 5); _o.rotation.set(u.uT.value * 5 + i, i, 0); _o.scale.setScalar(size); _o.updateMatrix(); this.clods.setMatrixAt(i, _o.matrix); } this.clods.instanceMatrix.needsUpdate = true;
  }
  /** The ground to 3 m, remembered: a thousand puffs ask for it. */
  low(x, z) { const i = Math.round(x / 3), j = Math.round(z / 3), key = i * 1e5 + j; let h = this.lows.get(key); if (h === undefined) this.lows.set(key, h = heightAt(i * 3, j * 3)); return h; }
  broken() {
    const C = this.thaw.cracks, n = min(SPLITS, C.length); this.cracks.visible = this.floes.visible = n > 0; if (!n) return;
    for (let i = 0; i < n; i++) { const c = C[C.length - 1 - i]; c.y ??= heightAt(c.x, c.z); const open = min(1, c.t * 2.2), out = 1 - max(0, (c.t - 5) / 2); _o.position.set(c.x, c.y + 0.07, c.z); _o.rotation.set(0, c.n * 1.7, 0); _o.scale.setScalar((0.35 + 0.95 * open) * (0.5 + 0.5 * out)); _o.updateMatrix(); this.cracks.setMatrixAt(i, _o.matrix); const s = dice(c.n) < 0.7 ? 1 : 0, tip = 0.42 * min(1, c.t * 3) * (dice(c.n, 1) - 0.5) * 2; _o.position.y = c.y + 0.04 + 0.14 * sin(min(1, c.t * 2) * PI) - 0.25 * (1 - out); _o.position.x += 1.1 * (dice(c.n, 2) - 0.5); _o.rotation.set(tip, c.n, tip * 0.6); _o.scale.setScalar(s * (0.6 + 0.7 * dice(c.n, 3))); _o.updateMatrix(); this.floes.setMatrixAt(i, _o.matrix); }
    this.cracks.count = this.floes.count = n; this.cracks.instanceMatrix.needsUpdate = this.floes.instanceMatrix.needsUpdate = true;
  }
}
