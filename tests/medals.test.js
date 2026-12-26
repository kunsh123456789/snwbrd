// Achievements and her faces. Run: node tests/medals.test.js
import { readFileSync, existsSync } from 'node:fs';
import { MEDALS, GROUPS, PAYS, done } from '../src/hud/medalList.js';
import { Deeds, together } from '../src/lab/deeds.js';
import { Save } from '../src/core/Save.js';
import { Purse } from '../src/shop/Purse.js';
import { FACE_NAMES, REACTS, faceFor } from '../src/render/feelings.js';
let bad = 0; const check = (n, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${n}${more ? `  (${more})` : ''}`); if (!ok) bad++; };
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), face = read('src/render/RiderFace.js'), story = read('docs/STORY.md'), uniq = (l) => new Set(l).size === l.length;
check('every one has a name, something to do, a face and a word from her, all different', ['id', 'name', 'say'].every((k) => uniq(MEDALS.map((m) => m[k]))) && MEDALS.every((m) => m.how && PAYS[m.tier] && m.n > 0 && FACE_NAMES[m.face]), `${MEDALS.length} in ${GROUPS.length} groups`);
check('and it is all in the story', MEDALS.every((m) => story.includes(`- **${m.name}**: ${m.say}`)));
const src = ['src/main.js', 'src/lab/deeds.js', 'src/wardrobe/Closet.js', 'src/moves/Moves.js'].map(read).join('') + read('src/main.js');
check('each counts something the game counts', MEDALS.every((m) => typeof m.what !== 'string' || m.what === 'parts' || new RegExp(`did\\('${m.what}'|\\b${m.what}: `).test(src)), MEDALS.filter((m) => typeof m.what === 'string' && m.what !== 'parts' && !new RegExp(`did\\('${m.what}'|\\b${m.what}: `).test(src)).map((m) => m.what).join());
{ // done, paid once, and kept
  const mem = {}, store = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } }, save = new Save(store), deeds = new Deeds(save), purse = new Purse(save), el = () => ({ style: { setProperty() {} }, dataset: {}, classList: { add() {}, remove() {} }, append() {}, setAttribute() {}, offsetHeight: 100 });
  globalThis.document = { createElement: el, body: el() }; const text = read('src/hud/Medals.js').replace(/import '.*css';/, '').replace("'./medalList.js'", `'${new URL('../src/hud/medalList.js', import.meta.url)}'`);
  const { Medals } = await import(`data:text/javascript,${encodeURIComponent(text)}`); const up = [], m = new Medals({ deeds, pay: (n) => purse.earn(n), on: (x) => up.push(x.id) });
  m.check(); check('a new game has none', m.count === 0 && !m.waiting.length); deeds.did('tricks', 10); deeds.did('falls'); m.check(); m.check();
  check('done once, paid once', m.count === 2 && purse.left === 1000 && m.waiting.length === 2, `${purse.left}`);
  for (let i = 0; i < 40; i++) m.update(0.1, false); check('it waits while something else has the screen', !up.length); for (let i = 0; i < 40; i++) m.update(0.1, true); check('one card at a time', up.length === 1); for (let i = 0; i < 120; i++) m.update(0.1, true); check('then the next', up.length === 2, up.join());
  check('still there after a reload', new Medals({ deeds: new Deeds(new Save(store)), pay() {} }).count === 2);
  const all = Object.fromEntries(MEDALS.slice(0, -2).map((x) => [x.id, 1])); deeds.write({ medals: all, designed: 1 }); m.check(); check('the last one comes with the others', m.has('every') && m.count === MEDALS.length && done(MEDALS.at(-1), deeds) === MEDALS.length - 1);
  save.restart(); deeds.look(); check('starting over takes them away', m.count === 0);
  deeds.write({ falls: 30, tricks: 200, rails: 90 }); m.waiting.length = 0; m.check(true); check('an old save gets one card for the lot', m.waiting.length === 1 && m.count > 4, m.waiting[0]?.name);
}
check('two devices: nobody loses one', Object.keys(together({ medals: { a: 1 } }, { medals: { b: 1 } }).medals).length === 2);
check('every face is painted and known', Object.keys(FACE_NAMES).every((f) => existsSync(new URL(`../assets/textures/pixel_faces/${f}.png`, import.meta.url)) && face.includes(`${f}: px_${f}`)), `${Object.keys(FACE_NAMES).length} faces`);
check('and those a ride brings out', Object.values(REACTS).flat().every(([f, s]) => FACE_NAMES[f] && s > 0) && [...src.matchAll(/react\((?:needle \? )?'(\w+)'/g)].every((x) => REACTS[x[1]]));
check('a line keeps its face, and they vary', faceFor('smug', 'One.') === faceFor('smug', 'One.') && new Set(Array.from({ length: 40 }, (_, i) => faceFor('smug', `Line ${i}`))).size === 3 && faceFor('content', 'x') === 'content' && faceFor(null, 'x') === null);
console.log(bad ? `${bad} failed` : 'all good'); process.exit(bad ? 1 : 0);
