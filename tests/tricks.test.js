// Tricks: what the keys do, what lands and what it is worth. Run: npm run test:tricks
import * as THREE from 'three';
import { initPhysics, PhysicsWorld } from '../src/physics/PhysicsWorld.js';
import { Slope } from '../src/sim/Slope.js';
import { SnowMap } from '../src/sim/SnowMap.js';
import { Terrain } from '../src/sim/Terrain.js';
import { Bumps } from '../src/sim/Bumps.js';
import { Rider } from '../src/sim/Rider.js';
import { START } from '../src/config.js';
import { FIRST } from '../src/resort/runs.js';
import { hardness, Tricks, PIPS } from '../src/tricks/Tricks.js';
import { GRABS, FLIPS, WHIRLS, WILD } from '../src/tricks/moves.js';
import { RunScore, clock, rank } from '../src/run/RunScore.js';
import { Save } from '../src/core/Save.js';
import { mirrored } from '../src/tricks/TrickPose.js';

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
await initPhysics();
const OFF = { dir: '', grab: false, flip: false, whirl: false, wild: false, holding: false, jump: false };

/** Glide down an easy slope for 3 s, then `play(t, rider, tricks)` gives the keys (`until`: stop once a combo is in): { steer, press (Space, once), ...keys }. */
function go(seconds, play, pips = 1, until = false) {
  const physics = new PhysicsWorld(), slope = physics.slope = new Slope(physics), terrain = new Terrain(slope.cfg, FIRST.seed), map = physics.snow = new SnowMap(slope.cfg);
  terrain.generate(FIRST.seed, FIRST.style); map.patches = terrain.patches; map.setMode('packed');
  physics.bumps = new Bumps(slope, true, terrain);
  const rider = new Rider(physics), s = rider.state, log = [], out = { rider, log, air: 0, high: 0, up: 1, started: [], banked: [], sketchy: 0 };
  const tricks = out.tricks = new Tricks(rider, { on: (what, v) => { log.push(what); if (what === 'trick') out.started.push(v.name); if (what === 'banked') out.banked.push(v); if (what === 'sketchy') out.sketchy++; } });
  tricks.pips = pips;
  rider.resetOnSlope(slope, START.position.x, START.position.z, START.heightAboveSurface); rider.updateState();
  const step = (keys = {}) => {
    Object.assign(rider.input, { steer: keys.steer ?? 0, tuck: false, brake: false }); if (keys.press) rider.input.jump = true;
    tricks.update(physics.dt, { ...OFF, ...keys }); physics.step(); rider.updateState();
  };
  for (let t = 0; t < 3; t += physics.dt) step();
  const n = Math.round(seconds / physics.dt), begun = new Set();
  for (let i = 0; i < n && !(until && out.banked.length && s.grounded); i++) {
    const t = i * physics.dt, k = play(t, rider, tricks) ?? {};
    for (const key of ['press', 'grab', 'flip', 'whirl', 'wild']) if (k[key]) { if (begun.has(key + k[key])) k[key] = false; else begun.add(key + k[key]); } // a key goes down once
    step(k);
    if (!s.grounded) { out.air += physics.dt; out.high = Math.max(out.high, physics.bumps.above(s.position, s.snow)); }
    out.up = Math.min(out.up, s.up.dot(slope.normal));
  }
  out.names = out.banked.map((c) => c.items.map((i) => i.label).join(' + ')).join(' | ');
  return out;
}

