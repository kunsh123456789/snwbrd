import * as THREE from 'three';
import { GATES, WALLS } from './Layout.js';

const V = THREE.Vector3, { hypot, abs, min, max, cos, sin, atan2 } = Math, AHEAD = 105, SWING = [0, 0.14, -0.14, 0.3, -0.3, 0.46, -0.46], ASIDE = [0, 7, -7, 15, -15, 24, -24];

/** The hill, as a way: x across it and s metres down. */
export const hillWay = (ground, slope) => ({ e: new V(1, 0, 0), yaw: 0, point: (x, s, out = new V()) => ground.point(x, s, out), to: (p) => [p.x, slope.distanceAlong(p)] });
/** Anywhere else: a straight way from (x, z), heading `dir`. `level(x, z)`: how high the snow is. */
export function way(x, z, dir, level) {
  const { x: dx, z: dz } = dir; return { e: new V(dz, 0, -dx), yaw: atan2(dx, dz), dir, x, z, point: (a, s, out = new V()) => { const px = x + dx * s + dz * a, pz = z + dz * s - dx * a; return out.set(px, level(px, pz), pz); }, to: (p) => { const u = p.x - x, w = p.z - z; return [u * dz - w * dx, u * dx + w * dz]; } };
}

/**
 * A little of what the runs have, put out in the open land a hundred metres in front of her, the way she is going: a row of gates or a wall to ride, with boards to throw at beside it.
 * `land`: { level(x, z), trees(way, from, to, half) → [{ x, s, r }], shut(x, z, room) }. `kind`: 'gates', 'wall' or 'boards'. Null where there is no room for it.
 */
export function course(x, z, dir, kind, land, rand = Math.random) {
  for (const a of SWING) {
    const d = { x: dir.x * cos(a) + dir.z * sin(a), z: dir.z * cos(a) - dir.x * sin(a) }, w = way(x, z, d, land.level), long = kind === 'wall' ? WALLS.long + 40 : GATES.most * GATES.every, to = AHEAD + long, near = land.trees(w, AHEAD - 24, to + 12, 42), at = new V();
    const high = (u, s) => w.point(u, s, at).y, open = (u, s) => { w.point(u, s, at); return !land.shut(at.x, at.z, false); }, free = (u, from, end, half) => !near.some((t) => t.s > from && t.s < end && abs(t.x - u) < half + t.r);
    const boards = (taken) => { const out = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) { const s = AHEAD + 8 + (i + rand()) * (long - 12) / 5, u = taken + (rand() < 0.5 ? -1 : 1) * (5 + 7 * rand()); if (!free(u, s - 4, s + 2, 1.3) || !open(u, s) || (kind === 'wall' && s < AHEAD + WALLS.long + 8)) continue; out.push({ x: u, s }); break; } return out; };
    for (const u0 of ASIDE) {
      if (kind === 'boards') { const b = boards(u0); if (b.length > 2) return { way: w, walls: [], rows: [], boards: b, from: AHEAD, to }; continue; }
      if (kind === 'gates') {
        const wave = rand() * 6.28, row = []; for (let i = 0; i < GATES.most; i++) { const s = AHEAD + i * GATES.every, u = u0 + 1.5 * sin(s / 26 + wave), up = high(u, s) - high(u, s - 6), level = abs(high(u - 2, s) - high(u + 2, s)); if (!open(u, s) || !free(u, s - 7, s + 3, 2.6) || abs(up) > 5 || level > 1.6) break; row.push({ x: u, s }); }
        if (row.length >= GATES.least) return { way: w, walls: [], rows: [row], boards: boards(u0).filter((b) => !row.some((g) => abs(g.s - b.s) < 9 && abs(g.x - b.x) < 4)), from: AHEAD, to };
        continue;
      }
      for (const side of rand() < 0.5 ? [1, -1] : [-1, 1]) {
        const u = u0 + side * 4, a_ = AHEAD, b_ = AHEAD + WALLS.long, ya = high(u, a_), yb = high(u, b_); let bent = 0, ok = true; for (let i = 0; i <= 6 && ok; i++) { const s = a_ + (b_ - a_) * i / 6; bent = max(bent, abs(high(u, s) - ya - (yb - ya) * i / 6)); ok = open(u, s) && abs(high(u - side * 2, s) - high(u + side * 2, s)) < 1.5; }
        if (!ok || bent > 0.55 || abs(yb - ya) > 0.7 * WALLS.long || !free(u + side * 1.5, a_ - 6, b_ + 3, 3.4) || !free(u - side * 2, a_ - 20, b_ + 14, 2.6)) continue;
        return { way: w, walls: [{ a: { x: u, s: a_ }, b: { x: u, s: b_ }, side, kind: rand() < 0.35 ? 'cabin' : 'rock', tall: WALLS.tall }], rows: [], boards: boards(u - side * 3), from: AHEAD, to };
      }
    }
  }
  return null;
}
/** Which way she would rather go from here: on, and down. */
export function heading(v, down) { const l = hypot(v.x, v.z) || 1, k = min(0.55, down.steep * 1.6), x = v.x / l * (1 - k) + down.x * k, z = v.z / l * (1 - k) + down.z * k, n = hypot(x, z) || 1; return { x: x / n, z: z / n }; }
