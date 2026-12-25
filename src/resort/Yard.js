import * as THREE from 'three';
import { RAPIER } from '../physics/PhysicsWorld.js';
import { Slope } from '../sim/Slope.js';
import { SnowMap, blend } from '../sim/SnowMap.js';
import { Terrain } from '../sim/Terrain.js';
import { Bumps } from '../sim/Bumps.js';
import { RIDE_Y, TERRACE } from './runs.js';
import { snowOn, corners } from './roofs.js';
import { YARD, land, bare, decked } from './land.js';

const TOP = TERRACE.z + YARD.z0;              // world z where the terrace's snow begins, a little under the end of the hill's
const RUNOUT = 55;            // m of soft snow past the finish that takes the speed out of a run
const UNDER = 14.6;           // m from the ride height by the finish down to the solid ground, which is flat and under all of it
/** World z where the hill hands over to the terrace. Both are level and equally high there. */
export const SEAM = 758.5;

/** The village's land. It has the same shape as a generated hill, so the board, the snow and the camera can all use it. */
class Level extends Terrain {
  generate() {
    this.style = { groomed: 0.35, rails: false };
    this.features = []; this.things = []; this.patches = { powder: [], ice: [] };
    for (let j = 0; j < this.rows; j++) for (let i = 0; i < this.cols; i++) this.heights[j * this.cols + i] = UNDER + land((i + 0.5) / 2 - this.width / 2, YARD.z0 + (j + 0.5) / 2);
    this.version++;
  }
  /** What there is to see is the snow under the ramps: they are built of wood (park.js). */
  picture(sun, out) {
    const ridden = this.heights; this.heights = ridden.slice();
    for (let j = 0; j < this.rows; j++) for (let i = 0; i < this.cols; i++) this.heights[j * this.cols + i] = UNDER + bare((i + 0.5) / 2 - this.width / 2, YARD.z0 + (j + 0.5) / 2);
    try { return super.picture(sun, out); } finally { this.heights = ridden; }
  }
  centre() { return 0; }
  on = null;                                            // the roof she is on or over, if any (roofs.js): only then is it there to ride on
  ride(x, s) { const h = this.on && snowOn(this.on, x, YARD.z0 + s); return h ? UNDER + h : this.height(x, s); }
}
/** Fast, but for the soft snow just past the finish. Boards and boost strips are marked as ice, which keeps the snow off them, but her edges hold on them. */
class Trodden extends SnowMap {
  setMode(mode) {
    super.setMode(mode);
    for (let j = 0; j < this.rows; j++) for (let i = 0; i < this.cols; i++) if (decked((i + 0.5) / 2 - this.width / 2, YARD.z0 + (j + 0.5) / 2)) { const k = (j * this.cols + i) * 2; this.data[k] = 0; this.data[k + 1] = 255; }
  }
  sample(x, s, out) {
    super.sample(x, s, out);
    if (out.ice > 0.02 && this.mode !== 'ice') { const { ice } = out; blend(out.powder, 0, out); out.ice = ice; }
    out.suck += 0.015 + 0.28 * (1 - THREE.MathUtils.smoothstep(s, RUNOUT * 0.6, RUNOUT)) * (1 - THREE.MathUtils.smoothstep(Math.abs(x), 22, 34));
    return out;
  }
}

/** The ground of the village, to ride on: the same set of things the hill has. `walls` are the village's, in world metres. */
export class Yard {
  constructor(physics, walls, roofs = []) {
    const cfg = { width: YARD.half * 2, length: YARD.z1 - YARD.z0, angleDeg: 0, origin: [0, RIDE_Y - UNDER, TOP] };
    this.slope = new Slope(physics, cfg);
    this.terrain = new Level(this.slope.cfg);
    this.map = new Trodden(this.slope.cfg);
    this.map.patches = this.terrain.patches; this.map.setMode('mixed');
    this.bumps = new Bumps(this.slope, true, this.terrain);
    const body = physics.world.createRigidBody(RAPIER.RigidBodyDesc.fixed()), y = TERRACE.y, q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    const solid = (shape, x, h, z, rot = 0) => physics.world.createCollider(shape.setTranslation(x, h, z).setRotation(q.setFromAxisAngle(up, rot)).setFriction(0.05).setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min), body);
    // a thing that breaks keeps hold of its own, to be let through (Breakables.js)
    for (const b of walls.boxes) { if (b.wet) continue; const h = (b.h ?? 3) / 2; const c = solid(RAPIER.ColliderDesc.cuboid(b.hw, h + 0.25, b.hd), b.x, y + b.y + h - 0.25, b.z, b.rot); if (b.prop) b.prop.collider = c; }
    this.trees = []; // what stands there that she can go through (Smash.js). `walls`: where the walker and the dodging have it
    for (const w of walls.circles) { if (w.wet) continue; const h = (w.h ?? 2.9) / 2, c = solid(RAPIER.ColliderDesc.cylinder(h + 0.25, w.r), w.x, y + w.y + h - 0.25, w.z); if (w.prop) w.prop.collider = c; if (w.tree) { if (!w.tree.walls.includes(w)) w.tree.walls.push(w); this.trees.push({ kind: 'tree', x: w.x, y: y + w.y, z: w.z, r: w.r, tall: 2 * h, size: w.tree.size, walls: w.tree.walls, solid: c }); } }
    for (const r of roofs) { const c = RAPIER.ColliderDesc.convexHull(corners(r)); if (c) physics.world.createCollider(c.setFriction(0.05).setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min), body); }
    Object.assign(this, { physics, body, solid });
    for (const s of [-1, 1]) solid(RAPIER.ColliderDesc.cuboid(36, 12, 1), s * 92, y, walls.limits.z[0] - 1.4); // either side of the hill. Everywhere else she can ride on out (wild/)
  }
  /** More of the same, later on (build/Sites.js): gives what has been made of it, to be taken away again. */
  add({ boxes, circles }, roofs = []) {
    const y = TERRACE.y; return [
      ...boxes.map((b) => { const h = (b.h ?? 3) / 2; return this.solid(RAPIER.ColliderDesc.cuboid(b.hw, h + 0.05, b.hd), b.x, y + b.y + h - 0.05, b.z, b.rot); }),
      ...circles.map((w) => { const h = (w.h ?? 2.9) / 2; return this.solid(RAPIER.ColliderDesc.cylinder(h + 0.05, w.r), w.x, y + w.y + h - 0.05, w.z); }),
      ...roofs.map((r) => this.physics.world.createCollider(RAPIER.ColliderDesc.convexHull(corners(r)).setFriction(0.05).setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min), this.body)),
    ];
  }
  remove(c) { this.physics.world.removeCollider(c, false); }
}
