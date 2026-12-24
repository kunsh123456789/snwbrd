// The shops in the village: the money, what is bought with it, the toy race, the gingerbread, the photo booth, and what the dealer's parts do. Run: node tests/shops.test.js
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
const { SHOPS, GOODS, SNACKS, COUNTERS, HIRED, soldAt } = await import('../src/shop/goods.js');
const { WOOLLENS, TABS, anyLook, tidyLook } = await import('../src/wardrobe/styles.js');
const { TALK, SOLD_WITH, BOUGHT, COOKIE, WELCOME } = await import('../src/resort/people/lines.js');
const { EGGS, Eggs } = await import('../src/wardrobe/eggs.js');
const { RUNS } = await import('../src/resort/runs.js');
const { CAST } = await import('../src/resort/people/cast.js');
const { PLANS } = await import('../src/resort/rooms/plans.js');
const { CROWD } = await import('../src/resort/people/crowd.js');
const { Race, TRACK, KINDS, PAY, SWEET } = await import('../src/shop/race.js');
const { rate, tidyCookie, EYES, MOUTH, HEAD, BUN, TIPS, TALL, coatHalf, hairline } = await import('../src/shop/cookie.js');
const { Snaps, crop, HUNG, GOOD } = await import('../src/shop/Snaps.js');
const SAY = await import('../src/lab/lines.js');

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const disk = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

// ------------------------------------------------------------ what there is
const of = (kind) => GOODS.filter((g) => g.kind === kind).map((g) => g.id).sort().join();
check('everything for sale is something: a snack, a thing in the closet, or a part', of('snack') === Object.keys(SNACKS).sort().join() && of('wear') === [...WOOLLENS].sort().join() && of('toy') === Object.keys(KINDS).map((k) => `toy.${k}`).sort().join() && of('bake') === 'lily' && of('part') === [...SOLD].sort().join() && [...SOLD].every((id) => PARTS[id] && DRAWERS.some((d) => d.id === PARTS[id].drawer)));
check('the closet knows the woollens by those names', [...WOOLLENS].every((w) => { const [key, id] = w.split('.'), r = TABS.flatMap((t) => t.rows).find((q) => q.key === key), o = r.options.find((q) => q[0] === id); return o && o[1] === GOODS.find((g) => g.id === w).name; }));
check('names, prices and words agree with the lab', GOODS.filter((g) => g.kind === 'part').every((g) => g.name === PARTS[g.id].name) && GOODS.every((g) => g.price > 0 && g.about));
check('the used parts lie after all the others, so old boards stay as they were', ALL.slice(-4).every((id) => SOLD.has(id)) && !ALL.slice(0, -4).some((id) => SOLD.has(id)));
check('every shop has somebody in it', Object.keys(SHOPS).every((id) => id === 'photo' || CROWD.some((p) => p.spot === id) || Object.values(COUNTERS).some((c) => c.shop === id && CAST.some((p) => p.id === c.who) && WELCOME[id].length)));
check('the counters indoors are inside their rooms, and she can get to them', Object.entries(COUNTERS).every(([door, { at: [x, z], clerk: c }]) => { const r = PLANS[door]; return r && Math.abs(x) < r.w / 2 - 0.4 && Math.abs(z) < r.d / 2 - 0.4 && Math.abs(c.x) < r.w / 2 && Math.hypot(c.x - x, c.z - z) < 2.2; }));
check('every outfit in the shop is one of the costumes, by the same name, and the other way about', of('outfit') === Object.values(EGGS).filter((e) => e.sold).map((e) => e.sold).sort().join() && Object.entries(EGGS).every(([id, e]) => !e.sold || (e.sold === `costume.${id}` && GOODS.find((g) => g.id === e.sold).name === e.name)) && soldAt('costume.neon') === 'Sold at the sport shop' && soldAt('hat.pig') === 'Sold at Woollens');
check('every board on hire does something', of('hire') === Object.keys(HIRED).sort().join() && GOODS.every((g) => g.kind !== 'hire' || g.name === HIRED[g.id].name));
{ // outfits for what is done out there
  const s = new Save(disk()), d = new Deeds(s), kept = new Set(), e = new Eggs({ has: (id) => kept.has(id), give: (id) => kept.add(id) }), got = []; d.goals = Object.values(EGGS).filter((o) => o.deed).map((o) => o.deed); d.after = () => got.push(...e.earned((w) => d.count(w)));
  for (let i = 0; i < 14; i++) d.did('falls'); check('fourteen falls are not enough', !got.length); d.did('falls'); d.did('falls'); check('fifteen are, once', got.join() === 'harley'); d.did('far', 2900, true); check('nearly out where the yeti lives', got.length === 1); d.did('far', 3001, true); check('and there it is, in the middle of the ride', got[1] === 'yeti');
  s.note({ runs: Object.fromEntries(RUNS.slice(1).map((r) => [r.id, { points: 1 }])) }); d.check(); check('all runs but one', !kept.has('champion')); s.note({ runs: Object.fromEntries(RUNS.map((r) => [r.id, { points: 1 }])) }); d.check(); check('every run on the map makes a champion', kept.has('champion') && EGGS.champion.deed[1] === RUNS.length, `${RUNS.length}`);
}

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
  { const t = new Save(disk()), q = new Purse(t); q.earn(100000); check('a board is hired for one run, one at a time, and goes back', q.buy('hire.race') && q.hired === 'hire.race' && q.why('hire.park') === 'out' && !q.buy('hire.park') && q.left === 95000 && !q.has('hire.race')); q.digest(); check('and can be hired again', !q.hired && q.buy('hire.race') && q.left === 90000); check('an outfit is bought once', q.buy('costume.neon') && q.why('costume.neon') === 'have'); }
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

