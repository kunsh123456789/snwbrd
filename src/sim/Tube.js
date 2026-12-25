import * as THREE from 'three';
import { BOARD } from '../config.js';

const { clamp, smoothstep: soft } = THREE.MathUtils, UP = new THREE.Vector3(0, 1, 0);
export const R = 5.2;                                   // m, half as wide as it is
const FUNNEL = 40, OUT = 26, CLIFF = 2 * R + 5;         // m of snow that leads into it, and away from it; m of mountain over its floor
const IN = R - BOARD.halfExtents.y - 0.02;              // how far from the middle of it she is, on its wall
const TURN = [1.05, 1.75], STICK = [0, 4];              // rad/s she turns at on a flat board and on a curved one; m/s^2 it holds on with, upside down
const EASY = 0.25, HOP = 4.4, SLOWEST = 9, FASTEST = 27; // share of her weight that is left out across it; m/s of a jump; m/s along it
const HOME = 26;                                        // m before its end that bring her down to its floor
const _t = new THREE.Vector3(), _o = new THREE.Vector3(), _e = new THREE.Vector3(), _a = new THREE.Vector3(), _v = new THREE.Vector3(), _f = new THREE.Vector3(), _x = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4();

/** How much of the ground at `s` belongs to the way into a pipe, or out of it. */
export const beforeTube = (t, s) => soft(s, t.from - FUNNEL, t.from - 4) * (1 - soft(s, t.to + 2, t.to + OUT));
/** The ground round it, over its floor, `v` metres from its middle: a bowl that takes her in, and under it and over it the mountain. */
export function round(t, v, s) {
  if (s > t.from && s < t.to) return v < R + 2.2 ? -0.8 : CLIFF * soft(v, R + 2.2, R + 3.8) - 0.8;
  return v < 0.8 * R ? R - Math.sqrt(R * R - v * v) : Math.min(CLIFF, 0.4 * R + (v - 0.8 * R) * 1.33);
}

/**
 * The giant pipe: a tunnel of ice, round, to ride up the walls of and over the top. The snow is one height for every spot, so in here it is not the snow that
 * carries her: she is held to the inside of a circle that runs down the hill, and falls off the top of it when she is too slow. What speed she has she keeps; steering turns it up the wall.
 */
export class Tube {
  /** `on(what, n)`: 'in', 'over' when she is upside down, 'loop' for every whole turn, 'fell' off the top of it, 'out'. */
  constructor(rider, on = () => {}) { Object.assign(this, { rider, on, tubes: [] }); this.reset(); }
  reset() { this.at = null; this.angle = 0; this.turned = 0; this.over = false; this.wall = true; this.off = _x.clone().set(0, 0, 0); this.steer = 0; this.air = 0; this.sunk = 0; }
  /** `ground.point` gives the snow in the world. */
  rebuild(terrain, slope) {
    this.reset(); this.slope = slope; this.tubes = (terrain.tubes ?? []).map((t) => {
      const pts = []; for (let s = t.from - 4; s <= t.to + 6; s += 2) pts.push(slope.surfacePoint(terrain.lane(t.lane, s), s).addScaledVector(slope.normal, terrain.floor(s) + R)); return { ...t, pts };
    });
  }
  /** The middle of it at `s`, and which way it goes there. */
  axis(t, s, out, dir) {
    const u = clamp((s - t.from + 4) / 2, 0, t.pts.length - 1.001), i = Math.floor(u), k = u - i, p = t.pts; out.lerpVectors(p[i], p[i + 1], k);
    dir?.subVectors(p[Math.min(p.length - 1, i + 2)], p[Math.max(0, i - 1)]).normalize(); return out;
  }
  /** She is on some other ground than this one. */
  elsewhere() { return this.rider.physics.slope !== this.slope; }
  tubeAt(s) { return this.tubes.find((t) => s >= t.from && s < t.to) ?? null; }

