import * as THREE from 'three';
import { TERRACE } from './runs.js';
import { land } from './land.js';
import { GARAGE as WORDS } from '../story/backroad.js';
import { Hands, GRIPS, facing } from '../story/Hands.js';
import { oldBoard, oldHelmet } from '../story/old.js';
import { GARAGE, DOOR } from './garage.js';
import { AT } from './rooms/garage.js';
import { reach, turn } from './people/reach.js';

const { smoothstep: ease, lerp } = THREE.MathUtils, V = (x, y, z) => new THREE.Vector3(x, y, z), turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), UP = V(0, 1, 0);
/** Outside, before and after: where he stands and she does, and which way she goes for the snowmobile. */
const OUT = { him: { x: -99.7, z: 56.9 }, her: { x: -100.9, z: 54.5 } }, ROAD = { him: { x: -100.5, z: 56.3 }, her: { x: -98.7, z: 54.2 }, corner: [{ x: -95.9, z: 53.6 }, { x: -95.7, z: 46.5 }], old: { x: -101.25, z: 51.55 }, board: { x: -102.62, z: 52.32 } };
const { chair } = AT, before = (d, side = 0) => ({ x: chair.x + Math.sin(chair.heading) * d + Math.cos(chair.heading) * side, z: chair.z + Math.cos(chair.heading) * d - Math.sin(chair.heading) * side });
/** In there: where he stands for each thing, and where she is then. `low`: he bends down for it. */
const SPOTS = {
  in: { him: { x: 0.5, z: 2.75 }, her: { x: -0.35, z: 0.75 }, look: null },
  cuff: { him: { x: 2.5, z: 0.35 }, her: { x: 1.3, z: 1.75 }, look: { x: 3.3, y: 0.85, z: 0.1 } },
  crop: { him: { x: -2.35, z: 1.55 }, her: { x: -1.05, z: 2.75 }, look: { x: -3.3, y: 0.7, z: 1.3 } },
  helmet: { him: { x: 2.45, z: -1.0 }, her: { x: 1.15, z: 0.1 }, look: { x: 3.45, y: 0.35, z: -1.25 }, low: 0.45 },
  sheet: { him: before(1.3), her: before(1.75, 1.25), look: { x: chair.x, y: 0.85, z: chair.z } },
};
const HUM = [262, 294, 330, 294, 262, 247, 262, 220], FINDS = Object.entries(WORDS.finds);
/** The garage: what is in it, who is, and what she says while Lily is not listening. All of it through his eyes. */
export class Garage {
  constructor(host) { Object.assign(this, { host, step: 0, t: 0, on: false, place: null, left: new Set(Object.keys(WORDS.finds)), held: null, grip: 0, hum: 0, rock: 0, cough: 0, lift: -1, pull: -1, jolt: 0, low: 0, hold: 0 }); }
  get resort() { return this.host.resort; }
  get old() { return this.host.one('oldwoman'); }
  get view() { return this.resort.people.views?.find((o) => o.p === this.old); }
  get room() { return this.resort.rooms.made.GARAGE; }
  get staged() { return this.on; }
  get inside() { return true; }
  /** Nothing plays out here. */
  get hushed() { return true; }
  get sky() { return 'dusk'; }
  /** What he has in his hand is to be seen in there too. */
  get shows() { return this.on && this.place === 'in'; }

