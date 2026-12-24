// His own hands at the foot of the picture: whose eyes these are. Run: node tests/hands.test.js
import assert from 'node:assert';
import * as THREE from 'three';
import { registerHooks } from 'node:module';
registerHooks({ load: (url, ctx, next) => (/\.css$/.test(url) ? { format: 'module', source: '', shortCircuit: true } : next(url, ctx)) });
const { OwnHands } = await import('../src/story/OwnHands.js'), { Intro } = await import('../src/intro/Intro.js');

const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 100), own = new OwnHands(scene), run = (s, on, how) => { for (let i = 0; i < s * 60; i++) own.see(1 / 60, cam, on, how); };
const place = () => own.both.map((h) => h.root.position.clone().applyMatrix4(cam.matrixWorld).project(cam));

let draws = 0; run(1, true, { foot: 0 }); scene.traverseVisible((o) => { if (o.isMesh) draws++; }); assert.ok(draws <= 4, `a hand and its line, twice: ${draws}`);
for (const g of [own.both[0].loose, own.both[1].loose].map((o) => o.children[0].geometry)) { // neither is inside out
  const p = g.attributes.position, n = g.attributes.normal, x = g.index.array, v = (a, i) => new THREE.Vector3().fromBufferAttribute(a, i); let good = 0, all = 0;
  for (let i = 0; i < x.length; i += 3) { const a = v(p, x[i]), f = v(p, x[i + 1]).sub(a).cross(v(p, x[i + 2]).sub(a)); if (f.lengthSq() < 1e-16) continue; all++; if (f.dot(v(n, x[i])) > 0) good++; } assert.ok(good / all > 0.97, `${good} of ${all}`);
}
{ const [l, r] = place(); assert.ok(l.x < -0.1 && r.x > 0.1, 'one on each side'); assert.ok(l.y < -0.6 && r.y < -0.6, 'at the foot of the picture'); }
run(1.5, true, { speed: 15 }); { const [l, r] = place(); assert.ok(l.x < -0.5 && r.x > 0.5 && Math.max(l.y, r.y) < -0.5, 'out to the sides on the board, away from her'); }
run(1, true, { speed: 15, turn: 1 }); { const [l, r] = place(); assert.ok(r.y > l.y, 'he leans as she does'); }
own.cheer(); run(0.8, true, { speed: 15 }); { const [l, r] = place(); assert.ok(r.x - l.x < 0.5, 'claps'); }
run(1, false); assert.equal(own.group.visible, false, 'put away');
cam.aspect = 9 / 19; cam.updateProjectionMatrix(); own.study(); run(1, true, { foot: 0 }); assert.ok(place().every((p) => Math.abs(p.x) < 1), 'on a phone held upright too');
assert.ok(Intro.prototype.update.toString().includes('this.meet'), 'the lessons wait until it is said who is who');
console.log('ok');
