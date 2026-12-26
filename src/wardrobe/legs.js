import * as THREE from 'three';
import { flesh, fur, ring, with_ } from './body.js';
import { SEW } from './summer.js';
import { HUES } from './swimsets.js';
import { BANDS, Tray, bow, hoop } from './trinkets.js';

/** What she has on her legs, with anything that leaves them bare: stockings and socks, leg warmers over them, and sandals tied up her shins in place of the shoes that go with an outfit. Heights in metres above the floor. */
const { back, front, legAt, sandals, shod, side } = SEW, { abs, atan2, cos, max, min, PI, sin } = Math;
const METALS = [['gold', 'Gold', '#e0aa38'], ['silver', 'Silver', '#cfd4dd'], ['rosegold', 'Rose gold', '#dc9c86'], ['tan', 'Tan leather', '#a8703f']], first = (id) => [...HUES].sort((a, b) => (b[0] === id) - (a[0] === id));
export const LEG_ROWS = [
  { key: 'socks', name: 'Stockings and socks', view: 'legs', options: [['none', 'None'], ['stockings', 'Stockings'], ['tights', 'Tights'], ['thigh', 'Thigh-high socks'], ['striped', 'Striped thigh-highs'], ['sporty', 'Knee socks, two stripes'], ['knee', 'Knee socks'], ['slouch', 'Slouchy socks'], ['frill', 'Frilly ankle socks']] },
  { key: 'sockdye', name: 'Their colour', dyes: first('black'), when: (l) => l.socks !== 'none' },
  { key: 'sockprint', name: 'Pattern on them', view: 'legs', options: [['none', 'Plain'], ['dots', 'Dots'], ['hearts', 'Hearts'], ['stars', 'Stars'], ['snow', 'Snowflakes'], ['diamonds', 'Diamonds'], ['net', 'Net']], when: (l) => l.socks !== 'none' && l.socks !== 'striped' },
  { key: 'socktwo', name: 'Stripes and pattern', dyes: first('white'), when: (l) => l.socks === 'striped' || l.socks === 'sporty' || (l.socks !== 'none' && l.sockprint !== 'none') },
  { key: 'warmers', name: 'Leg warmers', view: 'legs', options: [['none', 'None'], ['knit', 'Knitted'], ['bands', 'Striped'], ['fluffy', 'Fluffy']] },
  { key: 'warmdye', name: 'Their colour', dyes: first('pink'), when: (l) => l.warmers !== 'none' },
  { key: 'legband', name: 'More for her legs', view: 'legs', options: [['none', 'Nothing'], ['ribbon', 'Crossed ribbons'], ['coil', 'Spiral'], ['bands', 'Thin bands'], ['leaves', 'Leaf cuff'], ['pearls', 'Pearls'], ['bells', 'Ankle bells'], ['bow', 'Bow at the ankle'], ['kneepads', 'Knee pads'], ['plasters', 'Plasters']] },
  { key: 'legdye', name: 'Its colour', dyes: [...METALS.slice(0, 3), ...HUES], when: (l) => l.legband !== 'none' },
  { key: 'legside', name: 'Which leg', options: [['both', 'Both'], ['left', 'Left'], ['right', 'Right']], when: (l) => l.legband !== 'none' },
  { key: 'straps', name: 'Sandals', view: 'legs', options: [['none', 'As the outfit has it'], ['greek', 'Greek sandals'], ['tall', 'Greek sandals, over the knee'], ['flat', 'Plain sandals']] },
  { key: 'strapdye', name: 'Their colour', dyes: [...METALS, ...HUES], when: (l) => l.straps !== 'none' }];
export const LEGS = LEG_ROWS.map((r) => r.key), LEGWEAR = ['socks', 'warmers', 'legband', 'straps'];
const dyeOf = (key, look) => LEG_ROWS.find((r) => r.key === key).dyes.find(([id]) => id === look[key])[2], mix = (a, b, k) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
const zig = (v, s) => abs((((v / s) % 1) + 1) % 1 - 0.5) * s;
/** How high each comes. */
const TOPS = { stockings: 0.728, tights: 1.060, thigh: 0.700, striped: 0.700, sporty: 0.462, knee: 0.452, slouch: 0.300, frill: 0.158 };
const cloth = (t, on, color, lift = 0.0034) => { if (lift < 0.005) flesh(t, on, color, 0.0014); flesh(t, on, color, lift); }, legs = (x) => 0.25 - abs(x);

