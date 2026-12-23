import * as THREE from 'three';
import { RAPIER } from '../physics/PhysicsWorld.js';
import { aside, sunk } from './Lift.js';

const NEAR = 16, AWAY = -900;          // m from her at which a chair is made solid, and where the spare bodies wait
const G = 9.8, STILL = 0.7, FAR = 1.15; // how soon a chair hangs still again (1/s), and the most it swings, rad
const HER = [0.3, 0.95, 1.55], WIDE = 0.34; // how high up her there is something to hit, and how thick she is
const { clamp } = THREE.MathUtils;
const _o = new THREE.Object3D(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _n = new THREE.Vector3();
_o.rotation.order = 'YXZ';

/** What a chair or a cabin does on its hanger: swings to and fro, and sideways. `to` and `side` are the angles. */
export class Swings {
  constructor(long) { this.long = long; this.all = new Map(); }
  /** `x`, `z`: m/s it is given at the bottom, across and along the way it faces. */
  push(i, x, z) { const s = this.all.get(i) ?? { to: 0, side: 0, vt: 0, vs: 0 }; s.vt -= z / this.long; s.vs += x / this.long; this.all.set(i, s); }
  update(dt) {
    for (const [i, s] of this.all) {
      for (let left = Math.min(dt, 0.1); left > 1e-6; left -= 1 / 120) { const h = Math.min(left, 1 / 120), w = G / this.long, k = Math.exp(-STILL * h); s.vt = (s.vt - w * Math.sin(s.to) * h) * k; s.vs = (s.vs - w * Math.sin(s.side) * h) * k; s.to += s.vt * h; s.side += s.vs * h; }
      for (const [a, v] of [['to', 'vt'], ['side', 'vs']]) if (Math.abs(s[a]) > FAR) { s[a] = FAR * Math.sign(s[a]); s[v] *= -0.3; }
      if (Math.abs(s.to) + Math.abs(s.side) + Math.abs(s.vt) + Math.abs(s.vs) < 0.004) this.all.delete(i);
    }
  }
  turn(i, out) { const s = this.all.get(i); if (s) { out.rotation.x += s.to; out.rotation.z += s.side; } return out; }
}

/** The chairlift and the gondola as things she can run into, on the board and on foot. The towers and stations stand fast; what hangs on the rope gives way, swings, and gives her a shove. */
export class LiftBodies {
  /** `lifts`: Lift and Gondola, each with `solid`: { parts: [{ at, half }], fixed: [{ x, y, z, half, r }] }. `on(what, hard, foot)`: something has hit her. */
  constructor(physics, lifts, on = () => {}) {
    this.on = on; this.quiet = 0; this.boxes = [];
    const { world } = physics, slick = (c) => c.setFriction(0.1).setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min); this.world = world; this.slick = slick; this.lines = lifts.map((lift) => {
      const spare = Array.from({ length: 3 }, () => { const body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, AWAY, 0)); for (const { at, half } of lift.solid.parts) world.createCollider(slick(RAPIER.ColliderDesc.cuboid(...half)).setTranslation(...at), body); return { body, i: -1 }; });
      const wall = Array.from({ length: 2 }, () => ({ x: 0, z: 0, hw: 0, hd: 0, rot: 0, top: 1e9, prop: { down: true } })); this.boxes.push(...wall); // for whoever walks: Walker.js goes by these
      return { lift, spare, wall, lead: 0 };
    }); this.stand();
  }
  /** The towers, where they stand now: again whenever a line has been moved (Lift.lean). */
  stand() {
    if (this.fixed) this.world.removeRigidBody(this.fixed); this.fixed = this.world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
    for (const { lift } of this.lines) for (const f of lift.solid.fixed) {
      const x = f.x + aside(lift.off, f.z), y = f.y - sunk(lift.off, f.z); if (lift.off && f.z < 40) continue; // the station up there is out of sight
      this.world.createCollider(this.slick(f.r ? RAPIER.ColliderDesc.cylinder(f.half, f.r) : RAPIER.ColliderDesc.cuboid(...f.half)).setTranslation(x, y, f.z), this.fixed);
    }
  }
  /** The ones near `p`, nearest first: which, and how far. */
  near(line, p) {
    const { lift, lead } = line, out = []; if (Math.abs(p.x - lift.x - aside(lift.off, p.z)) > NEAR + 3) return out;
    for (let i = 0; i < lift.count; i++) { const d = lift.at(lift.along(i) + lead, _o).position.distanceTo(p); if (d < NEAR) out.push({ i, d }); }
    return out.sort((a, b) => a.d - b.d);
  }
  place(line, i) { const { lift } = line; lift.at(lift.along(i) + line.lead, _o); lift.swings.turn(i, _o); return _o; }
  /** Does she touch chair `i`? Gives it a push the first time, and says how hard: `p` where her feet are, `v` her speed. */
  meet(line, i, p, v, dt, foot) {
    const { lift } = line, o = this.place(line, i), turn = _q.copy(o.quaternion).invert(), face = o.rotation.y; let best = 1e9; // `face`: chairs go the way they face
    for (const h of HER) for (const { at, half } of lift.solid.parts) {
      _p.set(p.x, p.y + h, p.z).sub(o.position).applyQuaternion(turn); const c = [_p.x - at[0], _p.y - at[1], _p.z - at[2]], d = c.map((q, k) => q - clamp(q, -half[k], half[k])), far = Math.hypot(...d); if (far < best) { best = far; _n.set(...(far > 1e-4 ? d : [0, 0, Math.sign(c[2]) || 1])).normalize(); }
    }
    _n.applyQuaternion(o.quaternion); const go = lift.pace, bx = v.x - Math.sin(face) * go, bz = v.z - Math.cos(face) * go, by = v.y ?? 0, close = -(bx * _n.x + by * _n.y + bz * _n.z);
    if (best > WIDE + 0.06 + Math.max(0, close) * dt * 1.5 || close < 0.8 || this.quiet > 0) return null;
    this.quiet = 0.45; const give = Math.min(close, 14) * lift.solid.give, x = -_n.x * give, z = -_n.z * give, s = Math.sin(face), c = Math.cos(face); lift.swings.push(i, x * c - z * s, x * s + z * c);
    const hit = { hard: clamp(close / 14, 0.12, 1), x: _n.x, y: _n.y, z: _n.z, close, face, side: Math.sign((p.x - o.position.x) * c - (p.z - o.position.z) * s) || 1 }; this.on(lift.solid.name, hit.hard, foot); return hit;
  }
  /** Before every step of the physics, when she is on her board. */
  step(dt, p, v) {
    this.quiet -= dt;
    for (const line of this.lines) {
      line.lead += line.lift.pace * dt; const near = this.near(line, p).slice(0, 3);
      for (const s of line.spare) if (s.i >= 0 && !near.some((n) => n.i === s.i)) { s.i = -1; s.body.setTranslation({ x: 0, y: AWAY, z: 0 }, false); s.body.setNextKinematicTranslation({ x: 0, y: AWAY, z: 0 }); }
      for (const n of near) {
        let s = line.spare.find((q) => q.i === n.i); const fresh = !s; s ??= line.spare.find((q) => q.i < 0); s.i = n.i; if (n.d < 6) this.meet(line, n.i, p, v, dt, false);
        const { position, quaternion } = this.place(line, n.i); if (fresh) { s.body.setTranslation(position, true); s.body.setRotation(quaternion, true); } s.body.setNextKinematicTranslation(position); s.body.setNextKinematicRotation(quaternion);
      }
    }
  }
  /** Every frame, before the lifts are drawn: they have caught up with the physics. */
  caught() { for (const l of this.lines) l.lead = 0; }
  /** On foot, before she moves: puts the walls where the chairs are, and shoves her aside. */
  walk(dt, w) {
    this.quiet -= dt; const p = w.position;
    for (const line of this.lines) {
      line.lead = 0; const near = w.seated ? [] : this.near(line, p);
      line.wall.forEach((b, k) => {
        const n = near[k]; b.prop.down = true; if (!n) return;
        const hit = !w.busy && n.d < 6 && this.meet(line, n.i, p, w.velocity, dt, true), o = this.place(line, n.i), big = line.lift.solid.parts.at(-1), under = _v.set(...big.at).applyQuaternion(o.quaternion).add(o.position);
        const low = under.y - big.half[1], face = o.rotation.y; Object.assign(b, { x: under.x, z: under.z, hw: big.half[0], hd: big.half[2], rot: face, top: under.y + 0.6 }); b.prop.down = low > p.y + 1.65;
        if (hit) { const c = Math.cos(face), s = Math.sin(face), k = 1.6 + 2.6 * hit.hard; w.velocity.x += hit.side * c * k + hit.x * k; w.velocity.z += -hit.side * s * k + hit.z * k; if (!w.air) w.air = { name: 'Jump', up: 1.6 + 2 * hit.hard }; w.fresh = true; } // off her feet, and out of its way
      });
    }
  }
}
