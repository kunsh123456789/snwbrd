import * as THREE from 'three';
import { Kit, picture, rnd } from '../Kit.js';
import { BACK, HAND } from './Bay.js';
import { POSTERS, PAGE, SHEET } from './posters.js';
import * as F from '../../resort/rooms/furniture.js';

const wall = BACK + 0.06;
const { WOOD, DARK, PLANK, CREAM, GOLD, STEEL } = F, PINK = '#e79aa9', INKY = '#1b1b22', M = { mat: 'metal' }, B = 0.32;

/** A cube of little squares: `at(face, i, j)` is the colour of one, on the front, the side or the top. */
function cube(k, x, y, z, size, at, n = 6) {
  const [w, h, d] = Array.isArray(size) ? size : [size, size, size];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const u = (i + 0.5) / n - 0.5, v = (j + 0.5) / n;
    for (const s of [-1, 1]) k.add(new THREE.PlaneGeometry(d / n, h / n), at('side', i, j), { at: [x + s * w / 2, y + v * h, z - s * u * d], rot: [0, s * Math.PI / 2, 0], vary: 0.02 });
    k.add(new THREE.PlaneGeometry(w / n, h / n), at('front', i, j), { at: [x + u * w, y + v * h, z + d / 2], vary: 0.02 }).add(new THREE.PlaneGeometry(w / n, d / n), at('top', i, j), { at: [x + u * w, y + h, z + d / 2 - v * d], rot: [-Math.PI / 2, 0, 0], vary: 0.02 });
  }
}
const some = (...c) => c[Math.floor(rnd(0, c.length - 0.001))];
const DIRT = () => some('#7d5638', '#8b6243', '#6b482e', '#94694a'), GRASS = () => some('#5f9c3c', '#6dae45', '#528a34'), STONE = () => some('#7b7b7e', '#87878a', '#6e6e72');
const BLOCKS = {
  grass: (f, i, j) => (f === 'top' || j === 5 || (j === 4 && i % 3 === 0) ? GRASS() : DIRT()), dirt: DIRT,
  ore: (f, i, j) => ((i * 5 + j * 3) % 7 === 0 || (i === 3 && j === 2) ? some('#5fe3dd', '#a4f6ef') : STONE()),
  craft: (f, i, j) => (f === 'top' ? (i % 5 === 0 || j % 5 === 0 ? '#6a4527' : '#b58a55') : j === 5 ? '#5a3a20' : (i === 1 && j > 1 && j < 5) || (i > 2 && j === 3) ? '#8f8f94' : some('#a87c49', '#9a6f3f')),
  tnt: (f, i, j) => (f === 'top' ? (i % 2 && j % 2 ? '#3a3a3a' : '#c23a2b') : j === 2 || j === 3 ? ((i === 1 || i === 4) && j === 2 ? '#23232a' : '#efe9dc') : i % 2 ? '#c23a2b' : '#d9503c'),
  chest: (f, i, j) => (f === 'front' && (i === 2 || i === 3) && (j === 3 || j === 4) ? '#d5d5d0' : j === 4 || i % 5 === 0 || j % 5 === 0 ? '#5f3f1c' : some('#a8752c', '#b57f33')),
};

