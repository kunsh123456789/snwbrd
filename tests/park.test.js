// Rails, fences, coins, drifts and long flips. Run: npm run test:park
import { initPhysics, PhysicsWorld } from '../src/physics/PhysicsWorld.js';
import { Slope } from '../src/sim/Slope.js';
import { SnowMap } from '../src/sim/SnowMap.js';
import { Terrain } from '../src/sim/Terrain.js';
import { Bumps } from '../src/sim/Bumps.js';
import { Obstacles } from '../src/sim/Obstacles.js';
import { Park } from '../src/sim/Park.js';
import { Rider } from '../src/sim/Rider.js';
import { RUNS, FIRST } from '../src/resort/runs.js';
import { Tricks, HOT } from '../src/tricks/Tricks.js';

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
await initPhysics();
const OFF = { dir: '', grab: false, flip: false, whirl: false, wild: false, holding: false, whirling: false, jump: false };

function world(seed, style) {
  const physics = new PhysicsWorld(), slope = physics.slope = new Slope(physics), terrain = new Terrain(slope.cfg, seed), map = physics.snow = new SnowMap(slope.cfg);
  terrain.generate(seed, style); map.patches = terrain.patches; map.setMode('mixed'); const bumps = physics.bumps = new Bumps(slope, true, terrain); new Obstacles(physics, slope, terrain, bumps);
  const park = physics.park = new Park(slope, terrain, bumps), rider = new Rider(physics), log = [], banked = [];
  const tricks = new Tricks(rider, { on: (what, v) => { log.push(what); if (what === 'banked') banked.push(v); } });
  const W = { physics, slope, terrain, park, rider, tricks, log, banked, s: rider.state,
    /** Put her at x, s going straight down (or `aim` radians off it) at v m/s. */
    at(x, s, v, aim = 0, up = 0.05) { rider.resetOnSlope(slope, x, s, up); rider.updateState(); const d = slope.downhill, f = { x: Math.sin(aim) * v, y: d.y * v * Math.cos(aim), z: d.z * v * Math.cos(aim) }; rider.body.setLinvel(f, true); rider.updateState(); tricks.reset(); log.length = banked.length = 0; },
    step(k = {}) { Object.assign(rider.input, { steer: k.steer ?? 0, tuck: !!k.tuck, brake: !!k.brake }); if (k.press) rider.input.jump = true; tricks.update(physics.dt, { ...OFF, ...k }); physics.step(); rider.updateState(); for (const c of park.collect(rider.state.position.clone().addScaledVector(rider.state.up, 0.7), slope.distanceAlong(rider.state.position))) tricks.coin(c.big); },
    run(secs, play = () => ({})) { let up = 1; for (let i = 0; i < secs * 120; i++) { W.step(play(i / 120, W) ?? {}); up = Math.min(up, rider.state.up.y); } return up; } };
  return W;
}
const names = (W) => W.banked.map((c) => c.items.map((i) => i.label).join(' + ')).join(' | ');

