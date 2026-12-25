// What there is to find and to ride in the endless land: regions, rivers, landmarks, the cave, and what comes after her. Run: npm run test:beyond
import * as THREE from 'three';
import { initPhysics, PhysicsWorld } from '../src/physics/PhysicsWorld.js';
import { Rider } from '../src/sim/Rider.js';
import { BOX, inCracks, onTarn, outside, poolAt, region, riverAt, siteAt, sitesRound, snowAt } from '../src/wild/land.js';
import { into, outOf } from '../src/wild/sites.js';
import { BUILT, stand } from '../src/wild/built.js';
import { Wild, heightAt, patch } from '../src/wild/Wild.js';
import { Beyond } from '../src/wild/Beyond.js';
import { Bellows, Chase, Herd, Thaw } from '../src/wild/Events.js';
import { CLUES, FAR_OUT, FINDS, found, hides, nextFind } from '../src/wild/finds.js';
import { LAND, SIGHTS } from '../src/wild/lines.js';
import { BEYOND } from '../src/tricks/Tricks.js';
import { PARTS } from '../src/lab/parts.js';
import { EGGS } from '../src/wardrobe/eggs.js';
import { MOODS } from '../src/render/Moods.js';
import { Smash } from '../src/sim/Smash.js';
import { merge } from '../src/core/merge.js';

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
await initPhysics();
const KINDS = ['forest', 'glacier', 'springs', 'burnt', 'canyon'], PLACES = Object.keys(BUILT);

