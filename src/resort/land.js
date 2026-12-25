import { TERRACE } from './runs.js';
import { LEVELS, LOW, tiers } from './runs.js';
export { LEVELS, LOW, tiers };

/**
 * The lie of the land in the village, in its own axes: x to the right as you look up the hill, z down the valley. It goes down
 * in four broad steps with slopes between them, and has a hill, a half-pipe, rollers and ramps to ride. Everything reads this:
 * the snow you see, the snow she rides on, the houses, and the people's feet. Heights are metres above the terrace by the finish.
 */
export const LIMITS = { x: [-122, 122], z: [-66, 258] };
/** The snow's own patch: a little more than anybody can reach. */
export const YARD = { half: 128, z0: -80, z1: 262 };
export const SIZE = [292, 380], MID = 96;                // m of the sheet drawn from far off, and the z of its middle
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Ramps: from the middle of their foot, `rot` is the way they send you (0 is down the valley). */
export const RAMPS = [
  { x: -15, z: -18, rot: 0, w: 5.5, run: 7, high: 1.35 },
  { x: 29, z: -18, rot: 0.06, w: 5.5, run: 7, high: 1.35 },
  { x: -58, z: 94, rot: 0, w: 6, run: 8, high: 1.6 },
  { x: 0, z: 187, rot: 0, w: 7, run: 8, high: 1.6 },
  { x: 90, z: 73, rot: 0, w: 5.5, run: 7, high: 1.4 },
  { x: -96, z: 30, rot: 0, w: 5.5, run: 7.5, high: 1.6 },
  { x: 98, z: 148, rot: 0, w: 5.5, run: 7.5, high: 1.6 },
  { x: -40, z: 218, rot: Math.PI / 2, w: 5.5, run: 7.5, high: 1.5 },
];
/** Strips that throw you along the way they point. The two lanes at the sides go back up the valley. */
export const BOOSTS = [
  ...[242, 200, 158, 116, 74, 32, -8].flatMap((z) => [{ x: 112, z, rot: Math.PI }, { x: -112, z, rot: Math.PI }]),
  { x: -15, z: -30, rot: 0 }, { x: 29, z: -30, rot: 0.06 }, { x: -58, z: 80, rot: 0 }, { x: 0, z: 176, rot: 0 }, { x: 0, z: 126, rot: 0 },
  { x: -96, z: 16, rot: 0 }, { x: 98, z: 134, rot: 0 }, { x: 66, z: 28, rot: 0.8 }, { x: 64, z: 82, rot: 0 }, { x: -53, z: 218, rot: Math.PI / 2 }, { x: 32, z: 218, rot: Math.PI },
];
export const PAD = { hw: 1.7, hd: 3 };                    // m, half a strip across and along
export const HILL = { x: 90, z: 50, r: 31, high: 6 };
export const PIPE = { x: 64, z0: 88, z1: 134, floor: 4.5, wall: 10, deck: 11.5, foot: 18, high: 3 };
export const ROLLERS = [{ x: 47, z0: 138, z1: 183, half: 5, long: 9, high: 0.75 }, { x: 74, z0: -28, z1: 8, half: 6, long: 9, high: 0.7 }];

/** The ice slide, once it has been paid for (build/plans.js): the middle of it from its top down, how high it begins, how wide the ice is and how far out the banks go. */
export const SLIDE = { on: false, high: 4, half: 1.7, bank: 1.05, edge: 3, line: [], long: 0 };
{ const at = [[-23, 141], [-23.2, 150], [-25.6, 156], [-26.5, 162], [-26, 168], [-29.5, 175], [-26.5, 182], [-27.5, 188], [-31, 193], [-33, 199]]; // rounded off between these
  const cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3), P = (i) => at[Math.min(at.length - 1, Math.max(0, i))];
  for (let i = 0; i < at.length - 1; i++) for (let j = 0; j < 4; j++) SLIDE.line.push([0, 1].map((k) => cat(P(i - 1)[k], P(i)[k], P(i + 1)[k], P(i + 2)[k], j / 4))); SLIDE.line.push(at.at(-1));
  let u = 0; SLIDE.line.forEach((p, i) => { if (i) u += Math.hypot(p[0] - SLIDE.line[i - 1][0], p[1] - SLIDE.line[i - 1][1]); p.push(u); }); SLIDE.long = u; }
