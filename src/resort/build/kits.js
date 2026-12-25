import * as THREE from 'three';
import { Kit, picture } from '../Kit.js';

/** How the things look that the village is given. Every one is made round its own middle, its front towards +z, standing on y = 0. */
const WOOD = '#7a5236', DARK = '#4c3527', PLANK = '#8f6340', STONE = '#77757c', SNOW = '#eef2f6', GLOW = '#ffc873', IRON = '#30363e', STEEL = '#8a949e', CREAM = '#e9dfc8', RED = '#a63d2f', TEAL = '#1f6a6d', ICE = '#cfe2f2', GOLD = '#c9992e', BLACK = '#23262c';
const TAU = Math.PI * 2, SIDES = [-1, 1];

/** A round-topped roof of planks with snow on it, over something `w` wide and `d` deep. */
function gable(k, w, d, y, high, over = 0.4) {
  const half = w / 2 + over, tilt = Math.atan2(high, w / 2), len = half / Math.cos(tilt);
  for (const s of SIDES) k.box([len, 0.1, d + over * 2], DARK, { at: [s * half / 2, y + high - Math.tan(tilt) * half / 2, 0], rot: [0, 0, -s * tilt] }).box([len + 0.06, 0.3, d + over * 2 + 0.1], SNOW, { at: [s * half / 2, y + high - Math.tan(tilt) * half / 2 + 0.2, 0], rot: [0, 0, -s * tilt] });
  return k;
}

/** The board in the square: plans pinned up under a little roof, and a lamp to read them by. */
export function planning() {
  const k = new Kit(); for (const s of SIDES) k.box([0.2, 2.9, 0.2], WOOD, { at: [s * 1.5, 1.45, 0] }).box([0.36, 0.5, 0.36], STONE, { at: [s * 1.5, 0.22, 0], vary: 0.12 });
  k.box([3, 1.75, 0.1], DARK, { at: [0, 1.65, 0] }).box([3.6, 0.1, 1.1], DARK, { at: [0, 2.95, 0.1], rot: [0.14, 0, 0] }).box([3.7, 0.26, 1.2], SNOW, { at: [0, 3.12, 0.1], rot: [0.14, 0, 0] }).box([0.22, 0.26, 0.22], GLOW, { at: [0, 2.72, 0.4], mat: 'glow' }).box([0.3, 0.05, 0.3], IRON, { at: [0, 2.87, 0.4] });
  const g = k.build(), sheet = picture(720, 420, 2.76, 1.52, (c, w, h) => { // what she has drawn
    c.fillStyle = '#7a5b3e'; c.fillRect(0, 0, w, h); const paper = (x, y, a, b, r, col, draw) => { c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-a / 2 + 5, -b / 2 + 6, a, b); c.fillStyle = col; c.fillRect(-a / 2, -b / 2, a, b); c.lineWidth = 3; c.strokeStyle = c.fillStyle = '#2a3f6e'; draw(); c.fillStyle = '#c8322a'; c.beginPath(); c.arc(0, -b / 2 + 12, 7, 0, 7); c.fill(); c.restore(); };
    const line = (...p) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
    paper(150, 190, 220, 290, -0.05, '#dfe8f4', () => { line([-40, 110], [-40, -40], [0, -100], [40, -40], [40, 110], [-40, 110]); c.beginPath(); c.arc(0, -20, 26, 0, 7); c.stroke(); line([0, -20], [0, -38]); line([0, -20], [14, -14]); });
    paper(370, 150, 190, 200, 0.06, '#f4ecd9', () => { c.beginPath(); c.arc(0, -40, 24, 0, 7); c.stroke(); line([0, -16], [0, 40]); line([-44, -30], [0, 0], [44, -36]); line([-24, 80], [0, 40], [24, 80]); c.font = 'italic bold 26px Georgia, serif'; c.fillText('ME', 48, 74); });
    paper(585, 200, 210, 270, -0.03, '#dfe8f4', () => { c.beginPath(); c.ellipse(0, 10, 78, 92, 0, 0, 7); c.stroke(); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; line([Math.cos(a) * 70, 10 + Math.sin(a) * 84], [Math.cos(a) * 86, 10 + Math.sin(a) * 100]); } });
    paper(370, 330, 230, 96, 0.02, '#f8f1ea', () => { c.font = 'bold 30px Trebuchet MS, sans-serif'; c.textAlign = 'center'; c.fillText('VOTES FOR LILY: 1', 0, 4, 210); c.fillText('AGAINST: 0', 0, 36, 200); });
  }); sheet.position.set(0, 1.65, 0.06); g.add(sheet); return g;
}

