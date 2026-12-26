import * as THREE from 'three';

/**
 * Her new hair: every lock of it is a spring (loose.js), so it swings when she turns, bounces when she lands and streams when she rides. One way of doing it
 * for every outfit (`DO`), made of a cap that lies on her skull and locks that start on it. All measured in her rest pose. The hair she had before is still
 * there, untouched, for whoever switches this off.
 */
const { clamp, lerp, smoothstep } = THREE.MathUtils, side = [-1, 1], PI = Math.PI;
const MID = [0, 1.725, -0.004], R = [0.084, 0.133, 0.108];      // her skull
/** A way out from the middle of her skull: `a` round it from her face, `f` down from the top. */
const dir = (a, f) => [Math.sin(f) * Math.sin(a), Math.cos(f), Math.sin(f) * Math.cos(a)];
/** Where that comes out, `t` off her skull. Below her ears it goes straight down. */
const on = ([x, y, z], t) => { const k = y < 0 ? 1 / (Math.hypot(x, z) || 1) : 1; return [x * k * (R[0] + t), MID[1] + y * (R[1] + t), MID[2] + z * k * (R[2] + t)]; };
/** Over her skull from one way out to another, as a comb goes. */
const comb = (d, e, n, t0, t1 = t0, puff = 0) => { const w = Math.acos(clamp(d[0] * e[0] + d[1] * e[1] + d[2] * e[2], -1, 1)) || 1e-4; return Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = Math.sin((1 - u) * w) / Math.sin(w), b = Math.sin(u * w) / Math.sin(w); return on([0, 1, 2].map((k) => d[k] * a + e[k] * b), lerp(t0, t1, u) + puff * Math.sin(u * PI)); }); };
const tone = (c, k) => `#${new THREE.Color(c).multiplyScalar(k).getHexString()}`, wave = (i, k = 1) => Math.sin(i * 12.9898 * k + 4.1), clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

