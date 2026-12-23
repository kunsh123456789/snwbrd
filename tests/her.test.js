// Her and him: what she notices, her orders, the boot, the bag, and the way to go. Run: npm run test:her
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { Gaze, GAZE } from '../src/story/gaze.js';
import { Orders, SAID, BETTER } from '../src/story/Orders.js';
import { Story } from '../src/story/Story.js';
import { FINDS } from '../src/story/bag.js';
import { merge } from '../src/core/merge.js';
import { HisEyes } from '../src/resort/HisEyes.js';
import { place } from '../src/hud/Waypoint.js';
import { Dodge } from '../src/resort/Dodge.js';
import { inside } from '../src/resort/walls.js';
import { SlopeStub, lines } from './her.stub.js';

const { ONCE } = await import('../src/tricks/lines.js'), { SHOWN } = await import('../src/lab/lines.js'), { SCENES } = await import('../src/story/scenes.js'), { CHOICES } = await import('../src/lab/parts.js');
let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const file = readFileSync(new URL('../docs/STORY.md', import.meta.url), 'utf8'), words = [...Object.values(GAZE).flat().filter(Array.isArray), ...Object.values(SAID), ...FINDS.map((f) => f.says), ['Relax. I only hit things on *purpose*.'], ['It held *me*. It gave up when it saw you.'], ['That\'s called a *branch*, piggy. We go over them.'], ['Did you forget to wax? You never forget to wax.'], ...lines(), ...Object.values(ONCE), ...Object.values(SHOWN), ...SCENES.filter((s) => s.id === 'spring' || s.id === 'nozzle').flatMap((s) => s.play.filter((p) => p.say).map((p) => p.say)), [CHOICES.stance.options[2].say]].map((l) => l[0]);
const strange = words.filter((w) => !file.includes(w)); check('every word is in the story file', !strange.length, strange.join(' | '));

