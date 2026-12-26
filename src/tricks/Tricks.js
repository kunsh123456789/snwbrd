import * as THREE from 'three';
import { CONTROL } from '../config.js';
import { GRABS, FLIPS, WHIRLS, WILD, PRESSES, GRINDS, SPECIALS, ramp } from './moves.js';

const { clamp } = THREE.MathUtils;
const UP = new THREE.Vector3(0, 1, 0);
const HOP = 0.3;              // s a trick asked for on the snow holds the jump down for her
const EARLY = 0.55;           // s a key pressed too soon is remembered
// The shove after a clean landing: s in the air before a hop counts, the most m/s for the tricks in it, s it lasts, and the speed from which there is none
const HOPPED = 0.3, MOST = 4.5, SHOVE = 0.4, TOP = 29;
const hopBurst = (air) => 1.2 + 1.3 * Math.min(1, Math.max(0, air - HOPPED) / 1.2);
// s after landing in which the next trick still belongs to the same combo: less of it the longer it gets
const CHAIN = 2.4, SHORTEST = 1.4, TIGHTER = 0.05;
const STEPS = [1, 0.5, 0.25]; // what a trick adds to the multiplier the first time in a combo, the second, and after that
export const HOT = 8, MOST_TIMES = 25; // the multiplier from which she is on fire, and the highest there is
const PERFECT = { slip: 0.16, idle: 0.42, air: 0.5 }; // rad off line, s between the last trick and the snow, s in the air
const FINE = 1.6, FINER = 0.5, FINEST = 5; // m/s more out of a perfect one, for each one before it in a row, and how many of those count
/** 0..1, how hard she comes down: `fall` m/s into the snow after `air` s. Rolling off a lip is next to nothing, the biggest jumps are all of it. */
export const hardness = (fall, air) => clamp(0.55 * clamp(fall / 7.5, 0, 1) + 0.45 * clamp((air - 0.25) / 1.6, 0, 1), 0, 1);
// Letting go of a grab at the last moment: s before the snow that still count, what of that is the very last, the s before it she is told, and how long a grab has to be
export const LATE = 0.4, LAST = 0.18, SOON = 0.55, HELD = 0.36;
/** 0..1 for letting go `gap` s before the snow: 1 is the last moment there is. */
export const lateness = (gap) => clamp((LATE - gap) / (LATE - 0.05), 0, 1);
export const lateBurst = (k) => 0.8 + 1.8 * k;
const BIG_AIR = 1.5;          // s
const PIG = 2500;
const DONE = 0.84;            // of a flip that has to be behind her when she lands
const SIDEWAYS = 0.95;        // rad off line on landing that spoils it
const STALE = [1, 0.75, 0.55, 0.4, 0.3]; // what a trick is worth the second time, third time ... on a run
export const PIPS = 3, PIP = 4000; // the meter: three wild tricks at most, one for every so many points landed
const _p = new THREE.Vector3(), _v = new THREE.Vector3(), _a = new THREE.Vector3(), _d = new THREE.Vector3();

/** Something that is only just over, or as good as, when she comes down ends then. */
const x0 = (a, w, now) => ((a && a.kind !== 'grab') || w ? now : 0);
const keepsStill = (t) => !!(t.press || t.act || t.whirl);

/** The moves of src/moves: what each is called, points for it and for every further one in a row, what it adds to the multiplier, m/s of boost; `keep`: it only holds a combo together, and not twice running. */
export const MOVED = {
  revert: ['Revert', 80, 0, 0.25, 0, true], switched: ['Landed backwards', 220, 0, 0.5, 0], drag: ['Hand drag', 60, 0, 0.25, 0, true], wall: ['Wall ride', 200, 0, 0.5, 0], kick: ['Wall kick', 350, 0, 0.5, 0],
  bounce: ['Treetop', 300, 200, 0.5, 0], hook: ['Grapple', 350, 0, 0.5, 0], crash: ['Body slam', 350, 150, 0.5, 0], again: ['Slam bounce', 400, 0, 1, 0], plant: ['Handplant', 700, 0, 1, 0],
  hit: ['Snowball', 250, 0, 0.5, 0], shove: ['Shoulder barge', 300, 0, 0.5, 0], gate: ['On the beat', 120, 90, 0.5, 1.5], line: ['Whole beat line', 1500, 0, 2, 6],
};
export const SWITCHED = 1.35, BY_HAND = 1.25; // what a trick ridden into backwards is worth, and a combo she has stopped herself

