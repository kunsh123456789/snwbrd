import * as THREE from 'three';
import { Kit, picture, rnd } from './Kit.js';
import { Kit as Plain } from '../Kit.js';
import * as F from '../../resort/rooms/furniture.js';
import { Bay, HAND } from './Bay.js';
import { ninth } from '../../story/old.js';

const { WOOD, DARK, PLANK, IRON, CREAM, RED, TEAL, GOLD, STEEL } = F, ORANGE = '#d9693a', PINK = '#e2648f', CONCRETE = '#6a6870', INKY = '#1b1a22', M = { mat: 'metal' };
export const DEEP = -6.2;                              // how far below the lab its floor is
export const HALF = 7.6, FAR = -7.6, HIGH = 3.7;       // half its width, its back wall, its ceiling
const NEAR = 2.4;                                      // where the ground above it is cut away

/** What the arcade machines show: a few frames a second on a tiny screen. `c` is 96 x 72. */
const px = (c, q, x, y, w, h) => { c.fillStyle = q; c.fillRect(Math.round(x), Math.round(y), w, h); };
const word = (c, t, y, q, s = 10) => { c.fillStyle = q; c.font = `bold ${s}px monospace`; c.textAlign = 'center'; c.fillText(t, 48, y); };
const PIG = (c, x, y) => { px(c, '#f2a7b5', x, y, 9, 7); px(c, '#d2708a', x + 3, y + 3, 3, 2); px(c, INKY, x + 1, y + 1, 1, 1); px(c, INKY, x + 7, y + 1, 1, 1); };
const GAMES = [
  ['POWDER RUN', '#4fb8e8', (c, t) => { px(c, '#eaf6ff', 0, 0, 96, 72); for (let i = 0; i < 9; i++) { const y = 72 - ((t * 34 + i * 17) % 90), x = (i * 37) % 90; px(c, '#2f7a52', x + 2, y, 5, 4); px(c, '#2f7a52', x, y + 4, 9, 4); px(c, '#6b4630', x + 3, y + 8, 3, 3); } const x = 46 + 22 * Math.sin(t * 1.6); px(c, '#c9dcea', x + 3, 0, 2, 18); px(c, '#b8372b', x, 17, 8, 7); px(c, '#6b4630', x + 2, 12, 4, 5); px(c, INKY, x - 3, 24, 14, 2); }],
  ['PIGGY INVADERS', PINK, (c, t) => { px(c, '#120f24', 0, 0, 96, 72); const s = 8 * Math.sin(t * 0.8); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) if ((r * 5 + i) % 7 !== Math.floor(t / 2) % 7) PIG(c, 12 + i * 15 + s, 8 + r * 11 + (Math.floor(t * 2) % 2)); const x = 44 + 28 * Math.sin(t * 1.3); px(c, '#8fe0dc', x, 62, 9, 4); px(c, '#8fe0dc', x + 3, 59, 3, 3); px(c, '#ffe37a', x + 4, 58 - ((t * 60) % 52), 1, 5); }],
  ['BRICK DATE', GOLD, (c, t) => { px(c, '#1c2430', 0, 0, 96, 72); const n = Math.floor(t * 1.5) % 32; for (let i = 0; i < 32; i++) if (i > n) px(c, [RED, ORANGE, GOLD, TEAL][i >> 3], 4 + (i % 8) * 11, 6 + (i >> 3) * 6, 10, 5); const u = (t * 46) % 176, x = u < 88 ? u : 176 - u, v = (t * 37) % 60, y = v < 30 ? 62 - v : 2 + v; px(c, '#fff', x + 3, y, 3, 3); px(c, CREAM, Math.min(76, Math.max(2, x - 6)), 66, 18, 3); }],
  ['LAST KISS II', '#b07cf0', (c, t) => { px(c, '#3a1c4d', 0, 0, 96, 72); px(c, '#1d0f28', 0, 58, 96, 14); const a = 22 + 6 * Math.sin(t * 5), b = 64 - 6 * Math.sin(t * 4.1); for (const [x, q, s] of [[a, '#b8372b', 1], [b, '#2c6fc4', -1]]) { px(c, '#e0b08c', x + 2, 28, 6, 6); px(c, q, x, 34, 10, 14); px(c, INKY, x, 48, 4, 10); px(c, INKY, x + 6, 48, 4, 10); if (Math.sin(t * 6 + s) > 0.3) px(c, '#e0b08c', x + (s > 0 ? 10 : -9), 37, 9, 3); } px(c, GOLD, 4, 5, 36 - ((t * 3) % 30), 4); px(c, GOLD, 56, 5, 36 - ((t * 2.3) % 30), 4); word(c, 'FIGHT', 22, '#fff', 9); }],
  ['OUT OF ORDER', '#e9574a', (c, t) => { px(c, '#0b0b10', 0, 0, 96, 72); if (t % 1.2 < 0.8) word(c, 'INSERT', 34, '#8fe08a', 13); if (t % 1.2 < 0.8) word(c, 'PIGGY', 50, PINK, 13); }],
];