const look = (g, what, secs, talking = false) => { const out = []; for (let t = 0; t < secs; t += 0.05) { const r = g.update(0.05, what, talking); if (r) out.push(r.boot ? 'boot' : r.n); } return out.join(); };
{
  const g = new Gaze(); check('a glance is not noticed', look(g, 'chest', 1) === ''); look(g, null, 1);
  check('first, still, and then the boot', look(g, 'chest', 9) === '0,2,boot'); look(g, null, 1); check('again', look(g, 'chest', 2) === '1'); look(g, null, 1);
  check('and then not every time', look(g, 'chest', 2) === ''); check('no boot for looking her in the face', look(new Gaze(), 'face', 20) === '0,2'); check('not while she is talking', look(new Gaze(), 'boots', 9, true) === '');
}
{
  const o = new Orders(), rail = { kind: 'rail', at: [[8, 100], [8, 120]], from: 100, to: 120 }, log = { kind: 'log', at: [[8, 60]], from: 60, to: 70 }, at = (s, x = 0) => o.update(0.1, { lines: [log, rail], x, s, speed: 15 });
  o.rest = 0; check('nothing for a log, or too soon', at(20) === null); check('she wants the rail on her left', at(50) === 'left'); check('once', at(52) === null); o.rail(rail); check('done as told', o.offRail() && !o.now);
  o.rest = 0; check('from the other side it is the right one', at(50, 20) === 'right'); check('something small is no excuse', !o.banked({ score: BETTER - 1 })); check('something better is', o.banked({ score: BETTER }) && !o.now);
  o.rest = 0; at(50); check('ignored', at(130) === null && at(200) === 'ignored' && o.cheek === 1); o.rest = 0; check('three on a run at the most', at(50) === null);
}
{
  const save = { progress: { story: { at: 0 } }, note(c) { Object.assign(this.progress, c); } }, s = new Story(save); s.keep(FINDS[0].id, 'hidden'); s.put({ prints: 2 }); check('the bag and the prints are kept', s.state.bag.label === 'hidden' && s.state.prints === 2);
}
{
  const group = new THREE.Group(), bone = (name, x, y, z) => { const b = new THREE.Bone(); b.name = name; b.position.set(x, y, z); group.add(b); return b; }; const head = bone('head', 0, 1.5, 0); bone('chest', 0, 1.2, 0); bone('hips', 0, 0.9, 0); bone('footL', 0.12, 0.08, 0); bone('footR', -0.12, 0.08, 0);
  const walker = { group, position: new THREE.Vector3(), heading: 0, head }, camera = new THREE.PerspectiveCamera(60, 1.6, 0.1, 100), his = new HisEyes({ camera, walker, ground: () => 0, blocked: () => false });
  const aim = (yaw, y, others, shut) => { his.stop(); his.mix = 0; his.start(yaw); for (let i = 0; i < 60; i++) his.update(0.05); const p = new THREE.Vector3(his.x, 1.56, his.z); his.yaw = yaw; his.pitch = Math.atan2(y - p.y, Math.hypot(p.x, p.z)); his.view(); return his.seen(others, shut); };
  check('her face, from the front', aim(Math.PI, 1.6) === 'face'); check('and lower', aim(Math.PI, 1.28) === 'chest'); check('from behind', aim(0, 0.87) === 'butt' && aim(0, 1.28) !== 'chest'); check('her boots', aim(Math.PI, 0.08) === 'boots');
  const d = Math.hypot(his.x, his.z); check('he stays where he is, no nearer than that', d >= 1.7 && Math.abs(camera.position.y - 1.56) < 0.01, d.toFixed(2)); his.yaw += 1; his.pitch = -1; his.view(); check('the ground', his.seen() === 'ground');
  his.pitch = Math.atan2(1.15 - 1.56, 5); his.view(); check('somebody else', his.seen([{ x: his.x + 5 * Math.sin(his.yaw), z: his.z + 5 * Math.cos(his.yaw) }]) === 'other');
  his.yaw = Math.PI; for (let i = 0; i < 80; i++) his.update(0.05, 1); his.view(); check('on his knees he is not under her, and he looks at her face', camera.position.y >= 0.78 && Math.hypot(his.x, his.z) >= 1.6 && head.position.clone().project(camera).length() < 1.05, camera.position.y.toFixed(2));
}
{
  const c = new THREE.PerspectiveCamera(60, 1.6, 0.1, 1000), at = (x, y, z) => place(new THREE.Vector3(x, y, z), c, 1600, 1000);
  const a = at(0, 0, -50); check('the way ahead stands over the place', !a.edge && Math.abs(a.x - 800) < 1); const b = at(-90, 0, -20); check('to the side it waits at the edge', b.edge && b.x < 100); const e = at(20, 0, 60); check('behind her too', e.edge && e.x > 800 && e.y > 500 && e.x < 1600 && e.y < 1000);
}
{
  const post = { x: 0, z: 0, r: 0.3 }, house = { x: 0, z: 0, hw: 4, hd: 3, rot: 0.3, h: 5, y: 0 }, bench = { kind: 'sign', x: 0, z: 0, y: 0, rot: 0 };
  const ride = (walls, props, x, more = {}) => { const said = [], d = new Dodge({ boxes: [], circles: [], limits: { x: [-50, 50] }, ...walls }, props, (w, n) => said.push(n)), p = { x, y: 0.1, z: -20, ...more }, v = { x: 0, z: more.v ?? 14 }; let hit = false; for (let i = 0; i < 400; i++) { const by = d.step(1 / 120, p, v); if (by) { p.x += by.x; p.z += by.z; } p.z += v.z / 120; for (const c of walls.circles ?? []) hit ||= Math.hypot(p.x - c.x, p.z - c.z) < c.r + 0.4; for (const b of walls.boxes ?? []) hit ||= inside(p.x, 0.1, p.z, { boxes: [b] }, 0.3); } return { hit, n: said.length, x: p.x, spared: d.spared }; };
  let r = ride({ circles: [post] }, [], 0.5); check('a post she would only have clipped, she slips past', !r.hit && r.n === 1 && r.x > 0.5, r.x.toFixed(2)); r = ride({ circles: [post] }, [], -0.5); check('and on the other side', !r.hit && r.x < -0.5);
  check('straight at it she still hits it', ride({ circles: [post] }, [], 0.05).hit); check('and slowly', ride({ circles: [post] }, [], 0.5, { v: 3 }).n === 0); check('nothing for what she misses anyway', ride({ circles: [post] }, [], 1).n === 0);
  let past = 0, hit = 0; for (let x = -7; x <= 7; x += 0.1) { const q = ride({ boxes: [house] }, [], x); if (q.n) { past++; if (q.hit) hit++; } } check('the corner of a house too, and never into it', past > 6 && !hit, `${past} slips`);
  check('the middle of a house is a house', ride({ boxes: [house] }, [], 0).hit); check('not from one post into the next', ride({ circles: [post, { x: 1.3, z: 0.5, r: 0.3 }] }, [], 0.5).hit);
  r = ride({}, [bench], 0.9); check('a thing that breaks stays whole', r.n === 1 && r.x > 1.15, `${r.x.toFixed(2)}`); check('and lies in bits if she means it', ride({}, [bench], 0).n === 0);
}
check('there is a rail to give orders about on Snowdrop', new SlopeStub().rails >= 2, new SlopeStub().rails);
console.log(failed ? `${failed} failed` : 'all passed'); process.exit(failed ? 1 : 0);
