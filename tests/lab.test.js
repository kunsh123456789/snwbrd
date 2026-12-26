// The lab's board maths against hand calculations. Run: npm run test:lab
import { LabBoard } from '../src/lab/LabBoard.js';
import { PARTS, buildPart } from '../src/lab/parts.js';
import { Save } from '../src/core/Save.js';
import { Naming, tidy } from '../src/core/naming.js';
import { IDLE, ANYTIME, STARE, AWAY } from '../src/core/Chatter.js';
import * as SAY from '../src/lab/lines.js';
import { registerHooks } from 'node:module';
import * as THREE from 'three';

// The lab brings its styles and models along; the board's bookkeeping needs neither.
registerHooks({ load: (url, ctx, next) => (/\.(css|glb|png|jpg|woff2)(\?.*)?$/.test(url) ? { format: 'module', source: 'export default ""', shortCircuit: true } : next(url, ctx)) });
const { Lab } = await import('../src/lab/Lab.js');
const { Pan, AREAS, BENCH } = await import('../src/lab/Pan.js');

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

const part = (id) => {
  const def = PARTS[id], built = buildPart(id), p = { id, def, ...built, socket: null, top: null };
  if (def.stack) { const at = new THREE.Object3D(); at.position.y = def.stack; built.model.add(at); p.top = { id: 'stack', type: 'top', at, part: null, owner: p }; }
  built.model.position.set(9, 9, 9); // still far away, as when a part is flying to its place
  return p;
};
const put = (p, s) => { s.part = p; p.socket = s; };
const board = () => { const b = new LabBoard(); return { b, at: (id) => b.sockets.find((s) => s.id === id) }; };