/** Out in the endless land: what it is called, points, what it adds to the multiplier, how much boost it gives. */
export const BEYOND = {
  eye: ['Through The Eye', 900, 1, 4], plane: ['Through Flight 13', 1200, 1, 5], fallen: ['Off the Frozen Fall', 1500, 1, 5], cave: ['The Blue Throat', 1500, 1, 6], roof: ['Buried roof', 350, 0.5, 0], river: ['River wall', 300, 0.5, 2], canyon: ['Canyon wall', 300, 0.5, 2],
  crack: ['Crack cleared', 350, 0.5, 2], herd: ['In the herd', 400, 0.5, 2], thin: ['Over thin ice', 700, 0.5, 4], gust: ['Rode the wind', 800, 1, 4], slide: ['Outran the mountain', 2500, 1, 6],
};

/**
 * What she is up to in the air and on the ends of her board, and what it is worth. Reads the rider and the keys, and
 * says what to show: `act` (a grab, a board flip or something wild), `whirl` (a flip of the body) and `press` can go together,
 * and a spin goes with all of them. Knows nothing about the page or the model (see TrickPose and TrickHUD).
 */
export class Tricks {
  constructor(rider, { on = () => {} } = {}) { this.rider = rider; this.on = on; this.pips = 1; this.fill = 0; this.double = 1; /* Lily Mode */ this.stakes = false; /* a fall costs her all of it */ this.handy = false; /* her glove goes down by itself: fingers, no keys */ this.reset(); }

  /** A new run: what was landed stays in the meter. */
  reset() {
    this.act = this.whirl = this.press = this.early = null;
    this.let = null; this.flew = this.paid = this.fall = this.fine = 0; this.push = null;
    this.air = this.hop = this.since = this.spun = this.pressed = this.score = 0;
    this.combo = null; this.seen = {}; this.pressMix = 0; this.wasUp = false;
    this.slide = this.lastEnd = 0; this.jumped = []; this.topTimes = 0; this.hot = false; this.lane = null; this.saves = 0; this.backwards = false; this.drag = null;
    if (this.rider) { this.rider.input.press = 0; this.rider.input.hold = false; this.rider.float = 0; }
  }

  /** How much a landing may be off: a bendy board and a wide stance forgive, a stiff one and a narrow one do not, and teeth bite when she comes down sideways. */
  get mercy() { const r = this.rider; return [1.35, 1, 0.8][r.flex ?? 1] * (r.teeth ? 0.88 : 1) * [0.88, 1, 1.18][r.stance ?? 1] * (r.gear?.mercy ?? 1) * (this.snack?.mercy ?? 1); }
  /** Has she been taught it? (moves/Moves.js) */
  knows(id) { return !!this.rider.moves?.knows(id); }
  get busy() { return !!(this.act || this.whirl || this.press || this.rail || this.combo); }
  /** What the combo is multiplied by. */
  get times() { return this.combo ? Math.min(MOST_TIMES, Math.max(1, Math.floor(this.combo.times + 1e-6))) : 1; }
  /** s she has to start the next trick once she is down, and how much of that is left, 1 to 0. */
  get chain() { return Math.max(SHORTEST, CHAIN - TIGHTER * ((this.combo?.items.length ?? 1) - 1)); }
  get left() { return this.combo ? Math.max(0, 1 - this.since / this.chain) : 0; }
  get face() { return this.act?.move.face ?? (this.whirl ? 'whoa' : null); }

  /** Seconds until she comes down, if gravity is `g` times what it is. */
  timeLeft(g = 1) {
    g *= 1 - (this.rider.gear?.lift ?? 0);
    const { state: s, physics } = this.rider, { bumps, slope } = physics, dt = 0.04, fall = physics.gravity.y * g;
    _p.copy(s.position); _v.copy(s.velocity).addScaledVector(s.groundNormal, this.rider.control.rise * CONTROL.ollieLift); // and what a held jump has yet to give
    for (let t = 0; t < 4; t += dt) {
      _v.y += fall * dt; _p.addScaledVector(_v, dt);
      const up = bumps?.active ? bumps.above(_p, s.snow) : slope.heightOf(_p);
      if (up < 0.03 && t > 0.05) return t;
    }
    return 4;
  }

