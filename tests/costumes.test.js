import { readFileSync } from 'node:fs';
import { sewn, has, FIT } from '../src/wardrobe/sewn.js';
import { OUTFITS } from '../src/wardrobe/outfits.js';

let failed = 0;
const check = (name, ok, note = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${note ? `  (${note})` : ''}`); if (!ok) failed++; };
const data = JSON.parse(readFileSync('assets/models/costumes.json', 'utf8')), names = [...new Set(Object.values(OUTFITS).filter((o) => o.made).flatMap((o) => [o.made({ mask: 'on' }), o.made({ mask: 'off' })]))], bone = (n) => data.bones.indexOf(n) + 3;

check('every modelled costume is there, and nothing that is never worn', names.every(has) && Object.keys(data.sets).length === names.length, names.join(' '));
const bad = [], heavy = [];
for (const n of names) {
  const g = sewn(n, bone), p = g.attributes.position, w = g.attributes.skinWeight, j = g.attributes.skinIndex, i = g.index; let ok = p.count > 5000, low = 9, high = 0, wide = 0; g.computeBoundingBox(); low = g.boundingBox.min.y; high = g.boundingBox.max.y; wide = g.boundingBox.max.x;
  for (let k = 0; k < p.count && ok; k++) { let s = 0; for (let q = 0; q < 4; q++) { s += w.getComponent(k, q); ok &&= j.getComponent(k, q) >= 3 && j.getComponent(k, q) < data.bones.length + 3; } ok &&= Math.abs(s - 1) < 1e-4 && Number.isFinite(p.getX(k)); }
  for (let k = 0; k < i.count && ok; k++) ok = i.getX(k) < p.count;
  if (!ok || Math.abs(low) > 0.01 || high < 1.6 || high > 2.1 || Math.abs(wide - 0.82) > 0.03 || g.groups.reduce((a, q) => a + q.count, 0) !== i.count) bad.push(`${n} ${low.toFixed(3)} ${high.toFixed(2)} ${wide.toFixed(2)}`); if (i.count / 3 > 45000) heavy.push(n);
}
check('each stands on the floor, is her size, and hangs on her bones', !bad.length, bad.join(', ')); check('none has too much in it', !heavy.length, heavy.join(' '));
check('two of her can wear the same', sewn('ember', bone) !== sewn('ember', bone)); check('her head is a little bigger, and lower', FIT.elements[0] > 1 && FIT.elements[13] + 1.6 * FIT.elements[5] < 1.6);
console.log(failed ? `${failed} failed` : 'all passed'); process.exit(failed ? 1 : 0);
