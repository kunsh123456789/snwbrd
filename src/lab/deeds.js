import { FINDS } from '../wild/finds.js';
/**
 * How the parts of the board are earned: by doing things out there. What has been done is counted in the save (`progress.deeds`), and
 * from that alone it follows which parts he has. The rest of the parts have been in the lab from the start.
 *   need   { what: how many of it }
 *   how    what to do, for the tag of a part he has not got
 */
const DEED = (what, n, how, unit = null) => ({ what, n, how, unit });
export const EARNED = {
  outrigger: DEED('runs', 1, 'Finish a run'),
  claw: DEED('falls', 3, 'Land badly 3 times'),
  spoiler: DEED('fast', 80, 'Reach 80 km/h on a run', 'km/h'),
  spring: DEED('tricks', 25, 'Land 25 tricks'),
  bell: DEED('smashed', 5, 'Break 5 things in the village'),
  runner: DEED('icebox', 1, 'Finish The Icebox'),
  heater: DEED('powder', 1000, 'Ride 1000 m through powder', 'm'),
  magnet: DEED('rails', 10, 'Slide 10 rails'),
  gyro: DEED('perfect', 5, 'Make 5 perfect landings'),
  balloon: DEED('pigs', 1, 'Catch a golden pig'),
  chute: DEED('air', 2.5, 'Stay in the air for 2.5 seconds', 's'),
  wing: DEED('spun', 1, 'Land a 540'),
  fan: DEED('far', 1000, 'Ride 1 km out of the village', 'm'),
  plough: DEED('snowmen', 10, 'Knock over 10 snowmen'),
  flywheel: DEED('slides', 5, 'Hold 5 full powerslides'),
  rocket: DEED('marked', 3, 'Finish 3 different runs'),
  spider: DEED('arcade', 1, 'Beat one of Lily\'s high scores in the basement'),
  dragon: DEED('tops', 5, 'Land on 5 roofs in the village'),
  dozer: DEED('parlour', 3, 'Win a medal in 3 of the village\'s games'),
  glove: DEED('snowed', 15, 'Hit 15 people with snowballs'),
  paw: DEED('yeti', 1, 'See something big in the trees'),
  sail: DEED('find.sail', 1, 'Search the landmarks far out of the village'),
  antlers: DEED('find.antlers', 1, 'Search the landmarks far out of the village'),
  // the second lot (partsMore.js)
  mattress: DEED('falls', 1, 'Land badly'),
  sandbag: DEED('sorted', 10, 'Sort 10 parts on the belt in the basement'),
  exhaust: DEED('fast', 65, 'Reach 65 km/h on a run', 'km/h'),
  rudder: DEED('slides', 2, 'Hold 2 full powerslides'),
  glide: DEED('perfect', 2, 'Make 2 perfect landings'),
  plane: DEED('air', 1.8, 'Stay in the air for 1.8 seconds', 's'),
  horn: DEED('rails', 3, 'Slide 3 rails'),
  flag: DEED('far', 300, 'Ride 300 m out of the village', 'm'),
  keel: DEED('marked', 2, 'Finish 2 different runs'),
  bubbles: DEED('warm', 30, 'Sit by the village fire for 30 seconds', 'seconds'),
  bees: DEED('punched', 5, 'Punch 5 people in the village'),
  shocks: DEED('sorted', 30, 'Sort 30 parts on the belt in the basement'),
  spikes: DEED('clean', 1, 'Finish a run without crashing'),
  frog: DEED('near', 10, 'Brush past 10 things without touching them'),
  lights: DEED('moonlit', 1, 'Finish a run at night'),
  toaster: DEED('missions', 1, 'Finish a side mission'),
  pogo: DEED('tops', 2, 'Land on 2 roofs in the village'),
  anvil: DEED('falls', 10, 'Land badly 10 times'),
  blower: DEED('smashed', 15, 'Break 15 things in the village'),
  feather: DEED('tricks', 50, 'Land 50 tricks'),
  duck: DEED('sortrun', 12, 'Sort 12 parts in a row without a mistake, in the basement'),
  jelly: DEED('sorted', 60, 'Sort 60 parts on the belt in the basement'),
  cloud: DEED('misty', 1, 'Finish a run in the fog'),
  cannon: DEED('fights', 1, 'Win a snowball fight'),
  anchor: DEED('dunks', 1, 'Fall through the ice on a lake'),
  kite: DEED('flown', 1, 'Ride one of the big winds'),
  snail: DEED('caves', 1, 'Ride all the way through an ice cave'),
  chains: DEED('powder', 3000, 'Ride 3000 m through powder', 'm'),
  cone: DEED('fast', 95, 'Reach 95 km/h on a run', 'km/h'),
  confetti: DEED('perfect', 15, 'Make 15 perfect landings'),
  nitro: DEED('marked', 5, 'Finish 5 different runs'),
  rotor: DEED('air', 3.5, 'Stay in the air for 3.5 seconds', 's'),
  disco: DEED('sorted', 120, 'Sort 120 parts on the belt in the basement'),
  ufo: DEED('sortbest', 5000, 'Beat Lily\'s score on the sorting belt in the basement', 'points'),
};
/** Not earned but bought, at the used parts in the village (shop/goods.js). */
export const SOLD = new Set(['party', 'whoopee', 'rusty', 'trolley']);
const MOST = new Set(['fast', 'air', 'far', 'queued', 'felled', 'rooftops', 'missions', 'mugs', 'skittles', 'sortrun', 'sortbest']);          // of these the best counts, of the others all together

