import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { TERRACE } from '../runs.js';
import { land, SLIDE, slideAt } from '../land.js';
import { off, snowOn } from '../roofs.js';
import { bulbs, dye } from '../Christmas.js';
import { hound } from '../people/Life.js';
import { Kit } from '../Kit.js';
import { Fumes } from '../../render/Fumes.js';
import { solve, strike } from '../../wardrobe/poses.js';
import { measure } from './Sites.js';
import { DOING, STYLES } from './plans.js';
import { LONG, onTrack, track } from './line.js';
import * as kits from './kits.js';

const { clamp, smoothstep } = THREE.MathUtils, turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), any = (l) => l[Math.floor(Math.random() * l.length)];
const _p = new THREE.Vector3(), _q = new THREE.Vector3();
const ICY = new THREE.Color(0.72, 0.9, 1.0);
const RAIL = 0.62, HIGH = 12;                           // m: a street rail over the snow; the floor up on the tower

/** From post to post across the streets: x, z and x, z. All of them clear of doors, ways and everything else that can be built. */
export const STRINGS = [[-5.4, 62, 9.4, 62], [-6, 78, 8.4, 78], [-6.6, 90, 7.8, 90], [-7.4, 104, 7.8, 104], [-7.4, 118, 7.8, 118], [-6.4, 130, 8.8, 130], [-6.4, 142, 8.4, 142], [-7.4, 156, 7.4, 156], [-8, 165, 5.6, 165], [-7.4, 178, 7.4, 178], [-7.4, 190, 7.4, 190], [-7.4, 202, 7.4, 202], [-7.4, 214, 7.4, 214], [-7.4, 226, 7.4, 226], [-7.4, 240, 7.4, 240], [-12, 76.2, -4, 63.8], [-20, 38.4, -20, 23.6], [-76, 67.4, -76, 52.6], [-100, 68.4, -100, 53.6], [-20, 135.8, -20, 122.2], [-48.2, 142.1, -45.7, 127.5], [20, 142.4, 20, 127.6], [28.2, 150.4, 38.6, 137.2], [47.3, 160.9, 52.7, 147.1], [-20.5, 236.4, -19.5, 221.6], [24, 233.4, 24, 218.6], [32.3, 35.2, 43.7, 44.8], [24.8, -15.8, 29.7, -3.1], [22, -30.6, 22, -45.4], [-24, -32.6, -24, -47.4], [60, -32.6, 60, -47.8]];
/** The street rails: x, and from which z to which. The ramps point at the next of them. */
export const RAILS = [[6, 63, 81], [6, 99, 113], [6, 118, 136], [-4, 152, 168]], KICKERS = [{ x: 6, z: 87, rot: 0, w: 2.6, run: 5, high: 1.2 }, { x: -3.6, z: 142.6, rot: 0, w: 2.6, run: 5, high: 1.2 }];
/** Up onto the roof of the train, beside its line. */
export const BOARDING = { x: -12, z: 210.8, rot: Math.PI / 2 + 0.26, w: 3, run: 5, high: 1.9 };
const DOGS = [{ coat: '#5b616d', light: '#f0eee8', size: 1.12 }, { coat: '#2f3138', light: '#ece8e0', size: 1.02 }, { coat: '#b8693a', light: '#f3e9da', size: 0.96 }];
const CARS = ['#1f6a6d', '#c98a2c', '#3f5f9a'], PACE = 3.4, STOP = 9, APART = 3.25; // m/s, s at the halt, m from one carriage to the next

