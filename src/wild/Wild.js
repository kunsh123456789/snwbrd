import { RAPIER } from '../physics/PhysicsWorld.js';
import { Slope } from '../sim/Slope.js';
import { Bumps } from '../sim/Bumps.js';
import { blend } from '../sim/SnowMap.js';
import { RIDE_Y } from '../resort/runs.js';
import * as THREE from 'three';
import { Park } from '../sim/Park.js';
import { BOX, ground, outside, inVillage, downhill, woods, snowAt, steepness, onTarn, region, siteAt, siteNear } from './land.js';
import { stand } from './built.js';
import { into } from './sites.js';

export const CELL = 0.5, TILE = 32, SLOTS = 16, SIDE = TILE * SLOTS, TILE_M = TILE * CELL, REACH = 6; // m per cell; cells to a tile; tiles kept each way; m; tiles shown to each side of hers
export const CHUNK = 32; const KEEP = REACH + 1, SPOT = 56, SOLID = 42;  // and made ahead; m between one jump and the next; m of a patch of wood; m round her in which trees are solid
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
/** Dice for one place: the same place always throws the same. */
export function dice(i, j, n) { let a = (Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(n, 83492791)) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** What stands up from the snow: height at u metres from its foot. */
const SHAPES = {
  kicker: { run: [8, 11], high: [1.2, 2.3], half: [2.4, 3.4], long: (f) => f.run + 0.8, at: (f, u) => (u < f.run ? f.high * (u / f.run) ** 1.7 : f.high * (1 - step(f.run, f.run + 0.7, u))) },
  /** The wind has built the snow up, and then it falls away. */
  lip: { run: [20, 26], high: [1.6, 3.2], half: [9, 13], long: (f) => f.run + 1.6, at: (f, u) => (u < f.run ? f.high * step(0, f.run, u) : f.high * (1 - step(f.run, f.run + 1.5, u))) },
  /** Three soft steps down, one after another: hop, hop, hop. */
  pillows: { run: [7, 9], high: [1.1, 1.7], half: [4, 6], long: (f) => f.run + 15, at: (f, u) => { if (u < f.run) return f.high * step(0, f.run, u); u -= f.run; const n = Math.min(2, Math.floor(u / 5)), v = u - 5 * n; return f.high / 3 * (3 - n - step(3, 5, v) + 0.25 * Math.sin(Math.PI * Math.min(1, v / 3))); } },
  /** One big smooth roller, to float over. */
  roller: { run: [15, 19], high: [1.5, 2.4], half: [11, 16], long: (f) => f.run * 2, at: (f, u) => f.high * 0.5 * (1 - Math.cos(u / f.run * Math.PI)) },
  waves: { run: [12, 13], high: [0.7, 1.1], half: [6, 8], long: (f) => f.run * 3, at: (f, u) => f.high * 0.5 * (1 - Math.cos((u / f.run) * 2 * Math.PI)) },
};
const spots = new Map();
/** The jump in one square of the land, or null. `x`, `z`: its lip; `dir`: the way it sends her, down the hill. */
export function jumpIn(i, j) { // never on a cliff, or out onto a lake
  const key = `${i},${j}`; let f = spots.get(key); if (f !== undefined) return f; if (spots.size > 4000) spots.clear();
  const rand = dice(i, j, 1), kind = rand(), x = (i + 0.5) * SPOT + 24 * (rand() - 0.5), z = (j + 0.5) * SPOT + 24 * (rand() - 0.5), type = kind < 0.27 ? 'kicker' : kind < 0.38 ? 'lip' : kind < 0.46 ? 'waves' : kind < 0.56 ? 'pillows' : kind < 0.66 ? 'roller' : null; f = null;
  if (type && outside(x, z) > 55) { const S = SHAPES[type], dir = downhill(x, z); if (dir.steep > 0.13 && dir.steep < 0.62 && !onTarn(x + dir.x * 14, z + dir.z * 14) && !siteNear(x, z, 26) && snowAt(x, z).ice < 0.95 && region(x, z).kind !== 'glacier' && ![-14, -6, 0, 8].some((a) => steepness(x + dir.x * a, z + dir.z * a) > 0.8)) { f = { type, x, z, dir }; for (const k of ['run', 'high', 'half']) f[k] = lerp(...S[k], rand()); f.long = S.long(f); } }
  spots.set(key, f); return f;
}
/** All that could reach a place `r` m wide. */
export function jumpsNear(x, z, r = 0) { const out = [], a = r + 44; for (let j = Math.floor((z - a) / SPOT); j <= (z + a) / SPOT; j++) for (let i = Math.floor((x - a) / SPOT); i <= (x + a) / SPOT; i++) { const f = jumpIn(i, j); if (f && Math.hypot(f.x - x, f.z - z) < a) out.push(f); } return out; }
/** m from the foot of a jump, and to the side of its middle. */
const lie = (f, x, z) => { const dx = x - f.x, dz = z - f.z; return [dx * f.dir.x + dz * f.dir.z + f.run, Math.abs(dx * f.dir.z - dz * f.dir.x)]; };
export function rise(list, x, z) { let h = 0; for (const f of list) { const [u, v] = lie(f, x, z); if (u > 0 && u < f.long && v < f.half + 2) h += SHAPES[f.type].at(f, u) * (1 - step(f.half, f.half + 2, v)); } return h; }
export const heightAt = (x, z) => ground(x, z) + rise(jumpsNear(x, z), x, z);
/** Right where she rides through a landmark. */
const midst = (x, z) => { const s = siteNear(x, z, 0); if (!s) return false; const [u, v] = into(s, x, z); return Math.abs(u) < 60 && Math.abs(v) < 8; };

/** Trees and rocks of one patch: { kind, x, z, y, size, turn }. Never where a jump begins or lands. */
export function patch(i, j) {
  const rand = dice(i, j, 2), out = [], x0 = i * CHUNK, z0 = j * CHUNK; if (outside(x0 + CHUNK / 2, z0 + CHUNK / 2) < 14) return out;
  const jumps = jumpsNear(x0 + CHUNK / 2, z0 + CHUNK / 2, 34), free = (x, z, r) => outside(x, z) > (z < BOX.z0 - 15 ? 80 : 24) && !out.some((t) => Math.hypot(t.x - x, t.z - z) < r) && !jumps.some((f) => { const [u, v] = lie(f, x, z); return u > -26 && u < f.long + 34 && v < f.half + 4; });
  const land = region(x0 + CHUNK / 2, z0 + CHUNK / 2), giant = land.kind === 'forest' && land.w > 0.35, burnt = land.kind === 'burnt' && land.w > 0.3; // trees as tall as a church; or what the fire left of them
  for (let k = 0; k < (giant ? 20 : 13); k++) { const x = x0 + 1.5 + rand() * (CHUNK - 3), z = z0 + 1.5 + rand() * (CHUNK - 3), want = rand(), size = giant ? 1.9 + 1.5 * rand() : 0.75 + 0.75 * rand() + (rand() < 0.08 ? 0.5 : 0), turn = rand() * 6.28; if (want < 0.025 + 0.85 * woods(x, z) && free(x, z, giant ? 6.6 : 4.4) && !onTarn(x, z) && !midst(x, z) && steepness(x, z, 1.2) < 0.85) out.push({ kind: 'tree', x, z, size, turn, ...(burnt ? { burnt: true } : {}) }); }
  for (let k = 0; k < 2; k++) { const x = x0 + 2 + rand() * (CHUNK - 4), z = z0 + 2 + rand() * (CHUNK - 4), want = rand(), size = 0.7 + 2.1 * rand() ** 2, turn = rand() * 6.28; if (want < 0.16 && free(x, z, 3 + size) && !onTarn(x, z) && !siteNear(x, z, 0) && snowAt(x, z).ice < 0.5 && steepness(x, z, 1.2) < 0.85) out.push({ kind: 'rock', x, z, size, turn }); }
  for (const t of out) { t.y = ground(t.x, t.z) + rise(jumps, t.x, t.z); t.s = t.z - BOX.z0; }
  return out;
}

/** The snow out there: deep in some places, blown to ice in others. The same set of things a SnowMap has. */
class WildSnow {
  constructor() { this.cols = this.rows = SIDE; this.data = new Uint8Array(SIDE * SIDE * 4); /* powder, ice, ash, red dust */ this.version = 0; this.mode = 'mixed'; this.patches = { powder: [], ice: [] }; this.k = {}; }
  kind(x, z, out) { if (this.mode === 'mixed') return snowAt(x, z, out); out.powder = +(this.mode === 'powder'); out.ice = +(this.mode === 'ice'); return out; }
  sample(x, s, out = {}) { const k = this.kind(x, s + BOX.z0, this.k); return blend(k.powder, k.ice, out); }
  setMode(mode) { if (mode === this.mode) return; this.mode = mode; this.land?.forget(); }
}

/** The land round her, in tiles that are made ahead of her and forgotten behind her. It has what a hill's Terrain has, for the board, the snow and the camera. */
class Rolling {
  constructor(snow) {
    Object.assign(this, { snow, rolls: true, cols: SIDE, rows: SIDE, width: SIDE * CELL, length: SIDE * CELL, style: { groomed: 0.75, rails: false }, features: [], things: [], patches: snow.patches, version: 0 });
    this.heights = new Float32Array(SIDE * SIDE); this.look = new Float32Array(SIDE * SIDE * 4); this.tags = new Float64Array(SLOTS * SLOTS * 2).fill(NaN); this.fresh = new Set(); snow.land = this;
    this.mid = [NaN, NaN]; this.bounds = [0, 0, 0, 0]; this.order = []; for (let j = -KEEP; j <= KEEP; j++) for (let i = -KEEP; i <= KEEP; i++) this.order.push([i, j]); this.order.sort((a, b) => Math.max(Math.abs(a[0]), Math.abs(a[1])) - Math.max(Math.abs(b[0]), Math.abs(b[1])));
  }
  forget() { this.tags.fill(NaN); this.full = false; }
  slot(i, j) { return (j & (SLOTS - 1)) * SLOTS + (i & (SLOTS - 1)); }
  has(i, j) { const k = this.slot(i, j) * 2; return this.tags[k] === i && this.tags[k + 1] === j; }
  /** One tile: its heights, and for the picture how it slopes and what lies on it. */
  make(i, j) {
    const n = TILE + 2, H = this.edge ??= new Float32Array(n * n), x0 = i * TILE_M, s0 = j * TILE_M, jumps = jumpsNear(x0 + TILE_M / 2, s0 + BOX.z0 + TILE_M / 2, 12), slot = this.slot(i, j), k = this.kinds ??= {};
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const x = x0 + (a - 0.5) * CELL, z = s0 + (b - 0.5) * CELL + BOX.z0; H[b * n + a] = ground(x, z) - RIDE_Y + rise(jumps, x, z); }
    const ox = (i & (SLOTS - 1)) * TILE, oz = (j & (SLOTS - 1)) * TILE;
    for (let b = 0; b < TILE; b++) for (let a = 0; a < TILE; a++) {
      const at = (oz + b) * SIDE + ox + a, m = (b + 1) * n + a + 1, x = x0 + (a + 0.5) * CELL, z = s0 + (b + 0.5) * CELL + BOX.z0; this.heights[at] = H[m]; this.snow.kind(x, z, k);
      this.look.set([H[m] - (inVillage(x, z, 0.6) ? 1.5 : 0), (H[m + 1] - H[m - 1]) / (2 * CELL), (H[m + n] - H[m - n]) / (2 * CELL), 1], at * 4); // in the village its own snow is seen
      const D = this.snow.data; D[at * 4] = Math.round(k.powder * 255); D[at * 4 + 1] = Math.round(k.ice * 255); D[at * 4 + 2] = Math.round((k.ash ?? 0) * 255); D[at * 4 + 3] = Math.round((k.red ?? 0) * 255);
    }
    this.tags[slot * 2] = i; this.tags[slot * 2 + 1] = j; this.fresh.add(slot);
  }
  /** Have the land ready round x, s: what she stands on at once, the rest `many` tiles at a time. True when all of it is there. */
  follow(x, s, many = 3) {
    const i = Math.floor(x / TILE_M), j = Math.floor(s / TILE_M); if (i !== this.mid[0] || j !== this.mid[1]) { this.mid = [i, j]; this.full = false; } if (this.full) return true;
    let whole = true; for (const [a, b] of this.order) { if (this.has(i + a, j + b)) continue; const now = Math.max(Math.abs(a), Math.abs(b)) < 2; if (!now && many-- <= 0) { whole = false; break; } this.make(i + a, j + b); }
    let r = 0; for (const [a, b] of this.order) { if (!this.has(i + a, j + b)) break; r = Math.max(Math.abs(a), Math.abs(b)); } r = Math.min(REACH, whole ? r : Math.max(0, r - 1)); this.shown = r;
    this.bounds = [(i - r) * TILE_M, (j - r) * TILE_M, (i + r + 1) * TILE_M, (j + r + 1) * TILE_M]; return this.full = whole;
  }
  cell(i, j) { const a = i >> 5, b = j >> 5; if (!this.has(a, b)) this.make(a, b); return this.heights[(j & (SIDE - 1)) * SIDE + (i & (SIDE - 1))]; }
  height(x, s) {
    if (!(Math.abs(x / TILE_M - this.mid[0]) < KEEP && Math.abs(s / TILE_M - this.mid[1]) < KEEP)) return heightAt(x, s + BOX.z0) - RIDE_Y; // somewhere else altogether
    const u = x / CELL - 0.5, v = s / CELL - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
    return (this.cell(i, j) * (1 - a) + this.cell(i + 1, j) * a) * (1 - b) + (this.cell(i, j + 1) * (1 - a) + this.cell(i + 1, j + 1) * a) * b;
  }
  deck() { return null; }
  ride(x, s) { return this.height(x, s); }
  centre() { return 0; }
}