/** What hangs over her hood, or her bare back: how far behind her at each height, and how far in front. */
const BEHIND = { hood: [[1.66, 0.150], [1.61, 0.215], [1.55, 0.248], [1.45, 0.255], [1.37, 0.225], [1.20, 0.185], [1.0, 0.185]], bare: [[1.66, 0.118], [1.58, 0.112], [1.48, 0.128], [1.35, 0.142], [1.15, 0.138], [1.0, 0.165]] };
const BEFORE = { hood: [[1.68, 0.084], [1.62, 0.108], [1.55, 0.150], [1.45, 0.182], [1.30, 0.186]], bare: [[1.68, 0.080], [1.58, 0.080], [1.48, 0.112], [1.40, 0.160], [1.32, 0.190], [1.20, 0.172], [1.0, 0.16]] };
const at = (list, y) => { if (y >= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (y >= list[i][0]) return lerp(list[i][1], list[i - 1][1], (y - list[i][0]) / (list[i - 1][0] - list[i][0])); return list.at(-1)[1]; };

/** One lock: `path` it lies along when she stands still, `on` how many of its points are on her skull, `loose` how much the end of it is its own master (0 to 1). */
const lock = (path, r, o = {}) => ({ path, r, shape: 'leaf', flat: 2.3, joints: 5, skull: 0, loose: 0.5, ...clean(o) });

/** The locks over her forehead. `part`: where they come from; each one ends at [round her face, how high]. */
const FRINGE = {
  swept: { part: 0.42, ends: [[0.98, 1.672, 1.25], [0.68, 1.728, 1.3], [0.34, 1.768, 1.0], [0.04, 1.752, 1.45], [-0.32, 1.726, 1.7], [-0.70, 1.698, 1.6], [-1.02, 1.655, 1.35]] },
  curtain: { part: 0.0, ends: side.flatMap((s) => [[s * 0.24, 1.778, 1.1], [s * 0.52, 1.742, 1.5], [s * 0.82, 1.700, 1.5], [s * 1.06, 1.655, 1.2]]) },
  blunt: { part: 0.0, blunt: 0.62, ends: [-0.92, -0.69, -0.46, -0.23, 0, 0.23, 0.46, 0.69, 0.92].map((a) => [a, 1.752 - 0.024 * a * a, 1.05]) },
  points: { part: 0.05, ends: [-0.95, -0.68, -0.44, -0.21, 0.02, 0.25, 0.47, 0.71, 0.97].map((a, i) => [a, 1.744 - 0.034 * a * a - (i % 2 ? 0.020 : 0), i % 2 ? 1.35 : 1.05]) },
};
function fringe(k) {
  if (k.fringe === 'slick') return Array.from({ length: 17 }, (_, i) => { const a = (i - 8) * 0.17; return lock(comb(dir(a, (i % 2 ? 0.95 : 1.02) + 0.06 * a * a), dir(a * 0.9, 0.12), 4, 0.000, 0.022, 0.004), 0.0115, { flat: 2.4, skull: 1, loose: 0, joints: 3, color: tone(k.color, 0.94 + 0.12 * wave(i)) }); }); // wet, and pushed back with both hands
  const f = FRINGE[k.fringe ?? 'swept']; if (!f) return [];
  return f.ends.map(([a, y, w], i) => {
    const from = dir(f.part + (a - f.part) * 0.30, 0.36), brow = dir(a * 0.86, 1.10), over = comb(from, brow, 3, 0.016, 0.030, 0.006), out = (R[2] + 0.030), low = [Math.sin(a) * (R[0] + 0.026), y, MID[2] + Math.cos(a) * (out - 0.004)], mid = [Math.sin(a * 0.93) * (R[0] + 0.034), lerp(over[3][1], y, 0.5), MID[2] + Math.cos(a * 0.93) * (out + 0.006)];
    const c = k.stripe && i % 2 ? k.stripe : k.streak && (k.streak.at ?? ((v) => Math.abs(v) < 0.6))(a) ? k.streak.color : k.color;
    return lock([...over, mid, low], 0.0098 * w, { flat: 2.35, skull: 0.62, loose: 0.04, joints: 5, color: tone(c, 0.96 + 0.12 * wave(i)), blunt: f.blunt });
  });
}
/** Beside her face, in front of her ears, `long` from her temple down. */
function beside(k) {
  if (!k.sides) return []; const zs = BEFORE[k.back], list = [];
  for (const s of side) for (const [n, L] of [k.sides, k.sides * 0.72].entries()) {
    if (n && L < 0.10) continue; const a = s * (n ? 1.30 : 1.08), over = comb(dir(s * 0.25, 0.5), dir(a, 1.35), 3, 0.018, 0.026, 0.004), path = [...over], x0 = over[3][0], y0 = over[3][1], z0 = over[3][2]; const m = Math.max(3, Math.round(L / 0.06));
    for (let i = 1; i <= m; i++) { const y = y0 - L * i / m, u = smoothstep(y0 - y, 0, 0.16); path.push([lerp(x0, s * (0.108 - 0.008 * n + (k.back === 'hood' ? 0.004 : 0)), u) + s * 0.006 * Math.sin(i * 1.7), y, lerp(z0, at(zs, y) - 0.036 * n, u)]); }
    list.push(lock(path, n ? 0.0105 : 0.0115, { flat: 2.0, skull: 0.30, loose: 0.52, joints: 6 + Math.round(L / 0.12), color: tone(k.sideColor ?? k.color, n ? 0.88 : 1.04), tip: k.tip }));
  }
  return list;
}
/** Long hair, let down: from her crown over her head and down her back. */
function down(k) {
  const zs = BEHIND[k.back], L = k.long, n = k.many ?? 7, list = [];
  for (const s of side) for (let i = 0; i <= n; i++) {
    if (!i && s < 0) continue; const A = PI - (i / n) * (PI - 1.42), a = s * A, layer = i % 2, t = 0.022 + 0.007 * layer, over = comb(dir(a * 0.9, 0.22), dir(a, 1.5), 4, t * 0.8, t + 0.003, 0.005), path = [...over], [x0, y0, z0] = over[4], much = L * (1 - 0.10 * layer + 0.05 * wave(i + (s > 0 ? 9 : 0))) * (1 - 0.10 * i / n), m = Math.max(3, Math.round(much / 0.07));
    for (let j = 1; j <= m; j++) { const y = y0 - much * j / m, u = smoothstep(y0 - y, 0, 0.14), c = Math.abs(Math.cos(A)), z = -(at(zs, y) + 0.006 * layer) * (0.60 + 0.40 * c), curl = k.inward ? 0.030 * smoothstep(j / m, 0.55, 1) : 0, sway = (k.wavy ?? 0.4) * 0.011 * Math.sin(j * 1.35 + i * 0.7) * u; path.push([lerp(x0, Math.sin(a) * (0.128 + 0.018 * u) + sway - Math.sin(a) * curl, u), y, lerp(z0, k.short ? Math.min(z0, -Math.cos(PI - A) * 0.122) : z, u) + curl * c]); }
    list.push(lock(path, 0.0135 * (k.thick ?? 1), { flat: i ? 2.8 : 3.6, skull: 0.21 / (0.21 + much), loose: k.short ? 0.25 : 0.80, blunt: k.short ? 0.45 : 0, joints: Math.min(11, 5 + Math.round(much / 0.075)), color: tone(k.stripe && i % 3 === 1 ? k.stripe : k.color, (layer ? 0.98 : 0.82) + 0.08 * wave(i * 3 + s)), tip: k.tip, from: k.tipFrom, bend: k.short ? 0 : 0.013 * (k.wavy ?? 0.6), phase: i * 0.35 * s, late: 0.24 }));
  }
  if (!k.short) for (const a of [PI, PI - 0.42, PI + 0.42]) { // under it all, so that nothing shows between them when they swing
    const over = comb(dir(a, 0.5), dir(a, 1.5), 3, 0.010, 0.014, 0.003), [x0, y0, z0] = over[3], path = [...over], much = L * 0.72, m = Math.max(3, Math.round(much / 0.07));
    for (let j = 1; j <= m; j++) { const y = y0 - much * j / m, u = smoothstep(y0 - y, 0, 0.14), c = Math.abs(Math.cos(a)); path.push([lerp(x0, Math.sin(a) * 0.128, u), y, lerp(z0, -(at(zs, y) - 0.010) * (0.60 + 0.40 * c), u)]); }
    list.push(lock(path, 0.0145 * (k.thick ?? 1), { flat: 3.4, skull: 0.21 / (0.21 + much), loose: 0.72, joints: Math.min(9, 5 + Math.round(much / 0.09)), color: tone(k.color, 0.80), tip: k.tip, from: k.tipFrom }));
  }
  return list;
}
/** Combed back over her skull to where it is tied. It holds still: only what is behind the tie is loose. */
function pulled(k, ties) {
  const list = [];
  for (const { d, half } of ties) { const n = half ? 7 : 13; for (let i = 0; i < n; i++) { const u = i / (n - 1), a = half ? half * lerp(0.35, 3.05, u) : lerp(-2.95, 2.95, u), A = Math.abs(a), f = A < 0.9 ? 0.98 : A < 1.9 ? 1.42 : 2.05; list.push(lock(comb(dir(a, f), d, 5, 0.012, 0.016, 0.010 + 0.004 * (i % 2)), 0.0100, { flat: 2.9, still: true, shape: 'comb', color: tone(k.color, 0.86 + 0.13 * (i % 2) + 0.05 * wave(i)) })); } }
  return list;
}
/** A tail: some locks tied together at one end. `path`: down the middle of it. */
function tail(k, path, { r = 0.034, n = 5, joints = 8, band = '#2b2630', loose = 0.92, curl = 0, tip = k.tip, color = k.color } = {}) {
  const list = [], turn = curl ? 0 : 1; for (let i = 0; i < n; i++) {
    const a = (i / Math.max(1, n - 1)) * PI * 2, c = i === n - 1 && n > 1 ? 0 : 1, w = r * 0.62 * c, short = 1 - 0.13 * ((i * 2) % 3) / 2 * turn;
    const m = path.length - 1, mine = path.map(([x, y, z], j) => { const u = j / m, open = Math.sin(Math.min(1, u * 2.2 + 0.12) * PI / 2) * (1 - 0.45 * u); return [x + Math.cos(a) * w * open, y, z + Math.sin(a) * w * open]; });
    list.push(lock(cut(mine, short), r * (n > 1 ? 0.52 : 1), { flat: 1.6, shape: 'leaf', loose, joints, curl, bend: curl ? 0 : 0.016 * (k.wavy ?? 1), phase: i * 0.8, color: tone(color, (i % 2 ? 0.86 : 1.02) + 0.05 * wave(i)), tip, from: k.tipFrom })); }
  if (band) list.push(lock([path[0], path[0].map((v, i) => v + (path[1][i] - v) * 0.35)], r * 0.62, { flat: 1, still: true, shape: 'band', color: band }));
  return list;
}
const cut = (path, u) => { if (u >= 1) return path; const c = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p))); return Array.from({ length: path.length }, (_, i) => c.getPointAt(u * i / (path.length - 1)).toArray()); };
/** Down from a point, over whatever is there, `long` of it. */
const fall = (k, from, up, long) => { const zs = BEHIND[k.back], path = [from, ...up], [x0, y0] = path.at(-1); const m = Math.max(3, Math.round(long / 0.09)); for (let i = 1; i <= m; i++) { const y = y0 - long * i / m; path.push([x0 * (1 - 0.3 * i / m), y, -Math.max(at(zs, y) + 0.03, -path.at(-1)[2] * 0.86)]); } return path; };

