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
 * Past the Rope: nobody grooms it. Powder up to her knees, which holds any board without a weight on its tail; rocks to jump between down the middle, a boulder
 * split in two in every lane, and what comes rolling after her. The dead trees are scratched, higher up than anybody could reach.
 */
const gap = (s, lane, wide, more) => ['gap', s, lane, { wide, ...more }], split = (s, lane) => ['split', s, lane], ball = (s, lane) => ['ball', s, lane], snag = (s, lane, scratched = true) => ['snag', s, lane, { scratched, tall: 6.5 + (s % 5) * 0.5 }];
const ROPE = [
  ['powder', 400, 0, { half: 62, long: 372 }],
  gap(96, 0, 8), split(172, 0), gap(214, 0, 10), split(300, 0), ['kicker', 338, 0, { run: 10, high: 1.6, half: 3.8 }], gap(398, 0, 11, { high: 3 }), split(486, 0), fallen(516, 40, 14, 28), gap(588, 0, 12, { high: 3.1 }), split(676, 0),
  shave(80, 6, 13), split(190, -1), shave(226, 7, 13), ['drop', 336, -1, { run: 22, high: 1.7, half: 6 }], split(392, -1), shave(424, 8, 13), ['kicker', 556, -1, { run: 10, high: 1.6, half: 3.8 }], shave(604, 6, 13),
  bumps(76, 5), split(186, 1), ['drop', 230, 1, { run: 24, high: 1.8, half: 6 }], bumps(288, 5), gap(410, 1, 9), split(470, 1), bumps(500, 6), split(636, 1),
  ball(134, 1), ball(262, -1), ball(368, 1), ball(456, -1), ball(554, 1), ball(640, 0),
  snag(118, 0.5), snag(158, -0.55), snag(264, 0.5), snag(330, -0.5), snag(380, 0.52), snag(462, -0.5), snag(494, 0.5), snag(560, -0.52), snag(570, 0.5), snag(660, 0.5), snag(668, -0.5),
];
/**
 * The Throat: a gorge of ice that gets narrower until it is a pipe, twice. Over the open stretches hang rows of icicles that do not like noise.
 */
const THROAT = [
  glass(96, 0.4, 7, 18), glass(150, -0.4, 7, 20), glass(204, 0, 14, 14), glass(430, 0.3, 9, 20), glass(480, 0, 14, 18), glass(668, 0, 14, 20),
  ['kicker', 78, 0, { run: 9, high: 1.2, half: 3.4 }], ['icicles', 122, 0, { n: 6 }], ['rail', 132, -0.9, { long: 26 }], ['icicles', 170, 0, { n: 7 }], ['kicker', 176, 0.5, { run: 9, high: 1.3, half: 3.2 }], ['icicles', 206, 0, { n: 6 }],
  ['tube', 256, 0, { long: 118 }],
  ['icicles', 414, 0, { n: 7 }], ['table', 420, 0, { run: 9, high: 1.2, half: 3.8 }], ['icicles', 452, 0, { n: 6 }], ['icicles', 482, 0, { n: 7 }],
  ['tube', 528, 0, { long: 112 }],
  ['icicles', 676, 0, { n: 6 }], ['icicles', 694, 0, { n: 7 }],
];
/** The Quiet Side: night, fog, and nobody about. Further down the snow above her lets go. */
const QUIET = [
  ['powder', 130, 1, { half: 12, long: 50 }], ['powder', 360, -1, { half: 13, long: 60 }], ['powder', 700, 0, { half: 60, long: 46 }],
  ['table', 90, 0, { run: 10, high: 1.2, half: 4 }], fallen(140, 40, 14, 28), split(226, 0), ['drop', 262, 0, { run: 24, high: 1.8, half: 7 }], gap(326, 0, 9), fallen(392, 42, 15, 29), split(462, 0),
  shave(78, 6), shave(200, 6), split(312, -1), shave(340, 7), ['kicker', 460, -1, { run: 10, high: 1.5, half: 3.8 }],
  bumps(82, 5), split(196, 1), bumps(224, 5), ['kicker', 330, 1, { run: 10, high: 1.5, half: 3.8 }], bumps(372, 5),
  ['slide', 476, 0, { long: 206 }], ['drop', 512, 0, { run: 24, high: 1.8, half: 9 }], split(556, 0), split(566, -0.8), split(574, 0.8), ['kicker', 590, 0, { run: 11, high: 1.9, half: 5 }], fallen(626, 34, 16), ['kicker', 606, -0.9, { run: 10, high: 1.6, half: 3.8 }], ['kicker', 606, 0.9, { run: 10, high: 1.6, half: 3.8 }],
  snag(168, 0.5), snag(296, -0.5), snag(440, 0.5),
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
  { id: 'rope', name: 'Past the Rope', level: 'Closed', sign: '✕', color: '#7a4fa3', seed: 341, off: true, about: 'Deep powder, rock gaps, and snowballs coming after you.', part: { id: 'pump', name: 'Pump', s: 716 },
    style: { lay: ROPE, path: [[12, 60, 0.9]], pitch: 0.5, width: 23, banks: 0.7, noise: 0.7, groomed: 0.9, powder: 0, ice: 0, runRocks: false, rails: false, off: true } },
  { id: 'throat', name: 'The Throat', level: 'Closed', sign: '✕', color: '#1f8fa6', seed: 77, off: true, about: 'A gorge of ice, and a pipe you can ride upside down.', part: { id: 'pipe', name: 'Long pipe', s: 718 },
    style: { lay: THROAT, path: [[7, 58, 0.5]], canyon: { from: 60, to: 740, high: 8 }, pitch: 0.45, width: 12.5, swing: 0.08, banks: 0.3, noise: 0.3, groomed: 0.4, powder: 0, ice: 0, runRocks: false, rails: false, off: true } },
  { id: 'quiet', name: 'The Quiet Side', level: 'Closed', sign: '✕', color: '#4a5a78', seed: 418, off: true, dark: true, about: 'Night and fog. Bring a lamp.', part: { id: 'core', name: 'Engine core', s: 722, up: 0.75 },
    style: { lay: QUIET, path: [[9, 62, 2.2]], pitch: 0.5, width: 21, banks: 0.6, noise: 0.45, groomed: 0.6, powder: 0, ice: 0, runRocks: false, rails: false, off: true } },
];
/** Where the game begins (src/intro). Not on the piste map: straight, wide and smooth, with small jumps once the lessons are over. */
export const FIRST = { id: 'first', name: 'First slope', color: '#e0702c', seed: 7,
  style: { bends: 0.35, pitch: 0.15, width: 20, banks: 0.25, noise: 0.15, features: ['kicker', 'rollers'], from: 520, high: 0.45, gap: [70, 100], groomed: 0.15, powder: 0, ice: 0, runRocks: false, rails: true } };
