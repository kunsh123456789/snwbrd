import * as THREE from 'three';
import { Kit, rnd } from './Kit.js';
import { flames } from '../render/flames.js';
import { steam } from '../render/Fumes.js';
import { LEVELS, land } from './land.js';

const WOOD = '#7a5236', DARK = '#4c3527', PLANK = '#8f6340', SNOW = '#eef2f6', IRON = '#30363e', CREAM = '#e9dfc8', RED = '#a63d2f', TEAL = '#1f6a6d', GOLD = '#e9c04a', GREEN = '#2f5a3f', GLOW = '#ffc873', M = { mat: 'metal' }, H = Math.PI / 2;
const HUES = ['#ffd27a', '#ff8a5c', '#7fd6ff', '#ffd27a', '#9be08a'];
export const RINK = { x: -46, z: 70, rx: 7.6, rz: 5.6 };
/** What can be sat on, and how high. */
const SEATS = { bench: [0.6, [-0.48, 0.48]], chair: [0.42, [0]], seat: [0.49, [0]], stool: [0.49, [0]] };
const HUTS = [ // on both sides of the way down from the square: which way they face, their awning, and what they sell
  { id: 'chestnut', sign: 'CHESTNUTS', x: -8.2, z: 77, rot: H, a: '#a63d2f' }, { id: 'ginger', sign: 'GINGERBREAD', x: -8.2, z: 83, rot: H, a: '#1f6a6d' },
  { id: 'wool', sign: 'WOOLLENS', x: 9.6, z: 80.6, rot: -H, a: '#c98a3c' }, { id: 'toys', sign: 'TOYS', x: 9.6, z: 86.6, rot: -H, a: '#2f5a3f' },
];
/** Round the back, between the stalls and the house: whoever does not want to be found by the guard. */
export const DEALER = { x: 16.4, z: 83.7, rot: -H };
const string = (k, a, b, sag = 0.7, n = 14, hues = HUES) => { const at = (t, d = 0) => a.map((v, i) => v + (b[i] - v) * t - (i === 1 ? sag * 4 * t * (1 - t) + d : 0)); for (let j = 1; j < n; j++) k.ball(0.055, hues[j % hues.length], { at: at(j / n, 0.05), mat: 'glow' }); k.pipe(Array.from({ length: 9 }, (_, j) => at(j / 8)), 0.011, IRON, { sides: 4 }); };

