/** The parts of the lab, left to right: where the camera stands for each, in metres along the back wall. */
export const AREAS = [
  { id: 'bath', name: 'Bathroom', x: -23.8 },
  { id: 'closet', name: 'Closet', x: -18.2 },
  { id: 'den', name: 'Lily\'s corner', x: -12.45 },
  { id: 'kitchen', name: 'Kitchen', x: -6.7 },
  { id: 'bench', name: 'Workbench', x: 0.1 },
  { id: 'study', name: 'Snow study', x: 6.8 },
  { id: 'living', name: 'Living room', x: 13 },
];
export const BENCH = AREAS.findIndex((a) => a.id === 'bench');
const LEAD = 0.28;            // s of a flick's speed that count as distance
const ENOUGH = 0.16;          // share of the way to the next area that is enough to go there
const FIRST = AREAS[0].x, LAST = AREAS[AREAS.length - 1].x;

/** Where along the lab you are looking. Dragged it follows the hand; let go it glides to an area and stops. */
export class Pan {
  constructor() { this.at = BENCH; this.x = AREAS[BENCH].x; this.v = 0; this.held = false; }
  get area() { return AREAS[this.at]; }
  get moving() { return this.held || Math.abs(this.x - this.area.x) > 0.02 || Math.abs(this.v) > 0.02; }

  grab() { this.held = true; this.from = this.raw = this.x; this.v = 0; }
  /** `dx` metres in `dt` seconds. Past the ends it only gives a little. */
  drag(dx, dt) {
    if (!this.held) return;
    this.raw += dx;
    const over = this.raw < FIRST ? this.raw - FIRST : this.raw > LAST ? this.raw - LAST : 0, x = this.raw - over + over / (1 + 2 * Math.abs(over));
    this.v += ((x - this.x) / Math.max(dt, 0.004) - this.v) * 0.4;
    this.x = x;
  }
  /** `still`: the hand had stopped before it let go. Gives the area it goes to. */
  release(still = false) {
    if (!this.held) return this.at;
    this.held = false;
    if (still) this.v = 0;
    this.v = Math.max(-14, Math.min(14, this.v));
    const lead = this.x + this.v * LEAD, moved = lead - this.from, near = AREAS.reduce((b, a, i) => (Math.abs(a.x - lead) < Math.abs(AREAS[b].x - lead) ? i : b), 0);
    const next = AREAS[this.at + Math.sign(moved)];
    this.at = near === this.at && next && Math.abs(moved) > ENOUGH * Math.abs(next.x - this.area.x) ? this.at + Math.sign(moved) : near;
    return this.at;
  }
  go(i) { this.held = false; this.at = Math.max(0, Math.min(AREAS.length - 1, i)); return this.at; }
  jump(i) { this.go(i); this.x = this.area.x; this.v = 0; }

  update(dt, stiff = 6.5) {
    if (this.held) return;
    // a spring that does not overshoot, worked out exactly so a long frame does no harm
    const d = this.x - this.area.x, c = this.v + stiff * d, e = Math.exp(-stiff * dt);
    this.x = this.area.x + (d + c * dt) * e;
    this.v = (this.v - stiff * c * dt) * e;
    if (Math.abs(this.x - this.area.x) < 5e-4 && Math.abs(this.v) < 5e-3) { this.x = this.area.x; this.v = 0; }
  }
}
