import { clamp, f, hash, lerp, noise, step } from './sums.js';

/**
 * The land changes as she goes: five sorts of it, each some 800 m across, with the plain old mountain in between. What each does to the ground, and
 * the frozen rivers that run through all of them. World metres. The same sums for the graphics card below (REGIONS_GLSL): the two must stay alike.
 */
export const KINDS = ['forest', 'glacier', 'springs', 'burnt', 'canyon'];
const LAND = { size: 820, bend: 90, edge: [10, 62], from: [210, 330] };
/** Channels that lead down and out, all round the village: twice as many every time she is twice as far out. */
const CANYON = { inner: 150, wide: 112, high: 15, run: 13, floor: [11, 17] }, RIVER = { inner: 240, wide: 330, deep: 4.2, half: 8.5, share: 0.8 };
const CRACK = { every: 62, wide: 6.5, deep: 3 };
export const POOL = { every: 44, r: [3.4, 6.2] };

const none = { kind: null, w: 0, x: NaN, z: NaN, i: 0, j: 0 }; let last = none; const near = { i: NaN, j: NaN, mid: new Float64Array(18) };
/** Which sort of land this is, `d` m from the village: { kind, w: how much of it, 0 to 1, i, j }. At its edges it runs out into the plain mountain. */
export function regionAt(x, z, d) {
  if (last.x === x && last.z === z) return last; if (d < LAND.from[0]) return (last = { ...none, x, z });
  const u = (x + LAND.bend * noise(x, z, 240, 81)) / LAND.size, v = (z + LAND.bend * noise(x, z, 240, 82)) / LAND.size, I = Math.floor(u), J = Math.floor(v); let a = 9, b = 9, i = 0, j = 0, n = 0;
  if (near.i !== I || near.j !== J) { near.i = I; near.j = J; for (let q = J - 1; q <= J + 1; q++) for (let p = I - 1; p <= I + 1; p++) { near.mid[n++] = p + 0.22 + 0.56 * hash(p, q, 83); near.mid[n++] = q + 0.22 + 0.56 * hash(p, q, 84); } n = 0; }
  for (let q = J - 1; q <= J + 1; q++) for (let p = I - 1; p <= I + 1; p++, n += 2) { const ex = near.mid[n] - u, ez = near.mid[n + 1] - v, e = Math.sqrt(ex * ex + ez * ez); if (e < a) { b = a; a = e; i = p; j = q; } else if (e < b) b = e; }
  return (last = { kind: KINDS[(((i + 2 * j) % 5) + 5) % 5], w: step(LAND.edge[0], LAND.edge[1], (b - a) * LAND.size / 2) * step(LAND.from[0], LAND.from[1], d), i, j, x, z });
}
export const much = (r, kind) => (r.kind === kind ? r.w : 0);

/** One channel of ring `k`: how far to the side of its middle this is, m, and the number that is its own, put into `shape`. */
function lane(k, q, r, wander, L, shape) { const own = L.inner * 2 ** k, n = Math.round(Math.PI * 2 * own / L.wide), u = (q.a / (Math.PI * 2) + 0.5) * n + wander / L.wide * own / r, c = Math.floor(u); return shape((u - c - 0.5) * L.wide * r / own, ((c % n) + n) % n, k); }
/** The sum of `shape(v, i, k)` over the ring she is in and the next, as the one turns into the other. `q`: { a, r } from the middle of the village. */
function lanes(q, L, wander, shape) { const r = Math.max(L.inner, q.r), t = Math.log2(r / L.inner), k = Math.floor(t), m = step(0.86, 1, t - k); return (m < 1 ? (1 - m) * lane(k, q, r, wander, L, shape) : 0) + (m > 0 ? m * lane(k + 1, q, r, wander, L, shape) : 0); }

