import { dice, heightAt } from './Wild.js';
import { downhill, onTarn, outside, steepness, tarnAt, woods } from './land.js';

const DEN = 88, SEEN = 150, MOST = 16;                  // m between one lot of animals and the next; m from her at which they are there at all; at once
/** Who lives out there. `n`: how many together; `near`: m at which they mind her; `far`: m at which they notice; `fast`: m/s. */
export const KINDS = {
  hare: { name: 'Snow hare', n: [1, 3], near: 14, far: 28, fast: 12.5 },
  fox: { name: 'White fox', n: [1, 1], near: 24, far: 40, fast: 21 },
  deer: { name: 'Reindeer', n: [2, 4], near: 22, far: 45, fast: 14 },
  penguin: { name: 'Lost penguins', n: [4, 6], near: 20, far: 34, fast: 15 },
  owl: { name: 'Snowy owl', n: [1, 1], near: 17, far: 40, fast: 11 },
  marmot: { name: 'Marmot', n: [2, 4], near: 10, far: 26, fast: 0 },
  seal: { name: 'Lake seal', n: [2, 3], near: 12, far: 40, fast: 0 },
};
const MEET = 19;                                        // m at which she has met them
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

/** Who lives in one square of the land: the same ones every time. */
export function den(i, j) {
  const rand = dice(i, j, 5), x = (i + 0.2 + 0.6 * rand()) * DEN, z = (j + 0.2 + 0.6 * rand()) * DEN, roll = rand(), pick = rand(), lake = tarnAt(x, z);
  if (lake && Math.floor(lake.x / DEN) === i && Math.floor(lake.z / DEN) === j) return lot(pick < 0.6 ? 'seal' : 'penguin', lake.x, lake.z, rand, 7); // somebody is always out on the ice
  if (outside(x, z) < 75 || roll > 0.6) return [];
  const deep = woods(x, z) > 0.45, kind = deep ? (pick < 0.45 ? 'deer' : pick < 0.72 ? 'owl' : 'fox') : pick < 0.3 ? 'hare' : pick < 0.5 ? 'marmot' : pick < 0.68 ? 'fox' : pick < 0.86 ? 'penguin' : 'deer';
  return lot(kind, x, z, rand, kind === 'deer' ? 5 : 3);
}
function lot(kind, x, z, rand, wide) {
  const [a, b] = KINDS[kind].n, n = a + Math.floor(rand() * (b - a + 1)), out = [];
  for (let k = 0; k < n; k++) { const t = k * 2.4 + rand(), r = n > 1 ? wide * (0.35 + 0.65 * rand()) : 0, px = x + Math.sin(t) * r, pz = z + Math.cos(t) * r; if (steepness(px, pz, 1) > 0.7) continue; out.push({ kind, x: px, z: pz, turn: rand() * 6.28, size: 0.88 + 0.24 * rand(), beat: rand() * 9 }); }
  return out;
}

/**
 * The wild animals round her. Nobody is ever hurt: they mind her long before she is there, and what she would ride into gets out of the way.
 * `on(kind)`: she has come close to one, once for each time she comes by.
 */
export class Animals {
  constructor({ on = () => {}, things = () => [] } = {}) { Object.assign(this, { on, things, dens: new Map(), all: [], at: { x: 1e9, z: 1e9 }, quiet: 0 }); }
  clear() { this.dens.clear(); this.all.length = 0; this.at.x = 1e9; }

