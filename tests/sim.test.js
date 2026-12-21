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

// ---------------------------------------------------------------- feel specs (docs/MECHANICS_PLAN.md)
// Flat snow, rider launched at a set speed, so the slope's pull doesn't skew the numbers.
function flat(kmh) {
  const physics = new PhysicsWorld();
  const slope = new Slope(physics, { angleDeg: 0 });
  const rider = new Rider(physics);
  rider.resetOnSlope(slope, 0, 20, START.heightAboveSurface);
  run(physics, 0.3);
  rider.body.setLinvel({ x: 0, y: 0, z: kmh / 3.6 }, true);
  rider.updateState();
  return { physics, slope, rider };
}
const heading = (r) => Math.atan2(r.state.velocity.x, r.state.velocity.z);
function turnFor(kmh, steer, degrees, maxT = 6) {
  const f = flat(kmh); const r = f.rider; const h0 = heading(r); let t = 0, maxSlip = 0;
  while (t < maxT) {
    r.input.steer = steer; f.physics.step(); t += f.physics.dt; r.updateState();
    maxSlip = Math.max(maxSlip, r.state.slip);
    if (Math.abs(heading(r) - h0) >= THREE.MathUtils.degToRad(degrees)) break;
  }
  return { speed: r.state.speed, t, maxSlip };
}
function glide(kmh, seconds) { const f = flat(kmh); run(f.physics, seconds); f.rider.updateState(); return f.rider.state.speed; }

{ // carve radius at 30 km/h, full edge
  const f = flat(30); const r = f.rider;
  run(f.physics, 0.5, () => { r.input.steer = 1; });
  r.updateState(); const h0 = heading(r), v0 = r.state.speed;
  run(f.physics, 0.3, () => { r.input.steer = 1; });
  r.updateState();
  const w = Math.abs(heading(r) - h0) / 0.3, v = 0.5 * (v0 + r.state.speed), R = v / w;
  check('carve radius ~6 m at 30 km/h', R > 4.5 && R < 8, `R=${R.toFixed(1)}m slip=${r.state.slip.toFixed(2)}`);
}
{ // a clean carve keeps speed; compare against gliding straight for the same time
  const c = turnFor(30, 1, 90);
  const keep = c.speed / glide(30, c.t);
  check('clean carve keeps >=90% speed', keep >= 0.9, `kept=${(keep * 100).toFixed(0)}% in ${c.t.toFixed(2)}s slip<=${c.maxSlip.toFixed(2)}`);
}
{ // over-turning at speed skids and scrubs speed
  const k = turnFor(55, 1, 90);
  const keep = k.speed / glide(55, k.t);
  check('full skid keeps <=70% speed', keep <= 0.7, `kept=${(keep * 100).toFixed(0)}% in ${k.t.toFixed(2)}s slip<=${k.maxSlip.toFixed(2)}`);
}
{ // edge ramps in about 0.25 s on a keyboard
  const f = flat(20); const r = f.rider; let t = 0;
  while (r.state.edge < 0.99 && t < 1) { r.input.steer = 1; f.physics.step(); t += f.physics.dt; }
  check('full edge in ~0.25 s', t > 0.2 && t < 0.3, `t=${t.toFixed(2)}s`);
}

console.log(failures ? `\n${failures} failure(s)` : '\nall passed');
process.exit(failures ? 1 : 0);
