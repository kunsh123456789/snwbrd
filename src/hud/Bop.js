import { BOP } from '../render/Trees.js';

// What bops: blocks grow a little and tip from side to side, things to press only hop, so that pointing at them looks as it always did.
const BLOCKS = ['#tricks .speed', '#tricks .tally', '#tricks .combo', '#tricks .meter', '#minimap', '#ghost', '#gear', '#headphones', '#waypoint p', '.resort-goal', '#title h1', '#ipod .body'], HOPS = ['#off-board', '#skip-slope', '.resort-prompt', '.lab-bar'];
const GROW = 0.055, TIP = 1.3, HOP = 6; // of its size, degrees, px
const SWAY = 1.25, SQUASH = 0.15;      // m at the top of a fir of size 1, and of its height

/** Where in the beat it is: `down`, 1 on the beat and 0 between two, and `side`, one way on this beat and the other on the next. */
export const pose = (count) => ({ down: (0.5 + 0.5 * Math.cos(count * 2 * Math.PI)) ** 1.6, side: Math.cos(count * Math.PI) });
/** How much to bop to a `beat` (sound/Beat.js) that is this loud: nothing until it has been found, less when it is hard to hear. */
export const feel = (beat, loud) => (0.5 * Math.min(1, beat.sure / 0.02) + 0.5 * Math.min(1, beat.sure * 2)) * Math.min(1, loud / 0.12);

/** The firs and what is on the screen, to the beat of what is playing, as Lily's head does. */
export class Bop {
  constructor() { this.on = true; this.much = 0; this.t = 0; this.list = []; }
  find() { const all = (l) => l.flatMap((s) => [...document.querySelectorAll(s)]); this.list = [...all(BLOCKS).map((e) => ({ e })), ...all(HOPS).map((e) => ({ e, hop: true }))]; }
  /** `tune`: { beat, loud } of what is heard, or null. `right`: which way is right in the world, for the firs. `firs`: false where they are to stand still. */
  update(dt, tune, right, firs = true) {
    const want = this.on && tune ? feel(tune.beat, tune.loud) : 0; this.much += (want - this.much) * (1 - Math.exp(-(want > this.much ? 2.5 : 6) * dt)); if (tune) this.count = tune.beat.count;
    if (this.much < 0.004) { if (this.moved) { this.moved = false; this.much = 0; BOP.value.set(0, 0, 0, 0); for (const { e } of this.list) e.style.scale = e.style.rotate = e.style.translate = ''; } return; }
    if (!this.moved || (this.t -= dt) <= 0) { this.t = 1; this.find(); } this.moved = true;
    const { down, side } = pose(this.count), k = this.much, sway = firs ? SWAY * side * k : 0; BOP.value.set(right.x * sway, right.z * sway, firs ? SQUASH * down * k : 0, 0);
    this.list.forEach(({ e, hop }, i) => { if (hop) e.style.translate = `0 ${(-HOP * (1 - down) * k).toFixed(2)}px`; else { e.style.scale = (1 + GROW * down * k).toFixed(4); if (e.parentElement?.id !== 'ipod') e.style.rotate = `${(TIP * side * k * (i % 2 ? -1 : 1)).toFixed(3)}deg`; } });
  }
}
