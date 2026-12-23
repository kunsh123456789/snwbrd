// What gives: her body, the firs and their snow. Run: npm run test:give
import * as THREE from 'three';
import { Give } from '../src/render/Give.js';
import { Shed } from '../src/render/Shed.js';
import { Forest, shaken, MANY } from '../src/render/Trees.js';
import { Weather } from '../src/render/Weather.js';
import { collar } from '../src/wardrobe/Wardrobe.js';
import { WIND, FLAP, flutter } from '../src/render/air.js';

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const V = THREE.Vector3, UP = new V(0, 1, 0);
const go = (g, secs, v, how, dt = 1 / 60) => { let low = 0, tilt = 0, arms = 0, up = 0; for (let t = 0; t < secs; t += dt) { g.update(dt, v, UP, how); if (g.out) { low = Math.min(low, g.out.knees); tilt = Math.max(tilt, g.out.tilt); arms = Math.min(arms, g.out.arms); up = Math.max(up, g.out.arms); } } return { low, tilt, arms, up, end: g.out }; };

{ const g = new Give(), v = new V(0, 0, 18), a = go(g, 3, v); check('riding straight on she is as she was posed', a.low === 0 && a.tilt < 1e-6 && a.arms === 0);
  v.y = -7; go(g, 0.4, v, { air: 1 }); g.clear(); go(g, 0.1, v); v.y = 0; const b = go(g, 1.5, v); check('a landing goes into her knees', b.low < -0.05 && b.low >= -0.13, `${b.low.toFixed(3)} m`); check('and pulls her arms down', b.arms < -0.1, `${b.arms.toFixed(2)} rad`); check('and it is over soon', Math.abs(b.end.knees) < 0.003 && Math.abs(b.end.arms) < 0.02); }
{ const slow = [1 / 144, 1 / 24].map((dt) => { const g = new Give(), v = new V(0, -7, 15); go(g, 0.2, v, {}, dt); v.y = 0; return go(g, 1, v, {}, dt).low; }); check('the same on a slow computer', Math.abs(slow[0] - slow[1]) < 0.02, slow.map((n) => n.toFixed(3)).join(' ')); }
{ const g = new Give(), v = new V(0, 0, 9); go(g, 1, v); v.z = 4; const a = go(g, 0.25, v), q = g.turn(1, new THREE.Quaternion()), top = UP.clone().applyQuaternion(q); check('stopping short throws her forward', top.z > 0.03 && a.tilt <= 0.17, `${top.z.toFixed(2)}`); }
{ const g = new Give(), v = new V(0, 0, 9); go(g, 1, v); v.set(300, 0, -400); g.update(1 / 60, v, UP); check('being put somewhere else is no push', g.lean.length() === 0 && g.knees === 0); }
{ const g = new Give(), v = new V(0, -8, 9), a = go(g, 2, v, { air: 1 }); check('falling, her arms come up', a.up > 0.08 && a.up < 0.34, a.up.toFixed(2)); }
{ let ok = true; const g = new Give(), v = new V(); for (let i = 0; i < 20000; i++) { v.x += 6 * (Math.random() - 0.5); v.y += 6 * (Math.random() - 0.5); v.z += 6 * (Math.random() - 0.5); v.clampLength(0, 30); g.update(Math.random() * 0.05 + 0.002, v, UP, { air: Math.random(), rough: 1 }); ok &&= g.out.tilt <= 0.171 && Math.abs(g.out.knees) < 0.145 && Math.abs(g.out.arms) <= 0.34; } check('whatever happens she stays in one piece', ok); }

{ const w = new Weather(); w.choose('snow'); for (let i = 0; i < 60; i++) w.update(0.05); w.write(); const gale = Math.hypot(WIND.value.x, WIND.value.z); w.choose('day'); w.update(0.05); w.write(); const calm = Math.hypot(WIND.value.x, WIND.value.z); check('it blows in the snow and hardly by day', gale > 4 && calm < 1.2, `${gale.toFixed(1)} and ${calm.toFixed(1)} m/s`);
  flutter(0.1, new V(0, 0, 20)); check('riding, the air comes at her', FLAP.value.z < -18); Weather.indoors(); check('indoors there is no wind', WIND.value.length() === 0 && FLAP.value.length() === 0); }