/** The skier. Hats, chains, opinions. He is all right: see the noodles. */
function skier() {
  const g = new THREE.Group(), body = new Plain(), head = new Plain(), top = new THREE.Group(), eyes = new THREE.Group(), SUIT = '#e8c53a', SKIN = '#d9a47c';
  for (const s of [-1, 1]) {
    body.box([0.17, 0.72, 0.2], '#2c5fa8', { at: [s * 0.11, 0.46, 0] }).box([0.18, 0.2, 0.34], '#e6e6ea', { at: [s * 0.12, 0.1, 0.05] }).box([0.185, 0.03, 0.2], RED, { at: [s * 0.12, 0.16, 0.06] });
    body.pipe([[s * 0.24, 1.36, 0], [s * 0.47, 1.42, 0.05], [s * 0.55, 1.72, -0.02]], 0.062, SUIT).ball(0.07, '#23262c', { at: [s * 0.56, 1.8, -0.02] });
    body.torus(0.062, 0.02, STEEL, { at: [s * 0.55, 1.7, -0.02], rot: [Math.PI / 2, 0, 0], ...M });
    for (let i = 0; i < 6; i++) body.torus(0.036, 0.011, STEEL, { at: [s * (0.58 + i * 0.03), 1.74 + i * 0.075, -0.04 - i * 0.022], rot: [0, i % 2 ? Math.PI / 2 : 0.2, 0], sides: 8, ...M });
    body.cyl(0.07, 0.07, 0.03, IRON, { at: [s * 0.76, 2.2, -0.19], rot: [Math.PI / 2, 0, 0], ...M });
  }
  body.box([0.46, 0.6, 0.27], SUIT, { at: [0, 1.1, 0], vary: 0.04 }).box([0.465, 0.1, 0.275], '#2c5fa8', { at: [0, 1.17, 0] }).box([0.02, 0.56, 0.28], '#23262c', { at: [0, 1.1, 0.002] }).box([0.12, 0.09, 0.01], '#ffffff', { at: [0.13, 1.3, 0.138] }).cyl(0.07, 0.07, 0.1, SKIN, { at: [0, 1.43, 0] });
  head.box([0.27, 0.3, 0.26], SKIN, { at: [0, 0.16, 0], vary: 0.03 }).box([0.05, 0.06, 0.05], '#c98f66', { at: [0, 0.17, 0.15] }).add(new THREE.SphereGeometry(0.175, 12, 6, 0, 6.29, 0, 1.6), '#2c5fa8', { at: [0, 0.26, 0], scale: [1, 1.05, 0.96] }).torus(0.165, 0.028, CREAM, { at: [0, 0.27, 0], rot: [Math.PI / 2, 0, 0], sides: 14 }).ball(0.055, CREAM, { at: [0, 0.48, 0] });
  // the gag: her stripy scarf, twice round, with a bow
  head.box([0.29, 0.095, 0.28], RED, { at: [0, 0.075, 0] }); for (let i = 0; i < 4; i++) head.box([0.035, 0.097, 0.284], CREAM, { at: [-0.105 + i * 0.07, 0.075, 0.001] }); for (const s of [-1, 1]) head.box([0.1, 0.08, 0.03], RED, { at: [0.17, 0.1 + s * 0.05, -0.02], rot: [0, 0.4, 0.5 * s] });
  const pupils = [], brows = []; for (const s of [-1, 1]) {
    head.box([0.075, 0.075, 0.012], '#ffffff', { at: [s * 0.065, 0.2, 0.132], vary: 0 });
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.038, 0.01), new THREE.MeshBasicMaterial({ color: '#1b1a22' })); p.position.set(s * 0.065, 0.2, 0.142); eyes.add(p); pupils.push(p);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.018, 0.02), new THREE.MeshStandardMaterial({ color: '#4a3022' })); b.position.set(s * 0.066, 0.258, 0.142); b.rotation.z = -s * 0.35; eyes.add(b); brows.push(b);
  }
  top.add(head.build(), eyes); top.position.y = 1.47; g.add(body.build(), top);
  return { g, top, pupils, brows };
}

