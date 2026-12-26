// What there is on the way down besides her own moves: where it stands, and how gates, dares, rivals, lessons and snowballs behave. Run: npm run test:extras
import * as THREE from 'three';
import { Terrain } from '../src/sim/Terrain.js';
import { RUNS } from '../src/resort/runs.js';
import { Slope } from '../src/sim/Slope.js';
import { initPhysics, PhysicsWorld } from '../src/physics/PhysicsWorld.js';
import { layout } from '../src/moves/Layout.js';
import { course, heading, way } from '../src/moves/Course.js';
import { BeatLine } from '../src/moves/Beat.js';
import { Dares, DARES, DARE } from '../src/moves/Dares.js';
import { Rival, WHO, RACE } from '../src/moves/Rival.js';
import { LESSONS, Lessons } from '../src/moves/Lessons.js';
import { Toss } from '../src/moves/Toss.js';
import { TEACH, NAMED, THEY, RIVAL } from '../src/moves/lines.js';
import { moveSounds } from '../src/moves/sounds.js';
import { MOVED } from '../src/tricks/Tricks.js';

let failed = 0; const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
await initPhysics(); const cfg = new Slope(new PhysicsWorld()).cfg;
// --- on the runs
for (const r of RUNS) {
  const T = new Terrain(cfg, r.seed); T.generate(r.seed, r); const a = layout(T), b = layout(T), all = [...a.walls.map((w) => ({ x: (w.a.x + w.b.x) / 2, s: (w.a.s + w.b.s) / 2 })), ...a.rows.flat(), ...a.boards];
  const hit = [...a.rows.flat(), ...a.boards].filter((q) => T.things.some((t) => Math.hypot(t.x - q.x, t.s - q.s) < 0.9)).length;
  check(`${r.name}: walls, gates and boards, always the same, clear of the trees`, JSON.stringify(a) === JSON.stringify(b) && a.walls.length > 0 && a.rows.length > 0 && a.boards.length > 2 && !hit && all.every((q) => q.s > 60 && q.s < T.length), `${a.walls.length} walls, ${a.rows.map((q) => q.length)} gates, ${a.boards.length} boards`);
}
// --- in the open land
{ const w = way(100, 200, { x: 0.6, z: 0.8 }, () => 5), p = w.point(3, 40), [x, s] = w.to(p); check('a way out there goes both ways', Math.abs(x - 3) < 1e-9 && Math.abs(s - 40) < 1e-9 && p.y === 5 && Math.abs(w.e.x * 0.6 + w.e.z * 0.8) < 1e-9); }
{ const trees = Array.from({ length: 900 }, (_, i) => ({ x: ((i * 7919) % 400) - 200, z: ((i * 104729) % 400), r: 0.5 })), land = { level: (x, z) => -0.2 * z, trees: (w, a, b, h) => trees.map((t) => { const [x, s] = w.to(t); return { x, s, r: t.r }; }).filter((t) => t.s > a && t.s < b && Math.abs(t.x) < h + 12), shut: () => false };
  for (const kind of ['gates', 'wall', 'boards']) { let n = 0, bad = 0; for (let i = 0; i < 40; i++) { const a = i * 0.16, c = course(0, 0, { x: Math.sin(a), z: Math.cos(a) }, kind, land); if (!c) continue; n++; for (const g of c.rows.flat()) { const p = c.way.point(g.x, g.s); if (trees.some((t) => Math.hypot(t.x - p.x, t.z - p.z) < 2.3)) bad++; } if (kind === 'gates' ? c.rows[0].length < 5 : kind === 'wall' ? c.walls.length !== 1 : c.boards.length < 3) bad++; } check(`${kind} find room between the trees`, n > 10 && !bad, `${n} of 40, ${bad} wrong`); }
  check('and where all is shut there is nothing', !course(0, 0, { x: 0, z: 1 }, 'gates', { ...land, shut: () => true })); const h = heading({ x: 1, z: 0 }, { x: 0, z: 1, steep: 0.3 }); check('on and down', h.x > 0.5 && h.z > 0.3 && Math.abs(Math.hypot(h.x, h.z) - 1) < 1e-9); }
// --- the beat
{ const row = Array.from({ length: 6 }, (_, i) => ({ x: 0, s: 50 + 14 * i })), ride = (v, x = 0) => { const said = [], b = new BeatLine((w, n) => said.push(w + (w === 'hit' ? n : ''))); b.reset([row]); for (let t = 0, s = 0; s < 160; t += 1 / 60, s += (v.call ? v(s) : v) / 60) b.update(1 / 60, x, s, null); return said.filter((w) => w !== 'lit'); };
  const good = ride(14), off = ride(14, 5); check('through all of them in time', good.includes('hit6') && good.includes('whole'), good.join(' ')); check('beside them they are missed', !off.some((w) => /hit|whole/.test(w)) && off.filter((w) => w === 'miss').length === 6); check('at any pace, as long as it is kept', [9, 12, 17, 21, 27].every((v) => ride(v).includes('whole'))); check('stopping before one, it goes dark', ride((s) => (s > 58 && s < 63 ? 5 : 14)).includes('miss')); }