const forest = (() => { const m = (x, z, s) => new THREE.Matrix4().compose(new V(x, 0, z), new THREE.Quaternion(), new V(s, s, s)), p = new THREE.Group(); p.position.set(0, 0, 100); const f = new Forest(p, 12); f.set([m(0, 0, 1), m(6, 0, 1.2), m(-4, 20, 0.9)]); return f; })();
{ const v = new V(0, 0, 14), hits = []; for (let z = 94; z < 106; z += 0.2) hits.push(...forest.touch(new V(1.1, 0, z), v)); check('brushing past a fir is noticed, once', hits.length === 1 && hits[0].x === 0); check('going by with room is not', !Array.from({ length: 60 }, (_, i) => forest.touch(new V(2.9, 0, 94 + i * 0.2), v).length).some(Boolean)); check('nor flying over it', !Array.from({ length: 60 }, (_, i) => forest.touch(new V(0, 5.5, 94 + i * 0.2), v).length).some(Boolean)); }
{ shaken.clear(); const t = forest.shake(forest.at[0], 0, 3, 0.8); let far = 0; for (let i = 0; i < 60; i++) { shaken.update(1 / 60); far = Math.max(far, Math.abs(shaken.list[0].dz)); } check('it swings', far > 0.15 && far <= 0.75, `${far.toFixed(2)} m`); for (let i = 0; i < 300; i++) shaken.update(1 / 60); check('and is still again, without its snow', Math.abs(shaken.list[0].dz) < 0.01 && shaken.list[0].bare > 0.75); check('where it stands in the world', t.z === 100);
  for (let i = 0; i < 20; i++) shaken.push(i * 9, 0, 1, 0, 1); check('no more than the picture can take', shaken.list.length === MANY); }
{ const s = new Shed(), fx = { n: 0, bad: 0, spray: { spawn: (p, v) => { fx.n++; if (!(p.y > 0.2 && p.y < 6 && Math.hypot(p.x, p.z) < 3 && v.y < 0)) fx.bad++; } }, lumps: { spawn: () => { fx.n++; } } }; s.add({ x: 0, y: 0, z: 0, s: 1 }, 1, new V(0, 0, 14)); for (let i = 0; i < 200; i++) s.update(1 / 60, fx); check('its snow comes down, all from the tree', fx.n > 200 && fx.n < 420 && !fx.bad, `${fx.n}`); check('and then no more', s.falls.length === 0); }
{ // her collar: bones 0 chest, 1 neck; one corner low on the hood, one half way up, one at the very top
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 1.4, -0.1, 0, 1.53, 0.1, 0, 1.59, 0.1], 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute([0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0], 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute([1, 0, 0, 0, 0.8, 0.2, 0, 0, 0.6, 0.4, 0, 0], 4));
  const m = { geometry: g, skeleton: { bones: [{ name: 'chest' }, { name: 'neck' }] } }, neck = (i) => { let a = 0; for (let k = 0; k < 4; k++) if (g.attributes.skinIndex.getComponent(i, k) === 1) a += g.attributes.skinWeight.getComponent(i, k); return a; }, all = (i) => [0, 1, 2, 3].reduce((a, k) => a + g.attributes.skinWeight.getComponent(i, k), 0);
  collar(m); const once = neck(1); collar(m); check('the top of her collar goes with her neck, the hood with her back', neck(0) === 0 && neck(1) > 0.3 && neck(1) < 0.8 && neck(2) > 0.9, [0, 1, 2].map((i) => neck(i).toFixed(2)).join(' ')); check('and nothing of it is lost, however often she is dressed', [0, 1, 2].every((i) => Math.abs(all(i) - 1) < 1e-6) && neck(1) === once); }
console.log(failed ? `${failed} FAILED` : 'all passed'); process.exit(failed ? 1 : 0);
