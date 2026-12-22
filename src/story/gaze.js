/**
 * Eyes up, piggy: what she says about what he is looking at, word for word from docs/STORY.md. The first time, when he does it
 * again, and when he goes on doing it. `act` instead of words: 'change' (she talks about something else), 'away' (she looks away), 'front' (she steps in front).
 */
export const GAZE = {
  chest: [['My *face* is the one that\'s talking.', 'eyeroll'], ['They don\'t have the answers, piggy. I\'ve asked them.', 'smug'], ['Blink. You\'ll dry out.', 'smug']],
  butt: [['Enjoying the walk?', 'smug'], ['I can hear you staring. You breathe through your *mouth*.', 'eyeroll'], ['Why do you think I put you *behind* me?', 'wink']],
  boots: [['Left or right?', 'smug'], ['Kneel if you want a better look.', 'smug'], ['They\'ve seen you too. They\'re not impressed.', 'eyeroll']],
  face: [['...What? Is there something on it?', 'whoa'], ['Oh. You\'re being *sweet*. Stop it.', 'happy'], { act: 'away' }],
  ground: [['Good piggy.', 'happy'], ['You can look up now.', 'smug'], ['...Are you *crying*?', 'whoa']],
  other: [['Excuse me?', 'whoa'], ['*Excuse* me.', 'eyeroll'], { act: 'front' }],
  shut: [{ act: 'change' }, ['Look at me instead. You usually do.', 'smug'], ['I said *leave it*.', 'eyeroll']],
};
const CHEEKY = ['chest', 'butt', 'boots'];              // what he can get a boot in the face for
const NOTICED = 1.3, STILL = 2.8, ENOUGH = 2.6, REST = 25; // s before she says something, before she says it again, before the boot; and until the same thing is worth a word again
const BLINK = 0.3;                                      // s he may look past it without it counting as looking away

export class Gaze {
  constructor() { this.times = {}; this.last = {}; this.clock = 0; this.rest(); }
  rest() { this.what = null; this.t = this.off = 0; this.step = 0; }
  /** `what`: a name out of GAZE, or null. `talking`: she has not finished yet. Gives { what, n: 0, 1 or 2 }, { what, boot: true }, or null. */
  update(dt, what, talking = false) {
    this.clock += dt;
    if (what !== this.what) { if (this.what && (this.off += dt) < BLINK) return null; this.what = what; this.t = this.step = 0; }
    this.off = 0; if (!what || talking) return null; this.t += dt;
    if (this.step === 0 && this.t > NOTICED) {
      const n = this.times[what] ?? 0; this.t = 0; this.step = 1; if (n > 1 && this.clock - this.last[what] < REST) return null;
      this.times[what] = n + 1; this.last[what] = this.clock; return { what, n: Math.min(1, n) };
    }
    if (this.step === 1 && this.t > STILL) { this.t = 0; this.step = 2; return { what, n: 2 }; }
    if (this.step === 2 && this.t > ENOUGH && CHEEKY.includes(what)) { this.step = 3; return { what, boot: true }; }
    return null;
  }
}
