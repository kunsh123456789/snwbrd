// Headless physics checks: node tests/sim.test.js
import * as THREE from 'three';
import { initPhysics, PhysicsWorld } from '../src/physics/PhysicsWorld.js';
import { SnowMap } from '../src/sim/SnowMap.js';
import { Slope } from '../src/sim/Slope.js';
import { Rider } from '../src/sim/Rider.js';
import { Thruster } from '../src/attachments/examples/Thruster.js';
import { Bumps } from '../src/sim/Bumps.js';
import { Input } from '../src/core/Input.js';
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

// ---------------------------------------------------------------- feel specs
// Flat snow, rider launched at a set speed, so the slope's pull doesn't skew the numbers.
function flat(kmh, snow = null) {
  const physics = new PhysicsWorld();
  const slope = new Slope(physics, { angleDeg: 0 });
  if (snow) Object.assign(physics, { slope, snow: new SnowMap(slope.cfg, snow) });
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
{ // holding W must not take her turning away, at any speed
  const least = Math.min(...[12, 30, 50, 80].map((kmh) => turnFor(kmh, 1, 25).t / turnFor(kmh, 1, 25, 6, { tuck: true }).t));
  check('W still lets her turn', least > 0.6, `at worst ${(least * 100).toFixed(0)}% as quick as without it`);
}
{ // carving: what a held turn puts in comes out when she lets go of it
  const ride = (kmh, play, secs = 8) => { const { physics, slope, rider } = setup(), got = []; rider.body.setLinvel(new THREE.Vector3(0, 0, kmh / 3.6).applyQuaternion(slope.rotation), true); let dig = 0; rider.carve.on = (n, size, c) => got.push({ n, size, c }); run(physics, secs, (t) => { Object.assign(rider.input, { steer: 0, tuck: false, brake: false }, play(t)); dig = Math.max(dig, rider.carve.dig); }); return { got, dig, rider }; };
  const swing = (half) => (t) => ({ steer: Math.floor(t / half) % 2 ? 1 : -1 }), once = ride(50, (t) => ({ steer: t < 1.2 ? 1 : 0 }), 3), row = ride(50, swing(1.1)), quick = ride(50, swing(0.35)), short = ride(50, swing(0.7));
  check('letting go of a carve gives a shove, once', once.got.length === 1 && once.got[0].size > 2 && once.dig > 0.7, `${once.got.map((g) => g.size.toFixed(1))} m/s`);
  check('side to side makes a row, each worth more', row.got.length >= 5 && row.got.at(-1).n === row.got.length && row.got[4].size > row.got[1].size * 1.2, row.got.map((g) => g.size.toFixed(1)).join(' '));
  check('wiggling is worth nothing', quick.got.length === 0, ''); check('a short turn less than a deep one', short.got[1].size < row.got[1].size * 0.75, `${short.got[1].size.toFixed(1)} against ${row.got[1].size.toFixed(1)}`);
  check('nothing for going straight, too slowly, or with the brake on', ride(60, () => ({})).got.length + ride(5, (t) => ({ steer: t < 0.6 ? 1 : 0 }), 1).got.length + ride(50, (t) => ({ steer: t < 1.2 ? 1 : 0, brake: t > 0.9 && t < 1.3 }), 3).got.length === 0, '');
}
{ // the keys: with A and D both down the last one counts, and letting go of it gives the other back
  const on = {}, inp = new Input({ addEventListener: (n, f) => { on[n] = f; } }), steer = () => { const r = {}; inp.applyTo(r); return r.steer; }, dn = (code, repeat = false) => { on.keydown({ code, repeat, preventDefault() {} }); return steer(); }, up = (code) => { on.keyup({ code }); return steer(); };
  const got = [dn('KeyW'), dn('KeyD'), dn('KeyA'), dn('KeyD', true), up('KeyA'), dn('KeyA'), up('KeyD'), up('KeyA')];
  check('from D to A without a gap', got.join() === '0,1,-1,-1,1,-1,-1,0', got.join());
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
{ const a = spin(4, 2); run(a.physics, 0.1, () => { a.rider.input.steer = 0; }); a.rider.updateState(); // out of the turn she lands in
  check('holding steer all the way round still lands upright', a.rider.state.up.dot(a.slope.normal) > 0.985, `turned=${a.turned.toFixed(0)} deg landing slip=${a.landSlip.toFixed(2)}`); }

{ // each kind of snow has its own feel
  const feel = {};
  for (const type of ['packed', 'powder', 'ice']) {
    const stop = flat(40, type); let t = 0; const p0 = stop.rider.state.position.clone();
    while (stop.rider.state.speed > 0.5 && t < 12) { stop.rider.input.brake = true; stop.physics.step(); t += stop.physics.dt; stop.rider.updateState(); }
    const turn = flat(35, type); run(turn.physics, 0.5, () => { turn.rider.input.steer = 1; }); turn.rider.updateState();
    const h0 = heading(turn.rider), v0 = turn.rider.state.speed; run(turn.physics, 0.3, () => { turn.rider.input.steer = 1; }); turn.rider.updateState();
    const R = (0.5 * (v0 + turn.rider.state.speed) * 0.3) / Math.abs(heading(turn.rider) - h0);
    const physics = new PhysicsWorld(), slope = new Slope(physics, { length: 4000 }), rider = new Rider(physics);
    Object.assign(physics, { slope, snow: new SnowMap(slope.cfg, type) });
    rider.resetOnSlope(slope, 0, 6, START.heightAboveSurface); run(physics, 25); rider.updateState();
    feel[type] = { stop: stop.rider.state.position.distanceTo(p0), R, top: rider.state.speed * 3.6, slip: turn.rider.state.slip };
    // Stopping on the hill has to stay possible everywhere.
    const h = setup(); Object.assign(h.physics, { slope: h.slope, snow: new SnowMap(h.slope.cfg, type) });
    run(h.physics, 4); let ht = 0; h.rider.updateState(); const hv = h.rider.state.speed;
    while (h.rider.state.speed > 0.5 && ht < 15) { h.rider.input.brake = true; h.physics.step(); ht += h.physics.dt; h.rider.updateState(); }
    feel[type].hill = ht; feel[type].hv = hv * 3.6;
  }
  const { packed: a, powder: p, ice: i } = feel;
  const show = (k, u) => `packed=${a[k].toFixed(1)} powder=${p[k].toFixed(1)} ice=${i[k].toFixed(1)}${u}`;
  check('powder is slower, ice is faster', p.top < a.top * 0.85 && p.top > 40 && i.top > a.top * 1.02, show('top', ' km/h'));
  check('ice takes much longer to stop, powder less', p.stop < a.stop && i.stop > a.stop * 1.6 && i.stop < 30, show('stop', ' m'));
  check('turns are wider in powder, widest on ice', p.R > a.R * 1.02 && i.R > p.R * 1.1 && i.R < 35, show('R', ' m'));
  check('ice turns slide', i.slip > a.slip * 1.4, `slip ${show('slip', '')}`);
  check('she can always stop on the hill', i.hill < 9 && p.hill < 3, show('hill', ` s, from ${a.hv.toFixed(0)}/${p.hv.toFixed(0)}/${i.hv.toFixed(0)} km/h`));
}
{ // the map: patches, blending and the plain modes
  const m = new SnowMap(); const names = new Set(); let jump = 0;
  for (let s = 0; s < 800; s += 0.5) for (const x of [-20, 0, 20]) {
    const q = m.sample(x, s), r = m.sample(x, s + 0.1); names.add(q.name);
    jump = Math.max(jump, Math.abs(q.powder - r.powder), Math.abs(q.ice - r.ice));
  }
  check('the hill has all three snows, blended at the edges', names.size === 3 && jump < 0.2 && m.sample(0, 6).name === 'packed', `biggest step per 10 cm=${jump.toFixed(2)}`);
}

for (const [brakes, snow] of [[false], [true], [true, 'powder'], [true, 'ice']]) { // 30 s of random keyboard play: never tips over or leaves the snow on its own, turns go the way you press
  const physics = new PhysicsWorld(); const slope = new Slope(physics, { width: 4000 }); const rider = new Rider(physics);
  if (snow) Object.assign(physics, { slope, snow: new SnowMap(slope.cfg, snow) });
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
  check(`random play${brakes ? ' + brakes' : ''}${snow ? ` on ${snow}` : ''}: never tips over`, minUp > 0.8, `min up·n=${minUp.toFixed(2)}`);
  check(`random play${brakes ? ' + brakes' : ''}${snow ? ` on ${snow}` : ''}: stays on the snow`, airT < 0.1, `airborne=${airT.toFixed(2)}s`);
  check(`random play${brakes ? ' + brakes' : ''}${snow ? ` on ${snow}` : ''}: turns go the pressed way`, wrong <= turns * 0.05, `wrong=${wrong}/${turns}`);
}

{ // riding over the lumps
  const ride = (on, mode, seconds, drive) => {
    const a = setup(); a.physics.slope = a.slope; a.physics.snow = new SnowMap(a.slope.cfg, mode); a.physics.bumps = new Bumps(a.slope, on);
    let air = 0, minUp = 1, lo = 9, hi = -9, sink = 0, top = 0;
    run(a.physics, seconds, (t) => {
      drive?.(a.rider, t); a.rider.updateState(); const s = a.rider.state; if (t < 1) return;
      if (!s.grounded) air += a.physics.dt; else sink = Math.min(sink, s.groundDistance);
      const h = a.slope.normal.dot(s.position); lo = Math.min(lo, h); hi = Math.max(hi, h); minUp = Math.min(minUp, s.up.dot(a.slope.normal)); top = Math.max(top, s.speed * 3.6);
    });
    return { ...a, air, minUp, travel: hi - lo, sink, top, along: a.slope.distanceAlong(a.rider.state.position), x: a.rider.state.position.x };
  };
  const weave = (r, t) => { const x = r.state.position.x; r.input.steer = Math.abs(x) > 18 ? Math.sign(x) : Math.sin(t * 1.7) > 0 ? 1 : -1; r.input.tuck = t % 7 > 5; r.input.brake = t % 9 > 8; };
  { // jumping, and switching in the middle of a run
    let jumped = false; const j = ride(true, 'packed', 6, (r, t) => { if (t > 3 && !jumped) { r.input.jump = jumped = true; } });
    check('bumps: she can still jump, and lands upright', j.air > 0.25 && j.air < 1.5 && j.minUp > 0.9, `air=${j.air.toFixed(2)} s`);
    const sw = ride(true, 'packed', 12, (r, t) => { r.physics.bumps.on = Math.floor(t) % 2 === 0; });
    check('bumps: switching mid-ride does not upset her', sw.minUp > 0.9 && sw.air < 0.3, `min up·n=${sw.minUp.toFixed(2)} air=${sw.air.toFixed(2)} s`);
  }
  for (const mode of ['packed', 'powder', 'ice']) {
    const on = ride(true, mode, 14), off = ride(false, mode, 14), w = ride(true, mode, 25, weave);
    const info = `up/down=${(on.travel * 100).toFixed(0)} cm (off ${(off.travel * 100).toFixed(1)}) top=${on.top.toFixed(0)} (off ${off.top.toFixed(0)}) km/h drift=${on.x.toFixed(1)} m air=${on.air.toFixed(2)}/${w.air.toFixed(2)} s sink=${(on.sink * 100).toFixed(0)} cm`;
    check(`bumps on ${mode}: felt when on, flat when off`, on.travel > (mode === 'ice' ? 0.003 : 0.06) && off.travel < 0.02, info);
    check(`bumps on ${mode}: about as fast, and she keeps her line`, Math.abs(on.top / off.top - 1) < 0.12 && Math.abs(on.x) < 6, '');
    check(`bumps on ${mode}: weaving hard stays up and on the snow`, w.minUp > 0.7 && w.air < 1.5 && Math.abs(w.x) < 38, `min up·n=${w.minUp.toFixed(2)} air=${w.air.toFixed(2)} s`);
  }
}

console.log(failures ? `\n${failures} failure(s)` : '\nall passed');
process.exit(failures ? 1 : 0);
