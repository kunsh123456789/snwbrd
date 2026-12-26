import * as THREE from 'three';
import { SLOPE } from '../config.js';
import { hillside } from '../resort/runs.js';
import { wallAt } from './Banks.js';
import { drop } from './Bridge.js';
import { pipeAt } from './HalfPipe.js';
import { beforeTube, round } from './Tube.js';

const CELL = 0.5;             // m per height cell
const { smoothstep, lerp } = THREE.MathUtils;
const TILT = THREE.MathUtils.degToRad(SLOPE.angleDeg), COS = Math.cos(TILT), SIN = Math.sin(TILT);
const step = (a, b, x) => smoothstep(x, a, b);
/** From 0 to 1 at an even grade, with soft ends. */
const even = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))), e = 0.15; return (t < e ? t * t / (2 * e) : t > 1 - e ? 1 - e - (1 - t) ** 2 / (2 * e) : t - e / 2) / (1 - e); };
const BACK = 105, SHOULDER = 40;                      // m in which a flat gives back what it held up; m over which the ground levels off towards the gorge

/** Repeatable random numbers: the same hill number always gives the same hill. */
export function randomFrom(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Things to ride over. Each gives its height at u metres past its start and v metres to the side of its middle. */
const FEATURES = {
  /** A ramp with a sharp lip. The hill itself is the landing. */
  kicker: { length: (f) => f.run + 1, run: [9, 12], high: [1.1, 1.9], half: [2.6, 3.8],
    at: (f, u) => (u < f.run ? f.high * (u / f.run) ** 1.7 : f.high * (1 - step(f.run, f.run + 0.7, u))) },
  /** Up, along, and down again. */
  table: { length: (f) => f.run + 17, run: [8, 10], high: [1.0, 1.6], half: [3.5, 5],
    at: (f, u) => (u < f.run ? f.high * (u / f.run) ** 1.5 : f.high * (1 - step(f.run + 6, f.run + 17, u))) },
  /** A row of humps to pump over or jump between. */
  rollers: { length: (f) => f.run * f.count, run: [13, 18], high: [0.5, 0.9], half: [9, 13], count: [3, 6],
    at: (f, u) => f.high * 0.5 * (1 - Math.cos((u / f.run) * 2 * Math.PI)) },
  /** The hill builds up gently, then falls away: a cornice to drop off. */
  drop: { length: (f) => f.run + 1.5, run: [24, 32], high: [1.0, 2.0], half: [10, 15],
    at: (f, u) => (u < f.run ? f.high * step(0, f.run, u) : f.high * (1 - step(f.run, f.run + 1.2, u))) },
};
/** Only on the runs laid out by hand. */
const LAID = {
  /** A quarter of a circle, steep at its lip: it throws her up more than on. */
  quarter: { length: (f) => f.run + 1.2, run: [8.5], high: [3.2], half: [3.8],
    at: (f, u) => { const R = (f.run ** 2 + f.high ** 2) / (2 * f.high); return u < f.run ? R - Math.sqrt(R * R - u * u) : f.high * (1 - step(f.run, f.run + 0.8, u)); } },
  /** A cabin snowed in up to its eaves: a drift leads onto the roof, and at the far end there is only the drop. */
  roof: { length: (f) => f.run + f.long + 1, run: [15], high: [3.1], half: [3.7],
    at: (f, u) => (u < f.run ? f.high * even(0, f.run, u) : u < f.run + f.long ? f.high : f.high * (1 - step(f.run + f.long, f.run + f.long + 0.7, u))) },
  /** Two rocks with a drop between them, `wide` metres of it: up the first, over, and down the back of the second. Short of it there is a steep way out. */
  gap: { length: (f) => f.run + f.wide + 18, run: [14], high: [2.7], half: [4.4],
    at: (f, u) => { const end = f.run + f.wide; return u < f.run ? f.high * even(0, f.run, u) ** 1.2 : u < end ? f.high * Math.max(1 - step(f.run, f.run + 0.8, u), 0.8 * step(end - 3.6, end, u)) : f.high * 0.8 * (1 - step(end + 2, end + 18, u)); } },
};
LAID.ledge = { ...LAID.roof, run: [16], high: [2.6], half: [5] }; // the same without the cabin
const SHAPES = { ...FEATURES, ...LAID };
const RIPPLE = 2.6;                                   // m from one ridge of a washboard to the next

/** An untouched hill. The resort's runs (resort/runs.js) turn some of this down and put up `rails`. */
const WILD = { bends: 1, pitch: 1, width: 14, banks: 1, noise: 1, features: Object.keys(FEATURES), high: 1, gap: [30, 58], groomed: 1, powder: 1, ice: 1, runRocks: true, rails: false };

/**
 * One generated run down the hill, as a height above the flat, tilted physics slope. A path winds down between
 * banks, over steep and mellow stretches, with features along it and trees and rocks beside it.
 *
 * Everything reads the same grid: the board (through Bumps), the snow shader, the camera and the scenery.
 * Coordinates are slope ones: x across, s metres downhill.
 */
export class Terrain {
  constructor(cfg = SLOPE, seed = 1) {
    this.width = cfg.width;
    this.length = cfg.length;
    this.cols = Math.round(cfg.width / CELL);
    this.rows = Math.round(cfg.length / CELL);
    this.heights = new Float32Array(this.cols * this.rows);
    this.version = 0;
    this.generate(seed);
  }

  generate(seed, style = {}) {
    const S = this.style = { ...WILD, ...style };
    const rand = randomFrom(seed), between = ([a, b]) => lerp(a, b, rand()), turn = () => rand() * Math.PI * 2;
    this.seed = seed;
    this.shape = {
      bends: [[between([8, 13]), between([48, 66]), turn()], [between([4, 7]), between([25, 34]), turn()]],
      pitch: [[between([2.0, 3.0]), between([30, 38]), Math.PI / 2 + 0.6 * (rand() - 0.5)], [between([0.5, 0.9]), between([13, 16]), turn()]],
      wide: turn(), banks: [turn(), turn()], grid: Math.floor(rand() * 1e6),
    };

    if (S.path) this.shape.bends = S.path.map((b) => [...b]); else for (const b of this.shape.bends) b[0] *= S.bends;
    for (const p of this.shape.pitch) p[0] *= S.pitch;

    // Features down the run, with room between them to line up the next one.
    this.features = []; this.racks = []; this.walls = []; this.pipes = []; this.groomer = null; this.tubes = []; this.splits = []; this.snags = []; this.balls = []; this.icicles = []; this.slide = null; this.gorge = this.bridge = null; this.laid = null;
    let last = null;
    if (S.lay) this.lay(S.lay); else for (let s = S.from ?? between([45, 60]); s < this.length - 70;) {
      const names = S.features.filter((n) => n !== last || S.features.length === 1), type = last = names[Math.floor(rand() * names.length)], F = FEATURES[type];
      const f = { type, s, run: between(F.run), high: between(F.high) * S.high, half: between(F.half), count: F.count ? Math.floor(between(F.count)) : 1, off: 0 };
      if (type === 'kicker' || type === 'table') f.off = (rand() - 0.5) * 8;
      f.length = F.length(f);
      f.x = this.centre(s + f.run) + f.off;
      this.features.push(f);
      s += f.length + between(S.gap);
    }

    for (let j = 0; j < this.rows; j++) for (let i = 0; i < this.cols; i++)
      this.heights[j * this.cols + i] = this.shapeAt((i + 0.5) * CELL - this.width / 2, (j + 0.5) * CELL);
    this.placeThings(rand);
    this.findViews();
    this.placeSnow(rand, between);
    this.version++;
  }

  /** The middle of the run. */
  centre(s) {
    let x = 0;
    for (const [size, long, phase] of this.shape.bends) x += size * Math.sin(s / long + phase);
    return x * step(8, 80, s) * (1 - step(this.length - 60, this.length, s)) * (1 - this.near(this.style.straight, s));
  }
  /** 1 between two places down the hill, 0 well away from them. */
  near(span, s) { return span ? step(span[0] - SHOULDER, span[0], s) * (1 - step(span[1], span[1] + SHOULDER, s)) : 0; }
  /** How sticky the snow is: old, wet snow lies on the long flats, and only wax gets her over it. 0..1 */
  sticky(s) { let k = 0; for (const [a, b] of this.style.flats ?? []) k = Math.max(k, step(a, a + 14, s) * (1 - step(b - 10, b, s))); return k; }
  /** How badly the snow shakes: ridges across the run, one after another, that only a wide stance soaks up. 0..1 */
  rough(s) { let k = 0; for (const [a, b] of this.style.rough ?? []) k = Math.max(k, step(a, a + 8, s) * (1 - step(b - 8, b, s))); return k; }
  /** One of the three ways down a run laid out by hand: -1, 0 or 1, and anything between. */
  lane(l, s) { return this.centre(s) + l * 0.6 * this.half(s); }
  /** Where the middle of a feature is at s. The laid ones bend with their lane. */
  middle(f, s) { return f.lane === undefined ? f.x : this.lane(f.lane, s); }
  /** A run laid out by hand: `list` of [what, s, lane, more]. Rails, trees and snowmen are kept for whoever puts them up. */
  lay(list) {
    this.laid = { rails: [], trees: [], ice: [], powder: [], cables: [], groomer: null };
    for (const [type, s, lane, more = {}] of list) {
      const F = SHAPES[type];
      if (F) { const f = { type, s, lane, off: 0, count: 1, run: F.run[0], high: F.high[0], half: F.half[0], ...more }; f.length = F.length(f); f.x = this.lane(lane, s + f.run); this.features.push(f); }
      else if (type === 'rail' || type === 'log') this.laid.rails.push({ kind: type, s, lane, long: more.long ?? 24, branches: more.branches });
      else if (type === 'rails') for (let i = 0; i < more.count; i++) this.laid.rails.push({ kind: 'rail', s: s + i * (more.long + more.gap), lane: lane + (i % 2 ? 1 : -1) * (more.aside ?? 0), long: more.long, chain: s, link: i }); // one after another, to be ridden without touching the snow
      else if (type === 'cable') this.laid.cables.push({ s, lane, ...more });
      else if (type === 'pipe') this.pipes.push({ from: s, to: s + more.long, lane, half: more.half, high: more.high });
      else if (type === 'groomer') this.laid.groomer = { s, lane, to: s + more.long };
      else if (type === 'corner') this.walls.push({ from: s - more.long / 2, to: s + more.long / 2, side: Math.sign(this.centre(s)) || 1, high: more.high });
      else if (type === 'ice') this.laid.ice.push([this.lane(lane, s), s, more.half, more.long]);
      else if (type === 'powder') this.laid.powder.push([this.lane(lane, s), s, more.half, more.long]);
      else if (type === 'tube') this.tubes.push({ from: s, to: s + more.long, lane });
      else if (type === 'split') this.splits.push({ x: this.lane(lane, s), s, size: more.size ?? 2.7 });
      else if (type === 'snag') this.snags.push({ x: this.lane(lane, s), s, tall: more.tall ?? 7.5, scratched: !!more.scratched });
      else if (type === 'ball') this.balls.push({ s, lane });
      else if (type === 'icicles') this.icicles.push({ s, n: more.n });
      else if (type === 'slide') this.slide = { from: s, to: s + more.long };
      else if (type === 'bridge') this.gorge = { from: s, to: s + more.long, lane, half: more.half, level: more.level, deep: more.deep };
      else if (type === 'slalom') for (let i = 0; i < more.count; i++) this.laid.trees.push([this.lane(lane, s + i * more.every) + (i % 2 ? 1 : -1) * more.wide, s + i * more.every, 0.72, true]);
      else if (type === 'island') for (let i = 0; i < 4; i++) this.laid.trees.push([this.lane(lane, s + i * 5) + [0.4, -1.1, 1.2, -0.3][i], s + i * 5, [0.8, 1.05, 0.9, 0.7][i]]);
      else if (type === 'hem') for (let i = 0; i < more.count; i++) for (const side of [-1, 1]) { const u = ((i * 7 + (side > 0 ? 3 : 0)) % 11) / 10, q = s + i * more.every + side * 1.7; this.laid.trees.push([this.centre(q) + side * (this.half(q) + 1.5 + 5 * u * u), q, 0.8 + 0.5 * ((i * 3 + side + 1) % 4) / 4]); } // trees close along both sides
      else if (type === 'snowmen') { const men = []; for (let k = 0; k < more.rows; k++) for (let i = 0; i <= k; i++) men.push({ x: this.lane(lane, s) + (i - k / 2) * 1.7, s: s + 1.5 * k }); this.racks.push(men); }
    }
    this.features.sort((a, b) => a.s - b.s);
  }
  /** Where the towers of a lift cable `long` metres long stand, m along it: the first where it has come up, then one after another, and one at its end. */
  towers(long, every = 28) { const out = []; for (let d = 26; d < long - 8; d += every) out.push(d); return [...out, long]; }
  /** Half the width of the groomed-looking part between the banks. */
  half(s) { return this.style.width + this.style.width * (this.style.swing ?? 0.28) * Math.sin(s / 41 + this.shape.wide); }

  /** Where the side rails stand, as a list of posts down each side; empty on a wild hill. */
  rails(every = 6) {
    if (!this.style.rails) return [];
    return [-1, 1].map((side) => { const posts = []; for (let s = 10; s <= this.length - 22; s += every) posts.push([this.centre(s) + side * (this.half(s) + 2), s]); return posts; });
  }

  noise(x, s, size) {
    const u = x / size, v = s / size, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g);
    const at = (p, q) => { let h = Math.imul(p + 5000, 374761393) ^ Math.imul(q + 5000, 668265263) ^ Math.imul(this.shape.grid + size, 1103515245); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 - 0.5; };
    return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
  }

  /** How far the hill stands above the straight slope as it curves out level at the bottom. */
  runOut(s) {
    if (s < this.length - 110) return 0;
    let h = 0;
    for (let i = 0; i < 6; i++) h = (hillside(s * COS + h * SIN) + s * SIN) / COS; // measured square to the slope, so it moves along as it rises
    return Math.max(0, h);
  }

  /** Height of the bare hill at s: steeper and mellower, and level with its foot at the end. */
  floor(s) { let h = this.style.canyon ? 1.2 * step(10, 60, s) : 0; for (const [size, long, phase] of this.shape.pitch) h += size * (1 + Math.sin(s / long + phase)); return h * (1 - step(this.length - 90, this.length - 8, s)); }
  shapeAt(x, s) {
    const { banks } = this.shape, S = this.style;
    let h = this.floor(s);
    for (const [a, b, rise] of S.flats ?? []) h += rise * (even(a, b, s) - even(b, b + BACK, s));
    const G = this.gorge, level = G ? this.near([G.from, G.to], s) : 0; h += ((G?.level ?? 0) - h) * level;
    const settled = step(6, 45, s) * (1 - step(this.length - 50, this.length - 6, s)), c = this.centre(s), side = x > c ? 1 : 0, beside = Math.abs(x - c) - this.half(s);
    // Banks: higher on the outside of a bend, so she can lean against them.
    const bend = (this.centre(s + 8) - 2 * c + this.centre(s - 8)) / 64;           // + curves toward +x
    const bank = 1.9 + 1.1 * Math.sin(s / 29 + banks[side]) + Math.min(2.2, Math.max(0, (side ? -1 : 1) * bend * 140));
    const beyond = step(-3, 13, beside);
    h += settled * S.banks * bank * beyond;
    h += settled * (1 - level) * S.noise * lerp(0.35, 1.7, beyond) * (this.noise(x, s, 13) + 0.5) + settled * beyond * 0.7 * this.noise(x, s, 5);
    for (const w of this.walls) if (s > w.from && s < w.to) h += wallAt(w, c, this.half(s), x, s);
    if (G && s > G.from && s < G.to) h -= G.deep * drop(s - G.from, G.to - G.from) * (1 - step(0.3, 0.52, (x - c) / this.half(s))); // solid ground on her left: the long way round
    for (const p of this.pipes) h += pipeAt(p, Math.abs(x - this.lane(p.lane, s)), s);
    if (S.canyon) h += S.canyon.high * step(-1, 7, beside) * step(S.canyon.from, S.canyon.from + 40, s) * (1 - step(S.canyon.to - 40, S.canyon.to, s));
    if (S.rough) h += 0.075 * this.rough(s) * (1 + Math.sin((s / RIPPLE) * 2 * Math.PI)) * (1 - step(0, 3, beside));
    for (const f of this.features) {
      const u = s - f.s;
      if (u < 0 || u > f.length) continue;
      const v = Math.abs(x - this.middle(f, s));
      if (v < f.half + 3.4) h += SHAPES[f.type].at(f, u) * (1 - step(f.half, f.half + (f.soft ?? 3.4), v));
    }
    for (const t of this.tubes) { const k = beforeTube(t, s); if (k > 0) h += (this.floor(s) + round(t, Math.abs(x - this.lane(t.lane, s)), s) - h) * k; }
    h *= step(0, 11, this.width / 2 - Math.abs(x)); // rolls down to the flat along both sides
    return h + this.runOut(s);
  }

  /**
   * The big views: where she comes over a lip high up and the whole valley lies before her. One near the top, one just above the clouds, one with the village below.
   * Nothing that grew there by itself stands in the way, least of all toward the sun, which is on her left.
   */
  findViews() {
    const lips = this.features.filter((f) => f.type !== 'rollers' && f.type !== 'quarter' && Math.abs(f.lane ?? 0) < 0.8).map((f) => f.s + f.run);
    this.views = [[70, 210], [225, 345], [450, 630]].map(([a, b]) => lips.find((s) => s >= a && s <= b) ?? (a + b) / 2);
    this.things = this.things.filter((t) => t.slalom || t.laid || t.kind === 'rock' || !this.views.some((v) => { const on = t.s - v, x = t.x - this.centre(v); return on > -4 && on < 75 && x > -(9 + 0.35 * Math.max(0, on)) && x < 14 + 0.75 * Math.max(0, on); }));
  }
  /** How much of a view there is at s: opens as she comes up to the lip, closes slowly behind it. 0..1 */
  view(s) { let k = 0; for (const v of this.views) k = Math.max(k, step(v - 22, v + 2, s) * (1 - step(v + 24, v + 62, s))); return k; }

  /** Trees and rocks: thick beside the run, a few rocks to dodge on it, never down the middle or where jumps land. */
  placeThings(rand) {
    this.things = []; this.poles = [];
    const free = (x, s, r) => s > 24 && Math.abs(x) < this.width / 2 - 4 && this.things.every((t) => Math.hypot(t.x - x, t.s - s) > r + t.size) && this.tubes.every((t) => s < t.from - 45 || s > t.to + 30) && this.splits.every((b) => Math.hypot(b.x - x, b.s - s) > b.size + 4)
      && this.features.every((f) => s < f.s - 12 || s > f.s + f.length + 26 || Math.abs(x - this.middle(f, s)) > f.half + 5);
    for (const c of this.laid?.cables ?? []) for (const d of this.towers(c.long, c.every)) this.poles.push([this.lane(c.lane, c.s + d) - 1.6, c.s + d]);
    for (const [x, s, size, slalom] of this.laid?.trees ?? []) this.things.push({ kind: 'tree', x, s, size, turn: rand() * 6.28, slalom: !!slalom, laid: true });
    for (let i = 0; i < 4000 && this.things.length < 260; i++) {
      const s = 20 + rand() * (this.length - 40), x = (rand() - 0.5) * this.width, beside = Math.abs(x - this.centre(s)) - this.half(s);
      if (beside < (this.style.rails ? 5 : 2.5) || this.noise(x, s, 26) + 0.1 < rand() * 0.35 - 0.1) continue; // in stands, not evenly spread
      const rock = rand() < 0.16, size = rock ? 0.7 + 1.5 * rand() ** 2 : 0.75 + 0.6 * rand();
      if (free(x, s, 1.6)) this.things.push({ kind: rock ? 'rock' : 'tree', x, s, size, turn: rand() * 6.28 });
    }
    if (this.style.runRocks) for (let s = 90; s < this.length - 60; s += 38 + 40 * rand()) {
      const x = this.centre(s) + (rand() < 0.5 ? -1 : 1) * (5 + rand() * (this.half(s) - 6));
      if (free(x, s, 2)) this.things.push({ kind: 'rock', x, s, size: 0.6 + 0.6 * rand(), turn: rand() * 6.28 });
    }
  }

  /** Powder collects beside the run and drifts over it in places; wind polishes some of the run to ice. */
  placeSnow(rand, between) {
    this.patches = { powder: [...this.laid?.powder ?? []], ice: [...this.laid?.ice ?? []] };
    const { powder, ice } = this.style;
    if (powder) for (let s = 60; s < this.length - 20; s += between([40, 75]) / powder) {
      const across = rand() < 0.3, c = this.centre(s), side = rand() < 0.5 ? -1 : 1;
      this.patches.powder.push([across ? c : c + side * (this.half(s) + 5), s, across ? 17 : between([8, 13]), between([18, 34])]);
    }
    if (ice) for (let s = between([130, 200]); s < this.length - 60; s += between([120, 190]) / ice) this.patches.ice.push([this.centre(s) + (rand() - 0.5) * 10, s, between([7, 12]), between([14, 24])]);
  }

  height(x, s) {
    const { heights: H, cols, rows } = this;
    const u = Math.min(cols - 1.001, Math.max(0, (x + this.width / 2) / CELL - 0.5)), v = Math.min(rows - 1.001, Math.max(0, s / CELL - 0.5));
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * cols + i;
    return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + cols] * (1 - a) + H[k + cols + 1] * a) * b;
  }

  /** Height of something that stands on the ground and can be ridden: the ice bridge, the groomer. Null where there is nothing of the kind. */
  deck(x, s) { return this.bridge?.deck(x, s) ?? this.groomer?.deck(x, s) ?? null; }
  /** What she would ride on: that, or the ground. */
  ride(x, s) { return this.deck(x, s) ?? this.height(x, s); }

  /**
   * For the graphics: height, its slope both ways, and how much sun gets there. The last is found by tracing a ray
   * from every cell toward the sun (given in slope coordinates) and seeing what stands in its way.
   */
  picture(sun, out = new Uint16Array(this.cols * this.rows * 4)) {
    const { heights: H, cols, rows } = this, half = THREE.DataUtils.toHalfFloat, flat = Math.hypot(sun.x, sun.z), rise = sun.y / flat;
    const dx = sun.x / flat / CELL, dz = sun.z / flat / CELL;
    let top = 0; for (const h of H) top = Math.max(top, h);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i, h = H[k], l = Math.max(0, i - 1), r = Math.min(cols - 1, i + 1), d = Math.max(0, j - 1), u = Math.min(rows - 1, j + 1);
      let lit = 1;
      for (let t = 0.8; lit > 0 && t < 40 && h + rise * t < top; t += 0.45 + t * 0.09) {
        const a = Math.round(i + dx * t), b = Math.round(j + dz * t);
        if (a < 0 || b < 0 || a >= cols || b >= rows) break;
        lit = Math.min(lit, 0.5 + (h + 0.04 + rise * t - H[b * cols + a]) / (0.05 + 0.09 * t));
      }
      out[k * 4] = half(h);
      out[k * 4 + 1] = half((H[j * cols + r] - H[j * cols + l]) / ((r - l) * CELL));
      out[k * 4 + 2] = half((H[u * cols + i] - H[d * cols + i]) / ((u - d) * CELL));
      out[k * 4 + 3] = half(Math.max(0, lit));
    }
    if (this.gorge) for (let j = Math.floor(this.gorge.from / CELL); j < this.gorge.to / CELL; j++) for (let i = 0; i < cols; i++) if (Math.abs((i + 0.5) * CELL - this.width / 2 - this.lane(this.gorge.lane, j * CELL)) < this.gorge.half + 1) out[(j * cols + i) * 4 + 3] = half(0.25); // under the bridge
    // Trees and big rocks throw theirs too.
    const ux = sun.x / flat, uz = sun.z / flat, low = half(0.12);
    for (const thing of this.things) {
      const tall = thing.kind === 'tree' ? 4.9 * thing.size : 0.7 * thing.size, wide = thing.kind === 'tree' ? 1.25 * thing.size : 0.5 * thing.size, foot = this.height(thing.x, thing.s);
      const seen = new Set();
      for (let t = 0; t < tall / rise + 6; t += CELL / 2) for (let v = -wide; v <= wide; v += CELL / 2) {
        const x = thing.x - ux * t - uz * v, s = thing.s - uz * t + ux * v, i = Math.floor((x + this.width / 2) / CELL), j = Math.floor(s / CELL), k = j * cols + i;
        if (i < 0 || j < 0 || i >= cols || j >= rows || seen.has(k)) continue;
        const at = H[k] + rise * t - foot; // height at which this cell's ray to the sun passes the thing
        if (at < tall && Math.abs(v) < wide * (1 - Math.max(0, at) / tall)) { seen.add(k); out[k * 4 + 3] = Math.min(out[k * 4 + 3], low); }
      }
    }
    return out;
  }
}
