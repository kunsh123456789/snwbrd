import * as THREE from 'three';
import { TERRACE } from './runs.js';
import { land } from './land.js';
import { bidding, BIDS, BIDDERS } from '../story/errands.js';

const HIM = { x: -8, z: 41 }, FACE = -2.25;              // where he is put up for sale, and which way he looks
const FAR = 4.4, HERS = { far: 1.95, turn: -0.86 }, CASK = { far: 1.7, turn: 0.66 }; // m from him: the bidders, Lily, and the barrel the money goes on
const at = (far, turn, h = FACE) => ({ x: HIM.x + Math.sin(h + turn) * far, z: HIM.z + Math.cos(h + turn) * far });
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

/** The Auction: seen with his own eyes, standing beside her. Five people, and the bids go down. */
export class Auction {
  constructor(host) { Object.assign(this, { host, step: 0, t: 0, on: false, watch: null, spin: 0, coins: [] }); }
  get flirt() { return this.host.one('teal'); }
  begin() {
    BIDDERS.forEach((id, i) => { const p = this.host.one(id), q = at(FAR + (i % 2) * 0.35, (i - 2) * 0.3); Object.assign(p, { x: q.x, z: q.z, look: { ...HIM }, heading: Math.atan2(HIM.x - q.x, HIM.z - q.z) }); });
    const g = this.stage = new THREE.Group(), mat = (color, more) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...more }), c = at(CASK.far, CASK.turn), y = land(c.x, c.z), add = (geo, m, h) => { const o = new THREE.Mesh(geo, m); o.position.set(c.x, y + h, c.z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    add(new THREE.LatheGeometry([[0, 0], [0.24, 0], [0.3, 0.4], [0.24, 0.8], [0, 0.8]].map(([a, b]) => new THREE.Vector2(a, b)), 22), mat('#7a4a2c'), -0.02); for (const h of [0.14, 0.66]) add(new THREE.TorusGeometry(0.272, 0.014, 8, 28).rotateX(Math.PI / 2), mat('#3b3f46', { metalness: 0.6, roughness: 0.4 }), h);
    this.top = new THREE.Vector3(c.x, y + 0.79, c.z); this.host.resort.people.group.add(g);
  }
  stop() { this.close(); this.stage?.removeFromParent(); this.stage = null; for (const id of BIDDERS) { const p = this.host.one(id); if (p) Object.assign(p, { bid: null, doing: null }); } }
  /** The camera is him again behind her. */
  close() { if (!this.on) return; this.on = false; const { his } = this.host.resort; his.stop(); this.host.resort.yaw = his.yaw; this.host.resort.pitch = 0.16; }
  get staged() { return this.on; }

  offer(x, z) { return !this.step && !this.on && Math.hypot(x - HIM.x, z - HIM.z) < 3.4 ? { id: 'task', text: 'Start the auction', go: () => this.open() } : null; }
  open() {
    this.host.resort.ui.fade(() => {
      if (this.host.plan !== this || this.on) return; const { resort } = this.host, w = resort.walker, q = at(HERS.far, HERS.turn), his = resort.his; w.velocity.set(0, 0, 0); w.place(q.x, TERRACE.y + land(q.x, q.z), q.z + TERRACE.z, FACE + 0.5);
      Object.assign(his, { on: true, mix: 1, low: 0, x: HIM.x, z: HIM.z + TERRACE.z, yaw: FACE, pitch: -0.04 }); this.on = true; this.watch = null; this.dropCoins(); for (const id of BIDDERS) this.host.one(id).bid = null;
      this.soon = 0.5;
    });
  }
  dropCoins() { for (const c of this.coins) c.o.removeFromParent(); this.coins = []; }

  act(n) {
    if (!this.on) return; const { fx, people, resort } = this.host, one = (i) => this.host.one(BIDDERS[i]), w = resort.walker, bids = /^bid(\d)$/.exec(n);
    if (bids) { const i = +bids[1], p = one(BIDS[i].by); p.bid = BIDS[i].coins; this.watch = p; fx.all([{ name: 'whoosh', gain: 0.2, rate: 1.3 }, { name: 'voice', gain: 0.08, hz: 210 - 22 * i, delay: 0.2 }, { name: 'voice', gain: 0.07, hz: 180 - 22 * i, delay: 0.34 }]); }
    if (n === 'stand') { this.tall = 1; fx.play({ name: 'cloth', gain: 0.4 }); } if (n === 'smile') fx.play({ name: 'metal', gain: 0.12, rate: 2.6 }); if (n === 'turn') { this.spin = 1; fx.play({ name: 'snow', gain: 0.4 }); }
    if (n === 'lower') { for (const id of BIDDERS) this.host.one(id).bid = null; const p = one([3, 1, 2, 0][this.n = ((this.n ?? -1) + 1) % 4]); p.sign = { what: 'laugh', until: people.time + 1.5 }; fx.all([0, 0.14, 0.28, 0.42].map((delay, i) => ({ name: 'voice', gain: 0.07, hz: 185 - 9 * i, delay }))); }
    if (n === 'nobody') { this.watch = null; for (const id of BIDDERS) if (id !== 'teal') this.host.one(id).sign = { what: 'no', until: people.time + 1.8 }; fx.all([0, 0.16, 0.5, 0.68].map((delay, i) => ({ name: 'voice', gain: 0.06, hz: [185, 140, 165, 125][i], delay }))); }
    if (n === 'himself') { const p = this.flirt; this.watch = p; p.doing = 'beg'; this.home = { x: p.x, z: p.z }; this.goes = at(2.7, 0.12); fx.all([0, 0.1, 0.2].map((delay, i) => ({ name: 'voice', gain: 0.09, hz: 230 + 30 * i, delay }))); }
    if (n === 'refuse') { w.mood = 'eyeroll'; this.host.cross = 2; this.goes = this.home; this.flirt.doing = null; fx.play({ name: 'voice', gain: 0.07, hz: 330 }); }
    if (n === 'coins') { this.watch = this.top; const h = new THREE.Vector3(w.position.x, w.position.y - TERRACE.y + 1.12, w.position.z - TERRACE.z), gold = new THREE.MeshStandardMaterial({ color: '#ffcf4a', metalness: 0.75, roughness: 0.25, emissive: '#5a3a00' }); for (let i = 0; i < 2; i++) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.01, 22), gold); o.visible = false; o.castShadow = true; this.stage.add(o); this.coins.push({ o, t: -0.15 - 0.55 * i, from: h, to: this.top.clone().add(new THREE.Vector3(0.05 - 0.1 * i, 0.006, 0.03)) }); } }
    if (n === 'hers') this.watch = 'her';
  }
  update(dt, on) {
    if (!this.stage) return; if (this.on && this.soon > 0) { if (on && (this.soon -= dt) <= 0) this.host.tell(bidding(), null, () => { this.step = 1; this.close(); this.host.finish(); }); } else if (this.on && !this.host.tale) this.close(); // broken off
    for (const c of this.coins) { const was = c.t; c.t = Math.min(1, c.t + dt / 0.7); c.o.visible = c.t > 0; if (c.t <= 0) continue; c.o.position.lerpVectors(c.from, c.to, c.t); c.o.position.y += 2.4 * c.t * (1 - c.t); c.o.rotation.set(c.t < 1 ? c.t * 19 : 0, 0, 0); if (was < 1 && c.t >= 1) this.host.fx.all([{ name: 'metal', gain: 0.35, rate: 2.2 }, { name: 'wood', gain: 0.25, rate: 1.6 }]); }
    const p = this.flirt; if (this.goes && p) { const dx = this.goes.x - p.x, dz = this.goes.z - p.z, d = Math.hypot(dx, dz), s = Math.min(d, 1.7 * dt); if (d > 0.03) { p.x += dx / d * s; p.z += dz / d * s; } else this.goes = null; }
    if (!this.on) return; const { resort } = this.host, { his, walker: w } = resort, k = 1 - Math.exp(-3 * dt), look = (x, z) => Math.atan2(x - HIM.x, z - HIM.z);
    const to = this.watch === 'her' ? look(w.position.x, w.position.z - TERRACE.z) : this.watch ? look(this.watch.x, this.watch.z) : FACE;
    if (this.spin > 0) { const was = this.spin; this.spin = Math.max(0, this.spin - dt / 1.9); const e = (u) => u * u * (3 - 2 * u); his.yaw += 2 * Math.PI * (e(was) - e(this.spin)); } else his.yaw += turnTo(his.yaw, to) * k;
    his.pitch += ((this.watch === this.top ? -0.32 : this.watch === 'her' ? 0.0 : this.host.tale?.asking ? -0.2 : -0.05) - his.pitch) * k; if (this.tall > 0) this.tall = Math.max(0, this.tall - dt / 1.6); his.low = -0.12 * Math.sin(Math.PI * (this.tall ?? 0)); // up on his toes
    const face = this.watch === 'her' || this.spin > 0 ? Math.atan2(HIM.x - w.position.x, HIM.z + TERRACE.z - w.position.z) : FACE + 0.4; w.heading += turnTo(w.heading, face) * k;
  }
  get steps() { return [{ text: 'Take him to the square', done: this.step > 0 || this.on }, ...(this.on || this.step ? [{ text: 'Sell him for a day', done: this.step > 0 }] : [])]; }
  point() { return ['Auction', this.step ? at(FAR, 0) : HIM]; }
}
