// The top of the mountain: eight gates, a rope between them, and the lift she comes up by. Run: npm run test:summit
import * as THREE from 'three';
const pen = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 100 }) : /^create.*Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => pen, width: 1, height: 1 }) };
const { initPhysics, PhysicsWorld } = await import('../src/physics/PhysicsWorld.js');
const { Summit } = await import('../src/resort/Summit.js');
const { Lift, aside, sunk } = await import('../src/resort/Lift.js');
const { GATES, gateOf, through, nearest, onTop, outlook, pathOf, PEAK, TOWN } = await import('../src/resort/trails.js');
const { RUNS, hillside } = await import('../src/resort/runs.js');
const { pushOut } = await import('../src/resort/walls.js');
const { ground } = await import('../src/wild/land.js');
let bad = 0; const check = (name, ok, more = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${more}`); if (!ok) bad++; };
await initPhysics(); const scene = new THREE.Scene(), top = new Summit(scene, new PhysicsWorld()), R = 0.34, W = top.walls;
const lift = new Lift(scene); for (const f of lift.solid.fixed) if (f.z < 40) (f.r ? W.circles : W.boxes).push(f.r ? { x: f.x, z: f.z, r: f.r } : { x: f.x, z: f.z, hw: f.half[0], hd: f.half[2], rot: 0 });

check('every run has a gate, and every gate its own place', GATES.length === RUNS.length && GATES.every((a) => onTop(a.x, a.z) && GATES.every((b) => a === b || Math.hypot(a.x - b.x, a.z - b.z) > 14)));
{ // flood it from where she steps off the chair
  const C = 0.2, key = (i, j) => i * 10000 + j, free = (x, z) => { const p = { x, z }; pushOut(p, W, R); return Math.hypot(p.x - x, p.z - z) < 1e-6; }, at = [215, -50], seen = new Set([key(...at)]), todo = [at], gone = new Set(); let lost = null;
  check('there is room where she steps off', free(43, -10));
  while (todo.length) { const [i, j] = todo.pop(), g = through(i * C, j * C); if (g) { gone.add(g.run.id); continue; } if (Math.hypot(i * C, j * C + 50) > 54 && !(j * C > -34)) lost ??= [i * C, j * C]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + a, j + b); if (!seen.has(k) && free((i + a) * C, (j + b) * C)) { seen.add(k); todo.push([i + a, j + b]); } } }
  check('from there she can walk out by all eight', gone.size === 8, [...gone].join(' ')); check('and by nothing else', !lost, lost ? lost.map((n) => n.toFixed(1)).join() : '');
  const by = ([x, z], r) => { for (let a = -r; a <= r; a += C) for (let b = -r; b <= r; b += C) if (Math.hypot(a, b) < r && seen.has(key(Math.round((x + a) / C), Math.round((z + b) / C)))) return true; return false; };
  check('she can get to the map', by(top.mapAt, 1.6)); check('and to the chair down', by([50.5, -2.6], 1.2));
}
check('in the middle she is not out by any gate', !through(0, -50) && GATES.every((g) => !through(g.x - g.dx * 2, g.z - g.dz * 2) && through(g.x + g.dx * 2, g.z + g.dz * 2) === g && nearest(g.x, g.z) === g));
{ let step = 0, tilt = 0; for (let x = -45; x <= 45; x += 5) { step = Math.max(step, Math.abs(hillside(0) - ground(x, 0))); for (let z = -100; z < -14; z += 4) tilt = Math.max(tilt, Math.abs(ground(x, z) - ground(x, z - 1))); }
  check('the snow goes on from the top to the hill', step < 0.15, `${step.toFixed(2)} m`); check('and it is level enough to walk about', tilt < 0.4, `${tilt.toFixed(2)} m in one`); }
{ // the line bends away where another run is ridden
  const o = new THREE.Object3D(), end = lift.at(0, o).position.clone(), was = []; for (let s = 0; s < 1600; s += 40) was.push(lift.at(s, o).position.clone());
  lift.lean(130); let near = 1e9, jump = 0, last = null; for (let s = 0; s < 1600; s += 2) { const p = lift.at(s, o).position; if (p.z < 300) near = Math.min(near, Math.abs(p.x)); if (last) jump = Math.max(jump, p.distanceTo(last)); last = p.clone(); }
  check('a lift that belongs to another side stays well away from the run', near > 150, `${near.toFixed(0)} m`); check('and its chairs move evenly', jump < 3.5, `${jump.toFixed(2)} m in two`); check('it still comes down at the village', aside(130, 760) === 0 && sunk(130, 760) === 0);
  lift.lean(0); check('and it comes back as it was', was.every((p, i) => lift.at(i * 40, o).position.distanceTo(p) < 1e-6) && lift.at(0, o).position.distanceTo(end) < 1e-6);
}
check('each run looks out on its own peaks at first, and on the same village at last', new Set(RUNS.map((r) => outlook(r.id, 0).toFixed(3))).size === 8 && RUNS.every((r) => outlook(r.id, 0.75) === 0) && outlook('green', 0) === 0 && outlook('nowhere', 0.2) === 0);
check('on the map every way goes from the top to the village', RUNS.every((r) => { const p = pathOf(r), a = p[0], b = p.at(-1); return Math.hypot(a[0] - PEAK[0], a[1] - PEAK[1]) < 0.09 && Math.hypot(b[0] - TOWN[0], b[1] - TOWN[1]) < 0.05 && p.every(([x, y]) => x > 0.02 && x < 0.98 && y > 0.05 && y < 0.98); }));
for (const id of ['blue', 'green']) { top.frame(id); check(`riding ${id}: ${id === 'green' ? 'the whole summit' : 'only its own gate'} stands behind her`, top.home.visible === (id === 'green')); }
console.log(bad ? `${bad} FAILED` : 'All passed'); process.exit(bad ? 1 : 0);
