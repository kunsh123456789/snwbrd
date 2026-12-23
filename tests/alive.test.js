// Things on the hill that take notice of her, and the lift she can run into.
import * as THREE from 'three';
import { initPhysics, PhysicsWorld, RAPIER } from '../src/physics/PhysicsWorld.js';
import { HeroAir } from '../src/render/HeroAir.js';
import { LiftBodies } from '../src/resort/LiftBodies.js';
import { Lift } from '../src/resort/Lift.js';
import { Gondola } from '../src/resort/Gondola.js';
import { pushOut } from '../src/resort/walls.js';
let bad = 0; const check = (name, ok, more = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${more ? ' - ' + more : ''}`); if (!ok) bad++; };
await initPhysics();
const dt = 1 / 60;
{ // the big jumps
  const fly = (secs) => { const h = new HeroAir(); let top = 0, last = 0, said = null; for (let t = 0; t < secs + 0.5; t += dt) { const left = secs - t, r = h.update(dt, { up: left > 0, left: () => left, z: t * 20, high: 5 }); if (left > 0) { top = Math.max(top, h.mix); last = h.mix; } if (r && r !== 'off') said = r; } return { top, last, said, end: h.mix }; };
  const small = fly(1), big = fly(2.6);
  check('a small jump leaves the camera alone', small.top < 0.02, small.top.toFixed(2));
  check('a big one takes it wide', big.top > 0.6, big.top.toFixed(2));
  check('and it is back before she lands', big.last < 0.25, big.last.toFixed(2));
  check('it knows how far she flew', big.said && Math.abs(big.said.long - 52) < 4, JSON.stringify(big.said));
}
const make = (on) => { const physics = new PhysicsWorld(), scene = new THREE.Scene(), lift = new Lift(scene), gondola = new Gondola(scene); return { physics, lift, gondola, ropes: new LiftBodies(physics, [lift, gondola], on) }; };
{ // on the board: a ball stands in for her
  for (const which of ['lift', 'gondola']) {
    const hits = [], { physics, ropes, ...l } = make((...a) => hits.push(a)), rope = l[which]; physics.world.gravity = { x: 0, y: 0, z: 0 };
    const throwAt = (x, y, z, vx, vz) => { const b = physics.world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y, z).setLinvel(vx, 0, vz).setCcdEnabled(true)); physics.world.createCollider(RAPIER.ColliderDesc.ball(0.35), b); return b; };
    const tz = rope.towers[5], ty = rope.solid.fixed[5].y - 3, b = throwAt(rope.x, ty, tz - 8, 0, 20); for (let i = 0; i < 60; i++) { ropes.step(physics.dt, { x: 0, y: 0, z: 400 }, { x: 0, y: 0, z: 0 }); physics.step(); }
    check(`${which}: a tower stops her`, b.translation().z < tz, `${(b.translation().z - tz).toFixed(2)} m`); physics.world.removeRigidBody(b);
    ropes.caught(); // straight at the one nearest the middle of the line, while it moves
    let i = 0, best = 1e9; const o = new THREE.Object3D(); for (let k = 0; k < rope.count; k++) { const d = Math.abs(rope.at(rope.along(k), o).position.z - 400); if (d < best) { best = d; i = k; } }
    rope.at(rope.along(i), o); const face = Math.cos(o.rotation.y), T = 0.4, seat = o.position.y - (which === 'lift' ? 2.2 : 3.05), z = o.position.z + face * rope.pace * T, c = throwAt(o.position.x - 14 * T, seat, z, 14, 0);
    let through = false; for (let n = 0; n < 90; n++) { const p = c.translation(); ropes.step(physics.dt, { x: p.x, y: p.y - 0.95, z: p.z }, c.linvel()); physics.step(); if (n === 60) through = c.translation().x > o.position.x + 0.5; }
    check(`${which}: what hangs on it is solid`, !through && hits.length > 0, `${hits.length} hits, she ends ${(c.translation().x - o.position.x).toFixed(1)} m from the rope`);
    check(`${which}: and it says what hit her`, hits[0]?.[0] === (which === 'lift' ? 'chair' : 'cabin'), hits[0]?.join(' '));
    const s = [...rope.swings.all.values()][0]; let most = 0; for (let n = 0; n < 1500; n++) { rope.swings.update(dt); for (const q of rope.swings.all.values()) most = Math.max(most, Math.hypot(q.to, q.side)); }
    check(`${which}: it swings and hangs still again`, !!s && most > 0.08 && rope.swings.all.size === 0, `${(most * 57.3).toFixed(0)} degrees`);
  }
}
{ // on foot: she stands under the rope by the lower station, where the seats are low
  const hits = [], { ropes, lift } = make((...a) => hits.push(a)), w = { position: new THREE.Vector3(), velocity: new THREE.Vector3(), air: null, busy: false, seated: false }, o = new THREE.Object3D(), walls = { boxes: ropes.boxes, circles: [] };
  lift.at(5, o); w.position.set(o.position.x, o.position.y - 3.7, o.position.z); let deep = 0;
  for (let t = 0; t < 8; t += dt) { lift.update(dt); ropes.walk(dt, w); w.position.addScaledVector(w.velocity, dt); w.velocity.multiplyScalar(0.9); pushOut(w.position, walls, 0.34); w.air = null; for (const b of ropes.boxes) if (!b.prop.down) deep = Math.max(deep, Math.min(b.hw - Math.abs(w.position.x - b.x), b.hd - Math.abs(w.position.z - b.z))); }
  check('a chair shoves her aside on foot', hits.length > 0 && hits[0][2] === true, `${hits.length} hits`);
  check('and does not go through her', deep < 0.05, `deepest ${(deep * 100).toFixed(0)} cm`);
  const n = hits.length; w.seated = true; for (let t = 0; t < 8; t += dt) { lift.update(dt); ropes.walk(dt, w); }
  check('sitting in one, she is left alone', hits.length === n && ropes.boxes.every((b) => b.prop.down));
}
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