/** What is on: she never stops at one channel. */
const CHANNELS = [
  (c, W, H) => { c.fillStyle = '#6fb4f2'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; for (const [x, y] of [[60, 50], [330, 70]]) for (const [a, b] of [[0, 0], [24, -10], [48, 0]]) { c.beginPath(); c.arc(x + a, y + b, 19, 0, 7); c.fill(); } c.fillStyle = '#b5652f'; for (let i = 0; i < 16; i++) { c.fillRect(i * 32 + 1, H - 40, 30, 19); c.fillRect(i * 32 - 15, H - 19, 30, 19); } c.fillStyle = '#39a845'; c.fillRect(380, H - 112, 54, 72); c.fillRect(372, H - 126, 70, 24); for (const [i, q] of ['#c9803c', '#f2c230', '#c9803c'].entries()) { c.fillStyle = q; c.fillRect(168 + i * 34, 118, 32, 32); } c.fillStyle = '#7a4a10'; c.font = 'bold 26px monospace'; c.fillText('?', 210, 143); c.fillStyle = '#d63a2f'; c.fillRect(206, 164, 30, 10); c.fillRect(200, 172, 44, 8); c.fillRect(208, 200, 28, 20); c.fillStyle = '#f1c39a'; c.fillRect(206, 180, 30, 20); c.fillStyle = '#2f55c8'; c.fillRect(208, 212, 28, 22); c.fillStyle = '#fff'; c.font = 'bold 20px monospace'; c.fillText('LILY 009900   WORLD 1-1', 24, 28); },
  (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3f6fe0'); g.addColorStop(1, '#b06ae0'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#4f9b46'; c.beginPath(); c.ellipse(W / 2, H + 40, 280, 100, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(200,120,255,.7)'; c.lineWidth = 9; c.beginPath(); c.arc(W / 2, H + 60, 260, 3.3, 6.1); c.stroke(); c.fillStyle = '#3c8fe6'; c.beginPath(); c.ellipse(240, 84, 66, 54, 0, 0, 7); c.fill(); c.strokeStyle = '#ddd'; c.lineWidth = 3; for (const x of [190, 240, 290]) { c.beginPath(); c.moveTo(x, 118); c.lineTo(240 + (x - 240) * 0.8, 160); c.stroke(); } c.fillStyle = '#2b63c8'; c.fillRect(184, 158, 116, 42); c.fillStyle = '#cfe6ff'; for (let i = 0; i < 4; i++) c.fillRect(192 + i * 27, 164, 20, 14); c.fillStyle = '#fff'; c.font = 'bold 26px Impact,sans-serif'; c.fillText('WHERE WE DROPPING, PIGGY?', 90, 246); },
  (c, W, H) => { c.fillStyle = '#6fae48'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c9a56a'; c.lineWidth = 44; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-20, 80); c.lineTo(330, 80); c.lineTo(330, 200); c.lineTo(120, 200); c.lineTo(120, 300); c.stroke(); ['#d8332d', '#3c8fe6', '#59b55a', '#f2d230', '#f08ab8', '#1f1f24', '#f2f2f2'].forEach((q, i) => { const x = i < 5 ? 40 + i * 58 : 330 - (i - 5) * 60, y = i < 5 ? 80 : 200; c.fillStyle = q; c.beginPath(); c.ellipse(x, y, 15, 19, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(x - 5, y - 7, 3, 6, 0.5, 0, 7); c.fill(); }); for (const [x, y] of [[230, 140], [410, 140], [56, 150]]) { c.fillStyle = '#7a4a28'; c.beginPath(); c.arc(x, y, 20, 0, 7); c.fill(); c.fillStyle = '#e0b98a'; c.beginPath(); c.arc(x, y + 4, 12, 0, 7); c.fill(); } c.fillStyle = '#fff'; c.font = 'bold 22px Impact,sans-serif'; c.fillText('♥ 1    ROUND 99    CASH $3', 20, 30); },
  (c, W, H) => { c.fillStyle = '#c9b95a'; c.fillRect(0, 0, W, H); c.fillStyle = '#a5964a'; c.fillRect(0, H - 80, W, 80); c.fillStyle = '#e3d98a'; c.fillRect(0, 0, W, 56); c.fillStyle = '#fffbd6'; for (const x of [70, 220, 370]) c.fillRect(x, 16, 74, 20); c.fillStyle = '#b3a34c'; c.fillRect(0, 56, 110, H - 116); c.fillStyle = '#d6c869'; c.fillRect(330, 56, 160, H - 126); c.fillStyle = '#5b5220'; c.fillRect(190, 90, 78, 122); c.fillStyle = '#2b2710'; c.fillRect(212, 104, 34, 108); c.fillStyle = '#fff'; c.font = 'bold 20px monospace'; c.fillText('▶ PLAY   LEVEL 0', 18, 240); c.fillText('SEP 23 1996', 326, 240); },
];

/** Rocky, and the five arms that do the talking. Looks along +z. */
function rocky() {
  const g = new THREE.Group(), body = new Kit(), tan = '#8a6f56', dark = '#5e4a3c';
  body.cyl(0.115, 0.13, 0.075, tan, { at: [0, 0.02, 0], sides: 5, vary: 0.14 }).cyl(0.13, 0.07, 0.05, dark, { at: [0, 0.08, 0], sides: 5, vary: 0.14 }); for (let i = 0; i < 7; i++) body.ball(0.022, i % 2 ? '#a88b6b' : dark, { at: [0.07 * Math.cos(i * 0.9), 0.1, 0.07 * Math.sin(i * 0.9)], detail: 0, vary: 0.14 });
  g.add(body.build()); g.userData.arms = [];
  for (let i = 0; i < 5; i++) { // two of them at the front
    const a = Math.PI / 5 + i * Math.PI * 2 / 5, arm = new Kit(); arm.pipe([[0, 0, 0.1], [0, 0.075, 0.18], [0, -0.13, 0.215]], 0.021, tan, { sides: 5, vary: 0.14 }).ball(0.032, dark, { at: [0, 0.075, 0.18], detail: 0, vary: 0.14 }); for (const s of [-1, 0, 1]) arm.pipe([[0, -0.12, 0.215], [s * 0.03, -0.155, 0.235 + 0.015 * (s === 0)]], 0.009, dark, { sides: 4 });
    const m = arm.build(), turn = new THREE.Group(); turn.rotation.y = a; turn.add(m); g.add(turn); g.userData.arms.push({ m, front: i === 0 || i === 4 });
  }
  return g;
}
/** Four ships the size of a hand, with everything on board: they go home, whoever else does. */
const beetle = (k, x, y, z) => k.cyl(0.05, 0.05, 0.13, '#e9ecef', { at: [x, y + 0.06, z], rot: [0, 0, Math.PI / 2], sides: 10 }).add(new THREE.ConeGeometry(0.05, 0.05, 10), '#c9a13a', { at: [x + 0.09, y + 0.06, z], rot: [0, 0, -Math.PI / 2] }).cyl(0.03, 0.045, 0.035, INKY, { at: [x - 0.08, y + 0.06, z], rot: [0, 0, Math.PI / 2] }).box([0.05, 0.004, 0.17], '#33508c', { at: [x, y + 0.06, z] });

/** Things on the shelf: each about 0.2 tall, standing at the origin. */
const TOYS = {
  doom: ['Property of Latveria', (k) => { const g = '#2f6b3c', m = '#aeb6be'; k.ball(0.105, g, { at: [0, 0.13, -0.02], scale: [1, 1.18, 0.75], detail: 2, vary: 0.06 }).box([0.24, 0.07, 0.1], g, { at: [0, 0.02, -0.01], vary: 0.06 }).box([0.115, 0.15, 0.05], m, { at: [0, 0.115, 0.05], ...M }).box([0.085, 0.05, 0.05], m, { at: [0, 0.03, 0.045], ...M }).box([0.02, 0.045, 0.025], '#c3cad1', { at: [0, 0.115, 0.08], ...M }).box([0.066, 0.034, 0.006], INKY, { at: [0, 0.062, 0.077] }); for (let i = 0; i < 4; i++) k.box([0.005, 0.034, 0.008], m, { at: [-0.024 + i * 0.016, 0.062, 0.079], ...M }); for (const s of [-1, 1]) k.box([0.036, 0.015, 0.006], INKY, { at: [s * 0.03, 0.142, 0.077], rot: [0, 0, s * 0.18] }).ball(0.005, '#d9ffb0', { at: [s * 0.03, 0.142, 0.081], detail: 0, mat: 'glow' }).ball(0.017, GOLD, { at: [s * 0.09, 0.03, 0.05], ...M }); for (const [u, v] of [[-0.05, 0.182], [0.05, 0.182], [-0.05, 0.055], [0.05, 0.055]]) k.ball(0.006, '#7d858d', { at: [u, v, 0.077], detail: 0 }); }],
  monkey: ['Dart monkey', (k) => { k.ball(0.05, '#7a4a28', { at: [0, 0.05, 0], detail: 2 }).ball(0.052, '#7a4a28', { at: [0, 0.125, 0], detail: 2 }).ball(0.036, '#e0b98a', { at: [0, 0.117, 0.024], detail: 2 }); for (const s of [-1, 1]) k.ball(0.02, '#7a4a28', { at: [s * 0.054, 0.13, 0] }).ball(0.007, INKY, { at: [s * 0.014, 0.13, 0.056], detail: 0 }); k.pipe([[0.045, 0.07, 0.01], [0.085, 0.11, 0.02]], 0.011, '#7a4a28').pipe([[0.075, 0.11, 0.05], [0.1, 0.12, -0.02]], 0.004, STEEL, M).ball(0.032, '#d8332d', { at: [-0.092, 0.15, 0], scale: [1, 1.25, 1], detail: 2, vary: 0.02 }).pipe([[-0.092, 0.11, 0], [-0.08, 0, 0.02]], 0.002, CREAM); }],
  portalgun: ['Portal gun', (k) => { k.box([0.17, 0.05, 0.05], '#e8ebee', { at: [0, 0.1, 0] }).box([0.035, 0.09, 0.04], '#c4c9cf', { at: [-0.055, 0.045, 0], rot: [0, 0, -0.2] }).cyl(0.026, 0.026, 0.055, '#7df25a', { at: [-0.015, 0.15, 0], mat: 'glow' }).box([0.03, 0.02, 0.054], '#b3202c', { at: [0.055, 0.104, 0] }).cyl(0.02, 0.026, 0.03, '#7df25a', { at: [0.098, 0.1, 0], rot: [0, 0, Math.PI / 2], mat: 'glow' }).cyl(0.05, 0.05, 0.012, DARK, { at: [-0.05, 0.006, 0] }); }],
  cactus: ['Spiky', (k) => { k.cyl(0.05, 0.06, 0.05, '#d9693a', { at: [0, 0.025, 0] }).cyl(0.045, 0.045, 0.1, '#54a848', { at: [0, 0.1, 0] }).ball(0.045, '#54a848', { at: [0, 0.15, 0], detail: 2 }); for (const s of [-1, 1]) k.pipe([[s * 0.04, 0.09, 0], [s * 0.078, 0.095, 0], [s * 0.078, 0.135, 0]], 0.016, '#54a848').ball(0.009, INKY, { at: [s * 0.017, 0.145, 0.042], detail: 0 }); k.ball(0.013, INKY, { at: [0, 0.117, 0.042], detail: 1 }).ball(0.022, '#f08ab8', { at: [0.02, 0.196, 0.01], detail: 0 }); for (let i = 0; i < 9; i++) k.ball(0.005, '#fff8e0', { at: [0.046 * Math.sin(i * 2.4), 0.07 + i * 0.011, 0.046 * Math.abs(Math.cos(i * 2.4))], detail: 0 }); }],
  reactor: ['Proof of a heart', (k, glass) => { k.cyl(0.075, 0.075, 0.02, DARK, { at: [0, 0.01, 0] }).torus(0.052, 0.013, '#aeb7c0', { at: [0, 0.095, 0], sides: 20, ...M }).cyl(0.046, 0.046, 0.012, '#bff3ff', { at: [0, 0.095, 0], rot: [Math.PI / 2, 0, 0], mat: 'glow' }).cyl(0.017, 0.017, 0.022, '#ffffff', { at: [0, 0.095, 0], rot: [Math.PI / 2, 0, 0], mat: 'glow' }); for (let i = 0; i < 10; i++) { const a = i * 0.628; k.box([0.012, 0.026, 0.018], '#b8763a', { at: [0.05 * Math.cos(a), 0.095 + 0.05 * Math.sin(a), 0.004], rot: [0, 0, a + 1.57], ...M }); } glass.box([0.14, 0.17, 0.1], '#dff4f6', { at: [0, 0.105, 0], mat: 'glass' }); }],
  helmet: ['Peace, at any cost', (k) => { k.cyl(0.05, 0.055, 0.04, DARK, { at: [0, 0.02, 0] }).ball(0.078, '#dfe5ea', { at: [0, 0.12, 0], scale: [0.95, 1.08, 1], detail: 2, vary: 0.03, ...M }).box([0.022, 0.1, 0.17], '#c3202c', { at: [0, 0.165, 0] }).box([0.1, 0.016, 0.03], INKY, { at: [0, 0.115, 0.068] }).cyl(0.05, 0.058, 0.03, '#dfe5ea', { at: [0, 0.055, 0], ...M }); }],
  pizzabear: ['Entertainer', (k) => { const c = '#7b4a26'; k.ball(0.052, c, { at: [0, 0.05, 0], detail: 1 }).ball(0.055, c, { at: [0, 0.128, 0], detail: 1 }).ball(0.028, '#a56f40', { at: [0, 0.112, 0.042] }).box([0.05, 0.012, 0.02], CREAM, { at: [0, 0.092, 0.047] }).cyl(0.045, 0.045, 0.008, INKY, { at: [0, 0.18, 0] }).cyl(0.028, 0.028, 0.045, INKY, { at: [0, 0.203, 0] }).box([0.05, 0.02, 0.012], INKY, { at: [0, 0.075, 0.05] }); for (const s of [-1, 1]) k.ball(0.019, c, { at: [s * 0.045, 0.172, 0] }).ball(0.009, '#e9f6ff', { at: [s * 0.02, 0.138, 0.048], detail: 1, mat: 'glow' }).ball(0.004, INKY, { at: [s * 0.02, 0.138, 0.057], detail: 0 }); k.pipe([[0.05, 0.06, 0.01], [0.075, 0.09, 0.04]], 0.013, c).pipe([[0.075, 0.09, 0.04], [0.075, 0.13, 0.045]], 0.006, STEEL, M).ball(0.013, INKY, { at: [0.075, 0.137, 0.046] }); }],
  llama: ['Supply llama', (k) => { const p = '#8a5bd0', q = '#4fb6e6'; for (const u of [-0.045, 0.045]) for (const v of [-0.02, 0.02]) k.box([0.022, 0.065, 0.02], p, { at: [u, 0.033, v] }); for (let i = 0; i < 3; i++) k.box([0.14, 0.027, 0.068], i % 2 ? '#f3e9ff' : [p, 0, q][i], { at: [0, 0.075 + i * 0.026, 0] }); k.box([0.04, 0.09, 0.045], p, { at: [0.06, 0.16, 0] }).box([0.07, 0.036, 0.045], q, { at: [0.08, 0.19, 0] }).ball(0.007, INKY, { at: [0.085, 0.197, 0.025], detail: 0 }); for (const s of [-1, 1]) k.box([0.012, 0.03, 0.01], p, { at: [0.055, 0.222, s * 0.014] }); k.box([0.022, 0.04, 0.02], '#f08ab8', { at: [-0.078, 0.125, 0], rot: [0, 0, 0.6] }); }],
};

const hear = (b, ...a) => b.sound?.tone(...a);

/**
 * What Lily is a fan of, for scattering among her own things. Every function here puts one of them into bay `b` before it is
 * done(); positions are the bay's own. The four Marvel things to ask are in four different areas: when all have been pressed, the empty page fills in.
 */
export const hunt = { four: ['spider', 'moon', 'mischief', 'reactor'], found: new Set(), known: false, page: null, onSecret: () => {},
  reveal(yes) { this.known = yes; if (this.page) { this.page[0].visible = !yes; this.page[1].visible = yes; } },
  ask(b, id) { if (this.known || !this.four.includes(id)) return undefined; this.found.add(id); if (this.found.size < this.four.length) return undefined; this.reveal(true); [660, 880, 1100, 1320].forEach((f, i) => hear(b, f, f, 0.12, 0.05, 'square', i * 0.09)); return this.onSecret(false); } };

export function poster(b, id, x, y, size = 1) {
  const w = 0.31 * size, h = 0.44 * size, turn = 0.04 * Math.sin(x * 7 + y * 5), page = id === 'page', all = (page ? PAGE : [POSTERS[id][1]]).map((d) => picture(...SHEET, w, h, d));
  for (const p of all) { p.rotation.z = turn; b.hang(p, x, y, wall + 0.016); } for (const s of [-1, 1]) b.k.box([0.05, 0.018, 0.003], '#e8dcae', { at: [x + s * w * 0.42, y + h * 0.48 + s * turn * w * 0.42, wall + 0.021], rot: [0, 0, s * -0.7] });
  if (page) { hunt.page = all; hunt.reveal(hunt.known); }
  b.item(id, page ? 'A page with nobody on it' : POSTERS[id][0], [x, y, wall], [w, h, 0.08], () => (page ? (hunt.known ? hunt.onSecret(true) : undefined) : hunt.ask(b, id)));
}
export function toy(b, id, x, y, z, turn = 0, size = 1) {
  const part = new Kit(), glass = new Kit(); TOYS[id][1](part, glass); const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turn, 0)), new THREE.Vector3(size, size, size));
  for (const [from, to] of [[part, b.k], [glass, b.glass]]) for (const [mat, list] of Object.entries(from.lists)) (to.lists[mat] ??= []).push(...list.map((g) => g.applyMatrix4(m)));
  b.item(id, TOYS[id][0], [x, y + 0.11 * size, z], [0.24 * size, 0.24 * size, 0.2 * size], () => hunt.ask(b, id));
}
export function ledge(b, x, y, w) { b.k.box([w, 0.03, 0.2], WOOD, { at: [x, y - 0.015, wall + 0.1] }); for (const s of [-1, 1]) b.k.box([0.03, 0.1, 0.14], DARK, { at: [x + s * (w / 2 - 0.08), y - 0.08, wall + 0.08] }); }

