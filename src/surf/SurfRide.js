import { mix, place, ss, under } from './wave.js';

const { PI, abs, cos, exp, hypot, max, min, sign, sin } = Math, clamp = (x, a, b) => min(b, max(a, x)), near = (x) => x - 2 * PI * Math.round(x / (2 * PI));
const G = 9.5, PUSH = 11.5, DRAG = 0.021, TURN = 2.7, PEEL = 12;         // m/s², how the wave drives her, how the water holds her, rad/s, m/s the wave breaks along at
export const CAUGHT = -5;                                               // m: that far behind the break the white water has her
const WAIT = 1.9, LINK = 4.5;                                           // s she is under for; s between two moves that belong together

/**
 * Riding it. She goes along the wave (`u`) and up and down it (`w`, see wave.js). `way` is where the board points on the water: 0 along the clean wall, + up the face.
 * Down the face is speed, up it spends it, and close to the break the wave itself pushes hardest. The break comes after her: too slow and it has her, too far ahead and there is no wave.
 */
export class SurfRide {
  constructor() { this.news = []; this.score = 0; this.best = 0; this.start(0); }
  start(u) {
    Object.assign(this, { u, w: 2.2, way: -0.5, v: 12.5, lean: 0, broke: u - 20, t: 0, air: null, down: 0, spin: 0, grab: false, links: 0, linked: 0, tube: 0, turned: 0, since: 9, cut: 0, quick: 0, safe: 2.5 });
    this.at = place(this.q, this.u, this.w); return this;
  }
  get q() { return this.u - this.broke; }
  get up() { return !!this.air; }
  tell(what, more = {}) { this.news.push({ what, ...more }); }
  take() { const n = this.news; this.news = []; return n; }

  /** A move that worked. Those in a row are worth more each. */
  won(name, points) { this.links = Math.min(this.links + 1, 8); this.linked = LINK; const p = Math.round(points * (1 + 0.25 * (this.links - 1)) / 10) * 10; this.score += p; this.best = max(this.best, this.score); this.tell('move', { name, points: p, links: this.links }); }
  /** Under she goes. */
  fall(why) { if (this.down) return; this.down = WAIT; this.links = 0; this.air = null; this.tube = 0; this.tell('fall', { why }); }

  /** `keys`: { steer -1..1 (+ to her right, which is up the wave), pump, stall, jump, grab }. */
  step(dt, keys) {
    this.t += dt; this.safe = max(0, this.safe - dt); if ((this.linked = max(0, this.linked - dt)) === 0 && !this.air && !this.tube) this.links = 0;
    // the break waits for her a little when she is in trouble, hurries when she runs away from it, and closes the tube on her if she stays too long
    const q = this.q, pace = PEEL + min(2, this.t * 0.012) + 0.9 * sin(this.t * 0.37) + 12 * ss(q, 30, 62) - 1.6 * (1 - ss(q, -6, 6)) + min(4, 0.4 * max(0, this.tube - 3)) - 5 * (this.safe > 0 ? 1 - ss(q, 0, 16) : 0); this.pace = pace;
    if (this.down) { this.broke += 7 * dt; this.u += 3 * dt; if ((this.down -= dt) <= 0) { this.start(this.u + 40); this.tell('again'); } return; }
    this.broke += pace * dt; if (this.air) this.fly(dt, keys); else this.ride(dt, keys);
  }

  ride(dt, keys) {
    const at = place(this.q, this.u, this.w, this.at), steer = clamp(keys.steer ?? 0, -1, 1), steep = at.ty;
    this.lean += (steer - this.lean) * (1 - exp(-9 * dt)); const was = this.way, quick = TURN * mix(0.75, 1.15, ss(this.v, 5, 16)) * (keys.stall ? 1.15 : 1);
    let turn = this.lean * quick; if (abs(steer) < 0.2) { const to = clamp((2.9 - this.w) * 0.3, -0.7, 0.6); turn += clamp(-3.2 * sin(this.way - to), -2.4, 2.4) * (cos(this.way) > -0.3 ? 1 : 0.5); } // let go, she runs along the wall by herself
    if (this.w > at.top - 0.5 && sin(this.way) > 0 && (at.tube > 0.5 || this.v * sin(this.way) < 4.2)) turn -= 7;                         // no way on up there: the lip throws her down again
    turn += this.lean * 2.6 * ss(this.w, at.top - 2.2, at.top - 0.4);                                                                     // up there the board comes round quickly
    this.way = near(this.way + turn * dt); this.turning = turn;
    const drive = PUSH * steep * (0.35 + 0.65 * at.wall) * (1 - 0.8 * at.foam) * (0.65 + 0.35 * cos(this.way)) * (keys.pump ? (this.tube ? 1.8 : 1.4) : 1), hold = DRAG * this.v * abs(this.v) * (keys.pump ? 0.8 : 1);
    this.v = clamp(this.v + (drive - G * steep * sin(this.way) - hold - 0.3 * abs(this.lean) - (keys.stall ? 7 * ss(this.q, -3, 8) * ss(this.v, 6, 9) : 0) - 2.2 * (this.w < -1.5)) * dt, 2.5, 25);
    this.u += this.v * cos(this.way) * dt; this.w += (this.v * sin(this.way) + 2.6 * (1 - ss(this.w, -5, 0.8)) - (this.v < 6 ? 1.2 * steep : 0)) * dt; // the flat water runs up into the wave, and takes her with it
    if (this.w < -9) { this.w = -9; this.way = max(this.way, 0.2); }
    this.moves(dt, near(this.way - was), at);
    if (this.q < CAUGHT) { if (this.safe > 0) this.broke = this.u - CAUGHT; else return this.fall('foam'); }
    if (this.w > at.top) { if (this.v * sin(this.way) > 4 && at.tube < 0.5 && (abs(steer) < 0.6 || keys.jump)) return this.leap(at, keys.jump ? 1.6 : 0); this.w = at.top; }
    if (keys.jump) { if (this.w > at.top - 1.7 && at.tube < 0.5 && sin(this.way) > 0.1) this.leap(at, 2.2); else if (at.tube < 0.4) this.leap(at, 3.4, true); }
  }

