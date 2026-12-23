import * as THREE from 'three';
import { SKIN, torso, arms, legs, front, patch, band, skirt, sheet, onBody, onSkirt, onArm, widest } from './body.js';

/**
 * The hidden outfits, some of them after characters she likes, in her own cut. Worn in place of her winter clothes (`body`), each behind something to find (eggs.js).
 * `gloves` and `boots` dye those; `sew(t, look)` makes the rest, and returns where the things on her head begin.
 */
const q = (c) => new THREE.Color(c), { lerp } = THREE.MathUtils, side = [-1, 1], bone = (n, s) => `${n}.${s > 0 ? 'L' : 'R'}`;
const cone = (r, h, tilt, at, sides = 5) => new THREE.ConeGeometry(r, h, sides).rotateZ(tilt).translate(...at);
const disc = (r, h, at, sides = 14) => new THREE.CylinderGeometry(r, r, h, sides).rotateX(Math.PI / 2).translate(...at);
const chest = (x, y, out = 0) => front(y, x) + out;
/** Bare hands, where a costume has none on: her own gloves, in the colour of her skin. */
const BARE = SKIN;
/** A pair of shades: on her nose, or pushed up. */
const shades = (t, frame, lens, y = 1.708, z = 0.103, tip = 0) => { for (const s of side) t.add(new THREE.CylinderGeometry(0.034, 0.034, 0.012, 14).scale(1.14, 1, 1.05).rotateX(Math.PI / 2 + tip).rotateY(s * 0.42).translate(s * 0.043, y, z), lens, 'head', 0.05).box([0.006, 0.008, 0.115], [s * 0.093, y + 0.014, z - 0.063], frame, 'head'); t.box([0.03, 0.008, 0.008], [0, y + 0.014, z + 0.013], frame, 'head'); };
/** A mask over her whole face: how wide and how deep it is at a height, before everything on her head is made a size up. */
const MASK = [[1.862, 0.030, 0.036], [1.842, 0.056, 0.064], [1.81, 0.075, 0.089], [1.77, 0.084, 0.101], [1.72, 0.085, 0.104], [1.68, 0.083, 0.106], [1.65, 0.077, 0.104], [1.625, 0.064, 0.096], [1.605, 0.046, 0.082], [1.588, 0.022, 0.056]];
const maskAt = (y) => { const i = Math.max(1, MASK.findIndex((r) => r[0] <= y)), a = MASK[i - 1], b = MASK[i], k = THREE.MathUtils.clamp((a[0] - y) / (a[0] - b[0]), 0, 1); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; };
const mask = (t, color) => t.add(sheet(Array.from({ length: 22 }, (_, j) => { const y = lerp(1.862, 1.588, j / 21), [w, d] = maskAt(y); return Array.from({ length: 25 }, (_, i) => { const a = (i / 24 - 0.5) * 4.2; return [Math.sin(a) * w, y, Math.cos(a) * d - 0.002]; }); })), color, 'head', 0.01);
/** One big almond eye on it, `size` times over, up at the outside. */
const eye = (t, s, color, size, out) => { const n = 13; t.add(sheet(facing(s, Array.from({ length: n }, (_, i) => { const k = i / (n - 1), u = 0.5 + (k - 0.5) * size, x = lerp(0.012, 0.071, u), mid = lerp(1.692, 1.742, u ** 1.3), h = 0.027 * size * Math.sin(k * Math.PI) ** 0.75; return [-1, -0.5, 0, 0.5, 1].map((v) => { const y = mid + v * h + 0.006 * (1 - v * v), [w, d] = maskAt(y); return [s * x, y, d * Math.sqrt(Math.max(0, 1 - (x / w) ** 2)) - 0.002 + out]; }); }))), color, 'head', 0); };
/** Long hair: down her back to `to`, and a lock in front of each shoulder to `lock`. */
function mane(t, color, { to, lock }) {
  const hold = (x, y) => { const k = THREE.MathUtils.smoothstep(y, 1.46, 1.64); return [['head', k], ['chest', 1 - k]].filter(([, w]) => w > 0.01); }, up = 1.805, down = 1.745 + (to - 1.745) / 1.12, end = 1.745 + (lock - 1.745) / 1.12, strands = (y, x) => _s.copy(color).multiplyScalar(0.86 + 0.24 * (0.5 + 0.5 * Math.sin(x * 190 + Math.sin(y * 9) * 1.5)));
  t.add(sheet(Array.from({ length: 16 }, (_, j) => { const k = j / 15, y = lerp(up, down, k); return Array.from({ length: 33 }, (_, i) => { const a = 1.30 + (i / 32) * (6.28319 - 2.6), low = k > 0.98 ? 0.03 * Math.sin(i * 1.9) - 0.03 * Math.cos(a) : 0, r = (1 - 0.16 * Math.max(0, 1 - k / 0.13) ** 2) * (1 + 0.018 * Math.sin(i * 2.4)) + 0.10 * Math.sin(k * 3.14); return [Math.sin(a) * 0.113 * r * (1 - 0.22 * k * k), y + low, Math.cos(a) * 0.112 * r - 0.008]; }); })), strands, hold, 0.03);
  for (const s of side) { const n = 11; t.tube(Array.from({ length: n }, (_, i) => { const k = i / (n - 1), y = lerp(1.815, end, k); return [s * (0.066 + 0.036 * Math.min(1, k * 5) + 0.008 * Math.sin(k * 5)), y, lerp(0.050, 0.118, Math.min(1, Math.max(0, (1.72 - y) / 0.28)))]; }), Array.from({ length: n }, (_, i) => 0.020 * Math.sin(Math.min(1, 0.45 + i / n) * 1.5708) * (i > n - 4 ? (n - i) / 3.4 : 1)), strands, hold, 7); turned(t); }
}
const _s = new THREE.Color();
/** The last thing sewn, turned right side out: a tube comes with its outside in, and hair would be lit from the wrong side. */
const turned = (t) => { const g = t.list.at(-1), n = g.attributes.position.count; for (const a of Object.values(g.attributes)) for (let i = 0, w = a.itemSize; i < n; i += 3) for (let k = 0; k < w; k++) { const p = (i + 1) * w + k, q = p + w, v = a.array[p]; a.array[p] = a.array[q]; a.array[q] = v; } };
/** Rows the other way round, if `k` is negative: a mirrored sheet has to be, or the light falls on its inside. */
const facing = (k, rows) => (k < 0 ? rows.map((o) => [...o].reverse()) : rows);
/** A band of cloth along a line on her front, and a panel under a line: `lo(x)` to `hi(x)`, from -`wide` to `wide`. */
const strip = (t, pts, w, c, out, sd = 1) => patch(t, pts.map(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; return [[x - nx, y - ny], [x, y], [x + nx, y + ny]]; }), c, { out, side: sd });
const panel = (t, wide, lo, hi, c, out, sd = 1, n = 28, m = 10) => t.add(sheet(Array.from({ length: m + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => { const x = sd * lerp(-wide, wide, i / n), y = lerp(hi(Math.abs(x)), lo(Math.abs(x)), j / m); return [x, y, front(y, x, sd) + sd * out]; }))), c, onBody, 0.015);
/** A jacket with lapels, a shirt and a tie: what a suit is made of. */
function suit(t, { cloth, lapel, shirt, tie, buttons, stripe = null }) {
  const wool = (y, x) => (stripe && Math.abs(((x * 38) % 1 + 1) % 1 - 0.5) < 0.13 ? stripe : cloth);
  legs(t, cloth, { to: 0.13, out: 0.014, flare: 0.012 }); torso(t, cloth, { to: 1.0, out: 0.012 });
  torso(t, shirt, { from: 1.0, to: 1.47, out: 0.004 });
  torso(t, wool, { from: 0.95, to: 1.455, out: 0.018, sides: stripe ? 88 : 28 }); skirt(t, cloth, { top: 0.97, to: 0.83, wide: 0.188, gap: 0.16 });
  arms(t, cloth, { from: 0.08, to: 0.655, out: 0.013, flare: 0.004 }); arms(t, shirt, { from: 0.64, to: 0.68, out: 0.011 });
  const v = [[1.462, 0.052], [1.42, 0.045], [1.36, 0.034], [1.30, 0.022], [1.23, 0.004]];
  patch(t, v.map(([y, w]) => [-w, -w / 3, w / 3, w].map((x) => [x, y])), shirt, { out: 0.021 });
  patch(t, [[1.452, 0.013], [1.435, 0.010], [1.36, 0.014], [1.28, 0.017], [1.235, 0.006]].map(([y, w]) => [[-w, y], [0, y], [w, y]]), tie, { out: 0.026 }); t.ball(0.013, [0, 1.447, chest(0, 1.447, 0.024)], tie, 'chest', [1.1, 0.8, 0.6]);
  for (const s of side) patch(t, [[1.468, 0.05, 0.078], [1.42, 0.044, 0.09], [1.37, 0.034, 0.088], [1.355, 0.032, 0.07], [1.30, 0.02, 0.05], [1.225, 0.002, 0.012]].map(([y, a, b]) => [[s * a, y], [s * b, y]]), lapel, { out: 0.027 });
  for (const y of [1.19, 1.12, 1.05]) t.ball(0.0085, [0.012, y, chest(0.012, y, 0.021)], buttons, onBody, [1, 1, 0.5], 0);
  for (const s of side) t.box([0.062, 0.010, 0.006], [s * 0.088, 1.03, chest(s * 0.088, 1.03, 0.024)], lapel, 'hips', [0, s * 0.6, 0]);
  t.add(sheet([[1.505, 0.056, 0.060], [1.472, 0.072, 0.070]].map(([y, w, d]) => Array.from({ length: 13 }, (_, i) => { const a = 0.28 + (i / 12) * 5.72; return [Math.sin(a) * w, y, Math.cos(a) * d + 0.004]; }))), shirt, () => [['chest', 0.7], ['neck', 0.3]], 0.02);
}