/** The land outside, to ride on: the same set of things the hill and the village have. `also`: trees that stand just outside the fence already, { x, z, size }. */
export class Wild {
  constructor(physics, also = []) {
    this.physics = physics; this.slope = new Slope(physics, { width: 1, length: 1, angleDeg: 0, origin: [0, RIDE_Y, BOX.z0] });
    physics.world.removeRigidBody(this.slope.body); this.slope.body = null; this.slope.collider = { handle: -1 }; this.slope.isOff = () => false; // the snow carries her, there is nothing under it, and no end to it
    this.map = new WildSnow(); this.terrain = new Rolling(this.map); this.bumps = new Bumps(this.slope, true, this.terrain);
    this.also = also.map((t) => ({ kind: 'tree', turn: 0, ...t, y: heightAt(t.x, t.z), s: t.z - BOX.z0 })); this.patches = new Map(); this.bodies = new Map(); this.at = { x: 1e9, z: 1e9 };
  }
  patch(i, j) { const key = `${i},${j}`; let p = this.patches.get(key); if (!p) this.patches.set(key, p = patch(i, j)); return p; }
  /** Forget the woods more than `r` m away. */
  prune(x, z, r) { for (const key of this.patches.keys()) { const [i, j] = key.split(','); if (Math.abs((+i + 0.5) * CHUNK - x) > r || Math.abs((+j + 0.5) * CHUNK - z) > r) this.patches.delete(key); } }