/** Hit it, and a coin comes out. */
export function qblock(b, x, y, z) {
  let hop = 9;
  const q0 = new Kit().box([0.14, 0.14, 0.14], '#f2b430', { vary: 0.03 }); for (const [u, v] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) q0.box([0.016, 0.016, 0.004], '#7a4a10', { at: [u * 0.055, v * 0.055, 0.071] }); const what = q0.build(), mark = picture(64, 64, 0.1, 0.1, (c) => { c.fillStyle = '#f2b430'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#fff'; c.font = 'bold 58px monospace'; c.textAlign = 'center'; c.fillText('?', 32, 52); }); mark.position.z = 0.0725; what.add(mark); b.hang(what, x, y, z);
  const coin = b.hang(new Kit().cyl(0.045, 0.045, 0.012, '#ffd84a', { rot: [Math.PI / 2, 0, 0], sides: 16, mat: 'glow' }).build(), x, y, z); b.ticks.push((t, dt) => { hop += dt; what.position.y = y + (hop < 0.2 ? 0.05 * Math.sin(hop / 0.2 * Math.PI) : 0); coin.visible = hop < 0.6; coin.position.y = y + 0.09 + 0.3 * Math.sin(Math.min(1, hop / 0.6) * 2.4); coin.rotation.y = hop * 14; });
  b.item('qblock', 'Lucky block', [x, y, z], [0.2, 0.2, 0.2], () => { hop = 0; hear(b, 988, 988, 0.08, 0.05, 'square'); hear(b, 1319, 1319, 0.35, 0.05, 'square', 0.08); });
}
export function bobble(b, x, y, z) {
  const { k } = b;
  let nod = 9;
  k.cyl(0.05, 0.055, 0.02, INKY, { at: [x, y + 0.01, z] }).box([0.05, 0.07, 0.03], '#2f63b0', { at: [x, y + 0.055, z] }).box([0.01, 0.07, 0.032], '#f2c230', { at: [x, y + 0.055, z] }).pipe([[x + 0.025, y + 0.08, z], [x + 0.055, y + 0.095, z + 0.03]], 0.01, '#2f63b0').box([0.014, 0.034, 0.014], '#f1c9a8', { at: [x + 0.057, y + 0.118, z + 0.032] }); const head = new Kit().ball(0.052, '#f1c9a8', { at: [0, 0.05, 0], detail: 2, vary: 0.02 }).ball(0.05, '#f0cf4d', { at: [0, 0.072, -0.012], detail: 1 }).ball(0.022, '#f0cf4d', { at: [0.018, 0.105, 0.03], detail: 1 }).box([0.04, 0.008, 0.006], '#fff', { at: [0, 0.03, 0.049] }); for (const s of [-1, 1]) head.ball(0.006, INKY, { at: [s * 0.018, 0.055, 0.05], detail: 0 }); const bob = b.hang(head.build(), x, y + 0.09, z); b.ticks.push((t, dt) => { nod += dt; const a = Math.exp(-1.4 * nod); bob.rotation.set(0.35 * a * Math.sin(nod * 19), 0, 0.25 * a * Math.sin(nod * 14)); });
  b.item('bobble', 'Bobblehead: Charisma 10', [x, y + 0.11, z], [0.18, 0.24, 0.16], () => { nod = 0; });
}

/** Three blocks high, with Toast on top. */
export function tower(b, x, z) {
  const { k } = b; ['tnt', 'craft', 'grass'].forEach((n, i) => cube(k, x, i * B, z, B, BLOCKS[n]));
  { const q = '#f1efe9', d = '#33312f', u = x, y = 3 * B; k.box([0.09, 0.08, 0.14], q, { at: [u, y + 0.05, z] }).box([0.092, 0.05, 0.05], d, { at: [u, y + 0.065, z - 0.02] }).box([0.07, 0.065, 0.06], q, { at: [u, y + 0.115, z + 0.08] }); for (const s of [-1, 1]) k.box([0.02, 0.07, 0.012], d, { at: [u + s * 0.018, y + 0.18, z + 0.07] }).box([0.012, 0.012, 0.004], '#23151a', { at: [u + s * 0.02, y + 0.125, z + 0.112] }); }
  b.item('toast', 'Toast', [x, 3 * B + 0.11, z], [0.16, 0.24, 0.26]); b.item('blocks', 'Do not mine at night', [x, 1.5 * B, z], [B, 3 * B, B]);
}
/** Upside down, and every colour in turn. */
export function sheep(b, x, z) {
  const flock = new Kit(); { for (const u of [-0.07, 0.07]) for (const v of [-0.09, 0.09]) flock.box([0.05, 0.13, 0.05], '#c9a58a', { at: [u, 0.065, v] }); flock.box([0.13, 0.12, 0.1], '#c9a58a', { at: [0, 0.29, 0.2] }).box([0.03, 0.02, 0.006], '#fff', { at: [-0.04, 0.3, 0.252] }).box([0.03, 0.02, 0.006], '#fff', { at: [0.04, 0.3, 0.252] }); }
  const ewe = new THREE.Group(), wool = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.32), new THREE.MeshStandardMaterial({ roughness: 1 })); wool.castShadow = true; wool.position.y = 0.22; ewe.add(flock.build(), wool); ewe.rotation.set(0, 0.35, Math.PI); b.hang(ewe, x, 0.35, z); b.ticks.push((t) => wool.material.color.setHSL((t * 0.12) % 1, 0.62, 0.62));
  b.item('sheep', 'Dinnerbone', [x, 0.19, z], [0.34, 0.38, 0.44]);
}
export function creeper(b, x, z) {
  const creep = new Kit(), skin = () => some('#4fae48', '#63c257', '#3f9440', '#7bd16c', '#58b84e'), FACE = ['.......', '.......', '.XX.XX.', '.XX.XX.', '...X...', '..XXX..', '..X.X..'];
  for (const u of [-0.08, 0.08]) for (const v of [-0.12, 0.12]) cube(creep, u, 0, v, [0.15, 0.17, 0.15], (f, i, j) => (j === 0 && f === 'front' ? '#23331f' : skin()), 3);
  cube(creep, 0, 0.17, 0, [0.28, 0.44, 0.15], skin, 5); cube(creep, 0, 0.61, 0, 0.31, (f, i, j) => (f === 'front' && FACE[6 - j][i] === 'X' ? '#14180f' : skin()), 7);
  const boom = b.hang(creep.build(), x, 0, z, 0.25); let fuse = 9; b.ticks.push((t, dt) => { fuse += dt; const u = fuse < 1.4 ? fuse / 1.4 : Math.max(0, 1 - (fuse - 1.4) * 5), s = 1 + 0.2 * u * u + (fuse < 1.4 ? 0.02 * Math.sin(fuse * 45) * u : 0); boom.scale.set(s, 1 + 0.06 * u, s); });
  b.item('creeper', 'Aw, man', [x, 0.46, z], [0.36, 0.94, 0.36], () => { fuse = 0; hear(b, 2400, 3600, 1.3, 0.012, 'sawtooth'); hear(b, 90, 40, 0.3, 0.12, 'triangle', 1.4); });
}
export function saddled(b, x, z, turn) {
  b.put((q) => { for (const u of [-0.075, 0.075]) for (const v of [-0.14, 0.14]) q.box([0.075, 0.12, 0.075], '#e58f9b', { at: [u, 0.06, v] }); q.box([0.24, 0.2, 0.42], '#f0a5ae', { at: [0, 0.22, 0], vary: 0.03 }).box([0.21, 0.2, 0.2], '#f0a5ae', { at: [0, 0.29, 0.28], vary: 0.03 }).box([0.11, 0.07, 0.03], '#e07f8d', { at: [0, 0.26, 0.39] }).box([0.255, 0.03, 0.2], '#8a4f2a', { at: [0, 0.325, -0.03] }).box([0.256, 0.16, 0.05], '#6f3e20', { at: [0, 0.24, -0.03] }); for (const s of [-1, 1]) q.box([0.04, 0.03, 0.006], '#fff', { at: [s * 0.078, 0.32, 0.383] }).box([0.02, 0.031, 0.008], '#23151a', { at: [s * 0.086, 0.32, 0.383] }).box([0.02, 0.03, 0.004], '#b95d6c', { at: [s * 0.03, 0.26, 0.406] }); }, x, 0, z, turn);
  b.item('saddle', 'Piggy, with saddle', [x, 0.2, z], [0.42, 0.42, 0.56]);
}

