import * as THREE from 'three';
import { flesh, fur, navel, reach, ring, sheet, with_ } from './body.js';
import { fringe, mane, sides } from './famous.js';

/**
 * Seven for warm days, after heroes everybody knows: swimsuits in the colours of what they wear in the comics, cut for swimming and riding. Her own body
 * (body.js), the one that is under all her clothes, with the suit painted a hand's thickness of cloth over it. Three of them come with the winter one (styles.js: WITH).
 */
const side = [-1, 1], bone = (n, s) => `${n}.${s > 0 ? 'L' : 'R'}`, q = (c) => new THREE.Color(c), LIFT = 0.0055;
const front = (t, x, y) => reach(t, x, y, 1, 'BODY'), back = (t, x, y) => reach(t, x, y, -1, 'BODY');
/** A number from one row to the next. */
const along = (rows, v, a = 0, b = 1) => { const i = Math.min(rows.length - 1, Math.max(1, rows.findIndex((r) => r[a] >= v))), p = rows[i - 1], n = rows[i]; return p[b] + (n[b] - p[b]) * ((v - p[a]) / (n[a] - p[a])); };
/** The suits are drawn on the pattern [first], and she is made like [second]: up her body, and out along her arms. */
const UP = [[0, 0], [0.70, 0.70], [0.80, 0.832], [0.90, 0.920], [1.00, 1.015], [1.10, 1.118], [1.30, 1.322], [1.425, 1.452], [1.475, 1.492], [1.545, 1.552], [2, 2]], OUT = [[0, 0], [0.16, 0.163], [0.423, 0.447], [0.685, 0.730], [0.779, 0.833], [1, 1.06]];
const up = (y) => along(UP, y), out = (x) => along(OUT, x), drawn = (on) => (x, y, z) => on(Math.sign(x) * along(OUT, Math.abs(x), 1, 0), along(UP, y, 1, 0), z);
/** Two layers of it, the lower one right on her skin: where she bends sharply the upper one parts. */
const cloth = (t, on, color, lift, under = 0.0016) => { flesh(t, drawn(on), color, under); flesh(t, drawn(on), color, lift); };
/** The middle of her arm at a distance from her, and a ring round both of them (`s`: one). */
const armLine = (x) => along([[0.10, 1.424], [0.163, 1.414], [0.447, 1.385], [0.730, 1.356], [0.833, 1.310]], x), band = (t, x, color, r = 0.044, w = 0.006, s = 0) => { x = out(x); for (const f of s ? [s] : side) t.add(new THREE.TorusGeometry(r, w, 6, 16).rotateY(Math.PI / 2).translate(f * x, armLine(x), 0), color, with_(t, 'BODY'), 0.04); };
/** All of her that isn't covered. */
const bare = (t) => flesh(t, () => 1);
/** The leg of the suit: from the middle up to her hip, lower behind. */
const leg = (x, z) => { const k = THREE.MathUtils.smoothstep(z, -0.075, 0.035), a = Math.abs(x); return (0.800 + 0.62 * Math.max(0, a - 0.035)) * k + (0.788 + 0.34 * Math.max(0, a - 0.050)) * (1 - k); };
const bottoms = (t, color, top = 1.030) => cloth(t, (x, y, z) => Math.min(y - leg(x, z), top - y, 0.25 - Math.abs(x)), color, LIFT);
/** A top without sleeves, from `lo` up to her collarbones; `neck` goes on up her neck. */
const vest = (t, color, lo, { neck = false, wide = 0.150, dip = 0 } = {}) => cloth(t, (x, y, z) => Math.min(y - lo, (y > 1.33 ? wide : 0.30) - Math.abs(x), neck ? 1.545 - y : (z > -0.02 ? 1.425 - dip : 1.440) + 0.42 * Math.max(0, Math.abs(x) - 0.055) - y, y < 1.33 ? 0.150 - Math.abs(x) : 1), color, LIFT);
/** Part of the suit in another colour, a little further out. */
const patch = (t, color, on, lift = 0.0075) => cloth(t, on, color, lift, lift - 0.0012);
const gloves = (t, color, from) => cloth(t, (x) => Math.abs(x) - from, color, 0.004);
// ---- on her feet. The outline of a sole: how far forward, half as wide, the middle
const SOLE = [[-0.086, 0.012, 0.141], [-0.080, 0.022, 0.141], [-0.066, 0.031, 0.141], [-0.040, 0.036, 0.141], [0, 0.037, 0.1415], [0.040, 0.040, 0.1425], [0.080, 0.045, 0.145], [0.120, 0.048, 0.145], [0.150, 0.048, 0.144], [0.172, 0.043, 0.140], [0.188, 0.033, 0.134], [0.198, 0.016, 0.129]];
const sole = (t, color, high = 0.018, wide = 0.004) => { const ring_ = (y, d) => { const p = [...SOLE.map(([z, w, c]) => [c + w + wide - d, y, z]), ...SOLE.toReversed().map(([z, w, c]) => [c - w - wide + d, y, z])]; return [...p, p[0]]; }, rows = [ring_(-0.003, 0.03), ring_(-0.003, 0.004), ring_(0.001, 0), ring_(high - 0.003, 0), ring_(high, 0.003), ring_(high, 0.03)]; for (const s of side) t.add(sheet(rows.map((r) => (s > 0 ? r.toReversed() : r).map(([x, y, z]) => [s * x, y, z]))), color, bone('foot', s), 0.03); };
/** A strap round her foot or shin, where `on` is above 0. */
const strap = (t, color, on) => cloth(t, (x, y, z) => (y > 0.6 ? -1 : on(x, y, z)), color, 0.0042);
const over = (at, half) => (x, y, z) => Math.min(half - Math.abs(z - at), y - 0.012, 0.12 - y), round = (at, half) => (x, y) => half - Math.abs(y - at);
/** Sandals, tied up her shins at the heights in `ties`. */
const sandals = (t, color, ties = []) => { sole(t, color); strap(t, color, over(0.108, 0.013)); strap(t, color, over(0.052, 0.010)); strap(t, color, round(0.128, 0.009)); strap(t, color, (x, y, z) => Math.min(-0.050 - z, y - 0.012, 0.128 - y)); for (const y of ties) strap(t, color, round(y, 0.008)); if (ties.length) strap(t, color, (x, y, z) => Math.min(0.008 - Math.abs(Math.abs(x) - legAt(t, y).x), z - legAt(t, y).z, y - 0.10, ties.at(-1) - y)); };
/** Shoes: `top` is how high they come, `laced` for the running kind. */
const shoes = (t, color, { top = 0.098, under = '#f1eef2', laced = null, stripe = null } = {}) => {
  sole(t, under, laced ? 0.024 : 0.012, laced ? 0.010 : 0.007); const shape = (x, y, z) => (y > 0.3 ? -1 : (z > 0.055 && !laced ? 0.030 + 0.5 * Math.max(0, z - 0.095) : z > -0.02 ? top : top + 0.10 * Math.min(0.08, -z - 0.02)) - y); cloth(t, shape, color, 0.0095, 0.003);
  for (const s of side) { t.add(new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.0510, laced ? 0.040 : 0.034, 0.062).translate(s * 0.1435, 0.006, 0.138), color, bone('foot', s), 0.02); if (laced) for (let i = 0; i < 4; i++) { const z = 0.036 + i * 0.019; t.add(new THREE.BoxGeometry(0.038 + i * 0.003, 0.006, 0.007).rotateX(0.62).translate(s * 0.143, along([[0.03, 0.118], [0.055, 0.103], [0.090, 0.081], [0.122, 0.061]], z), z), laced, bone('foot', s), 0); } }
  if (stripe) cloth(t, (x, y, z) => Math.min(shape(x, y, z), 0.008 - Math.abs(z - 0.010 - 0.35 * (y - 0.05)), y - 0.03), stripe, 0.0108, 0.0100);
};
/** A sash or belt round her hips, `half` as high each way, and round as she is there. */
const sash = (t, color, at, half, lift = 0.012) => { cloth(t, (x, y) => (Math.abs(x) > 0.25 ? -1 : half - Math.abs(y - at)), color, lift, lift - 0.004); cloth(t, (x, y) => (Math.abs(x) > 0.25 ? -1 : half * 0.8 - Math.abs(y - at)), color, lift + 0.002); };
/** Bands round both legs. */
const cuff = (t, y, color, r = 0.058, w = 0.008) => { for (const s of side) { const on = legAt(t, y); t.add(new THREE.TorusGeometry(r, w, 6, 18).rotateX(Math.PI / 2).scale(1, 1.3, 1).translate(s * on.x, y, on.z), color, bone(y > 0.48 ? 'thigh' : 'shin', s), 0.04); } };
/** The middle of her leg at a height. */
const LEG = [[0.10, 0.140, -0.008], [0.17, 0.137, -0.012], [0.21, 0.134, -0.012], [0.275, 0.130, -0.018], [0.335, 0.126, -0.024], [0.375, 0.123, -0.024], [0.425, 0.119, -0.012], [0.51, 0.113, 0.004], [0.56, 0.111, 0.002], [0.62, 0.107, 0.002], [0.70, 0.103, 0.003]], legAt = (t, y) => { const i = Math.max(1, LEG.findIndex(([h]) => h >= y)), [h, x, z] = LEG[i - 1], [H, X, Z] = LEG[i], u = (y - h) / (H - h); return { x: x + (X - x) * u, z: z + (Z - z) * u }; };
const badge = (t, shape, at, color, out = 0.013, y = up(at)) => t.add(new THREE.ExtrudeGeometry(shape, { depth: 0.004, bevelEnabled: false }).translate(0, y, front(t, 0, y) + out), color, 'chest', 0);
const flat = (...at) => { const s = new THREE.Shape(); at.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); return s; };
/** Two ends of a sash, at her hip. */
const ends = (t, color, s, at = 1.0) => { const y = up(at); for (const [dx, long] of [[0, 0.30], [0.030, 0.24]]) t.add(sheet(Array.from({ length: 7 }, (_, i) => { const u = i / 6, x = s * (0.160 + dx + 0.022 * u), z = 0.010 - 0.05 * u - dx; return [[x - 0.018 - 0.008 * u, y - long * u, z + 0.012], [x + 0.018 + 0.008 * u, y - long * u - 0.012, z - 0.014]]; })), color, [['hips', 0.75], [bone('thigh', s), 0.25]], 0.06); t.ball(0.022, [s * 0.158, y + 0.004, 0.012], color, 'hips', [0.8, 1, 1.1], 1); };
const SUMMER = { body: true, fits: true, under: 'tuck' }, INK = '#1d1b22';

