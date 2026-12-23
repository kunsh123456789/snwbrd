// The parts from the lab, out on the hill: what they weigh, what they do, and how they are earned. Run: node tests/gear.test.js
import * as THREE from 'three';
import { registerHooks } from 'node:module';
registerHooks({ load: (url, ctx, next) => (/\.(css|glb|png|jpg|woff2|webp)(\?.*)?$/.test(url) ? { format: 'module', source: 'export default ""', shortCircuit: true } : next(url, ctx)) });
const { world } = await import('./ride.stub.js');
const { Rider } = await import('../src/sim/Rider.js');
const { Gear } = await import('../src/sim/Gear.js');
const { ALL, SOCKETS, layout } = await import('../src/lab/fit.js');
const { PARTS, DRAWERS, buildPart } = await import('../src/lab/parts.js');
const { LabBoard } = await import('../src/lab/LabBoard.js');
const { Deeds, EARNED, SOLD, together } = await import('../src/lab/deeds.js');
const { Tricks } = await import('../src/tricks/Tricks.js');
const { merge } = await import('../src/core/merge.js');
const { Save } = await import('../src/core/Save.js');
const { blend } = await import('../src/sim/SnowMap.js');

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e, idx = (id, n = 0) => ALL.reduce((a, x, i) => (x === id ? [...a, i] : a), [])[n];
/** 'fin@under the tail', 'weight@nose', 'weight@0' (on top of the first). */
const board = (list = [], choice = {}) => { const used = {}, parts = []; for (const l of list) { const [id, on] = l.split('@'), n = used[id] = (used[id] ?? -1) + 1; parts.push([idx(id, n), /^\d+$/.test(on) ? parts[+on][0] : on]); } return { choice, parts }; };

// ------------------------------------------------------------ where things go
check('the first ten are still where old saves say', ALL.slice(0, 10).join() === 'weight,weight,weight,tank,fin,fin,outrigger,outrigger,spoiler,claw');
check('every part lies in a drawer, has words, a model and a place to go', Object.entries(PARTS).every(([id, d]) => DRAWERS.some((x) => x.id === d.drawer) && d.about && d.mass > 0 && d.fits.length && buildPart(id).model.children.length), `${Object.keys(PARTS).length} kinds, ${ALL.length} parts`);
{ // the bench and the hill agree
  let worst = 0, n = 0; const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (let t = 0; t < 60; t++) {
    const b = new LabBoard(), saved = { choice: { length: Math.floor(rnd() * 3), flex: Math.floor(rnd() * 3), weight: Math.floor(rnd() * 3) }, parts: [] }; Object.assign(b.choice, saved.choice); b.shape(); const at = new Map();
    for (const i of ALL.map((_, i) => i).sort(() => rnd() - 0.5)) {
      const def = PARTS[ALL[i]], p = { id: ALL[i], def, top: null, model: new THREE.Group() }, open = b.open(p); if (!open.length) continue; const s = open[Math.floor(rnd() * open.length)]; s.part = p; p.socket = s;
      if (def.stack) { const o = new THREE.Object3D(); o.position.y = def.stack; p.model.add(o); p.top = { id: 'stack', type: 'top', at: o, part: null, owner: p }; }
      saved.parts.push([i, s.owner ? at.get(s.owner) : s.id]); at.set(p, i);
    }
    const a = b.weigh(), l = layout(JSON.parse(JSON.stringify(saved))); n += saved.parts.length; worst = Math.max(worst, Math.abs(a.mass - l.stats.mass), Math.abs(a.toNose - l.stats.toNose), Math.abs(a.toRight - l.stats.toRight), Math.abs(a.swing - l.stats.swing), l.parts.length === saved.parts.length ? 0 : 9);
  }
  check('sixty boards built at random weigh the same on the hill as on the bench', worst < 1e-9, `${n} parts, off by ${worst.toExponential(1)}`);
}
check('a damaged board does no harm', layout({ parts: [[99, 'nose'], [0, 'moon'], [0, 1], ['x'], [4, 'nose'], null].filter(Boolean) }).parts.length === 0 && layout(null).parts.length === 0 && layout({ parts: 'no' }).parts.length === 0 && layout({ choice: { length: 42 }, parts: [] }).half === 0.78);
check('nothing sits where it does not go, twice, or without being his', layout(board(['fin@nose', 'plough@tail', 'weight@nose', 'weight@nose'])).parts.length === 1 && layout(board(['rocket@nose', 'weight@tail']), (id) => id !== 'rocket').parts.length === 1);
check('what stands on a part he has not got does not hang in the air', layout(board(['gyro@middle', 'weight@0']), (id) => id !== 'gyro').parts.length === 0);

