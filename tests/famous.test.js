// The outfits after people from films, games and shows (src/wardrobe/famous.js): that each can be found, and that what has to be done for it can be done.
import { EGGS } from '../src/wardrobe/eggs.js';
import { FAMOUS } from '../src/wardrobe/famous.js';
import { SUMMERS } from '../src/wardrobe/summer.js';
import { COSTUMES } from '../src/wardrobe/costumes.js';
import { DECKS } from '../src/wardrobe/deck.js';
import { SAYS, WITH } from '../src/wardrobe/styles.js';
import { MACHINES } from '../src/arcade/games.js';
import { jobs } from '../src/story/missions.js';
import { FINDS } from '../src/wild/finds.js';
import { Deeds } from '../src/lab/deeds.js';
import { readFileSync } from 'node:fs';

let failed = 0;
const check = (name, ok, note = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${note ? `  (${note})` : ''}`); if (!ok) failed++; };
const suits = Object.keys(SUMMERS).filter((id) => id !== 'labday'), ids = [...Object.keys(FAMOUS), ...suits.filter((id) => EGGS[id])], main = readFileSync('src/main.js', 'utf8'), story = readFileSync('docs/STORY.md', 'utf8');
check('eighteen of them, eleven for the summer, and three for Christmas', Object.keys(FAMOUS).length === 18 && suits.length === 14);
check('a summer suit is found by itself, or comes with the winter one', suits.every((id) => !!EGGS[id] !== !!EGGS[WITH[id]?.[0]] && SAYS[id]?.length === 2 && DECKS[COSTUMES[id].deck]));
check('what she says in those is written down too', suits.every((id) => SAYS[id].every((l) => story.replaceAll('*', '').includes(l[0].replaceAll('*', '')))));
{ const bad = ids.filter((id) => !EGGS[id]?.deed || !COSTUMES[id] || SAYS[id]?.length !== 2 || !DECKS[COSTUMES[id].deck]); check('each has a way to be found, a board and two things to say', !bad.length, bad.join()); }
check('as many machines as there are', EGGS.dva.deed[1] === MACHINES.length, `${MACHINES.length}`);
check('as many side missions as there are', EGGS.kim.deed[1] === jobs(() => 1).length, `${jobs(() => 1).length}`);
check('enough clues out there', FINDS.filter((f) => f.kind === 'clue').length >= EGGS.wonder.deed[1]);
{ const known = readFileSync('src/lab/deeds.js', 'utf8'), bad = ids.map((id) => EGGS[id].deed[0]).filter((d) => !main.includes(`deeds.did('${d}'`) && !known.includes(`${d}: `)); check('something counts every deed', !bad.length, bad.join()); }
{ const said = (t) => t.replaceAll('*', ''), text = said(story), bad = ids.filter((id) => ![EGGS[id].hint[0], EGGS[id].found[0], ...SAYS[id].map((l) => l[0])].every((l) => text.includes(said(l)))); check('what she says is written down', !bad.length, bad.join()); }
{ const p = { sights: { a: 1, b: 1 }, finds: { [FINDS.find((f) => f.kind === 'clue').id]: 1, [FINDS.find((f) => f.kind === 'part').id]: 1 } }, d = new Deeds({ progress: p, note: (c) => Object.assign(p, c) }, () => {}); check('landmarks and clues are counted, and other finds are not', d.count('landmarks') === 2 && d.count('truths') === 1);
  d.did('felled', 7); d.did('felled', 4); check('of trees in one ride the most counts, not all of them', d.count('felled') === 7, `${d.count('felled')}`); }
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
