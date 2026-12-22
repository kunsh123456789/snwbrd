// The film after the first slope: people whose joints hold together, and a machine that comes apart and goes back. Run: npm run test:movie
import * as THREE from 'three';
const pen = new Proxy({}, { get: () => () => {}, set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => pen, width: 1, height: 1 }) };
const { Crowd } = await import('../src/movie/Crowd.js');
const { Machine, MACHINE } = await import('../src/movie/Machine.js');
const { TERRACE } = await import('../src/resort/runs.js');

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Vector3();

{
  const c = new Crowd(new THREE.Scene(), Array.from({ length: 24 }, (_, i) => ({ x: i, y: 0, z: 0, turn: i })));
  let finite = true, gap = 0, foot = 0;
  for (const mood of ['cheer', 'stare', 'cover']) {
    c.feel(mood);
    for (let f = 0; f < 150; f++) {
      c.update(1 / 60);
      for (const mesh of [...Object.values(c.meshes), ...c.masks]) finite &&= mesh.instanceMatrix.array.every(Number.isFinite);
      if (f % 10 === 0) for (let i = 0; i < 48; i++) for (const [a, b, l] of [['upper', 'fore', 0.29], ['thigh', 'shin', 0.43]]) { // the end of one piece is the start of the next
        c.meshes[a].getMatrixAt(i, m); p.set(0, -l, 0).applyMatrix4(m); c.meshes[b].getMatrixAt(i, m); q.setFromMatrixPosition(m); gap = Math.max(gap, p.distanceTo(q));
      }
      if (mood !== 'cheer' && f > 60) for (let i = 0; i < 48; i++) { c.meshes.boot.getMatrixAt(i, m); p.set(0, -0.45, 0).applyMatrix4(m); foot = Math.max(foot, Math.abs(p.y)); }
    }
  }
  check('nobody has a broken number in them', finite);
  check('elbows and knees stay together', gap < 0.002, `${(gap * 1000).toFixed(2)} mm`);
  check('feet stay on the snow', foot < 0.07, `${(foot * 100).toFixed(1)} cm`);
}
{
  const machine = new Machine(new THREE.Scene()), home = machine.pieces.map((k) => k.home.clone());
  machine.stress = 1; for (let i = 0; i < 60; i++) machine.update(1 / 60);
  machine.blow(); for (let i = 0; i < 240; i++) machine.update(1 / 60);
  const far = machine.pieces.map((k) => Math.hypot(k.g.position.x - MACHINE.x, k.g.position.z - MACHINE.z));
  check('every piece is thrown clear', Math.min(...far) > 25, `${Math.min(...far).toFixed(0)} to ${Math.max(...far).toFixed(0)} m`);
  for (let i = 0; i < 600; i++) machine.update(1 / 60);
  check('and comes down', machine.pieces.every((k) => !k.g.visible) && TERRACE.y < 0);
  machine.reset(false);
  check('ready to run again', machine.head.visible && !machine.blown && machine.pieces.every((k, i) => k.g.parent === machine.head && k.g.position.distanceTo(home[i]) < 1e-6 && k.g.visible));
  machine.reset(true);
  check('or gone for good', !machine.head.visible && machine.stub.visible);
}
process.exit(failed ? 1 : 0);
