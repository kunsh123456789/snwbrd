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
/** The terrace at the foot of the hill where the village stands, in world metres. */
export const TERRACE = { y: -247.5, z: 835, half: [78, 80] };