export const OUTFITS = {
  // ---- a hero in a white hood, with pink thread up her arms. Takes after Spider-Gwen
  nightsilk: { hair: '#d9b56a', tip: '#ea6fa6', deck: 'thread', body: true, gloves: q('#f6f3f7'), boots: q('#27b3ab'), tuck: 'tuck', bald: (l) => l.mask === 'on',
    sew(t, l) {
      const WHITE = q('#f6f3f7'), BLACK = q('#17151d'), PINK = q('#e0317f'), THREAD = q('#7fd3e0');
      const top = (a) => (a < 0.052 ? lerp(1.335, 1.425, a / 0.052) : a < 0.082 ? lerp(1.425, 1.372, (a - 0.052) / 0.03) : lerp(1.372, 1.412, Math.min(1, (a - 0.082) / 0.022)));
      torso(t, (y) => (y < 1.165 ? BLACK : WHITE), { sides: 32, vary: 0.012 });
      for (const sd of [1, -1]) { panel(t, 0.104, () => 1.29, top, BLACK, 0.0035, sd, 40); t.add(sheet(Array.from({ length: 9 }, (_, j) => { const y = lerp(1.29, 1.155, j / 8), w = lerp(0.104, widest(1.155) * 0.93, (j / 8) ** 1.6); return Array.from({ length: 17 }, (_, i) => { const x = sd * lerp(-w, w, i / 16); return [x, y, front(y, x, sd) + sd * 0.0035]; }); })), BLACK, onBody, 0.012); for (const s of side) strip(t, [[s * 0.066, 1.012], [s * 0.084, 1.030], [s * 0.098, 1.055], [s * 0.101, 1.085]], 0.0075, WHITE, 0.005, sd); }
      // thread, wound up her forearms
      const mid = (x) => 1.346 - (x - 0.423) * 0.107, thick = (x) => lerp(0.0445, 0.0335, THREE.MathUtils.clamp((x - 0.42) / 0.27, 0, 1)); arms(t, WHITE, { to: 0.69, out: 0.002, sides: 16, vary: 0.012 });
      for (const s of side) {
        const at = (x, a, out = 0) => [s * x, mid(x) + Math.cos(a) * (thick(x) + out), Math.sin(a) * (thick(x) + out)], n = 6, start = (i) => (i % 4 === 2 ? 0.395 : i % 4 === 0 ? 0.445 : 0.42); // it ends in points at the elbow
        t.add(sheet(Array.from({ length: 12 }, (_, j) => Array.from({ length: 25 }, (_, i) => at(lerp(start(i), 0.69, j / 11), -s * i / 24 * 6.28319, 0.004)))), PINK, onArm, 0.012);
        for (let i = 0; i < n; i++) t.tube([0.43, 0.50, 0.57, 0.63, 0.69].map((x) => at(x, i / n * 6.28319, 0.0055)), 0.0019, THREAD, onArm, 4);
        for (const x of [0.455, 0.50, 0.545, 0.59, 0.635, 0.675]) t.tube(Array.from({ length: 25 }, (_, i) => at(x + 0.010 * Math.abs(Math.sin(i / 24 * 3.14159 * n)), i / 24 * 6.28319, 0.0055)), 0.0019, THREAD, onArm, 4);
      }
      legs(t, (y, way) => (way > 0.93 && y > 0.3 ? PINK : BLACK), { out: 0.003, vary: 0.012, sides: 20 }); legs(t, WHITE, { from: 0.225, to: 0.19, out: 0.012 }); // odd socks were vetoed
      t.round([[1.60, 0.052, 0.056, -0.010], [1.53, 0.054, 0.058, -0.010], [1.465, 0.074, 0.074, -0.006]], l.mask === 'on' ? WHITE : BLACK, () => [['neck', 0.6], ['chest', 0.4]], { sides: 16 });
      const from = t.list.length;
      if (l.mask === 'on') { mask(t, WHITE); for (const s of side) { eye(t, s, PINK, 1.32, 0.0025); eye(t, s, BLACK, 1.13, 0.0045); eye(t, s, WHITE, 0.92, 0.0065); } }
      const e = THREE.MathUtils.smoothstep, height = (k) => 1.925 - 0.455 * (0.35 * k * k + 0.65 * k ** 1.25);
      const hood = (y, a, out) => { const h = Math.min(1, Math.max(0, (y - 1.745) / 0.181)), w = Math.sqrt(1 - h * h), waist = 1 - 0.10 * e(y, 1.52, 1.60) * (1 - e(y, 1.60, 1.70)) + 0.34 * (1 - e(y, 1.45, 1.60)); return [Math.sin(a) * (0.121 * w * waist + out), y + 0.022 * (1 - e(y, 1.46, 1.56)) * Math.max(0, Math.cos(a)), Math.cos(a) * ((0.138 * w * (1 + (waist - 1) * 0.6)) + out) - 0.004]; };
      const edge = (y) => (y > 1.76 ? 1.06 * Math.sqrt(Math.max(0, 1 - ((y - 1.76) / 0.112) ** 2)) : lerp(0.62, 1.06, e(y, 1.50, 1.70))), drape = (x, y) => { const h = e(y, 1.49, 1.60); return [['head', h], ['chest', 1 - h]].filter(([, w]) => w > 0.01); };
      const cloth = (n, m, out, to) => sheet(Array.from({ length: n }, (_, j) => { const y = height(j / (n - 1)), g = edge(y), b = to ?? 6.28319 - g; return Array.from({ length: m }, (_, i) => hood(y, g + (i / (m - 1)) * (b - g), out)); }));
      t.add(cloth(24, 31, 0), WHITE, drape, 0.012);
      const low = 1.875, inside = (y, k) => { const g = edge(y); return lerp(g, 1.9, k); }; // its lining, with thread across it
      for (const s of side) { t.add(cloth(24, 9, -0.006, 1.9).scale(s, 1, 1), PINK, drape, 0.015); for (const k of [0.16, 0.42, 0.72]) t.tube(Array.from({ length: 15 }, (_, i) => { const y = lerp(low, 1.485, i / 14), p = hood(y, inside(y, k), -0.0085); return [s * p[0], p[1], p[2]]; }), 0.0018, THREAD, drape, 4); for (let j = 0; j < 9; j++) t.tube(Array.from({ length: 9 }, (_, i) => { const y = 1.835 - j * 0.042 - 0.010 * Math.abs(Math.sin(i / 8 * 9.42)), p = hood(y, inside(y, i / 8), -0.0085); return [s * p[0], p[1], p[2]]; }), 0.0018, THREAD, drape, 4); }
      for (const s of side) t.tube(Array.from({ length: 22 }, (_, i) => { const y = lerp(1.871, 1.472, (i / 21) ** 1.3), p = hood(y, edge(y), 0); return [s * p[0], p[1], p[2]]; }), 0.0055, WHITE, drape, 6);
      return from;
    } },

  // ---- horns, black leather, and a doorway to somewhere worse. Takes after Magik
  ember: { hair: '#dcb866', deck: 'soulsword', body: true, gloves: q('#1d1a22'), boots: q('#1d1a22'), tuck: 'tuck',
    sew(t) {
      const INK = q('#1d1a22'), SLATE = q('#383441'), SEAM = q('#2b2733'), HORN = q('#2a2730'), STEEL = q('#c5cad6'), BLOND = q('#dcb866');
      const pleat = (y, x) => (Math.abs((((y - Math.abs(x) * 0.75) / 0.052) % 1 + 1) % 1 - 0.5) < 0.12 ? SEAM : INK), wrap = (v) => (Math.abs(((v / 0.034) % 1 + 1) % 1 - 0.5) < 0.15 ? SEAM : INK);
      torso(t, SKIN, { from: 1.38 }); torso(t, pleat, { to: 1.445, out: 0.006, sides: 56, step: 0.010, vary: 0.02 });
      patch(t, [[1.432, 0.004], [1.41, 0.024], [1.392, 0.019], [1.372, 0.003]].map(([y, w]) => [[-w, y], [0, y], [w, y]]), SKIN, { out: 0.0085 });
      t.round([[1.585, 0.054, 0.058, -0.010], [1.53, 0.056, 0.060, -0.010], [1.47, 0.082, 0.078, -0.006], [1.435, 0.128, 0.094, -0.004]], (y) => (y > 1.565 ? SLATE : INK), () => [['neck', 0.45], ['chest', 0.55]], { sides: 18 });
      arms(t, SKIN); arms(t, (y, x) => wrap(Math.abs(x) - y * 0.25), { from: 0.07, to: 0.335, out: 0.007, sides: 18, step: 0.009 }); arms(t, (y, x) => wrap(Math.abs(x) + y * 0.25), { from: 0.45, to: 0.69, out: 0.007, sides: 18, step: 0.009 });
      legs(t, SKIN); legs(t, (y) => (y > 0.605 ? SLATE : Math.abs(y - 0.50) < 0.012 ? SLATE : INK), { from: 0.635, out: 0.012 }); legs(t, INK, { from: 0.90, to: 0.76, out: 0.007 });
      skirt(t, (y) => (y < 0.60 ? SLATE : INK), { top: 1.02, to: 0.52, wide: 0.225, gap: 0.62, zig: 0.040, sides: 28 });
      band(t, 1.035, 0.045, HORN, 0.018); t.add(new THREE.TorusGeometry(0.027, 0.007, 5, 4).rotateZ(0.785).translate(0, 1.035, chest(0, 1.035, 0.022)), STEEL, 'spine'); for (const x of [-0.075, -0.052, 0.052, 0.075]) t.ball(0.0065, [x, 1.035, chest(x, 1.035, 0.018)], STEEL, 'spine');
      // the armour that grew on one shoulder
      const L = bone('upper_arm', 1); for (const [x, y, r] of [[0.165, 1.425, 0.082], [0.222, 1.402, 0.072], [0.275, 1.375, 0.060]]) t.ball(r, [x, y, 0], HORN, L, [0.9, 0.72, 1.05], 1);
      for (const [x, y, z, h, a, b] of [[0.150, 1.48, 0, 0.19, -0.12, 0], [0.205, 1.455, 0.035, 0.15, -0.55, 0.5], [0.215, 1.455, -0.04, 0.16, -0.5, -0.5], [0.275, 1.42, 0, 0.15, -0.95, 0], [0.300, 1.385, 0.03, 0.10, -1.35, 0.4]]) t.add(new THREE.ConeGeometry(0.024, h, 6).translate(0, h / 2 - 0.01, 0).rotateX(b).rotateZ(a).translate(x, y, z), SLATE, L);
      const from = t.list.length; mane(t, BLOND, { to: 1.02, lock: 1.17 });
      for (const s of side) { // four horns
        t.tube([[0.040, 1.805, 0.01], [0.105, 1.875, 0.0], [0.170, 1.900, -0.01], [0.225, 1.888, -0.015], [0.275, 1.892, -0.015], [0.320, 1.925, -0.01]].map(([x, y, z]) => [s * x, y, z]), [0.030, 0.040, 0.040, 0.032, 0.019, 0.003], (y, x) => (Math.floor(Math.abs(x) / 0.013) % 2 ? HORN : INK), 'head', 9);
        t.tube([[0.070, 1.785, -0.01], [0.130, 1.800, -0.015], [0.172, 1.775, -0.015], [0.188, 1.735, -0.01], [0.180, 1.690, 0.0]].map(([x, y, z]) => [s * x, y, z]), [0.024, 0.030, 0.027, 0.017, 0.003], HORN, 'head', 9); }
      return from;
    } },

  // ---- pink, white, too many pouches, and she knows somebody is holding the controls. Takes after Gwenpool
  playertwo: { hair: '#ecc95f', tip: '#ef6aa4', deck: 'arcade', body: true, gloves: q('#f6f2f4'), boots: q('#e8528f'), under: true,
    sew(t) {
      const WHITE = q('#f6f2f4'), PINK = q('#e8528f'), DEEP = q('#b93a70'), RED = q('#e2502f'), DARK = q('#a93720'), BLUE = q('#86bfd6'), GREY = q('#3a3440');
      const middle = (y) => (y > 1.40 ? 0.034 : 0.040 + 0.028 * Math.abs(Math.sin((y - 1.02) * 8.3)));
      torso(t, (y, x) => (y < 1.0 ? WHITE : PINK), { out: 0.006, vary: 0.012 }); for (const sd of [1, -1]) t.add(sheet(Array.from({ length: 34 }, (_, j) => { const y = lerp(1.468, 0.99, j / 33), w = middle(y); return Array.from({ length: 9 }, (_, i) => { const x = sd * lerp(-w, w, i / 8); return [x, y, front(y, x, sd) + sd * 0.0105]; }); })), WHITE, onBody, 0.012); legs(t, SKIN, { vary: 0.012 }); legs(t, WHITE, { from: 0.90, to: 0.785, out: 0.010, vary: 0.012 }); band(t, 1.462, 0.03, WHITE, 0.008);
      t.round([[1.565, 0.050, 0.054, -0.010], [1.50, 0.060, 0.062, -0.008], [1.465, 0.080, 0.074, -0.006]], WHITE, () => [['neck', 0.5], ['chest', 0.5]], { sides: 16 }); t.tube([1.45, 1.38, 1.3, 1.2, 1.1, 1.03].map((y) => [0, y, chest(0, y, 0.011)]), 0.0028, DEEP, onBody, 4);
      for (const s of side) for (const y of [1.345, 1.135]) patch(t, [[y + 0.022, 0.062, 0.092], [y - 0.012, 0.062, 0.092], [y - 0.024, 0.074, 0.092]].map(([h, a, b]) => [[s * a, h], [s * b, h]]), DEEP, { out: 0.009 });
      arms(t, (y, x) => (Math.abs(x) < 0.235 ? PINK : WHITE), { to: 0.69, out: 0.007, sides: 16, step: 0.02, vary: 0.012 });
      const strap = (x, s, c = RED) => t.add(new THREE.CylinderGeometry(0.052 - (x - 0.4) * 0.02, 0.052 - (x - 0.4) * 0.02, 0.026, 12).rotateZ(Math.PI / 2).translate(s * x, 1.346 - (x - 0.423) * 0.107, 0), c, bone('forearm', s)).box([0.018, 0.012, 0.024], [s * x, 1.346 - (x - 0.423) * 0.107 + 0.051 - (x - 0.4) * 0.02, 0.0], WHITE, bone('forearm', s));
      for (const s of side) for (const x of [0.49, 0.55, 0.61]) strap(x, s);
      band(t, 1.215, 0.026, RED, 0.014); t.box([0.034, 0.034, 0.012], [0, 1.215, chest(0, 1.215, 0.016)], DARK, 'chest'); band(t, 1.0, 0.044, RED, 0.018); t.box([0.058, 0.050, 0.016], [0, 1.0, chest(0, 1.0, 0.020)], PINK, 'hips'); const px = 0.0075; ['.#.#.', '#####', '#####', '.###.', '..#..'].forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') t.box([px, px, 0.006], [(i - 2) * px, 1.014 - j * px, chest(0, 1.0, 0.030)], WHITE, 'hips'); }));
      for (const s of side) for (const [x, z, r] of [[0.088, 0.115, 0.45], [0.152, 0.045, 1.2]]) t.box([0.056, 0.068, 0.036], [s * x, 0.985, z], RED, 'hips', [0, s * r, 0]).box([0.060, 0.022, 0.041], [s * x, 1.013, z], DARK, 'hips', [0, s * r, 0]);
      for (const [y] of [[0.70], [0.655]]) legs(t, RED, { from: y + 0.013, to: y - 0.013, out: 0.009 }); for (const s of side) t.box([0.035, 0.085, 0.055], [s * 0.205, 0.68, 0], RED, bone('thigh', s)).box([0.039, 0.026, 0.059], [s * 0.206, 0.712, 0], DARK, bone('thigh', s));
      legs(t, (y, way, z) => (z > 0.01 && Math.abs(way) < 0.62 && ((y > 0.375 && y < 0.435) || (y > 0.285 && y < 0.345)) ? PINK : WHITE), { from: 0.485, to: 0.20, out: 0.020, sides: 28, step: 0.012, vary: 0.012 });
      // two swords, and a small blue rucksack with a fin
      for (const s of side) { t.tube([[s * 0.078, 1.462, 0.055], [s * 0.088, 1.40, chest(0.088, 1.40, 0.014)], [s * 0.098, 1.32, chest(0.098, 1.32, 0.014)], [s * 0.118, 1.24, 0.055], [s * 0.11, 1.20, -0.08]], 0.0125, BLUE, 'chest', 6); t.tube([[s * 0.075, 1.40, -0.17], [s * 0.150, 1.545, -0.165]], 0.014, GREY, 'chest', 6).tube([[s * 0.155, 1.555, -0.165], [s * 0.225, 1.69, -0.16]], 0.0135, (y) => (Math.floor(y / 0.018) % 2 ? PINK : WHITE), 'chest', 6); t.add(new THREE.CylinderGeometry(0.032, 0.032, 0.010, 10).rotateZ(-s * 0.478).translate(s * 0.153, 1.550, -0.165), RED, 'chest'); }
      t.box([0.170, 0.215, 0.070], [0, 1.275, -0.140], BLUE, 'chest').box([0.120, 0.085, 0.024], [0, 1.225, -0.186], q('#6aa6c0'), 'chest').add(new THREE.ConeGeometry(0.045, 0.085, 4).scale(0.3, 1, 1).rotateX(-0.9).translate(0, 1.345, -0.200), q('#6aa6c0'), 'chest');
      const from = t.list.length; t.thing('beanie', '#f6f2f4', '#f6f2f4'); // the mask, pushed up: she says you came to see her face
      for (const s of side) { const eyeOn = (r, c, up, f) => t.add(new THREE.SphereGeometry(r, 14, 8).scale(1, 1.12, 0.42).rotateX(-0.55).rotateY(s * 0.42).translate(s * 0.047, 1.838 + up, 0.101 + f), c, 'head', 0); eyeOn(0.034, DEEP, 0, 0); eyeOn(0.028, q('#f590bb'), 0.003, 0.006); }
      t.add(cone(0.020, 0.055, 0.5, [-0.035, 1.905, -0.03], 5), WHITE); return from;
    } },

  // ---- a science teacher, a very long way from home. Takes after Ryland Grace
  astronaut: { hair: null, deck: 'orbit', body: true, gloves: BARE, boots: q('#d9d4c8'),
    sew(t) {
      const SUIT = q('#e07a2a'), PALE = q('#ece6d8'), GREY = q('#8c96a0'), DARK = q('#39424c'), WOOL = q('#7d8a78'), KNIT = q('#66725f'), TEE = q('#f1ede2'), INK = q('#26323e');
      const puff = (v, each) => (Math.abs(((v / each) % 1 + 1) % 1 - 0.5) < 0.07);
      legs(t, (y, way) => (y > 0.46 && y < 0.55 ? PALE : puff(y, 0.085) ? q('#b95f1c') : way > 0.85 ? PALE : SUIT), { to: 0.10, out: 0.028, flare: 0.012, step: 0.014, sides: 18 }); torso(t, SUIT, { to: 1.03, out: 0.024 });
      torso(t, (y, x) => (Math.abs(x) > 0.078 && y < 1.44 ? WOOL : TEE), { from: 0.98, to: 1.475, out: 0.006, vary: 0.015, sides: 36 });
      // a cardigan, done up by one button
      const open = (y) => (y > 1.13 ? 0.014 + (y - 1.13) * 0.21 : 0.014 + (1.13 - y) * 0.30);
      for (const s of side) { const ys = Array.from({ length: 15 }, (_, i) => 1.465 - i * 0.0357); for (const sd of [1, -1]) t.add(sheet(facing(s * sd, ys.map((y) => { const w = widest(y), a = sd > 0 ? open(y) : 0; return Array.from({ length: 10 }, (_, i) => { const x = lerp(a, w, Math.sin(i / 9 * 1.5708)); return [s * x * (1 + 0.020 / w), y, front(y, x, sd) + sd * 0.020 * (1 - 0.85 * (i / 9) ** 4)]; }); }))), (y, x) => (Math.abs(x) < open(y) + 0.013 && sd > 0 ? KNIT : y < 1.005 ? KNIT : WOOL), onBody, 0.05); }
      arms(t, (y, x) => (Math.abs(x) > 0.60 ? KNIT : Math.abs(Math.abs(x) - 0.43) < 0.045 ? q('#8a5a3a') : WOOL), { from: 0.08, to: 0.655, out: 0.017, step: 0.02, flare: 0.006 }); t.ball(0.010, [0.012, 1.13, chest(0.012, 1.13, 0.024)], '#8a5a3a', onBody, [1, 1, 0.5]); for (const y of [1.06, 1.20, 1.27]) t.ball(0.008, [open(y) + 0.008, y, chest(open(y) + 0.008, y, 0.022)], '#8a5a3a', onBody, [1, 1, 0.5]);
      const ring = (a) => Array.from({ length: 17 }, (_, i) => { const u = i / 16 * 6.28319, x = Math.cos(u) * 0.036, y = Math.sin(u) * 0.012, X = x * Math.cos(a) - y * Math.sin(a), Y = 1.335 + x * Math.sin(a) + y * Math.cos(a); return [X, Y, chest(X, Y, 0.009)]; }); for (const a of [0, 1.05, -1.05]) t.tube(ring(a), 0.0023, INK, 'chest', 4); t.ball(0.0085, [0, 1.335, chest(0, 1.335, 0.010)], SUIT, 'chest', [1, 1, 0.6]); // an atom, on her T-shirt
      for (const s of side) t.tube([[s * 0.066, 1.462, 0.045], [s * 0.060, 1.40, chest(0.06, 1.40, 0.020)], [s * 0.035, 1.28, chest(0.035, 1.28, 0.022)], [s * 0.006, 1.205, chest(0, 1.205, 0.020)]], 0.0035, '#2f6fb0', 'chest', 4); t.box([0.046, 0.060, 0.007], [0, 1.175, chest(0, 1.175, 0.022)], '#f7f5ee', 'chest').box([0.046, 0.014, 0.009], [0, 1.198, chest(0, 1.175, 0.022)], '#2f6fb0', 'chest').box([0.018, 0.022, 0.009], [-0.009, 1.172, chest(0, 1.175, 0.022)], '#c98f6c', 'chest'); // a school pass, still valid
      band(t, 0.985, 0.075, SUIT, 0.034); t.ball(0.030, [0, 0.985, chest(0, 0.985, 0.036)], SUIT, 'hips', [1.3, 1, 0.7]); for (const s of side) t.tube([[s * 0.012, 0.98, 0.145], [s * 0.050, 0.90, 0.155], [s * 0.066, 0.80, 0.150], [s * 0.070, 0.735, 0.146]], [0.022, 0.032, 0.036, 0.034], (y) => (y < 0.765 ? PALE : SUIT), 'hips', 8); // the top half of the suit, tied by its arms
      t.box([0.058, 0.055, 0.007], [0.092, 1.315, chest(0.092, 1.315, 0.024)], KNIT, 'chest', [0, 0.45, 0]); for (const [i, c] of ['#e2503e', '#2f6fb0', '#59b86a'].entries()) t.box([0.006, 0.045, 0.006], [0.078 + i * 0.012, 1.345, chest(0.078 + i * 0.012, 1.345, 0.024)], c, 'chest');
      const from = t.list.length; for (const s of side) { t.add(new THREE.TorusGeometry(0.031, 0.0038, 5, 18).scale(1.16, 0.95, 1).rotateY(s * 0.42).translate(s * 0.044, 1.706, 0.107), INK, 'head', 0).box([0.005, 0.006, 0.11], [s * 0.093, 1.716, 0.043], INK, 'head'); } t.box([0.02, 0.005, 0.005], [0, 1.712, 0.119], INK, 'head'); t.tube([[0.086, 1.775, 0.055], [0.108, 1.765, -0.015], [0.112, 1.742, -0.075]], 0.0045, '#e8c23c', 'head', 6);
      return from;
    } },

  // ---- purple, and never misses. Takes after Kate Bishop
  foxbow: { hair: '#1f1b26', deck: 'arrows', body: true, gloves: q('#1c1922'), boots: q('#2a2333'), tuck: 'tuck',
    sew(t) {
      const VIOLET = q('#7a3fb8'), LILAC = q('#b48ae4'), INK = q('#1c1922'), PLUM = q('#3b2556'), STEEL = q('#b9bccb');
      torso(t, INK, { out: 0.004, vary: 0.015, sides: 28 }); const vee = (a) => 1.185 + a * 1.15; // a big V, like the fletching of an arrow
      for (const sd of [1, -1]) { panel(t, 0.128, (a) => Math.min(vee(a), 1.36), (a) => 1.468 - Math.max(0, a - 0.06) * 0.9, VIOLET, 0.007, sd); for (const [d, w, c] of [[0, 0.0065, LILAC], [-0.030, 0.0045, VIOLET], [-0.056, 0.003, VIOLET]]) strip(t, Array.from({ length: 13 }, (_, i) => { const x = (i - 6) / 6 * 0.112; return [sd * x, vee(Math.abs(x)) + d]; }), w, c, 0.009, sd); }
      t.round([[1.555, 0.051, 0.055, -0.010], [1.50, 0.060, 0.062, -0.008], [1.465, 0.080, 0.074, -0.006]], INK, () => [['neck', 0.5], ['chest', 0.5]], { sides: 16 });
      arms(t, SKIN); arms(t, (y, x) => (Math.abs(x) > 0.165 ? LILAC : VIOLET), { from: 0.07, to: 0.18, out: 0.008, step: 0.01 }); arms(t, (y, x) => (x > 0 ? (Math.floor(Math.abs(x) / 0.03) % 3 ? INK : VIOLET) : Math.abs(x) > 0.585 ? INK : Math.abs(x) > 0.57 ? LILAC : SKIN), { from: 0.42, to: 0.69, out: 0.005, step: 0.01, sides: 16 });
      t.box([0.17, 0.014, 0.052], [0.545, 1.383, 0], VIOLET, bone('forearm', 1), [0, 0, -0.107]);
      legs(t, (y, way) => (y > 0.47 && y < 0.55 ? VIOLET : way > 0.86 ? VIOLET : INK), { out: 0.004, step: 0.014, sides: 20, vary: 0.015 }); legs(t, PLUM, { from: 0.36, to: 0.19, out: 0.013 }); for (const y of [0.33, 0.25]) legs(t, INK, { from: y + 0.009, to: y - 0.009, out: 0.017 });
      band(t, 1.0, 0.042, PLUM, 0.016); t.box([0.05, 0.034, 0.014], [0, 1.0, chest(0, 1.0, 0.018)], STEEL, 'hips'); for (const s of side) t.box([0.050, 0.060, 0.032], [s * 0.118, 0.985, 0.085], PLUM, 'hips', [0, s * 0.75, 0]); for (const y of [0.71, 0.675]) legs(t, PLUM, { from: y + 0.009, to: y - 0.009, out: 0.010 });
      patch(t, [[-0.10, 1.41, 1.44], [-0.03, 1.30, 1.327], [0.05, 1.18, 1.208], [0.105, 1.08, 1.11]].map(([x, a, b]) => [[x, a], [x + 0.01, b]]), PLUM, { out: 0.018 }); // the strap of the quiver
      const m = new THREE.Matrix4().makeRotationZ(0.42).setPosition(-0.045, 1.30, -0.215), put = (g, c) => t.add(g.applyMatrix4(m), c, 'chest', 0.05); put(new THREE.CylinderGeometry(0.054, 0.042, 0.42, 12), PLUM); for (const y of [-0.15, 0.12, 0.19]) put(new THREE.CylinderGeometry(0.058, 0.057, 0.020, 12).translate(0, y, 0), LILAC);
      for (const [x, z, c] of [[-0.024, 0.016, LILAC], [0.022, 0.014, VIOLET], [0.0, -0.024, LILAC], [0.028, -0.020, VIOLET], [-0.004, 0.030, VIOLET]]) { put(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 5).translate(x, 0.26, z), STEEL); put(new THREE.BoxGeometry(0.034, 0.066, 0.004).translate(x, 0.31, z), c); put(new THREE.BoxGeometry(0.004, 0.066, 0.034).translate(x, 0.31, z), c); }
      const n = new THREE.Matrix4().makeRotationZ(-0.42).setPosition(0.02, 1.26, -0.165), on = ([x, y, z]) => new THREE.Vector3(x, y, z).applyMatrix4(n).toArray(), bow = Array.from({ length: 15 }, (_, i) => { const k = (i - 7) / 7; return [0.10 - 0.20 * k * k + 0.10 * k ** 6, k * 0.50, 0]; }); t.tube(bow.map(on), bow.map((_, i) => 0.006 + 0.009 * Math.sin(i / 14 * Math.PI)), VIOLET, 'chest', 6); t.tube([bow[0], bow[14]].map(on), 0.0022, STEEL, 'chest', 4); // the bow, across her back
      const from = t.list.length; mane(t, q('#1f1b26'), { to: 1.27, lock: 1.40 }); shades(t, '#2a2333', '#8b4fd0'); return from;
    } },

  // ---- blue wraps, white fur, and the water does as she says. Mostly. Takes after Katara
  tidecaller: { hair: '#4a2a1a', deck: 'tide', body: true, gloves: BARE, boots: q('#2c3050'), under: true,
    sew(t) {
      const BLUE = q('#4f78d8'), NAVY = q('#23357e'), PALE = q('#8fb0ee'), FUR = q('#f4f1f2'), HIDE = q('#9a5a34'), GOLD = q('#d99a4e'), HAIR = q('#4a2a1a');
      torso(t, SKIN, { from: 1.30, vary: 0.012 }); arms(t, SKIN, { vary: 0.012 }); legs(t, (y) => (y < 0.27 ? FUR : NAVY), { to: 0.20, out: 0.018, flare: 0.01, step: 0.02 });
      // the tunic, wrapped over left on right
      const neck = (x) => 1.335 + Math.max(0, Math.abs(x + 0.012)) * 1.25; torso(t, (y, x, z) => (z > 0 && y > neck(x) ? SKIN : BLUE), { to: 1.46, out: 0.009, sides: 64, step: 0.009, vary: 0.02 });
      strip(t, [[-0.088, 1.452], [-0.066, 1.41], [-0.036, 1.37], [-0.008, 1.335]], 0.017, FUR, 0.013); strip(t, [[0.080, 1.455], [0.050, 1.412], [0.016, 1.368], [-0.020, 1.325], [-0.056, 1.265], [-0.080, 1.20], [-0.088, 1.13]], 0.017, FUR, 0.016);
      arms(t, (y, x) => (Math.abs(x) > 0.292 ? FUR : BLUE), { from: 0.07, to: 0.315, out: 0.012, flare: 0.040, step: 0.012, sides: 18 }); arms(t, (y, x) => (Math.abs(x) > 0.655 || Math.abs(x) < 0.475 ? PALE : NAVY), { from: 0.46, to: 0.67, out: 0.006, step: 0.012 });
      // two skirts, the upper one slit and edged with fur
      skirt(t, (y) => (y < 0.50 ? PALE : q('#6c93e6')), { top: 1.0, to: 0.46, wide: 0.250, gap: 0.55, sides: 26, wave: 0.03 }); skirt(t, (y) => NAVY, { top: 1.03, to: 0.625, wide: 0.262, gap: 0.42, sides: 28 });
      const hem = Array.from({ length: 31 }, (_, i) => { const a = 0.21 + i / 30 * (6.28319 - 0.42); return [Math.sin(a) * 0.266, 0.622, Math.cos(a) * 0.230]; }); t.tube(hem, hem.map((_, i) => 0.014 + 0.004 * (i % 2)), FUR, onSkirt, 6); for (const s of side) t.tube([[s * 0.026, 1.0, 0.128], [s * 0.034, 0.90, 0.176], [s * 0.044, 0.76, 0.212], [s * 0.054, 0.622, 0.226]], [0.010, 0.012, 0.013, 0.015], FUR, onSkirt, 6);
      band(t, 1.075, 0.115, HIDE, 0.020); band(t, 1.13, 0.014, GOLD, 0.024); band(t, 1.02, 0.014, GOLD, 0.024); patch(t, [[1.118, 0.038], [1.075, 0.046], [1.034, 0.038]].map(([y, w]) => [[-w, y], [0, y], [w, y]]), NAVY, { out: 0.026 }); t.tube([[-0.05, 1.10, chest(-0.05, 1.10, 0.026)], [-0.015, 1.082, chest(-0.015, 1.082, 0.032)], [0.02, 1.066, chest(0.02, 1.066, 0.032)], [0.05, 1.05, chest(0.05, 1.05, 0.026)]], 0.006, GOLD, 'spine', 5);
      t.round([[1.545, 0.047, 0.051, -0.010], [1.518, 0.049, 0.053, -0.010]], NAVY, () => [['neck', 1]], { sides: 18 }); t.ball(0.015, [0, 1.512, 0.047], '#a9dcf2', 'neck', [1, 1, 0.45], 2); // a choker, with a shell of the moon on it
      const strand = [[0.055, 1.60, -0.105], [0.105, 1.555, -0.060], [0.135, 1.505, 0.015], [0.130, 1.455, 0.088], [0.118, 1.400, 0.122], [0.112, 1.345, 0.138], [0.110, 1.290, 0.142], [0.110, 1.235, 0.138], [0.112, 1.180, 0.130], [0.114, 1.130, 0.124]], hang = (x, y) => { const k = THREE.MathUtils.smoothstep(y, 1.48, 1.60); return [['chest', 1 - k], ['head', k]].filter(([, w]) => w > 0.01); };
      const along = new THREE.CatmullRomCurve3(strand.map((p) => new THREE.Vector3(...p))).getSpacedPoints(24); for (const k of [0, 1, 2]) t.tube(along.map((p, i) => { const a = i * 0.95 + k * 2.0944, w = 0.021 * (1 - i / 60); return [p.x + Math.sin(a) * w, p.y, p.z + Math.sin(a * 2) * w * 0.5]; }), along.map((_, i) => 0.0185 * (1 - i / 70)), HAIR, hang, 7), turned(t);t.add(new THREE.CylinderGeometry(0.019, 0.019, 0.022, 10).translate(0.114, 1.095, 0.123), PALE, 'chest'); t.add(new THREE.ConeGeometry(0.024, 0.075, 7).rotateX(Math.PI).translate(0.114, 1.050, 0.121), HAIR, 'chest'); // one long plait over her shoulder
      const from = t.list.length; for (const s of side) { t.tube([[s * 0.030, 1.835, 0.090], [s * 0.078, 1.790, 0.098], [s * 0.108, 1.725, 0.070], [s * 0.112, 1.690, 0.020], [s * 0.095, 1.690, -0.050]], [0.004, 0.0075, 0.0085, 0.008, 0.004], HAIR, 'head', 7); turned(t); t.add(new THREE.CylinderGeometry(0.0125, 0.0125, 0.016, 10).rotateZ(s * 0.6).translate(s * 0.080, 1.788, 0.098), BLUE, 'head'); } // loops, with a bead on each
      return from;
    } },

  // ---- business
  suit: { hair: null, deck: 'profits', body: true, gloves: BARE, boots: q('#1b1a1d'),
    sew(t) {
      suit(t, { cloth: q('#3c414c'), lapel: q('#2a2e37'), shirt: q('#f2f0ea'), tie: q('#8c2f3d'), buttons: '#17171c', stripe: q('#6d7484') }); t.box([0.030, 0.022, 0.006], [0.088, 1.365, chest(0.088, 1.365, 0.028)], '#f2f0ea', 'chest', [0, 0.55, 0.12]);
      t.box([0.27, 0.19, 0.075], [-0.255, 0.90, -0.02], '#6a4027', 'hips', [0, 1.5708, 0]).box([0.275, 0.022, 0.08], [-0.255, 0.94, -0.02], '#4b2c1a', 'hips', [0, 1.5708, 0]); t.tube([[-0.255, 0.995, -0.07], [-0.255, 1.03, -0.06], [-0.255, 1.03, 0.02], [-0.255, 0.995, 0.03]], 0.008, '#4b2c1a', 'hips', 5); t.tube([[-0.235, 0.99, 0.08], [-0.15, 1.12, 0.128], [0.0, 1.32, 0.150], [0.10, 1.47, 0.075], [0.10, 1.475, -0.07], [0.0, 1.34, -0.140], [-0.15, 1.12, -0.13], [-0.235, 0.99, -0.12]], 0.009, '#4b2c1a', 'chest', 5); // the case hangs from a strap: she needs both hands
      const from = t.list.length; for (const s of side) { t.add(new THREE.TorusGeometry(0.030, 0.0035, 5, 18).scale(1.12, 0.92, 1).rotateY(s * 0.42).translate(s * 0.043, 1.706, 0.107), '#1d1d22', 'head', 0).box([0.005, 0.006, 0.11], [s * 0.092, 1.716, 0.043], '#1d1d22', 'head'); } t.box([0.02, 0.005, 0.005], [0, 1.712, 0.119], '#1d1d22', 'head');
      return from;
    } },

  // ---- her excellency
  president: { hair: null, deck: 'ballot', body: true, gloves: q('#f4f1ea'), boots: q('#1b1a1d'),
    sew(t) {
      const NAVY = q('#1f2f5c'), GOLD = q('#e2b13c'), SNOW = q('#f5f3ee'), ICE = q('#6fb7dc'); suit(t, { cloth: NAVY, lapel: q('#17244a'), shirt: SNOW, tie: q('#c22f38'), buttons: '#e2b13c' });
      const at = (k, w) => { const x = lerp(-0.125, 0.135, k), y = lerp(1.445, 1.03, k); return [[x - w, y - w * 0.62], [x + w, y + w * 0.62]]; }, rows = Array.from({ length: 12 }, (_, i) => i / 11);
      for (const sd of [1, -1]) for (const [a, b, c] of [[-0.033, -0.012, ICE], [-0.012, 0.012, SNOW], [0.012, 0.033, ICE]]) patch(t, rows.map((k) => { const [p] = at(k, -a), [r] = at(k, -b); return [[p[0], p[1]], [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2], [r[0], r[1]]]; }), c, { out: sd > 0 ? 0.033 : 0.026, side: sd }); // the sash of the mountain
      t.add(disc(0.040, 0.012, [0.115, 1.055, chest(0.115, 1.055, 0.045)], 12).applyMatrix4(new THREE.Matrix4()), GOLD, 'spine'); t.ball(0.017, [0.115, 1.055, chest(0.115, 1.055, 0.054)], '#f08ab0', 'spine', [1, 0.8, 0.5]); // a medal, with a pig on it
      for (const s of side) { t.box([0.10, 0.012, 0.075], [s * 0.165, 1.452, 0], GOLD, bone('shoulder', s), [0, 0, -s * 0.12]); for (let i = 0; i < 6; i++) t.box([0.009, 0.035, 0.010], [s * 0.215, 1.424, -0.032 + i * 0.013], GOLD, bone('shoulder', s)); }
      const from = t.list.length; shades(t, '#c79a35', '#15151a'); return from;
    } },

  // ---- the beach, in the snow
  bikini: { hair: '#8a5a2c', tip: '#e0b468', deck: 'surf', body: true, gloves: BARE, boots: q('#2fb0b4'),
    sew(t) {
      const SUN = q('#ffb52e'), REEF = q('#f2604a'), SEA = q('#2fb0b4'), WHITE = q('#fbf6ea'); torso(t, SKIN, { vary: 0.012, sides: 30 }); arms(t, SKIN, { vary: 0.012, sides: 14 }); legs(t, SKIN, { vary: 0.012, sides: 16 });
      const piece = (from, to, c) => torso(t, c, { from, to, out: 0.008, sides: 32 }); piece(1.255, 1.295, REEF); piece(1.295, 1.312, WHITE); piece(1.312, 1.378, SUN);
      for (const sd of [1, -1]) for (const s of side) patch(t, [[1.37, 0.066, 0.096], [1.42, 0.074, 0.098], [1.455, 0.080, 0.100]].map(([y, a, b]) => [[s * a, y], [s * b, y]]), SUN, { out: 0.007, side: sd }); // cut like a sports top: she means to surf in it
      piece(0.79, 0.945, REEF); piece(0.945, 0.957, WHITE); piece(0.957, 0.985, SUN); legs(t, REEF, { from: 0.90, to: 0.815, out: 0.010 });
      for (let i = 0; i < 16; i++) { const a = i * 0.3927, x = Math.sin(a) * 0.105; t.add(new THREE.OctahedronGeometry(0.021).scale(1, 0.7, 1).translate(x, 1.445 - 0.028 * (1 + Math.cos(a)), Math.cos(a) * (Math.cos(a) > 0 ? 0.108 : 0.100)), [SUN, REEF, WHITE, q('#f08ab8')][i % 4], 'chest', 0.05); } // flowers round her neck
      t.add(new THREE.CylinderGeometry(0.056, 0.056, 0.032, 12).translate(0.144, 0.225, -0.012), SEA, bone('shin', 1)); t.tube([[0.15, 0.225, -0.065], [0.17, 0.15, -0.13], [0.20, 0.10, -0.12], [0.19, 0.13, -0.05]], 0.006, SEA, bone('shin', 1), 5); // the leash for the board
      const from = t.list.length; shades(t, '#f4f1ea', '#2fb0b4', 1.822, 0.088, -0.5); t.add(new THREE.IcosahedronGeometry(0.016, 1).translate(-0.098, 1.765, 0.055), SUN, 'head'); for (let i = 0; i < 5; i++) { const a = i * 1.2566; t.ball(0.017, [-0.100 - 0.004, 1.765 + Math.sin(a) * 0.024, 0.055 + Math.cos(a) * 0.024], REEF, 'head', [0.5, 1, 1]); }
      return from;
    } },

  // ---- full of air
  dinosaur: { hair: null, deck: 'fossils', body: true, gloves: q('#5fae4b'), boots: q('#4b9440'), tuck: 'tuck',
    sew(t) {
      const GREEN = q('#66b84f'), DARK = q('#458c3c'), BELLY = q('#f1e3a2'), SPIKE = q('#f08a3c'), CLAW = q('#fbf4dc');
      const skin = (y, x, z) => (z > 0.08 && Math.abs(x) < 0.20 - Math.abs(y - 0.98) * 0.22 ? (Math.floor(y / 0.075) % 2 ? BELLY : q('#e6d288')) : z < 0.12 && Math.sin(x * 23 + y * 13) + Math.sin(y * 21 - z * 25) > 1.25 ? DARK : GREEN);
      const hold = (x, y) => { const up = THREE.MathUtils.smoothstep(y, 0.95, 1.3), hd = THREE.MathUtils.smoothstep(y, 1.52, 1.72); return [['hips', 1 - up], ['chest', up * (1 - hd)], ['head', up * hd]].filter(([, w]) => w > 0.002); };
      legs(t, (y) => (y < 0.18 ? DARK : GREEN), { from: 0.88, to: 0.11, out: 0.055, flare: 0.035, sides: 14 }); arms(t, GREEN, { from: 0.10, to: 0.66, out: 0.030, flare: 0.012 });
      t.round([[0.56, 0.06, 0.06], [0.57, 0.16, 0.15], [0.64, 0.255, 0.235, -0.01], [0.75, 0.315, 0.290, -0.015], [0.90, 0.335, 0.305, -0.015], [1.05, 0.315, 0.285, -0.01], [1.20, 0.275, 0.245], [1.35, 0.235, 0.210], [1.47, 0.200, 0.190], [1.55, 0.184, 0.186], [1.60, 0.180, 0.182]].reverse(), skin, hold, { sides: 28 });
      // a tail, to clear tables with
      const tail = [[0, 0.80, -0.20], [0, 0.74, -0.40], [0, 0.64, -0.58], [0, 0.58, -0.76], [0, 0.60, -0.92], [0, 0.66, -1.02]]; t.tube(tail, [0.20, 0.165, 0.120, 0.080, 0.042, 0.010], skin, 'hips', 12);
      tail.slice(0, 5).forEach(([, y, z], i) => t.add(new THREE.ConeGeometry(0.045 - i * 0.006, 0.12 - i * 0.014, 4).rotateX(-0.5).translate(0, y + [0.24, 0.20, 0.155, 0.11, 0.07][i], z), SPIKE, 'hips')); for (const [y, z] of [[1.02, -0.32], [1.18, -0.28], [1.34, -0.235]]) t.add(new THREE.ConeGeometry(0.05, 0.13, 4).rotateX(-1.1).translate(0, y, z - 0.03), SPIKE, 'chest');
      for (const s of side) for (const z of [-0.035, 0, 0.035]) t.add(cone(0.013, 0.05, -s * 1.9, [s * 0.80, 1.235, z]), CLAW, bone('hand', s)); // the arms are hers, but the claws are not
      // round her face, which looks out of its neck, and up into its head
      t.round([[1.98, 0.170, 0.170, 0.02], [1.90, 0.176, 0.176], [1.80, 0.172, 0.174, -0.004], [1.70, 0.172, 0.174, -0.004], [1.60, 0.176, 0.178], [1.54, 0.180, 0.180]], GREEN, 'head', { sides: 24, gap: 1.0 }); t.add(sheet(Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * Math.PI * 2, x = Math.sin(a) * 0.098, y = 1.735 + Math.cos(a) * 0.150, z = 0.150; return [[x, y, z - 0.012], [x * 1.18, y + Math.cos(a) * 0.012, z + 0.006], [x * 1.32, y + Math.cos(a) * 0.034, z - 0.024]]; })), DARK, 'head', 0.03);
      t.ball(0.215, [0, 2.10, 0.015], GREEN, 'head', [0.95, 0.78, 1.02], 2).ball(0.165, [0, 2.065, 0.215], GREEN, 'head', [1.0, 0.62, 1.05], 2).ball(0.150, [0, 2.005, 0.200], BELLY, 'head', [0.98, 0.40, 1.02], 2);
      for (const s of side) { t.ball(0.050, [s * 0.115, 2.195, 0.120], '#ffffff', 'head', [1, 1.1, 0.8], 2).ball(0.027, [s * 0.120, 2.200, 0.158], '#17171c', 'head', [1, 1.1, 0.6], 1).ball(0.014, [s * 0.052, 2.120, 0.372], '#2f6a2c', 'head', [1, 0.7, 0.7]); for (let i = 0; i < 5; i++) t.add(new THREE.ConeGeometry(0.016, 0.038, 4).rotateX(Math.PI).translate(s * (0.035 + i * 0.024), 2.015, 0.365 - i * i * 0.011), CLAW, 'head'); }
      for (const [y, z] of [[2.285, 0.03], [2.235, -0.12], [2.09, -0.215], [1.92, -0.21], [1.74, -0.205]]) t.add(new THREE.ConeGeometry(0.045, 0.12, 4).rotateX(-Math.atan2(-z + 0.03, y - 1.98) * (y > 2.1 ? 1 : 0) - (y > 2.1 ? 0 : 1.4)).translate(0, y, z), SPIKE, 'head');
      return t.list.length;
    } },
};