  begin() {
    const { resort } = this; this.resort.rooms.room('GARAGE').again(); this.hands = new Hands(); this.helmet = oldHelmet(); this.helmet.visible = false; this.helmet.scale.setScalar(0.96); this.keys = keys(); this.keys.visible = false;
    this.board = oldBoard(); this.board.rotation.order = 'YXZ'; this.board.visible = false; this.arm = null; const plan = this, w = resort.walker; this.w0 = w.over ?? null;
    w.over = { undo() { this.kept?.forEach(([b, q]) => b.quaternion.copy(q)); this.kept = null; }, pose() { this.kept = plan.herArm(); } };
    this.host.chatter.hush(); resort.ui.fade(() => { if (this.host.plan === this) { this.host.chatter.hush(); this.stage('out', OUT); this.soon = [0.7, WORDS.outside, () => this.go()]; } });
  }
  stop() {
    const { resort } = this, w = resort.walker, { his } = resort; w.over?.undo(); w.over = this.w0; w.mood = null; w.group.visible = true; for (const o of [this.hands.group, this.helmet, this.keys, this.board]) o.removeFromParent(); this.hide(); resort.cut = null; resort.gfx.scene.add(this.host.carry.group);
    if (this.on) { this.on = false; his.stop(); his.low = 0; his.mix = 0; if (resort.room) { resort.goOut(); this.toFront(); } resort.yaw = his.yaw; resort.pitch = 0.16; }
  }
  toFront() { const w = this.resort.walker, { x, z } = DOOR; w.place(x, TERRACE.y + land(x, z), z + TERRACE.z, 0); this.resort.yaw = 0; this.resort.follow(1, true); }
  hide() { const v = this.view; if (!v) return; v.g.visible = false; this.resort.people.group.add(v.g); Object.assign(this.old, { spot: { x: 0, z: 0 }, saying: null, sign: null, low: 0, flat: 0, doing: null, talking: false }); }

  /** He is put somewhere, and she before him. */
  stage(place, { him, her }) {
    const { resort } = this, w = resort.walker, { his } = resort, y = place === 'in' ? 0 : land(her.x, her.z); this.place = place; const face = Math.atan2(him.x - her.x, him.z - her.z); w.velocity.set(0, 0, 0); w.place(her.x, TERRACE.y + y, her.z + TERRACE.z, face);
    Object.assign(his, { on: true, mix: 1, low: 0, drop: 0, x: him.x, z: him.z + TERRACE.z, yaw: face + Math.PI, pitch: -0.04 }); this.on = true; this.watch = null; this.goal = { ...him }; this.stand = { ...her }; this.path = []; this.low = 0; (place === 'in' ? resort.rooms.scene : resort.scene).add(this.hands.group, this.helmet, this.keys, this.board); (place === 'in' ? resort.rooms.scene : resort.gfx.scene).add(this.host.carry.group); this.hands.group.visible = false;
  }
  /** Through the door. */
  go() {
    this.resort.ui.fade(() => {
      if (this.host.plan !== this) return; const { resort } = this; resort.goIn({ x: DOOR.x, z: DOOR.z, rot: 0, id: 'GARAGE' }, { start: [SPOTS.in.her.x, SPOTS.in.her.z] }); resort.out.at.set(0, -999, 0); this.stage('in', SPOTS.in); this.step = 1;
      const p = this.old; resort.people.bring(p, resort.rooms.root, { x: chair.x, z: chair.z, heading: chair.heading }); Object.assign(p, { low: 1, high: 0.47 }); this.view.g.visible = false; this.soon = [0.6, WORDS.first, () => this.look()];
    });
  }
  /** Where he looks next. */
  look() {
    const left = FINDS.filter(([id]) => this.left.has(id)); if (!left.length) return this.under();
    this.watch = null; this.host.tell([{ ask: left.map(([id, f]) => ({ text: f.look, act: true, then: [{ do: `to:${id}`, rest: 1.5 }, ...f.then] })) }], null, () => this.look());
  }
  under() { this.to(SPOTS.sheet); this.host.tell([{ rest: 1.4 }, ...WORDS.sheet, ...(this.host.marked?.() ? WORDS.mark : []), ...WORDS.truth], this.old, () => this.back()); }
  back() { this.resort.ui.fade(() => { if (this.host.plan !== this) return; const { resort } = this; this.hide(); resort.goOut(); this.stage('out', ROAD); this.grip = 0; this.step = 3; resort.walker.group.visible = true; this.helmet.visible = false; this.soon = [0.6, WORDS.road, () => this.host.finish()]; }); }
  to({ him, her, look, low = 0 }) { this.goal = { ...him }; this.walk(her); this.watch = look; this.low = low; }
  walk(...path) { this.path = path.map((p) => ({ ...p })); this.next(); }
  next() { const p = this.path.shift(); if (!p) return; this.stand = p; this.resort.cut = { x: p.x, z: p.z + TERRACE.z, t: 0, for: 5 }; }

