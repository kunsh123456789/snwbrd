const s = (name, gain, rate = 1, more = {}) => ({ name, gain, rate, ...more }), STEPS = [0, 2, 4, 7, 9], note = (n) => 2 ** ((STEPS[n % 5] + 12 * Math.floor(n / 5)) / 12), { min } = Math;
const learnt = () => [0, 2, 4, 5].map((n, i) => s('note', 0.12, 1.2 * note(n), { delay: 0.09 * i }));
/** What each of the moves sounds like. */
const SOUNDS = {
  revert: () => [s('scrape', 0.3, 1.5), s('whoosh', 0.3, 1.5)], wall: () => [s('thud', 0.4, 1.3), s('scrape', 0.4, 0.8), s('wood', 0.2, 0.8)], kick: () => [s('slap', 0.5, 0.8), s('whoosh', 0.6, 0.9), s('note', 0.08, 1.5)],
  bounce: ({ n }) => [s('branch', 0.35, 1.1), s('whoosh', 0.4, 1.2), s('note', 0.12, note(min(12, n))), s('pop', 0.3, 0.7)], hook: () => [s('zip', 0.6, 1.2), s('whoosh', 0.4, 1.5), s('metal', 0.3, 1.6, { delay: 0.09 })], unhook: ({ t }) => [s('zip', 0.35, 1.7), ...(t > 0.35 ? [s('whoosh', 0.7, 0.75)] : [])],
  slam: () => [s('whoosh', 0.9, 0.5)], crash: ({ high }) => { const k = min(1, high / 9); return [s('boom', 0.35 + 0.5 * k, 0.8), s('sub', 0.5 + 0.4 * k, 0.8), s('thud', 0.8, 0.7), s('snow', 0.7, 0.6)]; }, again: () => [s('whoosh', 0.8, 1.1), s('rise', 0.12), s('note', 0.12, 1.5), s('note', 0.12, 2, { delay: 0.07 })],
  plant: () => [s('land', 0.4, 1.4), s('snow', 0.3, 1.2)], unplant: () => [s('whoosh', 0.45, 1.1), s('cloth', 0.3)],
  rush: () => [s('whoosh', 0.8, 0.6), s('whoosh', 0.4, 1.1, { delay: 0.08 })], full: () => [s('bell', 0.09, 1.5), s('bell', 0.09, 2, { delay: 0.1 })], lilyMode: () => [s('boom', 0.5, 1.2), s('rise', 0.2), s('sub', 0.6), ...[0, 2, 4, 5, 7].map((n, i) => s('note', 0.14, note(n), { delay: 0.06 * i }))], lilyOver: () => [s('whoosh', 0.4, 0.5), s('note', 0.09, 1), s('note', 0.09, 0.75, { delay: 0.12 })],
  stopped: () => [s('jukebox', 0.25, 1.4), s('bell', 0.09, 1.5, { delay: 0.05 }), s('bell', 0.09, 2.25, { delay: 0.12 })], lostIt: () => [s('note', 0.12, 0.75), s('note', 0.12, 0.56, { delay: 0.14 }), s('thud', 0.4, 0.7)],
  'toss-throw': () => [s('whoosh', 0.35, 1.9)], 'toss-hit': () => [s('snow', 0.6, 1.3), s('pop', 0.4, 1.2), s('slap', 0.35, 1.3), s('note', 0.1, 2)], 'toss-splat': () => [s('snow', 0.3, 1.4)],
  'beat-row': () => [s('note', 0.07, 1), s('note', 0.07, 1.5, { delay: 0.1 })], 'beat-lit': () => [s('tick', 0.3, 0.9)], 'beat-hit': (n) => [s('bell', 0.12, note(min(12, n))), s('note', 0.12, note(min(12, n))), s('whoosh', 0.3, 1.3)], 'beat-miss': () => [s('wood', 0.25, 0.6)], 'beat-whole': learnt,
  dared: () => [s('click', 0.5), s('note', 0.1, 1.5), s('note', 0.1, 1.5, { delay: 0.12 })], dareDone: () => [...learnt(), s('cheer', 0.25)], dareMissed: () => [s('note', 0.09, 0.8), s('note', 0.09, 0.6, { delay: 0.13 })],
  'rival-in': () => [s('snow', 0.6, 0.8), s('land', 0.5, 0.9), s('whoosh', 0.5, 0.8)], 'rival-go': () => [s('crack', 0.4, 1.3)], 'rival-shoved': () => [s('thud', 0.8, 1.1), s('cloth', 0.6), s('slap', 0.4, 0.8)], 'rival-fell': () => [s('thud', 0.6, 0.8), s('snow', 0.7, 0.7)], 'rival-near': () => [s('bell', 0.09, 1), s('bell', 0.09, 1, { delay: 0.18 })], 'rival-won': () => [...learnt(), s('cheer', 0.4)], 'rival-lost': () => [s('note', 0.1, 0.75), s('note', 0.1, 0.6, { delay: 0.15 })],
  'lesson-start': () => [s('paper', 0.4), s('note', 0.1, 1.25), s('note', 0.1, 1.5, { delay: 0.1 })], 'lesson-step': () => [s('note', 0.1, 1.5)], 'lesson-learnt': learnt,
};
export const moveSounds = (what, v) => SOUNDS[what]?.(v) ?? [];