/** Poles, planks and a sheet over whatever is going up: `w` across, `d` deep, `h` high. */
export function scaffold(w, d, h) {
  const k = new Kit(), nx = Math.max(1, Math.round(w / 2.2)), nz = Math.max(1, Math.round(d / 2.2)), ny = Math.max(1, Math.round(h / 2)), X = (i) => -w / 2 + w * i / nx, Z = (i) => -d / 2 + d * i / nz;
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) if (!i || !j || i === nx || j === nz) k.cyl(0.05, 0.05, h + 0.7, STEEL, { at: [X(i), h / 2 + 0.35, Z(j)], sides: 6, mat: 'metal' });
  for (let l = 1; l <= ny; l++) { const y = h * l / ny; for (const s of SIDES) { k.box([w + 0.7, 0.07, 0.75], PLANK, { at: [0, y, s * d / 2], vary: 0.12 }).box([0.75, 0.07, d + 0.7], PLANK, { at: [s * w / 2, y - 0.03, 0], vary: 0.12 }); if (l < ny) k.pipe([[-w / 2, y - h / ny, s * d / 2], [w / 2, y, s * d / 2]], 0.03, STEEL, { mat: 'metal' }).pipe([[s * w / 2, y, -d / 2], [s * w / 2, y - h / ny, d / 2]], 0.03, STEEL, { mat: 'metal' }); } }
  for (const s of SIDES) for (let i = 0; i < nx; i++) if ((i + (s > 0 ? 1 : 0)) % 2 === 0 || nx === 1) k.box([w / nx - 0.12, h * 0.62, 0.03], i % 4 ? '#d8cdb8' : '#5b7a9a', { at: [X(i + 0.5), h * 0.52, s * (d / 2 + 0.07)], skin: 'cloth', vary: 0.02 });
  for (const s of SIDES) k.box([0.03, h * 0.5, Math.max(0.4, d * 0.45)], '#d8cdb8', { at: [s * (w / 2 + 0.07), h * 0.45, d * 0.14 * s], skin: 'cloth', vary: 0.02 });
  for (let i = 0; i < 4; i++) k.box([1.7, 0.09, 0.2], PLANK, { at: [w / 2 + 1.0, 0.07 + i * 0.1, -d / 4], rot: [0, 0.3 + i * 0.09, 0], vary: 0.15 });
  return k.build();
}
/** Two posts and a red ribbon with a bow, for her to cut. */
export function ribbon() {
  const k = new Kit(); for (const s of SIDES) k.cyl(0.05, 0.05, 1.15, GOLD, { at: [s * 1.1, 0.57, 0], mat: 'metal', sides: 10 }).ball(0.1, GOLD, { at: [s * 1.1, 1.2, 0], mat: 'metal' });
  k.box([2.2, 0.16, 0.02], '#d3202f', { at: [0, 0.98, 0], skin: 'cloth', vary: 0.02 }); for (const s of SIDES) k.torus(0.13, 0.035, '#d3202f', { at: [s * 0.15, 1.02, 0.03], scale: [1.2, 0.8, 0.6] }).box([0.09, 0.34, 0.02], '#b01826', { at: [s * 0.08, 0.8, 0.04], rot: [0, 0, s * 0.25], skin: 'cloth' });
  return k.ball(0.06, '#b01826', { at: [0, 1.02, 0.04] }).build();
}

/** A post for a string of lanterns, `h` high. */
export const post = (k, x, y, z, h) => k.cyl(0.08, 0.06, h, IRON, { at: [x, y + h / 2, z], sides: 8 }).cyl(0.19, 0.13, 0.3, IRON, { at: [x, y + 0.15, z], sides: 8 }).ball(0.1, GOLD, { at: [x, y + h + 0.05, z], mat: 'metal' });
export const lantern = (k, x, y, z) => k.box([0.24, 0.32, 0.24], GLOW, { at: [x, y, z], mat: 'glow' }).box([0.3, 0.05, 0.3], IRON, { at: [x, y + 0.18, z] }).box([0.3, 0.04, 0.3], IRON, { at: [x, y - 0.18, z] });

/** A steel rail through `pts` (in the village's axes), with feet down to `ground(x, z)`. */
export function rail(k, pts, ground, colour = '#c23f2f') {
  k.pipe(pts.map(([x, y, z]) => [x, y - 0.045, z]), 0.05, STEEL, { mat: 'metal' });
  for (let i = 0; i < pts.length; i += 3) { const [x, y, z] = pts[i], g = ground(x, z), h = y - g; if (h > 0.16) k.box([0.09, h, 0.09], colour, { at: [x, g + h / 2 - 0.05, z] }).box([0.5, 0.05, 0.26], IRON, { at: [x, g + 0.03, z] }); }
  return k;
}

/** The huskies' house, three doors wide, with a run in front of it. */
export function kennel() {
  const k = new Kit(), w = 5.6, d = 2.6, h = 1.7;
  k.box([w, 0.2, d], STONE, { at: [0, 0.1, -1.4], vary: 0.1 }); for (let y = 0.2; y < h; y += 0.26) k.box([w - 0.1, 0.25, d - 0.1], WOOD, { at: [0, y + 0.13, -1.4], vary: 0.07 });
  k.box([w + 0.7, 0.12, d + 0.9], DARK, { at: [0, h + 0.28, -1.35], rot: [0.16, 0, 0] }).box([w + 0.8, 0.34, d + 1], SNOW, { at: [0, h + 0.5, -1.35], rot: [0.16, 0, 0] });
  for (const x of [-1.8, 0, 1.8]) { k.cyl(0.46, 0.46, 0.06, CREAM, { at: [x, 0.78, -0.12], rot: [Math.PI / 2, 0, 0], sides: 18 }).box([0.92, 0.6, 0.06], CREAM, { at: [x, 0.48, -0.12] }).cyl(0.38, 0.38, 0.07, '#1c1712', { at: [x, 0.78, -0.105], rot: [Math.PI / 2, 0, 0], sides: 18 }).box([0.76, 0.58, 0.07], '#1c1712', { at: [x, 0.5, -0.105] }); bone(k, x, 1.42, -0.08); k.cyl(0.2, 0.16, 0.12, x ? TEAL : RED, { at: [x + 0.55, 0.07, 0.55], sides: 12 }).cyl(0.16, 0.16, 0.02, '#6b4530', { at: [x + 0.55, 0.13, 0.55], sides: 12 }); }
  for (const s of SIDES) { for (const z of [0.2, 1.4, 2.6]) k.box([0.12, 0.95, 0.12], DARK, { at: [s * 3.1, 0.47, z] }).ball(0.12, SNOW, { at: [s * 3.1, 0.99, z], scale: [1, 0.6, 1] }); for (const y of [0.35, 0.72]) k.box([0.07, 0.1, 2.5], PLANK, { at: [s * 3.1, y, 1.4] }); }
  for (const s of SIDES) { k.box([1.7, 0.1, 0.07], PLANK, { at: [s * 2.25, 0.35, 2.6] }).box([1.7, 0.1, 0.07], PLANK, { at: [s * 2.25, 0.72, 2.6] }).box([0.12, 0.95, 0.12], DARK, { at: [s * 1.4, 0.47, 2.6] }).ball(0.12, SNOW, { at: [s * 1.4, 0.99, 2.6], scale: [1, 0.6, 1] }); }
  k.box([0.3, 0.34, 0.26], GLOW, { at: [0, 2.02, 0.12], mat: 'glow' }); return k;
}
const bone = (k, x, y, z) => { k.box([0.26, 0.07, 0.04], '#f4ecd9', { at: [x, y, z] }); for (const s of SIDES) for (const t of SIDES) k.ball(0.05, '#f4ecd9', { at: [x + s * 0.14, y + t * 0.04, z], scale: [1, 1, 0.6] }); return k; };

