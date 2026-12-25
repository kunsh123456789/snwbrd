import { Bellows, Chase, Herd, Thaw } from './Events.js';
import { Cave } from './Cave.js';
import { throat } from './built.js';
import { CAVE, ROOFS, into } from './sites.js';
import { downhill, inCracks, onTarn, outside, poolAt, region, riverAt, wallAt } from './land.js';
import { heightAt } from './Wild.js';
import { found, hides } from './finds.js';

const REACH = 5, DEEP = 0.45; // m from which she can take what lies there; m under the snow that is too far
/** Now and then, by the sort of land: [sound, how loud, how fast it is played]. */
const HEARD = { forest: [['branch', 0.16, 0.55], ['wood', 0.10, 0.5]], glacier: [['crack', 0.20, 0.35], ['boom', 0.12, 0.3], ['crack', 0.10, 0.6]], springs: [['snow', 0.10, 1.7], ['pop', 0.10, 0.5]], burnt: [['wood', 0.12, 1.5], ['branch', 0.10, 1.6]], canyon: [['whoosh', 0.16, 0.35], ['rock', 0.10, 0.6]] };

/**
 * What the endless land does with her: which part of it she is in, the places she comes to, what lets go behind her, what runs along. It decides, `on(what, a, b)` hears of it (main.js),
 * and the save (`progress()`, `note(change)`) keeps what she has seen and found.
 */
export class Beyond {
  constructor({ rider, wild, progress, note, on, many }) {
    Object.assign(this, { rider, wild, progress, note, on }); this.chase = new Chase((w) => on('chase', w)); this.thaw = new Thaw((w, n) => this.lake(w, n)); this.bellows = new Bellows((w, n) => on('wind', w, n));
    this.herd = new Herd({ heightAt, many, things: () => wild.terrain.things, on: (w, n) => on('herd', w, n) }); this.cave = new Cave(rider, (w, n) => this.inCave(w, n)); this.reset();
  }
  /** She has come out here, or left. */
  reset() { this.chase.reset(); this.thaw.reset(); this.herd.reset(); this.cave.reset(); this.cave.take(null); this.land = null; this.landFor = 0; this.site = null; this.find = null; this.done = {}; this.best = false; this.fell = 0; this.flag = 0; this.air = 0; this.from = null; this.cracked = 0; this.roofs = new Set(); this.quiet = 5; this.fast = 0; this.splash = 0; this.wait = 0; this.past = false; }
  get kind() { return this.land; }

