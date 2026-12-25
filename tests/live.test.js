// Life in the village: Lily's house, the bar, the observatory, the old mine, the festivals, the siren, the contest, the mayor over the ridge, friends and the paper. Run: node tests/live.test.js
import { registerHooks } from 'node:module';
import * as THREE from 'three';
registerHooks({ load: (url, ctx, next) => (/\.(css|glb|png|jpg|woff2|webp|mp3)(\?.*)?$/.test(url) ? { format: 'module', source: 'export default ""', shortCircuit: true } : next(url, ctx)) });
const pen = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 100 }) : /^create.*Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => pen, width: 1, height: 1 }) }; globalThis.navigator ??= {}; globalThis.window ??= { innerHeight: 800 };
const { Village } = await import('../src/resort/Village.js');
const { Resort } = await import('../src/resort/Resort.js');
const { Rooms } = await import('../src/resort/rooms/Rooms.js');
const { PLANS: ROOMS } = await import('../src/resort/rooms/plans.js');
const { Stroll } = await import('../src/resort/people/Stroll.js');
const { Talk } = await import('../src/resort/people/Talk.js');
const { People, placesIn } = await import('../src/resort/people/People.js');
const { CAST } = await import('../src/resort/people/cast.js');
const { CHILDREN } = await import('../src/resort/people/lines.js');
const { Dodge } = await import('../src/resort/Dodge.js');
const { Yard } = await import('../src/resort/Yard.js');
const { pushOut, inside } = await import('../src/resort/walls.js');
const { TERRACE } = await import('../src/resort/runs.js');
const { initPhysics, PhysicsWorld } = await import('../src/physics/PhysicsWorld.js');
const { Park } = await import('../src/sim/Park.js');
const { Save } = await import('../src/core/Save.js');
const { merge } = await import('../src/core/merge.js');
const { Purse } = await import('../src/shop/Purse.js');
const { SHOPS, SNACKS, FOUND } = await import('../src/shop/goods.js');
const { HIDDEN, TABS, anyLook } = await import('../src/wardrobe/styles.js');
const { DECKS } = await import('../src/wardrobe/deck.js');
const { Town } = await import('../src/resort/build/Town.js');
const { PLANS } = await import('../src/resort/build/plans.js');
const { Living, HEARTS } = await import('../src/resort/live/Living.js');
const { WAYS, FLOOR, BAR_ROOM } = await import('../src/resort/live/homes.js');
const { PLACES } = await import('../src/resort/live/sites.js');
const { SHAPES, cellsOf, rate, pack, GRID } = await import('../src/resort/live/shapes.js');
const { CRYSTALS, THINGS, reaches, railAt } = await import('../src/resort/live/ride.js');
const { SKY, inGlass } = await import('../src/resort/live/stars.js');
const W = await import('../src/resort/live/words.js'), { HOME, FRIENDS, LETTERS } = W;