const STYLES = {
  /** Let down. */
  long: (k) => [...down(k), ...fringe(k), ...beside(k)],
  /** To her chin, turned in at the ends. */
  bob: (k) => [...down({ short: true, inward: true, wavy: 0, many: 7, ...k, long: k.long ?? 0.135 }), ...fringe(k), ...beside({ sides: 0.17, ...k })],
  /** Tied high at the back. */
  pony: (k) => { const d = dir(PI, 0.92), [x, y, z] = on(d, 0.018); return [...pulled(k, [{ d }]), ...tail(k, fall(k, [x, y, z], [[0, y + 0.038, z - 0.050], [0, y + 0.020, z - 0.100]], k.long ?? 0.40), { r: 0.056, n: 7, joints: 9, band: k.band }), ...fringe(k), ...beside(k)]; },
  /** Tied low at her neck, out from under a hat. */
  low: (k) => { const d = dir(PI, 1.86), [, y, z] = on(d, 0.014); return [...pulled(k, [{ d }]), ...tail(k, fall(k, [0, y, z], [[0, y - 0.004, z - 0.040]], k.long ?? 0.30), { r: 0.044, n: 6, joints: 7, band: k.band }), ...fringe(k), ...beside(k)]; },
  /** One plait down her back, or over her shoulder. */
  plait: (k) => { const d = dir(k.over ? k.over * 2.3 : PI, 1.80), p = on(d, 0.014), zs = BEFORE[k.back], L = k.long ?? 0.42, path = k.over ? [p, [k.over * 0.128, 1.63, -0.040], [k.over * 0.138, 1.565, 0.060], ...[1.50, 1.42, 1.34, 1.26].map((y) => [k.over * 0.108, y, at(zs, y) + 0.018])] : fall(k, p, [[0, p[1] - 0.004, p[2] - 0.036]], L); return [...pulled(k, [{ d }]), lock(path, k.fat ?? 0.030, { flat: 1.15, shape: 'plait', joints: 9, loose: 0.85, tip: k.tip }), lock([path.at(-1), path.at(-1).map((v, i) => v + (i === 1 ? -0.03 : 0))], 0.001, { still: true, shape: 'none' }), ...fringe(k), ...beside(k)]; },
  /** One on each side: `high` or low, `tails` how they hang. */
  two: (k) => side.flatMap((s) => { const d = dir(s * (k.high ? 1.95 : 2.15), k.high ? 1.02 : 1.78), p = on(d, 0.016), c = Array.isArray(k.tails) ? k.tails[s > 0 ? 1 : 0] : k.tails, L = k.long ?? 0.34, zs = k.back === 'hood' ? 0.055 : 0.02;
    const path = k.high ? [p, [p[0] + s * 0.050, p[1] + 0.020, p[2] - 0.020], [p[0] + s * (0.092 + (k.wide ?? 0)), p[1] - 0.030, p[2] - 0.036], ...Array.from({ length: 5 }, (_, i) => [p[0] + s * (0.098 + (k.wide ?? 0) - (k.wide ? 0 : 0.010 * i)), p[1] - 0.030 - L * (i + 1) / 5, p[2] - 0.036 - zs * (i + 1) / 5])] : [p, [s * 0.120, p[1] - 0.030, -0.075], [s * 0.142, 1.575, 0.02 * (k.back === 'hood' ? -1 : 1)], ...Array.from({ length: 4 }, (_, i) => { const y = 1.575 - L * (i + 1) / 4; return [s * (0.150 - 0.006 * i), y, Math.min(at(BEFORE[k.back], y) + 0.01, 0.03 + 0.09 * (i + 1))]; })];
    const own = { r: 0.040 * (k.thick ?? 1), n: k.curl ? 1 : 6, joints: k.curl ? 14 : 8, band: k.band, curl: k.curl, color: k.color, tip: c ?? k.tip };
    return [...pulled(k, [{ d, half: s }]), ...(k.braid ? [lock(path, (k.fat ?? 0.030), { flat: 1.1, shape: 'plait', joints: 13, loose: 0.9, color: k.color, tip: c ?? k.tip, ties: k.ties }), ...tail(k, path, { ...own, n: 0 })] : tail(k, path, own))]; }).concat(fringe(k), beside(k)),
  /** Rolled up on top, with bits that got away. */
  bun: (k) => { const d = dir(PI, k.lowBun ? 1.45 : 0.62), p = on(d, 0.014), o = d.map((v) => v * 0.046); return [...pulled(k, [{ d }]), lock([p, p.map((v, i) => v + o[i]), p.map((v, i) => v + o[i] * 2)], k.fat ?? 0.052, { flat: 1, shape: 'ball', joints: 2, loose: 0.30, roll: true, color: k.color }), ...[-2, -1, 0, 1, 2].map((i) => lock([p.map((v, j) => v + o[j] * 0.8), [p[0] + i * 0.030, p[1] + o[1] + 0.024 - 0.010 * Math.abs(i), p[2] + o[2] * 1.4], [p[0] + i * 0.050, p[1] + o[1] + 0.044 - 0.024 * Math.abs(i), p[2] + o[2] * 1.6 - 0.018]], 0.0075, { flat: 1.6, joints: 3, loose: 0.35, roll: true, color: tone(k.color, 0.92 + 0.05 * i) })), ...fringe(k), ...beside(k)]; },
  /** Slept in it. */
  wild: (k) => { const list = [...down({ short: true, wavy: 0, many: 6, ...k, long: 0.075 })]; for (let i = 0; i < 26; i++) { const a = i * 2.4, f = 0.12 + 1.25 * Math.sqrt(i / 26); if (Math.cos(a) > 0.55 && f > 0.75) continue; const d = dir(a, f), p = on(d, 0.004), l = 0.085 + 0.022 * wave(i, 3), up = 0.35 + 0.25 * wave(i, 5); list.push(lock([p, p.map((v, j) => v + (d[j] * 0.8 + (j === 1 ? up : 0)) * l * 0.55), p.map((v, j) => v + (d[j] * 0.95 + (j === 1 ? up * 1.5 : 0)) * l)], 0.0165, { flat: 1.35, joints: 3, loose: 0.22, color: tone(k.color, i % 3 ? 0.92 : 1.2) })); } return [...list, ...fringe(k), ...beside(k)]; },
  /** Up under a hood: all there is to see is round her face. */
  hidden: (k) => [...fringe(k), ...beside(k)],
};

