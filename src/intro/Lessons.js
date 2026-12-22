/**
 * The controls, one at a time, on the first slope. Knows nothing about the page: Intro.js puts the card on the screen.
 * Each lesson has parts, one per key cap, and a part is learnt once it has been done for `hold` seconds. It reads what the
 * rider is told to do rather than the keys, so the arrow keys and a gamepad count too.
 */
const doing = (t, kind) => t?.act?.kind === kind && !t.act.rush;
const LESSONS = [
  { id: 'turn', text: 'Hold to turn', caps: ['A', 'D'], hold: 0.45, parts: [(r) => r.input.steer < -0.4, (r) => r.input.steer > 0.4],
    praise: ['Look at that, you can turn. I\'m almost proud.', 'smug'] },
  { id: 'slow', text: 'Hold to slow down', caps: ['S'], hold: 0.6, parts: [(r) => r.input.brake && r.state.grounded],
    praise: ['Good! Stopping is allowed. Being boring isn\'t.', 'happy'] },
  { id: 'tuck', text: 'Hold to tuck and go faster', caps: ['W'], hold: 1.1, parts: [(r) => r.input.tuck && r.state.grounded],
    praise: ['Yes! Faster, piggy!', 'joy'] },
  { id: 'jump', text: 'Jump', caps: ['Space'], hold: 0.12, parts: [(r) => !r.state.grounded && r.control.ollieTimer > 0],
    praise: ['Ha! Did you see me? Do that a lot.', 'joy'] },
  { id: 'spin', text: 'Jump, and hold a side to spin', caps: ['Space', 'A', 'D'], turn: 1.7,
    praise: ['Okay[, @], that was really good. Don\'t let it go to your head.', 'happy'] },
  { id: 'grab', text: 'Hold both to grab the board. Let go to land', caps: ['Space', 'J'], hold: 0.3, parts: [(r) => !r.state.grounded, (r, t) => doing(t, 'grab')],
    praise: ['Good job, piggy! I make that look easy, don\'t I?', 'smug'] },
  { id: 'flip', text: 'Flip the board under your feet', caps: ['K'], hold: 0.3, parts: [(r, t) => doing(t, 'flip')],
    praise: ['Yes! It came back. It always comes back to me.', 'joy'] },
  { id: 'combo', text: 'In one jump: tap K, then hold J. Let go to land', caps: ['K', 'J'], hold: 0.2, parts: [(r, t) => doing(t, 'flip'), (r, t) => doing(t, 'grab')], together: true,
    praise: ['Two at once! Okay, piggy, now you\'re just showing off. I love it.', 'joy'] },
];
const REST = 1.1;             // s a finished card stays up before the next one

export class Lessons {
  constructor(onPraise = () => {}) { this.onPraise = onPraise; this.start(); }

  start() { this.i = 0; this.rest = 0; this.begin(); }
  begin() { this.done = (this.lesson?.caps ?? []).map(() => 0); this.learnt = false; this.turned = 0; }
  get lesson() { return LESSONS[this.i] ?? null; }
  get over() { return !this.lesson; }

  /** `tricks`: see tricks/Tricks.js. */
  update(dt, rider, tricks) {
    const l = this.lesson;
    if (!l) return;
    if (this.learnt) { if ((this.rest -= dt) <= 0) { this.i++; this.begin(); } return; }
    if (l.turn) {
      const s = rider.state;
      this.turned = s.grounded ? 0 : this.turned + s.angularVelocity.dot(s.up) * dt;
      if (Math.abs(this.turned) > l.turn) this.done.fill(1);
    } else l.parts.forEach((did, k) => { if (this.done[k] < 1 && did(rider, tricks)) this.done[k] = Math.min(1, this.done[k] + dt / l.hold); });
    if (l.together) { // one jump, and ridden away from: anything less starts again
      const down = rider.state.grounded && !tricks?.wasUp, all = this.done.every((d) => d >= 1);
      if (!down) return;
      if (!all || !tricks.combo) return void this.done.fill(0);
    }
    if (this.done.every((d) => d >= 1)) { this.learnt = true; this.rest = REST; this.onPraise(...l.praise); }
  }
}
