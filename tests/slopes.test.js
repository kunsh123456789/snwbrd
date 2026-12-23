// Long Shadow and The Icebox: lanes, flats and wax, fallen trees, banked corners, the ice bridge, edges and flex. What Harold's Leap and The Washboard have is in rides.test.js. Run: npm run test:slopes
import * as THREE from 'three';
import { Orders } from '../src/story/Orders.js';
import { RUNS } from '../src/resort/runs.js';
import { world, go } from './ride.stub.js';

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const [green, blue, black, harold, washboard] = RUNS;
const free = (T, x, s, r) => T.things.every((t) => Math.hypot(t.x - x, t.s - s) > r + 0.4);
for (const g of [blue, black, harold, washboard]) {
  const { T, slope } = world(g), lay = g.style.lay; let low = 9, high = 0; for (const h of T.heights) { low = Math.min(low, h); high = Math.max(high, h); }
  check(`${g.name}: never under the solid slope`, low >= 0, `${low.toFixed(2)} to ${high.toFixed(1)} m`);
  let wide = 1e9; for (let s = 60; s < 740; s += 5) wide = Math.min(wide, T.half(s)); let far = 0; for (let s = 0; s < 800; s += 5) far = Math.max(far, Math.abs(T.centre(s)) + T.half(s) + 2); check(`${g.name}: wide, and inside the hill`, wide > 13 && far < 50, `${wide.toFixed(1)}, out to ${far.toFixed(1)}`);
  check(`${g.name}: nothing stands on the part`, free(T, T.lane(0, g.part.s), g.part.s, 5));
  const lands = T.features.filter((f) => f.type !== 'rollers').flatMap((f) => [0, 6, 12, 18, 24].map((d) => [T.lane(f.lane, f.s + f.run + d), f.s + f.run + d])); const bad = lands.filter(([x, s]) => !free(T, x, s, 1.6)); check(`${g.name}: room to land after every jump`, !bad.length, JSON.stringify(bad.map((b) => b.map(Math.round))));
  const rails = [...T.laid.rails, ...T.laid.cables].flatMap((r) => { const o = []; for (let d = -4; d < r.long + 4; d += 2) o.push([T.lane(r.lane, r.s + d), r.s + d]); return o; }), hit = rails.filter(([x, s]) => !free(T, x, s, 1.4)); check(`${g.name}: no tree on a rail`, !hit.length, JSON.stringify(hit.map((b) => b.map(Math.round))));
  const men = T.racks.flat().filter((m) => !free(T, m.x, m.s, 0.7)); check(`${g.name}: no snowman in a tree`, !men.length, JSON.stringify(men));
  if (g === blue || g === black) for (const lane of [1, 0]) { const r = go(g, lane === 1 ? 0.72 : 0.12, { board: { wax: true, teeth: g === black } }); check(`${g.name}: a way down lane ${lane}`, r.t < 60 && r.stop < 4, `${r.t.toFixed(1)} s, out by ${r.off.toFixed(1)}, corners ${r.walls.map((k) => k.toFixed(2))}, ${r.news.filter((n) => n === 'over' || n === 'in')}, ${Object.entries(r.at).filter(([k]) => k % 50 === 0).map(([k, v]) => `${k}:${v.toFixed(0)}`).join(' ')}`); }
}
{ // the long flats
  const [a, b] = blue.style.flats[0], bare = go(blue, 0.72, { from: a - 4, to: b, v: 22 }), wax = go(blue, 0.72, { from: a - 4, to: b, v: 22, board: { wax: true } });
  check('without wax the flats take for ever, but she never stops', bare.t > wax.t * 1.4 && !bare.stop && Math.min(...Object.values(bare.at).slice(1)) > 5, `${bare.t.toFixed(1)} s against ${wax.t.toFixed(1)} s`);
}
{ // a fallen tree
  const log = blue.style.lay.filter(([w]) => w === 'log')[1], from = log[1] - 26, hop = (d) => (r) => { const g = r.grind.on; if (g?.line.branches) { const b = g.line.branches.find((x) => x > g.u); if (b && b - g.u < d) r.input.jump = true; } };
  const into = go(blue, 0, { from, v: 17, to: log[1] + 60, tuck: false, board: { wax: true } }), over = go(blue, 0, { from, v: 17, to: log[1] + 60, tuck: false, board: { wax: true }, keys: hop(4.5) });
  check('into a branch and she is off', into.snags >= 1, into.snags); check('over them and she is not', over.snags === 0 && over.t < into.t, `${over.t.toFixed(1)} s against ${into.t.toFixed(1)} s`);
}
{ // edges, on ice, and in a corner
  const run = (board, lane = 0, v = 23) => go(black, lane, { from: 112, to: 184, v, tuck: false, board }), smooth = run({}), teeth = run({ teeth: true });
  check('teeth hold in the first corner where smooth edges slide away', teeth.drift < smooth.drift * 0.7, `${teeth.drift.toFixed(1)} m off her line against ${smooth.drift.toFixed(1)} m`);
  const inside = go(black, -0.3, { from: 112, to: 184, v: 23, tuck: false, board: { teeth: true } }), high = go(black, 1.35, { from: 112, to: 184, v: 23, tuck: false, board: { teeth: true } }); check('high up the wall is worth more than low down', (high.walls[0] ?? 0) > (inside.walls[0] ?? 0) + 0.3, `${high.walls[0]?.toFixed(2)} against ${inside.walls[0]?.toFixed(2)}`);
}
{ // the gorge
  const g = world(black).T.gorge, T = world(black).T; check('a deep one in the middle, none on the left', T.height(T.lane(0, g.from + 9), g.from + 9) < g.level - 4.5 && Math.abs(T.height(T.lane(1, g.from + 9), g.from + 9) - g.level) < 0.8);
  const ride = (lane, more) => go(black, lane, { from: g.from - 24, to: g.to + 45, v: 18, tuck: false, board: { teeth: true }, ...more }), a = ride(0), breaks = a.news.filter((n) => n === 'fall').length; check('over the bridge, and it breaks behind her', a.news.includes('over') && !a.news.includes('in') && breaks > 6, `${breaks} slabs`);
  const slow = ride(0, { v: 7, dawdle: (d) => d > g.from + 2 && d < g.to }); check('dawdling, it breaks under her', slow.news.includes('in') && !slow.news.includes('over'), slow.news.filter((n) => n !== 'crack' && n !== 'fall').join() + JSON.stringify(slow.at)); check('and she can ride out of there', slow.t < 40, `${slow.t.toFixed(1)} s`);
  const jump = ride(-0.72, { v: 21 }); check('on the right there is a jump over most of it', jump.t < 12 && !jump.news.length, `${jump.t.toFixed(1)} s`); a.bridge.reset(); check('on the next ride it stands again', a.bridge.deck(T.lane(0, g.from + 20), g.from + 20) === g.level);
}
{ // what she wants
  const o = new Orders(), jumps = [{ s: 100, x: 2 }], racks = [{ s: 104, x: -9 }], at = (s) => o.update(0.1, { jumps, racks, x: 0, s, speed: 15 }); o.rest = 0; check('jump, now', at(50) === 'jump'); check('a hop is not a jump, a jump is', !o.landed(0.2, 110) && !o.landed(1, 90) && o.landed(0.9, 118));
  o.rest = 0; check('then the snowmen', at(50) === 'men' && !o.bowled(false) && o.bowled(true)); o.rest = 0; at(50); check('or not', at(200) === 'ignored');
}
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
