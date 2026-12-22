import * as THREE from 'three';
import { CONTROL } from '../config.js';
import { GRABS, FLIPS, WHIRLS, WILD, PRESSES, ramp } from './moves.js';

const { clamp } = THREE.MathUtils;
const UP = new THREE.Vector3(0, 1, 0);
const HOP = 0.3;              // s a trick asked for on the snow holds the jump down for her
const EARLY = 0.55;           // s a key pressed too soon is remembered
// The shove after a clean landing: s in the air before a hop counts, the most m/s for the tricks in it, s it lasts, and the speed from which there is none
const HOPPED = 0.3, MOST = 4.5, SHOVE = 0.4, TOP = 29;
const hopBurst = (air) => 1.2 + 1.3 * Math.min(1, Math.max(0, air - HOPPED) / 1.2);
const CHAIN = 0.9;            // s after landing in which the next trick still belongs to the same combo
const DONE = 0.84;            // of a flip that has to be behind her when she lands
const SIDEWAYS = 0.95;        // rad off line on landing that spoils it
const STALE = [1, 0.75, 0.55, 0.4, 0.3]; // what a trick is worth the second time, third time ... on a run
export const PIPS = 3, PIP = 3000; // the meter: three wild tricks at most, one for every so many points landed
const _p = new THREE.Vector3(), _v = new THREE.Vector3(), _a = new THREE.Vector3(), _d = new THREE.Vector3();

/**
 * What she is up to in the air and on the ends of her board, and what it is worth. Reads the rider and the keys, and
 * says what to show: `act` (a grab, a board flip or something wild), `whirl` (a flip of the body) and `press` can go together,
 * and a spin goes with all of them. Knows nothing about the page or the model (see TrickPose and TrickHUD).
 */
export class Tricks {
  constructor(rider, { on = () => {} } = {}) { this.rider = rider; this.on = on; this.pips = 1; this.fill = 0; this.reset(); }

  /** A new run: what was landed stays in the meter. */
  reset() {
    this.act = this.whirl = this.press = this.early = null;
    this.flew = this.paid = 0; this.push = null;
    this.air = this.hop = this.since = this.spun = this.pressed = this.score = 0;
    this.combo = null; this.seen = {}; this.pressMix = 0; this.wasUp = false;
    if (this.rider) { this.rider.input.press = 0; this.rider.input.hold = false; this.rider.float = 0; }
  }

  get busy() { return !!(this.act || this.whirl || this.press || this.combo); }
  get face() { return this.act?.move.face ?? (this.whirl ? 'whoa' : null); }

  /** Seconds until she comes down, if gravity is `g` times what it is. */
  timeLeft(g = 1) {
    const { state: s, physics } = this.rider, { bumps, slope } = physics, dt = 0.04, fall = physics.gravity.y * g;
    _p.copy(s.position); _v.copy(s.velocity).addScaledVector(s.groundNormal, this.rider.control.rise * CONTROL.ollieLift); // and what a held jump has yet to give
    for (let t = 0; t < 4; t += dt) {
      _v.y += fall * dt; _p.addScaledVector(_v, dt);
      const up = bumps?.active ? bumps.above(_p, s.snow) : slope.heightOf(_p);
      if (up < 0.03 && t > 0.05) return t;
    }
    return 4;
  }

