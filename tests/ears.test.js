// Her ears and tails, and what she is made of from close by. Run: node tests/ears.test.js
import * as THREE from 'three';
import { readFileSync } from 'node:fs';
import { EARS, TAILS, ear, horn, tail, puff } from '../src/wardrobe/ears.js';
import { closeUp, finer, times, twice } from '../src/wardrobe/fine.js';
import { FURRY } from '../src/wardrobe/furlines.js';
import { TABS, USUAL, tidyLook, UNDER } from '../src/wardrobe/styles.js';
let bad = 0; const check = (n, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${n}${more ? `  (${more})` : ''}`); if (!ok) bad++; };
const opts2 = (k) => rows.find((r) => r.key === k).dyes.map((o) => o[0]);
const sound = (g) => { const p = g.attributes.position.array, n = g.attributes.normal.array; return p.every(Number.isFinite) && n.every(Number.isFinite); };
const rows = TABS.find((t) => t.name === 'Ears & tail').rows, opts = (k) => rows.find((r) => r.key === k).options.map((o) => o[0]);
check('every pair of ears and every tail in the closet is there', opts('ears').slice(1).every((e) => EARS[e]) && opts('tail').slice(1).every((e) => TAILS[e]));
check('one rabbit ear folds, and only one', EARS.lop.filter((e) => e.fold).length === 1 && !EARS.bunny.some((e) => e.fold));
check('every ear and tail is sound', Object.values(EARS).flat().every((e) => sound(ear(e, '#884422'))) && sound(tail(TAILS.cat, '#222222')) && sound(tail(TAILS.fox, '#cc6622')) && sound(puff(0.05, '#ffffff')));
check('a horn of every colour, sound and pointed', opts2('horndye').every((k) => { const g = horn(k); g.computeBoundingBox(); return sound(g) && g.boundingBox.max.y > 0.2; }));
check('polish for her toes that stays on with any outfit', ['toenails', 'horn', 'horndye'].every((k) => UNDER.has(k)) && USUAL.toenails === 'own' && !('nails' in USUAL) && USUAL.horn === 'none' && tidyLook({ costume: 'swim', toenails: 'gold' }).toenails === 'gold' && ['toenails'].every((k) => FURRY[`${k}.any`].length > 3 && FURRY[`${k}.own`]));
{ const top = (e) => { const g = ear(e, '#fff'); g.computeBoundingBox(); return g.boundingBox.max.y; }; check('the folded one is the shorter', top(EARS.lop[1]) < 0.75 * top(EARS.lop[0]), `${top(EARS.lop[1]).toFixed(3)} against ${top(EARS.lop[0]).toFixed(3)} m`); }
{ const w = tail(TAILS.cat, '#222').attributes.skinWeight; let ok = true; for (let i = 0; i < w.count; i++) ok &&= Math.abs(w.getX(i) + w.getY(i) - 1) < 1e-5; check('a tail hangs on its bones', ok); }
check('she has none until she wants them', USUAL.ears === 'none' && USUAL.tail === 'none' && tidyLook({}).ears === 'none' && tidyLook({ ears: 'dragon' }).ears === 'none');
check('they stay on with a costume', ['ears', 'tail', 'furdye'].every((k) => UNDER.has(k)) && tidyLook({ costume: 'swim', ears: 'lop', tail: 'bunny' }).ears === 'lop');
const all = Object.values(FURRY).flat(), story = readFileSync(new URL('../docs/STORY.md', import.meta.url), 'utf8');
check('she says something about each, clean too', ['ears', 'horn', 'tail'].every((k) => opts(k).every((o) => FURRY[`${k}.${o}`]?.some((l) => !l[2]))), `${all.length} lines`);
check('no line twice, and all in the story', new Set(all.map((l) => l[0])).size === all.length && all.every((l) => story.includes(l[0])));
const smoothed = (g) => { const p = g.attributes.position, n = g.attributes.normal, by = new Map(), key = (i) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 4000)).join(); for (let i = 0; i < p.count; i++) { const s = by.get(key(i)) ?? new THREE.Vector3(); s.add(new THREE.Vector3().fromBufferAttribute(n, i)); by.set(key(i), s); } const o = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) o.set(by.get(key(i)).clone().normalize().toArray(), i * 3); g.setAttribute('smoothed', new THREE.BufferAttribute(o, 3)); return g; };
{ // a ball gets rounder and never tears
  const g = smoothed(new THREE.IcosahedronGeometry(0.1, 1)), f = finer(g, 2), p = f.attributes.position, off = (g) => { const p = g.attributes.position, a = new THREE.Vector3(), b = new THREE.Vector3(); let m = 0; for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i).add(b.fromBufferAttribute(p, i + 1)).add(b.fromBufferAttribute(p, i + 2)).divideScalar(3); m = Math.max(m, 0.1 - a.length()); } return m; };
  check('closer, a ball is rounder', p.count === g.attributes.position.count * 16 && off(f) < 0.5 * off(g), `${(off(g) * 1000).toFixed(1)} mm off, then ${(off(f) * 1000).toFixed(1)}`);
  const edges = new Map(), key = (i) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 1e5)).join(); for (let i = 0; i < p.count; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const e = [key(i + a), key(i + b)].sort().join('|'); edges.set(e, (edges.get(e) ?? 0) + 1); }
  check('and has no holes', [...edges.values()].every((n) => n === 2)); check('its normals are sound', sound(f));
}
{ const g = smoothed(new THREE.BoxGeometry(0.1, 0.1, 0.1)), f = finer(g, 2); f.computeBoundingBox(); const p = f.attributes.position; let flat = true; for (let i = 0; i < p.count; i++) flat &&= Math.abs(Math.max(Math.abs(p.getX(i)), Math.abs(p.getY(i)), Math.abs(p.getZ(i))) - 0.05) < 1e-6; check('a box stays a box', flat); }
{ const g = smoothed(new THREE.IcosahedronGeometry(0.1, 1)), m = { geometry: g, userData: {} }, n = () => m.geometry.attributes.position.count / g.attributes.position.count; closeUp(m, 1); const a = n(); closeUp(m, 9); const b = n(); closeUp(m, 1); const c = n(); closeUp(m, 0); check('once as fine in the game, twice close by, and back as it was', a === 4 && b === 16 && c === 4 && m.geometry === g, `${a} ${b} ${c}`); }
check('what is fine already is left alone', times(new THREE.IcosahedronGeometry(0.02, 5)) === 0);
{ const d = new Uint8ClampedArray(4 * 4 * 4).fill(255); for (const [x, y] of [[0, 0], [1, 1], [2, 2], [3, 3]]) d.set([0, 0, 0, 255], (y * 4 + x) * 4); const o = twice(d, 4, 4); let ink = 0; for (let i = 0; i < o.length; i += 4) ink += o[i] === 0; check('a picture twice as fine', o.length === d.length * 4 && ink > 8 && ink < 32, `${ink} of 64 dark`); }
// wreaths, arm bands and hair ties (trinkets.js), and what comes with the goddess
{ const { ARM_ROWS, TRINKETS, Trinkets, WREATH_ROWS, armAt, leaf, wreath } = await import('../src/wardrobe/trinkets.js'), { LENT } = await import('../src/wardrobe/goddess.js'), all = [...WREATH_ROWS, ...ARM_ROWS], arm = new THREE.CylinderGeometry(0.04, 0.05, 0.8, 24, 60).rotateZ(Math.PI / 2).translate(0.5, 1.39, 0), other = arm.clone().rotateY(Math.PI);
  check('they stay on with any outfit, and she has none until she wants them', TRINKETS.every((k) => UNDER.has(k)) && ['wreath', 'armband', 'hairtie'].every((k) => USUAL[k] === 'none'));
  check('she has something to say about each', all.filter((r) => r.view).every((r) => r.options.every(([id]) => FURRY[`${r.key}.${id}`]?.length > 0)));
  const at = armAt([{ geometry: arm }], 0.3, 1); check('her arm is measured with what she has on', at && Math.abs(at.y - 1.39) < 0.004 && at.ry > 0.038 && at.ry < 0.052 && armAt([{ geometry: arm }], 0.3, -1) === null);
  const bone = (name) => { const b = new THREE.Bone(); b.name = name; return b; }, bones = ['head', 'upper_armL', 'upper_armR', 'forearmL', 'forearmR'].map(bone), skeleton = new THREE.Skeleton(bones), head = { skeleton, bindMatrix: new THREE.Matrix4() }, body = { skeleton, bind: new THREE.Matrix4(), meshes: [{ geometry: arm }, { geometry: other }] };
  const fine = (look) => { const t = new Trinkets({ ...USUAL, ...look }, head, body, () => {}, false), m = t.parts.flatMap((g) => g.children.filter((o) => o.name === 'TRINKET')), ok = m.length > 0 && m.every((o) => Object.values(o.geometry.attributes).every((a) => a.array.every(Number.isFinite))), n = t.parts.length; t.remove(); return ok && bones.every((b) => !b.children.length) && n; }, ids = (k) => all.find((r) => r.key === k).options.map((o) => o[0]).filter((o) => o !== 'none');
  check('every one of them is sound, and comes off again', ids('wreath').every((wreath) => fine({ wreath }) === 1) && ids('armband').every((armband) => fine({ armband, armside: 'both' }) === 2) && ids('hairtie').every((hairtie) => fine({ hairtie, tieon: 'arm', tieside: 'left' }) === 1));
  check('a leaf is a leaf', sound(leaf(0.05, 0.013)) || leaf(0.05, 0.013).attributes.position.count === 84); check('a gold wreath is all metal, a green one is not', !wreath('laurel', '#e6b23c', true).lists.cloth.length && !wreath('laurel', '#5f9a4a', false).lists.metal.length);
  check('what comes with the goddess can be had', Object.entries(LENT.goddess).every(([k, v]) => tidyLook({ [k]: v })[k] === v));
}
{ const { LEGS, LEG_ROWS, LEGWEAR } = await import('../src/wardrobe/legs.js'); check('stockings, socks, leg warmers and sandals stay on with any outfit, and she has a word for each', LEGS.every((k) => UNDER.has(k)) && LEGWEAR.every((k) => USUAL[k] === 'none') && LEG_ROWS.filter((r) => r.view).every((r) => r.options.every(([id]) => FURRY[`${r.key}.${id}`]?.length > 0)) && TABS.some((t) => t.name === 'Legs')); }
console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
