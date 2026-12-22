import * as THREE from 'three';
import { RAPIER } from '../physics/PhysicsWorld.js';
import { Slope } from '../sim/Slope.js';
import { SnowMap } from '../sim/SnowMap.js';
import { Terrain } from '../sim/Terrain.js';
import { Bumps } from '../sim/Bumps.js';
import { RIDE_Y, TERRACE } from './runs.js';
import { Village } from './Village.js';

const TOP = 755;              // world z where the terrace's snow begins, a little under the end of the hill's
const RUNOUT = 55;            // m of soft snow past the finish that takes the speed out of a run
const UNDER = 0.6;            // m from the ride height down to the solid ground
/** World z where the hill hands over to the terrace. Both are level and equally high there. */
export const SEAM = 758.5;

/** Level snow. It has the same shape as a generated hill, so the board, the snow and the camera can all use it. */
class Level extends Terrain {
  generate() {
    this.style = { groomed: 0.35, rails: false };
    this.features = []; this.things = []; this.patches = { powder: [], ice: [] };
    for (let j = 0; j < this.rows; j++) for (let i = 0; i < this.cols; i++) this.heights[j * this.cols + i] = UNDER + Village.rim((i + 0.5) / 2 - this.width / 2, TOP - TERRACE.z + (j + 0.5) / 2);
    this.version++;
  }
  centre() { return 0; }
}
/** Trodden snow is slower than a piste, and softest just past the finish. */
class Trodden extends SnowMap {
  sample(x, s, out) {
    super.sample(x, s, out);
    out.suck += 0.1 + 0.2 * (1 - THREE.MathUtils.smoothstep(s, RUNOUT * 0.6, RUNOUT));
    return out;
  }
}

/** The ground of the village, to ride on: the same set of things the hill has. `walls` are the village's, in world metres. */
export class Yard {
  constructor(physics, walls) {
    const cfg = { width: 136, length: 146, angleDeg: 0, origin: [0, RIDE_Y - UNDER, TOP] };
    this.slope = new Slope(physics, cfg);
    this.terrain = new Level(this.slope.cfg);
    this.map = new Trodden(this.slope.cfg);
    this.map.patches = this.terrain.patches; this.map.setMode('mixed');
    this.bumps = new Bumps(this.slope, true, this.terrain);
    const body = physics.world.createRigidBody(RAPIER.RigidBodyDesc.fixed()), y = TERRACE.y, q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    const solid = (shape, x, h, z, rot = 0) => physics.world.createCollider(shape.setTranslation(x, h, z).setRotation(q.setFromAxisAngle(up, rot)).setFriction(0.05).setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min), body);
    for (const b of walls.boxes) { const h = Math.max(1.6, b.h ?? 3) / 2; solid(RAPIER.ColliderDesc.cuboid(b.hw, h, b.hd), b.x, y + h - 0.3, b.z, b.rot); }
    for (const c of walls.circles) solid(RAPIER.ColliderDesc.cylinder(1.6, c.r), c.x, y + 1.3, c.z);
    const { x: [x0, x1], z: [z0, z1] } = walls.limits, W = 1, mid = (z0 + z1) / 2, half = (z1 - z0) / 2 + 2;
    solid(RAPIER.ColliderDesc.cuboid(W, 6, half), x0 - W - 0.4, y, mid); solid(RAPIER.ColliderDesc.cuboid(W, 6, half), x1 + W + 0.4, y, mid);
    solid(RAPIER.ColliderDesc.cuboid(80, 6, W), 0, y, z1 + W + 0.4);
    for (const s of [-1, 1]) solid(RAPIER.ColliderDesc.cuboid(15, 6, W), s * 69, y, z0 - W - 0.4); // either side of the hill
  }
}
