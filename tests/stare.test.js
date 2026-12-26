import { CAUGHT, Stare, TOES, Toes, onFeet, partAt } from '../src/wardrobe/stare.js';

let failed = 0;
const check = (name, ok, note = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${note ? `  (${note})` : ''}`); if (!ok) failed++; };
const at = { foot: 0.08, hips: 0.93, neck: 1.43 }, look = (y, front) => partAt(y, front, at);

check('from the front', look(1.62, 1) === 'face' && look(1.28, 1) === 'chest' && look(0.5, 1) === 'legs' && look(0.05, 1) === 'feet');
check('from behind', look(0.90, -1) === 'butt' && look(1.62, -1) === null && look(1.28, -1) === null && look(0.5, -1) === 'legs');
check('nothing to say about the rest', look(0.90, 1) === null && look(1.10, 1) === null && look(2.2, 1) === null);
const s = new Stare(), run = (part, secs, free) => { const out = []; for (let t = 0; t < secs; t += 0.1) { const l = s.look(part, 0.1, free); if (l) out.push(l[0]); } return out; };
check('a glance is not staring', !run('face', 1.2).length && !run('legs', 1.2).length);
const all = run('butt', 21); check('she goes on about it, never the same twice', all.length === 4 && new Set(all).size === 4, `${all.length}`);
check('she waits until she has stopped talking', !run('feet', 9, false).length && run('feet', 0.2).length === 1);
check('five things, four lines each, and none too long', Object.keys(CAUGHT).join() === 'face,chest,butt,legs,feet' && Object.values(CAUGHT).every((l) => l.length === 4 && l.every(([w, f]) => w.length < 90 && f)));
{ const { readFileSync } = await import('node:fs'), t = new Toes(), stay = (near, secs, wear = 'bare') => { const out = []; for (let i = 0; i < secs * 10; i++) { const l = t.look(near, wear, 0.1); if (l) out.push(l[0]); } return out; }, has = (k, w) => TOES[k].some((l) => l[0] === w);
  check('nothing from further off', !stay(0.2, 5).length); const near = stay(0.6, 80); check('close to her toes she goes on about it, each once', near.length >= 13 && new Set(near.slice(0, 13)).size === 13 && has('bare', near[0]), `${near.length}`);
  check('once about as near as it goes', stay(1, 5).filter((w) => has('closest', w)).length === 1); const up = stay(0, 20); check('and one word when he comes up', up.length === 1 && has('back', up[0]));
  check('what is on them', onFeet({ costume: 'swim', swimfeet: 'sandals' }) === 'sandals' && onFeet({ costume: 'none' }) === 'boots' && onFeet({ costume: 'denim' }) === null); const story = readFileSync('docs/STORY.md', 'utf8'), all = Object.values(TOES).flat(); check('all of them are in the story, all different, none too long', new Set(all.map((l) => l[0])).size === all.length && all.every(([w, f]) => w.length < 90 && f && story.includes(w)), `${all.length}`); }
console.log(failed ? `${failed} failed` : 'all passed'); process.exit(failed ? 1 : 0);