  offer() { return null; }
  act(n) {
    const { fx, carry } = this.host, w = this.resort.walker, p = this.old, r = this.room, mood = (m, s) => { w.mood = m; this.host.cross = s; };
    if (n.startsWith('to:')) { const id = n.slice(3); this.left.delete(id); this.to(SPOTS[id]); if (id === 'cuff') this.open = 0; fx.play({ name: 'wood', gain: 0.35, rate: 1.1, delay: 0.9 }); }
    if (n === 'cuff' || n === 'crop') carry.bring('things');
    if (n === 'helmet') { carry.bring('things'); carry.do('helmet'); fx.all([{ name: 'wood', gain: 0.3, rate: 1.3 }, { name: 'scratch', gain: 0.12, rate: 0.7, delay: 0.8 }]); }
    if (n === 'hers') { this.arm = { what: 'helmet', t: 0 }; this.walk(this.toward(1.05)); this.watch = 'her'; }
    if (n === 'away') carry.bring(null);
    if (n === 'breathing') { this.breaths = 0.2; mood('whoa', 2.4); }
    if (n === 'sit') { this.lift = 0; this.jolt = 1; this.scare = 0; fx.all([{ name: 'cloth', gain: 0.9, rate: 0.7 }, { name: 'whoosh', gain: 0.4, rate: 0.7 }, { name: 'voice', gain: 0.12, hz: 520, delay: 0.5 }, { name: 'voice', gain: 0.1, hz: 610, delay: 0.58 }]); mood('whoa', 1.8); this.arm = { what: 'his', t: 0 }; this.walk(before(1.34, 0.72)); this.view.g.visible = true; this.rock = 1; this.own ??= ['handL', 'fingersL'].map((n) => this.view.at[n].quaternion.clone()); }
    if (n === 'leave') { this.arm = this.helmet.visible ? { what: 'helmet', t: 9 } : null; this.humming = 0.4; this.gone = false; this.walk({ x: 1.6, z: -0.9 }, { x: AT.back.x, z: AT.back.z + 0.5 }); this.watch = { x: AT.back.x, y: 1.4, z: AT.back.z }; }
    if (n === 'wrist') { this.goal = before(0.94); this.low = 0.62; this.watch = 'old'; this.rock = 0; this.touching = false; if (!this.grip) { this.grip = 0.001; this.jolt = 0.7; fx.all([{ name: 'cloth', gain: 0.7, delay: 0.35 }, { name: 'slap', gain: 0.25, rate: 0.7, delay: 0.4 }, { name: 'sub', gain: 0.35, delay: 0.35 }]); } }
    if (n === 'touch') { this.touching = true; fx.play({ name: 'scratch', gain: 0.14, rate: 0.6, delay: 0.7 }); }
    if (n === 'board') { this.pull = 0; r.board.visible = true; this.watch = { x: AT.board.x, y: 0.95, z: AT.board.z }; fx.all([{ name: 'cloth', gain: 0.8, rate: 0.8 }, { name: 'whoosh', gain: 0.3, rate: 0.6, delay: 0.1 }]); p.pointing = true; }
    if (n === 'hush') { this.humming = 0; this.watch = { x: AT.back.x, y: 1.5, z: AT.back.z }; }
    if (n === 'soup') { this.grip = Math.min(this.grip, 0.99); this.letting = true; this.rock = 1; this.watch = 'old'; w.group.visible = true; this.walk({ x: 1.6, z: -1.6 }); }
    if (n === 'keys') { this.arm = { what: 'keys', t: 0 }; fx.all([0, 0.18, 0.4].map((delay, i) => ({ name: 'metal', gain: 0.2, rate: 2.3 + 0.25 * i, delay }))); }
    if (n === 'stern') { this.arm = null; mood('bored', 3); } if (n === 'close') { this.walk(this.toward(1.0)); mood('focus', 6); }
    if (n === 'corner') { this.walk(...ROAD.corner); this.watch = 'her'; } if (n === 'cough') { this.cough = 0.3; this.watch = { x: -96.6, y: 1.2, z: 52.5 }; }
    if (n === 'watched') { const o = ROAD.old, b = ROAD.board; this.resort.people.bring(p, this.resort.people.group, { x: o.x, z: o.z, heading: Math.atan2(this.goal.x - o.x, this.goal.z - o.z) }); this.watch = { x: -101.9, y: 1.15, z: o.z }; this.board.visible = true; this.board.position.set(b.x, TERRACE.y + land(b.x, b.z) + 0.77, b.z + TERRACE.z); this.board.rotation.set(Math.PI / 2 - 0.13, 0.12, 0); fx.play({ name: 'wood', gain: 0.35, rate: 0.7 }); }
    if (n === 'pick') { this.taking = 0; this.goal = { x: -102.55, z: 52.98 }; this.watch = { x: ROAD.board.x, y: 1.0, z: ROAD.board.z }; fx.all([{ name: 'cloth', gain: 0.4 }, { name: 'wood', gain: 0.5, rate: 0.8, delay: 2.75 }]); }
  }
  /** A place before her on the way to him, `d` from him. */
  toward(d) { const w = this.resort.walker.position, g = this.goal, x = w.x - g.x, z = w.z - TERRACE.z - g.z, l = Math.hypot(x, z) || 1; return { x: g.x + x / l * d, z: g.z + z / l * d }; }

