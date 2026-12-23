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
 * Long Shadow, at sunset: long flats where old snow holds a bare board, and steep bits after them to get it all back. Fallen trees down the
 * middle, with branches to hop; the tightest slalom on the right, where every tree she nearly touches throws her on; bumps on the left.
 */
const fallen = (s, long, ...branches) => ['log', s, 0, { long, branches }], shave = (s, count, every = 14) => ['slalom', s, -1, { count, every, wide: 2.3 }], isles = (...at) => at.flatMap((s) => [['island', s, 0.5], ['island', s + 12, -0.48]]);
const SHADOW = [
  shave(74, 8), men(196, -1), shave(306, 8, 13), men(436, -1), shave(572, 8, 13), men(690, 0, 4),
  bumps(78, 6), bumps(236, 3), bumps(322, 5), bumps(486, 3), bumps(580, 5),
  ['table', 88, 0, { run: 9, high: 0.9, half: 3.8 }], fallen(140, 46, 17, 33), ['rail', 232, 0, { long: 30 }], ['kicker', 318, 0, { run: 10, high: 1.15, half: 3.6 }],
  fallen(372, 48, 16, 34), ['rail', 484, 0, { long: 34 }], ['table', 566, 0, { run: 10, high: 1.1, half: 4 }], fallen(618, 48, 15, 32),
  ...isles(92, 178, 338, 414, 590, 652),
];
/**
 * The Icebox: blue ice from side to side, big corners banked up like a bowl on the outside, and a gorge. Straight on there is a bridge of ice that
 * breaks behind her, on the right a jump, on the left solid ground, and all the ice in the world.
 */
const corner = (s, high = 4.6) => ['corner', s, 0, { long: 62, high }], glass = (s, lane, half, long) => ['ice', s, lane, { half, long }];
const ICEBOX = [
  corner(150), corner(263), corner(374, 4), corner(602, 5),
  glass(108, 0, 9, 20), glass(152, 0, 26, 24), glass(206, 1, 9, 22), glass(262, 0, 26, 24), glass(318, -0.4, 13, 22), glass(376, 0, 26, 20), glass(448, 1, 9, 30), glass(536, 0.7, 13, 26), glass(602, 0, 26, 26), glass(666, -0.5, 14, 26),
  ['table', 72, 0, { run: 9, high: 1.1, half: 3.8 }], shave(66, 4, 13), ['kicker', 200, 0, { run: 10, high: 1.4, half: 3.6 }], shave(194, 4, 13), ['rail', 302, 0, { long: 26 }], shave(298, 4, 13),
  ['kicker', 415, -0.72, { run: 10, high: 1.7, half: 3.4 }], ['bridge', 428, 0, { long: 45, half: 2.9, level: 6.6, deep: 5.4 }],
  men(520, -1), ['kicker', 528, 0, { run: 10, high: 1.5, half: 3.6 }], ['rail', 640, 0, { long: 28 }], shave(642, 4, 13), men(690, 0, 4),
  ...isles(96, 214, 322), ['island', 446, 0.8], ['island', 546, 0.5], ['island', 648, 0.5],
];

/**
 * Harold's Leap: everything on it throws her high, and she comes down hard, which folds any board but a stiff one. Cabins snowed in up to the roof on the left,
 * the old lift cable in the middle, quarter-pipes on the right. The part lies up on a ledge at the end.
 */
const cabin = (s, long = 14) => ['roof', s, 1, { long }], quarter = (s, more) => ['quarter', s, -1, more], cable = (s, long, high = 5.2) => ['cable', s, 0, { long, high }], big = (s, high) => ['table', s, 0, { run: 10, high, half: 4.4 }];
const HAROLD = [
  cabin(92), cabin(222, 18), cabin(368), cabin(506, 22),
  big(84, 1.7), cable(142, 138), big(326, 1.9), ['kicker', 402, 0, { run: 11, high: 2.1, half: 4 }], cable(484, 100, 4.8), big(612, 1.8),
  quarter(104), men(172, -1), quarter(226, { high: 3.5 }), quarter(330), men(400, -1), quarter(470, { high: 3.6 }), quarter(580),
  ...[60, 182, 304, 440].map((s) => ['island', s, 0.52]), ...[70, 280, 390, 540].map((s) => ['island', s, -0.5]),
  men(655, 0, 4), ['ledge', 694, 0, { long: 10 }],
];
/**
 * The Washboard: ridges from side to side that shake her to bits unless she stands wide, and between them two long half-pipes down the middle, rail after rail
 * on the left, and on the right the groomer, with a ramp in tow.
 */
