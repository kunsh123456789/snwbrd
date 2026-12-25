// Building up the village: what it costs, how it is ordered and opened, that all of it fits in, holds, and goes away again. Run: node tests/build.test.js
import { registerHooks } from 'node:module';
import * as THREE from 'three';
registerHooks({ load: (url, ctx, next) => (/\.(css|glb|png|jpg|woff2|webp|mp3)(\?.*)?$/.test(url) ? { format: 'module', source: 'export default ""', shortCircuit: true } : next(url, ctx)) });
const pen = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 100 }) : /^create.*Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => pen, width: 1, height: 1 }) };
const { Village } = await import('../src/resort/Village.js');
const { Stroll, Paths } = await import('../src/resort/people/Stroll.js');
const { Talk } = await import('../src/resort/people/Talk.js');
const { placesIn } = await import('../src/resort/people/People.js');
const { CAST } = await import('../src/resort/people/cast.js');
const { TALK, CHILDREN } = await import('../src/resort/people/lines.js');
const { Dodge } = await import('../src/resort/Dodge.js');
const { RoofRide } = await import('../src/resort/RoofRide.js');
const { Yard } = await import('../src/resort/Yard.js');
const { pushOut } = await import('../src/resort/walls.js');
const { TERRACE, RIDE_Y } = await import('../src/resort/runs.js');
const { land, SLIDE, slideAt, RAMPS } = await import('../src/resort/land.js');
const { initPhysics, PhysicsWorld } = await import('../src/physics/PhysicsWorld.js');
const { Rider } = await import('../src/sim/Rider.js');
const { Park } = await import('../src/sim/Park.js');
const { Save } = await import('../src/core/Save.js');
const { merge } = await import('../src/core/merge.js');
const { Purse } = await import('../src/shop/Purse.js');
const { good } = await import('../src/shop/goods.js');
const { Town, BOARD } = await import('../src/resort/build/Town.js');
const { RAILS, KICKERS, AIM, STRINGS, BOARDING } = await import('../src/resort/build/works.js');
const P = await import('../src/resort/build/plans.js');
const { PLANS, plan, ribbonAt, STEPS, stepOf, WISHES, NEWS, CHILD, MOVED, GIFT, STYLES, offers, BOARDS } = P;