  /** What her right hand does: on his sleeve, or round something. */
  herArm() {
    const a = this.arm; if (!this.on || !a || !this.resort.walker.group.visible) return null; const w = this.resort.walker, { his } = this.resort, face = V(Math.sin(w.heading), 0, Math.cos(w.heading)), right = V(-face.z, 0, face.x), k = ease(a.t, 0, 0.4), p = w.position;
    this.bones ??= Object.fromEntries(['upper_armR', 'forearmR', 'handR', 'fingersR', 'upper_armL', 'forearmL', 'handL', 'fingersL'].map((n) => [n, w.group.getObjectByName(n)]));
    let to; if (a.what === 'his') { const s = this.near(), o = this.forearm(s, this.raised()), hand = right.dot(V(o.on.x - p.x, 0, o.on.z - p.z)) > 0 ? 'R' : 'L', at = this.bones, was = ['hand', 'fingers'].map((n) => [at[n + hand], at[n + hand].quaternion.clone()]), kk = k * (1 - ease(this.scare, 2.2, 2.6)); was.push(...reach(at, hand, o.on.clone().addScaledVector(o.across, -0.075).add(V(0, 0.062, 0)), kk, right.multiplyScalar(hand === 'R' ? 0.5 : -0.5).add(V(0, -1, 0)))); this.clasp(at, hand, was.map((q) => q[1]), { across: o.across.clone().negate() }, kk); return was; }
    if (a.what === 'keys') to = V(p.x, p.y + 1.36, p.z).addScaledVector(face, 0.4).addScaledVector(right, 0.17); else to = a.t < 0.45 && a.t >= 0 ? V(p.x, p.y + 1.1, p.z).addScaledVector(face, 0.5).addScaledVector(right, 0.08) : V(p.x, p.y + 0.86, p.z).addScaledVector(face, 0.12).addScaledVector(right, 0.3);
    return reach(this.bones, 'R', to, a.what === 'helmet' && a.t >= 0.45 ? ease(a.t, 9, 0) || 1 : k, right.multiplyScalar(0.5).add(V(0, -1, 0)));
  }