const GOODS = {
  chestnut(k) { // a drum of coals with a pan on it, and paper cones
    k.cyl(0.34, 0.3, 0.5, IRON, { at: [-0.7, 1.26, 0.72], ...M }).cyl(0.3, 0.3, 0.05, '#ff7a35', { at: [-0.7, 1.5, 0.72], mat: 'glow' }).cyl(0.38, 0.34, 0.06, '#23262c', { at: [-0.7, 1.56, 0.72], ...M }); for (let i = 0; i < 16; i++) k.ball(0.036, i % 3 ? '#6b3f2a' : '#8a5a34', { at: [-0.7 + 0.27 * Math.sin(i * 2.4) * Math.sqrt(i / 16), 1.62, 0.72 + 0.27 * Math.cos(i * 2.4) * Math.sqrt(i / 16)] });
    for (let i = 0; i < 6; i++) k.add(new THREE.ConeGeometry(0.07, 0.2, 7).rotateX(Math.PI), CREAM, { at: [0.1 + (i % 3) * 0.2, 1.13, 0.68 + (i > 2 ? 0.2 : 0)] }).ball(0.05, '#6b3f2a', { at: [0.1 + (i % 3) * 0.2, 1.23, 0.68 + (i > 2 ? 0.2 : 0)] }); k.box([0.5, 0.3, 0.4], '#a5865a', { at: [1.1, 1.17, 0.75], skin: 'straw' });
  },
  ginger(k) { // hearts on ribbons, a little house, and trays
    for (let i = 0; i < 7; i++) { const x = -1.26 + i * 0.42, y = 1.98 - (i % 2) * 0.1; for (const s of [-1, 1]) k.ball(0.07, '#8a4f2a', { at: [x + s * 0.05, y, 1.02], scale: [1, 1, 0.4] }); k.add(new THREE.ConeGeometry(0.115, 0.17, 4).rotateX(Math.PI), '#8a4f2a', { at: [x, y - 0.1, 1.02], scale: [1, 1, 0.4] }).box([0.012, 0.3, 0.012], i % 2 ? RED : CREAM, { at: [x, y + 0.2, 1.02] }).ball(0.02, '#f7efe4', { at: [x, y - 0.02, 1.055] }); }
    k.box([0.4, 0.26, 0.3], '#9a5a30', { at: [-0.9, 1.15, 0.72] }); for (const s of [-1, 1]) k.box([0.3, 0.04, 0.38], '#f4ece0', { at: [-0.9 + s * 0.11, 1.35, 0.72], rot: [0, 0, -s * 0.75] }); k.box([0.08, 0.13, 0.02], RED, { at: [-0.9, 1.09, 0.88] });
    for (let i = 0; i < 12; i++) k.cyl(0.07, 0.07, 0.03, i % 2 ? '#a5673a' : '#8a4f2a', { at: [0.05 + (i % 6) * 0.2, 1.05, 0.64 + Math.floor(i / 6) * 0.2], sides: 8 });
  },
  wool(k) { // hats on pegs, scarves over a rail, balls of wool
    const C = [RED, GOLD, TEAL, '#7a4a9a', CREAM, '#c98a3c']; for (let i = 0; i < 6; i++) k.box([0.2, 0.62 + 0.1 * (i % 3), 0.03], C[i], { at: [-1.15 + i * 0.46, 1.78 - 0.05 * (i % 3), -0.86], skin: 'cloth' }).box([0.2, 0.05, 0.034], C[(i + 2) % 6], { at: [-1.15 + i * 0.46, 1.6, -0.86], skin: 'cloth' });
    for (let i = 0; i < 5; i++) k.add(new THREE.SphereGeometry(0.12, 9, 6, 0, 6.3, 0, H), C[(i + 1) % 6], { at: [-1.1 + i * 0.36, 1.03, 0.72], skin: 'cloth' }).ball(0.04, CREAM, { at: [-1.1 + i * 0.36, 1.17, 0.72], skin: 'cloth' }); k.box([0.5, 0.22, 0.36], '#a5865a', { at: [1.05, 1.13, 0.74], skin: 'straw' }); for (let i = 0; i < 6; i++) k.ball(0.085, C[i], { at: [0.9 + (i % 3) * 0.15, 1.27, 0.66 + Math.floor(i / 3) * 0.16], skin: 'cloth' });
  },
  toys(k) { // a train, soldiers, a rocking horse on the shelf
    for (const [x, c] of [[-1.15, RED], [-0.85, GOLD], [-0.57, TEAL]]) { k.box([0.24, 0.13, 0.15], c, { at: [x, 1.13, 0.75] }); for (const u of [-0.07, 0.07]) for (const s of [-1, 1]) k.cyl(0.045, 0.045, 0.03, DARK, { at: [x + u, 1.05, 0.75 + s * 0.08], rot: [H, 0, 0], sides: 9 }); } k.cyl(0.03, 0.04, 0.12, DARK, { at: [-1.2, 1.25, 0.75] });
    for (let i = 0; i < 4; i++) { const x = -0.12 + i * 0.22; k.cyl(0.045, 0.05, 0.16, i % 2 ? RED : TEAL, { at: [x, 1.16, 0.72] }).cyl(0.03, 0.035, 0.08, '#23262c', { at: [x, 1.05, 0.72] }).ball(0.036, '#edc6a8', { at: [x, 1.275, 0.72] }).cyl(0.035, 0.035, 0.08, '#23262c', { at: [x, 1.335, 0.72] }); }
    k.box([0.3, 0.13, 0.11], PLANK, { at: [1.1, 1.3, 0.72] }).box([0.09, 0.2, 0.08], PLANK, { at: [1.24, 1.42, 0.72], rot: [0, 0, -0.4] }).box([0.15, 0.07, 0.08], PLANK, { at: [1.32, 1.49, 0.72] }); for (const u of [-0.1, 0.1]) for (const s of [-1, 1]) k.box([0.03, 0.2, 0.03], PLANK, { at: [1.1 + u, 1.15, 0.72 + s * 0.05] }); for (const s of [-1, 1]) k.box([0.42, 0.03, 0.03], RED, { at: [1.1, 1.05, 0.72 + s * 0.06] });
    for (let i = 0; i < 4; i++) k.ball(0.13 - 0.01 * i, [CREAM, '#b5865a', '#8a5a34', RED][i], { at: [-1 + i * 0.62, 1.75, -0.78] }).ball(0.085, [CREAM, '#b5865a', '#8a5a34', RED][i], { at: [-1 + i * 0.62, 1.91, -0.76] });
  },
};