/** The old road, behind the boundary gate (src/story/Road.js). Not on any map: narrow, winding, trees close on both sides, and nobody has been here for years. */
export const BACKROAD = { id: 'backroad', name: 'The Backroad', color: '#5a5f6b', seed: 613, dark: true, off: true,
  style: { lay: [['hem', 10, 0, { count: 118, every: 5.5 }]], path: [[7, 34, 1.1], [8, 57, 2.4]], pitch: 0.45, width: 5.4, swing: 0.16, banks: 0.55, noise: 0.35, groomed: 0.75, powder: 0, ice: 0, runRocks: false, rails: false, off: true } };
/** The terrace at the foot of the hill where the village stands, in world metres. */
export const TERRACE = { y: -235.2, z: 835, mid: 931, half: [138, 176] }; // `z` is where the village's axes begin, `mid` the middle of it all
/** Where the board rides, on the terrace and where the hill runs out onto it: a little into the snow. */
export const RIDE_Y = TERRACE.y - 0.12;
/** m: half as far as the hill takes to come out level on the summit, above its top. */
const LIP = 8;
const FALL = Math.tan((SLOPE.angleDeg * Math.PI) / 180), ROUND = 9;
/** The village goes down the valley in broad steps: [from z, to z, metres], in its own axes, and how high each step lies. */
const STEPS = [[-32, 6, 4.5], [92, 128, 5], [188, 214, 4]];
export const LEVELS = [0, -4.5, -9.5, -13.5], LOW = -13.5;
export function tiers(z) { let h = 0; for (const [a, b, d] of STEPS) { const t = Math.min(1, Math.max(0, (z - a) / (b - a))); h -= d * t * t * (3 - 2 * t); } return h; }
/** Height of the hillside at world z: the straight slope, curving out level where it meets the terrace. */
export function hillside(z) {
  const d = RIDE_Y + FALL * z;
  if (z < 0) { const u = Math.min(-z, 2 * LIP); return FALL * u - FALL * u * u / (4 * LIP); } // over the lip, and level on the summit
  return d < -ROUND ? -FALL * z : d > ROUND ? RIDE_Y + tiers(z - TERRACE.z) : -FALL * z + (d + ROUND) ** 2 / (4 * ROUND);
}
/** The same for the shaders. */
export const HILLSIDE_GLSL = `float hillside(float z) { if (z < 0.0) { float u = min(-z, ${(2 * LIP).toFixed(1)}); return ${FALL.toFixed(6)} * (u - u * u / ${(4 * LIP).toFixed(1)}); } float d = ${RIDE_Y.toFixed(3)} + ${FALL.toFixed(6)} * z, e = clamp(d + ${ROUND.toFixed(1)}, 0.0, ${(2 * ROUND).toFixed(1)}); return d > ${ROUND.toFixed(1)} ? ${RIDE_Y.toFixed(3)}${STEPS.map(([a, b, d]) => ` - ${d.toFixed(1)} * smoothstep(${(a + TERRACE.z).toFixed(1)}, ${(b + TERRACE.z).toFixed(1)}, z)`).join('')} : -${FALL.toFixed(6)} * z + e * e / ${(4 * ROUND).toFixed(1)}; }`;
