/** A key that has to be held: a finger that slips onto it does nothing. */
export class Hold {
  constructor(long = 0.6) { this.long = long; this.t = 0; this.armed = false; }
  /** How full it is, 0..1. */
  get u() { return Math.min(1, this.t / this.long); }
  /** `hit`: it went down just now, `down`: it is down, `can`: it counts (not in the air). True once, when it has been held for long enough. */
  update(dt, hit, down, can = true) {
    if (hit) this.armed = true; if (!down) this.armed = false; // one that was down already, from getting on, does not count
    if (!this.armed) { this.t = 0; return false; }
    if (can) this.t += dt; if (this.t < this.long) return false;
    this.armed = false; this.t = 0; return true;
  }
}