  /** `keys`: { dir, grab, flip, whirl, wild (just pressed), holding (grab is down), whirling (whirl is down), jump (is down) } */
  update(dt, keys) {
    const r = this.rider, s = r.state, rail = r.grind?.on ?? null, up = !s.grounded && !rail;
    this.air = up ? this.air + dt : 0;
    this.hop = Math.max(0, this.hop - dt);
    r.input.hold = keys.jump || this.hop > 0;
    for (const kind of ['wild', 'whirl', 'flip', 'grab']) if (keys[kind]) this.early = { kind, dir: keys.dir, t: 0 };

    if (up && this.air > 0.05) {
      if (!this.wasUp) { this.wasUp = true; this.backwards = s.stance < 0 && this.knows('switch'); this.from = s.stance; this.endDrag(); this.let = null; this.spun = this.lastEnd = 0; this.jumped = []; this.endPress(); this.endRail(); }
      if (this.air > 0.3) this.endSlide(false);                                    // a little hop does not end one
      this.spun += s.angularVelocity.dot(s.up) * dt;
      this.turned(this.spun); if (this.spin && Math.abs(s.angularVelocity.dot(s.up)) > 2) this.lastEnd = this.air;
      this.since = 0; this.flew = this.air; this.fall = Math.max(0, -s.velocity.dot(s.groundNormal));
    } else if (!up && this.wasUp) this.land(rail);
    if (rail !== this.lane) { this.endRail(); this.lane = rail; if (rail) this.startRail(rail, keys); }

    if (this.push) this.surge(dt, up);
    if (this.early) this.begin(up);
    if (rail) this.onRail(dt, keys, rail); else if (!up) this.onSnow(dt, keys);
    this.play(dt, keys);
    this.pressMix += ((this.press || this.rail ? 1 : 0) - this.pressMix) * (1 - Math.exp(-12 * dt));

    if (this.combo && !up && !rail && !this.press && !(this.slide > 0.3) && (this.since += dt) > this.chain) this.bank();
    const hot = this.times >= HOT; if (hot !== this.hot) { this.hot = hot; this.on(hot ? 'hot' : 'cold'); }
  }

  /** Start what was asked for, if there is room for it now. */
  begin(up) {
    const e = this.early, table = { grab: GRABS, flip: FLIPS, whirl: WHIRLS, wild: WILD }[e.kind], r = this.rider;
    const pick = () => table[e.dir] ?? table[e.dir[0]] ?? table[''];
    if (!up) {
      if (e.kind === 'grab') { this.early = null; return; }                       // that is a press, on the snow
      if (e.kind === 'wild' && !this.pips) { this.early = null; this.on('empty'); return; }
      if (!e.hopped && r.control.ollieTimer === 0) { e.hopped = true; e.t = 0; r.input.jump = true; this.hop = HOP; }
      return;
    }
    if (this.air < 0.05) return;
    const lane = e.kind === 'whirl' ? 'whirl' : 'act', now = this[lane];
    if (now) return;                                                              // she'll get to it
    let move = pick(), left = this.timeLeft();
    if (e.kind === 'grab') { if (left > 0.3) { this.act = { kind: 'grab', move, t: 0, len: Infinity, flip: r.state.stance }; this.add(move, this.act); this.early = null; } return; }
    if (e.kind === 'wild') {
      if (!this.pips) { this.early = null; this.on('empty'); return; }
      const g = 1 - (move.float ?? 0.5); left = this.timeLeft(g);
      if (left < 0.95) return;
      this.pips--;
      this.act = { kind: 'wild', move, t: 0, len: clamp(left - 0.12, 0.85, move.base), flip: r.state.stance }; this.add(move, this.act); this.early = null; this.on('wild', move);
      return;
    }
    if (move.least && left < move.least) move = table[move.short];
    const least = move.base * 0.62, len = clamp(left - 0.1, least, move.base);
    if (left < least * 0.9) return;
    const a = { kind: e.kind, move, t: 0, len, flip: r.state.stance };
    if (lane === 'whirl') {                                                       // round an axis that stays put in the world while she spins inside it
      _d.copy(r.state.velocity).setY(0); if (_d.lengthSq() < 1) _d.copy(r.state.lead).setY(0); _d.normalize();
      _a.crossVectors(UP, _d); const [f, y, side] = move.axis;
      a.axis = _a.multiplyScalar(f).addScaledVector(UP, y).addScaledVector(_d, side).normalize().clone();
    }
    this[lane] = a; this.add(move, a); this.early = null;
  }

