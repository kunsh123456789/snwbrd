// her baggy T-shirt, what is drawn on it, and her jean shorts
import { readFileSync } from 'node:fs';
import { LETTERS, MOST, STAMPS, TEE_ROWS, clothOf, flat, marks, sizeOf, tidyShirt } from '../src/wardrobe/shirt.js';
import { surface } from '../src/wardrobe/tee.js';
import { bareLegs, denim } from '../src/wardrobe/casual.js';
import { alone, held } from '../src/wardrobe/alone.js';
import { SAYS, TABS, USUAL, anyLook, tidyLook } from '../src/wardrobe/styles.js';

const ROWS = TABS.flatMap((t) => t.rows ?? []);
let failed = 0;
const check = (name, ok, note = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${note ? `  (${note})` : ''}`); if (!ok) failed++; };
/** A canvas that only counts, and that minds a number that isn't one. */
const pen = () => { const o = { n: 0, bad: 0 }; return new Proxy(o, { get: (t, k) => (k in t ? t[k] : (...a) => { t.n++; if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) t.bad++; return { addColorStop() {}, width: 10 }; }), set: (t, k, v) => { t[k] = v; return true; } }); };

const good = { f: [['l', '#cf2436', 18, [100, 100, 300, 300]], ['s', '#e2648f', 120, 'pig', 500, 400, 20], ['t', '#232128', 80, 'PIGGY', 500, 600, 0]], b: [['e', 30, [1, 2, 3, 4]]] };
check('a drawing is kept as it is', JSON.stringify(tidyShirt(good)) === JSON.stringify(good) && JSON.stringify(tidyShirt(JSON.parse(JSON.stringify(tidyShirt(good))))) === JSON.stringify(good));
check('rubbish is not', [null, 7, 'x', [], {}, { f: 'no' }, { f: [null, 3, [], ['z'], ['s', 'red;', 1, 'nope', 0, 0, 0], ['l', '#fff', NaN, ['a']]] }].every((s) => { const t = tidyShirt(s); return !t || !(t.f.length + t.b.length); }));
const lots = tidyShirt({ f: Array.from({ length: 999 }, () => ['t', '#cf2436', 9999, 'x'.repeat(99), 5e9, -5e9, 9999]), b: [] }); check('nor too much of it', lots.f.length <= MOST && lots.f.every((m) => m[3].length <= LETTERS && sizeOf(m).every(Number.isFinite)));
check('a look without a drawing has none', !('shirt' in tidyLook({})) && tidyLook({ shirt: good }).shirt.f.length === 3 && USUAL.top === 'jacket');

let bad = 0; for (const [name, paint] of Object.values(STAMPS)) { const q = pen(); paint(q, '#cf2436', '#ffffff'); if (!name || !q.n || q.bad) bad++; } check('eighteen stamps, and each can be drawn', Object.keys(STAMPS).length === 18 && !bad);
{ const q = pen(); marks(q, good.f, 640); marks(q, good.b, 640); for (const [id] of TEE_ROWS.find((r) => r.key === 'teeprint').options) for (const back of [false, true]) clothOf(q, { teeprint: id, teedye: 'white', teetwo: 'cherry' }, back, 640); check('marks and patterns can be drawn', q.n > 50 && !q.bad); }
check('it lies inside the picture', [false, true].every((b) => flat(b).every((p) => p.every((v) => v > 0 && v < 1000))));

// the cloth: closed, but for where her head, her arms and she herself go through
const n = new Map(), spot = (v) => v.map((o) => Math.round(o * 1e5)).join(' '); for (const t of surface()) t.forEach((v, i) => { const a = spot(v), b = spot(t[(i + 1) % 3]); if (a !== b) { const k = a < b ? `${a},${b}` : `${b},${a}`; n.set(k, (n.get(k) ?? 0) + 1); } });
const open = [...n].filter(([, c]) => c % 2).map(([k]) => k.split(',')[0].split(' ').map((o) => o / 1e5)), rings = open.filter(([x, y]) => y < 0.885 || Math.abs(x) > 0.34 || (y > 1.44 && Math.abs(x) < 0.12));
check('no holes in it, but the hem, the cuffs and the neck', open.length > 60 && rings.length === open.length, `${open.length} edges, ${open.length - rings.length} stray`);

check('the shorts are worn with nothing over them but her top', bareLegs({ ...USUAL, legs: 'denim' }) && !bareLegs(USUAL) && !bareLegs({ ...USUAL, legs: 'denim', costume: 'santa' }) && denim({ denimdye: 'black' }).color !== denim({}).color);
const row = (k) => ROWS.find((r) => r.key === k); check('both are in the closet', TABS[0].name === 'Tops' && row('top').options.some(([i]) => i === 'tee') && row('legs').options.some(([i]) => i === 'denim') && held('legs', { legs: 'denim' }) === 'low');
check('on the stand it has its drawing', alone('top', { ...USUAL, top: 'tee', shirt: good }).shirt === good || alone('top', { ...USUAL, top: 'tee', shirt: good }).shirt?.f.length === 3);
let r = 0; for (let i = 0; i < 300; i++) { const l = tidyLook(anyLook()); if (!row('top').options.some(([o]) => o === l.top)) r++; } check('a surprise is something there is', !r);
const story = readFileSync(new URL('../docs/STORY.md', import.meta.url), 'utf8').replaceAll('*', ''); check('her lines are in the story', ['tee', 'denim', 'shirt'].every((k) => SAYS[k].length > 1 && SAYS[k].every(([l]) => story.includes(l.replaceAll('*', '')))));
if (failed) { console.log(`${failed} failed`); process.exit(1); }
