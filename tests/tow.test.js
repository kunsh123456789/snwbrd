// The human tow rope: he hangs on behind her, swings out, bounces off trees, and never gets under her feet. Run: npm run test:tow
import * as THREE from 'three';
globalThis.document ??= { createElement: () => ({ style: {}, getContext: () => null, width: 0, height: 0 }) };
const { Tow } = await import('../src/story/Tow.js');
let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const n = new THREE.Vector3(0, Math.cos(0.3), Math.sin(0.3)), down = new THREE.Vector3(0, -Math.sin(0.3), Math.cos(0.3)), V = (x, y, z) => new THREE.Vector3(x, y, z), above = (p) => p.dot(n), dt = 1 / 120;
/** `path(t)`: { across, v }. */
const ride = (secs, path, things = [], through = () => 1) => {
  const seen = [], tow = new Tow(new THREE.Scene(), (w) => seen.push(w)), her = V(0, 0, 0), v = down.clone().multiplyScalar(15); tow.grab(her, v); let near = 99, far = 0, low = 99, side = 0, tilt = 9; const cam = new THREE.PerspectiveCamera(60, 1.6, 0.1, 100);
  for (let t = 0; t < secs; t += dt) {
    const { x = 0, lift = 0, speed = 15 } = path(t); v.copy(down).multiplyScalar(speed); her.addScaledVector(v, dt); her.x = x; const at = her.clone().addScaledVector(n, lift); tow.step(dt, at, { above, normal: n, things, through });
    if (t < 1) continue; const d = tow.p.distanceTo(at); near = Math.min(near, d); far = Math.max(far, d); low = Math.min(low, above(tow.p)); side = Math.max(side, Math.abs(tow.p.x - x)); tow.see(dt, cam, at, true, above); const see = cam.getWorldDirection(V(0, 0, 0)); tilt = Math.min(tilt, see.angleTo(V(0, 1, 0)));
  }
  return { tow, seen, near, far, low, side, tilt, cam, her };
};
const straight = ride(6, () => ({})); check('at the end of the rope', straight.near > 4 && straight.far < 6.1, `${straight.near.toFixed(1)} to ${straight.far.toFixed(1)} m`); check('his eyes stay well above the snow', straight.low > 0.9 && above(straight.cam.position) > 0.8, straight.low.toFixed(2)); check('he looks ahead at her back, not up at her', straight.tilt > 1.35, `${(90 - straight.tilt * 57.3).toFixed(0)} degrees up`);
const turns = ride(8, (t) => ({ x: 5 * Math.sin(t * 1.6) })); check('in her turns he swings out', turns.side > 1.5 && turns.far < 6.2, `${turns.side.toFixed(1)} m`);
const stop = ride(5, (t) => ({ speed: t < 2 ? 15 : 0.1 })); check('when she stops he does not slide into her', stop.near > 2.2, `${stop.near.toFixed(1)} m`);
const hop = ride(5, (t) => ({ lift: t > 2 && t < 3.2 ? 9 * (t - 2) * (3.2 - t) : 0 })); check('where she jumps he comes down with a bump, and not into the snow', hop.low > 0.9);
const tree = ride(4, () => ({}), [{ x: 0.2, z: 36, r: 0.4 }, { x: 0.2, z: 50, r: 0.4 }]); check('off a tree', tree.seen.includes('tree') && tree.far < 6.5); let met = 0; ride(3, () => ({}), [], () => { met++; return 0.9; }); check('through snowmen', met > 100);
{ const { tow, cam, her } = straight; check('his hands are on the handle', tow.hands.both.every((h) => { tow.draw(cam, her); const d = h.palm.position.clone().sub(tow.bar.position.clone().sub(cam.position).applyQuaternion(cam.quaternion.clone().invert())); return Math.abs(Math.abs(d.x) - 0.13) < 0.01 && Math.abs(d.y - 0.05) < 0.02; })); tow.let(); for (let i = 0; i < 60; i++) tow.see(0.02, cam, her, true, above); check('let go, and the camera is back', tow.mix === 0 && !tow.stuff.visible); }
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
