import * as THREE from 'three';
import { TERRACE } from './runs.js';
import { land } from './land.js';
import { skis } from './people/People.js';
import { ORDERS, begging } from '../story/errands.js';

const REACH = 2.5, HEEL = 6;                            // m: to have to do with somebody, and how near he has to be to be loaded
const LAG = 0.45, HOP = 0.55, G = 9.8;                  // s after her he jumps, s he is off the ground
const COLOURS = ['#c23a3a', '#2c6fc4', '#e9c04a'];
/** Yes, Mommy: the flirt gets three orders, in whatever order she likes. */
export class YesMommy {
  constructor(host) { Object.assign(this, { host, left: Object.keys(ORDERS), now: null, n: 0, met: new Set(), hops: [], wait: 0, props: [] }); }
  get him() { return this.host.one('teal'); }
  begin() {
    const { group } = this.host.resort.people; this.owners = ORDERS.skis.who.map((id, i) => { const p = this.host.one(id), s = skis(COLOURS[i]), a = p.heading; s.rotation.set(0, 0.6 + i, 1.45); s.position.set(p.x + Math.cos(a) * 0.62, land(p.x, p.z) + 0.72, p.z - Math.sin(a) * 0.62); s.visible = false; group.add(s); this.props.push(s); return p; });
    this.him.skis = COLOURS;
  }
  stop() { for (const s of this.props) s.removeFromParent(); const p = this.him; if (p) Object.assign(p, { follow: null, load: 0, up: 0, flat: 0, doing: null }); for (const o of this.owners ?? []) o.doing = null; }

  offer(x, z) {
    const p = this.him, near = (o) => Math.hypot(o.x - x, o.z - z), task = (text, go) => ({ id: 'task', text, go });
    if (!this.now) return !this.wait && near(p) < REACH ? task('Talk to the flirt', () => this.ask()) : null;
    if (this.now !== 'skis') return null; const o = this.owners.filter((q) => !this.met.has(q)).sort((a, b) => near(a) - near(b))[0]; if (!o || near(o) > REACH) return null;
    return (p.follow?.far ?? 0) > HEEL ? { id: 'task', text: null, note: 'Wait for the flirt' } : task('Take the skis', () => this.host.tell([{ do: 'nod', rest: 0.8 }, { do: 'load', rest: 1.1 }], o, () => { this.met.add(o); if (this.met.size === this.owners.length) this.done(1.4); }));
  }
  ask() { const p = this.him; this.host.tell(begging(this.left), p, () => { if (this.now === 'bark') this.done(0); else if (this.now) { p.posted = false; p.follow = { t: 0 }; } }); }
  /** One order carried out. */
  done(wait) { this.wait = Math.max(0.01, wait); }
  act(n, p) {
    const him = this.him, { fx } = this.host;
    if (n === 'beg') { him.doing = 'beg'; } if (n in ORDERS) { this.now = n; this.n = 0; him.doing = n === 'bark' ? 'bark' : null; if (n === 'skis') this.props.forEach((s) => { s.visible = true; }); }
    if (n === 'load') { const i = this.owners.indexOf(p); this.props[i].visible = false; him.skis = [...(him.load ? him.skis.slice(0, him.load) : []), COLOURS[i]]; him.load = (him.load ?? 0) + 1; fx.all([{ name: 'wood', gain: 0.5 }, { name: 'clip', gain: 0.35, delay: 0.08 }, { name: 'cloth', gain: 0.3, delay: 0.05 }]); }
    if (n === 'joy') { him.doing = 'yikes'; this.glad = 2.4; }
  }
  tick(kind, hit) { this.him.barked = this.host.people.time; this.host.fx.play(hit ? { name: 'bark', gain: 0.16, rate: 0.95 + 0.15 * Math.random() } : { name: 'bark', gain: 0.07, rate: 0.6 }); }
  update(dt, on) {
    const p = this.him, w = this.host.resort.walker;
    if (this.glad > 0) { this.glad -= dt; p.up = this.glad > 0 ? 0.32 * Math.abs(Math.sin(this.glad * 7.5)) : 0; if (this.glad <= 0) p.doing = null; }
    if (this.now === 'teach' && on && !this.host.tale) {
      const up = !!w.air; if (up && !this.was && this.hops.length + this.n < ORDERS.teach.need && Math.hypot(p.x - w.position.x, p.z + TERRACE.z - w.position.z) < 14) this.hops.push({ t: -LAG }); this.was = up;
      const h = this.hops[0]; if (h && p.speed < 6) {
        h.t += dt; const last = this.n === ORDERS.teach.need - 1; p.follow = null; p.posted = true; if (h.t > 0) { p.doing = 'yikes'; p.up = Math.max(0, G / 2 * h.t * (HOP - h.t)); } // the way she did it, more or less
        if (h.t > HOP) { if (!h.down) { h.down = true; this.host.fx.all(last ? [{ name: 'land', gain: 0.6, rate: 0.7 }, { name: 'thud', gain: 0.6 }] : [{ name: 'land', gain: 0.4 }]); if (last) p.doing = null; } p.up = 0; p.flat = last ? THREE.MathUtils.smoothstep(h.t, HOP, HOP + 0.22) * (1 - THREE.MathUtils.smoothstep(h.t, HOP + 1.8, HOP + 2.4)) : 0; }
        if (h.t > HOP + (last ? 2.5 : 0.25)) { this.hops.shift(); this.n++; p.doing = null; p.flat = 0; if (last) this.done(0.3); else if (!this.hops.length) { p.posted = false; p.follow = { t: 0 }; } }
      }
    }
    if (this.wait && (this.wait -= dt) <= 0) {
      this.wait = 0; this.left = this.left.filter((o) => o !== this.now); this.now = null; this.hops = []; p.follow = null; p.load = 0; p.posted = true; p.way = []; p.look = null; p.doing = null; p.vx = p.vz = 0; for (const s of this.props) s.visible = false;
      if (!this.left.length) this.host.tell([{ do: 'joy', rest: 0.8 }, { laugh: true, rest: 1.9 }], Math.hypot(p.x - w.position.x, p.z + TERRACE.z - w.position.z) < 9 ? p : null, () => this.host.finish());
    }
  }
  get steps() {
    const of = (n, all) => `\u00a0(${n}\u00a0of\u00a0${all})`, done = 3 - this.left.length, out = [{ text: done ? `Give the flirt another order${of(done, 3)}` : 'See what the flirt wants', done: !!this.now || !this.left.length }];
    if (this.now === 'teach') out.push({ text: `${ORDERS.teach.text}${of(this.n, ORDERS.teach.need)}`, done: this.n >= ORDERS.teach.need }); if (this.now === 'skis') out.push({ text: `${ORDERS.skis.text}${of(this.met.size, 3)}`, done: this.met.size >= 3 }); return out;
  }
  point(x, z) {
    if (this.now === 'skis') { const o = this.owners.filter((q) => !this.met.has(q)).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; return o ? ['Skis', o] : null; }
    return this.now ? null : ['Flirt', this.him];
  }
}
