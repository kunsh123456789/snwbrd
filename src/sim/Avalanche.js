const BEGINS = 36, KEEPS = 10, LEAST = 16, MOST = 25.5; // m behind her that it sets off; m it would like to be behind her; m/s it does at least, and at most
/** The Quiet Side: the snow above her lets go. It is a little slower than she is at her best, and quicker than she is at anything else. `terrain.slide`: { from, to } */
export class Avalanche {
  /** `on(what)`: 'start', 'caught' when it goes over her, 'out' when she is past the end of it. */
  constructor(terrain, on = () => {}) { Object.assign(this, { terrain, on }); this.reset(); }
  get plan() { return this.terrain.slide ?? null; }
  reset() { this.state = null; this.at = 0; this.v = 0; this.t = 0; this.gap = Infinity; }
  /** 0 when there is none, 1 when it has her by the heels. */
  get near() { return this.state === 'on' ? Math.max(0, Math.min(1, 1 - (this.gap - 2) / 38)) : 0; }
  update(dt, s, speed) {
    const p = this.plan; if (!p) return; this.t += dt;
    if (!this.state) { if (s > p.from && s < p.to - 40) { this.state = 'on'; this.t = 0; this.at = s - BEGINS; this.v = 12; this.on('start'); } else return; }
    if (this.state === 'on') {
      this.gap = s - this.at; const want = Math.max(LEAST, Math.min(MOST, speed * 0.93 + (this.gap - KEEPS) * 0.25)); this.v += (want - this.v) * (1 - Math.exp(-1.6 * dt));
      if (this.gap < 1.5) { this.state = 'over'; this.on('caught'); } else if (s > p.to) { this.state = 'done'; this.t = 0; this.on('out'); }
    } else this.v *= Math.exp(-(this.state === 'over' ? 0.35 : 1.1) * dt);
    if (this.at < p.to + 14) this.at += this.v * dt; else if (this.state === 'over') { this.state = 'done'; this.t = 0; }
  }
}