/** How it is done with each outfit. `under`: a hat takes the top of it. What isn't here is worked out from the outfit (`plan`). */
export const DO = {
  magik: { style: 'long', fringe: 'blunt', long: 0.36, sides: 0.26 }, gwenpool: { style: 'bob', fringe: 'swept', long: 0.16 }, nightsilk: { style: 'hidden', fringe: 'swept', sides: 0.14 }, ember: { style: 'long', fringe: 'swept', long: 0.42, sides: 0.24, wavy: 1.2 },
  playertwo: { style: 'two', fringe: 'swept', sides: 0.15, long: 0.24, band: '#6fb3d6' }, astronaut: { style: 'low', sides: 0.20 }, foxbow: { style: 'pony', fringe: 'points', sides: 0.20, long: 0.52, band: '#7a3fc0' }, raven: { style: 'hidden', fringe: 'curtain', sides: 0.30 },
  starfire: { style: 'long', fringe: 'curtain', long: 0.66, sides: 0.30, thick: 1.25, wavy: 1.0 }, tidecaller: { style: 'long', fringe: 'curtain', long: 0.44, sides: 0.22, wavy: 1.1 }, tidewinter: { style: 'pony', fringe: 'curtain', long: 0.40, sides: 0.24, band: '#4f9be0' },
  campus: { style: 'long', fringe: 'swept', long: 0.32, sides: 0.20 }, suit: { style: 'low', fringe: 'swept', sides: 0.16, long: 0.34 }, president: { style: 'two', fringe: 'swept', sides: 0.14, long: 0.26, band: '#c8242f' }, bikini: { style: 'long', fringe: 'curtain', long: 0.46, sides: 0.24, wavy: 1.4 },
  dinosaur: { style: 'two', braid: true, fringe: 'swept', long: 0.24, fat: 0.026, band: '#f0c04a' }, jinx: { style: 'two', braid: true, high: true, fringe: 'swept', long: 1.12, sides: 0.30, fat: 0.036, band: '#d9b04a', tails: '#74b4f5', ties: [[0.35, '#d9b04a', 1.12], [0.68, '#d9b04a', 1.05]] },
  harley: { style: 'two', high: true, fringe: 'curtain', long: 0.20, thick: 1.15, wide: 0.02, sides: 0.13, band: '#1d1b22', tails: ['#3f74d6', '#d23a58'], tipFrom: 0.22 }, toph: { style: 'bun', fringe: 'points', sides: 0.20, fat: 0.062 }, yeti: { style: 'hidden', fringe: 'points', sides: 0.18 },
  icequeen: { style: 'plait', over: 1, fringe: 'swept', sides: 0.12, fat: 0.034 }, champion: { style: 'long', fringe: 'curtain', long: 0.34, sides: 0.20, wavy: 1.6 }, neon: { style: 'pony', fringe: 'swept', long: 0.34, sides: 0.18, band: '#e83f9a' }, rescue: { style: 'low', sides: 0.18, band: '#c8242f' },
  aviator: { style: 'bob', fringe: 'swept' }, felicia: { style: 'long', fringe: 'swept', long: 0.50, sides: 0.30, thick: 1.15, wavy: 1.1 }, ramona: { style: 'bob', fringe: 'points', long: 0.15 },
  makima: { style: 'plait', fringe: 'points', sides: 0.20, long: 0.40, band: '#23232a' }, yorha: { style: 'bob', fringe: 'points', long: 0.12 }, miku: { style: 'two', high: true, fringe: 'points', long: 0.92, sides: 0.26, thick: 1.55, wide: 0.03, band: null }, zerotwo: { style: 'long', fringe: 'blunt', long: 0.52, sides: 0.26 },
  lara: { style: 'plait', fringe: 'curtain', sides: 0.18, long: 0.56 }, chunli: { style: 'bun', noBun: true, fringe: 'points', sides: 0.17 }, peach: { style: 'long', fringe: 'swept', long: 0.42, sides: 0.24, wavy: 1.4, thick: 1.1 }, tracer: { style: 'wild', fringe: 'points', sides: 0.13 },
  dva: { style: 'long', fringe: 'points', long: 0.46, sides: 0.20 }, widow: { style: 'long', fringe: 'swept', long: 0.44, sides: 0.24 }, mantis: { style: 'long', fringe: 'blunt', long: 0.46, sides: 0.26 }, catwoman: { style: 'hidden', fringe: 'points', sides: 0.15 }, wonder: { style: 'long', fringe: 'curtain', long: 0.46, sides: 0.26, wavy: 1.2 },
  bride: { style: 'long', fringe: 'curtain', long: 0.36, sides: 0.24 }, sailor: { style: 'two', high: true, fringe: 'curtain', long: 0.86, sides: 0.18, band: null, thick: 0.85 }, nami: { style: 'long', fringe: 'swept', long: 0.48, sides: 0.24, wavy: 1.3 }, kim: { style: 'long', fringe: 'swept', long: 0.50, sides: 0.26, thick: 1.15 },
  swim: { style: 'long', fringe: 'curtain', long: 0.44, sides: 0.26, wavy: 1.4 }, polka: { style: 'long', fringe: 'curtain', long: 0.66, sides: 0.42, wavy: 1.7, thick: 1.1 }, nightswim: { style: 'long', fringe: 'slick', long: 0.44, wavy: 0.4 }, denim: { style: 'pony', fringe: 'curtain', long: 0.46, sides: 0.24, wavy: 1.3 },
  gingerbread: { style: 'two', curl: 4.6, fringe: 'swept', long: 0.62, thick: 1.0, wide: 0.075, high: true, sides: 0.10, band: '#2f7f4f' },
  goddess: { style: 'plait', over: 1, fringe: 'curtain', sides: 0.24, long: 0.46, fat: 0.034, band: '#e0aa38' },
  santalily: { style: 'long', fringe: 'swept', long: 0.58, sides: 0.30, wavy: 1.9, thick: 1.15, stripe: '#f0d078', sideColor: '#f0d078' },
  homexmas: { style: 'long', fringe: 'curtain', long: 0.52, sides: 0.24, wavy: 2.6, thick: 1.15 },
  mononoke: { style: 'hidden', fringe: 'curtain', sides: 0.19 }, labday: { style: 'pony', fringe: 'swept', long: 0.38, sides: 0.20 },
  phoenix: { style: 'long', fringe: 'swept', long: 0.52, sides: 0.30, thick: 1.2, wavy: 1.2 }, psylocke: { style: 'long', fringe: 'blunt', long: 0.58, sides: 0.34, sideColor: '#8a3f9c' }, rogue: { style: 'long', fringe: 'swept', long: 0.46, sides: 0.28, wavy: 1.6, thick: 1.15, streak: { color: '#f4f0ea' }, sideColor: '#f1ede6' },
  sue: { style: 'long', fringe: 'swept', long: 0.38, sides: 0.22 }, gwensummer: { style: 'bob', fringe: 'swept', long: 0.17 }, catsummer: { style: 'long', fringe: 'swept', long: 0.54, sides: 0.32, thick: 1.15, wavy: 1.1 }, magiksummer: { style: 'long', fringe: 'blunt', long: 0.50, sides: 0.36 }, beachday: { style: 'long', fringe: 'curtain', long: 0.50, sides: 0.30, wavy: 1.5, streak: { color: '#2f4390', at: (a) => a > 0.9 } },
};
/** Her own way of doing it: high, tied, and never quite all of it. */
const USUAL = { style: 'pony', fringe: 'swept', long: 0.44, sides: 0.22 }, HATTED = { style: 'low', fringe: 'swept', long: 0.32, sides: 0.22 };

