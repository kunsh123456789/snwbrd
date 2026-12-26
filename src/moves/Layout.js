import { randomFrom } from '../sim/Terrain.js';

export const GATES = { every: 15, most: 8, least: 5, wide: 2.3 }, WALLS = { long: 19, tall: 4.4, most: 4 }, BOARDS = 9;
const BANDS = [[95, 230], [230, 365], [365, 500], [500, 650]];

/**
 * Where the things for the new moves stand on a run: rock faces and cabins beside it to ride along, boards to throw at, and rows of gates that light up with the
 * music. Set out by the run's own number, so the same run always has the same; clear of all that was there before, and the ground itself is left alone.
 */
export function layout(terrain, { lines = [], quiet = false } = {}) {
  const out = { walls: [], rows: [], boards: [] }; if (quiet) return out; const rand = randomFrom(terrain.seed * 31 + 7), T = terrain, L = Math.min(T.length - 90, 700);
  const spans = [...T.features.map((f) => ({ from: f.s - 7, to: f.s + f.length + 13, x: (s) => T.middle(f, s), half: f.half + 1, soft: f.type === 'rollers' || f.type === 'drop' })), ...lines.map((l) => ({ from: l.from - 7, to: l.to + 7, x: l.x ?? ((s) => T.lane(l.lane ?? 0, s)), half: 1.5 })), ...T.racks.map((r) => ({ from: r[0].s - 5, to: r[0].s + 9, x: () => r[0].x, half: 4 })), ...T.balls.map((b) => ({ from: b.s - 20, to: b.s + 90, x: (s) => T.lane(b.lane ?? 0, s), half: 3 }))];
  const shut = [...T.tubes, ...T.pipes].map((t) => [t.from - 16, t.to + 16]); if (T.gorge) shut.push([T.gorge.from - 14, T.gorge.to + 14]); if (T.slide) shut.push([T.slide.from - 5, T.slide.to + 5]); if (T.laid?.groomer) shut.push([T.laid.groomer.s - 12, T.laid.groomer.to + 30]);
  const stands = [...T.things.map((t) => ({ x: t.x, s: t.s, r: t.kind === 'rock' ? 0.6 * t.size : 0.5 })), ...T.poles.map(([x, s]) => ({ x, s, r: 0.5 })), ...T.snags.map((t) => ({ ...t, r: 0.6 })), ...T.splits.map((t) => ({ ...t, r: t.size + 1 }))];
  /** Nothing within `half` metres of x(s) from a to b. */
  const free = (a, b, x, half, trees = half, over = false) => a > 60 && b < L && !shut.some(([p, q]) => a < q && b > p) && !spans.some((f) => { if (over && f.soft) return false; for (let s = Math.max(a, f.from); s <= Math.min(b, f.to); s += 3) if (Math.abs(f.x(s) - x(s)) < half + f.half) return true; return false; }) && !stands.some((t) => t.s > a - 1 && t.s < b + 1 && Math.abs(t.x - x(t.s)) < trees + t.r);
  // --- walls, at the edge of the run on either side, one in each part of it
  const edge = (side, s) => T.centre(s) + side * (T.half(s) - 1.6); let kind = Math.floor(rand() * 2);
  for (const [from, to] of BANDS) {
    for (let i = 0; i < 46; i++) { const side = rand() < 0.5 ? -1 : 1, s = from + rand() * (to - from - WALLS.long), x = (q) => edge(side, q); if (T.walls.some((w) => w.side === side && s < w.to + 6 && s + WALLS.long > w.from - 6) || !free(s - 5, s + WALLS.long + 5, x, 2.4, 2.1)) continue;
      const a = { x: x(s), s }, b = { x: x(s + WALLS.long), s: s + WALLS.long }; out.walls.push({ a, b, side, kind: kind++ % 2 ? 'cabin' : 'rock', tall: WALLS.tall }); break; }
  }
  for (const w of out.walls) spans.push({ from: w.a.s - 4, to: w.b.s + 4, x: () => (w.a.x + w.b.x) / 2, half: 2.6 });
  // --- the gates: the longest clear way there is in either half
  for (const [from, to] of [[80, 330], [350, L]]) {
    let best = null; for (let i = 0; i < 90; i++) { const s = from + rand() * (to - from - GATES.least * GATES.every), lane = (rand() - 0.5) * 1.3, wave = rand() * 6.28, x = (q) => T.lane(lane, q) + 1.6 * Math.sin(q / 24 + wave); let n = 0; while (n < GATES.most && s + n * GATES.every < to && free(s + n * GATES.every - (n ? GATES.every : 6), s + n * GATES.every + 2, x, 1.5, 2.6, true)) n++; if (n >= GATES.least && n > (best?.length ?? 0)) best = Array.from({ length: n }, (_, k) => ({ x: x(s + k * GATES.every), s: s + k * GATES.every })); if (best?.length === GATES.most) break; }
    if (best) { out.rows.push(best); spans.push({ from: best[0].s - 5, to: best.at(-1).s + 5, x: (q) => { const g = best.reduce((a, b) => (Math.abs(b.s - q) < Math.abs(a.s - q) ? b : a)); return g.x; }, half: 2.6 }); }
  }
  // --- and boards to throw at, off the way
  for (let i = 0; i < BOARDS; i++) for (let j = 0; j < 12; j++) { const s = 85 + (i + rand()) * (L - 110) / BOARDS, side = rand() < 0.5 ? -1 : 1, at = T.centre(s) + side * T.half(s) * (0.45 + 0.42 * rand()); if (!free(s - 3, s + 3, () => at, 0.8, 1.4)) continue; out.boards.push({ x: at, s }); break; }
  return out;
}