let failed = 0;
const T0 = Date.now(), check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}${process.argv[2] ? ` [${((Date.now() - T0) / 1000).toFixed(0)}s]` : ''}`); if (!ok) failed++; };
const disk = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
await initPhysics();
/** The village with everything about it, but nobody to look at it. */
const start = (town = null, points = 1e6) => {
  const physics = new PhysicsWorld(), village = new Village(new THREE.Scene()), up = (w) => ({ ...w, z: w.z + TERRACE.z, top: TERRACE.y + w.y + (w.h ?? 3) }), open = { boxes: village.walls.boxes.map(up), circles: village.walls.circles.map(up), limits: village.walls.limits }, yard = new Yard(physics, open, village.roofs), rider = new Rider(physics);
  const stroll = new Stroll(CAST, village.walls, placesIn(village), [0, 245]); Object.assign(stroll, { spots: village.cosy.spots, seats: village.cosy.seats, rink: village.cosy.rink }); stroll.settleAll();
  const walker = { position: new THREE.Vector3(0, TERRACE.y, TERRACE.z + 40), velocity: new THREE.Vector3(), place(x, y, z) { this.position.set(x, y, z); }, model: null }, resort = { village, yard, open, spots: [], fireside: { places: [] }, active: true, walker, people: { stroll, life: { dogs: [] }, talk: new Talk(stroll, () => {}) }, climb(a) { this.aboard = a; } };
  const save = new Save(disk()); save.note({ earned: points, spent: 0, ...(town && { town }) }); const purse = new Purse(save), said = [], loud = [], rides = [], dodge = new Dodge(village.walls, []);
  const t = new Town({ resort, save, purse, dodge, lamps: false, point: Park.prototype.point, say: (l) => said.push(l), shout: (w) => loud.push(w), openShop: () => {}, ride: (o) => rides.push(o) }); t.look();
  return { physics, village, yard, open, rider, stroll, resort, save, purse, town: t, said, loud, rides, dodge, walls: village.walls };
};
const all = PLANS.map((p) => p.id), EVERYTHING = { built: all };

{ // the plans themselves
  const costs = { lights: 5000, rails: 12000, kennel: 15000, market: 20000, stage: 22000, spring: 25000, slide: 30000, tower: 40000, train: 45000, cannon: 50000, statue: 60000, palace: 100000 };
  check('twelve things to build, at the prices that were agreed', PLANS.length === 12 && PLANS.every((p) => costs[p.id] === p.price), `${PLANS.reduce((n, p) => n + p.price, 0)} points in all`);
  const people = new Set(CAST.map((p) => p.id)); check('everybody who wishes for something is somebody, and wishes for something there is', Object.entries(WISHES).every(([id, [b, text]]) => people.has(id) && plan(b) && text.length > 10), `${Object.keys(WISHES).length} wishes`);
  check('there is talk about all of it, for the grown-ups and for the little ones', PLANS.every((p) => NEWS[p.id]?.length && p.bought.length && p.open.length) && Object.keys(CHILD).every((id) => plan(id)));
  const words = JSON.stringify([CHILD, CHILDREN.map((id) => WISHES[id])]); check('nothing in the children\'s lines that is not for children', !/sexy|hot\b|kiss|naked|bikini|flirt|bed\b|undress|strip|butt\b|wet\b/i.test(words)); check('and no news of the spring for them', !CHILD.spring);
  check('the village has four steps to go up', STEPS.length === 4 && stepOf(0) === 0 && stepOf(12) === 3 && [...Array(12)].every((_, n) => stepOf(n + 1) >= stepOf(n)));
  let odd = 0; for (let d = 0; d < 400; d++) { const o = offers(d, () => false); if (new Set(o.map((g) => g.id)).size !== o.length || o.some((g) => !(g.price > 0) || !(g.price < good(g.id).price))) odd++; } check('the market always has things that exist, for less', !odd && JSON.stringify(offers(1, () => false)) !== JSON.stringify(offers(2, () => false)));
}
{ // from the order to the ribbon
  const w = start(null, 6000), t = w.town; check('at first there is a board and nothing else', t.sites.all.size === 1 && t.step === 0 && w.resort.spots.length === 1);
  check('what costs too much is not built', t.why('tower') === 'short' && !t.order('tower') && w.purse.left === 6000); check('the last one waits for the rest', t.why('palace') === 'last');
  t.order('lights'); check('ordered and paid for', w.purse.left === 1000 && t.work.id === 'lights' && t.why('lights') === 'work' && t.sites.has('work:lights')); check('one thing at a time', t.why('rails') === 'busy');
  t.open(); check('no ribbon before it is done', !t.has('lights')); t.rode(); check('one run, and it is done', t.work.ready === 1 && t.sites.has('ready:lights') && !t.sites.has('work:lights') && t.rode() === null);
  const spot = w.resort.spots.find((s) => s.text === 'Cut the ribbon'); spot.go(); check('the ribbon is cut and it stands', t.has('lights') && !t.work && t.sites.has('lights') && !t.sites.has('ready:lights') && w.loud.includes(plan('lights').name));
  w.save.note({ town: null }); t.look(); check('starting over clears it away', t.sites.all.size === 1);
}
{ // the box over the board
  const w = start(null, 30000), t = w.town; t.take(PLANS[0].kind ? PLANS[0] : { ...PLANS[0], kind: 'plan' }); const g = (id) => BOARDS.plans.goods.find((x) => x.id === id), s = (id) => BOARDS.style.goods.find((x) => x.id === id);
  check('the board lists all twelve, and the styles', PLANS.every((p) => g(p.id)?.kind === 'plan') && Object.keys(STYLES).every((k) => s(k)?.kind === 'style')); check('a line says how it stands', t.tag(g('lights')) === 'Being built' && t.tag(g('tower')) === '40,000', t.tag(g('tower')));
  t.take(s('flags')); check('a style is changed by picking it', t.pick('flags') === 1); check('and the ones for things that are not there yet are not', /first/.test(t.take(s('pose'))) && t.pick('pose') === 0);
}
{ // everything at once
  const fresh = start(), w = start({ ...EVERYTHING }), t = w.town, n0 = fresh.walls.boxes.length + fresh.walls.circles.length, n1 = w.walls.boxes.length + w.walls.circles.length;
  check('all of it stands together', all.every((id) => t.sites.has(id)) && t.step === 3, `${n1 - n0} walls more`);
  const mine = [...w.walls.boxes, ...w.walls.circles].filter((q) => q.site && !q.moving), old = [...fresh.walls.boxes, ...fresh.walls.circles].filter((q) => !q.site), bad = [], over = (a, b) => { // two walls in one another
    const pts = a.r ? [[a.x, a.z]] : [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => { const c = Math.cos(a.rot ?? 0), s = Math.sin(a.rot ?? 0), u = i * a.hw, v = j * a.hd; return [a.x + u * c + v * s, a.z - u * s + v * c]; })), r = a.r ?? 0.02; return pts.some(([x, z]) => { const p = { x, z }; pushOut(p, { boxes: b.r ? [] : [b], circles: b.r ? [b] : [], limits: { x: [-999, 999], z: [-999, 999] } }, r); return Math.hypot(p.x - x, p.z - z) > 0.02; }); };
  for (const a of mine) { for (const b of old) if (Math.hypot(a.x - b.x, a.z - b.z) < 30 && (over(a, b) || over(b, a))) bad.push(`${[...t.sites.all].find(([, s]) => s === a.site)[0]} at ${a.x.toFixed(1)}, ${a.z.toFixed(1)} in ${JSON.stringify(b, (k, v) => (typeof v === 'object' && k ? undefined : typeof v === 'number' ? +v.toFixed(1) : v))}`); for (const b of mine) if (a.site !== b.site && Math.hypot(a.x - b.x, a.z - b.z) < 20 && over(a, b)) bad.push(`${[a, b].map((q) => [...t.sites.all].find(([, s]) => s === q.site)[0]).join(' in ')}`); }
  check('nothing stands in anything else', !bad.length, [...new Set(bad)].join('; '));
  const R = 0.34, C = 0.25, cell = (i, j) => i * 10000 + j, near = new Map(), put = (q, r) => { for (let i = Math.floor((q.x - r) / 8); i <= (q.x + r) / 8; i++) for (let j = Math.floor((q.z - r) / 8); j <= (q.z + r) / 8; j++) { const k = cell(i, j); if (!near.has(k)) near.set(k, { boxes: [], circles: [], limits: w.walls.limits }); near.get(k)[q.r ? 'circles' : 'boxes'].push(q); } };
  for (const b of w.walls.boxes) if (!b.moving) put(b, Math.hypot(b.hw, b.hd) + 1); for (const c of w.walls.circles) put(c, c.r + 1); const blocked = (x, z) => { const p = { x, z }; pushOut(p, near.get(cell(Math.floor(x / 8), Math.floor(z / 8))) ?? { boxes: [], circles: [], limits: w.walls.limits }, R); return Math.hypot(p.x - x, p.z - z) > 1e-6; };
  const seen = new Set([cell(0, 1016)]), todo = [[0, 1016]]; while (todo.length) { const [i, j] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = i + a, q = j + b, k = cell(p, q); if (!seen.has(k) && !blocked(p * C, q * C)) { seen.add(k); todo.push([p, q]); } } }
  const reach = (x, z, r) => { for (let i = Math.floor((x - r) / C); i <= (x + r) / C; i++) for (let j = Math.floor((z - r) / C); j <= (z + r) / C; j++) if (seen.has(cell(i, j)) && Math.hypot(i * C - x, j * C - z) < r) return true; return false; };
  t.sites.update(0.05, 0.05); const far = w.resort.spots.filter((s) => !reach(s.at.x, s.at.z - TERRACE.z, 1)); check('she can walk to everything there is to do', !far.length, `${w.resort.spots.length} spots${far.map((s) => `; ${s.text} ${s.at.x.toFixed(0)}, ${(s.at.z - TERRACE.z).toFixed(0)}`).join('')}`);
  const doors = w.village.doors.filter((d) => !reach(d.x, d.z, 0.9)); check('and still to every door', !doors.length, doors.map((d) => d.id ?? `${d.x}, ${d.z}`).join('; '));
  const seats = w.resort.fireside.places.filter((s) => !reach(s.by.x, s.by.z - TERRACE.z, 0.5)); check('and to every seat', w.resort.fireside.places.length === 4 && !seats.length, `${seats.length}`);
  const lost = Object.entries(w.stroll.places).filter(([, p]) => !reach(p.x, p.z, p.r + 0.6)); check('and so can everybody else', !lost.length, lost.map(([n]) => n).join());
  { let worst = 0, no = 0, from = ''; for (const p of w.stroll.people.filter((q) => q.z > -9000)) for (const k in w.stroll.places) { const g = w.stroll.stand(k), a = performance.now(), l = w.stroll.paths.find(p, g); const d = performance.now() - a; if (d > worst) { worst = d; from = `${p.who.id} to ${k}`; } if (!l.length) no++; } check('anybody finds the way to anywhere, and soon', !no && worst < 400, `${worst.toFixed(0)} ms at most, ${from}`); }
  const kids = w.stroll.people.filter((p) => CHILDREN.includes(p.who.id) && p.who.haunts?.includes('spring')); check('no children at the hot spring', !kids.length && w.stroll.people.some((p) => p.who.haunts?.includes('spring')));

  let deep = 0, stuck = 0; const time = Date.now(); for (let i = 0; i < 900; i++) { t.update(0.1); w.stroll.update(0.1, null); } const ms = (Date.now() - time) / 900;
  for (const p of w.stroll.people) { if (p.spot || p.sit || p.z < -9000 || !p.who.haunts || p.who.spot) continue; const q = { x: p.x, z: p.z }; pushOut(q, { ...w.walls, boxes: w.walls.boxes.filter((b) => !b.moving) }, 0.2); if (Math.hypot(q.x - p.x, q.z - p.z) > 0.25) { deep++; if (process.argv[2]) console.log(p.who.id, p.at, p.x.toFixed(1), p.z.toFixed(1), (q.x - p.x).toFixed(2), (q.z - p.z).toFixed(2)); } if (!(Math.abs(p.x) < 200)) stuck++; } check('a minute and a half of it all going on, and nobody ends up in a wall', !deep && !stuck, `${deep}, ${ms.toFixed(1)} ms a step`);
  const at = t.sites.all.get('train').train.cars; let off = 0; w.physics.world.step(); for (const c of at) { const b = c.body.translation(); off = Math.max(off, Math.hypot(b.x - c.w.x, b.z - TERRACE.z - c.w.z)); if (process.argv[2]) console.log('car', b, c.w.x, c.w.z); } check('what is solid about the train goes with it', off < 0.01);
  check('six people have moved in', Object.keys(MOVED).every((id) => w.stroll.people.find((p) => p.who.id === id)?.z > -9000));
  let hits = 0, turns = new Set(); { const tr = t.sites.all.get('train').train; for (let i = 0; i < 4 * 150; i++) { t.sites.update(0.25, i * 0.25); for (const c of tr.cars) { turns.add(Math.round(c.w.rot)); for (const b of [...old, ...mine.filter((m) => m.site !== c.w.site)]) if (Math.hypot(b.x - c.w.x, b.z - c.w.z) < 12 && (over(b, c.w) || over(c.w, b))) { hits++; if (hits < 4) console.log('      train at', c.w.x.toFixed(1), c.w.z.toFixed(1), 'in', b.x.toFixed(1), b.z.toFixed(1)); } } } } check('the train gets all the way round without touching anything', !hits && turns.size >= 6, `${hits}`);

  // riding it
  const g = w.physics, on = () => { g.slope = w.yard.slope; g.bumps = w.yard.bumps; g.snow = w.yard.map; g.park = t.park; }; on(); const up = new THREE.Vector3(0, 1, 0), inp = w.rider.input, st = w.rider.state, roofs = new RoofRide(w.village.roofs, []);
  const go = (x, z, h, v, long, keys = () => {}) => { roofs.reset(); w.rider.grind.reset?.(); w.rider.setOff(new THREE.Vector3(x, RIDE_Y + 0.12 + land(x, z), z + TERRACE.z), h, up, v, 0); const out = { rails: new Set(), high: -9 }; for (let i = 0; i < long / g.dt; i++) { Object.assign(inp, { steer: 0, jump: false, brake: false, tuck: true }); const p = st.position, q = { x: p.x, y: p.y - TERRACE.y, z: p.z - TERRACE.z }; keys(q, i * g.dt); { const r = roofs.step(g.dt, q, st.velocity, st.grounded); if (r.v) w.rider.body.setLinvel({ x: r.v.x, y: r.v.y ?? st.velocity.y, z: r.v.z }, true); w.yard.terrain.on = r.roof; } g.step(); w.rider.updateState(); const rail = w.rider.grind.on; if (rail) out.rails.add(rail.line); out.high = Math.max(out.high, st.position.y - TERRACE.y); if (keys.stop?.(st)) break; } return out; };
  try { const r = go(6, 56, 0, 13, 9); check('the rails down the street catch her, one after the other', r.rails.size >= 2, `${r.rails.size} in one ride, ${(st.position.z - TERRACE.z).toFixed(0)} m down`); } catch (e) { check('the rails down the street catch her', false, e.stack.slice(0, 300)); }
  { const L = SLIDE.line; check('the slide is there', SLIDE.on && Math.abs(slideAt(L[5][0], L[5][1])[1]) < 0.5); w.resort.active = false; w.resort.riderAt = () => ({ x: st.position.x, y: st.position.y - TERRACE.y, z: st.position.z - TERRACE.z });
    const h = Math.atan2(L[4][0] - L[1][0], L[4][1] - L[1][1]); let worst = 0; go(L[1][0], L[1][1], h, 7, 14, Object.assign((q) => { inp.tuck = false; const a = slideAt(q.x, q.z); if (a && a[0] < SLIDE.long - 3) worst = Math.max(worst, Math.abs(a[1])); const to = L.find((p) => p[2] > (a?.[0] ?? 0) + 4.5) ?? L.at(-1), want = Math.atan2(to[0] - q.x, to[1] - q.z), now = Math.atan2(st.velocity.x, st.velocity.z), d = Math.atan2(Math.sin(want - now), Math.cos(want - now)); inp.steer = Math.max(-1, Math.min(1, -d * 2.5)); t.timing(g.dt, slideAt); })); check('she gets down it, against the clock', t.state.best > 3 && t.state.best < 13, `${t.state.best} s, up to ${worst.toFixed(1)} m to the side`); }
  const throwIt = (id, text) => { w.rides.length = 0; const s = w.resort.spots.find((q) => q.text === text) ?? w.village.roofs.find((r) => r.offer?.text === text)?.offer; s.go(); return w.rides[0]; };
  const fling = (o, long, stop) => { roofs.reset(); if (o.fly) roofs.fly = { ...o.fly }; w.rider.setOff(o.position, o.heading, up, 0, 0); w.rider.body.setLinvel({ x: o.v[0], y: o.v[1], z: o.v[2] }, true); w.rider.updateState(); let t0 = 0, down = null, high = -99; for (let i = 0; i < long / g.dt; i++) { Object.assign(inp, { steer: 0, jump: false, brake: false, tuck: false }); const p = st.position, q = { x: p.x, y: p.y - TERRACE.y, z: p.z - TERRACE.z }; { const r = roofs.step(g.dt, q, st.velocity, st.grounded); if (r.v) w.rider.body.setLinvel({ x: r.v.x, y: r.v.y ?? st.velocity.y, z: r.v.z }, true); w.yard.terrain.on = r.roof; } g.step(); w.rider.updateState(); high = Math.max(high, q.y); if (i > 30 && st.grounded && !down) { down = { x: q.x, z: q.z, t: i * g.dt }; } } return { down, high, up: st.up.y }; };
  { const o = throwIt('cannon', 'Climb into the cannon'), r = fling(o, 8); check('the cannon puts her down in the street', r.down && Math.hypot(r.down.x - AIM.x, r.down.z - AIM.z) < 6 && r.high > 24, r.down ? `${r.down.x.toFixed(1)}, ${r.down.z.toFixed(1)} after ${r.down.t.toFixed(1)} s, ${r.high.toFixed(0)} m up` : 'never came down'); }
  { const o = throwIt('tower', 'Jump off onto your board'), r = fling(o, 5); check('and off the tower she lands clear of the houses', r.down && land(r.down.x, r.down.z) < 1.5 && r.up > 0.5, r.down ? `${r.down.x.toFixed(1)}, ${r.down.z.toFixed(1)}` : 'never came down'); }

  w.save.note({ town: null }); t.look(); check('and all of it goes away again', w.walls.boxes.length + w.walls.circles.length === fresh.walls.boxes.length + fresh.walls.circles.length && w.open.boxes.length === fresh.open.boxes.length && w.resort.spots.length === 1 && !w.resort.fireside.places.length && !t.park.lines.length && w.village.roofs.length === fresh.village.roofs.length && !SLIDE.on && !RAMPS.some((r) => r.run === 5 && r.x === BOARDING.x), `${w.walls.boxes.length}/${fresh.walls.boxes.length} ${w.walls.circles.length}/${fresh.walls.circles.length} ${w.open.boxes.length}/${fresh.open.boxes.length} ${w.resort.spots.length} ${t.park.lines.length}`);
  check('the newcomers with it, and no dogs are left behind', Object.keys(MOVED).every((id) => w.stroll.people.find((p) => p.who.id === id).z < -9000) && !w.resort.people.life.dogs.length);
}
{ // each on its own as well
  const bad = [], w = start(); for (const id of all) try { w.save.note({ town: { built: [id] } }); w.town.look(); w.town.update(0.02); w.town.update(0.02); w.save.note({ town: { built: [], work: { id, ready: 0 } } }); w.town.look(); w.town.update(0.02); w.town.rode(); w.town.update(0.02); if (!w.resort.spots.some((s) => s.text === 'Cut the ribbon')) bad.push(id); } catch (e) { bad.push(`${id}: ${e.message}`); } check('every one of them stands alone, and behind its scaffold', !bad.length, bad.join('; '));
}
{ // talk, and gifts
  const w = start({ ...EVERYTHING }), t = w.town, who = Object.keys(WISHES)[0], p = w.stroll.people.find((q) => q.who.id === who), had = w.purse.left; const l = t.news(p); check('somebody whose wish came true gives something for it, once', l[0] === WISHES[who][1] && w.purse.left === had + GIFT && t.news(p)?.[0] !== WISHES[who][1]);
  const kid = w.stroll.people.find((q) => q.who.id === 'kid'); let bad = 0, some = 0; for (let i = 0; i < 300; i++) { const n = t.news(kid); if (!n) continue; some++; if (![...Object.values(CHILD).flat(), WISHES.kid?.[1]].includes(n[0])) bad++; } check('a child hears and says only what is for children', some > 20 && !bad);
  check('the newcomers have enough to say', Object.keys(MOVED).every((id) => TALK[id].length >= 2));
}
{ // on two machines
  const a = { at: 2, progress: { town: { built: ['lights', 'rails'], work: { id: 'kennel', ready: 0 }, style: { flags: 1 }, gifts: { kid: 1 }, best: 9, met: 1 } } }, b = { at: 1, progress: { town: { built: ['lights', 'kennel'], work: null, style: { roofs: 2 }, gifts: { baker: 1 }, best: 8, met: 0 } } }, m = merge(a, b).progress.town;
  check('what stands on either stands on both', m.built.sort().join() === 'kennel,lights,rails' && m.work === null && m.gifts.kid && m.gifts.baker && m.best === 8 && m.met === 1);
}
process.exit(failed ? 1 : 0);
