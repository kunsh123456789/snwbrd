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
const BLEND = 60, RIDGE = 600;                          // m over which hill and village run together; m in which the hill's flank dies away
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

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

/** The land without what stands up from it. `fine`: how many of the rolls count. */
export function ground(x, z, fine = ROLLS.length) {
  if (inVillage(x, z)) return RIDE_Y + land(x, z - TERRACE.z);
  const d = outside(x, z), level = Math.max(z, PISTE.z0), base = hillside(level), foot = Math.min(base, RIDE_Y), wide = step(8, 120, d);
  let h = foot + (base - foot) * Math.exp(-d / RIDGE) + 0.9 * step(0, 3, Math.max(Math.abs(x) - 123, z - TERRACE.z - 259)) * (1 - step(0, 45, d)) - fall(d) - 3 * step(0, 4, -box(x, z, PISTE.x, PISTE.top, PISTE.z1));
  for (let i = 0; i < fine; i++) { const [size, high, n] = ROLLS[i]; h += wide * high * noise(x, z, size, n); }
  return h;
}
/** Which way is down from here, by and large: a unit vector { x, z }. */
export function downhill(x, z, over = 14) { const a = ground(x - over, z, 3) - ground(x + over, z, 3), b = ground(x, z - over, 3) - ground(x, z + over, 3), l = Math.hypot(a, b) || 1; return { x: a / l, z: b / l, steep: l / (2 * over) }; }
/** How thick the firs stand, 0 in a clearing to 1. */
export const woods = (x, z) => step(-0.06, 0.2, noise(x, z, 190, 11) + 0.35 * noise(x, z, 60, 12)) * step(30, 90, outside(x, z));
/** What the snow is like: { powder, ice }, 0 to 1. */
export function snowAt(x, z, out = {}) {
  const wide = step(4, 30, outside(x, z)), ice = wide * step(0.31, 0.36, noise(x, z, 46, 21) + 0.12 * noise(x, z, 9, 22));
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
  float wGround(vec2 p, float d, float px) { // px: how big a pixel or a vertex cell is here; anything finer is left out
    float base = hillside(max(p.y, ${f(PISTE.z0)})), foot = min(base, ${f(RIDE_Y)}), wide = smoothstep(8.0, 120.0, d);
    float h = foot + (base - foot) * exp(-d / ${f(RIDGE)}) + 0.9 * smoothstep(0.0, 3.0, max(abs(p.x) - 123.0, p.y - ${f(TERRACE.z + 259)})) * (1.0 - smoothstep(0.0, 45.0, d)) - (d < ${f(EASE)} ? d * (${f(START)} + ${BEND} * d) : ${f(GRADE)} * d - ${f(BEND * EASE * EASE)}) - 3.0 * smoothstep(0.0, 4.0, -wBox(p, ${f(PISTE.x)}, ${f(PISTE.top)}, ${f(PISTE.z1)}));
    ${ROLLS.map(([size, high, n]) => `if (px < ${f(size * 0.5)}) h += wide * ${f(high)} * wNoise(p, ${f(size)}, ${n}u) * (1.0 - smoothstep(${f(size * 0.2)}, ${f(size * 0.5)}, px));`).join('\n    ')}
    return h;
  }
  float wWoods(vec2 p, float d) { return smoothstep(-0.06, 0.2, wNoise(p, 190.0, 11u) + 0.35 * wNoise(p, 60.0, 12u)) * smoothstep(30.0, 90.0, d); }
  float wIce(vec2 p, float d) { return smoothstep(4.0, 30.0, d) * smoothstep(0.31, 0.36, wNoise(p, 46.0, 21u) + 0.12 * wNoise(p, 9.0, 22u)); }
  float wPowder(vec2 p, float d) { return smoothstep(4.0, 30.0, d) * smoothstep(-0.04, 0.08, wNoise(p, 88.0, 23u) + 0.2 * wNoise(p, 17.0, 24u)); }`;