{ // the regions
  const n = {}, soon = {}; let calm = 0; for (let a = -1.5; a <= 1.5; a += 0.1) for (let r = 60; r < 6000; r += 60) { const x = Math.sin(a) * r, z = 950 + Math.cos(a) * r, g = region(x, z), d = outside(x, z); if (g.w > 0.6) { n[g.kind] = (n[g.kind] ?? 0) + 1; soon[g.kind] = Math.min(soon[g.kind] ?? 1e9, d); } if (d > 0 && d < 60 && g.w > 0.05) calm++; }
  check('all five regions are out there, none far off, and none at the door', KINDS.every((k) => n[k] > 20 && soon[k] < 2500) && !calm, KINDS.map((k) => `${k} from ${Math.round(soon[k])} m`).join(', '));
  check('each has a name, a look and something she says', KINDS.every((k) => LAND[k]?.name && LAND[k].say.length > 1 && MOODS[k])); const at = JSON.stringify(region(1234, 2345)); region(9, 9); check('and is always in the same place', at === JSON.stringify(region(1234, 2345)));
  const k = {}, seen = { ash: 0, red: 0, ice: 0 }; let burnt = 0, tall = 0; for (let a = -1.5; a <= 1.5; a += 0.05) for (let r = 300; r < 4000; r += 90) { const x = Math.sin(a) * r, z = 950 + Math.cos(a) * r, g = region(x, z); if (g.w < 0.9) continue; snowAt(x, z, k); if (g.kind === 'burnt') seen.ash = Math.max(seen.ash, k.ash); if (g.kind === 'canyon') seen.red = Math.max(seen.red, k.red); if (g.kind === 'glacier') seen.ice = Math.max(seen.ice, k.ice); if (g.kind === 'burnt' && burnt < 9) burnt += patch(Math.floor(x / 32), Math.floor(z / 32)).filter((t) => t.burnt).length; if (g.kind === 'forest') for (const t of patch(Math.floor(x / 32), Math.floor(z / 32))) if (t.kind === 'tree') tall = Math.max(tall, t.size); }
  check('grey snow and black trees, red rock, blue ice, giant firs', seen.ash > 0.5 && seen.red > 0.5 && seen.ice > 0.5 && burnt > 5 && tall > 2.5, `tallest ${tall.toFixed(1)} times a tree`);
  let river = 0, cracks = 0, pools = 0, all = 0; for (let x = -2500; x < 2500; x += 23) for (let z = 1200; z < 4000; z += 23) { all++; if (riverAt(x, z) < -2) river++; if (inCracks(x, z) > 0.5) cracks++; if (poolAt(x, z)) pools++; } check('rivers to ride like a pipe, cracks and pools', river / all > 0.01 && river / all < 0.2 && cracks > 20 && pools > 20, `${(100 * river / all).toFixed(1)}% river, ${cracks} spots in a crack, ${pools} by a pool`);
}
const sites = sitesRound(0, 1500, 6000);
{ // the landmarks
  check('every landmark is out there', PLACES.every((k) => sites.some((s) => s.kind === k)) && PLACES.every((k) => SIGHTS[k]), PLACES.map((k) => `${k} ${sites.filter((s) => s.kind === k).length}`).join(', '));
  let bad = 0, wood = 0; for (const s of sites.slice(0, 60)) { const w = stand(s, heightAt); if (![w.find.x, w.find.y, w.find.z].every(Number.isFinite) || Math.abs(w.find.y - heightAt(w.find.x, w.find.z)) > 3 || w.solids.some((o) => !Number.isFinite(o.x + o.y + o.z))) bad++; if (siteAt(s.x, s.z)?.id !== s.id) bad++; for (const t of patch(Math.floor(s.x / 32), Math.floor(s.z / 32))) { const [u, v] = into(s, t.x, t.z); if (t.kind === 'tree' && Math.abs(u) < 12 && Math.abs(v) < 6) wood++; } }
  check('they stand on the snow, with nothing in them, and hide things she can get to', !bad && !wood, `${bad} wrong, ${wood} trees in the way`);
}
/** Down through a landmark with the real board: hands off. */
function ride(site, u0, v0, speed, secs) {
  const physics = new PhysicsWorld(), w = new Wild(physics), rider = new Rider(physics), s = rider.state; physics.slope = w.slope; physics.snow = w.map; physics.bumps = w.bumps; let p = {}; const heard = [], b = new Beyond({ rider, wild: w, progress: () => p, note: (c) => (p = { ...p, ...c }), many: () => 8, on: (what, a) => { if (what !== 'hear') heard.push(what === 'feat' || what === 'cave' ? `${what} ${a}` : what); } }); rider.tube = b.cave;
  const [x, z] = outOf(site, u0, v0), at = new THREE.Vector3(x, heightAt(x, z) + 0.15, z); w.follow(at); w.terrain.follow(x, z - BOX.z0, 999); rider.setOff(at, Math.atan2(site.dir.x, site.dir.z), new THREE.Vector3(0, 1, 0), speed, 0);
  let slow = 0, sunk = 0, grind = 0, u = u0; for (let i = 0; i < 120 * secs; i++) { w.terrain.follow(s.position.x, s.position.z - BOX.z0, 1); b.step(1 / 120); physics.step(); [u] = into(site, s.position.x, s.position.z); if (i > 120 && s.speed < 1.5) slow++; if (!b.cave.at && u < 60) sunk = w.bumps.above(s.position, s.snow) < -1 ? sunk + 1 : sunk; if (rider.grind.on) grind++; }
  return { heard, slow, sunk, grind: grind / 120, u, p };
}
const pick = (k, n) => sites.filter((s) => s.kind === k).slice(0, n);
{ // the cave
  const all = pick('cave', 3).flatMap((s) => [[0, 14], [3, 20]].map(([v, f]) => ride(s, -118, v, f, 11))); check('down the hole, through the ice and out of the cliff', all.every((r) => r.heard.includes('cave in') && r.heard.includes('cave out') && r.heard.includes('feat cave') && r.u > 62 && r.slow < 60), all.map((r) => Math.round(r.u)).join(', ') + ' m from the middle of it');
}
{ // the rest of them
  const one = (k, u, v, f, secs, n = 2) => pick(k, n).map((s) => ride(s, u, v, f, secs));
  const plane = one('plane', -34, 0, 16, 4); check('through the plane', plane.every((r) => r.heard.includes('feat plane') && r.slow < 60)); const arch = one('arch', -46, 0, 15, 5); check('through the arch', arch.every((r) => r.heard.includes('feat eye') && r.slow < 60));
  const fall = one('fall', -70, 0, 16, 7); check('off the frozen fall', fall.every((r) => r.heard.includes('feat fallen') && r.slow < 60)); const lift = one('lift', -84, 0.3, 15, 5); check('along the cable of the lift', lift.some((r) => r.grind > 1), lift.map((r) => `${r.grind.toFixed(1)} s`).join(', '));
  const roofs = one('village', -64, 4, 15, 7).concat(one('village', -64, -6, 15, 7)); check('over the roofs of the village', roofs.some((r) => r.heard.includes('feat roof')) && roofs.every((r) => r.slow < 240)); const train = one('train', -72, -1.5, 15, 6); check('past the old train', train.every((r) => r.slow < 60)); const wind = one('wind', -76, 0, 20, 7); check('the wind takes her', wind.some((r) => r.heard.includes('wind')) && wind.every((r) => r.slow < 60));
  const every = [...plane, ...arch, ...fall, ...lift, ...roofs, ...train, ...wind]; check('and she never lies under the snow', every.every((r) => r.sunk < 12), `${Math.max(...every.map((r) => r.sunk))} steps at most`); check('every feat out there has a name and points', every.flatMap((r) => r.heard).filter((h) => h.startsWith('feat ')).every((h) => BEYOND[h.slice(5)]?.[1] > 0));
}
{ // the avalanche
  const go = (speed, secs) => { const told = [], c = new Chase((w) => told.push(w)), p = { x: 0, z: 0 }; for (let i = 0; i < 60 * 4; i++) { p.z += speed / 60; c.step(1 / 60, p, speed); } const went = c.shake(0.3); let k = 0; for (; k < 60 * secs && told.length < 2; k++) { p.z += speed / 60; c.step(1 / 60, p, speed); } return { told, went, t: k / 60, again: c.shake(0.3), c }; };
  const slow = go(8, 20), quick = go(22, 25); check('an avalanche: it gets her when she dawdles, and not when she rides', slow.told.join() === 'start,caught' && quick.told.join() === 'start,out' && !slow.again && !quick.again, `caught after ${slow.t.toFixed(1)} s, away after ${quick.t.toFixed(1)} s`); check('and only on a slope', !new Chase().shake(0.05)); check('it comes the way she went', Math.abs(quick.c.spot(5).x) < 0.01 && quick.c.spot(5).b > 0.99);
}
{ // thin ice
  const go = (f) => { const told = [], t = new Thaw((w) => told.push(w)), p = { x: 0, z: 0 }; for (let i = 0; i < 60 * 8; i++) { const v = f(i / 60); p.z += v / 60; t.step(1 / 60, i < 60 * 6, p, v, true); } return told; };
  const fast = go(() => 14), slow = go((t) => (t < 2 ? 12 : 2)); check('thin ice: over it at speed, into it without', fast.includes('crack') && fast.includes('over') && !fast.includes('dunk') && slow.includes('weak') && slow.includes('dunk')); const lone = sitesRound(0, 1500, 3000).every((s) => onTarn(s.x, s.z) < 0.5); check('no landmark stands on a lake', lone);
}
{ // the herd
  const told = [], h = new Herd({ heightAt, on: (w, n) => told.push(`${w} ${n}`) }), p = { x: 500, z: 3000 }, v = { x: 0, z: 15 }; h.wait = 0; let close = 1e9, sunk = 0, n = 0; for (let i = 0; i < 60 * 40; i++) { p.z += v.z / 60; h.step(1 / 60, p, v, true); n = Math.max(n, h.all.length); for (const o of h.all) { close = Math.min(close, Math.hypot(o.x - p.x, o.z - p.z)); if (!Number.isFinite(o.x + o.y + o.z) || Math.abs(o.y - heightAt(o.x, o.z)) > 0.05) sunk++; } }
  check('a stampede: they come, she rides among them, they leave', n === 14 && told[0] === 'start 14' && told.some((t) => t.startsWith('among')) && told.at(-1).startsWith("gone") && !h.all.length && !sunk && close > 1, `nearest ${close.toFixed(1)} m, ${told.length} told`);
  const b = new Bellows(); b.step(1 / 60, null, p, v, true, () => { throw new Error('no wind here'); }); check('wind only blows where it lives', true);
}
{ // what is hidden
  let p = {}; const far = sites.filter((s) => outside(s.x, s.z) > FAR_OUT), got = []; for (const s of far) { const f = hides(p, s, outside(s.x, s.z)); if (!f) continue; got.push(f.id); p = { ...p, ...found(p, s, f) }; if (hides(p, s, outside(s.x, s.z))) got.push('twice'); } check('eight things, one to a landmark, in order', got.join() === FINDS.map((f) => f.id).join() && nextFind(p) === null && CLUES === 5, got.join(', '));
  check('nothing close to home', !hides({}, sites[0], FAR_OUT - 50)); check('the parts and the outfit are real ones', FINDS.every((f) => f.kind === 'clue' || (f.kind === 'part' ? PARTS[f.id] ?? Object.values(PARTS).find((q) => q.id === f.id) : EGGS[f.id])));
  const a = { at: 1, progress: { finds: { sail: 1 }, searched: { '1,1': 1 }, lands: { burnt: 1 }, sights: { arch: 1 } } }, b = { at: 2, progress: { finds: { prints: 1 }, lands: { canyon: 1 }, sights: { cave: 1 } } }, m = merge(a, b).progress; check('kept on both machines', m.finds.sail && m.finds.prints && m.searched['1,1'] && m.lands.burnt && m.lands.canyon && m.sights.arch && m.sights.cave);
}
{ // the flags
  const physics = new PhysicsWorld(), w = new Wild(physics), rider = new Rider(physics), s = rider.state; physics.slope = w.slope; physics.snow = w.map; physics.bumps = w.bumps; let p = { far: 400, mark: { x: 0, z: 0 } }; const told = [], b = new Beyond({ rider, wild: w, progress: () => p, note: (c) => (p = { ...p, ...c }), many: () => 8, on: (what) => told.push(what) }), put = (x, z, v) => { s.position.set(x, heightAt(x, z) + 0.1, z); s.velocity.set(0, 0, v); s.grounded = true; b.step(1 / 60); };
  put(300, 1200, 15); put(300, 1201, 15); const quiet = !told.includes('best'); for (let i = 0; i < 40; i++) put(300 + i * 12, 1600, 15); check('further than ever: once', quiet && told.filter((t) => t === 'best').length === 1);
  put(700, 1700, 0); const f = p.fell; check('a flag where she fell', f && Math.hypot(f.x - 700, f.z - 1700) < 3); b.reset(); put(700, 1660, 12); for (let i = 0; i < 40; i++) put(700, 1660 + i, 12); check('and she is told when she passes it another time', told.includes('passed'));
}
{ const s = new Smash(), was = s.ready(70 / 3.6); s.early = true; check('with the antlers on, trees give way sooner', !was && s.ready(70 / 3.6) && !s.ready(50 / 3.6)); }
process.exit(failed ? 1 : 0);