/** Metres down it and away from its middle, or null where it is not. */
export function slideAt(x, z) {
  if (!SLIDE.on || x < -42 || x > -14 || z < 126 || z > 203) return null; let best = 1e9, u = 0;
  for (let i = 1; i < SLIDE.line.length; i++) { const [ax, az, au] = SLIDE.line[i - 1], [bx, bz, bu] = SLIDE.line[i], dx = bx - ax, dz = bz - az, k = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)), d = Math.hypot(x - ax - dx * k, z - az - dz * k); if (d < best) { best = d; u = au + (bu - au) * k; } }
  return [u, best];
}
/** The snow heaped up for it. */
export function heaped(x, z) {
  const at = slideAt(x, z); if (!at) return 0; const [u, d] = at, t = u / SLIDE.long, h = SLIDE.high * (1 - step(0.04, 0.8, t)), out = 1.6 + 0.6 * h, end = 1 - step(0.86, 1, t); if (d > SLIDE.edge + out) return 0;
  return (h + SLIDE.bank * step(SLIDE.half * 0.55, SLIDE.edge, d) * end) * (1 - step(SLIDE.edge, SLIDE.edge + out, d));
}

/** Metres along (from the foot) and across, for something that points along `rot`. */
export function along(o, x, z) { const s = Math.sin(o.rot), c = Math.cos(o.rot), dx = x - o.x, dz = z - o.z; return [dx * s + dz * c, dx * c - dz * s]; }
export const rise = (r, u) => r.high * clamp(u / r.run) ** 1.6;
/** The snow banked up round the edge. */
const rim = (x, z) => 0.9 * step(0, 3, Math.max(Math.abs(x) - 123, z - 259));

/** The land without its ramps. */
export function bare(x, z) {
  let h = 0;
  { const d = Math.hypot(x - HILL.x, z - HILL.z) / HILL.r; if (d < 1) h = HILL.high * 0.5 * (1 + Math.cos(Math.PI * d)); }
  { const P = PIPE, d = Math.abs(x - P.x); if (d < P.foot && z > P.z0 && z < P.z1) { const k = d < P.floor ? 0 : d < P.wall ? ((d - P.floor) / (P.wall - P.floor)) ** 2 : 1 - step(P.deck, P.foot, d); h = Math.max(h, P.high * k * step(P.z0, P.z0 + 9, z) * (1 - step(P.z1 - 9, P.z1, z))); } }
  for (const r of ROLLERS) if (z > r.z0 && z < r.z1) { const v = Math.abs(x - r.x); if (v < r.half + 3) h = Math.max(h, r.high * 0.5 * (1 - Math.cos(((z - r.z0) / r.long) * 2 * Math.PI)) * (1 - step(r.half, r.half + 3, v))); }
  return tiers(z) + h + heaped(x, z) + rim(x, z);
}
/** The ramp under x, z, if any: a little is added past the lip and the sides, so that a grid of half metres has the edge where it is drawn. */
export function rampAt(x, z, more = 0) {
  for (const r of RAMPS) { if (Math.abs(x - r.x) + Math.abs(z - r.z) > 16) continue; const [u, v] = along(r, x, z); if (u > 0 && u < r.run + more && Math.abs(v) < r.w / 2 + more) return { r, u, v }; }
  return null;
}
export function land(x, z) { const on = rampAt(x, z, 0.45); return bare(x, z) + (on ? rise(on.r, on.u) : 0); }
/** The same for the sheet seen from far off: past the edge it dives under the hillside. */
export function sheet(x, z) { const out = Math.max(Math.abs(x) - YARD.half, YARD.z0 - z, z - YARD.z1); return bare(x, z) - 0.15 * step(0, 2, out) - 6 * step(5, 14, out); } // the land outside (wild/) takes over
/** Boards or a boost strip here: nothing of the snow shows, and the board runs on something hard. */
export function decked(x, z) {
  if (rampAt(x, z, 0.3)) return true;
  { const s = slideAt(x, z); if (s && s[1] < SLIDE.half + 0.3 && s[0] < SLIDE.long * 0.98) return true; }
  return BOOSTS.some((b) => { if (Math.abs(x - b.x) + Math.abs(z - b.z) > 6) return false; const [u, v] = along(b, x, z); return Math.abs(u) < PAD.hd + 0.3 && Math.abs(v) < PAD.hw + 0.3; });
}
export const world = (x, z) => TERRACE.y + land(x, z - TERRACE.z);
