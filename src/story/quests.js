import { CHAPTERS } from './Story.js';

/**
 * In the lab a step can be pressed, which does it (Lab.progress): `scene` is played, `wax` gets the wax out, `set` puts a choice on the board, `pick` shows which
 * choice it is about, and any other step is out on the mountain. `how`: what the press is called.
 *
 * What there is to do in each chapter that can be played, in order. `to`: where that is: a spot in the village, or the part on the hill. `done`: from what is
 * saved and where she is, so a step can come undone: back in the village without the part, there is the lift to take again.
 */
const QUESTS = {
  gone: [
    { text: 'Go down to the lab', to: 'lab', done: (n) => n.seenLab || n.told('knees') !== undefined },
    { text: 'See what Lily wants in the kitchen', to: 'lab', scene: 'knees', how: 'Go and see', done: (n) => n.told('knees') !== undefined },
  ],
  snowdrop: [
    { text: 'Up the lift, then through the Snowdrop gate', to: 'lift', done: (n) => n.has('crank') || n.on === 'green' },
    { text: 'Find the crank handle', to: 'crank', done: (n) => n.has('crank') },
    { text: 'Bring it to Lily in the lab', to: 'lab', scene: 'crank', how: 'Give it to her', done: (n) => n.told('crank') !== undefined },
    { text: 'Wax the board at the workbench', to: 'lab', wax: true, how: 'Get the wax', done: (n) => n.has('wax') },
  ],
  shadow: [
    { text: 'Up the lift, then through the Long Shadow gate', to: 'lift', done: (n) => n.has('gauge') || n.on === 'blue' },
    { text: 'Find the pressure gauge', to: 'gauge', done: (n) => n.has('gauge') },
    { text: 'Bring it to Lily in the lab', to: 'lab', scene: 'gauge', how: 'Give it to her', done: (n) => n.told('gauge') !== undefined },
    { text: 'Put teeth on the edges', to: 'lab', set: ['edges', 1], how: 'Put them on', done: (n) => n.has('teeth') },
  ],
  icebox: [
    { text: 'Up the lift, then through The Icebox gate', to: 'lift', done: (n) => n.has('blade') || n.on === 'black' },
    { text: 'Find the fan blade', to: 'blade', done: (n) => n.has('blade') },
    { text: 'Bring it to Lily in the lab', to: 'lab', scene: 'blade', how: 'Give it to her', done: (n) => n.told('blade') !== undefined },
    { text: 'Talk to Lily', to: 'lab', scene: 'mword', how: 'Talk to her', done: (n) => n.told('mword') !== undefined },
    { text: 'Choose how far the board bends', to: 'lab', pick: 'flex', how: 'Show me', done: (n) => n.has('bend') },
  ],
  harold: [
    { text: 'Up the lift, then through Harold\'s Leap gate', to: 'lift', done: (n) => n.has('spring') || n.on === 'harold' },
    { text: 'Find the big spring', to: 'spring', done: (n) => n.has('spring') },
    { text: 'Bring it to Lily in the lab', to: 'lab', scene: 'spring', how: 'Give it to her', done: (n) => n.told('spring') !== undefined },
    { text: 'Choose how wide she stands', to: 'lab', pick: 'stance', how: 'Show me', done: (n) => n.has('feet') },
  ],
  washboard: [
    { text: 'Up the lift, then through The Washboard gate', to: 'lift', done: (n) => n.has('nozzle') || n.on === 'washboard' },
    { text: 'Find the snow nozzle', to: 'nozzle', done: (n) => n.has('nozzle') },
    { text: 'Bring it to Lily in the lab', to: 'lab', scene: 'nozzle', how: 'Give it to her', done: (n) => n.told('nozzle') !== undefined },
    { text: 'Put ballast on the nose or the tail', to: 'lab', pick: 'weight', how: 'Show me', done: (n) => n.has('brass') },
  ],
  rope: [
    { text: 'Up the lift, then past the rope at the top', to: 'lift', done: (n) => n.has('pump') || n.on === 'rope' },
    { text: 'Find the pump', to: 'pump', done: (n) => n.has('pump') },
    { text: 'Bring it to Lily in the lab', to: 'lab', scene: 'pump', how: 'Give it to her', done: (n) => n.told('pump') !== undefined },
    { text: 'Turn the ends of the board up', to: 'lab', set: ['shape', 1], how: 'Bend them up', done: (n) => n.has('bow') },
  ],
  throat: [
    { text: 'Up the lift, then through The Throat gate', to: 'lift', done: (n) => n.has('pipe') || n.on === 'throat' },
    { text: 'Find the long pipe', to: 'pipe', done: (n) => n.has('pipe') },
    { text: 'Bring it to Lily in the lab', to: 'lab', scene: 'pipe', how: 'Give it to her', done: (n) => n.told('pipe') !== undefined },
    { text: 'Switch on the headlamp', to: 'lab', set: ['lamp', 1], how: 'Switch it on', done: (n) => n.has('beam') },
  ],
  quiet: [
    { text: 'Up the lift, then through The Quiet Side gate', to: 'lift', done: (n) => n.has('core') || n.on === 'quiet' },
    { text: 'Find the engine core', to: 'core', done: (n) => n.has('core') },
    { text: 'Bring it to Lily in the lab', to: 'lab', scene: 'core', how: 'Give it to her', done: (n) => n.told('core') !== undefined },
  ],
  garage: [{ text: 'Meet Lily at her garage, by the closed gate', to: 'garage', done: (n) => n.told('garage') !== undefined }],
  backroad: [
    { text: 'Take the old board down the road', to: 'garage', done: (n) => n.has('ninth') },
    { text: 'Put the part on her table', to: 'lab', scene: 'ninth', how: 'Put it down', done: (n) => n.told('ninth') !== undefined },
  ],
  basement: [
    { text: 'Face Lily', to: 'lab', scene: 'fight', how: 'Face her', done: (n) => n.told('fight') !== undefined },
    { text: 'Get out of the cuffs', to: 'lab', scene: 'cuffs', how: 'Wake up', done: (n) => n.told('cuffs') !== undefined },
    { text: 'Hear her out', to: 'lab', scene: 'listen', how: 'Listen', done: (n) => n.told('listen') !== undefined },
  ],
};
export const inOrder = CHAPTERS.filter((c) => QUESTS[c.id]);

/** `now`: { at, seenLab, told(id), has(part), on: the run she is on }. Gives the chapter's name, its steps up to the first that is not done, and where that one is. */
export function todo(now) {
  let c = null, steps = [];
  for (const q of inOrder) {
    if (CHAPTERS.indexOf(q) < now.at) continue; // the story has gone on without it
    c = q; steps = []; for (const s of QUESTS[q.id]) { const done = !!s.done(now); steps.push({ ...s, done }); if (!done) break; }
    if (!steps.at(-1).done) break;
  }
  const next = steps.find((s) => !s.done) ?? null; return { id: c?.id ?? null, name: c?.name ?? '', steps, next, over: !next };
}
