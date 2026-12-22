// The first slope: easy, never in a hurry, and long enough for every lesson. Run: npm run test:intro
import { initPhysics, PhysicsWorld } from '../src/physics/PhysicsWorld.js';
import { Slope } from '../src/sim/Slope.js';
import { SnowMap } from '../src/sim/SnowMap.js';
import { Terrain } from '../src/sim/Terrain.js';
import { Bumps } from '../src/sim/Bumps.js';
import { Obstacles } from '../src/sim/Obstacles.js';
import { Rider } from '../src/sim/Rider.js';
import { START } from '../src/config.js';
import { FIRST } from '../src/resort/runs.js';
import { Lessons } from '../src/intro/Lessons.js';

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
await initPhysics();
const CALM = 8.5; // as in Intro.js, which needs a page

/** Ride from the top; `play(rider, t, lessons)` sets the keys. Ends where the lessons do, or at the foot of the hill. */
function ride(play) {
  const physics = new PhysicsWorld(), slope = physics.slope = new Slope(physics), terrain = new Terrain(slope.cfg, FIRST.seed), map = physics.snow = new SnowMap(slope.cfg);
  terrain.generate(FIRST.seed, FIRST.style); map.patches = terrain.patches; map.setMode('mixed');
  const bumps = physics.bumps = new Bumps(slope, true, terrain); new Obstacles(physics, slope, terrain, bumps).rebuild();
  const rider = new Rider(physics), said = [], lessons = new Lessons((t) => said.push(t)), s = rider.state;
  rider.resetOnSlope(slope, START.position.x, START.position.z, START.heightAboveSurface); rider.updateState(); rider.calm = CALM;
  const out = { t: 0, top: 0, up: 1, along: 0, taught: null, side: 0, said, lessons };
  while (out.t < 150 && (out.along = slope.distanceAlong(s.position)) < 770) {
    Object.assign(rider.input, { steer: 0, tuck: false, brake: false });
    play(rider, out.t, lessons);
    physics.step(); rider.updateState(); out.t += physics.dt; lessons.update(physics.dt, rider);
    out.top = Math.max(out.top, s.speed); out.up = Math.min(out.up, s.up.dot(slope.normal));
    if (lessons.over && out.taught === null) out.taught = out.along;
    out.side = Math.max(out.side, Math.abs(s.position.x - terrain.centre(out.along)) - terrain.half(out.along));
  }
  return out;
}
/** Steer back to the middle of the run. */
const home = (r) => { const x = r.state.position.x + r.state.velocity.x * 0.8; r.input.steer = Math.abs(x) < 3 ? 0 : Math.sign(x) * 0.6; };
{
  const r = ride(() => {});
  check('hands off: she gets to the bottom, upright', r.along >= 770 && r.up > 0.85, `${r.t.toFixed(0)} s, up ${r.up.toFixed(2)}`);
  check('and never fast', r.top * 3.6 < 52 && r.t > 55, `top ${(r.top * 3.6).toFixed(0)} km/h`);
  check('nothing is learnt by doing nothing', r.lessons.i === 0);
}
{
  const r = ride((p) => { p.input.tuck = true; home(p); });
  check('a tuck is clearly faster', r.top * 3.6 > 55 && r.top * 3.6 < 80, `top ${(r.top * 3.6).toFixed(0)} km/h`);
}
{ // someone slow, who looks at every card for two seconds before doing what it says
  let id = null, since = 0;
  const r = ride((p, t, l) => {
    home(p);
    const now = l.lesson?.id; if (now !== id) { id = now; since = t; }
    const at = t - since; if (at < 2 || l.learnt) return;
    const c = at % 1.6;
    if (id === 'turn') p.input.steer = l.done[0] < 1 ? -1 : 1;
    if (id === 'slow') p.input.brake = true;
    if (id === 'tuck') p.input.tuck = true;
    if (id === 'jump') p.input.jump = c < 0.01;
    if (id === 'spin') { p.input.jump = c < 0.01; if (!p.state.grounded) p.input.steer = 1; }
  });
  check('a slow learner has done every lesson before the jumps', r.taught !== null && r.taught < FIRST.style.from, `done after ${r.taught?.toFixed(0)} m`);
  check('she says something nice each time', r.said.length === 5);
  check('and stays between the rails', r.side < 1 && r.up > 0.6, `${r.side.toFixed(1)} m from the edge, up ${r.up.toFixed(2)}`);
}
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
