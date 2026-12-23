const ASTRAY = [3, 17], HOME = 22;                      // m past the edge where nobody has put a fence, and m/s^2 that turn her back at the far end of it
export const WIDE = 1.9;                                // m between the halves of a split boulder
/** What there is to jump over and to squeeze through out there: rock gaps, and boulders that have split. */
export class Gaps {
  /** `on(what, n)`: 'gap' from one rock to the other, 'short' when she comes down between them, 'split' through a boulder. */
  /** No fences out there: the further she strays, the more the mountain turns her back. */
  home(terrain, dt) {
    if (!terrain.style.off) return; const s = this.rider.state, d = this.rider.physics.slope.distanceAlong(s.position), x = s.position.x - terrain.centre(d), far = Math.abs(x) - terrain.half(d) - ASTRAY[0]; if (far <= 0 || d > terrain.length) return;
    const k = Math.min(1, far / (ASTRAY[1] - ASTRAY[0])), v = this.rider.body.linvel(), out = v.x * Math.sign(x), slow = HOME * k + Math.max(0, out) * 3 * k; this.rider.body.setLinvel({ x: v.x - Math.sign(x) * slow * dt * (out > -5 ? 1 : 0), y: v.y, z: v.z }, true);
  }
  constructor(rider, on = () => {}) { Object.assign(this, { rider, on }); this.reset(); }
  reset() { this.f = null; this.was = null; }
  update(terrain, dt = 1 / 120) {
    this.home(terrain, dt);
    const s = this.rider.state, { slope } = this.rider.physics, x = s.position.x, d = slope.distanceAlong(s.position), was = this.was ?? d; this.was = d;
    const f = terrain.features.find((q) => q.type === 'gap' && d >= q.s + q.run - 2.5 && d <= q.s + q.length && Math.abs(x - terrain.middle(q, d)) < q.half + 1.2) ?? null, lip = f && f.s + f.run;
    if (f && s.grounded && d < lip + 0.6) this.f = f;                          // off this one
    if (this.f && s.grounded && d > this.f.s + this.f.run + 0.9) { const g = this.f, end = g.s + g.run + g.wide; this.f = null; if (d < g.s + g.length + 25) this.on(d > end - 0.6 ? 'gap' : 'short'); }
    for (const b of terrain.splits ?? []) if (was < b.s && d >= b.s && Math.abs(x - b.x) < WIDE / 2 + 0.1 && Math.abs(s.velocity.x) < 9) this.on('split');
    if (s.speed < 3) for (const b of terrain.splits ?? []) { const by = x - b.x, side = Math.abs(by); if (d < b.s && d > b.s - b.size - 2 && side > WIDE / 2 - 0.3 && side < WIDE / 2 + b.size + 0.3) { const v = this.rider.body.linvel(); this.rider.body.setLinvel({ x: Math.sign(by) * (side < 2.1 ? -3 : 3), y: v.y, z: v.z }, true); } } // stuck against one: off to the nearer side
  }
}
