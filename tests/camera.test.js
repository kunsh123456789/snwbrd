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
// From in front, on a long combo
{ const { FrontShot, LONG, REST } = await import('../src/render/FrontShot.js');
  const items = (n, bonus = 0) => ({ items: [...Array(n).fill({ bonus: false }), ...Array(bonus).fill({ bonus: true })] });
  /** One jump of `air` s with that combo: how long it is in front, and how much of it is left as she lands. */
  const jump = (f, combo, air, { r = ride(18), spin = 0, dt = 1 / 60, ok = true } = {}) => { let secs = 0, turn = 0, was = null, near = 99; r.state.grounded = false; r.view.group.position.y = 3;
    for (let t = 0; t < air; t += dt) { r.view.group.rotation.y += spin * dt; r.state.lead.set(Math.sin(r.view.group.rotation.y), 0, Math.cos(r.view.group.rotation.y)); r.cam.filming = f.update(dt, { combo, up: true, left: () => air - t, ok }); if (r.cam.filming) secs += dt; r.go(dt / 2, dt); near = Math.min(near, r.camera.position.distanceTo(r.view.group.position)); const a = Math.atan2(r.camera.position.x - r.view.group.position.x, r.camera.position.z - r.view.group.position.z); if (was !== null && r.cam.frontMix > 0.9) turn = Math.max(turn, Math.abs(Math.atan2(Math.sin(a - was), Math.cos(a - was)))); was = a; }
    r.state.grounded = true; r.cam.filming = f.update(dt, { combo, up: false, left: () => 0 }); return { secs, turn, near, mix: r.cam.frontMix, r }; };
  check('a short combo stays behind her', jump(new FrontShot(), items(LONG - 1, 5), 3).secs === 0); check('so does a small jump', jump(new FrontShot(), items(9), 1.2).secs === 0);
  for (const air of [1.5, 1.8, 2.5, 3.6]) { const j = jump(new FrontShot(), items(6), air); check(`a long combo, ${air} s in the air`, j.secs > 0.4 && j.secs < 1.6, `${j.secs.toFixed(2)} s in front`); check('it is behind her again before she lands', j.mix < 0.03, `${(j.mix * 100).toFixed(1)} % left`); }
  { const j = jump(new FrontShot(), items(6), 2.5, { dt: 1 / 25 }); check('also on a slow computer', j.mix < 0.04, `${(j.mix * 100).toFixed(1)} % left`); }
  check('it goes round her, not over her', jump(new FrontShot(), items(6), 2.6).near > 3.2, `${jump(new FrontShot(), items(6), 2.6).near.toFixed(1)} m`); check('it does not whirl round with her', Math.abs(jump(new FrontShot(), items(6), 2.6, { spin: 9 }).turn - jump(new FrontShot(), items(6), 2.6).turn) < 1e-3);
  { const f = new FrontShot(), c = items(6), r = ride(18); jump(f, c, 2.5, { r }); check('once a combo', jump(f, c, 2.5, { r }).secs === 0); check('and not again at once', jump(f, items(6), 2.5, { r }).secs === 0); for (let t = 0; t < REST; t += 0.1) f.update(0.1, { combo: null, up: false, left: () => 0 }); check('later on it is', jump(f, items(6), 2.5, { r }).secs > 0.5); }
  { const f = new FrontShot(); f.enabled = false; check('not when it is switched off', jump(f, items(6), 3).secs === 0); check('nor when something else has the camera', jump(new FrontShot(), items(6), 3, { ok: false }).secs === 0); }
}
console.log(failed ? `${failed} FAILED` : 'all passed'); process.exit(failed ? 1 : 0);