/** How she stands up there, in the order of STYLES.pose. */
const POSES = [
  { hips: [0, 0.95, 0], turn: { chest: [-0.1, 0, 0], head: [-0.12, 0, 0] }, aim: { 'upper_arm.L': [0.55, 0.85, 0.05], 'forearm.L': [0.25, 1, 0.05], 'hand.L': [0.1, 1, 0], 'upper_arm.R': [-0.55, 0.85, 0.05], 'forearm.R': [-0.25, 1, 0.05], 'hand.R': [-0.1, 1, 0], 'thigh.L': [0.2, -1, 0.05], 'shin.L': [0.12, -1, 0], 'thigh.R': [-0.2, -1, 0.05], 'shin.R': [-0.12, -1, 0] } },
  { hips: [0.03, 0.95, 0], turn: { hips: [0, 0, 0.06], chest: [-0.06, 0, -0.08], head: [-0.04, 0.2, 0.04] }, aim: { 'upper_arm.L': [0.8, -0.62, -0.18], 'forearm.L': [-0.75, -0.6, 0.3], 'hand.L': [-0.6, -0.5, 0.5], 'upper_arm.R': [-0.8, -0.62, -0.18], 'forearm.R': [0.75, -0.6, 0.3], 'hand.R': [0.6, -0.5, 0.5], 'thigh.L': [0.18, -1, 0.02], 'shin.L': [0.06, -1, 0], 'thigh.R': [-0.24, -1, 0.1], 'shin.R': [-0.1, -1, -0.04] } },
  { hips: [0, 0.94, 0], turn: { hips: [0, 0.25, 0], chest: [-0.05, -0.2, 0], head: [-0.12, 0.05, 0] }, aim: { 'upper_arm.R': [-0.15, 0.32, 1], 'forearm.R': [-0.08, 0.36, 1], 'hand.R': [-0.05, 0.36, 1], 'upper_arm.L': [0.75, -0.66, -0.16], 'forearm.L': [-0.75, -0.55, 0.3], 'hand.L': [-0.6, -0.5, 0.5], 'thigh.L': [0.14, -0.85, 0.5], 'shin.L': [0.02, -1, -0.1], 'thigh.R': [-0.1, -1, -0.2], 'shin.R': [-0.03, -1, -0.28] } },
  { hips: [0.03, 0.95, 0], turn: { hips: [0, 0, 0.07], chest: [0.02, 0.1, -0.1], head: [0.02, 0.1, 0.12] }, aim: { 'upper_arm.R': [-0.35, -0.55, 0.62], 'forearm.R': [0.5, 0.95, 0.3], 'hand.R': [0.15, 0.7, 0.8], 'upper_arm.L': [0.75, -0.62, -0.2], 'forearm.L': [-0.75, -0.6, 0.3], 'hand.L': [-0.6, -0.5, 0.5], 'thigh.L': [0.08, -1, 0.02], 'shin.L': [0.04, -1, 0], 'thigh.R': [-0.06, -0.95, 0.3], 'shin.R': [0.1, -1, -0.15] } },
  { hips: [0, 0.95, 0], turn: { chest: [-0.06, 0, 0], head: [-0.05, 0.35, 0] }, aim: { 'upper_arm.L': [1, 0.12, 0.08], 'forearm.L': [-0.12, 1, 0.1], 'hand.L': [-0.5, 0.8, 0.1], 'upper_arm.R': [-1, 0.12, 0.08], 'forearm.R': [0.12, 1, 0.1], 'hand.R': [0.5, 0.8, 0.1], 'thigh.L': [0.24, -1, 0.04], 'shin.L': [0.14, -1, 0], 'thigh.R': [-0.24, -1, 0.04], 'shin.R': [-0.14, -1, 0] } },
];
/** Her as she is dressed now, cast in one piece. `model` is left as it was. */
export function cast(model, pose) {
  const bones = []; model.traverse((o) => { if (o.isBone) bones.push([o, o.position.clone(), o.quaternion.clone()]); }); if (!bones.length) return null;
  strike(solve(model, pose)); model.updateWorldMatrix(true, false); model.updateMatrixWorld(true); const home = model.matrixWorld.clone().invert(), parts = [], n = new THREE.Vector3(); let low = Infinity;
  model.traverse((o) => {
    if (!o.isMesh || /BOARD/.test(o.name) || o.isInstancedMesh || !shown(o, model) || o.material?.name === 'INK' || o.material?.transparent) return; const src = o.geometry, at = src.attributes.position, out = new Float32Array(at.count * 3); if (o.isSkinnedMesh) o.skeleton.update();
    for (let i = 0; i < at.count; i++) { if (o.isSkinnedMesh) o.getVertexPosition(i, n); else n.fromBufferAttribute(at, i); n.applyMatrix4(o.matrixWorld).applyMatrix4(home); low = Math.min(low, n.y); out.set([n.x, n.y, n.z], i * 3); }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(out, 3)); if (src.index) g.setIndex(src.index.clone()); g = mergeVertices(g, 1e-4); g.computeVertexNormals(); parts.push(g.toNonIndexed());
  });
  for (const [b, p, q] of bones) { b.position.copy(p); b.quaternion.copy(q); } model.updateWorldMatrix(true, true);
  return parts.length ? mergeGeometries(parts).translate(0, -low, 0) : null;
}
const shown = (o, top) => { for (let p = o; p && p !== top.parent; p = p.parent) if (!p.visible) return false; return true; };
const even = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => from + (to - from) * i / n);

