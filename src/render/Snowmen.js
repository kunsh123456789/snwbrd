import { Breakables } from '../resort/Breakables.js';

const NEAR = 2.3, AHEAD = 0.4, WAIT = 1.3;              // m one can knock the next over from, how much in front of it that has to stand, and s until a rack is counted

/** Snowmen on the hill, set up like bowling pins. The one she hits takes the ones behind it along: head on, that is all of them. */
export class Snowmen {
  /** `ground(x, z)`: height of the snow, all in the world. `on(what, n)`: 'strike' (all of a rack), 'pins' (some), and `smash` for each. */
  constructor(scene, terrain, ground, on = () => {}, smash = () => {}, material) {
    Object.assign(this, { terrain, on }); this.pins = new Breakables(scene, material, (x, z) => ground.level(x, z)); this.ground = ground;
    this.pins.on = (o, v, spec) => { smash(o, v, spec); this.pass(o, v); }; this.rebuild();
  }
  rebuild() {
    this.pins.clear(); this.racks = (this.terrain.racks ?? []).map((men) => { const r = { t: 0, going: [] }; r.men = men.map(({ x, s }) => Object.assign(this.pins.add('snowman', this.ground.point(x, s).x, this.ground.point(x, s).z, Math.PI + 0.7 * Math.sin(x * 7 + s)), { rack: r })); return r; });
    this.pins.build();
  }
  reset() { for (const r of this.racks) { r.t = 0; r.going = []; r.done = false; } this.pins.mend(); }
  /** On to the ones behind it. */
  pass(o, v) {
    const r = o.rack, speed = Math.hypot(v.x, v.z); if (!r.t) r.t = 1e-6;
    for (const m of r.men) { if (m.down || r.going.some((g) => g.m === m)) continue; const dx = m.x - o.x, dz = m.z - o.z, d = Math.hypot(dx, dz); if (d < NEAR && (dx * v.x + dz * v.z) / (d * speed) > AHEAD) r.going.push({ m, in: d / Math.max(9, speed), v: { x: v.x * 0.92 + dx, z: v.z * 0.92 + dz } }); }
  }
  /** What she keeps of her speed going through them. */
  through(p, v, dt) { return this.pins.through(p, v, dt, true); }
  update(dt, her) {
    for (const r of this.racks) {
      if (!r.t || r.done) continue; r.t += dt;
      const now = r.going.filter((g) => (g.in -= dt) <= 0); r.going = r.going.filter((g) => g.in > 0); for (const g of now) if (!g.m.down) this.pins.smash(g.m, g.v);
      const n = r.men.filter((m) => m.down).length;
      if (n === r.men.length) { r.done = true; this.on('strike', n); } else if (r.t > WAIT) { r.done = true; this.on('pins', n); }
    }
    this.pins.update(dt, her);
  }
}
