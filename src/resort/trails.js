import { RUNS } from './runs.js';

/**
 * The top of the mountain, and how the eight runs leave it: every one by a gate of its own, down its own side. World metres.
 * `turn`: which way a gate looks, 0 straight down to the village, + to the side of the chairlift. The marked runs go off in front and at
 * the sides, easiest first; the closed ones are round the back.
 */
export const TOP = { x: 0, z: -50, r: 46, wide: 4.6 };    // the middle of it, m to the gates, and half as wide as one is
const TURNS = { green: 0, blue: 78, black: 108, harold: 138, rope: 168, throat: -162, quiet: -132, washboard: -78 };
export const GATES = RUNS.map((run) => { const turn = (TURNS[run.id] * Math.PI) / 180, dx = Math.sin(turn), dz = Math.cos(turn); return { run, turn, dx, dz, x: TOP.x + dx * TOP.r, z: TOP.z + dz * TOP.r }; });
export const gateOf = (id) => GATES.find((g) => g.run.id === id);
/** How far round the peaks stand (Scenery.js, `turn`) `u` of the way down a run, 0 to 1: at the top she looks out on what lies beyond that gate, and as the run comes round to the village so does the rest. */
export function outlook(id, u) { const g = gateOf(id); if (!g) return 0; const t = Math.min(1, Math.max(0, (u - 0.08) / 0.62)); return -0.8 * g.turn * (1 - t * t * (3 - 2 * t)); }
/** Up here? */
export const onTop = (x, z) => z < 0.5 && z > -108 && Math.abs(x) < 66;
/** The gate she has just gone out by, or null. */
export function through(x, z) {
  for (const g of GATES) { const a = x - g.x, b = z - g.z, out = a * g.dx + b * g.dz, side = a * g.dz - b * g.dx; if (out > 0.6 && out < 9 && Math.abs(side) < TOP.wide + 0.4) return g; }
  return null;
}
/** The gate she stands before, and how far it is. */
export function nearest(x, z, within = 11) { let best = null, d = within; for (const g of GATES) { const q = Math.hypot(x - g.x, z - g.z); if (q < d) { d = q; best = g; } } return best; }
/** The rope round the edge, from gate to gate, as lists of points. It leaves room for the two lifts. */
export function edge() {
  const list = [...GATES].sort((a, b) => a.turn - b.turn), post = (g, s) => [g.x + s * g.dz * TOP.wide, g.z - s * g.dx * TOP.wide], out = [];
  for (let i = 0; i < list.length; i++) {
    const a = list[i], b = list[(i + 1) % list.length], from = post(a, 1), to = post(b, -1), way = [from]; let t0 = a.turn, t1 = b.turn; if (t1 < t0) t1 += Math.PI * 2;
    if (a.run.id === 'green') out.push([from, [26, -4.6], [47, -3.2], [50.4, 1.2]], [[62, 1], [63, -14], [54, -32], to]);         // round the chairlift
    else if (b.run.id === 'green') out.push([from, [-54, -32], [-64, -14], [-63, 0]], [[-49.6, 1.2], [-46, -3.2], [-26, -4.6], to]); // and the gondola
    else { for (let k = 1; k < 4; k++) { const t = t0 + (t1 - t0) * k / 4; way.push([TOP.x + Math.sin(t) * (TOP.r + 1.6), TOP.z + Math.cos(t) * (TOP.r + 1.6)]); } out.push([...way, to]); }
  }
  return out;
}

