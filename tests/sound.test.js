// What is heard when: npm run test:sound
import { levels, Landing } from '../src/sound/levels.js';
let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const N = { x: 0, y: 1, z: 0 }, st = (o) => ({ speed: 0, grounded: true, lean: 0, scrub: 0, snow: { powder: 0, ice: 0 }, groundNormal: N, velocity: { x: 0, y: 0, z: 0 }, ...o });
const all = (l) => Object.values(l).reduce((n, v) => n + v.gain, 0);
check('silent when she is not riding', all(levels(null)) === 0);
check('and when she stands still', all(levels(st())) < 0.001);
{ const a = levels(st({ speed: 6 })), b = levels(st({ speed: 22 })); check('faster is louder and brighter', b.wind.gain > a.wind.gain * 4 && b.glide.gain > a.glide.gain && b.wind.tone > a.wind.tone); }
{ const a = levels(st({ speed: 14 })), b = levels(st({ speed: 14, lean: 0.9 })), c = levels(st({ speed: 14, scrub: 8 })); check('an edge or a skid cuts in', a.carve.gain === 0 && b.carve.gain > 0.3 && c.carve.gain > 0.3); }
{ const l = levels(st({ speed: 18, grounded: false, lean: 1 }), true); check('in the air there is only wind', l.wind.gain > 0.3 && l.glide.gain + l.carve.gain + l.glove.gain === 0); }
check('the glove is heard only while it touches', levels(st({ speed: 12 }), true).glove.gain > 0.3 && levels(st({ speed: 12 })).glove.gain === 0);
{ const p = levels(st({ speed: 14, snow: { powder: 1, ice: 0 } })), i = levels(st({ speed: 14, snow: { powder: 0, ice: 1 } })); check('powder is duller than ice', p.glide.tone < i.glide.tone * 0.5); }
{ let ok = true; for (let v = 0; v < 45; v += 3) for (const lean of [-1, 0, 1]) for (const l of Object.values(levels(st({ speed: v, lean, scrub: v / 3 }), true))) ok &&= l.gain >= 0 && l.gain <= 1.01 && l.tone > 100 && l.tone < 16000 && l.rate > 0.5 && l.rate < 2; check('never out of range', ok); }
const fall = (v) => { const l = new Landing(); l.update(st()); l.update(st({ grounded: false, velocity: { x: 0, y: -v, z: 9 } })); return [l.update(st()), l.update(st())]; };
check('a landing sounds once, and harder from higher', fall(7)[0] > fall(3)[0] && fall(3)[0] > 0 && fall(7)[1] === 0);
check('a bump is no landing', fall(0.6)[0] === 0);
console.log(failed ? `\n${failed} failed` : '\nall passed'); process.exit(failed ? 1 : 0);
