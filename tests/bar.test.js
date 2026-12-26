// The bar and everything else behind Sussy: what is said, what a drink does, and the way it goes away again. Run: node tests/bar.test.js
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
registerHooks({ load: (u, c, n) => (/\.(css|glb|png|jpg|woff2|webp)(\?.*)?$/.test(u) ? { format: 'module', source: 'export default ""', shortCircuit: true } : n(u, c)) });
const { LILY, TIPSY, FOLK, SEEN_DRUNK, BUMPS, REGULARS, VILLAGE } = await import('../src/core/rude.js'), { ruder, sussy } = await import('../src/core/ruder.js'), { IDLE, ANYTIME } = await import('../src/core/Chatter.js'), { CHILDREN } = await import('../src/resort/people/lines.js');
const { FIVE, PUNCH } = await import('../src/resort/Punch.js'), { Tipsy, slur, SOBER } = await import('../src/shop/Tipsy.js'), { Purse } = await import('../src/shop/Purse.js'), { CAST } = await import('../src/resort/people/cast.js');
let bad = 0; const ok = (what, yes, more = '') => { if (!yes) bad++; console.log(`${yes ? 'ok  ' : 'FAIL'}  ${what}  ${more}`); }, read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const story = read('docs/STORY.md'), faces = read('src/render/RiderFace.js'), hers = [...Object.values(LILY), ...Object.values(TIPSY)].flat(), talks = [...Object.values(FOLK), ...SEEN_DRUNK, ...BUMPS], all = [...hers, ...talks.flat(), ...REGULARS, ...Object.values(VILLAGE).flat()].map((l) => (Array.isArray(l) ? l[0] : l));
ok('every line is in the story, and said once', all.every((l) => story.includes(l)) && new Set(all).size === all.length, `${all.length} lines`);
{ const odd = [...hers, ...talks.flat()].filter((l) => Array.isArray(l) && !new RegExp(`\\b${l[1]}\\b`).test(faces) && l[1] !== 'fierce').map((l) => l[1]); ok('her faces are known', !odd.length, odd.join(' ')); }
{ const odd = Object.keys(FOLK).filter((id) => CHILDREN.includes(id) || !CAST.some((p) => p.id === id)); ok('nobody who is a child, and nobody who is not there', !odd.length, odd.join(' ')); }
sussy.often = 1; ok('Sussy off: every list is what it was', ruder(IDLE) === IDLE); sussy.on = true; ok('on: the ruder one', ruder(IDLE) === LILY.idle); ok('never for the children', ruder(FIVE) === FIVE && ruder(PUNCH.five) === PUNCH.five);
sussy.tipsy = () => 3; sussy.roll = () => 0.1; ok('and drunk, the drunk one', ruder(ANYTIME) === TIPSY.any); sussy.on = false; ok('off again, drunk or not', ruder(ANYTIME) === ANYTIME);
{
  const t = new Tipsy(), go = (s) => { let far = 0; for (let i = 0; i < s * 60; i++) { t.update(1 / 60); far = Math.max(far, Math.abs(t.stray)); } return far; };
  t.drink(); const one = go(12); ok('one glass hardly shows', one < 0.12, one.toFixed(2)); t.drink(); const out = t.drink(), three = go(12); ok('three do', three > 0.25 && !out, three.toFixed(2)); t.level = 4; ok('the fifth is one too many', t.drink());
  ok('she can always still steer', Array.from({ length: 900 }, () => { t.update(1 / 60); return Math.abs(t.steer); }).every((v) => v < 0.5)); t.drink(-2); ok('milk takes two away', t.level < 3.1); go(SOBER * 4); ok('and it wears off', !t.much && !t.level && !t.roll && !t.blur);
}
{ const t = new Tipsy(); t.level = 3; for (let i = 0; i < 600; i++) t.update(1 / 60); ok('it shows on her', t.state === 'tipsy' && Math.hypot(...t.reel) < 0.2); t.regret(10); ok('the morning after shows too, and passes', t.state === 'hungover' && (() => { for (let i = 0; i < 660; i++) t.update(1 / 60); return t.state === null; })()); }
{ const { facesNow, FACE_NAMES, faceFor } = await import('../src/render/feelings.js'), n = Object.keys(facesNow()).length, plain = new Set(Array.from({ length: 80 }, (_, i) => faceFor('angry', `Line ${i}`))); sussy.on = true; const rude = new Set(Array.from({ length: 80 }, (_, i) => faceFor('angry', `Line ${i}`))); ok('the rude faces are only there with Sussy on', n === 25 && Object.keys(facesNow()).length === 33 && Object.keys(FACE_NAMES).length === 33 && !plain.has('swear') && rude.has('swear')); sussy.on = false; }
ok('sober, she speaks clearly; drunk, she does not', slur('So silly.', 0, () => 0) === 'So silly.' && slur('So silly.', 1, () => 0) === 'Sho shilly. Hic.', slur('So silly.', 1, () => 0));
{ const p = new Purse({ progress: { earned: 1e5, snack: 'bar.mule' }, note(o) { Object.assign(this.progress, o); } }); ok('one snack at a time', p.why('bar.wobbler') === 'eaten'); p.rounds = () => true; ok('but several at the bar, and only there', p.why('bar.wobbler') === null && p.why('punch') === 'eaten' && p.buy('bar.wobbler') && p.snack === 'bar.wobbler'); }
ok('the notice says who it is for, and how old she is', /18\+/.test(read('index.html')) && /Lily is 19/.test(read('index.html')) && /\*\*Lily\*\* is 19/.test(story));
console.log(bad ? `${bad} FAILED` : 'all good'); process.exit(bad ? 1 : 0);
