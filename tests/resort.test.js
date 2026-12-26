import { LEAP } from '../src/config.js';
// The resort: walls that hold, a way to everything, and a lift that goes where it should. Run: npm run test:resort
import * as THREE from 'three';
import { MOVED } from '../src/resort/build/plans.js';

// The village paints its signs on canvases; here nobody looks at them.
const pen = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 100 }) : /^create.*Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => pen, width: 1, height: 1 }) };

const { Village } = await import('../src/resort/Village.js');
const { Lift, LIFT_LENGTH } = await import('../src/resort/Lift.js');
const { Room } = await import('../src/resort/rooms/Room.js');
const { PLANS } = await import('../src/resort/rooms/plans.js');
const { pushOut } = await import('../src/resort/walls.js');
const { TERRACE, RUNS, RIDE_Y, hillside } = await import('../src/resort/runs.js');
const { Yard, SEAM } = await import('../src/resort/Yard.js');
const { initPhysics, PhysicsWorld } = await import('../src/physics/PhysicsWorld.js');
const { Slope } = await import('../src/sim/Slope.js');
const { SnowMap } = await import('../src/sim/SnowMap.js');
const { Terrain } = await import('../src/sim/Terrain.js');
const { Bumps } = await import('../src/sim/Bumps.js');
const { Rider } = await import('../src/sim/Rider.js');
const { Wild, border } = await import('../src/wild/Wild.js');

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const R = 0.34, v = new Village(new THREE.Scene()), W = v.walls;