{
  const { b } = board(), s = b.weigh();
  check('bare board is level', near(s.toNose, 0) && near(s.toRight, 0), `${s.mass} kg`);
}
{
  const { b, at } = board(); put(part('weight'), at('nose'));
  const s = b.weigh(), M = 4.2, m = 3, z = 0.72 * 0.78, c = (m * z) / (M + m), deck = (M * (0.26 ** 2 + 1.56 ** 2)) / 12;
  check('one weight on the nose: balance point', near(s.toNose, c), `${s.toNose.toFixed(4)} m`);
  check('one weight on the nose: swing weight', near(s.swing, deck + M * c * c + m * ((2 * 0.15 ** 2) / 12 + (z - c) ** 2)), s.swing.toFixed(4));
}
{
  const { b, at } = board(); put(part('weight'), at('nose')); put(part('weight'), at('tail'));
  const ends = b.weigh(); check('equal weights at both ends balance', near(ends.toNose, 0));
  const { b: b2, at: at2 } = board(); const w = part('weight'); put(w, at2('middle')); put(part('weight'), w.top);
  const mid = b2.weigh();
  check('same weight in the middle swings quicker', mid.mass === ends.mass && mid.swing < ends.swing * 0.5, `${mid.swing.toFixed(2)} vs ${ends.swing.toFixed(2)}`);
  check('stacked weight sits higher', mid.height > ends.height + 0.01 && near(mid.height, (4.2 * 0.02 + 3 * (0.017 + 0.025) + 3 * (0.017 + 0.056 + 0.025)) / 10.2), `${mid.height.toFixed(4)} m`);
}
{
  const { b, at } = board(); put(part('outrigger'), at('right edge'));
  check('an outrigger on the right pulls it right', b.weigh().toRight > 0.02);
  put(part('outrigger'), at('left edge'));
  const s = b.weigh(); check('one each side is level again', near(s.toRight, 0) && near(s.toNose, 0));
}
{
  const { b, at } = board(); put(part('fin'), at('under the tail'));
  check('a fin hangs below the board', b.weigh().height < 0.02);
}
{
  const { b, at } = board(), stack = [part('weight'), part('weight'), part('weight')];
  put(stack[0], at('middle')); put(stack[1], stack[0].top); put(stack[2], stack[1].top);
  check('stacks stop at three', !b.open(part('tank')).some((s) => s.owner));
  check('parts only fit where they belong', b.open(part('fin')).every((s) => s.type === 'under') && b.open(part('outrigger')).every((s) => s.type === 'side'));
  b.choose('length', 2); check('a longer board weighs more and swings slower', b.stats.mass > 13.2);
}
{
  const { b, at } = board(); put(part('tank'), at('nose')); b.weigh(); b.kick(1, 0.5);
  for (let i = 0; i < 600; i++) b.update(1 / 60);
  check('nose-heavy board settles nose down', b.pitch.x > 0.1 && Math.abs(b.pitch.v) < 1e-3, `${b.pitch.x.toFixed(3)} rad`);
}
{
  const kept = {}, store = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } };
  const a = new Save(store); check('a new game has nothing to lose', !a.begun);
  a.note({ seenLab: true, board: { choice: {}, parts: [[0, 'nose']] } }); a.set('mouse', 1.5);
  const b = new Save(store); check('progress and settings come back', b.begun && b.progress.board.parts[0][1] === 'nose' && b.settings.mouse === 1.5 && b.settings.bumps);
  b.restart(); const c = new Save(store); check('starting over clears progress, not settings', !c.begun && c.progress.board === null && c.settings.mouse === 1.5);
  check('nobody has been asked their name yet', a.settings.name === null); c.set('name', 'Sam'); c.restart(); check('starting over keeps the name', new Save(store).settings.name === 'Sam');
  const broken = new Save({ getItem: () => '{oops', setItem() { throw new Error('full'); } }); broken.note({ seenLab: true });
  check('a broken or full store does no harm', broken.begun);
}
{ // what Lily calls you
  const lines = [], dig = (x) => { if (Array.isArray(x)) { if (typeof x[0] === 'string' && x.length < 5 && x.length > 1) lines.push(x[0]); else x.forEach((y) => (typeof y === 'string' ? lines.push(y) : dig(y))); } else if (x && typeof x === 'object') Object.values(x).forEach(dig); };
  [IDLE, ANYTIME, STARE, AWAY, { ...SAY }].forEach(dig);
  const n = new Naming(), plain = lines.map((l) => n.say(l));
  check('without a name she says piggy, and nothing is left unfilled', plain.filter((l) => /piggy/i.test(l)).length > 20 && !plain.some((l) => /[[\]@]|undefined|  /.test(l)), `${lines.length} lines`);
  n.set('$& Sam'); const said = lines.map((l) => n.say(l)), byName = said.filter((l) => l.includes('$& Sam')).length;
  check('with one she uses it, whatever is in it', byName > 15 && !said.some((l) => /[[\]@]/.test(l)), `${byName} by name`);
  let name = 0; const first = (n.set('Sam'), n.say('Hi, piggy.')); for (let i = 0; i < 4000; i++) name += n.say('Hi, piggy.') === 'Hi, Sam.';
  check('by name first, and still piggy now and then', first === 'Hi, Sam.' && name > 2700 && name < 3300, `${(100 - name / 40).toFixed(0)}% piggy`);
  check('names are tidied', tidy('  a \n b ') === 'a b' && tidy('x'.repeat(50)).length === 16 && tidy('   ') === '' && tidy(null) === '');
}
{
  // Only the building, without the room and the screen around it.
  const lab = () => Object.assign(Object.create(Lab.prototype), {
    board: new LabBoard(), parts: ['weight', 'weight', 'fin'].map(part), sendHome(p) { if (p) { p.socket.part = null; p.socket = null; } },
    shine() {}, ui: { freshen() {}, setDrawer() {}, marks: { length() {}, flex() {}, edges() {}, wax() {}, stance() {}, weight() {}, shape() {}, lamp() {} }, setStats() {} },
  });
  const a = lab(), at = (id) => a.board.sockets.find((s) => s.id === id);
  put(a.parts[1], at('nose')); put(a.parts[0], a.parts[1].top); put(a.parts[2], at('under the tail')); a.board.choice.length = 2; a.board.shape(); a.board.weigh();
  const saved = JSON.parse(JSON.stringify(a.saved)), b = lab(); b.restore(saved);
  check('a saved board comes back the same, stack and all', JSON.stringify(b.saved) === JSON.stringify(saved) && near(b.board.stats.mass, a.board.stats.mass) && near(b.board.stats.toNose, a.board.stats.toNose), `${b.board.stats.mass} kg`);
  b.restore({ choice: { length: 99 }, parts: [[42, 'nose'], [0, 'no such place'], [0, 1]] }); check('a damaged save gives a bare board', b.board.mounted.length === 0);
  a.restore(null); check('starting over leaves it bare', a.board.mounted.length === 0);
}
{ // looking round the lab
  const pull = (p, m, s, still = false) => { p.grab(); for (let i = 0; i < 10; i++) p.drag(m / 10, s / 10); return p.release(still); };
  const rest = (p) => { for (let i = 0; i < 240; i++) p.update(1 / 60); return p; };
  check('a drag follows the hand', (() => { const p = new Pan(); p.grab(); p.drag(-0.5, 0.02); return near(p.x, AREAS[BENCH].x - 0.5); })());
  check('a slow nudge comes back', pull(new Pan(), 0.4, 1, true) === BENCH);
  check('a fair drag goes to the next area', pull(new Pan(), 1.4, 0.6, true) === BENCH + 1 && pull(new Pan(), -1.4, 0.6, true) === BENCH - 1);
  check('a flick goes there from a short pull', pull(new Pan(), -0.6, 0.06) === BENCH - 1);
  const p = new Pan(); pull(p, -1.4, 0.4); let low = p.x; for (let i = 0; i < 240; i++) { p.update(1 / 60); low = Math.min(low, p.x); }
  check('it settles on the area and does not swing past', p.x === AREAS[BENCH - 1].x && low > p.x - 0.35 && !p.moving, low.toFixed(2));
  const end = new Pan(); end.jump(0); end.grab(); for (let i = 0; i < 50; i++) end.drag(-1, 0.02);
  check('the ends only give a little', end.x > AREAS[0].x - 0.51 && end.release() === 0 && rest(end).x === AREAS[0].x);
  const slow = new Pan(); slow.go(0); slow.update(3); check('one long frame does no harm', near(slow.x, AREAS[0].x, 0.01));
}
{ // everything there is to press has words, and all the words are used
  const { readFileSync, readdirSync } = await import('node:fs'), src = readdirSync(new URL('../src/lab/bays/', import.meta.url)).map((f) => readFileSync(new URL(`../src/lab/bays/${f}`, import.meta.url), 'utf8')).join('') + ['Lab', 'SortBelt'].map((f) => readFileSync(new URL(`../src/lab/${f}.js`, import.meta.url), 'utf8')).join('');
  const ids = [...src.matchAll(/\bitem\('(\w+)'/g)].map((m) => m[1]);
  const { POSTERS } = await import('../src/lab/bays/posters.js'); ids.push(...[...src.matchAll(/\b(?:poster|toy)\(b, '(\w+)'/g)].map((m) => m[1])); // posters and toys are put up by name
  check('every poster is up somewhere, once', [...Object.keys(POSTERS), 'page'].every((p) => ids.filter((i) => i === p).length === 1));
  check('each thing in the lab has a line, and each line a thing', ids.length > 25 && ids.every((i) => SAY.THINGS[i]?.length) && Object.keys(SAY.THINGS).every((i) => ids.includes(i)) && AREAS.every((a, i) => i === BENCH || SAY.VISIT[a.id]), `${ids.length} things`);
}
{ // where Lily goes, and how she sits there
  const { readFileSync, readdirSync } = await import('node:fs'), { STANCES } = await import('../src/lab/stances.js'), { POSES, Poser, solve, strike } = await import('../src/wardrobe/poses.js'), THREE = await import('three');
  const used = readdirSync(new URL('../src/lab/bays/', import.meta.url)).map((f) => readFileSync(new URL(`../src/lab/bays/${f}`, import.meta.url), 'utf8')).join('');
  check('every room asks for a stance there is', ['bed', 'carpet', 'chair', 'tub', 'stir', 'round', 'lounge', 'warming', 'bopping'].every((s) => STANCES[s] && used.includes(`'${s}'`)));
  check('there are plenty of poses, each with its own name, face and lines', POSES.length >= 18 && new Set(POSES.map((p) => p.id)).size === POSES.length && new Set(POSES.map((p) => p.name)).size === POSES.length && POSES.every((p) => p.say?.length >= 2 && (p.id === 'own' ? !p.aim : p.aim && p.hips && p.mood)), `${POSES.length} poses`);
  check('the ones that move say how fast, and the same limbs at both ends', POSES.every((p) => !p.also === !p.beat && Object.keys(p.also?.aim ?? {}).every((k) => p.aim[k]) && Object.values({ ...p.aim, ...p.also?.aim }).every((v) => Math.hypot(...v) > 0.1)));
  { const lab = POSES.filter((p) => p.lab), of = (r) => lab.some((p) => p.id === `lab.${r}`); check('what she does in every room of the lab can be asked for too, with something under her when she sits', ['bed', 'carpet', 'chair', 'tub', 'stir', 'round', 'lounge', 'warming', 'bopping', 'huddle', 'typing', 'notes', 'sip', 'waxing'].every(of) && lab.every((p) => !p.sit === !(p.hips[1] > 0.4 && p.hips[1] < 0.8) || p.sit === 'bag') && lab.every((p) => p.hips[1] > 0.85 || p.floor) && STANCES.lounge.hips[1] === 0.11); }
  { const story = readFileSync(new URL('../docs/STORY.md', import.meta.url), 'utf8'), said = POSES.flatMap((p) => p.say.map(([t]) => t)); check('what she says in each is in the story, and said once', new Set(said).size === said.length && said.every((t) => story.includes(t)), said.find((t) => !story.includes(t))); }
  // a skeleton of a few bones: an aimed limb points where it is told, whatever its parents do
  const bone = (n, p, x, y, z) => { const b = new THREE.Bone(); b.name = n; b.position.set(x, y, z); p?.add(b); return b; }, root = bone('root', null, 0, 0, 0), hips = bone('hips', root, 0, 0.9, 0), thigh = bone('thighL', hips, 0.1, 0, 0), shin = bone('shinL', thigh, 0, -0.4, 0), foot = bone('footL', shin, 0, -0.4, 0);
  root.updateWorldMatrix(true, true); const mesh = new THREE.SkinnedMesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial()); mesh.add(root); mesh.bind(new THREE.Skeleton([root, hips, thigh, shin, foot]));
  strike(solve(mesh, { hips: [0, 0.2, 0], turn: { hips: [0.4, 0.3, 0] }, aim: { 'thigh.L': [0, 0, 1], 'shin.L': [1, 0, 0] } })); mesh.updateWorldMatrix(true, true);
  const at = (b) => b.getWorldPosition(new THREE.Vector3()), t1 = at(shin).sub(at(thigh)), t2 = at(foot).sub(at(shin));
  check('a limb points where the pose says', near(t1.z, 0.4, 1e-6) && near(t2.x, 0.4, 1e-6) && near(at(hips).y, 0.2, 1e-6), `${t1.toArray().map((v) => v.toFixed(2))} ${t2.toArray().map((v) => v.toFixed(2))}`);
  const p = new Poser(mesh), own = thigh.quaternion.clone(), step = (id, n) => { for (let i = 0; i < n; i++) { thigh.quaternion.copy(own); p.update(1 / 60, id); } }; step('zen', 1); const first = thigh.quaternion.angleTo(own); step('zen', 120); const there = thigh.quaternion.angleTo(own); step('own', 240);
  { const { Statue } = await import('../src/wardrobe/poses.js'), all = [root, hips, thigh, shin, foot], was = all.map((b) => [b.position.clone(), b.quaternion.clone()]), same = () => all.every((b, i) => b.position.distanceTo(was[i][0]) < 1e-9 && b.quaternion.angleTo(was[i][1]) < 1e-6);
    const s = new Statue(mesh); s.hold('zen'); const low = !same(); s.hold('disco', true); s.hold('zen'); s.undo(); check('a pose for a picture is all undone after it', low && same()); const ride = new Statue(mesh, false); ride.hold('boss'); check('on her board her legs stay where they are', same() && ride.all.length > 10 && !ride.all.some((p) => ['zen', 'hero', 'jump', 'shred'].includes(p.id)) && s.all.length === POSES.length); ride.hold('zen'); check('and she cannot sit down on it', same()); }
  check('she eases into a pose and out of it again', first < there * 0.5 && there > 0.3 && thigh.quaternion.angleTo(own) < 1e-6 && p.k === 0, `${first.toFixed(2)} ${there.toFixed(2)}`);
}
{ // waxing: every stretch has to be rubbed, wherever he starts
  const { Wax } = await import('../src/lab/Wax.js'), w = new Wax(); w.rub(0.7, 0.4); check('a rub counts where it was', w.cells[1] > 0.3 && w.cells.slice(4).every((c) => !c) && !w.done, w.cells.map((c) => c.toFixed(1)));
  check('the block waits where it is dry', w.driest(0.6) < 0.4 || w.cells[0] < 1 && w.driest(0.6) > 0.64, w.driest(0.6)); let n = 0; while (!w.done && n < 20) w.rub(n % 2 ? -0.74 : 0.74, n++ % 2 ? 0.74 : -0.74); check('a few strokes from end to end finish it', w.done && w.n === 1 && n <= 4, `${n} strokes`);
}
{ // the Stamp: knee up, boot out, and the print goes by itself
  const el = () => ({ style: {}, classList: { toggle() {}, remove() {}, contains: () => false }, append() {}, setAttribute() {}, getContext: () => new Proxy({}, { get: (o, k) => o[k] ?? (() => ({ addColorStop() {} })), set: (o, k, v) => ((o[k] = v), true) }) });
  const was = [globalThis.document, globalThis.window]; globalThis.document = { createElement: el, body: { append() {} } }; globalThis.window = { addEventListener() {}, innerWidth: 1000, innerHeight: 600 };
  { const { Stamp } = await import('../src/story/Stamp.js'), n = [], s = new Stamp({ say: (l) => n.push(l[0]), thump: () => n.push('thump') }); s.spare(); let up = 0, out = 0, hit = 0; for (let i = 0; i < 400; i++) { if (s.update(1 / 60)) hit++; up = Math.max(up, s.leg.up); out = Math.max(out, s.leg.out); } check('once she lifts her boot and thinks better of it', up === 1 && out === 0 && !hit && !n.length && !s.on && !s.prints && !s.spared); }
  const { Stamp } = await import('../src/story/Stamp.js'), said = [], s = new Stamp({ say: (l) => said.push(l[0]), thump() {} }); s.start(); let hit = 0, out = 0, early = 0; for (let t = 0; s.on; t += 1 / 60) { if (s.update(1 / 60) === 'hit') hit = t; const l = s.leg; if (l.out > 0.99) out ||= t; if (l.up > 0.99) early ||= t; }
  check('her knee, then her boot, then the thump', early < out && out < hit && hit < 2 && said.length === 2 && s.leg.up === 0 && s.prints === 1, `${early.toFixed(2)} ${out.toFixed(2)} ${hit.toFixed(2)} s`);
  let t = 0; while (s.wear(0.1) !== 'gone' && t < 200) t += 0.1; check('the print wears off', t > 30 && t < 60 && s.prints === 0, `${t.toFixed(0)} s`); [globalThis.document, globalThis.window] = was;
}
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
