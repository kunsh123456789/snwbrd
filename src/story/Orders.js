/** What she shouts in the middle of a run, and what comes of it. The words are docs/STORY.md's. */
export const SAID = { left: ['Left rail. Now.', 'smug'], right: ['Right rail. Now.', 'smug'], good: ['Good piggy.', 'happy'], meant: ['...I *meant* that.', 'eyeroll'] };
const AHEAD = [34, 62], ASIDE = 2, AFTER = 70;          // m to the rail when she says it; m to one side of her; m past it that he has to come up with something better
const EVERY = 13, MOST = 3, FAST = 6;                   // s between two, how many on a run, and m/s she has to be going
export const BETTER = 2500;                             // points

export class Orders {
  constructor() { this.reset(); }
  reset() { this.now = null; this.rest = 6; this.given = 0; this.cheek = 0; }
  /** `lines`: what there is to grind (sim/Park.js). `x`, `s`: where she is, across and down the hill. Gives 'left' or 'right' when there is one, 'ignored' when nothing came of it, or null. */
  update(dt, { lines, x, s, speed, busy = false }) {
    this.rest -= dt;
    if (this.now) { if (s < this.now.line.to + AFTER || busy) return null; this.now = null; this.rest = EVERY; this.cheek++; return 'ignored'; }
    if (this.rest > 0 || this.given >= MOST || speed < FAST || busy) return null;
    const line = lines.find((l) => l.kind === 'rail' && l.from - s > AHEAD[0] && l.from - s < AHEAD[1] && Math.abs(l.at[0][0] - x) > ASIDE); if (!line) return null;
    this.now = { line, on: false }; this.given++; return line.at[0][0] > x ? 'left' : 'right'; // down the hill, +x is on her left
  }
  /** She is on a line. */
  rail(line) { if (this.now?.line === line) this.now.on = true; }
  /** And off it. True if that was what she wanted. */
  offRail() { if (!this.now?.on) return false; this.now = null; this.rest = EVERY; return true; }
  /** Something has been landed: true if it was better than what she wanted. */
  banked({ score, sketchy }) { if (!this.now || this.now.on || sketchy || score < BETTER) return false; this.now = null; this.rest = EVERY; return true; }
}
