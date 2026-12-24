// The roofs, the trails, the moods of the runs, the replay and the camera's flights: what of them can be reckoned without a page. Run: node tests/visuals.test.js
globalThis.document ??= { createElement: () => ({ getContext: () => null, style: {}, append() {}, addEventListener() {} }) };
const THREE = await import('three');
const { roofOf, snowOn, roofAt, leap, off } = await import('../src/resort/roofs.js');
const { RoofRide } = await import('../src/resort/RoofRide.js');
const { Flight, poseOf } = await import('../src/render/Flight.js');
const { MOODS } = await import('../src/render/Moods.js');
const { LOOKS } = await import('../src/render/looks.js');
const { RUNS } = await import('../src/resort/runs.js');
let bad = 0; const ok = (what, yes, more = '') => { if (!yes) bad++; console.log(`${yes ? 'ok  ' : 'FAIL'} ${what}${more === '' ? '' : `: ${more}`}`); };

{ // roofs
  const r = roofOf({ w: 10, d: 9, floors: 2, roof: 0.6 }, 20, 1, 30, 0.7, 'A'), top = snowOn(r, 20, 30), [ex, ez] = off(r, r.hw - 0.1, 0), eave = snowOn(r, ex, ez);
  ok('the ridge is the highest', top > eave + 2, (top - eave).toFixed(2)); ok('beside the house there is no roof', snowOn(r, ...off(r, r.hw + 0.2, 0)) === null);
  ok('she is on it from above, not from under the eaves', roofAt([r], 20, top + 0.3, 30) === r && roofAt([r], ex, 1.5, ez) === null); ok('a little sunk in she stays on it, but does not get on it', roofAt([r], 20, top - 0.5, 30, r) === r && roofAt([r], 20, top - 0.5, 30) === null);
  let worst = 0; for (const [u, v] of [[-9, 0], [9, 2], [-8, -3], [10, 3]]) {
    const [x, z] = off(r, u, v), t = { x, y: 1, z, roof: r, aim: { x: r.x, z: r.z } }, seen = [], ride = new RoofRide([r], [t], (...a) => seen.push(a)), p = new THREE.Vector3(x, 1.1, z), v_ = new THREE.Vector3(r.x - x, 0, r.z - z).setLength(9), dt = 1 / 120; let down = null, high = -9;
    for (let i = 0; i < 600 && !down; i++) { const h = snowOn(r, p.x, p.z), g = h !== null && p.y <= h + 0.05 && v_.y < 0, s = ride.step(dt, p, v_, g || i === 0); if (s.v) { v_.x = s.v.x; v_.z = s.v.z; if (s.v.y !== undefined) v_.y = s.v.y; } if (g) down = p.clone(); v_.y -= 9.81 * dt; p.addScaledVector(v_, dt); high = Math.max(high, p.y); }
    worst = Math.max(worst, high - top); ok(`from ${u}, ${v} the trampoline puts her on its roof`, !!down && snowOn(r, down.x, down.z) !== null && seen.some((e) => e[0] === 'up'), down && `${(high - top).toFixed(1)} m over the ridge`);
  }
  ok('and never sky-high', worst < 4, worst.toFixed(1)); const l = leap(r, { x: ex + 5, y: 1, z: ez }); ok('a leap takes a second or three', l.t > 1 && l.t < 3.2, l.t.toFixed(2));
}
{ // every run has a mood and a look of its own
  const ids = RUNS.map((r) => r.id); ok('a mood for every run', ids.every((i) => MOODS[i]?.motes && MOODS[i].trees)); const hues = ids.map((i) => LOOKS[i].haze.map((v) => v.toFixed(2)).join()); ok('no two are coloured alike', new Set(hues).size === ids.length); ok('only The Throat is really dark', LOOKS.throat.dim[0] < 0.6 && ids.every((i) => i === 'throat' || LOOKS[i].dim[0] >= 0.75));
}
{ // the camera's flights
  const c = new THREE.PerspectiveCamera(60, 1.6, 0.1, 100), f = new Flight(c, () => 0), a = poseOf(new THREE.Vector3(0, 2, 0), new THREE.Vector3(0, 2, 10)); c.position.set(0, 2, 600); f.from(a); f.step(1 / 60); let time = 0, step = 0, high = 0; const last = a.p.clone();
  while (f.on && time < 5) { f.step(1 / 60); time += 1 / 60; if (f.put()) { step = Math.max(step, c.position.distanceTo(last)); last.copy(c.position); high = Math.max(high, c.position.y); f.back(); } } ok('a flight ends, in good time', !f.on && time < 2.6, time.toFixed(2)); ok('it has no jumps in it', step < 14, step.toFixed(1)); ok('it goes over what is in between', high > 30, high.toFixed(0)); ok('whoever holds the camera has it back where it was', c.position.z === 600 && c.fov === 60);
  f.to(a); for (let i = 0; i < 200; i++) f.step(1 / 60); ok('into a place it waits before the door', f.on && f.done); f.clear(); ok('until it is let go', !f.on);
}
console.log(bad ? `${bad} FAILED` : 'All visual checks passed'); process.exit(bad ? 1 : 0);