{ // what is laid out
  const rows = []; let clash = 0;
  for (const r of [...RUNS, FIRST, ...[1, 7, 99, 1234].map((seed) => ({ name: `#${seed}`, seed }))]) {
    const W = world(r.seed, r.style), P = W.park, rails = P.lines.filter((l) => l.kind !== 'fence'); rows.push(`${r.name} ${rails.length} rails ${P.total} coins`);
    for (const l of rails) for (const [x, s] of l.at) if (W.terrain.things.some((t) => Math.hypot(t.x - x, t.s - s) < 1.6)) clash++;
    if (!P.total || !P.coins.some((c) => c.big) || (r !== FIRST && !rails.length)) clash++;
    if (r === FIRST && P.coins.some((c) => c.s < FIRST.style.from)) clash++; // the lessons come first
  }
  check('every hill has rails, coins and one golden pig, clear of the trees', !clash, rows.join(', '));
  const a = world(24, RUNS[0].style).park.coins, b = world(24, RUNS[0].style).park.coins; check('and the same ones every time', a.length === b.length && a.every((c, i) => c.p.distanceTo(b[i].p) < 1e-6));
}
const green = world(RUNS[0].seed, RUNS[0].style), rail = green.park.lines.find((l) => l.kind === 'rail'), aim = Math.atan2(rail.at[2][0] - rail.at[0][0], 4);
const lead = (l, back) => [l.at[0][0] - Math.tan(aim) * back, l.at[0][1] - back];
{ // straight onto the low end
  green.at(...lead(rail, 5), 12, aim); let on = 0, high = 0; const up = green.run(6, () => { if (green.rider.grind.on) { on++; high = Math.max(high, green.physics.bumps.above(green.s.position, green.s.snow)); } });
  check('she can ride straight onto a rail, and off its end', on > 60 && high > 0.55 && /50-50/.test(names(green)) && up > 0.85 && green.banked[0]?.score > 300, `${names(green)} ${green.banked[0]?.score}, ${(on / 120).toFixed(1)} s, upright ${up.toFixed(2)}`);
}
{ // jumped onto, turned on it, flipped out of
  green.at(...lead(rail, 9), 12, aim); let was = null, off = 0; const styles = new Set();
  const up = green.run(7, (t) => { const g = green.rider.grind.on; if (g) styles.add(g.style); if (was && !g) off = t; was = g; return { press: t < 0.01, jump: t < 0.05, dir: g ? (g.t < 0.25 ? '' : 'A') : '', flip: !!g && g.t > 0.72 && g.t < 0.73 }; });
  check('she can jump on, turn sideways on it and flip off', styles.has('board') && /Boardslide/.test(names(green)) && /Heelflip/.test(names(green)) && !green.log.includes('sketchy') && up > 0.8, `${names(green)} ${green.banked[0]?.score}`);
}
{ // the side fence
  const f = green.park.lines.find((l) => l.kind === 'fence' && l.inward < 0); let i = 20; const x = f.at[i][0] - 0.75, s = f.at[i][1], a = Math.atan2(f.at[i + 2][0] - f.at[i][0], 12);
  green.at(x, s, 13, a, 1.7); let on = 0; const up = green.run(8, () => { if (green.rider.grind.on) on++; return {}; }), q = green.slope.distanceAlong(green.s.position);
  check('the side fence can be ridden, and throws her back onto the run', on > 100 && Math.abs(green.s.position.x - green.terrain.centre(q)) < green.terrain.half(q) + 1.8 && up > 0.8 && /50-50/.test(names(green)), `${(on / 120).toFixed(1)} s, ${(green.terrain.half(q) + 2 - Math.abs(green.s.position.x - green.terrain.centre(q))).toFixed(1)} m inside it after`);
}
{ // still in the middle of a flip when she comes down on a rail
  green.at(...lead(rail, -4), 13, aim, 2.2); const up = green.run(4, (t) => ({ whirl: t < 0.02 })); const bad = green.log.includes('sketchy') || !green.log.includes('rail');
  check('coming down on a rail badly is a bad landing', bad && up > 0.5, green.log.join(' '));
}
{ // coins
  const c = green.park.coins, first = c.findIndex((x, i) => c.slice(i, i + 5).every((y, k) => !k || (y.s - c[i + k - 1].s < 3.6 && Math.abs(y.x - c[i + k - 1].x) < 1))); green.park.reset();
  green.at(c[first].x, c[first].s - 3, 9); green.run(2); check('riding through coins collects them once', green.park.found >= 3 && green.tricks.coins === green.park.found && green.tricks.score === 50 * green.park.found, `${green.park.found}, ${green.tricks.score} points`);
  green.tricks.item('x', 1); green.tricks.item('y', 1); const was = green.tricks.score; green.tricks.coin(); check('and they are worth more in a combo', green.tricks.score - was === 100); green.tricks.reset();
}
{ // drift
  green.at(0, 60, 15); let low = 99, after = 0; green.run(3.4, (t) => { if (t > 1.1 && t < 1.15) low = green.s.speed; if (t > 1.5 && t < 1.55) after = green.s.speed; return { brake: t < 1.1, steer: t < 1.1 ? 1 : 0 }; });
  check('a powerslide lets go with a shove', green.log.includes('charged') && after > low + 1.5, `${low.toFixed(1)} -> ${after.toFixed(1)} m/s, ${names(green)}`);
}
{ // the key held through a big jump
  const big = (hold) => { green.at(0, 60, 16, 0, 14); const up = green.run(7, (t) => ({ whirl: t < 0.02, whirling: t < hold })); return [names(green), up, green.log.filter((x) => x === 'round').length, green.log.includes('sketchy')]; }, once = big(0), held = big(3);
  check('holding the flip key goes round again while there is time', /^Backflip/.test(once[0]) && /^(Double|Triple|Quad) backflip/.test(held[0]) && held[2] >= 2 && !held[3] && held[1] > 0.8, `${once[0]} | ${held[0]}, ${held[2]} rounds`);
}
{ // on fire, and a long combo has less time
  const t = green.tricks; t.reset(); const wide = t.chain; for (let i = 0; i < 9; i++) t.item(`x${i}`, 100); t.update(1 / 120, OFF); const hot = t.hot && t.times >= HOT; t.bank(); t.update(1 / 120, OFF); check('eight times and she is on fire, until it is banked', hot && !t.hot && wide > t.chain - 1e-9 && green.log.includes('hot') && green.log.includes('cold')); }
{ // somebody plain playing all the way down each run
  const rows = []; let bad = 0;
  for (const r of [...RUNS, { name: '#99', seed: 99 }]) {
    const W = world(r.seed, r.style), T = W.terrain; W.at(0, 8, 2); let t = 0, down = 0, nextJump = 2, k = 0, longest = 0; const keys = ['flip', 'whirl', 'grab'], dirs = ['', 'W', 'S', 'A', 'D', 'SA'];
    for (; t < 110 && W.slope.distanceAlong(W.s.position) < 775; t += 1 / 120) {
      const s = W.slope.distanceAlong(W.s.position), rail = W.park.lines.find((l) => l.kind !== 'fence' && l.from > s && l.from < s + 26), to = rail ? rail.at[0][0] : T.centre(s + 14), want = Math.atan2(to - W.s.position.x, rail ? rail.from - s + 1 : 14), have = Math.atan2(W.s.velocity.x, W.slope.along(W.s.velocity)), steer = W.s.grounded ? Math.max(-1, Math.min(1, (have - want) * 3)) : 0;
      if (W.s.up.y < 0.2) down++;
      const press = !rail && t > nextJump && W.s.grounded, key = keys[k % 3]; if (press) { nextJump = t + 2.6; k++; }
      W.step({ steer, tuck: Math.floor(t) % 2 === 0, [key]: press, dir: dirs[k % 6], press: press && k % 2 === 0, jump: t < nextJump - 2.2, holding: key === 'grab' && t < nextJump - 1.9 });
      longest = Math.max(longest, W.tricks.times);
    }
    W.tricks.bank(); const best = Math.max(...W.banked.map((c) => c.score)); rows.push(`${r.name}: ${Math.round(W.tricks.score)} pts, best ${best} × ${longest}, ${W.park.found}/${W.park.total} coins, ${W.log.filter((x) => x === 'rail').length} rails, ${W.log.filter((x) => x === 'perfect').length} perfect of ${W.log.filter((x) => x === 'landed').length}, ${W.log.filter((x) => x === 'sketchy').length} sketchy, ${t.toFixed(0)} s`);
    if (t > 109 || !(W.tricks.score > 1000) || Number.isNaN(W.tricks.score)) bad++;
  }
  check('played plainly, every run gets to the bottom with points on the board', !bad, `\n      ${rows.join('\n      ')}`);
}
console.log(failed ? `${failed} failed` : 'all good'); process.exit(failed ? 1 : 0);