  /** `keys`: { dir, grab, flip, whirl, wild (just pressed), holding (grab is down), jump (is down) } */
  update(dt, keys) {
    const r = this.rider, s = r.state, up = !s.grounded;
    this.air = up ? this.air + dt : 0;
    this.hop = Math.max(0, this.hop - dt);
    r.input.hold = keys.jump || this.hop > 0;
    for (const kind of ['wild', 'whirl', 'flip', 'grab']) if (keys[kind]) this.early = { kind, dir: keys.dir, t: 0 };

    if (up && this.air > 0.05) {
      if (!this.wasUp) { this.wasUp = true; this.spun = 0; this.endPress(); }
      this.spun += s.angularVelocity.dot(s.up) * dt;
      this.turned(this.spun);
      this.since = 0; this.flew = this.air;
    } else if (!up && this.wasUp) this.land();

    if (this.push) this.surge(dt, up);
    if (this.early) this.begin(up);
    if (!up) this.onSnow(dt, keys);
    this.play(dt, keys);
    this.pressMix += ((this.press ? 1 : 0) - this.pressMix) * (1 - Math.exp(-12 * dt));

    if (this.combo && !up && !this.press && (this.since += dt) > CHAIN) this.bank();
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
      const a = this[lane]; if (!a) continue;
      a.t += dt * (a.rush ?? 1);
      if (a.kind === 'grab') {
        if (a.len === Infinity) {
          if (a.t > 0.2) a.item.points += dt * 350 * a.item.worth;
          if ((!keys.holding && a.t > 0.36) || a.rush) a.len = a.t + 0.2;
        }
        a.w = ramp(0, 0.2, a.t) * (a.len === Infinity ? 1 : 1 - ramp(a.len - 0.2, a.len, a.t));
      } else a.w = ramp(0, a.kind === 'wild' ? 0.24 : 0.12, a.t) * (1 - ramp(a.len - (a.kind === 'wild' ? 0.26 : 0.14), a.len, a.t));
      a.u = a.len === Infinity ? 0 : Math.min(1, a.t / a.len);
      if (a.t >= a.len) this[lane] = null;
    }
    const wild = this.act?.kind === 'wild' && !this.act.rush;
    this.rider.float = wild ? (this.act.move.float ?? 0.5) : 0;
  }

  /** On the snow: holding the grab key puts her up on one end of the board, and steering there spins it like butter. */
  onSnow(dt, keys) {
    const s = this.rider.state, inp = this.rider.input;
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
  endPress() { if (this.press && this.press.t < 0.3) this.drop(this.press.item); this.press = null; this.butter = null; this.rider.input.press = 0; }

  // ---------------------------------------------------------------- what it is worth

  item(name, points) {
    this.combo ??= { items: [], sketchy: false };
    const n = this.seen[name] ?? 0, worth = STALE[Math.min(n, STALE.length - 1)], it = { name, label: name, worth, points: points * worth };
    this.seen[name] = n + 1; this.combo.items.push(it); this.since = 0; this.on('trick', it);
    return it;
  }
  add(move, a) { a.item = this.item(move.name, move.points); }
  drop(it) { const c = this.combo; if (!c || !it) return; c.items = c.items.filter((i) => i !== it); this.seen[it.name]--; if (!c.items.length) this.combo = null; }
  /** Half turns made since she left the snow. */
  turned(rad) {
    const half = Math.floor((Math.abs(rad) + 0.55) / Math.PI);
    if (half < 1 || (half < 2 && !this.combo)) return;                            // a plain 180 is just a jump
    this.spin ??= this.item('Spin', 0);
    if (this.spin.half !== half) { this.spin.half = half; this.spin.label = `${half * 180}`; this.spin.points = half * half * 90 * this.spin.worth; }
  }
  get total() { return this.combo ? Math.round(this.combo.items.reduce((n, i) => n + i.points, 0)) * Math.max(1, this.combo.items.length) : 0; }

  land() {
    this.wasUp = false; this.spin = null;
    const s = this.rider.state, a = this.act, w = this.whirl;
    const caught = (a && (a.kind === 'grab' ? a.len === Infinity && a.t > 0.2 : a.u < DONE)) || (w && w.u < DONE), across = Math.abs(s.slipAngle) > SIDEWAYS && s.speed > 4;
    for (const x of [a, w]) if (x) x.rush = 5;                                    // whatever is left of it, quickly
    if (!this.combo) { if (!across && this.flew > HOPPED) this.burst(hopBurst(this.flew)); return; }
    if (caught || across) {
      this.combo.sketchy = true;
      this.rider.applyImpulse(_v.copy(s.velocity).multiplyScalar(-0.22 * s.mass));
      this.on('sketchy');
      this.bank();
    } else { this.since = 0; this.on('landed', this.combo); this.burst(hopBurst(this.flew) + this.pay()); }
  }

  /** Points not yet turned into speed, as m/s. */
  pay() { const more = this.total - this.paid; this.paid = this.total; return Math.min(MOST, Math.max(0, more) / 550); }
  /** Down cleanly: a shove forward, `size` m/s of it. */
  burst(size) { if (this.rider.input.brake || this.rider.state.speed < 2) return; this.push = { left: size, rate: size / SHOVE }; this.on('burst', size); }
  /** Off a boost strip: a harder one, and it works from a standstill. */
  boost(size = 9) { const s = this.rider.state; if (s.speed < 2) this.rider.applyImpulse(_v.copy(s.lead).multiplyScalar(3 * s.mass)); this.push = { left: size, rate: size / 0.45 }; }
  surge(dt, up) {
    const p = this.push, s = this.rider.state; if (up || this.rider.input.brake || p.left <= 0) { this.push = null; return; }
    const d = Math.min(p.left, p.rate * dt); p.left -= d;
    const room = clamp((TOP - s.speed) / 9, 0, 1); if (s.speed > 1) this.rider.applyImpulse(_v.copy(s.velocity).addScaledVector(s.groundNormal, -s.velocity.dot(s.groundNormal)).multiplyScalar((d * room * s.mass) / s.speed));
  }

  bank() {
    const c = this.combo; if (!c) return;
    c.score = Math.round(this.total * (c.sketchy ? 0.2 : 1)); const owed = c.sketchy ? 0 : this.pay(); this.paid = 0; this.combo = null; this.spin = this.butter = null; this.since = 0;
    this.score += c.score;
    if (!c.sketchy) {
      this.fill += c.score / PIP; while (this.fill >= 1 && this.pips < PIPS) { this.fill--; this.pips++; }
      if (this.pips === PIPS) this.fill = 0;
      if (owed > 0.4 && this.rider.state.grounded) this.burst(owed);                 // what was done on the snow since
    }
    this.on('banked', c);
  }
}
