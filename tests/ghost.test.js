// Her fastest rides, and the music while she is in the air. Run: npm run test:ghost
import * as THREE from 'three';
import { Tape, body, BONES, WAY, POSE } from '../src/run/Tape.js';
import { Ghosts, nameOf } from '../src/run/Ghosts.js';
import { Aloft, Timbre, muffled } from '../src/sound/aloft.js';
import { lead } from '../src/hud/lead.js';
import { RUNS } from '../src/resort/runs.js';

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const e = new THREE.Euler(), where = (t, v = 14) => new THREE.Vector3(20 * Math.sin(t / 3), -5 * t + 2 * Math.abs(Math.sin(t)), v * t), turn = (t) => new THREE.Quaternion().setFromEuler(e.set(0.3 * Math.sin(t), Math.sin(t / 2), 0.1));
const hold = (t) => { const b = body(); b.at.set(0, 0.4 * Math.sin(t), 0.1); b.turn.setFromAxisAngle(new THREE.Vector3(1, 0, 0), t * 2); b.hips.set(0.01, 0.93 - 0.2 * Math.sin(t), -0.1); b.bones.forEach((q, i) => q.setFromEuler(e.set(Math.sin(t + i), 0.2 * i / 17, Math.cos(t * 1.3 + i)))); return b; };
/** A ride of `secs`, written down the way the game does it. */
const ride = (secs, v = 14) => { const T = new Tape(); for (let i = 1; i <= secs * 120; i++) { const t = i / 120; if (T.wantsWay(t)) T.addWay(where(t, v), turn(t)); if (i % 2 === 0) while (T.wantsPose(t)) T.addPose(hold(t)); } T.time = secs; return T; };
const store = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), m }; };