/** A market stall: a counter, a striped cloth over it, and what it sells: `wares` 0 to 3. */
export function stall(wares, a, b) {
  const k = new Kit(); k.box([3, 0.95, 0.9], WOOD, { at: [0, 0.47, 0.35], vary: 0.08 }).box([3.2, 0.09, 1.1], PLANK, { at: [0, 0.99, 0.35] }).box([3, 1.9, 0.08], DARK, { at: [0, 0.95, -1.05], vary: 0.05 });
  for (const s of SIDES) for (const [z, h] of [[-1.05, 2.75], [0.85, 2.3]]) k.box([0.12, h, 0.12], DARK, { at: [s * 1.55, h / 2, z] });
  for (let i = 0; i < 8; i++) k.box([0.44, 0.05, 2.35], i % 2 ? a : b, { at: [-1.54 + i * 0.44, 2.55, -0.05], rot: [0.23, 0, 0], skin: 'cloth', vary: 0.02 }).box([0.44, 0.24, 0.03], i % 2 ? a : b, { at: [-1.54 + i * 0.44, 2.17, 1.1], skin: 'cloth', vary: 0.02 });
  k.box([3.2, 0.2, 0.9], SNOW, { at: [0, 2.8, -0.75], rot: [0.23, 0, 0] }); for (const x of [-0.9, 0.9]) k.box([0.2, 0.26, 0.2], GLOW, { at: [x, 1.98, 0.75], mat: 'glow' });
  const T = 1.04, put = (n, make) => { for (let i = 0; i < n; i++) make(-1.25 + 2.5 * (i + 0.5) / n, i); };
  if (wares === 0) put(6, (x, i) => k.cyl(0.11, 0.11, 0.34, ['#c8432f', '#e9c04a', '#5b8f4e', '#e0d3bb', '#2c6fc4', '#cf5a7c'][i], { at: [x, T + 0.17, 0.3 + 0.12 * (i % 2)], sides: 12, mat: 'glow', skin: 'lamp' }).cyl(0.02, 0.02, 0.08, BLACK, { at: [x, T + 0.38, 0.3 + 0.12 * (i % 2)], sides: 5 })); // candles
  else if (wares === 1) put(5, (x, i) => { k.box([0.42, 0.2, 0.7], PLANK, { at: [x, T + 0.12, 0.35], rot: [0.2, 0, 0] }); for (let j = 0; j < 9; j++) k.ball(0.075, ['#c8432f', '#d8862a', '#7a9a3a', '#a8343a', '#e9c04a'][i], { at: [x - 0.12 + 0.12 * (j % 3), T + 0.26 - 0.03 * Math.floor(j / 3), 0.12 + 0.2 * Math.floor(j / 3)] }); }); // fruit
  else if (wares === 2) { put(7, (x, i) => k.cyl(0.17, 0.12, 0.3 + 0.1 * (i % 3), ['#5b8f9a', '#c9a24e', '#8a4a5e'][i % 3], { at: [x, T + 0.16 + 0.05 * (i % 3), 0.35], sides: 14 }).torus(0.13, 0.03, CREAM, { at: [x, T + 0.31 + 0.1 * (i % 3), 0.35], rot: [Math.PI / 2, 0, 0], sides: 14 })); } // pots
  else put(5, (x, i) => k.box([0.4, 0.34, 0.4], ['#c8432f', '#2c6fc4', '#e0508f', '#5b8f4e', '#e9c04a'][i], { at: [x, T + 0.17, 0.35], rot: [0, 0.3 * (i - 2), 0] }).box([0.42, 0.07, 0.07], CREAM, { at: [x, T + 0.35, 0.35], rot: [0, 0.3 * (i - 2), 0] }).box([0.07, 0.07, 0.42], CREAM, { at: [x, T + 0.35, 0.35], rot: [0, 0.3 * (i - 2), 0] })); // something wrapped
  return k;
}

