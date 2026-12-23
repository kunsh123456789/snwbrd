import { hillside, HILLSIDE_GLSL, RIDE_Y, TERRACE } from '../resort/runs.js';
import { YARD, land } from '../resort/land.js';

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
const BLEND = 60, RIDGE = 600;                          // m over which hill and village run together; m in which the hill's flank dies away
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;

const hash = (i, j, n) => { let h = Math.imul(i + 5000, 374761393) ^ Math.imul(j + 5000, 668265263) ^ Math.imul(n, 1103515245); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Smooth noise, -0.5 to 0.5. */
export function noise(x, z, size, n) {
  const u = x / size, v = z / size, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, a = f * f * f * (f * (f * 6 - 15) + 10), b = g * g * g * (g * (g * 6 - 15) + 10);
  return (hash(i, j, n) * (1 - a) + hash(i + 1, j, n) * a) * (1 - b) + (hash(i, j + 1, n) * (1 - a) + hash(i + 1, j + 1, n) * a) * b - 0.5;
}
const box = (x, z, hw, z0, z1) => { const a = Math.abs(x) - hw, b = Math.max(z0 - z, z - z1); return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0); };
/** Is this on the village's own snow? */
export const inVillage = (x, z, by = 0) => Math.abs(x) < BOX.x - by && z > BOX.z0 + by && z < BOX.z1 - by;
/** m from the village and the piste, 0 on them. */
export function outside(x, z) { const a = box(x, z, BOX.x, BOX.z0, BOX.z1), b = box(x, z, PISTE.x, PISTE.z0, PISTE.z1), h = Math.max(BLEND - Math.abs(a - b), 0) / BLEND; return Math.max(0, Math.min(a, b) - h * h * BLEND / 4); }
export const fall = (d) => (d < EASE ? d * (START + BEND * d) : GRADE * d - BEND * EASE * EASE);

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
  const on = step(-0.08, 0.1, noise(x, z, 330, 44)); if (on <= 0) return 0; const dz = z - MID, r = Math.max(GULLY.inner, Math.hypot(x, dz)), a = Math.atan2(x, dz), t = Math.log2(r / GULLY.inner), k = Math.floor(t), m = step(0.8, 1, t - k), wander = 46 * noise(x, z, 170, 45);
  return on * ((m < 1 ? (1 - m) * ring(k, a, r, wander) : 0) + (m > 0 ? m * ring(k + 1, a, r, wander) : 0));
}
/** All that is laid over the plain fall of it, `d` m out. */
function relief(x, z, d, fine) {
  let c = (d + 130 * noise(x, z, 700, 31)) / STEP.long; c -= Math.floor(c); let h = STEP.high * (c < STEP.easy ? c / STEP.easy : 1 - step(STEP.easy, 1, c));
  const rock = cliffs(x, z); if (rock > 0) { const b = (d + 70 * noise(x, z, 210, 32) + 13 * noise(x, z, 43, 33)) / BAND.every, n = Math.floor(b); h += BAND.high * rock * (0.35 + 0.65 * hash(n, 7, 35)) * band((b - n) * BAND.every); }
  h += gullies(x, z);
  if (fine > 3) { const soft = step(0.13, 0.24, noise(x, z, 150, 51)); if (soft > 0) h += soft * PILLOW.high * noise(x, z, PILLOW.size, 52); }
  return h;
}
const tarns = new Map();
/** The frozen lake in the square of land this is in, or null: { x, z, r, y }. */
export function tarnAt(x, z) {
  const i = Math.floor(x / TARN.every), j = Math.floor(z / TARN.every), key = i * 65536 + j; let t = tarns.get(key); if (t !== undefined) return t; if (tarns.size > 2000) tarns.clear();
  const cx = (i + 0.3 + 0.4 * hash(i, j, 62)) * TARN.every, cz = (j + 0.3 + 0.4 * hash(i, j, 63)) * TARN.every, d = outside(cx, cz); t = hash(i, j, 61) < 0.45 && d > 170 ? { x: cx, z: cz, r: lerp(...TARN.r, hash(i, j, 64)) } : null;
  if (t) t.y = plain(cx, cz, d, ROLLS.length); tarns.set(key, t); return t;
}
/** 1 on a frozen lake, 0 off it. */
export function onTarn(x, z) { const t = tarnAt(x, z); return t ? 1 - step(t.r * 0.92, t.r, Math.hypot(x - t.x, z - t.z) + 5 * noise(x, z, 19, 65)) : 0; }
function plain(x, z, d, fine) {
  const level = Math.max(z, PISTE.z0), base = hillside(level), foot = Math.min(base, RIDE_Y), wide = step(8, 120, d);
  let h = foot + (base - foot) * Math.exp(-d / RIDGE) + 0.9 * step(0, 3, Math.max(Math.abs(x) - 123, z - TERRACE.z - 259)) * (1 - step(0, 45, d)) - fall(d) - 3 * step(0, 4, -box(x, z, PISTE.x, PISTE.top, PISTE.z1));
  for (let i = 0; i < fine; i++) { const [size, high, n] = ROLLS[i]; h += wide * high * noise(x, z, size, n); }
  const far = step(40, 170, d); return far > 0 ? h + far * relief(x, z, d, fine) : h;
}

