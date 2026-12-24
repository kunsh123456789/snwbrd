// The machines in the basement, played by somebody who can. Run: node tests/arcade.test.js
import { MACHINES, board, W } from '../src/arcade/games.js';
let bad = 0; const ok = (what, yes, more = '') => { if (!yes) bad++; console.log(`${yes ? 'ok  ' : 'FAIL'}  ${what}${more === '' ? '' : `: ${more}`}`); };
const seed = (n) => () => (n = (n * 16807 + 11) % 2147483647) / 2147483647, to = (g, x, w) => ({ x: Math.abs(x - g.x - w) < 1.5 ? 0 : Math.sign(x - g.x - w), at: null, fire: true, hit: false });
/** `late`: s behind that he sees things, `slip`: how often he presses wrong. */
const BOT = {
  powder: (g) => { let best = g.x + 4, most = -1e9; for (let x = 8; x < W - 6; x += 4) { let v = -Math.abs(x - g.x - 4) * 0.12; for (const o of g.things) { if (o.y < 18 || o.y > 105) continue; const f = o.kind === 'flag', d = Math.abs(o.x + (f ? 3 : 7) - x); if (f) v += d < 6 ? 12 : 0; else if (d < 13) v -= (13 - d) * 9000 / (o.y * o.y); } if (v > most) { most = v; best = x; } } return to(g, best, 4); },
  invaders: (g, r) => { const m = g.mud.filter((q) => q.y > 78 && Math.abs(q.x - g.x - 5) < 9)[0]; if (m) return { ...to(g, m.x > g.x + 5 ? g.x - 20 : g.x + 30, 5) }; const p = g.pigs.reduce((a, b) => (!a || b.y > a.y || (b.y === a.y && Math.abs(b.x - g.x) < Math.abs(a.x - g.x)) ? b : a), null); return to(g, p ? p.x + 5 + g.way * 6 : 96, 5); },
  bricks: (g, r) => ({ ...to(g, g.ball ? g.ball.x + 7 * Math.sin(g.t * 3) : 96, g.wide / 2), hit: !g.ball }),
  kiss: (g, r) => ({ x: 0, at: null, fire: false, hit: !g.act && Math.abs(g.u - g.mid) < g.size * (0.55 + 0.75 * r()) && r() < 0.3 }),
};
for (const m of MACHINES) {
  const play = (n, bot, most = 400) => { const r = seed(n), g = new m.Game(() => {}, r); let t = 0; for (; t < most && !g.over; t += 1 / 60) g.step(1 / 60, bot(g, r)); return { n: Math.floor(g.score), t, g }; }, idle = play(5, () => ({ x: 0, at: null, fire: false, hit: false }), 90), good = [1, 2, 3, 4, 5, 6, 7].map((s) => play(s * 71, BOT[m.id])), s = good.map((o) => o.n).sort((a, b) => a - b);
  ok(`${m.name}: standing there gets you nothing`, idle.n < m.lil * 0.4, idle.n); ok(`${m.name}: somebody who can beats her, now and then`, s[5] > m.lil, `${s.join(' ')} (hers ${m.lil}), ${Math.round(good[0].t)} s`); ok(`${m.name}: and it adds up`, good.every((o) => Number.isFinite(o.g.score)));
}
{ const m = MACHINES[0], l = board(m, m.lil + 5); ok('above hers on the list', l[0].me && l.at(-1).who === 'PIG' && l.length === 5); ok('nothing played, nothing there', board(m, 0).every((x) => !x.me)); }
console.log(bad ? `${bad} FAILED` : 'all good'); process.exit(bad ? 1 : 0);
