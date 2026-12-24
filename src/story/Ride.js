/**
 * How he rides, which is badly. Knows nothing about pictures: `road` has { centre(s), half(s), things } like Terrain. Distances in metres down the hill (`s`)
 * and across it (`x`); `way` is where the board points, 0 straight down and + towards +x. `steer` from the keys: + is to his right, which is -x.
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, lerp = (a, b, k) => a + (b - a) * k;
export const TOP = 16, CLEAN = 360, DARK = 545, DARK_FOR = 2.6, SLOWS = 652, CAMP = 703; // where he starts; from where on his turns are clean; where the lamp goes out, and for how many s; where it runs out, and where the camp is
export const SLIPS = [{ s: 84, side: 1 }, { s: 178, side: -1 }, { s: 284, side: 1 }], FALLS_IN = 2.4; // where he loses his balance, and how long he has then
const DOWN = 2.5;                                       // s from the fall until he is on the board again

export class Ride {
  constructor(road) { this.road = road; this.reset(); }
  reset(s = TOP) { Object.assign(this, { s, x: this.road.centre(s), v: 0, way: 0, edge: 0, lean: 0, low: 0, tip: 0, side: 1, slips: SLIPS.filter((o) => o.s > s), down: 0, t: 0, wobble: 0, falls: 0, over: false, events: [] }); this.way = this.along(s); }
  along(s) { return Math.atan2(this.road.centre(s + 6) - this.road.centre(s - 2), 8); }
  /** 0 at the top, 1 from halfway on. */
  get skill() { return ease(this.s, 20, CLEAN); }
  say(what) { this.events.push(what); }
  /** What has happened since it was last asked. */
  take() { const e = this.events; this.events = []; return e; }
  fall() { this.down = DOWN; this.tip = 0; this.falls++; this.v *= 0.35; this.say('fall'); }

  /** `knees`: Space is held. `brake`: S. */
  update(dt, { steer = 0, knees = false, brake = false } = {}) {
    if (this.over) return; this.t += dt; const { road, t } = this, skill = this.skill;
    this.low += ((knees || this.down ? 1 : 0) - this.low) * (1 - Math.exp(-(knees ? 9 : 5) * dt));
    if (this.down > 0) { // in the snow, and up again, in the middle of the road
      this.v *= Math.exp(-3.5 * dt); this.s += this.v * dt; this.x += (road.centre(this.s) - this.x) * (1 - Math.exp(-1.6 * dt)); this.way += (this.along(this.s) - this.way) * (1 - Math.exp(-3 * dt)); this.edge = this.lean = 0;
      if ((this.down -= dt) <= 0) { this.down = 0; this.v = 2.5; this.say('up'); } return;
    }
    const shaky = (1 - skill) * (1 - 0.65 * this.low) + 0.05; this.wobble = shaky * (0.6 * Math.sin(t * 2.3) + 0.4 * Math.sin(t * 3.7 + 1) + 0.25 * Math.sin(t * 6.1));
    this.edge += (steer - this.edge) * (1 - Math.exp(-dt / lerp(0.62, 0.1, skill)));      // it takes the board a moment to do as he says
    const c = road.centre(this.s), out = this.x - c, half = road.half(this.s), near = ease(Math.abs(out), half * 0.55, half * 1.25), home = this.along(this.s) - clamp(out / half, -1.4, 1.4) * 0.5 * near;
    const turn = -1.55 * this.edge - 0.3 * this.wobble + (home - this.way) * (0.75 + 1.9 * near + (this.s > SLOWS ? 2 : 0)); this.way = clamp(this.way + turn * dt, -1.25, 1.25);
    this.lean += (clamp(turn * this.v * 0.045, -0.62, 0.62) - this.lean) * (1 - Math.exp(-7 * dt));

    const most = this.s > SLOWS ? 14 * clamp((CAMP - this.s) / (CAMP - SLOWS)) ** 0.6 : lerp(8.6, 17.5, skill) * (1 - 0.1 * this.low * (1 - skill)), pull = 3.4 * Math.max(0, Math.cos(this.way));
    this.v += (pull * (1 - (this.v / Math.max(0.6, most)) ** 2) - (brake ? 5.5 * clamp(this.v / 4) : 0) - 0.55 * Math.abs(this.edge) * (1 - 0.5 * skill) * clamp(this.v / 6)) * dt; this.v = Math.max(brake ? 0 : 0.5, this.v);
    if (Math.abs(out) > half + 1) this.v *= Math.exp(-0.9 * dt);                           // deep, beside the road
    this.x += Math.sin(this.way) * this.v * dt; this.s += Math.cos(this.way) * this.v * dt;

    const slip = this.slips[0]; if (slip && this.s > slip.s) { this.slips.shift(); this.tip = 0.02; this.side = slip.side; this.say('slip'); }
    if (this.tip > 0) { this.tip += dt * (knees ? -1.5 : 1 / FALLS_IN); if (this.tip <= 0) { this.tip = 0; this.say('saved'); } else if (this.tip >= 1) return this.fall(); }
    if (this.v > 2.5) for (const o of road.things) if (!o.down && Math.abs(o.s - this.s) < 2 && Math.hypot(o.x - this.x, o.s - this.s) < (o.kind === 'tree' ? 0.28 : 0.55) * o.size + 0.22) { this.x += Math.sign(this.x - o.x || 1) * 0.7; this.say('hit'); return this.fall(); }
    if (this.s >= CAMP - 0.6 || (this.s > CAMP - 6 && this.v < 0.7)) { this.over = true; this.v = 0; this.say('there'); }
  }
}
