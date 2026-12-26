import * as THREE from 'three';
import { flesh, fur, hem, navel, ring, sheet, with_ } from './body.js';
import { SEW } from './summer.js';
import { denim } from './casual.js';
import { star } from './riding.js';
import { BEACH_ROWS, SETS, SWIM_ROWS } from './swimsets.js';

/**
 * Swimwear cut to order: whatever was picked in the closet (swimsets.js), sewn on the spot. A top and a bottom are each a
 * function that is above 0 where there is cloth; a pattern is a few more of those, laid over it in other colours.
 */
const { BRIEF, UP, armLine, along, back, bare, brief, cup, front, jeans, legAt, out, raw, sandals, shoes, side, sole, strap, up } = SEW, { abs, atan2, cos, exp, floor, hypot, max, min, PI, round, sign, sin } = Math, smooth = THREE.MathUtils.smoothstep;
const DYE = Object.fromEntries([...SWIM_ROWS, ...BEACH_ROWS].flatMap((r) => (r.dyes ?? []).map(([id, , c]) => [id, c]))), c3 = new Map(), hue = (c) => { if (!c3.has(c)) c3.set(c, new THREE.Color(c)); return c3.get(c); };
const mix = (a, b, k) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;

// ---- the tops. Metres on her as she is: x across, y up, z ahead
const wide = (x, y, w = 0.150) => (y > 1.335 ? w : 0.30) - abs(x), dip = (x) => 0.016 * exp(-((x / 0.030) ** 2)), bandTop = (x, z) => (z > 0 ? 1.398 - dip(x) : 1.352);
const TOPS = {
  triangle: cup,
  halter: (x, y, z) => (z < -0.030 ? min(y - 1.216, 1.250 - y, 0.17 - abs(x)) : min(y - 1.214, 1.505 - y, along([[1.18, 0.160], [1.300, 0.146], [1.380, 0.108], [1.450, 0.074], [1.60, 0.058]], y) - abs(x), abs(x) - 0.42 * max(-0.1, y - 1.378))),
  bandeau: (x, y, z) => min(y - 1.216, bandTop(x, z) - y, wide(x, y)),
  sporty: (x, y, z) => { const f = z > -0.012; return min(y - 1.196, y < 1.335 ? 0.30 - abs(x) : along([[1.33, f ? 0.148 : 0.130], [1.40, f ? 0.122 : 0.074], [1.455, 0.096], [1.60, 0.092]], y) - abs(x), max((f ? 1.398 - dip(x) : 1.412) - y, abs(x) - (f ? 0.056 : 0.046))); },
  twist: (x, y, z) => (z > 0 ? min(y - 1.216 - 0.022 * exp(-((x / 0.034) ** 2)), 1.398 - 0.050 * exp(-((x / 0.040) ** 2)) - y, wide(x, y)) : min(y - 1.216, 1.300 - y, wide(x, y))),
  shoulder: (x, y, z) => min(y - 1.210, (z > 0 ? 1.372 : 1.352) + 0.42 * max(0, x + 0.13) + 2.2 * max(0, x - 0.045) - y, y > 1.335 ? along([[1.33, 0.150], [1.42, 0.124], [1.60, 0.108]], y) - x : 0.30 - x, wide(min(0, x), y)),
  ruffle: (x, y, z) => min(y - 1.216, bandTop(x, z) - 0.004 - y, wide(x, y)),
  surf: (x, y, z) => min(y - (abs(x) > 0.2 ? 1.0 : 1.196), 1.512 - y, 0.672 - abs(x)),
};
// ---- the bottoms
const low = (x, y, z) => BRIEF(x, along(UP, y, 1, 0), z), LOWS = {
  classic: low, ties: low, frill: low, wrap: low, denim: null,
  high: (x, y, z) => { const b = low(x, min(y, 0.96), z); return min(b, 1.062 - y, 0.25 - abs(x)); },
  shorts: (x, y, z) => min(y - 0.772 - 0.016 * smooth(z, -0.10, 0.04), 1.012 - y, 0.27 - abs(x)),
};

