// What her.test.js needs of files that also draw, taken out of their text; and Snowdrop with its rails.
import { readFileSync } from 'node:fs';
import { Slope } from '../src/sim/Slope.js';
import { Terrain } from '../src/sim/Terrain.js';
import { Bumps } from '../src/sim/Bumps.js';
import { Park } from '../src/sim/Park.js';
import { initPhysics, PhysicsWorld } from '../src/physics/PhysicsWorld.js';
import { RUNS } from '../src/resort/runs.js';

/** The lines of the boot, out of src/story/Stamp.js, which has a page to draw on. */
export const lines = () => [...readFileSync(new URL('../src/story/Stamp.js', import.meta.url), 'utf8').match(/LINES = (.*)/)[1].matchAll(/\['((?:[^'\\]|\\.)*)'/g)].map((m) => [m[1].replace(/\\'/g, '\'')]);
await initPhysics();
export class SlopeStub { constructor() { const slope = new Slope(new PhysicsWorld()), T = new Terrain(slope.cfg); T.generate(RUNS[0].seed, RUNS[0].style); this.rails = new Park(slope, T, new Bumps(slope, true, T)).lines.filter((l) => l.kind === 'rail').length; } }
