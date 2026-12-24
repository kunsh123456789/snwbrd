import { ERRANDS, NAMES, SPEECH, Parcel } from '../story/errands.js';
import { Telling } from '../story/Telling.js';
import { ChoiceBox } from '../story/ChoiceBox.js';
import { PlayBox } from '../story/PlayBox.js';
import { YellBox } from '../story/YellBox.js';
import { TERRACE } from './runs.js';
import { land } from './land.js';
import { YesMommy } from './errands-yes.js';
import { Room12 } from './errands-room.js';
import { LosersBet } from './errands-bet.js';
import { Auction } from './errands-auction.js';
import { Garage } from './errands-garage.js';
import { STAGES } from '../story/backroad.js';
import { CHILDREN } from './people/lines.js';

const PLANS = { yes: YesMommy, room12: Room12, bet: LosersBet, auction: Auction, garage: Garage };          // those that are more than going to people
const REACH = 2.5, OVER = 3.6;                          // m from somebody to have to do with them; s the finished list stays up
/** One side mission out in the village at a time: whom to go to, what he carries there, and what is said. The words are in story/errands.js. */
export class Errands {
  /** `ride(x, z)`: puts her on her board there, looking down the valley. `shout(text, glad)`: big, over everything. */
  constructor({ resort, carry, chatter, fx, look, onDone, ride, shout }) {
    Object.assign(this, { resort, carry, chatter, fx, look, onDone, ride, shout }); this.now = this.tale = this.parcel = null; this.over = 0; this.left = 0;
    this.choices = new ChoiceBox((i) => { fx.play({ name: 'click', gain: 0.4 }); this.tale?.pick(i); }); this.yell = new YellBox(); this.yell.root.classList.add('high');
    this.play = new PlayBox({ word() {}, wet() {}, glance() {}, tick: (kind, hit) => { if (this.plan) this.plan.tick?.(kind, hit); else if (hit) { const n = this.play.game.beats.findLastIndex((b) => b.hit); this.yell.show(SPEECH[n], 0); this.fx.play({ name: 'voice', gain: 0.07, hz: 150 + 14 * n }); this.fx.play({ name: 'voice', gain: 0.06, hz: 135, delay: 0.12 }); } else this.fx.play({ name: 'voice', gain: 0.05, hz: 95 }); } });
  }
  get on() { return !!this.now; }
  get talking() { return !!this.tale; }
  /** It goes on in a building too. */
  get inside() { return !!this.plan?.inside; }
  /** She is kept where she is, on her board, until a race starts. */
  get held() { return !!this.plan?.held; }
  /** He stands somewhere himself: the camera is his eyes meanwhile. */
  get staged() { return !!this.plan?.staged; }
  /** No music, and which sky there is while it lasts. */
  get hushed() { return !!this.plan?.hushed; }
  get sky() { return this.plan?.sky ?? null; }
  /** His hands are to be seen in a room too. */
  get shows() { return !!this.plan?.shows; }
  get people() { return this.resort.people.stroll; }
  one(id) { return this.people.people.find((p) => p.who.id === id); }

  begin(id) {
    this.stop(); const m = this.now = [...ERRANDS, ...STAGES].find((e) => e.id === id); this.step = 0; this.met = new Set(); this.again = this.peeked = false; this.over = 0;
    for (const [who, where] of Object.entries(m.posts)) this.post(this.one(who), where);
    for (const c of CHILDREN) { const p = this.one(c); if (p.who.towed) this.post(this.one(p.who.towed), 'pool'); else { p.away = true; this.post(p, 'pool'); } } // well out of it
    if (m.start === 'post') { const p = this.one('post'), w = this.resort.walker, x = p.x, z = p.z + 5; w.place(x, TERRACE.y + land(x, z), z + TERRACE.z, Math.PI); this.resort.follow(1, true); }
    this.carry.clear(); if (id === 'lost') this.carry.bring('things'); if (id === 'introduce') this.carry.bring('paper'); this.plan = PLANS[id] ? new PLANS[id](this) : null; this.plan?.begin();
  }
  post(p, where) { if (!p) return; const s = this.people.stand(where); Object.assign(p, { posted: true, sit: null, seat: null, low: 0, x: s.x, z: s.z, way: [], goal: null, chat: null, come: null, close: null, look: s.look, next: Infinity, vx: 0, vz: 0, speed: 0 }); }
  free() { for (const p of this.people.people) if (p.posted) { p.posted = p.away = false; p.next = 0; p.wait = 1 + 5 * Math.random(); } }
  /** Broken off, or over. */
  stop() {
    if (!this.now) return; this.quit(); this.plan?.stop(); this.plan = null; this.free(); this.carry.clear(); this.yell.hide(); this.now = this.parcel = null;
  }
  quit() { if (!this.tale) return; const t = this.tale; this.tale = null; t.stop(); this.play.stop(); this.choices.show(null); this.chatter.hold = false; this.resort.people.talk.keep(null); this.with = null; if (this.locked) this.look.lock(); this.locked = false; }