/** The stage, `9` wide, with a shell of boards behind it and lamps along its edge. */
export function stage() {
  const k = new Kit(), w = 9, d = 5; k.box([w, 0.7, d], DARK, { at: [0, 0.35, 0], vary: 0.05 }); for (let i = 0; i < 18; i++) k.box([w / 18 - 0.02, 0.07, d + 0.1], PLANK, { at: [-w / 2 + (i + 0.5) * w / 18, 0.73, 0], vary: 0.12 });
  for (let i = 0; i < 13; i++) { const a = (i / 12) * Math.PI, x = -Math.cos(a) * 4.3, y = 0.7 + Math.sin(a) * 3.7; k.box([1.18, 0.14, 4.0], i % 2 ? RED : CREAM, { at: [x, y, -0.6], rot: [0, 0, a + Math.PI / 2], vary: 0.03 }); if (i > 2 && i < 10) k.box([1.24, 0.26, 4.2], SNOW, { at: [x * 1.04, y + 0.16 * Math.sin(a), -0.6], rot: [0, 0, a + Math.PI / 2] }); if (i > 0 && i < 12) k.ball(0.11, GLOW, { at: [x * 0.97, 0.7 + Math.sin(a) * 3.58, 1.46], mat: 'glow' }); }
  { const s = new THREE.Shape(); s.absarc(0, 0, 4.1, 0, Math.PI); k.add(new THREE.ShapeGeometry(s, 20), '#2f3b55', { at: [0, 0.7, -2.4], skin: 'cloth' }); for (let i = 0; i < 26; i++) { const a = 0.25 + (i * 0.618 % 1) * 2.6, r = 1.4 + 2.4 * (i * 0.37 % 1); k.ball(0.045, GLOW, { at: [Math.cos(a) * r, 0.7 + Math.sin(a) * r, -2.36], mat: 'glow', scale: [1, 1, 0.4] }); } }
  for (let i = 0; i < 7; i++) k.cyl(0.13, 0.1, 0.18, IRON, { at: [-3.9 + i * 1.3, 0.85, d / 2 - 0.2], sides: 8, rot: [-0.5, 0, 0] }).ball(0.08, GLOW, { at: [-3.9 + i * 1.3, 0.92, d / 2 - 0.27], mat: 'glow' });
  for (let i = 0; i < 3; i++) k.box([1.5, 0.23, 0.35], PLANK, { at: [w / 2 - 1.2, 0.12 + i * 0.23, d / 2 + 0.95 - i * 0.35] });
  return k;
}
/** One of the band: a snowman with something to play. `what`: guitar, drums or accordion. */
export function player(what) {
  const k = new Kit(), body = new THREE.Group(); k.ball(0.42, SNOW, { at: [0, 0.38, 0] }).ball(0.31, SNOW, { at: [0, 0.95, 0] }).ball(0.23, SNOW, { at: [0, 1.38, 0] });
  k.add(new THREE.ConeGeometry(0.045, 0.3, 7), '#e07a22', { at: [0, 1.38, 0.33], rot: [Math.PI / 2, 0, 0] }); for (const s of SIDES) k.ball(0.028, BLACK, { at: [s * 0.08, 1.45, 0.2] }); for (let i = 0; i < 5; i++) k.ball(0.017, BLACK, { at: [(i - 2) * 0.045, 1.29 + 0.012 * (i - 2) ** 2, 0.2] });
  const hat = { guitar: () => k.cyl(0.24, 0.24, 0.03, BLACK, { at: [0, 1.58, 0] }).cyl(0.16, 0.17, 0.3, BLACK, { at: [0, 1.73, 0] }).cyl(0.172, 0.172, 0.05, RED, { at: [0, 1.62, 0] }), drums: () => k.box([0.4, 0.07, 0.06], BLACK, { at: [0, 1.46, 0.2] }).cyl(0.2, 0.22, 0.12, TEAL, { at: [0, 1.58, 0] }), accordion: () => k.cyl(0.23, 0.25, 0.09, '#8a2f35', { at: [0.04, 1.6, 0], rot: [0, 0, -0.15] }).ball(0.04, '#8a2f35', { at: [0.05, 1.67, 0] }) };
  hat[what](); const arms = [];
  if (what === 'drums') { k.cyl(0.3, 0.3, 0.36, RED, { at: [0, 0.45, 0.72], rot: [Math.PI / 2, 0, 0], sides: 18 }).cyl(0.28, 0.28, 0.38, CREAM, { at: [0, 0.45, 0.72], rot: [Math.PI / 2, 0, 0], sides: 18 }); for (const s of SIDES) k.cyl(0.18, 0.18, 0.17, RED, { at: [s * 0.36, 0.85, 0.58], sides: 14 }).cyl(0.19, 0.19, 0.03, CREAM, { at: [s * 0.36, 0.94, 0.58], sides: 14 }).cyl(0.23, 0.23, 0.015, GOLD, { at: [s * 0.72, 1.12, 0.45], sides: 16, mat: 'metal' }).cyl(0.012, 0.012, 1.1, STEEL, { at: [s * 0.72, 0.56, 0.45], sides: 5 }); }
  for (const s of SIDES) { const a = new Kit(), g = new THREE.Group(); g.position.set(s * 0.27, 1.02, 0.05); if (what === 'drums') a.pipe([[0, 0, 0], [s * 0.12, -0.05, 0.25], [s * 0.05, 0.06, 0.5]], 0.018, '#4a3022'); else a.pipe([[0, 0, 0], [s * 0.16, -0.12, 0.2], [s * (what === 'guitar' && s > 0 ? 0.24 : 0.02), -0.05, 0.36]], 0.018, '#4a3022'); g.add(a.build()); body.add(g); arms.push(g); }
  if (what === 'guitar') { const o = { rot: [Math.PI / 2, 0, 0], sides: 16 }; k.cyl(0.17, 0.17, 0.08, '#a5673a', { at: [-0.1, 0.82, 0.38], ...o }).cyl(0.13, 0.13, 0.08, '#a5673a', { at: [0.1, 0.92, 0.38], ...o }).cyl(0.055, 0.055, 0.09, BLACK, { at: [0.0, 0.87, 0.385], ...o }).box([0.62, 0.05, 0.04], DARK, { at: [0.42, 1.07, 0.41], rot: [0, 0, 0.46] }).box([0.13, 0.08, 0.04], BLACK, { at: [0.72, 1.215, 0.41], rot: [0, 0, 0.46] }); }
  if (what === 'accordion') for (let i = 0; i < 7; i++) k.box([0.05, 0.34 - 0.03 * (i % 2), 0.2], i === 0 || i === 6 ? '#8a2f35' : i % 2 ? CREAM : BLACK, { at: [(i - 3) * 0.065, 0.92, 0.36] });
  body.add(k.build()); return { body, arms };
}