// --- dares
{ const said = [], d = new Dares((w, q) => said.push(`${w}:${q.id}`), () => 0), c = { jump: false, roof: false, rail: false, wall: false, men: false, boards: 0, trees: 0, speed: 60 }; for (let t = 0; t < DARE.first + 3 && !d.now; t += 0.1) d.update(0.1, true, () => ({ ...c, jump: true }), () => true); const first = d.now; check('she dares him where there is something for it', !!first && first.can({ ...c, jump: true }), first?.id); d.update(first.secs + 1, true, () => c, () => true); check('and it runs out', !d.now && said.at(-1).startsWith('missed')); const e = new Dares(); for (let i = 0; i < 400; i++) e.update(0.1, false, () => c, () => true); check('never while something else goes on', !e.now); check('every dare says how, and has an end', DARES.every((q) => q.text && q.secs > 2 && typeof q.can === 'function' && typeof q.see === 'function'), `${DARES.length} dares`); }
// --- rivals
{ const lane = () => ({ length: 5000, centre: () => 0, half: () => 20, jumps: [], things: () => [] }), race = (v) => { const said = [], r = new Rival(lane(), (w) => said.push(w)); r.start(0, 0, v, 'race'); let near = 0, n = 0; for (let t = 0, s = 0; t < 70 && r.state; t += 1 / 60, s += v / 60) { r.update(1 / 60, { s, x: 0, v }); if (r.state === 'go') { n++; if (r.s > s && r.s - s < 12 && Math.abs(r.x) < 8) near++; } } return { said, seen: near / n }; }, slow = race(12), fast = race(22);
  check('a race can be lost and won', slow.said.includes('lost') && fast.said.includes('won'), `${slow.said.join(' ')} | ${fast.said.join(' ')}`); check('the rival is there to be seen', slow.seen > 0.5 && fast.seen > 0.4, `${slow.seen.toFixed(2)} ${fast.seen.toFixed(2)}`);
  const said = [], r = new Rival(lane(), (w) => said.push(w)); r.start(0, 0, 14, 'battle'); for (let t = 0, s = 0; t < 45 && r.state; t += 1 / 60, s += 14 / 60) { r.update(1 / 60, { s, x: 0, v: 14 }); if (t > 5 && t < 5.02) r.scored(99999); if (t > 8 && t < 8.02) r.fall(); } check('a contest of tricks: they do some, fall to a snowball, and it is hers', said.includes('trick') && said.includes('fell') && said.includes('won') && said.at(-1) === 'gone', said.join(' ')); check('no race where there is no room for one', !new Rival({ ...lane(), length: RACE }).start(0, 0, 14, 'race')); check('all have words', WHO.every((w) => NAMED[w] && ['race', 'battle', 'won', 'lost'].every((k) => THEY[w][k])) && RIVAL.in.race && RIVAL.in.battle); }
// --- lessons
{ const said = [], l = new Lessons(null, (w, q) => said.push(`${w}:${q.id}`)); for (let i = 0; i < 100; i++) l.update(0.5, true, 0); check('nothing to learn before it is earned', !l.now); l.reset(); for (let i = 0; i < 20; i++) l.update(0.5, true, LESSONS[0].at[0]); check('then the first', l.now?.l === LESSONS[0]); for (let i = 0; i < LESSONS[0].times; i++) l.did(LESSONS[0].is[0]); check('done often enough, it is hers', l.knows('switch') && said.at(-1) === 'learnt:switch');
  for (const q of LESSONS.slice(1)) { l.want = q.id; for (let i = 0; i < 60 && !l.now; i++) l.update(0.5, true, 0); for (let i = 0; i < q.times; i++) l.did(q.is[0]); } check('all of them can be learnt', LESSONS.every((q) => l.knows(q.id)) && !l.next); const m = new Lessons(l.kept); check('and are kept', LESSONS.every((q) => m.knows(q.id))); l.known = {}; l.reset(); l.want = 'hook'; for (let i = 0; i < 20; i++) l.update(0.5, true, 0); for (let i = 0; i < 120; i++) l.update(0.5, true, 0); check('one she cannot do is left for later', !l.now && !l.knows('hook')); check('she has words for each', LESSONS.every((q) => TEACH[q.id]?.length === 2 && q.how && q.does)); }
// --- snowballs
{ const said = [], t = { x: 6, y: 2, z: 30, vx: 1, vz: 9, r: 0.6, kind: 'board' }, b = new Toss(null, () => [t], () => 0, (w) => said.push(w)); b.throw({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 15 }); for (let i = 0; i < 200; i++) { t.x += t.vx / 60; t.z += t.vz / 60; b.update(1 / 60); } check('she hits what moves', said.join(' ') === 'throw hit', said.join(' ')); const c = new Toss(null, () => [], () => 0, (w) => said.push(w)); c.throw({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 15 }); for (let i = 0; i < 300; i++) c.update(1 / 60); check('and with nothing there it lands in the snow', said.at(-1) === 'splat' && !c.balls.length); }
{ const v = { n: 3, t: 1, high: 5 }; check('every sound is made of something', ['revert', 'wall', 'kick', 'bounce', 'hook', 'unhook', 'slam', 'crash', 'again', 'plant', 'unplant', 'rush', 'full', 'lilyMode', 'lilyOver', 'stopped', 'lostIt', 'beat-hit', 'rival-won', 'lesson-learnt'].every((w) => moveSounds(w, w === 'beat-hit' ? 3 : v).length)); check('every move is worth something', Object.values(MOVED).every(Boolean)); void THREE; }
process.on('exit', () => { if (failed) process.exitCode = 1; });