/** Round her shin or thigh: 0 is outwards, a quarter turn is to the front. */
const turnAt = (t, x, y, z) => { const m = legAt(t, min(0.70, y)); return atan2(z - m.z, abs(x) - m.x); };
/** Printed all over, in rows; every other row half a step round. `shape(u, v)`: more than 0 inside, both in metres from the middle of one. */
const rows = (shape, high, many) => (t, x, y, z) => { const row = Math.floor(y / high), a = (turnAt(t, x, y, z) / (2 * PI) + 1) * many + (row % 2 ? 0.5 : 0), r = 0.040 + 0.045 * min(1, max(0, (y - 0.10) / 0.60)); return shape((a - Math.floor(a) - 0.5) * 2 * PI * r / many, (y / high - row - 0.5) * high); };
const PRINTS = {
  dots: rows((u, v) => 0.0072 - Math.hypot(u, v), 0.036, 8),
  hearts: rows((u, v) => { const a = abs(u), w = v + 0.002; return w > 0.0015 ? 0.0062 - Math.hypot(a - 0.0050, w - 0.0035) : min(0.0112 - (a * 0.80 - w * 0.75 + 0.0035), 0.0112 - a) * 0.9; }, 0.052, 6),
  stars: rows((u, v) => { const q = atan2(u, v), k = 2 * PI / 5, e = abs(((q / k) % 1 + 1.5) % 1 - 0.5) * 2; return 0.0135 - 0.0078 * e - Math.hypot(u, v); }, 0.052, 6),
  snow: rows((u, v) => { const r = Math.hypot(u, v), q = ((atan2(u, v) / (PI / 3)) % 1 + 1.5) % 1 - 0.5; return min(0.0150 - r, 0.0021 - abs(Math.sin(q * PI / 3)) * r + (abs(r - 0.0095) < 0.0016 ? 0.0022 : 0)); }, 0.054, 6),
  diamonds: rows((u, v) => 0.0165 - abs(u) * 1.15 - abs(v) * 0.62, 0.056, 5),
  net: (t, x, y, z) => { const a = turnAt(t, x, y, z) / (2 * PI), n = 9, k = 0.042; return 0.0016 - min(zig(y + a * n * k, k), zig(y - a * n * k, k)) * 0.72; },
};
/** Where her leg is at that height, to put rings round: as `at` in trinkets.js, up and down in place of along her arm. */
function shin(t, y, s, extra = 0) { const m = legAt(t, y), f = front(t, s * m.x, y), b = back(t, s * m.x, y), z = (f + b) / 2, r = (f - b) / 2 + extra; return (a, d = 0, lift = 0) => new THREE.Vector3(s * (m.x + cos(a) * (r * 0.93 + lift)), y + d, z + sin(a) * (r + lift)); }
function more(t, look) {
  const id = look.legband, main = dyeOf('legdye', look), sides_ = look.legside === 'both' ? side : [look.legside === 'left' ? 1 : -1], mine = (f) => (x, y, z) => (sides_.includes(Math.sign(x)) ? f(x, y, z) : -1);
  if (id === 'ribbon') { const lo = 0.095, hi = 0.440, P = 0.150; for (const [w, d, c] of [[1, 0, main], [-1, 0.0008, mix(main, '#ffffff', 0.10)]]) flesh(t, mine((x, y, z) => min(hi - y, y - lo, (0.0082 - zig(y + w * P * (turnAt(t, x, y, z) - PI / 2) / (2 * PI), P)))), c, 0.0068 + d, 4); flesh(t, mine((x, y) => 0.0078 - abs(y - hi)), main, 0.0080, 4); }
  if (id === 'kneepads') { const pad = (r, h) => (x, y, z) => { const m = legAt(t, y); return z < m.z - 0.012 ? -1 : 1 - Math.hypot((abs(x) - m.x) / r, (y - 0.505) / h) ** 2.6; }, near = (f, k) => (x, y, z) => f(x, y, z) * k; for (const [y, w] of [[0.548, 0.010], [0.462, 0.010]]) flesh(t, mine((x, Y) => w - abs(Y - y)), '#2a2830', 0.0060); flesh(t, mine(near(pad(0.062, 0.070), 0.03)), mix(main, '#000000', 0.25), 0.0120); flesh(t, mine(near(pad(0.056, 0.063), 0.03)), main, 0.0190); flesh(t, mine(near(pad(0.036, 0.040), 0.02)), mix(main, '#ffffff', 0.25), 0.0245); }
  if (id === 'plasters') for (const [y, dx, tilt, s] of [[0.505, 0.004, 0.5, 1], [0.520, -0.012, -0.35, -1], [0.330, 0.010, -0.6, 1]]) { const on = (w, h) => mine((x, Y, z) => { const m = legAt(t, Y), u = x * s - m.x - dx, v = Y - y; if (x * s < 0 || z < m.z) return -1; const a = u * cos(tilt) + v * sin(tilt), b = v * cos(tilt) - u * sin(tilt); return min(w - abs(a), h - abs(b), (w + h) * 0.86 - abs(a) - abs(b)); }); flesh(t, on(0.0290, 0.0100), main, 0.0062, 4); flesh(t, on(0.0092, 0.0078), mix(main, '#ffffff', 0.45), 0.0072, 4); }
  const Y = { coil: 0.300, bands: 0.400, leaves: 0.395, pearls: 0.135, bells: 0.135, bow: 0.150 }[id]; if (!Y) return;
  const extra = look.warmers !== 'none' ? 0.017 : TOPS[look.socks] > Y ? 0.006 : 0.001;
  for (const s of sides_) {
    const at = shin(t, Y, s, extra), rings = new Map(), ring_ = (y) => { const lo = Math.floor(y * 200) / 200, get = (h) => { const q = h.toFixed(3); if (!rings.has(q)) rings.set(q, shin(t, h, s, extra)); return rings.get(q); }; return (a, d, l) => get(lo)(a, 0, l).lerp(get(lo + 0.005)(a, 0, l), (y - lo) * 200); }, tray = new Tray(), hold = `shin.${s > 0 ? 'L' : 'R'}`; tray.add = (g, color) => { t.add(g, color, hold, 0.02); return tray; };
    if (id === 'bells') { hoop(tray, at, 0, 0.0030, main, false); for (let i = 0; i < 9; i++) { const c = at(i / 9 * 2 * PI, -0.010, 0.0060); tray.ball(c, 0.0082, '#e6b23c'); tray.ball(at(i / 9 * 2 * PI, -0.0135, 0.0125), 0.0024, '#4a3416', false, 1); } }
    else if (id === 'bow') { for (const d of [-0.0055, 0, 0.0055]) hoop(tray, at, d, 0.0036, main, false, 0.0008); const c = at(0.9, 0, 0.004), out = at(0.9, 0, 0.02).sub(at(0.9)).normalize(); bow(tray, c, out, new THREE.Vector3(0, 1, 0), 0.027, main); }
    else BANDS[id](tray, id === 'coil' ? (a, d, l) => ring_(Y + d * 2.6)(a, 0, l) : at, main, false);
  }
}
function socks(t, look) {
  const id = look.socks, high = TOPS[id], main = dyeOf('sockdye', look), two = dyeOf('socktwo', look), sheer = id === 'stockings' || id === 'tights', body = sheer ? mix('#c98f72', main, 0.72) : main, on = (x, y) => min(high - y, legs(x)), band = (y0, y1) => (x, y) => min(y1 - y, y - y0, legs(x));
  shod(t); cloth(t, on, body);
  if (id === 'stockings') { cloth(t, band(high - 0.036, high), main, 0.0050); flesh(t, band(high - 0.042, high - 0.0385), main, 0.0046, 4); }
  if (sheer) cloth(t, (x, y, z) => min(0.060 - y, max(z - 0.150, -0.050 - z)), main, 0.0042); // heel and toe
  if (id === 'thigh' || id === 'striped' || id === 'knee' || id === 'sporty') cloth(t, band(high - 0.030, high), id === 'striped' ? main : mix(main, '#ffffff', 0.06), 0.0062);
  if (id === 'thigh' || id === 'knee') for (const d of [0.007, 0.015, 0.023]) flesh(t, band(high - d - 0.0010, high - d + 0.0010), mix(main, '#000000', 0.28), 0.0068, 4);
  if (id === 'striped') flesh(t, (x, y) => min(high - 0.034 - y, y - 0.075, legs(x), 0.0135 - zig(y, 0.054)), two, 0.0044);
  if (look.sockprint !== 'none' && id !== 'striped') { const edge = id === 'stockings' || id === 'tights' || id === 'frill' ? 0.006 : 0.036, in_ = on; flesh(t, (x, y, z) => min(in_(x, y) - edge, y - 0.098, PRINTS[look.sockprint](t, x, y, z)), two, sheer ? 0.0050 : 0.0044, 4); }
  if (id === 'sporty') for (const d of [0.010, 0.026]) flesh(t, band(high - d - 0.0042, high - d + 0.0042), two, 0.0072, 4);
  if (id === 'slouch') for (const [y, r] of [[0.292, 0.0118], [0.262, 0.0100], [0.228, 0.0112], [0.196, 0.0095], [0.166, 0.0108]]) cloth(t, (x, Y, z) => min(0.0125 - abs(Y - y - 0.006 * sin(9 * z * 6 + y * 90)), legs(x)), mix(main, '#000000', (y * 1000) % 2 ? 0.05 : 0), r);
  if (id === 'frill') for (const s of side) { const m = legAt(t, high), n = 72, row = (k) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 2 * PI, r = 0.0375 + 0.021 * k + 0.0045 * k * sin(a * 12); return [s * m.x + s * sin(a) * r, high + 0.004 - 0.020 * k, m.z + cos(a) * r * 1.12]; }), g = [0, 0.35, 0.7, 1].map(row), p = []; for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) for (const q of [g[j][i], g[j + 1][i + 1], g[j][i + 1], g[j][i], g[j + 1][i], g[j + 1][i + 1]]) p.push(...q); t.add(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), mix(main, '#ffffff', 0.35), `shin.${s > 0 ? 'L' : 'R'}`, 0.02); }
}
function warmers(t, look) {
  const id = look.warmers, main = dyeOf('warmdye', look), dark = mix(main, '#000000', 0.16), pale = mix(main, '#ffffff', 0.62), lo = 0.108, hi = 0.440, round = (x, y, z) => { const m = legAt(t, y); return atan2(abs(x) - m.x, z - m.z); }, on = (a, b) => (x, y) => min(b - y, y - a, legs(x));
  flesh(t, on(lo, hi), dark, 0.0095); flesh(t, on(lo, hi), dark, 0.0060);
  if (id === 'bands') flesh(t, (x, y) => min(on(lo, hi)(x, y), 0.0150 - zig(y, 0.060)), pale, 0.0108);
  if (id !== 'fluffy') { const n = 2 * PI / 26; flesh(t, (x, y, z) => min(on(lo, hi)(x, y), (0.30 * n - zig(round(x, y, z), n)) * 0.045), id === 'bands' ? mix(main, '#ffffff', 0.10) : main, 0.0122); }
  for (const [a, b] of [[lo - 0.006, lo + 0.026], [hi - 0.030, hi + 0.006]]) { flesh(t, on(a, b), main, 0.0150); flesh(t, on(a, b), main, 0.0110); }
  if (id === 'fluffy') { const hold = with_(t, 'BODY'); for (const s of side) for (let y = lo + 0.008, k = 0; y < hi + 0.01; y += 0.030, k++) { const m = legAt(t, y), r = 0.040 + 0.020 * sin(PI * min(1, max(0, (y - 0.12) / 0.42))); fur(t, ring(13, (a) => [s * m.x + sin(a + k * 0.24) * r, y, m.z + cos(a + k * 0.24) * r * 1.14]), 0.0195, hold, k % 2 ? main : mix(main, '#ffffff', 0.12)); } }
}
/** Over an outfit that has just been sewn. Before it, `t.unshod` keeps the outfit's own shoes off (summer.js). */
export function legwear(t, look) {
  if (look.socks !== 'none') socks(t, look); if (look.warmers !== 'none') warmers(t, look); if (look.legband !== 'none') more(t, look);
  if (look.straps !== 'none') sandals(t, dyeOf('strapdye', look), { greek: [0.200, 0.270, 0.340, 0.405], tall: [0.190, 0.250, 0.310, 0.370, 0.430, 0.560, 0.592], flat: [] }[look.straps]);
}