/** What each of them is once it stands. `s`: its Site, `t`: the Town it stands in. */
export const WORKS = {
  lights(s, t) {
    const k = new Kit(), at = [], h = 4.6;
    for (const [ax, az, bx, bz] of STRINGS) {
      const ya = land(ax, az), yb = land(bx, bz), long = Math.hypot(bx - ax, bz - az), P = (u) => [ax + (bx - ax) * u, ya + h + (yb - ya) * u - 2.6 * u * (1 - u), az + (bz - az) * u]; for (const [x, y, z] of [[ax, ya, az], [bx, yb, bz]]) { kits.post(k, x, y, z, h); s.solid({ x, z, r: 0.16, h, y }); }
      k.pipe(even(0, 1, 10).map(P), 0.012, '#22262c'); const n = Math.round(long / 0.5); for (let i = 1; i < n; i++) { const [x, y, z] = P(i / n); at.push([x, y - 0.07, z, [1, 1, 1], 1.5]); } for (const u of [0.2, 0.4, 0.6, 0.8]) { const [x, y, z] = P(u); kits.lantern(k, x, y - 0.42, z); }
    }
    for (const r of t.resort.village.roofs) if (r.k) for (let v = -r.hd + 0.3; v < r.hd - 0.2; v += 0.55) { const [x, z] = off(r, 0, v), y = snowOn(r, x, z); if (y !== null) at.push([x, y + 0.1, z, [1, 1, 1], 1.7]); }
    s.out(k.build()); const mesh = s.out(bulbs(at, t.resort.village.christmas.u)); s.style = () => dye(mesh, STYLES.lights.list[t.pick('lights')].hues); s.style();
  },
  rails(s) {
    for (const [x, a, b] of RAILS) { const n = Math.round(b - a), pts = even(a, b, n).map((z, i) => [x, land(x, z) + RAIL * clamp(0.06 + Math.min(i, n - i) / 2, 0, 1), z]), k = new Kit(); kits.rail(k, pts, land, x > 0 ? '#c23f2f' : '#1f6a6d'); s.out(k.build()); s.line(pts); s.avoid(x, (a + b) / 2, 0.25, (b - a) / 2); }
    for (const r of KICKERS) s.ramp({ ...r });
  },
  kennel(s, t) {
    s.add(kits.kennel().build()); s.wall(0, -1.4, 3, 1.4, 2.2); for (const q of [-1, 1]) { s.wall(q * 3.1, 1.4, 0.1, 1.3, 1); s.wall(q * 2.25, 2.6, 0.9, 0.1, 1); }
    const life = t.resort.people.life, lies = [[-1.8, 1.2], [1.7, 1.5], [0.2, 1.0]], dogs = DOGS.map((d, i) => { const [x, z] = s.to(...lies[i]), k = hound(d), o = { x, z, heading: s.rot, wait: 3 + i * 2 }; s.home.add(k.g); s.undo.push(() => { k.g.removeFromParent(); }); return { ...d, ...k, o, x, z, heading: s.rot, speed: 0, phase: 0, sit: 0, next: 8 + 14 * Math.random(), fast: 3.2 }; });
    s.push(life.dogs, ...dogs); const pavlov = dogs[0]; s.dogs = dogs;
    s.every((dt) => {
      dogs.forEach((d, i) => { if (d === pavlov && t.walkies) return; const o = d.o; if ((o.wait -= dt) > 0) return; o.wait = 5 + 9 * Math.random(); [o.x, o.z] = s.to(lies[i][0] + 1.1 * (Math.random() - 0.5) - 0.85 * Math.cos(o.heading), 1.2 + 1.2 * (Math.random() - 0.5)); });
      const her = t.her(), out = t.walkies && her && Math.abs(her.x) < 118 && her.z > -66 && her.z < 250 && !t.resort.room; pavlov.fast = out ? 5 + 1.15 * Math.hypot(her.vx, her.vz) : 3.2; pavlov.leash = out ? 26 : 14; if (out) { const v = Math.hypot(her.vx, her.vz); pavlov.o.x = her.x; pavlov.o.z = her.z; if (v > 0.5) pavlov.o.heading = Math.atan2(her.vx, her.vz); }
    });
    s.spot(0, 1.4, { text: 'Pet the dogs', go: () => { t.say(any(DOING.pet)); t.fx([{ name: 'bark', gain: 0.12, rate: 1.6 }, { name: 'cloth', gain: 0.3, rate: 1.3, delay: 0.3 }]); for (const d of dogs) d.next = 0.4 + Math.random(); t.gladden(3); } });
    s.spot(0, 5, { get text() { return t.walkies ? 'Send Pavlov home' : 'Take Pavlov for a walk'; }, go: () => { t.walkies = !t.walkies; if (!t.walkies) [pavlov.o.x, pavlov.o.z] = s.to(...lies[0]); t.say(any(t.walkies ? DOING.walk : DOING.home)); t.fx([{ name: 'bark', gain: 0.14, rate: 1.5 }]); } });
    s.undo.push(() => { t.walkies = false; }); s.haunt('kennel', 0, 5, 2.4);
  },
  market(s, t) {
    [[10.9, 105.5, -Math.PI / 2, '#a63d2f', '#e9dfc8'], [-10.8, 113, Math.PI / 2, '#1f6a6d', '#e9dfc8'], [-10.5, 119.5, Math.PI / 2, '#e9c04a', '#a63d2f'], [10.7, 117, -Math.PI / 2, '#5b7a4a', '#e9dfc8']].forEach(([x, z, rot, a, b], i) => {
      const g = kits.stall(i, a, b).build(), y = land(x, z), S = Math.sin(rot), C = Math.cos(rot); g.position.set(x, y, z); g.rotation.y = rot; s.out(g); s.solid({ x, z, hw: 1.55, hd: 1.0, rot, h: 2.8, y });
      const at = new THREE.Vector3(x + S * 1.9, TERRACE.y + land(x + S * 1.9, z + C * 1.9), z + C * 1.9 + TERRACE.z); s.push(t.resort.spots, { id: 'shop', shop: 'market', at, text: 'See today\'s offers' });
    }); s.haunt('market', 0, 6, 3.4, false);
  },
  stage(s, t) {
    s.add(kits.stage().build()); s.wall(0, 0, 4.5, 2.5, 0.8); s.wall(0, -1.6, 4.2, 0.9, 4.2);
    const band = ['guitar', 'drums', 'accordion'].map((what, i) => { const p = kits.player(what); p.body.position.set([-2.3, 0, 2.3][i], 0.77, [0.5, -0.5, 0.5][i]); p.body.rotation.y = [0.25, 0, -0.25][i]; s.add(p.body); return p; });
    s.every((dt, time) => {
      const b = t.resort.village.beat, c = b ? b.count : time * 0.8, much = b ? 0.5 + 0.5 * b.much : 0.25;
      band.forEach((p, i) => { const u = Math.sin((c + i * 0.5) * Math.PI), hop = Math.abs(u) * 0.12 * much; p.body.position.y = 0.77 + hop; p.body.rotation.z = 0.12 * u * much; p.body.scale.set(1 + 0.05 * hop, 1 - 0.04 * much * (1 - Math.abs(u)), 1); p.arms.forEach((a, j) => { a.rotation.x = -(i === 1 ? 0.55 : 0.22) * much * Math.max(0, Math.sin((c * (i === 1 ? 2 : 1) + j) * Math.PI)); }); });
    });
    s.spot(0, 4.4, { text: 'Ask the band for a song', go: () => { t.play(); t.say(any(DOING.band)); t.gladden(6); } }); s.haunt('stage', 0, 6.2, 2.6);
  },
  spring(s, t) {
    const r = 3, w = 0.5; s.add(kits.spring(r).build()); s.round(0, 0, r + 0.45, 1); for (const q of [-1, 1]) s.round(q * 1.6, r + 1.5, 0.14, 2.6); s.wall(-3.35, r + 0.6, 0.8, 0.12, 1.2);
    const ducks = [0, 1, 2].map((i) => { const d = kits.duck(); s.add(d); return { d, a: i * 2.1, r: 0.5 + 0.55 * i }; }), fumes = new Fumes(34); fumes.uniforms.uSun = fumes.object.material.uniforms.uSun = t.resort.village.fumes.uniforms.uSun; fumes.uniforms.uShade = fumes.object.material.uniforms.uShade = t.resort.village.fumes.uniforms.uShade; s.add(fumes.object);
    s.every((dt, time) => {
      for (const o of ducks) { const a = o.a + time * 0.07; o.d.position.set(Math.cos(a) * o.r, w + 0.015 * Math.sin(time * 1.7 + o.a), Math.sin(a) * o.r); o.d.rotation.y = a * 3; }
      fumes.begin(); for (let i = 0; i < 34; i++) { const own = (i * 0.618) % 1, u = (time * (0.1 + 0.05 * own) + own) % 1, a = i * 2.4, k = Math.sqrt((i + 0.5) / 34) * (r - 0.2); fumes.put(Math.cos(a) * k + 0.5 * u, w + 0.1 + 2.6 * u, Math.sin(a) * k + 0.35 * Math.sin(time * 0.4 + i) * u, 0.5 + 1.1 * u, 0.34 * Math.min(1, u * 5) * (1 - u) ** 1.2, 0.3 + 0.5 * u, own, 1.05, 1.08, 1.12); } fumes.end();
    });
    for (const a of [-0.7, 0, 0.7]) s.seat(Math.sin(a) * -(r - 0.95), -Math.cos(a) * (r - 0.95), w - 1.3, a, [Math.sin(a) * 1.4, r + 3], { text: 'Get in', kind: 'spring', from: 2.7 });
    s.haunt('spring', 0, r + 4.5, 2.2, true, false);
  },
  slide(s, t) {
    SLIDE.on = true; s.sites.shaped = true; s.undo.push(() => { SLIDE.on = false; s.sites.shaped = true; }); const L = SLIDE.line, W = [-1, -0.6, -0.2, 0.2, 0.6, 1], pos = [], index = [], col = [], c = new THREE.Color();
    L.forEach(([x, z, u], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l; W.forEach((q, j) => { const X = x + nx * q * (SLIDE.half + 0.35), Z = z + nz * q * (SLIDE.half + 0.35); pos.push(X, land(X, Z) + 0.06, Z); c.set(Math.abs(q) > 0.9 ? '#e4f1fa' : (i + j) % 2 ? '#a9d3ee' : '#bfe0f4'); col.push(c.r, c.g, c.b); if (i && j) { const n = i * 6 + j; index.push(n, n - 1, n - 6, n - 1, n - 7, n - 6); } }); });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(index); geo.computeVertexNormals(); const ice = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.14, metalness: 0.1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); ice.receiveShadow = true; s.out(ice);
    const k = new Kit(); L.forEach(([x, z], i) => { if (i % 8 && i !== L.length - 1) return; const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, last = !i || i === L.length - 1; for (const q of [-1, 1]) { const X = x + nx * q * 3.1, Z = z + nz * q * 3.1, y = land(X, Z); k.cyl(0.05, 0.05, last ? 3 : 1.3, last ? '#a63d2f' : '#e9dfc8', { at: [X, y + (last ? 1.5 : 0.65), Z], sides: 7 }); kits.lantern(k, X, y + (last ? 3.15 : 1.42), Z); } if (last) k.pipe(even(-1, 1, 8).map((q) => [x + nx * q * 3.1, land(x, z) + 2.9 + 0.25 * q * q, z + nz * q * 3.1]), 0.05, '#a63d2f'); }); s.out(k.build());
    for (let i = 2; i < L.length - 5; i += 4) { const [x, z] = L[i], b = L[i + 1]; s.avoid(x, z, 1.5, 2.6, Math.atan2(b[0] - x, b[1] - z)); }
    const ride = { text: 'Ride the ice slide', go: () => t.launch(() => { const [x, z] = L[1], b = L[4], h = Math.atan2(b[0] - x, b[1] - z); return { x, z, y: land(x, z), heading: h, v: [Math.sin(h) * 7, 0, Math.cos(h) * 7] }; }, () => t.say(any(DOING.slide))) }; // from its foot, or from behind the top
    const foot = L.at(-1); for (const [x, z] of [[foot[0] - 4.2, foot[1] + 1.4], [L[0][0], L[0][1] - 5.5]]) s.push(t.resort.spots, { id: 'task', at: new THREE.Vector3(x, TERRACE.y + land(x, z), z + TERRACE.z), ...ride });
    s.every((dt) => t.timing(dt, slideAt)); { const st = t.resort.people.stroll, [x, z] = [foot[0] - 1, foot[1] + 6]; s.haunt('slide', 0, 0, 1); Object.assign(st.places.slide, { x, z, r: 2 }); }
  },
  tower(s, t) {
    s.add(kits.tower(HIGH).build()); s.wall(0, 0, 2.55, 2.55, HIGH - 0.7); const roof = s.roof({ x: s.x, z: s.z, y: s.y, rot: s.rot, name: 'THE TOWER', hw: 3.1, hd: 3.1, k: 0, top: HIGH - 0.68, wall: HIGH - 0.7 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) s.round(x * 1.75, z * 1.75, 0.13, 3.4, { y: s.y + HIGH }); const bell = kits.bell(); bell.position.set(0, HIGH + 3.05, 0); bell.scale.setScalar(0.72); s.add(bell);
    const hands = [0, 1, 2, 3].map((i) => { const g = new THREE.Group(), a = i * Math.PI / 2; g.position.set(Math.sin(a) * 2.47, 7.7, Math.cos(a) * 2.47); g.rotation.y = a; const h = kits.hand(0.72, 0.13), m = kits.hand(1.12, 0.08); m.position.z = 0.03; g.add(h, m); s.add(g); return [h, m]; });
    let hour = null, left = 0, next = 0, swing = 0;
    s.every((dt, time) => {
      const now = t.clock(), h = Math.floor(now / 60) % 24; for (const [a, b] of hands) { a.rotation.z = -now / 720 * 2 * Math.PI; b.rotation.z = -(now % 60) / 60 * 2 * Math.PI; }
      if (hour !== null && h !== hour && ((h - hour + 24) % 24) === 1) { left = h % 12 || 12; next = 0; } hour = h; if (left > 0 && (next -= dt) <= 0) { left--; next = 1.7; swing = 1; t.sound([{ name: 'bell', gain: 0.5, rate: 0.42, long: 4 }, { name: 'bell', gain: 0.25, rate: 0.63, long: 3 }], s.x, s.z, 150); }
      swing *= Math.exp(-0.5 * dt); bell.rotation.x = 0.5 * swing * Math.sin(time * 3.7);
    });
    s.spot(0, 4, { text: 'Climb the tower', go: () => t.fade(() => { const [x, z] = s.to(0, 1.9); t.resort.walker.place(x, TERRACE.y + s.y + HIGH, z + TERRACE.z, s.rot); t.resort.yaw = s.rot; t.resort.pitch = 0.2; t.say(any(DOING.up)); }) });
    roof.offer = { id: 'task', text: 'Jump off onto your board', go: () => t.launch(() => { const h = 0.62, x = s.x + Math.sin(h) * 3.6, z = s.z + Math.cos(h) * 3.6; return { x, z, y: s.y + HIGH + 0.3, heading: h, v: [Math.sin(h) * 12, 4.6, Math.cos(h) * 12] }; }, () => { t.say(any(DOING.jump)); t.fx([{ name: 'whoosh', gain: 0.6, rate: 0.7 }]); }) };
    s.haunt('tower', 0, 5.5, 2);
  },
  train(s, t) {
    s.add(kits.halt().build()).rotation.y = Math.PI / 2; s.wall(0, -0.6, 2.7, 0.45, 1.2); for (const q of [-1, 1]) s.wall(q * 2.1, 0.6, 0.1, 0.1, 3); // the bench, and what holds the roof
    const bed = new Kit(), A = new THREE.Vector3(), B = new THREE.Vector3(), n = Math.round(LONG / 1.1), rails = [[], []]; for (let i = 0; i <= n * 2; i++) { onTrack(i / (n * 2) * LONG, A); onTrack(i / (n * 2) * LONG + 0.2, B); const h = Math.atan2(B.x - A.x, B.z - A.z), y = land(A.x, A.z); [-1, 1].forEach((q, j) => { const x = A.x + Math.cos(h) * q * 0.6, z = A.z - Math.sin(h) * q * 0.6; rails[j].push([x, land(x, z) + 0.1, z]); }); if (i % 2 === 0) bed.box([1.75, 0.07, 0.24], '#5a4030', { at: [A.x, y + 0.055, A.z], rot: [0, h, 0], vary: 0.14 }); }
    s.out(bed.build()); const steel = new THREE.MeshStandardMaterial({ color: '#9aa4ae', roughness: 0.3, metalness: 0.8, side: THREE.DoubleSide }); for (const r of rails) s.out(ribbon(r, 0.045, steel));
    const cars = [kits.engine(), ...CARS.map(kits.carriage)].map((g, i) => { s.out(g); return { g, i, long: i ? 1.45 : 1.75, ...s.solid({ x: 0, z: 0, y: 0, hw: 0.72, hd: i ? 1.45 : 1.75, rot: 0, h: 2.34, moving: true }) }; }), pts = Array.from({ length: 9 }, (_, i) => [i, 0, 0]), roof = s.line(pts, 'train'), puff = new Fumes(16); puff.object.material.uniforms.uSun = puff.uniforms.uSun = t.resort.village.fumes.uniforms.uSun; puff.object.material.uniforms.uShade = puff.uniforms.uShade = t.resort.village.fumes.uniforms.uShade; s.out(puff.object); const smoke = [];
    const o = s.train = { u: 0, v: 0, wait: STOP, cars, roof, whistle: 0, seat(i, out) { const c = cars[i]; out.position.set(c.w.x, TERRACE.y + c.y + 0.5, c.w.z + TERRACE.z); out.heading = c.w.rot; return out; } }; s.avoid(...HALT, 0.1, 0.1); let last = 0;
    const set = () => {
      for (const c of cars) { const at = o.u - c.i * APART - (c.i ? 0.35 : 0); onTrack(at + 0.9, A); onTrack(at - 0.9, B); const x = (A.x + B.x) / 2, z = (A.z + B.z) / 2, ya = land(A.x, A.z), yb = land(B.x, B.z), y = (ya + yb) / 2, rot = Math.atan2(A.x - B.x, A.z - B.z); c.y = y; c.tip = Math.atan2(ya - yb, 1.8); c.g.position.set(x, y + 0.06, z); c.g.rotation.set(-c.tip, rot, 0, 'YXZ'); Object.assign(c.w, { x, z, y, rot }); Object.assign(c.copy, { x, z: z + TERRACE.z, y, rot, top: TERRACE.y + y + 2.34 }); c.body.setTranslationWrtParent({ x, y: TERRACE.y + y + 1.17, z: z + TERRACE.z }); c.body.setRotationWrtParent({ x: 0, y: Math.sin(rot / 2), z: 0, w: Math.cos(rot / 2) }); }
      const back = o.u - 3 * APART - 0.35 - 1.4, front = o.u - APART - 0.35 + 1.4; roof.pts.forEach((p, i) => { onTrack(back + (front - back) * i / (roof.pts.length - 1), p); p.y = land(p.x, p.z) + 2.62 + TERRACE.y; p.z += TERRACE.z; }); measure(roof, s.sites.yard.slope);
    }; set();
    s.every((dt, time) => {
      const nose = onTrack(o.u + 2.2, A), her = t.her(), riding = !t.resort.active, near = her && !t.resort.room && !t.resort.aboard && !(riding && t.resort.riderAt?.()?.y > land(her.x, her.z) + 1.4) && Math.hypot(her.x - nose.x, her.z - nose.z) < 2.6; if (near && time - o.whistle > 5) { o.whistle = time; t.sound(WHISTLE, nose.x, nose.z, 60); }
      if (o.wait > 0) { o.wait -= dt; if (o.wait <= 0) { o.whistle = time; t.sound(WHISTLE, nose.x, nose.z, 90); } } o.v += ((o.wait > 0 || near ? 0 : PACE) - o.v) * (1 - Math.exp(-(near ? 6 : 1.4) * dt)); const was = o.u; o.u += o.v * dt;
      if (Math.floor((was - STAND) / LONG) !== Math.floor((o.u - STAND) / LONG)) { o.wait = STOP; } if (o.u > LONG * 2) o.u -= LONG;
      if (o.v > 0.01 || !o.set) { set(); o.set = true; } for (const p of t.resort.people.stroll.people) { if (p.spot || p.sit) continue; const c = cars.find((q) => Math.abs(q.w.x - p.x) + Math.abs(q.w.z - p.z) < 4.2); if (!c) continue; const S = Math.sin(c.w.rot), C = Math.cos(c.w.rot), dx = p.x - c.w.x, dz = p.z - c.w.z, side = dx * C - dz * S, along = dx * S + dz * C; if (Math.abs(side) < 1.15 && Math.abs(along) < c.long + (c.i ? 0.4 : 1.6)) { const q = (side < 0 ? -1 : 1) * Math.min(1.15 - Math.abs(side), 2.4 * dt); p.x += C * q; p.z -= S * q; } }
      const e = cars[0], S = Math.sin(e.w.rot), C = Math.cos(e.w.rot); if ((last -= dt) < 0 && o.v > 0.3) { last = 0.32; smoke.push({ x: e.w.x + S, y: e.y + 2.3, z: e.w.z + C, t: 0, own: Math.random() }); if (smoke.length > 16) smoke.shift(); }
      puff.begin(); for (const q of smoke) { q.t += dt; const u = q.t / 4.5; if (u < 1) puff.put(q.x, q.y + 1.9 * u, q.z, 0.22 + 0.8 * u, 0.6 * (1 - u), 0.2 + 0.6 * u, q.own, 1); } puff.end();
    });
    for (const i of [1, 2, 3]) { const at = new THREE.Vector3(), c = cars[i], spot = { id: 'task', at, text: 'Hop on', go: () => t.board(o, i) }; s.push(t.resort.spots, spot); s.every(() => at.set(c.w.x, TERRACE.y + c.y, c.w.z + TERRACE.z)); }
    s.ramp({ ...BOARDING }); s.haunt('halt', 0, 4.6, 1.8);
  },
  cannon(s, t) {
    /* the air takes a little off it */ const vy = 25, G = -t.resort.yard.physics.gravity.y, y0 = 1.6 + 2.6 * Math.sin(0.86), out = 2.6 * Math.cos(0.86), { g, barrel } = kits.cannon(0.86); s.add(g); s.wall(0, 0, 1.75, 1.85, 2.2); s.round(-1.7, 1.5, 0.95, 1); let kick = 0; s.every((dt) => { kick *= Math.exp(-4 * dt); barrel.position.z = -0.7 * kick; });
    const go = () => t.launch(() => { const [x, z] = s.to(0, out), y = s.y + y0, to = AIM, down = land(to.x, to.z), long = 0.945 * (vy + Math.sqrt(vy * vy + 2 * G * (y - down))) / G, v = [(to.x - x) / long, vy, (to.z - z) / long]; return { x, z, y, heading: Math.atan2(v[0], v[2]), v, fly: { x: to.x, z: to.z, long, t: 0 } }; }, () => { kick = 1; t.say(any(DOING.bang)); t.fx([{ name: 'boom', gain: 0.9, rate: 0.9 }, { name: 'sub', gain: 0.8, rate: 0.8 }, { name: 'whoosh', gain: 0.6, rate: 0.6, delay: 0.1 }]); t.blast?.(s.x, s.y + y0, s.z + out); });
    s.spot(0, -3.6, { text: 'Climb into the cannon', go }); s.haunt('cannon', 4.5, -2, 1.6);
  },
  statue(s, t) {
    const w = 2.6, h = 0.8, long = 7; s.add(kits.plinth(w, h, long).build()); s.wall(0, 0, w / 2 - 0.12, long / 2, h - 0.12); s.wall(0, 0, 0.7, 0.7, 5); for (const q of [-1, 1]) { const u = q * (w / 2 - 0.06), n = 8; s.line(even(-long / 2, long / 2, n).map((v) => { const [x, z] = s.to(u, v); return [x, s.y + h + 0.03, z]; }), `statue${q}`); }
    const bronze = new THREE.MeshStandardMaterial({ color: '#b9803f', roughness: 0.42, metalness: 0.45 }); let her = null; const make = () => { const model = t.resort.walker.model; if (!model || !model.parent) return; const geo = cast(model, POSES[t.pick('pose')] ?? POSES[0]); if (!geo) return; if (her) { her.removeFromParent(); her.geometry.dispose(); } her = new THREE.Mesh(geo, bronze); her.scale.setScalar(2.4); her.position.y = h + 0.5; her.castShadow = her.receiveShadow = true; s.add(her); };
    s.style = make; make(); s.every(() => { if (!her) make(); }); s.figure = () => her; s.haunt('statue', 0, 6.4, 2);
  },
  palace(s, t) {
    s.add(kits.palace().build()).traverse((m) => { if (!m.isMesh || !m.material.isMeshStandardMaterial || m.material.emissive.getHex()) return; const from = m.material; m.material = from.clone(); m.material.onBeforeCompile = from.onBeforeCompile; m.material.customProgramCacheKey = from.customProgramCacheKey; m.material.emissive.set('#1c74d8'); m.material.emissiveIntensity = 0.22; m.material.color.multiply(ICY); Object.assign(m.material, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -160 }); m.position.y += 0.04; }); // lit from within s.wall(0, -5.6, 7, 0.6, 5.4); for (const q of [-1, 1]) { s.wall(q * 6.6, -0.4, 0.55, 5.2, 5.4); s.wall(q * 4.65, 4.9, 2.2, 0.55, 5.4); s.round(q * 6.6, 4.9, 1.4, 6); s.round(q * 6.6, -5.6, 1.6, 6); for (const z of [-3, 0, 3]) s.round(q * 4.5, z, 0.42, 4); } s.round(0, -5.8, 2, 8); s.wall(0, -3.6, 1.9, 1.5, 0.7); s.wall(0, -4.1, 0.95, 0.6, 3);
    s.seat(0, -3.6, 0.72, 0, [0, -1.4], { text: 'Sit on the throne', kind: 'throne', from: 2.75 }); s.haunt('palace', 0, 9, 3);
    const spark = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 90 }, (_, i) => [((i * 0.618) % 1 - 0.5) * 12, 0.6 + ((i * 0.377) % 1) * 5, ((i * 0.273) % 1 - 0.5) * 10]).flat(), 3)), new THREE.PointsMaterial({ color: new THREE.Color(0.8, 1.6, 2.4), size: 0.05, transparent: true, depthWrite: false })); s.add(spark); s.every((dt, time) => { spark.position.y = 0.3 * Math.sin(time * 0.5); spark.rotation.y = 0.05 * Math.sin(time * 0.21); });
  },
};
/** Where the cannon sends her: the open part of the street. */
export const AIM = { x: 0, z: 96 };
const HALT = [-14.5, 91.6], STAND = 5.6, WHISTLE = [0, 0.5].flatMap((delay) => [...[622, 740, 932].map((hz) => ({ name: 'note', gain: 0.12, hz, delay })), { name: 'whoosh', gain: 0.16, rate: 1.9, delay }]);
/** A flat strip of steel along `pts`. */
function ribbon(pts, half, material) {
  const pos = [], index = []; pts.forEach(([x, y, z], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = (b[2] - a[2]) / l * half, nz = -(b[0] - a[0]) / l * half; pos.push(x - nx, y, z - nz, x + nx, y, z + nz); if (i) { const n = i * 2; index.push(n - 2, n, n - 1, n - 1, n, n + 1); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(index); g.computeVertexNormals(); const m = new THREE.Mesh(g, material); m.receiveShadow = true; return m;
}
