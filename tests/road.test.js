// The Backroad: he can always get down it, he gets better on the way, and nothing is said that is not in the story file.
import { readFileSync } from 'node:fs';
import { Terrain } from '../src/sim/Terrain.js';
import { BACKROAD } from '../src/resort/runs.js';
import { Ride, CAMP, CLEAN, DARK, SLIPS, TOP } from '../src/story/Ride.js';
import { GARAGE, ROAD, STAGES } from '../src/story/backroad.js';

let failed = 0; const check = (name, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${more ? `: ${more}` : ''}`); if (!ok) failed++; };
const road = new Terrain(); road.generate(BACKROAD.seed, BACKROAD.style);
function down(how, fps = 60) { const r = new Ride(road), log = [], v = []; let t = 0; while (!r.over && t < 400) { r.update(1 / fps, how(r, t)); t += 1 / fps; for (const e of r.take()) log.push([e, Math.round(r.s)]); if (Math.floor(r.s / 40) > v.length) v.push(+r.v.toFixed(1)); } return { r, log, t, v, n: (e) => log.filter((l) => l[0] === e).length }; }
const lazy = down(() => ({})), good = down((r) => ({ knees: r.tip > 0, steer: Math.max(-1, Math.min(1, (r.x - road.centre(r.s + 8)) * 0.35)) })), wild = down((r, t) => ({ steer: Math.sin(t * 1.3) > 0 ? 1 : -1 })), mash = down((r) => ({ steer: 1 }));
for (const [n, d] of Object.entries({ lazy, good, wild, mash })) check(`${n}: he gets to the camp`, d.r.over && Math.abs(d.r.s - CAMP) < 7, `${d.t.toFixed(0)} s, falls ${d.r.falls}, ${d.v.join(' ')} ${JSON.stringify(d.log)}`);
check('knees bent in time: he never falls', good.r.falls === 0 && good.n('saved') === SLIPS.length); check('not bent: he falls, and gets up', lazy.r.falls >= SLIPS.length && lazy.n('up') === lazy.r.falls);
check('it takes about a minute', good.t > 45 && good.t < 100, good.t.toFixed(0)); { const slow = down((r) => ({ knees: r.tip > 0 }), 25); check('the same at 25 pictures a second', slow.r.over && Math.abs(slow.t - down((r) => ({ knees: r.tip > 0 })).t) < 6, slow.t.toFixed(1)); }
{ // the same key, at the top and halfway: how long until the board has turned
  const late = (s) => { const r = new Ride(road); r.reset(s); r.slips = []; r.v = 9; const w = r.way; let t = 0; while (t < 2) { r.update(1 / 120, { steer: 1 }); t += 1 / 120; if (w - r.way > 0.2) break; } return t; }; check('his turns come late, and then they do not', late(TOP + 30) > 1.35 * late(CLEAN), `${late(TOP + 30).toFixed(2)} s, ${late(CLEAN).toFixed(2)} s`); }
{ let t = 0; const r = new Ride(road); while (!r.over && t < 300) { r.update(1 / 60, { knees: r.tip > 0 }); if (r.s > CLEAN && r.s < DARK) t += 1 / 60; } check('ten good seconds', t > 9 && t < 16, t.toFixed(1)); }
check('nothing stands in the middle of it', road.things.every((o) => Math.abs(o.x - road.centre(o.s)) > road.half(o.s)), `${road.things.length} things`); check('there are trees close by', road.things.filter((o) => Math.abs(o.x - road.centre(o.s)) < road.half(o.s) + 7).length > 40);
{ const file = readFileSync(new URL('../docs/STORY.md', import.meta.url), 'utf8').replace(/\*/g, '').replace(/\s+/g, ' '), said = []; const walk = (steps) => { for (const s of steps) { if (s.say) said.push(s.say[0]); if (s.reply && !s.act) said.push(s.reply); for (const o of s.ask ?? []) { said.push(o.text); walk(o.then); } } };
  for (const k of ['outside', 'first', 'sheet', 'mark', 'truth', 'road']) walk(GARAGE[k]); for (const f of Object.values(GARAGE.finds)) walk(f.then); said.push(ROAD.behind[0], ROAD.recall);
  const gone = said.map((l) => l.replace(/\*/g, '')).filter((l) => !file.includes(l)); check('every word of it is in the story file', said.length > 35 && !gone.length, gone.join(' | ') || `${said.length}`); check('two stages', STAGES.map((s) => s.id).join() === 'garage,road'); }
{ // everything that is ticked off on the way down has to be fresh the second time, or he waits at the gate for ever
  const src = readFileSync(new URL('../src/story/Road.js', import.meta.url), 'utf8'), start = src.slice(src.indexOf('  start() {'), src.indexOf('  stop() {')), once = [...new Set([...src.matchAll(/!this\.(\w+)\b[^;{]*\) \{ this\.\1 = /g)].map((m) => m[1]))], left = once.filter((k) => !new RegExp(`\\b${k}: `).test(start));
  check('down the road a second time it all happens again', once.length >= 4 && !left.length, left.join(' ') || once.join(' ')); }
console.log(failed ? `${failed} failed` : 'all passed'); process.exit(failed ? 1 : 0);
