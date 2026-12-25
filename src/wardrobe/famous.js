import * as THREE from 'three';
import { armLine } from '../resort/people/bodies.js';
import { belt, fur, reach, ring, sheet, strip, with_ } from './body.js';
import { chevron, lenses, pouch } from './outfits.js';
import { HIP, ruff, smooth, star } from './riding.js';

/**
 * Eighteen more, after characters everybody knows: dressed for the mountain, like the others (outfits.js, riding.js), and nearly all of them earned out there
 * (eggs.js). `mane` is hair that is really loose, `eyes` the colour of them, `friend` and `lights` what goes about with her (loose.js).
 */
const q = (c) => new THREE.Color(c), side = [-1, 1], bone = (n, s) => `${n}.${s > 0 ? 'L' : 'R'}`, { smoothstep } = THREE.MathUtils;
const BLACK = q('#1d1b22'), WHITE = q('#f1eef2'), GOLD = '#e6b23c';
/** A skirt over her trousers: it goes with her thighs, the more the lower down. `hem`: its height; `edge`: another colour for the last bit of it. */
const skirt = (t, color, { top = 1.055, hem = 0.80, wide = 0.262, deep = 0.225, pleats = 24, wave = 0.05, edge = null, gap = 0, up = 0.026 } = {}) => {
  const hold = (x, y) => { const k = (1 - smoothstep(y, 0.80, 1.02)) * 0.66, s = smoothstep(x, -0.09, 0.09); return [['hips', 1 - k], ['thigh.L', k * s], ['thigh.R', k * (1 - s)]]; }, c = typeof color === 'function' ? color : () => q(color), at = (u) => [top + (hem - top) * u, 0.176 + (wide - 0.176) * u ** 0.8, 0.140 + (deep - 0.140) * u ** 0.8, -0.004];
  t.round([0, 0.33, 0.66, 1 - up / (top - hem), 1].map(at), (y, x, z) => (edge && y < hem + up ? q(edge) : c(y, x, z)), hold, { sides: pleats, wave, gap }); t.round([1, 0.66, 0.33, 0].map((u) => at(u).map((v, i) => (i === 1 || i === 2 ? v - 0.005 : v))), (y, x, z) => c(y, x, z).clone().multiplyScalar(0.6), hold, { sides: pleats, wave, gap });
};
/** The tails of an open coat, from her waist down behind her, `a` radians of her left free in front. */
const tails = (t, color, { hem = 0.62, open = 1.5, top = 1.075, lining = null } = {}) => { const hold = (x, y) => { const k = (1 - smoothstep(y, 0.72, 1.0)) * 0.55, s = smoothstep(x, -0.09, 0.09); return [['hips', 1 - k], ['thigh.L', k * s], ['thigh.R', k * (1 - s)]]; }, rows = (d) => [0, 0.25, 0.5, 0.75, 1].map((u) => [top + (hem - top) * u, 0.190 + 0.075 * u - d, 0.155 + 0.085 * u - d, -0.012]); t.round(rows(0), color, hold, { sides: 18, gap: open, wave: 0.02 }); t.round(rows(0.006).reverse(), lining ?? q(color).multiplyScalar(0.6), hold, { sides: 18, gap: open, wave: 0.02 }); };
/** Puffed at the shoulders. */
const puffs = (t, color, r = 0.082) => { for (const s of side) t.ball(r, [s * 0.185, 1.415, -0.006], color, bone('shoulder', s), [1.05, 0.88, 1.0], 2); };
/** A band round an arm, at x. */
export const band = (t, x, color, r = 0.066, w = 0.012, s = 0) => { for (const f of s ? [s] : side) t.add(new THREE.TorusGeometry(r, w, 6, 16).rotateY(Math.PI / 2).translate(f * x, armLine(x), 0), color, with_(t, 'SLEEVES'), 0.04); };
/** Two buns, one on each side of the top of her head. */
const buns = (t, color, r, x = 0.082, y = 1.862, z = -0.012) => { for (const s of side) t.ball(r, [s * x, y, z], color, 'head', [1, 1, 1], 2); };
/** Hair cut straight, or in points, over her forehead: a row of locks from ear to ear. */
export const fringe = (t, color, { n = 9, long = 0.066, from = 0.95, y = 1.842, wide = 0.024, dark = null, blunt = 0 } = {}) => { if (t.springs) return; for (let i = 0; i < n; i++) { const u = i / (n - 1), a = -from + 2 * from * u, l = long * (0.92 + 0.16 * Math.sin(i * 4.1)) + 0.012 * Math.abs(u - 0.5), w = wide * 1.5, at = (k, h) => [Math.sin(a) * 0.094 * k, h, -0.004 + Math.cos(a) * 0.122 * k], p = [at(0.62, y + 0.034), at(0.99, y + 0.006), at(1.13, y - l * 0.62), at(1.09, y - l * 1.18)], half = [w * 0.7, w, w * 0.86, Math.max(0.001, w * blunt)], c = Math.cos(a), d = Math.sin(a);
  const rows = p.map(([X, Y, Z], j) => [-1, 0, 1].map((k) => [X + c * half[j] * k + d * (k ? 0 : 0.010), Y, Z - d * half[j] * k + c * (k ? 0 : 0.010)])); for (const [r, m] of [[rows, 0], [rows.map((r) => [r[2], [r[1][0] - d * 0.014, r[1][1], r[1][2] - c * 0.014], r[0]]), 1]]) t.add(sheet(r), dark && i % 2 ? dark : color, 'head', m ? 0 : 0.10); } }; // a back as well: from behind you'd only see its outline
/** Two long locks beside her face. */
export const sides = (t, color, { long = 0.20, x = 0.098, r = 0.020 } = {}) => { if (t.springs) return; for (const s of side) smooth(t, [[s * x * 0.92, 1.815, 0.062], [s * (x + 0.008), 1.75, 0.070], [s * (x + 0.006), 1.80 - long * 0.7, 0.068], [s * (x - 0.004), 1.80 - long, 0.074]], [r * 0.7, r, r * 0.85, 0.002], color, 'head', 9, 6); };
/** Long hair down her back, `n` locks of it side by side. */
export const mane = (color, { n = 5, long = 0.46, r = 0.036, tip = null, dark = null, y = 1.80, spread = 0.034, joints = 6, way = 0.35 } = {}) => Array.from({ length: n }, (_, i) => { const u = i - (n - 1) / 2; return { at: [u * spread, y - 0.010 * Math.abs(u), -0.105 + 0.010 * Math.abs(u)], way: [u * 0.12, -1, -way], long: long * (1 - 0.05 * Math.abs(u) + 0.05 * (i % 2)), r, joints, shape: 'lock', color: dark && i % 2 ? dark : color, tip }; });
const HIPL = [['hips', 0.7], ['thigh.L', 0.3]];