  step(dt) {
    const { rider: r, wild } = this, s = r.state, p = s.position, v = s.velocity, fast = Math.hypot(v.x, v.z), out = outside(p.x, p.z), site = wild.visit(p)?.site ?? null; r.physics.park = wild.park;
    this.cave.take(site?.kind === 'cave' ? site : null); const inside = !!this.cave.at;
    if (!inside && site?.kind !== 'cave') this.keepUp(p, s);
    this.region(dt, p); this.places(p, s, v, site, out); this.jumps(dt, p, s);
    this.bellows.step(dt, site, p, v, !s.grounded && !r.grind.on, (x, y, z) => { this.push ??= { x: 0, y: 0, z: 0 }; Object.assign(this.push, { x: x * s.mass, y: y * s.mass, z: z * s.mass }); r.applyForce(this.push); });
    this.chase.step(dt, p, fast); this.thaw.step(dt, !inside && onTarn(p.x, p.z) > 0.8, p, fast, s.grounded); this.herd.step(dt, p, v, !site && !inside && out > 250 && !this.chase.state && onTarn(p.x, p.z) < 0.1); if (this.herd.state === 'with' && (inside || site)) { this.herd.state = 'off'; this.herd.t = 0; }
    // A pool: warm, wet and very slow.
    this.splash -= dt; if (s.grounded && this.land === 'springs') { const q = poolAt(p.x, p.z); if (q && Math.hypot(p.x - q.x, p.z - q.z) < q.r) { if (this.splash <= 0) this.on('splash', q); this.splash = 0.5; if (fast > 5) r.applyForce({ x: -v.x * s.mass * 0.35, y: 0, z: -v.z * s.mass * 0.35 }); } }
    // Off her feet: from a good speed to hardly any, at once.
    if (this.flag > 0 && (this.flag -= dt) <= 0) this.on('fell'); // not while she still lies there
    this.fell -= dt; if (this.fast - fast > 7 && !inside && this.fell <= 0 && !r.input.brake) this.down(p); this.fast += (fast - this.fast) * Math.min(1, 6 * dt);
    // Further than ever.
    const was = this.progress().far ?? 0; if (!this.best && was > 300 && out > was) { this.best = true; this.on('best', was); }
    const f = this.progress().fell; if (f && !this.past && Math.hypot(f.x - p.x, f.z - p.z) < 14 && this.fell <= 0) { this.past = true; this.on('passed'); }
    if ((this.quiet -= dt) <= 0) { this.quiet = 4 + 6 * Math.random(); const l = HEARD[this.land]; if (l && !inside) this.on('hear', l[Math.floor(Math.random() * l.length)]); }
  }
  /** She has gone down: that is where the little flag goes. */
  down(p) { if (this.fell > 0) return; this.fell = 6; this.past = true; this.note({ fell: { x: Math.round(p.x), z: Math.round(p.z) } }); this.flag = 2; }
  /** After a very big drop the snow gives way under her further than it should: up she comes. */
  keepUp(p, s) {
    const low = -this.wild.bumps.above(p, s.snow); if (low < DEEP || low > 9) return; const b = this.rider.body, t = b.translation(), v = b.linvel(), d = downhill(p.x, p.z, 1.5), on = -(v.x * d.x + v.z * d.z) * d.steep;
    b.setTranslation({ x: t.x, y: t.y + low - 0.12, z: t.z }, true); if (v.y < on) b.setLinvel({ x: v.x, y: on, z: v.z }, true);
  }
  region(dt, p) {
    if ((this.wait -= dt) > 0) return; this.wait = 0.25; const g = region(p.x, p.z), now = g.w > 0.6 ? g.kind : g.w < 0.25 ? null : this.land; this.much = g.w; if (now === this.land) return; const was = this.land; this.land = now; if (!now) return;
    if (now === was) return; const first = !this.progress().lands?.[now], key = `${g.i},${g.j}`; if (key === this.last && !first) return; this.last = key; if (first) this.note({ lands: { ...this.progress().lands, [now]: 1 } }); this.on('land', now, first);
  }
  places(p, s, v, site, out) {
    if (site?.id !== this.site?.id) { this.site = site; this.done = {}; this.roofs.clear(); this.find = site ? hides(this.progress(), site, out) : null; this.on('find', this.find, this.find && this.wild.here.find); }
    if (!site) return; const [u, w] = into(site, p.x, p.z), near = Math.hypot(u, w) < site.r * 0.8 + 20, had = this.before ?? u, d = this.done; this.before = u;
    if (near && !d.seen) { d.seen = true; const first = !this.progress().sights?.[site.kind]; if (first) this.note({ sights: { ...this.progress().sights, [site.kind]: 1 } }); this.on('site', site, first); }
    if (this.find) { const f = this.wild.here.find; if (Math.hypot(p.x - f.x, p.z - f.z) < REACH && Math.abs(p.y - f.y) < 5) { const got = this.find; this.find = null; this.note(found(this.progress(), site, got)); this.on('find', null); this.on('found', got); } }
    const over = (a) => had < a && u >= a && u - had < 6;
    if (site.kind === 'arch' && !d.through && over(0) && Math.abs(w) < 10) { d.through = true; this.on('feat', 'eye', !s.grounded); }
    if (site.kind === 'plane' && !d.through && over(10) && Math.abs(w) < 1.9) { d.through = true; this.on('feat', 'plane'); }
    if (site.kind === 'fall' && !d.through && over(3) && Math.abs(w) < 26 && !s.grounded && v.y > -30) { d.through = true; this.on('feat', 'fallen'); }
    if (site.kind === 'village' && s.grounded) ROOFS.forEach(([a, b, half, long], i) => { if (!this.roofs.has(i) && u > a + 0.5 && u < a + long && Math.abs(w - b) < half) { this.roofs.add(i); this.on('feat', 'roof', this.roofs.size); } });
  }
  /** Cracks she has cleared, and walls she has gone up and come off. */
  jumps(dt, p, s) {
    const free = !s.grounded && !this.rider.grind.on && !this.cave.at;
    if (free) { if (!this.air) { const deep = riverAt(p.x, p.z), wall = wallAt(p.x, p.z); this.from = deep < -0.4 && this.low < -2.2 ? 'river' : wall > 3 && this.floor < 2 ? 'canyon' : null; } this.air += dt; if (this.land === 'glacier' && !this.cracked && inCracks(p.x, p.z) > 0.4) this.cracked = 1; return; }
    if (this.air > 0.3 && s.grounded) { if (this.cracked && inCracks(p.x, p.z) < 0.3) this.on('feat', 'crack'); if (this.from && this.air > 0.45) this.on('feat', this.from, this.air); } this.air = this.cracked = 0;
    this.low = Math.min(riverAt(p.x, p.z), (this.low ?? 0) + 5 * dt); this.floor = Math.min(this.land === 'canyon' ? wallAt(p.x, p.z) : 9, (this.floor ?? 9) + 5 * dt); // how deep down she was a moment ago
  }
  /** She has come down: `fell` m, after `air` s. */
  landed(fell, air) { const { x, z } = this.rider.state.position; if ((fell >= 6 || air > 1.7) && outside(x, z) > 200 && !this.wild.here && !this.cave.at) this.chase.shake(downhill(x, z).steep); }
  lake(what, n) { if (what === 'dunk') this.down(this.rider.state.position); this.on('lake', what, n); }
  inCave(what, n) { if (what === 'out') { const u = this.cave.slope.distanceAlong(this.rider.state.position); if (u > CAVE.end - 6) this.on('feat', 'cave'); } this.on('cave', what, n); }
  /** The mouths of the cave she is close to, for the snow not to lie in: [[x, y, z], [x, y, z]], or null. */
  mouths(sites, x, z) { const s = sites?.find((q) => q.kind === 'cave' && Math.hypot(q.x - x, q.z - z) < 900); return s ? [throat(s, CAVE.mouth - 1.0), throat(s, CAVE.end + 1.2)] : null; }
}
export const HOLE = CAVE.R + 1.1;
