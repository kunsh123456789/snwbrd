/** What she shouts in the middle of a run, and what comes of it. The words are docs/STORY.md's. */
export const SAID = { left: ['Left rail. Now.', 'smug'], right: ['Right rail. Now.', 'smug'], good: ['Good piggy.', 'happy'], meant: ['...I *meant* that.', 'eyeroll'],
  jump: ['Jump. Now. I didn\'t say *think*.', 'smug'], men: ['Those snowmen. All of them. They know what they did.', 'smug'] };
const AHEAD = [34, 62], ASIDE = 2, AFTER = 70;          // m to the rail when she says it; m to one side of her; m past it that he has to come up with something better
const EVERY = 13, MOST = 3, FAST = 6;                   // s between two, how many on a run, and m/s she has to be going
export const BETTER = 2500;                             // points
const HIGH = 0.45;                                      // s in the air that count as having jumped

export class Orders {
  constructor() { this.reset(); }
  reset() { this.now = null; this.rest = 6; this.given = 0; this.cheek = 0; this.last = null; }
  /**
   * `lines`: what there is to grind (sim/Park.js); `jumps`: [{ s, x }], where they throw her off; `racks` of snowmen: [{ s, x }]. `x`, `s`: where she is, across and
   * down the hill. Gives a key of SAID when there is something she wants, never the same kind twice running if there is a choice; 'ignored' when nothing came of it; or null.
   */
  update(dt, { lines = [], jumps = [], racks = [], x, s, speed, busy = false }) {
    this.rest -= dt;
    if (this.now) { if (s < this.now.to + AFTER || busy) return null; this.now = null; this.rest = EVERY; this.cheek++; return 'ignored'; }
    if (this.rest > 0 || this.given >= MOST || speed < FAST || busy) return null;
    const near = (at) => at - s > AHEAD[0] && at - s < AHEAD[1], can = [];
    const line = lines.find((l) => l.kind === 'rail' && near(l.from) && Math.abs(l.at[0][0] - x) > ASIDE), jump = jumps.find((j) => near(j.s) && Math.abs(j.x - x) < 14), men = racks.find((r) => near(r.s));
    if (line) can.push({ kind: 'rail', what: line.at[0][0] > x ? 'left' : 'right', line, to: line.to }); // down the hill, +x is on her left
    if (jump) can.push({ kind: 'jump', what: 'jump', to: jump.s }); if (men) can.push({ kind: 'men', what: 'men', to: men.s });
    const now = can.find((c) => c.kind !== this.last) ?? can[0]; if (!now) return null;
    this.now = { ...now, on: false }; this.last = now.kind; this.given++; return now.what;
  }
  done() { this.now = null; this.rest = EVERY; return true; }
  /** Back on the snow after `flew` s, at `s`: true if that was the jump she wanted. */
  landed(flew, s) { return this.now?.kind === 'jump' && flew > HIGH && s > this.now.to && s < this.now.to + AFTER && this.done(); }
  /** Snowmen down, `all` of them or not. */
  bowled(all) { return this.now?.kind === 'men' && all && this.done(); }
  /** She is on a line. */
  rail(line) { if (this.now?.line && this.now.line === line) this.now.on = true; }
  /** And off it. True if that was what she wanted. */
  offRail() { return !!this.now?.on && this.done(); }
  /** Something has been landed: true if it was better than what she wanted. */
  banked({ score, sketchy }) { if (!this.now || this.now.on || sketchy || score < BETTER) return false; return this.done(); }
}