// ------------------------------------------------------------ hired boards, on the hill
{
  const go = (id, o = {}, mode = null) => { r.hired = HIRED[id] ?? null; const m = H.map.setMode; if (mode) H.map.setMode = () => m.call(H.map, mode); const out = ride(null, null, { long: 6, ...o }); H.map.setMode = m; r.hired = null; return out; };
  const none = go(null), race = go('hire.race'), up = go(null, { keys: hop }), park = go('hire.park', { keys: hop }), low = go('hire.race', { keys: hop }); check('the racing board is faster', race.d > none.d + 4 && race.v > none.v + 1, `${none.v.toFixed(1)} to ${race.v.toFixed(1)} m/s, ${(race.d - none.d).toFixed(1)} m further`); check('the park board jumps higher, the racing board hardly', park.high > up.high * 1.12 && low.high < up.high, `${low.high.toFixed(2)}, ${up.high.toFixed(2)}, ${park.high.toFixed(2)} s in the air`);
  const deep = go(null, {}, 'powder'), float = go('hire.powder', {}, 'powder'); check('the powder board floats', float.d > deep.d + 2, `${(float.d - deep.d).toFixed(1)} m further`); check('nobody falls over for it', [race, park, float, low].every((a) => !a.bad && a.v < 60));
}

// ------------------------------------------------------------ the toys
{
  let s = 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, folk = () => [{ x: 0.4, z: 120 }, { x: -1.2, z: 140 }];
  const race = (kind, how, people) => { const r = new Race(kind, { random: rnd, people }), me = r.me, news = {}; r.on = (w) => { news[w] = (news[w] ?? 0) + 1; }; let t = 0, bad = 0; while (r.phase !== 'over' && (t += 1 / 60) < 120) { if (r.phase === 'wind') r.update(1 / 60, { hold: r.gauge < (how === 'idle' ? 0.5 : 0.9) }); else { const k = me.skill; me.skill = 1; const steer = how === 'good' ? r.mind(me, people?.() ?? []) : 0; me.skill = k; r.update(1 / 60, { steer, hold: how !== 'never' && me.spring <= 0.02 || (me.wind && me.spring < 0.5) }); } if (r.toys.some((o) => !Number.isFinite(o.x + o.z + o.v + o.spring + o.spin) || Math.abs(o.x) > TRACK.half + 0.5)) bad++; } return { place: r.place, t, bad, news, r }; };
  for (const kind in KINDS) { const good = Array.from({ length: 25 }, () => race(kind, 'good', folk)), idle = Array.from({ length: 25 }, () => race(kind, 'idle', folk)), won = good.filter((g) => g.place === 1).length, lazy = idle.filter((g) => g.place === 1).length; check(`${kind}: whoever steers and takes the keys wins mostly, whoever does not hardly ever`, won >= 15 && lazy <= 3 && [...good, ...idle].every((g) => g.t < 119 && !g.bad), `${won} and ${lazy} of 25, ${good[0].t.toFixed(0)} s`); }
  const r = new Race('pig', { random: rnd }); for (let i = 0; i < 400 && !r.slips; i++) r.update(1 / 60, { hold: true }); check('wound too far the spring slips, and nothing has started', r.slips === 1 && r.phase === 'wind' && r.gauge === 0); r.update(1 / 60, {}); check('letting go of nothing starts nothing', r.phase === 'wind');
  for (let i = 0; i < 400 && (r.gauge < SWEET[0] + 0.02); i++) r.update(1 / 60, { hold: true }); r.update(1 / 60, {}); check('let go in the bright part it is off at once', r.phase === 'go' && r.me.spring === 1 && r.me.v > KINDS.pig.top * 0.7);
  r.me.spring = 0; r.lumps = []; r.keys = []; for (let i = 0; i < 400; i++) r.update(1 / 60, {}); const z = r.me.z; for (let i = 0; i < 60; i++) r.update(1 / 60, {}); check('run down it stands, until it is wound again', r.me.z === z && r.me.v === 0); for (let i = 0; i < 90; i++) r.update(1 / 60, { hold: true }); for (let i = 0; i < 60; i++) r.update(1 / 60, {}); check('and then it goes on', r.me.z > z + 1);
  check('first pays most', PAY.length === 4 && PAY.every((p, i) => !i || p < PAY[i - 1]) && SHOPS.toys.about.includes(PAY[0].toLocaleString('en')));
  const p = new Purse(new Save(disk())); p.earn(60000); check('a toy is bought once, a gingerbread Lily every time', p.buy('toy.pig') && p.why('toy.pig') === 'have' && p.buy('lily') && p.buy('lily') && p.why('lily') === null && !p.has('lily') && p.left === 60000 - 8000 - 3000); check('a print is paid for', p.pay(3000) && p.left === 46000 && !p.pay(99999) && p.left === 46000);
  check('the sledge is hers to pick, and no surprise look picks it', tidyLook({ ride: 'sledge' }).ride === 'sledge' && tidyLook({}).ride === 'board' && Array.from({ length: 50 }, () => anyLook(Math.random, () => true)).every((l) => l.ride === 'board'));
}