  /** What she has done with the last turns, and in the tube. */
  moves(dt, turn, at) {
    this.since += dt; if (sign(turn) !== sign(this.turned) && abs(turn) > 0.004) { this.turned = 0; this.high = 0; } this.turned += turn; this.high = max(this.high ?? 0, this.w / at.top);
    if (this.turned < -1.45 && this.high > 0.72 && this.since > 0.9) { this.since = 0; this.tell('spray', { big: 1 }); this.won(this.high > 0.93 ? 'Off the lip' : 'Snap', this.high > 0.93 ? 400 : 250); }
    if (cos(this.way) < -0.35) { this.cut += dt; } else { if (this.cut > 0.25 && cos(this.way) > 0.3) { this.won('Cutback', 350); this.cut = 0; } else if (cos(this.way) > 0.3) this.cut = 0; }
    const inside = at.tube > 0.72 && this.w > -0.9 && this.w < at.top + 1; this.inside = inside;
    if (inside) { if (!this.tube) this.tell('tube'); this.tube += dt; this.score += 420 * dt; this.best = max(this.best, this.score); this.linked = LINK; }
    else if (this.tube) { const s = this.tube; this.tube = 0; if (s > 0.7) { this.tell('out', { s }); this.won(`Barrel ${s.toFixed(1)} s`, 300 * s); } }
  }

  /** Off the top, or (`hop`) just off the water. */
  leap(at, more = 0, hop = false) {
    const s = this.v * sin(this.way), f = this.v * cos(this.way), up = hop ? max(0, s * at.ty * 0.5) + more : clamp(s * max(0.72, at.ty) * 0.8, 5.2, 7.6) + more;
    this.air = { a: at.a + at.na * 0.05, y: at.y + at.ny * 0.05 + 0.02, va: hop ? at.na * 0.6 : 0.75, vy: up, vu: hop ? max(6, f) : clamp(f, this.pace + 0.5, this.pace + 4), t: 0, hop, from: this.way, top: 0, grabs: 0, y0: at.y }; this.spin = 0; this.tell('leap', { hop });
  }
  fly(dt, keys) {
    const f = this.air; f.t += dt; f.vy -= G * 0.92 * dt; f.a += f.va * dt; f.y += f.vy * dt; this.u += f.vu * dt; f.top = max(f.top, f.y - f.y0);
    this.lean += ((keys.steer ?? 0) - this.lean) * (1 - exp(-10 * dt)); if (abs(this.lean) > 0.1) this.spin -= this.lean * 8.4 * dt; else this.spin += (2 * PI * Math.round(this.spin / (2 * PI)) - this.spin) * (1 - exp(-5 * dt)); // let go and she straightens out
    this.way += (-0.35 - this.way) * (1 - exp(-3 * dt)); this.grab = !!keys.grab && !f.hop; if (this.grab) f.grabs += dt;
    const g = under(this.q, this.u, f.a); if (f.vy > 0 && f.t < 0.3) return; if (f.y > g.y) return;
    const off = abs(near(this.spin)), turns = Math.round(abs(this.spin) / (2 * PI)); this.air = null; this.grab = false; this.w = g.w; this.way = -0.55; this.at = place(this.q, this.u, this.w, this.at);
    if (this.q < CAUGHT + 1) return this.fall('foam'); if (off > 1.5 && !f.hop) return this.fall('land');
    this.spin = 0; this.v = clamp(hypot(f.vu, f.vy * 0.6), 8, 21); this.since = this.turned = this.high = 0; this.tell('land', { hard: min(1, abs(f.vy) / 9), hop: f.hop });
    if (!f.hop) { const name = `${turns ? `${turns * 360} ` : ''}${f.grabs > 0.25 ? 'Grab air' : 'Air'}`; this.won(name, 400 + 500 * turns + min(500, 500 * f.grabs) + 120 * f.top); }
  }
}
