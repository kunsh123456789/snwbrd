// The three shops in the village: the money, what is bought with it, and what the dealer's parts do. Run: node tests/shops.test.js
import { registerHooks } from 'node:module';
registerHooks({ load: (url, ctx, next) => (/\.(css|glb|png|jpg|woff2|webp)(\?.*)?$/.test(url) ? { format: 'module', source: 'export default ""', shortCircuit: true } : next(url, ctx)) });
const { world } = await import('./ride.stub.js');
const { Rider } = await import('../src/sim/Rider.js');
const { Gear } = await import('../src/sim/Gear.js');
const { ALL } = await import('../src/lab/fit.js');
const { PARTS, DRAWERS } = await import('../src/lab/parts.js');
const { Deeds, SOLD } = await import('../src/lab/deeds.js');
const { Tricks } = await import('../src/tricks/Tricks.js');
const { Save } = await import('../src/core/Save.js');
const { merge } = await import('../src/core/merge.js');
const { Purse } = await import('../src/shop/Purse.js');
const { SHOPS, GOODS, SNACKS } = await import('../src/shop/goods.js');
const { WOOLLENS, TABS, anyLook, tidyLook } = await import('../src/wardrobe/styles.js');
const { TALK } = await import('../src/resort/people/lines.js');
const { CROWD } = await import('../src/resort/people/crowd.js');
const SAY = await import('../src/lab/lines.js');

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const disk = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

// ------------------------------------------------------------ what there is
const of = (kind) => GOODS.filter((g) => g.kind === kind).map((g) => g.id).sort().join();
check('everything for sale is something: a snack, a thing in the closet, or a part', of('snack') === Object.keys(SNACKS).sort().join() && of('wear') === [...WOOLLENS].sort().join() && of('part') === [...SOLD].sort().join() && [...SOLD].every((id) => PARTS[id] && DRAWERS.some((d) => d.id === PARTS[id].drawer)));
check('the closet knows the woollens by those names', [...WOOLLENS].every((w) => { const [key, id] = w.split('.'), r = TABS.flatMap((t) => t.rows).find((q) => q.key === key), o = r.options.find((q) => q[0] === id); return o && o[1] === GOODS.find((g) => g.id === w).name; }));
check('names, prices and words agree with the lab', GOODS.filter((g) => g.kind === 'part').every((g) => g.name === PARTS[g.id].name) && GOODS.every((g) => g.price > 0 && g.about));
check('the used parts lie after all the others, so old boards stay as they were', ALL.slice(-4).every((id) => SOLD.has(id)) && !ALL.slice(0, -4).some((id) => SOLD.has(id)));
check('every shop has somebody in it', Object.keys(SHOPS).every((id) => CROWD.some((p) => p.id === id && p.spot === id)));