  play(dt, keys) {
    if (this.early && (this.early.t += dt) > EARLY) this.early = null;
    for (const lane of ['act', 'whirl']) {
      const a = this[lane]; if (!a || a.safe) { if (a?.kind === 'slam') { a.t += dt; a.w = Math.min(1, a.t / 0.12); } continue; }
      a.t += dt * (a.rush ?? 1);
      if (a.kind === 'grab') {
        if (a.len === Infinity) {
          if (a.t > 0.2) a.item.points += dt * 350 * a.item.worth * (this.snack?.grab ?? 1);
          a.held = keys.holding;
          if (!a.told && this.air > 0 && this.fall > 0 && a.t > 0.24 && (this.look = (this.look ?? 0) + 1) % 4 === 0 && this.timeLeft() < SOON) { a.told = true; this.on('soon', a); }
          if ((!keys.holding && a.t > HELD) || a.rush) { a.len = a.t + 0.2; if (!a.rush && this.air > 0) { this.let = this.lastEnd = this.air; this.on('let', this.timeLeft()); } }
        }
        a.w = ramp(0, 0.2, a.t) * (a.len === Infinity ? 1 : 1 - ramp(a.len - 0.2, a.len, a.t));
      } else {
        if (a.kind === 'whirl' && !a.rush && a.t / a.len > 0.7) this.again(a, keys);
        a.w = ramp(0, a.kind === 'wild' ? 0.24 : 0.12, a.t) * (1 - ramp(a.len - (a.kind === 'wild' ? 0.26 : 0.14), a.len, a.t));
      }
      a.u = a.len === Infinity ? 0 : Math.min(1, a.t / a.len);
      if (a.kind === 'whirl') { const was = Math.floor((a.turn ?? 0) + 0.02); a.turn = this.angle(a); if (!a.rush && Math.floor(a.turn + 0.02) > was) this.on('round', a); }
      if (a.t >= a.len) { this[lane] = null; this.lastEnd = this.air; if (!a.rush) this.on('done', a); }
    }
    const wild = this.act?.kind === 'wild' && !this.act.rush;
    this.rider.float = wild ? (this.act.move.float ?? 0.5) : 0;
  }

  /** Turns of a body flip made so far. Another one asked for on the way is joined on without a jerk. */
  angle(a) {
    const n = a.move.count ?? 1;
    if (!a.more) { const u = a.u, e = u * u * (3 - 2 * u); return n * (0.45 * u + 0.55 * e); }
    const { t0, a0, v0, to } = a.more, T = a.len - t0, x = clamp((a.t - t0) / T, 0, 1), m0 = v0 * T, m1 = 0.45 * (to - a0), x2 = x * x, x3 = x2 * x;
    return a0 * (2 * x3 - 3 * x2 + 1) + m0 * (x3 - 2 * x2 + x) + to * (3 * x2 - 2 * x3) + m1 * (x3 - x2);
  }
  /** The flip key still down near the end of one: round once more, if she has the time. */
  again(a, keys) {
    const n = a.more?.to ?? a.move.count ?? 1, need = a.move.base * (a.move.count ? 0.3 : 0.42);
    if (!keys.whirling || n >= 4 || a.more?.t0 > a.t - 0.12 || this.timeLeft() < a.len - a.t + need + 0.08) return;
    const h = 0.004, now = this.angle(a), b = { ...a, u: Math.max(0, (a.t - h) / a.len), t: a.t - h };
    a.more = { t0: a.t, a0: now, v0: Math.max(0.3, (now - this.angle(b)) / h), to: n + 1 }; a.len += need;
    const base = a.move.name.replace('Double ', ''); a.item.label = `${['', '', 'Double', 'Triple', 'Quad'][n + 1]} ${base.toLowerCase()}`;
    a.item.points += (a.move.count ? 700 : 900) * a.item.worth; this.combo.times += 0.5; this.on('again', a);
  }

  // ---------------------------------------------------------------- on a rail

  startRail(rail, keys) { rail.style = null; this.turnOnRail(rail, keys); this.on('rail', rail); if (rail.count > 1) this.linked(rail.count); }
  /** The way she is pushed decides how she stands on it, and she can change her mind on the way. */
  turnOnRail(rail, keys) {
    const g = this.rider.grind, d = keys.dir, want = d.includes('A') || d.includes('D') ? 'board' : d.includes('W') ? 'nose' : d.includes('S') ? 'tail' : rail.style ?? 'flat';
    if (want === rail.style || (rail.style && rail.t - (rail.since ?? 0) < 0.35)) return;
    if (this.rail && this.rail.t < 0.2) this.drop(this.rail.item);
    rail.style = g.style = want; rail.since = rail.t; if (want === 'board') g.side = d.includes('A') ? 1 : -1;
    const move = GRINDS[want]; this.rail = { name: want, move, t: 0, flip: rail.stance }; this.add(move, this.rail);
  }
  onRail(dt, keys, rail) {
    this.since = 0; this.turnOnRail(rail, keys); const p = this.rail; if (!p) return;
    p.t += dt; if (p.t < 3.5) p.item.points += dt * 420 * p.item.worth;
  }
  endRail() { if (this.rail) { this.lastRail = this.rail; this.rail = null; } if (this.lane) { this.lane = null; this.since = 0; this.on('offRail'); } }