/** The land without what stands up from it. `fine`: how many of the rolls count. */
export function ground(x, z, fine = ROLLS.length) {
  if (inVillage(x, z)) return RIDE_Y + land(x, z - TERRACE.z);
  const h = plain(x, z, outside(x, z), fine), t = tarnAt(x, z); if (!t) return h;
  const k = 1 - step(t.r, t.r * 1.75, Math.hypot(x - t.x, z - t.z)); return k > 0 ? lerp(h, t.y + (h - t.y) * TARN.flat, k) : h;
}
/** How steep it is just here, m down for each m across. */
export function steepness(x, z, e = 0.6) { return Math.hypot(ground(x + e, z) - ground(x - e, z), ground(x, z + e) - ground(x, z - e)) / (2 * e); }
/** Which way is down from here, by and large: a unit vector { x, z }. */
export function downhill(x, z, over = 14) { const a = ground(x - over, z, 3) - ground(x + over, z, 3), b = ground(x, z - over, 3) - ground(x, z + over, 3), l = Math.hypot(a, b) || 1; return { x: a / l, z: b / l, steep: l / (2 * over) }; }
/** How thick the firs stand, 0 in a clearing to 1. */
export const woods = (x, z) => step(-0.06, 0.2, noise(x, z, 190, 11) + 0.35 * noise(x, z, 60, 12)) * step(30, 90, outside(x, z)) * (1 - onTarn(x, z));
/** What the snow is like: { powder, ice }, 0 to 1. */
export function snowAt(x, z, out = {}) {
  const wide = step(4, 30, outside(x, z)), ice = Math.max(wide * step(0.31, 0.36, noise(x, z, 46, 21) + 0.12 * noise(x, z, 9, 22)), 0.95 * onTarn(x, z));
  out.powder = wide * step(-0.04, 0.08, noise(x, z, 88, 23) + 0.2 * noise(x, z, 17, 24)) * (1 - ice); out.ice = ice; return out;
}

/** How far the mountains round it all have to come along with somebody at x, z for them never to be reached: { x, y, z }. */
export function shift(x, z, out) {
  const cx = clamp(x, -BOX.x, BOX.x), cz = clamp(z, BOX.z0, BOX.z1), dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz), go = Math.max(0, d - 30), far = go * go / (go + 90);
  return out.set(d ? dx / d * far : 0, -(fall(d) - fall(d - far)), d ? dz / d * far : 0);
}

