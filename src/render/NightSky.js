/** What the northern lights throw on the snow and on whoever rides over it: green, and violet when they turn. */
const GREEN = [0.006, 0.105, 0.052], VIOLET = [0.085, 0.022, 0.130];
const LIVES = 1.1;            // s a shooting star is to be seen
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/**
 * The night's own show: northern lights that swell and fade, and flare up when she lands something good, and shooting stars. The sky draws them
 * (Scenery.js); `glow` is the light they give, which Weather.js adds to that of the sky.
 */
export class NightSky {
  /** `on`: a big one has just gone over. */
  constructor(on = () => {}) { Object.assign(this, { on }); this.t = 40; this.flared = 0; this.power = 0; this.glow = [0, 0, 0]; this.wait = 5; this.star = null; }
  /** `much`: 0 to 1, how good it was. */
  flare(much) { this.flared = Math.min(1.3, this.flared + much); }
  /** `night`: how dark it is; `calm`: nothing that flashes. */
  update(dt, night, calm = false) {
    this.t += dt; this.flared *= Math.exp(-0.55 * dt); const t = this.t, dark = smooth(0.5, 1, night);
    this.power = dark * (0.95 + 0.30 * Math.sin(t * 0.13) + 0.18 * Math.sin(t * 0.37 + 1) + (calm ? 0 : 1.1 * this.flared));
    const k = 0.5 + 0.5 * Math.sin(t * 0.071 + 0.8 * Math.sin(t * 0.19)), violet = 0.75 * k * k + 0.2 * Math.min(1, this.flared); // mostly green
    for (let i = 0; i < 3; i++) this.glow[i] = this.power * (GREEN[i] + (VIOLET[i] - GREEN[i]) * violet);
    if (this.star && (this.star.t += dt / this.star.life) > 1) this.star = null;
    if (dark > 0.5 && (this.wait -= dt) < 0) this.shoot();
  }
  /** One of them, somewhere over the peaks before her. */
  shoot(big = Math.random() < 0.16) {
    this.wait = 3.5 + 9 * Math.random(); const a = -0.75 + 1.35 * Math.random(), up = 0.42 + 0.3 * Math.random(), turn = Math.random() < 0.5 ? -1 : 1;
    const from = [Math.sin(a) * Math.cos(up), Math.sin(up), Math.cos(a) * Math.cos(up)], side = [Math.cos(a) * turn, 0, -Math.sin(a) * turn], fall = 0.35 + 0.5 * Math.random();
    const way = side.map((v, i) => v - fall * [-Math.sin(a) * Math.sin(up), Math.cos(up), -Math.cos(a) * Math.sin(up)][i]), n = Math.hypot(...way);
    this.star = { from, way: way.map((v) => v / n), long: (big ? 0.75 : 0.42) + 0.2 * Math.random(), t: 0, life: LIVES * (big ? 1.7 : 0.8), bright: big ? 2.6 : 1 };
    if (big) this.on();
  }
}