// ---- the patterns. Along (u) and up (v) the cloth: round her, or along a sleeve
const place = (x, y, z) => (abs(x) > 0.200 && y > 1.2 ? [atan2(z, y - armLine(abs(x))) * 0.0525, abs(x) + 1.13] : [atan2(x, z + 0.015) * 0.135, y]), ROUND = 2 * PI * 0.135;
/** The nearest of a lot of places, every other row moved along by half: how far off it, and which it is. */
const spread = (u, v, gap, tall = gap * 0.86) => { const s = ROUND / round(ROUND / gap), j = round(v / tall), o = j % 2 ? s / 2 : 0, i = round((u - o) / s), n = round(ROUND / s); return [u - o - i * s, v - j * tall, ((i % n) + n) % n, j]; };
const zig = (v, s) => abs((((v / s) % 1) + 1) % 1 - 0.5) * s, turned = (a, b, r) => [a * cos(r) - b * sin(r), a * sin(r) + b * cos(r)];
/** Each: what is laid on, [which colour, function, further out]. `size` over 1 for what hangs in folds. */
const PRINTS = {
  plain: () => [], fade: () => [], tiedye: () => [],
  stripes: (k) => [['two', (u, v) => 0.0082 * k - zig(v, 0.034 * k)]],
  dots: (k) => [['two', (u, v) => { const [a, b] = spread(u, v, 0.032 * k); return 0.0068 * k - hypot(a, b); }]],
  gingham: (k) => { const s = ROUND / round(ROUND / (0.030 * k)), a = (u) => s / 4 - zig(u, s), b = (u, v) => s / 4 - zig(v, s); return [['half', (u, v) => max(a(u), b(u, v))], ['two', (u, v) => min(a(u), b(u, v)), 0.0010]]; },
  hibiscus: (k) => { const at = (u, v) => { const [a, b, i, j] = spread(u, v, 0.078 * k); return [hypot(a, b), atan2(b, a) + i * 1.7 + j * 2.3]; }; return [['two', (u, v) => { const [r, t] = at(u, v); return (0.0225 + 0.0085 * cos(5 * t)) * k - r; }], ['trim', (u, v) => 0.0068 * k - at(u, v)[0], 0.0010]]; },
  checker: (k) => { const s = ROUND / (2 * round(ROUND / (0.048 * k))); return [['two', (u, v) => { const a = s / 2 - zig(u, 2 * s), b = s / 2 - zig(v, 2 * s); return a * b > 0 ? min(abs(a), abs(b)) : -min(abs(a), abs(b)); }]]; },
  flakes: (k) => [['two', (u, v) => { const [a, b, i] = spread(u, v, 0.058 * k); let f = -1; for (let n = 0; n < 3; n++) { const [p, q] = turned(a, b, n * PI / 3 + (i % 2) * 0.3), l = abs(p); f = max(f, min(0.0021 * k - abs(q), 0.0190 * k - l), min(0.0019 * k - abs(abs(q) - (l - 0.0095 * k)) * 0.8, 0.0165 * k - l, l - 0.0095 * k)); } return f; }]],
  waves: (k) => [['two', (u, v) => 0.0070 * k - zig(v + 0.0075 * k * sin(u / ROUND * 2 * PI * round(ROUND / (0.070 * k))), 0.036 * k)]],
  zigzag: (k) => { const s = ROUND / round(ROUND / (0.052 * k)); return [['two', (u, v) => 0.0070 * k - zig(v + 0.72 * zig(u, s), 0.040 * k)]]; },
  lemons: (k) => { const at = (u, v) => { const [a, b, i, j] = spread(u, v, 0.052 * k); return turned(a, b, i * 2.1 + j * 1.3); }; return [['two', (u, v) => { const [a, b] = at(u, v); return max(0.0105 * k * (1 - hypot(a / (0.0150 * k), b / (0.0105 * k))), min(0.0190 * k - abs(a), 0.0030 * k - abs(b))); }], ['trim', (u, v) => { const [a, b] = at(u, v); return 0.0042 * k * (1 - hypot((a - 0.019 * k) / (0.0090 * k), (b - 0.008 * k) / (0.0042 * k))); }, 0.0010]]; },
  seeds: (k) => [['two', (u, v) => { const [a, b] = spread(u, v, 0.030 * k); return 0.0034 * k - hypot(a * (1 + 60 * max(-0.004, b)), b * 0.55); }]],
  racing: () => [['two', (u, v) => (v > 1.12 ? 0.0078 - abs(abs(u) - 0.0135) : 0.0078 - abs(abs(abs(u) - 0.205) - 0.0135))]],
};
/** What to sew with: the colours, the cloth itself where it changes from place to place, and what lies on it. */
function fabric(look, on) {
  const main = DYE[look.swimmain], two = DYE[look.swimtwo], trim = DYE[look.swimtrim], print = on ? look.swimprint : 'plain', tone = { two, trim, half: mix(main, two, 0.56) }, A = hue(main), B = hue(two), C = hue(trim), c = new THREE.Color();
  const own = print === 'fade' ? (x, y) => { const v = abs(x) > 0.2 && y > 1.2 ? 1.40 - 0.6 * (abs(x) - 0.2) : y, k = v > 1.15 ? smooth(v, 1.21, 1.41) : smooth(v, 0.79, 1.02); return k > 0.5 ? c.copy(B).lerp(A, k * 2 - 1) : c.copy(C).lerp(B, k * 2); }
    : print === 'tiedye' ? (x, y, z) => { const [u, v] = place(x, y, z), w = v > 1.15 ? 1.31 : 0.93, a = atan2(v - w, u), k = ((((a / (2 * PI)) * 3 + hypot(u, v - w) * 17) % 3) + 3) % 3, [p, q] = k < 1 ? [A, B] : k < 2 ? [B, C] : [C, A]; c.copy(p).lerp(q, smooth(k % 1, 0.30, 0.70)); const pale = 0.45 * max(0, sin(a * 9 + v * 90)) ** 6; return c.lerp(_white, pale); } : null;
  const laid = PRINTS[print](1), big = PRINTS[print](1.35).map(([k, f]) => [hue(tone[k]), f]);
  return { main, two, trim, cloth: own ?? main, laid: laid.map(([k, f, more = 0]) => [tone[k], (x, y, z) => f(...place(x, y, z)), more]), at: (x, y, z) => { if (own) return own(x, y, z); let q = A; const [u, v] = place(x, y, z); for (const [k, f] of big) if (f(u, v) > 0) q = k; return q; } };
}
const _white = new THREE.Color('#fffaf4');
/** One garment: the cloth, its pattern, and its edge. */
function garment(t, on, f, edge, lift = 0.0056) {
  raw(t, on, f.cloth, lift); for (const [color, g, more] of f.laid) flesh(t, (x, y, z) => { const o = on(x, y, z); return o < -0.02 ? o : min(o, g(x, y, z)); }, color, lift + 0.0018 + more);
  if (edge === 'fluffy') fur(t, hem(t, on, 0.0165, 0.008), 0.0125, with_(t, 'BODY'), f.trim);
  else if (edge === 'thin') flesh(t, (x, y, z) => { const o = on(x, y, z); return min(o, 0.0072 - o); }, f.trim, lift + 0.0036, 4);
}
/** Strings: up over her shoulders and round her neck, from where the cups end. */
const strings = (t, color, x0 = 0.063, y0 = 1.444) => {
  for (const s of side) { t.tube([[s * x0, y0, front(t, s * x0, y0) + 0.005], [s * 0.061, 1.474, front(t, s * 0.061, 1.474) + 0.004], [s * 0.054, 1.504, 0.018], [s * 0.044, 1.516, -0.050], [s * 0.010, 1.514, -0.086]], [0.0048, 0.0046, 0.0046, 0.0046, 0.0046], color, 'chest', 6); t.tube([[s * 0.010, 1.512, -0.087], [s * 0.026, 1.478, -0.104], [s * 0.032, 1.425, -0.118]], [0.0036, 0.0036, 0.0030], color, 'chest', 5); }
  t.ball(0.0095, [0, 1.513, -0.089], color, 'chest', [1.3, 0.9, 0.8], 1);
};
/** How far out she is at a height, all the way round: half as wide, before and behind. */
const girth = (t, y) => { const w = along([[0.80, 0.187], [0.92, 0.180], [0.95, 0.174], [0.98, 0.160], [1.01, 0.141], [1.05, 0.114]], y), need = (f) => max(...[0, 0.03, 0.06, 0.09, 0.115, 0.135].filter((x) => x < w * 0.84).map((x) => f(x) / (1 - (x / w) ** 2.3) ** (1 / 2.3))); return [w, need((x) => front(t, x, y)), need((x) => -back(t, x, y))]; };
/** Something that hangs from her hips: `hem(a)` is how low it comes there, `flare` how far out. `from`, `to`: the way round, for one that is open. */
function hang(t, f, { top = 0.994, hem: low_, flare, folds = 0, deep = 0, from = 0, to = 2 * PI, over = 0, trim = null }) {
  const fine = f.laid.length > 0, N = fine ? 256 : 104, M = fine ? 30 : 13, sizes = Array.from({ length: 7 }, (_, i) => girth(t, top - i * 0.018)); for (let i = 1; i < 7; i++) sizes[i] = sizes[i].map((v, k) => max(v, sizes[i - 1][k])); // no closer again below her hips
  const at = (a, k, d) => { const y = top + (low_((a - from) / (to - from)) - top) * k, q = min(5.999, (top - y) / 0.018), i = floor(q), [w, F, B] = sizes[i].map((v, n) => v + (sizes[i + 1][n] - v) * (q - i)), sa = sin(a), ca = cos(a), e = ca > 0 ? F : B, r = 1 / (abs(sa / w) ** 2.3 + abs(ca / e) ** 2.3) ** (1 / 2.3) + 0.0085 + d + over * ((a - from) / (to - from)) + flare * k ** 1.25 + deep * k * sin(a * folds); return [sa * r, y, ca * r]; };
  const hold = (x, y) => { const k = (1 - smooth(y, 0.80, 1.00)) * 0.62, s = smooth(x, -0.09, 0.09); return [['hips', 1 - k], ['thigh.L', k * s], ['thigh.R', k * (1 - s)]]; }, rows = (d, back_) => Array.from({ length: M + 1 }, (_, j) => { const r = Array.from({ length: N + 1 }, (_, i) => at(from + (to - from) * (i / N), j / M, d)); return back_ ? r.reverse() : r; });
  t.add(sheet(rows(0)), (y, x, z) => f.at(x, y, z), hold, 0.02); t.add(sheet(rows(-0.005, true)), mix(f.main, '#000000', 0.35), hold, 0.02);
  if (trim) for (const d of [0.0022]) t.add(sheet([0.955, 1.004].map((k) => Array.from({ length: N + 1 }, (_, i) => at(from + (to - from) * (i / N), k, d)))), trim, hold, 0.02);
  return at;
}
/** A knot with two ends and a loop either side, at her hip. */
const knot = (t, color, s, y, x = 0.170, z = 0.045) => { for (const [a, r] of [[0.75, 0.030], [-0.75, 0.027]]) t.add(new THREE.TorusGeometry(r, 0.0085, 6, 14).scale(1.2, 0.60, 1).rotateY(PI / 2).rotateX(a).translate(s * (x + 0.006), y + 0.012, z + sign(a) * 0.026), color, 'hips', 0.05); t.ball(0.017, [s * (x + 0.004), y, z], color, 'hips', [0.9, 1, 1], 1); for (const [d, l] of [[0.022, 0.13], [-0.016, 0.16]]) t.tube([[s * (x + 0.004), y, z], [s * (x + 0.020), y - l * 0.5, z + d * 0.7], [s * (x + 0.018), y - l, z + d]], [0.0075, 0.0105, 0.0120], color, [['hips', 0.65], [`thigh.${s > 0 ? 'L' : 'R'}`, 0.35]], 5); };

