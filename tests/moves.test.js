// The moves over and above tricks: what each does to her, what it is worth, and how they are learnt. Run: npm run test:moves
import * as THREE from 'three';
import { initPhysics, PhysicsWorld } from '../src/physics/PhysicsWorld.js';
import { Slope } from '../src/sim/Slope.js';
import { SnowMap } from '../src/sim/SnowMap.js';
import { Terrain } from '../src/sim/Terrain.js';
import { Bumps } from '../src/sim/Bumps.js';
import { Rider } from '../src/sim/Rider.js';
import { START } from '../src/config.js';
import { FIRST } from '../src/resort/runs.js';
import { Tricks, SWITCHED, BY_HAND } from '../src/tricks/Tricks.js';
import { Moves } from '../src/moves/Moves.js';
import { Flow, LILY } from '../src/moves/Flow.js';

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
await initPhysics();
const OFF = { dir: '', grab: false, flip: false, whirl: false, wild: false, holding: false, jump: false }, ALL = ['switch', 'wall', 'bounce', 'hook', 'slam', 'plant', 'hands'];

/** Down an easy slope for 3 s, then `play(t, o)` for so long: { steer, press, shift (down), hook (down), ...keys }. `put(o)`: what stands about, once she gets there. */
function go(seconds, play, { known = ALL, put, speed = 0, stop } = {}) {
  const physics = new PhysicsWorld(), slope = physics.slope = new Slope(physics), terrain = new Terrain(slope.cfg, FIRST.seed), map = physics.snow = new SnowMap(slope.cfg); terrain.generate(FIRST.seed, FIRST.style); map.patches = terrain.patches; map.setMode('packed'); physics.bumps = new Bumps(slope, true, terrain);
  const rider = new Rider(physics), s = rider.state, log = [], o = { rider, s, log, physics, slope, faces: [], things: [], springs: [], banked: [], high: 0, sketchy: 0, spot: {} };
  const tricks = o.tricks = new Tricks(rider, { on: (what, v) => { log.push(what === 'moved' ? `moved:${v}` : what); if (what === 'banked') o.banked.push(v); if (what === 'sketchy') o.sketchy++; } });
  o.above = (p) => physics.bumps.above(p, s.snow); const moves = o.moves = new Moves(rider, tricks, { things: () => o.things, faces: () => o.faces, springs: () => o.springs, anchors: () => o.things.map((t) => Object.assign(t, { top: t.y + 4 * t.size })), high: o.above }, (what) => { log.push(what); o.spot[what] = { p: s.position.clone(), v: s.velocity.clone(), t: o.t }; }); for (const k of known) moves.known.add(k);
  rider.resetOnSlope(slope, START.position.x, START.position.z, START.heightAboveSurface); rider.updateState(); let was = {};
  const step = (k = {}) => { Object.assign(rider.input, { steer: k.steer ?? 0, tuck: !!k.tuck, brake: false }); if (k.press && !was.press) rider.input.jump = true; moves.shift(physics.dt, !!k.shift && !was.shift, !!k.shift); if (k.hook && !was.hook) moves.throw(); if (!k.hook && was.hook) moves.let(); tricks.update(physics.dt, { ...OFF, ...k, grab: !!k.holding && !was.holding, flip: !!k.flip && !was.flip }); physics.step(); rider.updateState(); was = k; };
  for (let t = 0; t < 3; t += physics.dt) step(); if (speed) { rider.body.setLinvel(s.velocity.clone().normalize().multiplyScalar(speed), true); rider.updateState(); } put?.(o);
  for (o.t = 0; o.t < seconds && !stop?.(o); o.t += physics.dt) { step(play(o.t, o) ?? {}); if (!s.grounded) o.high = Math.max(o.high, o.above(s.position)); if (![s.position.x, s.position.y, s.speed].every(Number.isFinite)) { log.push('NaN'); break; } }
  o.names = o.banked.map((c) => c.items.map((i) => i.label).join(' + ')).join(' | '); return o;
}
const at = (o, ahead, side = 0) => { const { slope } = o, d = slope.distanceAlong(o.s.position) + ahead, p = o.physics.bumps.point(o.s.position.x + side, d); return p; };
const tree = (o, ahead, side, size = 1) => { const p = at(o, ahead, side); o.things.push({ kind: 'tree', x: p.x, y: p.y, z: p.z, r: 0.2 * size, tall: 3.3, size }); };
const wall = (o, from, to, side, tall = 4.2) => o.faces.push({ a: at(o, from, side), b: at(o, to, side), n: new THREE.Vector3(-Math.sign(side), 0, 0), tall });

