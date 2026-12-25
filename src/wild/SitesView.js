import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit, aside } from '../resort/Kit.js';
import { rockGeometry } from '../render/Scenery.js';
import { surface } from '../render/surfaces.js';
import { LITE } from '../render/Lite.js';
import { BUILT, CHAIRS, PYLONS, throat } from './built.js';
import { CAVE, FALL, ROOFS, WAGON, WAGONS } from './sites.js';

const { sin, cos, abs, PI, max, min } = Math, SEEN = 1500, KEEP = 9, dice = (i, k = 0) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const lump = (x, y, z) => 0.5 * sin(x * 0.9 + 1.7 * sin(z * 0.6)) + 0.3 * sin(y * 1.3 + x * 0.5) + 0.2 * sin(z * 2.1 - y * 1.9 + x);

/** A shape made rough, with snow on whatever of it lies flat enough. */
function rugged(geo, much, rock = ['#5b5260', '#8a7d80'], snow = 0.52) {
  let g = geo; const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const k = much * lump(P.getX(i), P.getY(i), P.getZ(i)); P.setXYZ(i, P.getX(i) + N.getX(i) * k, P.getY(i) + N.getY(i) * k, P.getZ(i) + N.getZ(i) * k); }
  g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.computeVertexNormals(); const Q = g.attributes.position, M = g.attributes.normal, col = new Float32Array(Q.count * 3), a = new THREE.Color(rock[0]), b = new THREE.Color(rock[1]), w = new THREE.Color('#eef1f6'), c = new THREE.Color();
  for (let i = 0; i < Q.count; i += 3) { c.lerpColors(a, b, 0.5 + 0.5 * sin(Q.getY(i) * 1.7 + 2 * lump(Q.getX(i) * 0.4, 0, Q.getZ(i) * 0.4))).multiplyScalar(0.85 + 0.3 * dice(i, 2)); if (M.getY(i) > snow) c.copy(w); for (let j = 0; j < 3; j++) c.toArray(col, (i + j) * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
}

/** What each of them looks like, on level ground: [v, up, u]. The slope is put under it afterwards. `m`: the materials. */
const DRAW = {
  arch(m) {
    const B = [], c = new THREE.CatmullRomCurve3([[-14, -3], [-13.6, 6], [-11.5, 13], [-6, 18.5], [1, 20], [7.5, 17.5], [12, 11.5], [13.6, 5], [14, -3]].map(([x, y]) => new THREE.Vector3(x, y, 0))), g = new THREE.TubeGeometry(c, 44, 2.7, 12), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = 1 + 0.45 * max(0, 1 - y / 9); P.setZ(i, P.getZ(i) * k * 1.15); P.setX(i, P.getX(i) + Math.sign(P.getX(i)) * 1.3 * max(0, 1 - y / 6)); } B.push(rugged(g, 0.75));
    for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, r = 1 + 1.7 * dice(i, 3); B.push(rugged(rockGeometry(i * 2.3 + 1, 3).scale(r * 1.5, r, r * 1.4).translate(s * (14 + 5 * dice(i, 4)), 0.2 * r, 9 * (dice(i, 5) - 0.5)), 0.1)); }
    const drip = []; for (let i = 0; i < 26; i++) { const p = c.getPoint(0.24 + 0.52 * i / 25), l = 0.7 + 2.6 * dice(i, 6) ** 2; drip.push(new THREE.ConeGeometry(0.16 + 0.06 * l, l, 7).rotateX(PI).translate(p.x, p.y - 2.3 - l / 2, p.z + 2 * (dice(i, 7) - 0.5))); }
    return [new THREE.Mesh(mergeGeometries(B), m.rock), new THREE.Mesh(mergeGeometries(drip), m.ice)];
  },
  fall(m) {
    const ice = [], rock = [], top = FALL.up - 0.35, low = -FALL.down;
    for (let i = 0; i < 46; i++) { const v = -15 + 30 * (i + 0.5) / 46 + 0.5 * (dice(i) - 0.5), front = 1.1 + 1.7 * dice(i, 1) * (1 - (v / 17) ** 2), r = 0.45 + 0.65 * dice(i, 2), y0 = low - 0.6, y1 = top - 0.3 * dice(i, 3) - (v / 17) ** 4 * 5; const g = new THREE.CylinderGeometry(r * 0.75, r * 1.35, y1 - y0, 9, 9), P = g.attributes.position; for (let j = 0; j < P.count; j++) { const y = P.getY(j), k = 1 + 0.22 * sin(y * 1.9 + i * 2) + 0.1 * sin(y * 4.7 + i); P.setX(j, P.getX(j) * k); P.setZ(j, P.getZ(j) * k); } ice.push(g.translate(v, (y0 + y1) / 2, front)); if (i % 3 === 0) ice.push(new THREE.ConeGeometry(0.35, 5 + 5 * dice(i, 4), 7, 1, true).rotateX(PI).translate(v + 0.4, 3, front + 1.2)); }
    for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const v = s * (17 + 15 * dice(i, s + 5)), q = 1 - min(1, max(0, (abs(v) - 21) / 19)) ** 2, h = 14 * q * dice(i, s + 6) + low * q, r = 2.2 + 2.4 * dice(i, s + 7); rock.push(rugged(rockGeometry(i * 1.9 + s + 3, 4).scale(r * 1.2, r * 1.5, r * 0.8).translate(v, h, 0.6 + 0.5 * dice(i, s)), 0.2)); }
    for (let i = 0; i < 9; i++) { const r = 0.8 + 1.4 * dice(i, 8); ice.push(rockGeometry(i * 3.1 + 2, 2).toNonIndexed().scale(r * 1.6, r * 0.8, r).translate(-14 + 28 * i / 8, low + 0.2, 4 + 2 * dice(i, 9))); }
    return [new THREE.Mesh(solidIce(ice), m.ice), new THREE.Mesh(mergeGeometries(rock), m.rock)];
  },
  plane() {
    const k = new Kit(), body = '#e9e2d3', red = '#c8402f', rib = '#8d939a', dark = '#2b2a33', R = 2.15, N = 14, y0 = 1.15; // she rides in where the tail has come off, and out where the nose was
    for (let j = 0; j < 9; j++) for (let i = 0; i < N; i++) { const a = -0.42 + (i + 0.5) / N * (PI + 0.84), z = -11.6 + j * 2.9; if ((j * 5 + i * 3) % 23 === 4 || (j === 8 && i > 6 && i < 11) || (j === 0 && i < 3)) continue; const win = i === 3 || i === N - 4; k.box([win && j % 2 ? 0.06 : 0.09, 2 * R * sin((PI + 0.84) / N / 2) * 1.04, 2.88], i === 4 || i === N - 5 ? red : body, { at: [cos(a) * R, y0 + sin(a) * R, z], rot: [0, 0, a] }); if (win) for (const d of [-0.7, 0.7]) k.box([0.13, 0.4, 0.55], '#3a5670', { at: [cos(a) * R, y0 + sin(a) * R, z + d], rot: [0, 0, a], vary: 0 }); }
    for (let j = 0; j <= 9; j++) { const z = -13.05 + j * 2.9; k.torus(R - 0.08, 0.055, rib, { at: [0, y0, z], arc: PI + 0.84, rot: [0, 0, -0.42], sides: 22 }); }
    for (let j = 0; j < 5; j++) { const s = j % 2 ? 1 : -1, z = -9 + j * 4.4; k.box([0.5, 0.12, 0.5], '#3f6f86', { at: [s * 1.5, 0.55, z], rot: [0.1 * j, 0, s * 0.1] }).box([0.5, 0.75, 0.12], '#3f6f86', { at: [s * 1.5, 0.95, z + 0.25], rot: [0.12 * j, 0, s * 0.1] }); }
    k.box([15, 0.42, 3.4], body, { at: [10.4, 1.35, 1.5], rot: [0, 0.16, 0.1] }).box([15.2, 0.12, 0.5], rib, { at: [10.6, 1.3, 3.2], rot: [0, 0.16, 0.1] }).box([4, 0.44, 3.42], red, { at: [16.2, 1.95, 0.55], rot: [0, 0.16, 0.1] }); // the wing that is left
    k.cyl(1.05, 0.9, 2.7, rib, { at: [10, 0.9, 23], rot: [PI / 2, 0, 0.25], sides: 16 }).cyl(0.82, 0.82, 0.2, dark, { at: [9.8, 0.95, 24.35], rot: [PI / 2, 0, 0.25], sides: 16 }).cyl(0.14, 0.05, 0.5, red, { at: [9.75, 0.95, 24.6], rot: [PI / 2, 0, 0] });
    k.cyl(1.9, 0.7, 8, body, { at: [-13, 1.1, -34], rot: [-PI / 2 - 0.12, 0, 0.35], sides: 14 }).box([0.35, 6.2, 3.6], red, { at: [-13.4, 5, -37], rot: [-0.32, 0.35, 0.16] }).box([8, 0.25, 2], body, { at: [-13.4, 2.4, -37.4], rot: [0, 0.35, 0.16] }).ball(0.95, '#f4c24a', { at: [-13.1, 6.1, -37], scale: [0.3, 1, 1] });
    for (let i = 0; i < 9; i++) k.box([0.55, 0.42, 0.26], ['#c8402f', '#2f6f73', '#d9a441', '#5b4a7a'][i % 4], { at: [(i % 2 ? 1 : -1) * (3.4 + 5 * dice(i)), 0.12, -30 + 50 * dice(i, 1)], rot: [0.3 * dice(i, 2), 6 * dice(i, 3), 0.5], soft: 0.05 });
    return [k.build()];
  },
  village() {
    const k = new Kit(), wood = ['#7a4a34', '#8a5a3c', '#6d3f38'], out = [];
    ROOFS.forEach(([u, v, half, long, high], i) => {
      const rise = high - 0.7, a = Math.atan2(rise, half), w = Math.hypot(rise, half), tile = ['#8c3b34', '#3d5a63', '#7b4a2e'][i % 3];
      for (const s of [-1, 1]) { k.box([w + 0.5, 0.16, long + 0.4], tile, { at: [v + s * (half / 2 + 0.12), 0.7 + rise / 2 - 0.02, u + long / 2], rot: [0, 0, -s * a] }); for (let j = 0; j < 5; j++) k.box([w + 0.5, 0.05, 0.12], '#4a2c26', { at: [v + s * (half / 2 + 0.12), 0.7 + rise / 2 + 0.09, u + 0.6 + j * (long - 1.2) / 4], rot: [0, 0, -s * a] }); }
      k.box([0.26, 0.2, long + 0.5], '#4a2c26', { at: [v, high + 0.05, u + long / 2] });
      const g = new THREE.Shape(); g.moveTo(-half, -2.2); g.lineTo(-half, 0.7); g.lineTo(0, high - 0.05); g.lineTo(half, 0.7); g.lineTo(half, -2.2); k.add(new THREE.ExtrudeGeometry(g, { depth: 0.25, bevelEnabled: false }), wood[i % 3], { at: [v, 0, u + long + 0.02], skin: 'wood' });
      const lit = i === 3 || i === 7; k.box([1.1, 1, 0.12], lit ? '#ffc46b' : '#22242e', { at: [v, 0.95, u + long + 0.3], mat: lit ? 'glow' : 'matte', vary: 0 }).box([1.3, 0.1, 0.16], '#e8dcc4', { at: [v, 1.5, u + long + 0.32] }).box([1.3, 0.1, 0.16], '#e8dcc4', { at: [v, 0.4, u + long + 0.32] }).box([0.08, 1, 0.16], '#e8dcc4', { at: [v, 0.95, u + long + 0.33] });
      k.box([0.9, 1.9, 0.9], '#7d6f6b', { at: [v + half * 0.55, 0.7 + rise * 0.45 + 0.6, u + long * 0.28] }).box([1.1, 0.24, 1.1], '#eef2f6', { at: [v + half * 0.55, 0.7 + rise * 0.45 + 1.62, u + long * 0.28] });
    });
    const [su, sv] = BUILT.village.posts[0]; k.box([3.4, 12, 3.4], '#a4968c', { at: [sv, 4, su] }).box([3.9, 0.4, 3.9], '#6d5f5b', { at: [sv, 10, su] }); for (const [a, b] of [[1.76, 0], [-1.76, 0], [0, 1.76], [0, -1.76]]) k.box([a ? 0.12 : 1.4, 2, a ? 1.4 : 0.12], '#1d1b22', { at: [sv + a, 8, su + b] });
    k.cyl(2.75, 0.05, 6.4, '#3d5a63', { at: [sv, 13.3, su], sides: 4, rot: [0, PI / 4, 0] }).cyl(0.55, 0.28, 0.8, '#c4933f', { at: [sv, 7.8, su], sides: 12, mat: 'metal' }).box([0.1, 1.5, 0.1], '#c4933f', { at: [sv, 17, su] }).box([0.8, 0.1, 0.1], '#c4933f', { at: [sv, 17.1, su] });
    out.push(k.build()); return out;
  },
  train() {
    const k = new Kit(), rust = '#8b4a2f', steel = '#aeb4ba', wood = '#5a3d2c', dark = '#26242c', pts = BUILT.train.line.pts, rail = (d, h) => pts.map(([u, v, y]) => [v + d, y + h, u]);
    const tube = (list, r, color) => k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(list.map((p) => new THREE.Vector3(...p))), 90, r, 6), color, { skin: 'metal' }); tube(rail(0, -0.06), 0.075, steel); tube(rail(1.35, -0.1), 0.07, rust);
    pts.forEach(([u, v, h], i) => { if (i % 2 || i < 2) return; k.box([2.3, 0.14, 0.3], wood, { at: [v + 0.67, h - 0.2, u], rot: [0, 0.12 * (dice(i) - 0.5), 0.05 * (dice(i, 1) - 0.5)] }); if (i % 6 === 0) for (const d of [0, 1.35]) k.box([0.2, 1.8, 0.2], wood, { at: [v + d, h - 1.1, u] }); });
    WAGONS.forEach(([u, v], i) => { const c = ['#9c3b32', '#2f5f58', '#b07a33'][i], w = WAGON.half, l = WAGON.long, h = WAGON.high; k.box([w * 2 + 0.3, 0.14, l], c, { at: [v, h - 0.03, u + l / 2] }); for (let j = 0; j < 7; j++) k.box([w * 2 + 0.34, 0.06, 0.1], dark, { at: [v, h + 0.04, u + 1 + j * (l - 2) / 6] }); k.box([w * 2, 3, 0.2], c, { at: [v, h - 1.5, u + l + 0.1] }).box([1, 1.9, 0.1], dark, { at: [v, h - 1.5, u + l + 0.24] }); for (const s of [-1, 1]) k.box([0.12, 2.2, l], c, { at: [v + s * (w + 0.02), h - 1.1, u + l / 2] }).box([0.7, 0.7, 0.1], i === 1 ? '#ffc46b' : '#22242e', { at: [v + s * 1.05, h - 0.8, u + l + 0.24], mat: i === 1 ? 'glow' : 'matte', vary: 0 }); });
    const [u, v] = [37, 15]; k.cyl(1.35, 1.35, 7, dark, { at: [v, 1.9, u + 1.6], rot: [PI / 2, 0, 0], sides: 20 }).cyl(1.42, 1.42, 0.3, '#c4933f', { at: [v, 1.9, u + 2.8], rot: [PI / 2, 0, 0], sides: 20, mat: 'metal' }).cyl(0.42, 0.62, 1.7, dark, { at: [v, 3.9, u + 3.9], sides: 14 }).ball(0.5, '#c4933f', { at: [v, 3.3, u + 1.2] }).box([3, 3.2, 2.8], '#9c3b32', { at: [v, 2.3, u - 3.4] }).box([3.4, 0.24, 3.4], dark, { at: [v, 4, u - 3.4] }).cyl(0.36, 0.42, 0.4, '#ffd98a', { at: [v, 2.9, u + 5.3], rot: [PI / 2, 0, 0], mat: 'glow' }).cyl(0.2, 0.15, 0.6, '#c4933f', { at: [v + 0.6, 3.4, u - 0.4] });
    for (const s of [-1, 1]) { for (const z of [-1.4, 0.7, 2.8]) k.torus(0.72, 0.13, '#b5402f', { at: [v + s * 1.45, 0.72, u + z], rot: [0, PI / 2, 0], sides: 20 }); k.box([0.1, 0.16, 4.6], steel, { at: [v + s * 1.58, 0.8, u + 0.7] }).box([1.9, 1.3, 0.14], '#b5402f', { at: [v + s * 0.8, 0.8, u + 6.2], rot: [-0.3, s * 0.6, 0] }); }
    return [k.build()];
  },
  lift() {
    const k = new Kit(), steel = '#7d868f', rust = '#9b5b36', pts = BUILT.lift.line.pts;
    PYLONS.forEach((u, i) => { const v = 2.6, tip = i === 2 ? 0.16 : 0.03; k.cyl(0.4, 0.26, 10.6, steel, { at: [v, 4.8, u], rot: [0, 0, tip], sides: 10 }).box([5.4, 0.3, 0.36], steel, { at: [v - 0.4 - tip * 9, 9.7, u], rot: [0, 0, tip] }).cyl(0.75, 0.75, 0.4, '#5d656d', { at: [v, 0.1, u], sides: 10 }); for (const s of [-1, 1]) k.torus(0.32, 0.07, rust, { at: [v - 0.4 - tip * 9 + s * 2.4, 9.35, u], rot: [0, PI / 2, 0] }); for (let j = 0; j < 9; j++) k.box([0.5, 0.05, 0.05], rust, { at: [v, 1 + j * 0.9, u - 0.42] }); });
    k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([u, v, h]) => new THREE.Vector3(v, h - 0.05, u))), 120, 0.06, 6), '#33363d', { skin: 'metal' });
    const chair = (x, y, z, r) => { const o = { rot: r }; k.box([1.7, 0.1, 0.5], '#c8402f', { at: [x, y, z], ...o }).box([1.7, 0.6, 0.08], '#c8402f', { at: [x, y + 0.36, z - 0.26], ...o }).box([0.07, 2.2, 0.07], steel, { at: [x + 0.85, y + 1.1, z - 0.1], ...o }); };
    CHAIRS.forEach(([u], i) => chair(-4 - i * 1.3, 0.45 + 0.15 * i, u, [0.2 * i, 0.7 + i, 0.25 * (i - 1)])); chair(-2.2, 7.3, -20, [0.12, 0.3, 0.1]);
    k.box([4.4, 3.2, 4.6], '#6d5043', { at: [8.5, 1.2, -76] }).box([5.2, 0.3, 5.4], '#e9eef3', { at: [8.5, 2.95, -76] }).box([1.2, 0.8, 0.1], '#22242e', { at: [8.5, 1.7, -73.65] }).box([2.2, 0.6, 0.1], '#e8dcc4', { at: [8.5, 2.45, -73.62] }); return [k.build()];
  },
  wind() {
    const k = new Kit(), out = []; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const u = -64 + i * 34, v = s * 27, y = 10 * 0.36; k.cyl(0.07, 0.05, 6, '#e9e4d8', { at: [v, y + 2.4, u], sides: 7 }); for (let j = 0; j < 4; j++) k.cyl(0.42 - 0.07 * j, 0.35 - 0.07 * j, 0.7, j % 2 ? '#f4ede2' : '#ff7a2a', { at: [v, y + 5.2 - 0.06 * j, u + 0.4 + 0.7 * j], rot: [PI / 2 + 0.05 * j, 0, 0], sides: 10, open: true }); } out.push(k.build()); for (const g of out) g.traverse((o) => { if (o.material) o.material.side = THREE.DoubleSide; }); return out;
  },
};
function solidIce(list) { const g = mergeGeometries(list.map((q) => { const h = q.index ? q.toNonIndexed() : q; h.deleteAttribute('uv'); return h; })); g.computeVertexNormals(); return g; }