// ------------------------------------------------------------ gingerbread
{
  const m = (v) => Math.round(v * 1000), fill = (c, tip, test) => { const out = [], r = TIPS[tip]; for (let y = r; y < TALL; y += r * 1.7) { let run = null; for (let x = 0; x <= 1; x += 0.01) if ([[-r, 0], [r, 0], [0, -r], [0, r]].every(([a, b]) => test(x + a * 0.8, y + b * 0.8))) (run ??= [c, tip]).push(m(x), m(y)); else if (run) { out.push(run); run = null; } if (run) out.push(run); } return out; };
  const eyes = EYES.map(([x, y]) => [2, 1, m(x), m(y)]), smile = [3, 0, ...MOUTH.flatMap((p) => p.map(m))], hair = fill(2, 1, (x, y) => Math.hypot(x - BUN[0], y - BUN[1]) < BUN[2] || (Math.hypot(x - HEAD[0], y - HEAD[1]) < HEAD[2] && y < hairline(x))), coat = fill(3, 2, (x, y) => y > 0.51 && y < 0.95 && Math.abs(x - 0.5) < coatHalf(y)), buttons = [[0, 500, 620], [0, 500, 720], [0, 500, 820]];
  const best = rate([...eyes, smile, ...hair, ...coat], buttons), none = rate([], []), face = rate([...eyes, smile], []), blob = rate(fill(3, 2, () => true), []), frown = rate([...eyes, [3, 0, ...MOUTH.flatMap(([x, y]) => [m(x), m(0.86 - y)])]], []), spill = rate([...eyes, smile, ...hair, ...coat, ...fill(1, 2, (x, y) => x < 0.14)], buttons);
  check('a careful gingerbread Lily gets nine or ten, a bare one nothing', best.score >= 9 && none.score === 0, `${best.score}, ${none.score}`); check('a face alone is half of it', face.score >= 4 && face.score <= 6 && face.rows.hair === 0, `${face.score}`); check('icing all over is no outfit', blob.score <= 3, `${blob.score}`); check('she likes a smile better than a frown', frown.rows.smile < face.rows.smile - 0.4); check('icing on the tray costs her', spill.rows.tidy < best.rows.tidy);
  const c = { score: 9, strokes: [smile, [9, 1, 2, 3], [1, 1, 'x', 2]], sweets: [[0, 1, 2], [7, 1, 2]] }, t = tidyCookie(c); check('one from the save is looked through first', t.strokes.length === 1 && t.sweets.length === 1 && tidyCookie(null) === null && tidyCookie({ strokes: 3 }) === null);
  const s = new Save(disk()); s.note({ cookie: { score: 9, strokes: [smile], sweets: [] } }); check('and stays in it, also with another device', merge({ at: 1, progress: {} }, { at: 2, progress: s.progress }).progress.cookie.score === 9);
}

