import { EGGS, Eggs, Quiz, spiderOf } from '../src/wardrobe/eggs.js';
import { merge } from '../src/core/merge.js';
import { readFileSync, readdirSync } from 'node:fs';

let failed = 0;
const check = (name, ok, note = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${note ? `  (${note})` : ''}`); if (!ok) failed++; };
const start = () => { const kept = new Set(); return { kept, eggs: new Eggs({ has: (id) => kept.has(id), give: (id) => kept.add(id) }) }; };

{ const bad = []; for (const [id, e] of Object.entries(EGGS)) { if (!e.each) continue; const { kept, eggs } = start(), got = e.each.slice(0, e.need).map((i) => eggs.press(i)); if (!kept.has(id) || got.slice(0, -1).some((g) => g?.found && g.id === id) || e.each.length < e.need) bad.push(id); } check('each set of things in the lab finds its outfit, and not before the last', !bad.length, bad.join()); }
{ const { kept, eggs } = start(); for (let i = 0; i < 9; i++) eggs.press('tub'); check('the same thing over and over counts once', !kept.has('tidecaller')); for (const i of ['kettle', 'loo', 'washer']) eggs.press(i); check('five liquids: four are not enough', !kept.has('tidecaller')); eggs.press('cocoa'); check('five are', kept.has('tidecaller')); }
{ const { kept, eggs } = start(); for (let i = 0; i < 4; i++) eggs.press('boiler'); eggs.press('duck'); eggs.press('boiler'); check('the boiler has to be pushed five times running', !kept.has('dinosaur')); for (let i = 0; i < 4; i++) eggs.press('boiler'); check('and then there is a dinosaur', kept.has('dinosaur')); }
{ const { kept, eggs } = start(); for (let i = 0; i < 7; i++) eggs.press('qblock'); check('seven coins', kept.has('playertwo') && eggs.press('qblock') === null); }
{ const items = readdirSync('src/lab/bays').map((f) => readFileSync(`src/lab/bays/${f}`, 'utf8')).join('') + readFileSync('src/lab/Lab.js', 'utf8'), gone = Object.values(EGGS).flatMap((e) => e.each ?? (e.press ? [e.press] : [])).filter((i) => !items.includes(`item('${i}'`) && !items.includes(`poster(b, '${i}'`)); check('everything they ask for is in the lab', !gone.length, gone.join()); }
{ const q = new Quiz(); check('a name she does not know', q.answer('Batman') === 'no' && q.answer('') === 'no'); check('one spider under two names is one', q.answer('Miles Morales') === 'new' && q.answer('miles') === 'again'); q.answer('Spider-Ham'); q.answer('spiderman noir'); check('three so far', q.got.size === 3 && !q.done); q.answer('the Spider-Punk, Peni Parker'); check('five, however they are written', q.done); }
check('spelling is forgiven', spiderOf('SPIDER GWEN') === spiderOf('gwen stacy') && spiderOf('Spider-Man 2099') === spiderOf("Miguel O'Hara") && spiderOf('spider-man') === spiderOf('Peter Parker') && spiderOf('spider-man') >= 0);
{ const m = merge({ at: 1, progress: { eggs: { suit: 1 } } }, { at: 2, progress: { eggs: { bikini: 1 } } }); check('what was found on two computers is found on both', m.progress.eggs.suit && m.progress.eggs.bikini); }
{ const { TABS, SAYS, LOCKED, WITH, tidyLook } = await import('../src/wardrobe/styles.js'), { COSTUMES } = await import('../src/wardrobe/costumes.js'), all = TABS.find((t) => t.name === 'Costumes').rows[0].options.map(([id]) => id).filter((id) => id !== 'none');
  check('every costume can be worn, and she has two things to say in it', all.every((id) => COSTUMES[id] && SAYS[id]?.length > 1 && tidyLook({ costume: id }).costume === id)); check('every hidden one has a hint', [...LOCKED].every((id) => id === 'gwenpool' || EGGS[WITH[id]?.[0] ?? id].hint?.length === 2)); }
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