/** Under the lab, and not on any plan of it. Built round the middle of its floor like the areas upstairs, but far bigger, and most of it left empty on purpose: `arena` is that floor. */
export function basement(x) {
  const b = new Bay(x, HALF, { bare: true, y: DEEP, back: FAR, top: HIGH }), { k, glass } = b, wall = FAR + 0.06, W = 2 * HALF;
  b.box = new THREE.Box3(new THREE.Vector3(x - 32, DEEP - 0.2, FAR - 0.3), new THREE.Vector3(x + 32, -0.12, 6));

  // the ground you come down through, with what has got lost in it
  k.box([64, -DEEP - HIGH - 0.2, 0.3], '#4a352b', { at: [0, (HIGH - DEEP - 0.1) / 2 + 0.05, NEAR - 0.15], vary: 0.03 });
  for (let i = 0; i < 150; i++) k.ball(rnd(0.05, 0.2), ['#5d463a', '#6d6a70', '#3a2920', '#7a6a5c'][i % 4], { at: [rnd(-26, 26), rnd(HIGH + 0.15, -DEEP - 0.25), NEAR], scale: [1.3, 0.8, 0.3], vary: 0.1 });
  for (let i = 0; i < 9; i++) { const u = -24 + i * 6, y = HIGH + 0.6 + (i % 3) * 0.5; k.cyl(0.03, 0.03, 0.4, CREAM, { at: [u, y, NEAR + 0.05], rot: [0, 0, 1.1 + i] }).ball(0.05, CREAM, { at: [u + 0.2, y + 0.1, NEAR + 0.05] }); }
  k.pipe([[-32, HIGH + 1.7, NEAR + 0.06], [32, HIGH + 1.62, NEAR + 0.06]], 0.05, '#7d858d', M).box([1.5, 0.3, 0.05], '#d9693a', { at: [1.4, HIGH + 0.7, NEAR + 0.03], rot: [0, 0, 0.35] }); // somebody's board

  // floor, walls, ceiling
  k.box([W + 0.4, 0.1, 14], '#2c2b31', { at: [0, -0.1, -0.7] });
  for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) k.box([W / 12 - 0.02, 0.06, 1.24], CONCRETE, { at: [-HALF + (i + 0.5) * W / 12, -0.03 + rnd(-0.004, 0.002), FAR + 0.63 + j * 1.26], vary: 0.06 });
  const bricks = (len, place) => { for (let r = 0; r < 13; r++) for (let s = -len / 2 + (r % 2 ? 0 : -0.3); s < len / 2; s += 0.62) { const a = Math.max(s, -len / 2), e = Math.min(s + 0.6, len / 2); if (e - a > 0.05) place((a + e) / 2, 0.14 + r * 0.285, e - a); } };
  k.box([W + 0.4, HIGH, 0.1], '#38333a', { at: [0, HIGH / 2, FAR - 0.06] }); bricks(W, (s, y, w) => k.box([w, 0.265, 0.1], '#7a4f45', { at: [s, y, FAR], vary: 0.13 }));
  for (const q of [-1, 1]) { k.box([0.1, HIGH, 10.6], '#38333a', { at: [q * (HALF + 0.08), HIGH / 2, FAR + 5.2] }); bricks(10, (s, y, w) => k.box([0.1, 0.265, w], '#7a4f45', { at: [q * HALF, y, FAR + 5 + s], vary: 0.13 })); }
  k.box([W + 0.4, 0.1, 10.2], '#2b2527', { at: [0, HIGH + 0.05, FAR + 5] }); for (let i = 0; i < 7; i++) k.box([W, 0.24, 0.2], DARK, { at: [0, HIGH - 0.1, FAR + 0.8 + i * 1.45], vary: 0.1 });
  for (const q of [-1, 1]) for (const z of [-5.2, -1.4]) k.box([0.36, HIGH, 0.36], '#5a5861', { at: [q * (HALF - 0.3), HIGH / 2, z], vary: 0.05 }).box([0.5, 0.16, 0.5], '#4c4a52', { at: [q * (HALF - 0.3), 0.08, z] });
  for (const [y, z, c] of [[HIGH - 0.35, FAR + 0.3, '#b36a3c'], [HIGH - 0.52, FAR + 0.24, '#7d858d']]) k.pipe([[-HALF, y, z], [HALF, y, z]], 0.055, c, M); k.pipe([[-3.55, HIGH - 0.35, FAR + 0.3], [-3.55, 0, FAR + 0.3]], 0.055, '#b36a3c', M).torus(0.13, 0.02, RED, { at: [-3.55, 1.5, FAR + 0.42], sides: 14, ...M });

  // the side of it that is cut away: only there for somebody who looks at it from the back wall
  { const q = new Kit(), z = 4.4; q.box([W + 0.4, HIGH, 0.1], '#38333a', { at: [0, HIGH / 2, z + 0.06] }).box([W + 0.4, 0.1, 2.4], '#2b2527', { at: [0, HIGH + 0.05, 3.4] }); bricks(W, (s, y, w) => q.box([w, 0.265, 0.1], '#7a4f45', { at: [s, y, z], vary: 0.13 }));
    for (const s of [-1, 1]) q.box([0.1, HIGH, 2.4], '#38333a', { at: [s * (HALF + 0.08), HIGH / 2, 3.4] }); q.pipe([[-HALF, 2.9, z - 0.14], [HALF, 2.9, z - 0.14]], 0.06, '#7d858d', M).pipe([[4.2, 2.9, z - 0.14], [4.2, 0, z - 0.14]], 0.06, '#7d858d', M);
    q.box([1.1, 1.9, 0.5], '#5a5861', { at: [-2.4, 0.95, z - 0.32] }).box([0.02, 1.8, 0.02], IRON, { at: [-2.4, 0.95, z - 0.58] }); for (const [u, s, y] of [[3, 0.7, 0], [3.8, 0.55, 0], [3.1, 0.5, 0.7], [-0.6, 0.6, 0]]) q.box([s, s, s], '#b28a58', { at: [u, y + s / 2, z - 0.5], rot: [0, u, 0] });
    b.behind = new THREE.Group(); b.behind.add(q.build({ cast: false })); b.behind.visible = false; b.group.add(b.behind); }

  // the way down, for people who use stairs
  b.put(F.stairs(1.2, 13, 0.25), -HALF + 0.7, 0, -0.9);

  // where she sits: the good sofa, its rug, a cable drum for a table
  const ox = -3.05, oz = -4.5, turn = 0.5; b.put(F.rug(3.4, 2.6, '#51304f', CREAM, TEAL), ox + 0.5, 0, oz + 0.7, turn); b.put(F.sofa(2.5, '#6e3b63', GOLD), ox, 0, oz, turn);
  k.cyl(0.45, 0.45, 0.05, PLANK, { at: [ox + 1.25, 0.46, oz + 1.25], sides: 20 }).cyl(0.16, 0.16, 0.4, WOOD, { at: [ox + 1.25, 0.25, oz + 1.25] }).cyl(0.45, 0.45, 0.05, PLANK, { at: [ox + 1.25, 0.04, oz + 1.25], sides: 20 }); F.cup(k, ox + 1.1, 0.485, oz + 1.15, RED); F.cup(k, ox + 1.4, 0.485, oz + 1.4, TEAL);
  k.box([0.34, 0.03, 0.34], '#d9b98a', { at: [ox + 1.32, 0.5, oz + 1.08], rot: [0, 0.5, 0] }); for (let i = 0; i < 3; i++) k.cyl(0.02, 0.09, 0.012, '#f2c14e', { at: [ox + 1.27 + i * 0.05, 0.522, oz + 1.04 + 0.06 * (i % 2)], sides: 3, rot: [0, i, 0] });
  const lx = ox - 1.55, lz = oz + 0.75; k.cyl(0.16, 0.14, 0.04, IRON, { at: [lx, 0.02, lz], ...M }).cyl(0.018, 0.018, 1.6, IRON, { at: [lx, 0.8, lz], ...M }).cyl(0.24, 0.13, 0.26, '#ffcf8a', { at: [lx, 1.68, lz], sides: 16, open: true, mat: 'glow' });

  // the arcade
  const deck = (i, u, z, r) => {
    const [name, c, draw] = GAMES[i], side = new THREE.Color(c).multiplyScalar(0.55).getStyle();
    b.put((q) => {
      q.box([0.76, 0.95, 0.72], INKY, { at: [0, 0.5, 0] }).box([0.76, 0.1, 0.42], '#2c2b36', { at: [0, 1.0, 0.32], rot: [0.16, 0, 0] }).box([0.7, 0.8, 0.4], INKY, { at: [0, 1.42, -0.14] }).box([0.76, 0.26, 0.56], INKY, { at: [0, 1.94, -0.02] });
      for (const s of [-1, 1]) q.box([0.05, 2.04, 0.62], side, { at: [s * 0.39, 1.05, -0.06] }).box([0.05, 0.4, 0.5], side, { at: [s * 0.39, 0.86, 0.26] }).box([0.012, 1.98, 0.012], c, { at: [s * 0.418, 1.05, 0.25], mat: 'glow' });
      q.cyl(0.014, 0.014, 0.12, STEEL, { at: [-0.2, 1.1, 0.36], ...M }).ball(0.036, RED, { at: [-0.2, 1.17, 0.36] }); for (let j = 0; j < 4; j++) q.cyl(0.024, 0.024, 0.025, [RED, GOLD, TEAL, PINK][j], { at: [0.05 + (j % 2) * 0.09, 1.065 - (j >> 1) * 0.012, 0.31 + (j >> 1) * 0.08] });
      q.box([0.22, 0.28, 0.02], '#3b3a46', { at: [0, 0.5, 0.362] }).box([0.03, 0.05, 0.02], c, { at: [-0.05, 0.54, 0.372], mat: 'glow' }).box([0.03, 0.05, 0.02], c, { at: [0.05, 0.54, 0.372], mat: 'glow' });
    }, u, 0, z, r);
    const at = (o, y, d, tip = 0) => { const p = new THREE.Group(); o.position.set(0, y, d); o.rotation.x = tip; p.add(o); return b.hang(p, u, 0, z, r); };
    at(picture(300, 90, 0.7, 0.2, (q, w, h) => { q.fillStyle = c; q.fillRect(0, 0, w, h); q.fillStyle = INKY; q.fillRect(6, 6, w - 12, h - 12); q.fillStyle = c; q.textAlign = 'center'; q.font = 'bold 38px "Arial Black",sans-serif'; q.fillText(name, w / 2, 59, w - 28); }, { glow: true }), 1.94, 0.266);
    const cv = document.createElement('canvas'); cv.width = 96; cv.height = 72; const q = cv.getContext('2d'), map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.magFilter = THREE.NearestFilter; map.generateMipmaps = false; map.minFilter = THREE.LinearFilter;
    at(new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.48), new THREE.MeshBasicMaterial({ map })), 1.42, 0.075, -0.12);
    let last = -1, flash = 0; b.ticks.push((t, dt) => { flash = Math.max(0, flash - dt); const f = Math.floor(t * 10); if (f === last) return; last = f; draw(q, t + i * 3); if (flash > 0) { px(q, INKY, 8, 26, 80, 20); word(q, flash > 1 ? 'PLAYER 1' : 'NO COINS', 40, c, 12); } map.needsUpdate = true; });
    b.item('arcade', name[0] + name.slice(1).toLowerCase(), [u, 1.05, z], Math.abs(Math.sin(r)) > 0.5 ? [0.8, 2.1, 0.85] : [0.85, 2.1, 0.8], () => { flash = 2; [523, 659, 784, 1047].forEach((n, j) => b.sound?.tone(n * (1 + i * 0.12), n * (1 + i * 0.12), 0.09, 0.05, 'square', j * 0.08)); return b.onPlay?.(i) ? false : undefined; });
  };
  deck(0, 3.5, FAR + 0.55, 0); deck(1, 4.5, FAR + 0.55, 0); deck(2, 5.5, FAR + 0.55, 0); deck(3, HALF - 0.6, -4.2, -Math.PI / 2); deck(4, HALF - 0.6, -3.15, -Math.PI / 2);
  b.put(F.stool(RED, 0.62), 4.45, 0, FAR + 1.45); b.put(F.stool(TEAL, 0.62), HALF - 1.55, 0, -4.1); k.cyl(0.16, 0.13, 0.3, '#d8cdb8', { at: [2.78, 0.15, FAR + 0.45] }); for (let i = 0; i < 9; i++) k.cyl(0.03, 0.03, 0.008, GOLD, { at: [2.7 + rnd(0, 0.16), 0.3 + rnd(0, 0.03), FAR + 0.38 + rnd(0, 0.14)], rot: [rnd(-0.6, 0.6), 0, rnd(-0.6, 0.6)], ...M });

  // the skier
  const gx = 0.15, gz = FAR + 0.27, he = skier(); b.hang(he.g, gx, 0, gz); let mmf = 9; he.look = 0; he.sees = 0; he.mmf = () => { mmf = 0; }; b.skier = he; // `look`: which way his head is turned, for a scene
  b.ticks.push((t, dt) => {
    mmf += dt; const w = Math.max(0, 1 - mmf / 1.5), up = w * Math.sin(mmf * 26); he.sees += (he.look - he.sees) * (1 - Math.exp(-5 * dt)); he.top.rotation.set(0.05 * Math.sin(t * 1.3) + 0.1 * w, he.sees + 0.22 * Math.sin(t * 0.55) * (he.look ? 0.3 : 1) + 0.3 * up, 0.05 * Math.sin(t * 0.8)); he.g.rotation.z = 0.025 * up; he.g.position.y = 0.02 * Math.abs(up);
    const blink = t % 3.7 < 0.13 ? 0.15 : 1, side = 0.018 * Math.sin(t * 0.55 + 0.6); he.pupils.forEach((p, i) => { p.position.x = (i ? 1 : -1) * 0.065 + side; p.scale.y = blink; }); he.brows.forEach((q, i) => { q.position.y = 0.258 + 0.02 * w; q.rotation.z = (i ? -1 : 1) * (0.35 + 0.3 * w); });
  });
  const sign = (w, h, u, y, z, r, paint) => { const p = picture(Math.round(w * 420), Math.round(h * 420), w, h, paint); p.rotation.z = r; return b.hang(p, u, y, z); };
  const line = (c, t, y, W2, s, q = INKY) => { c.fillStyle = q; c.textAlign = 'center'; c.font = `bold ${s}px ${HAND}`; c.fillText(t, W2 / 2, y, W2 - 24); };
  sign(1.3, 0.62, gx + 0.02, 2.72, wall + 0.05, -0.02, (c, w, h) => { c.fillStyle = '#f4e9cf'; c.fillRect(0, 0, w, h); line(c, 'DAY 12', 78, w, 70, '#b8372b'); line(c, 'still says skiing', 150, w, 52); line(c, 'is better', 212, w, 52); });
  sign(0.62, 0.42, gx - 1.38, 2.12, wall + 0.05, 0.05, (c, w, h) => { c.fillStyle = '#bfe3e0'; c.fillRect(0, 0, w, h); line(c, 'days since', 48, w, 36); line(c, 'he escaped:', 90, w, 36); line(c, '2', 154, w, 62, '#b8372b'); });
  for (let i = 0; i < 12; i++) k.box([i % 5 === 4 ? 0.36 : 0.02, i % 5 === 4 ? 0.02 : 0.2, 0.012], '#efe8dc', { at: [gx + 1.05 + (i % 5 === 4 ? 0.105 : (i % 5) * 0.07) + Math.floor(i / 5) * 0.42, 1.8, wall + 0.05], rot: [0, 0, i % 5 === 4 ? 0.4 : 0.04 * (i % 3 - 1)] });
  F.skisUp(k, gx - 1.35, FAR + 0.32, RED, 1.45); k.cyl(0.1, 0.07, 0.12, '#f4ecd9', { at: [gx + 0.62, 0.06, gz + 0.35] }).cyl(0.09, 0.09, 0.01, '#e3b95a', { at: [gx + 0.62, 0.12, gz + 0.35] }).cyl(0.035, 0.035, 0.3, '#8fe0dc', { at: [gx + 0.95, 0.15, gz + 0.2] }); // noodles, water
  { const c = new Kit(); c.box([0.5, 0.08, 0.36], '#e79aa9', { skin: 'cloth', soft: 0.03 }); b.cushion = b.hang(c.build(), gx - 0.02, 0.05, gz + 0.62, 0.2); b.cushion.userData.home = b.cushion.position.clone(); } // his cushion

  // where she works when nobody is supposed to know: a desk, a screen with a mountain on it, a stool
  const dx = 1.8, dz = -3.85; b.put(F.stool(ORANGE, 0.5), dx, 0, dz - 0.55);
  k.box([1.5, 0.05, 0.62], PLANK, { skin: 'wood', at: [dx, 0.735, dz] }); for (const s of [-1, 1]) for (const v of [-0.24, 0.24]) k.box([0.06, 0.71, 0.06], WOOD, { at: [dx + s * 0.68, 0.355, dz + v] });
  k.box([0.66, 0.44, 0.07], INKY, { at: [dx, 1.09, dz + 0.17] }).box([0.07, 0.14, 0.05], INKY, { at: [dx, 0.83, dz + 0.19] }).box([0.28, 0.015, 0.18], INKY, { at: [dx, 0.768, dz + 0.17] }).box([0.42, 0.018, 0.14], '#d8cdb8', { at: [dx, 0.769, dz - 0.14] }).box([0.4, 0.008, 0.12], '#8b8579', { at: [dx, 0.779, dz - 0.14] }); F.cup(k, dx - 0.55, 0.76, dz + 0.02, RED);
  { const cv = document.createElement('canvas'); cv.width = 96; cv.height = 64; const q = cv.getContext('2d'), map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.magFilter = THREE.NearestFilter; map.generateMipmaps = false; map.minFilter = THREE.LinearFilter; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.38), new THREE.MeshBasicMaterial({ map })); b.hang(m, dx, 1.09, dz + 0.133, Math.PI); let last = -1;
    b.ticks.push((t) => { const f = Math.floor(t * 6); if (f === last) return; last = f; px(q, '#08161a', 0, 0, 96, 64); q.strokeStyle = '#3fae9a'; q.lineWidth = 1; for (let i = 0; i < 5; i++) { q.beginPath(); q.moveTo(6 + i * 7, 58); q.lineTo(30 + i * 4, 30 + i * 4); q.lineTo(46, 12 + i * 8); q.lineTo(66 - i * 3, 34 + i * 4); q.lineTo(90 - i * 7, 58); q.stroke(); } const u = (t * 0.6) % 1; q.strokeStyle = `rgba(255,120,70,${1 - u})`; q.beginPath(); q.arc(46, 14, 2 + 16 * u, 0, 7); q.stroke(); px(q, '#ff7846', 45, 13, 3, 3); map.needsUpdate = true; }); }
  b.desk = new THREE.Vector3(dx + 0.52, 0.8, dz - 0.05); b.ninth = b.hang(ninth(), b.desk.x, b.desk.y, b.desk.z, 2.6); b.ninth.visible = false; b.eyelet = new THREE.Mesh(new THREE.SphereGeometry(0.007, 12, 8), new THREE.MeshBasicMaterial({ color: '#ff3b2a', toneMapped: false })); b.eyelet.position.set(0, 0.043, 0.015); b.eyelet.visible = false; b.ninth.add(b.eyelet); { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const q = cv.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,90,60,1)'); g.addColorStop(0.3, 'rgba(255,40,25,.45)'); g.addColorStop(1, 'rgba(255,30,20,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); b.eyelet.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); b.eyelet.add(b.eyelet.halo); } b.glowAt(dx, 1.15, dz - 0.35, 0x7fe0d0, 1.6, 2.4);

  // what basements are for: a washer, a shelf of things to deal with one day, boxes
  const ux = -5.95, uz = FAR + 0.5; k.box([0.7, 0.92, 0.66], '#dfe3e4', { at: [ux, 0.47, uz], vary: 0.02 }).torus(0.21, 0.035, STEEL, { at: [ux, 0.45, uz + 0.34], sides: 20, ...M }).box([0.62, 0.1, 0.02], '#b9c4c8', { at: [ux, 0.84, uz + 0.335] }).box([0.05, 0.03, 0.02], '#8fe08a', { at: [ux + 0.22, 0.84, uz + 0.345], mat: 'glow' });
  const drum = new Kit(); drum.cyl(0.19, 0.19, 0.02, '#31485a', { rot: [Math.PI / 2, 0, 0], sides: 20 }); for (const [i, c] of [PINK, CREAM, RED, '#23262c'].entries()) drum.ball(0.07, c, { at: [0.1 * Math.cos(i * 1.6), 0.1 * Math.sin(i * 1.6), 0.02], scale: [1.2, 0.8, 0.4] }); const tumble = b.hang(drum.build(), ux, 0.45, uz + 0.335); b.ticks.push((t) => { tumble.rotation.z = -t * 3.2; });
  b.put(F.shelves(1.5, 2.1, 5, (q, u, y, i, r) => { const s = (i * 5 + r * 3) % 4; if (s === 0) q.box([0.24, 0.19, 0.24], '#b28a58', { at: [u, y + 0.1, 0] }); else if (s === 1) F.jar(q, u, y, 0, [TEAL, RED, GOLD][r % 3], 0.18); else if (s === 2) F.helmet(q, u, y, 0, [ORANGE, '#2c6fc4'][r % 2]); }), -4.75, 0, FAR + 0.3);
  [[-2.1, FAR + 0.45, 0.6, 'XMAS'], [-2.75, FAR + 0.42, 0.5, 'EXES'], [-2.12, FAR + 0.42, 0.42, 'TAX?', 0.6], [7.0, -1.0, 0.6, 'MORE EXES']].forEach(([u, z, s, t, y = 0]) => { k.box([s, s, s], '#b28a58', { at: [u, y + s / 2, z], rot: [0, 0.12, 0], vary: 0.04 }).box([0.08, 0.012, s + 0.01], '#d9c08a', { at: [u, y + s, z], rot: [0, 0.12, 0] }); const p = sign(s * 0.8, s * 0.3, u, y + s * 0.5, z, 0, (c, w, h) => { c.fillStyle = '#b28a58'; c.fillRect(0, 0, w, h); line(c, t, h * 0.72, w, h * 0.62); }); p.rotation.y = 0.12; p.position.x += Math.sin(0.12) * (s / 2 + 0.006); p.position.z += Math.cos(0.12) * (s / 2 + 0.006); });

  // light: the sign, bulbs along the beams, a big lamp over the empty floor
  const neon = picture(760, 200, 2.6, 0.68, (c, w, h) => { c.fillStyle = '#2a1520'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.font = 'bold 82px "Arial Black",sans-serif'; c.shadowColor = '#ff5fa0'; c.shadowBlur = 26; c.lineWidth = 5; c.strokeStyle = '#ff8fbd'; for (let i = 0; i < 3; i++) c.strokeText('NOT A BASEMENT', w / 2, 128, w - 50); }, { glow: true }); b.hang(neon, 4.5, 2.78, wall + 0.06);
  b.fairy([[-7.4, 3.35, -4.4], [-3.7, 3.4, -4.4], [0, 3.4, -4.4], [3.7, 3.4, -4.4], [7.4, 3.35, -4.4]], 10);
  k.cyl(0.008, 0.008, 0.5, INKY, { at: [0.4, HIGH - 0.3, -1.6] }).cyl(0.42, 0.1, 0.24, TEAL, { at: [0.4, 3.1, -1.6], sides: 18, open: true }).ball(0.09, '#fff0cf', { at: [0.4, 3.05, -1.6], mat: 'glow' });
  b.scene.add(new THREE.HemisphereLight(0x9a93c4, 0x4a3440, 1.15));
  const big = b.lamp(0.4, 3.4, 0.6, 0, -3.6, 120, 0xffdfae, 1.15); big.distance = 16; big.shadow.camera.far = 16;
  b.glowAt(4.6, 1.9, FAR + 1.7, 0xff5fa8, 9, 6); b.glowAt(HALF - 1.7, 1.6, -3.6, 0x7a8cff, 5, 5); b.glowAt(lx + 0.2, 1.8, lz + 0.2, 0xffb45e, 7, 5.5); b.glowAt(gx, 2.6, gz + 1.5, 0xffe2b4, 6, 4.5); b.glowAt(0, HIGH + 1.2, NEAR + 1.6, 0xffc98a, 3, 5);

  b.fill = b.glowAt(0, 2.9, 1.4, 0xffd9a8, 5, 7); b.fill.userData.home = b.fill.position.clone();

  b.arena = new THREE.Box3(new THREE.Vector3(x - 4.2, DEEP, -3), new THREE.Vector3(x + 5, DEEP + HIGH, 2.2)); // the empty floor, for later
  b.item('skier', 'A skier', [gx, 1.1, gz], [1.6, 2.2, 0.6], () => { mmf = 0; [190, 235, 170, 215].forEach((f, i) => b.sound?.tone(f, f * 0.82, 0.16, 0.07, 'sawtooth', i * 0.2)); });
  b.item('lair', 'The good sofa', [ox, 0.5, oz], [2.2, 1.0, 1.9]); b.item('washer', 'Washing machine', [ux, 0.5, uz], [0.75, 1.0, 0.75]); b.item('neon', 'The sign', [4.5, 2.78, wall], [2.6, 0.7, 0.2]);
  b.item('stairs', 'Stairs', [-HALF + 0.7, 1.5, -2.5], [1.3, 3.0, 3.6]); b.item('exes', 'Boxes', [-2.4, 0.5, FAR + 0.45], [1.3, 1.05, 0.65]); b.item('space', 'All this floor', [0.4, 0.02, -1.6], [5.4, 0.06, 4.6]);
  b.spot = { x: ox + 0.12 * Math.sin(turn), y: 0.46, z: oz + 0.12 * Math.cos(turn), turn, stance: 'lounge' };
  return b.done();
}
