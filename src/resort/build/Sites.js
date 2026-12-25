import * as THREE from 'three';
import { TERRACE } from '../runs.js';
import { land, RAMPS } from '../land.js';
import { rampKit } from '../park.js';
import { Paths } from '../people/Stroll.js';
import { lamplight } from '../lamplight.js';

const up = (w) => ({ ...w, z: w.z + TERRACE.z, top: TERRACE.y + w.y + (w.h ?? 3) }); // as in Resort.js: a wall of the village, in world metres
const without = (list, gone) => { for (let i = list.length - 1; i >= 0; i--) if (gone.has(list[i])) list.splice(i, 1); };

/** One thing that has been put up in the village, and all it takes to take it away again. `u`, `v`: metres to its left and out of its front. */
export class Site {
  constructor(sites, at, rot = 0) {
    Object.assign(this, { sites, x: at[0], z: at[1], rot, undo: [], each: [], group: new THREE.Group() }); this.y = land(this.x, this.z);
    this.group.position.set(this.x, this.y, this.z); this.group.rotation.y = rot; this.home = sites.resort.village.group; this.home.add(this.group);
  }
  to(u, v) { const c = Math.cos(this.rot), s = Math.sin(this.rot); return [this.x + u * c + v * s, this.z - u * s + v * c]; }
  /** In the village's own axes rather than its own. */
  out(o) { this.home.add(o); this.undo.push(() => { o.removeFromParent(); scrap(o); }); return o; }
  add(o) { this.group.add(o); return o; }
  every(f) { this.each.push(f); return this; }
  push(list, ...things) { list.push(...things); const gone = new Set(things); this.undo.push(() => without(list, gone)); }
  /** Something she cannot go through. `y`: its foot over the ground there. */
  wall(u, v, hw, hd, h = 3, { y = 0, turn = 0, ...more } = {}) { const [x, z] = this.to(u, v); return this.solid({ x, z, hw, hd, rot: this.rot + turn, h, y: this.y + y, ...more }); }
  round(u, v, r, h = 3, more = {}) { const [x, z] = this.to(u, v); return this.solid({ x, z, r, h, y: this.y, ...more }); }
  solid(w) {
    const { resort, yard, dodge } = this.sites, kind = w.r ? 'circles' : 'boxes', open = resort.open, copy = up(w), [body] = yard.add({ boxes: w.r ? [] : [copy], circles: w.r ? [copy] : [] });
    w.site = copy.site = this; resort.village.walls[kind].push(w); open[kind].push(copy); dodge?.fixed.push(w); this.sites.shut = true;
    this.undo.push(() => { for (const l of [resort.village.walls, open]) for (const k of ['boxes', 'circles']) l[k] = keep(l[k], (q) => q !== w && q !== copy && !(q.site === this && k === kind)); if (dodge) without(dodge.fixed, new Set([w])); yard.remove(body); this.sites.shut = true; });
    return { w, copy, body };
  }
  /** Nobody plans to walk through here, though they could. */
  avoid(x, z, hw, hd, rot = 0) { this.push(this.sites.resort.village.walls.keep ??= [], { x, z, y: land(x, z), hw, hd, rot, h: 3 }); this.sites.shut = true; }
  roof(r) { const { village } = this.sites.resort; this.push(village.roofs, r); const [body] = this.sites.yard.add({ boxes: [], circles: [] }, [{ ...r, z: r.z }]); this.undo.push(() => this.sites.yard.remove(body)); return r; }
  spot(u, v, s) { const [x, z] = this.to(u, v), o = Object.defineProperties({ id: 'task', at: new THREE.Vector3(x, TERRACE.y + land(x, z), z + TERRACE.z) }, Object.getOwnPropertyDescriptors(s)); this.push(this.sites.resort.spots, o); return o; }
  /** A place to sit: she stands at `by` when it is offered, and again when she gets up. */
  seat(u, v, y, look, by, more) {
    const [x, z] = this.to(u, v), [bx, bz] = this.to(...by), h = this.rot + look, away = [-Math.sin(h) * 0.9, -Math.cos(h) * 0.9], Z = TERRACE.z; // her board goes behind her
    this.push(this.sites.resort.fireside.places, { x, z: z + Z, y: TERRACE.y + this.y + y, heading: h, side: -1, along: away.map((q) => -q), by: { x: bx, z: bz + Z }, ...more });
  }
  /** Steel to slide on: `pts` [x, y, z] in the village's axes. */
  line(pts, chain = this) { const l = lineOf(pts, chain, this.sites.yard.slope); this.push(this.sites.park.lines, l); return l; }
  ramp(r) { this.push(RAMPS, r); const { group, walls } = rampKit(r); this.out(group); for (const w of walls) this.solid(w); const m = r.run / 2; this.avoid(r.x + Math.sin(r.rot) * m, r.z + Math.cos(r.rot) * m, r.w / 2 + 0.4, m + 0.6, r.rot); this.sites.shaped = true; this.undo.push(() => { this.sites.shaped = true; }); }
  /** Somewhere for people to go and look. */
  haunt(name, u, v, r, look = true, children = true) {
    const { stroll } = this.sites.resort.people, [x, z] = this.to(u, v), keepIt = stroll.places[name]; stroll.places[name] = { x, z, r, look }; let n = this.sites.turns = (this.sites.turns ?? 0) + 1;
    for (const p of stroll.people) if (p.who.haunts && !p.who.route && !p.who.spot && (children || !this.sites.child(p.who.id)) && n++ % 3 === 0) this.push(p.who.haunts, name);
    this.undo.push(() => { if (keepIt) stroll.places[name] = keepIt; else delete stroll.places[name]; for (const p of stroll.people) if (p.at === name) p.at = 'square'; });
  }
  clear() { for (const f of this.undo.reverse()) f(); this.group.removeFromParent(); scrap(this.group); this.undo = []; this.each = []; }
}
const keep = (list, f) => { for (let i = list.length - 1; i >= 0; i--) if (!f(list[i])) list.splice(i, 1); return list; };
const scrap = (o) => o.traverse((m) => { if (m.isMesh) m.geometry.dispose(); });

