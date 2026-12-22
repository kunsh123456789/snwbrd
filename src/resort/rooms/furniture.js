import * as THREE from 'three';
import { rnd } from '../../lab/Kit.js';

/** Pieces for the rooms. Each takes a kit and builds itself round the origin, standing on the floor, its front to +z. */
export const WOOD = '#7a5236', DARK = '#4a3022', PLANK = '#966a45', PALE = '#c9a274', STONE = '#837a72', IRON = '#30363e', CREAM = '#e9dfc8', PLASTER = '#d6c7ab', RED = '#a63d2f', TEAL = '#1f6a6d', GOLD = '#c4933f', LEATHER = '#7d4a2e', LIT = '#ffc873', GREEN = '#3f6b45', STEEL = '#a9b1b8';
export const GEAR = ['#d9693a', '#1f6a6d', '#e9c04a', '#2c6fc4', '#c23f56', '#ece4d4', '#23262c', '#5b8f4e', '#7a5aa6'];
const M = { mat: 'metal' }, G = { mat: 'glow', vary: 0.02 };
const legs = (k, w, d, h, c = WOOD, t = 0.09) => { for (const s of [-1, 1]) for (const q of [-1, 1]) k.box([t, h, t], c, { at: [s * (w / 2 - t), h / 2, q * (d / 2 - t)] }); };