const wall = (v, i, k) => { const t = clamp((Math.abs(v) - lerp(CANYON.floor[0], CANYON.floor[1], hash(i, k, 86))) / CANYON.run); return t * t * (1.25 - 0.25 * t); };
/** Red walls with a floor between them: ridden up like the side of a pipe, and flat on top. */
export const canyon = (x, z, q) => CANYON.high * (step(-0.42, -0.2, noise(x, z, 95, 87)) * lanes(q, CANYON, 60 * noise(x, z, 190, 85), wall) - 0.4);
const flows = (x, z) => step(-0.24, -0.1, noise(x, z, 420, 91));
const bed = (v, i, k) => { if (hash(i, k, 92) > RIVER.share) return 0; const w = RIVER.half, e = Math.abs(v), t = clamp((e / w - 0.34) / 0.66); return e < w ? -RIVER.deep * (1 - t ** 2.2) + 0.9 * t ** 4 : 0.9 * (1 - step(w, w + 7, e)); };
const water = (v, i, k) => (hash(i, k, 92) > RIVER.share ? 0 : 1 - step(RIVER.half * 0.42, RIVER.half * 0.56, Math.abs(v)));
const wind = (x, z) => 70 * noise(x, z, 210, 93);
/** Rivers that have frozen in their beds: a long half-pipe each. How deep, m; and how much of it is ice here, 0 to 1. */
export function river(x, z, q, d) { const on = flows(x, z) * step(150, 240, d); return on > 0 ? on * lanes(q, RIVER, wind(x, z), bed) : 0; }
export function riverIce(x, z, q, d) { const on = flows(x, z) * step(150, 240, d); return on > 0 ? on * lanes(q, RIVER, wind(x, z), water) : 0; }
/** The cracks of a glacier: straight down on the near side, and up again on the far one, so that whoever falls in rides out. They run out to both sides. 0 to 1: how much of one there is here; and how far down it goes, m. */
function crack(x, z, d) {
  const b = (d + 34 * noise(x, z, 170, 95) + 6 * noise(x, z, 31, 96)) / CRACK.every, n = Math.floor(b), u = (b - n) * CRACK.every, before = u > CRACK.every - 7, much = step(0.0, 0.13, noise(x + 517 * (n + before), z, 120, 97)); if (much <= 0) return 0; // a lip, and then the crack it belongs to
  if (before) return 0.75 * step(CRACK.every - 7, CRACK.every - 0.3, u) * much; const w = CRACK.wide * (0.6 + 0.4 * much); return u < 0.9 ? much * (0.75 - (CRACK.deep + 0.75) * u / 0.9) : u < w ? -much * CRACK.deep * (1 - ((u - 0.9) / (w - 0.9)) ** 1.7) : 0;
}
export const inCrack = (x, z, r, d) => (r.kind === 'glacier' ? r.w * step(-0.15, -0.9, crack(x, z, d)) : 0);
/** What her region makes of the ground, m. `q`: { a, r }: which way and how far from the middle of the village. */
export function lay(x, z, d, q, fine) {
  const r = regionAt(x, z, d); let h = 0; if (r.w > 0 && r.kind === 'canyon') h = r.w * canyon(x, z, q); else if (r.w > 0 && r.kind === 'glacier' && fine > 2) h = r.w * crack(x, z, d);
  return h + (1 - much(r, 'canyon')) * river(x, z, q, d);
}
/** The warm pool in this square of the springs, or null: { x, z, r }. */
export function poolIn(i, j) { return hash(i, j, 101) < 0.62 ? { x: (i + 0.25 + 0.5 * hash(i, j, 102)) * POOL.every, z: (j + 0.25 + 0.5 * hash(i, j, 103)) * POOL.every, r: lerp(...POOL.r, hash(i, j, 104)) } : null; }

