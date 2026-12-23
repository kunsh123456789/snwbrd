// A hill with everything on it, and somebody who rides down a lane of it. For slopes.test.js and parks.test.js
import { initPhysics, PhysicsWorld } from '../src/physics/PhysicsWorld.js';
import { Slope } from '../src/sim/Slope.js';
import { SnowMap } from '../src/sim/SnowMap.js';
import { Terrain } from '../src/sim/Terrain.js';
import { Bumps } from '../src/sim/Bumps.js';
import { Obstacles } from '../src/sim/Obstacles.js';
import { Park } from '../src/sim/Park.js';
import { Rider } from '../src/sim/Rider.js';
import { Banks } from '../src/sim/Banks.js';
import { Bridge } from '../src/sim/Bridge.js';
import { HalfPipe } from '../src/sim/HalfPipe.js';
import { Lips } from '../src/sim/Lips.js';
import { Groomer } from '../src/sim/Groomer.js';
import { Tube } from '../src/sim/Tube.js';
import { Gaps } from '../src/sim/Gaps.js';
import { Snowballs } from '../src/sim/Snowballs.js';
import { Icicles, noise } from '../src/sim/Icicles.js';
import { Avalanche } from '../src/sim/Avalanche.js';
import { Tricks } from '../src/tricks/Tricks.js';

await initPhysics();
export const world = (g) => {
  const physics = new PhysicsWorld(), slope = physics.slope = new Slope(physics), T = new Terrain(slope.cfg), map = physics.snow = new SnowMap(slope.cfg); T.generate(g.seed, g.style); map.patches = T.patches; map.setMode('mixed');
  const bumps = physics.bumps = new Bumps(slope, true, T); physics.obs = new Obstacles(physics, slope, T, bumps); physics.park = new Park(slope, T, bumps); return { physics, slope, T, bumps, map };
};
/** Down `lane` (a number, or a function of s), from `from` at `v` m/s. `keys(r, s)` may press more. */
export const go = (g, lane, { board = {}, from = 6, to = 735, v = 0, keys = () => {}, tuck = true, fast = 25, dawdle = null, smash = null, play = false } = {}) => {
  const { physics, slope, T, bumps } = world(g), r = new Rider(physics), news = [], walls = [], bridge = new Bridge(T, (w) => news.push(w)), banks = new Banks((k) => walls.push(k)); Object.assign(r, board); const pipe = new HalfPipe(r, (n, high) => { news.push(`wall ${n}`); highs.push(high); tricks?.piped(n, high); }), lips = new Lips(r, (w) => news.push(w)), groomer = new Groomer(T, (w) => news.push(`groomer ${w}`)), highs = [], tricks = play ? new Tricks(r, { on: (w, v) => { if (['folded', 'linked', 'sketchy', 'banked'].includes(w)) news.push(w === 'linked' ? `${w} ${v}` : w); } }) : null; const tube = r.tube = new Tube(r, (w) => news.push(`tube ${w}`)), gaps = new Gaps(r, (w) => news.push(w)), balls = new Snowballs(T, (w) => news.push(`ball ${w}`)), ice = new Icicles(T, (w) => news.push(`ice ${w}`)), slide = new Avalanche(T, (w) => news.push(`slide ${w}`)); tube.rebuild(T, slope); let air = 0, longest = 0, rails = 0, wasOn = null; const L = typeof lane === 'function' ? lane : () => lane;
  r.resetOnSlope(slope, T.lane(L(from), from), from, 0.05); r.updateState(); if (v) { r.body.setLinvel(slope.downhill.clone().multiplyScalar(v), true); r.updateState(); }
  let t = 0, off = 0, drift = 0, snags = 0, stop = 0; const at = {}, path = [];
  while (t < 90) {
    const s = r.state, d = slope.distanceAlong(s.position); if (d > to) break; at[Math.floor(d / 10) * 10] ??= s.speed; let aim = T.lane(L(d + 12), d + 12); for (const o of T.things) if (o.s > d + 2 && o.s < d + 26) { const x = s.position.x + (aim - s.position.x) * Math.min(1, (o.s - d) / 12), by = o.x - x; if (Math.abs(by) < 1.7) { aim = o.x - Math.sign(by || 1) * 2.4; break; } } const want = Math.atan2(aim - s.position.x, 12), have = Math.atan2(s.velocity.x, slope.along(s.velocity)); r.input.steer = Math.max(-1, Math.min(1, -(want - have) * 3));
    if (play && !s.grounded) r.input.steer = 0; r.input.tuck = tuck && s.speed < fast; r.input.brake = !!dawdle?.(d) && !news.includes('in'); r.input.jump = false; keys(r, d, t, { tube, balls, ice, slide, news }); { const h = slope.heightOf(s.position) - T.height(s.position.x, d); gaps.update(T, physics.dt); balls.update(physics.dt, s.position.x, d, h, s.speed); ice.update(physics.dt, s.position.x, d, h, s.grounded && !tube.at ? noise(s.scrub) : 0); slide.update(physics.dt, d, s.speed); } tricks?.update(physics.dt, { dir: '', grab: false, flip: false, whirl: false, wild: false, holding: false, whirling: false, jump: !!r.input.hold }); pipe.update(physics.dt, T); lips.update(T); const by = groomer.update(physics.dt, s.position.x, d, slope.heightOf(s.position)); if (by) { const b = r.body.translation(); r.body.setTranslation({ x: b.x + by, y: b.y, z: b.z }, true); }
    if (r.grind.on && r.grind.on !== wasOn) { rails++; news.push(r.grind.on.line.kind); } wasOn = r.grind.on; air = s.grounded || r.grind.on ? 0 : air + physics.dt; longest = Math.max(longest, air); if (path.length * 0.1 < t) path.push([d, s.position.x - T.centre(d), slope.heightOf(s.position) - T.height(s.position.x, d), s.speed]); banks.update(T, s.position.x, d, s.grounded); bridge.update(physics.dt, s.position.x, d, slope.heightOf(s.position)); smash?.step(physics.dt, r, physics.obs.list); physics.step(); t += physics.dt;
    if (r.grind.snag) { r.grind.snag = false; snags++; } if (d > 60 && t > 0.5) drift = Math.max(drift, Math.abs(s.position.x - T.lane(L(d), d))); if (d > 60) off = Math.max(off, Math.abs(s.position.x - T.centre(d)) - T.half(d)); if (s.speed < 2 && t > 4) stop += physics.dt;
  }
  return { t, news, walls, off, drift, snags, at, stop, bridge, T, highs, longest, rails, path, tricks, groomer, tube, slide, up: r.state.up.y };
};
