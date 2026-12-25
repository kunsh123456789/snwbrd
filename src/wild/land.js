import { hillside, HILLSIDE_GLSL, RIDE_Y, TERRACE } from '../resort/runs.js';
import { YARD, land } from '../resort/land.js';
import { SUMS_GLSL, clamp, hash, lerp, noise, step } from './sums.js';
import { POOL, REGIONS_GLSL, canyon, inCrack, lay, much, poolIn, regionAt, river, riverIce } from './regions.js';
import { ORDER, SITE, SITES, SITES_GLSL, into, owned, shapeOf } from './sites.js';
export { noise };

/**
 * The land outside the village. It falls away from the village on every side and never ends: whichever way she leaves, it is
 * downhill, over ridges and hollows that come out of a few sums, the same every time. World metres throughout.
 * The graphics card does the same sums for what is far off (WILD_GLSL), so the two must stay alike.
 */
export const BOX = { x: YARD.half, z0: TERRACE.z + YARD.z0, z1: TERRACE.z + YARD.z1 };   // the village's own snow (Yard.js)
const PISTE = { x: 55, z0: -112, z1: 760, top: 1 }; // `top`: from there down the hill's own snow lies on it (sim/Terrain.js), and this must keep under it
const GRADE = 0.27, START = 0.05, BEND = 0.0026, EASE = (GRADE - START) / (2 * BEND); // how steep it is in the end, and at first; m until it is. At first it goes as the shoulders of the hill do (render/Scenery.js)
const ROLLS = [[620, 60, 1], [210, 16, 2], [74, 5, 3], [27, 1.5, 4]];   // m across, m high, and a number of its own
/** What makes it a mountain and not a ramp. Long steps: an easy stretch, then a steep face. Bands of rock across the way, with a wind lip on top and a steep run-out under them. Gullies that lead down and out. Fields of pillows. */
const STEP = { long: 520, high: 38, easy: 0.7 }, BAND = { every: 150, high: 13, edge: 119, sheer: 2.4, share: 0.56 }, GULLY = { wide: 74, inner: 150 }, PILLOW = { size: 8.5, high: 2.1 };
const TARN = { every: 380, r: [24, 36], flat: 0.1 };    // frozen lakes: one at most in a square of so many metres
const WILDER = { more: 0.08, by: 2600 };                 // how much steeper it is in the end than it was at first, and m until half of that
const BLEND = 60, RIDGE = 600;                          // m over which hill and village run together; m in which the hill's flank dies away
const box = (x, z, hw, z0, z1) => { const a = Math.abs(x) - hw, b = Math.max(z0 - z, z - z1); return a > 0 && b > 0 ? Math.sqrt(a * a + b * b) : Math.max(a, b); };
/** Is this on the village's own snow? */
export const inVillage = (x, z, by = 0) => Math.abs(x) < BOX.x - by && z > BOX.z0 + by && z < BOX.z1 - by;
/** m from the village and the piste, 0 on them. */
export function outside(x, z) { const a = box(x, z, BOX.x, BOX.z0, BOX.z1), b = box(x, z, PISTE.x, PISTE.z0, PISTE.z1), h = Math.max(BLEND - Math.abs(a - b), 0) / BLEND; return Math.max(0, Math.min(a, b) - h * h * BLEND / 4); }
export const fall = (d) => (d < EASE ? d * (START + BEND * d) : GRADE * d - BEND * EASE * EASE) + WILDER.more * d * d / (d + WILDER.by);
/** How wild it is there: the cliffs grow, the further out. */
const wilder = (d) => 1 + 0.55 * step(700, 4500, d);

