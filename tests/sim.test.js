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
function turnFor(kmh, steer, degrees, maxT = 6, keys = {}) {
  const f = flat(kmh); const r = f.rider; const h0 = heading(r); let t = 0, maxSlip = 0;
  while (t < maxT) {
    Object.assign(r.input, keys, { steer }); f.physics.step(); t += f.physics.dt; r.updateState();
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
  check('carve radius ~9 m at 30 km/h', R > 7 && R < 12, `R=${R.toFixed(1)}m slip=${r.state.slip.toFixed(2)}`);
}
{ // a clean carve keeps speed; compare against gliding straight for the same time
  const c = turnFor(30, 1, 90);
  const keep = c.speed / glide(30, c.t);
  check('clean carve keeps >=90% speed', keep >= 0.9, `kept=${(keep * 100).toFixed(0)}% in ${c.t.toFixed(2)}s slip<=${c.maxSlip.toFixed(2)}`);
}
{ // a full-lean turn at speed lets the tail slide; tucking locks it into a clean, wider carve
  const k = turnFor(65, 1, 60), c = turnFor(65, 1, 60, 6, { tuck: true });
  check('hard turn at speed slides the tail', k.maxSlip > 0.28 && k.maxSlip < 0.5, `slip<=${k.maxSlip.toFixed(2)}`);
  check('tucked turn carves instead', c.maxSlip < 0.2 && c.t > k.t, `slip<=${c.maxSlip.toFixed(2)} in ${c.t.toFixed(2)}s vs ${k.t.toFixed(2)}s`);
}
{ // powerslide: brake + steer still turns, but scrubs hard
  const k = turnFor(55, 1, 60, 6, { brake: true });
  const keep = k.speed / glide(55, k.t);
  check('powerslide turns and scrubs speed', keep < 0.75 && k.t < 2 && k.maxSlip > 0.6, `60 deg in ${k.t.toFixed(2)}s, kept=${(keep * 100).toFixed(0)}% slip<=${k.maxSlip.toFixed(2)}`);
}
{ // lean has weight but answers at once
  const f = flat(30); const r = f.rider; let t = 0, first = 0;
  while (r.state.edge < 0.9 && t < 1) {
    r.input.steer = 1; f.physics.step(); t += f.physics.dt; r.updateState();
    if (!first && r.state.slipAngle < -0.03) first = t;
  }
  check('board moves within 0.1 s, full lean in ~0.35 s', first > 0 && first < 0.1 && t > 0.25 && t < 0.45, `first=${(first * 1000).toFixed(0)}ms lean=${t.toFixed(2)}s`);
}
{ // hockey stop from 40 km/h
  const f = flat(40); const r = f.rider; let t = 0, side = 0; const p0 = r.state.position.clone();
  while (r.state.speed > 0.5 && t < 5) {
    r.input.brake = true; f.physics.step(); t += f.physics.dt; r.updateState();
    if (!side && Math.abs(r.state.slipAngle) > 1.05) side = t;
  }
  const d = r.state.position.distanceTo(p0);
  check('hockey stop: board sideways in ~0.3 s', side > 0.1 && side < 0.4, `t=${side.toFixed(2)}s`);
  check('hockey stop: ~8 m from 40 km/h', d > 6 && d < 11, `d=${d.toFixed(1)}m in ${t.toFixed(1)}s`);
}
{ // stopping on the hill holds, then letting go swings the nose back downhill
  const { physics, slope, rider } = setup();
  run(physics, 3); run(physics, 4, () => { rider.input.brake = true; });
  rider.updateState();
  const v = rider.state.speed, side = Math.abs(rider.state.right.dot(slope.downhill));
  run(physics, 1, () => { rider.input.brake = false; }); rider.updateState();
  const nose = rider.state.forward.dot(slope.downhill);
  check('holds an edge on the hill', v < 0.3 && side > 0.9, `speed=${v.toFixed(2)} sideways=${side.toFixed(2)}`);
  check('release swings downhill', nose > 0.98 && rider.state.speed > 1, `nose=${nose.toFixed(2)}`);
}
{ // letting go straightens out by itself, and a held turn traverses instead of climbing
  const { physics, slope, rider } = setup(); run(physics, 4);
  run(physics, 0.8, () => { rider.input.steer = 1; }); run(physics, 0.5, () => { rider.input.steer = 0; });
  rider.updateState();
  check('releasing lines the board back up', rider.state.slip < 0.05, `slip=${rider.state.slip.toFixed(2)}`);
  let climb = 0;
  run(physics, 2.2, () => { rider.input.steer = 1; rider.updateState(); climb = Math.max(climb, -rider.state.velocity.dot(slope.downhill)); });
  check('held turn never climbs', climb <= 0.05, `uphill=${climb.toFixed(2)} m/s`);
}

{ // reversing a carve responds quickly (arcade)
  const f = flat(30); const r = f.rider;
  run(f.physics, 0.8, () => { r.input.steer = 1; });
  let t = 0; while (t < 1) { r.input.steer = -1; f.physics.step(); t += f.physics.dt; r.updateState(); if (r.state.angularVelocity.dot(r.state.up) > 0) break; }
  check('reversal starts within 0.15 s', t < 0.15, `t=${(t * 1000).toFixed(0)}ms`);
}

// Ollie and spin: hold steer for `hold` seconds after take-off, then let go and ride 1.5 s.
function spin(rideFirst, hold, steer = 1, f = null) {
  if (!f) { f = setup(); run(f.physics, rideFirst); }
  const r = f.rider; r.input.jump = true;
  let air = 0, t = 0, turned = 0, landSlip = null;
  run(f.physics, 2.2, () => {
    r.input.steer = t < hold ? steer : 0; r.updateState();
    if (!r.state.grounded) { air += f.physics.dt; turned += r.state.angularVelocity.dot(r.state.up) * f.physics.dt; }
    else if (air > 0.3 && landSlip === null && r.state.slip) landSlip = r.state.slip;
    t += f.physics.dt;
  });
  r.updateState();
  return { ...f, air, turned: Math.abs(turned) * 180 / Math.PI, landSlip };
}
for (const steer of [1, -1]) { // a 180 lands switch and stays switch; a second one brings her back
  const a = spin(4, 0.5, steer), s = a.rider.state, dir = s.velocity.clone().normalize();
  check(`180 ${steer > 0 ? 'right' : 'left'} lands switch, facing left`, s.stance === -1 && s.forward.dot(dir) < -0.98 && s.up.dot(a.slope.normal) > 0.98,
    `turned=${a.turned.toFixed(0)} deg in ${a.air.toFixed(2)}s landing slip=${a.landSlip.toFixed(2)}`);
  const x0 = s.position.x; run(a.physics, 0.8, () => { a.rider.input.steer = 1; }); a.rider.updateState();
  check('switch: steer right still goes right', s.position.x < x0 - 0.3 && s.lean > 0.5, `dx=${(s.position.x - x0).toFixed(2)}`);
  run(a.physics, 0.8, () => { a.rider.input.steer = 0; });
  spin(0, 0.5, steer, a);
  check('second 180 faces right again', s.stance === 1 && s.forward.dot(s.velocity.clone().normalize()) > 0.98, '');
}
{ const a = spin(4, 0); check('straight ollie keeps her stance', a.rider.state.stance === 1 && a.turned < 5, `turned=${a.turned.toFixed(0)} deg`); }
{ const a = spin(4, 0.12); check('a tap does not spin her round', a.rider.state.stance === 1, `turned=${a.turned.toFixed(0)} deg`); }
{ const a = spin(4, 2); check('holding steer all the way round still lands upright', a.rider.state.up.dot(a.slope.normal) > 0.95, `turned=${a.turned.toFixed(0)} deg landing slip=${a.landSlip.toFixed(2)}`); }

for (const brakes of [false, true]) { // 30 s of random keyboard play: never tips over or leaves the snow on its own, turns go the way you press
  const physics = new PhysicsWorld(); const slope = new Slope(physics, { width: 4000 }); const rider = new Rider(physics);
  rider.resetOnSlope(slope, 0, 6, START.heightAboveSurface);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  let steer = 0, brake = false, hold = 0, minUp = 1, airT = 0, wrong = 0, turns = 0, prevHead = 0;
  const n = Math.round(30 / physics.dt);
  for (let i = 0; i < n; i++) {
    if ((hold -= physics.dt) <= 0) { steer = [-1, 0, 1][Math.floor(rnd() * 3)]; hold = 0.15 + rnd() * 1.2; brake = brakes && rnd() < 0.3; }
    rider.input.steer = steer; rider.input.brake = brake; physics.step(); rider.updateState();
    const s = rider.state;
    minUp = Math.min(minUp, s.up.dot(slope.normal));
    if (!s.grounded) airT += physics.dt;
    const head = Math.atan2(s.velocity.x, s.velocity.z);
    // Once the edge is fully on and she's moving, the path must curve the pressed way (right = heading decreasing).
    if (Math.abs(s.edge) > 0.99 && s.speed > 3 && i % 12 === 0) {
      let dh = head - prevHead; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      turns++; if (dh * s.edge > 0.002) wrong++;
    }
    if (i % 12 === 0) prevHead = head;
  }
  check(`random play${brakes ? ' + brakes' : ''}: never tips over`, minUp > 0.8, `min up·n=${minUp.toFixed(2)}`);
  check(`random play${brakes ? ' + brakes' : ''}: stays on the snow`, airT < 0.1, `airborne=${airT.toFixed(2)}s`);
  check(`random play${brakes ? ' + brakes' : ''}: turns go the pressed way`, wrong <= turns * 0.05, `wrong=${wrong}/${turns}`);
}

console.log(failures ? `\n${failures} failure(s)` : '\nall passed');
process.exit(failures ? 1 : 0);
