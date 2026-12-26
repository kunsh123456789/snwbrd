/**
 * The games in the village's houses, without a picture. Metres, on the table: x to the right, y up, z towards whoever plays.
 * `step(dt, i)`, i = { x: -1..1, held, hit: just pressed, pick: which one of a row was pressed (or null), at: where a finger is in x (or null) }. `say(what, v)` tells what happened.
 */
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), PI2 = Math.PI * 2;
class Game { constructor(say = () => {}, rand = Math.random) { this.say = say; this.rand = rand; this.score = 0; this.t = 0; this.over = false; this.start(); } end() { if (!this.over) { this.over = true; this.say('over'); } } }

/** Two presses a dart: once for left and right, once for up and down. */
export class Darts extends Game {
  start() { this.left = 6; this.stuck = []; this.aim(); }
  aim() { this.phase = 'x'; this.u = this.rand() * PI2; this.x = this.y = 0; }
  get pace() { return 2.5 + 0.24 * (6 - this.left); }
  static worth(r) { return r < 0.02 ? 50 : r < 0.045 ? 25 : r < 0.09 ? 15 : r < 0.155 ? 10 : r < 0.225 ? 5 : 0; }
  step(dt, i) {
    if (this.over) return; this.t += dt; if (this.phase === 'fly') { if ((this.fly += dt / 0.22) >= 1) { const n = Darts.worth(Math.hypot(this.x, this.y)); this.score += n; this.last = n; this.stuck.push([this.x, this.y]); this.left--; this.phase = 'wait'; this.rest = 0.5; this.say(n >= 25 ? 'best' : n ? 'good' : 'bad', n); } return; }
    if (this.phase === 'wait') { if ((this.rest -= dt) <= 0) { if (this.left) this.aim(); else this.end(); } return; }
    this.u += dt * this.pace; const v = 0.25 * Math.sin(this.u); if (this.phase === 'x') { this.x = v; if (i.hit) { this.phase = 'y'; this.u = this.rand() * PI2; this.say('tick'); } } else { this.y = v; if (i.hit) { this.phase = 'fly'; this.fly = 0; this.say('throw'); } }
  }
}
/** A mug along the bar: hold for how hard, let go. Off the end is off the end. */
export class Mugs extends Game {
  start() { this.left = 5; this.next(); }
  next() { this.phase = 'aim'; this.s = 0; this.g = 0; this.u = 0; this.to = 1.0 + 1.25 * this.rand(); this.held = false; }
  static far(g) { return 0.3 + 2.45 * g; }
  static worth(d) { return d < 0.055 ? 100 : d < 0.14 ? 60 : d < 0.28 ? 25 : 0; }
  step(dt, i) {
    if (this.over) return; this.t += dt; if (this.phase === 'aim') {
      if (i.hit) this.held = true; if (this.held) { this.u += dt / 1.15; const q = this.u % 2; this.g = q < 1 ? q : 2 - q; if (!i.held) { this.phase = 'go'; this.end_ = Mugs.far(this.g); this.v = Math.sqrt(2 * 2.6 * this.end_); this.say('slide', this.g); } }
    } else if (this.phase === 'go') { this.v = Math.max(0, this.v - 2.6 * dt); this.s = Math.min(this.end_, this.s + this.v * dt); if (this.s > 2.5) { this.phase = 'off'; this.fall = 0; this.say('smash'); } else if (this.v < 0.02) { const n = Mugs.worth(Math.abs(this.s - this.to)); this.score += n; this.last = n; this.phase = 'done'; this.fall = 0; this.say(n >= 100 ? 'best' : n ? 'good' : 'bad', n); } }
    else if ((this.fall += dt) > 0.95) { this.left--; if (this.left) this.next(); else this.end(); }
  }
}
/** Out of the oven faster than anybody can eat them. The black ones are not to be caught. */
export class Buns extends Game {
  start() { this.x = 0; this.buns = []; this.next = 0.4; this.long = 35; }
  get left() { return Math.max(0, Math.ceil(this.long - this.t)); }
  step(dt, i) {
    if (this.over) return; this.t += dt; const was = this.x, to = i.at !== null ? clamp((i.at - this.x) / 0.06, -1, 1) : i.x; this.x = clamp(this.x + to * 1.9 * dt, -0.72, 0.72); this.v = (this.x - was) / Math.max(dt, 1e-4);
    if ((this.next -= dt) <= 0 && this.t < this.long - 1.2) { this.next = Math.max(0.42, 0.95 - this.t * 0.016); const q = this.rand(), last = this.buns.at(-1)?.x ?? 0; this.buns.push({ x: clamp(last + (this.rand() - 0.5) * 1.5, -0.7, 0.7), t: 0, long: Math.max(0.95, 1.5 - this.t * 0.014), kind: q < 0.2 ? 'burnt' : q > 0.88 ? 'gold' : 'bun', turn: this.rand() * 6 }); this.say('pop'); }
    for (const b of this.buns) { if (b.got || b.lost) { b.t += dt; continue; } b.t += dt; if (b.t >= b.long) { if (Math.abs(b.x - this.x) < 0.17) { b.got = true; const n = { bun: 10, gold: 30, burnt: -20 }[b.kind]; this.score = Math.max(0, this.score + n); this.last = n; this.say(n < 0 ? 'bad' : n > 10 ? 'best' : 'good', n); } else { b.lost = true; b.at = b.t; if (b.kind !== 'burnt') this.say('drop'); } } }
    this.buns = this.buns.filter((b) => !b.got && !(b.lost && b.t > b.at + 0.5)); if (this.t >= this.long) this.end();
  }
}
/** One cheese on another. It stands as long as what is above each of them weighs down on it, and not beside it. */
export class Tower extends Game {
  start() { this.stack = []; this.next(); }
  next() { this.phase = 'swing'; this.u = this.rand() < 0.5 ? 0 : Math.PI; }
  get top() { return this.stack.length; }
  get x() { return this.phase === 'swing' ? this.reach * Math.sin(this.u) : this.at; }
  get reach() { return 0.42; }
  get pace() { return Math.min(4.4, 2 + 0.17 * this.stack.length); }
  static falls(s) { let sum = 0, n = 0; for (let k = s.length - 1; k > 0; k--) { sum += s[k]; n++; if (Math.abs(sum / n - s[k - 1]) > 0.155) return k; } return 0; } // the lowest that will not carry what is on it
  step(dt, i) {
    if (this.over) return; this.t += dt; if (this.phase === 'swing') { this.u += dt * this.pace; if (i.hit) { this.at = this.x; this.phase = 'fall'; this.f = 0; this.say('tick'); } return; }
    if (this.phase === 'fall') { if ((this.f += dt / 0.28) < 1) return; const under = this.stack.at(-1) ?? 0, d = this.at - under, neat = this.stack.length && Math.abs(d) < 0.022; if (neat) this.at = under; this.stack.push(this.at); const bad = Tower.falls(this.stack); if (bad) { this.phase = 'topple'; this.from = bad; this.f = 0; this.side = Math.sign(this.at - (this.stack[bad - 1] ?? 0)) || 1; this.say('bad'); return; } this.score += neat ? 2 : 1; this.last = neat ? 2 : 1; this.say(neat ? 'best' : 'good', neat ? 2 : 1); this.next(); return; }
    if ((this.f += dt) > 1.1) this.end();
  }
}
/** The pig is under one of the three. Watch it. */
export class Helmets extends Game {
  start() { this.lives = 2; this.round(); }
  round() { this.pig = Math.floor(this.rand() * 3); this.where = [0, 1, 2]; this.phase = 'show'; this.f = 0; this.n = 3 + this.score; this.sel = 1; this.swap = null; this.lift = null; } // where[i]: the place helmet i stands on
  get long() { return Math.max(0.2, 0.56 - 0.042 * this.score); }
  step(dt, i) {
    if (this.over) return; this.t += dt; this.f += dt;
    if (this.phase === 'show') { if (this.f > 1.15) { this.phase = 'shuffle'; this.f = 0; } return; }
    if (this.phase === 'shuffle') { if (!this.swap) { if (!this.n--) { this.phase = 'pick'; this.edge = 0; return; } let a = Math.floor(this.rand() * 3), b = (a + 1 + Math.floor(this.rand() * 2)) % 3; this.swap = { a, b, k: 0 }; this.say('swish'); } else if ((this.swap.k += dt / this.long) >= 1) { const { a, b } = this.swap, w = this.where; [w[a], w[b]] = [w[b], w[a]]; this.swap = null; } return; }
    if (this.phase === 'pick') {
      const e = Math.abs(i.x) > 0.5 ? Math.sign(i.x) : 0; if (e && e !== this.edge) { this.sel = clamp(this.sel + e, 0, 2); this.say('tick'); } this.edge = e; const p = i.pick ?? (i.hit ? this.sel : null); if (p === null || p > 2) return;
      this.sel = p; this.lift = this.where.indexOf(p); this.right = this.lift === this.pig; this.phase = 'reveal'; this.f = 0; if (this.right) { this.score++; this.say('good', 1); } else { this.lives--; this.say('bad'); } return;
    }
    if (this.f > 1.25) { if (this.lives) this.round(); else this.end(); }
  }
}
/** What the porter rang, in the order he rang it. */
export class Bells extends Game {
  start() { this.lives = 2; this.song = []; this.sel = 1; this.rung = [9, 9, 9, 9]; this.more(); }
  more() { this.song.push(Math.floor(this.rand() * 4)); this.listen(); }
  listen() { this.phase = 'listen'; this.k = 0; this.f = -0.75; }
  ring(n, ok = true) { this.rung[n] = 0; this.say(ok ? 'ring' : 'bad', n); }
  get beat() { return Math.max(0.3, 0.58 - 0.025 * this.song.length); }
  step(dt, i) {
    if (this.over) return; this.t += dt; this.rung = this.rung.map((r) => r + dt); this.f += dt;
    if (this.phase === 'listen') { if (this.f >= this.beat) { this.f = 0; if (this.k < this.song.length) this.ring(this.song[this.k++]); else { this.phase = 'answer'; this.k = 0; this.edge = 0; } } return; }
    if (this.phase === 'answer') {
      const e = Math.abs(i.x) > 0.5 ? Math.sign(i.x) : 0; if (e && e !== this.edge) { this.sel = clamp(this.sel + e, 0, 3); } this.edge = e; const p = i.pick ?? (i.hit ? this.sel : null); if (p === null || p > 3) return; this.sel = p;
      if (p !== this.song[this.k]) { this.lives--; this.ring(p, false); this.phase = 'wait'; this.f = 0; this.wrong = true; return; } this.ring(p); if (++this.k === this.song.length) { this.score++; this.phase = 'wait'; this.f = 0; this.wrong = false; this.say('good', 1); } return;
    }
    if (this.f > (this.wrong ? 0.9 : 0.55)) { if (!this.lives) this.end(); else if (this.wrong) this.listen(); else this.more(); }
  }
}
/** Down in one: hold to tip it, let go to right it. It runs once it is tipped further than what is left in it stands; tipped too far it goes down her front. */
export class Down extends Game {
  start() { this.long = 30; this.spilt = 0; this.next(); }
  next() { this.phase = 'drink'; this.full = 1; this.a = 0; this.f = 0; }
  get left() { return Math.max(0, Math.ceil(this.long - this.t)); }
  /** From where it runs, and how much further is too far: narrower with every glass. */
  get edge() { return 0.22 + 0.5 * (1 - this.full); }
  get room() { return Math.max(0.12, 0.27 - 0.012 * this.score); }
  step(dt, i) {
    if (this.over) return; this.t += dt; if (this.phase === 'drink') {
      this.a = clamp(this.a + dt * (i.held ? 0.62 : -0.7) + dt * 0.05 * this.score / 6 * Math.sin(this.t * 3.1), 0, 1); const k = (this.a - this.edge) / this.room;
      if (k > 1) { this.phase = 'spilt'; this.f = 0; this.spilt++; this.say('bad'); } else if (k > 0) { this.full = Math.max(0, this.full - dt * (0.22 + 0.5 * k)); if ((this.gulp = (this.gulp ?? 0) + dt) > 0.3) { this.gulp = 0; this.say('gulp'); } if (this.full <= 0) { this.score++; this.last = 1; this.phase = 'done'; this.f = 0; this.say(this.score % 4 ? 'good' : 'best', 1); } }
    } else if ((this.f += dt) > (this.phase === 'spilt' ? 1.2 : 0.45)) this.next();
    if (this.t >= this.long) this.end();
  }
}
/** By house. `marks`: bronze, silver, gold. `spot`: where the table stands in the room, and how it is turned (its front looks along +z). */
export const HOUSES = {
  lodge: { id: 'darts', her: [0.95, 0.75], look: -0.75, name: 'Darts', Game: Darts, offer: 'Play darts', marks: [70, 120, 175], unit: 'points', at: [7.78, -3.15], rot: -Math.PI / 2, stand: 2.5, how: 'Press once for left and right, once for up and down.' },
  'CAFÉ': { id: 'mugs', her: [0.62, -0.75], look: -0.5, name: 'Mug slide', Game: Mugs, offer: 'Slide a mug', marks: [130, 240, 360], unit: 'points', at: [-4.8, -0.15], rot: 0, stand: 1.9, how: 'Hold for how hard, then let go. Stop it on the mat.' },
  BAKERY: { id: 'buns', her: [1.28, 0.1], look: -0.7, name: 'Hot buns', Game: Buns, offer: 'Catch the buns', marks: [150, 270, 380], unit: 'points', at: [4.05, -0.25], rot: -Math.PI / 2, stand: 1.15, how: 'Left and right. Catch them all, but not the black ones.' },
  'CHEESE & CHOCOLATE': { id: 'tower', her: [1.02, 0.12], look: -0.7, name: 'Cheese tower', Game: Tower, offer: 'Stack the cheese', marks: [6, 11, 17], unit: 'cheeses', at: [4.05, -0.35], rot: -Math.PI / 2, stand: 1.15, how: 'Press to let it drop. Dead centre counts double.' },
  'SKI SCHOOL': { id: 'helmets', her: [0.96, -0.05], look: -0.7, name: 'Find the pig', Game: Helmets, offer: 'Find the pig', marks: [3, 6, 9], unit: 'rounds', at: [-3.8, -2.0], rot: Math.PI / 2, stand: 1.15, how: 'Watch the helmet with the pig under it, then pick one.' },
  HOTEL: { id: 'bells', her: [0.98, -0.02], look: -0.7, name: 'Ring for service', Game: Bells, offer: 'Ring the bells', marks: [4, 8, 12], unit: 'rounds', at: [-5.55, -2.2], rot: Math.PI / 2, stand: 1.15, how: 'Listen, then ring them in the same order.' },
};
/** And the one in the bar (resort/live/homes.js), which is only played with Sussy on. */
HOUSES.BAR = { id: 'down', grown: true, her: [1.0, 0.1], look: -0.7, name: 'Down in one', Game: Down, offer: 'Drink against the regulars', marks: [4, 7, 9], unit: 'glasses', at: [-5.35, 2.75], rot: Math.PI / 2, stand: 1.15, how: 'Hold to tip it, let go to stop. Keep it in the light part.' };
export const MEDALS = ['', 'Bronze', 'Silver', 'Gold'], PRIZE = [0, 400, 800, 1600];
export const medal = (g, n) => g.marks.filter((m) => n >= m).length;