function top(t, look) {
  const id = look.swimtop, f = fabric(look, look.swimon !== 'low'), on = TOPS[id], s = id === 'triangle' || id === 'twist'; garment(t, on, f, look.swimedge);
  if (id === 'triangle') { raw(t, (x, y) => (abs(x) > 0.17 ? -1 : 0.0085 - abs(y - 1.226)), f.trim, 0.0062); strings(t, f.trim); }
  if (id === 'twist') { strings(t, f.trim, 0.075, 1.392); const z = front(t, 0, 1.294) + 0.004, c = f.at(0, 1.300, z).clone(), hold = with_(t, 'BODY')(0, 1.300, z); const fold = c.clone().multiplyScalar(0.62); t.add(new THREE.SphereGeometry(1, 14, 10).scale(0.0200, 0.0340, 0.0170).translate(0, 1.294, z), c.clone().multiplyScalar(0.86), hold, 0.04); flesh(t, (x, y, z_) => { if (z_ < 0) return -1; const k = abs(x) - 0.016, d = y - 1.294; return min(k, 0.052 - abs(x), 0.0019 - 0.030 * max(0, k) - min(abs(d - k * 0.62), abs(d - k * 0.05), abs(d + k * 0.52))); }, `#${fold.getHexString()}`, 0.0084, 4); }
  if (id === 'halter') { for (const q of side) t.tube([[q * 0.046, 1.496, front(t, q * 0.046, 1.496) + 0.005], [q * 0.049, 1.512, 0.006], [q * 0.042, 1.520, -0.050], [q * 0.008, 1.518, -0.086]], [0.0110, 0.0095, 0.0075, 0.0060], f.trim, 'chest', 6); knotAt(t, f.trim); }
  if (id === 'ruffle') { // a flounce before and one behind, let into the sides
    const hold = with_(t, 'BODY'); for (const w of [1, -1]) { const X = 0.146, many = f.laid.length > 0, N = many ? 132 : 44, row = (k, d) => Array.from({ length: N + 1 }, (_, i) => { const x = (i / N * 2 - 1) * X * w, y0 = (w > 0 ? 1.396 - dip(x) : 1.352), e = max(0, abs(x) / X - 0.80) * 5, y = y0 - k * 0.074 * (1 - 0.45 * e), z = (w > 0 ? front : back)(t, x * 0.985, max(1.30, y)); return [x, y, z + w * (0.0075 + d + (0.013 + 0.010 * sin(i / N * 45)) * k)]; }), ks = Array.from({ length: many ? 17 : 6 }, (_, i, l) => i / (many ? 16 : 5)), g = ks.map((k) => row(k, 0)); t.add(sheet(g), (y, x, z) => f.at(x, y, z), hold, 0.02); t.add(sheet(ks.map((k) => row(k, -0.004).reverse())), mix(f.main, '#000000', 0.30), hold, 0.02); if (look.swimedge === 'fluffy') fur(t, g.at(-1).filter((_, i) => i % (many ? 6 : 2) === 0), 0.0125, hold, f.trim); else if (look.swimedge === 'thin') t.add(sheet([row(0.90, 0.002), row(1.01, 0.002)]), f.trim, hold, 0.02); }
  }
  return s;
}
const knotAt = (t, color) => { t.ball(0.0110, [0, 1.517, -0.089], color, 'chest', [1.3, 0.9, 0.8], 1); for (const s of side) t.tube([[s * 0.008, 1.514, -0.090], [s * 0.026, 1.470, -0.108], [s * 0.034, 1.410, -0.122]], [0.0052, 0.0060, 0.0045], color, 'chest', 5); };
function bottom(t, look) {
  const id = look.swimlow, f = fabric(look, look.swimon !== 'top'); if (id === 'denim') { jeans(t, denim(look)); return; }
  if (id === 'ties') { garment(t, LOWS.ties, f, look.swimedge); bows(t, f.trim); return; }
  garment(t, LOWS[id], id === 'frill' || id === 'wrap' ? { ...f, laid: [], cloth: f.main } : f, id === 'frill' || id === 'wrap' ? 'none' : look.swimedge);
  if (id === 'frill') { hang(t, f, { top: 0.930, hem: () => 0.826, flare: 0.030, folds: 17, deep: 0.007, trim: look.swimedge === 'thin' ? f.trim : null }); const at = hang(t, f, { top: 0.994, hem: () => 0.905, flare: 0.030, folds: 17, deep: 0.007, trim: look.swimedge === 'thin' ? f.trim : null }); if (look.swimedge === 'fluffy') fur(t, ring(46, (a) => at(a, 1, 0.002)), 0.014, 'hips', f.trim); raw(t, (x, y) => (abs(x) > 0.25 ? -1 : 0.0085 - abs(y - 0.994)), f.trim, 0.0125, 0.0070); }
  if (id === 'wrap') { const a0 = 0.95; hang(t, f, { top: 1.000, hem: (u) => 0.640 + 0.20 * abs(2 * u - 1) ** 3.2, flare: 0.030, folds: 5, deep: 0.004, from: a0, to: a0 + 2 * PI + 0.30, over: 0.006, trim: look.swimedge === 'none' ? null : f.trim }); raw(t, (x, y) => (abs(x) > 0.25 ? -1 : 0.0100 - abs(y - 1.000)), f.trim, 0.0175, 0.0080); knot(t, f.trim, 1, 0.998, 0.150, 0.056); }
}
/** The bows that hold it up, one at each hip. */
const bows = (t, tie) => { for (const s of side) { const y = up(0.950), x = s * 0.186, z = -0.006; for (const [a, r] of [[0.9, 0.024], [-0.9, 0.021]]) t.add(new THREE.TorusGeometry(r, 0.0046, 6, 14).scale(1.25, 0.62, 1).rotateY(PI / 2).rotateX(a).translate(x + s * 0.010, y + 0.012, z + sign(a) * 0.024), tie, 'hips', 0.04); t.ball(0.0090, [x + s * 0.008, y, z], tie, 'hips', [1, 1, 1], 1); for (const [d, l] of [[0.020, 0.095], [-0.018, 0.115]]) t.tube([[x + s * 0.009, y, z], [x + s * 0.017, y - l * 0.5, z + d * 0.7], [x + s * 0.013, y - l, z + d]], [0.0042, 0.0042, 0.0038], tie, [['hips', 0.6], [`thigh.${s > 0 ? 'L' : 'R'}`, 0.4]], 5); } };

