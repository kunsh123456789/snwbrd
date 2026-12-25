// The land outside the village: the same every time, joined to the village without a step, downhill for ever, and no place to be stuck. Run: npm run test:wild
import * as THREE from 'three';
import { initPhysics, PhysicsWorld } from '../src/physics/PhysicsWorld.js';
import { Rider } from '../src/sim/Rider.js';
import { BOX, ground, outside, shift, inVillage, steepness, tarnAt, onTarn, snowAt } from '../src/wild/land.js';
import { Wild, border, heightAt, jumpsNear, patch, TILE_M } from '../src/wild/Wild.js';
import { Animals, KINDS, den } from '../src/wild/Animals.js';
import * as LINES from '../src/wild/lines.js';
import { EGGS } from '../src/wardrobe/eggs.js';
import { merge } from '../src/core/merge.js';

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
await initPhysics(); const MID = (BOX.z0 + BOX.z1) / 2;

{ // along the edge
  let gap = 0; for (let i = 0; i <= 600; i++) { const t = i / 600, e = 0.01, on = [[BOX.x, BOX.z0 + 2 + t * 338, 1, 0], [-BOX.x, BOX.z0 + 2 + t * 338, -1, 0], [-127 + 254 * t, BOX.z1, 0, 1]]; for (const [x, z, a, b] of on) gap = Math.max(gap, Math.abs(ground(x + a * e, z + b * e) - ground(x - a * e, z - b * e))); }
  check('no step where the village ends', gap < 0.03, `${gap.toFixed(3)} m`);
}
{ // out and away, in every direction
  let up = 0, n = 0, low = 1e9, high = 0; for (let a = 0; a < 64; a++) { const s = Math.sin(a / 64 * 6.283), c = Math.cos(a / 64 * 6.283); if (c < -0.6) continue; for (let r = 400; r < 20000; r *= 1.35) { const drop = (ground(s * r, MID + c * r) - ground(s * (r + 200), MID + c * (r + 200))) / 200; low = Math.min(low, drop); high = Math.max(high, drop); n++; if (drop < 0.05) up++; } }
  check('it goes down whichever way she leaves, for 20 km', up < n * 0.02 && high < 0.75, `over 200 m from ${low.toFixed(2)} to ${high.toFixed(2)} down for each across; flat in ${up} of ${n} places`);
}
{ // the tiles she rides on are the land, wherever she comes from
  const w = new Wild(new PhysicsWorld()), T = w.terrain; let off = 0; const see = (x, s) => { T.follow(x, s, 999); for (let i = 0; i < 40; i++) { const u = x + (i % 8 - 4) * 9.3, v = s + (Math.floor(i / 8) - 2) * 11.7, a = Math.floor(u * 2 - 0.5) / 2 + 0.25, b = Math.floor(v * 2 - 0.5) / 2 + 0.25; off = Math.max(off, Math.abs(T.height(a, b) + w.slope.origin.y - heightAt(a, b + BOX.z0))); } };
  for (let k = 0; k < 40; k++) see(180 + k * 21, 200 + k * 13); see(-9000, 12000); see(200, 200);
  check('the tiles are the land, also after a long way round', off < 0.002, `${off.toFixed(4)} m`);
  const t0 = performance.now(); let made = 0; for (let k = 0; k < 60; k++) { T.make(1000 + k, 7); made++; } const ms = (performance.now() - t0) / made; check('one tile is made quickly', ms < 4, `${ms.toFixed(2)} ms for ${TILE_M} m`);
}
{ // the same place always looks the same, and nothing stands where a jump throws her
  const at = JSON.stringify(patch(28, 41)), jumps = jumpsNear(900, 1600, 300); check('the same trees every time', at === JSON.stringify(patch(28, 41)) && patch(28, 41).length > 0);
  let bad = 0; for (const f of jumps) for (let j = Math.floor(f.z / 32) - 2; j <= f.z / 32 + 2; j++) for (let i = Math.floor(f.x / 32) - 2; i <= f.x / 32 + 2; i++) for (const t of patch(i, j)) { const x = t.x - f.x, z = t.z - f.z, u = x * f.dir.x + z * f.dir.z, v = Math.abs(x * f.dir.z - z * f.dir.x); if (u > -18 && u < 24 && v < f.half + 1) bad++; }
  check('jumps, and nothing in the way of them', jumps.length > 20 && !bad, `${jumps.length} in 300 m, ${bad} in the way`);
}
{ // not a ramp: something of everything
  const n = { flat: 0, easy: 0, middling: 0, steep: 0, cliff: 0 }, all = 24000; let r = 7; const rand = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < all; i++) { const a = 4 * rand() - 2, d = 350 + 3000 * rand(), s = steepness(Math.sin(a) * d, MID + Math.cos(a) * d); n[s < 0.09 ? 'flat' : s < 0.2 ? 'easy' : s < 0.42 ? 'middling' : s < 1 ? 'steep' : 'cliff']++; }
  const part = (k) => n[k] / all; check('easy ground, steep ground and cliffs', part('easy') > 0.15 && part('steep') > 0.12 && part('cliff') > 0.003 && part('cliff') < 0.045 && part('flat') < 0.15, Object.keys(n).map((k) => `${k} ${(100 * part(k)).toFixed(1)}%`).join(', '));
  const lakes = []; for (let i = -10; i < 10; i++) for (let j = 3; j < 12; j++) { const t = tarnAt(i * 380 + 5, j * 380 + 5); if (t) lakes.push(t); }
  let slope = 0, wood = 0; for (const t of lakes) { slope = Math.max(slope, Math.abs(ground(t.x + 8, t.z) - ground(t.x - 8, t.z)) / 16); for (let j = Math.floor(t.z / 32) - 1; j <= t.z / 32 + 1; j++) for (let i = Math.floor(t.x / 32) - 1; i <= t.x / 32 + 1; i++) wood += patch(i, j).filter((o) => onTarn(o.x, o.z) > 0.5).length; }
  check('frozen lakes: level, slippery, and nothing growing on them', lakes.length > 30 && slope < 0.16 && !wood && lakes.every((t) => snowAt(t.x, t.z).ice > 0.9), `${lakes.length} of them, at most ${slope.toFixed(2)} across, ${wood} trees`);
}
{ // the animals
  const seen = {}; let bad = 0; for (let i = -40; i < 40; i++) for (let j = 8; j < 60; j++) for (const a of den(i, j)) { seen[a.kind] = (seen[a.kind] ?? 0) + 1; if (outside(a.x, a.z) < 40) bad++; }
  check('all seven kinds live out there, and none in the village', Object.keys(KINDS).every((k) => seen[k] > 10 && LINES.MET[k].length > 1) && !bad, Object.entries(seen).map((e) => e.join(' ')).join(', ')); check('the same ones every time', JSON.stringify(den(12, 20)) === JSON.stringify(den(12, 20)));
  const met = {}, A = new Animals({ on: (k) => { met[k] = (met[k] ?? 0) + 1; } }), done = new Set(); let close = 1e9, sunk = 0, wrong = 0;
  for (let i = -30; i < 30 && done.size < 7; i++) for (let j = 10; j < 40; j++) { const d = den(i, j)[0]; if (!d || done.has(d.kind)) continue; done.add(d.kind);
    const v = { x: 0, z: 13 }, p = { x: d.x + 0.3, z: d.z - 40 }; A.clear(); for (let k = 0; k < 60 * 12; k++) { p.z += v.z / 60; A.update(1 / 60, p, v); for (const a of A.all) { const y = heightAt(a.x, a.z); if (!Number.isFinite(a.x + a.z + a.y + a.turn + a.pitch)) wrong++; if (a.y < y - 0.05) sunk++; if (a.kind !== 'owl' && a.kind !== 'marmot' && a.v > 1) close = Math.min(close, Math.hypot(a.x - p.x, a.z - p.z)); } } }
  check('she can meet every one of them', Object.keys(KINDS).every((k) => met[k]), JSON.stringify(met)); check('they stay on the snow and never get lost', !wrong && !sunk); check('and get out of her way', close > 0.6, `nearest ${close.toFixed(2)} m`);
  const a = { at: 1, progress: { met: { fox: 1 }, drop: 14 } }, b = { at: 2, progress: { met: { owl: 1 }, drop: 9 } }, m = merge(a, b).progress; check('whom she has met is kept, and her biggest drop', m.met.fox && m.met.owl && m.drop === 14);
}
{ // a face she does not have stops the picture
  const FACES = new Set(['neutral', 'happy', 'joy', 'whoa', 'grimace', 'talk', 'wink', 'content', 'bored', 'smug', 'eyeroll', 'focus', 'angry', 'drawl']), bad = [], look = (v) => { if (!Array.isArray(v)) { if (v && typeof v === 'object') Object.values(v).forEach(look); return; } if (typeof v[0] === 'string') { if (!FACES.has(v[1])) bad.push(v[1]); } else v.forEach(look); };
  look({ ...LINES }); for (const e of Object.values(EGGS)) look([e.hint ?? ['', 'joy'], e.found ?? ['', 'joy']]); check('she can pull every face her lines ask for', !bad.length, bad.join());
}
{ // off the cliffs, with the real board
  const drops = []; for (let x = 300; x < 1500 && drops.length < 6; x += 12) for (let z = 1000; z < 2200 && drops.length < 6; z += 12) if (steepness(x, z) > 1.7 && !drops.some((d) => Math.hypot(d.x - x, d.z - z) < 90)) drops.push({ x, z });
  let air = 0, fell = 0, stopped = 0, low = 0; for (const { x, z } of drops) {
    const e = 1.5, gx = ground(x - e, z) - ground(x + e, z), gz = ground(x, z - e) - ground(x, z + e), l = Math.hypot(gx, gz), px = x - gx / l * 14, pz = z - gz / l * 14, physics = new PhysicsWorld(), w = new Wild(physics), rider = new Rider(physics), s = rider.state; physics.slope = w.slope; physics.snow = w.map; physics.bumps = w.bumps;
    const p = new THREE.Vector3(px, heightAt(px, pz) + 0.15, pz); w.terrain.follow(px, pz - BOX.z0, 999); rider.setOff(p, Math.atan2(gx, gz), new THREE.Vector3(0, 1, 0), 13, 0); let up = 0, top = null; for (let i = 0; i < 120 * 6; i++) { w.terrain.follow(s.position.x, s.position.z - BOX.z0, 1); physics.step(); low = Math.min(low, w.bumps.above(s.position, s.snow)); if (!s.grounded) { up += 1 / 120; top = Math.max(top ?? -1e9, s.position.y); air = Math.max(air, up); } else { if (top !== null) fell = Math.max(fell, top - s.position.y); up = 0; top = null; } } if (s.speed < 2) stopped++;
  }
  check('off a cliff there is time in the air, and she rides on', drops.length > 3 && air > 0.8 && fell > 5 && stopped < 2 && low > -0.7, `${drops.length} cliffs, ${air.toFixed(1)} s, ${fell.toFixed(1)} m down, ${stopped} stopped, lowest ${low.toFixed(2)}`);
}
{ // the mountains come along
  const v = new THREE.Vector3(), rest = []; for (const r of [200, 1000, 5000, 20000]) { shift(r, MID, v); rest.push(r - v.x); } check('the mountains are never reached', rest.every((d) => d < 300), rest.map((d) => d.toFixed(0)).join(', ') + ' m nearer to them at most');
  const s = [100, 800, 6000].map((r) => { const e = 5; shift(r, MID, v); const a = v.y; shift(r + e, MID, v); return (v.y - a) / e; }); check('and go down with her', s[2] < -0.2 && s[2] > -0.4, s.map((x) => x.toFixed(2)).join(', '));
}
{ // there and back
  check('over the edge and back', border('yard', 127.5, 950) === 'wild' && border('yard', 100, 950) === 'yard' && border('yard', 0, BOX.z1) === 'wild' && border('wild', 127.5, 950) === 'wild' && border('wild', 120, 950) === 'yard' && border('wild', 0, 600) === 'hill' && !inVillage(130, 900) && outside(0, 900) === 0);
  const a = { at: 1, progress: { far: 900 } }, b = { at: 2, progress: { far: 300 } }; check('the furthest she has been is kept', merge(a, b).progress.far === 900);
}
{ // ridden, with the real board: hands off, from all round the village
  const out = []; let stuck = 0, low = 0, most = 0, short = 1e9;
  for (const [x, z, h] of [[135, 830, 1.57], [-135, 830, -1.57], [135, 1040, 1.2], [-135, 1040, -1.2], [-90, 1115, 0], [90, 1115, 0], [0, 1115, 0.2], [2000, 3010, 0.6]]) {
    const physics = new PhysicsWorld(), w = new Wild(physics), rider = new Rider(physics), s = rider.state; physics.slope = w.slope; physics.snow = w.map; physics.bumps = w.bumps; const p = new THREE.Vector3(x, heightAt(x, z) + 0.15, z); w.follow(p);
    rider.setOff(p, h, new THREE.Vector3(0, 1, 0), 8, 0); const d0 = outside(x, z); let slow = 0; // trees left out: this is about the land
    for (let i = 0; i < 120 * 25; i++) { w.terrain.follow(s.position.x, s.position.z - BOX.z0, 1); rider.input.tuck = s.speed < 7; physics.step(); if (i > 240) { if (s.speed < 1.5) slow++; most = Math.max(most, s.speed); low = Math.min(low, w.bumps.above(s.position, s.snow)); } }
    const went = outside(s.position.x, s.position.z) - d0; short = Math.min(short, went); if (slow > 120) stuck++; out.push(Math.round(went));
  }
  check('she never sticks fast out there', !stuck && short > 100, `in 25 s ${out.join(', ')} m further out, top ${(most * 3.6).toFixed(0)} km/h`); check('and never sinks through it', low > -0.5, `lowest ${low.toFixed(2)} m`);
}
process.exit(failed ? 1 : 0);