/** 0 to 1 and back to 0 over one band of rock: `u` m into it. */
function band(u) { const { edge, sheer, share, every } = BAND; if (u < edge) return 0.93 * u / edge + 0.07 * step(edge - 9, edge, u); u -= edge; if (u < sheer) return 1 - share * u / sheer; const s = 1 - (u - sheer) / (every - edge - sheer); return (1 - share) * s * s; }
/** How much of a cliff there is here, 0 to 1: they run out to both sides, so there is always a way round. */
const cliffs = (x, z) => step(0.02, 0.17, noise(x, z, 260, 34));
/** The gullies of one ring round the village: `k` says how far out, and each ring has twice as many as the one inside it. */
function ring(k, a, r, wander) {
  const n = Math.round(Math.PI * 2 * GULLY.inner * 2 ** k / GULLY.wide), u = (a / (Math.PI * 2) + 0.5) * n + wander / GULLY.wide * (GULLY.inner * 2 ** k / r), c = Math.floor(u), i = ((c % n) + n) % n; if (hash(i, k, 41) > 0.5) return 0;
  const w = 10 + 5 * hash(i, k, 42), v = (u - c - 0.5) * GULLY.wide * r / (GULLY.inner * 2 ** k) / w, q = 1 - v * v; return q > 0 ? -(2.6 + 2.6 * hash(i, k, 43)) * q * q : 0;
}
const MID = (BOX.z0 + BOX.z1) / 2;
function gullies(x, z) {
  const on = step(-0.08, 0.1, noise(x, z, 330, 44)); if (on <= 0) return 0; const o = round(x, z), r = Math.max(GULLY.inner, o.r), a = o.a, t = Math.log2(r / GULLY.inner), k = Math.floor(t), m = step(0.8, 1, t - k), wander = 46 * noise(x, z, 170, 45);
  return on * ((m < 1 ? (1 - m) * ring(k, a, r, wander) : 0) + (m > 0 ? m * ring(k + 1, a, r, wander) : 0));
}
const _round = { x: NaN, z: NaN, a: 0, r: 0 };
/** Which way and how far it is from the middle of the village. */
function round(x, z) { if (_round.x !== x || _round.z !== z) { _round.x = x; _round.z = z; _round.a = Math.atan2(x, z - MID); _round.r = Math.sqrt(x * x + (z - MID) * (z - MID)); } return _round; }
/** All that is laid over the plain fall of it, `d` m out. */
function relief(x, z, d, fine) {
  let c = (d + 130 * noise(x, z, 700, 31)) / STEP.long; c -= Math.floor(c); let h = STEP.high * (c < STEP.easy ? c / STEP.easy : 1 - step(STEP.easy, 1, c));
  const rock = cliffs(x, z); if (rock > 0) { const b = (d + 70 * noise(x, z, 210, 32) + 13 * noise(x, z, 43, 33)) / BAND.every, n = Math.floor(b); h += BAND.high * wilder(d) * rock * (0.35 + 0.65 * hash(n, 7, 35)) * band((b - n) * BAND.every); }
  h += gullies(x, z) + lay(x, z, d, round(x, z), fine);
  if (fine > 3) { const soft = step(0.13, 0.24, noise(x, z, 150, 51)); if (soft > 0) h += soft * PILLOW.high * noise(x, z, PILLOW.size, 52); }
  return h;
}
const tarns = new Map();
/** The frozen lake in the square of land this is in, or null: { x, z, r, y }. */
export function tarnAt(x, z) {
  const i = Math.floor(x / TARN.every), j = Math.floor(z / TARN.every), key = i * 65536 + j; let t = tarns.get(key); if (t !== undefined) return t; if (tarns.size > 2000) tarns.clear();
  const cx = (i + 0.3 + 0.4 * hash(i, j, 62)) * TARN.every, cz = (j + 0.3 + 0.4 * hash(i, j, 63)) * TARN.every, d = outside(cx, cz); t = hash(i, j, 61) < 0.45 && d > 170 && !siteNear(cx, cz, 62) ? { x: cx, z: cz, r: lerp(...TARN.r, hash(i, j, 64)) } : null;
  if (t) t.y = plain(cx, cz, d, ROLLS.length); tarns.set(key, t); return t;
}
/** Which sort of land this is: { kind, w } (regions.js). */
export const region = (x, z) => regionAt(x, z, outside(x, z));
/** How deep the bed of a frozen river lies here, m (under 0 inside it); how much of a crack in a glacier there is; how high up the wall of a canyon this is, m. */
export const riverAt = (x, z) => { if (siteNear(x, z, 0)) return 0; const d = outside(x, z); return river(x, z, round(x, z), d) * (1 - much(regionAt(x, z, d), 'canyon')); };
export const inCracks = (x, z) => { if (siteNear(x, z, 0)) return 0; const d = outside(x, z); return inCrack(x, z, regionAt(x, z, d), d); };
export const wallAt = (x, z) => { if (siteNear(x, z, 0)) return 0; const d = outside(x, z), r = regionAt(x, z, d); return r.kind === 'canyon' ? r.w * canyon(x, z, round(x, z)) + 6 : 0; };
const sites = new Map();
/** What there is to be reached in the square of land this is in, or null: { kind, name, id, x, z, r, y, dir, slope }. */
export function siteAt(x, z) {
  const i = Math.floor(x / SITE), j = Math.floor(z / SITE), key = i * 65536 + j; let s = sites.get(key); if (s !== undefined) return s; if (sites.size > 2000) sites.clear();
  const cx = (i + 0.5) * SITE + 116 * (hash(i, j, 112) - 0.5), cz = (j + 0.5) * SITE + 116 * (hash(i, j, 113) - 0.5), kind = ORDER[(((i + 3 * j) % 8) + 8) % 8], d = outside(cx, cz); s = null;
  if (d > SITES[kind].r + 110 && hash(i, j, 111) < 0.86) { // it lies the way the land does there, by and large
    const o = 45, at = (a, b) => plain(cx + a, cz + b, outside(cx + a, cz + b), 1), a = at(-o, 0) - at(o, 0), b = at(0, -o) - at(0, o), l = Math.hypot(a, b) || 1;
    s = { kind, ...SITES[kind], id: `${i},${j}`, x: cx, z: cz, y: at(0, 0), dir: { x: a / l, z: b / l }, slope: clamp(l / (2 * o), 0.22, 0.31) };
  }
  sites.set(key, s); return s;
}
/** Is one of them within `room` m? */
export function siteNear(x, z, room = 0) { for (const a of [-1, 1]) for (const b of [-1, 1]) { const s = siteAt(x + a * room, z + b * room); if (s && Math.hypot(s.x - x, s.z - z) < s.r + room) return s; } return null; }
/** Those round a place, the nearest first. */
export function sitesRound(x, z, far) { const out = []; for (let j = Math.floor((z - far) / SITE); j <= (z + far) / SITE; j++) for (let i = Math.floor((x - far) / SITE); i <= (x + far) / SITE; i++) { const s = siteAt((i + 0.5) * SITE, (j + 0.5) * SITE); if (s) { const d = Math.hypot(s.x - x, s.z - z); if (d < far) out.push([d, s]); } } return out.sort((a, b) => a[0] - b[0]).map((e) => e[1]); }
const pools = new Map();
/** The warm pool in this bit of the hot springs, or null: { x, z, r, y }: `y` is its water. */
export function poolAt(x, z) {
  const i = Math.floor(x / POOL.every), j = Math.floor(z / POOL.every), key = i * 65536 + j; let t = pools.get(key); if (t !== undefined) return t; if (pools.size > 4000) pools.clear();
  t = poolIn(i, j); if (t) { const d = outside(t.x, t.z), r = regionAt(t.x, t.z, d); if (r.kind !== 'springs' || r.w < 0.75 || riverIce(t.x, t.z, round(t.x, t.z), d) > 0 || siteNear(t.x, t.z, 8) || tarnAt(t.x, t.z)) t = null; else { const e = 2; t = { ...t, y: 0 }; t.y = Math.min(plain(t.x, t.z, d, 4), plain(t.x + e, t.z, d, 4), plain(t.x - e, t.z, d, 4), plain(t.x, t.z + e, d, 4), plain(t.x, t.z - e, d, 4)) - 0.15; } }
  pools.set(key, t); return t;
}
/** 1 on a frozen lake, 0 off it. */
export function onTarn(x, z) { const t = tarnAt(x, z); return t ? 1 - step(t.r * 0.92, t.r, Math.hypot(x - t.x, z - t.z) + 5 * noise(x, z, 19, 65)) : 0; }
function plain(x, z, d, fine) {
  const level = Math.max(z, PISTE.z0), base = hillside(level), foot = Math.min(base, RIDE_Y), wide = step(8, 120, d);
  let h = foot + (base - foot) * Math.exp(-d / RIDGE) + 0.9 * step(0, 3, Math.max(Math.abs(x) - 123, z - TERRACE.z - 259)) * (1 - step(0, 45, d)) - fall(d) - 3 * step(0, 4, -box(x, z, PISTE.x, PISTE.top, PISTE.z1));
  for (let i = 0; i < fine; i++) { const o = ROLLS[i]; h += wide * o[1] * noise(x, z, o[0], o[2]); }
  const far = step(40, 170, d); return far > 0 ? h + far * relief(x, z, d, fine) : h;
}