const f = (v) => v.toFixed(4);
export const WILD_GLSL = `${HILLSIDE_GLSL}
  float wHash(ivec2 p, uint n) { uvec2 q = uvec2(p + 5000); uint h = (q.x * 374761393u) ^ (q.y * 668265263u) ^ (n * 1103515245u); h = (h ^ (h >> 13)) * 1274126177u; return float(h ^ (h >> 16)) / 4294967296.0; }
  float wNoise(vec2 p, float size, uint n) {
    p /= size; vec2 c = floor(p), f = p - c, u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); ivec2 i = ivec2(c);
    return mix(mix(wHash(i, n), wHash(i + ivec2(1, 0), n), u.x), mix(wHash(i + ivec2(0, 1), n), wHash(i + ivec2(1, 1), n), u.x), u.y) - 0.5;
  }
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
  float wRelief(vec2 p, float d, float px) {
    float c = fract((d + 130.0 * wNoise(p, 700.0, 31u)) / ${f(STEP.long)}), h = ${f(STEP.high)} * (c < ${f(STEP.easy)} ? c / ${f(STEP.easy)} : 1.0 - smoothstep(${f(STEP.easy)}, 1.0, c));
    if (px < 60.0) { float rock = smoothstep(0.02, 0.17, wNoise(p, 260.0, 34u)); if (rock > 0.0) { float b = (d + 70.0 * wNoise(p, 210.0, 32u) + 13.0 * wNoise(p, 43.0, 33u)) / ${f(BAND.every)}, n = floor(b); h += ${f(BAND.high)} * rock * (0.35 + 0.65 * wHash(ivec2(int(n), 7), 35u)) * wBand((b - n) * ${f(BAND.every)}); } }
    if (px < 12.0) h += wGullies(p);
    if (px < 5.0) { float soft = smoothstep(0.13, 0.24, wNoise(p, 150.0, 51u)); if (soft > 0.0) h += soft * ${f(PILLOW.high)} * wNoise(p, ${f(PILLOW.size)}, 52u); }
    return h;
  }
  float wPlain(vec2 p, float d, float px) { // px: how big a pixel or a vertex cell is here; anything finer is left out
    float base = hillside(max(p.y, ${f(PISTE.z0)})), foot = min(base, ${f(RIDE_Y)}), wide = smoothstep(8.0, 120.0, d);
    float h = foot + (base - foot) * exp(-d / ${f(RIDGE)}) + 0.9 * smoothstep(0.0, 3.0, max(abs(p.x) - 123.0, p.y - ${f(TERRACE.z + 259)})) * (1.0 - smoothstep(0.0, 45.0, d)) - (d < ${f(EASE)} ? d * (${f(START)} + ${BEND} * d) : ${f(GRADE)} * d - ${f(BEND * EASE * EASE)}) - 3.0 * smoothstep(0.0, 4.0, -wBox(p, ${f(PISTE.x)}, ${f(PISTE.top)}, ${f(PISTE.z1)}));
    ${ROLLS.map(([size, high, n]) => `if (px < ${f(size * 0.5)}) h += wide * ${f(high)} * wNoise(p, ${f(size)}, ${n}u) * (1.0 - smoothstep(${f(size * 0.2)}, ${f(size * 0.5)}, px));`).join('\n    ')}
    float far = smoothstep(40.0, 170.0, d); return far > 0.0 ? h + far * wRelief(p, d, px) : h;
  }
  vec3 wTarn(vec2 p) { // the frozen lake in this square: its middle and how big, or nothing
    ivec2 c = ivec2(floor(p / ${f(TARN.every)})); if (wHash(c, 61u) >= 0.45) return vec3(0.0); vec2 at = (vec2(c) + 0.3 + 0.4 * vec2(wHash(c, 62u), wHash(c, 63u))) * ${f(TARN.every)};
    return wOutside(at) > 170.0 ? vec3(at, ${f(TARN.r[0])} + ${f(TARN.r[1] - TARN.r[0])} * wHash(c, 64u)) : vec3(0.0);
  }
  float wGround(vec2 p, float d, float px) {
    float h = wPlain(p, d, px); if (px > 20.0) return h; vec3 t = wTarn(p); if (t.z <= 0.0) return h; float off = distance(p, t.xy); if (off > t.z * 1.75) return h;
    float y = wPlain(t.xy, wOutside(t.xy), 0.0); return mix(h, y + (h - y) * ${f(TARN.flat)}, 1.0 - smoothstep(t.z, t.z * 1.75, off));
  }
  float wOnTarn(vec2 p) { vec3 t = wTarn(p); return t.z > 0.0 ? 1.0 - smoothstep(t.z * 0.92, t.z, distance(p, t.xy) + 5.0 * wNoise(p, 19.0, 65u)) : 0.0; }
  float wWoods(vec2 p, float d) { return smoothstep(-0.06, 0.2, wNoise(p, 190.0, 11u) + 0.35 * wNoise(p, 60.0, 12u)) * smoothstep(30.0, 90.0, d) * (1.0 - wOnTarn(p)); }
  float wIce(vec2 p, float d) { return max(smoothstep(4.0, 30.0, d) * smoothstep(0.31, 0.36, wNoise(p, 46.0, 21u) + 0.12 * wNoise(p, 9.0, 22u)), 0.95 * wOnTarn(p)); }
  float wPowder(vec2 p, float d) { return smoothstep(4.0, 30.0, d) * smoothstep(-0.04, 0.08, wNoise(p, 88.0, 23u) + 0.2 * wNoise(p, 17.0, 24u)); }`;

/** Bare rock where the land is too steep for snow to lie: its colour, and how much of it shows. `N`: the name of a noise from 0 to 1. */
export const cragGlsl = (N) => `
  vec4 crag(vec2 p, float y, float grade) {
    float a = dot(p, vec2(0.62, 0.55)), show = smoothstep(0.86, 1.2, grade + 0.55 * (${N}(p * 0.45 + 7.0) - 0.5) + 0.3 * (${N}(p * 1.9) - 0.5)); if (show <= 0.0) return vec4(0.0);
    show *= 1.0 - 0.95 * smoothstep(0.62, 0.74, ${N}(vec2(a * 0.7, y * 1.7))); float bed = ${N}(vec2(a * 0.25 + 3.0, y * 2.4)), chip = ${N}(vec2(a * 2.6, y * 3.7)), split = smoothstep(0.42, 0.5, abs(${N}(vec2(a * 1.1, y * 0.45)) - 0.5) + 0.44);
    return vec4(mix(vec3(0.13, 0.105, 0.12), vec3(0.40, 0.33, 0.32), step(0.45, bed) * 0.55 + 0.45 * chip) * (0.55 + 0.45 * split), show);
  }`;