  /** Before each step. True while she is in one. */
  step(dt) {
    if (!this.tubes.length || (!this.at && this.elsewhere())) return false; const r = this.rider, s = r.state, d = this.slope.distanceAlong(s.position), t = this.tubeAt(d);
    if (!t) { if (this.at) this.leave(); return false; }
    this.axis(t, d, _a, _t); _o.subVectors(s.position, _a); _o.addScaledVector(_t, -_o.dot(_t)); let far = _o.length(); if (far > 0.05) _o.divideScalar(far); else _o.set(0, -1, 0);
    if (!this.at) { this.at = t; this.wall = true; this.air = this.turned = 0; this.over = false; this.off.copy(_o).multiplyScalar(far - Math.min(far, IN)); far = Math.min(far, IN); if (far < IN - 0.6) this.wall = false; this.on('in'); }
    _e.crossVectors(_t, _o); _v.copy(s.velocity).addScaledVector(UP, 9.81 * EASY * dt * (1 - _t.y * _t.y)); // she does not weigh all that much in here
    let along = _v.dot(_t), out = _v.dot(_o), round = _v.dot(_e); const curved = r.shape === 1 ? 1 : 0, left = t.to - d, home = soft(left, 6, HOME), inp = r.input, low = Math.atan2(_o.dot(_e0(_t)), -_o.y); // `low`: rad from its floor, + to her left
    this.steer += (inp.steer * home - this.steer) * (1 - Math.exp(-9 * dt));
    const on = this.wall ? out + STICK[curved] * dt > 0 : far >= IN - 0.03 && out > 0;
    if (on) {
      if (!this.wall) { this.wall = true; this.air = 0; } out = 0;
      let speed = Math.hypot(along, round), way = Math.atan2(round, along) - this.steer * TURN[curved] * dt; if (Math.abs(inp.steer) < 0.1) way *= Math.exp(-0.5 * dt);
      way = clamp(way, -0.98, 0.98); speed -= (inp.brake ? 7 : 0.0012 * speed * speed * (inp.tuck ? 0.6 : 1)) * dt; along = speed * Math.cos(way); round = speed * Math.sin(way);
      if (home < 1) round += ((-low * 3 - round) * (1 - home)) * (1 - Math.exp(-9 * dt));
      const by = round * dt / R; this.turned += by; if (Math.abs(low) > 2.5) { if (!this.over) { this.over = true; this.on('over'); } } else if (Math.abs(low) < 0.8) this.over = false;
      if (Math.abs(this.turned) >= 2 * Math.PI) { this.turned -= Math.sign(this.turned) * 2 * Math.PI; this.on('loop', ++this.loops); }
      if (inp.jump && home > 0.5) { out = -HOP; this.wall = false; }
    } else { if (this.wall && Math.abs(low) > 1.7) this.on('fell'); this.wall = false; this.air += dt; if (far >= IN) out = Math.min(out, 0); this.turned = 0; }
    along = clamp(along, inp.brake ? 5 : SLOWEST, FASTEST);
    // where that puts her
    this.angle = low; this.off.multiplyScalar(Math.exp(-10 * dt)); const near = this.wall ? IN : Math.min(far, IN); _x.copy(_a).addScaledVector(_o, near).addScaledVector(_t, _v.subVectors(s.position, _a).dot(_t)).add(this.off); r.body.setTranslation(_x, true);
    _v.copy(_t).multiplyScalar(along).addScaledVector(_o, out).addScaledVector(_e, round); r.body.setLinvel(_v, true); r.body.setAngvel({ x: 0, y: 0, z: 0 }, true); s.velocity.copy(_v); s.speed = _v.length();
    _f.copy(_v).addScaledVector(_o, -out).normalize(); s.lead.copy(_f); _f.multiplyScalar(s.stance); _a.copy(_o).negate(); _x.crossVectors(_a, _f).normalize(); _q.setFromRotationMatrix(_m.makeBasis(_x, _a, _f));
    r.body.setRotation(s.rotation.clone().slerp(_q, 1 - Math.exp(-(this.wall ? 18 : 6) * dt)), true);
    s.grounded = this.wall; s.groundNormal.copy(_a); r.control.lastGroundNormal.copy(_a); r.control.edge = s.edge = this.steer; r.control.edgeVel = 0; s.lean = 0.75 * this.steer; s.slip = s.slipAngle = s.scrub = s.skid = s.push = 0; s.rail = 0;
    r.control.ollieTimer = Math.max(0, r.control.ollieTimer - dt); return true;
  }
  leave() { const n = this.loops; this.at = null; this.loops = 0; this.on('out', n); }
  /** From behind: the camera goes along inside of it, nearer to the middle than she is, and does not come out through the wall. */
  film(camera, target) {
    const d = this.slope?.distanceAlong(camera.position), t = d === undefined ? null : this.tubes.find((q) => d > q.from - 3 && d < q.to + 5); this.sunk = t ? 1 : 0; if (!t) return false;
    this.axis(t, d, _a, _t); _o.subVectors(camera.position, _a); const s = _o.dot(_t); _o.addScaledVector(_t, -s); let far = _o.length();
    if (this.at) { _x.copy(target); const h = this.slope.distanceAlong(target); this.axis(t, clamp(h, t.from, t.to), _v); _x.sub(_v); _x.addScaledVector(_t, -_x.dot(_t)).multiplyScalar(0.3); this.mix = Math.min(1, (this.mix ?? 0) + 0.06); _o.lerp(_x, this.mix); far = _o.length(); } else this.mix = 0;
    if (far > R - 1) _o.multiplyScalar((R - 1) / far); camera.position.copy(_a).add(_o).addScaledVector(_t, s);
    if (this.at) { this.axis(t, clamp(d + 13, t.from, t.to + 4), _v); _x.copy(target).lerp(_v, 0.4); _q.copy(camera.quaternion); camera.lookAt(_x); camera.quaternion.slerpQuaternions(_q, camera.quaternion.clone(), this.mix); }
    return true;
  }
}
Tube.prototype.loops = 0;
/** To her left, square to the pipe and level. */
const _l = new THREE.Vector3(); const _e0 = (t) => _l.crossVectors(UP, t).normalize();