/** What makes it look as if people live here: a little market, a rink, places to warm your hands, logs and lanterns at the doors. Fills in `v.cosy` for the people (People.js, Life.js). */
export function cosy(v, board) {
  const c = v.cosy = { counters: {}, spots: {}, seats: [], places: {}, fires: [], steams: [], rink: RINK, perches: [] };
  v.near(0, 80, 1, () => { // ---- the market
    const lines = new Kit();
    for (const h of HUTS) {
      const k = new Kit(), w = 3.2, d = 2.1; k.box([w, 0.12, d], DARK, { at: [0, 0.03, 0] }).box([w, 2.45, 0.1], WOOD, { at: [0, 1.25, -d / 2] });
      for (const s of [-1, 1]) { k.box([0.1, 1.0, d], WOOD, { at: [s * w / 2, 0.52, 0] }).box([0.13, 2.5, 0.13], DARK, { at: [s * w / 2, 1.27, d / 2] }).box([0.1, 1.5, 0.7], WOOD, { at: [s * w / 2, 1.7, -d / 2 + 0.35] }); k.box([w + 0.7, 0.07, 1.42], PLANK, { at: [0, 2.86, s * 0.6], rot: [s * 0.42, 0, 0] }).box([w + 0.74, 0.2, 1.4], SNOW, { at: [0, 2.98, s * 0.61], rot: [s * 0.42, 0, 0] }); }
      k.box([w - 0.06, 0.96, 0.08], PLANK, { at: [0, 0.5, d / 2 - 0.02] }).box([w + 0.1, 0.07, 0.62], WOOD, { at: [0, 1.0, d / 2 - 0.28] }).box([w - 0.2, 0.05, 0.32], PLANK, { at: [0, 1.58, -d / 2 + 0.2] });
      for (let i = 0; i < 9; i++) k.box([w / 9 + 0.004, 0.035, 0.78], i % 2 ? CREAM : h.a, { at: [-w / 2 + (i + 0.5) * w / 9, 2.38, d / 2 + 0.32], rot: [0.42, 0, 0], skin: 'cloth' }).ball(w / 18, i % 2 ? CREAM : h.a, { at: [-w / 2 + (i + 0.5) * w / 9, 2.21, d / 2 + 0.67], scale: [1, 0.75, 0.16], skin: 'cloth' });
      for (let i = 0; i < 9; i++) k.ball(0.045, HUES[i % 5], { at: [-w / 2 + 0.1 + i * (w - 0.2) / 8, 2.52 - 0.05 * (i % 2), d / 2 + 0.09], mat: 'glow' }); k.box([0.12, 0.17, 0.12], GLOW, { at: [-0.1, 2.2, 0.1], mat: 'glow' });
      GOODS[h.id](k); const g = v.put(k, h.x, h.z - 80, h.rot, [w / 2 + 0.1, d / 2 + 0.05, 2.8]), s = board(h.sign, 2.2, 0.38, DARK, CREAM); s.position.set(0, 2.78, d / 2 + 0.32); g.add(s);
      c.spots[h.id] = { x: h.x + Math.sin(h.rot) * 0.05, z: h.z + Math.cos(h.rot) * 0.05, heading: h.rot }; c.counters[h.id] = { x: h.x + Math.sin(h.rot) * 2, z: h.z + Math.cos(h.rot) * 2 };
      if (h.id === 'chestnut') { const st = steam({ size: 0.16, high: 1.5, thick: 0.4, sway: 0.09, n: 9 }); st.object.position.set(-0.7, 1.65, 0.72); g.add(st.object); c.steams.push(st); }
    }
    for (const [a, b] of [[HUTS[0], HUTS[2]], [HUTS[1], HUTS[3]], [HUTS[1], HUTS[2]]]) string(lines, [a.x, 3.35, a.z - 80], [b.x, 3.35, b.z - 80], 0.32, 26);
    v.here.add(lines.build()); dealer(v, c, board); booth(v, c, board);
  });
  Object.assign(c.places, { market: { x: 0.8, z: 81, r: 4.6 }, rink: { x: RINK.x + 1, z: RINK.z - 8.2, r: 3 }, chat: { x: 15.5, z: 47, r: 2 } });

  v.near(RINK.x, RINK.z, 1, () => { // ---- the rink
    const k = new Kit(), { rx, rz } = RINK, ice = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-H).scale(rx, 1, rz), new THREE.MeshStandardMaterial({ color: '#a9c9dc', roughness: 0.16, metalness: 0.1 })); ice.position.y = 0.17; ice.receiveShadow = true; v.here.add(ice);
    const posts = []; for (let i = 0; i < 34; i++) { const a = i / 34 * 6.2832; k.ball(rnd(0.34, 0.5), SNOW, { at: [Math.cos(a) * (rx + 0.25), 0.1, Math.sin(a) * (rz + 0.25)], scale: [1.3, 0.55, 1.3], detail: 2, vary: 0.012 }); }
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * 6.2832, x = Math.cos(a) * (rx + 0.75), z = Math.sin(a) * (rz + 0.75); posts.push([x, 2.75, z]); k.cyl(0.05, 0.05, 2.8, DARK, { at: [x, 1.4, z], sides: 7 }).box([0.2, 0.26, 0.2], GLOW, { at: [x, 2.5, z], mat: 'glow' }).add(new THREE.ConeGeometry(0.22, 0.16, 4), SNOW, { at: [x, 2.71, z], rot: [0, H / 2, 0] }); v.round(x, z, 0.08); }
    posts.forEach((p, i) => string(k, p, posts[(i + 1) % 8], 0.5, 9)); v.here.add(k.build());
    (v.walls.keep ??= []).push({ x: RINK.x, z: RINK.z, hw: rx, hd: rz, rot: 0, y: LEVELS[1], h: 0.1 });
    for (const x of [-2.4, 1.4]) v.prop('bench', x, -rz - 1.75, 0);
  });

  { // ---- chess by the fire, and four baskets of coals
    const k = new Kit(), x = 11.4, z = 55.4, y = land(x, z); k.cyl(0.06, 0.2, 0.68, WOOD, { at: [x, y + 0.35, z] }).box([0.72, 0.06, 0.72], PLANK, { at: [x, y + 0.71, z] }); for (let i = 0; i < 64; i++) k.box([0.066, 0.012, 0.066], (i + (i >> 3)) % 2 ? '#2a1c17' : '#e4d3b0', { at: [x - 0.231 + (i % 8) * 0.066, y + 0.747, z - 0.231 + (i >> 3) * 0.066], vary: 0.02 });
    for (const [i, j, w] of [[0, 1, 0], [3, 0, 0], [4, 2, 0], [2, 3, 0], [6, 1, 0], [4, 4, 1], [5, 6, 1], [1, 5, 1], [3, 7, 1], [7, 6, 1]]) k.cyl(0.012, 0.022, 0.07 + 0.012 * ((i * 3 + j) % 3), w ? '#f0e4c8' : '#3a2720', { at: [x - 0.231 + i * 0.066, y + 0.79, z - 0.231 + j * 0.066], sides: 7 }).ball(0.015, w ? '#f0e4c8' : '#3a2720', { at: [x - 0.231 + i * 0.066, y + 0.835, z - 0.231 + j * 0.066] });
    v.group.add(k.build()); v.walls.boxes.push({ x, z, hw: 0.36, hd: 0.36, rot: 0, h: 0.8, y });
    [['chess1', -0.86, 0], ['chess2', 0.86, Math.PI]].forEach(([n, dz, rot]) => { const prop = v.prop('stool', x, z + dz, rot); prop.taken = true; c.spots[n] = { x, z: z + dz, heading: rot, seat: { high: 0.49, prop } }; });
    [[-14.5, 101.5], [-9.4, 135.4], [-11.5, 222], [21, -36.5]].forEach(([bx, bz], i) => {
      const q = new Kit(); for (let j = 0; j < 10; j++) { const a = j / 10 * 6.2832; q.box([0.03, 0.62, 0.03], IRON, { at: [Math.cos(a) * 0.31, 0.62, Math.sin(a) * 0.31], rot: [0, -a, -0.08] }); } for (const h of [0.34, 0.92]) q.torus(0.31, 0.02, IRON, { at: [0, h, 0], rot: [H, 0, 0], ...M }); for (let j = 0; j < 3; j++) q.pipe([[0, 0.36, 0], [Math.cos(j * 2.094) * 0.36, 0, Math.sin(j * 2.094) * 0.36]], 0.022, IRON);
      for (let j = 0; j < 9; j++) q.ball(0.1, j % 3 ? '#ff7a35' : '#3b2a20', { at: [0.17 * Math.cos(j * 2.4), 0.48 + 0.05 * (j % 3), 0.17 * Math.sin(j * 2.4)], mat: j % 3 ? 'glow' : 'matte' });
      const g = v.put(q, bx, bz), f = flames(0.52, 0.5, 1.4); f.group.position.y = 0.5; g.add(f.group); v.round(bx, bz, 0.4); c.fires.push({ x: bx, z: bz, f, group: g }); c.places[`warm${i}`] = { x: bx, z: bz, r: 1.25, look: true };
    });
  }
  { // ---- who stands where: the band before the tree, two with snowballs
    const to = Math.atan2(4 - 12.5, 50 - 35), mx = 12.5 + Math.sin(to) * 5.4, mz = 35 + Math.cos(to) * 5.4; [-0.75, 0.25, 1.25, 2.25].forEach((u, i) => { c.spots[`band${i + 1}`] = { x: mx + Math.cos(to) * u, z: mz - Math.sin(to) * u, heading: to + (u - 0.75) * 0.16 }; });
    c.places.band = { x: mx + Math.sin(to) * 4.2, z: mz + Math.cos(to) * 4.2, r: 2.2 }; const a = [17.6, 66.6], b = [21, 73.2], h = Math.atan2(b[0] - a[0], b[1] - a[1]); c.spots.pip = { x: a[0], z: a[1], heading: h }; c.spots.imp = { x: b[0], z: b[1], heading: h + Math.PI };
  }
  { // ---- at people's doors: logs, a lantern, a sledge, boots, and here and there somebody's washing
    const k = new Kit(); v.doors.filter((d) => d.id !== 'lodge').forEach((d, i) => {
      const s = Math.sin(d.rot), o = Math.cos(d.rot), at = (u, w) => [d.x + u * o + w * s, d.z - u * s + w * o], side = i % 2 ? 1 : -1, turn = (e = 0) => ({ rot: [0, d.rot + e, 0] });
      { const [x, z] = at(-side * 1.0, 0.55), y = land(x, z); k.box([0.16, 0.24, 0.16], GLOW, { at: [x, y + 0.19, z], mat: 'glow', ...turn() }).box([0.22, 0.05, 0.22], IRON, { at: [x, y + 0.05, z], ...turn() }).add(new THREE.ConeGeometry(0.17, 0.12, 4), IRON, { at: [x, y + 0.37, z], rot: [0, d.rot + H / 2, 0] }); }
      if (d.id) return; // the shops keep their fronts clear
      const n = 4; for (let r = 0; r < 3; r++) for (let j = 0; j < n - r; j++) { const [x, z] = at(side * 2.1 + (j - (n - r - 1) / 2) * 0.23, 0.5); k.cyl(0.11, 0.105, 0.62, WOOD, { at: [x, land(x, z) + 0.12 + r * 0.2, z], rot: [H, 0, -d.rot], sides: 9, skin: 'bark' }); }
      { const [x, z] = at(side * 2.1, 0.5); k.box([0.62, 0.09, 0.6], SNOW, { at: [x, land(x, z) + 0.68, z], ...turn() }); v.block(x, z, d.rot, 0.48, 0.32, 0.7); c.perches.push({ x, z, y: land(x, z) + 0.72, rot: d.rot }); }
      if (i % 3 === 0) { const [x, z] = at(-side * 1.75, 0.32), y = land(x, z); for (const u of [-0.17, 0.17]) { const [p, q] = at(-side * 1.75 + u, 0.32); k.box([0.05, 1.15, 0.035], RED, { at: [p, y + 0.6, q], rot: [-0.18, d.rot, 0] }); } for (const h of [0.35, 0.65, 0.95]) k.box([0.4, 0.09, 0.03], PLANK, { at: [x, y + h, z], rot: [-0.18, d.rot, 0] }); }
      if (i % 3 === 1) for (const [u, w] of [[0.62, 0.62], [0.8, 0.58]]) { const [x, z] = at(-side * (u + 0.75), w), y = land(x, z); k.cyl(0.062, 0.07, 0.24, i % 2 ? '#e0b030' : '#8a2f2c', { at: [x, y + 0.18, z] }); const [p, q] = at(-side * (u + 0.75), w + 0.07); k.box([0.11, 0.09, 0.24], i % 2 ? '#e0b030' : '#8a2f2c', { at: [p, y + 0.09, q], ...turn() }); }
    });
    for (const [ax, az, bx, bz] of [[-72, 243, -68, 246.5], [58, 243.5, 53, 246], [36, 183.5, 41, 185.5]]) { // washing, frozen stiff
      const ya = land(ax, az), yb = land(bx, bz), l = Math.hypot(bx - ax, bz - az), r = -Math.atan2(bz - az, bx - ax); for (const [x, z, y] of [[ax, az, ya], [bx, bz, yb]]) { k.cyl(0.05, 0.06, 2.1, WOOD, { at: [x, y + 1.05, z], sides: 7 }).ball(0.1, SNOW, { at: [x, y + 2.12, z], scale: [1, 0.6, 1] }); v.round(x, z, 0.07); }
      const pin = (t) => [ax + (bx - ax) * t, 1.92 + ya + (yb - ya) * t - 0.7 * t * (1 - t), az + (bz - az) * t]; k.pipe(Array.from({ length: 7 }, (_, j) => pin(j / 6)), 0.01, CREAM, { sides: 4 });
      ['#a8343a', '#e9dfc8', '#3f6f86', '#c98a3c', '#e9dfc8', '#2f5a3f', '#7a4a9a'].forEach((col, j) => { const t = (j + 0.8) / 7.6, [x, y, z] = pin(t); if (j % 3 === 1) k.box([l * 0.1, 0.6, 0.02], col, { at: [x, y - 0.31, z], rot: [0.05 * (j % 2 ? 1 : -1), r, 0], skin: 'cloth' }); else for (const u of [-0.07, 0.07]) k.box([0.08, 0.3, 0.03], col, { at: [x + u, y - 0.16, z], rot: [0, r, 0], skin: 'cloth' }).box([0.15, 0.08, 0.03], col, { at: [x + u + 0.035, y - 0.31, z], rot: [0, r, 0], skin: 'cloth' }); });
    }
    v.group.add(k.build());
  }
  c.busy = (x, z) => (Math.abs(x - RINK.x) < RINK.rx + 3 && Math.abs(z - RINK.z) < RINK.rz + 4.5) || c.fires.some((f) => Math.hypot(f.x - x, f.z - z) < 3);
  c.seat = () => { for (const p of v.props.all) { const s = SEATS[p.kind]; if (s && !p.taken) for (const u of s[1]) c.seats.push({ x: p.x + u * Math.cos(p.rot), z: p.z - u * Math.sin(p.rot), rot: p.rot, high: s[0], prop: p }); } };
  c.update = (t, her) => { for (const f of c.fires) if ((f.group.visible = !her || Math.hypot(f.x - her.x, f.z - her.z) < 120)) f.f.set(t + f.x, 1 + 0.12 * Math.sin(t * 7 + f.x)); for (const s of c.steams) s.rise(t, 0.2); };
}

