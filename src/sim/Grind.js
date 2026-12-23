import { BREAKS } from './Smash.js';
import * as THREE from 'three';
import { BOARD, CONTROL } from '../config.js';

const { clamp } = THREE.MathUtils;
const SLOWEST = 4, REST = 0.4;            // m/s it takes to get on; s after leaving one before she can take the next
const FENCE_TIME = 3.2;                   // s before the side fence throws her off
const SIDEWAYS = { board: Math.PI / 2, tail: 0, nose: 0, flat: 0 };
const ALL = 0xffff, FENCE = 0x0002;
/** Collision groups: [what it is] << 16 | [what it meets]. */
export const GROUPS = { fence: (FENCE << 16) | ALL, rider: 0xffffffff, ghost: ((0xfffd << 16) | 0xfffd) >>> 0 };
const _at = new THREE.Vector3(), _dir = new THREE.Vector3(), _up = new THREE.Vector3(), _fwd = new THREE.Vector3(), _x = new THREE.Vector3(), _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4();

/**
 * Sliding along a rail. Coming down on one, or riding onto its low end, takes hold of her: from then until she jumps or it ends the rail
 * decides where she is, not the snow. A fallen tree has branches: ride into one and she is off it (`snag`). `physics.park` has the lines. Tricks.js says what it is worth and which way round she stands on it.
 */
export class Grind {
  constructor(rider) { this.rider = rider; this.reset(); }
  reset() { this.on = this.left = null; this.touched = this.snag = this.snapped = false; this.rest = 0; this.style = 'flat'; this.side = 1; this.ghost(0); }
  /** For so long she goes through the side fences, whose solid part is taller than what you see. */
  ghost(t) { const g = t > 0 ? GROUPS.ghost : GROUPS.rider; this.through = t; if (g !== this.groups) { this.groups = g; this.rider.boardCollider?.setCollisionGroups(g); this.rider.pillCollider?.setCollisionGroups(g); } }

  /** Before each step. True while a rail has her: snow and muscles have nothing to do then. */
  step(dt) {
    const r = this.rider, s = r.state, park = r.physics.park;
    if (this.through > 0 && !this.on) this.ghost(Math.max(0, this.through - dt));
    this.rest = Math.max(0, this.rest - dt);
    s.rail = 0; if (s.grounded && !this.on) this.touched = true;
    if (!park) { if (this.on) this.reset(); return false; }
    if (!this.on && !(this.rest <= 0 && s.speed > SLOWEST && !r.input.brake && this.catch(park))) return false;
    const g = this.on; g.t += dt;
    this.chained(g); if (g.quit) return this.leave(false);
    if (r.input.jump) return this.leave(true);
    const was = g.u; g.u += g.v * g.way * dt;
    if (g.line.branches?.some((b) => (was - b) * (g.u - b) <= 0)) if (g.v >= BREAKS) { g.v *= 0.94; this.snapped = true; } else { g.v *= 0.6; this.snag = true; return this.leave(false); }
    if (g.u <= 0 || g.u >= g.line.total || (g.line.kind === 'fence' && g.t > FENCE_TIME)) return this.leave(false);
    park.point(g.line, g.u, _at, _dir).y += BOARD.halfExtents.y + 0.02; _dir.multiplyScalar(g.way);
    g.v = clamp(g.v + (-_dir.y * 9.81 * 0.75 - 0.35) * dt, 5, 50);
    // which way round the board is
    const last = (g.way > 0 ? g.line.total - g.u : g.u) / g.v; // s until it ends: back in line by then
    const goal = last < 0.32 ? 0 : SIDEWAYS[this.style] * this.side; g.yaw += (goal - g.yaw) * (1 - Math.exp(-13 * dt));
    _up.set(0, 1, 0).addScaledVector(_dir, -_dir.y).normalize();
    _fwd.copy(_dir).applyAxisAngle(_up, g.yaw + (g.stance < 0 ? Math.PI : 0)); _x.crossVectors(_up, _fwd);
    _q.setFromRotationMatrix(_m.makeBasis(_x, _up, _fwd));
    const k = 1 - Math.exp(-22 * dt); g.off.multiplyScalar(1 - k);  // drawn onto it, not jerked
    r.body.setTranslation(_at.add(g.off), true); r.body.setRotation(s.rotation.clone().slerp(_q, k), true);
    r.body.setLinvel(_v.copy(_dir).multiplyScalar(g.v), true); r.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    s.stance = g.stance; s.lead.copy(_dir); s.groundNormal.copy(_up); r.control.lastGroundNormal.copy(_up); s.lean *= 0.9; s.grounded = false; s.rail = g.line.metal ? 1 : 0.5; s.slip = s.slipAngle = s.scrub = s.skid = s.push = 0; r.control.edge = r.control.edgeVel = 0;
    r.control.ollieTimer = Math.max(0, r.control.ollieTimer - dt);
    return true;
  }