/** What there is to know about it: `id` the outfit, `color` of it, `hood`: whether one hangs down her back, `hat`: whether something covers the top. */
export function plan(id, whole, { color, tip = null, hood = true, hat = false }) { return { band: '#2b2630', ...(DO[id] ?? (hat || whole?.under ? HATTED : USUAL)), color, tip, back: hood ? 'hood' : 'bare' }; }
/** All of her locks, and the cap under them. */
export function locks(k) { const list = STYLES[k.style](k).filter((s) => s.shape !== 'none' && !(k.noBun && s.roll)); for (const s of list) { s.color ??= k.color; s.back = k.back; } return list; }

/** The cap: close to her skull, in stripes from the crown down to where her hair begins. Plain triangles: [points, colours]. */
const EDGE = [[0, 1.806], [0.75, 1.792], [1.12, 1.752], [1.32, 1.690], [1.55, 1.712], [1.85, 1.715], [2.1, 1.655], [2.5, 1.615], [PI, 1.600]];
export function cap(color) {
  const edge = (a) => { a = Math.abs(a); for (let i = 1; i < EDGE.length; i++) if (a <= EDGE[i][0]) return lerp(EDGE[i - 1][1], EDGE[i][1], (a - EDGE[i - 1][0]) / (EDGE[i][0] - EDGE[i - 1][0])); return EDGE.at(-1)[1]; }, N = 30, M = 6, p = [], c = [], q = new THREE.Color(color), tint = new THREE.Color();
  const P = (i, j) => { const a = (i / N) * 2 * PI - PI, e = edge(a), low = e >= MID[1] ? Math.acos((e - MID[1]) / R[1]) : PI / 2, d = dir(a, low * Math.min(1, j / (M - 1))), t = j === M ? 0.001 : 0.011 + 0.003 * (i % 2); const v = on(d, t); if (e < MID[1] && j >= M - 1) v[1] = e; else if (j >= M - 1) v[1] = e; return v; };
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { tint.copy(q).multiplyScalar(0.74 + 0.10 * (i % 2) + 0.06 * wave(i)); for (const [x, y] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { p.push(...P(i + x, j + y)); c.push(tint.r, tint.g, tint.b); } }
  return { p, c };
}
/** Which way a lock faces: out from her skull, and straight out where it hangs. */
export const faces = ([x, y, z], v = new THREE.Vector3()) => v.set(x, Math.max(0, y - MID[1]), z - MID[2]).normalize();