/** The tub of the hot spring: boulders round the water, a deck to get in by, a rail with towels, and what you have to be. Radius `r`. */
export function spring(r) {
  const k = new Kit(); for (let i = 0; i < 17; i++) { const a = (i / 17) * TAU, big = 0.55 + 0.3 * ((i * 0.618) % 1); if (Math.abs(((a - Math.PI / 2 + Math.PI) % TAU + TAU) % TAU - Math.PI) < 0.42) continue; k.ball(big, '#9c8468', { at: [Math.cos(a) * (r + 0.32), 0.2, Math.sin(a) * (r + 0.32)], scale: [1.1, 0.95, 0.9], detail: 1, vary: 0.12 }); if (i % 3) k.ball(big * 0.8, SNOW, { at: [Math.cos(a) * (r + 0.5), 0.2 + big * 0.62, Math.sin(a) * (r + 0.5)], scale: [1.1, 0.4, 0.95] }); }
  k.cyl(r + 0.2, r + 0.2, 0.55, '#8d8276', { at: [0, 0.2, 0], sides: 30, vary: 0.08 }).cyl(r, r, 0.04, '#4fb8c4', { at: [0, 0.5, 0], sides: 36, skin: 'water' });
  for (let i = 0; i < 6; i++) k.box([2.6, 0.12, 0.38], PLANK, { at: [0, 0.42 - i * 0.055, r + 0.35 + i * 0.4], vary: 0.1 });
  for (const s of SIDES) k.box([0.14, 2.5, 0.14], DARK, { at: [s * 1.6, 1.25, r + 1.5] }).box([0.24, 0.3, 0.24], GLOW, { at: [s * 1.6, 2.65, r + 1.5], mat: 'glow' }).ball(0.16, SNOW, { at: [s * 1.6, 2.88, r + 1.5], scale: [1, 0.6, 1] });
  k.box([3.6, 0.13, 0.13], DARK, { at: [0, 2.35, r + 1.5] }); for (const [x, c] of [[-3.1, '#f0e4da'], [-3.6, '#7fb0b8']]) k.box([0.42, 0.75, 0.05], c, { at: [x, 0.72, r + 0.6], skin: 'cloth' }); k.box([1.5, 0.06, 0.06], WOOD, { at: [-3.35, 1.1, r + 0.6] }); for (const x of [-4.05, -2.65]) k.box([0.08, 1.15, 0.08], WOOD, { at: [x, 0.57, r + 0.6] });
  return k;
}
/** An ice-blue bottle, two glasses and a duck: what floats about in it. */
export const duck = () => new Kit().ball(0.13, '#f2c230', { at: [0, 0.06, 0], scale: [1, 0.8, 1.25] }).ball(0.085, '#f2c230', { at: [0, 0.2, 0.1] }).box([0.06, 0.025, 0.07], '#e07a22', { at: [0, 0.19, 0.19] }).build();

