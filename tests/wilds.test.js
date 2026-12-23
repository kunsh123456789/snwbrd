// Past the Rope, The Throat, The Quiet Side: rock gaps, split boulders, snowballs, icicles, the pipe, the avalanche. Run: npm run test:wilds
import { go, world } from './ride.stub.js';
import { RUNS } from '../src/resort/runs.js';
let failed = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); if (!ok) failed++; };
const by = (id) => RUNS.find((r) => r.id === id), B = { wax: true, teeth: true, flex: 1, stance: 1, weight: 1 }, n = (r, w) => r.news.filter((x) => x === w).length, what = (r) => [...new Set(r.news)].map((w) => `${w} ${n(r, w)}`).join(', ');
const rope = by('rope'), throat = by('throat'), quiet = by('quiet');

check('all three are closed, and each has its part', [rope, throat, quiet].every((r) => r?.off && r.level === 'Closed' && r.part) && quiet.dark);
for (const g of [rope, throat, quiet]) { const T = world(g).T; check(`${g.id}: nothing stands where the part lies`, T.things.every((t) => Math.hypot(t.x - T.lane(0, g.part.s), t.s - g.part.s) > 2.5)); }
{
  const mid = go(rope, 0, { board: B }), tail = go(rope, 0, { board: { ...B, weight: 2 } }), side = go(rope, -1, { board: B });
  check('rope: down the middle, over the rocks and through the boulders', mid.t < 70 && n(mid, 'gap') >= 2 && n(mid, 'split') >= 2, `${mid.t.toFixed(0)} s: ${what(mid)}`);
  check('rope: weight on the tail is quicker in the deep', tail.t < mid.t, `${tail.t.toFixed(1)} s, ${mid.t.toFixed(1)} s`);
  check('rope: a way down each side too', side.t < 70 && side.stop < 3, `${side.t.toFixed(0)} s`);
  check('rope: snowballs come after her', n(mid, 'ball start') >= 4 && n(mid, 'ball near') >= 3);
}
{
  const calm = go(throat, 0, { board: B }), loud = go(throat, 0, { board: B, to: 250, keys: (r, d) => { r.input.brake = d > 60 && r.state.speed > 8; } }), round = go(throat, 0, { board: { ...B, shape: 1 }, keys: (r, d, t, { tube }) => { if (tube.at) r.input.steer = 1; } });
  check('throat: a clean ride brings nothing down', n(calm, 'ice crack') === 0 && n(calm, 'ice quiet') === 8 && n(calm, 'tube in') === 2 && n(calm, 'tube out') === 2, what(calm));
  check('throat: brakes do', n(loud, 'ice crack') >= 1 && n(loud, 'ice fall') >= 6, what(loud));
  check('throat: all the way round the pipe on a curved board', n(round, 'tube loop') >= 1 && round.t < 70, what(round));
}
{
  const runs = [0, 1, -1].map((l) => go(quiet, l, { board: B })), slow = go(quiet, 0, { board: B, keys: (r, d) => { r.input.brake = d > 490; } });
  check('quiet: she gets away from it in every lane', runs.every((r) => n(r, 'slide start') === 1 && n(r, 'slide out') === 1 && !n(r, 'slide caught')), runs.map((r) => `${r.t.toFixed(0)} s`).join(', '));
  check('quiet: but not if she stops to look', n(slow, 'slide caught') >= 1);
}
for (const [g, way] of [[rope, 1], [throat, -1], [quiet, 1]]) { const r = go(g, 0, { board: B, keys: (q) => { q.input.steer = way; } }); check(`${g.id}: no fence, but the mountain turns her back`, r.off < 26 && r.t < 90, `${r.off.toFixed(0)} m past the edge, ${r.t.toFixed(0)} s`); }
console.log(failed ? `${failed} failed` : 'all passed'); process.exit(failed ? 1 : 0);
