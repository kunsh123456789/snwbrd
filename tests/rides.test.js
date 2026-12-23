// Harold's Leap and The Washboard: rooftops, quarter-pipes, the old lift cable, the half-pipe, rail lines, the groomer, the ripples; stance and weight. Run: npm run test:rides
import { RUNS } from '../src/resort/runs.js';
import { Groomer } from '../src/sim/Groomer.js';
import { world, go } from './ride.stub.js';

let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const harold = RUNS.find((r) => r.id === 'harold'), wash = RUNS.find((r) => r.id === 'washboard'), W = { wax: true, teeth: true }, STIFF = { ...W, flex: 2, stance: 2 }, count = (r, w) => r.news.filter((n) => n === w).length;
const lane = +process.argv[2] || 0; // one part only, for whoever is in a hurry: 1 Harold's Leap, 2 the half-pipe, 3 the rest of The Washboard
if (!lane || lane === 1) {
  const roofs = go(harold, 1, { board: STIFF, play: true }), T = roofs.T, all = T.features.filter((f) => f.type === 'roof'); check('from roof to roof, down the left', count(roofs, 'roof') >= all.length - 1 && roofs.t < 60 && roofs.stop < 1, `${count(roofs, 'roof')} of ${all.length}, ${roofs.t.toFixed(1)} s, up to ${roofs.longest.toFixed(1)} s in the air`);
  const bendy = go(harold, 1, { board: W, play: true }); check('a board that bends folds under those landings, a stiff one does not', count(bendy, 'folded') >= 2 && !count(roofs, 'folded') && bendy.t > roofs.t + 1, `${count(bendy, 'folded')} times, ${bendy.t.toFixed(1)} s against ${roofs.t.toFixed(1)} s`);
  const quarters = go(harold, -1, { board: STIFF, play: true }); check('up the quarter-pipes on the right, and high', count(quarters, 'quarter') >= 3 && quarters.longest > 1.6 && quarters.longest < 4 && quarters.stop < 1, `${count(quarters, 'quarter')}, up to ${quarters.longest.toFixed(1)} s in the air`);
  const cable = go(harold, 0, { board: STIFF, play: true, from: 130, v: 20, to: 330 }), high = Math.max(...cable.path.filter(([d]) => d < 270).map((p) => p[2])); check('onto the old lift cable, high over the snow, and down again', count(cable, 'cable') === 1 && high > 4 && cable.t < 15, `${high.toFixed(1)} m up, ${cable.t.toFixed(1)} s`);
  const s = world(harold).T; check('its towers stand beside it, not under it', s.poles.length > 4 && s.poles.every(([x, at]) => s.laid.cables.some((c) => at > c.s && at <= c.s + c.long + 1 && Math.abs(x - s.lane(c.lane, at)) > 1.3)));
  const ledge = go(harold, 0, { board: STIFF, play: true, from: 640, v: 20, to: 735 }); check('over the ledge at the end where the spring lies', ledge.longest > 0.7 && ledge.t < 12, `${ledge.longest.toFixed(1)} s in the air`);
}
if (!lane || lane === 2) {
  const p = world(wash).T.pipes[0], swing = (amp, per) => (s) => amp * Math.sin((s - p.from - 20) / per * 2 * Math.PI), r = go(wash, swing(0.9, 100), { board: STIFF, play: true, from: 150, v: 17, to: 390, tuck: false });
  check('from wall to wall in the half-pipe', count(r, 'wall 1') === 1 && count(r, 'wall 2') === 1, r.news.join()); check('and every one is higher', r.highs.every((h, i) => !i || h > r.highs[i - 1]) && r.highs.length > 1, r.highs.map((h) => h.toFixed(1)).join()); check('she stays in it', r.path.every(([d, x]) => d < p.from + 20 || d > p.to - 20 || Math.abs(x - (r.T.lane(p.lane, d) - r.T.centre(d))) < p.half * 1.25));
}
if (!lane || lane === 3) {
  const rails = go(wash, 1.14, { board: STIFF, play: true }), best = Math.max(...rails.news.filter((n) => n.startsWith('linked')).map((n) => +n.split(' ')[1])); check('rail after rail without touching the snow', best >= 4, `${best} in a row`);
  const g = go(wash, -1.14, { board: STIFF, play: true, to: 420 }); check('up the ramp of the groomer and over it', g.news.includes('groomer over') && !g.news.includes('groomer hit') && g.longest > 0.8, `${g.longest.toFixed(1)} s in the air`); check('it has come some way by then', g.groomer.s > g.groomer.plan.s + 5);
  const seen = [], m = new Groomer(world(wash).T, (w) => seen.push(w)); m.s = 300; let x = m.middle(311) + 1, pushed = 0; for (let i = 0; i < 120; i++) { const by = m.update(1 / 120, x, m.s + 11, m.terrain.height(x, m.s + 11) + 0.1); x += by; pushed += by; }
  check('into the side of it: shoved out of the way, once', seen.join() === 'hit' && pushed > 1 && Math.abs(x - m.middle(m.s + 11)) > 1.9, `${pushed.toFixed(1)} m`);
  const [a, b] = wash.style.rough[0], ripples = (stance) => go(wash, 0.5, { board: { ...W, stance }, from: a - 4, to: b, v: 22 }).t, [narrow, medium, wide] = [0, 1, 2].map(ripples); check('the wider she stands the less the ripples cost', narrow > medium && medium > wide * 1.05, [narrow, medium, wide].map((t) => t.toFixed(1)).join(' s, '));
}
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
