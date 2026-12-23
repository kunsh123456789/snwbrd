import { TERRACE } from './runs.js';
import { ROOM12 } from '../story/errands.js';
import { CLOSET } from './rooms/upstairs.js';

const near = (x, z, a, b, r) => Math.hypot(x - a, z - b) < r;
const HERE = { x: -0.35, z: -1.75, heading: 0.9 }, DOOR = { x: 0, z: 3.4 };
/** Room 12: up the hotel's stairs, along the hallway, and what is behind the wardrobe. */
export class Room12 {
  constructor(host) { Object.assign(this, { host, step: 0, t: 0, quiet: 0, heard: false, u: 0, shake: 0, dark: 0, scratch: 0, clawed: 0 }); this.hotel = host.resort.spots.find((s) => s.door?.id === 'HOTEL').door; }
  get resort() { return this.host.resort; }
  get him() { return this.host.one('porter'); }
  get room() { return this.resort.room; }
  is(name) { const { made, now } = this.resort.rooms; return !!this.room && now === made[name]; }
  get inside() { return true; }
  begin() { this.resort.people.bring(this.him, this.resort.rooms.root, { ...HERE, x: 0, z: 0 }); this.him.posted = false; this.resort.rooms.room('ROOM12').again(); }
  stop() {
    const p = this.him; if (p) { this.resort.people.bring(p, null, null); Object.assign(p, { doing: null, tool: false, strike: 0 }); this.host.post(p, 'HOTEL'); p.posted = false; p.wait = 3; }
    const { made } = this.resort.rooms; if (made.HALL) made.HALL.shaken.rotation.set(0, 0, 0); this.light(1); this.resort.aim = null;
  }

  up(back = false) { this.resort.goIn({ ...this.hotel, id: 'HALL' }, { out: 'Go downstairs', go: () => this.down(), ...(back ? { start: [0, -4.6], heading: 0 } : {}) }); this.him.spot && (this.him.saying = null); this.show(false); }
  down() { this.resort.goIn(this.hotel, { start: [3.6, 1.0], heading: 0 }); }
  enter(how) {
    this.step = Math.max(this.step, 1); this.resort.goIn({ ...this.hotel, id: 'ROOM12' }, { out: 'Go back to the hallway', go: () => this.up(true) }); this.show(this.step < 3);
    if (this.step > 1) return; const p = this.him; Object.assign(p.spot, HERE); p.heading = how === 'barge' ? 2.2 : HERE.heading; p.tool = true; p.doing = how === 'barge' ? 'hammer' : null; this.told = false; this.how = how; this.greet = 0.9;
  }
  show(yes) { const v = this.resort.people.views?.find((o) => o.p === this.him); if (v) v.g.visible = yes; }

  offer(x, z) {
    const task = (text, go) => ({ id: 'task', text, go }), { ui } = this.resort;
    if (this.is('HOTEL')) return near(x, z, 4.6, 0.6, 1.8) ? task('Go upstairs', () => ui.fade(() => this.up())) : null;
    if (this.is('HALL')) return !this.going && near(x, z, 0, -6.4, 2) ? task(this.step ? 'Go into room 12' : 'Room 12', () => (this.step ? this.go('knock') : this.host.tell(this.heard ? ROOM12.door.slice(0) .map((s) => ({ ...s, ask: s.ask.filter((o) => o.id !== 'listen') })) : ROOM12.door, null, () => {}))) : null;
    if (this.is('ROOM12') && this.step === 2) return near(x, z, CLOSET.x, CLOSET.z, 1.9) ? task('Push the wardrobe away', () => this.host.tell(ROOM12.behind, null, () => { this.step = 3; this.host.finish(); })) : null;
    return null;
  }
  go(how) { this.going = true; this.resort.ui.fade(() => { this.going = false; this.enter(how); }); }

