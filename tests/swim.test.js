import { readFileSync } from 'node:fs';
import { SWIM_ROWS, BEACH_ROWS, SET_ROW, SETS, EARN, SWIM_KEYS, HUES, toEarn, pieceName, anySwim } from '../src/wardrobe/swimsets.js';
import { SWIM } from '../src/wardrobe/swim.js';
import { TABS, USUAL, SAYS, WITH, tidyLook, anyLook } from '../src/wardrobe/styles.js';
import { COSTUMES } from '../src/wardrobe/costumes.js';
import { LINES } from '../src/wardrobe/swimlines.js';
import { DECKS } from '../src/wardrobe/deck.js';
import { Deeds } from '../src/lab/deeds.js';

let failed = 0; const check = (name, ok, more = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${more ? `  ${more}` : ''}`); };
const rows = [...SWIM_ROWS, ...BEACH_ROWS], ids = (r) => (r.options ?? r.dyes).map(([id]) => id), row = (k) => rows.find((r) => r.key === k), none = () => 0, all = () => 1e9;

check('eight tops, seven bottoms, fourteen patterns and fourteen colours', ids(row('swimtop')).length === 8 && ids(row('swimlow')).length === 7 && ids(row('swimprint')).length === 14 && HUES.length === 14);
check('a bracelet is a choice of its own, with its colour and its wrist', ids(row('swimband')).length === 10 && ids(row('swimband'))[0] === 'none' && row('swimbandhue') && ids(row('swimwrist')).length === 3);
check('no necklaces', !JSON.stringify(rows).toLowerCase().includes('necklace'));
check('both tabs are in her closet', ['Swimwear', 'Beach'].every((n) => TABS.some((t) => t.name === n && t.swim)));
check('nothing is there twice', rows.every((r) => new Set(ids(r)).size === ids(r).length) && new Set(rows.map((r) => r.key)).size === rows.length);

const sets = Object.entries(SETS);
check('ten sets', sets.length === 10 && SET_ROW.options.length === 11);
check('a set says something about everything, and all of it is there', sets.every(([, s]) => rows.every((r) => ids(r).includes(s.look[r.key])) && Object.keys(s.look).every((k) => SWIM_KEYS.has(k))));
check('each has a board of its own', sets.every(([, s]) => DECKS[s.deck]) && new Set(sets.map(([, s]) => s.deck)).size === 10 && sets.every(([id, s]) => SWIM.swim.deck({ swimset: id }) === s.deck) && !!DECKS[SWIM.swim.deck({ swimset: 'own' })]);
const story = readFileSync(new URL('../docs/STORY.md', import.meta.url), 'utf8');
{ const l = ['swim', 'earn', 'Swimwear', 'Beach', ...sets.map(([id]) => id)], bad = l.filter((k) => !(SAYS[k]?.length >= 2) || !SAYS[k].every(([t]) => story.includes(t))); check('she has two things to say about each, and they are in the story', !bad.length, bad.join(' ')); }

{ const said = Object.values(LINES).flat(), keys = Object.keys(LINES), known = new Set([...rows.flatMap((r) => ids(r).map((id) => `${r.key}.${id}`)), ...Object.keys(SETS), ...Object.keys(COSTUMES), 'colour', 'swim']), older = new Set(Object.values(SAYS).flat().map(([t]) => t));
  const bare = rows.filter((r) => r.options && !['swimset'].includes(r.key)).flatMap((r) => ids(r).map((id) => `${r.key}.${id}`)).filter((k) => !LINES[k]);
  check('every piece has something of its own to be said about it', !bare.length, bare.join(' ')); check('each line belongs to something, is there once, has a face, and is in the story', keys.every((k) => known.has(k)) && new Set(said.map(([t]) => t)).size === said.length && said.every(([t, f]) => !older.has(t) && f && story.includes(t)), `${said.length} lines`); }

check('what has to be earned is there to choose', Object.keys(EARN).every((it) => { const [k, id] = it.split('.'); return ids(row(k)).includes(id) && pieceName(it); }));
check('the first of everything needs nothing', rows.every((r) => !toEarn(r.key, ids(r)[0], none)));
{ const d = new Deeds({ progress: {}, note() {} }); check('all of it is counted', Object.values(EARN).every(([what, n, how]) => Number.isFinite(d.count(what)) && n > 0 && how)); }
check('a set waits for its last piece', sets.every(([id, s]) => { const e = Object.entries(s.look).map(([k, v]) => EARN[`${k}.${v}`]).filter(Boolean); return !toEarn('swimset', id, all) && (!e.length || !!toEarn('swimset', id, none)); }));
check('something by chance is never what has not been earned', Array.from({ length: 200 }, () => anySwim(none)).every((l) => l.costume === 'swim' && rows.every((r) => ids(r).includes(l[r.key]) && !toEarn(r.key, l[r.key], none))));

check('it comes with the bikini, and is a costume like the others', WITH.swim[0] === 'bikini' && COSTUMES.swim.body && COSTUMES.swim.fits);
check('an old save gets something to wear', [...SWIM_KEYS].every((k) => tidyLook({ jacket: 'x' })[k] === USUAL[k] && USUAL[k] !== undefined));
check('dressing her by chance leaves the swimwear as it comes', [...SWIM_KEYS].every((k) => anyLook()[k] === USUAL[k]));
{ const { sewn } = await import('../src/wardrobe/sewn.js'), g = sewn('feet', () => 0), p = g.attributes.position, c = g.attributes.color, skin = c.getX(0); let low = 9, high = 0, nails = 0; const at = new Set(); for (let i = 0; i < p.count; i++) { low = Math.min(low, p.getY(i)); high = Math.max(high, p.getY(i)); if (Math.abs(c.getX(i) - skin) > 0.01 && ++nails && p.getX(i) > 0) at.add([0.118, 0.138, 0.1525, 0.165, 0.175].findIndex((x) => Math.abs(x - p.getX(i)) < 0.0055)); }
  check('her feet stand on the floor and reach her legs, with a nail on each of five toes', low > 0 && low < 0.005 && Math.abs(high - 0.159) < 0.0015 && nails > 200 && [0, 1, 2, 3, 4].every((i) => at.has(i)), `${low.toFixed(4)} ${high.toFixed(4)} ${nails}`); }
console.log(failed ? `${failed} FAILED` : 'all passed'); process.exit(failed ? 1 : 0);
