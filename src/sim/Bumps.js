import { rideLumpsAt } from './lumps.js';
import { BUMPS } from '../config.js';

const SPAN = 0.45;                  // m either side of her that the tilt is measured over: the board bridges anything smaller

/**
 * The lumps as something to ride over. The physics slope itself stays flat; this says how high the snow
 * carries the board above it, and which way it tips there. SnowContact holds her up on it with a spring.
 * Turn `on` off for a smooth ride. The snow shader has the same sum (`rideHeight` in SnowField), so tracks fit.
 */
export class Bumps {
  constructor(slope, on = true) {
    this.slope = slope;
    this.on = on;
  }

  /** Height in metres at x across, s downhill. `snow` is the kind of snow there: { powder, ice }. */
  height(x, s, snow) {
    const lift = BUMPS.lift * (1 - snow.ice), size = (1 - 0.3 * snow.powder) * (1 - 0.9 * snow.ice);
    return Math.max(0, lift + size * rideLumpsAt(x, s));
  }

  /** The way the snow faces there, in the world. */
  normal(x, s, snow, out) {
    const dx = (this.height(x + SPAN, s, snow) - this.height(x - SPAN, s, snow)) / (2 * SPAN);
    const ds = (this.height(x, s + SPAN, snow) - this.height(x, s - SPAN, snow)) / (2 * SPAN);
    return out.set(-dx, 1, -ds).normalize().applyQuaternion(this.slope.rotation);
  }
}
