// The stand in her closet: anything can be looked at by itself before she wears it. Run: node tests/stand.test.js
import { readFileSync } from 'node:fs';
import { ITEMS, LOOKING, about, alone, nameOf, seen } from '../src/wardrobe/alone.js';
import { TABS, USUAL, tidyLook } from '../src/wardrobe/styles.js';
import { SETS } from '../src/wardrobe/swimsets.js';
let bad = 0; const check = (n, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${n}${more ? `  (${more})` : ''}`); if (!ok) bad++; };
const rows = TABS.flatMap((t) => t.rows), row = (k) => rows.find((r) => r.key === k), covered = new Set(Object.entries(ITEMS).flatMap(([k, i]) => [k, ...i.with]));
check('everything in the closet is a thing to look at, or goes with one', rows.every((r) => covered.has(r.key) || ['ride', 'toenails', 'hair'].includes(r.key)), rows.filter((r) => !covered.has(r.key)).map((r) => r.key).join());
check('and nothing is made up', [...covered].every((k) => row(k)) && Object.keys(ITEMS).every((k) => row(k).options));
check('every one of them has a name', Object.keys(ITEMS).every((k) => row(k).options.every(([id]) => nameOf(k, id))));
check('taking something off shows nothing', !seen('hat', 'none') && !seen('swimfeet', 'bare') && !seen('jacket', 'black') && seen('hat', 'beanie') && seen('legs', 'cargo'));
{ // by itself: with all of her closet on, only that one is left
  const all = tidyLook({ ...USUAL, hat: 'beanie', hatdye: 'butter', wreath: 'olive', ears: 'cat', tail: 'fox', horn: 'unicorn', wings: 'fairy', extra: 'both', gloves: 'fingers', armband: 'coil', armside: 'both', hairtie: 'ties', tieside: 'both', socks: 'knee', warmers: 'knit', legband: 'bow', straps: 'greek', swimband: 'beads', swimwrist: 'both', costume: 'goddess', board: 'sunset', ...SETS.cherry.look, swimwrist: 'both' });
  const loose = ['hat', 'wreath', 'ears', 'tail', 'horn', 'wings', 'extra', 'gloves', 'armband', 'hairtie', 'socks', 'warmers', 'legband', 'straps', 'swimband', 'swimankle', 'swimhead', 'swimshades', 'swimover']; let only = true;
  for (const k of Object.keys(ITEMS)) { if (k === 'costume' || k === 'swimset') continue; const l = alone(k, all); only &&= l[k] === all[k] && loose.every((o) => o === k || l[o] === 'none'); } check('one thing at a time', only);
  check('in the colour that is picked', alone('hat', all).hatdye === 'butter'); check('on one arm, where it goes on both', alone('armband', all).armside === 'left' && alone('hairtie', all).tieside === 'left' && alone('swimband', all).swimwrist === 'left');
  check('a whole outfit comes whole', alone('costume', all).costume === 'goddess' && alone('swimset', { ...all, ...SETS.bunny.look, swimset: 'bunny' }).swimtop === SETS.bunny.look.swimtop);
  check('and her own closet is as it was', all.armside === 'both' && all.hat === 'beanie');
}
check('its colours are about it, another one\'s are not', about('hat', 'hatdye') && about('socks', 'sockprint') && !about('hat', 'wreathdye') && !about('hat', 'hat'));
{ const story = readFileSync(new URL('../docs/STORY.md', import.meta.url), 'utf8'); check('what she says meanwhile is in the story, no line twice', LOOKING.every(([t]) => story.includes(t)) && new Set(LOOKING.map((l) => l[0])).size === LOOKING.length, `${LOOKING.length} lines`); }
{ const lab = readFileSync(new URL('../src/wardrobe/lab.js', import.meta.url), 'utf8'); check('the lab coat is there the first time too', !/\/\/[^\n]*return made/.test(lab)); }
console.log(bad ? `${bad} failed` : 'all good'); process.exit(bad ? 1 : 0);