const line = (s, count) => ['rails', s, 1.14, { count, long: 18, gap: 5.5, aside: 0.012 }];
const WASHBOARD = [
  ['pipe', 160, 0, { long: 215, half: 8.5, high: 3.7 }], ['pipe', 458, 0, { long: 138, half: 8.2, high: 3.9 }],
  line(168, 4), ['kicker', 296, 1.14, { run: 10, high: 1.4, half: 3.6 }], line(466, 5), ['groomer', 200, -1.14, { long: 105 }],
  men(100, -1), men(372, -1.1), ['table', 470, -1.14, { run: 10, high: 1.3, half: 4 }], ['kicker', 540, -1.14, { run: 10, high: 1.5, half: 3.6 }], men(612, -1),
  ...[60, 392].flatMap((s) => [['island', s, 0.52], ['island', s + 8, -0.5]]),
  men(684, 0, 4),
];

/**
 * The marked runs of the resort, easiest first. Each is a hill number and a style for `Terrain`: what it leaves out of
 * this list stays as wild as a random hill. `groomed` is how much of the lumps is left (1 = untouched snow).
 */
export const RUNS = [
  { id: 'green', name: 'Snowdrop', level: 'Green', sign: '●', color: '#2f9a55', seed: 24, about: 'Wide and sunny. Bumps, rails or snowmen: pick a lane.', part: { id: 'crank', name: 'Crank handle', s: 712 },
    style: { lay: SNOWDROP, bends: 0.5, pitch: 0.35, width: 25, banks: 0.3, noise: 0.25, features: ['rollers'], high: 0.4, gap: [70, 110], groomed: 0.2, powder: 0, ice: 0, runRocks: false, rails: true } },
  { id: 'blue', name: 'Long Shadow', level: 'Blue', sign: '■', color: '#2c6fc4', seed: 57, about: 'Slalom trees, fallen trees, and long flats that want wax.', part: { id: 'gauge', name: 'Pressure gauge', s: 716 },
    style: { lay: SHADOW, path: [[13, 52, 0.6]], flats: [[212, 296, 8], [468, 556, 8.5]], pitch: 0.35, width: 22, banks: 0.4, noise: 0.35, groomed: 0.3, powder: 0, ice: 0, runRocks: false, rails: true } },
  { id: 'black', name: 'The Icebox', level: 'Black', sign: '◆', color: '#23262c', seed: 103, about: 'Blue ice, banked corners and a bridge that breaks.', part: { id: 'blade', name: 'Fan blade', s: 716 },
    style: { lay: ICEBOX, path: [[16, 36, -2.596]], straight: [415, 482], pitch: 0.6, width: 20, banks: 0.5, noise: 0.5, groomed: 0.4, powder: 0, ice: 0, runRocks: false, rails: true } },
  { id: 'harold', name: 'Harold\'s Leap', level: 'Double black', sign: '◆◆', color: '#8b2338', seed: 211, about: 'Rooftops, the old lift cable, and a very long way down.', part: { id: 'spring', name: 'Big spring', s: 714 },
    style: { lay: HAROLD, path: [[10, 58, 0.4]], pitch: 0.55, width: 23, swing: 0.12, banks: 0.6, noise: 0.35, groomed: 0.3, powder: 0, ice: 0, runRocks: false, rails: true, heavy: true } },
  { id: 'washboard', name: 'The Washboard', level: 'Orange', sign: '▲', color: '#d9662b', seed: 58, about: 'Half-pipes, rail after rail, and a groomer in the way.', part: { id: 'nozzle', name: 'Snow nozzle', s: 718 },
    style: { lay: WASHBOARD, path: [[8, 62, 1.2]], rough: [[78, 148], [396, 452], [606, 666]], pitch: 0.4, width: 25, swing: 0.07, banks: 0.4, noise: 0.25, groomed: 0.2, powder: 0, ice: 0, runRocks: false, rails: true } },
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
