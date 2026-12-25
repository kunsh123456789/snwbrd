import * as THREE from 'three';
import { R, Tube } from '../sim/Tube.js';
import { CAVE, into, sway } from './sites.js';
import { throat } from './built.js';

const EARLY = 8, FROM = CAVE.mouth - 4, TO = CAVE.end + 1; // m behind its mouth in which she can still be taken in; where it begins to carry her, a little before the wall over the mouth, and where it lets her go
const _a = new THREE.Vector3(), _t = new THREE.Vector3(), _u = new THREE.Vector3(), _d = new THREE.Vector3(), _w = new THREE.Vector3(), IN = R - 0.06;
/** The ice cave out in the wild: in at the bottom of the hole, round its walls, and out of the cliff. It rides like the giant pipe on the hill (sim/Tube.js), but it lies under the mountain. */
export class Cave extends Tube {
  constructor(rider, on) { super(rider, on); this.site = null; this.slope = { distanceAlong: (p) => (this.site ? into(this.site, p.x, p.z)[0] : -1e9) }; }
  /** The one she is close to, or null. */
  take(site) {
    if (site?.id === this.site?.id) return; if (this.at) return; this.reset(); this.site = site; if (!site) { this.tubes = []; return; }
    const pts = []; for (let u = FROM - 4; u <= TO + 6; u += 2) pts.push(new THREE.Vector3(...throat(site, u))); this.tubes = [{ from: FROM, to: TO, pts }];
  }
  /** Only through the mouth of it: whoever rides over the top of the mountain is not in it. */
  step(dt) {
    if (!this.site) return false; if (this.at) return super.step(dt);
    const p = this.rider.state.position, [u, v] = into(this.site, p.x, p.z); if (u < FROM || u > FROM + EARLY || Math.abs(v - sway(u)) > CAVE.R) return false;
    if (p.y > throat(this.site, u)[1] + CAVE.R + 5 || this.rider.state.velocity.x * this.site.dir.x + this.rider.state.velocity.z * this.site.dir.z < 1) return false;
    // However she comes in, it is the floor she comes to: she is drawn down to it, not jerked, and goes the way it goes.
    const s = this.rider.state, m = this.axis(this.tubes[0], u, _a, _t); _u.set(0, 1, 0).addScaledVector(_t, -_t.y).normalize(); _d.copy(m).addScaledVector(_u, -IN); _w.subVectors(s.position, _d); _w.addScaledVector(_t, -_w.dot(_t)); s.position.sub(_w); const fast = Math.max(9, s.velocity.length()); s.velocity.copy(_t).multiplyScalar(fast);
    const was = super.step(dt); this.off.copy(_w).multiplyScalar(0.97); return was;
  }
  elsewhere() { return false; }
  /** How deep in it she is, 0 to 1. */
  get deep() { if (!this.at) return 0; const u = this.slope.distanceAlong(this.rider.state.position); return Math.max(0, Math.min(1, Math.min(u - CAVE.mouth, CAVE.end - u) / 14)); }
}
