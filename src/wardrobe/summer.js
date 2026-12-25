import * as THREE from 'three';
import { flesh, fur, navel, reach, ring, sheet, with_ } from './body.js';
import { fringe, mane, sides } from './famous.js';

/**
 * Seven for warm days, after heroes everybody knows, cut after what they wear in the comics. Her own body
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
const lay = (t, on, color, lift, under) => { if (!t.full && lift - under > 0.0035) flesh(t, on, color, under); flesh(t, on, color, lift); }, cloth = (t, on, color, lift, under = 0.0016) => lay(t, drawn(on), color, lift, under);
/** The middle of her arm at a distance from her, and a ring round both of them (`s`: one). */
const armLine = (x) => along([[0.10, 1.424], [0.163, 1.414], [0.447, 1.385], [0.730, 1.356], [0.833, 1.310]], x), band = (t, x, color, r = 0.044, w = 0.006, s = 0) => { x = out(x); for (const f of s ? [s] : side) t.add(new THREE.TorusGeometry(r, w, 6, 16).rotateY(Math.PI / 2).translate(f * x, armLine(x), 0), color, with_(t, 'BODY'), 0.04); };
/** All of her that isn't covered. */
const bare = (t) => { t.full = false; flesh(t, () => 1); };
/** A suit from her neck to her feet has nothing under it to come through, so one layer will do. */
const covered = (t) => { t.full = true; flesh(t, (x, y) => y - 1.44); };
/** The leg of the suit: from the middle up to her hip, lower behind. */
const leg = (x, z) => { const k = THREE.MathUtils.smoothstep(z, -0.075, 0.035), a = Math.abs(x); return (0.800 + 0.62 * Math.max(0, a - 0.035)) * k + (0.788 + 0.34 * Math.max(0, a - 0.050)) * (1 - k); };
const bottoms = (t, color, top = 1.030) => cloth(t, (x, y, z) => Math.min(y - leg(x, z), top - y, 0.25 - Math.abs(x)), color, LIFT);
/** A top without sleeves, from `lo` up to her collarbones; `neck` goes on up her neck. */
const vest = (t, color, lo, { neck = false, wide = 0.150, dip = 0 } = {}) => cloth(t, (x, y, z) => Math.min(y - lo, (y > 1.33 ? wide : 0.30) - Math.abs(x), neck ? 1.545 - y : (z > -0.02 ? 1.425 - dip : 1.440) + 0.42 * Math.max(0, Math.abs(x) - 0.055) - y, y < 1.33 ? 0.150 - Math.abs(x) : 1), color, LIFT);
/** Part of the suit in another colour, a little further out. */
const patch = (t, color, on, lift = 0.0075) => cloth(t, on, color, lift, lift - 0.0012);
const gloves = (t, color, from) => cloth(t, (x) => Math.abs(x) - from, color, 0.0054);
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
// ---- what the full suits are made of. `raw`: measured on her as she is, not on the pattern
const raw = (t, on, color, lift = LIFT, under = 0.0016) => lay(t, on, color, lift, under);
/** Points from side to side, `n` of them, for a torn edge. */
const torn = (x, z, n = 26, deep = 0.016) => { const u = ((Math.atan2(x, z + 0.01) / Math.PI + 1) * n) % 2; return deep * (Math.abs(u - 1) - 0.5) * (0.7 + 0.5 * Math.sin(Math.floor(((Math.atan2(x, z + 0.01) / Math.PI + 1) * n) / 2) * 2.4)); };
/** Both legs, from her hips down to `to`, her feet too if it is 0. */
const tights = (t, color, to = 0) => cloth(t, (x, y) => Math.min(1.10 - y, to ? y - to : 1, 0.25 - Math.abs(x)), color, LIFT);
/** Boots as slim as her leg: `top(x, y, z)` is how high they come; `s`: one of them. */
const boots = (t, color, top, s = 0) => {
  const on = (x, y, z) => (s && x * s < 0 ? -1 : Math.min(top(x, y, z) - y, y - 0.008)); raw(t, on, color, 0.0095, 0.004);
  sole(t, color, 0.014, 0.006); for (const f of s ? [s] : side) t.add(new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.0500, 0.034, 0.062).translate(f * 0.1435, 0.006, 0.138), color, bone('foot', f), 0.02);
};
/** Long sleeves, over her shoulders and down to `to`. */
const sleeves = (t, color, to, from = 0.140) => cloth(t, (x, y) => Math.min(Math.abs(x) - from, to - Math.abs(x), y - 1.20), color, LIFT);
/** The two loops of a bow at her hip, over the `ends` of a sash. */
const loops = (t, color, s, at) => { for (const [a, r] of [[0.75, 0.040], [-0.65, 0.032]]) t.add(new THREE.TorusGeometry(r, 0.011, 7, 16).scale(1, 0.62, 1).rotateZ(s * a).translate(s * 0.158, up(at) + 0.030 * Math.sign(a), 0.040), color, 'hips', 0.05); };
/** A mask painted round her eyes: each a sheet from the edge of the eye out to its points. */
const mask = (t, color) => { const OUT_ = [[-0.034, 0.004], [-0.020, 0.024], [0.004, 0.022], [0.030, 0.030], [0.052, 0.040], [0.044, 0.010], [0.038, -0.010], [0.030, -0.034], [0.012, -0.024], [-0.012, -0.020], [-0.030, -0.012], [-0.034, 0.004]], n = OUT_.length - 1; const face = (x, y) => -0.004 + Math.sqrt(Math.max(0.0004, 1 - (x / 0.098) ** 2)) * 0.110 + (y < 1.67 ? -0.2 * (1.67 - y) : 0);
  for (const s of side) { const rows = [0, 0.5, 1].map((k) => OUT_.map(([X, Y]) => { const a = Math.atan2(Y, X), ix = 0.025 * Math.cos(a), iy = 0.017 * Math.sin(a), x = 0.042 + ix + (X - ix) * k, y = 1.703 + iy + (Y - iy) * k; return [s * x, y, face(x, y) + 0.006]; })); t.add(sheet(s > 0 ? rows : rows.map((r) => r.toReversed())), color, 'head', 0); } };
