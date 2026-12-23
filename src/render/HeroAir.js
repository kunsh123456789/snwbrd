/** Which jumps are the big ones, and how far into one she is. Knows nothing about the page: the camera, the music and the wind go by `mix`. */
const SEEN = 0.1;             // s off the snow before it can be told
const FROM = 1.35, ALL = 2.2; // s in the air: from here a jump is a big one, and by here it is all of it
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export class HeroAir {
  constructor() { this.clear(); }
  /** `big`: 0 to 1, how big a jump this is; `mix`: 0 to 1, how much of it there is just now. */
  clear() { this.t = this.big = this.mix = this.from = this.high = 0; this.on = false; }
  /**
   * Every frame. `up`: in the air; `left()`: s until she is down again; `z` where she is down the hill; `high` m over the snow.
   * Returns 'off' once as a big one begins, { air, long, high, big } once she is down from it, or null.
   */
  update(dt, { up, left, z = 0, high = 0 }) {
    let news = null;
    if (up) {
      if (!this.t) { this.from = z; this.high = 0; } this.t += dt; this.high = Math.max(this.high, high);
      const more = this.t > SEEN ? left() : 0; if (more) this.big = Math.max(this.big, smooth(FROM, ALL, this.t + more)); // a jump held for longer may yet become one
      if (!this.on && this.big > 0.08 && more > 0.7) { this.on = true; news = 'off'; }
      this.want = this.on ? (0.45 + 0.55 * this.big) * smooth(0.22, 0.75, more) : 0; // back behind her in time to land
    } else { if (this.on) news = { air: this.t, long: Math.abs(z - this.from), high: this.high, big: this.big }; this.t = this.big = this.want = 0; this.on = false; }
    this.mix += ((this.want ?? 0) - this.mix) * (1 - Math.exp(-(this.want > this.mix ? 3.2 : 5) * dt)); if (this.mix < 0.002 && !this.want) this.mix = 0;
    return news;
  }
}
