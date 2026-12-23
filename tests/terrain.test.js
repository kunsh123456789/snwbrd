// Rides generated hills: node tests/terrain.test.js
import * as THREE from 'three';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { initPhysics, PhysicsWorld } from '../src/physics/PhysicsWorld.js';
import { SnowMap } from '../src/sim/SnowMap.js';
import { Slope } from '../src/sim/Slope.js';
import { Rider } from '../src/sim/Rider.js';
import { Terrain } from '../src/sim/Terrain.js';
import { Obstacles } from '../src/sim/Obstacles.js';
import { Bumps } from '../src/sim/Bumps.js';
import { RUNS } from '../src/resort/runs.js';
import { START } from '../src/config.js';

await initPhysics();
// The rides don't depend on each other, so they are shared out over a few threads.
const HILLS = 16, threads = Math.min(4, availableParallelism());

function setup() {
  const physics = new PhysicsWorld();
  const slope = new Slope(physics);
  const rider = new Rider(physics);
  rider.resetOnSlope(slope, START.position.x, START.position.z, START.heightAboveSurface);
  return { physics, slope, rider };
}

let failures = 0;
function check(name, ok, info) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`);
  if (!ok) failures++;
}

{ // generated hills: a simple rider who follows the middle of the run has to get down every one of them
  const ride = (seed) => {
    const a = setup(), { physics, slope, rider } = a, terrain = new Terrain(slope.cfg, seed), s = rider.state;
    physics.slope = slope; physics.snow = new SnowMap(slope.cfg); physics.snow.patches = terrain.patches; physics.snow.setMode('mixed');
    physics.bumps = new Bumps(slope, seed % 4 !== 0, terrain); new Obstacles(physics, slope, terrain, physics.bumps);
    rider.resetOnSlope(slope, 0, START.position.z, 0.05);
    let time = 0, air = 0, longest = 0, now = 0, minUp = 1, sink = 0, off = 0, top = 0, jumps = 0, slowest = 99;
    while (time < 120) {
      physics.step(); rider.updateState(); time += physics.dt;
      const d = slope.distanceAlong(s.position); if (d > 780) break;
      const ahead = terrain.centre(d + 10), want = Math.atan2(ahead - s.position.x, 10), going = Math.atan2(s.velocity.x, slope.distanceAlong(s.velocity));
      rider.input.steer = s.speed > 2 && s.grounded ? THREE.MathUtils.clamp((going - want) * 3, -1, 1) : 0;
      if (!s.grounded) { air += physics.dt; now += physics.dt; } else { if (now > 0.25) jumps++; now = 0; sink = Math.min(sink, s.groundDistance); minUp = Math.min(minUp, s.up.dot(s.groundNormal)); }
      longest = Math.max(longest, now); off = Math.max(off, Math.abs(s.position.x - terrain.centre(d))); top = Math.max(top, s.speed * 3.6); if (time > 6) slowest = Math.min(slowest, s.speed * 3.6);
    }
    return { seed, time, air, longest, jumps, minUp, sink, off, top, slowest, things: terrain.things.length };
  };
  // The resort's marked runs: down each one twice, once steering well and once leaning on the rail the whole way.
  const marked = ({ id, seed, style }, wall) => {
    const { physics, slope, rider } = setup(), terrain = new Terrain(slope.cfg, 1), s = rider.state;
    terrain.generate(seed, style);
    physics.slope = slope; physics.snow = new SnowMap(slope.cfg); physics.snow.patches = terrain.patches; physics.snow.setMode('mixed');
    physics.bumps = new Bumps(slope, true, terrain); new Obstacles(physics, slope, terrain, physics.bumps);
    rider.resetOnSlope(slope, 0, START.position.z, 0.05);
    let time = 0, over = -99, top = 0, slowest = 99, airs = 0, now = 0;
    while (time < 150) {
      physics.step(); rider.updateState(); time += physics.dt;
      const d = slope.distanceAlong(s.position); if (d > 780) break;
      const going = Math.atan2(s.velocity.x, slope.distanceAlong(s.velocity)), want = Math.atan2(terrain.centre(d + 10) - s.position.x, 10);
      rider.input.steer = wall || (s.speed > 2 && s.grounded ? THREE.MathUtils.clamp((going - want) * 3, -1, 1) : 0);
      if (d < 770) over = Math.max(over, Math.abs(s.position.x - terrain.centre(d)) - terrain.half(d) - 2);
      top = Math.max(top, s.speed * 3.6); if (time > 6) slowest = Math.min(slowest, s.speed * 3.6);
      if (s.grounded) { if (now > 0.25) airs++; now = 0; } else now += physics.dt;
    }
    return { id, wall, time, over, top, slowest, airs };
  };
  const rides = RUNS.filter((r) => !r.off).flatMap((r) => [0, 1, -1].map((wall) => [r, wall]));
  if (!isMainThread) {
    const mine = [];
    for (let seed = workerData; seed <= HILLS; seed += threads) mine.push(ride(seed));
    parentPort.postMessage({ mine, resort: rides.map((r, i) => [i, r]).filter(([i]) => i % threads === workerData - 1).map(([i, r]) => ({ i, ...marked(...r) })) });
    process.exit(); // the checks are for the main thread
  }
  const parts = await Promise.all(Array.from({ length: threads }, (_, i) => new Promise((done, fail) => {
    new Worker(new URL(import.meta.url), { workerData: i + 1 }).on('message', done).on('error', fail);
  })));
  const runs = parts.flatMap((p) => p.mine).sort((a, b) => a.seed - b.seed);
  const worst = (k, f = Math.max) => f(...runs.map((r) => r[k]));
  if (process.env.HILLS) console.table(runs.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, +v.toFixed(2)]))));
  check('hills: every one can be ridden to the bottom', worst('time') < 119, `slowest run ${worst('time').toFixed(0)} s, quickest ${worst('time', Math.min).toFixed(0)} s`);
  check('hills: never stuck on the way', worst('slowest', Math.min) > 12, `slowest moment ${worst('slowest', Math.min).toFixed(0)} km/h, fastest ${worst('top').toFixed(0)}`);
  check('hills: jumps throw her, but not into orbit', worst('jumps', Math.min) >= 1 && worst('longest') < 3, `jumps ${worst('jumps', Math.min)} to ${worst('jumps')}, longest ${worst('longest').toFixed(1)} s`);
  check('hills: she lands on her board and never falls through', worst('minUp', Math.min) > 0.6 && worst('sink', Math.min) > -0.35, `min up·n=${worst('minUp', Math.min).toFixed(2)} deepest=${(worst('sink', Math.min) * 100).toFixed(0)} cm`);
  for (const { id, wall, time, over, top, slowest, airs } of parts.flatMap((p) => p.resort).sort((a, b) => a.i - b.i))
    check(`resort ${id}${wall ? `, leaning on the ${wall > 0 ? 'right' : 'left'} rail` : ''}: gets down and stays inside the rails`, time < 149 && over < 0.4, `${time.toFixed(0)} s, ${slowest.toFixed(0)}-${top.toFixed(0)} km/h, jumps ${airs}, furthest past the rail ${over.toFixed(2)} m`);
  const x = new Terrain(undefined, 7), y = new Terrain(undefined, 7), z = new Terrain(undefined, 8);
  const same = (a, b) => a.heights.every((h, i) => h === b.heights[i]);
  for (const r of RUNS) { // the big views
    const T = new Terrain(undefined, r.seed); T.generate(r.seed, r.style); const v = T.views, most = v.map((s) => T.view(s + 5));
    const shut = T.things.filter((t) => t.kind === 'tree' && !t.laid && v.some((s) => t.s > s && t.s < s + 70 && Math.abs(t.x - T.centre(s)) < 12)).length;
    check(`resort ${r.id}: three views, open, with the run between them as it was`, v.length === 3 && most.every((k) => k > 0.99) && T.view(v[0] + 63) === 0 && T.view(20) < 0.01 && !shut, `at ${v.map(Math.round).join(', ')} m`);
  }
  check('hills: a number always gives the same hill, another gives a different one', same(x, y) && !same(x, z), '');
}

console.log(failures ? `\n${failures} failure(s)` : '\nall passed');
process.exit(failures ? 1 : 0);