// ---- on her wrists. `at(d, r, a)`: a place `d` further along her arm, `r` from the middle of it, `a` round it (0 is on top)
const shell = (r) => { const f = new THREE.Shape(); f.moveTo(-r * 0.3, -r * 0.75); for (let i = 0; i <= 10; i++) { const a = -1.75 + i * 0.35, k = r * (1 + (i % 2 ? 0.08 : -0.06)); f.lineTo(sin(a) * k, cos(a) * k); } f.lineTo(r * 0.3, -r * 0.75); return new THREE.ExtrudeGeometry(f, { depth: r * 0.35, bevelEnabled: false }); };
const BANDS = {
  bangles(b) { for (const [d, w] of [[-0.010, 0.0032], [0.001, 0.0038], [0.012, 0.0030]]) b.hoop(d, 0.0390, w, b.color); },
  beads(b) { for (let i = 0; i < 17; i++) b.ball(0, 0.0375, i / 17, 0.0078, i % 6 === 0 ? '#f7f1e6' : b.color); },
  cord(b) { b.hoop(-0.005, 0.0360, 0.0034, b.color); b.hoop(0.005, 0.0360, 0.0034, mix(b.color, '#ffffff', 0.35)); b.ball(0, 0.0390, 0.25, 0.0078, b.color); b.ball(0.010, 0.0420, 0.25, 0.0050, '#f7f1e6'); },
  friends(b) { const more = [b.color, '#f7f1e6', mix(b.color, '#f7d84a', 0.65), mix(b.color, '#1fa3a0', 0.7)]; for (let j = 0; j < 4; j++) for (let i = 0; i < 24; i++) b.box((j - 1.5) * 0.0052, 0.0362, (i + (j % 2) / 2) / 24, [0.0050, 0.0042, 0.0098], more[(i + j) % 4]); b.tie(0.0385, 0.5, b.color); },
  shells(b) { b.hoop(0, 0.0355, 0.0026, '#c9a878'); for (let i = 0; i < 6; i++) b.piece(shell(0.0135), 0, 0.0375, i / 6, i % 2 ? '#fbf1e4' : b.color); },
  pearls(b) { for (let i = 0; i < 12; i++) b.ball(0, 0.0390, i / 12, 0.0106, mix(b.color, '#fff8f0', 0.35), 2); },
  cuff(b) { b.plate(0.0365, 0.034, b.color); for (const d of [-0.0165, 0.0165]) b.hoop(d, 0.0378, 0.0024, mix(b.color, '#ffffff', 0.35)); },
  charms(b) { b.hoop(0, 0.0372, 0.0026, b.color); const heart = new THREE.Shape(); heart.moveTo(0, -0.011); heart.bezierCurveTo(-0.016, 0, -0.011, 0.011, -0.0055, 0.011); heart.bezierCurveTo(-0.002, 0.011, 0, 0.008, 0, 0.006); heart.bezierCurveTo(0, 0.008, 0.002, 0.011, 0.0055, 0.011); heart.bezierCurveTo(0.011, 0.011, 0.016, 0, 0, -0.011); for (const [a, g, c] of [[0.36, star(0.0135, 0.004), b.color], [0.50, new THREE.ExtrudeGeometry(heart, { depth: 0.004, bevelEnabled: false }), '#e0405a'], [0.64, star(0.0110, 0.004), mix(b.color, '#ffffff', 0.4)], [0.14, new THREE.ExtrudeGeometry(heart, { depth: 0.004, bevelEnabled: false }), b.color]]) b.piece(g, 0, 0.0430, a, c); },
  watch(b) { b.plate(0.0362, 0.019, b.color); b.disc(0.0400, 0.0165, 0.010, '#232128'); b.disc(0.0455, 0.0125, 0.003, '#bff0ff'); },
};
function bands(t, look) {
  if (look.swimband === 'none') return; const color = DYE[look.swimbandhue] ?? '#e2ae3c', hold = with_(t, 'BODY');
  for (const s of side) {
    if (look.swimwrist !== 'both' && s !== (look.swimwrist === 'left' ? 1 : -1)) continue; const X = out(look.swimtop === 'surf' ? 0.662 : 0.652), Y = armLine(X), on = hold(s * X, Y + 0.03, 0), add = (g, c, vary = 0.04) => t.add(g.translate(s * X, Y, 0), c, on, vary), at = (g, d, r, a) => g.translate(0, r, 0).rotateX(a * 2 * PI).translate(s * d, 0, 0);
    BANDS[look.swimband]({ color, hoop: (d, r, w, c) => add(new THREE.TorusGeometry(r, w, 6, 22).rotateY(PI / 2).translate(s * d, 0, 0), c), ball: (d, r, a, size, c, fine = 1) => add(at(new THREE.IcosahedronGeometry(size, fine), d, r, a), c), box: (d, r, a, size, c) => add(at(new THREE.BoxGeometry(...size), d, r, a), c, 0.03), piece: (g, d, r, a, c) => add(at(g.rotateX(-PI / 2).rotateY(PI / 2), d, r, a), c), disc: (r, size, high, c) => add(at(new THREE.CylinderGeometry(size, size, high, 16), 0, r, 0.0), c), plate: (r, w, c) => { for (const [q, f] of [[r + 0.0025, 1], [r - 0.001, -1]]) { const g = new THREE.CylinderGeometry(q, q, w, 24, 1, true); if (f < 0) g.index.array.reverse(); add(g.rotateZ(PI / 2), c); } }, tie: (r, a, c) => { for (const d of [-0.008, 0.008]) add(at(new THREE.CylinderGeometry(0.0020, 0.0026, 0.030, 5).translate(0, 0.014, 0).rotateZ(d * 40), d * 0.4, r, a), c); } });
  }
}
function feet(t, look) {
  const trim = DYE[look.swimtrim], main = DYE[look.swimmain], id = look.swimfeet;
  if (id === 'sandals') sandals(t, trim); if (id === 'trainers') shoes(t, '#f6f3ee', { under: '#ffffff', laced: main, stripe: main });
  if (id === 'flipflops') { sole(t, main, 0.016); const line = [[0.098, 0.066], [0.122, 0.148], [0.186, 0.060]], far = (x, z) => min(...[0, 1].map((i) => { const [a, b] = line[i], [c, d] = line[i + 1], k = min(1, max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return hypot(x - a - (c - a) * k, z - b - (d - b) * k); })); strap(t, trim, (x, y, z) => min(0.0068 - far(abs(x), z), y - 0.014, 0.13 - y)); }
  const a = look.swimankle, y = 0.150; if (a !== 'none') { const m = legAt(t, y), s = 1, p = ring(18, (q) => [s * m.x + sin(q) * 0.0345, y - 0.006 * cos(q), m.z + cos(q) * 0.0400]); strap(t, a === 'gold' ? '#e2ae3c' : '#c9a878', (x, Y) => (x < 0 ? -1 : 0.0028 - abs(Y - y))); p.forEach((q, i) => { if (a === 'beads') t.ball(0.0066, q, i % 3 ? trim : main, 'shin.L', [1, 1, 1], 1); else if (a === 'gold' && i % 3 === 0) t.ball(0.0052, q, '#f0c860', 'shin.L', [1, 1.4, 1], 1); else if (a === 'shells' && i % 3 === 0) t.add(shell(0.0110).rotateY(i / 18 * 2 * PI).translate(...q), i % 2 ? '#f8c9b8' : '#fbf1e4', 'shin.L', 0.03); }); }
}
/** Undone, over everything. */
function over(t, look) {
  const id = look.swimover; if (id === 'none') return; const color = id === 'aloha' ? DYE[look.swimtwo === 'white' ? 'cherry' : look.swimtwo] : '#fbf7ef', open = (y) => 0.052 + 0.085 * smooth(1.46 - y, 0, 0.36);
  const on = (x, y, z) => (abs(x) > 0.18 ? min(0.335 - abs(x), y - 1.1) : min(y - 1.045, 1.520 - y, z > -0.02 ? abs(x) - open(y) : 1)); raw(t, on, color, 0.0215, 0.0130); flesh(t, (x, y, z) => { const o = on(x, y, z); return min(o, 0.012 - o); }, mix(color, '#000000', 0.12), 0.0228);
  if (id === 'aloha') for (const [c, f, more = 0] of PRINTS.hibiscus(1).map(([k, f, m]) => [k === 'two' ? '#fbf7ef' : '#f7d84a', f, m])) flesh(t, (x, y, z) => min(on(x, y, z) - 0.003, f(...place(x, y, z))), c, 0.0228 + more);
}
/** What is on her head; all of it gets bigger with her hair afterwards (Wardrobe.sew). */
function crown(t, look) {
  const trim = DYE[look.swimtrim], two = DYE[look.swimtwo], lens = '#2a2438';
  if (look.swimhead === 'hat') { const tip = (g) => g.rotateX(-0.13).translate(0, 1.792, -0.012), S = '#e8cf96', round_ = (rows, c, f = 1) => { const n = 40, r = rows.map(([y, q, w = 0]) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 2 * PI; return [sin(a) * q, y + w * sin(a * 3 + 0.6) - w * 0.7 * abs(sin(a)), cos(a) * q * 1.05]; })); t.add(tip(sheet(f > 0 ? r : r.toReversed())), c, 'head', 0.05); };
    round_([[0.112, 0.002], [0.108, 0.050], [0.092, 0.092], [0.060, 0.115], [0.014, 0.124], [0.004, 0.128], [-0.002, 0.160, 0.006], [-0.008, 0.200, 0.014], [-0.012, 0.236, 0.022], [-0.015, 0.236, 0.022], [-0.011, 0.200, 0.014], [-0.005, 0.160, 0.006], [0.000, 0.124]], S); round_([[0.040, 0.1215], [0.036, 0.1255], [0.012, 0.1285], [0.008, 0.1260]], trim); for (const s of side) t.add(tip(new THREE.TorusGeometry(0.018, 0.0060, 6, 12).scale(1.2, 0.7, 1).rotateZ(s * 0.5).translate(s * 0.020, 0.026, 0).rotateY(2.3)).translate(sin(2.3) * 0.128, 0, cos(2.3) * 0.128), trim, 'head', 0.04); }
  if (look.swimhead === 'flower') { const c = new THREE.Vector3(0.100, 1.768, 0.042), turn = (g) => g.rotateY(1.12).translate(c.x, c.y, c.z); for (let i = 0; i < 5; i++) t.add(turn(new THREE.SphereGeometry(1, 10, 6).scale(0.0175, 0.0225, 0.0060).translate(0, 0.0215, 0).rotateX(0.25).rotateZ(i * 1.2566)), i % 2 ? two : mix(two, '#f23f93', 0.10), 'head', 0.05); t.add(turn(new THREE.IcosahedronGeometry(0.0085, 1).translate(0, 0, 0.006)), trim === two ? '#f7d84a' : trim, 'head', 0.04); }
  const id = look.swimshades; if (id === 'none') return; const upon = id === 'up' && look.swimhead !== 'hat', frame = id === 'hearts' ? '#e8437a' : trim === '#f8f3ee' ? '#232128' : trim;
  const y = upon ? 1.822 : 1.706, z = upon ? 0.146 : 0.112, put = (g, s) => g.rotateX(upon ? -0.45 : -0.04).rotateY(s * 0.30).translate(s * (upon ? 0.047 : 0.0425), y, z);
  for (const s of side) {
    if (id === 'hearts') { const f = new THREE.Shape(); f.moveTo(0, -0.034); f.bezierCurveTo(-0.046, 0.002, -0.036, 0.034, -0.016, 0.034); f.bezierCurveTo(-0.006, 0.034, 0, 0.026, 0, 0.020); f.bezierCurveTo(0, 0.026, 0.006, 0.034, 0.016, 0.034); f.bezierCurveTo(0.036, 0.034, 0.046, 0.002, 0, -0.034); const at = (k, d) => new THREE.ExtrudeGeometry(f, { depth: 0.006, bevelEnabled: false, curveSegments: 5 }).scale(k, k, 1).translate(0, 0, d); t.add(put(at(1.08, 0), s), frame, 'head', 0).add(put(at(0.84, 0.003), s), lens, 'head', 0.05); }
    else { t.add(put(new THREE.TorusGeometry(0.032, 0.0056, 7, 20).scale(1.16, 0.92, 1), s), frame, 'head', 0).add(put(new THREE.CylinderGeometry(0.032, 0.032, 0.004, 20).rotateX(PI / 2).scale(1.16, 0.92, 1), s), lens, 'head', 0); }
    t.tube([[s * 0.080, y + 0.006, z - 0.014], [s * 0.094, y + 0.005, z - 0.050], [s * 0.090, y - 0.002, z - 0.110]], [0.0050, 0.0050, 0.0042], frame, 'head', 6);
  }
  t.box([0.018, 0.007, 0.007], [0, y + 0.004, z + 0.007], frame, 'head');
}

/** Each by itself, for the stand in her closet. */
export const PIECES = { top, bottom, over, bands, feet };
export const SWIM = {
  swim: { body: true, fits: true, under: 'tuck', deck: (look) => SETS[look.swimset]?.deck ?? 'surf',
    sew(t, look) { bare(t); top(t, look); bottom(t, look); navel(t); over(t, look); bands(t, look); feet(t, look); }, crown },
};