  act(n) {
    const { fx } = this.host, p = this.him, r = this.resort.rooms.made.ROOM12, w = this.resort.walker;
    if (n === 'knock') { this.quiet = 99; this.how = n; fx.all([0, 0.2, 0.4].map((delay) => ({ name: 'wood', gain: 0.6, rate: 1.25, delay }))); }
    if (n === 'listen') { this.heard = true; this.close = 5; this.next = 0.2; }
    if (n === 'barge') { this.how = n; this.shake = 1.6; fx.all([{ name: 'boom', gain: 0.35, rate: 1.4 }, { name: 'crack', gain: 0.7 }, { name: 'wood', gain: 0.7, rate: 0.7 }]); }
    if (n === 'enter') { this.quiet = 0; this.later = 0.01; }
    if (n === 'yikes') { p.doing = 'yikes'; fx.all([{ name: 'voice', gain: 0.1, hz: 420 }, { name: 'voice', gain: 0.08, hz: 520, delay: 0.09 }, { name: 'wood', gain: 0.6, rate: 0.8, delay: 0.25 }]); w.mood = 'whoa'; this.host.cross = 1.2; }
    if (n === 'proud') { p.doing = null; p.sign = { what: 'yes', until: this.host.people.time + 1.3 }; }
    if (n === 'back') { p.turnTo = 2.35; p.doing = 'hammer'; } if (n === 'hit') { p.strike = this.host.people.time; this.blow = 0.16; }
    if (n === 'fit') { p.doing = null; this.fitting = 1; fx.all([{ name: 'wood', gain: 0.5, rate: 0.8 }, { name: 'click', gain: 0.6, delay: 0.35 }]); p.turnTo = HERE.heading; }
    if (n === 'scratch') { fx.play({ name: 'scratch', gain: 0.5, rate: 0.85 }); this.dark = 1; p.turnTo = 2.4; w.mood = 'whoa'; this.host.cross = 2.5; }
    if (n === 'notme') { p.turnTo = null; p.tool = true; p.doing = null; p.sign = { what: 'no', until: this.host.people.time + 1.7 }; fx.all([0, 0.18].map((delay) => ({ name: 'voice', gain: 0.06, hz: 190 - 300 * delay, delay }))); }
    if (n === 'ready') this.step = 2;
    if (n === 'claw') { this.clawed++; this.growing = this.clawed; this.dark = 1.2; this.shake = 1; fx.all([{ name: 'scratch', gain: 0.8, rate: 0.75 }, { name: 'crack', gain: 0.35, rate: 0.8, delay: 0.1 }, { name: 'sub', gain: 0.4 }]); w.mood = 'whoa'; this.host.cross = 3; }
    if (n === 'run') { p.doing = 'yikes'; p.tool = false; this.running = true; fx.all([0, 0.12, 0.24, 0.36].map((delay, i) => ({ name: 'voice', gain: 0.1, hz: 430 + 40 * i, delay }))); }
  }
  tick(kind) { if (kind === 'tap') this.host.fx.all([{ name: 'wood', gain: 0.4, rate: 0.7 + 0.2 * Math.random() }, { name: 'land', gain: 0.25, rate: 0.6 }]); }
  light(k) { const r = this.resort.rooms, l = r.now === r.made.ROOM12 && r.now ? r.now.lights : null; if (l) r.lamps.forEach((o, i) => { if (l[i]) o.intensity = l[i][3] * k; }); }