{ // flood the village from the entrance, a quarter of a metre at a time
  const C = 0.25, key = (i, j) => i * 10000 + j;
  const near = new Map(), put = (w, r) => { for (let i = Math.floor((w.x - r) / 8); i <= (w.x + r) / 8; i++) for (let j = Math.floor((w.z - r) / 8); j <= (w.z + r) / 8; j++) { const k = key(i, j); if (!near.has(k)) near.set(k, { boxes: [], circles: [], limits: W.limits }); near.get(k)[w.r ? 'circles' : 'boxes'].push(w); } };
  for (const b of W.boxes) put(b, Math.hypot(b.hw, b.hd) + 1); for (const c of W.circles) put(c, c.r + 1);
  const blocked = (x, z) => { const p = { x, z }; pushOut(p, near.get(key(Math.floor(x / 8), Math.floor(z / 8))) ?? { boxes: [], circles: [], limits: W.limits }, R); return Math.hypot(p.x - x, p.z - z) > 1e-6; };
  const seen = new Set([key(0, 1016)]), todo = [[0, 1016]];
  while (todo.length) { const [i, j] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = i + a, q = j + b, k = key(p, q); if (!seen.has(k) && !blocked(p * C, q * C)) { seen.add(k); todo.push([p, q]); } } }
  const reach = ([x, z], r) => { for (let i = Math.floor((x - r) / C); i <= (x + r) / C; i++) for (let j = Math.floor((z - r) / C); j <= (z + r) / C; j++) if (seen.has(key(i, j)) && Math.hypot(i * C - x, j * C - z) < r) return true; return false; };
  for (const [name, at, r] of [['the lab door', v.labDoor, 1], ['the chairlift', v.liftSpot, 1], ['the piste map', v.mapAt, 1], ['the boundary gate', v.gate, 1.5], ['the finish', [0, -61], 0.5], ...v.doors.map((d) => [`the door of ${d.id ?? 'a house'}`, [d.x, d.z], 0.9])]) check(`on foot from the entrance to ${name}`, reach(at, r), at.map((n) => n.toFixed(1)).join(', '));
}
{ // every sign has a room behind it, and she can get about in there
  check('every place with a sign has a room', Object.keys(PLANS).every((id) => v.doors.filter((d) => d.id === id).length === 1) && v.doors.every((d) => !d.id || PLANS[d.id]), `${Object.keys(PLANS).length} rooms`);
  for (const id in PLANS) {
    const r = new Room(PLANS[id]), C = 0.1, free = (x, z) => { const p = { x, z }; pushOut(p, r.walls, R); return Math.hypot(p.x - x, p.z - z) < 1e-6; }, seen = new Set(), todo = [r.start.map((n) => Math.round(n / C))];
    const ok = free(...r.start) && free(r.exit[0], r.exit[1] - 0.1); if (ok) while (todo.length) { const [i, j] = todo.pop(), key = i * 10000 + j; if (seen.has(key) || !free(i * C, j * C)) continue; seen.add(key); todo.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); }
    const walk = seen.size * C * C, out = seen.has(Math.round(r.exit[0] / C) * 10000 + Math.round((r.exit[1] - 0.1) / C));
    let worst = 0, n = 0; for (const key of seen) { if (n++ % 40) continue; const p = { x: Math.round(key / 10000) * C, z: 0 }; p.z = (key - Math.round(key / 10000) * 10000) * C; for (let a = 0; a < 6.2; a += 0.5) { const q = { ...p }; for (let i = 0; i < 60; i++) { q.x += Math.cos(a) * 0.06; q.z += Math.sin(a) * 0.06; pushOut(q, r.walls, R); } for (const b of r.walls.boxes) { const c = Math.cos(b.rot), s = Math.sin(b.rot), dx = q.x - b.x, dz = q.z - b.z; worst = Math.max(worst, Math.min(b.hw - Math.abs(dx * c - dz * s), b.hd - Math.abs(dx * s + dz * c))); } for (const c of r.walls.circles) worst = Math.max(worst, c.r - Math.hypot(q.x - c.x, q.z - c.z)); } }
    check(`inside: ${id}`, ok && out && walk > 0.22 * r.w * r.d && worst < 0.1 && r.lights.length <= 5, `${walk.toFixed(0)} of ${(r.w * r.d).toFixed(0)} m² to walk on, ${r.lights.length} lights, deepest ${(Math.max(0, worst) * 100).toFixed(0)} cm`);
  }
}
{ // walk at everything, hard, from everywhere: never end up inside anything
  let rand = 11, worst = 0; const rnd = () => (rand = (rand * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 3000; n++) {
    const p = { x: -120 + 240 * rnd(), z: -60 + 315 * rnd() }, a = rnd() * 6.3;
    for (let i = 0; i < 120; i++) { p.x += Math.cos(a) * 0.1; p.z += Math.sin(a) * 0.1; pushOut(p, W, R); }
    for (const b of W.boxes) { const c = Math.cos(b.rot), s = Math.sin(b.rot), dx = p.x - b.x, dz = p.z - b.z; worst = Math.max(worst, Math.min(b.hw - Math.abs(dx * c - dz * s), b.hd - Math.abs(dx * s + dz * c))); }
    for (const c of W.circles) worst = Math.max(worst, c.r - Math.hypot(p.x - c.x, p.z - c.z));
  }
  check('she never walks into a wall, tree or post', worst < 0.05, `deepest ${Math.max(0, worst * 100).toFixed(1)} cm`);
}
{ // Lily's lab: a house of its own, with room at its door and nothing in it that breaks when it moves
  const { LAB, labRoof } = await import('../src/resort/labhouse.js'), h = v.labhouse, p = { x: v.labDoor[0], z: v.labDoor[1] }, far = Math.hypot(p.x - LAB.x, p.z - LAB.z); pushOut(p, W, R);
  check('she can stand at the door of the lab', Math.hypot(p.x - v.labDoor[0], p.z - v.labDoor[1]) < 0.01 && far < 8, `${far.toFixed(1)} m from its middle`);
  let ok = true; for (let t = 0; t < 60; t += 0.37) { h.update(t, t / 60); ok &&= [h.dome, h.dish].every((g) => Number.isFinite(g.rotation.y)) && h.bubbles.every((q) => q.b.position.y > 1 && q.b.position.y < 1.1 + q.h && q.b.scale.x > 0); } h.group.traverse((o) => { if (o.geometry) ok &&= o.geometry.attributes.position.array.every(Number.isFinite); });
  check('its dome, dish, sparks and bubbles are sound', ok); check('its roof can be ridden', v.roofs.some((r) => r.name === labRoof(0, 0, 0).name));
}
{ // the lift
  const l = new Lift(new THREE.Scene()), o = new THREE.Object3D(), last = new THREE.Vector3();
  let jump = 0, low = 99;
  for (let d = 0; d <= 2 * LIFT_LENGTH + 30; d += 0.5) { l.at(d, o); if (d) jump = Math.max(jump, o.position.distanceTo(last)); last.copy(o.position); low = Math.min(low, o.position.y - 2.7 - hillside(o.position.z)); }
  check('the chairs go round without a jump', jump < 1, `biggest step ${jump.toFixed(2)} m per half metre`);
  check('the seats stay clear of the snow', low > 0.2, `lowest ${low.toFixed(2)} m`);
  const i = l.line(120); check('a chair can be brought to a place on the rope', Math.abs(l.along(i) - 120) < 1e-6, l.along(i).toFixed(2));
}
{ // the board, in the village and down into it
  await initPhysics();
  const { BOOSTS, RAMPS, LEVELS, LIMITS, land } = await import('../src/resort/land.js'), { stripAt } = await import('../src/resort/park.js'), { Tricks } = await import('../src/tricks/Tricks.js');
  const at = { boxes: W.boxes.map((b) => ({ ...b, z: b.z + TERRACE.z })), circles: W.circles.map((c) => ({ ...c, z: c.z + TERRACE.z })), limits: { x: W.limits.x, z: W.limits.z.map((z) => z + TERRACE.z) } };
  const world = () => {
    const physics = new PhysicsWorld(), slope = new Slope(physics), terrain = new Terrain(slope.cfg, RUNS[0].seed), map = new SnowMap(slope.cfg);
    terrain.generate(RUNS[0].seed, RUNS[0].style); map.patches = terrain.patches; map.setMode('mixed');
    const hill = { slope, terrain, map, bumps: new Bumps(slope, true, terrain) }, yard = new Yard(physics, at), rider = new Rider(physics), s = rider.state, inp = rider.input;
    const on = (g) => { physics.slope = g.slope; physics.snow = g.map; physics.bumps = g.bumps; };
    const run = (secs, each) => { for (let i = 0; i < secs / physics.dt; i++) { each?.(i * physics.dt); physics.step(); rider.updateState(); } };
    return { physics, hill, yard, rider, s, inp, on, run };
  };
  const up = new THREE.Vector3(0, 1, 0), start = (w, x, z, heading, v = 0, rush = 0) => { w.on(w.yard); w.rider.setOff(new THREE.Vector3(x, RIDE_Y + 0.12 + land(x, z), z + TERRACE.z), heading, up, v, rush); };
  {
    const w = world(); start(w, 0, 180, Math.PI);
    w.run(4, () => { w.inp.tuck = true; });
    check('W pushes her along on the flat', w.s.speed > 9 && w.s.speed < 14 && w.s.grounded, `${w.s.speed.toFixed(1)} m/s after 4 s, ${(180 + TERRACE.z - w.s.position.z).toFixed(1)} m`);
    const h = Math.atan2(w.s.lead.x, w.s.lead.z); let turned = 0, last = h;
    w.run(1.2, () => { w.inp.tuck = true; w.inp.steer = 1; const a = Math.atan2(w.s.lead.x, w.s.lead.z); turned += Math.atan2(Math.sin(a - last), Math.cos(a - last)); last = a; });
    check('she turns right on the flat', turned < -0.4, `${(turned * 57.3).toFixed(0)} degrees in 1.2 s`);
    w.inp.steer = 0; w.run(3, () => { w.inp.tuck = false; w.inp.brake = true; });
    check('and stops', w.s.speed < 1, `${w.s.speed.toFixed(2)} m/s`);
    w.run(3); check('and stays put', w.s.speed < 0.5 && w.s.up.y > 0.95, `${w.s.speed.toFixed(2)} m/s, upright ${w.s.up.y.toFixed(2)}`);
  }
  { // onto the board at a sprint: a flying start that lasts
    const w = world(); start(w, 0, 180, Math.PI, 9 * LEAP.boost, LEAP.glide); w.run(0.1); const first = w.s.speed, up1 = w.s.up.y; w.run(1.4); const later = w.s.speed;
    check('leaping on at a sprint sends her flying', first > 17 && later > 16 && later < 19.5 && up1 > 0.97 && w.s.up.y > 0.95, `9 m/s on foot, ${first.toFixed(1)} on touching down, ${later.toFixed(1)} after 1.5 s`);
    const h = world(); h.on(h.hill); const sl = h.hill.slope, s0 = 640; h.rider.resetOnSlope(sl, h.hill.terrain.centre(s0), s0, 0.05); const from = h.s.position.clone();
    h.rider.setOff(from, Math.PI, sl.normal, 9 * LEAP.boost, LEAP.glide); let top = 0; h.run(6, () => { top = Math.max(top, from.z - h.s.position.z); });
    check('and carries her up the hill, but not away with it', top > 25 && h.s.speed < 20, `${top.toFixed(0)} m up`);
  }
  { // out over the edge, wherever she likes
    const w = world(), wild = new Wild(w.physics), ways = [[112, -30, 1.57], [112, 60, 1.57], [112, 150, 1.57], [112, 240, 1.57], [-112, -30, -1.57], [-112, 100, -1.57], [-112, 190, -1.57], [0, 246, 0], [-64, 248, 0], [60, 248, 0], [105, 248, 0.6]], shut = [];
    for (const [x, z, a] of ways) { start(w, x, z, a, 14); let here = 'yard'; w.run(3, () => { const q = w.s.position; if (here === 'yard' && border(here, q.x, q.z) === 'wild') { here = 'wild'; w.on(wild); } if (here === 'wild') wild.follow(q); }); if (here !== 'wild' || w.s.speed < 3) shut.push(`${x}, ${z} (${w.s.speed.toFixed(1)} m/s)`); wild.follow(w.s.position, false); }
    check('she rides out over the edge wherever she likes', !shut.length, shut.length ? `not at ${shut.join('; ')}` : `${ways.length} ways out`);
  }
  { // ride hard at everything
    const w = world(), wild = new Wild(w.physics), was = { yard: w.yard, wild }; let out = 0, low = 9, deep = 0, k = 7; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647;
    for (let n = 0; n < 24; n++) {
      start(w, 0, 230 - 250 * rnd(), rnd() * 6.28, n % 2 ? 13 : 9 * LEAP.boost, n % 2 ? 0 : LEAP.glide); let here = 'yard';
      w.run(5, (t) => { const q = w.s.position, to = border(here, q.x, q.z); if (q.z > SEAM + 2 && to !== here && was[to]) { here = to; w.on(was[to]); } if (here === 'wild') wild.follow(q); w.inp.tuck = true; w.inp.steer = Math.sin(t * 2 + n) * 0.5; });
      const p = w.s.position, z = p.z - TERRACE.z;
      if (here === 'wild') { out++; low = Math.min(low, wild.bumps.above(p, w.s.snow)); } else low = Math.min(low, p.y - RIDE_Y - land(p.x, z));
      for (const b of W.boxes) { const c = Math.cos(b.rot), s = Math.sin(b.rot), dx = p.x - b.x, dz = z - b.z; deep = Math.max(deep, Math.min(b.hw - Math.abs(dx * c - dz * s), b.hd - Math.abs(dx * s + dz * c))); }
    }
    check('on the board she never gets into a wall', low > -0.3 && deep < 0.1, `${out} of 24 rides ended outside, lowest ${low.toFixed(2)} m, deepest in a wall ${deep.toFixed(2)} m`);
  }
  { // ramps throw her, boosts shove her, and she can ride from top to bottom and back up again
    const one = world(), ride = (x, z, rot, v0, secs, each) => { const w = one; Object.assign(w.inp, { tuck: false, steer: 0, brake: false }); start(w, x, z, rot, v0); const t = w.tricks = new Tricks(w.rider, { on: () => {} }); let on = -1; w.run(secs, (now) => { const i = stripAt(w.s.position.x, w.s.position.z - TERRACE.z); if (i >= 0 && i !== on && w.s.grounded) { t.boost(); w.rider.rush = 3.2; } on = i; t.update(w.physics.dt, {}); each?.(w, now); }); return w; };
    const flights = RAMPS.map((r) => { let up = 0, high = 0; const s = Math.sin(r.rot), c = Math.cos(r.rot), w = ride(r.x - s * 3, r.z - c * 3, r.rot, 15, 3, (o) => { const p = o.s.position; if (!o.s.grounded) up += o.physics.dt; high = Math.max(high, p.y - TERRACE.y - land(p.x, p.z - TERRACE.z)); }); return { up, high, ok: w.s.up.y > 0.8 && w.s.speed > 6 }; });
    check('every ramp sends her flying, and she lands it', flights.every((f) => f.up > 0.6 && f.high > 1.2 && f.ok), flights.map((f) => `${f.up.toFixed(1)}s/${f.high.toFixed(1)}m${f.ok ? '' : '!'}`).join(' '));
    const gains = BOOSTS.map((b) => { const s = Math.sin(b.rot), c = Math.cos(b.rot), go = (off) => { const w = one; start(w, b.x - s * 6, b.z - c * 6, b.rot, 8); const t = new Tricks(w.rider, { on: () => {} }); let done = off; w.run(1.3, () => { const p = w.s.position; if (!done && stripAt(p.x, p.z - TERRACE.z) >= 0) { done = true; t.boost(); w.rider.rush = 3.2; } t.update(w.physics.dt, {}); }); return w.s.speed; }; return go(false) - go(true); });
    check('every boost strip gives a real shove', Math.min(...gains) > 5, `${gains.map((g, i) => (g > 5 ? "" : `[${i}: ${BOOSTS[i].x},${BOOSTS[i].z}] `)).join("")}${Math.min(...gains).toFixed(1)} to ${Math.max(...gains).toFixed(1)} m/s more`);
    const down = ride(0, -34, 0, 6, 26, (w) => { w.inp.tuck = true; const z = w.s.position.z - TERRACE.z, aim = z > 28 && z < 66 ? -6 : 0; w.inp.steer = Math.max(-0.6, Math.min(0.6, (w.s.position.x - aim) * 0.09 + w.s.velocity.x * 0.09)); });
    check('from the finish to the arch in one ride', down.s.position.z - TERRACE.z > 235, `${(down.s.position.z - TERRACE.z).toFixed(0)} m, ${down.s.position.x.toFixed(0)} across`);
    let top = 0, t0 = 0; const back = ride(112, 246, Math.PI, 8, 26, (w, now) => { w.inp.tuck = true; w.inp.steer = Math.max(-0.5, Math.min(0.5, (112 - w.s.position.x) * 0.09 - w.s.velocity.x * 0.09)); top = Math.max(top, w.s.speed); if (!t0 && w.s.position.z - TERRACE.z < -28) t0 = now; });
    check('and all the way back up by the boost lane', t0 > 0 && t0 < 24, `${t0.toFixed(1)} s, up to ${top.toFixed(0)} m/s`);
  }
  { // things break
    const w = world(), kinds = [...new Set(v.props.all.map((o) => o.kind))]; let told = 0; v.props.on = () => { told++; };
    const crash = (o, speed) => { start(w, o.x, o.z - 6, 0, speed); let least = 99; w.run(6 / speed + 0.5, () => { const p = w.s.position, keep = v.props.through({ x: p.x, y: p.y - TERRACE.y - 0.1, z: p.z - TERRACE.z }, w.s.velocity, w.physics.dt, true); if (keep < 1) w.rider.applyImpulse(new THREE.Vector3().copy(w.s.velocity).multiplyScalar((keep - 1) * w.s.mass)); least = Math.min(least, w.s.speed); }); return least; };
    const o = v.props.all.find((p) => p.kind === 'bench' && p.x === 14 && p.z === 128), first = crash(o, 14);
    check('a bench goes to bits, and she rides on through', o.down && !o.collider.isEnabled() && first > 9 && told >= 1, `${v.props.all.length} things of ${kinds.length} kinds; 14 m/s in, ${first.toFixed(1)} at the least`);
    const q = { x: o.x, z: o.z }; pushOut(q, W, R); check('there is nothing in the way where it was', Math.hypot(q.x - o.x, q.z - o.z) < 1e-6);
    for (let i = 0; i < 60; i++) v.props.update(1, { x: o.x, z: o.z }); const waits = o.down; for (let i = 0; i < 10; i++) v.props.update(1, null); check('it is put up again, but not while she looks', waits && !o.down && o.collider.isEnabled() && !v.props.bits.length);
    v.props.all.forEach((p) => v.props.smash(p, { x: 5, z: 3 })); let sane = true; for (let i = 0; i < 400; i++) { v.props.update(1 / 60, null); sane &&= v.props.bits.every((b) => Number.isFinite(b.at.x + b.at.y + b.at.z) && b.at.y > land(b.at.x, b.at.z) - 0.1); } check('all of it at once, and every bit lands on the snow', sane && v.props.all.every((p) => p.down)); v.props.mend(); v.props.update(1 / 60, null);
    const slow = v.props.through({ x: o.x, y: land(o.x, o.z), z: o.z - 0.8 }, { x: 0, z: 1.5 }, 1 / 60, true); check('at a crawl she only bumps into it', slow === 1 && !o.down);
  }
  { // down the end of the run and out onto the terrace, at several speeds
    let jolt = 0, gap = 0, slowest = 99, far = 0, air = 0;
    for (const v0 of [6, 14, 22]) {
      const w = world(); w.on(w.hill);
      const s0 = 690, x0 = w.hill.terrain.centre(s0); w.rider.resetOnSlope(w.hill.slope, x0, s0, 0.05);
      w.rider.body.setLinvel(new THREE.Vector3().copy(w.hill.slope.downhill).multiplyScalar(v0), true); w.rider.updateState();
      let crossed = false, vy = null;
      w.run(14, () => {
        const p = w.s.position; w.inp.steer = Math.max(-0.5, Math.min(0.5, (p.x) * 0.08)); // toward the arch
        if (!crossed && p.z > SEAM) { const a = w.hill.bumps.above(p, w.s.snow), b0 = w.s.snow; w.on(w.yard); gap = Math.max(gap, Math.abs(w.yard.bumps.above(p, b0) - a)); crossed = true; w.v = w.s.speed; }
        if (p.z > SEAM - 25 && p.z < SEAM + 15) { if (vy !== null) jolt = Math.max(jolt, Math.abs(w.s.velocity.y - vy)); vy = w.s.velocity.y; if (!w.s.grounded) air += w.physics.dt; }
      });
      slowest = Math.min(slowest, w.v ?? 0); far = Math.max(far, w.s.position.z - TERRACE.z);
    }
    check('the hill runs out into the village without a step', slowest > 3 && gap < 0.12 && jolt < 1.2, `ground differs ${(gap * 100).toFixed(0)} cm at the join, biggest jolt ${jolt.toFixed(2)} m/s, ${air.toFixed(2)} s in the air, slowest over the join ${slowest.toFixed(1)} m/s, furthest ${far.toFixed(0)} m`);
  }
}
{ // Lily's chatter
  const { Chatter, IDLE, ANYTIME, STARE, AWAY } = await import('../src/core/Chatter.js');
  const listen = (seconds, busy) => {
    const c = new Chatter(), said = []; let was = null;
    for (let t = 0; t < seconds; t += 0.05) { if (busy) c.poke(); c.update(0.05); if (c.line && c.line !== was) said.push([t, c.line.text]); was = c.line; }
    return said;
  };
  const still = listen(420, false), nags = still.filter(([, l]) => IDLE.includes(l)), playing = listen(1200, true);
  check('left alone, she nags after 15 s and keeps at it', Math.abs(still[0][0] - 15) < 0.2 && still[0][1] === IDLE[0] && nags.length >= 12, `${nags.length} times in 7 minutes`);
  check('no nag comes round again before the rest', new Set(nags.slice(0, IDLE.length).map(([, l]) => l)).size === IDLE.length);
  { // face to face: watch(eyes, still) for some seconds, and what she says
    const c = new Chatter(), run = (seconds, eyes, still = true) => { const said = []; for (let t = 0; t < seconds; t += 0.05) { const was = c.line; c.watch(0.05, eyes, still); c.update(0.05); if (c.line && c.line !== was) said.push([t, c.line.text]); } return said; };
    const lines = STARE.map((l) => l[0]), glance = run(0.6, true), first = run(200, true), off = run(12, false), walk = (run(20, true), run(5, false, false));
    check('looked in the face, she notices after a second and opens with the two best lines', !glance.length && first[0][0] < 0.6 && first[0][1] === lines[0] && first[1][1] === lines[1], `${first.length} lines in 200 s`);
    check('she says every one before repeating, and does not nag meanwhile', new Set(first.slice(0, lines.length).map((l) => l[1])).size === lines.length && first.every((l) => lines.includes(l[1])));
    check('look away after a long stare and she minds, once; walk off and she does not', off.filter((l) => AWAY.some((a) => a[0] === l[1])).length === 1 && !walk.some((l) => AWAY.some((a) => a[0] === l[1])));
  }
  check('while you play she only chats now and then', playing.every(([, l]) => ANYTIME.includes(l)) && playing.every(([t], i) => !i || t - playing[i - 1][0] > 44), `${playing.length} lines in 20 minutes`);
}
// The people about the village
{
  const { Stroll } = await import('../src/resort/people/Stroll.js');
  const { placesIn } = await import('../src/resort/people/People.js');
  const { CAST } = await import('../src/resort/people/cast.js');
  const v = new Village(new THREE.Scene()), places = placesIn(v), kinds = CAST.reduce((n, p) => ({ ...n, [p.kind]: (n[p.kind] ?? 0) + 1 }), {});
  check('fifty or so of them, of every kind', CAST.length >= 48 && Math.min(kinds.staff, kinds.guest, kinds.other) >= 15 && new Set(CAST.map((p) => p.id)).size === CAST.length, JSON.stringify(kinds));
  check('every haunt is somewhere', CAST.every((p) => p.haunts.every((h) => places[h])), CAST.flatMap((p) => p.haunts.filter((h) => !places[h])).join());
  check('no more than three of them in trousers like hers, and ten kinds or more between them', CAST.filter((p) => (p.wear.legs ?? 'cargo') === 'cargo').length <= 3 && new Set(CAST.map((p) => p.wear.legs)).size >= 10, new Set(CAST.map((p) => p.wear.legs)).size);
  let seed = 5; const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647, s = new Stroll(CAST, v.walls, places, [0, 245], random), rover = (p) => !p.who.hidden && !p.who.spot && !p.who.rink && !p.who.towed, seat = v.cosy.seats; Object.assign(s, { spots: v.cosy.spots, seats: seat, rink: v.cosy.rink }); s.settleAll(); let sat = 0;
  check('everybody who has a spot has one that is there, clear of the walls or behind a counter', CAST.every((p) => !p.spot || s.spots[p.spot]) && ['band1', 'band2', 'band3', 'band4', 'pip', 'imp'].every((n) => { const q = { ...s.spots[n] }; pushOut(q, v.walls, 0.3); return Math.hypot(q.x - s.spots[n].x, q.z - s.spots[n].z) < 0.05; }));
  const seen = s.people.map(() => ({ far: 0, been: new Set(), still: 0, worst: 0, chats: 0 })), start = s.people.map((p) => [p.x, p.z]); let deep = 0, close = 9, fast = 0;
  const lily = { x: 0, z: 50, vx: 0, vz: 0 }, secs = 360; let busy = 0;
  for (let i = 0; i < secs * 30; i++) {
    const a = i / 30 / 9; lily.vx = Math.cos(a) * 3; lily.vz = Math.sin(a * 0.7) * 3; lily.x = 12 * Math.sin(a); lily.z = 20 - 25 * Math.cos(a * 0.7);
    const t1 = performance.now(); s.update(1 / 30, i > 5400 ? lily : null); busy += performance.now() - t1;
    s.people.forEach((p, n) => {
      const q = { x: p.x, z: p.z }, o = seen[n]; if (p.sit) sat++; if (rover(p) && !p.sit) { pushOut(q, v.walls, 0.3); deep = Math.max(deep, Math.hypot(q.x - p.x, q.z - p.z)); } fast = Math.max(fast, p.speed);
      o.far = Math.max(o.far, Math.hypot(p.x - start[n][0], p.z - start[n][1])); o.been.add(p.at); if (p.chat) o.chats++;
      o.still = p.way.length && p.wait <= 0 && p.speed < 0.2 ? o.still + 1 / 30 : 0; o.worst = Math.max(o.worst, o.still);
    });
    if (i % 15 === 0) s.people.forEach((p, n) => s.people.slice(n + 1).forEach((q) => { if (rover(p) && rover(q) && !(p.sit && q.sit)) close = Math.min(close, Math.hypot(p.x - q.x, p.z - q.z)); }));
  }
  check('six minutes on, nobody has walked into a wall', deep < 0.05, `${deep.toFixed(3)} m`);
  check('and nobody has seen the old woman, or whoever moves in later on', s.people.filter((p) => p.who.hidden).map((p) => p.who.id).sort().join() === ['barkeeper', 'oldwoman', 'puffington', ...Object.keys(MOVED)].sort().join() && s.people.every((p) => !p.who.hidden || p.z < -9000));
  check('or through anybody else', close > 0.45, `${close.toFixed(2)} m between the nearest two`);
  // every seat goes by the one name, so far enough counts as somewhere else too
  check('everyone has been somewhere else', seen.every((o, n) => !rover(s.people[n]) || (o.far > 12 && (o.been.size >= 2 || o.far > 30))), `${s.people.filter((p, n) => rover(p) && !(seen[n].far > 12 && (seen[n].been.size >= 2 || seen[n].far > 30))).map((p) => `${p.who.id} ${seen[s.people.indexOf(p)].far.toFixed(0)} m ${[...seen[s.people.indexOf(p)].been]}`).join('; ')} least far ${Math.min(...seen.filter((_, n) => rover(s.people[n])).map((o) => o.far)).toFixed(0)} m`);
  check('nobody is stuck for long, and nobody runs riot', seen.every((o) => o.worst < 6) && fast < 4.5, `${Math.max(...seen.map((o) => o.worst)).toFixed(1)} s, ${fast.toFixed(1)} m/s`);
  check('most have stopped for a chat', seen.filter((o) => o.chats > 60).length >= 14, `${seen.filter((o) => o.chats > 60).length} of 24`);
  check('some sit down now and then, but not everybody', sat / secs / 30 > 2 && sat / secs / 30 < 24, `${(sat / secs / 30).toFixed(1)} at a time`); check('the security guards get round', s.people.filter((p) => p.who.route).every((p) => seen[s.people.indexOf(p)].far > 60), s.people.filter((p) => p.who.route).map((p) => seen[s.people.indexOf(p)].far.toFixed(0)).join());
  check('and it costs little', busy / secs / 30 < 1, `${(busy / secs / 30).toFixed(2)} ms a frame`);
  const p = { x: s.people[0].x + 0.1, z: s.people[0].z }; s.bump(p); check('Lily cannot walk through them', Math.hypot(p.x - s.people[0].x, p.z - s.people[0].z) > 0.4);
}

// What they say
{
  const { Stroll } = await import('../src/resort/people/Stroll.js'), { placesIn } = await import('../src/resort/people/People.js'), { CAST } = await import('../src/resort/people/cast.js');
  const { CROWD } = await import('../src/resort/people/crowd.js'), { Talk } = await import('../src/resort/people/Talk.js'), { TALK, HINTS, TRIES, REACT, CHARMER } = await import('../src/resort/people/lines.js');
  const v = new Village(new THREE.Scene()), talks = [...Object.values(TALK).flat(), ...Object.values(HINTS), ...TRIES, ...Object.values(REACT).flat()];
  check('everybody has something to say, and Lily an answer', CAST.every((p) => TALK[p.id]?.length || p.id === CHARMER || CROWD.some((c) => c.id === p.id)) && talks.every((t) => t.every((l, i) => (i % 2 ? Array.isArray(l) && l.length === 2 : typeof l === 'string'))));
  let seed = 9; const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647, world = () => { const s = new Stroll(CAST, v.walls, placesIn(v), [0, 245], random), hers = [], t = new Talk(s, (text) => hers.push(text), random); return { s, t, hers }; };
  { const { s, t, hers } = world(), p = s.people.find((o) => o.who.id === 'tech'), her = { x: p.x + 1.5, z: p.z, vx: 0, vz: 0 }, theirs = new Set(); t.pause = 1e9;
    const them = t.near(her.x, her.z); t.start(p); let held = true; for (let i = 0; i < 900 && t.busy; i++) { t.update(1 / 30, her); s.update(1 / 30, her); if (t.busy) held &&= Math.hypot(p.x - her.x, p.z - her.z) < 2; if (p.saying) theirs.add(p.saying.text); }
    check('E: they stop, face her, and take turns to the end', them && held && hers.length === 2 && theirs.size === 2 && !p.hold, `${theirs.size} theirs, ${hers.length} hers`); }
  { const { s, t, hers } = world(), her = { x: 0, z: 12, vx: 0, vz: 0 }, tried = []; const hints = []; let two = 0, seen = t.hinted; for (let i = 0; i < 30 * 900; i++) { const n = t.tries; t.update(1 / 30, her); s.update(1 / 30, her); if (t.tries > n) tried.push(i / 30); if (t.hinted !== seen) hints.push(seen = t.hinted); two = Math.max(two, s.people.filter((p) => p.hold).length); }
    check('he comes over and tries, once in a while, and gives up in the end', tried.length === TRIES.length && tried.every((x, i) => !i || x - tried[i - 1] > 40), tried.map((x) => x.toFixed(0)).join(' ') + ' s');
    check('one conversation at a time', two === 1, `${hers.length} answers in 15 minutes`);
    check('hints come late, and seldom', hints.every((x, i) => x > 240 && (!i || x - hints[i - 1] > 200)), hints.map((x) => x.toFixed(0)).join(' ') + ' s'); }
  { const { s, t } = world(), p = s.people[3]; t.bumped(p, 3); const oi = p.saying?.text; t.end(); p.saying = null; t.bumped(p, 3); const again = p.saying; const q = s.people[5]; t.random = () => 0; t.landed(q.x, q.z + 0.1, 'Jump'); check('they mind being run into, though not every step of the way', /!$/.test(oi) && !again); check('and have views on jumping', s.people.some((o) => o.saying?.text === 'Show-off.')); t.stop(); check('nothing is left hanging when she goes indoors', s.people.every((o) => !o.saying && !o.hold)); }
  { const { s, t } = world(), p = s.people[4], her = { x: p.x + 4, z: p.z, vx: 0, vz: 0 }; for (const q of s.people) q.hold = false; const saw = t.broke(p.x + 1, p.z); for (let i = 0; i < 60; i++) { t.update(1 / 30, her, false); s.update(1 / 30, her); }
    const off = Math.abs(Math.atan2(Math.sin(p.heading - Math.atan2(her.x - p.x, her.z - p.z)), Math.cos(p.heading - Math.atan2(her.x - p.x, her.z - p.z)))); const mad = saw.every((q) => q.mood === 'cross'); for (let i = 0; i < 30 * 14; i++) s.update(1 / 30, her);
    check('break something and everybody near turns round, furious, for a while', saw.includes(p) && mad && off < 0.5 && saw.every((q) => q.mood !== 'cross'), `${saw.length} saw it`); }
  { const { PROPS } = await import('../src/resort/props.js'), { WRECKED, ABOUT, MINE, RAMPAGE } = await import('../src/resort/people/lines.js'), Y = { x: 0, z: 9 };
    const good = (l) => typeof l[0] === 'string' && l.slice(1).every((h) => Array.isArray(h) && h.length === 2), all = [...Object.values(WRECKED), ...Object.values(MINE).map((m) => m.lines), ...RAMPAGE.map((q) => q[1])];
    check('the lines about broken things are for things and people there are', all.every(good) && Object.entries(ABOUT).every(([k, w]) => PROPS[k] && WRECKED[w]) && Object.entries(MINE).every(([id, m]) => CAST.some((c) => c.id === id) && (m.of ?? []).every((k) => PROPS[k])));
    // one thing at a time, with only these people by
    const by = (...ids) => { const w = world(); w.s.people.forEach((p, i) => { const k = ids.indexOf(p.who.id); p.x = k < 0 ? 500 + i * 9 : 1 + k; p.z = k < 0 ? 500 : 14; }); w.her = { x: 0, z: 10, vx: 0, vz: 9 }; w.run = (sec, ride) => { for (let i = 0; i < sec * 30; i++) { if (ride) w.her.z += 9 / 30; w.t.update(1 / 30, w.her, false); w.s.time += 1 / 30; } }; w.said = (id) => w.s.people.find((p) => p.who.id === id).saying?.text; return w; };
    { const w = by('dad', 'kid'); w.t.broke(0, 12, 'snowman', Y); const gerald = w.said('kid') === MINE.kid.lines[0]; w.run(3.5, true); check('smash the snowman and the kid is the one who says so, and she hears it as she rides off', gerald && w.hers[0] === MINE.kid.lines[1][0], `${w.her.z.toFixed(0)} m on`); }
    { const w = by('dad'), got = []; for (const k of Object.keys(ABOUT)) { w.t.stop(); w.t.used.clear(); w.t.last = -1e9; w.t.broke(0, 12, k, Y); got.push(w.said('dad') === WRECKED[ABOUT[k]][0]); } check('everybody else says what fits the thing', got.every(Boolean)); }
    { const w = by('grandpa', 'dad'), got = new Set(); for (let i = 0; i < 30; i++) { w.t.stop(); w.t.used.clear(); w.t.last = -1e9; w.t.broke(0, 12, 'cone', Y); got.add(w.said('grandpa')); } check('he never claims to have built a traffic cone', !got.has(MINE.grandpa.lines[0])); }
    { const w = by('teal'); w.t.broke(0, 12, 'bench', Y); check('one of them does not mind', w.said('teal') === MINE.teal.lines[0] && !(w.s.people.find((p) => p.who.id === 'teal').cross > w.s.time)); }
    { const w = by('dad', 'mint', 'racer'), got = []; for (let i = 0; i < 10; i++) { w.t.broke(0, 12, 'cone', Y); for (const [n, l] of RAMPAGE) if (w.t.now?.lines === l && !got.includes(n)) got.push(n); w.run(2); } check('three, six and ten in a row', got.join() === '3,6,10'); w.run(12); w.t.broke(0, 12, 'cone', Y); check('and it is forgotten after a pause', w.t.wrecked === 1); }
    { const w = by('dad'); w.t.broke(0, 12, 'bench', Y); const first = w.t.now.lines === WRECKED.bench; w.t.stop(); w.run(20); w.t.broke(0, 12, 'bench', Y); check('nobody repeats a line at once', first && w.t.now?.lines !== WRECKED.bench); }
  }
}

// The closet
{
  const { TABS, USUAL, SAYS, tidyLook, anyLook, colorOf } = await import('../src/wardrobe/styles.js'), { POSES } = await import('../src/wardrobe/poses.js'), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  check('a look that cannot be read is her usual one', same(tidyLook(null), tidyLook(USUAL)) && tidyLook({ hat: 'traffic cone', jacket: 'cherry' }).hat === 'none' && tidyLook({ jacket: 'cherry' }).jacket === 'cherry');
  check('whatever "surprise me" picks can be worn and saved', Array.from({ length: 50 }, () => anyLook()).every((l) => same(tidyLook(JSON.parse(JSON.stringify(l))), l)));
  check('a surprise never gives the hidden costume away', Array.from({ length: 80 }, () => anyLook()).every((l) => l.costume === 'none') && tidyLook({ costume: 'magik' }).costume === 'magik');
  check('her usual is black, and she has a word for every tab', colorOf('jacket', USUAL) === null && colorOf('pants', USUAL) === null && TABS.every((t) => t.poses ? POSES.every((p) => p.say?.length) : SAYS[t.name].length > 1));
}

// Jumping on foot
{
  const { registerHooks } = await import('node:module'); // models, pictures and styles are the bundler's business
  registerHooks({ resolve: (name, at, next) => (/\?|\.(png|css|glb)$/.test(name) ? { url: 'data:text/javascript,export default ""', shortCircuit: true } : next(name, at)) });
  const { Walker } = await import('../src/resort/Walker.js');
  {
    const hop = (v, ground = () => 0, fps = 60) => { const w = Object.create(Walker.prototype); Object.assign(w, { position: new THREE.Vector3(), velocity: new THREE.Vector3(0, 0, v), heading: 0, phase: 0.3, top: 9, lean: 0, pitch: 0, asked: 0, landed: 9, air: null, walls: { boxes: [], circles: [] } }); w.jump(); let t = 0, top = 0, hard = 0, name; do { w.move(1 / fps, { x: 0, z: v ? 1 : 0 }, v > 3); hard = w.stand(1 / fps, ground(w.position.z)); name ??= w.air?.name; top = Math.max(top, w.position.y); t += 1 / fps; } while (w.air && t < 5); return { t, top, hard, name, z: w.position.z, y: w.position.y, v: w.velocity.z }; };
    const a = hop(0), b = hop(9), c = hop(9, (z) => -0.3 * z), d = hop(0, () => 0, 20);
    check('Space: up off both feet and down again', a.name === 'Jump' && a.top > 0.7 && a.top < 1 && a.t > 0.6 && a.t < 0.85 && a.y === 0, `${a.top.toFixed(2)} m, ${a.t.toFixed(2)} s`);
    check('at a run it is a bound, and she keeps her pace', b.name === 'Bound' && b.z > 5.5 && b.v > 8.5, `${b.z.toFixed(1)} m long, lands at ${b.v.toFixed(1)} m/s`);
    check('downhill she comes down on the slope, later', c.t > b.t && Math.abs(c.y + 0.3 * c.z) < 0.01, `${c.t.toFixed(2)} s`);
    check('as high on a slow computer', Math.abs(d.top - a.top) < 0.06, `${d.top.toFixed(2)} m`);
    const w = Object.assign(Object.create(Walker.prototype), { position: new THREE.Vector3(0, 0, 16), velocity: new THREE.Vector3(0, 0, 2) }); w.held(0, 0, 1 / 60); check('put out of a wall sixteen metres deep, she is no faster for it', Math.abs(w.velocity.length() - 2) < 1e-6, `${w.velocity.length().toFixed(1)} m/s`);
    w.velocity.set(0, 0, 3); w.position.set(0, 0, 0); w.held(0, 0, 1 / 60); check('and walking into one she stands', w.velocity.length() === 0);
  }
}
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