  update(dt, on) {
    this.t += dt; const { resort, fx, carry } = this.host, w = resort.walker, { his } = resort; if (!this.on) return;
    if (this.soon && on && (this.soon[0] -= dt) <= 0) { const [, words, then] = this.soon; this.soon = null; this.host.tell(words, null, then); }
    const line = this.host.chatter.line, p = this.old, r = this.room, at = V(w.position.x, 0, w.position.z - TERRACE.z), here = this.place === 'in';
    // she goes where she is sent, and turns to him, or to what there is to be seen
    if (resort.cut && Math.hypot(at.x - this.stand.x, at.z - this.stand.z) < 0.4 && this.path.length) this.next();
    if (this.arm) this.arm.t += dt; if (here && this.humming > 0 && at.z < AT.back.z + 0.95) w.group.visible = false; if (!here && this.cough && at.z < 49.5) w.group.visible = false;
    if (!resort.cut) { const to = this.breaths || (this.arm?.what === 'his' && this.arm.t < 2.6) ? Math.atan2(chair.x - at.x, chair.z - at.z) : Math.atan2(his.x - w.position.x, his.z - w.position.z); w.heading += turnTo(w.heading, to) * (1 - Math.exp(-6 * dt)); }
    // he goes to it, one step after another
    const g = this.goal, dx = g.x - his.x, dz = g.z + TERRACE.z - his.z, d = Math.hypot(dx, dz), v = this.pace = lerp(this.pace ?? 0, Math.min(1.9, 3 * d), 1 - Math.exp(-7 * dt)); if (d > 0.01) { const s = Math.min(d, v * dt); his.x += dx / d * s; his.z += dz / d * s; } this.stride = (this.stride ?? 0) + v * dt;
    if (v > 0.5 && Math.floor(this.stride / 0.72) !== this.trod) { this.trod = Math.floor(this.stride / 0.72); fx.play(here ? { name: 'wood', gain: 0.12, rate: 0.75 + 0.1 * (this.trod % 2) } : { name: 'snow', gain: 0.25 }); }
    const calm = this.host.calm?.(); his.low += ((this.low + (calm ? 0 : 0.03 * Math.min(1, v) * Math.abs(Math.sin(this.stride / 0.72 * Math.PI)))) - his.low) * (1 - Math.exp(-6 * dt));
    // and looks at whoever is talking
    if (this.scare !== undefined) this.scare += dt;
    const said = p?.saying && p.saying.shown < p.saying.text.length, eye = his.eye(V(0, 0, 0)), who = this.scare > 0.75 && this.scare < 2.1 ? 'her' : line && w.group.visible && !(this.watch && this.watch.y !== undefined && this.breaths) ? 'her' : said ? 'old' : this.watch ?? 'her', head = who === 'her' ? w.group.visible ? w.head?.getWorldPosition(V(0, 0, 0)) : V(here ? AT.back.x : -96.6, TERRACE.y + 1.4, (here ? AT.back.z : 52) + TERRACE.z) : who === 'old' ? this.view?.at.head.getWorldPosition(V(0, 0, 0)) : V(who.x, TERRACE.y + (here ? 0 : land(who.x, who.z)) + who.y, who.z + TERRACE.z);
    if (head) { if (who === 'her') head.y -= 0.06; if (who === 'old') head.y -= this.grip > 0 && !this.touching ? 0.24 : 0.04; const k = 1 - Math.exp(-(this.lift >= 0 && this.lift < 0.6 ? 9 : 3.6) * dt), flat = Math.hypot(head.x - eye.x, head.z - eye.z); his.yaw += turnTo(his.yaw, Math.atan2(head.x - eye.x, head.z - eye.z)) * k; his.pitch += (THREE.MathUtils.clamp(Math.atan2(head.y - eye.y, flat), -0.75, 0.35) - his.pitch) * k; }
    this.jolt = Math.max(0, this.jolt - 1.6 * dt); his.knock = calm ? 0 : 0.07 * this.jolt * Math.sin(this.t * 34);
    if (here) this.within(dt, r, p); else if (this.cough > 0 && (this.cough -= dt) <= 0) { this.cough = 3.4; fx.all([0, 0.17, 0.33, 0.52].map((delay, i) => ({ name: 'buzz', gain: 0.16, rate: 0.42 - 0.05 * i, delay })).concat([{ name: 'thud', gain: 0.4, rate: 0.6, delay: 0.72 }])); }
    // things in hands
    const a = this.arm, hand = this.bones?.fingersR; this.keys.visible = a?.what === 'keys' && a.t > 0.12; if (a?.what === 'helmet' && a.t > 0.45 && !this.helmet.visible) { this.helmet.visible = true; carry.bring(null); carry.up = 0; fx.play({ name: 'cloth', gain: 0.4 }); } if (this.helmet.visible && !w.group.visible) this.helmet.visible = false;
    if (hand && (this.keys.visible || this.helmet.visible)) { const h = hand.getWorldPosition(V(0, 0, 0)); if (this.keys.visible) { this.keys.position.copy(h).y -= 0.012; this.keys.rotation.set(0, w.heading, 0.16 * Math.sin(this.t * 7) * Math.exp(-0.5 * (a?.t ?? 0))); } else { this.helmet.position.copy(h); this.helmet.rotation.set(0, w.heading, 0); this.helmet.translateX(-0.02); this.helmet.translateY(-0.04); this.helmet.rotateZ(-1.25); this.helmet.translateX(0.1); } }
    if (this.place === 'out' && p?.spot && this.view?.g.visible) { p.talking = false; p.mood = 'calm'; this.view.g.position.y = 0; resort.people.inside(dt); this.view.g.position.y = land(p.spot.x, p.spot.z); }
    if (this.taking !== undefined) this.take(dt);
  }