  /** On the snow: holding the grab key puts her up on one end of the board, and steering there spins it like butter. */
  onSnow(dt, keys) {
    const s = this.rider.state, inp = this.rider.input;
    this.drift(dt, s, inp); if (this.dragging(dt, keys, s, inp)) { this.endPress(); return; }
    const want = keys.holding && s.speed > 1.5 && !this.act && !this.whirl && this.air === 0 ? (keys.dir.includes('W') ? 'nose' : 'tail') : null;
    if (want && (!this.press || (this.press.name !== want && this.press.t > 0.3))) { this.endPress(); this.press = { name: want, move: PRESSES[want], t: 0, flip: s.stance }; this.add(PRESSES[want], this.press); this.pressed = 0; }
    if (!want) return this.endPress();
    const p = this.press; p.t += dt; this.since = 0;
    if (p.t < 4) p.item.points += dt * 160 * p.item.worth;                        // not for ever
    this.pressed += s.angularVelocity.dot(s.groundNormal) * dt;
    const half = Math.floor((Math.abs(this.pressed) + 0.6) / Math.PI);
    if (half > 0) { this.butter ??= this.item('Butter', 0); this.butter.label = `Butter ${half * 180}`; this.butter.points = half * 220 * this.butter.worth; }
    inp.press = 1; inp.tuck = inp.brake = false;
  }
  /** Deep in a carve, a glove along the snow. */
  dragging(dt, keys, s, inp) {
    const dig = this.rider.carve?.dig ?? 0, deep = this.knows('hands') && (keys.holding || (this.handy && dig > 0.7)) && Math.abs(inp.steer) > 0.4 && !inp.brake && !this.press && s.speed > 5 && dig > (this.drag ? 0.12 : 0.3); if (!deep) { this.endDrag(); return false; }
    this.drag ??= { t: 0, item: null }; const d = this.drag; d.t += dt; if (d.t > 0.3 && !d.item) { d.item = this.moved('drag') ?? {}; } if (d.item?.name && d.t < 2.6) { d.item.points += dt * 260 * d.item.worth; if (this.combo?.items.includes(d.item)) this.since = 0; } return true;
  }
  endDrag() { this.drag = null; }
  /** Braking and steering at once: a powerslide. It keeps a combo going, and lets go with a shove. */
  drift(dt, s, inp) {
    const on = inp.brake && Math.abs(inp.steer) > 0.3 && s.speed > 6 && !this.rider.calm && !keepsStill(this);
    if (!on) return this.endSlide(true);
    this.slide += dt; if (this.slide < 0.3) return;
    this.slid ??= this.item('Powerslide', 100); this.since = 0;
    if (this.slide < 2.5) this.slid.points += dt * 260 * this.slid.worth;
    if (this.slide > 0.8 && !this.slid.full) { this.slid.full = true; this.on('charged'); }
  }
  endSlide(shove) { const t = this.slide; this.slide = 0; if (!this.slid) return; this.slid = null; if (shove && t > 0.45 && !this.rider.input.brake) this.burst(Math.min(6, 1.5 + 3 * t)); }
  endPress() { if (this.press && this.press.t < 0.3) this.drop(this.press.item); this.press = null; this.butter = null; this.rider.input.press = 0; }

  // ---------------------------------------------------------------- what it is worth

  /** `more`: { step } what it adds to the multiplier, { bonus } true for what is not a trick of its own. */
  item(name, points, more = {}) {
    this.combo ??= { items: [], sketchy: false, times: 0, seen: {} };
    const n = this.seen[name] ?? 0, worth = STALE[Math.min(n, STALE.length - 1)], it = { name, label: name, worth, points: points * worth, bonus: !!more.bonus };
    const k = this.combo.seen[name] ?? 0; this.combo.seen[name] = k + 1; it.step = more.step ?? STEPS[Math.min(k, 2)]; this.combo.times += it.step;
    this.seen[name] = n + 1; this.combo.items.push(it); if (!it.bonus) { this.jumped.push(name); this.saves = 0; } this.since = 0; this.on('trick', it);
    return it;
  }
  add(move, a) { a.item = this.item(move.name, move.points); a.item.kind = a.kind; if (this.backwards && ['grab', 'flip', 'whirl', 'wild'].includes(a.kind)) { a.item.worth *= SWITCHED; a.item.points *= SWITCHED; a.item.label = `Switch ${move.name.toLowerCase()}`; a.item.switch = true; } }
  drop(it) { const c = this.combo; if (!c || !it) return; c.items = c.items.filter((i) => i !== it); this.seen[it.name]--; c.seen[it.name]--; c.times -= it.step; if (!c.items.length) this.combo = null; }
  /** Half turns made since she left the snow. */
  turned(rad) {
    const half = Math.floor((Math.abs(rad) + 0.55) / Math.PI);
    if (half < 1 || (half < 2 && !this.combo)) return;                            // a plain 180 is just a jump
    this.spin ??= this.item('Spin', 0);
    if (this.spin.half !== half) { this.spin.half = half; this.spin.label = `${half * 180}`; this.spin.points = half * half * 90 * this.spin.worth * (this.backwards ? SWITCHED : 1); if (half > 1) this.on('spun', half); }
  }
  get total() { return this.combo ? Math.round(Math.round(this.combo.items.reduce((n, i) => n + i.points, 0)) * this.times * this.double * (this.rider.gear?.show ?? 1)) : 0; } // the disco ball and its friends count too

