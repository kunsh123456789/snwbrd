import * as THREE from 'three';
import { armLine } from '../resort/people/bodies.js';
import { flesh, fur, navel, reach, ring, sheet, with_ } from './body.js';
import { band, fringe, mane, sides } from './famous.js';

/**
 * Seven for warm days, after heroes everybody knows: swimsuits in the colours of what they wear in the comics, cut for swimming and riding. Her own body
 * (body.js), the one that is under all her clothes, with the suit painted a hand's thickness of cloth over it. Three of them come with the winter one (styles.js: WITH).
 */
const side = [-1, 1], bone = (n, s) => `${n}.${s > 0 ? 'L' : 'R'}`, q = (c) => new THREE.Color(c), LIFT = 0.0055;
const front = (t, x, y) => reach(t, x, y, 1, 'BODY'), back = (t, x, y) => reach(t, x, y, -1, 'BODY');
/** Two layers of it, the lower one right on her skin: where she bends sharply the upper one parts. */
const cloth = (t, on, color, lift, under = 0.0016) => { flesh(t, on, color, under); flesh(t, on, color, lift); };
/** All of her that isn't covered. */
const bare = (t) => flesh(t, (x, y) => y - 0.05);
/** The leg of the suit: from the middle up to her hip, lower behind. */
const leg = (x, z) => (z > -0.005 ? 0.800 + 0.62 * Math.max(0, Math.abs(x) - 0.035) : 0.788 + 0.34 * Math.max(0, Math.abs(x) - 0.050));
const bottoms = (t, color, top = 1.030) => cloth(t, (x, y, z) => Math.min(y - leg(x, z), top - y, 0.25 - Math.abs(x)), color, LIFT);
/** A top without sleeves, from `lo` up to her collarbones; `neck` goes on up her neck. */
const vest = (t, color, lo, { neck = false, wide = 0.150, dip = 0 } = {}) => cloth(t, (x, y, z) => Math.min(y - lo, (y > 1.33 ? wide : 0.30) - Math.abs(x), neck ? 1.545 - y : (z > -0.02 ? 1.425 - dip : 1.440) + 0.42 * Math.max(0, Math.abs(x) - 0.055) - y, y < 1.33 ? 0.150 - Math.abs(x) : 1), color, LIFT);
/** Part of the suit in another colour, a little further out. */
const patch = (t, color, on, lift = 0.0075) => cloth(t, on, color, lift, lift - 0.0012);
const gloves = (t, color, from) => cloth(t, (x) => Math.abs(x) - from, color, 0.004), boots = (t, color, top) => { if (top > 0.3) cloth(t, (x, y) => Math.min(top - y, y - 0.05), color, 0.007); collar(t, color); };
/** A sash or belt round her hips, `half` as high each way, and round as she is there. */
const WIDE = [[0.95, 0.158], [1.00, 0.140], [1.05, 0.119], [1.10, 0.107]], wideAt = (y) => { const i = Math.max(1, WIDE.findIndex(([h]) => h >= y)), [h, w] = WIDE[i - 1], [H, W] = WIDE[i]; return w + (W - w) * ((y - h) / (H - h)); };
const sash = (t, color, y, half, lift = 0.011) => { const row = (h, out) => { const w = wideAt(h) + out, f = front(t, 0, h) + out, b = -back(t, 0, h) + out; return Array.from({ length: 29 }, (_, i) => { const a = (i / 28) * Math.PI * 2, c = Math.cos(a), k = Math.sin(a); return [Math.sign(k) * Math.abs(k) ** 0.86 * w, h, Math.sign(c) * Math.abs(c) ** 0.86 * (c > 0 ? f : b)]; }); }; t.add(sheet([row(y + half, 0.003), row(y + half, lift), row(y, lift + 0.002), row(y - half, lift), row(y - half, 0.003)]), color, 'hips', 0.05); };
/** Bands round both legs. */
const cuff = (t, y, color, r = 0.058, w = 0.008) => { for (const s of side) { const on = legAt(t, y); t.add(new THREE.TorusGeometry(r, w, 6, 18).rotateX(Math.PI / 2).scale(1, 1.3, 1).translate(s * on.x, y, on.z), color, bone(y > 0.48 ? 'thigh' : 'shin', s), 0.04); } };
/** The middle of her leg at a height. */
const LEG = [[0.17, 0.140, -0.040], [0.30, 0.127, -0.020], [0.35, 0.123, -0.018], [0.40, 0.120, -0.016], [0.45, 0.118, -0.005], [0.50, 0.113, 0.003], [0.55, 0.110, 0.002], [0.60, 0.107, 0.002], [0.70, 0.100, 0.003]], legAt = (t, y) => { const i = Math.max(1, LEG.findIndex(([h]) => h >= y)), [h, x, z] = LEG[i - 1], [H, X, Z] = LEG[i], u = (y - h) / (H - h); return { x: x + (X - x) * u, z: z + (Z - z) * u }; };
/** What closes the top of a boot, round her ankle. */
const collar = (t, color, top = 0.30) => t.trouser([[top + 0.005, 0.050, 0.052], [top, 0.062, 0.066], [0.245, 0.068, 0.074], [0.17, 0.078, 0.084]], () => q(color), { sides: 12, fold: 0.03, vary: 0.05 });
const badge = (t, shape, y, color, out = 0.013) => t.add(new THREE.ExtrudeGeometry(shape, { depth: 0.004, bevelEnabled: false }).translate(0, y, front(t, 0, y) + out), color, 'chest', 0);
const flat = (...at) => { const s = new THREE.Shape(); at.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); return s; };
/** Two ends of a sash, at her hip. */
const ends = (t, color, s, y = 1.0) => { for (const [dx, long] of [[0, 0.30], [0.030, 0.24]]) t.add(sheet(Array.from({ length: 7 }, (_, i) => { const u = i / 6, x = s * (0.160 + dx + 0.022 * u), z = 0.010 - 0.05 * u - dx; return [[x - 0.018 - 0.008 * u, y - long * u, z + 0.012], [x + 0.018 + 0.008 * u, y - long * u - 0.012, z - 0.014]]; })), color, [['hips', 0.75], [bone('thigh', s), 0.25]], 0.06); t.ball(0.022, [s * 0.158, y + 0.004, 0.012], color, 'hips', [0.8, 1, 1.1], 1); };
const SUMMER = { body: true, fits: true, under: 'tuck' }, INK = '#1d1b22';