const SUMMER = { body: true, fits: true, under: 'tuck' }, INK = '#1d1b22';

export const SUMMERS = {
  // ---- what she has on at work: her top, shorts and socks, under the coat and goggles off the model of her in there (lab.js)
  labday: { body: true, fits: true, hair: null, deck: 'notes', lab: true,
    sew(t) {
      bare(t); vest(t, '#3d3a40', 1.00); const hem = (x, z) => 0.772 - 0.03 * Math.min(1, Math.max(0, -z / 0.08)); cloth(t, (x, y, z) => Math.min(y - hem(x, z), 1.045 - y, 0.25 - Math.abs(x)), '#54779c', 0.0060, 0.003); cloth(t, (x, y, z) => Math.min(y - hem(x, z), hem(x, z) + 0.016 - y, 0.25 - Math.abs(x)), '#9db8d2', 0.0080, 0.0066);
      strap(t, '#eeeae2', (x, y) => Math.min(0.585 - y, y - 0.04)); strap(t, '#3d3a40', (x, y) => 0.007 - Math.abs(Math.abs(y - 0.560) - 0.013)); shoes(t, '#2b2930', { laced: '#f1ede6', under: '#f1ede6' });
    } },

  // ---- red and gold, and she has been dead twice. Takes after Phoenix
  phoenix: { ...SUMMER, hair: '#c8391a', deck: 'firebird', eyes: ['#c98a1c', '#ffe27a'], bite: [1.0, 0.50, 0.12],
    sew(t) {
      covered(t); tights(t, '#a81c2a'); vest(t, '#a81c2a', 1.09, { neck: true }); sleeves(t, '#a81c2a', 0.46);
      raw(t, (x, y) => Math.min(y - 1.492, 1.560 - y, 0.12 - Math.abs(x)), INK, 0.0080, 0.0066); patch(t, '#e2a52a', (x, y, z) => Math.min(y - (z > 0 ? 1.428 - Math.max(0, 0.050 - Math.abs(x)) * 0.9 : 1.436), 1.482 - y, 0.135 - Math.abs(x)));
      raw(t, (x, y) => (y < 1.20 ? -1 : 1) * Math.abs(x) - 0.400 + 1.7 * Math.max(-0.03, y - armLine(Math.abs(x))), '#e2a52a', 0.0085, 0.0070); boots(t, '#e2a52a', (x, y, z) => 0.590 + 0.55 * z);
      sash(t, '#e2a52a', 1.022, 0.026); ends(t, '#f0c04a', 1, 1.022); loops(t, '#f0c04a', 1, 1.022);
      badge(t, flat([0, -0.036], [0.014, -0.004], [0.050, 0.024], [0.024, 0.021], [0.010, 0.028], [0, 0.045], [-0.010, 0.028], [-0.024, 0.021], [-0.050, 0.024], [-0.014, -0.004]), 1.355, '#f0c04a', 0.014);
    },
    crown(t) { fringe(t, '#dc4a22', { n: 7, long: 0.070, from: 1.0, dark: '#b02c12', wide: 0.029 }); sides(t, '#c8391a', { long: 0.28, r: 0.028 }); },
    mane: mane('#c8391a', { n: 9, long: 0.62, r: 0.046, dark: '#e0562a', tip: '#f08a34' }) },

  // ---- a sash, straps, and a blade that is all in her head. Takes after Psylocke
  psylocke: { ...SUMMER, hair: '#2a2038', deck: 'psyblade', eyes: ['#7a3f9c', '#e6a6f2'], flare: 'butterfly',
    sew(t) {
      const NIGHT = '#191b26', SHEEN = '#2f7fb0'; bare(t); bottoms(t, NIGHT, 1.10); vest(t, NIGHT, 1.09, { neck: true, wide: 0.128 });
      patch(t, SHEEN, (x, y) => Math.min(0.011 - Math.abs(Math.abs(x) - 0.100 + 0.10 * (y - 1.20)), y - 1.07, 1.37 - y)); patch(t, SHEEN, (x, y, z) => Math.min(y - leg(x, z), leg(x, z) + 0.022 - y, 0.25 - Math.abs(x)));
      sash(t, '#c8263a', 1.045, 0.032); patch(t, '#9c1a2c', (x, y) => Math.min(0.0035 - Math.abs(y - 1.045 - 0.12 * x), 0.25 - Math.abs(x)), 0.0155); ends(t, '#c8263a', -1, 1.045); loops(t, '#c8263a', -1, 1.045);
      gloves(t, NIGHT, 0.50); patch(t, SHEEN, (x) => 0.010 - Math.abs(Math.abs(x) - 0.515), 0.0056); for (const x of [0.27, 0.30, 0.37, 0.40]) band(t, x, NIGHT, 0.045, 0.0065); raw(t, (x, y) => Math.min(y - 1.20, 0.009 - Math.abs(y - armLine(Math.abs(x)) - 0.55 * (Math.abs(x) - out(0.335))), 0.033 - Math.abs(Math.abs(x) - out(0.335))), NIGHT, 0.0045);
      strap(t, NIGHT, (x, y, z) => Math.min(0.40 - y, y - 0.035, 0.075 - z + 4 * Math.max(0, y - 0.09))); raw(t, (x, y) => 0.030 - Math.abs(y - 0.640), NIGHT, 0.0050); for (const y of [0.666, 0.614]) raw(t, (x, Y) => 0.006 - Math.abs(Y - y), SHEEN, 0.0068, 0.0056); cuff(t, 0.40, SHEEN);
    },
    crown(t) { fringe(t, '#241c30', { n: 7, long: 0.062, from: 0.95, dark: '#8a3f9c', wide: 0.027 }); sides(t, '#241c30', { long: 0.30, r: 0.023 }); },
    mane: mane('#211a2c', { n: 8, long: 0.68, r: 0.038, dark: '#8a3f9c' }) },

  // ---- a white streak, and gloves she'd better keep on. Takes after Rogue
  rogue: { ...SUMMER, hair: '#4a2c1e', deck: 'bayou', eyes: ['#3f7a34', '#a6e07a'], bang: 'Sugar',
    sew(t) {
      const RAG = '#2f8a48'; bare(t); cloth(t, (x, y, z) => Math.min(y - leg(x, z), 1.022 + torn(x, z) - y, 0.25 - Math.abs(x)), RAG, LIFT);
      cloth(t, (x, y, z) => Math.min(y - 1.182 - torn(x, z, 22, 0.018), (y > 1.33 ? 0.120 : 0.150) - Math.abs(x), (z > -0.02 ? 1.420 : 1.440) + 0.42 * Math.max(0, Math.abs(x) - 0.055) - y), '#e8b534', LIFT); for (const [X, Y, r] of [[0.105, 1.235, 0.013], [0.075, 1.212, 0.009], [-0.110, 1.250, 0.011], [-0.082, 1.216, 0.014], [0.060, 1.388, 0.010], [-0.030, 1.225, 0.008]]) patch(t, '#a8641e', (x, y, z) => (z < 0 ? -1 : r - Math.hypot(x - X, y - Y)));
      navel(t); patch(t, '#6b4226', (x, y) => Math.min(0.006 - Math.abs(y - 1.030 - 0.10 * x), 0.25 - Math.abs(x)), 0.0085); t.ball(0.013, [0.050, up(1.035), front(t, 0.050, up(1.035)) + 0.010], '#6b4226', 'hips', [1, 1, 0.8], 1); for (const [x, l] of [[0.044, 0.085], [0.058, 0.070]]) t.tube([[x, up(1.032), front(t, x, up(1.032)) + 0.013], [x + 0.004, up(1.032) - l, front(t, x, up(1.032) - l) + 0.014]], [0.004, 0.004], '#6b4226', 'hips', 5);
      gloves(t, '#e8b534', 0.60); raw(t, (x) => 0.034 - Math.abs(Math.abs(x) - 0.325), RAG, 0.0070, 0.0050); for (const x of [0.302, 0.325, 0.348]) patch(t, '#1f6a35', (X, y) => Math.min(y - 1.20, 0.0025 - Math.abs(Math.abs(X) - x + 0.012 - 0.25 * (y - 1.36))), 0.0085);
      raw(t, (x, y, z) => 0.034 + torn(x - Math.sign(x) * 0.107, z, 14, 0.012) - Math.abs(y - 0.640), RAG, 0.0060, 0.0040); strap(t, '#f1ede6', round(0.115, 0.045)); shoes(t, '#e8b534', { laced: '#f1ede6', under: '#f1ede6', stripe: RAG });
    },
    crown(t) { fringe(t, '#f4f0ea', { n: 5, long: 0.082, from: 0.70, y: 1.830, dark: '#e2dcd2', wide: 0.030 }); fringe(t, '#5a3626', { n: 7, long: 0.060, from: 1.05, dark: '#432619', wide: 0.027 }); sides(t, '#f1ede6', { long: 0.27, r: 0.026 }); sides(t, '#4a2c1e', { long: 0.33, x: 0.116, r: 0.028 }); t.shell(q('#2f8a48'), (a) => 1.838, { thick: 0.034, top: 0.93, rings: 1, jitter: 0, from: 0.55, to: 5.73 }); },
    mane: mane('#4a2c1e', { n: 9, long: 0.64, r: 0.052, dark: '#38201a' }) },

  // ---- you can see her because she lets you. Takes after the Invisible Woman
  sue: { ...SUMMER, hair: '#e2bd68', deck: 'four', eyes: ['#2f6fb0', '#9ad8f5'], flare: 'bubble',
    sew(t) {
      const TEAL = '#1f8fb0', WHITE = '#f1eef2'; bare(t); bottoms(t, TEAL, 1.020); cloth(t, (x, y, z) => Math.min(y - 1.196 + 0.32 * Math.abs(x), (y > 1.33 ? 0.118 : 0.150) - Math.abs(x), 1.545 - y), TEAL, LIFT);
      patch(t, WHITE, (x, y) => Math.min(y - 1.398 - 0.22 * Math.abs(x), 1.560 - y, 0.118 - Math.abs(x))); patch(t, WHITE, (x, y, z) => Math.min(1.022 - y, y - 0.990 + (z > 0 ? 0.55 * Math.max(0, 0.085 - Math.abs(x)) : 0), 0.25 - Math.abs(x)), 0.0090);
      navel(t); gloves(t, WHITE, 0.46); shoes(t, WHITE, { laced: TEAL, under: TEAL, stripe: TEAL }); raw(t, (x) => 0.026 - Math.abs(Math.abs(x) - 0.325), TEAL, 0.0065, 0.0045); for (const x of [0.301, 0.349]) raw(t, (X) => 0.004 - Math.abs(Math.abs(X) - x), '#8fd8ea', 0.0080, 0.0070);
      const y = up(1.352), z = Math.max(front(t, 0, y), front(t, 0.04, y), front(t, -0.04, y)) + 0.012; t.add(new THREE.CylinderGeometry(0.042, 0.042, 0.008, 24).rotateX(Math.PI / 2 - 0.25).translate(0, y, z), WHITE, 'chest', 0); for (const [w, h, x, Y, a] of [[0.009, 0.056, 0.010, 0, 0], [0.044, 0.009, 0, -0.008, 0], [0.009, 0.042, -0.008, 0.010, -0.62]]) t.add(new THREE.BoxGeometry(w, h, 0.005).rotateZ(a).translate(x, Y, 0.006).rotateX(-0.25).translate(0, y, z), '#1f6f8f', 'chest', 0);
    },
    crown(t) { fringe(t, '#ecca7c', { n: 6, long: 0.066, from: 1.0, dark: '#d2a850', wide: 0.030 }); sides(t, '#e2bd68', { long: 0.20, r: 0.030 }); },
    mane: mane('#e2bd68', { n: 8, long: 0.36, r: 0.050, dark: '#f0d490', joints: 5 }) },

  // ---- the spider's day off
  gwensummer: { ...SUMMER, hair: '#e0be66', tip: '#ea6fa6', deck: 'thread', eyes: ['#2f7fb0', '#9ad8f5'],
    sew(t) {
      const WHITE = '#f1eef2', WEB = '#e8609c', POINT = [[0, 1.150], [0.028, 1.195], [0.055, 1.280], [0.088, 1.385], [0.104, 1.300], [0.150, 1.235], [0.4, 1.23]]; covered(t); tights(t, INK); vest(t, WHITE, 1.08, { neck: true });
      patch(t, INK, (x, y, z) => Math.min(y - 1.04, (z > 0 ? along(POINT, Math.abs(x)) : 1.20 + 0.75 * Math.abs(x)) - y, 0.150 - Math.abs(x)));
      sleeves(t, WHITE, 0.70); const below = (x, y) => Math.min(armLine(Math.abs(x)) - 0.004 - y, Math.abs(x) - 0.200, 0.690 - Math.abs(x), y - 1.20); raw(t, below, WEB, 0.0075, 0.0064); for (let x = 0.225; x < 0.68; x += 0.050) raw(t, (X, y) => Math.min(below(X, y), 0.0022 - Math.abs(Math.abs(X) - x)), '#fbd3e2', 0.0088, 0.0080); raw(t, (x, y, z) => Math.min(below(x, y), 0.0022 - Math.abs(z)), '#fbd3e2', 0.0088, 0.0080);
      gloves(t, WHITE, 0.655);
      // her hood, down: white outside, webbed pink inside
      const hood = (rows) => rows.map(([r, y, d]) => Array.from({ length: 17 }, (_, i) => { const a = 0.62 + (i / 16) * (Math.PI * 2 - 1.24), b = Math.max(0, -Math.cos(a)); return [Math.sin(a) * (r + 0.010 * b), y - 0.050 * Math.max(0, Math.cos(a)) + d * b, -0.022 + Math.cos(a) * (r + 0.030 * b)]; })), rim_ = [0.092, 1.535, 0.022]; t.add(sheet(hood([rim_, [0.104, 1.500, -0.008], [0.092, 1.468, -0.030], [0.060, 1.462, -0.020]]).map((r) => r.toReversed())), WHITE, 'chest', 0.04); t.add(sheet(hood([rim_, [0.078, 1.510, 0], [0.052, 1.485, 0]])), WEB, 'chest', 0.04);
      shoes(t, '#23b3ad', { laced: WHITE, under: WHITE });
    },
    crown(t) { fringe(t, '#ecca7c', { n: 6, long: 0.072, from: 1.0, dark: '#d2a850', wide: 0.029 }); sides(t, '#ecca7c', { long: 0.17, r: 0.024 }); sides(t, '#ea6fa6', { long: 0.22, x: 0.108, r: 0.016 }); },
    mane: mane('#e0be66', { n: 6, long: 0.22, r: 0.042, tip: '#ea6fa6', joints: 4, y: 1.775 }) },

  // ---- the cat, at a pool she hasn't been asked to
  catsummer: { ...SUMMER, hair: '#e9e6ee', deck: 'whiskers', eyes: ['#2f9c7a', '#a6f0d0'],
    sew(t) {
      const FUR = '#f4f2f6', SHEEN = '#3f8fb0'; covered(t); tights(t, INK); vest(t, INK, 1.08); sleeves(t, INK, 0.70); gloves(t, INK, 0.66); const hold = with_(t, 'BODY');
      patch(t, SHEEN, (x, y) => Math.min(0.0045 - Math.abs(Math.abs(x) - 0.128 + 0.12 * Math.abs(y - 1.12)), y - 0.86, 1.36 - y, 0.150 - Math.abs(x)), 0.0068); patch(t, SHEEN, (x) => Math.abs(x) - 0.812, 0.0056);
      fur(t, ring(24, (a) => [Math.sin(a) * 0.104, 1.476 - 0.030 * Math.max(0, Math.cos(a)), Math.cos(a) > 0 ? -0.018 + 0.078 * Math.cos(a) : -0.018 + 0.080 * Math.cos(a)]), 0.026, hold, FUR); fur(t, ring(20, (a) => [Math.sin(a) * 0.124, 1.452 - 0.036 * Math.max(0, Math.cos(a)), Math.cos(a) > 0 ? -0.018 + 0.092 * Math.cos(a) : -0.018 + 0.092 * Math.cos(a)]), 0.020, hold, '#dcd8e4');
      for (const s of side) { for (const [x, r] of [[0.625, 0.022], [0.660, 0.026]]) fur(t, ring(10, (a) => [s * out(x), armLine(out(x)) + 0.036 * Math.cos(a), 0.036 * Math.sin(a)]), r, bone('forearm', s), x > 0.64 ? FUR : '#dcd8e4'); fur(t, ring(12, (a) => { const m = legAt(t, 0.17); return [s * m.x + Math.cos(a) * 0.038, 0.170, m.z + Math.sin(a) * 0.044]; }), 0.023, bone('shin', s), FUR); }
      sole(t, INK, 0.012, 0.005); sash(t, '#c9ced6', 1.040, 0.008);
    },
    crown(t) { fringe(t, '#f4f2f6', { n: 7, long: 0.066, from: 1.0, dark: '#d2ceda', wide: 0.028 }); sides(t, '#e9e6ee', { long: 0.32, r: 0.028 }); mask(t, INK); },
    mane: mane('#e9e6ee', { n: 9, long: 0.62, r: 0.046, dark: '#d2ceda' }) },

  // ---- somewhere that is always hot. Takes after Magik
  magiksummer: { ...SUMMER, hair: '#e2bd68', deck: 'soulsword', eyes: ['#3f7fb0', '#b8e4f5'],
    sew(t) {
      // the keyhole is small, and high: right under her collar
      const STEEL = '#8b929e', hole = (x, y) => 1 - Math.hypot(x / 0.034, (y - 1.418) / 0.017); bare(t); bottoms(t, INK, 1.020); cloth(t, (x, y, z) => Math.min(y - 1.190, (y > 1.33 ? 0.150 : 0.30) - Math.abs(x), 1.545 - y, y < 1.33 ? 0.150 - Math.abs(x) : 1, z > 0 ? -0.02 * hole(x, y) : 1), INK, LIFT);
      patch(t, '#4a4656', (x, y, z) => (z < 0 ? -1 : Math.min(-0.02 * hole(x, y), 0.02 * hole(x, y) + 0.006)), 0.0075); patch(t, '#4a4656', (x, y) => Math.min(y - 1.190, 1.200 - y, 0.150 - Math.abs(x)));
      navel(t); sash(t, '#2e2a36', 1.012, 0.014); t.box([0.052, 0.030, 0.010], [0, up(1.012), front(t, 0, up(1.012)) + 0.018], '#e2a52a', 'hips'); t.box([0.030, 0.014, 0.012], [0, up(1.012), front(t, 0, up(1.012)) + 0.019], INK, 'hips');
      gloves(t, INK, 0.36); for (const x of [0.40, 0.47, 0.54, 0.61]) raw(t, (X) => 0.009 - Math.abs(Math.abs(X) - out(x)), '#3b3846', 0.0090, 0.0060);
      boots(t, INK, (x, y, z) => 0.600 + 0.3 * z, -1); boots(t, STEEL, (x, y, z) => 0.600 + 0.3 * z, 1); for (const y of [0.20, 0.29, 0.38, 0.47, 0.555]) raw(t, (x, Y, z) => (x < 0 ? -1 : 0.005 - Math.abs(Y - y - 0.35 * z)), '#5d6370', 0.0115, 0.0100); raw(t, (x, y, z) => (x > 0 ? -1 : Math.min(0.010 - Math.abs(y - 0.585 - 0.3 * z))), '#4a4656', 0.0115, 0.0100);
      for (const s of side) { for (let i = 0; i < 3; i++) t.ball(0.074 - i * 0.008, [s * (0.176 + i * 0.040), 1.446 - i * 0.020, -0.008], i % 2 ? '#34303e' : '#1f1c26', bone('upper_arm', s), [0.95, 0.72, 1.02], 2); }
      t.box([0.034, 0.020, 0.008], [0.190, 1.462, 0.062], '#c8263a', 'upper_arm.L');
    },
    crown(t) { fringe(t, '#ecca7c', { n: 11, long: 0.066, y: 1.818, from: 1.0, dark: '#dcb45c', blunt: 0.8 }); sides(t, '#e2bd68', { long: 0.40, r: 0.026 }); t.shell(q('#232028'), (a) => 1.806 - 0.02 * a, { thick: 0.032, top: 0.66, rings: 1, jitter: 0 }); for (const s of side) t.tube([[s * 0.070, 1.835, 0.050], [s * 0.125, 1.885, 0.050], [s * 0.185, 1.915, 0.030], [s * 0.235, 1.985, -0.004]], [0.024, 0.022, 0.015, 0.002], '#1f1c26', 'head', 8); },
    mane: mane('#e2bd68', { n: 8, long: 0.70, r: 0.040, dark: '#d2a850' }) },


  // ---- a parasol, a towel, and nobody is to disturb her. The bikini's other set
  beachday: { ...SUMMER, hair: '#4a2f24', deck: 'surf', eyes: ['#8a3f9c', '#eaa6f2'],
    sew(t) {
      const RED = '#d8303f', WHITE = '#fbf4f2', GOLD = '#c99a4a', edge = [[1.18, 0.150], [1.30, 0.150], [1.40, 0.098], [1.49, 0.066], [1.6, 0.066]]; bare(t);
      const top = (x, y, z) => (z < -0.035 && y < 1.40 ? Math.min(y - 1.196, 1.232 - y, 0.150 - Math.abs(x)) : Math.min(y - 1.186, 1.490 - y, along(edge, y) - Math.abs(x), Math.abs(x) - 0.42 * (y - 1.335), z + 0.035)); cloth(t, top, RED, LIFT); cloth(t, (x, y, z) => Math.min(0.009 - Math.abs(y - 1.486), 0.10 - Math.abs(x), 0.02 - z), RED, LIFT);
      for (const [y, w] of [[1.238, 0.013], [1.298, 0.013], [1.350, 0.008]]) patch(t, WHITE, (x, Y, z) => (z < -0.03 ? -1 : Math.min(top(x, Y, z) - 0.002, w - Math.abs(Y - y - 0.22 * (Math.abs(x) - 0.06)))));
      bottoms(t, RED, 1.012); for (const y of [0.998, 0.984]) patch(t, WHITE, (x, Y, z) => Math.min(0.0028 - Math.abs(Y - y), 0.25 - Math.abs(x))); patch(t, WHITE, (x, y, z) => Math.min(0.0028 - Math.abs(y - leg(x, z) - 0.012), 0.25 - Math.abs(x))); navel(t);
      for (const s of side) {
        const star = flat(...Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.015 : 0.034, a = (i / 10) * Math.PI * 2 + 0.2 * s; return [Math.sin(a) * r, Math.cos(a) * r]; })), y = up(1.372); t.add(new THREE.ExtrudeGeometry(star, { depth: 0.007, bevelEnabled: false }).rotateY(s * 0.55).translate(s * 0.104, y, front(t, s * 0.104, y) + 0.014), '#f6eef4', with_(t, 'BODY'), 0);
        t.add(new THREE.TorusGeometry(0.024, 0.0062, 8, 20).rotateY(s * 1.05).translate(s * 0.150, up(0.994), 0.052), GOLD, 'hips', 0.03);
      }
      const beads = ring(26, (a) => { const x = Math.sin(a) * 0.062, c = Math.cos(a), y = 1.500 - 0.030 * Math.max(0, c) - 0.006 * c; return [x, y, c > 0 ? front(t, x, y) + 0.004 : back(t, x, y) - 0.004]; }); beads.forEach((p, i) => t.ball(0.0062, p, i % 4 ? '#e8dcc8' : '#b59a6a', 'neck', [1, 1, 1], 1));
      for (const [x, l] of [[0, 0.020], [-0.026, 0.013], [0.026, 0.013]]) { const y = 1.462 - l + 0.24 * Math.abs(x), z = front(t, x, y) + 0.010; t.add(new THREE.OctahedronGeometry(1).scale(0.0062, l, 0.0050).translate(x, y, z), '#8f4fc0', 'chest', 0.12); }
      band(t, 0.655, GOLD, 0.040, 0.0042, -1); band(t, 0.640, '#8f8672', 0.040, 0.0030, -1); sandals(t, RED);
    },
    crown(t) {
      fringe(t, '#5a3a2c', { n: 7, long: 0.066, from: 1.0, y: 1.830, dark: '#432a20', wide: 0.029 }); sides(t, '#4a2f24', { long: 0.31, r: 0.028 }); sides(t, '#2f4390', { long: 0.24, x: 0.114, r: 0.013 });
      for (const s of side) { const at = (g) => g.rotateX(-0.45).rotateY(s * 0.30).translate(s * 0.047, 1.822, 0.146); t.add(at(new THREE.TorusGeometry(0.034, 0.0065, 7, 20).scale(1.18, 0.92, 1)), '#c8262f', 'head', 0); t.add(at(new THREE.CylinderGeometry(0.034, 0.034, 0.004, 20).rotateX(Math.PI / 2).scale(1.18, 0.92, 1)), '#2a2438', 'head', 0); t.tube([[s * 0.084, 1.826, 0.134], [s * 0.122, 1.822, 0.070], [s * 0.128, 1.812, -0.010]], [0.006, 0.006, 0.005], '#c8262f', 'head', 6); }
      t.box([0.018, 0.008, 0.008], [0, 1.824, 0.156], '#c8262f', 'head'); for (const [y, z] of [[1.862, 0.052], [1.852, 0.026], [1.868, 0.030]]) t.ball(0.014, [-0.112, y, z], '#7a665c', 'head', [1, 1, 1], 2); for (const z of [0.050, 0.026]) t.tube([[-0.118, 1.850, z], [-0.136, 1.805, z + 0.012], [-0.126, 1.765, z + 0.006]], [0.004, 0.0065, 0.001], '#8a7350', 'head', 6);
    },
    mane: mane('#4a2f24', { n: 9, long: 0.60, r: 0.045, dark: '#5c3c2e' }) },
};
