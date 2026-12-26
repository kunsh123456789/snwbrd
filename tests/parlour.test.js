// The games in the village's houses, played badly and well. Run: node tests/parlour.test.js
import { registerHooks } from 'node:module';
registerHooks({ load: (url, ctx, next) => (/\.(css|glb|png|jpg|woff2|webp)(\?.*)?$/.test(url) ? { format: 'module', source: 'export default ""', shortCircuit: true } : next(url, ctx)) });
const pen = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 100 }) : /^create.*Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: () => true }); globalThis.document = { createElement: () => ({ getContext: () => pen, width: 1, height: 1 }) };
const { HOUSES, medal, Mugs, Tower, Darts } = await import('../src/parlour/games.js');
let bad = 0; const ok = (what, yes, more = '') => { if (!yes) bad++; console.log(`${yes ? 'ok  ' : 'FAIL'}  ${what}${more === '' ? '' : `: ${more}`}`); };
const seed = (n) => () => (n = (n * 16807 + 11) % 2147483647) / 2147483647, none = { x: 0, held: false, hit: false, pick: null, at: null }, off = (r) => (r() + r() + r() - 1.5) / 1.5; // -1..1, mostly near 0
/** A person: `s` is how many seconds out he is with a press. */
const BOT = {
  darts: (g, r, s, m) => { if (g.phase !== m.p || g.left !== m.l) { m.p = g.phase; m.l = g.left; m.e = off(r) * s; } const v = (g.phase === 'x' || g.phase === 'y') && Math.sin(g.u - m.e * g.pace); return { ...none, hit: v !== false && Math.abs(v) < 0.045 }; },
  mugs: (g, r, s, m) => { if (g.phase !== 'aim') { m.on = false; return none; } if (!m.on) { m.on = true; m.e = off(r) * s; return { ...none, hit: true, held: true }; } return { ...none, held: Mugs.far(g.g) < g.to + m.e * 2.1 && g.u < 1 }; },
  buns: (g, r, s) => { const b = g.buns.filter((q) => !q.got && !q.lost && q.kind !== 'burnt').sort((a, c) => a.long - a.t - c.long + c.t)[0]; const x = b && b.t > s * 4.2 ? b.x : g.x; return { ...none, x: Math.abs(x - g.x) < 0.05 ? 0 : Math.sign(x - g.x) }; },
  tower: (g, r, s, m) => { if (g.top !== m.n) { m.n = g.top; m.e = off(r) * s; } return { ...none, hit: g.phase === 'swing' && g.t > 0.4 && Math.abs(0.42 * Math.sin(g.u - m.e * g.pace) - (g.stack.at(-1) ?? 0)) < 0.018 }; },
  helmets: (g, r, s) => ({ ...none, pick: g.phase === 'pick' ? (r() < s * 0.9 + g.score * s * 0.12 ? Math.floor(r() * 3) : g.where[g.pig]) : null }),
  down: (g, r, s) => ({ ...none, held: g.phase === 'drink' && g.a + s * 0.62 * (0.4 + 0.6 * r()) < g.edge + g.room * 0.72 - s * 0.12 }),
  bells: (g, r, s, m) => { if (g.phase !== 'answer' || g.t - (m.t ?? 0) < 0.25) return none; m.t = g.t; return { ...none, pick: r() < s * g.k * 0.09 ? 3 : g.song[g.k] }; },
};
for (const [door, h] of Object.entries(HOUSES)) {
  const play = (n, bot, s) => { const r = seed(n), g = new h.Game(() => {}, r), m = {}; let t = 0; for (; t < 300 && !g.over; t += 1 / 60) g.step(1 / 60, bot(g, r, s, m)); return { n: g.score, t, over: g.over }; };
  const mash = [1, 2, 3, 4, 5].map((k) => play(k * 99, (g, r) => { const hit = r() < 0.06; return { ...none, hit, held: r() < 0.9, pick: hit ? Math.floor(r() * 4) : null, x: Math.sin(g.t * 1.3) }; }, 0)), so = [1, 2, 3, 4, 5, 6, 7].map((k) => play(k * 71, BOT[h.id], 0.24)), sharp = [1, 2, 3, 4, 5, 6, 7].map((k) => play(k * 71, BOT[h.id], 0.09)), mid = (l) => l.map((o) => o.n).sort((a, b) => a - b)[l.length >> 1];
  ok(`${h.name}: it comes to an end`, [...so, ...sharp, ...mash].every((o) => o.over || o.t >= 299 && h.id !== 'mugs'), `${Math.round(so[0].t)} s`);
  ok(`${h.name}: pressing anything is no medal worth having`, medal(h, mid(mash)) <= 1, mid(mash)); ok(`${h.name}: so-so is a medal, sharp is a better one`, medal(h, mid(so)) >= 1 && medal(h, mid(so)) < 3 && medal(h, mid(sharp)) >= 2, `${mid(so)} and ${mid(sharp)} of ${h.marks}`);
}
ok('a tower leans until it does not', Tower.falls([0, 0.1, 0.2]) === 0 && Tower.falls([0, 0.14, 0.28]) === 1 && Tower.falls([0, 0, 0.17]) === 2); ok('a dart in the wall counts nothing', Darts.worth(0.3) === 0 && Darts.worth(0) === 50);
{ // the tables in their rooms
  const { PLANS } = await import('../src/resort/rooms/plans.js'), { BAR_ROOM } = await import('../src/resort/live/homes.js'), { Room } = await import('../src/resort/rooms/Room.js'), { furnish, spotOf } = await import('../src/parlour/tables.js');
  for (const door in HOUSES) { const p = PLANS[door] ?? BAR_ROOM, r = new Room({ ...p, make: (q) => { p.make(q); if (p !== BAR_ROOM) furnish(q, door); } }), [x, z] = spotOf(door), far = Math.hypot(x - r.exit[0], z - r.exit[1]); ok(`${HOUSES[door].name}: she can stand at it, clear of the door`, far > 3 && Math.abs(x) < r.w / 2 - 0.3 && Math.abs(z) < r.d / 2 - 0.3 && free(r, x, z) && way(r, r.start, [x, z]), `${far.toFixed(1)} m`); }
  function free(r, x, z) { return !r.walls.circles.some((c) => Math.hypot(x - c.x, z - c.z) < c.r + 0.28) && !r.walls.boxes.some((b) => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.rot), s = Math.sin(b.rot); return Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - b.hw), Math.max(0, Math.abs(dx * s + dz * c) - b.hd)) < 0.28; }); }
  function way(r, a, b) { const C = 0.1, key = (i, j) => `${i},${j}`, I = (v) => Math.round(v / C), seen = new Set([key(I(a[0]), I(a[1]))]), todo = [[I(a[0]), I(a[1])]]; while (todo.length) { const [i, j] = todo.pop(); if (Math.hypot(i * C - b[0], j * C - b[1]) < 0.16) return true; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + u, j + v); if (!seen.has(k) && Math.abs((i + u) * C) < r.w / 2 && Math.abs((j + v) * C) < r.d / 2 && free(r, (i + u) * C, (j + v) * C)) { seen.add(k); todo.push([i + u, j + v]); } } } return false; }
}
console.log(bad ? `${bad} FAILED` : 'all good'); process.exit(bad ? 1 : 0);
