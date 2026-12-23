// The firs and the screen to the beat. Run: npm run test:bop
import { BOP } from '../src/render/Trees.js';
import { Bop, pose, feel } from '../src/hud/Bop.js';
import { Beat } from '../src/sound/Beat.js';

let failed = 0; const check = (name, ok, more = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${more}`); };
const els = {}; globalThis.document = { querySelectorAll: (s) => [els[s] ??= { style: {}, parentElement: { id: s.split(' ')[0].slice(1) } }] };
const right = { x: 1, z: 0 }, still = () => BOP.value.toArray().every((x) => x === 0) && Object.values(els).every((e) => !e.style.scale && !e.style.rotate && !e.style.translate);
check('down on the beat, up between two', pose(3).down === 1 && pose(3.5).down < 1e-9); check('one way, then the other', pose(2).side === 1 && pose(3).side === -1);
check('nothing until there is a beat, or in silence', feel({ sure: 0 }, 1) === 0 && feel({ sure: 0.5 }, 0) === 0 && feel({ sure: 0.5 }, 0.5) === 1);
{ const b = new Bop(), beat = new Beat(), tune = { beat, loud: 0.6 }, gap = 60 / 96; let t = 0, on = 0, off = 0, far = 0; const run = (secs, what) => { for (const end = t + secs; t < end; t += 1 / 60) { beat.hear(1 / 60, 0.3 + 0.5 * Math.exp(-(t % gap) / gap * 9)); b.update(1 / 60, what, right); far = Math.max(far, Math.abs(BOP.value.x)); } };
  run(10, tune); check('with a record on everything moves', b.much > 0.8 && far > 0.6 && +els['#minimap'].style.scale >= 1 && !!els['#off-board'].style.translate);
  for (let i = 0; i < 600; i++, t += 1 / 60) { const u = (t % gap) / gap; beat.hear(1 / 60, 0.3 + 0.5 * Math.exp(-u * 9)); b.update(1 / 60, tune, right); if (u < 0.08) on = Math.max(on, BOP.value.z); if (Math.abs(u - 0.5) < 0.05) off = Math.max(off, BOP.value.z); } check('on the drum, not beside it', on > 4 * off, `${on.toFixed(3)} ${off.toFixed(3)}`);
  check('things to press are never turned or made bigger', !els['#off-board'].style.scale && !els['.resort-prompt'].style.rotate); check('the iPod keeps its own slant', !els['#ipod .body'].style.rotate);
  check('the name on the title screen stands still', !els['#title h1']);
  b.on = false; run(2, tune); check('switched off it all stands as it did', still()); b.on = true; run(2, tune); check('and on again', !still()); run(2, null); check('with no music it stands still', still()); }
console.log(failed ? `\n${failed} failed` : '\nall passed'); process.exit(failed ? 1 : 0);
