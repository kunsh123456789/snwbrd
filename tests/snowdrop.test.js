// Snowdrop: its three lanes, the bumps, the snowmen, the crank handle and wax. Run: npm run test:snowdrop
import * as THREE from 'three';
import { initPhysics, PhysicsWorld } from '../src/physics/PhysicsWorld.js';
import { Slope } from '../src/sim/Slope.js';
import { SnowMap } from '../src/sim/SnowMap.js';
import { Terrain } from '../src/sim/Terrain.js';
import { Bumps } from '../src/sim/Bumps.js';
import { Obstacles } from '../src/sim/Obstacles.js';
import { Park } from '../src/sim/Park.js';
import { Rider } from '../src/sim/Rider.js';
import { Pump } from '../src/sim/Pump.js';
import { Snowmen } from '../src/render/Snowmen.js';
import { RUNS } from '../src/resort/runs.js';
import { pace } from '../src/resort/pace.js';

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
await initPhysics(); const g = RUNS[0];
const world = () => {
  const physics = new PhysicsWorld(), slope = physics.slope = new Slope(physics), T = new Terrain(slope.cfg), map = physics.snow = new SnowMap(slope.cfg); T.generate(g.seed, g.style); map.patches = T.patches; map.setMode('mixed');
  const bumps = physics.bumps = new Bumps(slope, true, T); new Obstacles(physics, slope, T, bumps); physics.park = new Park(slope, T, bumps); return { physics, slope, T, bumps };
};
const go = (lane, tuck, wax = false) => {
  const { physics, slope, T } = world(), r = new Rider(physics); let n = 0, t = 0; const p = new Pump(r, (w) => { if (w === 'pump') n++; }); r.wax = wax; r.resetOnSlope(slope, 0, 6, 0.05); r.updateState();
  while (t < 60) {
    const s = r.state, d = slope.distanceAlong(s.position); if (d > 735) break; const want = Math.atan2(T.lane(lane, d + 14) - s.position.x, 14), have = Math.atan2(s.velocity.x, slope.along(s.velocity)); r.input.steer = Math.max(-1, Math.min(1, -(want - have) * 3));
    const u = Pump.under(T, s.position.x, d); r.input.tuck = tuck(u); p.update(T); physics.step(); t += physics.dt;
  }
  return { t, n };
};
const press = go(1, (u) => !(u && u.u > 0.12 && u.u < 0.5)), hold = go(1, () => true), wax = go(1, () => true, true), bare = hold, { T, bumps } = world();
check('pressing down on every bump is the fastest way over them', press.n >= 18 && press.t < hold.t - 1 && !hold.n, `${press.n} pressed, ${press.t.toFixed(1)} s, against ${hold.t.toFixed(1)} s with W held`);
check('wax is worth having', wax.t < bare.t - 0.8, `${wax.t.toFixed(1)} s against ${bare.t.toFixed(1)} s`);
check('five racks of snowmen, none in a tree', T.racks.length === 5 && T.racks.flat().every((m) => T.things.every((t) => Math.hypot(t.x - m.x, t.s - m.s) > 1.1)));
check('nothing stands on the crank handle', T.things.every((t) => Math.hypot(t.x - T.lane(0, g.part.s), t.s - g.part.s) > 6));
{
  const p = bumps.point(10, 300); check('the ground under a place in the world', Math.abs(bumps.level(p.x, p.z) - p.y) < 0.02);
  const news = [], men = new Snowmen(new THREE.Scene(), T, bumps, (what, n) => news.push([what, n]), () => {}, new THREE.MeshBasicMaterial()), hit = (i, k, across) => { const m = men.racks[i].men[k]; men.through({ x: m.x + across, y: m.y, z: m.z - 0.6 }, { x: 0, y: -4, z: 14 }, 1 / 60); for (let j = 0; j < 180; j++) men.update(1 / 60, null); };
  hit(0, 0, 0); check('the first one head on takes all the others along', news.join() === 'strike,6', news.join()); hit(1, 5, 0.3); check('one at the back falls alone', news.at(-1).join() === 'pins,1', news.at(-1).join());
  men.reset(); check('on the next ride they are up again', men.racks.every((r) => r.men.every((m) => !m.down)));
}
check('the chair never gets to the top before they are through', (() => { let left = 700; for (let i = 0; i < 60 * 600; i++) left -= pace(left) / 60; return left > 5.9; })());
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