  /** `rail`: what she has come down on, if it is not the snow. */
  land(rail = null) {
    this.wasUp = false; this.spin = null; if (this.act?.safe) this.act = null; if (this.whirl?.safe) this.whirl = null; // what she is not to be caught in
    const s = this.rider.state, a = this.act, w = this.whirl;
    const caught = (a && (a.kind === 'grab' ? a.len === Infinity && a.t > 0.2 && a.held !== false : a.u < 1 - (1 - DONE) * this.mercy)) || (w && w.u < 1 - (1 - DONE) * this.mercy), across = !rail && Math.abs(s.slipAngle) > Math.min(1.45, SIDEWAYS * this.mercy * (this.rider.piped ? 1.5 : 1)) && s.speed > 4;
    if (!rail && this.flew > HOPPED) this.on('touch', { hard: hardness(this.fall, this.flew), clean: !caught && !across });
    const fold = !rail && this.rider.physics?.bumps?.terrain?.style?.heavy ? clamp((hardness(this.fall, this.flew) - 0.5) / 0.4, 0, 1) * [0.42, 0.26, 0][this.rider.flex ?? 1] : 0; // too much for a board that bends
    if (fold > 0.05) { this.rider.applyImpulse(_v.copy(s.velocity).multiplyScalar(-fold * s.mass)); this.on('folded', fold); }
    for (const x of [a, w]) if (x) x.rush = 5;                                    // whatever is left of it, quickly
    if (!rail && !caught && !across && this.flew > BIG_AIR) this.item('Big air', 300 + 600 * (this.flew - BIG_AIR), { step: 0.5, bonus: true }).label = `Big air ${this.flew.toFixed(1)} s`;
    if (!this.combo) { if (rail) return; if (!across && this.flew > HOPPED) this.burst(hopBurst(this.flew)); return; }
    if (caught || across) {
      this.combo.sketchy = true; this.fine = 0;
      this.rider.applyImpulse(_v.copy(s.velocity).multiplyScalar(-0.22 * s.mass));
      if (rail) this.rider.grind.quit();
      this.on('sketchy');
      this.bank();
    } else {
      this.since = 0; const gap = this.let === null ? 9 : this.flew - this.let, late = gap < LATE ? { k: lateness(gap), gap, last: gap < LAST } : null;
      if (late) { const it = this.item('Late release', 200 + 400 * late.k + (late.last ? 200 : 0), { step: 0.5, bonus: true }); if (late.last) it.label = 'Last second'; }
      if (rail) { if (late) this.on('late', late); return; }
      if (this.jumped.length && this.flew > PERFECT.air && Math.abs(s.slipAngle) < PERFECT.slip && this.flew - Math.max(this.lastEnd, x0(a, w, this.flew)) < PERFECT.idle) { const n = Math.min(FINEST, ++this.fine), it = this.item('Perfect landing', 0, { bonus: true }); it.points = 250 * n; if (n > 1) it.label = `Perfect × ${this.fine}`; this.perfect = true; } else { this.perfect = false; if (this.jumped.length) this.fine = 0; }
      if (this.knows('switch') && s.stance < 0 && this.from > 0 && this.flew > PERFECT.air) this.moved('switched'); this.specials(); this.on('landed', this.combo); if (this.perfect) this.on('perfect', this.fine); if (late) this.on('late', { ...late, perfect: this.perfect });
      this.burst(hopBurst(this.flew) + this.pay() + (this.perfect ? FINE + FINER * (Math.min(FINEST, this.fine) - 1) : 0) + (late ? lateBurst(late.k) : 0)); }
  }