  get at() { return this.now?.steps[this.step] ?? null; }
  /** Who is still to be seen, the nearest first. */
  waiting(x, z) { const s = this.at; return !s || this.over ? [] : s.who.filter((w) => !this.met.has(w)).map((w) => this.one(w)).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)); }
  /** What can be done here, in the village's axes, or null. */
  offer(x, z) {
    if (!this.now || this.tale || this.over) return null; if (this.plan) return this.plan.offer(x, z); if (this.resort.room) return null; const p = this.waiting(x, z)[0];
    if (p && Math.hypot(p.x - x, p.z - z) < REACH) return { id: 'task', text: this.at.offer, go: () => this.meet(p) };
    return this.at?.parcel && !this.peeked && this.resort.walker.still > 0.5 ? { id: 'task', text: 'Peek in the parcel', go: () => this.tell(this.now.peek, null, () => { this.peeked = true; }) } : null;
  }
  finish() { this.over = OVER; this.onDone(this.now.id); }
  meet(p) {
    const m = this.now, id = p.who.id;
    this.tell(m.meet[id] ?? m.meet.any, p, () => {
      this.met.add(id); if (id === 'post') { this.parcel = new Parcel(); this.met.delete(id); this.peeked = false; } if (this.waiting(p.x, p.z).length && m.steps[this.step].who.length > 1) return;
      this.step++; if (this.step >= m.steps.length) { this.parcel = null; this.finish(); }
    });
  }
  tell(steps, p, then) {
    const { chatter, resort } = this; chatter.hush(); this.with = p; resort.people.talk.keep(p);
    const free = (yes) => { if (yes) { this.locked ||= this.look.locked; this.look.free(); } };
    const host = {
      get line() { return chatter.line ?? p?.saying ?? null; },
      say: ([text, face], who) => { text = text.replace(/\*/g, ''); if (who) p.saying = { text, shown: 0, left: 2.4 + text.length * 0.04 }; else chatter.say(text, face); },
      eye() {}, act: (n) => this.act(n, p), laugh: () => this.laugh(),
      ask: (o) => { chatter.hold = !!o; if (!o) chatter.hush(); free(!!o); this.choices.show(o); },
      game: (spec, done) => { if (spec) { free(true); this.play.start(spec, done); } else this.play.stop(); },
    };
    this.tale = { stop() {}, update() {}, pick() {} }; const t = new Telling({ play: steps }, host, () => { this.quit(); then(); }); if (t.on) this.tale = t;
  }
  act(n, p) {
    this.plan?.act(n, p);
    const { carry, fx } = this; carry.do(n); const cloth = (gain = 0.4) => fx.play({ name: 'cloth', gain });
    if (n === 'take') { carry.bring('parcel'); this.parcel = new Parcel(); fx.play({ name: 'paper', gain: 0.6 }); } if (n === 'open' || n === 'shut') { fx.play({ name: 'paper', gain: 0.6, rate: n === 'open' ? 0.9 : 1.2 }); if (n === 'open' && this.parcel) this.parcel.buzz = 0.8; }
    if (n === 'give') { cloth(); if (p) this.humming = this.now.id === 'special' ? p : null; this.parcel = null; } if (['cuff', 'crop', 'shorts', 'all'].includes(n)) { cloth(); if (n !== 'shorts') fx.play({ name: 'metal', gain: 0.12, rate: 1.9 }); }
    if (n === 'deny') { p.sign = { what: 'no', until: this.people.time + 1.6 }; fx.all([0, 0.18].map((delay) => ({ name: 'voice', gain: 0.06, hz: 190 - 300 * delay, delay }))); }
    if (n === 'nod') p.sign = { what: 'yes', until: this.people.time + 1.2 };
    if (n === 'chuckle') { p.sign = { what: 'laugh', until: this.people.time + 1.6 }; fx.all([0, 0.14, 0.28, 0.42, 0.6].map((delay, i) => ({ name: 'voice', gain: 0.08, hz: 175 - 9 * i, delay }))); }
    if (n === 'flee' || n === 'gone') { p.posted = false; p.next = 0; p.hold = false; p.haste = this.people.time + 9; this.people.leave(p); }
    if (n === 'glare') { this.resort.walker.mood = 'angry'; this.cross = 1.3; } if (n === 'read') fx.play({ name: 'paper', gain: 0.5 });
  }
  laugh() { [420, 455, 400, 365].forEach((hz, i) => this.fx.play({ name: 'voice', gain: 0.07, hz, delay: 0.09 + 0.13 * i })); this.resort.walker.mood = 'happy'; this.cross = 1.6; }
  /** Quicker: first the rest of the sentence, then the next. */
  hurry() { if (!this.tale || this.tale.asking) return; for (const l of [this.chatter.line, this.with?.saying]) if (l) { if (l.shown < l.text.length) l.shown = l.text.length; else l.left = 0; } }

  /** Something ran into the parcel, or it into something. */
  knock(hard) { if (!this.tale) this.parcel?.knock(hard); }
  /** `at`: where Lily is, in the world. `v`: how fast, if she is on her board. `on`: all this can go on now. */
  update(dt, at, v, on) {
    this.her = at; this.yell.update(dt); if (this.cross > 0 && (this.cross -= dt) <= 0) this.resort.walker.mood = null;
    if (!this.now) return; if (this.tale && (!on || (this.with && this.resort.people.talk.now?.p !== this.with))) this.quit();
    const { talk } = this.resort.people; talk.gap = Math.max(talk.gap, 3); talk.pause = Math.max(talk.pause, 10); // nobody else starts anything
    if (this.resort.room) { this.people.time += dt; talk.update(dt, null); } // in a room nothing else of the village goes on
    if (this.over) { if ((this.over -= dt) <= 0) this.stop(); } this.tale?.update(dt); if (this.tale) this.play.update(dt); this.plan?.update(dt, on);
    const q = this.parcel; if (q && !this.tale) q.update(dt, v); this.carry.buzz = q?.buzz ?? 0;
    const h = this.humming, far = h ? Math.hypot(h.x - at.x, h.z + TERRACE.z - at.z) : 0; if (h && far > 25) this.humming = null; const loud = q ? q.buzz : h ? 0.35 * Math.max(0, 1 - far / 20) : 0;
    if (loud && (this.left -= dt) <= 0) { this.left = 0.36; this.fx.play({ name: 'buzz', gain: 0.02 + 0.12 * loud, rate: 0.9 + 0.5 * loud }); }
    if (q?.broken) { this.parcel = null; this.carry.do('drop'); this.fx.all([{ name: 'cloth', gain: 0.4 }, { name: 'crack', gain: 0.5, delay: 0.3 }]); this.step = 0; this.again = true; const p = this.one('post'); if (p) p.cross = this.people.time + 4; this.chatter.say('You broke Grandma\'s toy, piggy. You tell her.', 'eyeroll'); }
  }
  /** For the list under the map, and the way there. */
  get list() {
    const m = this.now; if (!m) return null; const w = this.resort.active ? this.resort.walker.position : this.place ?? this.resort.walker.position, own = this.plan, to = !own ? null : this.over ? null : own.point(w.x, w.z - TERRACE.z), p = own ? to?.[1] : this.waiting(w.x, w.z - TERRACE.z)[0];
    const steps = own ? own.steps : m.steps.slice(0, this.step + 1).map((s, i) => ({ text: (i === 0 && this.again && s.again) || s.text + (s.who.length > 1 ? `\u00a0(${s.who.filter((n) => this.met.has(n)).length}\u00a0of\u00a0${s.who.length})` : ''), done: i < this.step }));
    return { id: m.id, name: m.name, steps, next: this.over ? null : { to: 'someone', text: steps.at(-1).text }, point: p && { name: to?.[0] ?? NAMES[p.who.id], at: { x: p.x, y: TERRACE.y + land(p.x, p.z), z: p.z + TERRACE.z } }, over: !!this.over, note: this.over || this.staged ? '' : 'Go back to the lab to stop', bar: this.parcel ? { text: 'Parcel', u: this.parcel.whole } : null, jobs: [] };
  }
}
