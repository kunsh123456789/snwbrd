import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { sewn, has, Figure, FIT } from '../src/wardrobe/sewn.js';
import { OUTFITS } from '../src/wardrobe/outfits.js';

let failed = 0;
const check = (name, ok, note = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${note ? `  (${note})` : ''}`); if (!ok) failed++; };
const data = JSON.parse(readFileSync('assets/models/costumes.json', 'utf8')), names = [...new Set(Object.values(OUTFITS).filter((o) => o.made).flatMap((o) => [o.made({})]))], bone = (n) => data.bones.indexOf(n) + 3;

check('every modelled costume is there, and her own shape: under her winter things and by itself, and her feet', [...names, 'under', 'bare', 'feet'].every(has) && Object.keys(data.sets).length === names.length + 3, names.join(' '));
const bad = [], heavy = [];
for (const n of names) {
  const g = sewn(n, bone), p = g.attributes.position, w = g.attributes.skinWeight, j = g.attributes.skinIndex, i = g.index; let ok = p.count > 5000, low = 9, high = 0, wide = 0; g.computeBoundingBox(); low = g.boundingBox.min.y; high = g.boundingBox.max.y; wide = g.boundingBox.max.x;
  for (let k = 0; k < p.count && ok; k++) { let s = 0; for (let q = 0; q < 4; q++) { s += w.getComponent(k, q); ok &&= j.getComponent(k, q) >= 3 && j.getComponent(k, q) < data.bones.length + 3; } ok &&= Math.abs(s - 1) < 1e-4 && Number.isFinite(p.getX(k)); }
  for (let k = 0; k < i.count && ok; k++) ok = i.getX(k) < p.count;
  if (!ok || Math.abs(low) > 0.01 || high < 1.6 || high > 2.1 || Math.abs(wide - 0.89) > 0.03 || g.groups.reduce((a, q) => a + q.count, 0) !== i.count) bad.push(`${n} ${low.toFixed(3)} ${high.toFixed(2)} ${wide.toFixed(2)}`); if (i.count / 3 > 45000) heavy.push(n);
}
check('each stands on the floor, is her size, and hangs on her bones', !bad.length, bad.join(', ')); check('none has too much in it', !heavy.length, heavy.join(' '));
check('two of her can wear the same', sewn('bikini', bone) !== sewn('bikini', bone)); check('her head is a little bigger, and lower', FIT.elements[0] > 1 && FIT.elements[13] + 1.6 * FIT.elements[5] < 1.6);
// her arms are longer in those, and only in those
const joint = (name, x, y) => { const b = new THREE.Bone(); b.name = name; b.position.set(x, y, 0); return b; }, chest = joint('chest', 0, 1.2), arm = joint('upper_armL', 0.16, 0.174), fore = joint('forearmL', 0.263, -0.028); chest.add(arm); arm.add(fore); chest.updateMatrixWorld(true);
const figure = new Figure(new THREE.Skeleton([chest, arm, fore])), was = fore.position.clone(); figure.wear(true); const long = fore.position.x; fore.position.copy(was); figure.hold(); const kept = fore.position.x === long; figure.wear(false);
check('her arms are longer in them, stay so when she moves, and are her own again afterwards', long > was.x + 0.01 && kept && fore.position.equals(was) && chest.position.y === 1.2);
{ const p = sewn('under', bone).attributes.position; let wide = 0; for (let i = 0; i < p.count; i++) wide = Math.max(wide, p.getX(i)); check('what shows under a short jacket is as it was', Math.abs(wide - 0.82) < 0.03, wide.toFixed(2)); }
console.log(failed ? `${failed} failed` : 'all passed'); process.exit(failed ? 1 : 0);
