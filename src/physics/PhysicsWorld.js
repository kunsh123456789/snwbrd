import RAPIER from '@dimforge/rapier3d-compat';
import { PHYSICS } from '../config.js';

let ready = null;

/** Rapier ships as WASM; it must be initialised once before anything else. */
export function initPhysics() {
  if (!ready) ready = RAPIER.init();
  return ready;
}

export { RAPIER };

/**
 * Thin wrapper around a Rapier world. Owns the fixed timestep and a list of
 * objects that want a callback before every physics step (to apply forces).
 */
export class PhysicsWorld {
  constructor() {
    this.world = new RAPIER.World(PHYSICS.gravity);
    this.world.timestep = PHYSICS.timestep;
    this.dt = PHYSICS.timestep;
    this.time = 0;
    this.preStep = new Set();   // objects with preStep(dt, world)
    this.postStep = new Set();  // objects with postStep(dt, world)
  }

  get gravity() {
    return this.world.gravity;
  }

  step() {
    for (const o of this.preStep) o.preStep(this.dt, this);
    this.world.step();
    this.time += this.dt;
    for (const o of this.postStep) o.postStep(this.dt, this);
  }
}
