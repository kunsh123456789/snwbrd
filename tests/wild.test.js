// The land outside the village: the same every time, joined to the village without a step, downhill for ever, and no place to be stuck. Run: npm run test:wild
import * as THREE from 'three';
import { initPhysics, PhysicsWorld } from '../src/physics/PhysicsWorld.js';
import { Rider } from '../src/sim/Rider.js';
import { BOX, ground, outside, shift, inVillage } from '../src/wild/land.js';
import { Wild, border, heightAt, jumpsNear, patch, TILE_M } from '../src/wild/Wild.js';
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
  check('it goes down whichever way she leaves, for 20 km', up < n * 0.02 && high < 0.6, `over 200 m from ${low.toFixed(2)} to ${high.toFixed(2)} down for each across; flat in ${up} of ${n} places`);
}
{ // the tiles she rides on are the land, wherever she comes from
  const w = new Wild(new PhysicsWorld()), T = w.terrain; let off = 0; const see = (x, s) => { T.follow(x, s, 999); for (let i = 0; i < 40; i++) { const u = x + (i % 8 - 4) * 9.3, v = s + (Math.floor(i / 8) - 2) * 11.7, a = Math.floor(u * 2 - 0.5) / 2 + 0.25, b = Math.floor(v * 2 - 0.5) / 2 + 0.25; off = Math.max(off, Math.abs(T.height(a, b) + w.slope.origin.y - heightAt(a, b + BOX.z0))); } };
  for (let k = 0; k < 40; k++) see(180 + k * 21, 200 + k * 13); see(-9000, 12000); see(200, 200);
  check('the tiles are the land, also after a long way round', off < 0.002, `${off.toFixed(4)} m`);
  const t0 = performance.now(); let made = 0; for (let k = 0; k < 60; k++) { T.make(1000 + k, 7); made++; } const ms = (performance.now() - t0) / made; check('one tile is made quickly', ms < 4, `${ms.toFixed(2)} ms for ${TILE_M} m`);
}
{ // the same place always looks the same, and nothing stands where a jump throws her
  const at = JSON.stringify(patch(22, 41)), jumps = jumpsNear(900, 1600, 300); check('the same trees every time', at === JSON.stringify(patch(22, 41)) && patch(22, 41).length > 0);
  let bad = 0; for (const f of jumps) for (let j = Math.floor(f.z / 32) - 2; j <= f.z / 32 + 2; j++) for (let i = Math.floor(f.x / 32) - 2; i <= f.x / 32 + 2; i++) for (const t of patch(i, j)) { const x = t.x - f.x, z = t.z - f.z, u = x * f.dir.x + z * f.dir.z, v = Math.abs(x * f.dir.z - z * f.dir.x); if (u > -18 && u < 24 && v < f.half + 1) bad++; }
  check('jumps, and nothing in the way of them', jumps.length > 20 && !bad, `${jumps.length} in 300 m, ${bad} in the way`);
}
{ // the mountains come along
  const v = new THREE.Vector3(), rest = []; for (const r of [200, 1000, 5000, 20000]) { shift(r, MID, v); rest.push(r - v.x); } check('the mountains are never reached', rest.every((d) => d < 300), rest.map((d) => d.toFixed(0)).join(', ') + ' m nearer to them at most');
  const s = [100, 800, 6000].map((r) => { const e = 5; shift(r, MID, v); const a = v.y; shift(r + e, MID, v); return (v.y - a) / e; }); check('and go down with her', s[2] < -0.2 && s[2] > -0.3, s.map((x) => x.toFixed(2)).join(', '));
}
{ // there and back
  check('over the edge and back', border('yard', 127.5, 950) === 'wild' && border('yard', 100, 950) === 'yard' && border('yard', 0, BOX.z1) === 'wild' && border('wild', 127.5, 950) === 'wild' && border('wild', 120, 950) === 'yard' && border('wild', 0, 600) === 'hill' && !inVillage(130, 900) && outside(0, 900) === 0);
  const a = { at: 1, progress: { far: 900 } }, b = { at: 2, progress: { far: 300 } }; check('the furthest she has been is kept', merge(a, b).progress.far === 900);
}
{ // ridden, with the real board: hands off, from all round the village
  const out = []; let stuck = 0, low = 0, most = 0, short = 1e9;
  for (const [x, z, h] of [[135, 830, 1.57], [-135, 830, -1.57], [135, 1040, 1.2], [-135, 1040, -1.2], [-90, 1115, 0], [90, 1115, 0], [0, 1115, 0.2], [2000, 3000, 0.6]]) {
    const physics = new PhysicsWorld(), w = new Wild(physics), rider = new Rider(physics), s = rider.state; physics.slope = w.slope; physics.snow = w.map; physics.bumps = w.bumps; const p = new THREE.Vector3(x, heightAt(x, z) + 0.15, z); w.follow(p);
    rider.setOff(p, h, new THREE.Vector3(0, 1, 0), 8, 0); const d0 = outside(x, z); let slow = 0; // trees left out: this is about the land
    for (let i = 0; i < 120 * 25; i++) { w.terrain.follow(s.position.x, s.position.z - BOX.z0, 1); rider.input.tuck = s.speed < 7; physics.step(); if (i > 240) { if (s.speed < 1.5) slow++; most = Math.max(most, s.speed); low = Math.min(low, w.bumps.above(s.position, s.snow)); } }
    const went = outside(s.position.x, s.position.z) - d0; short = Math.min(short, went); if (slow > 120) stuck++; out.push(Math.round(went));
  }
  check('she never sticks fast out there', !stuck && short > 100, `in 25 s ${out.join(', ')} m further out, top ${(most * 3.6).toFixed(0)} km/h`); check('and never sinks through it', low > -0.4, `lowest ${low.toFixed(2)} m`);
}
process.exit(failed ? 1 : 0);
