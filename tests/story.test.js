// The scenes and what is remembered of them: npm run test:story
globalThis.document ??= {}; // three only wants to know that there is one
import * as THREE from 'three';
import { Body, GRASP, TOP } from '../src/story/Body.js';
import { Hands, GRIPS, facing } from '../src/story/Hands.js';
import { RunScore } from '../src/run/RunScore.js';
import { SCENES } from '../src/story/scenes.js';
import { Telling } from '../src/story/Telling.js';
import { Story, CHAPTERS } from '../src/story/Story.js';
import { Save } from '../src/core/Save.js';
import { merge } from '../src/core/merge.js';
import { STANCES } from '../src/lab/stances.js';
import { AREAS } from '../src/lab/Pan.js';
let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const store = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
/** Lily, as Lab has her: words come out one by one, stay a while, and go. */
const stage = () => { const h = { line: null, log: [], eyeAt: null, options: null, say: (l) => { h.line = { text: l[0], shown: 0, wait: 0 }; h.log.push(l[0]); }, eye: (n) => { h.eyeAt = n; h.log.push(`eye ${n}`); }, ask: (o) => { h.options = o; },
  tick: (t, dt) => { const l = h.line; if (l) { l.shown = Math.min(l.text.length, l.shown + 42 * dt); if (l.shown >= l.text.length && !t.asking && (l.wait += dt) > 2) h.line = null; } t.update(dt); } }; return h; };

for (const s of SCENES) {
  const walk = (steps) => steps.flatMap((p) => [p, ...(p.ask ?? []).flatMap((o) => walk(o.then ?? []))]), all = walk(s.play);
  check(`${s.name}: every place, stance and shot it names is there`, AREAS.some((a) => a.id === s.where) && (!s.her?.stance || STANCES[s.her.stance]) && CHAPTERS[s.from]?.ready && all.every((p) => !p.eye || s.shots[p.eye]));
  const does = ['slap', 'lift', 'closer', 'stop', 'sip', 'hold', 'lower', null]; check(`${s.name}: his hands know what to do, and end up empty`, all.every((p) => !('do' in p) || does.includes(p.do)) && (!all.some((p) => p.do) || all.at(-1).do === null));
  check(`${s.name}: always two things to choose from`, all.every((p) => !p.ask || p.ask.length === 2));
  check(`${s.name}: ends back on his feet`, all.at(-1).eye === null);
  for (const i of [0, 1]) {
    const h = stage(); let end = null, n = 0; const t = new Telling(s, h, (p) => { end = p; });
    while (end === null && n++ < 6000) { h.tick(t, 1 / 60); if (t.asking && !t.pick(i)) t.pick(0); }
    check(`${s.name}: plays to the end with ${'AB'[i]}`, (all.some((p) => p.ask) ? end?.[0] === 'AB'[i] : end === '') && h.eyeAt === null && !h.options, `${(n / 60).toFixed(1)} s`);
  }
}
{ const h = stage(), t = new Telling(SCENES[0], h); let n = 0; while (!t.asking && n++ < 6000) h.tick(t, 1 / 60); const line = h.line?.text; for (let i = 0; i < 3600; i++) h.tick(t, 1 / 60);
  check('it waits for him, and what she said stays up', t.asking && h.line?.text === line && !!line); check('there is no third choice', !t.pick(2) && t.asking);
  let ended = false; t.onEnd = () => { ended = true; }; t.stop(); check('broken off it is over, and has not happened', !t.on && !ended && !h.options && h.eyeAt === null && !t.pick(0)); }