let failed = 0; const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const disk = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; }, Z = TERRACE.z;
await initPhysics();
const start = ({ points = 1e6, town = null } = {}) => {
  const physics = new PhysicsWorld(), scene = new THREE.Scene(), village = new Village(scene), up = (w) => ({ ...w, z: w.z + Z, top: TERRACE.y + w.y + (w.h ?? 3) }), open = { boxes: village.walls.boxes.map(up), circles: village.walls.circles.map(up), limits: village.walls.limits }, yard = new Yard(physics, open, village.roofs);
  const stroll = new Stroll(CAST, village.walls, placesIn(village), [0, 245]); Object.assign(stroll, { spots: village.cosy.spots, seats: village.cosy.seats, rink: village.cosy.rink }); stroll.settleAll();
  const walker = { group: new THREE.Group(), position: new THREE.Vector3(0, TERRACE.y, Z + 40), velocity: new THREE.Vector3(), seatHeight: 0.8, seatForward: -0.1, heading: 0, place(x, y, z, h = 0) { this.position.set(x, y, z); this.heading = h; }, sit(on) { this.sitting = on; }, update() {} };
  const pressed = new Set(), input = { pressed, down: new Set(), has: (...k) => +k.some((q) => input.down.has(q)), consume: (k) => pressed.delete(k) }, rooms = new Rooms(); rooms.look = () => {};
  const views = stroll.people.map((p) => ({ p, g: new THREE.Group(), meshes: [] })), group = new THREE.Group(), people = { stroll, group, views, bring: People.prototype.bring, life: { dogs: [] }, talk: new Talk(stroll, () => {}) };
  const resort = Object.assign(Object.create(Resort.prototype), { village, yard, open, scene, gfx: { roomLook() {} }, rooms, room: null, spots: village.doors.map((d) => ({ id: 'door', door: d, at: new THREE.Vector3(d.x, 0, d.z + Z), text: d.id && ROOMS[d.id].enter, note: d.id ? undefined : 'Locked.' })), fireside: { places: [], k: 0 }, active: true, mode: 'foot', walker, people, input, look: { take: () => ({ x: 0, y: 0 }) }, camera: new THREE.PerspectiveCamera(), eye: new THREE.Vector3(), yaw: 0, pitch: 0.2, distance: 3, reach: 3, marker: new THREE.Group(), ui: { offer() {}, say() {}, fade: (f) => f(), fading: null }, follow() {}, enter() { this.active = true; } });
  const save = new Save(disk()); save.note({ earned: points, spent: 0, ...(town && { town }) }); const purse = new Purse(save), said = [], loud = [], dodge = new Dodge(village.walls, []), rider = { at: null };
  resort.riderAt = () => (resort.active ? null : rider.at); const t = new Town({ resort, save, purse, dodge, lamps: false, point: Park.prototype.point, say: (l) => said.push(l), shout: (w) => loud.push(w), openShop: () => {} }); t.look();
  const sky = { night: false, held: () => null, dark: () => sky.night, hold: (o) => { sky.now = o; }, back: () => { sky.now = null; } }, opened = [];
  const l = new Living({ page: false, lamps: false, resort, save, purse, town: t, dodge, input, scene, camera: resort.camera, snaps: { roll: [] }, yell: { show() {}, hide() {} }, say: (x) => said.push(x), shout: (x) => loud.push(x), fx() {}, fade: (f) => f(), openShop: (id) => opened.push(id), hold() {}, free() {}, sky, ground: () => 0, rider: () => null, hill: () => null, run: (id, f) => f(), ride: (x, z) => { resort.active = false; rider.at = { x, z: z - Z }; }, foot: (x, z) => { resort.active = true; walker.place(x, 0, z + Z); } });
  return { l, resort, save, purse, town: t, stroll, walker, rooms, said, loud, sky, rider, opened, input, village, goTo: (x, z) => walker.position.set(x, TERRACE.y, z + Z), run(s, f) { for (let i = 0; i < s * 20; i++) { f?.(i / 20); stroll.update(0.05, l.her()); l.update(0.05); } } };
};
const near = (w, text) => (w.resort.nooks ?? []).find((n) => typeof n.text === 'string' && n.text.startsWith(text)), spot = (w, text) => w.resort.spots.find((s) => typeof s.text === 'string' && s.text.startsWith(text));

