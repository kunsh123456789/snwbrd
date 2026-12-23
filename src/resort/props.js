import * as THREE from 'three';
import { Kit, aside, rnd } from './Kit.js';

const WOOD = '#7a5236', DARK = '#4c3527', PLANK = '#8f6340', SNOW = '#eef2f6', IRON = '#30363e', CREAM = '#e9dfc8', RED = '#a63d2f', TEAL = '#1f6a6d', CHAIR = '#c8281f', ORANGE = '#e8691f', BLUE = '#2c6fc4', GOLD = '#e9c04a';
const GEAR = ['#d9693a', '#1f6a6d', '#e9c04a', '#2c6fc4', '#c23f56', '#ece4d4', '#23262c', '#5b8f4e', '#7a5aa6'];
const part = (fn) => { const k = new Kit(); fn(k); return k; };
const legs = (k, x, z, h, c = IRON, t = 0.04) => { for (const [p, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.box([t, h, t], c, { at: [p * x, h / 2, q * z] }); return k; };

/**
 * What stands about the village and does not survive being ridden into. Each is a list of the bits it comes apart into, put together
 * as it stands: x to its left, z ahead. `r` is how far out it is solid (or `box`, half its width and depth), `h` how high; `slow` is
 * the share of her speed she keeps; `sound` is what it is made of; `snow` flies into flakes as well.
 */
export const PROPS = {
  /** A slatted garden chair with a tall fanned back. */
  chair: { r: 0.42, h: 1.2, slow: 0.95, sound: 'wood', parts: () => [
    part((k) => k.box([0.62, 0.06, 0.66], CHAIR, { at: [0, 0.4, 0], rot: [-0.14, 0, 0], vary: 0.05 })),
    ...[[-2, -1], [0], [1, 2]].map((l) => part((k) => l.forEach((i) => k.box([0.11, 0.86 - Math.abs(i) * 0.07, 0.04], CHAIR, { at: [i * 0.125, 0.8 - Math.abs(i) * 0.03, -0.42], rot: [-0.3, 0, -i * 0.04], vary: 0.06 })))),
    ...[-1, 1].map((t) => part((k) => k.box([0.13, 0.04, 0.78], CHAIR, { at: [t * 0.38, 0.62, 0.02] }).box([0.06, 0.6, 0.08], CHAIR, { at: [t * 0.36, 0.3, 0.32] }).box([0.06, 0.4, 0.08], CHAIR, { at: [t * 0.32, 0.2, -0.36] })))] },
  /** Red metal, for the patio. */
  seat: { r: 0.3, h: 1, slow: 0.97, sound: 'metal', parts: () => [part((k) => k.box([0.42, 0.05, 0.42], CHAIR, { at: [0, 0.47, 0] })), part((k) => k.box([0.42, 0.5, 0.04], CHAIR, { at: [0, 0.74, -0.2] })), part((k) => legs(k, 0.15, 0.15, 0.46, IRON, 0.035))] },
  table: { r: 0.55, h: 0.8, slow: 0.94, sound: 'metal', parts: () => [part((k) => k.cyl(0.55, 0.55, 0.05, CHAIR, { at: [0, 0.76, 0] })), part((k) => k.cyl(0.05, 0.05, 0.74, IRON, { at: [0, 0.38, 0] }).cyl(0.26, 0.22, 0.05, IRON, { at: [0, 0.03, 0] }))] },
  /** With a parasol, outside the café. */
  parasol: { r: 0.62, h: 2.9, slow: 0.92, sound: 'wood', snow: 8, parts: () => [part((k) => k.cyl(0.62, 0.62, 0.07, PLANK, { at: [0, 0.76, 0] })), part((k) => k.cyl(0.06, 0.06, 2.5, IRON, { at: [0, 1.25, 0] })), part((k) => k.add(new THREE.ConeGeometry(1.45, 0.5, 8), TEAL, { at: [0, 2.6, 0] }).add(new THREE.ConeGeometry(1.2, 0.34, 8), SNOW, { at: [0, 2.82, 0] }))] },
  stool: { r: 0.28, h: 1, slow: 0.97, sound: 'wood', parts: () => [part((k) => k.box([0.42, 0.07, 0.42], WOOD, { at: [0, 0.46, 0] })), part((k) => k.box([0.42, 0.55, 0.06], WOOD, { at: [0, 0.76, -0.2] })), part((k) => k.cyl(0.04, 0.04, 0.45, IRON, { at: [0, 0.22, 0] }).cyl(0.18, 0.16, 0.04, IRON, { at: [0, 0.02, 0] }))] },
  bench: { box: [0.95, 0.32], h: 1, slow: 0.9, sound: 'wood', snow: 6, parts: () => [part((k) => k.box([1.9, 0.09, 0.5], PLANK, { at: [0, 0.5, 0] })), part((k) => k.box([1.8, 0.08, 0.46], SNOW, { at: [0, 0.58, 0] })), part((k) => k.box([1.9, 0.24, 0.07], PLANK, { at: [0, 0.98, -0.25] })), part((k) => k.box([1.9, 0.2, 0.07], PLANK, { at: [0, 0.72, -0.25] })), ...[-0.8, 0.8].map((x) => part((k) => k.box([0.09, 0.5, 0.46], IRON, { at: [x, 0.25, 0] }).box([0.09, 0.6, 0.07], IRON, { at: [x, 0.78, -0.21] })))] },
  /** For lying on by the pool. */
  lounger: { box: [0.36, 0.95], h: 0.9, slow: 0.93, sound: 'wood', snow: 6, parts: () => [part((k) => k.box([0.66, 0.06, 1.3], '#8f8a7c', { at: [0, 0.42, 0.2] })), part((k) => k.box([0.66, 0.06, 0.8], '#8f8a7c', { at: [0, 0.68, -0.7], rot: [0.7, 0, 0] })), part((k) => k.box([0.6, 0.08, 1.2], SNOW, { at: [0, 0.5, 0.2], vary: 0.012 })), part((k) => legs(k, 0.28, 0.55, 0.42, IRON, 0.05))] },
  /** SLOW, on two legs. The words are put on in Village.js. */
  slow: { box: [0.5, 0.12], h: 2.1, slow: 0.96, sound: 'metal', words: 0, parts: () => [part((k) => k.box([0.86, 1.75, 0.09], ORANGE, { at: [0, 1.05, 0], vary: 0.01 })), ...[-0.45, 0.45].map((u) => part((k) => k.box([0.06, 2.1, 0.06], IRON, { at: [u, 1.0, 0] })))] },
  /** A black sign on a post. */
  sign: { r: 0.2, h: 2.4, slow: 0.95, sound: 'wood', words: 0, parts: () => [part((k) => k.box([1.6, 0.6, 0.07], DARK, { at: [0, 1.9, 0.06], vary: 0.02 })), part((k) => k.box([0.14, 1.2, 0.14], WOOD, { at: [0, 1.75, 0] }).box([0.24, 0.12, 0.24], SNOW, { at: [0, 2.4, 0] })), part((k) => k.box([0.14, 1.2, 0.14], WOOD, { at: [0, 0.58, 0] }))] },
  /** The board outside a shop with what there is today. */
  menu: { r: 0.36, h: 1.15, slow: 0.97, sound: 'wood', parts: () => [-1, 1].map((s) => part((k) => { k.box([0.66, 1.1, 0.05], WOOD, { at: [0, 0.56, s * 0.17], rot: [-s * 0.26, 0, 0] }).box([0.54, 0.84, 0.03], '#23262c', { at: [0, 0.6, s * 0.2], rot: [-s * 0.26, 0, 0] }); for (let i = 0; i < 4; i++) k.box([0.36 - (i % 2) * 0.1, 0.045, 0.02], i ? CREAM : GOLD, { at: [0, 0.86 - i * 0.16, s * (0.15 + i * 0.043)], rot: [-s * 0.26, 0, 0] }); })) },
  cone: { r: 0.18, h: 0.5, slow: 0.995, sound: 'soft', parts: () => [part((k) => k.add(new THREE.ConeGeometry(0.17, 0.52, 10), ORANGE, { at: [0, 0.28, 0] }).cyl(0.12, 0.095, 0.1, CREAM, { at: [0, 0.3, 0], sides: 10 }).box([0.38, 0.04, 0.38], ORANGE, { at: [0, 0.03, 0] }))] },
  /** A slalom gate: two whippy poles and the cloth between them. */
  gate: { box: [0.6, 0.08], h: 1.7, slow: 0.99, sound: 'soft', parts: () => [part((k) => k.box([1.1, 0.55, 0.02], RED, { at: [0, 1.25, 0] })), ...[-0.55, 0.55].map((x) => part((k) => k.cyl(0.03, 0.03, 1.7, RED, { at: [x, 0.85, 0], sides: 6 })))] },
  gateBlue: { box: [0.6, 0.08], h: 1.7, slow: 0.99, sound: 'soft', parts: () => [part((k) => k.box([1.1, 0.55, 0.02], BLUE, { at: [0, 1.25, 0] })), ...[-0.55, 0.55].map((x) => part((k) => k.cyl(0.03, 0.03, 1.7, BLUE, { at: [x, 0.85, 0], sides: 6 })))] },
  snowman: { r: 0.62, h: 2.2, slow: 0.93, sound: 'snow', snow: 46, parts: () => [
    part((k) => k.ball(0.62, SNOW, { at: [0, 0.5, 0], detail: 2, vary: 0.01 })), part((k) => k.ball(0.44, SNOW, { at: [0, 1.3, 0], detail: 2, vary: 0.01 })),
    part((k) => { k.ball(0.3, SNOW, { at: [0, 1.88, 0], detail: 2, vary: 0.01 }); for (const x of [-0.1, 0.1]) k.ball(0.035, '#16181c', { at: [x, 1.95, 0.28], detail: 0 }); }), part((k) => k.add(new THREE.ConeGeometry(0.05, 0.34, 6), '#e0762e', { at: [0, 1.88, 0.42], rot: [Math.PI / 2, 0, 0] })),
    part((k) => k.torus(0.27, 0.075, RED, { at: [0, 1.62, 0], rot: [Math.PI / 2, 0, 0] })), part((k) => k.cyl(0.27, 0.27, 0.05, IRON, { at: [0, 2.08, 0] }).cyl(0.18, 0.17, 0.3, IRON, { at: [0, 2.24, 0] })), ...[-1, 1].map((s) => part((k) => k.pipe([[s * 0.4, 1.4, 0], [s * 1.0, 1.78, 0.1]], 0.025, DARK)))] },
  crate: { box: [0.45, 0.45], h: 0.9, slow: 0.93, sound: 'wood', snow: 5, parts: () => [...[-1, 1].map((s) => part((k) => { for (const y of [0.16, 0.45, 0.74]) k.box([0.9, 0.24, 0.05], PLANK, { at: [0, y, s * 0.42], vary: 0.12 }); })), ...[-1, 1].map((s) => part((k) => { for (const y of [0.16, 0.45, 0.74]) k.box([0.05, 0.24, 0.8], PLANK, { at: [s * 0.42, y, 0], vary: 0.12 }); k.box([0.07, 0.9, 0.07], DARK, { at: [s * 0.45, 0.45, 0.45] }).box([0.07, 0.9, 0.07], DARK, { at: [s * 0.45, 0.45, -0.45] }); })), part((k) => k.box([0.92, 0.06, 0.92], PLANK, { at: [0, 0.88, 0], vary: 0.1 })), part((k) => k.box([0.86, 0.08, 0.86], SNOW, { at: [0, 0.95, 0] }))] },
  barrel: { r: 0.4, h: 1, slow: 0.92, sound: 'wood', snow: 4, parts: () => { const N = 10, all = [0, 1, 2, 3, 4].map((g) => part((k) => { for (const i of [g * 2, g * 2 + 1]) { const a = (i / N) * 6.283; k.box([0.24, 0.94, 0.05], '#6d4427', { at: [Math.sin(a) * 0.35, 0.47, Math.cos(a) * 0.35], rot: [0, a, 0], vary: 0.14 }); } })); for (const y of [0.2, 0.74]) all.push(part((k) => k.torus(0.385, 0.03, IRON, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }))); all.push(part((k) => k.cyl(0.35, 0.35, 0.1, SNOW, { at: [0, 0.95, 0] }))); return all; } },
  /** Straw in a sack, at the corners of things worth hitting. */
  bale: { box: [0.75, 0.4], h: 0.75, slow: 0.86, sound: 'soft', parts: () => [-0.5, 0, 0.5].map((x) => part((k) => k.box([0.49, 0.7, 0.74], '#d8b45a', { at: [x, 0.35, 0], vary: 0.09 }).box([0.06, 0.73, 0.77], '#a8782e', { at: [x, 0.35, 0] }))) },
  planter: { box: [0.6, 0.32], h: 1.1, slow: 0.92, sound: 'wood', snow: 4, parts: () => [part((k) => k.box([1.2, 0.5, 0.62], DARK, { at: [0, 0.25, 0], vary: 0.08 })), ...[-0.32, 0.32].map((x) => part((k) => k.shrub(x, 0.47, 0, 0.3, 0.86, '#2f5540', { white: true })))] },
  /** Boards and skis stood against a rail. */
  rack: { box: [1.45, 0.5], h: 1.5, slow: 0.86, sound: 'wood', parts: () => [
    part((k) => { for (const s of [-1, 1]) for (const t of [-1, 1]) k.pipe([[s * 1.4, 0, t * 0.5], [s * 1.4, 1.1, 0]], 0.045, IRON); k.pipe([[-1.4, 1.1, 0], [1.4, 1.1, 0]], 0.05, IRON); }),
    ...[0, 1, 2, 3, 4, 5].map((i) => part((k) => { const X = -1.15 + i * 0.46, t = i % 2 ? 1 : -1, tilt = rnd(-0.06, 0.06), col = GEAR[(i * 4 + 2) % 9], rot = [-t * 0.36, 0, tilt], z = t * 0.34;
      if (i === 3) for (const o of [-0.06, 0.06]) k.box([0.08, 1.72, 0.03], col, { at: [X + o, 0.85, z], rot }); else k.box([0.29, 1.5, 0.035], col, { at: [X, 0.75, z], rot, vary: 0.02 }).box([0.18, 0.3, 0.045], GEAR[(i + 5) % 9], { at: [X, 0.78, z], rot }).box([0.25, 0.08, 0.1], IRON, { at: [X, 0.5, z + t * 0.1], rot }).box([0.25, 0.08, 0.1], IRON, { at: [X, 1.02, z - t * 0.08], rot }); }))] },
  /** Presents outside the shops. */
  gifts: { r: 0.55, h: 0.9, slow: 0.95, sound: 'soft', parts: () => [[-0.25, 0.25, 0.1, 0.5, RED, GOLD], [0.3, 0.2, -0.12, 0.4, TEAL, CREAM], [0.0, 0.66, 0.05, 0.32, GOLD, RED], [0.22, 0.14, 0.34, 0.28, '#7a5aa6', CREAM]].map(([x, y, z, s, a, b]) => part((k) => k.box([s, s, s], a, { at: [x, y, z], vary: 0.02 }).box([s + 0.02, s + 0.02, 0.07], b, { at: [x, y, z] }).box([0.07, s + 0.02, s + 0.02], b, { at: [x, y, z] }))) },
  /** A length of the rope round the village. It leans with the ground (`rope`), and stops only those on foot. */
  fence: { box: [1.5, 0.06], h: 1.25, slow: 0.985, sound: 'wood', snow: 5, rope: true, parts: () => aside(() => [
    part((k) => k.box([0.14, 1.8, 0.14], WOOD, { at: [-1.5, 0.35, 0] }).box([0.18, 0.08, 0.18], SNOW, { at: [-1.5, 1.27, 0] })),
    ...[0.55, 1.0].map((h) => part((k) => k.pipe([[-1.5, h, 0], [-0.75, h - 0.1, 0], [0, h - 0.13, 0], [0.75, h - 0.1, 0], [1.5, h, 0]], 0.022, '#d8a24a', { sides: 4 })))]) },
  /** The shut gate over the old way out. */
  barrier: { box: [3.9, 0.08], h: 1.3, slow: 0.97, sound: 'wood', snow: 8, rope: true, parts: () => aside(() => [0, 1, 2, 3, 4].map((i) => part((k) => { for (const j of [0, 1]) for (const h of [0.55, 1.15]) k.box([0.8, 0.24, 0.1], j ? CREAM : RED, { at: [-3.6 + i * 1.6 + j * 0.8, h, 0], vary: 0.02 }); }))) },
};