{ const d = store(), s = new Story(new Save(d)); check('a new game has a scene waiting in the kitchen', s.waiting('kitchen')?.id === 'knees' && !s.waiting('bath'));
  s.tell('knees', 'B'); const again = new Story(new Save(d)); check('what was picked is remembered, and it does not come round again', again.told('knees') === 'B' && again.waiting('kitchen')?.id !== 'knees');
  again.reach(3); again.reach(1); check('the story only goes on', again.state.at === 3); again.jump(0); check('unless it is sent back: then it has not happened', again.state.at === 0 && again.waiting('kitchen')?.id === 'knees');
  again.tell('knees', 'A'); again.jump(4); check('on to a later chapter, and the earlier ones have been', again.told('knees') === 'A'); }
{ const d = store(); d.setItem('snwbrd', JSON.stringify({ progress: { introDone: true, best: 9, runs: { green: { points: 5, time: 6 } } }, settings: {} })); const v = new Save(d), s = new Story(v); s.tell('knees', 'A');
  check('a save from before the story goes on as it was', v.progress.best === 9 && v.progress.runs.green.points === 5 && v.progress.introDone && s.told('knees') === 'A'); v.restart(); check('starting over starts the story over', s.told('knees') === undefined && s.state.at === 0); }
{ const a = { at: 2, progress: { story: { at: 1, told: { x: 'A' }, turn: 0 } } }, b = { at: 1, progress: { story: { at: 3, told: { y: 'B', x: 'B' }, turn: 0 } } }, m = merge(a, b).progress.story;
  check('two computers: the furthest, and all that was told', m.at === 3 && m.told.x === 'A' && m.told.y === 'B'); check('one of them without a story', merge({ at: 1, progress: {} }, b).progress.story.at === 3 && merge({ progress: {} }, { progress: {} }).progress.story === null);
  b.progress.story = { at: 0, told: {}, turn: 1 }; check('sent back on one, sent back on both', merge(a, b).progress.story.at === 0 && !merge(b, a).progress.story.told.x); }
{ // two scenes in one room do not come one on top of the other, and one is only for a bad run
  const v = new Save(store()), s = new Story(v); s.visit(); check('no punishment without a bad run', !s.waiting('bench')); v.note({ falls: 3 }); check('three falls she lets go', !s.waiting('bench')); v.note({ falls: 5 }); const p = s.waiting('bench');
  check('from four on she does not, and she has counted', p?.id === 'punished' && p.fill(p.play[0].say[0], v.progress).startsWith('You crashed five times.') && p.fill(p.play[0].say[0], {}).startsWith('You crashed four times.'));
  s.tell('punished', ''); check('once is enough', !s.waiting('bench')); s.tell('knees', 'A'); check('the bucket is for another visit', !s.waiting('kitchen')); s.visit(); check('and then it is there', s.waiting('kitchen')?.id === 'bucket');
  const r = new RunScore(); r.fell(); r.start({ id: 'green' }); for (let i = 0; i < 4; i++) r.fell(); check('falls are counted from the top to the finish', r.finish(null).falls === 4); r.start({}); check('and from nothing the next time', r.falls === 0);
}
{ // his hands touch things and do not go into them
  const hands = new Hands(), v = new THREE.Vector3(), least = (at, q, grip, far) => { const h = hands.right; h.pose(grip); h.put(at, q, new THREE.Vector3(0.3, -0.5, 0.5)); hands.group.updateMatrixWorld(true); let d = 9; h.palm.traverse((m) => { if (!m.isMesh || m.name.startsWith('INK')) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) d = Math.min(d, far(v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld))); }); return d; };
  const tin = least(new THREE.Vector3(GRASP.x, GRASP.y, GRASP.z), facing(-GRASP.yaw, 0, -GRASP.roll), GRIPS.hold, (p) => (p.y > 0 || p.y < -0.25 ? 9 : Math.hypot(p.x, p.z) - (0.1 + 0.042 * (p.y + 0.25) / 0.25))), top = least(new THREE.Vector3(0, TOP, 0), facing(0.12), GRIPS.flat, (p) => p.y - 0.82);
  check('round the bucket, not in it', tin > 0.001 && tin < 0.012, `${(tin * 1000).toFixed(1)} mm`); check('on the bench, not in it', top > 0 && top < 0.006, `${(top * 1000).toFixed(1)} mm`);
  const said = [], b = new Body(new Proxy({}, { get: (_, n) => () => said.push(n) })), cam = new THREE.PerspectiveCamera(), room = new THREE.Scene(), run = (s) => { for (let i = 0; i < s * 60; i++) b.update(1 / 60, cam); }; let slams = 0; b.onSlam = () => slams++; cam.updateMatrixWorld();
  b.enter(room, 0); b.act('slap'); run(1); check('they come down once', slams === 1 && b.hands.group.visible); b.act(null); run(1); check('and go away again', !b.hands.group.visible);
  for (const a of ['lift', 'closer', 'stop', 'sip']) { b.act(a); run(2.5); } check('three gulps', said.filter((n) => n === 'gulp').length === 3 && b.bucket.visible); b.act('lower'); run(1); check('the bucket is put down', !b.bucket.visible && !b.hands.group.visible); b.act('lift'); run(0.3); b.leave(); check('left in the middle, nothing stays behind', room.children.length === 0);
}
console.log(failed ? `${failed} failed` : 'all passed'); process.exit(failed ? 1 : 0);
