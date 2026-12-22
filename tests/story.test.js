// The scenes and what is remembered of them: npm run test:story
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
  check(`${s.name}: always two things to choose from`, all.every((p) => !p.ask || p.ask.length === 2));
  check(`${s.name}: ends back on his feet`, all.at(-1).eye === null);
  for (const i of [0, 1]) {
    const h = stage(); let end = null, n = 0; const t = new Telling(s, h, (p) => { end = p; });
    while (end === null && n++ < 6000) { h.tick(t, 1 / 60); if (t.asking) t.pick(i); }
    check(`${s.name}: plays to the end with ${'AB'[i]}`, end?.[0] === 'AB'[i] && h.eyeAt === null && !h.options, `${(n / 60).toFixed(1)} s`);
  }
}
{ const h = stage(), t = new Telling(SCENES[0], h); let n = 0; while (!t.asking && n++ < 6000) h.tick(t, 1 / 60); const line = h.line?.text; for (let i = 0; i < 3600; i++) h.tick(t, 1 / 60);
  check('it waits for him, and what she said stays up', t.asking && h.line?.text === line && !!line); check('there is no third choice', !t.pick(2) && t.asking);
  let ended = false; t.onEnd = () => { ended = true; }; t.stop(); check('broken off it is over, and has not happened', !t.on && !ended && !h.options && h.eyeAt === null && !t.pick(0)); }

{ const d = store(), s = new Story(new Save(d)); check('a new game has a scene waiting in the kitchen', s.waiting('kitchen')?.id === 'knees' && !s.waiting('bath'));
  s.tell('knees', 'B'); const again = new Story(new Save(d)); check('what was picked is remembered, and it does not come round again', again.told('knees') === 'B' && !again.waiting('kitchen'));
  again.reach(3); again.reach(1); check('the story only goes on', again.state.at === 3); again.jump(0); check('unless it is sent back: then it has not happened', again.state.at === 0 && again.waiting('kitchen')?.id === 'knees');
  again.tell('knees', 'A'); again.jump(4); check('on to a later chapter, and the earlier ones have been', again.told('knees') === 'A'); }
{ const d = store(); d.setItem('snwbrd', JSON.stringify({ progress: { introDone: true, best: 9, runs: { green: { points: 5, time: 6 } } }, settings: {} })); const v = new Save(d), s = new Story(v); s.tell('knees', 'A');
  check('a save from before the story goes on as it was', v.progress.best === 9 && v.progress.runs.green.points === 5 && v.progress.introDone && s.told('knees') === 'A'); v.restart(); check('starting over starts the story over', s.told('knees') === undefined && s.state.at === 0); }
{ const a = { at: 2, progress: { story: { at: 1, told: { x: 'A' }, turn: 0 } } }, b = { at: 1, progress: { story: { at: 3, told: { y: 'B', x: 'B' }, turn: 0 } } }, m = merge(a, b).progress.story;
  check('two computers: the furthest, and all that was told', m.at === 3 && m.told.x === 'A' && m.told.y === 'B'); check('one of them without a story', merge({ at: 1, progress: {} }, b).progress.story.at === 3 && merge({ progress: {} }, { progress: {} }).progress.story === null);
  b.progress.story = { at: 0, told: {}, turn: 1 }; check('sent back on one, sent back on both', merge(a, b).progress.story.at === 0 && !merge(b, a).progress.story.told.x); }
console.log(failed ? `${failed} failed` : 'all passed'); process.exit(failed ? 1 : 0);
