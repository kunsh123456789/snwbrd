// Optimized for a phone: what is left out, and that all of it comes back. Run: npm run test:lite
import * as THREE from 'three';
import { Thin, thinned, gridIndex } from '../src/render/Lite.js';
import { Forest, standing } from '../src/render/Trees.js';

let failed = 0; const check = (name, ok, more = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${more}`); };
{ const xs = [0, 1, 2, 3, 4, 5], k = thinned(xs, (v) => v % 2 === 0); check('the first and last line always stay', k.join() === '0,2,4,5'); const g = gridIndex(k, k, 6); check('two triangles a cell, and none past the end', g.length === 9 * 6 && Math.max(...g) === 35 && Math.min(...g) === 0);
  const area = (g) => { let a = 0; for (let i = 0; i < g.length; i += 3) { const p = [0, 1, 2].map((n) => [g[i + n] % 6, Math.floor(g[i + n] / 6)]); a += ((p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1])) / 2; } return a; }; check('no hole in it, and all facing one way', Math.abs(Math.abs(area(g)) - 25) < 1e-9); }
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(65, 2, 0.1, 2000), mat = new THREE.MeshBasicMaterial(), seen = (o) => o.layers.test(cam.layers); cam.lookAt(0, 0, -1); cam.updateMatrixWorld();
const ball = (r, z) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), mat); m.position.z = z; scene.add(m); return m; }, pin = ball(0.1, -300), hut = ball(4, -300), close = ball(0.1, -5);
const many = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 24, 16), mat, 40); many.castShadow = true; for (let i = 0; i < 40; i++) many.setMatrixAt(i, new THREE.Matrix4().makeTranslation(0, 0, i < 20 ? -30 - i : 30 + i)); scene.add(many); scene.updateMatrixWorld(true);
const thin = new Thin(), go = (n = 13) => { for (let i = 0; i < n; i++) thin.update(scene, cam); }; go();
check('what is too small from here is left out', !seen(pin) && pin.visible); check('what is big, or near, is not', seen(hut) && seen(close));
const some = thin.some.get(many)?.mesh; check('of many alike, only those ahead', !seen(many) && some?.count === 20, some?.count); check('and the thing itself is as it was', many.count === 40 && many.visible);
cam.rotation.y = Math.PI; cam.updateMatrixWorld(); go(1); check('turned round, the others, at once', some.count === 20 && (() => { const m = new THREE.Matrix4(); some.getMatrixAt(0, m); return m.elements[14] > 0; })());
many.setMatrixAt(30, new THREE.Matrix4().makeScale(0, 0, 0)); many.instanceMatrix.needsUpdate = true; go(1); check('one is broken: gone here as well', some.count === 19); many.visible = false; go(1); check('hidden, it is hidden', !some.visible); many.visible = true;
cam.position.z = -295; cam.rotation.y = 0; cam.updateMatrixWorld(); go(1); check('come near, it is there again', seen(pin));
cam.position.z = 0; cam.updateMatrixWorld(); go(); thin.clear(); check('turned off, everything is back', seen(pin) && seen(many) && !some.parent && !thin.some.size && many.castShadow);
{ const parent = new THREE.Group(), list = Array.from({ length: 80 }, (_, i) => new THREE.Matrix4().makeTranslation(0, 0, i < 40 ? -40 - i : 40 + i)), f = new Forest(parent, 80), n = () => f.kinds.flat().reduce((a, m) => a + m.count, 0); f.set(list); cam.position.set(0, 0, 0); cam.updateMatrixWorld();
  f.update(cam); check('all the firs, as ever', n() === 80, n()); f.update(cam, true); check('for a phone, those in the picture', n() === 40, n()); f.update(cam); check('and all of them again', n() === 80, n()); void standing; }
console.log(failed ? `\n${failed} failed` : '\nall passed'); process.exit(failed ? 1 : 0);