// ------------------------------------------------------------ the money
{
  const s = new Save(disk()), p = new Purse(s); check('nothing to begin with', p.left === 0 && p.why('chestnuts') === 'short' && !p.buy('chestnuts') && !p.snack);
  s.note({ runs: { green: { points: 6000, time: 40 }, black: { points: 9000, time: 50 } } }); check('whoever has ridden before starts with his best runs', p.left === 15000);
  p.earn(5000); s.note({ runs: { ...s.progress.runs, green: { points: 7000, time: 40 } } }); check('and then every run counts, once', p.left === 20000);
  check('a snack costs what it says, and only one at a time', p.buy('chestnuts') && p.left === 18000 && p.snack === 'chestnuts' && p.why('punch') === 'eaten' && !p.buy('punch') && p.left === 18000);
  p.digest(); check('until the run is over', p.snack === null && p.why('punch') === null);
  check('a scarf is bought once', p.buy('extra.stripes') && p.left === 10000 && p.why('extra.stripes') === 'have' && !p.buy('extra.stripes') && p.has('extra.stripes') && !p.has('hat.pig'));
  check('nothing on credit', p.why('party') === 'short' && !p.buy('party') && p.left === 10000);
  const m = merge({ at: 2, progress: { earned: 50000, spent: 8000, bought: { 'hat.pig': 1 } } }, { at: 1, progress: { earned: 42000, spent: 20000, bought: { party: 1 } } }).progress;
  check('two devices: nothing bought is lost, nothing spent comes back', m.earned === 50000 && m.spent === 20000 && m.bought.party && m.bought['hat.pig']);
  const o = merge({ at: 2, progress: {} }, { at: 1, progress: { earned: 700, runs: {} } }).progress; check('an old save beside a new one keeps the money', o.earned === 700 && o.spent === 0);
  s.restart(); check('starting over empties the purse', p.left === 0 && !p.has('extra.stripes'));
}
{ // the lab
  const s = new Save(disk()), got = [], d = new Deeds(s, (id) => got.push(id)), p = new Purse(s); check('a used part is not his before he has paid', !d.has('trolley') && /Woollens/.test(d.how('trolley')));
  p.earn(30000); p.buy('trolley'); d.check(); check('and then it is, once, and new', d.has('trolley') && got.join() === 'trolley' && d.fresh('trolley')); d.seen('trolley'); check('until it has been looked at', !d.fresh('trolley'));
}
{ // the closet
  const some = Array.from({ length: 400 }, () => anyLook()), all = Array.from({ length: 400 }, () => anyLook(Math.random, () => true)), wool = (l) => [...WOOLLENS].some((w) => { const [k, id] = w.split('.'); return l[k] === id; });
  check('"Surprise me" only takes what has been paid for', !some.some(wool) && all.some(wool)); check('an old look gets her own gloves', tidyLook({ hat: 'cat' }).gloves === 'none');
}

// ------------------------------------------------------------ snacks
{
  const r = { input: {}, gear: null, flex: 1, stance: 1, state: {} }, t = new Tricks(r); const plain = t.mercy; t.snack = SNACKS.punch; check('hot punch forgives', t.mercy > plain * 1.25); t.snack = SNACKS.chestnuts; check('chestnuts do not', t.mercy === plain && SNACKS.chestnuts.grab > 1);
}

