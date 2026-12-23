import { CHAPTERS } from './Story.js';

/**
 * What there is to do in each chapter that can be played, in order. `to`: where that is: a spot in the village, or the part on the hill. `done`: from what is
 * saved and where she is, so a step can come undone: back in the village without the part, there is the lift to take again.
 */
const QUESTS = {
  gone: [
    { text: 'Go down to the lab', to: 'lab', done: (n) => n.seenLab },
    { text: 'See what Lily wants in the kitchen', to: 'lab', done: (n) => n.told('knees') !== undefined },
  ],
  snowdrop: [
    { text: 'Ride the lift up Snowdrop', to: 'lift', done: (n) => n.has('crank') || n.on === 'green' },
    { text: 'Find the crank handle', to: 'crank', done: (n) => n.has('crank') },
    { text: 'Bring it to Lily in the lab', to: 'lab', done: (n) => n.told('crank') !== undefined },
    { text: 'Wax the board at the workbench', to: 'lab', done: (n) => n.has('wax') },
  ],
  shadow: [
    { text: 'Ride the lift up Long Shadow', to: 'lift', done: (n) => n.has('gauge') || n.on === 'blue' },
    { text: 'Find the pressure gauge', to: 'gauge', done: (n) => n.has('gauge') },
    { text: 'Bring it to Lily in the lab', to: 'lab', done: (n) => n.told('gauge') !== undefined },
    { text: 'Put teeth on the edges', to: 'lab', done: (n) => n.has('teeth') },
  ],
  icebox: [
    { text: 'Ride the lift up The Icebox', to: 'lift', done: (n) => n.has('blade') || n.on === 'black' },
    { text: 'Find the fan blade', to: 'blade', done: (n) => n.has('blade') },
    { text: 'Bring it to Lily in the lab', to: 'lab', done: (n) => n.told('blade') !== undefined },
    { text: 'Talk to Lily', to: 'lab', done: (n) => n.told('mword') !== undefined },
    { text: 'Choose how far the board bends', to: 'lab', done: (n) => n.has('bend') },
  ],
  harold: [
    { text: 'Ride the lift up Harold\'s Leap', to: 'lift', done: (n) => n.has('spring') || n.on === 'harold' },
    { text: 'Find the big spring', to: 'spring', done: (n) => n.has('spring') },
    { text: 'Bring it to Lily in the lab', to: 'lab', done: (n) => n.told('spring') !== undefined },
    { text: 'Choose how wide she stands', to: 'lab', done: (n) => n.has('feet') },
  ],
  washboard: [
    { text: 'Ride the lift up The Washboard', to: 'lift', done: (n) => n.has('nozzle') || n.on === 'washboard' },
    { text: 'Find the snow nozzle', to: 'nozzle', done: (n) => n.has('nozzle') },
    { text: 'Bring it to Lily in the lab', to: 'lab', done: (n) => n.told('nozzle') !== undefined },
    { text: 'Put ballast on the nose or the tail', to: 'lab', done: (n) => n.has('brass') },
  ],
  rope: [
    { text: 'Ride the lift to Past the Rope', to: 'lift', done: (n) => n.has('pump') || n.on === 'rope' },
    { text: 'Find the pump', to: 'pump', done: (n) => n.has('pump') },
    { text: 'Bring it to Lily in the lab', to: 'lab', done: (n) => n.told('pump') !== undefined },
    { text: 'Turn the ends of the board up', to: 'lab', done: (n) => n.has('bow') },
  ],
  throat: [
    { text: 'Ride the lift up The Throat', to: 'lift', done: (n) => n.has('pipe') || n.on === 'throat' },
    { text: 'Find the long pipe', to: 'pipe', done: (n) => n.has('pipe') },
    { text: 'Bring it to Lily in the lab', to: 'lab', done: (n) => n.told('pipe') !== undefined },
    { text: 'Switch on the headlamp', to: 'lab', done: (n) => n.has('beam') },
  ],
  quiet: [
    { text: 'Ride the lift up The Quiet Side', to: 'lift', done: (n) => n.has('core') || n.on === 'quiet' },
    { text: 'Find the engine core', to: 'core', done: (n) => n.has('core') },
    { text: 'Bring it to Lily in the lab', to: 'lab', done: (n) => n.told('core') !== undefined },
  ],
};
export const inOrder = CHAPTERS.filter((c) => QUESTS[c.id]);

/** `now`: { at, seenLab, told(id), has(part), on: the run she is on }. Gives the chapter's name, its steps up to the first that is not done, and where that one is. */
export function todo(now) {
  let c = null, steps = [];
  for (const q of inOrder) {
    if (CHAPTERS.indexOf(q) < now.at) continue; // the story has gone on without it
    c = q; steps = []; for (const s of QUESTS[q.id]) { const done = !!s.done(now); steps.push({ text: s.text, to: s.to, done }); if (!done) break; }
    if (!steps.at(-1).done) break;
  }
  const next = steps.find((s) => !s.done) ?? null; return { id: c?.id ?? null, name: c?.name ?? '', steps, next, over: !next };
}