  /** How many rails of one line in a row she has been on without touching the snow. */
  chained(g) { if (g.count) return; const p = this.left; g.count = p && g.line.chain !== undefined && p.line.chain === g.line.chain && p.line !== g.line && !this.touched ? p.count + 1 : 1; this.touched = false; }
  /** She came down on it badly: off she goes. */
  quit() { if (this.on) this.on.quit = true; }

  /** Is there one under her? */
  catch(park) {
    const r = this.rider, s = r.state, p = s.position, d = r.physics.slope.distanceAlong(p), air = !s.grounded;
    let best = null, near = air ? 1.05 : 0.7; const reach = near * (r.gear?.pull ? 1.7 : 1);
    for (const l of park.lines) {
      if (d < l.from - 1.5 || d > l.to + 1 || (l.kind === 'fence' && !air)) continue;
      for (let i = 1; i < l.pts.length; i++) {
        if (l.at[i][1] < d - 3 || l.at[i - 1][1] > d + 3) continue;
        const a = l.pts[i - 1], b = l.pts[i]; _dir.subVectors(b, a); const long = _dir.length(); _dir.divideScalar(long);
        const u = clamp(_v.subVectors(p, a).dot(_dir), 0, long); _at.copy(a).addScaledVector(_dir, u);
        const side = Math.hypot(p.x - _at.x, p.z - _at.z), up = p.y - _at.y;
        if (side > (l.kind === 'cable' && !best ? Math.max(near, 1.3) : l.metal && !best ? reach : near) || up < -0.4 || up > (air ? 0.3 : 0.25) || (!air && _at.y - r.physics.bumps.point(l.at[i - 1][0], l.at[i - 1][1], _x).y > 0.5)) continue;
        const along = s.velocity.dot(_dir) / s.speed; if (Math.abs(along) < (air ? 0.72 : 0.86)) continue;
        if (air && s.velocity.y - _dir.y * s.velocity.dot(_dir) > 0.8) continue; // still on her way up past it
        near = side; best = { line: l, u: l.long[i - 1] + u, way: Math.sign(along), at: _at.clone(), dir: _dir.clone() };
      }
    }
    if (!best || (best.way > 0 ? best.line.total - best.u : best.u) < 2.5) return false;
    best.dir.multiplyScalar(best.way);
    const yaw = Math.atan2(_x.crossVectors(best.dir, s.forward).y, best.dir.dot(s.forward)), stance = Math.abs(yaw) > Math.PI / 2 ? -1 : 1;
    this.on = { ...best, t: 0, v: Math.max(5, s.speed), stance, yaw: 0, off: p.clone().sub(best.at), quit: false }; this.on.off.y -= BOARD.halfExtents.y + 0.02;
    if (best.line.kind === 'fence') this.ghost(9);
    s.grounded = false;
    return true;
  }

  /** Off it again: `hop` with a jump, otherwise where it ends. */
  leave(hop) {
    const r = this.rider, s = r.state, g = this.on; this.on = null; this.rest = REST; this.style = 'flat';
    r.physics.park.point(g.line, clamp(g.u, 0, g.line.total), _at, _dir); _dir.multiplyScalar(g.way); _up.set(0, 1, 0).addScaledVector(_dir, -_dir.y).normalize();
    _v.copy(_dir).multiplyScalar(g.v).addScaledVector(_up, hop ? CONTROL.ollieImpulse / s.mass : 2.1);
    if (g.line.kind === 'fence') { _v.x += g.line.inward * 2.6; this.ghost(0.5); }
    r.body.setLinvel(_v, true); s.velocity.copy(_v); s.grounded = false;
    if (hop) { r.control.ollieTimer = CONTROL.ollieCooldown; r.control.rise = CONTROL.ollieHold; r.input.jump = false; }
    this.left = g; return false;
  }
}