  /** Who is about, looked through again every few metres. */
  gather(x, z) {
    this.at = { x, z }; const n = Math.ceil(SEEN / DEN), I = Math.floor(x / DEN), J = Math.floor(z / DEN), all = [];
    for (let j = J - n; j <= J + n; j++) for (let i = I - n; i <= I + n; i++) { const key = `${i},${j}`; let d = this.dens.get(key); if (!d) this.dens.set(key, d = den(i, j).map((a) => ({ ...a, home: { x: a.x, z: a.z }, y: heightAt(a.x, a.z), up: 0, v: 0, way: a.turn, state: 'calm', t: 0, look: 0, run: 0, pitch: 0 }))); all.push(...d); }
    for (const [key] of this.dens) { const [i, j] = key.split(','); if (Math.abs(i - I) > n + 2 || Math.abs(j - J) > n + 2) this.dens.delete(key); }
    this.all = all.filter((a) => Math.hypot(a.x - x, a.z - z) < SEEN).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)).slice(0, MOST);
  }

  /** `p`, `v`: where she is and how she goes. */
  update(dt, p, v) {
    if (Math.hypot(p.x - this.at.x, p.z - this.at.z) > 12) this.gather(p.x, p.z); this.quiet -= dt;
    for (const a of this.all) {
      const dx = p.x - a.x, dz = p.z - a.z, d = Math.hypot(dx, dz) || 0.01, K = KINDS[a.kind]; a.t += dt; a.beat += dt; a.d = d; a.look += ((d < K.far ? 1 : 0) - a.look) * Math.min(1, 5 * dt); a.to = Math.atan2(dx, dz);
      if (d < MEET && !a.met) { for (const b of this.all) if (b.kind === a.kind && Math.hypot(b.x - a.x, b.z - a.z) < 30) b.met = true; this.on(a.kind); }
      this[a.kind](a, dt, p, v, d, K);
      if (a.v > 0.05) this.go(a, dt, p, v);
      else if (a.state !== 'fly') a.y = a.y0 ??= heightAt(a.x, a.z);
    }
  }
  /** One step along its way, round the trees and round her. */
  go(a, dt, p, v) {
    let x = a.x + Math.sin(a.way) * a.v * dt, z = a.z + Math.cos(a.way) * a.v * dt;
    if (a.state !== 'fly') for (const t of this.things()) { const ex = x - t.x, ez = z - t.z, r = Math.hypot(ex, ez), room = t.kind === 'tree' ? 1.1 : 0.6 + 0.6 * t.size; if (r < room && r > 0) { x = t.x + ex / r * room; z = t.z + ez / r * room; } }
    const ex = x - p.x, ez = z - p.z, r = Math.hypot(ex, ez), fast = Math.hypot(v.x, v.z); if (r < 2 && a.state !== 'fly' && fast > 0.5) { const side = Math.sign(ex * v.z - ez * v.x) || 1; x = p.x + ex + side * v.z / fast * (2 - r) * Math.min(1, 9 * dt); z = p.z + ez - side * v.x / fast * (2 - r) * Math.min(1, 9 * dt); }
    a.x = x; a.z = z; a.run += a.v * dt; a.y0 = null; const y = heightAt(x, z); if (a.state !== 'fly') a.y = y; const e = 0.6, ahead = heightAt(x + Math.sin(a.way) * e, z + Math.cos(a.way) * e); a.pitch += (Math.atan2(y - ahead, e) - a.pitch) * Math.min(1, 9 * dt); a.turn = turnTo(a.turn, a.way, Math.min(1, 9 * dt));
  }
  set(a, state) { a.state = state; a.t = 0; }
  /** Speed up or slow down to `v`. */
  pace(a, v, dt, k = 3) { a.v += (v - a.v) * Math.min(1, k * dt); if (v === 0 && a.v < 0.25) { a.v = 0; a.pitch *= 0.9; } }

  hare(a, dt, p, v, d, K) { // off in zigzags
    if (d < K.near && a.state === 'calm') { this.set(a, 'run'); a.side = Math.random() < 0.5 ? -1 : 1; }
    if (a.state === 'run') { a.way = turnTo(a.way, a.to + Math.PI + 0.75 * a.side * Math.sign(Math.sin(a.t * 4.2)), Math.min(1, 7 * dt)); this.pace(a, K.fast, dt, 6); if (a.t > 3.2 && d > 20) this.set(a, 'calm'); } else this.pace(a, 0, dt, 5);
  }
  fox(a, dt, p, v, d, K) { // races her for a while
    const fast = Math.hypot(v.x, v.z);
    if (a.state === 'calm' && d < K.near && fast > 5 && !(a.tired > a.beat)) { this.set(a, 'race'); a.side = Math.sign((a.x - p.x) * v.z - (a.z - p.z) * v.x) || 1; }
    if (a.state === 'race') {
      const f = fast || 1, x = p.x + v.x / f * 5 + a.side * v.z / f * 4.2, z = p.z + v.z / f * 5 - a.side * v.x / f * 4.2, ex = x - a.x, ez = z - a.z, off = Math.hypot(ex, ez); a.way = turnTo(a.way, Math.atan2(ex + v.x * 0.5, ez + v.z * 0.5), Math.min(1, 6 * dt));
      this.pace(a, clamp(fast + (ex * v.x + ez * v.z) / f * 0.9, 2, K.fast), dt, 5); if (a.t > 14 || fast < 2.5 || off > 45) { this.set(a, 'calm'); a.tired = a.beat + 25; }
    } else this.pace(a, 0, dt, 2.5);
  }
  deer(a, dt, p, v, d, K) { // away to the side, all of them
    if (d < K.near && a.state === 'calm') for (const b of this.all) if (b.kind === 'deer' && b.state === 'calm' && Math.hypot(b.x - a.x, b.z - a.z) < 18) { this.set(b, 'run'); b.t = -0.25 * Math.random(); const side = Math.sign((a.x - p.x) * v.z - (a.z - p.z) * v.x) || 1; b.goal = Math.atan2(v.x, v.z) + side * (0.8 + 0.25 * Math.random()); }
    if (a.state === 'run') { if (a.t > 0) { a.way = turnTo(a.way, a.goal, Math.min(1, 4 * dt)); this.pace(a, K.fast, dt, 3); } if (a.t > 4.5 && d > 24) this.set(a, 'calm'); } else this.pace(a, 0, dt, 2);
  }
  penguin(a, dt, p, v, d, K) { // down on their bellies, and off after her
    if (d < K.near && a.state === 'calm' && Math.hypot(v.x, v.z) > 3) { this.set(a, 'slide'); a.t = -0.9 * Math.random(); a.goal = 0.5 * (Math.random() - 0.5); }
    if (a.state === 'slide') {
      if (a.t > 0) { const w = downhill(a.x, a.z, 5), f = Math.hypot(v.x, v.z) || 1; a.way = turnTo(a.way, Math.atan2(w.x + 0.8 * v.x / f, w.z + 0.8 * v.z / f) + a.goal, Math.min(1, 2.5 * dt)); this.pace(a, clamp(4 + 28 * w.steep, 4, K.fast), dt, 1.2); }
      if (a.t > 11 || (a.t > 4 && d > 40)) this.set(a, 'calm');
    } else { this.pace(a, 0, dt, 1.4); }
  }
  owl(a, dt, p, v, d, K) { // up, over her head, and down again further on
    if (a.state === 'calm' && d < K.near) { this.set(a, 'fly'); a.y1 = a.y; }
    if (a.state === 'fly') {
      const end = a.t > 7; if (!end) a.way = turnTo(a.way, Math.atan2(v.x, v.z) + 0.5 * Math.sin(a.t), Math.min(1, 1.6 * dt)); this.pace(a, end ? 5 : clamp(Math.hypot(v.x, v.z) + 2, K.fast, 24), dt, 2);
      const under = heightAt(a.x, a.z), high = end ? 0 : 5.5; a.up += (high - a.up) * Math.min(1, (end ? 1.3 : 1.5) * dt); a.y1 += (under - a.y1) * Math.min(1, 4 * dt); a.y = Math.max(under, a.y1) + a.up; if (end && a.up < 0.25) { a.up = 0; a.y = under; this.set(a, 'calm'); }
    } else { this.pace(a, 0, dt, 9); }
  }
  marmot(a, dt, p, v, d, K) { // down the hole, and up again to see
    if (a.state === 'calm' && d < K.near) this.set(a, 'hide'); if (a.state === 'hide' && d > K.near + 3 && a.t > 1.6 + (a.beat % 1)) this.set(a, 'calm'); a.up += ((a.state === 'hide' ? -0.75 : 0) - a.up) * Math.min(1, 12 * dt); a.turn = turnTo(a.turn, a.to, Math.min(1, 6 * dt * a.look));
  }
  seal(a, dt, p, v, d) { // applause. When she comes straight at them they roll out of the way
    if (d < 5) { a.way = a.to + Math.PI; this.pace(a, 5, dt, 6); } else this.pace(a, 0, dt, 1.2); if (a.v < 0.3) a.turn = turnTo(a.turn, a.to, Math.min(1, 2 * dt * a.look)); if (a.v && !onTarn(a.x, a.z)) a.v *= 0.9;
  }
}
