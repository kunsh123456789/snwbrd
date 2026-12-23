import { Weather, KINDS, ORDER, inLight } from '../src/render/Weather.js';
import { AIR, EVENING } from '../src/render/air.js';
import { WEATHER } from '../src/core/Chatter.js';
import { levels } from '../src/sound/levels.js';
import { around } from '../src/sound/village.js';

let failed = 0; const check = (name, ok, more = '') => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${more ? `  ${more}` : ''}`); };
const run = (w, s, still) => { for (let t = 0; t < s; t += 0.1) w.update(0.1, still); };

{ const w = new Weather(); w.write(); const a = [...AIR.value]; check('at sunset every number is the one the game was painted for', EVENING.slice(0, 20).every((v, i) => Math.abs(a[i] - v) < 1e-6)); }
{ const w = new Weather(), seen = []; for (let i = 0; i < 4; i++) { w.turn(); seen.push(w.kind); } check('each run brings the next kind, all four in turn', new Set(seen).size === 4 && seen[0] === ORDER[1], seen.join(' ')); }
{ const w = new Weather(); w.choose('night'); w.turn(); run(w, 600); check('one that was picked stays', w.kind === 'night' && w.k === 1); w.choose('auto'); check('and stays until the next run on Auto', w.kind === 'night'); w.turn(); check('which changes it', w.kind === 'day'); }
{ const w = new Weather(); w.choose('rain of frogs'); check('an unknown wish is the same as Auto', w.choice === 'auto' && w.kind === 'sunset'); }
{ const w = new Weather(); run(w, 250); check('it holds for a good while', w.kind === 'sunset'); run(w, 20); check('then the next comes', w.kind === 'snow' && w.k > 0 && w.k < 1);
  let most = 0, last = null; while (w.k < 1) { w.update(0.1); w.write(); const a = [...AIR.value].slice(0, 20); if (last) most = Math.max(most, ...a.map((v, i) => Math.abs(v - last[i]))); last = a; } check('without a jump', most < 0.06, `largest step ${most.toFixed(3)}`); check('and is all there at the end', w.state === KINDS.snow); }
{ const w = new Weather(); run(w, 900, true); check('on the title and in the film it does not change by itself', w.kind === 'sunset'); }
{ const w = new Weather(); run(w, 270); w.turn(); check('a run that starts half way through a change is a clean cut', w.k === 1 && w.state === KINDS[w.kind]); }
{ const w = new Weather(); w.turn(); check('she is told once', w.told() === 'snow' && w.told() === null); check('and has something to say about each', ORDER.every((k) => WEATHER[k].length > 1 && WEATHER[k].every(([t, f]) => t && f))); }
{ const keys = (o) => JSON.stringify(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? v.length : typeof v === 'object' ? keys(v) : 'n'])), a = Object.values(KINDS).map((k) => JSON.stringify([keys(k.air), keys(k.sky), k.disc.length, k.loose.length, k.dome.length, k.fill.length])); check('all kinds have the same parts, so that any can turn into any', new Set(a).size === 1); }
{ const v = Object.fromEntries(ORDER.map((k) => [k, 1050 / KINDS[k].air.thick * Math.log(2) ** (1 / 1.35)])); check('you can see far enough ahead to ride in all of them', Object.values(v).every((d) => d > 110), ORDER.map((k) => `${k} ${v[k].toFixed(0)} m`).join(', ')); }
{ const w = new Weather(); w.choose('snow'); let ok = true; for (let i = 0; i < 40000; i++) { w.update(0.1); ok &&= w.gust > 0.4 && w.gust < 1.6 && w.blown.every((b) => Math.abs(b) <= 4000); } check('gusts stay within bounds for an hour', ok); }
{ const c = inLight(KINDS.sunset, [1, 0.5, 0.25]); check('loose snow at sunset is as it was', c.r === 1 && c.g === 0.5 && c.b === 0.25); }
{ const s = { speed: 6, grounded: true, lean: 0, scrub: 0 }, a = levels(s), b = levels(s, false, 1), at = [{ x: 0, z: 0 }, { x: 1, z: 0 }, { fire: { x: 0, z: 6 }, lift: { x: 50, z: 0 } }], c = around(...at), d = around(...at, { gale: 1 }); check('a storm is louder, on the hill and in the village', b.wind.gain > a.wind.gain && d.air.gain > c.air.gain && levels(null, false, 1).wind.gain === 0); }
console.log(failed ? `${failed} FAILED` : 'all passed'); process.exit(failed ? 1 : 0);