// --- switch
{ const o = go(1.6, (t) => ({ shift: t < 0.1 })), v = o.spot.revert.v; check('a tap swings her round, and she rides on as fast', o.s.stance === -1 && o.log.filter((x) => x === 'revert').length === 1 && o.s.speed > v.length() - 1 && Math.abs(o.s.slipAngle) < 0.2 && o.s.up.y > 0.8, `${v.length().toFixed(1)} -> ${o.s.speed.toFixed(1)} m/s`); }
{ const o = go(1, (t) => ({ shift: t < 0.1 }), { known: [] }); check('not before she has learnt it', o.s.stance === 1 && !o.log.includes('revert')); }
{ let held = false; go(1, (t, o) => { held ||= o.moves.shift(0, false, true) === true; return { shift: true }; }); const o = go(1, () => ({ shift: true })); check('holding it is not a tap', o.s.stance === 1); check('but the flow’s', held); }
{ const flip = (t0) => (t) => ({ shift: t < 0.1, press: t > t0 && t < t0 + 0.4, jump: t > t0 && t < t0 + 0.4, flip: t > t0 + 0.2 }), a = go(6, (t) => ({ ...flip(0.6)(t), shift: false })), b = go(6, flip(0.6)), p = (o) => o.banked[0]?.items.find((i) => /ickflip/.test(i.name)); check('a trick out of switch is worth more', p(b)?.switch && Math.abs(p(b).points / p(a).points - SWITCHED) < 0.01, `${p(a)?.points}, ${p(b)?.points} ${p(b)?.label}`); }
{ const o = go(7, (t) => ({ press: t < 0.5, jump: t < 0.5, flip: t > 0.15, shift: (t > 2.2 && t < 2.3) || (t > 3.2 && t < 3.3) || (t > 4 && t < 4.1) })); check('a revert keeps a combo alive, but not for ever', (o.names.match(/Revert/g) ?? []).length === 1 && o.log.filter((x) => x === 'revert').length === 3, o.names); }
// --- walls
{ const o = go(3, (t) => ({ steer: t < 0.6 ? 1 : 0 }), { put: (o) => wall(o, 0, 45, -1.6), speed: 14 }), w = o.spot.wall, u = o.spot.unwall; check('steering at a wall she rides up it', w && u && u.t - w.t > 0.6 && u.v.z > 9 && !o.log.includes('NaN') && o.s.up.y > 0.7 && !o.sketchy, `${(u?.t - w?.t).toFixed(2)} s, ${u?.v.length().toFixed(1)} m/s`); }
{ const o = go(4, (t, o) => ({ steer: t < 0.6 ? 1 : 0, press: (o.spot.wall && t > o.spot.wall.t + 0.35 && t < o.spot.wall.t + 0.6) }), { put: (o) => wall(o, 0, 45, -1.6), speed: 14 }), plain = go(4, (t) => ({ press: t < 0.15 }), { speed: 14 }); check('and a jump off it goes high and away', o.log.includes('kick') && o.high > plain.high + 1.5 && o.s.position.x > o.spot.kick.p.x + 2, `${o.high.toFixed(1)} m against ${plain.high.toFixed(1)}`); }
{ const o = go(2, () => ({}), { put: (o) => wall(o, 0, 45, -1.6), speed: 14 }); check('past one she does not steer at, nothing', !o.log.includes('wall')); }
{ const o = go(2.5, (t) => ({ steer: t < 0.6 ? 1 : 0 }), { put: (o) => { const p = at(o, 9, -4.4); o.faces.push({ x: p.x, y: p.y, z: p.z, r: 2, tall: 3 }); }, speed: 14 }); check('a big rock does as well', o.log.includes('wall') && !o.log.includes('NaN'), o.log.filter((x) => /wall|kick/.test(x)).join(' ')); }
// --- bounces
{ const hop = (known) => go(4, (t, o) => ({ press: t < 0.4 || (o.things[0] && o.things[0].z - o.s.position.z < 1.2 && t < 1.6), jump: t < 0.4 }), { put: (o) => tree(o, 11, 0.9, 0.7), speed: 13, known }), o = hop(['bounce']), n = hop([]); check('a tap beside a treetop throws her up again', o.log.includes('bounce') && o.high > n.high + 1.5, `${o.high.toFixed(1)} m against ${n.high.toFixed(1)}`); }
{ const o = go(4, (t) => ({ press: t < 0.4 || (t > 0.6 && t < 0.7), jump: t < 0.4 })); check('in the empty air it does nothing', !o.log.includes('bounce')); }
// --- the hook
{ const o = go(4, (t) => ({ hook: t < 1.1 }), { put: (o) => tree(o, 20, 4, 1), speed: 14 }), h = o.spot.hook, u = o.spot.unhook; check('the hook takes a tree and throws her on', h && u && u.v.length() > h.v.length() + 1 && o.high > 1 && !o.log.includes('NaN') && o.s.up.y > 0.7, `${h?.v.length().toFixed(1)} -> ${u?.v.length().toFixed(1)} m/s, ${o.high.toFixed(1)} m up`); }
{ let least = 99; const o = go(3, (t, o) => { const q = o.things[0], p = o.s.position; least = Math.min(least, Math.hypot(q.x - p.x, q.z - p.z)); return { hook: true }; }, { put: (o) => tree(o, 20, 0, 1), speed: 14 }); check('straight at one she goes past the trunk', o.log.includes('unhook') && least > 0.7, `${least.toFixed(2)} m`); }
{ const o = go(1, () => ({ hook: true })); check('and with nothing there, nothing', !o.log.includes('hook')); }
// --- the slam
{ const jump = (more) => go(5, (t, o) => ({ press: t < 0.5 || (more && o.spot.crash && t - o.spot.crash.t < 0.1), jump: t < 0.5, shift: t > 0.75 && t < 0.9 }), { speed: 15 }), a = jump(false), b = jump(true), n = go(5, (t) => ({ press: t < 0.5, jump: t < 0.5 }), { speed: 15 }); const land = (o) => o.spot.crash?.t ?? 9; check('down like a bomb, and on her feet', land(a) < 1.35 && a.s.up.y > 0.8 && !a.sketchy && a.s.speed > 10, `${land(a).toFixed(2)} s, ${n.high.toFixed(1)} m up without it`); check('a jump right on it throws her up again', b.log.includes('again') && !a.log.includes('again'), b.log.join(' ').slice(-80)); }
{ const o = go(2, (t) => ({ shift: t > 0.3 && t < 0.35, press: t < 0.1 }), { known: [] }); check('not before she has learnt it either', !o.log.includes('slam')); }
// --- hands
{ const o = go(6, (t) => ({ steer: Math.floor(t / 2.4) % 2 ? 1 : -1, holding: t > 0.9 && t < 2.2 }), { speed: 17 }); check('deep in a carve a glove along the snow', /Hand drag/.test(o.names) && !/press/.test(o.names), o.names); }
{ const o = go(6, (t, o) => ({ shift: o.moves.atLip && !o.s.grounded && !o.spot.plant || (o.spot.plant && t < o.spot.plant.t + 0.8) }), { put: (o) => { const T = o.physics.bumps.terrain, f = T.features.find((q) => ['kicker', 'table', 'drop'].includes(q.type)); o.rider.setOff(o.physics.bumps.point(T.middle(f, f.s - 6), f.s - 6).addScaledVector(o.slope.normal, 0.1), 0, o.slope.normal, 14); }, stop: (o) => o.spot.unplant && o.s.grounded && o.t > o.spot.unplant.t + 0.5 }), a = o.spot.plant, b = o.spot.unplant; if (a) check('on one hand on the lip, and on', b && b.t - a.t > 0.8 && b.p.distanceTo(a.p) < 1.6 && o.s.up.y > 0.7 && o.s.speed > 6 && !o.sketchy && !o.tricks.whirl, `${(b?.t - a.t).toFixed(2)} s`); else check('there is a lip on the way', false); }
// --- bank it or risk it
{ const trick = (stakes, more) => go(5, (t, o) => { o.tricks.stakes = stakes; return more(t, o); }), flip = (t) => ({ press: t < 0.5, jump: t < 0.5, flip: t > 0.15 });
  const plain = trick(true, flip), hand = trick(true, (t, o) => { if (o.s.grounded && t > 1.2 && o.tricks.combo) o.done ??= o.tricks.stop(); return flip(t); }), fall = trick(true, (t) => ({ ...flip(t), holding: t > 0.75 })), before = trick(false, (t) => ({ ...flip(t), holding: t > 0.75 }));
  check('stopping a combo herself is worth a quarter more', hand.done && Math.abs(hand.banked[0].score / plain.banked[0].score - BY_HAND) < 0.02, `${plain.banked[0].score} -> ${hand.banked[0].score}`); check('and a fall costs all of it', fall.sketchy && fall.banked[0].score === 0 && fall.banked[0].lost > 100 && before.banked[0].score > 0, `${fall.banked[0]?.lost}`); }
// --- the flow
{ const said = [], f = new Flow((w) => said.push(w)); f.add('trick', 99); check('there is no flow before it is learnt', f.level === 0); f.open = true; f.add('trick', 10); const l = f.level, push = f.update(0.1, true, 15, true); check('she spends it on speed', push > 5 && f.level < l && f.rushing && said[0] === 'rush'); f.update(0.1, true, 60, true); check('but there is an end to it', f.update(0.1, true, 60, true) === 0); f.add('trick', 99); check('full is full', f.full && said.includes('full')); check('Lily Mode has to be learnt too', !f.lily()); f.lilyOpen = true; check('and takes all of it', f.lily() && f.level === 0 && f.mode); for (let t = 0; t < LILY + 0.1; t += 0.1) f.update(0.1, false, 10, true); check('ten seconds of it', !f.mode && said.at(-1) === 'over'); }

process.on('exit', () => { if (failed) process.exitCode = 1; });
