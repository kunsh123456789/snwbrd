import * as THREE from 'three';
import { RAPIER } from '../physics/PhysicsWorld.js';
import { layout, bare, weigh } from '../lab/fit.js';
import { mount, showing } from './GearMore.js';

const { clamp, smoothstep } = THREE.MathUtils;
const _d = new THREE.Vector3(), _f = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);

const BURN = 1.7, FILL = 6, THRUST = 11, ROCKET_TOP = [44, 56];      // s a full tank lasts, s to fill it, m/s^2, and the speeds between which it gives up
const CANOPY = 2.4, FOLDS = 3, REPACK = 1;                            // m^2 of chute, the speed it folds at by itself, s before it can be opened again
const FAN = 2.6, FAN_TOP = 15;                                        // m/s^2 at a standstill, m/s where it no longer pushes
const WIND = 6, WOUND = 7, RELEASE = 0.7;                             // m/s of speed scrubbed off that wind the wheel up; what it gives back, and in how long
const REACH = 4, TUG = 9;                                             // m, m/s^2: the magnet
const PARTY = { long: 0.55, kick: 30, wrong: 0.2, back: 16, fill: 9 };          // s it burns, m/s^2, how often it goes off backwards and how hard, s until there is another
const RUDE = 0.2, JAMS = 0.22;                                       // how often the cushion throws her back up, and the rusty spring sticks
const CRAWL = { top: 10, pull: 26, long: 6, fill: 5 };                   // the spider: m/s, m/s^2, s a full charge walks, s to fill it
const FLAPS = 3, FLAP = 5.2;                                          // to a jump, m/s each
const PUNCH = { up: 8.6, on: 2.5, fill: 2.5 }, STOMP = { down: 24, back: 0.42, most: 10, reach: 7 }; // m/s; and of what she came down with, how much goes on into speed
const LIFT = { dragon: 0.5, wing: 0.2, balloon: 0.14, chute: 0.25 };               // most of her weight each of them carries in the air

/**
 * What is bolted to her board, on the hill. Each part is a real weight at its real place, so the balance and the turning of the body change by
 * themselves; what that does to the feel of her riding (`feel`, `steer`, `spin`) is worked out from the same numbers as the sheet in the lab
 * shows. Besides that some parts push, pull or hold. E sets off those that wait for it. `on(what, k)` is told: fire, spent, open, fold, whirr, wound, bell, party, rude, jam, squeak.
 * The second lot of parts has a file of its own for what it does (GearMore.js): `more` are those of them that are on.
 */
export class Gear {
  constructor(rider, on = () => {}) { this.rider = rider; this.name = 'gear'; this.on = on; this.solid = []; this.touch = false; this.luck = Math.random; this.fit(null); }