// ------------------------------------------------------------ riding with them
const H = world({ seed: 24 }); H.r = new Rider(H.physics); H.r.gear = H.r.mount(new Gear(H.r)); // one hill for all of them
/** A ride of `long` s; `keys(r, t)` presses. `at`: speed to begin with; `snow`: the same everywhere. */
const ride = (list, { choice, long = 6, v = 0, snow = 'packed', keys = () => {}, up = 0.05, from = 40, spy = null } = {}) => {
  const { physics, slope, bumps, map } = H, r = H.r, news = []; map.setMode(snow); r.gear.on = (w) => news.push(w); r.gear.fit(board(list, choice)); r.push = 0; r.state.push = 0; r.resetOnSlope(slope, 0, from, up); r.updateState(); if (v) { r.body.setLinvel(slope.downhill.clone().multiplyScalar(v), true); r.updateState(); }
  let t = 0, bad = 0, high = 0, top = 0; for (; t < long; t += physics.dt) { r.input.steer = 0; r.input.tuck = r.input.brake = r.input.jump = r.input.hold = false; r.input.keys = new Set(); keys(r, t); physics.step(); r.updateState(); const s = r.state; high = Math.max(high, bumps.above(s.position, s.snow)); top = Math.max(top, s.speed); if (!Number.isFinite(s.position.x + s.speed) || s.up.y < 0.2) bad++; spy?.(r, t); }
  return { r, m: r.state.mass, gear: { fuel: r.gear.fuel, wound: r.gear.wound }, news, bad, high, top, v: r.state.speed, x: r.state.position.x, d: slope.distanceAlong(r.state.position), physics, slope };
};
const E = (r) => r.input.keys.add('KeyE');
{
  const one = ride([], { long: 0.02 }), many = ride(['weight@nose', 'weight@0', 'tank@tail', 'outrigger@right edge', 'fin@under the tail'], { long: 0.02 });
  check('the parts weigh what they weigh', near(many.m - one.m, 13.4, 1e-3), `${one.m.toFixed(1)} kg, ${many.m.toFixed(1)} kg`);
  many.r.gear.fit(null); many.r.updateState(); check('and are gone when taken off', near(many.r.state.mass, one.m, 1e-3) && many.r.gear.solid.length === 0);
}
{ // everything at once, and each by itself, down the hill with the keys going
  const mash = (r, t) => { r.input.steer = Math.sin(t * 1.3) > 0.2 ? 1 : Math.sin(t * 1.3) < -0.2 ? -1 : 0; r.input.tuck = t % 4 < 2; r.input.brake = t % 7 > 6.4; r.input.jump = Math.abs((t % 2.5) - 2) < 0.005; r.input.hold = t % 2.5 > 2; if (t % 3 > 1.5) E(r); }, fails = [];
  const all = [...new Set(ALL)].map((id) => { const d = PARTS[id], s = SOCKETS.find((o) => d.fits.includes(o.type) && (!d.only || d.only.includes(o.id))); return [`${id}@${s.id}`]; });
  all.push(['weight@nose', 'weight@0', 'weight@1', 'rocket@middle', 'flywheel@tail', 'wing@right edge', 'outrigger@left edge', 'spring@under the nose', 'heater@under the tail'], ['plough@nose', 'gyro@middle', 'tank@1', 'balloon@2', 'chute@tail', 'claw@left edge', 'runner@under the nose', 'runner@under the tail']);
  for (const list of all) for (const snow of ['packed', 'powder', 'ice']) { const o = ride(list, { long: 5, v: 8, snow, keys: mash }); if (o.bad || o.d < 45 || o.v > 45) fails.push(`${list[0]} ${snow} bad ${o.bad} d ${o.d.toFixed(0)} v ${o.v.toFixed(0)}`); }
  check('nothing throws her over or stops her, on any snow', !fails.length, fails.join('; ') || `${all.length * 3} rides`);
}
const jump = (r, t) => { r.input.jump = Math.abs(t - 1) < 0.005; };
{
  const flat = ride([], { v: 8, long: 2, keys: jump }).high, sprung = ride(['spring@under the nose', 'spring@under the tail'], { v: 8, long: 2, keys: jump }).high, heavy = ride(['weight@middle', 'weight@0', 'tank@nose', 'flywheel@tail'], { v: 8, long: 2, keys: jump }).high;
  check('springs jump higher, weights lower', sprung > flat * 1.35 && heavy < flat * 0.9, `${flat.toFixed(2)} m, ${sprung.toFixed(2)}, ${heavy.toFixed(2)}`);
}
{
  const off = ride([], { v: 6, long: 2 }), on = ride(['rocket@tail'], { v: 6, long: 2, keys: E }), again = ride(['rocket@tail'], { v: 6, long: 9, keys: (r, t) => { if (t < 2) E(r); } });
  check('the rocket goes off once and is spent', on.v > off.v + 9 && on.news.join() === 'fire,spent', `${off.v.toFixed(1)}, ${on.v.toFixed(1)} m/s`); check('it fills up again', again.gear.fuel === 1); { const n = ride(['rocket@tail'], { v: 6, long: 5, keys: E }).news; check('and does not sputter while E is held down', n.join() === 'fire,spent', n.join()); }
  const fast = ride(['rocket@tail'], { v: 36, long: 1.5, keys: E, from: 100 }); check('and does not send her to the moon', fast.top < 41, `${fast.top.toFixed(1)} m/s`);
}
{
  const off = ride([], { v: 20, long: 2 }), on = ride(['chute@tail'], { v: 20, long: 2, keys: (r, t) => { if (t < 0.1) E(r); } }), twice = ride(['chute@tail'], { v: 20, long: 3, keys: (r, t) => { if (t < 0.1 || (t > 1.5 && t < 1.6)) E(r); } });
  check('the chute holds her back, and is folded with the same key', on.v < off.v - 7 && twice.news.join() === 'open,fold', `${off.v.toFixed(1)}, ${on.v.toFixed(1)} m/s, ${twice.news}`);
}
{
  const drop = (l, k) => { let t = 0; ride(l, { v: 18, up: 6, long: 3, keys: k, spy: (r) => { if (!r.state.grounded) t += r.physics.dt; } }); return t; }, plain = drop([]), wings = drop(['wing@left edge', 'wing@right edge']), pig = drop(['balloon@tail']);
  check('wings and the balloon keep her up longer', wings > plain * 1.15 && pig > plain * 1.04 && wings < plain * 2, `${plain.toFixed(2)} s, ${wings.toFixed(2)}, ${pig.toFixed(2)}`);
  const r = ride(['wing@right edge'], { v: 18, up: 6, long: 1 }), l = ride(['wing@left edge'], { v: 18, up: 6, long: 1 }), two = ride(['wing@right edge', 'wing@left edge'], { v: 18, up: 6, long: 1 });
  check('one wing drifts away from its side, two go straight', r.x > 0.2 && l.x < -0.2 && Math.abs(two.x) < 0.1, `${r.x.toFixed(2)}, ${l.x.toFixed(2)}, ${two.x.toFixed(2)} m (right is -x)`);
}
{
  const r = ride(['outrigger@right edge', 'weight@middle'], { v: 10, long: 3 }), l = ride(['outrigger@left edge'], { v: 10, long: 3 }), n = ride([], { v: 10, long: 3 }), even = ride(['outrigger@left edge', 'outrigger@right edge'], { v: 10, long: 3 });
  check('a lopsided board pulls to its heavy side', r.x < n.x - 0.8 && l.x > n.x + 0.8 && Math.abs(even.x - n.x) < 0.4, `${r.x.toFixed(1)}, ${l.x.toFixed(1)}, bare ${n.x.toFixed(1)}, both ${even.x.toFixed(1)}`);
}
{
  const turned = (l, o = {}) => { const s = ride(l, { v: 10, long: 0.9, keys: (r) => { r.input.steer = 1; }, ...o }); return Math.abs(Math.atan2(s.r.state.velocity.x, s.r.state.velocity.z)); };
  const bare = turned([]), fins = turned(['fin@under the nose']), claw = turned(['claw@right edge']), ends = turned(['weight@nose', 'weight@tail']), mid = turned(['weight@middle', 'weight@0']);
  check('a fin in front turns less, the claw on that side more', fins < bare * 0.95 && claw > bare * 1.05, `${bare.toFixed(2)}, ${fins.toFixed(2)}, ${claw.toFixed(2)} rad`); check('the same weight turns quicker in the middle than at the ends', mid > ends, `${mid.toFixed(3)}, ${ends.toFixed(3)}`);
  const ice = turned([], { snow: 'ice' }), skates = turned(['runner@under the nose', 'runner@under the tail'], { snow: 'ice' }); check('runners hold on ice', skates > ice * 1.2, `${ice.toFixed(2)}, ${skates.toFixed(2)}`);
  const spun = (l) => { let a = 0; ride(l, { v: 12, up: 8, long: 0.9, keys: (r) => { r.input.steer = 1; }, spy: (r) => { a += r.state.angularVelocity.y * r.physics.dt; } }); return Math.abs(a); }, s0 = spun([]), s1 = spun(['weight@nose', 'tank@tail']); check('weight at the ends spins slower', s1 < s0 * 0.85, `${s0.toFixed(1)}, ${s1.toFixed(1)} rad`);
}
{
  const p = (l, snow, choice) => ride(l, { v: 14, long: 4, snow, choice }).v, bare = p([], 'powder'); check('through powder: runners and a heavy nose sink, the hot plate, the plough and a long board do not', p(['runner@under the nose'], 'powder') < bare && p(['weight@nose', 'weight@0'], 'powder') < bare && p(['heater@under the nose'], 'powder') > bare + 0.5 && p(['plough@nose'], 'powder') > bare + 0.2 && p([], 'powder', { length: 2 }) > bare, bare.toFixed(1));
  check('the propeller pushes when slow', ride(['fan@tail'], { v: 3, long: 3 }).v > ride([], { v: 3, long: 3 }).v + 0.8);
}
{
  let most = 0; const o = ride(['flywheel@middle'], { v: 24, long: 3, keys: (r, t) => { r.input.brake = t < 0.9; if (t > 1.2 && t < 1.3) E(r); }, spy: (r, t) => { if (t > 0.88 && t < 0.89) most = r.gear.wound; } }), idle = ride(['flywheel@middle'], { v: 24, long: 3, keys: (r, t) => { r.input.brake = t < 0.9; } });
  check('braking winds the flywheel, E gives it back', most > 0.5 && o.news.includes('whirr') && o.v > idle.v + 2.5 && o.gear.wound < 0.4, `${most.toFixed(2)}, ${idle.v.toFixed(1)}, ${o.v.toFixed(1)} m/s`);
  check('the bell rings when she lands', ride(['bell@tail'], { v: 8, long: 3, keys: jump }).news.join() === 'bell');
}
{
  const T = new Tricks(H.r), mercy = (l) => { H.r.gear.fit(board(l)); return T.mercy; }, bare = mercy([]), gyro = mercy(['gyro@middle']), tall = mercy(['weight@tail', 'weight@0', 'weight@1', 'gyro@middle']); check('the gyroscope forgives, a tower does not', gyro > bare * 1.2 && tall < gyro, `${bare}, ${gyro.toFixed(2)}, ${tall.toFixed(2)}`);
  const k = blend(0, 0), g = ride([], { long: 0.02 }).r.gear, was = JSON.stringify(k); g.feel(k); check('a bare board rides as it always did', JSON.stringify(k) === was && g.steer(1) === 1 && g.steer(-0.4) === -0.4 && g.mercy === 1 && g.spin === 1 && g.smooth === 1, was === JSON.stringify(k) ? '' : JSON.stringify(k));
}
// ------------------------------------------------------------ earning them
{
  const kept = {}, store = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } }, save = new Save(store), got = [], d = new Deeds(save, (id) => got.push(id));
  check('at first there are weights, the tank and fins', ['weight', 'tank', 'fin'].every((id) => d.has(id)) && Object.keys(EARNED).every((id) => !d.has(id) && PARTS[id]) && Object.keys(PARTS).filter((id) => !EARNED[id] && !SOLD.has(id)).length === 3);
  save.note({ runs: { green: {} } }); d.check(); check('a run finished earns the outrigger, once', got.join() === 'outrigger' && (d.check(), got.length === 1));
  save.note({ runs: { green: {}, blue: {}, black: {} } }); d.check(); check('three of them the rocket, The Icebox its runners', got.includes('rocket') && got.includes('runner'), d.how('chute'));
  for (let i = 0; i < 9; i++) d.did('rails'); check('counted one by one', !d.has('magnet') && d.how('magnet') === 'Slide 10 rails (9 of 10)', d.how('magnet')); d.did('rails'); check('and there it is', d.has('magnet') && d.fresh('magnet')); d.seen('magnet'); check('until it has been looked at', !d.fresh('magnet') && d.has('magnet'));
  d.did('air', 1.4, true); d.did('air', 2.6, true); d.did('air', 1.1); check('the longest jump counts, not all of them together', d.count('air') === 2.6 && d.has('chute'));
  const at = save.at; let writes = 0; const note = save.note.bind(save); save.note = (c) => { writes++; note(c); }; for (let i = 0; i < 9000; i++) d.did('powder', 0.1, true); check('small steps are not written down each time', writes === 0 && near(d.count('powder'), 900, 1e-6)); for (let i = 0; i < 1100; i++) d.did('powder', 0.1, true); d.flush(); check('but none is lost', d.has('heater') && writes < 4 && near(save.progress.deeds.powder, 1010, 0.2), `${writes} times`);
  const again = new Deeds(new Save(store)); check('it is still his the next day', again.has('magnet') && again.has('heater') && again.has('rocket'));
  const old = new Save({ getItem: () => JSON.stringify({ progress: { board: { choice: {}, parts: [[8, 'tail'], [0, 'nose']] }, runs: {} } }), setItem() {} }), o = new Deeds(old); o.look(['spoiler', 'weight']); check('whoever had a part on the board keeps it', o.has('spoiler') && !o.has('claw') && !o.fresh('spoiler'));
  const m = merge({ at: 2, progress: { deeds: { rails: 4, seen: { magnet: 1 } } } }, { at: 1, progress: { deeds: { rails: 7, pigs: 1, kept: { claw: 1 } } } }).progress.deeds; check('two devices lose nothing', m.rails === 7 && m.pigs === 1 && m.kept.claw && m.seen.magnet && together(null, null) === null && together(null, m) === m);
  save.restart(); d.look(); check('starting over takes them back', !d.has('magnet') && !d.has('rocket'));
}
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