/** Landmarks and lost places, each made the first time she comes near enough to see it. */
export class SitesView {
  constructor(scene) {
    this.group = new THREE.Group(); scene.add(this.group); this.made = new Map(); this.time = { value: 0 };
    this.m = { rock: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 }), stone: surface('stone'), ice: new THREE.MeshPhysicalMaterial({ color: 0xb4def2, emissive: 0x1c5f8c, emissiveIntensity: 0.22, roughness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.2, flatShading: true }), glass: new THREE.MeshStandardMaterial({ color: 0x9fe8ff, emissive: 0x25c8ff, emissiveIntensity: 1.5, roughness: 0.15, flatShading: true }), tunnel: this.skin() };
  }
  /** Ice with a light in it, that goes along the tunnel in slow waves. */
  skin() {
    return new THREE.ShaderMaterial({ uniforms: { uT: this.time }, vertexShader: 'attribute vec3 color; attribute vec2 run; varying vec3 vC, vN, vE; varying vec2 vRun; void main() { vC = color; vRun = run; vec4 e = modelViewMatrix * vec4(position, 1.0); vE = e.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * e; }',
      fragmentShader: `uniform float uT; varying vec3 vC, vN, vE; varying vec2 vRun; float h(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.0), f.x), f.y); }
        void main() { vec3 g = normalize(cross(dFdx(vE), dFdy(vE))); float face = abs(dot(g, normalize(vE))), vein = pow(1.0 - abs(2.0 * n(vec2(vRun.x * 2.4, vRun.y * 0.32)) - 1.0), 7.0) + 0.6 * pow(1.0 - abs(2.0 * n(vec2(vRun.x * 5.1 + 9.0, vRun.y * 0.9)) - 1.0), 9.0), wave = 0.55 + 0.45 * sin(vRun.y * 0.16 - uT * 1.7), k = vRun.y * 0.018 + 0.35 * n(vRun * vec2(0.7, 0.09));
          vec3 hue = mix(vec3(0.05, 0.62, 0.95), vec3(0.45, 0.20, 0.95), smoothstep(0.25, 0.85, 0.5 + 0.5 * sin(k * 6.0))); vec3 c = vC * (0.22 + 0.5 * face) * mix(vec3(1.0), hue * 1.5, 0.6) + hue * (vein * (0.55 + 0.9 * wave) + 0.10 * wave); gl_FragColor = vec4(c, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`, side: THREE.DoubleSide, extensions: { derivatives: true } });
  }
  /** The tunnel, the crystals in it, and the stone round its two mouths; in the world, since it winds. */
  cave(s) {
    const N = 26, R = CAVE.R, pos = [], col = [], run = [], index = [], rows = [], out = []; for (let u = CAVE.mouth - 0.4; u < CAVE.end + 0.4; u += 1.1) rows.push(u); rows.push(CAVE.end + 0.4); const at = (u) => new THREE.Vector3(...throat(s, u)), dir = (u) => at(u + 0.5).sub(at(u - 0.5)).normalize(), UP = new THREE.Vector3(0, 1, 0), l = new THREE.Vector3(), up = new THREE.Vector3(), put = new THREE.Vector3(), o = new THREE.Object3D();
    rows.forEach((u, j) => { const a = at(u), d = dir(u); l.crossVectors(UP, d).normalize(); up.crossVectors(d, l); for (let i = 0; i <= N; i++) { const w = (i % N) / N * 2 * PI, low = 0.5 + 0.5 * cos(w), r = R + (0.04 + 0.75 * (1 - low)) * dice(i % N, j); put.copy(a).addScaledVector(l, r * sin(w)).addScaledVector(up, -r * cos(w)); pos.push(put.x - s.x, put.y - s.y, put.z - s.z); const k = 0.7 + 0.5 * dice(i % N, j + 9); col.push(0.55 * k, 0.8 * k, k); run.push(i / N * 6, u); } if (j) for (let i = 0; i < N; i++) { const p = (j - 1) * (N + 1) + i, q = p + N + 1; index.push(p, q, p + 1, p + 1, q, q + 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('run', new THREE.Float32BufferAttribute(run, 2)); g.setIndex(index); g.computeVertexNormals(); out.push(new THREE.Mesh(g, this.m.tunnel));
    const shards = []; for (let i = 0; i < 74; i++) { const u = CAVE.mouth + 5 + (CAVE.end - CAVE.mouth - 10) * (i + dice(i)) / 74, w = (dice(i, 1) < 0.5 ? -1 : 1) * (1.15 + 1.9 * dice(i, 2)), a = at(u), d = dir(u); l.crossVectors(UP, d).normalize(); up.crossVectors(d, l); const long = 0.5 + 1.2 * dice(i, 3) ** 2; put.copy(l).multiplyScalar(sin(w)).addScaledVector(up, -cos(w)); o.position.copy(a).addScaledVector(put, R + 0.25 - long * 0.4).sub(new THREE.Vector3(s.x, s.y, s.z)); o.quaternion.setFromUnitVectors(UP, put.clone().negate().addScaledVector(d, 0.8 * (dice(i, 4) - 0.5)).normalize()); o.scale.set(1, 1, 1); o.updateMatrix(); shards.push(mergeGeometries([new THREE.CylinderGeometry(0.02, 0.17, long, 5), new THREE.CylinderGeometry(0.02, 0.11, long * 0.7, 5).rotateZ(0.5).translate(0.16, -0.1, 0)]).applyMatrix4(o.matrix)); }
    out.push(new THREE.Mesh(mergeGeometries(shards), this.m.glass)); const stones = [], teeth = [];
    for (const [u, w] of [[CAVE.mouth - 0.1, -1], [CAVE.end + 0.5, 1]]) { const a = at(u), yaw = Math.atan2(s.dir.x, s.dir.z), m = new THREE.Matrix4().makeRotationY(yaw).setPosition(a.x - s.x, a.y - s.y, a.z - s.z); for (let i = 0; i < 17; i++) { const q = (i / 16 - 0.5) * 4.3, r = 1.15 + 0.9 * dice(i, w + 3); stones.push(rugged(rockGeometry(i * 1.7 + w + 2, 3).scale(r * 1.1, r * 1.1, r * 0.95), 0.08, ['#4f5a6b', '#7b8796'], 0.6).translate(sin(q) * (R + r * 0.62), cos(q) * (R + r * 0.62), w * 0.2).applyMatrix4(m)); } for (let i = 0; i < 15; i++) { const q = (i / 14 - 0.5) * 2, long = 0.6 + 1.6 * dice(i, w); teeth.push(new THREE.ConeGeometry(0.1 + 0.07 * long, long, 7).rotateX(PI).translate(sin(q) * (R - 0.1), cos(q) * (R - 0.1) - long / 2, w * 0.7).applyMatrix4(m)); } }
    out.push(new THREE.Mesh(mergeGeometries(stones), this.m.rock), new THREE.Mesh(solidIce(teeth), this.m.ice)); return out;
  }
  make(s) {
    const g = new THREE.Group(); aside(() => { for (const o of s.kind === 'cave' ? this.cave(s) : DRAW[s.kind](this.m)) g.add(o); }); g.matrixAutoUpdate = false; const slope = s.kind === 'cave' ? 0 : s.slope;
    if (s.kind === 'cave') g.matrix.setPosition(s.x, s.y, s.z); else g.matrix.makeTranslation(s.x, s.y, s.z).multiply(new THREE.Matrix4().makeRotationY(Math.atan2(s.dir.x, s.dir.z))).multiply(new THREE.Matrix4().set(1, 0, 0, 0, 0, 1, -slope, 0, 0, 0, 1, 0, 0, 0, 0, 1)); // laid on the slope: everything in it stays upright
    g.traverse((o) => { if (o.isMesh) { o.castShadow = o.material !== this.m.tunnel && o.material !== this.m.glass; o.receiveShadow = true; o.frustumCulled = s.kind !== 'cave'; } }); this.group.add(g); g.updateMatrixWorld(true); return g;
  }
  /** `sites`: those round her, the nearest first. */
  show(sites, x, z) {
    const near = sites.filter((s) => Math.hypot(s.x - x, s.z - z) < (LITE.value ? 900 : SEEN)), ids = new Set(near.map((s) => s.id));
    for (const [id, g] of this.made) g.visible = ids.has(id); this.due = near.filter((s) => !this.made.has(s.id));
    if (this.made.size > KEEP) for (const [id, g] of this.made) if (!ids.has(id)) { g.removeFromParent(); g.traverse((o) => o.geometry?.dispose()); this.made.delete(id); if (this.made.size <= KEEP) break; }
  }
  /** One of them at a time is made, so that nothing jerks. */
  update(dt, on) { this.group.visible = on; if (!on) return; this.time.value = (this.time.value + dt) % 1000; const s = this.due?.shift(); if (s) this.made.set(s.id, this.make(s)); }
}