  /** Things done together that have a name of their own, once in a combo each. */
  specials() {
    const c = this.combo, names = c.items.map((i) => i.name), kinds = new Set(c.items.filter((i) => this.jumped.includes(i.name)).map((i) => (i.name === 'Spin' ? 'spin' : i.kind)));
    for (const x of SPECIALS) if (!c.seen[x.name] && x.when({ names, kinds, jump: this.jumped, items: c.items })) { this.item(x.name, x.points, { bonus: true }); this.on('special', x); }
  }
  /** One of MOVED, the n-th in a row; `more` points on top. Null where it would only drag out a combo. */
  moved(what, n = 1, more = 0) {
    const [name, points, each, step, boost, keep] = MOVED[what]; if (keep && this.combo && this.saves++ > 0) return null;
    const it = this.item(name, points + each * (Math.min(9, n) - 1) + more, { step, bonus: true }); if (n > 1) it.label = `${name} × ${n}`; if (boost) this.burst(boost); this.on('moved', what, n); return it;
  }
  /** She stops the combo herself, and has it for certain: a quarter more than letting it run out. */
  stop() { const c = this.combo; if (!c || !this.stakes || !this.rider.state.grounded || this.total < 100) return false; this.endPress(); this.endDrag(); c.hand = true; this.bank(); return true; }
  /** Something she went close by at speed: keeps a combo alive, or starts one. `k`: how close, 0..1; `n`: in a row; `push`: m/s, on top of any other. */
  near({ k = 0, n = 1, needle = false, push = 0 } = {}) {
    const it = this.item('Close shave', 150 + 200 * k + 50 * Math.min(6, n - 1), { step: 0.5, bonus: true }); if (n > 1) it.label = `Close shave × ${n}`;
    if (needle) this.item('Squeezed through', 500, { step: 0.5, bonus: true });
    this.on('near', { k, n, needle }); if (push && !this.rider.input.brake) { this.carved(push); this.on('burst', push); }
    return it;
  }
  /** Out of a banked corner, having been so high up it: 0..1. */
  wall(k) { this.item('High wall', 150 + 450 * k, { step: 0.5, bonus: true }); this.burst(2.5 + 6 * k); this.on('wall', k); }
  /** Down from the n-th wall of a half-pipe in a row, having been `high` m over it. */
  piped(n, high) { if (n === 1 || !this.combo?.items.includes(this.walls)) this.walls = this.item('Pipe wall', 0, { step: 0.5, bonus: true }); else this.combo.times += 0.5; this.walls.label = n > 1 ? `Pipe wall × ${n}` : 'Pipe wall'; this.walls.points += (150 + 110 * Math.min(8, n) + 60 * high) * this.walls.worth; this.since = 0; if (n > 1) this.burst(Math.min(4, 0.9 * n)); this.on('piped', n); }
  /** The n-th rail of a line without touching the snow. */
  linked(n) { this.item('Rail line', 220 * n, { step: 0.5, bonus: true }).label = `Rail line × ${n}`; this.on('linked', n); }
  /** Up a quarter-pipe and off the top of it. */
  quarter() { this.item('Quarter-pipe', 400, { step: 0.5, bonus: true }); this.on('quarter'); }
  /** Off the end of a roof, without having been on the ground since she got on it. */
  roofed() { this.item('Rooftop', 450, { step: 0.5, bonus: true }); this.on('roofed'); }
  /** Over the groomer. */
  groomed() { this.item('Over the groomer', 900, { bonus: true }); this.boost(5); this.on('groomed'); }
  /** Out there: from rock to rock, through a split boulder, over a snowball, under icicles that stayed up, round the giant pipe, and away from an avalanche. */
  gapped() { this.item('Rock gap', 700, { bonus: true }); this.boost(4); this.on('wilds', 'gap'); }
  threaded() { this.item('Split boulder', 600, { step: 0.5, bonus: true }); this.burst(4); this.on('wilds', 'split'); }
  overBall() { this.item('Snowball jumped', 650, { bonus: true }); this.burst(4); this.on('wilds', 'ball'); }
  hushed() { this.item('Not a sound', 350, { step: 0.5, bonus: true }); this.on('wilds', 'quiet'); }
  overhead() { this.item('Upside down', 500, { step: 0.5, bonus: true }); this.on('wilds', 'over'); }
  looped(n) { this.item('Full loop', 1000, { bonus: true }).label = n > 1 ? `Full loop × ${n}` : 'Full loop'; this.on('wilds', 'loop', n); }
  /** Out in the endless land (wild/Beyond.js). `n`: how many of it, or how long. */
  beyond(what, n = 1) { const [name, points, step, boost] = BEYOND[what]; this.item(name, points, { ...(step ? { step } : {}), bonus: true }).label = typeof n === 'number' && n > 1 && what !== 'gust' && what !== 'thin' ? `${name} × ${Math.floor(n)}` : name; if (boost) this.burst(boost); this.on('wilds', what, n); }
  outran() { this.item('Outran it', 2000, { bonus: true }); this.boost(6); this.on('wilds', 'out'); }
  /** Hopped over a branch of a fallen tree. */
  branch() { this.item('Branch hopped', 250, { step: 0.5, bonus: true }); this.on('branch'); }
  /** All the way over the ice bridge before it was gone. */
  bridged() { this.item('Ice bridge', 700, { bonus: true }); this.burst(6); this.on('bridged'); }
  /** Swept off a fallen tree by a branch. */
  tripped() { this.combo ??= { items: [], sketchy: false, times: 0, seen: {} }; this.combo.sketchy = true; this.endRail(); this.on('sketchy'); this.bank(); }
  /** Pressed down on a bump, the n-th in a row. One entry that grows. */
  pumped(n) { if (n === 1 || !this.combo?.items.includes(this.pumps)) this.pumps = this.item('Pump', 0, { step: 0.25, bonus: true }); this.pumps.label = n > 1 ? `Pump × ${n}` : 'Pump'; this.pumps.points += (60 + 40 * Math.min(8, n)) * this.pumps.worth; this.since = 0; this.on('pump', n); }
  /** Snowmen: all of a rack, or some. */
  bowled(n, all) { this.item(all ? 'Strike' : 'Snowmen', all ? 150 * n : 60 * n, { step: all ? 1 : 0.5, bonus: true }).label = all ? 'Strike' : n === 1 ? 'A snowman' : `${n} snowmen`; if (all) this.boost(5); this.on(all ? 'strike' : 'pins', n); }
  /** Through a tree or a rock, the n-th in a row. One entry that grows. */
  smashed(n, kind) { if (n === 1 || !this.combo?.items.includes(this.wood)) this.wood = this.item('Smashed', 0, { step: 0.5, bonus: true }); else this.combo.times += 0.25; this.wood.label = n > 1 ? `Smashed × ${n}` : 'Smashed'; this.wood.points += (150 + 50 * Math.min(8, n)) * this.wood.worth; this.since = 0; this.on('smashed', n, kind); }
  /** The golden pig, worth more the longer the combo is. */
  pig() { const n = PIG * this.times; this.score += n; if (this.combo) this.since = Math.max(0, this.since - 9); this.feed(1); this.on('pig', { score: n }); return n; }
  /** Fill the meter by so many bars. */
  feed(n) { this.fill += n; while (this.fill >= 1 && this.pips < PIPS) { this.fill--; this.pips++; } if (this.pips === PIPS) this.fill = 0; }

