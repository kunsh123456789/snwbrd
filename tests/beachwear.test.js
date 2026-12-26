// What the villagers say when she is out in a bikini. Run: node tests/beachwear.test.js
import { readFileSync } from 'node:fs';
import { BEACH, BIKINI, OUTFIT, FLOORED } from '../src/resort/people/beachwear.js';
import { Talk } from '../src/resort/people/Talk.js';
import { TALK, CHILDREN, CHARMER } from '../src/resort/people/lines.js';
import { CAST } from '../src/resort/people/cast.js';
let bad = 0; const ok = (what, yes, more = '') => { if (!yes) bad++; console.log(`${yes ? 'PASS' : 'FAIL'}  ${what}  ${more}`); };
const talks = [...Object.values(BIKINI).flat(), ...Object.values(OUTFIT).flat()], people = CAST.filter((p) => !p.hidden || TALK[p.id]);
ok('everybody has two of their own', people.every((p) => BIKINI[p.id]?.length === 2), people.filter((p) => BIKINI[p.id]?.length !== 2).map((p) => p.id).join(' '));
ok('nobody who is not in the village', Object.keys(BIKINI).every((id) => CAST.some((p) => p.id === id)));
ok('they take turns, and nothing is too long for a bubble', talks.every((t) => t.every((l, i) => (i % 2 ? l.length === 2 && l[0].length < 90 : typeof l === 'string' && l.length < 110))));
{ const all = talks.map((t) => t[0]), old = new Set(Object.values(TALK).flat().map((t) => t[0])), twice = all.filter((l, i) => all.indexOf(l) !== i || (old.has(l) && l !== 'Cold enough for you?')); ok('no line twice', !twice.length, twice.join(' / ')); }
ok('a word for each outfit', BEACH.every((c) => OUTFIT[c]?.length));
{ const book = readFileSync(new URL('../docs/STORY.md', import.meta.url), 'utf8'), none = [...talks.flat().map((l) => (Array.isArray(l) ? l[0] : l)), ...FLOORED].filter((l) => !book.includes(l)); ok('every line is in the book', !none.length, none.join(' / ')); }
const seed = (n) => () => (n = (n * 16807 + 11) % 2147483647) / 2147483647, make = (on) => { const people = CAST.map((who) => ({ who, x: 0, z: 0, wait: 0 })), t = new Talk({ people, time: 0 }, () => {}, seed(9)); t.beach = () => on; return { t, one: (id) => people.find((p) => p.who.id === id) }; };
{ const { t, one } = make('polka'); let first = 0, only = 0; for (const p of people) { if (BIKINI[p.id].includes(t.choose(one(p.id)))) first++; } ok('the first thing anybody says is about that', first === people.length, `${first} of ${people.length}`); for (const id of CHILDREN) for (let i = 0; i < 40; i++) { const l = t.choose(one(id)); if (BIKINI[id].includes(l) || TALK[id].includes(l)) only++; } ok('a child never talks about the outfit', only === CHILDREN.length * 40); }
{ const { t, one } = make('bikini'), p = one('baker'), got = Array.from({ length: 60 }, () => t.choose(p)), n = got.filter((l) => BIKINI.baker.includes(l)).length; ok('both of them early on, then only now and then', new Set(got.slice(0, 4).filter((l) => BIKINI.baker.includes(l))).size === 2 && n > 10 && n < 40, `${n} of 60`); }
{ const { t, one } = make(null); ok('not a word about it in her ski things', people.every((p) => { for (let i = 0; i < 12; i++) if (BIKINI[p.id].includes(t.choose(one(p.id)))) return false; return true; })); }
{ const { t, one } = make('swim'); t.choose(one(CHARMER)); ok('the flirt does not use up one of his tries', t.tries === 0); t.news = () => ['A story']; ok('news of the village comes first', t.choose(one('baker'))[0] === 'A story'); }
console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