const tap = go(3, (t) => ({ press: true, jump: t < 0.05 })), hold = go(3, (t) => ({ press: true, jump: t < 0.5 }));
check('holding Space jumps higher than a tap', hold.high > tap.high * 1.6 && hold.air > tap.air + 0.3, `${tap.high.toFixed(1)} m ${tap.air.toFixed(2)} s, held ${hold.high.toFixed(1)} m ${hold.air.toFixed(2)} s`);
check('and she lands it upright', hold.up > 0.85, hold.up.toFixed(2));
{ const r = go(4, () => ({ flip: true })); check('a board flip from the snow hops by itself and lands', r.names === 'Kickflip' && !r.sketchy && r.tricks.score > 0, `${r.names} ${r.tricks.score}`); }
{ const r = go(4, (t) => ({ press: true, jump: t < 0.4, grab: t > 0.25, holding: t > 0.25 && t < 0.7, dir: 'A' })); check('a grab let go in time lands', r.names === 'Method' && !r.sketchy, `${r.names} ${r.tricks.score}`); }
{ const r = go(4, (t) => ({ press: true, jump: t < 0.4, grab: t > 0.25, holding: t > 0.25 && t < 3 })); check('a grab held into the snow does not', r.sketchy === 1 && r.up > 0.7, `${r.names} ${r.tricks.score}`); }
{ const r = go(4, (t) => ({ press: true, jump: t < 0.4, steer: t > 0.05 && t < 0.95 ? 1 : 0, grab: t > 0.25, holding: t > 0.25 && t < 0.7, whirl: t > 0.2, dir: 'A' }));
  check('a spin, a flip and a grab count together', /Cork/.test(r.names) && /Method/.test(r.names) && /\d{3}/.test(r.names) && !r.sketchy, `${r.names} ${r.tricks.score}`); }
{ const r = go(5, () => ({ wild: true })); check('a wild trick uses up a bar', /^Throne/.test(r.names) && r.tricks.pips === 0 && !r.sketchy, `${r.names} ${r.tricks.score}`);
  const none = go(3, () => ({ wild: true }), 0); check('and there is none without one', !none.started.length && none.log.includes('empty') && none.air < 0.2); }
{ const r = go(8, (t) => ({ flip: t < 0.1, holding: t > 1 && t < 2.6, whirl: t > 2.6 })); check('riding on one end links two jumps into one combo', r.banked.length === 1 && r.names.startsWith('Kickflip + Tail press + Backflip'), `${r.names} ${r.tricks.score}`); }
{ let turned = 0, last = 0; const r = go(4, (t, rider) => { const s = rider.state; if (t < 1.4) turned += s.angularVelocity.dot(s.up) / 120; last = Math.abs(s.slipAngle); return { holding: t < 1.4, steer: t < 1.4 ? 1 : 0, dir: 'D' }; });
  check('and A or D spins her on it', Math.abs(turned) > 5 && /Butter (360|540)/.test(r.names) && last < 0.2 && r.rider.state.speed > 6 && r.up > 0.8, `${r.names}, ${(turned * 57.3).toFixed(0)} deg, ${r.rider.state.speed.toFixed(1)} m/s after`); }
{ const apart = go(26, (t) => ({ flip: t % 5 < 0.05 ? `k${Math.floor(t / 5)}` : false })), p = apart.banked.map((c) => c.score); check('the same trick over and over is worth less', p.length > 3 && p.every((v, i) => !i || v <= p[i - 1]) && p.at(-1) < p[0] * 0.6, p.join(' '));
  const close = go(12, (t) => ({ flip: t < 7 && t % 2 < 0.05 ? `k${Math.floor(t / 2)}` : false })); check('jumps close together are one combo, and repeats add less to it', close.banked.length === 1 && close.banked[0].items.filter((i) => i.name === 'Kickflip').length === 4 && close.banked[0].mult < 4, `${close.names} × ${close.banked[0]?.mult} = ${close.banked[0]?.score}`); }
{ const r = go(1, () => ({})); r.tricks.pips = 0; for (let i = 0; i < 9; i++) { r.tricks.item(`x${i}`, 2000); r.tricks.bank(); } check('the meter fills and stops at its bars', r.tricks.pips === PIPS && r.tricks.fill === 0); }
// Every trick from one held jump on easy snow: it starts, finishes and lands.
for (const [kind, set] of Object.entries({ flip: FLIPS, whirl: WHIRLS, wild: WILD })) {
  const rough = []; let i = 0, most = 0;
  for (const dir in set) { const r = go(6, (t) => ({ [kind]: true, press: true, jump: t < 0.5, dir }), 1, true); i++; most = Math.max(most, r.air); if (r.sketchy || r.banked.length !== 1 || !r.names.includes(set[dir].name)) rough.push(`${set[dir].name}: ${r.names || '-'}${r.sketchy ? ' sketchy' : ''}`); }
  check(`every ${kind} trick lands from one jump`, !rough.length, rough.join(', ') || `${i}, longest ${most.toFixed(1)} s in the air`);
}
{ // led by the other end is a mirror image, and back again is the same
  const all = [...Object.values(GRABS).map((m) => m.pose), ...Object.values(FLIPS).map((m) => m.pose()), ...Object.values(WHIRLS).map((m) => m.pose), ...Object.values(WILD).flatMap((m) => [0, 0.3, 0.6, 1].map((u) => m.pose(u, u)))];
  const numbers = (o) => JSON.stringify(o, (k, v) => (typeof v === 'number' ? +v.toFixed(6) || 0 : v && !Array.isArray(v) && typeof v === 'object' ? Object.fromEntries(Object.entries(v).sort()) : v));
  const bad = all.filter((p) => { const q = structuredClone(p); if (q.body) q.body.yaw ??= 0; return numbers(mirrored(mirrored(q))) !== numbers(q); }); check('every pose has a mirror image', !bad.length && !/null|NaN/.test(JSON.stringify(all)), `${all.length} poses`); }
{ // how hard a landing is, and what perfect ones in a row are worth
  const at = [[0.5, 0.1], [1.5, 0.35], [3, 0.8], [5, 1.3], [7.5, 2.2]].map((x) => hardness(...x)); check('bigger drops land harder', at.every((x, i) => !i || x > at[i - 1] + 0.05) && at[0] < 0.05 && at.at(-1) === 1, at.map((x) => x.toFixed(2)).join(' '));
  const touches = [], fine = [], pushes = [], state = { grounded: true, velocity: new THREE.Vector3(0, -4, 15), groundNormal: new THREE.Vector3(0, 1, 0), slipAngle: 0, speed: 15, mass: 70 }, t = new Tricks({ state, input: {}, grind: null, applyImpulse() {} }, { on: (w, v) => { if (w === 'touch') touches.push(v); if (w === 'perfect') fine.push(v); if (w === 'burst') pushes.push(v); } });
  const jump = (slip, trick = true) => { t.combo = null; t.paid = 0; t.jumped = []; if (trick) t.item('Test', 100); t.flew = t.lastEnd = 1; t.fall = 4; state.slipAngle = slip; t.land(); return t.combo?.items.at(-1); };
  const a = jump(0), b = jump(0), c = jump(0); check('perfect ones in a row count up', fine.join() === '1,2,3' && c.points > a.points * 1.4 && c.label === 'Perfect × 3', `${a.points} ${b.points} ${c.points}`); check('and push harder each time', pushes[1] > pushes[0] && pushes[2] > pushes[1], pushes.map((x) => x.toFixed(1)).join(' '));
  jump(0.4); jump(0); check('one that is a little off starts the row again', fine.at(-1) === 1); jump(0, false); jump(0); check('a plain jump does not', fine.at(-1) === 2); jump(1.2); jump(0); check('a bad one does', fine.at(-1) === 1);
  check('every landing is felt, with a trick or without', touches.length === 9 && touches.filter((x) => !x.clean).length === 1, `${touches.length}`);
}
{ // the shove after a clean landing: speed 0.6 s after touching down, less what it was then
  const gain = (play, pips) => { let was = false, at = 0, v0 = 0, got = null; const r = go(5, (t, rider, tr) => { const s = rider.state, up = !s.grounded; if (was && !up && tr.flew > 0.25 && !at) { at = t; v0 = s.speed; } was = up; if (at && got === null && t > at + 0.6) got = s.speed - v0; return play(t); }, pips); return { got: got ?? NaN, r }; };
  const plain = gain(() => ({})), hop = gain((t) => ({ press: true, jump: t < 0.5 })), trick = gain((t) => ({ flip: true, jump: t < 0.5 })), wild = gain(() => ({ wild: true })), bad = gain((t) => ({ press: true, jump: t < 0.4, grab: t > 0.25, holding: t > 0.25 && t < 3 }));
  const n = (r) => r.r.log.filter((x) => x === 'burst').length;
  check('a clean jump ends in a shove', hop.got > 0.9 && n(hop) === 1, `${hop.got.toFixed(1)} m/s`);
  check('a trick gives more, a wild one more still', trick.got > hop.got + 0.2 && wild.got > trick.got, `${trick.got.toFixed(1)}, ${wild.got.toFixed(1)} m/s`);
  check('a bad landing gives none, nor does just riding', bad.got < 0.3 && /^trick,(soon,)?touch,sketchy,banked(?!,burst)/.test(bad.r.log.join()) && !n(plain), `${bad.got.toFixed(1)} m/s`);
  const many = go(20, (t) => ({ press: `j${Math.floor(t / 1.6)}`, jump: t % 1.6 < 0.4 })); check('jumping all the way down stays rideable', many.up > 0.6 && many.rider.state.speed < 32, `${(many.rider.state.speed * 3.6).toFixed(0)} km/h`);
}
{ // what a whole run comes to
  const r = new RunScore(), ride = (time, combos) => { r.start({ id: 'green', name: 'Snowdrop' }); for (let i = 0; i < time * 10; i++) r.step(0.1, 10 + i % 7); combos.forEach((c) => r.banked(c)); };
  const c = (score, sketchy, ...names) => ({ score, sketchy, items: names.map((label) => ({ label })) });
  ride(40, [c(500, false, 'Indy', 'Kickflip'), c(60, true, 'Indy')]); const a = r.finish();
  check('a run adds up tricks and time', a.points === 560 && a.bonus === 800 && a.total === 1360 && a.top === 16, `${a.points} + ${a.bonus}`);
  check('a sketchy landing counts for little', a.tricks === 2 && a.best === 500 && a.bestName === 'Indy + Kickflip');
  check('nothing counts after the line', r.finish() === null && (r.banked(c(900, false, 'x')), r.step(1, 90), r.done.points === 560));
  ride(35, []); const b = r.finish(a.keep);
  check('the best points and the best time are kept apart', !b.newBest && b.newTime && b.keep.points === 1360 && Math.abs(b.keep.time - 35) < 0.2);
  ride(200, []); check('slow is no worse than nothing', r.finish(a.keep).total === 0);
  r.start(); r.cancel(); check('giving up shows nothing', r.finish() === null);
  check('the clock reads right', clock(36.15) === '0:36.15' && clock(65.004) === '1:05.00', clock(36.15));
  const box = {}, store = { getItem: (k) => box[k] ?? null, setItem: (k, v) => { box[k] = v; } }, save = new Save(store); save.note({ runs: { ...save.progress.runs, green: a.keep } });
  check('bests are remembered, and restarting clears them', new Save(store).progress.runs.green.points === 1360 && (save.restart(), !Object.keys(new Save(store).progress.runs).length));
}
{ // the results sheet
  const r = new RunScore(); r.start?.({ id: 'x', name: 'X' }); r.on = true; r.gotPig({ score: 2500 });
  r.banked({ items: [...'abcdef'].map((l) => ({ label: l })).concat({ label: 'Perfect landing', bonus: true }), score: 9000, mult: 7 });
  check('the pig, real tricks and the longest multiplier are counted', r.points === 11500 && r.pig && r.tricks === 6 && r.times === 7 && r.bestName.length < 40, `${r.points} ${r.bestName}`);
  check('a rank for every total, and how far the next one is', rank(0).rank === 'D' && rank(34999).rank === 'B' && rank(34999).next.short === 1 && rank(1e6).rank === 'SS' && !rank(1e6).next);
}