export const SUMMERS = {
  // ---- red and gold, and she has been dead twice. Takes after Phoenix
  phoenix: { ...SUMMER, hair: '#c8391a', deck: 'firebird', eyes: ['#c98a1c', '#ffe27a'], boots: q('#e2a52a'), bite: [1.0, 0.50, 0.12],
    sew(t) {
      bare(t); bottoms(t, '#a81c2a', 1.10); vest(t, '#a81c2a', 1.09, { neck: false }); patch(t, '#e2a52a', (x, y) => Math.min(y - 1.415, 1.475 - y, 0.150 - Math.abs(x))); gloves(t, '#e2a52a', 0.50); boots(t, '#e2a52a', 0.50); cuff(t, 0.50, '#f0c04a', 0.060); band(t, 0.50, '#f0c04a', 0.044, 0.007); sash(t, '#e2a52a', 1.015, 0.024); ends(t, '#e2a52a', 1, 1.015);
      badge(t, flat([0, -0.045], [0.018, -0.004], [0.062, 0.030], [0.030, 0.026], [0.012, 0.034], [0, 0.056], [-0.012, 0.034], [-0.030, 0.026], [-0.062, 0.030], [-0.018, -0.004]), 1.325, '#f0c04a');
    },
    crown(t) { fringe(t, '#dc4a22', { n: 7, long: 0.070, from: 1.0, dark: '#b02c12', wide: 0.029 }); sides(t, '#c8391a', { long: 0.22, r: 0.024 }); },
    mane: mane('#c8391a', { n: 7, long: 0.52, r: 0.040, dark: '#e0562a', tip: '#f08a34' }) },

  // ---- a sash, straps, and a blade that is all in her head. Takes after Psylocke
  psylocke: { ...SUMMER, hair: '#2a2038', deck: 'psyblade', eyes: ['#7a3f9c', '#e6a6f2'], boots: q('#1f2438'), flare: 'butterfly',
    sew(t) {
      bare(t); bottoms(t, '#1f2a4a', 1.10); vest(t, '#1f2a4a', 1.09, { neck: true, wide: 0.128 }); patch(t, '#2f6a9c', (x, y) => Math.min(0.012 - Math.abs(Math.abs(x) - 0.085), y - 1.06, 1.36 - y)); sash(t, '#c8263a', 1.045, 0.028); ends(t, '#c8263a', -1, 1.04); gloves(t, '#1f2a4a', 0.52); boots(t, '#1f2a4a', 0.40);
      for (const x of [0.28, 0.33, 0.38]) band(t, x, '#1f2a4a', 0.044, 0.006); for (const y of [0.64, 0.59]) cuff(t, y, '#2f6a9c', 0.066, 0.007); cuff(t, 0.40, '#2f6a9c');
    },
    crown(t) { fringe(t, '#3a2a52', { n: 7, long: 0.062, from: 0.95, dark: '#241a30', wide: 0.027 }); sides(t, '#5a3a86', { long: 0.24, r: 0.021 }); },
    mane: mane('#2a2038', { n: 6, long: 0.56, r: 0.036, dark: '#5a3a86' }) },

  // ---- a white streak, and gloves she'd better keep on. Takes after Rogue
  rogue: { ...SUMMER, hair: '#4a2c1e', deck: 'bayou', eyes: ['#3f7a34', '#a6e07a'], boots: q('#e0a92c'), bang: 'Sugar',
    sew(t) {
      bare(t); bottoms(t, '#2f8a48', 1.020); vest(t, '#e8b534', 1.180, { dip: -0.014 }); patch(t, '#2f8a48', (x, y) => Math.min(0.030 - Math.abs(x), y - 1.180, 1.415 - y)); patch(t, '#2f8a48', (x, y) => Math.min(y - 1.180, 1.200 - y, 0.150 - Math.abs(x)));
      navel(t); sash(t, '#e8b534', 1.018, 0.014); t.add(new THREE.CylinderGeometry(0.022, 0.022, 0.010, 18).rotateX(Math.PI / 2).translate(0, 1.018, front(t, 0, 1.018) + 0.016), '#1d1b22', 'hips', 0); for (const s of side) t.add(new THREE.BoxGeometry(0.030, 0.006, 0.004).rotateZ(s * 0.785).translate(0, 1.018, front(t, 0, 1.018) + 0.023), '#e8b534', 'hips', 0);
      gloves(t, '#e8b534', 0.54); boots(t, '#e8b534', 0.42); cuff(t, 0.42, '#2f8a48'); band(t, 0.31, '#2f8a48', 0.050, 0.009, 1);
    },
    crown(t) { fringe(t, '#5a3626', { n: 7, long: 0.066, from: 1.0, dark: '#432619', wide: 0.029 }); fringe(t, '#f4f0ea', { n: 3, long: 0.080, from: 0.36, y: 1.848, dark: '#e2dcd2', wide: 0.026 }); sides(t, '#f1ede6', { long: 0.21, r: 0.022 }); t.shell(q('#2f8a48'), (a) => 1.838, { thick: 0.034, top: 0.93, rings: 1, jitter: 0, from: 0.55, to: 5.73 }); },
    mane: mane('#4a2c1e', { n: 7, long: 0.50, r: 0.043, dark: '#38201a' }) },

  // ---- you can see her because she lets you. Takes after the Invisible Woman
  sue: { ...SUMMER, hair: '#e2bd68', deck: 'four', eyes: ['#2f6fb0', '#9ad8f5'], boots: q('#f1eef2'), flare: 'bubble',
    sew(t) {
      bare(t); bottoms(t, '#1f8fb0', 1.020); vest(t, '#1f8fb0', 1.180); patch(t, '#f1eef2', (x, y) => Math.min(y - 1.395 - 0.15 * Math.abs(x), 1.475 - y, 0.150 - Math.abs(x))); patch(t, '#f1eef2', (x, y) => Math.min(y - 1.180, 1.198 - y, 0.150 - Math.abs(x))); sash(t, '#f1eef2', 1.010, 0.016);
      navel(t); gloves(t, '#f1eef2', 0.54); boots(t, '#f1eef2', 0.36); band(t, 0.31, '#1f8fb0', 0.050, 0.008);
      const y = 1.318, z = Math.max(front(t, 0, y), front(t, 0.04, y), front(t, -0.04, y)) + 0.014; t.add(new THREE.CylinderGeometry(0.044, 0.044, 0.008, 24).rotateX(Math.PI / 2).translate(0, y, z), '#f1eef2', 'chest', 0); for (const [w, h, x, Y, a] of [[0.009, 0.058, 0.010, 0, 0], [0.046, 0.009, 0, -0.008, 0], [0.009, 0.044, -0.008, 0.010, -0.62]]) t.add(new THREE.BoxGeometry(w, h, 0.005).rotateZ(a).translate(x, y + Y, z + 0.006), '#1f6f8f', 'chest', 0);
    },
    crown(t) { fringe(t, '#ecca7c', { n: 6, long: 0.066, from: 1.0, dark: '#d2a850', wide: 0.030 }); sides(t, '#e2bd68', { long: 0.18, r: 0.024 }); },
    mane: mane('#e2bd68', { n: 6, long: 0.34, r: 0.042, dark: '#f0d490', joints: 5 }) },

  // ---- the spider's day off
  gwensummer: { ...SUMMER, hair: '#e0be66', tip: '#ea6fa6', deck: 'thread', eyes: ['#2f7fb0', '#9ad8f5'], boots: q('#23b3ad'),
    sew(t) {
      bare(t); bottoms(t, INK, 1.12); vest(t, '#f1eef2', 1.10, { neck: true }); patch(t, INK, (x, y) => Math.min(y - 1.06, 1.20 + 0.75 * Math.abs(x) - y, 0.150 - Math.abs(x)));
      flesh(t, (x) => Math.min(Math.abs(x) - 0.42, 0.66 - Math.abs(x)), '#e8609c', 0.004); gloves(t, '#f1eef2', 0.655); for (const x of [0.46, 0.51, 0.56, 0.61]) band(t, x, '#f7b3cf', 0.037, 0.0028); boots(t, '#23b3ad', 0.17); cuff(t, 0.295, '#f1eef2', 0.060, 0.007);
    },
    crown(t) { fringe(t, '#ecca7c', { n: 6, long: 0.072, from: 1.0, dark: '#d2a850', wide: 0.029 }); sides(t, '#ea6fa6', { long: 0.17, r: 0.020 }); },
    mane: mane('#e0be66', { n: 5, long: 0.20, r: 0.036, tip: '#ea6fa6', joints: 4, y: 1.775 }) },

  // ---- the cat, at a pool she hasn't been asked to
  catsummer: { ...SUMMER, hair: '#e9e6ee', deck: 'whiskers', eyes: ['#2f9c7a', '#a6f0d0'], boots: q(INK),
    sew(t) {
      bare(t); bottoms(t, INK, 1.10); vest(t, INK, 1.09); gloves(t, INK, 0.50); boots(t, INK, 0.44); const hold = with_(t, 'BODY');
      fur(t, ring(22, (a) => [Math.sin(a) * 0.105, 1.452 - 0.018 * Math.cos(a), Math.cos(a) > 0 ? -0.018 + 0.070 * Math.cos(a) : -0.018 + 0.080 * Math.cos(a)]), 0.021, hold, '#f4f2f6'); for (const s of side) { fur(t, ring(9, (a) => [s * 0.50, armLine(0.50) + 0.042 * Math.cos(a), 0.042 * Math.sin(a)]), 0.017, bone('forearm', s), '#f4f2f6'); fur(t, ring(12, (a) => { const m = legAt(t, 0.44); return [s * m.x + Math.cos(a) * 0.056, 0.44, m.z + Math.sin(a) * 0.060]; }), 0.021, bone('shin', s), '#f4f2f6'); }
      sash(t, '#c9ced6', 1.040, 0.010);
    },
    crown(t) { fringe(t, '#f4f2f6', { n: 7, long: 0.066, from: 1.0, dark: '#d2ceda', wide: 0.028 }); sides(t, '#e9e6ee', { long: 0.24, r: 0.024 }); for (const s of side) t.add(new THREE.TorusGeometry(0.031, 0.0065, 6, 18).scale(1.25, 0.95, 1).rotateZ(s * 0.22).rotateY(s * 0.42).translate(s * 0.042, 1.702, 0.106), INK, 'head', 0); t.box([0.022, 0.010, 0.006], [0, 1.704, 0.122], INK, 'head'); },
    mane: mane('#e9e6ee', { n: 7, long: 0.50, r: 0.040, dark: '#d2ceda' }) },

  // ---- somewhere that is always hot. Takes after Magik
  magiksummer: { ...SUMMER, hair: '#e2bd68', deck: 'soulsword', eyes: ['#3f7fb0', '#b8e4f5'], boots: q(INK),
    sew(t) {
      bare(t); bottoms(t, INK, 1.020); vest(t, INK, 1.180, { neck: true }); patch(t, '#e2a52a', (x, y) => Math.min(y - 1.180, 1.194 - y, 0.150 - Math.abs(x))); navel(t); sash(t, '#e2a52a', 1.016, 0.011); t.box([0.046, 0.030, 0.010], [0, 1.016, front(t, 0, 1.016) + 0.016], '#f0c04a', 'hips');
      gloves(t, INK, 0.48); boots(t, INK, 0.56); cuff(t, 0.56, '#e2a52a', 0.063); band(t, 0.48, '#e2a52a', 0.043, 0.007);
      for (const s of side) for (let i = 0; i < 3; i++) { t.ball(0.066 - i * 0.009, [s * (0.180 + i * 0.042), 1.408 - i * 0.022, -0.016], i % 2 ? '#3a3542' : '#2a2630', bone('upper_arm', s), [1, 0.62, 1.05], 1); t.add(new THREE.ConeGeometry(0.013, 0.066, 5).rotateZ(-s * (0.35 + i * 0.35)).translate(s * (0.178 + i * 0.044), 1.462 - i * 0.026, -0.016), '#8f8a9c', bone('upper_arm', s), 0.05); }
    },
    crown(t) { fringe(t, '#ecca7c', { n: 9, long: 0.072, from: 1.0, dark: '#d2a850' }); sides(t, '#e2bd68', { long: 0.27, r: 0.022 }); t.shell(q('#232028'), (a) => 1.806 - 0.02 * a, { thick: 0.032, top: 0.66, rings: 1, jitter: 0 }); for (const s of side) t.tube([[s * 0.070, 1.835, 0.050], [s * 0.115, 1.885, 0.050], [s * 0.160, 1.920, 0.030], [s * 0.192, 1.975, -0.004]], [0.021, 0.019, 0.013, 0.002], '#3b3644', 'head', 8); },
    mane: mane('#e2bd68', { n: 6, long: 0.54, r: 0.036, dark: '#d2a850' }) },
};
