import * as THREE from 'three';
import { picture, rnd } from '../../lab/Kit.js';
import * as F from './furniture.js';

const { WOOD, DARK, PLANK, PALE, IRON, CREAM, RED, TEAL, GOLD, LEATHER, LIT, GREEN, STEEL, GEAR } = F, H = Math.PI / 2, M = { mat: 'metal' };
/** A blackboard with prices nobody can quite read. */
const slate = (title, w, h, seed = 1) => picture(Math.round(w * 300), Math.round(h * 300), w, h, (c, W, Hh) => {
  c.fillStyle = '#26302f'; c.fillRect(0, 0, W, Hh); c.strokeStyle = '#7a5236'; c.lineWidth = 18; c.strokeRect(0, 0, W, Hh); c.fillStyle = c.strokeStyle = '#f0e9d8'; c.textAlign = 'center'; c.font = `bold ${Hh * 0.13}px "Trebuchet MS", sans-serif`; c.fillText(title, W / 2, Hh * 0.2);
  c.lineWidth = 4; let s = seed * 31 + 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 6; i++) { const y = Hh * (0.34 + i * 0.1); c.beginPath(); c.moveTo(W * 0.12, y); for (let x = W * 0.12; x < W * (0.45 + 0.2 * r()); x += 9) c.lineTo(x, y - 9 * r()); c.stroke(); c.beginPath(); for (let x = W * 0.78; x < W * 0.88; x += 8) c.lineTo(x, y - 11 * r()); c.stroke(); }
});
const set = (r, x, z, n, turn = 0, c = WOOD, seat = RED, R = 0.45) => { r.put(F.round(R), x, z, 0, R + 0.02); for (let i = 0; i < n; i++) { const a = turn + (i / n) * 6.283; r.put(F.chair(c, seat), x + Math.sin(a) * (R + 0.32), z + Math.cos(a) * (R + 0.32), a + Math.PI, 0.24); } };