const CLUE = new Set(FINDS.filter((f) => f.kind === 'clue').map((f) => f.id));
/** What is known from elsewhere in the save, so that nobody has to do again what they have done. */
function known(p) {
  const ids = Object.keys(p.runs ?? {}); return { ...Object.fromEntries(Object.keys(p.finds ?? {}).map((id) => [`find.${id}`, 1])), runs: ids.length, marked: ids.length, icebox: ids.includes('black') ? 1 : 0, far: p.far ?? 0, tops: p.roofs?.length ?? 0, iced: p.cookie ? 1 : 0, landmarks: Object.keys(p.sights ?? {}).length, truths: Object.keys(p.finds ?? {}).filter((id) => CLUE.has(id)).length, arcade: Object.keys(p.arcade ?? {}).length ? Object.values(p.arcade).filter((a) => a?.won).length : 0, parlour: Object.values(p.parlour ?? {}).filter((g) => g?.medal).length };
}
export class Deeds {
  /** `save`: core/Save.js. `on(id)`: a part has just been earned. */
  constructor(save, on = () => {}) { this.save = save; this.on = on; this.pending = {}; this.goals = []; this.after = null; /* more to reach than parts: [what, how many], and who is told after something was done: main.js */ this.look(); }
  get counts() { return this.save.progress.deeds ?? {}; }
  /** Read again after the save has changed underneath. Whoever built a board before parts had to be earned keeps what is on it. */
  look(ids = []) {
    const p = this.save.progress; if (!p.deeds && ids.length) this.save.note({ deeds: { kept: Object.fromEntries(ids.map((id) => [id, 1])) } });
    this.had = new Set([...Object.keys(EARNED), ...SOLD].filter((id) => this.has(id)));
  }
  bought(id) { return !!this.save.progress.bought?.[id]; }
  count(what) { if (what === 'parts') return Object.keys(EARNED).filter((id) => this.has(id)).length; return Math.max(this.counts[what] ?? 0, known(this.save.progress)[what] ?? 0) + (MOST.has(what) ? 0 : this.pending[what] ?? 0); }
  has(id) { if (SOLD.has(id)) return this.bought(id) || !!this.counts.kept?.[id]; const e = EARNED[id]; return !e || !!this.counts.kept?.[id] || this.count(e.what) >= e.n; }
  /** Earned, and not looked at yet. */
  fresh(id) { return (!!EARNED[id] || SOLD.has(id)) && this.has(id) && !this.counts.seen?.[id] && !this.counts.kept?.[id]; }
  seen(id) { if (this.fresh(id)) this.write({ seen: { ...this.counts.seen, [id]: 1 } }); }
  /** For the tag: "Finish 3 different runs (1 of 3)". */
  how(id) { if (SOLD.has(id)) return 'Sold in the village, behind the Woollens stall'; const e = EARNED[id]; if (!e) return ''; const n = Math.min(e.n, this.count(e.what)), at = e.unit === 's' ? n.toFixed(1) : Math.floor(n); return e.n === 1 ? e.how : `${e.how} (${at} of ${e.n}${e.unit ? ` ${e.unit}` : ''})`; }
  /** Something was done, `n` times or by so much. Small amounts are gathered and written down now and then (`flush`). */
  did(what, n = 1, later = false) {
    if (MOST.has(what)) { if (!(n > this.count(what))) return; if (later && !this.nears(what, n)) return; this.write({ [what]: n }); }
    else if (later && !this.nears(what, this.count(what) + n)) { this.pending[what] = (this.pending[what] ?? 0) + n; return; }
    else { const now = (this.counts[what] ?? 0) + (this.pending[what] ?? 0) + n; this.pending[what] = 0; this.write({ [what]: Math.max(now, (known(this.save.progress)[what] ?? 0)) }); }
    this.check();
  }
  /** Whether that is the moment one of them is earned. */
  nears(what, n) { return this.goals.some(([w, m]) => w === what && this.count(what) < m && n >= m) || Object.values(EARNED).some((e) => e.what === what && this.count(what) < e.n && n >= e.n); }
  flush() { const more = {}; for (const [k, n] of Object.entries(this.pending)) if (n) more[k] = (this.counts[k] ?? 0) + n; this.pending = {}; if (Object.keys(more).length) this.write(more); }
  write(change) { this.save.note({ deeds: { ...this.counts, ...change } }); }
  /** Tells of what has been earned since the last look. */
  check() { for (const id of [...Object.keys(EARNED), ...SOLD]) if (!this.had.has(id) && this.has(id)) { this.had.add(id); this.on(id); } this.after?.(); }
}
/** Two counts of the same game: nobody loses anything. */
export function together(a, b) {
  if (!a || !b) return a ?? b ?? null; const out = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) out[k] = k === 'kept' || k === 'seen' || k === 'medals' ? { ...b[k], ...a[k] } : Math.max(a[k] ?? 0, b[k] ?? 0);
  return out;
}
