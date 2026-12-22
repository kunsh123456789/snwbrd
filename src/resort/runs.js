import { SLOPE } from '../config.js';

/**
 * Snowdrop, laid out by hand in three lanes: 1 is the easy one, bumps to press down on; 0 has the rails and jumps;
 * -1 is the tight one, through the trees to the snowmen. Islands of trees stand between them, with room to change over.
 */
const bumps = (s, count) => ['rollers', s, 1, { run: 17, high: 0.72, half: 6.5, count }], men = (s, lane, rows = 3) => ['snowmen', s, lane, { rows }], slalom = (s, count) => ['slalom', s, -1, { count, every: 17, wide: 3.1 }];
const SNOWDROP = [
  bumps(80, 6), bumps(250, 7), bumps(430, 6), bumps(580, 4),
  ['table', 105, 0, { run: 9, high: 0.8, half: 3.8 }], ['rail', 165, 0], ['kicker', 222, 0, { run: 9, high: 0.95, half: 3.4 }], ['rail', 282, 0, { long: 28 }], ['kicker', 340, 0, { run: 10, high: 1.05, half: 3.4 }],
  ['rail', 398, 0], ['rail', 430, 0], ['table', 492, 0, { run: 9, high: 0.95, half: 3.8 }], ['log', 556, 0], ['kicker', 606, 0, { run: 10, high: 1.1, half: 3.4 }],
  slalom(72, 7), men(208, -1), slalom(236, 6), men(350, -1), slalom(382, 6), men(494, -1), slalom(522, 5), men(616, -1),
  ...[96, 196, 312, 412, 516, 596].flatMap((s) => [['island', s, 0.52], ['island', s + 14, -0.5]]),
  men(678, 0, 4),
];

/**
 * The marked runs of the resort, easiest first. Each is a hill number and a style for `Terrain`: what it leaves out of
 * this list stays as wild as a random hill. `groomed` is how much of the lumps is left (1 = untouched snow).
 */
export const RUNS = [
  { id: 'green', name: 'Snowdrop', level: 'Green', sign: '●', color: '#2f9a55', seed: 24, about: 'Wide and sunny. Bumps, rails or snowmen: pick a lane.', part: { id: 'crank', name: 'Crank handle', s: 712 },
    style: { lay: SNOWDROP, bends: 0.5, pitch: 0.35, width: 25, banks: 0.3, noise: 0.25, features: ['rollers'], high: 0.4, gap: [70, 110], groomed: 0.2, powder: 0, ice: 0, runRocks: false, rails: true } },
  { id: 'blue', name: 'Long Shadow', level: 'Blue', sign: '■', color: '#2c6fc4', seed: 57, about: 'Swinging turns, banks and a few jumps.',
    style: { bends: 1, pitch: 0.75, width: 14, banks: 0.6, noise: 0.5, features: ['rollers', 'table', 'kicker'], high: 0.7, gap: [45, 80], groomed: 0.4, powder: 0.5, ice: 0, runRocks: false, rails: true } },
  { id: 'black', name: 'The Icebox', level: 'Black', sign: '◆', color: '#23262c', seed: 103, about: 'Steep, narrow and icy. Big drops.',
    style: { bends: 1.15, pitch: 1.25, width: 11, banks: 0.8, noise: 0.9, features: ['drop', 'kicker', 'table', 'rollers'], high: 1.1, gap: [30, 55], groomed: 0.7, powder: 0.6, ice: 2, runRocks: false, rails: true } },
];
/** Where the game begins (src/intro). Not on the piste map: straight, wide and smooth, with small jumps once the lessons are over. */
export const FIRST = { id: 'first', name: 'First slope', color: '#e0702c', seed: 7,
  style: { bends: 0.35, pitch: 0.15, width: 20, banks: 0.25, noise: 0.15, features: ['kicker', 'rollers'], from: 520, high: 0.45, gap: [70, 100], groomed: 0.15, powder: 0, ice: 0, runRocks: false, rails: true } };
/** The terrace at the foot of the hill where the village stands, in world metres. */
export const TERRACE = { y: -235.2, z: 835, mid: 931, half: [138, 176] }; // `z` is where the village's axes begin, `mid` the middle of it all
/** Where the board rides, on the terrace and where the hill runs out onto it: a little into the snow. */
export const RIDE_Y = TERRACE.y - 0.12;
const FALL = Math.tan((SLOPE.angleDeg * Math.PI) / 180), ROUND = 9;
/** The village goes down the valley in broad steps: [from z, to z, metres], in its own axes, and how high each step lies. */
const STEPS = [[-32, 6, 4.5], [92, 128, 5], [188, 214, 4]];
export const LEVELS = [0, -4.5, -9.5, -13.5], LOW = -13.5;
export function tiers(z) { let h = 0; for (const [a, b, d] of STEPS) { const t = Math.min(1, Math.max(0, (z - a) / (b - a))); h -= d * t * t * (3 - 2 * t); } return h; }
/** Height of the hillside at world z: the straight slope, curving out level where it meets the terrace. */
export function hillside(z) {
  const d = RIDE_Y + FALL * z;
  return d < -ROUND ? -FALL * z : d > ROUND ? RIDE_Y + tiers(z - TERRACE.z) : -FALL * z + (d + ROUND) ** 2 / (4 * ROUND);
}
/** The same for the shaders. */
export const HILLSIDE_GLSL = `float hillside(float z) { float d = ${RIDE_Y.toFixed(3)} + ${FALL.toFixed(6)} * z, e = clamp(d + ${ROUND.toFixed(1)}, 0.0, ${(2 * ROUND).toFixed(1)}); return d > ${ROUND.toFixed(1)} ? ${RIDE_Y.toFixed(3)}${STEPS.map(([a, b, d]) => ` - ${d.toFixed(1)} * smoothstep(${(a + TERRACE.z).toFixed(1)}, ${(b + TERRACE.z).toFixed(1)}, z)`).join('')} : -${FALL.toFixed(6)} * z + e * e / ${(4 * ROUND).toFixed(1)}; }`;