  update(dt, on) {
    const { fx, people } = this.host, w = this.resort.walker, at = { x: w.position.x, z: w.position.z - TERRACE.z }, p = this.him, r = this.resort.rooms.made; this.t += dt;
    // the banging, from the stairs on: three, and a rest
    if (this.quiet > 0) this.quiet -= dt; if (this.close > 0) this.close -= dt;
    if (!this.step && this.room && !(this.quiet > 0) && !this.going && (this.next = (this.next ?? 1) - dt) <= 0) {
      this.n = ((this.n ?? 0) + 1) % 4; this.next = this.n ? 0.42 : 1.5; const far = this.is('HALL') ? Math.max(0.25, 1 - Math.max(0, at.z + 5.5) / 14) : 0.12, k = this.close > 0 ? 1.3 : far;
      if (this.n) { fx.all([{ name: 'wood', gain: 0.55 * k, rate: 0.6 }, { name: 'sub', gain: 0.35 * k, rate: 0.8 }]); if (this.is('HALL')) this.shake = Math.max(this.shake, 0.8); } else if (this.close > 0) fx.all([{ name: 'voice', gain: 0.1, hz: 125, delay: 0.15 }, { name: 'voice', gain: 0.08, hz: 112, delay: 0.24 }, { name: 'wood', gain: 0.2, rate: 0.45, delay: 0.7 }]); // he is putting his back into it
    }
    this.shake *= Math.exp(-6 * dt); const s = this.shake * Math.sin(this.t * 60); if (r.HALL) { r.HALL.shaken.rotation.set(0.012 * s, 0, 0.004 * s); this.swing = ((this.swing ?? 0) + ((this.vs = (this.vs ?? 0) + (-70 * (this.swing ?? 0) - 2.5 * (this.vs ?? 0) + (this.shake > 0.5 ? 26 * Math.sin(this.t * 7) : 0)) * dt)) * dt); r.HALL.plate.rotation.z = this.swing; }
    if (this.later && !this.host.tale) { this.later = 0; this.go(this.how); }
    const m = r.ROOM12; if (!this.is('ROOM12')) return;
    if (this.greet > 0 && on && (this.greet -= dt) <= 0) { this.told = true; this.host.tell(ROOM12[this.how === 'barge' ? 'barged' : 'knocked'], p, () => {}); }
    if (p.spot) { // he turns, steps back, or runs for it
      const to = this.running ? Math.atan2(DOOR.x - p.spot.x, DOOR.z - p.spot.z) : p.turnTo ?? Math.atan2(at.x - p.spot.x, at.z - p.spot.z), off = Math.atan2(Math.sin(to - p.heading), Math.cos(to - p.heading)); if (this.told || this.running) p.heading += Math.max(-6 * dt, Math.min(6 * dt, off * 0.2));
      if (this.running) { p.speed = 3.4; if (Math.abs(off) < 0.6) { const side = near(p.spot.x, p.spot.z, at.x, at.z, 0.75) ? 1 : 0; p.spot.x += (Math.sin(p.heading) - side * Math.cos(p.heading)) * 3.4 * dt; p.spot.z += Math.cos(p.heading) * 3.4 * dt; } if (p.spot.z > 2.7) { this.running = false; p.speed = 0; p.doing = null; this.show(false); fx.all([{ name: 'wood', gain: 0.7, rate: 0.7 }, { name: 'thud', gain: 0.5 }]); } }
    }
    if (p.doing === 'hammer' && !this.told && (this.beat = (this.beat ?? 0) - dt) <= 0) { this.beat = 0.6; p.strike = people.time; this.blow = 0.16; }
    if (this.blow > 0 && (this.blow -= dt) <= 0) { fx.all([{ name: 'wood', gain: 0.6, rate: 0.75 }, { name: 'metal', gain: 0.12, rate: 1.6 }]); this.shake = 0.8; }
    m.closet.rotation.z = 0.006 * s; if (this.fitting > 0) { this.fitting = Math.max(0, this.fitting - 2.4 * dt); m.flap.rotation.y = 1.25 * this.fitting; }
    const g = this.host.play.game; if (this.host.play.kind === 'tap' && g) this.u = Math.max(this.u, g.u); const x = CLOSET.x + CLOSET.far * this.u; m.closet.position.x += (x - m.closet.position.x) * (1 - Math.exp(-8 * dt)); m.solid.x = m.closet.position.x;
    m.marks.forEach((o, i) => { o.visible = i < this.clawed; if (o.visible) o.scale.y = Math.min(1, o.scale.y + 2.2 * dt); });
    this.dark = Math.max(0, this.dark - dt); this.light(this.dark > 0 ? (Math.sin(this.t * 31) + Math.sin(this.t * 47) > 0.2 ? 0.95 : 0.35) : 1);
    if (this.host.tale && this.step === 2) this.look(CLOSET.x, CLOSET.z, dt); else if (this.dark > 0 && this.step < 2) this.look(CLOSET.x, CLOSET.z, dt);
    this.resort.people.inside(dt);
  }
  /** The camera comes round to it, no nearer than it was. */
  look(x, z, dt) { const { resort } = this, w = resort.walker, to = Math.atan2(x - w.position.x, z + TERRACE.z - w.position.z), d = (a) => Math.atan2(Math.sin(to - a), Math.cos(to - a)); w.heading += d(w.heading) * (1 - Math.exp(-6 * dt)); resort.yaw += Math.atan2(Math.sin(to + 0.8 - resort.yaw), Math.cos(to + 0.8 - resort.yaw)) * (1 - Math.exp(-3 * dt)); resort.dragged = 1; }

  get steps() { return [{ text: 'Go up to room 12 in the hotel', done: this.step > 0 }, ...(this.step > 0 ? [{ text: 'Find out what the banging is', done: this.step > 1 }] : []), ...(this.step > 1 ? [{ text: 'Look behind the wardrobe', done: this.step > 2 }] : [])]; }
  point() { return this.room ? null : ['Hotel', this.hotel]; }
}
