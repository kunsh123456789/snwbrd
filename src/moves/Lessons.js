/**
 * What she teaches, in this order: one new thing at a time, once he has made so many points altogether, or finished so many runs. `keys`: what to press, `thumbs`: the same
 * without a keyboard; `done(e)`: how often that counts (0: not at all) of `times`. The words she says with it are in lines.js.
 */
export const LESSONS = [
  { id: 'switch', name: 'Riding switch', at: [2500, 1], keys: 'Tap Shift', thumbs: 'Tap Revert', how: 'Swing her round, twice', does: 'She rides backwards. Tricks begun like that pay more, and it saves a combo', times: 2, is: ['revert'] },
  { id: 'flow', name: 'Flow', at: [7000, 1], keys: 'Hold Shift', thumbs: 'Hold Boost', how: 'Tricks fill the line under your points. Spend it', does: 'A long push, on the snow', times: 1, is: ['rushed'] },
  { id: 'bank', name: 'Bank it or risk it', at: [13000, 2], keys: 'Enter', thumbs: 'Tap Bank', how: 'Land a trick and stop the combo yourself', does: 'A quarter more than letting it run out. From now on a fall costs all of it', times: 1, is: ['banked'] },
  { id: 'bounce', name: 'Treetops', at: [20000, 2], keys: 'Space in the air', thumbs: 'Tap in the air', how: 'Jump, then jump again beside a treetop', does: 'Trees, towers, lift cabins, rivals. Each one in a row is worth more', times: 1, is: ['bounce'] },
  { id: 'toss', name: 'Snowballs', at: [29000, 3], keys: 'F', thumbs: 'Tap Throw', how: 'Hit two of the boards beside the run', does: 'She finds her own aim. From the air it is worth double', times: 2, is: ['hit'] },
  { id: 'hands', name: 'Hand drag', at: [39000, 3], keys: 'Hold J in a hard turn', thumbs: 'Turn hard and stay in it', how: 'Lean right over and touch the snow', does: 'Points for as long as the glove is down', times: 1, is: ['drag'] },
  { id: 'dare', name: 'Dares', at: [50000, 4], keys: '', thumbs: '', how: 'Do as she says, before the time is up', does: 'She calls one out now and then, for a lot of points', times: 1, is: ['dared'] },
  { id: 'slam', name: 'Body slam', at: [63000, 5], keys: 'Shift in the air', thumbs: 'Tap Slam in the air', how: 'Jump high, and come down hard', does: 'Flattens what stands round her. Jump right as she lands and she is up again', times: 1, is: ['crash'] },
  { id: 'wall', name: 'Wall rides', at: [78000, 6], keys: 'Steer into a wall', thumbs: 'Steer into a wall', how: 'Ride up the next rock face or cabin', does: 'Jump off it to go high', times: 1, is: ['wall'] },
  { id: 'beat', name: 'Gates on the beat', at: [95000, 7], keys: '', thumbs: '', how: 'Through three gates while they are lit', does: 'They light up with the music. Each one in a row is worth more', times: 3, is: ['gate'] },
  { id: 'hook', name: 'The hook', at: [115000, 8], keys: 'Hold ;', thumbs: 'Hold Hook', how: 'Hook a tree ahead, then let go', does: 'It swings her round, and throws her on when she lets go', times: 1, is: ['hook'] },
  { id: 'plant', name: 'Handplant', at: [138000, 9], keys: 'Shift at the lip of a jump', thumbs: 'Tap Plant at the lip', how: 'Go up a jump and stop on one hand', does: 'Hold it to stay longer', times: 1, is: ['plant'] },
  { id: 'rival', name: 'Rivals', at: [165000, 10], keys: '', thumbs: '', how: 'Beat whoever drops in beside her', does: 'A race to a flag, or a contest of tricks. Shoving is allowed', times: 1, is: ['met'] },
  { id: 'lily', name: 'Lily Mode', at: [200000, 12], keys: '1', thumbs: 'Tap Lily Mode', how: 'Fill the flow right up, and let it all go', does: 'Ten seconds: double points, and nothing stands in her way', times: 1, is: ['lily'] },
];
export const lesson = (id) => LESSONS.find((l) => l.id === id), LONG = 45, ON = [6, 20]; // s until she gives up on it for this run; s into a run the first comes, and s after one the next

export class Lessons {
  /** `kept`: { known: { id: 1 }, runs }, from the save. `on(what, lesson)`: 'start', 'step', 'learnt', 'later'. */
  constructor(kept, on = () => {}) { this.on = on; this.now = null; this.take(kept); this.reset(); }
  take(kept) { this.known = { ...kept?.known }; this.runs = kept?.runs ?? 0; }
  get kept() { return { known: { ...this.known }, runs: this.runs }; }
  knows(id) { return !!this.known[id]; }
  reset() { this.stop(); this.t = 0; this.wait = ON[0]; this.tired = false; }
  get next() { return LESSONS.find((l) => !this.known[l.id]) ?? null; }
  /** Has he earned it? */
  ready(l, points) { return !!l && (points >= l.at[0] || this.runs >= l.at[1]); }
  finished() { this.runs++; }
  start(l) { this.now = { l, n: 0, t: 0 }; this.on('start', l); }
  stop() { if (this.now) { const { l } = this.now; this.now = null; this.on('later', l); } }
  /** `may`: there is room for one on this run, now. `points`: all he has ever made. */
  update(dt, may, points) {
    if (this.now) { if ((this.now.t += dt) > LONG) { this.tired = true; this.stop(); } return; } if (!may) return; this.t += dt; if (this.t < this.wait || this.tired) return;
    const l = this.want ? lesson(this.want) : this.next; if (l && !this.known[l.id] && (this.want || this.ready(l, points))) { this.want = null; this.start(l); }
  }
  /** Something she did. True when that was the last of it. */
  did(what) {
    const { now } = this; if (!now || !now.l.is.includes(what)) return false; if (++now.n < now.l.times) { this.on('step', now.l); return false; }
    this.now = null; this.known[now.l.id] = 1; this.t = 0; this.wait = ON[1]; this.on('learnt', now.l); return true;
  }
}