/** The tower: a stone foot, timber above, four clock faces, an open room for the bell with a floor to stand on at `h`. */
export function tower(h) {
  const k = new Kit(), w = 4.4; k.box([w + 0.7, 5.2, w + 0.7], STONE, { at: [0, -0.4, 0], vary: 0.13 }).box([w + 1, 0.3, w + 1], '#8d8276', { at: [0, 2.3, 0], vary: 0.1 });
  for (let y = 2.4; y < h - 0.5; y += 0.36) k.box([w, 0.35, w], '#dccba6', { at: [0, y + 0.18, 0], vary: 0.015 });
  for (const x of SIDES) for (const z of SIDES) k.box([0.34, h - 2.4, 0.34], DARK, { at: [x * w / 2, 2.4 + (h - 2.4) / 2, z * w / 2] });
  const face = (i, f) => { const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); f((u, y, o) => [u * c + (w / 2 + o) * s, y, -u * s + (w / 2 + o) * c], a); };
  for (let i = 0; i < 4; i++) face(i, (at, a) => {
    for (const y of [5.4, h - 0.7]) k.box([w + 0.1, 0.26, 0.2], DARK, { at: at(0, y, 0.02), rot: [0, a, 0] }); for (const s of SIDES) k.box([0.2, 3.1, 0.16], DARK, { at: at(s * 1.1, 4.0, 0.01), rot: [0, a, s * 0.72] });
    k.cyl(1.55, 1.55, 0.16, DARK, { at: at(0, 7.7, 0.08), rot: [Math.PI / 2, 0, -a], sides: 28 }).cyl(1.38, 1.38, 0.18, GLOW, { at: at(0, 7.7, 0.1), rot: [Math.PI / 2, 0, -a], sides: 28, mat: 'glow', skin: 'lamp' });
    for (let j = 0; j < 12; j++) { const b = j * Math.PI / 6, r = j % 3 ? 1.2 : 1.14; k.box([j % 3 ? 0.06 : 0.1, j % 3 ? 0.14 : 0.28, 0.03], BLACK, { at: at(Math.sin(b) * r, 7.7 + Math.cos(b) * r, 0.21), rot: [0, a, 0].map((v, n) => (n === 2 ? -b : v)) }); }
    if (i % 2 === 0 || i === 3) k.box([0.8, 1.1, 0.1], CREAM, { at: at(0, 3.6, 0.02), rot: [0, a, 0] }).box([0.62, 0.92, 0.1], GLOW, { at: at(0, 3.6, 0.05), rot: [0, a, 0], mat: 'glow' });
  });
  k.box([1.5, 2.1, 0.14], DARK, { at: [0, 1.2, w / 2 + 0.38] }).box([1.2, 1.85, 0.12], '#6b3f2a', { at: [0, 1.1, w / 2 + 0.44], vary: 0.05 }).ball(0.06, GOLD, { at: [0.42, 1.1, w / 2 + 0.54] }).box([2.2, 0.2, 0.9], STONE, { at: [0, 0.05, w / 2 + 0.75] });
  k.box([6.2, 0.3, 6.2], DARK, { at: [0, h - 0.4, 0] }).box([6.3, 0.34, 6.3], SNOW, { at: [0, h - 0.17, 0] }); // where she stands
  for (const x of SIDES) for (const z of SIDES) k.box([0.24, 3.4, 0.24], DARK, { at: [x * 1.75, h + 1.5, z * 1.75] });
  for (const s of SIDES) { k.box([2.3, 0.14, 4.7], '#7a2f2a', { at: [s * 1.02, h + 4.05, 0], rot: [0, 0, -s * 0.72] }).box([2.4, 0.32, 4.8], SNOW, { at: [s * 1.02, h + 4.24, 0], rot: [0, 0, -s * 0.72] }); k.box([3.7, 0.22, 0.22], DARK, { at: [0, h + 3.1, s * 1.75] }).box([0.22, 0.22, 3.7], DARK, { at: [s * 1.75, h + 3.1, 0] }); }
  k.cyl(0.05, 0.03, 1.1, GOLD, { at: [0, h + 5.4, 0], mat: 'metal', sides: 6 }).ball(0.16, GOLD, { at: [0, h + 5.95, 0], mat: 'metal' });
  return k;
}
export function bell() { const pts = [[0.05, 0], [0.24, -0.06], [0.33, -0.3], [0.38, -0.62], [0.52, -0.86], [0.55, -0.92], [0.46, -0.92]].map(([x, y]) => new THREE.Vector2(x, y)); return new Kit().add(new THREE.LatheGeometry(pts, 20), GOLD, { mat: 'metal' }).cyl(0.02, 0.02, 0.7, IRON, { at: [0, -0.5, 0], sides: 6 }).ball(0.1, IRON, { at: [0, -0.92, 0] }).build(); }
export const hand = (long, wide) => new Kit().box([wide, long, 0.035], BLACK, { at: [0, long * 0.42, 0] }).build();

/** What the statue stands on: polished stone, with a steel edge along both sides that a board likes. `l` long, `w` wide, `h` high. */
export function plinth(w, h, l) {
  const k = new Kit(); k.box([w, 0.24, l], '#8d8276', { at: [0, 0.08, 0], vary: 0.06 }).box([w - 0.2, h - 0.1, l - 0.2], STONE, { at: [0, h / 2, 0], vary: 0.09 }).box([1.7, 0.5, 1.7], '#8d8276', { at: [0, h + 0.25, 0], vary: 0.06 });
  for (const s of SIDES) k.box([0.12, 0.12, l], STEEL, { at: [s * (w / 2 - 0.06), h - 0.05, 0], mat: 'metal' }); return k;
}

