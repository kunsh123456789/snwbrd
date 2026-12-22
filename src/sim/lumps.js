import * as THREE from 'three';

/**
 * The lumpy shape of untouched snow: one tile of rounded mounds, creases and wind-carved ridges,
 * worked out once here so the shader and the flying snow agree on where the surface is.
 * R is the height, about -0.5 to 0.5. It is laid over the hill twice, small and large.
 */
const N = 512;
export const LUMP_TILE = 23;        // m the small copy covers before it repeats
const BIG = 0.23;                   // the large copy is this much coarser, and turned so the repeats never line up
const TURN = [0.8, 0.6];
export const LUMP_HEIGHT = { small: 0.31, big: 0.2 }; // m, on packed snow

const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Smooth noise in 0..1 that repeats every cx by cy cells. u, v run 0..1 over the tile. */
function noise(u, v, cx, cy, seed) {
  const x = u * cx, y = v * cy, i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j;
  const a = f * f * f * (f * (f * 6 - 15) + 10), b = g * g * g * (g * (g * 6 - 15) + 10), m = (n, c) => ((n % c) + c) % c;
  const x0 = m(i, cx), x1 = m(i + 1, cx), y0 = m(j, cy), y1 = m(j + 1, cy);
  return (hash(x0, y0, seed) * (1 - a) + hash(x1, y0, seed) * a) * (1 - b) + (hash(x0, y1, seed) * (1 - a) + hash(x1, y1, seed) * a) * b;
}

/** Averages blocks of k by k: the same picture the graphics card uses from further away. */
function shrink(h, k) {
  const n = N / k, out = new Float32Array(n * n);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) out[Math.floor(j / k) * n + Math.floor(i / k)] += h[j * N + i] / (k * k);
  return out;
}

let tile = null;
function build() {
  const h = new Float32Array(N * N), half = new Uint16Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u0 = i / N, v0 = j / N;
    const u = u0 + 0.022 * (noise(u0, v0, 7, 7, 1) - 0.5), v = v0 + 0.022 * (noise(u0, v0, 7, 7, 2) - 0.5);
    const mound = (cx, cy, s) => { const n = Math.abs(noise(u, v, cx, cy, s) * 2 - 1); return Math.sqrt(n * n + 0.012); }; // round tops, creased between
    const wind = 1 - Math.abs(noise(u + 0.03 * noise(u0, v0, 5, 5, 9), v, 7, 30, 3) * 2 - 1);                               // ridges lying across the hill
    h[j * N + i] = 0.42 * (noise(u, v, 6, 7, 4) - 0.5) + 0.52 * (mound(13, 17, 5) - 0.42) + 0.2 * (mound(31, 37, 6) - 0.42)
      + 0.24 * (wind ** 4 - 0.2) * noise(u0, v0, 5, 4, 7) + 0.05 * (noise(u, v, 71, 83, 8) - 0.5);
    half[j * N + i] = THREE.DataUtils.toHalfFloat(h[j * N + i]);
  }
  const texture = new THREE.DataTexture(half, N, N, THREE.RedFormat, THREE.HalfFloatType);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter; texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true; texture.anisotropy = 8; texture.needsUpdate = true;
  return { h, texture, wide: shrink(h, 16), far: shrink(h, 4) };
}
export const lumpTexture = () => (tile ??= build()).texture;

function read(x, s, h = (tile ??= build()).h, n = N) {
  const w = (v) => ((v % n) + n) % n;
  const u = (x / LUMP_TILE) * n - 0.5, v = (s / LUMP_TILE) * n - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  const at = (p, q) => h[w(q) * n + w(p)];
  return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
}
/** Height of the lumps on packed snow, in metres. The same sum as `lumps` below. */
export const lumpsAt = (x, s) => LUMP_HEIGHT.small * read(x, s) + LUMP_HEIGHT.big * read((x * TURN[0] - s * TURN[1]) * BIG, (x * TURN[1] + s * TURN[0]) * BIG);

/** What is left of the lumps under something as long as a board. The same sum as `rideLumps` below. */
export function rideLumpsAt(x, s) {
  const t = (tile ??= build());
  return LUMP_HEIGHT.small * read(x, s, t.wide, N / 16) + LUMP_HEIGHT.big * read((x * TURN[0] - s * TURN[1]) * BIG, (x * TURN[1] + s * TURN[0]) * BIG, t.far, N / 4);
}

/** px is the size of a pixel or vertex cell in metres: anything finer is averaged away. */
export const LUMP_GLSL = `
  uniform sampler2D uLumps;
  float lumps(vec2 p, float px) {
    float lod = log2(max(px * ${(N / LUMP_TILE).toFixed(3)}, 1.0));
    vec2 q = vec2(p.x * ${TURN[0]} - p.y * ${TURN[1]}, p.x * ${TURN[1]} + p.y * ${TURN[0]}) * ${BIG};
    return ${LUMP_HEIGHT.small} * textureLod(uLumps, p / ${LUMP_TILE.toFixed(1)}, lod).r
      + ${LUMP_HEIGHT.big} * textureLod(uLumps, q / ${LUMP_TILE.toFixed(1)}, max(lod - 2.12, 0.0)).r;
  }
  float rideLumps(vec2 p) {
    vec2 q = vec2(p.x * ${TURN[0]} - p.y * ${TURN[1]}, p.x * ${TURN[1]} + p.y * ${TURN[0]}) * ${BIG};
    return ${LUMP_HEIGHT.small} * textureLod(uLumps, p / ${LUMP_TILE.toFixed(1)}, 4.0).r + ${LUMP_HEIGHT.big} * textureLod(uLumps, q / ${LUMP_TILE.toFixed(1)}, 2.0).r;
  }`;