{ // letting go of a grab at the last moment
  const grab = (off) => go(4, (t) => ({ press: true, jump: t < 0.4, grab: t > 0.25, holding: t > 0.25 && t < off, dir: 'A' }));
  const probe = grab(0.7), down = 0.7 + (probe.tricks.flew - probe.tricks.let); // when the board is down again
  const r = Object.fromEntries([0.6, 0.3, 0.1, 0.03].map((g) => [g, grab(down - g)])), has = (g) => /Late release|Last second/.exec(r[g].names)?.[0] ?? '';
  check('letting go of a grab late is worth something, last of all most', !has(0.6) && has(0.3) === 'Late release' && has(0.1) === 'Last second' && has(0.03) === 'Last second' && r[0.1].tricks.score > r[0.3].tricks.score && r[0.3].tricks.score > r[0.6].tricks.score, Object.entries(r).map(([g, x]) => `${g} s: ${x.names} ${x.tricks.score}`).join(' | '));
  check('and none of them stumbles, or loses the perfect landing for it', Object.values(r).every((x) => !x.sketchy) && [0.3, 0.1, 0.03].every((g) => /Perfect/.test(r[g].names)));
  check('she is told once, in time to do it', Object.values(r).slice(1).every((x) => x.log.filter((w) => w === 'soon').length <= 1) && r[0.1].log.includes('soon') && r[0.1].log.indexOf('soon') < r[0.1].log.indexOf('let'));
  const over = grab(down + 0.1); check('a moment too long and it is lost', over.sketchy === 1 && !/Late|Last/.test(over.names));
  const short = go(4, (t) => ({ press: true, jump: t < 0.4, grab: t > down - 0.33, holding: t > down - 0.33 && t < down - 0.05 })); check('a short one she has let go of does not trip her', !short.sketchy, short.names);
}
{ // near misses: how close, how many in a row, and what does not count
  const { Shave, closeness, shaveBurst } = await import('../src/sim/Shave.js');
  const past = (things, { x = 0, v = 16, high = 0, hit = null, to = 60, dawdle = 0 } = {}) => { const got = [], S = new Shave((e) => got.push(e)); let s = 0, u = v; for (; s < to; s += u / 120) { if (hit !== null && s > hit) u = v * 0.5; S.step(1 / 120, things, x, s, high, u); } return got; };
  const T = (x, s, more = {}) => ({ kind: 'tree', x, s, size: 1, ...more });
  const far = past([T(1.7, 20)]), near = past([T(0.75, 20)]);
  check('the closer to the tree, the more it counts', far.length === 1 && near.length === 1 && near[0].k > 0.8 && far[0].k < 0.2, `${far[0]?.k.toFixed(2)} and ${near[0]?.k.toFixed(2)}`);
  check('and the harder the push; slalom trees most', shaveBurst(near[0].k) > shaveBurst(far[0].k) + 1 && shaveBurst(1, 1, true) > shaveBurst(1) + 1 && closeness(9) === 0, `${shaveBurst(far[0].k).toFixed(1)} and ${shaveBurst(near[0].k).toFixed(1)} m/s`);
  check('not from two metres off, slowly, or over the top', !past([T(2.4, 20)]).length && !past([T(1, 20)], { v: 9 }).length && !past([T(1, 20)], { high: 6 }).length && !past([T(1, 20, { kind: 'rock' })], { high: 1.5 }).length);
  check('nor for running into it', !past([T(0.6, 20)], { hit: 19.5 }).length);
  const row = past([14, 28, 42, 56].map((s, i) => T(i % 2 ? 1 : -1, s, { slalom: true })), { to: 70 }); check('they build up in a row', row.map((e) => e.n).join() === '1,2,3,4' && row.every((e) => !e.needle) && row.map((e) => e.side).join() === '-1,1,-1,1');
  const late = past([T(1, 10), T(1, 90)], { to: 100 }); check('and start again after a while', late.map((e) => e.n).join() === '1,1');
  const gap = past([T(1.1, 20), T(-1.1, 21)]); check('between two at once', gap.length === 2 && !gap[0].needle && gap[1].needle);
}
console.log(failed ? `${failed} failed` : 'all good'); process.exit(failed ? 1 : 0);
