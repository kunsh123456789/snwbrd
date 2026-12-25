import { CAVE, outOf, sway } from './sites.js';

/**
 * What of the places out there is hard, and what of them can be slid along. For each kind: `posts` [u, v, m across, m high], `boxes` [u, v, half across,
 * half up, half along, m over the snow, turned], `line` a rail or a cable through points [u, v, m over the snow], and `find`: where somebody would hide something.
 */
const TRACK = (u) => 4.5 * Math.sin(u / 24);
export const PYLONS = [-62, -20, 22, 64], CHAIRS = [[-41, 0], [1, 1], [43, 0]];
const along = (from, to, by, make) => { const out = []; for (let u = from; u <= to + 1e-6; u += by) out.push(make(u)); return out; };
export const BUILT = {
  arch: { posts: [[0, 13.5, 3.1, 15], [0, -13.5, 3.1, 15]], find: [3, 9] },
  plane: { boxes: [[0, 1.95, 0.16, 1.5, 13, 1.3], [0, -1.95, 0.16, 1.5, 13, 1.3]], posts: [[-33, -13, 1.5, 7], [23, 10, 1.3, 2.6]], find: [6, 0] },
  fall: { find: [34, 9] },
  village: { posts: [[-8, -36, 2, 13]], find: [8, 1] },
  train: { boxes: [[37, 15, 1.7, 1.9, 5.4, 1.7]], line: { kind: 'rail', pts: along(-66, 74, 2, (u) => [u, TRACK(u), 0.06 + 0.7 * Math.min(1, (u + 66) / 10)]) }, find: [47, 11] },
  cave: { find: [CAVE.end + 26, 14] },
  lift: { posts: PYLONS.map((u) => [u, 2.6, 0.42, 10]), line: { kind: 'cable', pts: along(-78, 76, 2, (u) => { const up = Math.min(1, (u + 78) / 18), k = (((u + 62) / 42) % 1 + 1) % 1; return [u, 0, 0.06 + up * up * (3 - 2 * up) * (2.5 - 5.2 * k * (1 - k))]; }) }, find: [70, 5] },
  wind: { find: [70, 3] },
};
export const track = TRACK;

/** The solid parts and the line of one place, in the world. `heightAt(x, z)`. */
export function stand(site, heightAt) {
  const B = BUILT[site.kind], yaw = Math.atan2(site.dir.x, site.dir.z), solids = [], put = (u, v) => { const [x, z] = outOf(site, u, v); return { x, z, y: heightAt(x, z) }; };
  for (const [u, v, r, tall] of B.posts ?? []) solids.push({ ...put(u, v), r, tall });
  for (const [u, v, hx, hy, hz, up, turn = 0] of B.boxes ?? []) { const steps = Math.max(1, Math.round(hz / 2.4)); for (let i = 0; i < steps; i++) { const at = u + ((i + 0.5) / steps * 2 - 1) * hz, p = put(at, v); solids.push({ ...p, y: p.y + up, hx, hy, hz: hz / steps + 0.1, yaw: yaw + turn }); } } // in pieces, each on its own bit of the slope
  let line = null; if (B.line) { let pts = B.line.pts.map(([u, v, h]) => { const p = put(u, v); return [p.x, p.y + h, p.z]; }); if (pts.at(-1)[2] < pts[0][2]) pts = pts.reverse(); line = { kind: B.line.kind, pts }; }
  const [u, v] = B.find; return { site, solids, line, find: put(u, v) };
}
/** The middle of the tunnel of a cave, `u` from its middle down the hill: [x, y, z]. */
export function throat(site, u) { const [x, z] = outOf(site, u, sway(u)); return [x, site.y - site.slope * u - CAVE.under + CAVE.R, z]; }