  /** `saved`: the board from the lab. `can(id)`: whether that part is his. */
  fit(saved, can) {
    const l = this.layout = layout(saved, can), { parts, stats } = l, plain = weigh(bare({}).things); this.parts = parts; this.stats = stats;
    const n = (id, f = () => true) => parts.filter((p) => p.id === id && f(p)).length, at = (id) => parts.find((p) => p.id === id), under = (id, end) => n(id, (p) => p.socket === `under the ${end}`), edge = (id, side) => n(id, (p) => p.socket === `${side} edge`);
    this.n = Object.fromEntries(parts.map((p) => [p.id, n(p.id)]));
    this.quick = clamp((stats.swingRatio / plain.swingRatio) ** -0.2, 0.6, 1.12);
    this.fore = clamp(stats.toNose / 0.3, -1, 1);
    this.lop = clamp(stats.toRight * 2.2, -0.25, 0.25);
    this.top = clamp((stats.height - 0.04) / 0.12, 0, 1);
    this.extra = Math.max(0, stats.mass - plain.mass);
    this.long = (saved?.choice?.length ?? 1) - 1;
    this.fin = { nose: under('fin', 'nose'), tail: under('fin', 'tail') };
    this.rein = { right: edge('outrigger', 'right') ? 0.76 : 1, left: edge('outrigger', 'left') ? 0.76 : 1 };
    this.claw = at('claw')?.socket ?? null;
    this.spoiler = at('spoiler') ? (at('spoiler').socket === 'middle' ? 0.5 : 1) : 0;
    this.wings = { right: edge('wing', 'right'), left: edge('wing', 'left') };
    this.runners = n('runner'); this.springs = n('spring'); this.dozer = !!at('dozer'); this.smash = !!at('plough') || this.dozer; this.horned = !!at('antlers'); this.pull = !!at('magnet'); this.hot = !!at('heater'); this.rusty = !!at('rusty'); this.trolley = !!at('trolley'); this.whoopee = !!at('whoopee');
    const gyro = !!at('gyro'), rigs = n('outrigger');
    this.mercy = (gyro ? 1.35 : 1) * (1 + 0.15 * rigs) * (1 - 0.2 * this.top) * (1 - 0.06 * this.springs) * (this.whoopee ? 1.35 : 1) * (this.rusty ? 0.94 : 1);
    this.smooth = (gyro ? 0.35 : 1) * 0.75 ** rigs;
    this.spin = this.quick * (gyro ? 0.85 : 1);
    this.more = mount(parts); this.show = showing(parts); for (const [, m] of Object.entries(this.more)) m.does.fit?.(this, m.n);
    this.uses = parts.filter((p) => p.def.use).map((p) => p.id);
    this.reset(); if (this.rider) this.bolt();
  }
  /** Set down somewhere else: full tank, chute folded, wheel at rest. */
  reset() { this.fuel = 1; this.firing = this.empty = false; this.open = 0; this.out = false; this.pack = 0; this.wound = 0; this.giving = 0; this.slosh = { x: 0, v: 0 }; this.was = false; this.airborne = 0; this.lift = 0; this.tug = 0; this.charge = 1; this.blast = 0; this.way = 1; this.sprung = 1.6; this.thrown = false; this.wander = 0; this.drift = 0; this.turnIn = 1; this.legs = 1; this.walking = this.tired = false; this.gait = 0; this.flaps = FLAPS; this.beat = 9; this.fist = 1; this.hit = 9; this.stomping = false; this.settle = 0; for (const m of Object.values(this.more ?? {})) m.me = m.does.reset?.() ?? {}; }

  /** Everything on it as weights on the one body. */
  bolt() {
    const { rider: r, layout: l } = this, { world } = r.physics; for (const c of this.solid) world.removeCollider(c, true); this.solid = [];
    r.boardCollider.setMass(l.things[0].m);
    for (const t of l.things.slice(1)) this.solid.push(world.createCollider(RAPIER.ColliderDesc.ball(0.05).setTranslation(t.at.x, t.at.y, t.at.z).setMass(t.m).setCollisionGroups(0), r.body));
    r.body.recomputeMassPropertiesFromColliders();
  }

  // ------------------------------------------------------------ asked by the rider's own parts

