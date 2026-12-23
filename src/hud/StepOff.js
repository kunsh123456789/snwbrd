const HARD = 15, SLOW = 4, PATIENCE = 2.5;              // m/s2 she brakes with on top of the board's own; m/s she steps off at; s after which close to the snow is good enough

/** She has been told to take the board off, and does so as soon as she can: down from the air first, then stopping hard. Nothing calls it back. */
export class StepOff {
  constructor() { this.clear(); }
  /** `asked`: with the key, rather than pulling up by herself at the end of a run. */
  ask(asked = true) { if (this.on) { this.asked ||= asked; return; } this.on = true; this.asked = asked; this.t = 0; }
  clear() { this.on = this.asked = false; this.t = 0; }
  /** Before each step of the physics. `held`: on a rail. `low`: hardly off the snow. Gives how much of her speed she keeps, or null: now. */
  step(dt, { grounded, speed }, held = false, low = false) {
    if (!this.on) return 1; if (!held) this.t += dt;
    if (!held && speed < (this.asked ? SLOW : 2.5) && (grounded || (this.asked && low && this.t > PATIENCE))) return null;
    return this.asked && grounded && !held && speed > 0 ? Math.max(0, 1 - HARD * dt / speed) : 1;
  }
}
