// How fast she gets, and what happens to the trees then. Run: npm run test:smash
import * as THREE from 'three';
import { RUNS } from '../src/resort/runs.js';
import { Smash, BREAKS, STILL, keeps } from '../src/sim/Smash.js';
import { Rider } from '../src/sim/Rider.js';
import { world, go } from './ride.stub.js';

let failed = 0; const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; }, kmh = (v) => Math.round(v * 3.6);
/** Straight at the thing `t` (of a run's list), from 12 m up the hill, `aside` m off its middle. */
const hills = new Map(), hill = (g) => { let h = hills.get(g); if (!h) { const w = world(g); hills.set(g, h = { w, r: new Rider(w.physics) }); } return h; };
function at(g, pick, v, { aside = 0, calm = 0, secs = 1.1, turned = 0 } = {}) {
  const { w, r } = hill(g), hit = [], sm = new Smash((t, n) => hit.push([t.kind, n])), t = w.physics.obs.list.find(pick), s = w.slope.distanceAlong(t) - 12, p = w.bumps.point(t.x + aside, s).addScaledVector(w.slope.normal, 0.05);
  w.physics.obs.list.forEach((o) => { o.solid.setEnabled(o === t); o.down = o !== t; }); r.calm = calm;
  r.teleport(p, w.slope.rotation.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turned))); r.body.setLinvel(w.slope.downhill.clone().multiplyScalar(v), true); r.updateState();
  let least = v; for (let i = 0; i < secs * 120; i++) { sm.step(1 / 120, r, w.physics.obs.list); w.physics.step(); r.updateState(); least = Math.min(least, r.state.speed); } return { least, hit, up: r.state.up.y, sm, t };
}
const tree = (t) => t.kind === 'tree' && t.size > 0.9 && t.thing.s > 60, rock = (t) => t.kind === 'rock' && t.size > 0.8 && t.thing.s > 60, [green, , black, harold] = RUNS;
{ const slow = at(green, tree, 28), fast = at(green, tree, 36), quick = at(green, tree, 54);
  check('at 100 a tree stops her', !slow.hit.length && slow.least < 10, `${kmh(slow.least)} km/h left`); check('at 130 she is through, and slower', fast.hit.length === 1 && fast.least < 34 && fast.least > 36 * 0.75, `${kmh(fast.least)} km/h left`);
  check('at 195 as well', quick.hit.length === 1 && quick.least > 38 && quick.least < 50, `${kmh(quick.least)} km/h left`); check('upright', fast.up > 0.8 && quick.up > 0.8);
  check('mended, it stands and is solid again', quick.t.down && !quick.t.solid.isEnabled() && quick.sm.mend().length === 1 && !quick.t.down && quick.t.solid.isEnabled()); }
{ const r = at(black, rock, 45), first = at(green, tree, 45, { calm: 9 }); check('a rock too', r.hit[0]?.[0] === 'rock' && r.least > 28, `${kmh(r.least)} km/h left`); check('not on the first slope', !first.hit.length); }
{ let stopped = 0, brushed = 0; const bad = []; for (const v of [36, 54]) for (const turned of [0, 0.9]) for (let a = -1.2; a <= 1.21; a += 0.15) { const o = at(green, tree, v, { aside: a, turned, secs: 0.5 }); if (o.least < v * 0.7) { stopped++; bad.push([v, turned, a.toFixed(2), kmh(o.least)].join()); } brushed += o.hit.length; }
  check('nor is she stopped by the side of one, or with her board across', !stopped, `${brushed} of 68 down ${bad.join(' ')}`); const by = at(green, tree, 45, { aside: 1.1 }); check('past it is past it', !by.hit.length); }
{ const s = new Smash(), list = [1, 2, 3].map((i) => ({ kind: 'tree', x: 0, y: 0, z: i * 6, r: 0.2, tall: 3, size: 1 })), v = new THREE.Vector3(0, 0, 35), st = { velocity: v, position: new THREE.Vector3(), lead: new THREE.Vector3(0, 0, 1), right: new THREE.Vector3(1, 0, 0), up: new THREE.Vector3(0, 1, 0), mass: 74, get speed() { return v.length(); } }, ns = []; s.on = (t, n) => ns.push(n);
  const r = { state: st, calm: 0, applyImpulse: (i) => { v.z += i.z / 74; } }; for (let t = 0; t < 1; t += 1 / 120) { s.step(1 / 120, r, list); st.position.addScaledVector(v, 1 / 120); }
  check('one behind the other: under 120 she still gets through those', ns.join() === '1,2,3' && v.z < BREAKS && v.z > STILL, `${kmh(35)} to ${kmh(v.z)}`); for (let t = 0; t < 1.5; t += 1 / 120) s.step(1 / 120, r, []); check('and then no more', !s.ready(v.z)); check('the bigger the dearer', keeps({ kind: 'tree', size: 2 }) < keeps({ kind: 'tree', size: 0.8 })); }
{ for (const g of [green, black, harold]) { let n = 0; const o = go(g, 0.1, { fast: 99, v: 7, smash: new Smash(() => n++) }), top = Math.max(...o.path.map((p) => p[3])); check(`${g.name}: getting on for 200, W held, and down in one piece`, top > (g === black ? 42 : 48) && top < 57 && o.stop < 1 && o.t > 14, `${kmh(top)} km/h, ${o.t.toFixed(1)} s, ${n} smashed`); }
  const w = world(green), r = new Rider(w.physics); r.resetOnSlope(w.slope, 0, 60, 3); r.body.setLinvel(w.slope.downhill.clone().multiplyScalar(80), true); for (let i = 0; i < 240; i++) w.physics.step(); r.updateState(); check('nothing makes her much faster', r.state.speed < 59, kmh(r.state.speed)); }
console.log(failed ? `\n${failed} failed` : '\nall passed'); process.exit(failed ? 1 : 0);
