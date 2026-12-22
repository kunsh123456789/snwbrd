import * as THREE from 'three';
import { rideLumpsAt } from './lumps.js';
import { BUMPS } from '../config.js';

const SPAN = 0.45;                  // m either side of her that the tilt is measured over: the board bridges anything smaller
const LIP = 0.7;                    // a drop steeper than this just ahead is an edge to fly off, not ground to tip into
const _n = new THREE.Vector3();

/** Slope through a point from the heights behind, at and ahead of it, ignoring a sudden edge on either side. */
function grade(before, here, after) {
  const a = (here - before) / SPAN, b = (after - here) / SPAN;
  return b < a - LIP ? (Math.abs(a) < Math.abs(b) ? a : b) : (a + b) / 2;
}

/**
 * The shape she rides over: the generated terrain, and the lumps in its snow. The physics slope under it stays flat;
 * this says how high the snow carries the board above that, and which way it tips there. SnowContact holds her up on
 * it with a spring. `on` is the lumps only; the terrain is always there.
 * The snow shader has the same sum (`rideHeight` in SnowField), so tracks fit.
 */
export class Bumps {
  constructor(slope, on = true, terrain = null) {
    this.slope = slope;
    this.on = on;
    this.terrain = terrain;
  }

  get active() { return this.on || !!this.terrain; }

  /** How far the lumps alone carry her. `snow` is the kind of snow there: { powder, ice }. */
  lumps(x, s, snow) {
    if (!this.on || (this.terrain?.bridge && this.terrain.bridge.deck(x, s) !== null)) return 0;
    const lift = BUMPS.lift * (1 - snow.ice), size = (1 - 0.3 * snow.powder) * (1 - 0.9 * snow.ice) * (this.terrain ? this.terrain.style.groomed : 1);
    return Math.max(0, lift + size * rideLumpsAt(x, s));
  }

  /** Height in metres above the flat slope at x across, s downhill. */
  height(x, s, snow) { return this.lumps(x, s, snow) + (this.terrain ? this.terrain.ride(x, s) : 0); }

  /** The way the snow faces there, in the world. */
  normal(x, s, snow, out) {
    const h = this.height(x, s, snow);
    const dx = grade(this.height(x - SPAN, s, snow), h, this.height(x + SPAN, s, snow));
    const ds = grade(this.height(x, s - SPAN, snow), h, this.height(x, s + SPAN, snow));
    return out.set(-dx, 1, -ds).normalize().applyQuaternion(this.slope.rotation);
  }

  /** m/s^2 the terrain's own curve pushes back with at this velocity: her legs brace for a ramp before it squashes them. */
  brace(x, s, velocity) {
    if (!this.terrain) return 0;
    const T = this.terrain, D = 1.1, vs = this.slope.along(velocity), v2 = velocity.x ** 2 + vs ** 2;
    if (v2 < 4) return 0;
    const k = D / Math.sqrt(v2), a = velocity.x * k, b = vs * k;
    return Math.max(0, Math.min(40, (v2 * (T.ride(x + a, s + b) + T.ride(x - a, s - b) - 2 * T.ride(x, s))) / (D * D)));
  }

  /** Height of a world position above the snow surface she rides on. */
  above(p, snow) { return this.slope.heightOf(p) - this.height(p.x, this.slope.distanceAlong(p), snow); }

  /** World position on the terrain. */
  point(x, s, out = new THREE.Vector3()) { return this.slope.surfacePoint(x, s, out).addScaledVector(this.slope.normal, this.terrain ? this.terrain.height(x, s) : 0); }

  /** Height in the world of the terrain straight above or below x, z. */
  level(x, z) {
    const { slope } = this, up = slope.normal; let s = 0, h = 0;
    for (let i = 0; i < 4; i++) { s = (z - slope.origin.z - h * up.z) / slope.downhill.z; h = this.terrain ? this.terrain.height(x, s) : 0; }
    return slope.origin.y + s * slope.downhill.y + h * up.y;
  }

  /** The way the ground faces under something in the air, over a longer stretch: what to land flat on. */
  landing(p, velocity, out) {
    const T = this.terrain;
    if (!T) return out.copy(this.slope.normal);
    const s = this.slope.distanceAlong(p) + 0.25 * this.slope.along(velocity), x = p.x + 0.25 * velocity.x, D = 1.5;
    return out.copy(_n.set(-(T.ride(x + D, s) - T.ride(x - D, s)) / (2 * D), 1, -(T.ride(x, s + D) - T.ride(x, s - D)) / (2 * D)).normalize().applyQuaternion(this.slope.rotation));
  }
}
