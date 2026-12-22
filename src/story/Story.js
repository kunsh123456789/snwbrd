import { SCENES } from './scenes.js';
import { LIFTS } from './lifts.js';

/** The story in order. `ready`: there is something to play in it. The rest is still only in docs/STORY.md. */
export const CHAPTERS = [
  { id: 'gone', name: 'The machine is gone', ready: true },
  { id: 'snowdrop', name: 'Snowdrop: the crank handle', part: 'crank', ready: true }, { id: 'shadow', name: 'Long Shadow: the pressure gauge' }, { id: 'icebox', name: 'The Icebox: the fan blade' },
  { id: 'harold', name: 'Harold\'s Leap: the big spring' }, { id: 'washboard', name: 'The Washboard: the snow nozzle' }, { id: 'rope', name: 'Past the Rope: the pump' },
  { id: 'throat', name: 'The Throat: the long pipe' }, { id: 'quiet', name: 'The Quiet Side: the engine core' }, { id: 'garage', name: 'The garage' },
  { id: 'backroad', name: 'The Backroad' }, { id: 'basement', name: 'The basement' },
];
const NEW = { at: 0, told: {}, got: {}, bag: {}, prints: 0, turn: 0 }; // `got`: the parts of the machine that have been found; the chapter, which scenes have been and what was picked in them, and how often it has been jumped about in

/** How far the story is, kept with the rest of the game. */
export class Story {
  constructor(save) { this.save = save; this.fresh = new Set(); } // `fresh`: what has been on this visit to the lab
  get state() { return { ...NEW, ...this.save.progress.story }; }
  put(change) { this.save.note({ story: { ...this.state, ...change } }); }
  /** What was picked in a scene, or undefined if it has not been. */
  told(id) { return this.state.told[id]; }
  tell(id, picked) { this.fresh.add(id); this.put({ told: { ...this.state.told, [id]: picked } }); }
  has(part) { return !!this.state.got[part]; }
  /** Something found: 'shown' to Lily or 'hidden' from her. */
  keep(find, how) { this.put({ bag: { ...this.state.bag, [find]: how } }); }
  find(part) { this.put({ got: { ...this.state.got, [part]: true } }); }
  /** What is said on the way up a run, if it has not been yet. */
  lift(run) { return LIFTS.find((l) => l.run === run && this.told(l.id) === undefined) ?? null; }
  reach(n) { if (n > this.state.at) this.put({ at: n }); }
  /** To a chapter, back or on. What belongs to it and to later ones has not happened yet. */
  jump(n) { const { told, got, turn } = this.state, parts = CHAPTERS.slice(0, n).map((c) => c.part), before = new Set([...SCENES, ...LIFTS].filter((s) => s.from < n).map((s) => s.id)); this.put({ at: n, turn: turn + 1, prints: 0, bag: n ? this.state.bag : {}, told: Object.fromEntries(Object.entries(told).filter(([id]) => before.has(id))), got: Object.fromEntries(Object.entries(got).filter(([id]) => parts.includes(id))) }); }
  visit() { this.fresh.clear(); }
  /** The next scene waiting to happen in a part of the lab. */
  waiting(where) { const { at, told } = this.state; return SCENES.find((s) => s.where === where && s.from <= at && told[s.id] === undefined && (!s.when || s.when(this.save.progress)) && (!s.after || (told[s.after] !== undefined && !this.fresh.has(s.after)))) ?? null; }
}
