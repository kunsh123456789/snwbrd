/** What can be carved out of the block of ice: each says whether a place belongs to it. x from -1 to 1, y from -1 (foot) to 1.3. */
const ball = (x, y, a, b, rx, ry = rx) => ((x - a) / rx) ** 2 + ((y - b) / ry) ** 2 < 1;
export const GRID = { w: 15, h: 18 };
export const SHAPES = [
  { id: 'pig', name: 'A pig', in: (x, y) => ball(x, y, 0, 0.1, 0.78, 0.7) || ball(x, y, -0.55, 0.85, 0.24, 0.32) || ball(x, y, 0.55, 0.85, 0.24, 0.32) || (y < -0.4 && y > -1 && Math.abs(Math.abs(x) - 0.42) < 0.2) },
  { id: 'heart', name: 'A heart', in: (x, y) => { const u = x * 1.25, v = y * 1.12 - 0.12; return (u * u + v * v - 0.72) ** 3 - u * u * v ** 3 * 1.1 < 0 || (y < -0.75 && Math.abs(x) < 0.39); } },
  { id: 'snowman', name: 'A snowman', in: (x, y) => ball(x, y, 0, -0.5, 0.62, 0.52) || ball(x, y, 0, 0.25, 0.44, 0.4) || ball(x, y, 0, 0.8, 0.3, 0.3) || (y > 0.98 && Math.abs(x) < 0.26) || (y > 0.9 && y < 1.04 && Math.abs(x) < 0.46) },
  { id: 'cup', name: 'A trophy', in: (x, y) => (y > 0.15 && Math.abs(x) < 0.52 && y < 1.2) || ball(x, y, 0, 0.2, 0.52, 0.45) || (Math.abs(x) < 0.12 && y > -0.8) || (y < -0.65 && Math.abs(x) < 0.5) || (ball(x, y, 0, 0.7, 0.86, 0.38) && !ball(x, y, 0, 0.7, 0.68, 0.22)) },
  { id: 'crown', name: 'A crown', in: (x, y) => Math.abs(x) < 0.85 && y > -0.7 && y < (0.15 + 0.85 * Math.abs(((x * 1.5 + 9) % 1) * 2 - 1)) },
];
export const shape = (id) => SHAPES.find((s) => s.id === id);
/** The cells of a shape, [row][column]. */
export const cellsOf = (s) => Array.from({ length: GRID.h }, (_, j) => Array.from({ length: GRID.w }, (_, i) => !!s.in(((i + 0.5) / GRID.w - 0.5) * 2, 1.3 - ((j + 0.5) / GRID.h) * 2.3)));
/** 0 to 100: how much of what does not belong is gone, less what should have stayed. */
export function rate(want, left) { let off = 0, gone = 0, on = 0, lost = 0; want.forEach((r, j) => r.forEach((w, i) => { if (w) { on++; if (!left[j][i]) lost++; } else { off++; if (!left[j][i]) gone++; } })); return Math.max(0, Math.round(100 * (gone / off - 1.5 * lost / on))); }
export const pack = (left) => left.map((r) => r.reduce((n, on, i) => n + (on ? 2 ** i : 0), 0));