/** The land without what stands up from it. `fine`: how many of the rolls count. */
export function ground(x, z, fine = ROLLS.length) {
  if (inVillage(x, z)) return RIDE_Y + land(x, z - TERRACE.z);
  const s = siteAt(x, z), own = s ? owned(s, x, z) : 0; let h = own < 1 ? plain(x, z, outside(x, z), fine) : 0;
  if (own > 0) { const [u, v] = into(s, x, z); return lerp(h, s.y - s.slope * u + shapeOf(s.kind, u, v), own); }
  if (fine > 3 && region(x, z).kind === 'springs') { const p = poolAt(x, z); if (p) { const e = Math.hypot(x - p.x, z - p.z), k = 1 - step(p.r + 0.4, p.r + 5, e); return k > 0 ? lerp(h, p.y + 0.12 - 0.3 * (1 - step(p.r - 0.9, p.r + 0.5, e)), k) : h; } } // a rim, and the water in it
  const t = tarnAt(x, z); if (!t) return h; const k = 1 - step(t.r, t.r * 1.75, Math.hypot(x - t.x, z - t.z)); return k > 0 ? lerp(h, t.y + (h - t.y) * TARN.flat, k) : h;
}
/** How steep it is just here, m down for each m across. */
export function steepness(x, z, e = 0.6) { return Math.hypot(ground(x + e, z) - ground(x - e, z), ground(x, z + e) - ground(x, z - e)) / (2 * e); }
/** Which way is down from here, by and large: a unit vector { x, z }. */
export function downhill(x, z, over = 14) { const a = ground(x - over, z, 3) - ground(x + over, z, 3), b = ground(x, z - over, 3) - ground(x, z + over, 3), l = Math.hypot(a, b) || 1; return { x: a / l, z: b / l, steep: l / (2 * over) }; }
/** How thick the firs stand, 0 in a clearing to 1. */
const THICK = { forest: 1, glacier: 0.06, springs: 0.45, burnt: 0.75, canyon: 0.3 };
export function woods(x, z) {
  const d = outside(x, z), r = regionAt(x, z, d), own = r.w > 0 ? r : null, s = siteAt(x, z); let k = step(-0.06, 0.2, noise(x, z, 190, 11) + 0.35 * noise(x, z, 60, 12));
  if (own) k = lerp(k, own.kind === 'forest' ? 1 : own.kind === 'burnt' ? 0.75 : k * THICK[own.kind], own.w); return k * step(30, 90, d) * (1 - onTarn(x, z)) * (s ? 1 - step(0, 0.3, owned(s, x, z)) : 1) * (1 - riverIce(x, z, round(x, z), d));
}
/** What the snow is like: { powder, ice }, 0 to 1. */
export function snowAt(x, z, out = {}) {
  const d = outside(x, z), wide = step(4, 30, d), r = regionAt(x, z, d), s = d > 160 ? siteAt(x, z) : null, own = s ? owned(s, x, z) : 0, patch = noise(x, z, 46, 21) + 0.12 * noise(x, z, 9, 22); let ice = wide * step(0.31, 0.36, patch);
  if (r.w > 0) { if (r.kind === 'glacier') ice = Math.max(ice, r.w * 0.85 * step(-0.05, 0.1, patch), inCrack(x, z, r, d)); else if (r.kind === 'springs') ice *= 1 - r.w; }
  ice = Math.max(ice * (1 - own), 0.95 * onTarn(x, z), own < 1 && d > 150 ? (1 - own) * (1 - much(r, 'canyon')) * riverIce(x, z, round(x, z), d) : 0);
  let powder = wide * step(-0.04, 0.08, noise(x, z, 88, 23) + 0.2 * noise(x, z, 17, 24)); if (r.w > 0) powder = r.kind === 'springs' ? lerp(powder, 0.55, r.w) : r.kind === 'burnt' ? powder * (1 - 0.8 * r.w) : powder; // slush, and ash
  out.powder = powder * (1 - ice); out.ice = ice; out.ash = much(r, 'burnt'); out.red = much(r, 'canyon'); return out;
}