// ------------------------------------------------------------ the photo booth
{
  const store = disk(), IMG = (n) => `data:image/webp;base64,AAAA${n}`; let shot = 0; const take = (s, name, points) => { s.ask(name, 300); s.want = null; s.wait = name; s.develop = () => IMG(++shot); return s.landed(points); }, s = new Snaps({ store });
  check('only a good landing is worth a picture', !take(s, 'Indy', GOOD - 1) && take(s, 'Indy', 2000) && s.roll.length === 1); s.ask('Method', 350); s.want = null; s.wait = 'Method'; s.drop(); check('and never a fall', !s.landed(9000) && s.roll.length === 1);
  check('of the same trick the better one', !take(s, 'Indy', 1500) && take(s, 'Indy', 3000) && s.roll.length === 1 && s.roll[0].points === 3000); for (let i = 0; i < 9; i++) take(s, `Trick ${i}`, 1000 + i * 500); check('six on the roll, the best ones, best first', s.roll.length === 6 && s.roll.every((p, i, l) => !i || p.points <= l[i - 1].points) && s.roll[0].points === 5000);
  s.roll.forEach((p) => s.hang(p)); check('four on the wall, and a fifth goes where the weakest was', s.prints.length === HUNG && s.prints.every((p) => p.img) && s.has(s.roll.at(-1))); s.take(s.roll.at(-1)); check('taken down it is gone', !s.has(s.roll.at(-1)) && s.prints.filter((p) => p.img).length === HUNG - 1);
  const again = new Snaps({ store }); check('they are there the next time', again.roll.length === 6 && again.prints.filter((p) => p?.img).length === HUNG - 1); store.setItem('snwbrd-print-0', JSON.stringify({ name: 'x', points: 1, img: 'https://example.com/a.png' })); check('nothing but pictures of its own', new Snaps({ store }).prints[0] === null);
  const box = crop(1280, 800, [0.95, 0.5], 0.3); check('the picture stays inside the picture', box[0] >= 0 && box[0] + box[2] <= 1280.01 && box[1] >= 0 && box[1] + box[3] <= 800.01 && Math.abs(box[2] / box[3] - 1.5) < 1e-6);
  const cloud = new Map([['print-0', { name: 'Far', points: 9, img: IMG('far'), at: 9e15 }]]), q = new Snaps({ store: disk(), open: Promise.resolve({ read: async (k) => cloud.get(k) ?? null, write: async (k, d) => cloud.set(k, d) }) }); await q.join(); check('what hangs there on another device hangs here', q.prints[0]?.name === 'Far'); q.clear(); await 0; await 0; check('begin again and it is all gone', !q.roll.length && !q.prints.some((p) => p?.img));
}

// ------------------------------------------------------------ the words
check('her new lines are there', ['rocket', 'chute', 'balloon', 'wing', 'magnet', 'bell', 'heater', 'plough'].every((id) => Array.isArray(SAY.ON_SNAP[id])) && SAY.ON_SNAP.balloon[0] === 'Aw. You made a self-portrait.');
check('and the four in the village', ['guard', 'watchman', 'chestnut', 'santa'].every((id) => TALK[id]?.length === 1) && TALK.santa[0][0] === 'You\'re on a list. Not the good one.');
check('what the sellers and Lily say about it', TALK.dealer.length === 2 && TALK.wool[0][0] === 'All hand-knitted. Mostly by my husband. He\'s not allowed out.' && SOLD_WITH.party === 'Point it away from your face. Either end.' && SOLD_WITH['hat.pig'] && BOUGHT.bags[2][0][2] === 'You' && SAY.ON_SNAP.rusty[0].endsWith('I\'ll call it Piggy.') && /fart cushion/.test(SAY.ON_SNAP.whoopee[0]));
check('and about the toys, the sledge, the cookie and the pictures', TALK.toymaker.length === 2 && TALK.ginger.length === 2 && ['won', 'last', 'sledge', 'ate', 'print'].every((k) => BOUGHT[k]?.length) && BOUGHT.print[1][0][2] === 'You' && [0, 4, 5, 8, 9, 10].map((n) => COOKIE.findIndex(([m]) => n >= m)).join() === '2,2,1,1,0,0');
process.exit(failed ? 1 : 0);