/** Every place with a sign has a room behind its door. Sizes in metres; x to the right as you see the building from the street, so to your left as you walk in. */
export const PLANS = {
  lodge: { name: 'The Lodge', enter: 'Go into the lodge', w: 16, d: 14, h: 3, vault: 4.4, make(r) {
    const { k, d } = r, back = -d / 2;
    r.put(F.hearth(3.4, 6.6), 0, back + 0.7, 0, [1.9, 1.15, 3]); r.fire(0, 0.24, back + 0.95, 1.7, 26);
    r.put(F.rug(5.4, 3.8), 0, -2.9);
    r.put(F.sofa(2.6), 0, -0.9, Math.PI, [1.3, 0.46, 0.95]); r.put(F.sofa(1.05, LEATHER, RED), -2.2, -3.2, H - 0.25, [0.55, 0.46, 0.95]); r.put(F.sofa(1.05, LEATHER, TEAL), 2.2, -3.2, -H + 0.25, [0.55, 0.46, 0.95]);
    r.put(F.table(1.5, 0.8, PALE, 0.42), 0, -2.6, 0, [0.75, 0.4, 0.45]); k.box([0.3, 0.04, 0.2], TEAL, { at: [0.3, 0.44, -2.6], rot: [0, 0.4, 0] }); F.cup(k, -0.3, 0.42, -2.5); F.cup(k, -0.1, 0.42, -2.8, RED);
    for (const z of [0.2, 4.0]) { // long tables down the right
      r.put(F.table(2.6, 0.95), 5.4, z, 0, [1.3, 0.48, 0.8]); for (const s of [-1, 1]) r.put(F.bench(2.4), 5.4, z + s * 0.85, 0, [1.2, 0.18, 0.5]);
      for (let i = 0; i < 4; i++) F.cup(k, 4.5 + i * 0.6, 0.76, z + (i % 2 ? 0.25 : -0.25), GEAR[(i * 2 + 1) % 9]); k.cyl(0.05, 0.07, 0.2, IRON, { at: [5.4, 0.86, z] }).ball(0.04, '#ffe3ae', { at: [5.4, 1.0, z], mat: 'glow' });
    }
    r.put(F.stairs(1.7, 14, 0.2), -6.9, back + 4.3, 0, null); r.walls.boxes.push({ x: -6.9, z: back + 2.3, hw: 0.95, hd: 2.4, h: 3.5, rot: 0 }); r.put(F.rope(1.5), -6.9, back + 5.0, 0, [0.85, 0.1, 1]);
    k.box([2.2, 0.16, 1.2], PLANK, { at: [-6.9, 2.95, back + 0.3] });
    r.put(F.shelves(2.6, 2.1, 5, F.books), -7.78, 0.9, H, [1.35, 0.2, 2.1]); r.put(F.sofa(1.05, GREEN, CREAM), -6.4, 3.0, H + 0.5, [0.55, 0.46, 0.95]); r.put(F.round(0.3, WOOD, 0.55), -6.9, 4.1, 0, 0.32); F.cup(k, -6.9, 0.55, 4.1);
    r.put(F.lockers(5, 3), 5.3, back + 0.32, 0, [1.65, 0.34, 2]); r.locker = [5.3, back + 1.35]; r.put(F.rug(2.6, 1.5), 5.3, back + 1.5); r.lights.push([5.3, 2.7, back + 2.6, 9]);
    r.put(F.plant(2), 2.9, back + 0.7, 0, 0.35); r.put(F.plant(1.8), -7.3, 6.2, 0, 0.35); r.put(F.plant(1.8), 7.2, 6.2, 0, 0.35);
    for (const s of [-1, 1]) { k.box([0.1, 1.9, 0.03], s > 0 ? RED : TEAL, { at: [s * 0.35, 3.2, back + 0.62], rot: [0, 0, s * 0.62] }); } // old skis over the mantel
    for (const z of [-3, 2.2]) { F.chandelier(k, 0, 4.1, z, 7, 1); r.lights.push([0, 3.9, z, 22]); } r.lights.push([5.2, 2.6, 0.2, 13]);
    for (const [x, z] of [[-7.7, -1.2], [7.7, -5.2], [7.7, -1.7], [7.7, 2.1]]) k.box([0.12, 0.3, 0.16], LIT, { at: [x, 2.2, z], mat: 'glow' }).box([0.16, 0.06, 0.22], IRON, { at: [x, 2.02, z] });
    r.art(1, -3.45, 2.0, 1.6, 1.05, 1); r.art(1, 0.2, 2.0, 1.6, 1.05, 2); r.art(0, -4.2, 2.1, 1.9, 1.2, 4);
  } },

  HOTEL: { name: 'The hotel', enter: 'Go into the hotel', w: 12, d: 9, h: 3.3, windows: [[-3.6, 2.4], [3.6, 2.4]], low: DARK, wall: '#a9604a', make(r) {
    const { k } = r, b = -4.5;
    r.put(F.rug(3, 6.4), 0, 0.6); r.put(F.counter(4, { c: DARK, top: GOLD }), 0, b + 1.75, 0, [2.1, 0.45, 1.05]);
    k.add(new THREE.SphereGeometry(0.06, 10, 5, 0, 6.29, 0, 1.6), GOLD, { at: [0.6, 1.02, b + 1.95], ...M }).box([0.42, 0.05, 0.3], CREAM, { at: [-0.6, 1.04, b + 1.8] }).box([0.3, 0.3, 0.04], IRON, { at: [1.4, 1.25, b + 1.65], rot: [-0.2, 0.2, 0] });
    r.put(F.shelves(3.2, 2.5, 6, (q, x, y, i) => { if (i % 3) q.box([0.05, 0.11, 0.02], GOLD, { at: [x, y + 0.17, 0.02], ...M }); else q.box([0.16, 0.11, 0.01], CREAM, { at: [x, y + 0.08, 0.04], rot: [-0.3, 0, 0.1] }); }, { d: 0.24, step: 0.31, from: 1.0 }), 0, b + 0.14, 0, [1.6, 0.14, 2.5]); for (let i = 0; i <= 10; i++) k.box([0.03, 1.5, 0.22], WOOD, { at: [-1.55 + i * 0.31, 1.75, b + 0.14] });
    r.put(F.stairs(1.6, 13, 0.22), 4.9, b + 3.9, 0, null); r.walls.boxes.push({ x: 4.9, z: b + 2.1, hw: 0.9, hd: 2.2, h: 3.3, rot: 0 }); r.put(F.rope(1.4), 4.9, b + 4.6, 0, [0.8, 0.1, 1]);
    r.put(F.sofa(1.9, '#2f5540', RED), -5.3, 0.6, H, [0.95, 0.46, 0.95]); r.put(F.sofa(1.0, '#2f5540', CREAM), -3.6, 2.4, Math.PI + 0.2, [0.52, 0.46, 0.95]); r.put(F.round(0.42, DARK, 0.48), -3.9, 0.8, 0, 0.44); k.box([0.3, 0.03, 0.22], CREAM, { at: [-3.9, 0.5, 0.8], rot: [0, 0.5, 0] });
    // a trolley of cases, waiting
    const x = 3.7, z = 2.3; k.box([1.3, 0.1, 0.75], RED, { at: [x, 0.28, z] }); for (const s of [-1, 1]) { k.pipe([[x + s * 0.62, 0.3, z], [x + s * 0.62, 1.6, z], [x + s * 0.3, 1.9, z], [x, 1.95, z]], 0.028, GOLD, M); for (const q of [-1, 1]) k.cyl(0.1, 0.1, 0.06, IRON, { at: [x + s * 0.5, 0.12, z + q * 0.3], rot: [H, 0, 0] }); } r.walls.boxes.push({ x, z, hw: 0.7, hd: 0.42, h: 2, rot: 0 });
    r.put(F.suitcase(LEATHER, 0.75, 0.5), x - 0.1, z - 0.15, 0, null, 0.33); r.put(F.suitcase(TEAL, 0.6, 0.4), x + 0.1, z + 0.12, 0.1, null, 0.33); r.put(F.suitcase('#c9a24f', 0.5, 0.32), x - 0.05, z - 0.1, -0.1, null, 0.86);
    r.put(F.plant(1.7), -5.4, 3.7, 0, 0.35); r.put(F.plant(1.7), -5.4, -3.8, 0, 0.35); r.put(F.plant(1.5), 1.6, 3.9, 0, 0.3);
    F.chandelier(k, 0, 2.55, 0.8, 3.3, 0.7); r.lights.push([0, 2.35, 0.8, 15], [-3.9, 2.2, 0.4, 7]); r.lamp(-1.2, 2.3, b + 1.75, GOLD, 5); r.lamp(1.2, 2.3, b + 1.75, GOLD); r.lights.push([4, 2.3, 1.8, 7]);
    r.art(-1, 0.6, 2.0, 1.7, 1.0, 5); r.art(-1, -2.4, 2.0, 1.0, 0.8, 6); r.art(1, 2, 2.0, 1.5, 1.0, 7); r.art(0, -4.0, 2.0, 1.6, 1.1, 8);
  } },

  BAKERY: { name: 'The bakery', enter: 'Go into the bakery', w: 9, d: 8, windows: [[-2.7, 2.2], [2.7, 2.2]], floor: ['#d9cdb8', '#b5653c'], wall: '#ead9b8', low: PALE, make(r) {
    const { k } = r, b = -4;
    r.put(F.counter(5.2, { c: PALE, glass: 3.2 }), 0.4, b + 2.3, 0, [2.7, 0.45, 1.4]);
    for (let i = 0; i < 18; i++) F.bun(k, -1.95 + (i % 9) * 0.35, 1.05, b + 2.2 + Math.floor(i / 9) * 0.24, i); for (let i = 0; i < 3; i++) k.cyl(0.16, 0.16, 0.12, [RED, '#f1dcc0', '#6b3f2a'][i], { at: [1.7 + i * 0.44, 1.12, b + 2.3], sides: 16 }).cyl(0.19, 0.19, 0.015, CREAM, { at: [1.7 + i * 0.44, 1.05, b + 2.3], sides: 16 });
    r.put(F.shelves(3.8, 2.3, 4, (q, x, y, i, n) => (n % 2 ? F.loaf(q, x, y, 0, 0.3, ['#b87836', '#8a5426'][i % 2]) : F.loaf(q, x, y, 0, 0.24, '#c98d49')), { c: PALE, step: 0.42, from: 0.7 }), -1.7, b + 0.22, 0, [1.95, 0.22, 2.3]);
    // the oven, in its brick arch
    for (let y = 0; y < 9; y++) for (let i = 0; i < 6; i++) if (!(y > 2 && y < 6 && i > 1 && i < 4)) k.box([0.34, 0.24, 0.6], '#a5583c', { at: [1.75 + i * 0.36 + (y % 2) * 0.08 - 0.04, 0.13 + y * 0.26, b + 0.3], vary: 0.14 }); k.box([0.78, 0.8, 0.1], '#1a1412', { at: [2.65, 1.18, b + 0.2] }).box([0.7, 0.16, 0.05], '#ff9a3d', { at: [2.65, 0.9, b + 0.32], mat: 'glow' }).box([0.9, 0.08, 0.3], IRON, { at: [2.65, 0.75, b + 0.62] }); r.walls.boxes.push({ x: 2.65, z: b + 0.3, hw: 1.15, hd: 0.35, h: 3, rot: 0 }); r.lights.push([2.65, 1.1, b + 1.1, 4, 0xff8a3c]);
    k.pipe([[4.1, 0.05, b + 0.9], [4.2, 2.1, b + 0.3]], 0.025, WOOD).box([0.32, 0.4, 0.03], WOOD, { at: [4.22, 2.3, b + 0.24] });
    for (const [x, z] of [[-3.9, -0.6], [-3.4, -0.95], [-3.95, -1.3]]) k.ball(0.32, '#e6dcc6', { at: [x, 0.3, z], scale: [0.9, 1.1, 0.8], detail: 2, vary: 0.02 }).cyl(0.1, 0.16, 0.14, '#e6dcc6', { at: [x, 0.68, z] }); r.walls.boxes.push({ x: -3.75, z: -0.95, hw: 0.6, hd: 0.7, h: 0.8, rot: 0 });
    set(r, -3.0, 1.7, 2, 0.4, PALE, TEAL); set(r, 3.1, 1.6, 2, 0.9, PALE, TEAL); F.cup(k, -3.1, 0.74, 1.6); F.bun(k, -2.85, 0.75, 1.8, 0); F.cup(k, 3.0, 0.74, 1.7);
    for (const [x, c] of [[-1, 10], [1.4, 10]]) r.lamp(x, 2.15, b + 2.4, '#c4933f', c); r.lamp(-3, 2.1, 1.6, '#c4933f', 5);
    r.hang(slate('BREAD', 1.3, 1.0, 1), 1, 0.2, 1.9); r.art(-1, 1.6, 1.9, 1.0, 0.7, 9);
    r.put((q) => { q.cyl(0.24, 0.2, 0.55, '#b98a55', { at: [0, 0.28, 0], vary: 0.12 }); for (let i = 0; i < 7; i++) q.cyl(0.035, 0.035, 0.75, '#c98d49', { at: [Math.cos(i) * 0.1, 0.65, Math.sin(i) * 0.1], rot: [Math.sin(i) * 0.18, 0, -Math.cos(i) * 0.18] }); }, 3.7, b + 2.1, 0, 0.3);
  } },

  'CAFÉ': { name: 'The café', enter: 'Go into the café', w: 10.5, d: 8.5, windows: [[-3.1, 2.6], [3.1, 2.6]], wall: '#3f5f5c', low: WOOD, make(r) {
    const { k } = r, b = -4.25;
    r.put(F.counter(5.6, { c: DARK, glass: 1.4 }), -1.6, b + 1.9, 0, [2.9, 0.45, 1.1]); F.espresso(k, 0.1, 1.02, b + 1.85); for (let i = 0; i < 6; i++) F.bun(k, -4.1 + (i % 3) * 0.36, 1.06, b + 1.8 + Math.floor(i / 3) * 0.22, i); for (let i = 0; i < 3; i++) F.cup(k, -2.3 + i * 0.3, 1.02, b + 2.05, i % 2 ? RED : CREAM);
    r.put(F.shelves(5.4, 1.35, 3, (q, x, y, i, n) => (n === 2 ? F.jar(q, x, y, 0, ['#6b3f2a', '#c9a24f', '#b5433a', '#4a2b1d'][i % 4]) : F.cup(q, x, y, 0, GEAR[(i + n * 2) % 9])), { step: 0.27, from: 0.03, d: 0.3 }), -1.6, b + 0.2, 0, null, 1.25); k.box([5.4, 0.95, 0.5], DARK, { at: [-1.6, 0.47, b + 0.26] }); r.walls.boxes.push({ x: -1.6, z: b + 0.26, hw: 2.75, hd: 0.3, h: 2.6, rot: 0 });
    for (let i = 0; i < 4; i++) r.put(F.stool(RED), -3.6 + i * 1.1, b + 2.75, 0, 0.2);
    set(r, 2.9, -1.1, 3, 0.4); set(r, 3.3, 1.7, 2, 1.2); set(r, -3.3, 1.9, 3, 0.1); for (const [x, z] of [[2.8, -1.2], [3.4, 1.8], [-3.2, 1.8], [-3.45, 2.05]]) F.cup(k, x, 0.74, z);
    // a stove in the corner, with somewhere soft to sit
    r.put(F.stove(3), 4.6, b + 0.7, -0.6, 0.42); r.lights.push([4.1, 0.9, b + 1.4, 5, 0xff8a3c]); r.put(F.sofa(1.05, '#a4503c', CREAM), 3.0, b + 0.85, 0.5, [0.55, 0.46, 0.95]);
    for (const [x, z, l] of [[-3.4, b + 2, 8], [-1.6, b + 2, 0], [0.2, b + 2, 8], [3, -1.1, 9]]) r.lamp(x, 2.05, z, RED, l); r.lamp(-3.3, 2.05, 1.9, RED); r.lamp(3.3, 2.05, 1.7, RED);
    r.hang(slate('COFFEE', 1.7, 1.25, 2), -1, -1.1, 1.95); r.art(-1, 1.8, 1.95, 1.2, 0.8, 10); r.art(1, 0.4, 1.95, 1.4, 0.95, 11); r.put(F.plant(1.4), -4.8, 3.6, 0, 0.3);
  } },

  SPORT: { name: 'The sport shop', enter: 'Go into the sport shop', w: 10, d: 8, windows: [[-3, 2.6, 0.5], [3, 2.6, 0.5]], wall: '#dcd6c8', low: PALE, floor: PALE, make(r) {
    const { k } = r, b = -4;
    r.put(F.rail(2.2, 0), -3.2, -1.4, 0.3, [1.15, 0.36, 1.4]); r.put(F.rail(2.2, 3), 3.0, -1.4, -0.3, [1.15, 0.36, 1.4]); r.put(F.rail(1.8, 6), -3.9, 1.1, H, [0.95, 0.36, 1.4]);
    r.put(F.outfit(RED, IRON, '#e9c04a'), 2.3, 3.2, Math.PI, 0.35); r.put(F.outfit(TEAL, '#4c3527', '#d9693a'), 3.6, 3.2, Math.PI, 0.35); r.put(F.outfit('#2c6fc4', '#23262c', '#ece4d4'), -2.4, 3.2, Math.PI, 0.35);
    r.put(F.shelves(4.6, 2.3, 4, (q, x, y, i, n) => (n > 1 ? F.helmet(q, x, y, 0, GEAR[(i * 2 + n * 3) % 9]) : F.boot(q, x, y, 0, GEAR[(i * 5 + n + 2) % 9])), { step: 0.4, c: PALE }), 0, b + 0.2, 0, [2.35, 0.22, 2.3]);
    for (const [x, o] of [[-3.8, 0], [3.8, 4]]) for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) k.box([0.26, 0.12, 0.05], GEAR[(i + j * 2 + o) % 9], { at: [x - 0.72 + i * 0.36, 1.35 + j * 0.3, b + 0.1], ...M }).box([0.3, 0.03, 0.03], IRON, { at: [x - 0.72 + i * 0.36, 1.35 + j * 0.3, b + 0.06] }); // goggles
    r.put(F.counter(1.9, { c: PALE, top: DARK }), 3.9, 1.2, -H, [1.0, 0.45, 1.1]); k.box([0.34, 0.3, 0.05], IRON, { at: [3.9, 1.2, 1.2], rot: [0, -H, 0] });
    r.put(F.bench(1.7), 0, 0.2, 0, [0.85, 0.2, 0.5]); F.boot(k, 0.3, 0, 0.65, '#e9c04a'); r.put(F.rug(2.6, 1.8, TEAL, CREAM, '#2c6fc4'), 0, 0.5);
    // a mirror to be seen in
    k.box([0.06, 2.05, 1.0], GOLD, { at: [4.95, 1.2, -2.6] }).box([0.03, 1.9, 0.86], '#b9cdd8', { at: [4.91, 1.2, -2.6], ...M, vary: 0.01 });
    for (const [x, z] of [[-2.6, -1], [2.6, -1], [0, 1.5]]) r.lamp(x, 2.3, z, IRON, 11); r.lights.push([0, 2.4, b + 1.5, 6]); r.art(-1, -2.6, 2.1, 1.1, 0.8, 12);
  } },

  'CHEESE & CHOCOLATE': { name: 'The cheese and chocolate shop', enter: 'Go into the cheese and chocolate shop', w: 9, d: 7.5, windows: [[-2.7, 2.2], [2.7, 2.2]], wall: '#e6d3a8', low: DARK, floor: ['#8d8276', '#a39885'], make(r) {
    const { k } = r, b = -3.75;
    r.put(F.shelves(3.9, 2.3, 4, (q, x, y, i, n) => F.wheel(q, x, y, 0, n % 2 ? 0.15 : 0.19, ['#e3b04b', '#d9923c', '#f0dca0', '#b5532f'][(i + n * 3) % 4], (i + n) % 4 === 1), { step: 0.42, d: 0.42 }), -2.3, b + 0.24, 0, [2, 0.24, 2.3]);
    r.put(F.shelves(3.9, 2.3, 5, (q, x, y, i, n) => { const c = ['#4a2b1d', '#7b4a2c', RED, GOLD, '#efe2c4'][(i * 2 + n) % 5]; if ((i + n) % 3) q.box([0.22, 0.16, 0.14], c, { at: [x, y + 0.08, 0.02] }).box([0.03, 0.165, 0.145], i % 2 ? GOLD : CREAM, { at: [x, y + 0.08, 0.02] }).box([0.225, 0.03, 0.145], i % 2 ? GOLD : CREAM, { at: [x, y + 0.08, 0.02] }); else for (let j = 0; j < 4; j++) q.box([0.16, 0.022, 0.24], j % 2 ? '#5d3723' : GOLD, { at: [x, y + 0.012 + j * 0.024, 0], rot: [0, j * 0.1, 0] }); }, { step: 0.29, d: 0.32 }), 2.3, b + 0.2, 0, [2, 0.2, 2.3]);
    r.put(F.counter(4.8, { c: WOOD, glass: 2.3 }), -0.5, b + 2.2, 0, [2.5, 0.45, 1.4]); F.wheel(k, -2.4, 1.05, b + 2.2, 0.2, '#e3b04b', true); F.wheel(k, -1.8, 1.05, b + 2.2, 0.17, '#d9923c'); F.wheel(k, -1.2, 1.05, b + 2.2, 0.16, '#f0dca0', true);
    k.box([0.4, 0.06, 0.3], RED, { at: [0.3, 1.06, b + 2.2] }).cyl(0.02, 0.02, 0.26, IRON, { at: [0.3, 1.2, b + 2.1] }).cyl(0.16, 0.16, 0.02, STEEL, { at: [0.3, 1.33, b + 2.1], ...M }); for (let i = 0; i < 12; i++) k.ball(0.035, ['#4a2b1d', '#7b4a2c', '#efe2c4'][i % 3], { at: [0.95 + (i % 4) * 0.12, 1.06, b + 2.05 + Math.floor(i / 4) * 0.12] }); k.box([0.56, 0.02, 0.42], GOLD, { at: [1.13, 1.03, b + 2.17] });
    // fondue for two
    set(r, 2.9, 1.5, 2, 0.5, DARK); k.cyl(0.15, 0.11, 0.13, RED, { at: [2.9, 0.92, 1.5] }).cyl(0.135, 0.135, 0.01, '#f0cf6a', { at: [2.9, 0.985, 1.5] }).cyl(0.09, 0.12, 0.1, IRON, { at: [2.9, 0.79, 1.5] }); for (const a of [0.5, 2.4]) k.pipe([[2.9, 0.97, 1.5], [2.9 + Math.cos(a) * 0.3, 1.12, 1.5 + Math.sin(a) * 0.3]], 0.008, STEEL, M);
    for (const [x, z, y] of [[-3.7, 1.0, 0], [-3.1, 1.3, 0], [-3.4, 1.15, 0.24]]) F.wheel(k, x, y, z, 0.36, y ? '#d9923c' : '#e3b04b'); r.walls.circles.push({ x: -3.4, z: 1.15, r: 0.72 }); // the big ones, by the door
    for (let i = 0; i < 7; i++) k.cyl(0.035, 0.035, 0.36, '#8a3f30', { at: [-3.6 + i * 0.2, 2.45, b + 1.3], rot: [0, 0, 0.05 * (i % 3 - 1)] }); k.pipe([[-3.8, 2.66, b + 1.3], [-2.2, 2.66, b + 1.3]], 0.02, IRON);
    for (const [x, z, l] of [[-1.8, b + 2.2, 10], [0.6, b + 2.2, 10], [2.9, 1.5, 6]]) r.lamp(x, 2.1, z, '#4a2b1d', l); r.art(1, 0.3, 1.9, 1.2, 0.8, 13); r.hang(slate('FONDUE', 1.2, 0.95, 3), -1, 0.2, 1.95);
  } },

  'SKI & BOARD HIRE': { name: 'The hire shop', enter: 'Go into the hire shop', w: 11.5, d: 8.5, h: 3.2, windows: [[-3.5, 2.4], [3.5, 2.4]], wall: '#cdbf9f', low: WOOD, floor: '#8a7a68', make(r) {
    const { k } = r, b = -4.25;
    for (let i = 0; i < 15; i++) F.boardUp(k, -5.2 + i * 0.4, b + 0.4, GEAR[(i * 4) % 9], GEAR[(i * 4 + 5) % 9], 1.42 + (i % 3) * 0.08, 0.16); k.box([6.1, 0.16, 0.5], WOOD, { at: [-2.4, 0.08, b + 0.3] }).box([6.1, 0.1, 0.1], WOOD, { at: [-2.4, 1.12, b + 0.16] }); r.walls.boxes.push({ x: -2.4, z: b + 0.3, hw: 3.1, hd: 0.32, h: 1.8, rot: 0 });
    for (let i = 0; i < 5; i++) { const x = -4.6 + i * 1.1, c = GEAR[(i * 2 + 1) % 9]; k.box([1.0, 0.27, 0.04], c, { at: [x, 2.35 + (i % 2) * 0.32, b + 0.06], rot: [0, 0, 0.06] }).cyl(0.135, 0.135, 0.04, c, { at: [x - 0.5, 2.32 + (i % 2) * 0.32, b + 0.06], rot: [H, 0, 0] }).cyl(0.135, 0.135, 0.04, c, { at: [x + 0.5, 2.38 + (i % 2) * 0.32, b + 0.06], rot: [H, 0, 0] }); } // the good ones, up on the wall
    r.put((q) => { for (let i = 0; i < 12; i++) F.skisUp(q, -1.7 + i * 0.31, 0, GEAR[(i * 5 + 1) % 9], 1.55 + (i % 4) * 0.08); q.box([3.8, 0.14, 0.4], WOOD, { at: [0, 0.07, 0] }).box([3.8, 0.08, 0.08], WOOD, { at: [0, 1.15, -0.22] }); }, -5.4, -0.6, H, [1.95, 0.28, 1.9]);
    r.put(F.shelves(3.6, 2.2, 5, (q, x, y, i, n) => F.boot(q, x, y, 0, GEAR[(i * 2 + n * 4) % 9]), { step: 0.34 }), 3.5, b + 0.2, 0, [1.85, 0.2, 2.2]);
    // the bench where boards are waxed: one in the vice, an iron, and shavings
    r.put(F.table(2.4, 0.8, PLANK, 0.92), 4.9, -0.9, H, [1.2, 0.42, 1]); k.box([0.3, 0.035, 1.1], '#c23f56', { at: [4.85, 1.12, -0.9] }).cyl(0.15, 0.15, 0.035, '#c23f56', { at: [4.85, 1.12, -1.45] }).cyl(0.15, 0.15, 0.035, '#c23f56', { at: [4.85, 1.12, -0.35] }); for (const z of [-1.25, -0.55]) k.box([0.12, 0.2, 0.12], IRON, { at: [4.85, 1.0, z] }); k.box([0.12, 0.05, 0.2], STEEL, { at: [4.88, 1.165, -0.75], ...M }).box([0.04, 0.07, 0.16], RED, { at: [4.88, 1.23, -0.75] }); for (let i = 0; i < 14; i++) k.box([0.05, 0.01, 0.02], CREAM, { at: [4.4 + rnd(-0.3, 0.7), 0.012, -0.9 + rnd(-1, 1)], rot: [0, i, 0] });
    for (let i = 0; i < 6; i++) k.box([0.03, 0.32, 0.05], i % 2 ? RED : IRON, { at: [5.68, 1.75, -1.7 + i * 0.3] }).box([0.03, 0.06, 0.14], STEEL, { at: [5.68, 1.93, -1.7 + i * 0.3], ...M });
    r.put(F.counter(2.6), 1.6, -0.5, 0, [1.35, 0.45, 1.05]); k.box([0.36, 0.3, 0.05], IRON, { at: [2.3, 1.17, -0.55], rot: [0, Math.PI, 0] }); F.helmet(k, 1.1, 1.02, -0.5, '#e9c04a'); r.put(F.bench(2.2), -1.7, 0.7, 0, [1.1, 0.2, 0.5]); r.put(F.bench(2.2), -1.7, -1.5, 0, [1.1, 0.2, 0.5]); F.boot(k, -2.2, 0, 1.15, RED); k.box([2.9, 0.014, 3.6], '#3b4048', { at: [-1.7, 0.007, -0.4] });
    for (const [x, z, l] of [[-3.2, -1.6, 12], [-0.4, 1.4, 9], [2, -1.6, 11], [4.7, -0.9, 7]]) r.lamp(x, 2.3, z, TEAL, l); r.art(1, 1.7, 2.0, 1.2, 0.8, 14);
  } },

  TICKETS: { name: 'The ticket office', enter: 'Go into the ticket office', w: 8, d: 6.5, windows: [[-2.5, 1.8], [2.5, 1.8]], floor: ['#8d8a86', '#a19d97'], wall: CREAM, make(r) {
    const { k } = r, b = -3.25;
    r.put(F.counter(5.4, { c: TEAL, top: DARK }), 0, b + 1.6, 0, [2.8, 0.45, 3]); for (let i = 0; i < 3; i++) { const x = -1.8 + i * 1.8; k.box([1.5, 1.0, 0.03], '#dfeef2', { at: [x, 1.7, b + 1.7], mat: 'glass' }).box([0.4, 0.3, 0.04], IRON, { at: [x + 0.3, 1.22, b + 1.4], rot: [0, Math.PI - 0.3, 0] }).box([0.34, 0.03, 0.22], CREAM, { at: [x - 0.2, 1.05, b + 1.85] }); } for (let i = 0; i < 4; i++) k.box([0.09, 1.95, 0.12], DARK, { at: [-2.7 + i * 1.8, 1.98, b + 1.7] }); k.box([5.5, 0.12, 0.14], DARK, { at: [0, 2.24, b + 1.7] });
    for (const x of [-1.2, 1.2]) r.put(F.rope(1.5), x * 0.75, 0.35, H, [0.8, 0.08, 1]);
    // leaflets
    r.put(F.shelves(1.6, 1.8, 5, (q, x, y, i, n) => q.box([0.16, 0.22, 0.02], GEAR[(i * 2 + n) % 9], { at: [x, y + 0.12, 0.05], rot: [-0.25, 0, 0] }), { step: 0.22, d: 0.24, from: 0.3 }), -3.85, 0.2, H, [0.8, 0.14, 1.8]);
    r.put(F.bench(1.8), 3.7, 0.6, H, [0.9, 0.2, 0.5]); r.put(F.plant(1.4), 3.5, 2.5, 0, 0.3); r.put(F.plant(1.4), -3.5, 2.5, 0, 0.3);
    for (const [x, z, l] of [[-1.8, b + 2.1, 9], [1.8, b + 2.1, 9], [0, 1.2, 8]]) r.lamp(x, 2.3, z, RED, l); r.art(1, 0.6, 2.0, 2.2, 1.3, 15); r.art(0, 0, 2.0, 2.4, 1.2, 16);
  } },

  'SKI PATROL': { name: 'Ski patrol', enter: 'Go into the ski patrol hut', w: 7.5, d: 6.5, windows: [[-2.4, 1.6], [2.4, 1.6]], wall: '#b98a5e', low: WOOD, make(r) {
    const { k } = r, b = -3.25;
    r.put(F.bunk, -3.15, b + 1.15, 0, [0.52, 1.02, 2]); r.put(F.stove(3), -1.7, b + 0.6, 0, 0.42); r.lights.push([-1.7, 0.8, b + 1.5, 6, 0xff8a3c]); for (let i = 0; i < 9; i++) k.cyl(0.07, 0.07, 0.4, '#6b4a30', { at: [-0.95 + (i % 3) * 0.15, 0.08 + Math.floor(i / 3) * 0.14, b + 0.35], rot: [H, 0, 0], sides: 7, vary: 0.15 });
    // the desk with the radio
    r.put(F.table(2, 0.75), 1.7, b + 0.5, 0, [1, 0.4, 0.8]); k.box([0.62, 0.34, 0.3], '#4a5a4c', { at: [1.3, 0.93, b + 0.42], ...M }); for (let i = 0; i < 3; i++) k.cyl(0.035, 0.035, 0.03, CREAM, { at: [1.12 + i * 0.11, 0.86, b + 0.58], rot: [H, 0, 0] }); k.box([0.3, 0.1, 0.01], LIT, { at: [1.24, 1.0, b + 0.575], mat: 'glow' }).pipe([[1.55, 1.08, b + 0.35], [1.6, 1.75, b + 0.3]], 0.008, STEEL, M).box([0.06, 0.13, 0.05], IRON, { at: [1.85, 0.83, b + 0.6] }).box([0.4, 0.03, 0.3], CREAM, { at: [2.3, 0.78, b + 0.5], rot: [0, 0.2, 0] }); F.cup(k, 2.55, 0.76, b + 0.7, RED); r.put(F.chair(), 1.7, b + 1.25, Math.PI, 0.26);
    // first aid, a stretcher sledge, ropes, shovels and poles
    k.box([0.16, 0.6, 0.6], '#3f8f5a', { at: [3.65, 1.75, -1.1], vary: 0.02 }).box([0.02, 0.36, 0.12], '#ffffff', { at: [3.56, 1.75, -1.1] }).box([0.02, 0.12, 0.36], '#ffffff', { at: [3.555, 1.75, -1.1] });
    r.put((q) => { q.box([0.62, 0.1, 1.9], RED, { at: [0, 0.2, 0], vary: 0.03 }).box([0.5, 0.1, 1.6], '#e9c04a', { at: [0, 0.29, 0], vary: 0.03 }); for (const s of [-1, 1]) q.box([0.05, 0.2, 1.9], RED, { at: [s * 0.32, 0.26, 0] }).box([0.05, 0.06, 1.8], STEEL, { at: [s * 0.22, 0.06, 0], ...M }).pipe([[s * 0.28, 0.3, 0.95], [s * 0.28, 0.75, 1.35]], 0.018, STEEL, M); for (const z of [-0.4, 0.3]) q.box([0.66, 0.02, 0.07], '#23262c', { at: [0, 0.35, z] }); }, 2.9, 0.75, 0, [0.4, 1.05, 0.6]);
    for (let i = 0; i < 3; i++) k.torus(0.17, 0.035, GEAR[i * 2], { at: [-3.68, 1.75, 0.2 + i * 0.5], rot: [0, H, 0] }).box([0.04, 0.6, 0.04], WOOD, { at: [-3.68, 0.6, 0.3 + i * 0.45] }).box([0.04, 0.3, 0.24], GEAR[(i * 3 + 1) % 9], { at: [-3.66, 0.22, 0.3 + i * 0.45] });
    for (let i = 0; i < 4; i++) k.box([0.06, 0.05, 0.12], DARK, { at: [3.7, 1.75, -0.2 + i * 0.45] }).box([0.18, 0.66, 0.32], i % 2 ? RED : '#e9c04a', { at: [3.6, 1.38, -0.2 + i * 0.45], vary: 0.05 }); // jackets on hooks
    r.put(F.rug(2.4, 1.6), 0, 0.3); r.lamp(1.6, 2.15, b + 0.9, GREEN, 8); r.lamp(-0.2, 2.3, 0.6, GREEN, 11); r.art(0, 1.7, 1.95, 1.7, 0.95, 17);
  } },

  'SKI SCHOOL': { name: 'The ski school', enter: 'Go into the ski school', w: 8.5, d: 7, windows: [[-2.7, 2], [2.7, 2]], wall: '#f0dfae', low: TEAL, floor: PALE, make(r) {
    const { k } = r, b = -3.5;
    r.put(F.shelves(3.4, 1.5, 3, (q, x, y, i, n) => (n === 2 ? F.helmet(q, x, y, 0, GEAR[(i * 2) % 9]) : n ? F.boot(q, x, y, 0, GEAR[(i * 4 + 1) % 9]) : q.box([0.3, 0.26, 0.26], GEAR[(i * 5 + 3) % 9], { at: [x, y + 0.13, 0] })), { step: 0.42, c: PALE }), -2.2, b + 0.2, 0, [1.75, 0.2, 1.5]);
    for (let i = 0; i < 9; i++) F.skisUp(k, 0.4 + i * 0.27, b + 0.42, GEAR[(i * 2 + 1) % 9], 0.85 + (i % 3) * 0.1); k.box([2.6, 0.12, 0.36], PALE, { at: [1.5, 0.06, b + 0.35] }); r.walls.boxes.push({ x: 1.5, z: b + 0.35, hw: 1.35, hd: 0.25, h: 1.2, rot: 0 });
    r.hang(picture(700, 440, 2.2, 1.4, (c, W, Hh) => { c.fillStyle = '#26302f'; c.fillRect(0, 0, W, Hh); c.strokeStyle = '#7a5236'; c.lineWidth = 18; c.strokeRect(0, 0, W, Hh); c.lineWidth = 7; c.strokeStyle = '#f0e9d8'; c.beginPath(); c.moveTo(60, 90); c.lineTo(640, 360); c.stroke(); c.strokeStyle = '#e9c04a'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(170 + i * 110, 150 + i * 52, 34, i % 2 ? 0.4 : 3.5, i % 2 ? 3.5 : 6.6); c.stroke(); } c.strokeStyle = '#7fd6ff'; for (const [x, s] of [[120, 1], [560, -1]]) { c.beginPath(); c.moveTo(x, 330); c.lineTo(x + s * 26, 260); c.moveTo(x + s * 60, 330); c.lineTo(x + s * 34, 260); c.stroke(); } }), 1, -0.6, 1.95);
    for (let i = 0; i < 6; i++) r.put(F.stool(GEAR[i], 0.36), 0.7 + (i % 3) * 0.75, -0.95 + Math.floor(i / 3) * 0.85, 0, 0.2); // facing the board
    r.put(F.rug(3.2, 2.4, '#e9c04a', CREAM, '#2c6fc4'), 1.4, -0.5); r.put(F.table(1.3, 0.7, PALE, 0.52), -2.9, 0.6, 0.2, [0.65, 0.36, 0.55]); for (let i = 0; i < 6; i++) k.cyl(0.012, 0.012, 0.14, GEAR[i], { at: [-3.2 + i * 0.11, 0.53, 0.55 + (i % 2) * 0.1], rot: [H, i, 0] }).box([0.2, 0.004, 0.15], CREAM, { at: [-3.2 + (i % 3) * 0.28, 0.522, 0.75 - Math.floor(i / 3) * 0.35], rot: [0, i, 0] }); for (const s of [-1, 1]) r.put(F.stool(s > 0 ? RED : GREEN, 0.36), -2.9 + s * 0.3, 1.25 + s * 0.06, 0, 0.2);
    for (let i = 0; i < 5; i++) k.add(new THREE.ConeGeometry(0.14, 0.4, 10), i % 2 ? '#d9693a' : '#2c6fc4', { at: [-3.9, 0.2 + i * 0.09, -1.2] }); r.walls.circles.push({ x: -3.9, z: -1.2, r: 0.2 });
    for (let i = 0; i < 9; i++) k.box([0.03, 0.22, 0.2], GEAR[i], { at: [-4.17, 2.35 - 0.1 * Math.sin(i * 0.35), -2.2 + i * 0.5], rot: [0.785, 0, 0] }); // bunting
    for (const [x, z, l] of [[-2.4, -0.6, 10], [1.4, -0.6, 11], [0, 1.9, 7]]) r.lamp(x, 2.3, z, '#e9c04a', l); r.art(-1, 0.6, 1.75, 1.0, 0.65, 18);
  } },
};