  /** What goes on in there: the sheet that breathes, her chair, and her hand. */
  within(dt, r, p) {
    const { fx } = this.host, { his } = this.resort, v = this.view, t = this.t, s = r.sheet; if (this.open !== undefined) { this.open = Math.min(1, this.open + 1.1 * dt); r.drawer.position.x = AT.drawer.x + 0.2 - 0.2 * ease(this.open, 0.35, 1); }
    if (this.lift < 0) { const u = Math.sin(t * 1.5), k = this.breaths ? 0.035 : 0.012; s.scale.set(1 + k * u, 1 + 0.6 * k * u, 1 + k * u); if (this.breaths && (this.breaths -= dt) <= 0) { this.breaths = 4.2; fx.all([{ name: 'whoosh', gain: 0.13, rate: 0.45 }, { name: 'whoosh', gain: 0.1, rate: 0.36, delay: 1.4 }]); } }
    else if (this.lift < 1) { this.lift = Math.min(1, this.lift + dt / 0.8); this.breaths = 0; whisk(s, this.lift, chair); if (this.lift >= 1) r.heaps[0].visible = true; }
    if (this.pull >= 0 && this.pull < 1) { this.pull = Math.min(1, this.pull + dt / 0.9); whisk(r.cover, this.pull, AT.board); if (this.pull >= 1) r.heaps[1].visible = true; }
    this.swing = lerp(this.swing ?? 0, this.rock, 1 - Math.exp(-3 * dt)); const u = Math.sin(t * 2.3) * 0.075 * this.swing; r.chair.rotation.x = u; if (this.swing > 0.3 && Math.sign(u) !== this.side) { this.side = Math.sign(u); fx.play({ name: 'wood', gain: 0.13, rate: 0.55 + 0.08 * this.side }); }
    if (this.humming > 0 && (this.humming -= dt) <= 0) { this.n = ((this.n ?? -1) + 1) % HUM.length; this.humming = 0.42; const far = this.resort.walker.group.visible ? 0.05 : 0.026; fx.play({ name: 'voice', gain: far, hz: HUM[this.n] }); }
    if (p.saying) p.saying.beside = this.grip > 0 || this.lift >= 0; p.talking = !!p.saying && p.saying.shown < p.saying.text.length; p.mood = p.talking ? 'talk' : 'calm'; p.flat = -u / 1.5; this.resort.people.inside(dt); if (!v?.g.visible) return;
    // her hand round his left wrist
    if (this.letting) { this.grip = Math.max(0, this.grip - 2.2 * dt); if (!this.grip) this.letting = false; } else if (this.grip) this.grip = Math.min(1, this.grip + dt / 0.5);
    const h = this.hands.left; this.hands.group.visible = this.grip > 0.02; h.group.visible = h.palm.visible = h.arm.visible = true; this.hands.right.group.visible = this.hands.right.palm.visible = this.hands.right.arm.visible = false; const eye = his.eye(V(0, 0, 0)), yaw = Math.atan2(-Math.sin(his.yaw), -Math.cos(his.yaw)), own = (x, y, z) => V(x, y, z).applyAxisAngle(UP, yaw).add(eye);
    this.touch = lerp(this.touch ?? 0, this.touching ? 1 : 0, 1 - Math.exp(-4 * dt)); v.g.updateWorldMatrix(true, true);
    if (this.grip) { const k = ease(this.grip, 0.35, 1), a = this.forearm(-1, ease(this.grip, 0, 0.7)); reach(v.at, 'L', a.on.clone().addScaledVector(a.across, 0.075).add(V(0, 0.062, 0)), k, V(0.4, -1, 0)); this.clasp(v.at, 'L', this.own, a, k); h.put(a.wrist, a.q, a.elbow, true); h.pose(GRIPS.loose); }
    else if (this.scare < 2.7 && this.arm?.what === 'his') { const side = this.near(), a = this.forearm(side, this.raised()), o = side > 0 ? this.hands.right : h; this.hands.group.visible = true; for (const q of this.hands.both) q.group.visible = q.palm.visible = q.arm.visible = q === o; o.put(a.wrist, a.q, a.elbow, true); o.pose({ curl: [0.5, 0.6, 0.4], spread: 0.1, thumb: [0.2, 0.5, 0.2] }); }
    if (this.touch > 0.02) reach(v.at, 'R', own(0.05, -0.02 + 0.03 * Math.sin(t * 3), -0.3), this.touch, V(-0.5, -1, 0)); else if (p.pointing) reach(v.at, 'R', V(AT.board.x, TERRACE.y + 1.1, AT.board.z + TERRACE.z), ease(this.pull, 0, 0.3) * (1 - ease(this.pull, 0.9, 1) * 0.6), V(-0.5, -1, 0));
  }
  /** His own forearm, held up before him as far as `up`: where it is, and which way a hand goes over it. `side`: 1 the right one. */
  forearm(side, up) {
    const { his } = this.resort, eye = his.eye(V(0, 0, 0)), yaw = Math.atan2(-Math.sin(his.yaw), -Math.cos(his.yaw)), own = (x, y, z) => V(x, y, z).applyAxisAngle(UP, yaw).add(eye), wrist = own(side * 0.15, lerp(-0.62, -0.235, up), -0.42), elbow = own(side * 0.34, -0.62, 0.08), arm = elbow.clone().sub(wrist).normalize(), across = V(0, 1, 0).cross(arm).normalize(), out = own(-side, 0, 0).sub(eye); if (across.dot(out) < 0) across.negate();
    return { wrist, elbow, q: facing(yaw + side * 0.35, 0.12, -side * 0.25), on: wrist.clone().addScaledVector(arm, 0.055), across };
  }
  /** On which side of him she is, and how far that arm is up. */
  near() { const w = this.resort.walker.position, { his } = this.resort; return this.side_ ??= -Math.cos(his.yaw) * (w.x - his.x) + Math.sin(his.yaw) * (w.z - his.z) > 0 ? 1 : -1; }
  raised() { return ease(this.scare, 0.1, 0.45) * (1 - ease(this.scare, 2.2, 2.7)); }
  /** Fingers go over his wrist from the one side and down the other. `rest`: how that hand is when it holds nothing. */
  clasp(at, side, rest, { across }, k) {
    const h = at[`hand${side}`], f = at[`fingers${side}`]; h.quaternion.copy(rest[0]); f.quaternion.copy(rest[1]); h.updateWorldMatrix(true, true);
    const a = h.getWorldPosition(V(0, 0, 0)), b = f.getWorldPosition(V(0, 0, 0)), way = across.clone().multiplyScalar(-1).add(V(0, -0.12, 0)); turn(h, b.sub(a), way.clone(), k); turn(f, way, across.clone().multiplyScalar(-0.35).add(V(0, -1, 0)), k);
  }
  /** He takes the board from where it leans. */
  take(dt) {
    const t = this.taking += Math.hypot(this.goal.x - this.resort.his.x, this.goal.z + TERRACE.z - this.resort.his.z) < 0.3 ? dt : 0, { his } = this.resort, b = this.board, u = ease(t, 0.05, 0.5), up = ease(t, 0.55, 1.1), yaw = Math.atan2(-Math.sin(his.yaw), -Math.cos(his.yaw)), eye = his.eye(V(0, 0, 0)); this.hands.group.visible = t > 0; b.position.y = TERRACE.y + land(ROAD.board.x, ROAD.board.z) + 0.77 + 0.16 * up; b.updateWorldMatrix(true, true);
    for (const h of this.hands.both) { h.group.visible = h.palm.visible = h.arm.visible = true; const s = h.side, on = b.localToWorld(V(s * 0.15, 0.0, s > 0 ? -0.22 : -0.1)), off = V(s * 0.24, -0.7, -0.25).applyAxisAngle(UP, yaw).add(eye); h.put(off.lerp(on, u), facing(yaw + s * 0.9, 0.35, -s * 1.1), V(s * 0.36, -0.62, 0.06).applyAxisAngle(UP, yaw).add(eye), true); h.pose({ curl: [lerp(0.2, 0.75, u), lerp(0.3, 0.8, u), 0.4], spread: 0.04, thumb: [0.4, 0.4, 0.4] }); }
  }
  get steps() { return this.step < 3 ? [{ text: 'Find the keys to the snowmobile', done: false }] : [{ text: 'Find the keys to the snowmobile', done: true }, { text: 'Wait for Lily', done: false }]; }
  point() { return null; }
}
/** A sheet that is pulled away: up, over to the side, and down. */
function whisk(o, u, at) { const k = u * u * (3 - 2 * u); o.position.set(at.x - 0.95 * k, 0.75 * Math.sin(Math.PI * k) * (1 - 0.3 * k), at.z + 0.9 * k); o.scale.set(1 + 0.15 * k, Math.max(0.1, 1 - 0.92 * k), 1 + 0.1 * k); o.rotation.x = 0.7 * Math.sin(Math.PI * k); if (u >= 1) o.visible = false; }
/** Two keys on a ring, and what hangs from it. It is held at the top. */
function keys() {
  const g = new THREE.Group(), steel = new THREE.MeshStandardMaterial({ color: '#c9ced2', metalness: 0.7, roughness: 0.35 }), add = (geo, m, x, y, z, r = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.z = r; o.castShadow = true; g.add(o); };
  add(new THREE.TorusGeometry(0.024, 0.0028, 8, 24), steel, 0, -0.022, 0); for (const [s, r] of [[-1, -0.3], [1, 0.22]]) { const c = (d) => [Math.sin(r) * d, -0.04 - Math.cos(r) * d]; add(new THREE.CylinderGeometry(0.014, 0.014, 0.004, 16).rotateX(Math.PI / 2), steel, ...c(0.014), s * 0.004); add(new THREE.BoxGeometry(0.008, 0.045, 0.004), steel, ...c(0.045), s * 0.004, r); add(new THREE.BoxGeometry(0.012, 0.005, 0.004), steel, ...c(0.06), s * 0.004, r); }
  add(new THREE.BoxGeometry(0.02, 0.05, 0.006), new THREE.MeshStandardMaterial({ color: '#a63d2f', roughness: 0.6 }), 0.002, -0.075, 0.012, 0.05); return g;
}