export const SUMMERS = {
  // ---- what she has on at work: her top, shorts and socks, under the coat and goggles off the model of her in there (lab.js)
  labday: { body: true, fits: true, hair: null, deck: 'notes', lab: true,
    sew(t) {
      bare(t); vest(t, '#3d3a40', 1.00); const hem = (x, z) => 0.772 - 0.03 * Math.min(1, Math.max(0, -z / 0.08)); cloth(t, (x, y, z) => Math.min(y - hem(x, z), 1.045 - y, 0.25 - Math.abs(x)), '#54779c', 0.0105, 0.004); cloth(t, (x, y, z) => Math.min(y - hem(x, z), hem(x, z) + 0.016 - y, 0.25 - Math.abs(x)), '#9db8d2', 0.0125, 0.0110);
      strap(t, '#eeeae2', (x, y) => Math.min(0.585 - y, y - 0.04)); strap(t, '#3d3a40', (x, y) => 0.007 - Math.abs(Math.abs(y - 0.560) - 0.013)); shoes(t, '#2b2930', { laced: '#f1ede6', under: '#f1ede6' });
    } },

  // ---- red and gold, and she has been dead twice. Takes after Phoenix
  phoenix: { ...SUMMER, hair: '#c8391a', deck: 'firebird', eyes: ['#c98a1c', '#ffe27a'], bite: [1.0, 0.50, 0.12],
    sew(t) {
      bare(t); bottoms(t, '#a81c2a', 1.10); vest(t, '#a81c2a', 1.09, { neck: false }); patch(t, '#e2a52a', (x, y) => Math.min(y - 1.415, 1.475 - y, 0.150 - Math.abs(x))); gloves(t, '#e2a52a', 0.50); sandals(t, '#e2a52a', [0.19, 0.25, 0.31, 0.37]); cuff(t, 0.415, '#f0c04a', 0.054); band(t, 0.50, '#f0c04a', 0.044, 0.007); sash(t, '#e2a52a', 1.015, 0.024); ends(t, '#e2a52a', 1, 1.015);
      badge(t, flat([0, -0.045], [0.018, -0.004], [0.062, 0.030], [0.030, 0.026], [0.012, 0.034], [0, 0.056], [-0.012, 0.034], [-0.030, 0.026], [-0.062, 0.030], [-0.018, -0.004]), 1.325, '#f0c04a');
    },
    crown(t) { fringe(t, '#dc4a22', { n: 7, long: 0.070, from: 1.0, dark: '#b02c12', wide: 0.029 }); sides(t, '#c8391a', { long: 0.22, r: 0.024 }); },
    mane: mane('#c8391a', { n: 7, long: 0.52, r: 0.040, dark: '#e0562a', tip: '#f08a34' }) },

  // ---- a sash, straps, and a blade that is all in her head. Takes after Psylocke
  psylocke: { ...SUMMER, hair: '#2a2038', deck: 'psyblade', eyes: ['#7a3f9c', '#e6a6f2'], flare: 'butterfly',
    sew(t) {
      bare(t); bottoms(t, '#1f2a4a', 1.10); vest(t, '#1f2a4a', 1.09, { neck: true, wide: 0.128 }); patch(t, '#2f6a9c', (x, y) => Math.min(0.012 - Math.abs(Math.abs(x) - 0.085), y - 1.06, 1.36 - y)); sash(t, '#c8263a', 1.045, 0.028); ends(t, '#c8263a', -1, 1.04); gloves(t, '#1f2a4a', 0.52); strap(t, '#1f2a4a', (x, y, z) => Math.min(0.40 - y, y - 0.035, 0.075 - z + 4 * Math.max(0, y - 0.09)));
      for (const x of [0.28, 0.33, 0.38]) band(t, x, '#1f2a4a', 0.044, 0.006); for (const y of [0.64, 0.59]) cuff(t, y, '#2f6a9c', 0.066, 0.007); cuff(t, 0.40, '#2f6a9c');
    },
    crown(t) { fringe(t, '#3a2a52', { n: 7, long: 0.062, from: 0.95, dark: '#241a30', wide: 0.027 }); sides(t, '#5a3a86', { long: 0.24, r: 0.021 }); },
    mane: mane('#2a2038', { n: 6, long: 0.56, r: 0.036, dark: '#5a3a86' }) },

  // ---- a white streak, and gloves she'd better keep on. Takes after Rogue
  rogue: { ...SUMMER, hair: '#4a2c1e', deck: 'bayou', eyes: ['#3f7a34', '#a6e07a'], bang: 'Sugar',
    sew(t) {
      bare(t); bottoms(t, '#2f8a48', 1.020); vest(t, '#e8b534', 1.180, { dip: -0.014 }); patch(t, '#2f8a48', (x, y) => Math.min(0.030 - Math.abs(x), y - 1.180, 1.415 - y)); patch(t, '#2f8a48', (x, y) => Math.min(y - 1.180, 1.200 - y, 0.150 - Math.abs(x)));
      navel(t); sash(t, '#e8b534', 1.018, 0.014); t.add(new THREE.CylinderGeometry(0.022, 0.022, 0.010, 18).rotateX(Math.PI / 2).translate(0, up(1.018), front(t, 0, up(1.018)) + 0.016), '#1d1b22', 'hips', 0); for (const s of side) t.add(new THREE.BoxGeometry(0.030, 0.006, 0.004).rotateZ(s * 0.785).translate(0, up(1.018), front(t, 0, up(1.018)) + 0.023), '#e8b534', 'hips', 0);
      gloves(t, '#e8b534', 0.54); strap(t, '#f1ede6', round(0.115, 0.045)); shoes(t, '#e8b534', { laced: '#f1ede6', under: '#f1ede6', stripe: '#2f8a48' }); band(t, 0.31, '#2f8a48', 0.050, 0.009, 1);
    },
    crown(t) { fringe(t, '#5a3626', { n: 7, long: 0.066, from: 1.0, dark: '#432619', wide: 0.029 }); fringe(t, '#f4f0ea', { n: 3, long: 0.080, from: 0.36, y: 1.848, dark: '#e2dcd2', wide: 0.026 }); sides(t, '#f1ede6', { long: 0.21, r: 0.022 }); t.shell(q('#2f8a48'), (a) => 1.838, { thick: 0.034, top: 0.93, rings: 1, jitter: 0, from: 0.55, to: 5.73 }); },
    mane: mane('#4a2c1e', { n: 7, long: 0.50, r: 0.043, dark: '#38201a' }) },

  // ---- you can see her because she lets you. Takes after the Invisible Woman
  sue: { ...SUMMER, hair: '#e2bd68', deck: 'four', eyes: ['#2f6fb0', '#9ad8f5'], flare: 'bubble',
    sew(t) {
      bare(t); bottoms(t, '#1f8fb0', 1.020); vest(t, '#1f8fb0', 1.180); patch(t, '#f1eef2', (x, y) => Math.min(y - 1.395 - 0.15 * Math.abs(x), 1.475 - y, 0.150 - Math.abs(x))); patch(t, '#f1eef2', (x, y) => Math.min(y - 1.180, 1.198 - y, 0.150 - Math.abs(x))); sash(t, '#f1eef2', 1.010, 0.016);
      navel(t); gloves(t, '#f1eef2', 0.54); shoes(t, '#f1eef2', { laced: '#1f8fb0', under: '#1f8fb0', stripe: '#1f8fb0' }); band(t, 0.31, '#1f8fb0', 0.050, 0.008);
      const y = up(1.330), z = Math.max(front(t, 0, y), front(t, 0.04, y), front(t, -0.04, y)) + 0.014; t.add(new THREE.CylinderGeometry(0.044, 0.044, 0.008, 24).rotateX(Math.PI / 2).translate(0, y, z), '#f1eef2', 'chest', 0); for (const [w, h, x, Y, a] of [[0.009, 0.058, 0.010, 0, 0], [0.046, 0.009, 0, -0.008, 0], [0.009, 0.044, -0.008, 0.010, -0.62]]) t.add(new THREE.BoxGeometry(w, h, 0.005).rotateZ(a).translate(x, y + Y, z + 0.006), '#1f6f8f', 'chest', 0);
    },
    crown(t) { fringe(t, '#ecca7c', { n: 6, long: 0.066, from: 1.0, dark: '#d2a850', wide: 0.030 }); sides(t, '#e2bd68', { long: 0.18, r: 0.024 }); },
    mane: mane('#e2bd68', { n: 6, long: 0.34, r: 0.042, dark: '#f0d490', joints: 5 }) },

  // ---- the spider's day off
  gwensummer: { ...SUMMER, hair: '#e0be66', tip: '#ea6fa6', deck: 'thread', eyes: ['#2f7fb0', '#9ad8f5'],
    sew(t) {
      bare(t); bottoms(t, INK, 1.12); vest(t, '#f1eef2', 1.10, { neck: true }); patch(t, INK, (x, y) => Math.min(y - 1.06, 1.20 + 0.75 * Math.abs(x) - y, 0.150 - Math.abs(x)));
      flesh(t, drawn((x) => Math.min(Math.abs(x) - 0.42, 0.66 - Math.abs(x))), '#e8609c', 0.004); gloves(t, '#f1eef2', 0.655); for (const x of [0.46, 0.51, 0.56, 0.61]) band(t, x, '#f7b3cf', 0.037, 0.0028); shoes(t, '#23b3ad', { under: '#23b3ad', top: 0.060 });
    },
    crown(t) { fringe(t, '#ecca7c', { n: 6, long: 0.072, from: 1.0, dark: '#d2a850', wide: 0.029 }); sides(t, '#ea6fa6', { long: 0.17, r: 0.020 }); },
    mane: mane('#e0be66', { n: 5, long: 0.20, r: 0.036, tip: '#ea6fa6', joints: 4, y: 1.775 }) },

  // ---- the cat, at a pool she hasn't been asked to
  catsummer: { ...SUMMER, hair: '#e9e6ee', deck: 'whiskers', eyes: ['#2f9c7a', '#a6f0d0'],
    sew(t) {
      bare(t); bottoms(t, INK, 1.10); vest(t, INK, 1.09); gloves(t, INK, 0.50); const hold = with_(t, 'BODY');
      fur(t, ring(22, (a) => [Math.sin(a) * 0.102, 1.474 - 0.018 * Math.cos(a), Math.cos(a) > 0 ? -0.018 + 0.070 * Math.cos(a) : -0.018 + 0.080 * Math.cos(a)]), 0.021, hold, '#f4f2f6'); for (const s of side) { fur(t, ring(9, (a) => [s * out(0.50), armLine(out(0.50)) + 0.042 * Math.cos(a), 0.042 * Math.sin(a)]), 0.017, bone('forearm', s), '#f4f2f6'); fur(t, ring(12, (a) => { const m = legAt(t, 0.17); return [s * m.x + Math.cos(a) * 0.036, 0.165, m.z + Math.sin(a) * 0.042]; }), 0.021, bone('shin', s), '#f4f2f6'); }
      sash(t, '#c9ced6', 1.040, 0.010);
    },
    crown(t) { fringe(t, '#f4f2f6', { n: 7, long: 0.066, from: 1.0, dark: '#d2ceda', wide: 0.028 }); sides(t, '#e9e6ee', { long: 0.24, r: 0.024 }); for (const s of side) t.add(new THREE.TorusGeometry(0.031, 0.0065, 6, 18).scale(1.25, 0.95, 1).rotateZ(s * 0.22).rotateY(s * 0.42).translate(s * 0.042, 1.702, 0.106), INK, 'head', 0); t.box([0.022, 0.010, 0.006], [0, 1.704, 0.122], INK, 'head'); },
    mane: mane('#e9e6ee', { n: 7, long: 0.50, r: 0.040, dark: '#d2ceda' }) },

  // ---- somewhere that is always hot. Takes after Magik
  magiksummer: { ...SUMMER, hair: '#e2bd68', deck: 'soulsword', eyes: ['#3f7fb0', '#b8e4f5'],
    sew(t) {
      bare(t); bottoms(t, INK, 1.020); vest(t, INK, 1.180, { neck: true }); patch(t, '#e2a52a', (x, y) => Math.min(y - 1.180, 1.194 - y, 0.150 - Math.abs(x))); navel(t); sash(t, '#e2a52a', 1.016, 0.011); t.box([0.046, 0.030, 0.010], [0, up(1.016), front(t, 0, up(1.016)) + 0.016], '#f0c04a', 'hips');
      gloves(t, INK, 0.48); sandals(t, INK, [0.19, 0.25, 0.31]); cuff(t, 0.56, '#e2a52a', 0.059); band(t, 0.48, '#e2a52a', 0.043, 0.007);
      for (const s of side) for (let i = 0; i < 3; i++) { t.ball(0.066 - i * 0.009, [s * (0.180 + i * 0.042), 1.440 - i * 0.022, -0.012], i % 2 ? '#3a3542' : '#2a2630', bone('upper_arm', s), [1, 0.62, 1.05], 1); t.add(new THREE.ConeGeometry(0.013, 0.066, 5).rotateZ(-s * (0.35 + i * 0.35)).translate(s * (0.178 + i * 0.044), 1.494 - i * 0.026, -0.012), '#8f8a9c', bone('upper_arm', s), 0.05); }
    },
    crown(t) { fringe(t, '#ecca7c', { n: 9, long: 0.072, from: 1.0, dark: '#d2a850' }); sides(t, '#e2bd68', { long: 0.27, r: 0.022 }); t.shell(q('#232028'), (a) => 1.806 - 0.02 * a, { thick: 0.032, top: 0.66, rings: 1, jitter: 0 }); for (const s of side) t.tube([[s * 0.070, 1.835, 0.050], [s * 0.115, 1.885, 0.050], [s * 0.160, 1.920, 0.030], [s * 0.192, 1.975, -0.004]], [0.021, 0.019, 0.013, 0.002], '#3b3644', 'head', 8); },
    mane: mane('#e2bd68', { n: 6, long: 0.54, r: 0.036, dark: '#d2a850' }) },
};