{ const T = ride(55), d = JSON.parse(JSON.stringify(T.save('x'))), U = Tape.load(d, 'x'), p = new THREE.Vector3(), q = new THREE.Quaternion(), b = body(); let off = 0, round = 0, bend = 0, sunk = 0;
  for (let t = 0.1; t < 54; t += 0.037) { U.at(t, p, q); off = Math.max(off, p.distanceTo(where(t))); round = Math.max(round, q.angleTo(turn(t))); U.pose(t, b); const h = hold(t); sunk = Math.max(sunk, b.hips.distanceTo(h.hips)); b.bones.forEach((x, i) => { bend = Math.max(bend, x.angleTo(h.bones[i])); }); }
  check('a ride put away and got back is the same ride', off < 0.35 && round < 0.03 && sunk < 0.02 && bend < 0.12, `${(off * 100).toFixed(0)} cm, ${(bend * 57.3).toFixed(1)}° at most`);
  check('small enough to keep', JSON.stringify(d).length < 130000 && BONES.length === 17 && WAY < POSE, `${(JSON.stringify(d).length / 1000).toFixed(0)} KB for ${T.time} s`);
  const w = U.when(14 * 20); check('when she was how far down', Math.abs(w - 20) < 0.05 && U.when(5000) === null && U.when(-3) === 0, w.toFixed(2)); }
{ const s = store(), G = new Ghosts({ store: s }), of = nameOf(1, { a: 1 }, 0);
  check('the first one down is the ghost, a slower one is not, a faster one is', G.keep('green', of, ride(30)) && !G.keep('green', of, ride(31)) && G.peek('green', of).time === 30 && G.keep('green', of, ride(29)) && G.peek('green', of).time === 29);
  const H = new Ghosts({ store: s }); check('it is there the next day, for that hill alone', H.peek('green', of)?.time === 29 && !H.peek('blue', of) && !new Ghosts({ store: s }).peek('green', nameOf(1, { a: 2 }, 0)) && !new Ghosts({ store: s }).peek('green', nameOf(1, { a: 1 }, 1)));
  s.m.set('snwbrd-ghost-blue', '{"v":1,"of":"q","time":4,"way":"???"'); check('rubbish is no ghost', new Ghosts({ store: s }).peek('blue', 'q') === null && Tape.load({ v: 1, of: 'q', time: 4, way: 'AA', poses: 'AA' }, 'q') === null);
  const long = ride(20); long.n = 1e6; check('nor is one that took for ever', !G.keep('green', of, long)); }
{ const of = 'h', kept = { green: ride(25).save(of) }, cloud = { read: async (id) => kept[id] ?? null, write: async (id, d) => { kept[id] = d; } }, s0 = store(); new Ghosts({ store: s0 }).keep('green', of, ride(28)); const G = new Ghosts({ store: s0, open: Promise.resolve(cloud) });
  let news = null; await G.load('green', of, (t) => { news = t.time; }); check('a faster one from another computer takes over', news === 25 && G.peek('green', of).time === 25);
  G.keep('green', of, ride(24.5)); await new Promise((r) => setTimeout(r, 5)); kept.green = ride(24).save(of); G.keep('green', of, ride(24.2)); await new Promise((r) => setTimeout(r, 5)); check('a slower one ridden here never goes on top of it', kept.green.time === 24 && G.peek('green', of).time === 24);
  const s = store(), away = new Ghosts({ store: s }); away.keep('green', of, ride(22)); const back = new Ghosts({ store: s, open: Promise.resolve(cloud) }); await back.load('green', of); check('and a faster one ridden here goes there', kept.green.time === 22);
  const down = new Ghosts({ store: store(), open: Promise.reject(new Error('no')) }); down.keep('green', of, ride(21)); await down.load('green', of); check('without an account it plays on', down.peek('green', of).time === 21); }
{ const names = RUNS.map((r) => nameOf(r.seed, r.style, 0)); check('every run has a name of its own', new Set(names).size === RUNS.length && names.every((n, i) => n === nameOf(RUNS[i].seed, RUNS[i].style, 0))); }
check('ahead and behind', lead(0.42) === '0.4 s ahead' && lead(-1.26) === '1.3 s behind' && lead(0.01) === 'Level');
{ const jump = (top, A = new Aloft()) => { const got = []; for (let u = 0; u <= 1.0001; u += 1 / 90) got.push(A.update(4 * top * u * (1 - u))); got.push(A.update(0), A.update(0)); return got.filter(Boolean); }, dull = (l) => Math.min(...l.map((h) => h.tone));
  check('bumps and hops leave the music alone', !jump(0.6).length && !jump(2.9).length); check('the higher the more muffled', dull(jump(4)) > dull(jump(6)) && dull(jump(6)) > dull(jump(10)) && dull(jump(10)) > dull(jump(15)), [4, 6, 10, 15].map((h) => Math.round(dull(jump(h)))).join(' '));
  const big = jump(12), mid = big.reduce((m, h, i) => (h.tone < big[m].tone ? i : m), 0); check('it closes as she goes up and opens as she comes down, all of it once she is low', big.every((h, i) => !i || (i <= mid ? h.tone <= big[i - 1].tone : h.tone >= big[i - 1].tone)) && big.at(-1).tone === 20000);
  const like = (f) => { const t = new Timbre(256, 93.75), b = Uint8Array.from({ length: 256 }, (_, i) => Math.max(0, 220 - f * i)); for (let i = 0; i < 60; i++) t.hear(1 / 60, b, -100, -8); return t; }, bass = like(25), voice = like(3); check('never turned down for it, and a bright record is helped more', [bass, voice].every((t) => t.makeup(20000) === 1 && t.makeup(500) > t.makeup(2000) && t.makeup(2000) >= 1 && t.makeup(500) < 2.5) && voice.makeup(700) > bass.makeup(700)); check('no jump in the sound where it starts', muffled(3.01) > 13500 && muffled(3) === 20000);
  const A = new Aloft(); A.on = false; check('switched off there is none of it', !jump(15, A).length); A.on = true; A.update(9); A.on = false; check('not even half way up', A.update(9).tone === 20000 && !A.update(9)); }
console.log(failed ? `${failed} failed` : 'all good'); process.exit(failed ? 1 : 0);
