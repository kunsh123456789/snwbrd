import * as THREE from 'three';
import { DO, cap, locks, plan } from '../src/wardrobe/hair.js';
import { Loose } from '../src/wardrobe/loose.js';
import { COSTUMES } from '../src/wardrobe/costumes.js';
// Her hair: a style for every outfit, locks that keep their length, and that stream out behind her however fast she goes.
let failed = 0; const check = (name, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${more ? `  (${more})` : ''}`); if (!ok) failed++; };
const how = (id) => plan(id, COSTUMES[id] ?? null, { color: '#6a4632', hood: !COSTUMES[id]?.body, hat: false }), ids = ['none', ...Object.keys(COSTUMES).filter((id) => !COSTUMES[id].old)];
{ const bad = Object.keys(DO).filter((id) => !COSTUMES[id]); check('every style belongs to an outfit there is', !bad.length, bad.join()); }
{ const bad = ids.filter((id) => { const l = locks(how(id)); return !l.length || l.some((s) => !s.path.flat().every(Number.isFinite) || !(s.r > 0) || s.path.length < 2); }); check('every outfit has hair', !bad.length, bad.join()); }
{ const bad = ids.filter((id) => !locks(how(id)).some((s) => !s.still)); check('and some of it moves', !bad.length, bad.join()); }
{ const { p, c } = cap('#6a4632'); check('nothing shows between the locks: there is a cap under them', p.length > 100 && p.length === c.length && p.every(Number.isFinite)); }

/** A head on a neck, and that is all of her. */
function her(id) {
  const hips = new THREE.Bone(), chest = new THREE.Bone(), neck = new THREE.Bone(), head = new THREE.Bone(); [hips.name, chest.name, neck.name, head.name] = ['hips', 'chest', 'neck', 'head']; const spare = ['spine', 'upper_arm.L', 'upper_arm.R', 'shoulder.L', 'shoulder.R'].map((n) => Object.assign(new THREE.Bone(), { name: n }));
  hips.position.y = 0.95; chest.position.y = 0.35; neck.position.y = 0.2; head.position.y = 0.1; hips.add(chest, ...spare); chest.add(neck); neck.add(head); const g = new THREE.BoxGeometry(), n = g.attributes.position.count; g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint16Array(n * 4), 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(new Float32Array(n * 4), 4));
  const root = new THREE.Group(), skin = new THREE.SkinnedMesh(g, new THREE.MeshStandardMaterial()); root.add(hips, skin); root.updateMatrixWorld(true); skin.bind(new THREE.Skeleton([hips, chest, neck, head, ...spare])); const k = how(id), loose = new Loose({ locks: locks(k), cap: k.color, back: k.back }, skin, new THREE.MeshStandardMaterial()); return { root, loose };
}
/** Straight on at `v`, over bumps, `fps` pictures a second. How the longest lock is at the end of it. */
function ride(id, v, fps, bump = 0.05) {
  const { root, loose } = her(id); let worst = 0, off = 0; for (let i = 0; i < fps * 3; i++) { const t = i / fps; root.position.set(0, bump * Math.sin(t * 13), v * t); root.updateMatrixWorld(true); loose.update(1 / fps); for (const l of loose.strands) for (let j = 1; j <= l.n; j++) { const d = l.p[j].distanceTo(l.p[j - 1]); off = Math.max(off, Math.abs(d / (l.size * loose.size) - 1)); worst = Math.max(worst, l.p[j].distanceTo(l.p[0])); } }
  const l = loose.strands.reduce((a, b) => (b.n * b.size > a.n * a.size ? b : a)), tip = l.p[l.n].clone().sub(l.p[0]); return { tip, off, fine: Number.isFinite(worst + off), long: l.n * l.size };
}
{ const still = ride('none', 0, 60, 0).tip; for (const v of [10, 20, 30, 45]) for (const fps of [30, 60, 144]) { const r = ride('none', v, fps); check(`at ${v * 3.6 | 0} km/h and ${fps} pictures a second it is behind her`, r.fine && r.tip.z < still.z - 0.04 && r.tip.z < 0, `${r.tip.z.toFixed(2)} m`); } }
{ const bad = []; for (const id of ids) { const r = ride(id, 28, 60); if (!r.fine || r.off > 0.02 || r.tip.z > 0.12) bad.push(`${id} ${r.off.toFixed(3)} ${r.tip.z.toFixed(2)}`); } check('in every outfit it keeps its length, and out of her face', !bad.length, bad.join()); }
{ const { root, loose } = her('none'); let hi = -9, lo = 9; for (let i = 0; i < 240; i++) { root.position.y = 0.06 * Math.sin(i / 60 * 12); root.updateMatrixWorld(true); loose.update(1 / 60); if (i > 60) { const l = loose.strands.reduce((a, b) => (b.n * b.size > a.n * a.size ? b : a)), y = l.p[l.n].y - l.p[0].y; hi = Math.max(hi, y); lo = Math.min(lo, y); } } check('it bounces', hi - lo > 0.01 && hi - lo < 0.5, `${((hi - lo) * 100).toFixed(1)} cm`); }
{ const { root, loose } = her('none'); for (let i = 0; i < 60; i++) { root.position.z = i / 3; if (i === 40) root.position.x = 500; root.updateMatrixWorld(true); loose.update(1 / 60); } check('it comes along when she is put somewhere else', loose.strands.every((l) => l.p.every((p) => p.distanceTo(l.p[0]) < 2))); }
{ const { root, loose } = her('none'), t0 = performance.now(); for (let i = 0; i < 600; i++) { root.position.z = i / 3; root.updateMatrixWorld(true); loose.update(1 / 60); } const ms = (performance.now() - t0) / 600; check('it is quick', ms < 4, `${ms.toFixed(2)} ms a picture`); }
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
