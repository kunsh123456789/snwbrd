// The map and the clock at the top. Run: npm run test:hud
import { DayClock, written } from '../src/hud/DayClock.js';

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };

check('times as they are said', written(0) === '12:00 am' && written(725) === '12:05 pm' && written(1000) === '4:40 pm' && written(1439.9) === '11:59 pm' && written(1440) === '12:00 am');
check('and by twenty-four hours', written(5, false) === '00:05' && written(1000, false) === '16:40');
{ const d = new DayClock(); const from = d.now; for (let i = 0; i < 600; i++) d.update(0.1); check('a minute goes by in some seconds', d.now - from > 8 && d.now - from < 11, `${(d.now - from).toFixed(1)} in a minute`); for (let i = 0; i < 36000; i++) d.update(0.1); check('it is never later than the sky looks', d.now < 17 * 60 + 40, written(d.now)); }
{ const d = new DayClock(); let back = 0, was = d.now, all = 0; for (const kind of ['snow', 'night', 'day', 'sunset']) for (let i = 0; i < 300; i++) { d.update(1 / 30, kind); const step = (d.now - was + 1440) % 1440; if (step > 200) back++; all += step; was = d.now; } check('another sky, another time, and never backwards', back === 0); check('once round all four is two days', Math.abs(all / 1440 - 2) < 0.05, `${(all / 1440).toFixed(2)} days`); }
{ const d = new DayClock(); d.update(0.1, 'night'); for (let i = 0; i < 5; i++) d.update(0.1); d.update(0.1, 'day'); for (let i = 0; i < 40; i++) d.update(0.1); check('changed again half way', written(d.now).startsWith('11:3'), written(d.now)); }
{ const d = new DayClock(); d.update(1, 'hail'); check('a sky it does not know changes nothing', d.kind === 'sunset'); }
// which way round the map is: the same sums as in MiniMap.js, which needs a page to load
const { readFileSync } = await import('node:fs'); const src = readFileSync(new URL('../src/hud/MiniMap.js', import.meta.url), 'utf8'), facing = new Function(`${src.match(/export function facing[\s\S]*?\n}/)[0].slice(7)}; return facing;`)();
const at = (m, x, z) => [m[0] * x + m[2] * z + m[4], m[1] * x + m[3] * z + m[5]];
{ const m = facing(0, 2, 10, 300, 80, 100), me = at(m, 10, 300), down = at(m, 10, 320), left = at(m, 30, 300); check('she is where she should be', Math.abs(me[0] - 80) < 1e-6 && Math.abs(me[1] - 100) < 1e-6); check('down the hill is up the map, and nothing is mirrored', Math.abs(down[0] - 80) < 1e-6 && down[1] === 60 && left[0] === 40, `${down} ${left}`); }
{ let ok = true; for (let y = -3; y < 3; y += 0.3) { const m = facing(y, 1.5, 4, 9, 50, 50), a = at(m, 4 + Math.sin(y) * 10, 9 + Math.cos(y) * 10); ok &&= Math.abs(a[0] - 50) < 1e-6 && Math.abs(a[1] - 35) < 1e-6; } check('what the camera looks at is always at the top', ok); }
{ // off the board: every press counts
  const { StepOff } = await import('../src/hud/StepOff.js'), run = (v, air = 0, hill = 0, flick = false, rail = 0) => { const o = new StepOff(); o.ask(); for (let i = 0; i < 1200; i++) { const t = i / 60; if (i === 5) o.ask(); const s = { grounded: t >= air && !(flick && i % 3), speed: v }; const k = o.step(1 / 60, s, t < rail, true); if (k === null) return t; v = v * k + hill / 60; } return 99; };
  const all = [run(5), run(25), run(25, 0, 6), run(12, 2), run(3, 0, 0, true), run(10, 0, 0, false, 2)]; check('Q: off the board soon, however fast, steep or bumpy, and pressing twice changes nothing', all.every((t) => t < 3.2) && all[1] < 1.8 && all[3] > 2, all.map((t) => t.toFixed(1)).join(', '));
  const end = new StepOff(); end.ask(false); check('at the end of a run she pulls up by herself', end.step(1 / 60, { grounded: true, speed: 9 }) === 1 && end.step(1 / 60, { grounded: true, speed: 2 }) === null); end.clear(); check('and with nothing asked she rides on', end.step(1 / 60, { grounded: true, speed: 1 }) === 1); }
{ // the side missions under the map
  const q = readFileSync(new URL('../src/hud/Quests.js', import.meta.url), 'utf8'), some = new Function(`const FEW = 6; ${q.match(/export function some.*/)[0].slice(7)}; return some;`)(), of = (n, out = 0) => Array.from({ length: n }, (_, i) => ({ name: `${i}`, out: i >= n - out }));
  const a = some(of(26, 2)); check('the side missions: a few written out, the village first, the rest counted', a.list.length === 6 && a.more === 20 && a.list[0].out && a.list[1].out && !a.list[2].out);
  check('never "and 1 more"', some(of(7)).more === 0 && some(of(7)).list.length === 7 && some(of(8)).more === 2); check('and none', some([]).list.length === 0 && some([]).more === 0);
}
console.log(failed ? `${failed} FAILED` : 'all passed'); process.exit(failed ? 1 : 0);