/** How far the mountains round it all have to come along with somebody at x, z for them never to be reached: { x, y, z }. */
export function shift(x, z, out) {
  const cx = clamp(x, -BOX.x, BOX.x), cz = clamp(z, BOX.z0, BOX.z1), dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz), go = Math.max(0, d - 30), far = go * go / (go + 90);
  return out.set(d ? dx / d * far : 0, -(fall(d) - fall(d - far)), d ? dz / d * far : 0);
}

const f = (v) => v.toFixed(4);
export const WILD_GLSL = `${HILLSIDE_GLSL}${SUMS_GLSL}
  float wBox(vec2 p, float hw, float z0, float z1) { vec2 q = vec2(abs(p.x) - hw, max(z0 - p.y, p.y - z1)); return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
  float wVillage(vec2 p) { return wBox(p, ${f(BOX.x)}, ${f(BOX.z0)}, ${f(BOX.z1)}); }
  float wPiste(vec2 p) { return wBox(p, ${f(PISTE.x)}, ${f(PISTE.z0)}, ${f(PISTE.z1)}); }
  float wOutside(vec2 p) { float a = wVillage(p), b = wPiste(p), h = max(${f(BLEND)} - abs(a - b), 0.0) / ${f(BLEND)}; return max(0.0, min(a, b) - h * h * ${f(BLEND / 4)}); }
  float wBand(float u) { if (u < ${f(BAND.edge)}) return 0.93 * u / ${f(BAND.edge)} + 0.07 * smoothstep(${f(BAND.edge - 9)}, ${f(BAND.edge)}, u); u -= ${f(BAND.edge)}; if (u < ${f(BAND.sheer)}) return 1.0 - ${f(BAND.share)} * u / ${f(BAND.sheer)}; float s = 1.0 - (u - ${f(BAND.sheer)}) / ${f(BAND.every - BAND.edge - BAND.sheer)}; return ${f(1 - BAND.share)} * s * s; }
  float wRing(int k, float a, float r, float wander) {
    float own = ${f(GULLY.inner)} * exp2(float(k)), n = floor(6.2831853 * own / ${f(GULLY.wide)} + 0.5), u = (a / 6.2831853 + 0.5) * n + wander / ${f(GULLY.wide)} * (own / r), c = floor(u); int i = int(c - n * floor(c / n) + 0.5); if (wHash(ivec2(i, k), 41u) > 0.5) return 0.0;
    float w = 10.0 + 5.0 * wHash(ivec2(i, k), 42u), v = (u - c - 0.5) * ${f(GULLY.wide)} * r / own / w, q = max(1.0 - v * v, 0.0); return -(2.6 + 2.6 * wHash(ivec2(i, k), 43u)) * q * q;
  }
  float wGullies(vec2 p) {
    float on = smoothstep(-0.08, 0.1, wNoise(p, 330.0, 44u)); if (on <= 0.0) return 0.0; vec2 q = vec2(p.x, p.y - ${f(MID)}); float r = max(${f(GULLY.inner)}, length(q)), a = atan(q.x, q.y), t = log2(r / ${f(GULLY.inner)}), k = floor(t), m = smoothstep(0.8, 1.0, t - k), wander = 46.0 * wNoise(p, 170.0, 45u);
    return on * ((m < 1.0 ? (1.0 - m) * wRing(int(k), a, r, wander) : 0.0) + (m > 0.0 ? m * wRing(int(k) + 1, a, r, wander) : 0.0));
  }
  ${REGIONS_GLSL}${SITES_GLSL}
  float wRelief(vec2 p, float d, float px) {
    float c = fract((d + 130.0 * wNoise(p, 700.0, 31u)) / ${f(STEP.long)}), h = ${f(STEP.high)} * (c < ${f(STEP.easy)} ? c / ${f(STEP.easy)} : 1.0 - smoothstep(${f(STEP.easy)}, 1.0, c));
    if (px < 60.0) { float rock = smoothstep(0.02, 0.17, wNoise(p, 260.0, 34u)); if (rock > 0.0) { float b = (d + 70.0 * wNoise(p, 210.0, 32u) + 13.0 * wNoise(p, 43.0, 33u)) / ${f(BAND.every)}, n = floor(b); h += ${f(BAND.high)} * (1.0 + 0.55 * smoothstep(700.0, 4500.0, d)) * rock * (0.35 + 0.65 * wHash(ivec2(int(n), 7), 35u)) * wBand((b - n) * ${f(BAND.every)}); } }
    if (px < 12.0) h += wGullies(p); h += wLay(p, d, vec2(p.x, p.y - ${f(MID)}), px);
    if (px < 5.0) { float soft = smoothstep(0.13, 0.24, wNoise(p, 150.0, 51u)); if (soft > 0.0) h += soft * ${f(PILLOW.high)} * wNoise(p, ${f(PILLOW.size)}, 52u); }
    return h;
  }
  float wPlain(vec2 p, float d, float px) { // px: how big a pixel or a vertex cell is here; anything finer is left out
    float base = hillside(max(p.y, ${f(PISTE.z0)})), foot = min(base, ${f(RIDE_Y)}), wide = smoothstep(8.0, 120.0, d);
    float h = foot + (base - foot) * exp(-d / ${f(RIDGE)}) + 0.9 * smoothstep(0.0, 3.0, max(abs(p.x) - 123.0, p.y - ${f(TERRACE.z + 259)})) * (1.0 - smoothstep(0.0, 45.0, d)) - (d < ${f(EASE)} ? d * (${f(START)} + ${BEND} * d) : ${f(GRADE)} * d - ${f(BEND * EASE * EASE)}) - ${f(WILDER.more)} * d * d / (d + ${f(WILDER.by)}) - 3.0 * smoothstep(0.0, 4.0, -wBox(p, ${f(PISTE.x)}, ${f(PISTE.top)}, ${f(PISTE.z1)}));
    ${ROLLS.map(([size, high, n]) => `if (px < ${f(size * 0.5)}) h += wide * ${f(high)} * wNoise(p, ${f(size)}, ${n}u) * (1.0 - smoothstep(${f(size * 0.2)}, ${f(size * 0.5)}, px));`).join('\n    ')}
    float far = smoothstep(40.0, 170.0, d); return far > 0.0 ? h + far * wRelief(p, d, px) : h;
  }
  vec3 wTarn(vec2 p) { // the frozen lake in this square: its middle and how big, or nothing
    ivec2 c = ivec2(floor(p / ${f(TARN.every)})); if (wHash(c, 61u) >= 0.45) return vec3(0.0); vec2 at = (vec2(c) + 0.3 + 0.4 * vec2(wHash(c, 62u), wHash(c, 63u))) * ${f(TARN.every)};
    return wOutside(at) > 170.0 && !wTaken(at) ? vec3(at, ${f(TARN.r[0])} + ${f(TARN.r[1] - TARN.r[0])} * wHash(c, 64u)) : vec3(0.0);
  }
  float wGround(vec2 p, float d, float px) {
    float h = wPlain(p, d, px); if (px < 90.0) h = wSites(p, h); if (px > 20.0) return h; vec3 t = wTarn(p); if (t.z <= 0.0) return h; float off = distance(p, t.xy); if (off > t.z * 1.75) return h;
    float y = wPlain(t.xy, wOutside(t.xy), 0.0); return mix(h, y + (h - y) * ${f(TARN.flat)}, 1.0 - smoothstep(t.z, t.z * 1.75, off));
  }
  float wOnTarn(vec2 p) { vec3 t = wTarn(p); return t.z > 0.0 ? 1.0 - smoothstep(t.z * 0.92, t.z, distance(p, t.xy) + 5.0 * wNoise(p, 19.0, 65u)) : 0.0; }
  float wWoods(vec2 p, float d) { return smoothstep(-0.06, 0.2, wNoise(p, 190.0, 11u) + 0.35 * wNoise(p, 60.0, 12u)) * smoothstep(30.0, 90.0, d) * (1.0 - wOnTarn(p)); }
  float wIce(vec2 p, float d) { return max(smoothstep(4.0, 30.0, d) * smoothstep(0.31, 0.36, wNoise(p, 46.0, 21u) + 0.12 * wNoise(p, 9.0, 22u)), 0.95 * wOnTarn(p)); }
  float wPowder(vec2 p, float d) { return smoothstep(4.0, 30.0, d) * smoothstep(-0.04, 0.08, wNoise(p, 88.0, 23u) + 0.2 * wNoise(p, 17.0, 24u)); }`;