  /** What the snow is like under this board. `k`: the multipliers of SnowContact. */
  feel(k) {
    const s = this.rider.state, p = k.powder, ice = k.ice, v2 = Math.min(1, s.speed ** 2 / 900), brake = this.rider.input.brake, side = this.rider.input.steer * s.stance;
    k.lean *= this.quick * (1 - 0.25 * this.top); k.turn *= 0.5 + 0.5 * this.quick; k.wash *= 1 + 0.3 * this.top;
    const sinks = (1 + 0.7 * this.fore * p) * (1 + 0.015 * this.extra * p) * (1 - 0.22 * this.long * p); k.suck *= sinks; if (k.drag > 0) k.drag *= sinks;
    k.pop *= 1 - 0.08 * this.fore; k.turn *= 1 - 0.07 * Math.max(0, this.fore); k.grip *= 1 + 0.04 * this.fore; k.wash *= 1 - 0.13 * this.long;
    for (let i = 0; i < this.fin.tail; i++) { k.wash *= 0.65; k.grip += 0.06; k.skid += 0.1; k.turn *= 0.95; }
    for (let i = 0; i < this.fin.nose; i++) { k.wash *= 0.85; k.turn *= 0.84; }
    if (this.spoiler) { k.grip += 0.4 * v2 * this.spoiler; k.bite += 0.25 * v2 * this.spoiler; }
    if (this.claw) {
      if (this.claw === 'under the nose') k.drag += 0.7; else if (this.claw === 'under the tail') { if (brake) k.skid *= 1.6; }
      else if ((this.claw === 'right edge' ? side : -side) > 0.3) { k.turn *= 1.7; k.bite *= 1.5; k.drag += 0.8; }
    }
    if (this.runners) { const n = this.runners; k.bite += 0.25 * n * ice; k.grip += 0.3 * n * ice; k.wash -= 0.35 * n * ice; k.drag += 0.3 * n * p; k.suck += 0.03 * n * p; k.turn *= 1 - 0.02 * n; }
    if (this.springs) { k.pop *= 1 + 0.17 * this.springs; k.grip *= 1 - 0.04 * this.springs; k.wash *= 1 + 0.1 * this.springs; }
    if (this.rusty) { k.pop *= this.sprung; k.grip *= 0.95; }
    if (this.trolley) { k.grip *= 0.94; k.wash *= 1.1; }
    if (this.smash) { k.suck *= 1 - 0.6 * p; if (k.drag > 0) k.drag *= 1 - 0.6 * p; }
    if (this.hot) { k.suck *= 1 - 0.85 * p; if (k.drag > 0) k.drag *= 1 - 0.85 * p; k.lean += 0.12 * p; k.grip *= 1 - 0.2 * ice; k.wash *= 1 + 0.3 * ice; }
    if (this.n.balloon) k.grip *= 0.92;
    for (const m of Object.values(this.more)) m.does.feel?.(k, m.n, { powder: p, ice, fast: v2 });
    k.wash = Math.max(0.15, k.wash); k.grip = Math.max(0.2, k.grip);
  }
  /** What comes of the steering: a lopsided board pulls to its heavy side, water swings it on, an outrigger only lets her lean so far. + is right. */
  steer(x) {
    const st = this.rider.state.stance, right = st > 0 ? this.rein.right : this.rein.left, left = st > 0 ? this.rein.left : this.rein.right;
    return clamp(clamp(x, -left, right) * 0.8 ** this.fin.nose + this.lop * st + clamp(this.slosh.x, -0.3, 0.3) + this.wander * st, -1, 1);
  }

  // ------------------------------------------------------------ every step

  push(way, a) { this.rider.applyForce(_f.copy(way).multiplyScalar(a * this.rider.state.mass), null, 0xffcc44); }

