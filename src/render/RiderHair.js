import * as THREE from 'three';
import { WIND } from './air.js';

/**
 * Swinging hair. Each bone is a little pendulum that wants to hang the way it was modelled and is
 * pushed by gravity, the wind of riding and her own movement. It runs after the body is posed.
 */
const STRAND = { stiff: 90, damp: 9, gravity: 45, wind: 125, shove: 7, limit: 1.0 };
const TIP = { stiff: 60, damp: 7, gravity: 45, wind: 160, shove: 7, limit: 1.1 };
const BUN = { stiff: 420, damp: 11, gravity: 0, wind: 14, shove: 4.5, limit: 0.32 };
// Spheres in head-bone space (y up, z out of her face) the hair can't pass: x, y, z, radius.
const HEAD = [[0, 0.115, 0.005, 0.100], [0, 0.085, 0.035, 0.092], [0, 0.015, 0.02, 0.092]];
const STEP = 1 / 120;

const Y = new THREE.Vector3(0, 1, 0);
const _qp = new THREE.Quaternion(), _q = new THREE.Quaternion(), _d0 = new THREE.Vector3(), _f = new THREE.Vector3();
const _o = new THREE.Vector3(), _p = new THREE.Vector3(), _a = new THREE.Vector3(), _v = new THREE.Vector3(), _axis = new THREE.Vector3();

export class RiderHair {
  static supports(model) { return !!model.getObjectByName('bun') && !!model.getObjectByName('hair1L'); }

  constructor(model) {
    this.head = model.getObjectByName('head');
    const link = (name, cfg, length, seed) => {
      const bone = model.getObjectByName(name);
      return { bone, cfg, length, seed, rest: bone.quaternion.clone(), dir: new THREE.Vector3(), vel: new THREE.Vector3() };
    };
    this.links = [link('hair1L', STRAND, 0.12, 0), link('hair2L', TIP, 0.12, 1.3), link('hair1R', STRAND, 0.12, 2.1), link('hair2R', TIP, 0.12, 3.7), link('bun', BUN, 0.08, 5)];
    this.time = 0;
    this.fresh = true;
    this.lastPos = new THREE.Vector3();
    this.lastVel = new THREE.Vector3();
    this.accel = new THREE.Vector3();
    this.past = new THREE.Vector3();
    this.spheres = HEAD.map(([x, y, z, r]) => ({ at: new THREE.Vector3(x, y, z), r, world: new THREE.Vector3() }));
  }

  update(dt, velocity) {
    if (dt <= 0) return;
    this.time += dt;
    this.head.getWorldPosition(_p);
    _v.subVectors(_p, this.lastPos).divideScalar(dt);
    if (this.fresh || _p.distanceTo(this.lastPos) > 4) { _v.copy(velocity); this.lastVel.copy(velocity); this.fresh = true; }
    _a.subVectors(_v, this.lastVel).divideScalar(Math.max(dt, 1 / 60)).clampLength(0, 25);
    this.accel.lerp(_a, 1 - Math.exp(-25 * dt)); // render timing jitters; feel the push, not the noise
    this.lastPos.copy(_p);
    this.lastVel.copy(_v);
    for (const s of this.spheres) this.head.localToWorld(s.world.copy(s.at));

    const wind = WIND.value; velocity = this.past.set(velocity.x - 1.4 * wind.x, velocity.y, velocity.z - 1.4 * wind.z); // against the air, not the ground
    const speed = velocity.length();
    const gust = 1 - Math.exp(-speed / 13);
    const steps = Math.min(12, Math.max(1, Math.round(dt / STEP))), h = Math.min(dt, 0.1) / steps;
    for (const l of this.links) {
      const { cfg } = l;
      l.bone.parent.getWorldQuaternion(_qp);
      _q.copy(_qp).multiply(l.rest);
      _d0.copy(Y).applyQuaternion(_q);
      if (this.fresh) { l.dir.copy(_d0); l.vel.set(0, 0, 0); }

      // steady push on the pendulum: gravity, fluttering wind, and the opposite of how her head accelerates
      const flutter = 1 + 0.28 * Math.sin(this.time * 17 + l.seed * 2) + 0.2 * Math.sin(this.time * 29 + l.seed * 5);
      _f.copy(velocity).multiplyScalar(speed > 0.1 ? (-cfg.wind * gust * flutter) / speed : 0).addScaledVector(this.accel, -cfg.shove);
      _f.y -= cfg.gravity;
      l.bone.getWorldPosition(_o);
      for (let i = 0; i < steps; i++) {
        l.vel.addScaledVector(_f, h).addScaledVector(l.dir, -cfg.stiff * h).addScaledVector(_d0, cfg.stiff * h).multiplyScalar(Math.exp(-cfg.damp * h));
        l.vel.addScaledVector(l.dir, -l.vel.dot(l.dir)); // it can swing but not stretch
        l.dir.addScaledVector(l.vel, h).normalize();
      }
      for (const s of this.spheres) {
        _p.copy(_o).addScaledVector(l.dir, l.length).sub(s.world);
        const d = _p.length();
        if (cfg !== BUN && d < s.r) l.dir.copy(_p.multiplyScalar(s.r / d).add(s.world).sub(_o)).normalize();
      }
      const angle = _d0.angleTo(l.dir);
      if (angle > cfg.limit) {
        _axis.crossVectors(_d0, l.dir).normalize();
        l.dir.copy(_d0).applyAxisAngle(_axis, cfg.limit);
        l.vel.multiplyScalar(0.5);
      }
      l.bone.quaternion.setFromUnitVectors(_d0, l.dir).multiply(_q).premultiply(_qp.invert());
      l.bone.updateMatrixWorld(true);
    }
    this.fresh = false;
  }
}
