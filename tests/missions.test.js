// The side missions and their little games: npm run test:missions
globalThis.document ??= {};
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
registerHooks({ load: (url, ctx, next) => (/\.css$/.test(url) ? { format: 'module', source: '', shortCircuit: true } : next(url, ctx)) });
const { MISSIONS, jobs, rate } = await import('../src/story/missions.js'), { Mash, Says, Beat } = await import('../src/story/PlayBox.js'), { Telling } = await import('../src/story/Telling.js'), { Story } = await import('../src/story/Story.js'), { Save } = await import('../src/core/Save.js'), { STANCES } = await import('../src/lab/stances.js'), { AREAS } = await import('../src/lab/Pan.js'), { Desk } = await import('../src/story/Desk.js'), { Hands } = await import('../src/story/Hands.js');
let failed = 0; const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const plain = (x) => x.replace(/\*/g, '').toLowerCase(), story = plain(readFileSync(new URL('../docs/STORY.md', import.meta.url), 'utf8')), part = story.slice(story.indexOf('## side missions'), story.indexOf('## ski lift chats'));
const walk = (steps) => steps.flatMap((p) => [p, ...(p.ask ?? []).flatMap((o) => walk(o.then ?? [])), ...Object.values(p.game?.then ?? {}).flatMap(walk)]);
const DOES = ['wrestle', 'paper', 'sign', 'jar', 'coin', 'pour', 'boots', 'polish', 'spit', 'lick', null];
for (const m of MISSIONS) {
  const all = walk(m.play), odd = all.flatMap((p) => [p.say?.[0], p.reply]).filter((l) => l && !part.includes(plain(l).replace(/\.$/, '')));
  check(`${m.name}: every place, stance, shot and thing to do is there`, AREAS.some((a) => a.id === m.where) && STANCES[m.her.stance] && all.every((p) => (!p.eye || m.shots[p.eye]) && (!('do' in p) || DOES.includes(p.do)))); check('every word is in the story file', !odd.length, odd.join(' | ')); check('and it ends back on his feet', m.play.at(-1).eye === null);
  const forks = m.play.find((p) => p.ask)?.ask.length ?? Object.keys(m.play.find((p) => p.game)?.game.then ?? { x: 1 }).length;
  for (let i = 0; i < forks; i++) {
    const h = { line: null, say: (l) => { h.line = { text: l[0], shown: 0, wait: 0 }; }, eye: (n) => { h.at = n; }, act: (n) => { h.did = n; }, ask: () => {}, game: (g, done) => { h.done = g && (() => done(Object.keys(g.then ?? { x: 1 })[i] ?? 'x')); } }; let end = null, n = 0; const t = new Telling(m, h, (p) => { end = p; });
    while (end === null && n++ < 9000) { const l = h.line; if (l) { l.shown = Math.min(l.text.length, l.shown + 0.7); if (l.shown >= l.text.length && !t.asking && (l.wait += 1 / 60) > 2) h.line = null; } t.update(1 / 60); if (t.game) { const d = h.done; h.done = null; d(); } else if (t.asking && !t.pick(t.options.length > 1 ? i : 0)) t.pick(0); }
    check(`way ${i + 1} to the end`, end !== null && h.at === null && !h.did, `${(n / 60).toFixed(0)} s`);
  }
}
{ const run = (how, rate) => { const g = new Mash({ how }); let t = 0, top = 0, r = null; while (!(r = g.update(1 / 60)) && t < 60) { t += 1 / 60; if (rate && Math.floor(t * rate) !== Math.floor((t - 1 / 60) * rate)) g.hit(); top = Math.max(top, g.u); } return { t, r, top }; };
  const lazy = run('try', 0), keen = run('try', 7), mad = run('try', 16), limp = run('limp', 9), cheat = run('cheat', 9); check('he always loses', [lazy, keen, mad, limp, cheat].every((x) => x.r === 'lost' && x.t < 15), [lazy, keen, mad, limp, cheat].map((x) => `${x.t.toFixed(1)} s`).join(', ')); check('but it takes her longer if he tries, and he nearly has her', keen.t > lazy.t + 2 && keen.top > 0.4 && lazy.top < 0.05, keen.top.toFixed(2)); }
{ const play = (f) => { const g = new Says({}, Math.random); let r = null, n = 0; while (!(r = g.update(1 / 60)) && n++ < 9000) if (g.now && g.left < g.long - 0.5) f(g, g.now); return r; }, other = (w) => (w === 'up' ? 'down' : 'up'); let ok = true, bad = true, reb = true;
  for (let i = 0; i < 40; i++) { ok &&= play((g, c) => c.says && g.hit(c.way)) === 'good'; bad &&= play((g, c) => g.hit(c.way)) === 'bad'; reb &&= play((g, c) => c.says && g.hit(other(c.way))) === 'rebel'; } check('Lily Says: obeying, falling for it, and doing it on purpose', ok && bad && reb); }
{ const g = new Beat(); let r = null; while (!(r = g.update(1 / 60))) if (g.beats.some((b) => b.hit === null && Math.abs(b.at - g.t) < 0.02)) g.hit(); check('on every beat: all of it shines', r === 'done' && g.shine === 1); const w = new Beat(); while (!w.update(1 / 60)); check('and doing nothing polishes nothing', w.shine === 0); }
check('safe words', rate('red') === 'short' && rate('Harder!') === 'harder' && rate('please stop now') === 'long' && rate('pineapple') === 'short');
{ const m = new Map(), s = new Story(new Save({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) })); check('nothing before The M Word', s.jobs.every((j) => !j.open)); s.reach(3); s.tell('mword', 'A'); check('then all but the boots', s.jobs.filter((j) => !j.open).map((j) => j.id).join() === 'polish'); s.tell('jar', 'A'); check('and with a full jar the boots', s.jobs.every((j) => j.open) && s.jobs.filter((j) => j.done).length === 1); s.put({ word: 'red' }); s.jump(1); check('back to Snowdrop none has been', s.jobs.every((j) => !j.open && !j.done)); }
{ // his hands at the table, and hers
  const d = new Desk(new Proxy({}, { get: () => () => {} }), new Hands()), cam = new THREE.PerspectiveCamera(), room = new THREE.Scene(), guide = d.guide = {}, go = (s, f) => { for (let i = 0; i < s * 60; i++) { f?.(); d.update(1 / 60, cam); } }; cam.position.set(0.1, 1.45, 1.62); d.enter(room, 0);
  d.act('wrestle'); go(1); const mid = guide.reach.at.clone(); d.u = -1; go(0.3); check('she wins to his right', guide.reach.at.x > mid.x + 0.15 && d.clasp.y > 0.78, d.clasp.y.toFixed(2)); d.act('jar'); go(1); d.act('coin'); go(1.7); check('one coin', d.coins === 1); d.act('pour'); go(3.4); check('and a full jar', d.coins === 64 && d.loose.every((c) => !c.visible)); d.act('paper'); go(1); d.act('sign'); go(2.9); check('signed', d.things.paper.userData.k === 1); d.act(null); go(1); check('and everything is put away', !d.group.visible && !d.hands.group.visible); }
console.log(failed ? `${failed} failed` : 'all passed'); process.exit(failed ? 1 : 0);