{ // the words
  const all = JSON.stringify(W); check('no em dashes, nothing left to fill in', !/—|undefined|TODO/.test(all)); const faces = new Set(['happy', 'joy', 'wink', 'smug', 'eyeroll', 'content', 'grimace', 'whoa', 'angry']), odd = []; const walk = (v) => { if (Array.isArray(v) && v.length === 2 && v.every((q) => typeof q === 'string') && v[0].length > 12 && v[1].length < 9 && !v[1].startsWith('#') && !faces.has(v[1])) odd.push(v[1]); else if (v && typeof v === 'object') Object.values(v).forEach(walk); }; walk([W.FEST, W.SIREN, W.HOUSE, W.BAR, W.STARS, W.MINE, W.FRIENDS]); check('she has a face for everything she says', !odd.length, odd.join());
  const little = JSON.stringify(CHILDREN.filter((id) => FRIENDS[id]).map((id) => FRIENDS[id])); check('nothing in the children\'s lines that is not for children', little.length > 20 && !/sexy|hot\b|kiss|naked|bikini|flirt|bed\b|undress|strip|butt\b|wet\b/i.test(little)); const ids = new Set(CAST.map((p) => p.id)); check('every friend is somebody', Object.keys(FRIENDS).every((id) => ids.has(id)), `${Object.keys(FRIENDS).length}`);
}
{ // where it all stands, next to everything that can be built
  const w = start({ town: { built: PLANS.map((p) => p.id) } }); w.l.note({ rival: 1, sculpt: { id: 'pig', rows: pack(cellsOf(SHAPES[0])) } }); w.l.look(); const { walls } = w.village, mine = [...walls.boxes, ...walls.circles].filter((q) => [...w.l.sites.all.values()].includes(q.site)), rest = [...walls.boxes, ...walls.circles].filter((q) => !mine.includes(q)), bad = [];
  const over = (a, b) => { const pts = a.r ? [[a.x, a.z]] : [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => { const c = Math.cos(a.rot ?? 0), s = Math.sin(a.rot ?? 0), u = i * a.hw, v = j * a.hd; return [a.x + u * c + v * s, a.z - u * s + v * c]; })), r = a.r ?? 0.02; return pts.some(([x, z]) => { const p = { x, z }; pushOut(p, { boxes: b.r ? [] : [b], circles: b.r ? [b] : [], limits: { x: [-999, 999], z: [-999, 999] } }, r); return Math.hypot(p.x - x, p.z - z) > 0.03; }); };
  const name = (q) => [...w.l.sites.all].find(([, s]) => s === q.site)[0]; for (const a of mine) for (const b of rest) if (Math.hypot(a.x - b.x, a.z - b.z) < 30 && (over(a, b) || over(b, a))) bad.push(`${name(a)} in ${JSON.stringify({ x: b.x, z: b.z, hw: b.hw, hd: b.hd, r: b.r })}`); check('nothing stands in anything else, not even with the whole village built', !bad.length, [...new Set(bad)].join('; '));
  const { paths } = w.stroll, from = { x: 0, z: 40 }, shut = Object.keys(PLACES).filter((id) => { const s = w.resort.spots.find((q) => Math.hypot(q.at.x - PLACES[id][0], q.at.z - Z - PLACES[id][1]) < 5 && q.id === 'task'); if (!s) return false; const p = { x: s.at.x, z: s.at.z - Z }; return inside(p.x, 0, p.z, { boxes: walls.boxes, circles: walls.circles }); }); check('she can get at every one of them', !shut.length, shut.join()); check('people still find their way through', paths.find(from, { x: 0, z: 200 }).length > 0);
}
{ // her house
  const w = start({ points: 20000 }); const d = w.resort.spots.find((s) => s.door?.id === 'HOME'); check('one of the locked doors is Lily\'s, and it opens', d?.text === 'Go into Lily\'s house' && !d.note); w.resort.goIn(d.door); check('she comes in, and has something to say', w.resort.room.name === 'Lily\'s house' && w.said.length === 2);
  near(w, 'Furnish').go(); check('the furniture is in the box over the counter', w.opened[0] === 'deco:walls' && w.l.counter('deco:bed').goods.length === HOME.bed.list.length && w.l.tabs('deco:bed').length === Object.keys(HOME).length); const g = (slot, id) => w.l.counter(`deco:${slot}`).goods.find((q) => q.id === id), { left } = w.purse, big = g('bed', 'heart'); w.goTo(1, 1); w.l.take(big);
  check('bought, paid for and there', w.purse.left === left - big.price && w.l.state.home.bed === 'heart' && w.l.stands(big) === 'have' && w.walker.position.x === 1); check('not without the points', /short/.test(w.l.take(g('light', 'disco'))) && !w.l.state.home.light); w.l.take(g('bed', 'camp')); const now = w.purse.left; w.l.take(big); check('what is hers can be put back for nothing', w.purse.left === now && w.l.state.home.bed === 'heart');
  const broke = []; for (const [slot, { list }] of Object.entries(HOME)) for (const [id, , , line] of list) { w.l.note({ home: { ...w.l.state.home, [slot]: id }, gifts: Object.fromEntries(Object.keys(FRIENDS).map((k) => [k, 1])), cups: 3 }); w.rooms.forget('HOME'); try { w.resort.goIn({ ...d.door }); if (!w.resort.nooks.length || !line[1]) broke.push(id); } catch (e) { broke.push(`${id}: ${e.message}`); } const p = { x: 0, z: 1.65 }; if (inside(p.x, 0, p.z, w.resort.room.walls)) broke.push(`${id} stands in the door`); } check('every wall, bed, sofa, rug, poster and lamp can stand there', !broke.length, broke.join('; '));
  near(w, 'Lie').go(); check('she lies down', w.walker.sitting && w.resort.driven); w.resort.driven(0.5); w.input.pressed.add('KeyE'); w.resort.driven(0.1); check('and gets up again', !w.walker.sitting && !w.resort.driven);
}
{ // the bar
  const w = start(), lodge = w.village.doors.find((d) => d.id === 'lodge'); w.resort.goIn(lodge); near(w, 'Go down').go(); check('down from the lodge into the bar', w.resort.room.name === 'Lily\'s' && w.resort.out.text === 'Back up to the lodge'); check('no children in it', w.l.guests.length > 3 && w.l.guests.every((p) => !CHILDREN.includes(p.who.id)), `${w.l.guests.length} on the floor`); check('there is somebody behind the counter', w.resort.clerk?.p?.who.id === 'barkeeper' && w.resort.clerk.p.spot);
  const at = w.resort.clerk.spot.at; check('and she can get to it', !inside(at.x, 0, at.z - Z, w.resort.room.walls)); check('nobody dances inside the furniture', FLOOR.every(([x, z]) => !inside(x, 0, z, w.resort.room.walls)));
  const { guests } = w.l; w.resort.out.go(); check('back up, and everybody is out in the village again', w.resort.room.name !== 'Lily\'s' && !w.l.guests && guests.every((p) => !p.spot && p.z > -100) && w.stroll.people.find((p) => p.who.id === 'barkeeper').z < -9000); check('every drink does something', SHOPS.bar.goods.length === 5 && SHOPS.bar.goods.every((g) => { const s = SNACKS[g.id]; return s && (s.pop || s.grab || s.full || s.mercy || s.worth); }));
}
{ // the telescope
  const w = start(); for (const s of SKY) { check(`${s.name} can be found`, inGlass(s.at)?.id === s.id); w.l.found(s); } check('each is a board in her closet', SKY.every((s) => w.purse.has(`board.star_${s.id}`))); check('found boards have a picture, a name and a word on where to look', [...HIDDEN].every((k) => { const id = k.slice(6); return DECKS[id] && FOUND[k] && TABS.flatMap((t) => t.rows).find((r) => r.key === 'board').options.some((o) => o[0] === id); })); check('a surprise does not give them away', Array.from({ length: 200 }, () => anyLook()).every((l) => !HIDDEN.has(`board.${l.board}`)));
}
{ // the old mine
  const w = start(), l = w.l; let n = 0; for (const [id, way] of Object.entries(WAYS)) { const d = w.village.doors.find((q) => q.id === id), r = ROOMS[id]; w.resort.goIn(d); const b = near(w, 'Push'); check(`behind a bookcase in ${way.name}`, !!b && Math.abs(way.at[0]) < r.w / 2 && !inside(...[way.at[0], 0, way.at[1]], w.resort.room.walls), `${!!b} ${r.w} ${way.at}`); b.go(); check('down there', w.resort.room.name === 'The old mine' && !inside(way.below[0], 0, way.below[1], w.resort.room.walls)); const levers = w.resort.nooks.filter((q) => q.text === 'Pull the lever'); for (const q of levers) q.go(); n++; check('of the levers only the one by that way moves', Object.keys(l.state.levers).length === n && l.state.levers[id] === 1); if (n < 3) { near(w, 'Open the vault').go(); check('the vault stays shut', w.resort.room.name === 'The old mine'); } w.resort.out.go(); check('and back up into the shop', w.resort.room === w.rooms.made[id]); near(w, 'Down').go(); }
  near(w, 'Open the vault').go(); check('three levers, and it opens', w.resort.room.name === 'The vault'); const { left } = w.purse; near(w, 'Open the chest').go(); near(w, 'Open the chest').go(); check('ten thousand points and a golden board, once', w.purse.left === left + 10000 && w.purse.has('board.gold')); w.resort.out.go();
  near(w, 'Get into').go(); const c = l.cart; check('off in the cart', !!c && !!w.resort.driven); let t = 0; while (l.cart && t < 90) { const next = c.things.find((q) => !q.past); w.input.down.clear(); const to = !next || next.u - c.u > 9 ? 0 : next.beam ? -next.side : next.side; if (to) w.input.down.add(to > 0 ? 'KeyD' : 'KeyA'); w.resort.driven(1 / 30); t += 1 / 30; } check('every crystal can be had, and it comes to an end', l.state.carts === CRYSTALS && !w.resort.driven && t < 60, `${l.state.carts} of ${CRYSTALS} in ${t.toFixed(0)} s`); check('the room is as it was', w.rooms.now.group.visible && w.walker.position.x === 0);
  check('one lean gets what is on that side, and only that', reaches(1, 1) && !reaches(1, -1) && !reaches(1, 0) && reaches(0, 0)); let steep = 0; for (let u = 0; u < 560; u += 2) steep = Math.max(steep, railAt(u).distanceTo(railAt(u + 2))); check('the rails have no jumps in them', steep < 2.8 && THINGS.length > 30);
}
{ // the three nights
  const w = start(), l = w.l; check('tonight stands on the post', l.night === 'parade'); spot(w, 'Start: lantern').go(); check('it gets dark for it, and people fall in behind her', w.sky.now && l.now.tail.length === 5 && l.now.bowls.length === 6); check('one thing at a time', !l.begin(l.now.constructor) && !spot(w, 'Sound the siren'));
  let i = 0; w.run(100, () => { const b = l.now?.bowls?.find((q) => !q.on), p = w.walker.position; if (!b) return; const dx = b.x - p.x, dz = b.z + Z - p.z, d = Math.hypot(dx, dz); if (d > 0.3) { p.x += dx / d * 0.17; p.z += dz / d * 0.17; } i++; }); check('all six bowls, and the lanterns go up', l.state.fest === 1 && !l.now && w.loud.some((q) => /Lantern parade/.test(q)), `${(i / 20).toFixed(0)} s on the way`); check('the day is as it was, and everybody is free again', !w.sky.now && w.stroll.people.every((p) => !p.led)); check('the next night is another one', l.night === 'torches');
  const s = SHAPES[0], want = cellsOf(s), whole = want.map((r) => r.map(() => true)); check('ice: nothing done is nothing, all of it is a hundred, and hacking at it all is nothing', rate(want, whole) === 0 && rate(want, want) === 100 && rate(want, want.map((r) => r.map(() => false))) === 0); check('every shape has something to take away and something to leave', SHAPES.every((q) => { const n = cellsOf(q).flat().filter(Boolean).length; return n > 50 && n < GRID.w * GRID.h - 50; }));
}
{ // the siren
  const w = start(), l = w.l; spot(w, 'Sound the siren').go(); const e = l.now; check('eight have lost their heads, all of them grown up', e.lost.length === 8 && e.lost.every((p) => !CHILDREN.includes(p.who.id) && p.doing === 'yikes')); const { left } = w.purse; w.run(75, (t) => { const p = e.lost.find((q) => !q.safe); if (p && t % 2 < 0.05) w.goTo(p.x, p.z + 1); }); check('everybody reached', e.saved === 8); w.run(20); check('the snow goes over, and it is worth the running', !l.now && w.purse.left === left + 8 * 400 + 3000, `${w.purse.left - left}`); check('they all come out again', w.stroll.people.filter((p) => !p.who.hidden).every((p) => p.z > -100 && !p.posted && !p.doing));
  l.quiet = 0.1; w.goTo(0, 40); w.run(1); check('now and then it goes off by itself', !!l.now && !l.now.drill); w.goTo(0, -200); l.o.away = () => true; w.run(0.2); check('unless she is not there', !l.now);
  const own = Object.getOwnPropertyNames(Living.prototype).filter((k) => k !== 'constructor' && Object.hasOwn(l, k)); check(`nothing that is kept hides something it can do${own.length ? `: ${own}` : ''}`, !own.length); w.resort.goIn(w.resort.spots.find((s) => s.door?.id === 'HOME').door); check('and the house still opens after it', !!near(w, 'Furnish'));
}
{ // the contest
  const w = start(), l = w.l; spot(w, 'Enter the trick').go(); const e = l.now; check('up to the top of the street, with people along it', !w.resort.active && e.crowd.length > 15 && e.held && e.ride === 1); w.run(2); check('and off', !e.held); for (let r = 0; r < 3; r++) { l.banked(6000); w.rider.at = { x: 0, z: 230 }; w.run(0.2); w.run(2); } check('three rides, then the judges', e.ride === 3 && e.judging !== undefined && w.resort.active && e.score === 18000, `${e.score}`); w.run(12); check('first', !l.now && l.state.cups === 1 && l.state.contest === 18000 && w.loud.some((q) => /^1st/.test(q))); check('the crowd goes home', w.stroll.people.every((p) => !p.posted));
}
{ // letters, and the race
  const w = start(), l = w.l; let shown = null; l.boxes = { letter: { root: { getAttribute: () => '' }, open: (q, picks, then) => { shown = { q, picks, then }; }, update() {} } }; for (let i = 0; i < 4; i++) { check(`letter ${i + 1}`, l.mail === LETTERS[i] && !!spot(w, 'Read the letter')); l.post(); check('three ways to be rude', shown.picks.length === 3); shown.then(i % 3); l.box = null; check('the next one takes a run', !l.mail); l.rode({ name: 'Snowdrop', total: 1000, falls: 0, top: 20 }); }
  l.post(); check('the last one is a challenge', shown.q.race); l.box = null; shown.then(0); const e = l.now; check('he stands at the top of the street', e?.p.who.id === 'puffington' && e.p.z > -100 && !w.resort.active); let z = w.rider.at.z; w.run(40, () => { if (!l.now || e.held) return; if (!e.how) z += 24 * 0.05; w.rider.at = { x: 0, z }; }); check('she wins it, and the trophy stands in the square', l.state.rival === 1 && l.sites.has('trophy') && !l.now, `${e.how}`); check('and he goes home', e.p.z < -9000);
}
{ // friends
  const w = start(), l = w.l, p = w.stroll.people.find((q) => q.who.id === 'baker'), { left } = w.purse; l.friend(p); l.friend(p); check('one step closer for each run', l.state.hearts.baker === 1); let story = null; for (let i = 1; i < HEARTS; i++) { l.rode({}); const t = l.friend(p); if (i === 2) check('half way they tell her something', t === FRIENDS.baker.mid); story = t; } check('at the end there is a story and a present', story === FRIENDS.baker.end && l.state.gifts.baker && w.purse.left === left + W.GIVEN); check('and bread for every run', l.packed(null)?.mercy > 1 && l.packed(SNACKS.punch) === SNACKS.punch); l.rode({}); check('after that they are friends', l.friend(p) === null);
  check('nobody courts her this way', !FRIENDS.teal);
}
{ // the paper, and the save
  const w = start(), l = w.l; let page = null; l.boxes = { paper: { root: { getAttribute: () => '' }, open: (p) => { page = p; }, update() {} } }; const sheets = [null, { name: 'Snowdrop', total: 12000, falls: 0, top: 21, newBest: true }, { name: 'Snowdrop', total: 100, falls: 4, top: 11 }, { name: 'The Drop', total: 5000, falls: 1, top: 30 }], heads = sheets.map((r) => { if (r) l.rode(r); spot(w, 'Read the paper').go(); l.box = null; return page.head; }); check('a new front page after each run', new Set(heads).size === 4 && !/undefined|NaN/.test(JSON.stringify(page)) && page.columns.length === 6, heads.join(' / '));
  const a = { at: 2, progress: { live: { ...l.state, hearts: { baker: 2 }, stars: { pig: 1 }, fest: 1 } } }, b = { at: 1, progress: { live: { ...l.state, hearts: { baker: 4 }, stars: { fox: 1 }, fest: 3 } } }, m = merge(a, b).progress.live; check('two saves lose nothing of it', m.hearts.baker === 4 && m.stars.pig && m.stars.fox && m.fest === 3); check('an old save has none of it, and that is fine', merge({ at: 1, progress: {} }, a).progress.live.fest === 1);
}
console.log(failed ? `${failed} failed` : 'all good'); process.exit(failed ? 1 : 0);
