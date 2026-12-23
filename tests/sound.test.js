// What is heard when: npm run test:sound
import { levels, Landing } from '../src/sound/levels.js';
import { thump, RideMoments, FootMoments, CountMoments, Mumble, OtherFeet, banked, pitch, stomp, shove, ring } from '../src/sound/moments.js';
import { around, Feet } from '../src/sound/village.js';
let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const N = { x: 0, y: 1, z: 0 }, st = (o) => ({ speed: 0, grounded: true, lean: 0, scrub: 0, snow: { powder: 0, ice: 0 }, groundNormal: N, velocity: { x: 0, y: 0, z: 0 }, ...o });
const all = (l) => Object.values(l).reduce((n, v) => n + v.gain, 0);
check('silent when she is not riding', all(levels(null)) === 0);
check('and when she stands still', all(levels(st())) < 0.001);
{ const a = levels(st({ speed: 6 })), b = levels(st({ speed: 22 })); check('faster is louder and brighter', b.wind.gain > a.wind.gain * 4 && b.glide.gain > a.glide.gain && b.wind.tone > a.wind.tone); }
{ const a = levels(st({ speed: 14 })), b = levels(st({ speed: 14, lean: 0.9 })), c = levels(st({ speed: 14, scrub: 8 })); check('an edge or a skid cuts in', a.carve.gain === 0 && b.carve.gain > 0.3 && c.carve.gain > 0.3); }
{ const l = levels(st({ speed: 18, grounded: false, lean: 1 }), true); check('in the air there is only wind', l.wind.gain > 0.3 && l.glide.gain + l.carve.gain + l.glove.gain === 0); }
check('steel sings and wood grumbles', levels(st({ speed: 14, rail: 1 })).carve.tone > 2 * levels(st({ speed: 14, rail: 0.5 })).carve.tone && levels(st({ speed: 14, rail: 1 })).glide.gain === 0);
check('the glove is heard only while it touches', levels(st({ speed: 12 }), true).glove.gain > 0.3 && levels(st({ speed: 12 })).glove.gain === 0);
{ const p = levels(st({ speed: 14, snow: { powder: 1, ice: 0 } })), i = levels(st({ speed: 14, snow: { powder: 0, ice: 1 } })); check('powder is duller than ice', p.glide.tone < i.glide.tone * 0.5); }
{ let ok = true; for (let v = 0; v < 45; v += 3) for (const lean of [-1, 0, 1]) for (const l of Object.values(levels(st({ speed: v, lean, scrub: v / 3 }), true))) ok &&= l.gain >= 0 && l.gain <= 1.01 && l.tone > 100 && l.tone < 16000 && l.rate > 0.5 && l.rate < 2; check('never out of range', ok); }
const fall = (v) => { const l = new Landing(); l.update(st()); l.update(st({ grounded: false, velocity: { x: 0, y: -v, z: 9 } })); return [l.update(st()), l.update(st())]; };
check('a landing sounds once, and harder from higher', fall(7)[0] > fall(3)[0] && fall(3)[0] > 0 && fall(7)[1] === 0);
check('a bump is no landing', fall(0.6)[0] === 0);
{ // the jukebox
  const { SONGS, hear, where, crackle } = await import('../src/sound/songs.js'), { existsSync } = await import('node:fs'), { fileURLToPath } = await import('node:url');
  check('every record in the jukebox is there, and she has a word about it', SONGS.length >= 9 && SONGS.every((s) => (s.parts ?? [s]).every((p) => existsSync(fileURLToPath(p.url)) && (!s.parts || p.long > 0)) && s.name && s.by && s.hers.length === 3) && new Set(SONGS.map((s) => s.id)).size === SONGS.length);
  const { Hold } = await import('../src/hud/Hold.js'), h = new Hold(0.6), held = (n, hit, down, can) => { let done = 0; for (let i = 0; i < n; i++) done += h.update(0.1, hit && !i, down, can); return done; };
  check('a tap does not take the board off, holding does, once', held(3, true, true) === 0 && held(1, false, false) === 0 && h.u === 0 && held(20, true, true) === 1);
  check('nor does holding in the air, or a key still down from getting on', held(1, false, false) === 0 && held(20, true, true, false) === 0 && held(7, false, true, true) === 1 && held(20, false, true) === 0);
  const { Shelf } = await import('../src/sound/Shelf.js'), q = new Shelf(['a', 'b', 'c', 'd', 'own4']); let told = 0; q.onChange = () => told++;
  for (const id of ['c', 'a', 'own4']) q.toggle('queue', id); q.toggle('favs', 'd');
  check('the headphones play what was put in them, in that order, round and round', q.next('queue', 'c') === 'a' && q.next('queue', 'own4') === 'c' && q.next('queue', 'c', -1) === 'own4' && q.next('queue', 'b') === 'c' && q.next('all', 'c') === 'd' && q.next('favs', 'd') === 'd');
  check('the queue can be moved about', q.move(2, 0) && q.queue.join() === 'own4,c,a' && q.move(0, 9) && q.queue.join() === 'c,a,own4' && !q.move(1, 1) && !q.move(7, 0) && told === 6);
  const no = new Shelf(['a', 'b', 'c']); no.toggle('banned', 'b'); check('one you never want to hear is passed over, both ways', no.next('all', 'a') === 'c' && no.next('all', 'c', -1) === 'a' && no.next('all') === 'a' && no.kept.banned.join() === 'b' && (no.toggle('banned', 'a'), no.next('all', 'c') === 'c') && (no.toggle('banned', 'c'), no.next('all', 'c') === null));
  const again = new Shelf(['a', 'b', 'c', 'd']); again.recall(JSON.parse(JSON.stringify({ banned: [], favs: [...q.kept.favs, 'gone'], queue: q.kept.queue })));
  check('it is all there next time, but for records that are not', again.queue.join() === 'c,a' && again.favs.join() === 'd' && (again.recall(null), again.queue.length === 0) && (again.toggle('queue', 'b'), again.toggle('queue', 'b'), again.next('queue', 'b') === 'c'));
  const { Beat } = await import('../src/sound/Beat.js'); let worst = 0, most = 0;
  for (const bpm of [72, 88, 96, 120, 128]) { // a drum with something quieter in between, at the uneven frames of a real screen
    const b = new Beat(), gap = 60 / bpm; let t = 0.13, i = 0; const near = []; while (t < 14) { const dt = i++ % 3 ? 0.0167 : 0.021; t += dt; const u = (t % gap) / gap, v = ((t + gap / 2) % gap) / gap; b.hear(dt, 0.3 + 0.5 * Math.exp(-u * 9) + 0.15 * Math.exp(-v * 9)); if (t > 8) near.push(Math.abs(((b.count - t / gap) % 1 + 1.5) % 1 - 0.5)); }
    worst = Math.max(worst, Math.abs(b.period - gap) / gap); most = Math.max(most, ...near);
  }
  check('she hears the beat of a record, and is on it', worst < 0.03 && most < 0.2, `${worst.toFixed(3)} ${most.toFixed(2)}`);
  const w = (lab, worn, more) => where({ lab, worn, ...more });
  check('it stays in the lab, unless it is in the headphones', w('living') === 'living' && w('lab') === 'lab' && w(null) === 'none' && w(null, true) === 'headphones' && w('lab', true) === 'headphones' && w(null, true, { paused: true }) === 'paused' && w(null, false, { paused: true }) === 'none' && w(null, true, { film: true }) === 'none' && hear('headphones').gain > 0.5);
  check('it is clear beside it, dull through the walls, and silent outside', hear('living').tone > 5 * hear('lab').tone && hear('living').gain > hear('lab').gain && hear('none').gain === 0);
  check('the fire is heard all over the lab, headphones or not, and nowhere else', crackle({ lab: 'lab', worn: true }) > 0.1 && crackle({ lab: 'living' }) > crackle({ lab: 'lab' }) && crackle({ lab: null, worn: true }) === 0 && crackle({ lab: 'lab', film: true }) === 0);
}
{ // round the village
  const spots = { fire: { x: 0, z: 4 }, lift: { x: 30, z: -50 } }, right = { x: 1, z: 0 }, at = (x, z, o) => around({ x, z }, right, spots, o);
  check('the fire is heard beside it and not across the square', at(1, 5).fire.gain > 0.4 && at(20, 20).fire.gain === 0);
  check('the lift hums louder close by', at(29, -48).lift.gain > at(10, -30).lift.gain && at(0, 60).lift.gain === 0);
  check('from the side it is on', at(-4, 4).fire.pan > 0.3 && at(4, 4).fire.pan < -0.3);
  check('people fade out up the hill', at(0, 0).people.gain > 0.3 && at(0, -300).people.gain === 0);
  check('indoors they are far off and dull, and the lift is gone', at(0, 0, { room: {} }).people.gain < 0.2 && at(0, 0, { room: {} }).people.tone < 600 && at(30, -50, { room: {} }).lift.gain === 0);
  const f = new Feet(); let n = 0, p = 0; for (let i = 0; i < 600; i++) { p = (p + 2.1 / 60 / 1.76) % 1; n += f.update({ phase: p, speed: 2.1, up: false }) > 0; }
  check('two steps to a stride', Math.abs(n - 2 * 10 * 2.1 / 1.76) <= 1, `${n} steps in 10 s`);
  check('none standing or in the air, one coming down', f.update({ phase: p, speed: 0, up: false }) === 0 && f.update({ phase: 0.3, speed: 3, up: true }) === 0 && f.update({ phase: 0.3, speed: 3, up: false }) === 1);
}
{ // things that happen once
  const n = { x: 0, y: 1, z: 0 }, st = (z, o = {}) => ({ velocity: { x: 0, y: 0, z }, groundNormal: n, grounded: true, speed: Math.abs(z), ...o }), T = (o = {}) => ({ act: null, whirl: null, press: null, spin: null, ...o }), names = (l) => l.map((x) => x.name).join();
  const m = new RideMoments(), go = (s, t = T(), near, bad, ollie = 0) => names(m.update(1 / 60, s && { state: s, ollie }, t, near, bad));
  go(st(15)); check('riding along makes no single sounds', go(st(15.1)) === '' && go(st(14.8)) === '');
  check('a jump pops', go(st(15), T(), null, false, 0.4).startsWith('pop') && go(st(15), T(), null, false, 0.38) === '');
  const flip = { kind: 'flip' }; check('a flip swishes and is caught', go(st(15), T({ act: flip })) === 'whoosh,whoosh' && go(st(15), T({ act: flip })) === '' && go(st(15)) === 'catch');
  check('a tree, a rock and a fence sound different', go(st(5), T(), { id: 1, kind: 'tree', d: 1 }).startsWith('thud,branch') && (m.reset(), go(st(15)), go(st(5), T(), { id: 2, kind: 'rock', d: 1 }).startsWith('rock')) && (m.reset(), go(st(15)), go(st(5)).startsWith('fence')));
  m.reset(); go(st(15)); check('a bad landing is no crash', go(st(11), T(), null, true) === 'scrape,cloth' && go(st(10.9)) === '');
  m.reset(); go(st(15)); check('a push forward is no crash', go(st(18.5)) === '');
  m.reset(); go(st(20)); const tree = { id: 5, kind: 'tree', d: 2.5, side: 1 }; check('a tree going by swishes once', go(st(20), T(), tree) === 'whoosh' && go(st(20), T(), tree) === '');
  check('not riding is silent', go(null) === '' && go(st(3)) === '');
  const w = { shot: { name: 'Mount', t: 0 }, air: null }, f = new FootMoments(), all = []; for (let i = 0; i < 60; i++) { w.shot && (w.shot.t += 1 / 60); all.push(...f.update(w)); } check('getting on: each sound once, two clips', names(all) === 'cloth,drop,step,clip,clip', names(all));
  const c = new CountMoments(), sheet = { on: true, t: 0, r: { total: 900, newBest: true } }, heard = []; for (let i = 0; i < 80; i++) { heard.push(...c.update(sheet)); sheet.t += 1 / 60; } check('the total ticks up and lands once', heard.filter((x) => x.name === 'thud').length === 1 && heard.filter((x) => x.name === 'tick').length > 8 && heard.filter((x) => x.name === 'note').length === 3);
  const u = new Mumble(), line = { text: 'Chop chop, piggy!', shown: 0 }; let k = 0; for (let i = 0; i < 60; i++) { line.shown = Math.min(17, line.shown + 0.7); k += u.update(line); } check('words are heard only while they appear', k >= 4 && k <= 6 && !u.update(line) && !u.update(null), `${k}`);
  const o = new OtherFeet(), p = { x: 3, z: 0, speed: 1.4 }; let e = 0; for (let i = 0; i < 300; i++) e += o.update(1 / 60, [p, { x: 40, z: 0, speed: 1.4 }], { x: 0, z: 0 }, { x: 1, z: 0 }).length; check('only people close by are heard walking', e >= 9 && e <= 10, `${e}`);
  { const top = (l) => l.find((x) => x.name === 'bell').rate; let up = true; for (let n = 1; n < 9; n++) up &&= top(ring.done(n)) > top(ring.done(n - 1)); check('each trick in a row rings higher', up); }
  { const every = [ring.done(3), ring.round(2, 1), ring.spun(2), ring.perfect(), ring.perfect(5), ring.soon(), ring.let(true), ring.let(false), ring.late(0.2, false), ring.late(1, true), thump(0.1), thump(1), ring.special(), ring.pig(), ring.rail(true), ring.rail(false), ring.offRail(true), ring.near(1), ring.charged(), ring.hot(), ring.hurry(0.5), stomp({ items: Array(20).fill({}) }), banked({ items: Array(20).fill({}) })].flat(); check('no chime is too loud, or a note that is not one', every.every((x) => x.gain > 0 && x.gain <= 1 && Number.isFinite(x.rate) && x.rate > 0 && 523 * (x.name === 'bell' ? x.rate : 1) < 6000)); }
  check('every combo has its notes, a bad one two low ones', banked({ items: [1, 2, 3] }).length === 4 && banked({ items: [1], sketchy: true }).every((x) => x.rate <= 0.5));
  const loud = (l) => l.reduce((x, y) => x + y.gain, 0), it = (...p) => ({ items: p.map((points) => ({ points })) });
  check('a bigger landing sounds bigger', loud(stomp(it(300, 300, 300))) > loud(stomp(it(300))) && loud(shove(6)) > loud(shove(1.2)) && [...stomp(it(2800, 1, 1, 1, 1)), ...shove(9)].every((x) => x.gain <= 0.8));
  check('a voice keeps its pitch', pitch('anna') === pitch('anna') && pitch('anna') !== pitch('bo') && pitch('x') > 100 && pitch('x') < 330);
}
console.log(failed ? `\n${failed} failed` : '\nall passed'); process.exit(failed ? 1 : 0);
