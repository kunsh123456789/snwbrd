// Sitting on the logs by the village fire. Run: npm run test:fireside
import * as THREE from 'three';
const pen = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 100 }) : /^create.*Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => pen, width: 1, height: 1 }) };
const { Village } = await import('../src/resort/Village.js'), { Fireside, placesOn } = await import('../src/resort/Fireside.js'), { Stroll } = await import('../src/resort/people/Stroll.js'), { placesIn } = await import('../src/resort/people/People.js'), { CAST } = await import('../src/resort/people/cast.js'), { pushOut } = await import('../src/resort/walls.js');
let failed = 0; const check = (name, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}  ${more}`); if (!ok) failed++; };

const v = new Village(new THREE.Scene()), [x, z] = v.fireAt, places = placesOn(v.logs, { x, z });
check('four logs, two places on each', v.logs.length === 4 && places.length === 8);
check('each is on its log', places.every((p) => v.walls.boxes.some((b) => { const c = Math.cos(b.rot), s = Math.sin(b.rot), dx = p.x - b.x, dz = p.z - b.z; return b.h === 0.6 && Math.abs(dx * c - dz * s) < b.hw && Math.abs(dx * s + dz * c) < b.hd; })));
check('and faces the fire', places.every((p) => Math.hypot(p.x + Math.sin(p.heading) * Math.hypot(x - p.x, z - p.z) - x, p.z + Math.cos(p.heading) * Math.hypot(x - p.x, z - p.z) - z) < 1e-6));
const walker = () => ({ position: new THREE.Vector3(), velocity: new THREE.Vector3(), heading: 0 });
{ let bad = 0; for (const p of places) { const w = walker(), f = new Fireside(w, places, () => 0); w.position.set(p.x + Math.sin(p.heading) * 0.8, 0, p.z + Math.cos(p.heading) * 0.8); if (f.offer(w.position) !== p) bad++; f.sit(p); for (let i = 0; i < 90; i++) f.update(1 / 60); if (!f.on || Math.hypot(w.position.x - p.x, w.position.z - p.z) > 1e-6) bad++;
  f.rise(); for (let i = 0; i < 90; i++) f.update(1 / 60); const at = w.position.clone(); pushOut(at, v.walls, 0.34); if (f.on || at.distanceTo(w.position) > 0.01) bad++; } check('she sits down in every one, and gets up clear of the log and the fire', !bad, String(bad)); }
{ const w = walker(), f = new Fireside(w, places, () => 0); w.position.set(x + 9, 0, z); check('not from across the square', !f.offer(w.position)); w.busy = true; f.sit(places[0]); check('nor while she is getting off her board', !f.on); w.busy = false; f.sit(places[0]); f.update(0.1); f.stop(); check('and it can be called off', !f.on && f.k === 0); }
{ let seed = 5; const s = new Stroll(CAST, v.walls, placesIn(v), [0, 245], () => (seed = (seed * 16807) % 2147483647) / 2147483647); s.people = []; let close = 0; for (let i = 0; i < 300; i++) { const q = s.stand('fire'); if (v.logs.some((l) => Math.hypot(l.x - q.x, l.z - q.z) < 1.55)) close++; } check('nobody warms himself right in front of a log', close === 0, String(close)); }
console.log(failed ? `${failed} failed` : 'all passed'); process.exit(failed ? 1 : 0);
