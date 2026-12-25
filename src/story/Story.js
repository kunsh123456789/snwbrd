import { SCENES } from './scenes.js';
import { LIFTS } from './lifts.js';
import { MISSIONS, jobs } from './missions.js';
import { ERRANDS } from './errands.js';
import { STAGES } from './backroad.js';

/** The story in order. `ready`: there is something to play in it. The rest is still only in docs/STORY.md. */
export const CHAPTERS = [
  { id: 'gone', name: 'The machine is gone', ready: true },
  { id: 'snowdrop', name: 'Snowdrop: the crank handle', part: 'crank', ready: true }, { id: 'shadow', name: 'Long Shadow: the pressure gauge', part: 'gauge', ready: true }, { id: 'icebox', name: 'The Icebox: the fan blade', part: 'blade', ready: true },
  { id: 'harold', name: 'Harold\'s Leap: the big spring', part: 'spring', ready: true }, { id: 'washboard', name: 'The Washboard: the snow nozzle', part: 'nozzle', ready: true }, { id: 'rope', name: 'Past the Rope: the pump', part: 'pump', ready: true },
  { id: 'throat', name: 'The Throat: the long pipe', part: 'pipe', ready: true }, { id: 'quiet', name: 'The Quiet Side: the engine core', part: 'core', ready: true }, { id: 'garage', name: 'The garage', ready: true },
  { id: 'backroad', name: 'The Backroad', part: 'ninth', ready: true }, { id: 'basement', name: 'The basement', ready: true },
];
/** The chapter that a run is for. */
export const CLIMB = { green: 1, blue: 2, black: 3, harold: 4, washboard: 5, rope: 6, throat: 7, quiet: 8 };
const NEW = { at: 0, told: {}, got: {}, bag: {}, prints: 0, turn: 0 }; // `word`: his safe word; `tongue`: it froze to a buckle, until the next run; `got`: the parts of the machine that have been found; the chapter, which scenes have been and what was picked in them, and how often it has been jumped about in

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
  lift(run) { return LIFTS.find((l) => l.run === run && l.from <= this.state.at && this.told(l.id) === undefined) ?? null; }
  /** Up a run: its chapter begins, once she has the part from the one before. */
  climb(run) { const n = CLIMB[run], before = CHAPTERS[n - 1]?.part; if (n && (!before || this.told(before) !== undefined)) this.reach(n); }
  /** Is the part of the machine that lies on this run there to be found? */
  lies(run) { return !!run?.part && this.state.at >= CLIMB[run.id] && !this.has(run.part.id); }
  /** Edges and flex are earned, but who had the workshop before that was so keeps them (`kept`). Asked at the lab's door. */
  settle() { if (this.state.kept === undefined) this.put({ kept: !!this.save.progress.board }); if (this.told('ninth') !== undefined) this.reach(11); }
  /** What he did with what he found: 'hidden' if she was not shown all of it, 'shown' if she was, null if there was nothing. */
  get bag() { const how = Object.values(this.state.bag ?? {}); return how.includes('hidden') ? 'hidden' : how.length ? 'shown' : null; }
  /** What can be done to the board so far. */
  get tools() { const { kept, told } = this.state; return { wax: told.crank !== undefined, edges: !!kept || told.gauge !== undefined, flex: !!kept || told.blade !== undefined, stance: told.spring !== undefined, weight: told.nozzle !== undefined, shape: told.pump !== undefined, lamp: told.pipe !== undefined }; }
  reach(n) { if (n > this.state.at) this.put({ at: n }); }
  /** To a chapter, back or on. What belongs to it and to later ones has not happened yet. */
  jump(n) { const { told, got, turn } = this.state, parts = CHAPTERS.slice(0, n).map((c) => c.part), before = new Set([...SCENES, ...LIFTS, ...MISSIONS, ...ERRANDS, ...STAGES].filter((s) => s.from < n).map((s) => s.id)); this.put({ at: n, turn: turn + 1, prints: 0, bag: n ? this.state.bag : {}, told: Object.fromEntries(Object.entries(told).filter(([id]) => before.has(id))), got: Object.fromEntries(Object.entries(got).filter(([id]) => parts.includes(id))) }); }
  visit() { this.fresh.clear(); }
  /** The side missions, once there are any. */
  get jobs() { const all = jobs((id) => this.told(id)); return this.sussy === false ? all.filter((j) => j.clean) : all; }
  /** The next scene waiting to happen in a part of the lab. */
  waiting(where) { const { at, told } = this.state; return SCENES.find((s) => s.where === where && s.from <= at && told[s.id] === undefined && (!s.when || s.when(this.save.progress)) && (!s.after || (told[s.after] !== undefined && !this.fresh.has(s.after)))) ?? null; }
}
