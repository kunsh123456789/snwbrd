import { SLOPE } from '../config.js';

/**
 * The marked runs of the resort, easiest first. Each is a hill number and a style for `Terrain`: what it leaves out of
 * this list stays as wild as a random hill. `groomed` is how much of the lumps is left (1 = untouched snow).
 */
export const RUNS = [
  { id: 'green', name: 'Snowdrop', level: 'Green', sign: '●', color: '#2f9a55', seed: 24, about: 'Wide and smooth, with gentle rollers.',
    style: { bends: 0.6, pitch: 0.35, width: 17, banks: 0.3, noise: 0.25, features: ['rollers'], high: 0.4, gap: [70, 110], groomed: 0.2, powder: 0, ice: 0, runRocks: false, rails: true } },
  { id: 'blue', name: 'Long Shadow', level: 'Blue', sign: '■', color: '#2c6fc4', seed: 57, about: 'Swinging turns, banks and a few jumps.',
    style: { bends: 1, pitch: 0.75, width: 14, banks: 0.6, noise: 0.5, features: ['rollers', 'table', 'kicker'], high: 0.7, gap: [45, 80], groomed: 0.4, powder: 0.5, ice: 0, runRocks: false, rails: true } },
  { id: 'black', name: 'The Icebox', level: 'Black', sign: '◆', color: '#23262c', seed: 103, about: 'Steep, narrow and icy. Big drops.',
    style: { bends: 1.15, pitch: 1.25, width: 11, banks: 0.8, noise: 0.9, features: ['drop', 'kicker', 'table', 'rollers'], high: 1.1, gap: [30, 55], groomed: 0.7, powder: 0.6, ice: 2, runRocks: false, rails: true } },
];
/** Where the game begins (src/intro). Not on the piste map: straight, wide and smooth, with small jumps once the lessons are over. */
export const FIRST = { id: 'first', name: 'First slope', color: '#e0702c', seed: 7,
  style: { bends: 0.35, pitch: 0.15, width: 20, banks: 0.25, noise: 0.15, features: ['kicker', 'rollers'], from: 520, high: 0.45, gap: [70, 100], groomed: 0.15, powder: 0, ice: 0, runRocks: false, rails: true } };
/** The terrace at the foot of the hill where the village stands, in world metres. */
export const TERRACE = { y: -235.2, z: 835, half: [78, 80] };
/** Where the board rides, on the terrace and where the hill runs out onto it: a little into the snow. */
export const RIDE_Y = TERRACE.y - 0.12;
const FALL = Math.tan((SLOPE.angleDeg * Math.PI) / 180), ROUND = 9;
/** Height of the hillside at world z: the straight slope, curving out level where it meets the terrace. */
export function hillside(z) {
  const d = RIDE_Y + FALL * z;
  return d < -ROUND ? -FALL * z : d > ROUND ? RIDE_Y : -FALL * z + (d + ROUND) ** 2 / (4 * ROUND);
}
/** The same for the shaders. */
export const HILLSIDE_GLSL = `float hillside(float z) { float d = ${RIDE_Y.toFixed(3)} + ${FALL.toFixed(6)} * z, e = clamp(d + ${ROUND.toFixed(1)}, 0.0, ${(2 * ROUND).toFixed(1)}); return d > ${ROUND.toFixed(1)} ? ${RIDE_Y.toFixed(3)} : -${FALL.toFixed(6)} * z + e * e / ${(4 * ROUND).toFixed(1)}; }`;
