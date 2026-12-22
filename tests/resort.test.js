// The resort: walls that hold, a way to everything, and a lift that goes where it should. Run: npm run test:resort
import * as THREE from 'three';

// The village paints its signs on canvases; here nobody looks at them.
const pen = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 100 }) : k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => pen, width: 1, height: 1 }) };

const { Village } = await import('../src/resort/Village.js');
const { Lift, LIFT_LENGTH } = await import('../src/resort/Lift.js');
const { pushOut } = await import('../src/resort/walls.js');
const { TERRACE } = await import('../src/resort/runs.js');

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const R = 0.34, v = new Village(new THREE.Scene()), W = v.walls;

{ // flood the village from the entrance, a quarter of a metre at a time
  const C = 0.25, key = (i, j) => i * 10000 + j, blocked = (x, z) => { const p = { x, z }; pushOut(p, W, R); return Math.hypot(p.x - x, p.z - z) > 1e-6; };
  const seen = new Set([key(0, 246)]), todo = [[0, 246]];
  while (todo.length) { const [i, j] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = i + a, q = j + b, k = key(p, q); if (!seen.has(k) && !blocked(p * C, q * C)) { seen.add(k); todo.push([p, q]); } } }
  const reach = ([x, z], r) => { for (let i = Math.floor((x - r) / C); i <= (x + r) / C; i++) for (let j = Math.floor((z - r) / C); j <= (z + r) / C; j++) if (seen.has(key(i, j)) && Math.hypot(i * C - x, j * C - z) < r) return true; return false; };
  for (const [name, at, r] of [['the lab door', v.labDoor, 1], ['the chairlift', v.liftSpot, 1], ['the piste map', [19.8, -19.6], 1], ['the boundary gate', v.gate, 1.5], ['the finish', [0, -61], 0.5]]) check(`on foot from the entrance to ${name}`, reach(at, r), at.map((n) => n.toFixed(1)).join(', '));
}
{ // walk at everything, hard, from everywhere: never end up inside anything
  let rand = 11, worst = 0; const rnd = () => (rand = (rand * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 3000; n++) {
    const p = { x: -60 + 120 * rnd(), z: -60 + 120 * rnd() }, a = rnd() * 6.3;
    for (let i = 0; i < 120; i++) { p.x += Math.cos(a) * 0.1; p.z += Math.sin(a) * 0.1; pushOut(p, W, R); }
    for (const b of W.boxes) { const c = Math.cos(b.rot), s = Math.sin(b.rot), dx = p.x - b.x, dz = p.z - b.z; worst = Math.max(worst, Math.min(b.hw - Math.abs(dx * c - dz * s), b.hd - Math.abs(dx * s + dz * c))); }
    for (const c of W.circles) worst = Math.max(worst, c.r - Math.hypot(p.x - c.x, p.z - c.z));
  }
  check('she never walks into a wall, tree or post', worst < 0.05, `deepest ${Math.max(0, worst * 100).toFixed(1)} cm`);
}
{ // the lift
  const l = new Lift(new THREE.Scene()), o = new THREE.Object3D(), last = new THREE.Vector3();
  let jump = 0, low = 99;
  for (let d = 0; d <= 2 * LIFT_LENGTH + 30; d += 0.5) { l.at(d, o); if (d) jump = Math.max(jump, o.position.distanceTo(last)); last.copy(o.position); low = Math.min(low, o.position.y - 2.7 - Math.max(-0.32492 * o.position.z, TERRACE.y)); }
  check('the chairs go round without a jump', jump < 1, `biggest step ${jump.toFixed(2)} m per half metre`);
  check('the seats stay clear of the snow', low > 0.2, `lowest ${low.toFixed(2)} m`);
  const i = l.line(120); check('a chair can be brought to a place on the rope', Math.abs(l.along(i) - 120) < 1e-6, l.along(i).toFixed(2));
}
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