/** The engine and the carriages of the little train. */
export function engine() {
  const k = new Kit(), R = '#b3312c'; k.box([1.3, 0.2, 2.9], BLACK, { at: [0, 0.55, 0] }).cyl(0.5, 0.5, 1.7, R, { at: [0, 1.12, 0.55], rot: [Math.PI / 2, 0, 0], sides: 18 }).cyl(0.53, 0.53, 0.08, GOLD, { at: [0, 1.12, 0.9], rot: [Math.PI / 2, 0, 0], sides: 18, mat: 'metal' }).cyl(0.44, 0.44, 0.1, BLACK, { at: [0, 1.12, 1.42], rot: [Math.PI / 2, 0, 0], sides: 18 });
  k.cyl(0.13, 0.1, 0.55, BLACK, { at: [0, 1.8, 1.0], sides: 12 }).cyl(0.13, 0.21, 0.2, GOLD, { at: [0, 2.12, 1.0], sides: 12, mat: 'metal' }).ball(0.2, GOLD, { at: [0, 1.62, 0.25], mat: 'metal', scale: [1, 0.9, 1] }).ball(0.15, GLOW, { at: [0, 1.62, 1.42], mat: 'glow' });
  k.box([1.35, 1.0, 1.05], R, { at: [0, 1.15, -0.85], vary: 0.02 }); for (const x of SIDES) for (const z of [-1.3, -0.4]) k.box([0.1, 0.75, 0.1], R, { at: [x * 0.6, 1.95, z] }); k.box([1.6, 0.1, 1.35], BLACK, { at: [0, 2.36, -0.85] }).box([1.6, 0.2, 1.35], SNOW, { at: [0, 2.5, -0.85] });
  k.add(new THREE.ConeGeometry(0.75, 0.55, 4), GOLD, { at: [0, 0.36, 1.6], rot: [0, Math.PI / 4, 0], scale: [1, 1, 0.7], mat: 'metal' }); for (const x of SIDES) for (const z of [0.95, 0.15, -0.85]) k.cyl(0.32, 0.32, 0.1, '#8a2f2a', { at: [x * 0.62, 0.32, z], rot: [0, 0, Math.PI / 2], sides: 16 }).cyl(0.1, 0.1, 0.14, GOLD, { at: [x * 0.64, 0.32, z], rot: [0, 0, Math.PI / 2], sides: 8, mat: 'metal' });
  return k.build();
}
export function carriage(colour) {
  const k = new Kit(); k.box([1.3, 0.18, 2.7], BLACK, { at: [0, 0.55, 0] }).box([1.35, 0.55, 2.6], colour, { at: [0, 0.9, 0], vary: 0.02 }).box([1.4, 0.07, 2.66], GOLD, { at: [0, 1.19, 0], mat: 'metal' }); for (const z of [-0.85, 0.1, 1.05]) k.box([1.1, 0.1, 0.42], PLANK, { at: [0, 1.22, z - 0.2] }).box([1.1, 0.42, 0.07], PLANK, { at: [0, 1.45, z - 0.42] });
  for (const x of SIDES) { for (const z of [-1.2, 1.2]) k.box([0.08, 1.3, 0.08], BLACK, { at: [x * 0.6, 1.75, z] }); for (const z of [-0.8, 0.8]) k.cyl(0.28, 0.28, 0.1, BLACK, { at: [x * 0.6, 0.29, z], rot: [0, 0, Math.PI / 2], sides: 14 }); k.box([0.12, 0.05, 2.9], '#c23f2f', { at: [x * 0.72, 2.46, 0] }); }
  k.box([1.55, 0.1, 2.9], colour, { at: [0, 2.42, 0], vary: 0.02 }).box([0.14, 0.1, 2.9], STEEL, { at: [0, 2.51, 0], mat: 'metal' }); for (const z of SIDES) k.box([0.16, 0.2, 0.16], GLOW, { at: [0, 2.2, z * 1.2], mat: 'glow' });
  return k.build();
}
export function halt() { const k = new Kit(); k.box([2, 0.3, 5.4], STONE, { at: [0, 0.13, 0], vary: 0.09 }).box([1.9, 0.06, 5.3], PLANK, { at: [0, 0.3, 0], vary: 0.1 }); for (const z of [-2.1, 2.1]) k.box([0.16, 2.6, 0.16], DARK, { at: [-0.6, 1.6, z] }); k.box([2, 0.1, 5.2], DARK, { at: [0, 2.95, 0], rot: [0, 0, 0.12] }).box([2.1, 0.26, 5.3], SNOW, { at: [0, 3.12, 0], rot: [0, 0, 0.12] }).box([0.45, 0.1, 2.2], PLANK, { at: [-0.55, 0.78, 0] }).box([0.1, 0.5, 2.2], PLANK, { at: [-0.78, 1.1, 0] }).box([0.24, 0.3, 0.24], GLOW, { at: [0.3, 2.68, 0], mat: 'glow' }); return k; }

/** The cannon, pointing along +z and up by `tilt`. */
export function cannon(tilt) {
  const g = new THREE.Group(), base = new Kit(), k = new Kit(), R = '#c8432f'; base.box([3.4, 0.4, 3.6], WOOD, { at: [0, 0.2, 0], vary: 0.09 }); for (const s of SIDES) base.box([0.3, 1.5, 1.7], DARK, { at: [s * 1.12, 1.1, -0.2] }).cyl(0.75, 0.75, 0.24, WOOD, { at: [s * 1.42, 0.78, -0.2], rot: [0, 0, Math.PI / 2], sides: 18 }).cyl(0.6, 0.6, 0.26, DARK, { at: [s * 1.42, 0.78, -0.2], rot: [0, 0, Math.PI / 2], sides: 18 }).cyl(0.14, 0.14, 0.32, GOLD, { at: [s * 1.43, 0.78, -0.2], rot: [0, 0, Math.PI / 2], sides: 10, mat: 'metal' });
  for (let i = 0; i < 6; i++) base.ball(0.36, SNOW, { at: [-2.3 + (i % 3) * 0.66 - (i > 2 && i < 5 ? -0.33 : 0) - (i === 5 ? 0.66 : 0), 0.34 + (i > 2 ? 0.55 : 0) + (i === 5 ? 0.5 : 0), 1.5 - (i > 2 ? 0.1 : 0)] });
  const o = { rot: [Math.PI / 2, 0, 0], sides: 22 }; k.cyl(0.85, 0.7, 3.4, R, { at: [0, 0, 0.7], ...o, vary: 0.02 }).ball(0.86, R, { at: [0, 0, -1.0], scale: [1, 1, 0.8] }).cyl(0.62, 0.62, 0.1, '#17130f', { at: [0, 0, 2.4], ...o }).torus(0.7, 0.12, GOLD, { at: [0, 0, 2.38], mat: 'metal', sides: 24 }); for (const z of [-0.6, 0.6, 1.6]) k.torus(0.84 - 0.05 * (z + 0.6), 0.06, GOLD, { at: [0, 0, z], mat: 'metal', sides: 24 }); k.pipe([[0, 0.75, -1.1], [0.05, 1.05, -1.25], [0.2, 1.2, -1.4]], 0.03, CREAM);
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5; k.box([0.09, 0.09, 0.03], CREAM, { at: [Math.cos(a) * 0.3 + 0.0, 0.79 + Math.sin(a) * 0.0, 0.1 + Math.sin(a) * 0.3], scale: [2, 0.6, 5] }); }
  const barrel = k.build(); barrel.position.y = 1.6; barrel.rotation.x = -tilt; g.add(base.build(), barrel); return { g, barrel };
}