export const REGIONS_GLSL = `
  // how much of each sort of land there is: glacier, springs, burnt, canyon; and the forest
  float wForest; vec4 wRegion(vec2 p, float d) {
    wForest = 0.0; if (d < ${f(LAND.from[0])}) return vec4(0.0); vec2 q = (p + ${f(LAND.bend)} * vec2(wNoise(p, 240.0, 81u), wNoise(p, 240.0, 82u))) / ${f(LAND.size)}; ivec2 c = ivec2(floor(q)), at = c; float a = 9.0, b = 9.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { ivec2 o = c + ivec2(i, j); float e = distance(vec2(o) + 0.22 + 0.56 * vec2(wHash(o, 83u), wHash(o, 84u)), q); if (e < a) { b = a; a = e; at = o; } else if (e < b) b = e; }
    float w = smoothstep(${f(LAND.edge[0])}, ${f(LAND.edge[1])}, (b - a) * ${f(LAND.size / 2)}) * smoothstep(${f(LAND.from[0])}, ${f(LAND.from[1])}, d); int n = at.x + 2 * at.y; n -= 5 * int(floor(float(n) / 5.0 + 0.0001)); if (n == 0) wForest = w; return n == 0 ? vec4(0.0) : w * vec4(n == 1, n == 2, n == 3, n == 4);
  }
  vec3 wLane(float k, float a, float r, float wander, float inner, float wide) { float own = inner * exp2(k), n = floor(6.2831853 * own / wide + 0.5), u = (a / 6.2831853 + 0.5) * n + wander / wide * own / r, c = floor(u); return vec3((u - c - 0.5) * wide * r / own, c - n * floor(c / n) + 0.25, k + 0.25); }
  float wWall(vec3 l) { float t = clamp((abs(l.x) - mix(${f(CANYON.floor[0])}, ${f(CANYON.floor[1])}, wHash(ivec2(l.yz), 86u))) / ${f(CANYON.run)}, 0.0, 1.0); return t * t * (1.25 - 0.25 * t); }
  float wCanyon(vec2 p, float a, float far) {
    float r = max(${f(CANYON.inner)}, far), t = log2(r / ${f(CANYON.inner)}), k = floor(t), m = smoothstep(0.86, 1.0, t - k), wander = 60.0 * wNoise(p, 190.0, 85u);
    return ${f(CANYON.high)} * (smoothstep(-0.42, -0.2, wNoise(p, 95.0, 87u)) * ((1.0 - m) * wWall(wLane(k, a, r, wander, ${f(CANYON.inner)}, ${f(CANYON.wide)})) + m * wWall(wLane(k + 1.0, a, r, wander, ${f(CANYON.inner)}, ${f(CANYON.wide)}))) - 0.4);
  }
  vec2 wBed(vec3 l) { if (wHash(ivec2(l.yz), 92u) > ${f(RIVER.share)}) return vec2(0.0); float e = abs(l.x), t = clamp((e / ${f(RIVER.half)} - 0.34) / 0.66, 0.0, 1.0); return vec2(e < ${f(RIVER.half)} ? -${f(RIVER.deep)} * (1.0 - pow(t, 2.2)) + 0.9 * t * t * t * t : 0.9 * (1.0 - smoothstep(${f(RIVER.half)}, ${f(RIVER.half + 7)}, e)), 1.0 - smoothstep(${f(RIVER.half * 0.42)}, ${f(RIVER.half * 0.56)}, e)); }
  vec2 wRiver(vec2 p, float d, float a, float far) { // how deep, and how much of it is ice
    float on = smoothstep(-0.24, -0.1, wNoise(p, 420.0, 91u)) * smoothstep(150.0, 240.0, d); if (on <= 0.0) return vec2(0.0); float r = max(${f(RIVER.inner)}, far), t = log2(r / ${f(RIVER.inner)}), k = floor(t), m = smoothstep(0.86, 1.0, t - k), wander = 70.0 * wNoise(p, 210.0, 93u);
    return on * ((1.0 - m) * wBed(wLane(k, a, r, wander, ${f(RIVER.inner)}, ${f(RIVER.wide)})) + m * wBed(wLane(k + 1.0, a, r, wander, ${f(RIVER.inner)}, ${f(RIVER.wide)})));
  }
  float wCrack(vec2 p, float d) {
    float b = (d + 34.0 * wNoise(p, 170.0, 95u) + 6.0 * wNoise(p, 31.0, 96u)) / ${f(CRACK.every)}, n = floor(b), u = (b - n) * ${f(CRACK.every)}, much = smoothstep(0.0, 0.13, wNoise(p + vec2(517.0 * (n + step(${f(CRACK.every - 7)}, u)), 0.0), 120.0, 97u)); if (much <= 0.0) return 0.0;
    if (u > ${f(CRACK.every - 7)}) return 0.75 * smoothstep(${f(CRACK.every - 7)}, ${f(CRACK.every - 0.3)}, u) * much; float w = ${f(CRACK.wide)} * (0.6 + 0.4 * much); return u < 0.9 ? much * (0.75 - ${f(CRACK.deep + 0.75)} * u / 0.9) : u < w ? -much * ${f(CRACK.deep)} * (1.0 - pow((u - 0.9) / (w - 0.9), 1.7)) : 0.0;
  }
  float wLay(vec2 p, float d, vec2 q, float px) { // q: from the middle of the village
    if (px > 24.0) return 0.0; vec4 r = wRegion(p, d); float h = 0.0, a = atan(q.x, q.y), far = length(q); if (r.w > 0.0) h = r.w * wCanyon(p, a, far); else if (r.x > 0.0 && px < 5.0) h = r.x * wCrack(p, d);
    return px < 9.0 ? h + (1.0 - r.w) * wRiver(p, d, a, far).x : h;
  }`;