/** The photo booth, at the end of the row: a curtain, a stool, a flash, and strips of other people's faces outside. */
export const BOOTH = { x: -8.2, z: 88.4, rot: H };
function booth(v, c, board) {
  const k = new Kit(), { x, z, rot } = BOOTH, w = 2.1, d = 1.3, h = 2.35, A = '#c2432f', B = '#f3e9d8';
  k.box([w, 0.22, d], DARK, { at: [0, 0.08, 0] }).box([w, h, 0.08], A, { at: [0, h / 2, -d / 2 + 0.04] }).box([w + 0.1, 0.1, d + 0.1], B, { at: [0, h + 0.05, 0] }).box([w + 0.2, 0.22, d + 0.2], SNOW, { at: [0, h + 0.2, 0] });
  for (const s of [-1, 1]) k.box([0.08, h, d], A, { at: [s * (w / 2 - 0.04), h / 2, 0] }); k.box([0.86, h, 0.07], A, { at: [0.62, h / 2, d / 2 - 0.035] }).box([0.86, 0.07, 0.08], B, { at: [0.62, 0.82, d / 2 - 0.03] }).box([1.24, 0.46, 0.07], A, { at: [-0.43, h - 0.23, d / 2 - 0.035] });
  k.pipe([[-1.0, 1.86, d / 2 - 0.02], [0.18, 1.86, d / 2 - 0.02]], 0.014, GOLD, M); for (let i = 0; i < 9; i++) k.cyl(0.052, 0.062, 1.42, i % 2 ? '#2f6b6d' : '#27595b', { at: [-0.94 + i * 0.088, 1.13, d / 2 - 0.04 + 0.018 * (i % 2)], skin: 'cloth', sides: 10 }); // drawn most of the way
  k.cyl(0.17, 0.17, 0.05, DARK, { at: [-0.02, 0.62, -0.05] }).cyl(0.03, 0.03, 0.55, IRON, { at: [-0.02, 0.34, -0.05], ...M });
  k.box([0.62, 0.86, 0.02], B, { at: [0.62, 1.42, d / 2 + 0.01] }); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const u = 0.43 + i * 0.19, y = 1.74 - j * 0.2; k.box([0.15, 0.17, 0.012], ['#5a7f95', '#9a6a86', '#7f8f5a', '#b58a4a'][(i * 2 + j) % 4], { at: [u, y, d / 2 + 0.024], vary: 0 }).ball(0.043, ['#edc6a8', '#c98f6a', '#f1d3ba'][(i + j) % 3], { at: [u + 0.01 * (j % 3 - 1), y - 0.005, d / 2 + 0.026], scale: [0.9, 1.1, 0.2], detail: 2, vary: 0 }).add(new THREE.SphereGeometry(0.047, 12, 6, 0, 6.3, 0, H), [RED, '#3a2720', GOLD, TEAL][(i + 3 * j) % 4], { at: [u + 0.01 * (j % 3 - 1), y + 0.01, d / 2 + 0.024], scale: [0.95, 1.1, 0.24], vary: 0 }); }
  k.box([0.24, 0.2, 0.02], '#23262c', { at: [0.62, 0.66, d / 2 + 0.006] }).box([0.15, 0.03, 0.03], '#8d949c', { at: [0.62, 0.64, d / 2 + 0.012], ...M }); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) k.ball(0.055, GLOW, { at: [s * 0.96, h + 0.4 + 0.14 * i, d / 2 - 0.1], mat: 'glow' }); k.box([1.86, 0.5, 0.1], DARK, { at: [0, h + 0.47, d / 2 - 0.12] });
  const g = v.put(k, x, z - 80, rot, [w / 2, d / 2, 2.6]), s = board('PHOTOS', 1.75, 0.4, DARK, CREAM); s.position.set(0, h + 0.47, d / 2 - 0.06); g.add(s); c.counters.photo = { x: x + Math.sin(rot) * 1.6, z: z + Math.cos(rot) * 1.6 };
}

