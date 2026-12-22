import * as THREE from 'three';

const { clamp, smoothstep } = THREE.MathUtils;
const SLOW = 5;               // m/s, slower than this there is nothing to dig in with
const FULL = 1;               // s of hard turning that fill it
const LOAD = [2.5, 8];        // m/s^2 of turn: where it starts to count, and from where it counts in full
const KEEPS = 1;              // s it lasts once she has come round as far as she will, or is off the snow
const LEAST = 0.3;            // of it, for letting go to be worth anything
const LINK = 0.7;             // s from one carve to the next, the other way, that make a row

/**
 * A turn held on its edge. The longer and harder she turns the deeper the board digs in (`dig`, 0..1, which tightens the turn a little and is
 * what the spray, the sound and the camera go by), and the more there is in it (`charge`). Letting go of the turn, or going straight over
 * to the other one, gives it back as a shove forward. One after another, side to side, they are worth more each.
 */
export class Carve {
  constructor(rider, on = () => {}) { Object.assign(this, { rider, on }); this.reset(); }
  reset() { this.charge = this.dig = this.stale = this.n = this.side = this.last = 0; this.since = 9; }

  /** After the snow has had its say, before her muscles: SnowContact knows how hard she is turning. */
  update(dt) {
    const { rider } = this, s = rider.state, inp = rider.input, way = Math.abs(inp.steer) > 0.45 ? Math.sign(inp.steer) : 0;
    this.since += dt; if (this.since > LINK && !this.charge) this.n = 0;
    if (inp.brake || inp.press || s.speed < SLOW || rider.grind.on) return this.lose(dt);
    if (this.side && way !== this.side) this.release();
    if (way) this.side = way;
    const on = s.grounded && way && s.edge * way > 0.55, load = on ? smoothstep(-way * s.pathRate * s.speed, ...LOAD) : 0;
    this.charge = Math.min(1, this.charge + (load * dt) / FULL);
    this.stale = load > 0.2 ? 0 : this.stale + dt;                                   // a bump may throw her off it for a moment
    if (this.stale > KEEPS) this.charge = Math.max(0, this.charge - dt);
    this.sink(dt, load * smoothstep(this.charge, 0.12, 0.8));
  }
  sink(dt, to) { this.dig += (to - this.dig) * (1 - Math.exp(-(to > this.dig ? 6 : 9) * dt)); }
  lose(dt) { this.charge = this.side = this.n = 0; this.sink(dt, 0); }

  release() {
    const c = this.charge, side = this.side; this.charge = this.stale = this.side = 0;
    if (c < LEAST || !this.rider.state.grounded) return;
    this.n = this.last === -side ? this.n + 1 : 1; this.last = side; this.since = 0;
    this.on(this.n, (0.2 + 2.4 * c) * (1 + 0.12 * Math.min(4, this.n - 1)), c);      // which of the row, m/s it is worth, how much was in it
  }
}
