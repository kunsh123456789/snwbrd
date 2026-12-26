// Her ears and tails, and what she is made of from close by. Run: node tests/ears.test.js
import * as THREE from 'three';
import { readFileSync } from 'node:fs';
import { EARS, TAILS, ear, tail, puff } from '../src/wardrobe/ears.js';
import { finer, times, twice } from '../src/wardrobe/fine.js';
import { FURRY } from '../src/wardrobe/furlines.js';
import { TABS, USUAL, tidyLook, UNDER } from '../src/wardrobe/styles.js';
let bad = 0; const check = (n, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${n}${more ? `  (${more})` : ''}`); if (!ok) bad++; };
const sound = (g) => { const p = g.attributes.position.array, n = g.attributes.normal.array; return p.every(Number.isFinite) && n.every(Number.isFinite); };
const rows = TABS.find((t) => t.name === 'Ears & tail').rows, opts = (k) => rows.find((r) => r.key === k).options.map((o) => o[0]);
check('every pair of ears and every tail in the closet is there', opts('ears').slice(1).every((e) => EARS[e]) && opts('tail').slice(1).every((e) => TAILS[e]));
check('one rabbit ear folds, and only one', EARS.lop.filter((e) => e.fold).length === 1 && !EARS.bunny.some((e) => e.fold));
check('every ear and tail is sound', Object.values(EARS).flat().every((e) => sound(ear(e, '#884422'))) && sound(tail(TAILS.cat, '#222222')) && sound(tail(TAILS.fox, '#cc6622')) && sound(puff(0.05, '#ffffff')));
{ const top = (e) => { const g = ear(e, '#fff'); g.computeBoundingBox(); return g.boundingBox.max.y; }; check('the folded one is the shorter', top(EARS.lop[1]) < 0.75 * top(EARS.lop[0]), `${top(EARS.lop[1]).toFixed(3)} against ${top(EARS.lop[0]).toFixed(3)} m`); }
{ const w = tail(TAILS.cat, '#222').attributes.skinWeight; let ok = true; for (let i = 0; i < w.count; i++) ok &&= Math.abs(w.getX(i) + w.getY(i) - 1) < 1e-5; check('a tail hangs on its bones', ok); }
check('she has none until she wants them', USUAL.ears === 'none' && USUAL.tail === 'none' && tidyLook({}).ears === 'none' && tidyLook({ ears: 'dragon' }).ears === 'none');
check('they stay on with a costume', ['ears', 'tail', 'furdye'].every((k) => UNDER.has(k)) && tidyLook({ costume: 'swim', ears: 'lop', tail: 'bunny' }).ears === 'lop');
const all = Object.values(FURRY).flat(), story = readFileSync(new URL('../docs/STORY.md', import.meta.url), 'utf8');
check('she says something about each, clean too', ['ears', 'tail'].every((k) => opts(k).every((o) => FURRY[`${k}.${o}`]?.some((l) => !l[2]))), `${all.length} lines`);
check('no line twice, and all in the story', new Set(all.map((l) => l[0])).size === all.length && all.every((l) => story.includes(l[0])));
const smoothed = (g) => { const p = g.attributes.position, n = g.attributes.normal, by = new Map(), key = (i) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 4000)).join(); for (let i = 0; i < p.count; i++) { const s = by.get(key(i)) ?? new THREE.Vector3(); s.add(new THREE.Vector3().fromBufferAttribute(n, i)); by.set(key(i), s); } const o = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) o.set(by.get(key(i)).clone().normalize().toArray(), i * 3); g.setAttribute('smoothed', new THREE.BufferAttribute(o, 3)); return g; };
{ // a ball gets rounder and never tears
  const g = smoothed(new THREE.IcosahedronGeometry(0.1, 1)), f = finer(g, 2), p = f.attributes.position, off = (g) => { const p = g.attributes.position, a = new THREE.Vector3(), b = new THREE.Vector3(); let m = 0; for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i).add(b.fromBufferAttribute(p, i + 1)).add(b.fromBufferAttribute(p, i + 2)).divideScalar(3); m = Math.max(m, 0.1 - a.length()); } return m; };
  check('closer, a ball is rounder', p.count === g.attributes.position.count * 16 && off(f) < 0.5 * off(g), `${(off(g) * 1000).toFixed(1)} mm off, then ${(off(f) * 1000).toFixed(1)}`);
  const edges = new Map(), key = (i) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 1e5)).join(); for (let i = 0; i < p.count; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const e = [key(i + a), key(i + b)].sort().join('|'); edges.set(e, (edges.get(e) ?? 0) + 1); }
  check('and has no holes', [...edges.values()].every((n) => n === 2)); check('its normals are sound', sound(f));
}
{ const g = smoothed(new THREE.BoxGeometry(0.1, 0.1, 0.1)), f = finer(g, 2); f.computeBoundingBox(); const p = f.attributes.position; let flat = true; for (let i = 0; i < p.count; i++) flat &&= Math.abs(Math.max(Math.abs(p.getX(i)), Math.abs(p.getY(i)), Math.abs(p.getZ(i))) - 0.05) < 1e-6; check('a box stays a box', flat); }
check('what is fine already is left alone', times(new THREE.IcosahedronGeometry(0.02, 5)) === 0);
{ const d = new Uint8ClampedArray(4 * 4 * 4).fill(255); for (const [x, y] of [[0, 0], [1, 1], [2, 2], [3, 3]]) d.set([0, 0, 0, 255], (y * 4 + x) * 4); const o = twice(d, 4, 4); let ink = 0; for (let i = 0; i < o.length; i += 4) ink += o[i] === 0; check('a picture twice as fine', o.length === d.length * 4 && ink > 8 && ink < 32, `${ink} of 64 dark`); }
console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