/** A plank on crates under a patched sheet, and what fell off the back of something. */
function dealer(v, c, board) {
  const k = new Kit(), SHEET = '#4a4152', RUST = '#8f4a26', STEEL = '#8d949c', { x, z, rot } = DEALER;
  for (const [a, b, y] of [[-1.5, -0.7, 2.35], [1.5, -0.75, 2.5], [-1.45, 0.75, 2.05], [1.5, 0.8, 1.98]]) k.cyl(0.045, 0.055, y, DARK, { at: [a, y / 2, b], rot: [0.03 * b, 0, 0.03 * a], sides: 7 });
  k.box([3.4, 0.03, 1.95], SHEET, { at: [0, 2.25, 0.02], rot: [0.27, 0, 0.02], skin: 'cloth' }); for (const [a, b, h, s] of [[-0.8, -0.3, '#7a3f3a', 0.4], [0.7, 0.3, '#3f6f6b', 0.34], [0.2, -0.5, '#8a7a4a', 0.28]]) k.box([s, 0.012, s], h, { at: [a, 2.275 - b * 0.277, b], rot: [0.27, 0.3, 0.02], skin: 'cloth' });
  k.box([3.0, 1.75, 0.03], SHEET, { at: [0, 1.3, -0.82], skin: 'cloth' }).box([3.3, 0.07, 1.5], SNOW, { at: [0.05, 2.36, -0.25], rot: [0.27, 0, 0.02] });
  for (const a of [-1.05, 1.05]) { k.box([0.62, 0.62, 0.56], PLANK, { at: [a, 0.31, 0.5], rot: [0, 0.06 * a, 0] }); for (const y of [0.16, 0.46]) k.box([0.66, 0.07, 0.6], WOOD, { at: [a, y, 0.5], rot: [0, 0.06 * a, 0] }); } k.box([2.95, 0.06, 0.66], WOOD, { at: [0, 0.66, 0.5], rot: [0, 0, 0.012] });
  k.cyl(0.06, 0.06, 0.3, RED, { at: [-1.15, 0.77, 0.52], rot: [H, 0, 0.3] }).add(new THREE.ConeGeometry(0.075, 0.12, 9).rotateX(H), GOLD, { at: [-1.09, 0.77, 0.72], rot: [0, 0.3, 0] }).ball(0.15, '#d8566f', { at: [-0.62, 0.745, 0.55], scale: [1, 0.42, 1], detail: 2 }).box([0.07, 0.03, 0.12], '#b23f58', { at: [-0.62, 0.745, 0.72] });
  for (let i = 0; i < 4; i++) k.torus(0.07, 0.014, RUST, { at: [-0.2 + 0.006 * i, 0.72 + i * 0.045, 0.5], rot: [H + 0.12, 0, 0], sides: 14 }); k.cyl(0.1, 0.1, 0.05, IRON, { at: [0.2, 0.8, 0.48], rot: [0, 0, H], sides: 18 }).cyl(0.05, 0.05, 0.056, STEEL, { at: [0.2, 0.8, 0.48], rot: [0, 0, H], sides: 12, ...M }).box([0.1, 0.1, 0.02], STEEL, { at: [0.2, 0.89, 0.44], ...M });
  k.pipe([[0.5, 0.72, 0.4], [0.72, 0.74, 0.62], [0.98, 0.72, 0.42]], 0.03, STEEL, M).torus(0.1, 0.02, STEEL, { at: [1.2, 0.72, 0.52], rot: [H, 0, 0], sides: 10, ...M }).box([0.24, 0.16, 0.18], '#5b5f4a', { at: [0.86, 0.77, 0.7], rot: [0, 0.4, 0] });
  k.torus(0.3, 0.09, '#23262c', { at: [1.92, 0.34, 0.55], rot: [0.28, 0.5, 0], sides: 20 }).box([0.24, 1.7, 0.03], '#7a4a9a', { at: [-1.86, 0.84, 0.3], rot: [-0.16, 0.3, 0.06], soft: 0.01 }).box([0.22, 1.5, 0.03], TEAL, { at: [-2.05, 0.74, 0.18], rot: [-0.2, 0.5, 0.14], soft: 0.01 }); for (const s of [0, 1]) k.box([0.6, 0.42, 0.5], [PLANK, '#6b5a40'][s], { at: [1.95 - 0.1 * s, 0.22 + 0.44 * s, -0.4], rot: [0, 0.3 * s, 0] });
  for (const s of [-1, 1]) for (const t of [-1, 1]) k.box([0.016, 0.2, 0.016], IRON, { at: [1.2 + s * 0.08, 1.64, 0.75 + t * 0.08] }); k.cyl(0.01, 0.01, 0.3, IRON, { at: [1.2, 1.88, 0.75] }).box([0.1, 0.13, 0.1], '#ff6a4a', { at: [1.2, 1.62, 0.75], mat: 'glow' }).box([0.19, 0.03, 0.19], IRON, { at: [1.2, 1.75, 0.75] }).box([0.19, 0.03, 0.19], IRON, { at: [1.2, 1.53, 0.75] });
  const g = v.put(k, x, z - 80, rot, [1.7, 0.95, 2.2]), s = board('USED PARTS', 1.7, 0.3, '#5b4636', CREAM); s.position.set(-0.3, 0.32, 0.86); s.rotation.set(-0.1, 0, -0.05); g.add(s); v.block(x, z - 80, rot, 0.4, 0.5, 1, 1.9, 0);
  c.spots.dealer = { x: x - 0.02 * Math.sin(rot), z: z - 0.02 * Math.cos(rot), heading: rot }; c.counters.dealer = { x: x + Math.sin(rot) * 1.8, z: z + Math.cos(rot) * 1.8 };
}