/** A rail for sim/Grind.js: where it goes, and how far along the land each of its points is. */
export function lineOf(pts, chain, slope) { const l = { kind: 'rail', branches: null, chain, metal: true, inward: 0, pts: pts.map(([x, y, z]) => new THREE.Vector3(x, y + TERRACE.y, z + TERRACE.z)), at: pts.map(() => [0, 0]), long: pts.map(() => 0) }; return measure(l, slope); }
export function measure(l, slope) { let u = 0; l.from = Infinity; l.to = -Infinity; l.pts.forEach((p, i) => { if (i) u += p.distanceTo(l.pts[i - 1]); l.long[i] = u; const s = slope.distanceAlong(p); l.at[i][0] = p.x; l.at[i][1] = s; l.from = Math.min(l.from, s); l.to = Math.max(l.to, s); }); l.total = u; return l; }

/** Everything that has been put up since the village was first there. */
export class Sites {
  /** `park`: { lines } to grind on. `child(id)`: one of the little ones. */
  constructor({ resort, dodge, park, child = () => false }) { Object.assign(this, { resort, yard: resort.yard, dodge, park, child, all: new Map() }); }
  has(id) { return this.all.has(id); }
  lay(id, at, rot, make) { this.clear(id); const s = new Site(this, at, rot); this.all.set(id, s); make(s); return s; }
  clear(id) { const s = this.all.get(id); if (!s) return; s.clear(); this.all.delete(id); }
  /** Once all of it stands: people find their way round it, the snow lies as it should, and the lamps throw their light. */
  settle() {
    const { resort, yard } = this, { stroll } = resort.people;
    if (this.shaped) { yard.terrain.generate(); yard.map.setMode(yard.map.mode); yard.fx?.field.refresh(); }
    if (this.shut) { stroll.paths = new Paths(stroll.walls, [0, 245]); for (const p of stroll.people) { p.close = null; if (p.way?.length && p.goal) p.way = []; } }
    this.shaped = this.shut = false; if (this.lamps !== false) lamplight(resort.village.group);
  }
  update(dt, t) { for (const s of this.all.values()) for (const f of s.each) f(dt, t); }
}