  update(dt, r) {
    const s = r.state, inp = r.input, rail = !!r.grind.on, air = !s.grounded && !rail, held = !!(inp.keys?.has('KeyE') || this.touch) && !r.calm, hit = held && !this.was; this.was = held;
    if (!this.parts.length) return;
    const v = s.speed; this.lift = 0;
    if (air) { if (this.rusty && !this.airborne && this.sprung < 1) this.on('jam'); this.airborne += dt; } else { this.landed(r, s, rail); if (this.airborne > 0.35 && this.n.bell) this.on('bell', clamp(this.airborne / 1.5, 0.25, 1)); this.airborne = 0; }
    const c = { dt, r, s, air, held, hit, v, rail, brake: inp.brake, tuck: inp.tuck }, more = Object.values(this.more); this.now = c;
    if (air && this.airborne === dt) for (const m of more) m.does.leap?.(this, m.me, c);
    if (this.n.tank || this.n.jelly) { // the water is thrown to the outside of a turn, and comes back late
      const w = this.slosh, to = s.grounded ? clamp(s.pathRate * v / 9, -1, 1) * (this.n.jelly ? 0.5 : 0.35) : 0; w.v += ((to - w.x) * 30 - w.v * (this.n.jelly ? 1.6 : 3)) * dt; w.x += w.v * dt;
    }
    if (rail) { this.firing = false; return; }
    if (this.n.party) {
      if (hit && this.charge === 1) { this.charge = 0; this.blast = PARTY.long; this.way = this.luck() < PARTY.wrong ? -1 : 1; this.on('party', this.way); }
      if (this.blast > 0) { this.blast -= dt; if (this.way > 0) this.push(s.lead, PARTY.kick * (1 - smoothstep(v, ...ROCKET_TOP))); else if (v > 2) this.push(s.lead, -PARTY.back); } else if (!air) this.charge = Math.min(1, this.charge + dt / PARTY.fill);
    }
    if (this.trolley) {
      if ((this.turnIn -= dt) <= 0) { this.turnIn = 1.5 + 2.5 * this.luck(); this.drift = (this.luck() - 0.5) * 0.36; if (!air && v > 5) this.on('squeak', Math.abs(this.drift) / 0.18); }
      this.wander += ((v > 3 && !air ? this.drift : 0) - this.wander) * (1 - Math.exp(-3 * dt)); if (!air && !inp.brake && v > 2) this.push(s.lead, 0.7 * (1 - smoothstep(v, 42, 54)) * (1 - 0.8 * s.snow.powder));
    }
    if (this.n.rocket) {
      if (!held) this.empty = false; const go = held && this.fuel > 0 && !inp.brake && !this.empty && (this.firing || this.fuel > 0.12); // once empty it wants a new press
      if (go) { if (!this.firing) this.on('fire'); this.fuel = Math.max(0, this.fuel - dt / BURN); this.push(s.lead, THRUST * (1 - smoothstep(v, ...ROCKET_TOP))); if (!this.fuel) { this.empty = true; this.on('spent'); } }
      else if (!air) this.fuel = Math.min(1, this.fuel + dt / FILL);
      this.firing = go;
    }
    if (this.n.chute) {
      this.pack = Math.max(0, this.pack - dt);
      if (this.out ? hit || (!air && v < FOLDS) : hit && this.pack === 0 && v > FOLDS + 1) { this.out = !this.out; this.pack = REPACK; this.on(this.out ? 'open' : 'fold'); }
      this.open += ((this.out ? 1 : 0) - this.open) * (1 - Math.exp(-(this.out ? 6 : 14) * dt));
      if (this.open > 0.02 && v > 0.5) r.applyForce(_f.copy(s.velocity).multiplyScalar(-0.6 * CANOPY * this.open * v), null, 0x66aaff);
      if (air && s.velocity.y < 0) this.lift += LIFT.chute * this.open;
    }
    if (this.n.flywheel) {
      if (!air && this.giving <= 0 && s.scrub > 0.4) { const was = this.wound; this.wound = Math.min(1, this.wound + (s.scrub * dt) / WIND); if (this.wound === 1 && was < 1) this.on('wound'); }
      if (hit && this.wound > 0.15 && this.giving <= 0) { this.giving = this.wound; this.power = this.wound; this.on('whirr', this.wound); }
      if (this.giving > 0 && s.grounded && !inp.brake) { const d = Math.min(this.giving, (dt / RELEASE) * this.power); this.giving -= d; this.wound = Math.max(0, this.giving); this.push(s.lead, (WOUND * d) / dt * (1 - smoothstep(v, ...ROCKET_TOP))); }
    }
    if (this.n.spider) { // she stands up on them and walks, whichever way is up
      if (!held) this.tired = false; const go = held && s.grounded && this.legs > 0 && !this.tired && !inp.brake; this.walking = go;
      if (go) { if (!this.gait) this.on('crawl'); this.legs = Math.max(0, this.legs - dt / CRAWL.long); if (!this.legs) { this.tired = true; this.on('spent'); } const on = s.velocity.dot(s.lead); this.gait += dt * (5 + Math.max(0, on)); if (on < CRAWL.top) this.push(s.lead, clamp((CRAWL.top - on) * 6, 0, CRAWL.pull)); }
      else { this.gait = 0; if (!air) this.legs = Math.min(1, this.legs + dt / CRAWL.fill); }
    }
    this.beat += dt; this.hit += dt; if (this.n.dragon) {
      if (!air) this.flaps = FLAPS; else if (hit && this.flaps > 0 && this.airborne > 0.12) { this.flaps--; this.beat = 0; r.applyImpulse(_f.set(0, (Math.max(0, -s.velocity.y) * 0.8 + FLAP) * s.mass, 0)); r.applyImpulse(_f.copy(s.lead).multiplyScalar(1.4 * s.mass)); this.on('flap', this.flaps); }
      if (air && s.velocity.y < 0 && !this.stomping) this.lift += LIFT.dragon;
    }
    if (this.n.glove) {
      if (hit && !air && this.fist === 1) { this.fist = 0; this.hit = 0; r.applyImpulse(_f.set(0, PUNCH.up * s.mass, 0)); r.applyImpulse(_f.copy(s.lead).multiplyScalar(PUNCH.on * s.mass)); this.on('punch'); } else this.fist = Math.min(1, this.fist + dt / PUNCH.fill);
    }
    if (this.settle > 0) { this.settle -= dt; const up = s.velocity.y - Math.max(0, s.lead.y * v); if (up > 0.6) r.applyImpulse(_f.set(0, -0.6 * up * s.mass, 0)); } // the snow keeps her
    if (this.n.paw && air && hit && !this.stomping && this.airborne > 0.3 && !(this.n.dragon && this.flaps > 0)) { this.stomping = true; r.applyImpulse(_f.set(0, (-STOMP.down - s.velocity.y) * s.mass, 0)); this.on('drop'); }
    if (this.n.fan && v > 1 && !inp.brake) this.push(s.lead, v < FAN_TOP ? FAN * (1 - v / FAN_TOP) : -0.03 * (v - FAN_TOP));
    if (this.n.sail && v > 1 && !inp.brake) this.push(s.lead, v < 13 && s.grounded ? 1.7 * (1 - v / 13) : v > 20 ? -0.012 * (v - 20) : 0);
    if (this.long && s.grounded && !inp.brake && v > 4) this.push(s.lead, 0.12 * this.long * (1 - smoothstep(v, 40, 52)));
    for (const m of more) m.does.step?.(this, m.me, c);
    const dragging = 0.03 * this.spoiler + 0.02 * (this.wings.left + this.wings.right) + (this.dozer ? 0.14 : this.smash ? 0.08 : 0) + 0.05 * (this.n.dragon ?? 0); // m^2 more in the wind
    if (dragging && v > 1) r.applyForce(_f.copy(s.velocity).multiplyScalar(-0.6 * dragging * v), null, 0x66aaff);
    if (!air) return;
    const each = Math.min(LIFT.wing, 0.0005 * v * v); this.lift += each * (this.wings.left + this.wings.right) + (this.n.balloon ? LIFT.balloon : 0);
    this.lift = Math.min(0.96, this.lift); if (this.lift) r.applyForce(_f.copy(_up).multiplyScalar(-r.physics.gravity.y * this.lift * s.mass), null, 0x88ffee);
    const one = this.wings.right - this.wings.left; // pushed away from the wing that carries: on the right, to the left
    if (one && v > 3) { _d.set(s.velocity.x, 0, s.velocity.z).normalize(); this.push(_a.crossVectors(_up, _d), one * s.stance * 14 * each); }
    if (this.pull) this.reach(r, s);
  }

