const { max, min, hypot, sign, random } = Math;
export const RACE = 340, BATTLE = 26, FAR = 95, REACH = 1.15; // m to the flag, s of tricks, m apart at which it is off, and m at which shoulders meet
export const WHO = ['teal', 'violet', 'racer'];
const FEATS = [['Kickflip', 300], ['Indy', 260], ['Method', 420], ['Backflip', 650], ['360', 500], ['Double kickflip', 700]];

/** Somebody drops in beside her and wants a race to a flag, or a contest of tricks. Rides along the hill by its own rules, not the physics': the run is known by heart. */
export class Rival {
  /** `way`: { length, centre(s), half(s), jumps: [{ s, x, high }], things() → [{ x, s, r }] }. `on(what, v)`: 'in', 'go', 'trick', 'fell', 'shoved', 'near' (metres to go), 'won', 'lost', 'gone'. */
  constructor(way, on = () => {}) { Object.assign(this, { way, on }); this.met = 0; this.reset(); }
  reset() { this.state = null; this.rest = 24; this.n = 0; }
  get on_() { return !!this.state && this.state !== 'leave'; }
  start(s, x, v, kind = this.met % 2 ? 'battle' : 'race') {
    if (s > this.way.length - (kind === 'race' ? RACE : 330) - 95) return false; this.who = WHO[this.met++ % WHO.length]; this.n++; this.kind = kind; const side = x > this.way.centre(s) ? -1 : 1;
    Object.assign(this, { state: 'in', t: 0, side, s: s - 7, x: x + side * 5, v: max(9, v * 1.2), vx: 0, y: 1.6, vy: 0, up: true, down: 0, points: 0, mine: 0, lean: 0, act: null, slow: 0, flag: null }); this.on('in', this); return true;
  }
  /** `her`: { s, x, v, up }. `may`: one may turn up by himself now. */
  update(dt, her, may = false) {
    if (!this.state) { this.rest -= dt; if (may && this.rest < 0 && this.n < 1 && her.v > 7) this.start(her.s, her.x, her.v); return; }
    this.t += dt; this.ride(dt, her); const gap = this.s - her.s;
    if (this.state === 'in') { if (this.t > 2.4 && !this.up) { this.state = 'go'; this.t = 0; if (this.kind === 'race') this.flag = Math.max(this.s, her.s) + RACE; this.on('go', this); } }
    else if (this.state === 'go') {
      if (this.kind === 'race') { const left = this.flag - her.s; if (left < 100 && !this.told) { this.told = true; this.on('near', left); } if (her.s >= this.flag || this.s >= this.flag) this.end(her.s >= this.s); }
      else { this.left = max(0, BATTLE - this.t); if (!this.left && !this.up) this.end(this.mine > this.points); }
      if (this.state === 'go' && Math.abs(gap) > FAR) this.end(gap < 0);
    } else if (this.t > 7 || Math.abs(gap) > 110) { this.state = null; this.on('gone', this); }
    if (this.on_ && this.state === 'go' && !this.down && !this.untouched && Math.abs(gap) < 1.7 && Math.abs(this.x - her.x) < REACH && Math.abs((her.high ?? 0) - this.y) < 1.4) this.shove(sign(this.x - her.x) || 1, her.v);
    this.untouched = max(0, (this.untouched ?? 0) - dt);
  }
  /** What she has made of a combo, while it is a contest of tricks. */
  scored(points) { if (this.state === 'go' && this.kind === 'battle') this.mine += points; }
  /** A shoulder: off to that side, and slower for it. A second one soon after, and it is a fall. */
  shove(way, v = 12) { this.untouched = 1.1; this.vx = way * (4 + 0.15 * v); this.slow = max(this.slow, 1.3); this.lean = way * 0.6; if ((this.shaken = (this.shaken ?? 0) + 1) >= 2) this.fall(); this.on('shoved', this); }
  /** A snowball, or one shove too many. */
  fall() { if (!this.state || this.down) return; this.down = 1.6; this.shaken = 0; this.act = null; this.v *= 0.45; this.on('fell', this); }
  end(won) { this.state = 'leave'; this.t = 0; this.told = false; this.on(won ? 'won' : 'lost', this); }
  ride(dt, her) {
    const { way } = this, gap = this.s - her.s, c = way.centre(this.s + 8), half = way.half(this.s) - 3;
    // just in front, where they can be seen; on the last stretch only somebody who hurries gets past
    const last = this.flag && this.flag - her.s < 120, goal = this.state === 'in' ? 3.5 : last ? (her.v > 16.5 ? -4 : 5) : 4 + 2 * Math.sin(this.t * 0.5 + this.met), want = this.state === 'leave' ? max(her.v * 1.1, 17) : max(7, min(29, her.v * (1 + max(-0.35, min(0.45, (goal - gap) * 0.05))))); const k = this.down ? 0.4 : this.slow > 0 ? 0.6 : 1;
    this.slow = max(0, this.slow - dt); if (this.down) { this.down = max(0, this.down - dt); } this.v += (want * k - this.v) * (1 - Math.exp(-(this.down ? 2.4 : 1.5) * dt)); this.s += this.v * dt;
    // the way down: its own line beside her, over a jump where there is one, round what stands there
    const jump = way.jumps.find((j) => j.s > this.s + 1 && j.s - this.s < 34 && Math.abs(j.x - this.x) < 9); let to = this.state === 'leave' ? c + this.side * (half + 1) : jump ? jump.x : her.x + this.side * (4 + 1.6 * Math.sin(this.s / 31 + this.met)); if (!jump && Math.abs(gap) < 7 && Math.abs(to - her.x) < 2.2) to = her.x + (this.x > her.x ? 2.6 : -2.6); to = max(c - half, min(c + half, to)); if (this.state !== 'leave' && Math.abs(to - her.x) < 2 && Math.abs(gap) < 6) { this.side *= -1; to = her.x + this.side * 4; }
    for (const t of way.things(this.s)) { const ahead = t.s - this.s, off = this.x - t.x; if (ahead > -1 && ahead < 5 + this.v * 0.9 && Math.abs(off) < t.r + 1.3) to = t.x + (sign(off) || 1) * (t.r + 1.9); }
    const push = max(-1, min(1, (to - this.x) * 0.28)); this.vx += (push * min(9, this.v * 0.6) - this.vx) * (1 - Math.exp(-3.2 * dt)); this.x += this.vx * dt; this.x = max(way.centre(this.s) - way.half(this.s) - 0.6, min(way.centre(this.s) + way.half(this.s) + 0.6, this.x));
    this.lean += (max(-0.75, min(0.75, this.vx * 0.13)) - this.lean) * (1 - Math.exp(-7 * dt));
    // and into the air
    if (!this.up) { const j = way.jumps.find((q) => q.s > this.s - this.v * dt * 1.5 && q.s <= this.s && Math.abs(q.x - this.x) < 3.4), hop = !this.down && this.kind === 'battle' && this.state === 'go' && this.t > (this.next ?? 1.5); if (j && !this.down) this.leap(4 + 1.2 * j.high); else if (hop) { this.next = this.t + 2.6 + 2.2 * random(); this.leap(5.2); } }
    else { this.vy -= 9.81 * dt; this.y += this.vy * dt; if (this.act) this.act.u = min(1, this.act.u + dt / this.act.secs); if (this.y <= 0) { this.y = 0; this.up = false; if (this.act && !this.down) { const a = this.act; if (this.kind === 'battle' && this.state === 'go') this.points += a.points; this.on('trick', a); } this.act = null; } }
  }
  leap(vy) { this.up = true; this.vy = vy; this.y = 0.02; const long = 2 * vy / 9.81, all = FEATS.filter((f) => long > 0.95 || f[1] < 600), [name, points] = all[Math.floor(random() * all.length)]; this.act = { name, points, u: 0, secs: long * 0.86 }; }
}
