// The scenes and what is remembered of them: npm run test:story
{ const pen = new Proxy({}, { get: (o, k) => (k === 'canvas' ? null : () => pen), set: () => true }); globalThis.document ??= { createElement: () => ({ getContext: () => pen }) }; } // there is nothing to draw on here
import * as THREE from 'three';
import { Body, GRASP, TOP } from '../src/story/Body.js';
import { Hands, GRIPS, facing } from '../src/story/Hands.js';
import { RunScore } from '../src/run/RunScore.js';
import { SCENES } from '../src/story/scenes.js';
import { todo } from '../src/story/quests.js';
import { LIFTS } from '../src/story/lifts.js';
import { readFileSync } from 'node:fs';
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
  const walk = (steps) => steps.flatMap((p) => [p, ...(p.ask ?? []).flatMap((o) => walk(o.then ?? [])), ...Object.values(p.fork ? p.then : p.game?.then ?? {}).flatMap(walk)]), all = walk(s.play);
  if (s.next) check(`${s.name}: and what comes next is there`, !!SCENES.find((x) => x.id === s.next)); check(`${s.name}: every place, stance and shot it names is there`, (s.where === 'basement' || AREAS.some((a) => a.id === s.where)) && (!s.her?.stance || STANCES[s.her.stance]) && CHAPTERS[s.from]?.ready && all.every((p) => !p.eye || s.shots[p.eye]));
  const does = ['slap', 'lift', 'closer', 'stop', 'sip', 'hold', 'lower', 'kneel', 'step', 'stomp', 'again', 'grind', 'harder', 'off', 'offer', 'give', 'wrench', 'late', 'door', 'home', 'black', null, ...(s.acts ? [...readFileSync(new URL('../src/story/EndAct.js', import.meta.url), 'utf8').matchAll(/name === '(\w+)'/g)].map((m) => m[1]) : [])]; check(`${s.name}: his hands know what to do, and end up empty`, all.every((p) => !('do' in p) || does.includes(p.do)) && (!all.some((p) => p.do) || all.at(-1).do === null));
  check(`${s.name}: always ${s.id === 'mword' ? 'three' : 'two'} things to choose from`, all.every((p) => !p.ask || p.ask.length === (s.id === 'mword' ? 3 : 2)));
  check(`${s.name}: ends back on his feet`, all.at(-1).eye === null);
  for (const i of [0, 1]) {
    const h = stage(); h.game = (spec, done) => { h.over = spec && (() => done(Object.keys(spec.then ?? { done: 0 })[0])); }; let end = null, n = 0; const t = new Telling(s, h, (p) => { end = p; });
    while (end === null && n++ < 15000) { h.tick(t, 1 / 60); if (t.game && h.over) { const f = h.over; h.over = null; f(); } else if (t.asking && !t.pick(i)) t.pick(0); }
    check(`${s.name}: plays to the end with ${'AB'[i]}`, (all.some((p) => p.ask) ? end?.[0] === 'AB'[i] : end === '') && h.eyeAt === null && !h.options, `${(n / 60).toFixed(1)} s`);
  }
}
for (const L of LIFTS) { // the talk on the lift, every way through it, against the story file
  const no = +L.id.slice(4), text = readFileSync(new URL('../docs/STORY.md', import.meta.url), 'utf8'), from = text.indexOf(`### Lift ${no}.`), part = text.slice(from, from + 5 + text.slice(from + 5).search(/^##/m)), plain = (x) => x.replace(/\*/g, '').replace('[, @]', ', [name]'), heard = new Set(), faces = new Set(), odd = []; let least = 1e9, most = 0;
  for (let w = 0; w < 32; w++) {
    const h = stage(); h.ask = (o) => { h.options = o; for (const x of o ?? []) if (!x.act) heard.add(x.text); }; let end = null, n = 0; const t = new Telling(L, h, (p) => { end = p; }); let k = 0;
    while (end === null && n++ < 30000) { h.tick(t, 1 / 60); if (t.asking) { if (t.options.length === 1) t.pick(0); else t.pick((w >> k++) & 1); } }
    if (end?.length !== 5) odd.push(w); for (const l of h.log) if (!l.startsWith('eye')) heard.add(l); least = Math.min(least, n / 60); most = Math.max(most, n / 60);
  }
  check(`${L.name}: five choices whichever way it goes`, !odd.length, `${least.toFixed(0)} to ${most.toFixed(0)} s without thinking`);
  const strange = [...heard].filter((l) => !plain(part).includes(plain(l))), written = [...part.matchAll(/"([^"]+)"/g)].map((m) => plain(m[1])).filter((l) => ![...heard].some((x) => plain(x) === l || plain(x).includes(l)));
  check('every word of it is in the story file, and every word there is said', !strange.length && !written.length, [...strange, ...written].join(' | '));
}
{ // the crank handle
  const save = new Save(store()), s = new Story(save); s.reach(1); check('the first ride up has its talk, once', s.lift('green')?.id === 'lift1' && !s.lift('blue')); s.tell('lift1', 'ABABA'); check('and then not again', !s.lift('green'));
  s.tell('punished', ''); check('nothing to hand over yet', s.waiting('bench')?.id !== 'crank'); s.find('crank'); check('with the crank handle in his bag she is waiting for it', s.has('crank') && s.waiting('bench')?.id === 'crank');
  check('two computers: found on one, found', merge(save.all, { ...save.all, at: 1, progress: { ...save.progress, story: { at: 1, told: {}, turn: 0 } } }).progress.story.got.crank);
  s.jump(1); check('back to Snowdrop it lies there again', !s.has('crank') && !!s.lift('green'));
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
{ // the pain test: he screams, louder every time, and she never says a word about it
  const s = SCENES.find((x) => x.id === 'pain'), h = stage(), did = []; h.yell = (text, loud) => did.push(loud); h.hum = () => did.push('hum'); h.pat = () => did.push('pat'); h.pose = (p) => did.push(p); const t = new Telling(s, h); let n = 0;
  while (t.on && n++ < 60000) { h.tick(t, 1 / 60); if (t.asking) t.pick(t.options.length - 1); }
  const loud = did.filter((d) => typeof d === 'number'); check('it gets louder to the end, and ends in a squeak', Math.max(...loud) === 3 && loud.at(-1) === 0 && loud.slice(0, -1).every((v, i, a) => !i || v >= a[i - 1]), loud.join(' ')); check('she hums, has cocoa, and pats him', did.includes('hum') && did.includes('sip') && did.includes('pat'));
  const v = new Save(store()), st = new Story(v); st.visit(); check('not before he has been on his knees', !st.waiting('study')); st.tell('knees', 'A'); st.visit(); check('and then she has a test for him', st.waiting('study')?.id === 'pain');
  const b = new Body(new Proxy({}, { get: () => () => {} })), cam = new THREE.PerspectiveCamera(), guide = b.guide = {}, run = (x) => { for (let i = 0; i < x * 60; i++) b.update(1 / 60, cam); }; let hard = 0, soft = 0; b.onTread = (x) => (x ? hard++ : soft++); cam.position.set(0.14, 0.7, 0.98); cam.updateMatrixWorld(); b.enter(new THREE.Scene(), 0);
  b.act('kneel'); run(1); check('kneeling, nobody has trodden on anything', !guide.tread && b.flat.every((f) => f === 0)); b.act('step'); run(1.5); const first = b.flat[0]; b.act('stomp'); run(1.5); check('one step, one stomp, flatter', soft === 1 && hard === 1 && first > 0.3 && b.flat[0] === 1);
  const under = guide.tread.at[1] - 0.12; check('the sole is on the hand, off the floor', under > 0.01 && under < 0.035, `${(under * 1000).toFixed(0)} mm`); check('the jar is down', b.jar.visible && b.jar.position.y < 1); b.act('grind'); run(1); check('she turns on it', Math.abs(guide.tread.yaw) > 0.02);
  b.act('off'); run(1.1); check('flat as a pancake', b.flat.every((f) => f === 1) && !guide.tread); run(4); check('and back, with her print on it', b.flat.every((f) => Math.abs(f) < 0.01) && b.hands.both.filter((x) => x.print.visible).length === 1); b.leave(); check('all put away', !b.hands.group.visible && !b.jar.visible);
}
{ // the end of the first act
  const text = readFileSync(new URL('../docs/STORY.md', import.meta.url), 'utf8').replace(/[*"']/g, '').replaceAll('[name]', '@'), said = [], walk = (l) => { for (const p of l) { if (p.say) said.push(p.say[0]); if (p.reply) said.push(p.reply); if (p.below) said.push(p.below); for (const o of p.ask ?? []) { if (!o.act) said.push(o.text); walk(o.then ?? []); } for (const x of Object.values(p.fork ? p.then : p.game?.then ?? {})) walk(x); } }; for (const id of ['fight', 'cuffs', 'listen']) walk(SCENES.find((s) => s.id === id).play);
  const odd = said.filter((l) => !text.includes(l.replace(/[*"']/g, '').replace('[, @]', ', @'))); check('every word of it is in the story file', said.length > 60 && !odd.length, odd.join(' | '));
  const s = new Story(new Save(store())); check('nothing found, nothing said about his bag', s.bag === null); s.keep('label', 'shown'); check('she saw all of it', s.bag === 'shown'); s.keep('photo', 'hidden'); check('or not', s.bag === 'hidden');
}
{ // the list at the top left
  const save = new Save(store()), s = new Story(save), now = (o = {}) => todo({ at: s.state.at, seenLab: true, told: (id) => s.told(id), has: (p) => s.has(p), on: null, ...o }), next = (o) => now(o).next?.text, seen = [next({ seenLab: false }), next()];
  s.tell('knees', 'A'); seen.push(next()); check('the arrow is over the lift', now().next.to === 'lift' && now().name.startsWith('Snowdrop')); s.reach(1); seen.push(next({ on: 'green' })); check('no lift, no hill', next() === seen[2] && next({ on: 'blue' }) === seen[2]);
  s.find('crank'); seen.push(next()); s.tell('crank', ''); seen.push(next()); s.find('wax'); check('one step after another, to the end', new Set(seen).size === 6 && now().name.startsWith('Long Shadow') && now().next.to === 'lift', seen.join(' > '));
  const go = [], part = (id, run, tool) => { go.push(next()); s.climb(run); go.push(next({ on: run })); s.find(id); go.push(next()); s.tell(id, ''); go.push(next()); if (tool) s.find(tool); };
  part('gauge', 'blue', 'teeth'); check('Long Shadow is done when the edges have been tried', now().name.startsWith('The Icebox')); part('blade', 'black'); s.tell('mword', 'B'); check('The Icebox: then bend the board', next() === 'Choose how far the board bends', next()); s.find('bend'); check('and then Harold\'s Leap', now().name.startsWith('Harold'), now().name);
  part('spring', 'harold', 'feet'); check('it is done when he has chosen how she stands', now().name.startsWith('The Washboard') && s.tools.stance, now().name); part('nozzle', 'washboard', 'brass'); check('the weight too', s.tools.weight && now().name.startsWith('Past the Rope'));
  part('pump', 'rope', 'bow'); part('pipe', 'throat', 'beam'); check('out past the rope: the shape, then the lamp', s.tools.shape && s.tools.lamp && now().name.startsWith('The Quiet Side'), now().name); part('core', 'quiet'); check('all eight parts: to her garage', now().name === 'The garage' && now().next.to === 'garage', next()); s.tell('garage', ''); check('back there for the board if he broke off', now().name === 'The Backroad' && now().next.to === 'garage'); s.find('ninth'); check('then it goes on her table', now().next.scene === 'ninth'); s.tell('ninth', ''); s.settle(); check('and she is not pleased', now().name === 'The basement' && now().next.scene === 'fight' && s.state.at === 11); s.tell('fight', 'A'); s.tell('cuffs', 'AA'); check('until he has heard her out', now().next.scene === 'listen'); s.tell('listen', 'A');
  check('all of it, and there is no more yet', now().over && ['crank', 'gauge', 'blade', 'spring', 'nozzle', 'pump', 'pipe', 'core'].every((p) => s.has(p) && s.told(p) !== undefined), [...go, next()].join(' > '));
  { const t = new Story(new Save(store())), all = new Map(), look = () => { const q = todo({ at: t.state.at, seenLab: true, told: (id) => t.told(id), has: (p) => t.has(p), on: null }).next; if (q) all.set(q.text, q); return q; }; let n = 0, q; const ours = { edges: 'teeth', shape: 'bow', lamp: 'beam', flex: 'bend', stance: 'feet', weight: 'brass' }, runs = ['', 'green', 'blue', 'black', 'harold', 'washboard', 'rope', 'throat', 'quiet'];
    while ((q = look()) && n++ < 60) { if (q.scene) { if (!SCENES.some((x) => x.id === q.scene && (!x.when || x.when(t.save.progress)))) break; t.tell(q.scene, ''); } else if (q.wax) t.find('wax'); else if (q.set || q.pick) t.find(ours[q.set?.[0] ?? q.pick]); else if (q.to === 'lift') { const r = runs[CHAPTERS.findIndex((c) => c.name === todo({ at: t.state.at, seenLab: true, told: (id) => t.told(id), has: (p) => t.has(p), on: null }).name)]; t.climb(r); t.find(CHAPTERS[t.state.at].part); } else if (q.to === 'garage') { if (t.told('garage') === undefined) { t.tell('garage', ''); t.reach(10); } else t.find('ninth'); } else break; }
    check('every step in the lab can be done by pressing it, and that takes him through the story', !q && [...all.values()].every((x) => x.to !== 'lab' || (x.how && (x.scene || x.wax || x.set || x.pick))), `${n} ${q?.text ?? ''}`); }
  { const t = new Story(new Save(store())); t.tell('knees', 'A'); check('opened again after the kitchen it does not send him back down to the lab', todo({ at: 0, seenLab: false, told: (id) => t.told(id), has: () => false, on: null }).next.to === 'lift'); }
  s.jump(1); check('and back with the story', next() === seen[2]); s.jump(0); check('from the very start too', next({ seenLab: false }) === seen[0]);
}
console.log(failed ? `${failed} failed` : 'all passed'); process.exit(failed ? 1 : 0);