  /** Down again, on what the dealer sold him. */
  landed(r, s, rail) {
    if (this.stomping) { this.stomping = false; this.settle = 0.35; if (!rail) { r.applyImpulse(_f.copy(s.lead).multiplyScalar(Math.min(STOMP.most, STOMP.down * STOMP.back) * (1 - smoothstep(s.speed, ...ROCKET_TOP)) * s.mass)); this.on('stomp', STOMP.reach); } }
    const flew = this.airborne; if (flew <= 0.3) return; if (this.rusty) this.sprung = this.luck() < JAMS ? 0.5 : 1.6;
    for (const m of Object.values(this.more)) m.does.land?.(this, m.me, { r, s, rail, flew, v: s.speed, brake: r.input.brake });
    if (this.whoopee && !rail) { this.thrown = !this.thrown && flew > 0.5 && this.luck() < RUDE; this.on('rude', this.thrown ? 1 : clamp(flew / 2, 0.2, 0.8)); if (this.thrown) r.applyImpulse(_f.set(0, 4.6 * s.mass, 0)); else r.applyImpulse(_f.copy(s.lead).multiplyScalar(1.6 * s.mass)); }
  }

  /** The magnet: over the nearest metal rail she is about to come down beside, she is drawn to it. */
  reach(r, s) {
    this.tug = 0; const { park, slope } = r.physics; if (!park || s.velocity.y > 1.5) return; const p = s.position, d = slope.distanceAlong(p); let best = REACH;
    for (const l of park.lines) {
      if (!l.metal || d < l.from - 8 || d > l.to) continue;
      for (let i = 1; i < l.pts.length; i++) {
        const a = l.pts[i - 1], b = l.pts[i]; if (l.at[i][1] < d - 1 || l.at[i - 1][1] > d + 8) continue;
        _d.subVectors(b, a); const u = clamp(_a.subVectors(p, a).dot(_d) / _d.lengthSq(), 0, 1); _a.copy(a).addScaledVector(_d, u); const side = Math.hypot(_a.x - p.x, _a.z - p.z), high = p.y - _a.y;
        if (high > -0.2 && high < 5 && Math.abs(_a.x - p.x) < best) { best = Math.abs(_a.x - p.x); _b.set(_a.x - p.x, 0, 0); this.tug = side < 12 ? 1 : 0; }
      }
    }
    if (this.tug) this.push(_f.set(1, 0, 0).clone(), clamp(_b.x * 7 - s.velocity.x * 3, -TUG, TUG));
  }