// ------------------------------------------------------------ what the dealer sells, on the hill
const H = world({ seed: 24 }), r = new Rider(H.physics); r.gear = r.mount(new Gear(r));
const ride = (id, socket, { luck = 0.9, long = 5, v = 10, keys = () => {}, up = 0.05 } = {}) => {
  const { physics, slope, map } = H, news = []; map.setMode('packed'); const g = r.gear; g.on = (w, k) => news.push([w, k]); g.fit(id ? { parts: [[ALL.indexOf(id), socket]] } : null); g.luck = typeof luck === 'function' ? luck : () => luck; g.reset(); r.push = 0; r.state.push = 0;
  r.resetOnSlope(slope, 0, 40, up); r.updateState(); r.body.setLinvel({ x: slope.downhill.x * v, y: slope.downhill.y * v, z: slope.downhill.z * v }, true); let high = 0, air = 0, bad = 0, side = 0, slow = 99;
  for (let t = 0; t < long; t += physics.dt) { r.input.steer = 0; r.input.tuck = r.input.brake = r.input.jump = r.input.hold = false; r.input.keys = new Set(); keys(r, t); physics.step(); r.updateState(); const s = r.state; if (!Number.isFinite(s.speed + s.position.y)) bad++; air = s.grounded ? 0 : air + physics.dt; high = Math.max(high, air); side = Math.max(side, Math.abs(s.position.x)); if (t > 0.6) slow = Math.min(slow, s.speed); }
  return { news, v: r.state.speed, high, bad, side, slow, d: slope.distanceAlong(r.state.position) };
};
const E = (from = 0.5) => (q, t) => { if (t > from && t < from + 0.1) q.input.keys.add('KeyE'); }, hop = (q, t) => { q.input.jump = Math.abs((t % 2.2) - 1) < 0.005; q.input.hold = t % 2.2 > 0.8 && t % 2.2 < 1; };
{
  const none = ride(null, null, { long: 1.6 }), on = ride('party', 'middle', { long: 1.6, keys: E() }), back = ride('party', 'middle', { long: 1.6, luck: 0.1, keys: E() }), idle = ride('party', 'middle', { long: 1.6 });
  check('the party rocket is a huge kick', on.v > none.v + 7 && on.news.filter((n) => n[0] === 'party').length === 1 && !idle.news.length, `${none.v.toFixed(1)} to ${on.v.toFixed(1)} m/s`); check('or goes off backwards', back.v < none.v - 4 && back.news[0][1] === -1, `${back.v.toFixed(1)} m/s`);
  const again = ride('party', 'middle', { long: 3, keys: (q, t) => { if (t % 0.4 < 0.1) q.input.keys.add('KeyE'); } }); check('and there is no second one straight away', again.news.filter((n) => n[0] === 'party').length === 1);
}
{
  const none = ride(null, null, { long: 6, keys: hop }), good = ride('spring', 'under the tail', { long: 6, keys: hop }), rust = ride('rusty', 'under the tail', { long: 6, keys: hop }), jam = ride('rusty', 'under the tail', { long: 6, luck: 0.1, keys: hop });
  check('the rusty spring beats a good one', rust.high > good.high && good.high > none.high * 0.98, `${none.high.toFixed(2)}, ${good.high.toFixed(2)}, ${rust.high.toFixed(2)} s in the air`); check('until it jams', jam.news.some((n) => n[0] === 'jam') && !rust.news.some((n) => n[0] === 'jam'));
}
{
  const drop = { long: 4, up: 3, v: 8 }, soft = ride('whoopee', 'middle', drop), up = ride('whoopee', 'middle', { ...drop, long: 7, luck: 0.05, keys: hop }); r.gear.fit(null); const plain = r.gear.mercy;
  check('the cushion makes its noise when she lands', soft.news.some((n) => n[0] === 'rude' && n[1] < 1)); check('or throws her back up, but never twice running', up.news.filter((n) => n[0] === 'rude').length >= 2 && up.news.every((n, i, l) => n[1] !== 1 || l[i - 1]?.[1] !== 1), up.news.map((n) => n[1].toFixed(1)).join(' ')); r.gear.fit({ parts: [[ALL.indexOf('whoopee'), 'middle']] }); check('and it is soft', r.gear.mercy > plain * 1.2);
}
{
  const none = ride(null, null, { long: 6 }), odd = ride('trolley', 'under the nose', { long: 6, luck: 0.95 }); check('the trolley wheel is quicker, and goes elsewhere', odd.d > none.d + 3 && odd.side > none.side + 1, `${(odd.d - none.d).toFixed(1)} m further, ${odd.side.toFixed(1)} m aside`);
  let n = 0; const seed = () => (n = (n * 16807 + 11) % 2147483647) / 2147483647; const all = ['party', 'whoopee', 'rusty', 'trolley'].map((id) => ride(id, ['party', 'whoopee'].includes(id) ? 'tail' : 'under the nose', { long: 14, luck: seed, keys: (q, t) => { hop(q, t); if (t % 3 < 0.1) q.input.keys.add('KeyE'); q.input.steer = Math.sin(t); } })); check('none of them breaks the ride', all.every((a) => !a.bad && a.v < 60), all.map((a) => a.v.toFixed(0)).join(' '));
}

// ------------------------------------------------------------ the words
check('her new lines are there', ['rocket', 'chute', 'balloon', 'wing', 'magnet', 'bell', 'heater', 'plough'].every((id) => Array.isArray(SAY.ON_SNAP[id])) && SAY.ON_SNAP.balloon[0] === 'Aw. You made a self-portrait.');
check('and the four in the village', ['guard', 'watchman', 'chestnut', 'santa'].every((id) => TALK[id]?.length === 1) && TALK.santa[0][0] === 'You\'re on a list. Not the good one.');
process.exit(failed ? 1 : 0);
