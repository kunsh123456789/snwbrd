import * as THREE from 'three';

const _v = new THREE.Vector3();
const FROM = 0.42, TO = 0.97, REACH = 1.3;             // the part of a bump that goes down, from trough to trough; m over the snow she still gets hold of it at

/**
 * Bumps in a row, pressed down on. A fresh press of W while she goes down the back of one throws her on, and pulls her down onto it
 * if she was about to leave the snow. One after another they are worth more each. Holding the key does nothing of the sort.
 */
export class Pump {
  constructor(rider, on = () => {}) { Object.assign(this, { rider, on }); this.reset(); }
  reset() { this.n = 0; this.last = null; this.was = true; this.row = null; this.rough = false; }

  /** The bump under a place: { f, k: which of the row, u: 0..1 through it }, or null. */
  static under(terrain, x, s) {
    for (const f of terrain.features) if (f.type === 'rollers' && s >= f.s && s < f.s + f.length && Math.abs(x - terrain.middle(f, s)) < f.half + 1) { const q = (s - f.s) / f.run; return { f, k: Math.floor(q), u: q % 1 }; }
    return null;
  }

  update(terrain) {
    const { rider } = this, s = rider.state, { slope, bumps } = rider.physics, down = !!rider.input.tuck, fresh = down && !this.was; this.was = down;
    const b = Pump.under(terrain, s.position.x, slope.distanceAlong(s.position)); this.row = b;
    if (!b) { if (this.n) this.end(); this.last = null; return; }
    if (this.last && (this.last.f !== b.f || b.k > this.last.k + 1)) { this.end(); this.last = null; } // let one go by
    if (!fresh || s.speed < 3 || bumps.above(s.position, s.snow) > REACH) return;
    if (this.last?.f === b.f && this.last.k === b.k) return;
    if (b.u < FROM || b.u > TO) { if (this.n) this.end(); return; } // on the way up it only costs her the row
    this.n++; this.last = b;
    const room = THREE.MathUtils.clamp((30 - s.speed) / 9, 0, 1), dv = (1.6 + 0.35 * Math.min(6, this.n)) * room;
    _v.copy(s.velocity).addScaledVector(s.groundNormal, -s.velocity.dot(s.groundNormal)).multiplyScalar((dv * s.mass) / Math.max(1, s.speed));
    if (!s.grounded) _v.addScaledVector(slope.normal, -Math.max(0, 1.5 + s.velocity.dot(slope.normal)) * s.mass);
    rider.applyImpulse(_v); this.on('pump', this.n);
  }
  end() { const n = this.n; this.n = 0; this.on('row', n); }
}