  /** What is near enough to run into is solid; `on` false: nothing is. */
  follow(p, on = true) {
    this.terrain.follow(p.x, p.z - BOX.z0); if (on && Math.hypot(p.x - this.at.x, p.z - this.at.z) < 8) return; if (!on && !this.bodies.size) return;
    const near = []; this.at = on ? { x: p.x, z: p.z } : { x: 1e9, z: 1e9 };
    if (on) { const all = [this.also]; for (let j = Math.floor((p.z - SOLID) / CHUNK); j <= (p.z + SOLID) / CHUNK; j++) for (let i = Math.floor((p.x - SOLID) / CHUNK); i <= (p.x + SOLID) / CHUNK; i++) all.push(this.patch(i, j)); for (const l of all) for (const t of l) if (!t.down && Math.hypot(t.x - p.x, t.z - p.z) < SOLID) near.push(t); }
    const { world } = this.physics, keep = new Set(near); for (const [t, b] of this.bodies) if (!keep.has(t)) { world.removeRigidBody(b); this.bodies.delete(t); }
    for (const t of near) if (!this.bodies.has(t)) { const tree = t.kind === 'tree', b = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(t.x, t.y + (tree ? 1.5 : 0.28 * t.size), t.z)); t.r = (tree ? 0.2 : 0.46) * t.size; t.tall = tree ? 3.1 + 0.2 * t.size : 0.76 * t.size; t.solid = world.createCollider(tree ? RAPIER.ColliderDesc.capsule(1.6, 0.2 * t.size) : RAPIER.ColliderDesc.ball(t.size * 0.46), b); this.bodies.set(t, b); }
    this.terrain.things = near;
  }
  /** The place she is close to, with what of it is hard and what can be slid along; null where there is none. Before each step. */
  visit(p, on = true) {
    const s = on ? siteNear(p.x, p.z, 70) : null; if (s?.id === this.here?.site.id) return this.here; const { world } = this.physics;
    for (const b of this.walls ?? []) world.removeRigidBody(b); this.walls = []; this.park = null; this.here = s && stand(s, heightAt); if (!s) return null;
    for (const w of this.here.solids) {
      const q = w.hx ? new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), w.yaw) : null, b = world.createRigidBody((q ? RAPIER.RigidBodyDesc.fixed().setRotation(q) : RAPIER.RigidBodyDesc.fixed()).setTranslation(w.x, w.hx ? w.y : w.y + w.tall / 2 - 0.5, w.z));
      world.createCollider(w.hx ? RAPIER.ColliderDesc.cuboid(w.hx, w.hy, w.hz) : RAPIER.ColliderDesc.capsule(w.tall / 2, w.r), b); this.walls.push(b);
    }
    const l = this.here.line; if (l) { const pts = l.pts.map((q) => new THREE.Vector3(...q)), at = pts.map((q) => [q.x, q.z - BOX.z0]), long = [0]; for (let i = 1; i < pts.length; i++) long.push(long[i - 1] + pts[i].distanceTo(pts[i - 1])); this.park = { lines: [{ kind: l.kind, metal: true, branches: null, at, pts, long, total: long.at(-1), from: Math.min(...at.map((q) => q[1])), to: Math.max(...at.map((q) => q[1])), inward: 0 }], point: Park.prototype.point }; }
    return this.here;
  }
  /** Where she is in it: [m down, m across]. */
  within(p) { return this.here ? into(this.here.site, p.x, p.z) : null; }
}
/** Has she left the village, or come back to it? `was`: 'yard' or 'wild'. */
export function border(was, x, z) {
  if (was === 'yard') return Math.abs(x) > BOX.x - 1 || z > BOX.z1 - 1 || (z < BOX.z0 + 1 && Math.abs(x) > 57) ? 'wild' : 'yard';
  if (inVillage(x, z, 2)) return 'yard'; return Math.abs(x) < 53 && z < BOX.z0 && z > 1 ? 'hill' : 'wild';
}