  /** Points not yet turned into speed, as m/s. */
  pay() { const more = this.total - this.paid; this.paid = this.total; return Math.min(MOST, Math.max(0, more) / 550); }
  /** Down cleanly: a shove forward, `size` m/s of it. */
  burst(size) { if (this.rider.input.brake || this.rider.state.speed < 2) return; this.push = { left: size, rate: size / SHOVE }; this.on('burst', size); }
  /** Off a boost strip: a harder one, and it works from a standstill. */
  boost(size = 9) { const s = this.rider.state; if (s.speed < 2) this.rider.applyImpulse(_v.copy(s.lead).multiplyScalar(3 * s.mass)); this.push = { left: size, rate: size / 0.45 }; }
  /** Out of a carve: a shove of its own, on top of what is left of another. */
  carved(size) { this.push = { left: size + (this.push?.left ?? 0), rate: Math.max(this.push?.rate ?? 0, size / 0.35) }; }
  surge(dt, up) {
    const p = this.push, s = this.rider.state; if (up || this.rider.input.brake || p.left <= 0) { this.push = null; return; }
    const d = Math.min(p.left, p.rate * dt); p.left -= d;
    const room = clamp((TOP + (this.hot ? 4 : 0) - s.speed) / 9, 0, 1); if (s.speed > 1) this.rider.applyImpulse(_v.copy(s.velocity).addScaledVector(s.groundNormal, -s.velocity.dot(s.groundNormal)).multiplyScalar((d * room * s.mass) / s.speed));
  }

  bank() {
    const c = this.combo; if (!c) return;
    c.mult = this.times; c.lost = c.sketchy && this.stakes ? this.total : 0; c.score = Math.round(this.total * (c.lost ? 0 : c.sketchy ? 0.2 : c.hand ? BY_HAND : 1)); this.topTimes = Math.max(this.topTimes, c.sketchy ? 0 : c.mult); const owed = c.sketchy ? 0 : this.pay(); this.paid = 0; this.combo = null; this.spin = this.butter = this.slid = null; this.since = 0; this.saves = 0;
    this.score += c.score;
    if (!c.sketchy) {
      this.feed(Math.min(2, c.score / PIP));
      if (owed > 0.4 && this.rider.state.grounded) this.burst(owed);                 // what was done on the snow since
    }
    this.on('banked', c);
  }
}