/** The mountain as it is on the maps: `[x, y]` 0 to 1 across and down, from the top to the village. */
const WIDTH = { green: 0, blue: 0.13, black: 0.215, harold: 0.3, rope: 0.385, washboard: -0.15, quiet: -0.27, throat: -0.38 }; // how far out to the side each goes
export const PEAK = [0.5, 0.2], TOWN = [0.5, 0.93];
export function pathOf(run) {
  const { turn } = gateOf(run.id), k = WIDTH[run.id], far = Math.abs(turn) / Math.PI, pts = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, bulge = k * Math.sin(Math.PI * Math.min(1, t * 1.06)) ** 0.8, wave = 0.018 * Math.sin(t * 13 + turn * 3) * Math.sin(Math.PI * t);
    const start = 0.13 * Math.max(0, far - 0.55) * Math.sin(Math.PI * Math.min(1, t * 3.2)) * (t < 0.3125 ? 1 : 0); // round the back first
    pts.push([PEAK[0] + 0.055 * Math.sin(turn) * (1 - t) + bulge + wave, PEAK[1] + 0.028 * Math.cos(turn) * (1 - t) + (TOWN[1] - PEAK[1]) * t ** (1 + 0.35 * far) - start]);
  }
  return pts;
}
/** Draws it. `on`: the run she is on, `u`: how far down it. */
export function drawMountain(c, w, h, { on = null, names = true } = {}) {
  const X = (x) => x * w, Y = (y) => y * h, u = Math.min(w, h) / 640, line = (pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)))); };
  c.fillStyle = '#bcd6e6'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#a9c4d6'; line([[0, 1], [0, 0.42], [0.1, 0.3], [0.17, 0.38], [0.26, 0.24], [0.4, 0.44], [0.62, 0.42], [0.74, 0.22], [0.84, 0.36], [0.93, 0.27], [1, 0.4], [1, 1]]); c.fill();
  c.fillStyle = '#f7fafc'; line([[0, 1], [0.0, 0.86], [0.08, 0.62], [0.2, 0.4], [0.33, 0.22], [0.43, 0.13], [0.57, 0.13], [0.68, 0.22], [0.8, 0.4], [0.92, 0.62], [1, 0.86], [1, 1]]); c.fill();
  c.fillStyle = '#dfe9f0'; line([[0.57, 0.13], [0.68, 0.22], [0.8, 0.4], [0.92, 0.62], [1, 0.86], [1, 1], [0.78, 1], [0.7, 0.6], [0.62, 0.34]]); c.fill();
  let n = 7; const r = () => (n = (n * 16807) % 2147483647) / 2147483647, ways = RUNS.map(pathOf); c.fillStyle = '#5b7f72';
  for (let i = 0; i < 260; i++) { const x = r(), y = 0.3 + 0.62 * r(), s = (5 + 5 * r()) * u; if (Math.abs(x - 0.5) > 0.09 + 0.58 * (y - 0.13) || ways.some((p) => p.some(([a, b]) => Math.hypot((a - x) * w, (b - y) * h) < 17 * u))) continue; c.beginPath(); c.moveTo(X(x), Y(y) - s * 1.7); c.lineTo(X(x) + s * 0.7, Y(y)); c.lineTo(X(x) - s * 0.7, Y(y)); c.fill(); }
  c.strokeStyle = '#23262c'; c.lineWidth = 2.5 * u; c.setLineDash([9 * u, 6 * u]); for (const s of [0.025, -0.025]) { line([[PEAK[0] + s, PEAK[1] + 0.02], [TOWN[0] + s * 1.6, TOWN[1] - 0.02]]); c.stroke(); } c.setLineDash([]);
  c.lineJoin = c.lineCap = 'round';
  RUNS.forEach((run, i) => { const mine = on === run.id; c.globalAlpha = on && !mine ? 0.4 : 1; c.setLineDash([]); c.strokeStyle = '#fff'; c.lineWidth = (mine ? 17 : 11) * u; line(ways[i]); c.stroke(); c.setLineDash(run.off ? [13 * u, 12 * u] : []); c.strokeStyle = run.color; c.lineWidth = (mine ? 11 : 7) * u; c.stroke(); }); c.setLineDash([]); c.globalAlpha = 1;
  c.fillStyle = '#23262c'; c.beginPath(); c.arc(X(PEAK[0]), Y(PEAK[1]), 11 * u, 0, 7); c.fill(); c.fillStyle = '#ffd89a'; c.beginPath(); c.arc(X(PEAK[0]), Y(PEAK[1]), 6 * u, 0, 7); c.fill();
  c.fillStyle = '#7a4a34'; for (const [dx, s] of [[-0.035, 1], [0, 1.4], [0.037, 0.95]]) { const x = X(TOWN[0] + dx), y = Y(TOWN[1] + 0.035), q = 13 * u * s; c.fillRect(x - q, y - q, q * 2, q); c.beginPath(); c.moveTo(x - q * 1.3, y - q); c.lineTo(x, y - q * 2); c.lineTo(x + q * 1.3, y - q); c.fill(); }
  if (!names) return;
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${21 * u}px "Trebuchet MS", sans-serif`;
  RUNS.forEach((run, i) => { const [x, y] = ways[i][[35, 31, 23, 11, 27, 17, 14, 21][i]], text = `${run.sign} ${run.name}`, half = c.measureText(text).width / 2 + 9 * u, px = Math.min(w - half - 4 * u, Math.max(half + 4 * u, X(x))); c.globalAlpha = on && on !== run.id ? 0.55 : 1; c.fillStyle = run.color; c.fillRect(px - half, Y(y) - 15 * u, half * 2, 30 * u); c.fillStyle = '#fff'; c.fillText(text, px, Y(y) + u); }); c.globalAlpha = 1;
}
