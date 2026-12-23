// The camera behind her: node tests/camera.test.js
import { aimOf, rushOf } from '../src/render/speed.js';
import * as THREE from 'three';
import { CameraRig } from '../src/render/CameraRig.js';
import { Operator } from '../src/render/Operator.js';

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const V = THREE.Vector3;
/** Her going straight down +z at `v`, on flat ground at height 0. */
function ride(v = 15, trunks = []) {
  const state = { velocity: new V(0, 0, v), groundNormal: new V(0, 1, 0), forward: new V(0, 0, 1), lead: new V(0, 0, 1), speed: v, grounded: true, lean: 0, snow: { name: 'packed' } };
  const view = { rider: { state }, group: new THREE.Object3D() }, camera = new THREE.PerspectiveCamera(55, 1.8, 0.1, 500), cam = new CameraRig(camera, view, (p) => p.y);
  cam.trunks = trunks.length ? () => trunks : null; cam.snap();
  return { state, view, camera, cam, go(secs, dt = 1 / 60, each) { for (let t = 0; t < secs; t += dt) { view.group.position.addScaledVector(state.velocity, dt); cam.update(dt); each?.(dt); } } };
}
const swing = (dt, secs, use) => { const c = new THREE.PerspectiveCamera(), h = new Operator(c); let most = 0, turn = 0; use?.(h); for (let t = 0; t < secs; t += dt) { c.position.set(0, 0, 0); c.quaternion.identity(); h.update(dt, h.how); most = Math.max(most, c.position.length()); turn = Math.max(turn, 2 * Math.acos(Math.min(1, c.quaternion.w))); } return { h, c, most, turn }; };

{ const a = swing(1 / 60, 60, (h) => { h.how = { speed: 26, snowing: 1 }; }); check('the hand is never still and never wild', a.turn > 0.003 && a.turn < 0.02, `most ${(a.turn * 57.3).toFixed(2)} degrees`); check('it does not wander off', a.most < 0.001); }
{ const a = swing(1 / 60, 5, (h) => { h.how = { speed: 26, snowing: 1 }; h.steady = true; h.land(12, 1); }); check('steady is quite steady', a.most === 0 && a.turn === 0 && a.h.wet === 0); }
{ const low = (dt) => { const c = new THREE.PerspectiveCamera(), h = new Operator(c); h.land(9); let m = 0, end = 0; for (let t = 0; t < 1.5; t += dt) { h.update(dt); m = Math.min(m, h.dip); end = h.dip; } return [m, end]; }, a = low(1 / 144), b = low(1 / 24);
  check('a hard landing goes to the knees', a[0] < -0.05 && a[0] > -0.3, `${a[0].toFixed(3)} m`); check('and is over soon', Math.abs(a[1]) < 0.003); check('the same on a slow computer', Math.abs(a[0] - b[0]) < 0.03, `${b[0].toFixed(3)} m`); }
{ const h = new Operator(new THREE.PerspectiveCamera()), s = { velocity: new V(0, -8, 12), groundNormal: new V(0, 1, 0), grounded: false, snow: { name: 'powder' } };
  for (let i = 0; i < 30; i++) { h.follow(s); h.update(1 / 60); } s.velocity.y = 0; s.grounded = true; h.follow(s); check('it feels her land', h.fall < -1 && h.wet > 0.3, `wet ${h.wet.toFixed(2)}`);
  const was = h.fall; h.follow(s); check('only once', h.fall === was); for (let i = 0; i < 60 * 40; i++) h.update(1 / 60); check('the glass dries', h.wet < 0.01); for (let i = 0; i < 60 * 40; i++) h.update(1 / 60, { speed: 20, snowing: 1 }); check('and does not in a snowstorm', h.wet > 0.4 && h.wet < 0.7, h.wet.toFixed(2)); }
{ const r = ride(18), p = r.camera.position; r.go(3); const d = p.distanceTo(r.view.group.position); check('it keeps up with her', d > 5 && d < 11, `${d.toFixed(1)} m`); check('straight behind', Math.abs(p.x) < 0.01); }
for (const x of [0.3, -0.3, 1.4]) { // a tree she has just gone past, and it has to get round
  const t = { x, z: 60, r: 1.3 }, r = ride(16, [t]); let near = 9, jump = 0, last = null;
  r.go(6, 1 / 60, () => { const c = r.camera.position; near = Math.min(near, Math.hypot(c.x - x, c.z - t.z)); if (last) jump = Math.max(jump, Math.abs(c.x - last.x)); last = c.clone(); });
  check(`it goes round a tree at ${x}`, near > 0.95, `${near.toFixed(2)} m off`); check('smoothly', jump < 0.3, `${jump.toFixed(2)} m in a frame`); check('and comes back', Math.abs(r.camera.position.x) < 0.1);
}
{ const r = ride(18); r.go(2); const dir = () => r.camera.getWorldDirection(new V()).y, flat = dir(); r.state.grounded = false; r.view.group.position.y = 5; r.go(1.5); check('in the air it looks down to the landing', dir() < flat - 0.1, `${flat.toFixed(2)} then ${dir().toFixed(2)}`); r.state.grounded = true; r.view.group.position.y = 0; r.go(3); check('and up again after', Math.abs(dir() - flat) < 0.02); }
{ // how fast it looks: nothing at a stroll, more all the way up to top speed
  const at = [30, 40, 55, 70, 85, 97].map((k) => rushOf(k / 3.6)); check('slow riding looks calm', at[0] === 0 && at[1] === 0); check('faster always looks faster', at.every((x, i) => i < 2 || x > at[i - 1] + 0.05), at.map((x) => x.toFixed(2)).join(' ')); check('a push shows at once', rushOf(10, 0.8) > 0.3); check('never more than all of it', rushOf(60, 2, 1) === 1);
  const c = new THREE.PerspectiveCamera(60, 1.6); c.updateMatrixWorld(); const a = new THREE.Vector2(), aim = (x, y, z) => aimOf(c, new V(x, y, z), a);
  check('the lines come from where she is going', Math.abs(aim(0, 0, -20).x - 0.5) < 1e-6 && aim(3, 0, -20).x > 0.55 && aim(-3, 0, -20).x < 0.45); check('never from off the screen', aim(30, 0, -20).x <= 0.64); check('seen from the front, from the middle', aim(3, 0, 20).x === 0.5);
}
console.log(failed ? `${failed} FAILED` : 'all passed'); process.exit(failed ? 1 : 0);