/** Where the wall is not quite there. */
export function noclip(b, x, y) {
  const hole = picture(320, 300, 0.8, 0.75, (c, W, H) => { c.fillStyle = '#1b1830'; c.fillRect(0, 0, W, H); const P = [[10, 40], [70, 8], [150, 26], [236, 6], [306, 44], [296, 120], [314, 210], [262, 288], [170, 276], [84, 294], [22, 246], [30, 150]]; c.save(); c.beginPath(); P.forEach(([u, v], i) => (i ? c.lineTo(u, v) : c.moveTo(u, v))); c.closePath(); c.clip(); c.fillStyle = '#d2c264'; c.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(140,120,40,.16)'; c.fillRect(i * 10, 0, 4, H); } c.fillStyle = '#a4944a'; c.beginPath(); c.moveTo(0, H); c.lineTo(100, 196); c.lineTo(222, 196); c.lineTo(W, H); c.fill(); c.fillStyle = '#ece19a'; c.beginPath(); c.moveTo(0, 0); c.lineTo(100, 96); c.lineTo(222, 96); c.lineTo(W, 0); c.fill(); c.fillStyle = '#fffde0'; for (const [u, v, w, h] of [[118, 20, 84, 16], [130, 56, 60, 10], [140, 80, 42, 6]]) c.fillRect(u, v, w, h); c.fillStyle = '#b9a94f'; c.fillRect(100, 96, 122, 100); c.fillStyle = '#4d4419'; c.fillRect(176, 112, 32, 84); c.strokeStyle = 'rgba(90,75,20,.5)'; c.lineWidth = 2; for (const [a, d] of [[[0, 0], [100, 96]], [[W, 0], [222, 96]], [[0, H], [100, 196]], [[W, H], [222, 196]]]) { c.beginPath(); c.moveTo(...a); c.lineTo(...d); c.stroke(); } c.restore(); }, { glow: true });
  b.hang(hole, x, y, wall + 0.012); let buzz = 9; b.ticks.push((t, dt) => { buzz += dt; hole.material.color.setScalar(buzz < 1.6 && Math.sin(buzz * 41) + Math.sin(buzz * 67) > 0.2 ? 0.25 : 0.86 + 0.05 * Math.sin(t * 9)); });
  const lean = picture(260, 90, 0.36, 0.125, (c, W, H) => { c.fillStyle = '#f7e58f'; c.fillRect(0, 0, W, H); c.fillStyle = '#23151a'; c.textAlign = 'center'; c.font = `bold 30px ${HAND}`; c.fillText('DO NOT LEAN', W / 2, 40); c.font = `22px ${HAND}`; c.fillText('(lost a good chair)', W / 2, 72); }); lean.rotation.z = -0.05; b.hang(lean, x + 0.3, y - 0.5, wall + 0.02);
  b.item('noclip', 'A thin bit of wall', [x, y, wall], [0.8, 0.75, 0.08], () => { buzz = 0; hear(b, 120, 118, 1.5, 0.05, 'sawtooth'); });
}

/** The television on its bracket, and the cat on the television. */
export function telly(b, vx, vy) {
  const { k } = b, vz = wall + 0.13; k.box([0.68, 0.42, 0.08], INKY, { at: [vx, vy, vz] }).box([0.1, 0.1, 0.14], DARK, { at: [vx, vy, wall + 0.05] });
  const shows = CHANNELS.map((d) => picture(480, 270, 0.6, 0.34, d, { glow: true })); shows.forEach((s, i) => { s.visible = !i; b.hang(s, vx, vy, vz + 0.046); }); let on = 0, snow = 9; b.ticks.push((t, dt) => { snow += dt; const q = snow < 0.25 ? 0.5 + 0.9 * Math.abs(Math.sin(snow * 90)) : 1; shows[on].material.color.setScalar(q); }); b.glowAt(vx + 0.1, vy, vz + 0.4, 0x9fc4ff, 0.8, 1.6);
  { const y = vy + 0.2, z = vz - 0.03, c = '#ee8b2c', u = vx + 0.1; k.ball(0.1, c, { at: [u, y + 0.06, z], scale: [1.7, 0.72, 0.8], detail: 2, vary: 0.04 }).ball(0.075, c, { at: [u - 0.17, y + 0.085, z + 0.05], scale: [1.1, 0.85, 0.9], detail: 2, vary: 0.04 }).ball(0.035, '#f6d9a8', { at: [u - 0.17, y + 0.066, z + 0.108], scale: [1.5, 0.8, 0.6], detail: 2 }).ball(0.01, PINK, { at: [u - 0.17, y + 0.083, z + 0.13] }).pipe([[u + 0.16, y + 0.05, z], [u + 0.2, y - 0.06, z + 0.075], [u + 0.18, y - 0.17, z + 0.075]], 0.017, c); for (const s of [-1, 1]) k.add(new THREE.ConeGeometry(0.022, 0.04, 4), c, { at: [u - 0.17 + s * 0.045, y + 0.15, z + 0.04] }).ball(0.021, '#fff', { at: [u - 0.17 + s * 0.022, y + 0.107, z + 0.105], scale: [1, 1.15, 0.6], detail: 2 }).box([0.04, 0.02, 0.02], c, { at: [u - 0.17 + s * 0.022, y + 0.12, z + 0.113] }).ball(0.006, INKY, { at: [u - 0.17 + s * 0.022, y + 0.1, z + 0.12], detail: 0 }); for (let i = 0; i < 4; i++) k.box([0.022, 0.012, 0.1], INKY, { at: [u - 0.03 + i * 0.05, y + 0.13 - 0.004 * i * i, z] });
    k.box([0.15, 0.05, 0.1], '#d9a441', { at: [u - 0.31, y + 0.03, z] }).box([0.152, 0.014, 0.102], '#b8372b', { at: [u - 0.31, y + 0.033, z] }).box([0.13, 0.012, 0.09], '#f6e3a0', { at: [u - 0.31, y + 0.06, z] }).box([0.17, 0.01, 0.13], CREAM, { at: [u - 0.31, y + 0.004, z] }); }
  b.item('telly', 'What\'s on', [vx, vy, vz], [0.68, 0.42, 0.12], () => { shows[on].visible = false; on = (on + 1) % shows.length; shows[on].visible = true; snow = 0; });
  b.item('lasagne', 'He came with the TV', [vx, vy + 0.3, vz], [0.66, 0.2, 0.24]);
}

/** The best one: a friend in a ball on a table of his own, and what is in the jar. */
export function hailMary(b, x, z) {
  const { k, glass } = b, tt = 0.62; b.put(F.table(0.95, 0.56, PLANK, tt), x, 0, z);
  const pal = rocky(), rx = x - 0.1, ry = tt + 0.34; b.hang(pal, rx, ry - 0.09, z + 0.02); let jazz = 9; pal.scale.setScalar(1.04);
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.33, 1), new THREE.MeshStandardMaterial({ color: '#d9b98a', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.16, flatShading: true, depthWrite: false })); shell.add(new THREE.LineSegments(new THREE.EdgesGeometry(shell.geometry), new THREE.LineBasicMaterial({ color: '#f1d9ae', transparent: true, opacity: 0.55 }))); b.hang(shell, rx, ry, z + 0.02); k.torus(0.15, 0.02, DARK, { at: [rx, tt + 0.03, z + 0.02], rot: [Math.PI / 2, 0, 0] });
  b.ticks.push((t, dt) => { jazz += dt; const u = jazz < 2.4 ? Math.min(1, jazz * 5, (2.4 - jazz) * 4) : 0; pal.rotation.y = 0.12 * Math.sin(t * 0.6); pal.position.y = ry - 0.09 + 0.006 * Math.sin(t * 2.2); for (const { m, front } of pal.userData.arms) if (front) m.rotation.set(-1.15 * u, 0, u * 0.22 * Math.sin(jazz * 24)); });
  { const u = x + 0.33, v = z + 0.08; glass.cyl(0.06, 0.06, 0.17, '#dff4f6', { at: [u, tt + 0.085, v], mat: 'glass' }); k.cyl(0.055, 0.055, 0.09, '#8fbf5a', { at: [u, tt + 0.05, v] }).cyl(0.062, 0.062, 0.02, STEEL, { at: [u, tt + 0.18, v], ...M }); b.hang(picture(160, 60, 0.11, 0.042, (c, W, H) => { c.fillStyle = '#f6f0e2'; c.fillRect(0, 0, W, H); c.fillStyle = '#23262c'; c.textAlign = 'center'; c.font = 'bold 24px monospace'; c.fillText('TAUMOEBA', W / 2, 28); c.font = '18px monospace'; c.fillText('do feed', W / 2, 50); }), u, tt + 0.08, v + 0.064); }
  b.item('rocky', 'Best friend, in a ball', [rx, ry, z + 0.02], [0.66, 0.66, 0.6], () => { jazz = 0; [[392, 0], [494, 0], [587, 0], [523, 0.3], [659, 0.3], [784, 0.55], [988, 0.55]].forEach(([f, d]) => hear(b, f, f * 1.01, 0.3, 0.045, 'sine', d)); });
  b.item('taumoeba', 'Taumoeba', [x + 0.33, tt + 0.1, z + 0.08], [0.16, 0.24, 0.16]);
}
/** How he counts, on the whiteboard. */
export function eridian(b, x, y) {
  const board = picture(620, 460, 0.86, 0.64, (c, W, H) => {
    c.fillStyle = '#eef1f0'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.fillStyle = '#1f4fa0'; c.font = `bold 34px ${HAND}`; c.fillText('HOW ROCKY COUNTS', W / 2, 44); c.font = 'bold 46px Georgia,serif'; ['ℓ', 'I', 'V', 'λ', '+', '∀'].forEach((s, i) => { c.fillStyle = '#b8372b'; c.fillText(s, 70 + i * 96, 104); c.fillStyle = '#23262c'; c.font = `26px ${HAND}`; c.fillText(String(i), 70 + i * 96, 140); c.font = 'bold 46px Georgia,serif'; });
    c.fillStyle = '#f2b430'; c.beginPath(); c.arc(82, 262, 44, 0, 7); c.fill(); c.fillStyle = '#9fb06a'; c.beginPath(); c.arc(520, 220, 22, 0, 7); c.fill(); c.strokeStyle = '#c2332c'; c.lineWidth = 6; c.setLineDash([3, 9]); c.lineCap = 'round'; for (const o of [-7, 7]) { c.beginPath(); c.moveTo(118, 232 + o); c.bezierCurveTo(230, 150 + o, 400, 150 + o, 498, 214 + o); c.stroke(); } c.setLineDash([]); c.fillStyle = '#c2332c'; c.font = `24px ${HAND}`; c.fillText('Petrova line (dots = dinner)', 318, 226);
    c.fillStyle = '#23262c'; c.font = `bold 42px ${HAND}`; c.fillText('FIST MY BUMP', W / 2, 330); c.fillStyle = '#1f6a6d'; c.font = `28px ${HAND}`; c.fillText('sleep now. I watch.', W / 2, 376); c.fillStyle = '#b8372b'; c.fillText('question?  →  end with "question"', W / 2, 424); });
  b.hang(board, x, y, wall + 0.025); b.k.box([0.91, 0.69, 0.03], '#b9bec4', { at: [x, y, wall], ...M }); b.item('eridian', 'Thirty-six, question?', [x, y, wall], [0.9, 0.68, 0.08]);
}
export function beetles(b, x, y) {
  ledge(b, x, y, 0.92); ['JOHN', 'PAUL', 'GEORGE', 'RINGO'].forEach((n, i) => { const u = x - 0.34 + i * 0.226; beetle(b.k, u, y, wall + 0.1); b.hang(picture(120, 36, 0.12, 0.036, (c, W, H) => { c.fillStyle = INKY; c.fillRect(0, 0, W, H); c.fillStyle = '#ffe9b0'; c.textAlign = 'center'; c.font = 'bold 24px monospace'; c.fillText(n, W / 2, 27); }), u, y - 0.03, wall + 0.203); });
  b.item('beetles', 'The fab four', [x, y + 0.05, wall + 0.1], [0.92, 0.17, 0.22]);
}