export const table = (w = 1.6, d = 0.8, c = PLANK, h = 0.76) => (k) => { const n = Math.round(d / 0.2); for (let i = 0; i < n; i++) k.box([w, 0.06, d / n - 0.01], c, { at: [0, h - 0.03, -d / 2 + (i + 0.5) * d / n], vary: 0.09 }); k.box([w - 0.2, 0.08, d - 0.2], DARK, { at: [0, h - 0.1, 0] }); legs(k, w, d, h - 0.06); };
export const round = (r = 0.45, c = PLANK, h = 0.74) => (k) => k.cyl(r, r, 0.05, c, { at: [0, h - 0.025, 0], sides: 18 }).cyl(0.05, 0.05, h - 0.05, IRON, { at: [0, h / 2, 0] }).cyl(r * 0.6, r * 0.5, 0.05, IRON, { at: [0, 0.025, 0], sides: 14 });
export const chair = (c = WOOD, seat = RED) => (k) => { legs(k, 0.44, 0.44, 0.44, c, 0.05); k.box([0.46, 0.05, 0.46], c, { at: [0, 0.45, 0] }).box([0.4, 0.05, 0.4], seat, { at: [0, 0.49, 0] }); for (const s of [-1, 1]) k.box([0.05, 0.52, 0.05], c, { at: [s * 0.19, 0.72, -0.2], rot: [-0.1, 0, 0] }); for (const y of [0.72, 0.9]) k.box([0.38, 0.1, 0.03], c, { at: [0, y, -0.205 - (y - 0.72) * 0.1] }); };
export const stool = (c = PLANK, h = 0.7) => (k) => { k.cyl(0.18, 0.18, 0.06, c, { at: [0, h, 0] }).torus(0.15, 0.014, IRON, { at: [0, h * 0.35, 0], rot: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; k.pipe([[Math.cos(a) * 0.12, h, Math.sin(a) * 0.12], [Math.cos(a) * 0.19, 0, Math.sin(a) * 0.19]], 0.018, IRON); } };
export const sofa = (w = 2, c = LEATHER, cushion = CREAM) => (k) => {
  k.box([w, 0.24, 0.85], c, { at: [0, 0.26, 0], vary: 0.03 }).box([w, 0.62, 0.22], c, { at: [0, 0.6, -0.36], rot: [-0.12, 0, 0], vary: 0.03 });
  const n = Math.max(1, Math.round(w / 0.8)), e = (w - 0.36) / n;
  for (let i = 0; i < n; i++) k.box([e - 0.03, 0.15, 0.66], c, { at: [-w / 2 + 0.18 + (i + 0.5) * e, 0.45, 0.06], vary: 0.06 }).box([e - 0.05, 0.4, 0.14], c, { at: [-w / 2 + 0.18 + (i + 0.5) * e, 0.7, -0.22], rot: [-0.16, 0, 0], vary: 0.06 });
  for (const s of [-1, 1]) k.box([0.2, 0.34, 0.88], c, { at: [s * (w / 2 - 0.08), 0.5, 0.01], vary: 0.03 }).cyl(0.11, 0.11, 0.88, c, { at: [s * (w / 2 - 0.08), 0.67, 0.01], rot: [Math.PI / 2, 0, 0], vary: 0.03 });
  legs(k, w, 0.8, 0.14, DARK, 0.08); if (cushion) k.box([0.36, 0.34, 0.12], cushion, { at: [-w / 2 + 0.42, 0.7, -0.08], rot: [-0.25, 0.2, 0.15], vary: 0.03 });
};
export const bench = (w = 1.6, c = PLANK) => (k) => { for (const z of [-0.1, 0.1]) k.box([w, 0.06, 0.18], c, { at: [0, 0.45, z], vary: 0.08 }); for (const s of [-1, 1]) k.box([0.08, 0.42, 0.34], DARK, { at: [s * (w / 2 - 0.15), 0.21, 0] }); };
export const rug = (w, d, a = RED, b = CREAM, c = TEAL) => (k) => { [[0, a], [0.12, b], [0.18, a], [0.42, c], [0.5, a]].forEach(([i, col], n) => { if (w > 2 * i + 0.1 && d > 2 * i + 0.1) k.box([w - 2 * i, 0.012, d - 2 * i], col, { at: [0, 0.006 + n * 0.004, 0], vary: 0.02 }); }); for (let x = -w / 2 + 1; x < w / 2 - 0.8; x += 0.9) k.box([0.34, 0.01, 0.34], b, { at: [x, 0.03, 0], rot: [0, 0.785, 0] }); };

/** A counter: panels in front, a thick top, and glass over a lit shelf if there is something to show. */
export const counter = (w, { c = WOOD, top = PLANK, glass = 0, d = 0.75, h = 1.0 } = {}) => (k) => {
  k.box([w, h - 0.06, d], c, { at: [0, (h - 0.06) / 2, 0], vary: 0.02 }).box([w + 0.12, 0.08, d + 0.14], top, { at: [0, h - 0.02, 0], vary: 0.04 }).box([w, 0.1, 0.04], DARK, { at: [0, 0.05, d / 2 + 0.01] });
  const n = Math.round(w / 0.7); for (let i = 0; i < n; i++) k.box([w / n - 0.12, h - 0.36, 0.03], c, { at: [-w / 2 + (i + 0.5) * w / n, h / 2 - 0.02, d / 2 + 0.015], vary: 0.12 });
  if (glass) { const x = -w / 2 + glass / 2 + 0.05; k.box([glass, 0.42, 0.02], '#dfeef2', { at: [x, h + 0.23, d / 2 - 0.02], mat: 'glass' }).box([glass, 0.02, d - 0.15], '#dfeef2', { at: [x, h + 0.44, 0.06], mat: 'glass' }).box([glass, 0.03, d - 0.1], CREAM, { at: [x, h + 0.035, 0.03] }).box([glass, 0.025, 0.03], LIT, { at: [x, h + 0.42, 0.02], ...G }); for (const s of [-1, 1]) k.box([0.03, 0.46, d - 0.12], STEEL, { at: [x + s * glass / 2, h + 0.23, 0.05], ...M }); }
};
/** Shelves against a wall. `fill(k, x, y, i, row)` is asked for something every `step` metres. */
export const shelves = (w, h, rows, fill, { c = WOOD, d = 0.36, step = 0.3, back = DARK, from = 0.12 } = {}) => (k) => {
  if (back) k.box([w, h, 0.04], back, { at: [0, h / 2, -d / 2], vary: 0.04 });
  for (const s of [-1, 1]) k.box([0.06, h, d], c, { at: [s * w / 2, h / 2, 0] });
  for (let r = 0; r <= rows; r++) k.box([w, 0.045, d], c, { at: [0, from + (h - from) * r / rows - 0.02, 0], vary: 0.06 });
  if (fill) for (let r = 0; r < rows; r++) { const n = Math.floor((w - 0.1) / step); for (let i = 0; i < n; i++) fill(k, (i + 0.5 - n / 2) * step, from + (h - from) * r / rows, i, r); }
};
export const lamp = (k, x, y, z, top, c = TEAL, r = 0.24) => { k.cyl(0.008, 0.008, top - y - 0.1, '#1c1c20', { at: [x, (top + y + 0.1) / 2, z] }).cyl(r, 0.06, 0.18, c, { at: [x, y + 0.06, z], sides: 16, open: true }).cyl(r - 0.012, 0.05, 0.17, '#fff0cf', { at: [x, y + 0.05, z], sides: 16, open: true, mat: 'glow' }).ball(0.06, '#ffe3ae', { at: [x, y, z], ...G }); };
/** A ring of candles hung on chains. */
export const chandelier = (k, x, y, z, top, r = 0.9) => { k.torus(r, 0.045, IRON, { at: [x, y, z], rot: [Math.PI / 2, 0, 0], sides: 24 }).box([2 * r, 0.05, 0.06], IRON, { at: [x, y, z] }).box([0.06, 0.05, 2 * r], IRON, { at: [x, y, z] }); for (let i = 0; i < 10; i++) { const a = i * 0.628; k.cyl(0.03, 0.03, 0.14, CREAM, { at: [x + r * Math.cos(a), y + 0.1, z + r * Math.sin(a)] }).ball(0.045, '#ffe3ae', { at: [x + r * Math.cos(a), y + 0.21, z + r * Math.sin(a)], scale: [1, 1.5, 1], ...G }); } for (let i = 0; i < 4; i++) k.pipe([[x + r * Math.cos(i * 1.571), y, z + r * Math.sin(i * 1.571)], [x, y + 0.9, z]], 0.012, IRON); k.cyl(0.02, 0.02, top - y - 0.9, IRON, { at: [x, (top + y + 0.9) / 2, z] }); };
export const plant = (h = 1.4) => (k) => { k.cyl(0.17, 0.23, 0.38, '#b5653c', { at: [0, 0.19, 0] }).cyl(0.03, 0.02, h * 0.5, DARK, { at: [0, 0.38 + h * 0.2, 0] }); for (let i = 0; i < 4; i++) k.add(new THREE.ConeGeometry(0.42 - i * 0.09, 0.5, 8), '#2f5540', { at: [0, 0.65 + i * h * 0.21, 0], rot: [0, i, 0], vary: 0.15 }); };
export const books = (k, x, y, i, r) => { if ((i * 7 + r * 3) % 11 === 0) return k.cyl(0.06, 0.07, 0.14, GEAR[(i + r) % 9], { at: [x, y + 0.07, 0] }); for (let j = 0; j < 4; j++) { const h = rnd(0.2, 0.28); k.box([0.055, h, 0.2], [RED, TEAL, GOLD, CREAM, DARK, GREEN][(i * 4 + j * 5 + r) % 6], { at: [x - 0.1 + j * 0.066, y + h / 2, 0.02], rot: [0, 0, j === 3 && i % 3 === 0 ? 0.14 : 0], vary: 0.12 }); } };

export const loaf = (k, x, y, z, long = 0.3, c = '#b87836') => { k.ball(0.09, c, { at: [x, y + 0.07, z], scale: [long / 0.18, 0.85, 1], detail: 2, vary: 0.08 }); for (const t of [-0.25, 0, 0.25]) k.box([0.02, 0.012, 0.11], '#e8c48a', { at: [x + t * long, y + 0.145, z], rot: [0, 0.5, 0] }); };
export const bun = (k, x, y, z, i = 0) => (i % 3 === 2 ? k.torus(0.05, 0.028, '#c78a45', { at: [x, y + 0.03, z], rot: [Math.PI / 2, 0, 0], sides: 10 }) : k.ball(0.06, ['#c78a45', '#e3c07f'][i % 2], { at: [x, y + 0.035, z], scale: [1, 0.7, 1], vary: 0.08 }).ball(0.022, i % 2 ? RED : '#fff3dc', { at: [x, y + 0.075, z], detail: 0 }));
export const cup = (k, x, y, z, c = CREAM) => k.cyl(0.042, 0.032, 0.075, c, { at: [x, y + 0.04, z], sides: 10 }).cyl(0.036, 0.036, 0.005, '#5a3623', { at: [x, y + 0.076, z], sides: 10 }).torus(0.022, 0.007, c, { at: [x + 0.05, y + 0.04, z] }).cyl(0.07, 0.06, 0.01, c, { at: [x, y + 0.005, z], sides: 12 });
export const wheel = (k, x, y, z, r = 0.16, c = '#e3b04b', cut = false) => { k.add(new THREE.CylinderGeometry(r, r, r * 0.62, 16, 1, false, 0, cut ? 5 : Math.PI * 2), c, { at: [x, y + r * 0.31, z], vary: 0.04 }); if (cut) k.box([r, r * 0.6, 0.01], '#f3d98a', { at: [x + r * 0.5 * Math.sin(0), y + r * 0.31, z + r * 0.5], rot: [0, Math.PI / 2, 0] }).box([r, r * 0.6, 0.01], '#f3d98a', { at: [x + 0.5 * r * Math.sin(5), y + r * 0.31, z + 0.5 * r * Math.cos(5)], rot: [0, 5 - Math.PI / 2, 0] }); };
export const jar = (k, x, y, z, c, h = 0.2) => k.cyl(0.06, 0.06, h, c, { at: [x, y + h / 2, z], sides: 10, mat: 'metal' }).cyl(0.063, 0.063, 0.025, DARK, { at: [x, y + h + 0.01, z], sides: 10 });
export const helmet = (k, x, y, z, c) => k.add(new THREE.SphereGeometry(0.13, 12, 7, 0, 6.29, 0, 1.75), c, { at: [x, y + 0.03, z], scale: [0.92, 1, 1.12], mat: 'metal', vary: 0.03 }).box([0.21, 0.075, 0.05], '#23262c', { at: [x, y + 0.09, z + 0.12], mat: 'metal' });
export const boot = (k, x, y, z, c) => { for (const s of [-1, 1]) k.box([0.1, 0.07, 0.27], '#23262c', { at: [x + s * 0.07, y + 0.035, z + 0.03] }).box([0.1, 0.09, 0.25], c, { at: [x + s * 0.07, y + 0.11, z + 0.03] }).box([0.1, 0.2, 0.14], c, { at: [x + s * 0.07, y + 0.24, z - 0.03], rot: [0.08, 0, 0] }).box([0.105, 0.025, 0.15], '#ece4d4', { at: [x + s * 0.07, y + 0.22, z - 0.02] }); };
/** A board standing against the wall behind it. */
export const boardUp = (k, x, z, c, d, h = 1.5, y = 0.06, lean = -0.1) => { const at = (u, o = 0) => [x, y + u * Math.cos(lean) + 0, z + u * Math.sin(lean) + 0.0 + o]; k.box([0.29, h - 0.29, 0.03], c, { at: at(h / 2), rot: [lean, 0, 0], vary: 0.02 }); for (const u of [0.145, h - 0.145]) k.cyl(0.145, 0.145, 0.03, c, { at: at(u), rot: [Math.PI / 2 + lean, 0, 0], sides: 14, vary: 0.02 }); k.box([0.292, h * 0.16, 0.034], d, { at: at(h * 0.42), rot: [lean, 0, 0], vary: 0.02 }).cyl(0.08, 0.08, 0.036, d, { at: at(h * 0.72), rot: [Math.PI / 2 + lean, 0, 0], sides: 14 }); };
export const skisUp = (k, x, z, c, h = 1.7) => { for (const s of [-0.055, 0.055]) k.box([0.085, h, 0.025], c, { at: [x + s, h / 2 + 0.05, z - h * 0.05], rot: [-0.1, 0, 0], vary: 0.03 }).box([0.085, 0.14, 0.025], c, { at: [x + s, h + 0.1, z - h * 0.1 + 0.03], rot: [0.35, 0, 0] }).box([0.075, 0.3, 0.05], '#23262c', { at: [x + s, h * 0.45, z - h * 0.045 + 0.03], rot: [-0.1, 0, 0] }); };
/** A rail of jackets. */
export const rail = (w = 1.8, from = 0) => (k) => {
  for (const s of [-1, 1]) k.pipe([[s * w / 2, 0, -0.25], [s * w / 2, 0.1, 0], [s * w / 2, 0.1, 0], [s * w / 2, 0, 0.25]], 0.02, IRON).pipe([[s * w / 2, 0.08, 0], [s * w / 2, 1.55, 0]], 0.022, IRON);
  k.pipe([[-w / 2, 1.55, 0], [w / 2, 1.55, 0]], 0.022, IRON);
  for (let i = 0, n = Math.floor(w / 0.15); i < n; i++) { const x = -w / 2 + 0.12 + i * (w - 0.2) / n, c = GEAR[(i * 2 + from) % 9]; k.box([0.1, 0.62, 0.42], c, { at: [x, 1.1, 0], vary: 0.06 }).box([0.09, 0.52, 0.12], c, { at: [x, 1.1, 0.26], rot: [0.12, 0, 0] }).box([0.09, 0.52, 0.12], c, { at: [x, 1.1, -0.26], rot: [-0.12, 0, 0] }).box([0.09, 0.1, 0.2], c, { at: [x, 1.45, 0] }).box([0.105, 0.1, 0.43], GEAR[(i * 2 + from + 5) % 9], { at: [x, 1.24, 0] }); }
};
/** A set of clothes on a stand: jacket, trousers, goggles and hat. */
export const outfit = (a, b, c) => (k) => { k.cyl(0.24, 0.24, 0.04, IRON, { at: [0, 0.02, 0], sides: 16 }).cyl(0.02, 0.02, 1.7, IRON, { at: [0, 0.85, -0.02] }); for (const s of [-1, 1]) k.box([0.17, 0.78, 0.2], b, { at: [s * 0.1, 0.5, 0], vary: 0.05 }).box([0.13, 0.6, 0.16], a, { at: [s * 0.29, 1.12, 0], rot: [0, 0, s * 0.14], vary: 0.05 }); k.box([0.46, 0.64, 0.27], a, { at: [0, 1.17, 0], vary: 0.05 }).box([0.47, 0.13, 0.28], c, { at: [0, 1.26, 0] }).box([0.24, 0.1, 0.22], a, { at: [0, 1.52, 0] }).ball(0.13, CREAM, { at: [0, 1.7, 0] }).cyl(0.14, 0.12, 0.13, c, { at: [0, 1.79, 0] }).ball(0.05, CREAM, { at: [0, 1.89, 0] }).box([0.24, 0.08, 0.05], '#23262c', { at: [0, 1.71, 0.11], mat: 'metal' }); };
export const stairs = (w = 1.4, n = 9, rise = 0.19) => (k) => { for (let i = 0; i < n; i++) k.box([w, 0.07, 0.32], PLANK, { at: [0, (i + 1) * rise, -i * 0.28], vary: 0.07 }).box([w, rise, 0.04], DARK, { at: [0, (i + 0.5) * rise, 0.14 - i * 0.28] }); const L = n * 0.28, H = n * rise, a = Math.atan2(rise, 0.28); for (const s of [-1, 1]) { k.box([0.08, 0.34, Math.hypot(L, H)], WOOD, { at: [s * w / 2, H / 2 + 0.02, 0.1 - L / 2], rot: [a, 0, 0] }).box([0.07, 0.07, Math.hypot(L, H)], WOOD, { at: [s * w / 2, H / 2 + 0.98, 0.1 - L / 2], rot: [a, 0, 0] }); for (let i = 0; i < n; i++) k.box([0.035, 0.85, 0.035], IRON, { at: [s * w / 2, (i + 1) * rise + 0.45, -i * 0.28] }); k.box([0.12, 1.25, 0.12], WOOD, { at: [s * w / 2, 0.62, 0.2] }); } };
/** A rope on two posts across something you may not pass. */
export const rope = (w = 1.3) => (k) => { for (const s of [-1, 1]) k.cyl(0.13, 0.11, 0.04, GOLD, { at: [s * w / 2, 0.02, 0], ...M }).cyl(0.022, 0.022, 0.9, GOLD, { at: [s * w / 2, 0.47, 0], ...M }).ball(0.045, GOLD, { at: [s * w / 2, 0.95, 0], ...M }); k.pipe([-2, -1, 0, 1, 2].map((i) => [i * w / 4, 0.86 - 0.05 * (4 - i * i), 0]), 0.025, RED); };
/** A stone fireplace with a chimney going up to `top`. Its fire is drawn by the room. */
export const hearth = (w, top) => (k) => {
  const tint = ['#8d8276', '#756d68', '#9a8d7c', '#6b6663'], lay = (x0, x1, y0, y1, z) => { for (let y = y0; y < y1 - 0.05; y += 0.27) for (let x = x0 - rnd(0, 0.2); x < x1;) { const s = rnd(0.3, 0.58), a = Math.max(x, x0), b = Math.min(x + s, x1); if (b - a > 0.06) k.box([b - a - 0.02, 0.25, 0.12], tint[Math.floor(rnd(0, 4))], { at: [(a + b) / 2, y + 0.135, z + rnd(0, 0.05)], vary: 0.08 }); x += s; } };
  const o = w * 0.27; k.box([w, 1.6, 0.6], STONE, { at: [0, 0.8, -0.35] }).box([w * 0.72, top - 1.6, 0.5], STONE, { at: [0, (top + 1.6) / 2, -0.4] });
  for (const s of [-1, 1]) k.box([w / 2 - o, 1.6, 0.42], STONE, { at: [s * (w / 2 + o) / 2, 0.8, 0.12] }); k.box([w, 0.5, 0.42], STONE, { at: [0, 1.35, 0.12] });
  lay(-w / 2, -o, 0, 1.6, 0.34); lay(o, w / 2, 0, 1.6, 0.34); lay(-o, o, 1.1, 1.6, 0.34); lay(-w * 0.36, w * 0.36, 1.78, top, -0.12);
  k.box([w + 0.4, 0.17, 0.72], WOOD, { at: [0, 1.69, 0.15], vary: 0.08 }).box([w + 0.4, 0.12, 0.8], '#6b6663', { at: [0, 0.06, 0.7], vary: 0.08 }).box([2 * o, 1.1, 0.03], '#1a1412', { at: [0, 0.55, -0.03], vary: 0 });
  for (const [x, r] of [[-0.16, 0.3], [0.16, -0.25], [0, 0.05]]) k.cyl(0.075, 0.075, o * 1.3, '#3b2a20', { at: [x * 0.3, 0.22 + (x ? 0 : 0.13), 0.16], rot: [r * 0.3, r, Math.PI / 2], sides: 8 });
};
/** A round iron stove with its pipe. */
export const stove = (top) => (k) => { k.cyl(0.3, 0.27, 0.72, IRON, { at: [0, 0.54, 0], sides: 14, vary: 0.04 }).cyl(0.34, 0.34, 0.06, IRON, { at: [0, 0.92, 0], sides: 14 }).cyl(0.09, 0.09, top - 0.95, IRON, { at: [0, (top + 0.95) / 2, -0.05] }).box([0.28, 0.24, 0.03], '#ff9a3d', { at: [0, 0.52, 0.28], ...G }); for (let i = 0; i < 4; i++) { k.box([0.025, 0.26, 0.03], '#1c1f24', { at: [-0.1 + i * 0.066, 0.52, 0.3] }); const a = i * 1.571 + 0.785; k.box([0.05, 0.2, 0.05], IRON, { at: [Math.cos(a) * 0.2, 0.1, Math.sin(a) * 0.2] }); } };
export const espresso = (k, x, y, z) => { k.box([0.8, 0.42, 0.44], '#b8432f', { at: [x, y + 0.26, z], ...M }).box([0.82, 0.05, 0.46], STEEL, { at: [x, y + 0.49, z], ...M }).box([0.78, 0.06, 0.4], STEEL, { at: [x, y + 0.03, z - 0.04], ...M }); for (const s of [-1, 1]) k.cyl(0.05, 0.05, 0.1, STEEL, { at: [x + s * 0.2, y + 0.2, z - 0.24], ...M }).box([0.03, 0.03, 0.2], '#23262c', { at: [x + s * 0.2, y + 0.16, z - 0.36] }).pipe([[x + s * 0.37, y + 0.36, z - 0.22], [x + s * 0.4, y + 0.12, z - 0.28]], 0.01, STEEL, M); for (let i = 0; i < 8; i++) k.cyl(0.036, 0.03, 0.06, CREAM, { at: [x - 0.3 + (i % 4) * 0.2, y + 0.55, z - 0.1 + Math.floor(i / 4) * 0.2], sides: 10 }); };
export const suitcase = (c, w = 0.6, h = 0.42) => (k) => { k.box([w, h, 0.2], c, { at: [0, h / 2 + 0.02, 0], vary: 0.03 }).box([0.16, 0.04, 0.04], DARK, { at: [0, h + 0.05, 0] }); for (const s of [-1, 1]) k.box([0.05, h + 0.01, 0.21], DARK, { at: [s * w * 0.3, h / 2 + 0.02, 0] }); };
export const bunk = (k) => { for (const y of [0.4, 1.45]) k.box([0.95, 0.1, 2], WOOD, { at: [0, y, 0] }).box([0.88, 0.14, 1.92], CREAM, { at: [0, y + 0.12, 0], vary: 0.02 }).box([0.9, 0.1, 1.25], RED, { at: [0, y + 0.19, 0.33], vary: 0.03 }).box([0.6, 0.12, 0.32], '#ffffff', { at: [0, y + 0.23, -0.72], vary: 0.02 }); for (const s of [-1, 1]) for (const q of [-1, 1]) k.box([0.09, 1.95, 0.09], WOOD, { at: [s * 0.47, 0.97, q * 0.98] }); for (let i = 0; i < 4; i++) k.box([0.04, 0.04, 0.4], WOOD, { at: [0.5, 0.5 + i * 0.28, 0.7] }); };

/** A row of `n` steel lockers; number `open` (from the left) stands open, with a jacket, a shelf of hats and boots in it. */
export const lockers = (n = 5, open = 2) => (k) => {
  const w = 0.62, h = 1.95, d = 0.5, STEELY = ['#2c5560', '#305c68'];
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * w, c = STEELY[i % 2], mine = i === open - 1;
    k.box([w - 0.02, h, 0.03], '#1d3a42', { at: [x, h / 2 + 0.08, -d / 2 + 0.02] }); for (const s of [-1, 1]) k.box([0.025, h, d], c, { at: [x + s * (w / 2 - 0.015), h / 2 + 0.08, 0], vary: 0.03 });
    for (const y of [0.09, h + 0.08]) k.box([w - 0.01, 0.03, d], c, { at: [x, y, 0], vary: 0.03 });
    if (!mine) {
      k.box([w - 0.06, h - 0.06, 0.03], c, { at: [x, h / 2 + 0.08, d / 2 - 0.02], vary: 0.03 }); for (let j = 0; j < 4; j++) k.box([w * 0.5, 0.018, 0.012], '#1d3a42', { at: [x, 1.72 + j * 0.05, d / 2] });
      k.box([0.035, 0.13, 0.03], '#c9ccd0', { at: [x + w * 0.33, 1.05, d / 2 + 0.01] }).box([0.12, 0.07, 0.01], '#f4ecd9', { at: [x, 1.56, d / 2] });
      continue;
    }
    k.box([0.03, h - 0.06, w - 0.06], c, { at: [x + w / 2 + 0.02, h / 2 + 0.08, d / 2 + w / 2 - 0.05], vary: 0.03 }).box([0.012, 0.3, 0.22], '#e2648f', { at: [x + w / 2, 1.5, d / 2 + w / 2 - 0.05] }).box([0.012, 0.16, 0.16], '#f4ecd9', { at: [x + w / 2 - 0.002, 1.2, d / 2 + w / 2 + 0.02], rot: [0.12, 0, 0] });
    k.box([w - 0.06, 0.025, d - 0.04], '#1d3a42', { at: [x, 1.66, 0] }).ball(0.11, '#b3202c', { at: [x - 0.13, 1.76, 0.02], scale: [1, 0.85, 1] }).ball(0.035, '#f1ece2', { at: [x - 0.13, 1.87, 0.02] }).ball(0.11, '#e6bf4b', { at: [x + 0.13, 1.75, 0.02], scale: [1, 0.75, 1] });
    k.pipe([[x - w / 2 + 0.03, 1.58, 0], [x + w / 2 - 0.03, 1.58, 0]], 0.012, '#c9ccd0'); [['#17171c', -0.14], ['#a585d6', 0], ['#e8e6e2', 0.14]].forEach(([q, u]) => k.box([0.1, 0.72, 0.34], q, { at: [x + u, 1.18, 0], vary: 0.05 }).box([0.06, 0.6, 0.08], q, { at: [x + u, 1.1, 0.2], vary: 0.05 }));
    for (const s of [-1, 1]) k.box([0.1, 0.22, 0.26], '#23232a', { at: [x + s * 0.1, 0.22, 0.02] }).box([0.1, 0.07, 0.34], '#33302f', { at: [x + s * 0.1, 0.14, 0.05] });
  }
};