export const FAMOUS = {
  // ---- white shirt, black tie, and a voice you do what it says. Takes after Makima
  makima: { hair: '#b8604f', deck: 'rings', under: 'tuck', gloves: BLACK, boots: BLACK, hood: () => BLACK, eyes: ['#c98a1c', '#f7dc6a'], bang: 'Bang',
    jacket: (x, y, z) => (z > 0 && Math.abs(x) < 0.040 + 0.16 * Math.max(0, y - 1.08) ? WHITE : BLACK), sleeves: () => BLACK, hips: () => BLACK, legs: () => BLACK,
    sew(t) {
      strip(t, [[0, 1.425, 0.012], [0, 1.40, 0.019], [0, 1.385, 0.012], [0, 1.17, 0.024], [0, 1.135, 0.003]], '#141218', { lift: 0.009, puff: 0.005 }); for (const s of side) strip(t, [[s * 0.012, 1.425, 0.016], [s * 0.058, 1.375, 0.004]], '#ffffff', { lift: 0.012, across: 2 });
      for (const s of side) strip(t, [[s * 0.098, 1.42, 0.020], [s * 0.078, 1.30, 0.026], [s * 0.046, 1.10, 0.008]], '#2b2833', { lift: 0.010, puff: 0.004, across: 2 }); belt(t, 1.062, 0.012, '#3a3540'); t.box([0.034, 0.028, 0.010], [0, 1.062, reach(t, 0, 1.062) + 0.012], '#b9bccb', 'spine'); tails(t, '#1d1b22', { lining: '#3b2226' });
    },
    crown(t) { fringe(t, '#c06a57', { dark: '#a95544', n: 11, long: 0.072 }); sides(t, '#b8604f', { long: 0.17 }); },
    mane: [{ at: [0, 1.735, -0.130], way: [0, -1, -0.30], long: 0.50, r: 0.034, joints: 6, shape: 'plait', color: '#b8604f', tip: '#c98270', ties: [[0.90, '#1d1b22', 1.0]] }] },

  // ---- black, white hair, and a blindfold she can see through. She says. Takes after 2B
  yorha: { hair: '#dfe0e6', deck: 'machine', under: 'tuck', gloves: BLACK, boots: q('#26242b'), hood: () => BLACK,
    jacket: (x, y, z) => (z > 0 && Math.abs(x) < 0.034 && y > 1.34 ? q('#e9e6ea') : BLACK), sleeves: (x) => (Math.abs(x) > 0.60 && Math.abs(x) < 0.635 ? q('#e9e6ea') : BLACK), hips: () => BLACK, legs: (x, y) => (Math.abs(y - 0.47) < 0.022 ? q('#5a5662') : BLACK),
    sew(t) {
      puffs(t, '#232028', 0.080); band(t, 0.30, '#6a6670', 0.070, 0.006); skirt(t, '#1d1b22', { hem: 0.83, edge: '#8a8790', up: 0.014, pleats: 26, wave: 0.07 }); belt(t, 1.070, 0.015, '#3a3742'); for (const s of side) chevron(t, 1.16 + 0.02 * s, '#6a6670', 0.004, 0.9, 0.11);
      const x = -0.215, go = (g) => g.rotateX(0.5).rotateZ(-0.05).translate(x - 0.045, 0.86, -0.04); t.add(go(new THREE.BoxGeometry(0.018, 0.56, 0.040)), '#e9e6ea', HIP, 0.03).add(go(new THREE.BoxGeometry(0.030, 0.030, 0.090).translate(0, 0.19, 0)), '#c9b26a', HIP, 0.03).add(go(new THREE.CylinderGeometry(0.011, 0.011, 0.17, 8).translate(0, 0.29, 0)), '#2a2830', HIP, 0.03); // a white sword, for politeness
    },
    crown(t) { // tied over her eyes
      t.add(new THREE.CylinderGeometry(0.110, 0.108, 0.060, 20, 1, true, -1.25, 2.5).scale(0.90, 1, 1.09).translate(0, 1.706, 0), '#141217', 'head', 0.03); t.shell(q('#141217'), () => 1.722, { thick: 0.036, top: 0.10, rings: 1, jitter: 0, from: 1.2, to: 6.2832 - 1.2 }); for (const s of side) smooth(t, [[s * 0.012, 1.735, -0.150], [s * 0.030, 1.70, -0.175], [s * 0.045, 1.62, -0.178]], [0.010, 0.013, 0.003], '#141217', 'head', 6, 5);
      fringe(t, '#e9eaf0', { dark: '#cfd1da', n: 9, long: 0.060 }); sides(t, '#dfe0e6', { long: 0.17, r: 0.024 }); t.shell(q('#1d1b22'), () => 1.838, { thick: 0.050, top: 0.93, rings: 1, jitter: 0, from: 5.0, to: 7.56 });
    },
    mane: mane('#dfe0e6', { n: 5, long: 0.19, r: 0.036, dark: '#c9cbd5', joints: 3, y: 1.76, way: 0.1 }), friend: [0.40, 1.62, -0.10] },

  // ---- two teal pigtails down to her knees, and a song in her head. Takes after Hatsune Miku
  miku: { hair: '#2bbdb5', deck: 'leeks', eyes: ['#1f7d8c', '#7fe6dd'], under: 'tuck', gloves: BLACK, boots: q('#23222a'), hood: () => q('#8f959e'),
    jacket: (x, y, z) => (y < 1.085 ? q('#2bbdb5') : z > 0 && Math.abs(x) < 0.007 ? q('#2bbdb5') : q('#9ea4ad')), sleeves: (x) => (Math.abs(x) > 0.38 ? (Math.abs(x) < 0.405 || Math.abs(x) > 0.655 ? q('#2bbdb5') : q('#23222a')) : q('#e8cbb4')), hips: () => q('#23222a'), legs: (x, y) => (y > 0.62 ? q('#8f959e') : y > 0.59 ? q('#2bbdb5') : q('#23222a')),
    sew(t) {
      strip(t, [[0, 1.425, 0.012], [0, 1.39, 0.016], [0, 1.20, 0.024], [0, 1.165, 0.003]], '#2bbdb5', { lift: 0.010, puff: 0.005 }); for (const y of [1.255, 1.235]) t.box([0.030, 0.005, 0.005], [0, y, reach(t, 0, y) + 0.018], '#f2d24a', 'chest');
      skirt(t, '#23222a', { hem: 0.835, edge: '#2bbdb5', pleats: 22, wave: 0.10 }); belt(t, 1.062, 0.010, '#c9ced6'); for (const s of side) { for (const [x, c] of [[0.46, '#5fe0d8'], [0.50, '#f0508f'], [0.54, '#5fe0d8']]) t.box([0.020, 0.008, 0.030], [s * x, armLine(x) + 0.066, 0], c, bone('forearm', s)); }
    },
    crown(t) {
      fringe(t, '#38ccc3', { dark: '#27aca5', n: 9, long: 0.070 }); sides(t, '#2bbdb5', { long: 0.24 });
      for (const s of side) { t.add(new THREE.BoxGeometry(0.052, 0.062, 0.062).rotateZ(s * 0.35).translate(s * 0.116, 1.838, -0.052), '#23222a', 'head', 0.02).add(new THREE.BoxGeometry(0.030, 0.068, 0.068).rotateZ(s * 0.35).translate(s * 0.116, 1.838, -0.052), '#f0508f', 'head', 0.02); t.add(new THREE.CylinderGeometry(0.030, 0.030, 0.024, 14).rotateZ(Math.PI / 2).translate(s * 0.112, 1.725, 0.004), '#23222a', 'head', 0.03).add(new THREE.CylinderGeometry(0.018, 0.018, 0.028, 12).rotateZ(Math.PI / 2).translate(s * 0.113, 1.725, 0.004), '#f0508f', 'head', 0.03); }
      t.shell(q('#23222a'), () => 1.84, { thick: 0.034, top: 0.99, rings: 1, jitter: 0, from: 1.42, to: 1.72 }); smooth(t, [[0.110, 1.715, 0.015], [0.100, 1.670, 0.075], [0.055, 1.655, 0.118]], [0.005, 0.005, 0.005], '#23222a', 'head', 7, 5); t.ball(0.010, [0.052, 1.655, 0.120], '#f0508f', 'head');
    },
    mane: side.map((s) => ({ at: [s * 0.148, 1.815, -0.066], way: [s * 0.55, -0.80, -0.2], long: 1.12, r: 0.066, joints: 10, shape: 'tail', color: '#2bbdb5', tip: '#6fe6dd', firm: 0.35 })), bops: true },

  // ---- red, with horns. Somebody's darling. Takes after Zero Two
  zerotwo: { hair: '#ef8fb4', deck: 'darling', eyes: ['#1f8a7c', '#8fe6c8'], under: 'tuck', gloves: WHITE, boots: WHITE, hood: () => q('#c8202f'),
    jacket: (x, y, z) => { const v = y - 0.55 * Math.abs(x); return z > 0 && v > 1.33 ? WHITE : z > 0 && v > 1.30 ? q('#e0a83c') : Math.abs(x) > 0.135 && y < 1.32 ? BLACK : q('#c8202f'); }, sleeves: (x) => (Math.abs(x) > 0.58 ? WHITE : Math.abs(x) > 0.55 ? q('#e0a83c') : q('#c8202f')), hips: () => q('#c8202f'), legs: (x, y) => (y < 0.42 ? WHITE : y < 0.45 ? q('#e0a83c') : Math.abs(x) > 0.175 ? BLACK : q('#c8202f')),
    sew(t) { belt(t, 1.078, 0.012, '#1d1b22'); chevron(t, 1.13, '#e0a83c', 0.006, 0.35, 0.12); const z = reach(t, 0, 1.36) + 0.010; t.add(new THREE.OctahedronGeometry(0.022).scale(0.9, 1.2, 0.5).translate(0, 1.355, z), '#3fd0c0', 'chest', 0); puffs(t, '#d92f3c', 0.072); },
    crown(t) {
      fringe(t, '#f59dbf', { dark: '#e57fa6', n: 11, long: 0.066, wide: 0.022 }); sides(t, '#ef8fb4', { long: 0.22 }); t.shell(q('#f6f3f6'), () => 1.838, { thick: 0.052, top: 0.90, rings: 1, jitter: 0, from: 4.7, to: 7.86 });
      for (const s of side) t.tube([[s * 0.046, 1.862, 0.055], [s * 0.054, 1.900, 0.060], [s * 0.052, 1.928, 0.050]], [0.0135, 0.010, 0.001], '#e0303f', 'head', 7);
    },
    mane: mane('#ef8fb4', { n: 6, long: 0.62, r: 0.038, dark: '#e07fa6', tip: '#f8b9d0', joints: 7 }) },

  // ---- holsters, a plait, and somebody else's treasure. Takes after Lara Croft
  lara: { hair: '#5a3220', deck: 'temple', under: 'tuck', gloves: q('#23201f'), boots: q('#4a3022'), hood: () => q('#1f8d8a'),
    jacket: () => q('#27a19c'), sleeves: (x) => (Math.abs(x) > 0.34 ? q('#d9b190') : q('#27a19c')), hips: () => q('#7a5a3a'), legs: (x, y) => (y > 0.62 ? q('#7a5a3a') : y > 0.24 ? q('#3b2f2a') : q('#cfc6b4')),
    sew(t) {
      band(t, 0.345, '#1f7d7a', 0.074, 0.012); band(t, 0.66, '#23201f', 0.060, 0.012); belt(t, 1.060, 0.020, '#2b211c'); t.box([0.055, 0.044, 0.014], [0, 1.060, reach(t, 0, 1.060) + 0.014], '#c9a24e', 'spine');
      for (const f of [1, -1]) for (const s of side) strip(t, [[s * 0.100, 1.44, 0.012], [s * 0.108, 1.25, 0.012], [s * 0.120, 1.09, 0.012]], '#4a3022', { side: f, lift: 0.010 });
      for (const s of side) { const h = s > 0 ? HIPL : HIP, m = t.leg(0.76); for (const y of [0.80, 0.70]) t.add(new THREE.TorusGeometry(0.102, 0.008, 5, 16).rotateX(Math.PI / 2).scale(1, 1.4, 1.12).translate(s * m.x, y, m.z), '#2b211c', bone('thigh', s), 0.04); const go = (g) => g.rotateX(0.10).translate(s * (m.x + 0.112), 0.775, m.z + 0.01); t.add(go(new THREE.BoxGeometry(0.034, 0.150, 0.075)), '#2b211c', bone('thigh', s), 0.05).add(go(new THREE.BoxGeometry(0.026, 0.080, 0.036).rotateX(-0.35).translate(0, 0.105, -0.016)), '#8f939c', bone('thigh', s), 0.05).add(go(new THREE.BoxGeometry(0.040, 0.016, 0.080).translate(0, 0.040, 0)), '#c9a24e', bone('thigh', s), 0); }
    },
    crown(t) { fringe(t, '#6a3c26', { n: 5, from: 0.85, long: 0.050, dark: '#4d2a1a' }); lenses(t, { x: 0.042, y: 1.836, z: 0.108, r: 0.030, rim: '#c9a24e', glass: '#b8482e', tall: 0.95, turn: 0.42 }); t.box([0.024, 0.005, 0.005], [0, 1.838, 0.126], '#c9a24e', 'head'); },
    mane: [{ at: [0, 1.755, -0.128], way: [0, -1, -0.35], long: 0.58, r: 0.033, joints: 7, shape: 'plait', color: '#5a3220', tip: '#7a4a30', ties: [[0.03, '#1f7d7a', 1.15], [0.92, '#1f7d7a', 0.95]] }] },

  // ---- blue silk, two buns, and the strongest legs in the world. Takes after Chun-Li
  chunli: { hair: '#3a2318', deck: 'lightning', under: 'tuck', gloves: q('#2a58c4'), boots: WHITE, hood: () => q('#2a58c4'),
    jacket: (x, y, z) => (y > 1.425 ? q('#e6b23c') : q('#2a58c4')), sleeves: (x) => (Math.abs(x) < 0.30 ? q('#2a58c4') : Math.abs(x) < 0.325 ? q('#e6b23c') : q('#e9cdb6')), hips: () => q('#6a4632'), legs: (x, y) => (y < 0.42 ? WHITE : q('#6a4632')),
    sew(t) {
      puffs(t, '#2f63d8', 0.088); belt(t, 1.075, 0.026, '#f1eef2'); for (const s of side) smooth(t, [[s * 0.012, 1.075, -0.150], [s * 0.030, 0.97, -0.195], [s * 0.042, 0.84, -0.205]], [0.012, 0.024, 0.016], '#f1eef2', 'hips', 7, 5);
      strip(t, [[0.004, 1.42, 0.007], [0.075, 1.335, 0.007], [0.115, 1.22, 0.007]], GOLD, { lift: 0.009, across: 2 }); for (const [x, y] of [[-0.075, 1.31], [-0.055, 1.24], [-0.09, 1.18]]) t.add(star(0.017, 0.006).translate(x, y, reach(t, x, y) + 0.006), GOLD, 'chest', 0);
      // a panel before and one behind
      const panel = (f) => { const rows = [[1.050, 0.095, 0.150], [0.93, 0.108, 0.190], [0.80, 0.112, 0.215], [0.66, 0.098, 0.225], [0.585, 0.045, 0.224]].map(([y, w, z]) => Array.from({ length: 7 }, (_, i) => { const u = i / 3 - 1; return [f * u * w, y + (y < 0.62 ? 0.030 * u * u : 0), f * (z - 0.028 * u * u)]; })), hold = (x, y) => { const k = (1 - smoothstep(y, 0.72, 1.0)) * 0.5; return [['hips', 1 - k], ['thigh.L', k * 0.5], ['thigh.R', k * 0.5]]; }; const paint = (y, x) => (Math.abs(x) > 0.076 || y < 0.655 ? q(GOLD) : q('#2a58c4')); t.add(sheet(rows), paint, hold, 0.04).add(sheet(rows.map((r) => r.map(([x, y, z]) => [x, y, z - f * 0.005]).reverse())), '#1d3f94', hold, 0.03); }; panel(1); panel(-1);
      for (const s of side) { t.add(new THREE.CylinderGeometry(0.062, 0.066, 0.055, 14).rotateZ(Math.PI / 2).translate(s * 0.655, armLine(0.655), 0), '#5b6070', bone('forearm', s), 0.04); ring(8, (a) => t.add(new THREE.ConeGeometry(0.013, 0.042, 5).translate(0, 0.082, 0).rotateX(a).translate(s * 0.655, armLine(0.655), 0), '#e4e7ee', bone('forearm', s), 0)); }
    },
    crown(t) { fringe(t, '#4a2d20', { n: 9, long: 0.058, dark: '#38221a' }); sides(t, '#3a2318', { long: 0.15 }); buns(t, '#f1eef2', 0.043); for (const s of side) { t.add(new THREE.TorusGeometry(0.038, 0.007, 6, 16).rotateX(Math.PI / 2).rotateZ(-s * 0.7).translate(s * 0.068, 1.838, -0.012), '#e05a7a', 'head', 0); smooth(t, [[s * 0.098, 1.845, -0.030], [s * 0.132, 1.80, -0.040], [s * 0.138, 1.71, -0.036]], [0.006, 0.012, 0.004], '#f1eef2', 'head', 7, 5); } } },

  // ---- pink, a crown, and nobody in another castle. Takes after Princess Peach
  peach: { hair: '#f0c95a', deck: 'castle', eyes: ['#2f6fc0', '#8fd0f7'], under: 'tuck', gloves: WHITE, boots: q('#c93a5e'), hood: () => q('#f7b3cc'),
    jacket: (x, y) => (y > 1.40 || y < 1.085 ? q('#e0608f') : q('#f49cbd')), sleeves: (x) => (Math.abs(x) > 0.60 ? WHITE : Math.abs(x) > 0.57 ? q('#e0608f') : q('#f49cbd')), hips: () => q('#f49cbd'), legs: (x, y) => (Math.abs(x) > 0.172 || (y < 0.30 && y > 0.26) ? q('#e0608f') : q('#f49cbd')),
    sew(t) { puffs(t, '#f7a9c6', 0.090); skirt(t, '#f49cbd', { hem: 0.86, wide: 0.285, deep: 0.245, edge: '#e0608f', up: 0.034, wave: 0.06, pleats: 20 }); const z = reach(t, 0, 1.375) + 0.012; t.ball(0.026, [0, 1.375, z], GOLD, 'chest', [1, 1.1, 0.45], 2).ball(0.020, [0, 1.375, z + 0.006], '#2f8fe0', 'chest', [1, 1.1, 0.5], 2); ruff(t, '#fff4f8', 0.026); },
    crown(t) {
      fringe(t, '#f5d56e', { dark: '#e5b845', n: 7, long: 0.070, wide: 0.032 }); sides(t, '#f0c95a', { long: 0.21, r: 0.026 }); for (const s of side) t.ball(0.012, [s * 0.096, 1.668, 0.024], '#2f8fe0', 'head', [1, 1, 1], 2);
      const y = 1.868; t.add(new THREE.CylinderGeometry(0.050, 0.044, 0.030, 14, 1, true).translate(0, y, -0.005), GOLD, 'head', 0.03); ring(5, (a, i) => { t.add(new THREE.ConeGeometry(0.017, 0.042, 4).translate(Math.sin(a) * 0.045, y + 0.032, -0.005 + Math.cos(a) * 0.045), '#f0c04a', 'head', 0.03).ball(0.008, [Math.sin(a) * 0.046, y + 0.056, -0.005 + Math.cos(a) * 0.046], '#ffe28a', 'head').ball(0.009, [Math.sin(a) * 0.048, y, -0.005 + Math.cos(a) * 0.048], i % 2 ? '#2f8fe0' : '#e0303f', 'head', [1, 1, 1], 1); });
    },
    mane: mane('#f0c95a', { n: 6, long: 0.44, r: 0.040, dark: '#e2b545', tip: '#f8dd88' }) },

  // ---- already been there, seen it, come back. Takes after Tracer
  tracer: { hair: '#4a2c1c', deck: 'blink', under: 'tuck', gloves: q('#e9e2d6'), boots: q('#e9e2d6'), hood: () => q('#efe4cb'),
    jacket: (x, y) => (y < 1.10 ? q('#5a3a24') : q('#8a5a34')), sleeves: (x) => (Math.abs(x) > 0.63 ? q('#5a3a24') : Math.abs(x) > 0.27 && Math.abs(x) < 0.33 ? q('#e9e2d6') : q('#8a5a34')), hips: () => q('#f08a24'), legs: (x, y) => (y < 0.27 ? q('#e9e2d6') : Math.abs(x) > 0.178 ? q('#ffb45a') : q('#f08a24')),
    sew(t) {
      ruff(t, '#f2e8d2', 0.036); for (const f of [1, -1]) for (const s of side) strip(t, [[s * 0.110, 1.45, 0.013], [s * 0.050, 1.33, 0.013]], '#d8d4cc', { side: f, lift: 0.012 });
      const y = 1.305, z = reach(t, 0, y) + 0.014; t.add(new THREE.CylinderGeometry(0.060, 0.066, 0.026, 18).rotateX(Math.PI / 2).translate(0, y, z), '#d8d4cc', 'chest', 0.03).add(new THREE.CylinderGeometry(0.044, 0.044, 0.016, 18).rotateX(Math.PI / 2).translate(0, y, z + 0.012), '#2f6fb8', 'chest', 0).add(new THREE.CylinderGeometry(0.030, 0.030, 0.014, 16).rotateX(Math.PI / 2).translate(0, y, z + 0.018), '#8fe6ff', 'chest', 0); ring(4, (a) => t.box([0.018, 0.030, 0.012], [Math.sin(a + 0.785) * 0.054, y + Math.cos(a + 0.785) * 0.054, z + 0.012], '#f08a24', 'chest', [0, 0, -a - 0.785]));
      for (const s of side) { t.add(new THREE.CylinderGeometry(0.064, 0.066, 0.080, 10).rotateZ(Math.PI / 2).translate(s * 0.60, armLine(0.60), 0), '#d8d4cc', bone('forearm', s), 0.04); t.box([0.060, 0.012, 0.030], [s * 0.60, armLine(0.60) + 0.068, 0], '#8fe6ff', bone('forearm', s)); }
    },
    crown(t) {
      const at = (r, h, a) => new THREE.CylinderGeometry(r, r, h, 18, 1, true, -a, 2 * a).scale(0.90, 1, 1.09).translate(0, 1.700, 0.000); t.add(at(0.108, 0.074, 1.0), '#f1eee8', 'head', 0).add(at(0.111, 0.058, 0.93), '#ff9a2e', 'head', 0.08); for (const s of side) t.box([0.012, 0.030, 0.070], [s * 0.094, 1.712, 0.010], '#f1eee8', 'head');
      if (!t.springs) for (let i = 0; i < 26; i++) { const a = i * 2.4, u = i / 25, up = 1.15 - 1.15 * u, r = Math.cos(up) * 0.100, l = 0.085 + 0.030 * ((i * 7) % 5) / 4; if (Math.cos(a) > 0.72 && u > 0.55) continue; t.add(new THREE.ConeGeometry(0.030, l, 5).translate(0, l * 0.40, 0).rotateX(1.571 - up + 0.25 * Math.sin(i)).rotateY(a).translate(Math.sin(a) * r, 1.755 + Math.sin(up) * 0.095, -0.010 + Math.cos(a) * r * 1.05), i % 3 ? '#4a2c1c' : '#6a4028', 'head', 0.08); } // slept in it
    } },

  // ---- blue, pink, and very good at this. Takes after D.Va
  dva: { hair: '#5a3826', deck: 'bunny', under: 'tuck', gloves: q('#2f56b8'), boots: WHITE, hood: () => WHITE,
    jacket: (x, y, z) => { const v = Math.abs(x); return z > 0 && v < 0.030 ? q('#1f3f94') : v > 0.115 && y < 1.36 ? q('#ef6aa8') : y > 1.38 ? WHITE : q('#3f74d6'); }, sleeves: (x) => (Math.abs(x) < 0.25 ? WHITE : Math.abs(x) > 0.40 && Math.abs(x) < 0.46 ? q('#ef6aa8') : Math.abs(x) > 0.60 ? WHITE : q('#3f74d6')), hips: () => q('#3f74d6'), legs: (x, y) => (y < 0.40 ? WHITE : y < 0.43 ? q('#ef6aa8') : Math.abs(x) > 0.170 ? q('#ef6aa8') : q('#3f74d6')),
    sew(t) {
      chevron(t, 1.285, '#ffffff', 0.008, 0.5, 0.12); belt(t, 1.075, 0.011, '#ef6aa8'); const x = -0.085, y = 1.33, z = reach(t, x, y) + 0.008; t.ball(0.017, [x, y, z], '#ef6aa8', 'chest', [1, 0.9, 0.4], 1); for (const s of side) t.ball(0.007, [x + s * 0.008, y + 0.022, z], '#ef6aa8', 'chest', [1, 2.2, 0.5], 1); // her mark: a rabbit
      const go = (g) => g.rotateX(0.15).translate(0.222, 0.92, 0.03); t.add(go(new THREE.BoxGeometry(0.036, 0.130, 0.060)), '#f7b3cc', HIPL, 0.03).add(go(new THREE.CylinderGeometry(0.012, 0.012, 0.075, 8).translate(0, -0.095, 0)), '#ffffff', HIPL, 0); const p = reach(t, 0.10, 1.20) + 0.010; t.box([0.052, 0.034, 0.012], [0.095, 1.205, p], '#23232a', 'chest', [0, 0.25, 0]).box([0.034, 0.020, 0.006], [0.095, 1.205, p + 0.008], '#8fe6ff', 'chest', [0, 0.25, 0]);
    },
    crown(t) {
      fringe(t, '#6a442e', { n: 9, long: 0.062, dark: '#50301f' }); sides(t, '#5a3826', { long: 0.18 }); t.shell(q('#ef6aa8'), () => 1.842, { thick: 0.036, top: 0.985, rings: 1, jitter: 0, from: 1.38, to: 1.76 });
      for (const s of side) { t.add(new THREE.CylinderGeometry(0.036, 0.036, 0.030, 16).rotateZ(Math.PI / 2).translate(s * 0.114, 1.725, 0.002), '#ffffff', 'head', 0.02).add(new THREE.CylinderGeometry(0.024, 0.024, 0.036, 14).rotateZ(Math.PI / 2).translate(s * 0.114, 1.725, 0.002), '#ef6aa8', 'head', 0.02); t.tube([[s * 0.122, 1.752, -0.004], [s * 0.134, 1.800, -0.014], [s * 0.128, 1.850, -0.026]], [0.010, 0.014, 0.003], '#ef6aa8', 'head', 6); for (const [y, h] of [[1.668, 0.030], [1.654, 0.024]]) t.box([h, 0.006, 0.003], [s * 0.066, y, 0.092], '#ef6aa8', 'head', [0, s * 0.72, s * 0.10]); }
    },
    mane: mane('#5a3826', { n: 6, long: 0.50, r: 0.036, dark: '#4a2c1c' }) },

  // ---- black, and you never saw her. Takes after Black Widow
  widow: { hair: '#a8321c', deck: 'hourglass', eyes: ['#3f7a5a', '#a6e0b8'], under: 'tuck', gloves: BLACK, boots: BLACK, hood: () => q('#2a2830'),
    jacket: (x, y) => (Math.abs(Math.abs(x) - 0.125) < 0.008 && y < 1.34 ? q('#5b5866') : BLACK), sleeves: (x) => (Math.abs(x) < 0.21 ? q('#33303a') : BLACK), hips: () => BLACK, legs: (x, y) => (Math.abs(y - 0.47) < 0.05 ? q('#33303a') : BLACK),
    sew(t) {
      strip(t, [[0, 1.44, 0.005], [0, 1.09, 0.005]], '#8f939c', { lift: 0.008, puff: 0.001, across: 1 }); belt(t, 1.070, 0.018, '#3a3742'); const y = 1.070, z = reach(t, 0, y) + 0.016; t.add(new THREE.CylinderGeometry(0.031, 0.031, 0.012, 18).rotateX(Math.PI / 2).translate(0, y, z), '#8f939c', 'spine', 0); for (const s of side) t.add(new THREE.ConeGeometry(0.019, 0.026, 3).rotateZ(s > 0 ? Math.PI : 0).scale(1, 1, 0.4).translate(0, y + s * 0.011, z + 0.008), '#e0202f', 'spine', 0);
      for (const s of side) { const m = t.leg(0.76), h = bone('thigh', s); for (const v of [0.80, 0.715]) t.add(new THREE.TorusGeometry(0.102, 0.008, 5, 16).rotateX(Math.PI / 2).scale(1, 1.4, 1.12).translate(s * m.x, v, m.z), '#3a3742', h, 0.04); t.box([0.030, 0.130, 0.060], [s * (m.x + 0.112), 0.770, m.z + 0.01], '#3a3742', h);
        t.add(new THREE.CylinderGeometry(0.063, 0.063, 0.070, 14).rotateZ(Math.PI / 2).translate(s * 0.625, armLine(0.625), 0), '#4a4754', bone('forearm', s), 0.04); ring(9, (a) => t.add(new THREE.CylinderGeometry(0.0085, 0.0085, 0.060, 6).rotateZ(Math.PI / 2).translate(0, 0.066, 0).rotateX(a).translate(s * 0.625, armLine(0.625), 0), '#58b8ff', bone('forearm', s), 0)); } // her sting
    },
    crown(t) { fringe(t, '#bc3c22', { n: 7, long: 0.076, from: 1.0, dark: '#94290f', wide: 0.028 }); sides(t, '#a8321c', { long: 0.21, r: 0.024 }); },
    mane: [...mane('#a8321c', { n: 4, long: 0.25, r: 0.036, dark: '#8f2812', joints: 4, y: 1.775 }), { at: [0, 1.80, -0.128], way: [0, -1, -0.5], long: 0.40, r: 0.026, joints: 5, shape: 'plait', color: '#c04428', ties: [[0.90, '#1d1b22', 1.0]] }], bite: [0.35, 0.75, 1.0] },

  // ---- she knows what you feel. She says it out loud. Takes after Mantis
  mantis: { hair: '#17141c', deck: 'empath', eyes: ['#1d1b22', '#4a4454'], under: 'tuck', gloves: q('#1f2a24'), boots: q('#1f2a24'), hood: () => q('#2f6b46'),
    jacket: (x, y, z) => { const v = y - 0.9 * Math.abs(x); return z > 0 && v > 1.27 ? q('#1f2a24') : Math.abs(x) > 0.12 ? q('#1f2a24') : q('#3f8a58'); }, sleeves: (x) => (Math.abs(x) > 0.28 && Math.abs(x) < 0.50 ? q('#3f8a58') : q('#1f2a24')), hips: () => q('#1f2a24'), legs: (x, y) => (Math.abs(x) > 0.165 || Math.abs(y - 0.48) < 0.04 ? q('#3f8a58') : q('#1f2a24')),
    sew(t) { for (const y of [1.255, 1.205, 1.155]) chevron(t, y, '#8fd06a', 0.005, 0.8, 0.10); belt(t, 1.070, 0.015, '#7a5a3a'); tails(t, '#2f6b46', { hem: 0.72, open: 2.6, lining: '#8fd06a' }); band(t, 0.52, '#8fd06a', 0.066, 0.006); band(t, 0.27, '#8fd06a', 0.074, 0.006); const z = reach(t, 0, 1.07) + 0.016; t.add(new THREE.OctahedronGeometry(0.024).scale(1.2, 0.9, 0.5).translate(0, 1.07, z), '#c9e86a', 'spine', 0); },
    crown(t) { fringe(t, '#221e29', { n: 11, long: 0.060, wide: 0.020, dark: '#141119' }); sides(t, '#17141c', { long: 0.23 }); for (const s of side) t.tube([[s * 0.026, 1.850, 0.092], [s * 0.034, 1.900, 0.120], [s * 0.048, 1.960, 0.128], [s * 0.060, 2.000, 0.120]], [0.0075, 0.006, 0.005, 0.0045], '#3a3442', 'head', 6); },
    lights: side.map((s) => ({ at: [s * 0.0675, 2.128, 0.137], r: 0.0165, color: '#f6e79a' })), mane: mane('#17141c', { n: 7, long: 0.56, r: 0.034, dark: '#221e2b', joints: 7 }) },

  // ---- lands on her feet, takes something with her. Takes after Catwoman
  catwoman: { hair: '#15131a', deck: 'rooftops', under: 'tuck', gloves: BLACK, boots: q('#2a2630'), hood: () => BLACK,
    jacket: () => q('#201d29'), sleeves: (x) => (Math.abs(x) > 0.46 ? q('#15131a') : q('#201d29')), hips: () => q('#201d29'), legs: (x, y) => (y < 0.50 ? q('#15131a') : q('#201d29')),
    sew(t) {
      // sewn together in a hurry, one night
      const seam = (pts, f = 1) => pts.forEach(([x, y, a]) => { const z = reach(t, x, y, f) + f * 0.007; t.box([0.030, 0.0050, 0.004], [x, y, z], '#dfe1ea', with_(t)(x, y, z), [0, 0, a]); }); for (const f of [1, -1]) { seam(Array.from({ length: 9 }, (_, i) => [0.090 - i * 0.019, 1.40 - i * 0.034, 0.75 + 0.2 * (i % 2)]), f); seam(Array.from({ length: 6 }, (_, i) => [-0.115 + i * 0.012, 1.36 - i * 0.034, -0.35 + 0.2 * (i % 2)]), f); } for (const s of side) for (let i = 0; i < 5; i++) { const x = 0.28 + i * 0.035; t.box([0.006, 0.004, 0.030], [s * x, armLine(x) + 0.077, 0.01], '#dfe1ea', bone('upper_arm', s), [0, 0.4, 0]); }
      belt(t, 1.066, 0.012, '#4a4754'); t.add(new THREE.TorusGeometry(0.020, 0.005, 6, 16).translate(0, 1.066, reach(t, 0, 1.066) + 0.014), '#c9ced6', 'spine', 0); for (const s of side) for (const z of [-0.028, 0, 0.028]) t.add(new THREE.ConeGeometry(0.0085, 0.034, 5).rotateZ(-s * 1.75).translate(s * 0.815, 1.247, z), '#e4e7ee', bone('fingers', s), 0);
      const go = (g) => g.rotateY(Math.PI / 2).rotateZ(0.10).translate(-0.246, 0.90, 0.0); for (let i = 0; i < 4; i++) t.add(go(new THREE.TorusGeometry(0.052 + 0.006 * i, 0.0075, 6, 18).translate(0, -0.006 * i, (i - 1.5) * 0.010)), i % 2 ? '#3a2a26' : '#54403a', HIP, 0.05); t.add(new THREE.CylinderGeometry(0.012, 0.010, 0.15, 8).rotateX(0.3).translate(-0.262, 0.965, 0.040), '#7a2430', HIP, 0.03); // and it isn't for horses
    },
    crown(t) {
      t.shell(q('#1b1822'), (a) => 1.795 - 0.20 * smoothstep(a, 0.72, 1.15), { thick: 0.032, rings: 7, jitter: 0 }); for (const s of side) t.add(new THREE.ConeGeometry(0.036, 0.078, 4).rotateY(0.785).scale(1, 1, 0.5).rotateZ(-s * 0.26).translate(s * 0.066, 1.892, 0.004), '#1b1822', 'head', 0.03);
      lenses(t, { x: 0.044, y: 1.698, z: 0.108, r: 0.040, rim: '#c9ced6', glass: '#d8482e', tall: 0.96, wide: 1.12, tilt: 0.24, turn: 0.46 }); t.box([0.022, 0.010, 0.010], [0, 1.700, 0.128], '#c9ced6', 'head');
    } },

  // ---- bracers, stars, and a rope you can't lie to. Takes after Wonder Woman
  wonder: { hair: '#1f1a22', deck: 'eagle', eyes: ['#2f5fb0', '#86bff0'], under: 'tuck', gloves: q('#c8202f'), boots: q('#c8202f'), hood: () => q('#c8202f'), rope: '#ffc93c',
    jacket: () => q('#c8202f'), sleeves: (x) => (Math.abs(x) < 0.24 ? q('#c8202f') : q('#23408f')), hips: () => q('#23408f'), legs: (x, y) => (y < 0.44 ? (Math.abs(x) < 0.118 && Math.abs(x) > 0.095 ? WHITE : q('#c8202f')) : q('#23408f')),
    sew(t) {
      for (const [y, w, u] of [[1.215, 0.017, 0.55], [1.262, 0.013, 0.60]]) chevron(t, y, GOLD, w, u, 0.125); strip(t, [[-0.125, 1.372, 0.015], [0, 1.345, 0.018], [0.125, 1.372, 0.015]], '#f0c04a', { lift: 0.009 }); belt(t, 1.075, 0.024, GOLD); t.add(star(0.026).translate(0, 1.075, reach(t, 0, 1.075) + 0.014), '#c8202f', 'spine', 0);
      for (const s of side) { t.add(new THREE.CylinderGeometry(0.062, 0.070, 0.125, 14).rotateZ(s * Math.PI / 2).translate(s * 0.605, armLine(0.605), 0), '#c9ced6', bone('forearm', s), 0.05); for (const x of [0.548, 0.662]) t.add(new THREE.TorusGeometry(x < 0.6 ? 0.070 : 0.063, 0.006, 6, 16).rotateY(Math.PI / 2).translate(s * x, armLine(x), 0), '#8f939c', bone('forearm', s), 0.03);
        for (const [y, a, r] of [[0.88, 0.5, 0.020], [0.80, -0.4, 0.017], [0.72, 0.9, 0.020], [0.64, 0.1, 0.017], [0.56, -0.6, 0.019], [0.90, -0.9, 0.016], [0.68, -1.0, 0.017], [0.54, 0.7, 0.016]]) { const m = t.leg(y), k = 0.108 + 0.010 * (y - 0.5); t.add(star(r, 0.008).rotateY(s * a).translate(s * m.x + Math.sin(s * a) * k, y, m.z + Math.cos(a) * k * 1.10), '#ffffff', bone('thigh', s), 0); } }
      const go = (g) => g.rotateX(Math.PI / 2 + 0.25).translate(-0.240, 0.92, 0.0); for (let i = 0; i < 4; i++) t.add(go(new THREE.TorusGeometry(0.062 + 0.004 * (i % 2), 0.0085, 6, 20).rotateY(Math.PI / 2 + 0.1).translate((i - 1.5) * 0.014, 0, 0)), i % 2 ? '#ffc93c' : '#ffdf7a', HIP, 0.04);
    },
    crown(t) { fringe(t, '#2a232e', { n: 5, from: 1.0, long: 0.055, dark: '#1a151d' }); t.shell(q(GOLD), (a) => 1.796 - 0.010 * a, { thick: 0.060, top: 0.62, rings: 1, jitter: 0, from: 4.9, to: 7.67 }); t.add(new THREE.ConeGeometry(0.026, 0.040, 3).scale(1.1, 1, 0.3).translate(0, 1.836, 0.150), GOLD, 'head', 0).add(star(0.013, 0.006).rotateX(-0.1).translate(0, 1.818, 0.164), '#c8202f', 'head', 0); for (const s of side) t.add(star(0.012, 0.006).rotateY(Math.PI / 2).translate(s * 0.104, 1.690, 0.018), '#c8202f', 'head', 0); },
    mane: mane('#1f1a22', { n: 6, long: 0.48, r: 0.040, dark: '#2c2430' }) },

  // ---- yellow, and she has a list. Takes after The Bride
  bride: { hair: '#e6c878', deck: 'katana', eyes: ['#4a7fa8', '#a6d8ee'], under: 'tuck', gloves: q('#f2cf1f'), boots: q('#f2cf1f'), hood: () => q('#f2cf1f'),
    jacket: (x, y, z) => (Math.abs(x) > 0.140 || (z > 0 && Math.abs(x) < 0.006) ? BLACK : q('#f2cf1f')), sleeves: (x, y, z) => (y > armLine(Math.abs(x)) + 0.022 && Math.abs(z) < 0.034 ? BLACK : q('#f2cf1f')), hips: (x) => (Math.abs(x) > 0.135 ? BLACK : q('#f2cf1f')), legs: (x) => (Math.abs(x) > 0.176 ? BLACK : q('#f2cf1f')),
    sew(t) {
      belt(t, 1.066, 0.010, '#1d1b22'); strip(t, [[-0.035, 1.44, 0.016], [-0.045, 1.38, 0.004]], '#1d1b22', { across: 2 }); strip(t, [[0.035, 1.44, 0.016], [0.045, 1.38, 0.004]], '#1d1b22', { across: 2 });
      const go = (g) => g.rotateX(1.05).rotateY(0.12).translate(0.235, 0.98, 0.02); t.add(go(new THREE.CylinderGeometry(0.0155, 0.0155, 0.66, 9).scale(0.7, 1, 1).translate(0, -0.30, 0)), '#23201f', HIPL, 0.03).add(go(new THREE.CylinderGeometry(0.034, 0.034, 0.010, 14).translate(0, 0.040, 0)), GOLD, HIPL, 0).add(go(new THREE.CylinderGeometry(0.014, 0.014, 0.21, 9).translate(0, 0.150, 0)), '#f1eef2', HIPL, 0); for (let i = 0; i < 5; i++) t.add(go(new THREE.CylinderGeometry(0.0155, 0.0155, 0.016, 4).rotateY(0.785).translate(0, 0.075 + i * 0.037, 0)), '#23201f', HIPL, 0); // made by a man in Okinawa
    },
    crown(t) { fringe(t, '#edd48c', { n: 7, from: 1.05, long: 0.066, dark: '#d8b862' }); sides(t, '#e6c878', { long: 0.22, r: 0.024 }); },
    mane: mane('#e6c878', { n: 6, long: 0.36, r: 0.038, dark: '#d6b662', joints: 5 }) },

  // ---- by the power of the moon, and a really big bow. Takes after Sailor Moon
  sailor: { hair: '#f2cd5e', deck: 'crescent', eyes: ['#2f6fc0', '#8fd0f7'], under: 'tuck', gloves: WHITE, boots: q('#d8283f'), hood: () => q('#2f56b8'), sparkles: true,
    jacket: (x, y, z) => (y > 1.385 - (z > 0 ? 0.10 * Math.max(0, 0.09 - Math.abs(x)) : 0.10) ? q('#2f56b8') : WHITE), sleeves: (x) => (Math.abs(x) > 0.60 && Math.abs(x) < 0.64 ? q('#d8283f') : WHITE), hips: () => WHITE, legs: () => WHITE,
    sew(t) {
      skirt(t, '#2f56b8', { hem: 0.84, edge: '#f4d04a', up: 0.014, pleats: 26, wave: 0.10, wide: 0.275, deep: 0.235 }); belt(t, 1.062, 0.012, '#f1eef2');
      const bow = (y, z, k, hold, f = 1) => { for (const s of side) { t.ball(0.040 * k, [s * 0.052 * k, y + 0.008, z], '#e0304a', hold, [1.15, 0.72, 0.42], 1); smooth(t, [[s * 0.012 * k, y, z], [s * 0.034 * k, y - 0.055 * k, z + f * 0.006], [s * 0.046 * k, y - 0.110 * k, z + f * 0.004]], [0.010 * k, 0.022 * k, 0.015 * k], '#c8203a', hold, 6, 5); } }; { const z = reach(t, 0, 1.335) + 0.020; bow(1.335, z, 1.15, 'chest'); t.add(new THREE.CylinderGeometry(0.021, 0.021, 0.018, 16).rotateX(Math.PI / 2).translate(0, 1.340, z + 0.014), GOLD, 'chest', 0).ball(0.011, [0, 1.340, z + 0.024], '#f7b3cc', 'chest', [1, 1, 0.5], 1); } bow(1.055, -0.175, 1.7, 'hips', -1);
      for (const s of side) strip(t, [[s * 0.110, 1.455, 0.005], [s * 0.070, 1.385, 0.005], [s * 0.020, 1.345, 0.004]], '#ffffff', { lift: 0.011, across: 1 }); band(t, 0.245, '#f1eef2', 0.082, 0.020);
    },
    crown(t) { fringe(t, '#f7da7c', { n: 9, long: 0.064, dark: '#e6bb48' }); sides(t, '#f2cd5e', { long: 0.16 }); buns(t, '#f2cd5e', 0.040, 0.080, 1.866, -0.010); for (const s of side) t.add(new THREE.CylinderGeometry(0.014, 0.014, 0.010, 12).rotateX(Math.PI / 2).translate(s * 0.082, 1.868, 0.030), '#e0304a', 'head', 0); t.shell(q(GOLD), () => 1.803, { thick: 0.060, top: 0.64, rings: 1, jitter: 0, from: 5.35, to: 7.22 }); t.add(new THREE.OctahedronGeometry(0.013).scale(0.9, 1.1, 0.6).translate(0, 1.806, 0.168), '#e0304a', 'head', 0); },
    mane: side.map((s) => ({ at: [s * 0.112, 1.846, -0.030], way: [s * 0.55, -0.80, -0.2], long: 0.98, r: 0.034, joints: 9, shape: 'tail', color: '#f2cd5e', tip: '#fbe59a', firm: 0.5 })) },

  // ---- always knows where the weather is, and where your money is. Takes after Nami
  nami: { hair: '#ef7a2c', deck: 'chart', under: 'tuck', gloves: q('#8a5a34'), boots: q('#8a5a34'), hood: () => WHITE,
    jacket: (x, y) => (Math.floor(y / 0.044) % 2 ? q('#3a86c8') : WHITE), sleeves: (x) => (Math.floor(Math.abs(x) / 0.052) % 2 ? q('#3a86c8') : WHITE), hips: () => q('#31558c'), legs: (x, y) => (y < 0.30 ? q('#f0b23c') : q('#31558c')),
    sew(t) {
      belt(t, 1.062, 0.015, '#f0b23c'); t.ball(0.020, [0, 1.062, reach(t, 0, 1.062) + 0.014], '#f1eef2', 'spine', [1, 1, 0.5], 1);
      // on her left wrist, the needle that knows the way
      t.add(new THREE.CylinderGeometry(0.060, 0.060, 0.032, 14).rotateZ(Math.PI / 2).translate(0.655, armLine(0.655), 0), '#5a3a24', 'forearm.L', 0.03).ball(0.030, [0.655, armLine(0.655) + 0.082, 0], '#cfeef7', 'forearm.L', [1, 1, 1], 2).box([0.006, 0.006, 0.046], [0.655, armLine(0.655) + 0.082, 0], '#e0303f', 'forearm.L', [0, 0.5, 0]);
      const go = (g, i) => g.rotateX(0.35 + 0.05 * i).translate(-0.250, 0.86, 0.014 + (i - 1) * 0.030); for (let i = 0; i < 3; i++) { t.add(go(new THREE.CylinderGeometry(0.0125, 0.0125, 0.30, 9), i), '#4a8fd8', HIP, 0.03); for (const y of [-0.13, 0.13]) t.add(go(new THREE.CylinderGeometry(0.0145, 0.0145, 0.022, 9).translate(0, y, 0), i), '#f0c04a', HIP, 0); } // her weather, in three pieces
      { const x = 0.255, y = armLine(x) + 0.080, h = bone('upper_arm', 1); t.add(new THREE.TorusGeometry(0.018, 0.0045, 5, 14, 4.6).rotateX(-Math.PI / 2).translate(x, y, 0.004), '#2456a0', h, 0); t.add(new THREE.TorusGeometry(0.010, 0.0045, 5, 12, 4.6).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(x + 0.004, y, 0.020), '#2456a0', h, 0); } // a windmill and a tangerine
    },
    crown(t) { fringe(t, '#f58a3c', { n: 9, long: 0.074, dark: '#dc6a1e', wide: 0.026 }); sides(t, '#ef7a2c', { long: 0.22, r: 0.024 }); lenses(t, { x: 0.042, y: 1.840, z: 0.108, r: 0.030, rim: '#f1eef2', glass: '#7a4a9c', tall: 0.9, turn: 0.42 }); t.box([0.024, 0.006, 0.006], [0, 1.842, 0.127], '#f1eef2', 'head'); },
    mane: mane('#ef7a2c', { n: 7, long: 0.60, r: 0.040, dark: '#dc6a1e', tip: '#f7a35c', joints: 7 }) },

  // ---- so not the drama. Takes after Kim Possible
  kim: { hair: '#d8542a', deck: 'mission', eyes: ['#3f7a34', '#a6d86a'], under: 'tuck', gloves: BLACK, boots: q('#23222a'), hood: () => BLACK,
    jacket: () => BLACK, sleeves: () => BLACK, hips: () => q('#6f7a4a'), legs: () => q('#6f7a4a'),
    sew(t) {
      belt(t, 1.062, 0.019, '#7a5232'); t.box([0.050, 0.042, 0.016], [0, 1.062, reach(t, 0, 1.062) + 0.014], '#b9bccb', 'spine'); for (const x of [-0.128, -0.070, 0.070, 0.128]) pouch(t, x, 1.055, '#8a6038', '#5a3a24', 0.85);
      for (const s of side) { const m = t.leg(0.62), h = bone('thigh', s); t.box([0.020, 0.130, 0.100], [s * (m.x + 0.106), 0.640, m.z], '#7f8a56', h).box([0.024, 0.030, 0.106], [s * (m.x + 0.107), 0.692, m.z], '#5f693e', h); }
      const x = 0.62, y = armLine(x); t.add(new THREE.CylinderGeometry(0.060, 0.060, 0.030, 14).rotateZ(Math.PI / 2).translate(x, y, 0), '#3a3742', 'forearm.L', 0.03).box([0.052, 0.022, 0.056], [x, y + 0.068, 0], '#4a8fd8', 'forearm.L').box([0.036, 0.008, 0.040], [x, y + 0.080, 0], '#bff0ff', 'forearm.L'); // it's for her. It's always for her
      const go = (g) => g.rotateX(0.4).translate(-0.262, 0.93, 0.03); t.add(go(new THREE.CylinderGeometry(0.024, 0.020, 0.13, 10)), '#c93a3a', HIP, 0.03).add(go(new THREE.ConeGeometry(0.030, 0.050, 10).translate(0, 0.085, 0)), '#b9bccb', HIP, 0.03); // a hairdryer, if anybody asks
    },
    crown(t) { fringe(t, '#e4643a', { n: 7, from: 0.95, long: 0.074, dark: '#c44a20', wide: 0.030 }); sides(t, '#d8542a', { long: 0.23, r: 0.028 }); },
    mane: mane('#d8542a', { n: 7, long: 0.54, r: 0.044, dark: '#c44a20', joints: 6, way: 0.55 }) },

  // ---- raised by wolves, and it shows. Takes after Princess Mononoke
  mononoke: { hair: '#3a2822', deck: 'forest', under: 'tuck', gloves: q('#d9b190'), boots: q('#e6dcc8'), hood: () => q('#eceae6'),
    jacket: (x, y) => (y < 1.085 ? q('#27345a') : q('#33457a')), sleeves: (x) => (Math.abs(x) < 0.52 ? q('#eceae6') : Math.abs(x) < 0.56 ? q('#33457a') : q('#d9b190')), hips: () => q('#33457a'), legs: (x, y) => (y < 0.46 ? q('#e6dcc8') : q('#33457a')),
    sew(t) {
      skirt(t, '#33457a', { hem: 0.80, wide: 0.250, deep: 0.215, pleats: 18, wave: 0.03, edge: '#27345a' }); belt(t, 1.066, 0.018, '#c9b98e');
      const rows = [[1.475, 0.140, -0.108, 0.06], [1.40, 0.195, -0.158, 0.10], [1.28, 0.215, -0.188, 0.10], [1.12, 0.220, -0.194, 0.09], [0.98, 0.224, -0.196, 0.09], [0.86, 0.222, -0.202, 0.09]].map(([y, w, z, round], r) => Array.from({ length: 15 }, (_, i) => { const u = i / 7 - 1; return [u * w, y - (r === 5 ? 0.030 * (i % 2) : 0), z + round * u * u + 0.012 * Math.sin(u * 12) * Math.min(1, r / 3)]; })), way = (x, y) => { const c = smoothstep(y, 1.14, 1.30), h = 1 - smoothstep(y, 0.92, 1.10); return [['chest', c], ['spine', (1 - c) * (1 - h)], ['hips', (1 - c) * h]]; };
      t.add(sheet(rows), '#f4f2ee', way, 0.06).add(sheet(rows.map((l) => l.map(([x, y, z]) => [x, y, z + 0.006]).reverse())), '#c9c6c0', way, 0.04); ruff(t, '#f7f5f1', 0.044); for (let r = 1; r < 5; r++) for (let i = 0; i < 6; i++) { const u = (i + 0.5 * (r % 2)) / 3 - 0.92, k = rows[r][Math.min(14, Math.round((u + 1) * 7))]; t.add(new THREE.ConeGeometry(0.026, 0.080, 4).rotateX(Math.PI + 0.35).translate(k[0], k[1] - 0.02, k[2] - 0.012), i % 2 ? '#ffffff' : '#e4e1db', way, 0.04); } for (const s of side) fur(t, [[s * 0.175, 1.44, 0.03], [s * 0.205, 1.42, -0.02], [s * 0.190, 1.41, -0.075]], 0.042, bone('shoulder', s), '#f7f5f1');
      { const y = 1.375, z = reach(t, 0, y) + 0.012; t.tube([[-0.075, 1.455, reach(t, -0.075, 1.44) + 0.008], [-0.04, 1.405, reach(t, -0.04, 1.405) + 0.008], [0, y + 0.022, z], [0.04, 1.405, reach(t, 0.04, 1.405) + 0.008], [0.075, 1.455, reach(t, 0.075, 1.44) + 0.008]], 0.004, '#5a3a24', 'chest', 5).add(new THREE.OctahedronGeometry(0.019).scale(0.55, 1.6, 0.5).translate(0, y - 0.012, z + 0.002), '#7fe0d8', 'chest', 0); } // a small knife made of crystal
    },
    crown(t) {
      t.shell(q('#f1efeb'), (a) => 1.80 - 0.13 * smoothstep(a, 0.85, 1.4), { thick: 0.036, rings: 6, jitter: 0.07 }); for (const s of side) { t.add(new THREE.ConeGeometry(0.036, 0.095, 4).rotateY(0.785).scale(1, 1, 0.45).rotateZ(-s * 0.30).translate(s * 0.078, 1.895, -0.012), '#f7f5f1', 'head', 0.04); t.add(new THREE.ConeGeometry(0.020, 0.060, 4).rotateY(0.785).scale(1, 1, 0.45).rotateZ(-s * 0.30).translate(s * 0.077, 1.886, 0.004), '#d8b8a8', 'head', 0.03); }
      // the mask, pushed up: it doesn't frighten anybody she knows
      t.add(new THREE.SphereGeometry(0.072, 14, 10).scale(0.95, 1.05, 0.42).rotateX(-0.55).translate(0, 1.846, 0.098), '#b02a24', 'head', 0.04); for (const s of side) t.ball(0.019, [s * 0.030, 1.858, 0.124], '#f1efeb', 'head', [1, 1, 0.45], 2).ball(0.009, [s * 0.030, 1.858, 0.133], '#1d1b22', 'head', [1, 1, 0.4], 1); t.ball(0.013, [0, 1.822, 0.137], '#f1efeb', 'head', [1.2, 0.8, 0.4], 1);
      sides(t, '#3a2822', { long: 0.17, r: 0.020 }); for (const s of side) t.add(new THREE.ConeGeometry(0.0095, 0.034, 3).rotateZ(Math.PI).scale(1, 1, 0.2).rotateY(s * 0.70).translate(s * 0.060, 1.656, 0.0955), '#c0282a', 'head', 0); // red, on both cheeks
    } },
};