/** Clear blue ice with a light somewhere in it. */
export function palace() {
  const k = new Kit(), A = '#cfe2f2', B = '#a9d3ee', glow = '#7fd0ff', wall = (w, h, d, x, y, z, r = 0) => k.box([w, h, d], ICE, { at: [x, y, z], rot: [0, r, 0], vary: 0.04 });
  k.box([15, 0.4, 13], A, { at: [0, -0.16, 0], vary: 0.03 }).cyl(6, 6, 0.06, B, { at: [0, 0.03, 0.4], sides: 36, skin: 'ice' });
  wall(14, 5, 0.8, 0, 2.8, -5.6); for (const s of SIDES) { wall(0.8, 5, 10.4, s * 6.6, 2.8, -0.4); wall(3.7, 5, 0.8, s * 4.6, 2.8, 4.9); } wall(5.6, 1.4, 0.8, 0, 4.7, 4.9);
  for (const s of SIDES) k.box([0.5, 3.7, 1.1], B, { at: [s * 2.65, 2.2, 4.9], skin: 'ice' }); for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; k.box([1.15, 0.3, 1.1], B, { at: [-Math.cos(a) * 2.6, 3.6 + Math.sin(a) * 0.75, 4.95], rot: [0, 0, Math.PI / 2 + a], skin: 'ice' }); }
  const spire = (x, z, r, h, top) => { k.cyl(r * 1.12, r, h, ICE, { at: [x, h / 2, z], sides: 9, vary: 0.05 }).torus(r * 1.08, 0.12, B, { at: [x, h, z], rot: [Math.PI / 2, 0, 0], sides: 18, skin: 'ice' }).add(new THREE.ConeGeometry(r * 1.25, top, 9), A, { at: [x, h + top / 2, z], skin: 'ice' }).add(new THREE.OctahedronGeometry(0.28), glow, { at: [x, h + top + 0.2, z], scale: [0.8, 1.8, 0.8], mat: 'glow' }); for (let i = 0; i < 3; i++) { const a = 0.6 + i * 2.1; k.box([0.32, 0.9, 0.12], glow, { at: [x + Math.sin(a) * r, h * 0.72, z + Math.cos(a) * r], rot: [0, a, 0], mat: 'glow' }); } };
  for (const s of SIDES) { spire(s * 6.6, 4.9, 1.25, 6.6, 3.2); spire(s * 6.6, -5.6, 1.4, 8.2, 4); } spire(0, -5.8, 1.9, 10.4, 5.2);
  for (let i = 0; i < 9; i++) for (const s of SIDES) k.box([0.55, 0.6, 0.85], A, { at: [s * 6.6, 5.6, -4.2 + i * 1.0], skin: 'ice' }); for (const x of [-4.2, -3.1, 3.1, 4.2]) k.box([0.55, 0.6, 0.85], A, { at: [x, 5.7, 4.9], skin: 'ice' });
  for (const s of SIDES) for (const z of [-3, 0, 3]) k.cyl(0.32, 0.26, 3.6, B, { at: [s * 4.5, 2.1, z], sides: 8, skin: 'ice' }).add(new THREE.OctahedronGeometry(0.26), glow, { at: [s * 4.5, 4.25, z], scale: [1, 1.6, 1], mat: 'glow' }).cyl(0.5, 0.4, 0.3, A, { at: [s * 4.5, 0.18, z], sides: 8, skin: 'ice' });
  // the throne: three steps, and a back of splinters
  for (let i = 0; i < 3; i++) k.box([4 - i * 0.7, 0.2, 3.2 - i * 0.6], i % 2 ? A : B, { at: [0, 0.12 + i * 0.2, -3.5], skin: 'ice' }); k.box([1.5, 0.52, 1], ICE, { at: [0, 0.87, -3.7] }); for (const s of SIDES) k.box([0.26, 0.95, 1], B, { at: [s * 0.82, 1.07, -3.7], skin: 'ice' }).ball(0.17, glow, { at: [s * 0.82, 1.62, -3.25], mat: 'glow' });
  for (let i = -4; i <= 4; i++) k.add(new THREE.ConeGeometry(0.24, 3.4 - Math.abs(i) * 0.42, 5), i % 2 ? B : A, { at: [i * 0.23, 0.87 + (3.4 - Math.abs(i) * 0.42) / 2, -4.25], rot: [0, i, -i * 0.09], skin: 'ice' }); k.box([1.35, 0.1, 0.85], '#4a6fb0', { at: [0, 1.17, -3.65], skin: 'cloth' });
  k.box([1.7, 0.03, 7.2], '#4a6fb0', { at: [0, 0.07, 1.8], skin: 'cloth', vary: 0.02 });
  return k;
}
