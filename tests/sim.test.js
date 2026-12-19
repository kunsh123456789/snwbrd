// Headless physics checks: node tests/sim.test.js
import * as THREE from 'three';
import { initPhysics, PhysicsWorld } from '../src/physics/PhysicsWorld.js';
import { Slope } from '../src/sim/Slope.js';
import { Rider } from '../src/sim/Rider.js';
import { Thruster } from '../src/attachments/examples/Thruster.js';
import { START } from '../src/config.js';

await initPhysics();

function setup() {
  const physics = new PhysicsWorld();
  const slope = new Slope(physics);
  const rider = new Rider(physics);
  rider.resetOnSlope(slope, START.position.x, START.position.z, START.heightAboveSurface);
  return { physics, slope, rider };
}
function run(physics, seconds, each) {
  const n = Math.round(seconds / physics.dt);
  for (let i = 0; i < n; i++) { each?.(i * physics.dt); physics.step(); }
}
const upright = (r) => r.state.up.dot(r.slopeNormal ?? new THREE.Vector3(0, 1, 0));

let failures = 0;
function check(name, ok, info) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`);
  if (!ok) failures++;
}

{ // straight run
  const { physics, slope, rider } = setup();
  run(physics, 8);
  rider.updateState();
  const s = rider.state;
  const along = slope.distanceAlong(s.position);
  check('slides downhill', along > 60, `distance=${along.toFixed(1)}m speed=${(s.speed * 3.6).toFixed(1)}km/h`);
  check('stays upright', s.up.dot(slope.normal) > 0.95, `up·n=${s.up.dot(slope.normal).toFixed(3)}`);
  check('stays on snow', s.grounded, `grounded=${s.grounded}`);
  check('runs straight', Math.abs(s.position.x) < 1, `x=${s.position.x.toFixed(2)}`);
}

{ // steering
  const { physics, slope, rider } = setup();
  run(physics, 3);
  rider.input.steer = 1;
  run(physics, 1.5);
  rider.updateState();
  const s = rider.state;
  check('steer right moves -X', s.position.x < -1, `x=${s.position.x.toFixed(2)}`);
  check('upright while carving', s.up.dot(slope.normal) > 0.5, `up·n=${s.up.dot(slope.normal).toFixed(3)}`);
  const slip = Math.abs(s.velocity.clone().normalize().dot(s.right));
  check('velocity follows the board', slip < 0.35, `sideslip=${slip.toFixed(2)}`);
}

{ // braking
  const a = setup(); run(a.physics, 6);
  const b = setup(); run(b.physics, 6, () => { b.rider.input.brake = true; });
  a.rider.updateState(); b.rider.updateState();
  check('brake slows', b.rider.state.speed < a.rider.state.speed * 0.8,
    `free=${a.rider.state.speed.toFixed(1)} brake=${b.rider.state.speed.toFixed(1)} m/s`);
}

{ // ollie
  const { physics, rider } = setup();
  run(physics, 2);
  rider.input.jump = true;
  let airborne = 0;
  run(physics, 1, () => { rider.updateState(); if (!rider.state.grounded) airborne += physics.dt; });
  check('ollie leaves the snow', airborne > 0.3, `air=${airborne.toFixed(2)}s`);
}

{ // attachment: mass shifts COM, force changes trajectory
  const base = setup();
  const t = setup();
  const thr = t.rider.mount(new Thruster());
  t.rider.updateState(); base.rider.updateState();
  check('attachment adds mass', Math.abs(t.rider.state.mass - base.rider.state.mass - 3) < 1e-3,
    `mass ${base.rider.state.mass.toFixed(1)} -> ${t.rider.state.mass.toFixed(1)}`);
  run(base.physics, 4);
  run(t.physics, 4, () => t.rider.input.keys.add(thr.key));
  base.rider.updateState(); t.rider.updateState();
  check('thruster speeds up', t.rider.state.speed > base.rider.state.speed + 2,
    `base=${base.rider.state.speed.toFixed(1)} thrust=${t.rider.state.speed.toFixed(1)} m/s`);
  t.rider.unmount(thr); t.rider.updateState();
  check('unmount restores mass', Math.abs(t.rider.state.mass - base.rider.state.mass) < 1e-3, '');
}

console.log(failures ? `\n${failures} failure(s)` : '\nall passed');
process.exit(failures ? 1 : 0);