/** Snow with ash on it, or with the red of the rock: `dust`: how much of each. */
export const DUST_GLSL = `
  vec3 dusted(vec3 c, vec2 dust, float n) { c = mix(c, vec3(0.30, 0.285, 0.29) * (0.75 + 0.5 * n), dust.x * smoothstep(0.12, 0.62, n + 0.25)); return mix(c, c * vec3(1.02, 0.80, 0.68), dust.y * (0.35 + 0.65 * smoothstep(0.35, 0.7, n))); }`;
/** Bare rock where the land is too steep for snow to lie: its colour, and how much of it shows. `N`: the name of a noise from 0 to 1. */
export const cragGlsl = (N) => `
  vec4 crag(vec2 p, float y, float grade) {
    float a = dot(p, vec2(0.62, 0.55)), show = smoothstep(0.86, 1.2, grade + 0.55 * (${N}(p * 0.45 + 7.0) - 0.5) + 0.3 * (${N}(p * 1.9) - 0.5)); if (show <= 0.0) return vec4(0.0);
    show *= 1.0 - 0.95 * smoothstep(0.62, 0.74, ${N}(vec2(a * 0.7, y * 1.7))); float bed = ${N}(vec2(a * 0.25 + 3.0, y * 2.4)), chip = ${N}(vec2(a * 2.6, y * 3.7)), split = smoothstep(0.42, 0.5, abs(${N}(vec2(a * 1.1, y * 0.45)) - 0.5) + 0.44);
    return vec4(mix(vec3(0.13, 0.105, 0.12), vec3(0.40, 0.33, 0.32), step(0.45, bed) * 0.55 + 0.45 * chip) * (0.55 + 0.45 * split), show);
  }`;
