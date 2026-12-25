/** The dice and the noise that the land is made of: the same place always gives the same. The graphics card has them too (SUMS_GLSL), and the two must stay alike. */
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
export const hash = (i, j, n) => { let h = Math.imul(i + 5000, 374761393) ^ Math.imul(j + 5000, 668265263) ^ Math.imul(n, 1103515245); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const AT = new Float64Array(1024).fill(NaN), CORNERS = new Float64Array(2048); // the square each noise was last asked for, and its four corners: the next place asked for is mostly in the same one
/** Smooth noise, -0.5 to 0.5. `n`: a number of its own, under 512. */
export function noise(x, z, size, n) {
  const u = x / size, v = z / size, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, a = f * f * f * (f * (f * 6 - 15) + 10), b = g * g * g * (g * (g * 6 - 15) + 10), q = 4 * n;
  if (AT[2 * n] !== i || AT[2 * n + 1] !== j) { AT[2 * n] = i; AT[2 * n + 1] = j; CORNERS[q] = hash(i, j, n); CORNERS[q + 1] = hash(i + 1, j, n); CORNERS[q + 2] = hash(i, j + 1, n); CORNERS[q + 3] = hash(i + 1, j + 1, n); }
  return (CORNERS[q] * (1 - a) + CORNERS[q + 1] * a) * (1 - b) + (CORNERS[q + 2] * (1 - a) + CORNERS[q + 3] * a) * b - 0.5;
}
export const f = (v) => v.toFixed(4);
export const SUMS_GLSL = `
  float wHash(ivec2 p, uint n) { uvec2 q = uvec2(p + 5000); uint h = (q.x * 374761393u) ^ (q.y * 668265263u) ^ (n * 1103515245u); h = (h ^ (h >> 13)) * 1274126177u; return float(h ^ (h >> 16)) / 4294967296.0; }
  float wNoise(vec2 p, float size, uint n) {
    p /= size; vec2 c = floor(p), f = p - c, u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); ivec2 i = ivec2(c);
    return mix(mix(wHash(i, n), wHash(i + ivec2(1, 0), n), u.x), mix(wHash(i + ivec2(0, 1), n), wHash(i + ivec2(1, 1), n), u.x), u.y) - 0.5;
  }`;