  /** What E would set off, for the dial: [{ id, name, full: 0..1, on, ready }]. */
  get dials() {
    return this.uses.map((id) => {
      const name = this.parts.find((p) => p.id === id).def.use, m = this.more[id]; if (m) { const [full, on, ready] = m.does.dial(m.me, { air: this.airborne > 0 }); return { id, name, full, on, ready }; }
      return id === 'rocket' ? { id, name, full: this.fuel, on: this.firing, ready: this.fuel > 0.12 } : id === 'chute' ? { id, name, full: this.out ? 1 : 1 - this.pack / REPACK, on: this.out, ready: !this.pack } : id === 'party' ? { id, name, full: this.blast > 0 ? Math.max(0, this.blast / PARTY.long) : this.charge, on: this.blast > 0, ready: this.charge === 1 } : id === 'spider' ? { id, name, full: this.legs, on: this.walking, ready: this.legs > 0.1 } : id === 'dragon' ? { id, name, full: this.flaps / FLAPS, on: this.beat < 0.4, ready: this.flaps > 0 } : id === 'glove' ? { id, name, full: this.fist, on: this.hit < 0.3, ready: this.fist === 1 } : id === 'paw' ? { id, name, full: 1, on: this.stomping, ready: this.airborne > 0.3 && !this.stomping } : { id, name, full: this.wound, on: this.giving > 0, ready: this.wound > 0.15 };
    });
  }

  // as an attachment
  unmount() { for (const c of this.solid) this.rider.physics.world.removeCollider(c, true); this.solid = []; this.rider.body.recomputeMassPropertiesFromColliders(); }
  mount() {}
  createView() { return null; }
}
