import * as THREE from 'three';

const _v = new THREE.Vector3(), UP = 2.4, BACK = 1.6, HIGHEST = 12.5; // m/s more up off the lip of a quarter-pipe, and less on; m/s up at the most

/** Knows when she goes up a quarter-pipe and off its lip, and when she has been over a roof from one end to the other. */
export class Lips {
  /** `on(what)`: 'quarter' or 'roof'. */
  constructor(rider, on = () => {}) { Object.assign(this, { rider, on }); this.reset(); }
  reset() { this.f = null; this.roof = null; }
  update(terrain) {
    const r = this.rider, s = r.state, { slope } = r.physics, d = slope.distanceAlong(s.position), x = s.position.x, rail = r.grind.on;
    const f = terrain.features.find((q) => (q.type === 'quarter' || q.type === 'roof') && d >= q.s && d <= q.s + q.length + 1 && Math.abs(x - terrain.middle(q, d)) < q.half + 0.6) ?? null;
    if (f?.type === 'roof' && d > f.s + f.run && (s.grounded || rail)) this.roof = f;
    if (this.roof && d > this.roof.s + this.roof.run + this.roof.long) { const met = this.roof; this.roof = null; if (!s.grounded && d < met.s + met.length + 6) this.on('roof'); }
    if (s.grounded) { this.f = f; return; }
    const q = this.f; this.f = null; if (q?.type !== 'quarter' || d < q.s + q.run - 2.5 || s.speed < 5 || rail) return;
    const vn = s.velocity.dot(slope.normal); r.applyImpulse(_v.copy(slope.normal).multiplyScalar((Math.min(HIGHEST, vn + UP) - vn) * s.mass).addScaledVector(slope.downhill, -BACK * s.mass)); this.on('quarter');
  }
}
