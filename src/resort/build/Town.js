import * as THREE from 'three';
import { TERRACE } from '../runs.js';
import { SLIDE, land } from '../land.js';
import { CHILDREN } from '../people/lines.js';
import { Sites } from './Sites.js';
import { WORKS } from './works.js';
import { PLANS, plan, ribbonAt, STEPS, stepOf, MAYOR, NEWS, CHILD, GIFT, WISHES, MOVED, DOING, STYLES, BOARDS, offers } from './plans.js';
import * as kits from './kits.js';

const any = (l) => l[Math.floor(Math.random() * l.length)], num = (n) => n.toLocaleString('en');
export const BOARD = { x: -10, z: 44, rot: Math.PI / 2 };
const THANKS = [['...You\'re making it very hard to be rude to you. Thank you.', 'happy'], ['See, piggy? *Taxes*. They work.', 'smug'], ['For the town box. I *am* the town box.', 'wink']], SWEET = ['For me? Thank you. That goes straight in the town box.', 'happy'];
const EMPTY = { built: [], work: null, style: {}, gifts: {}, best: null, met: 0 };

/**
 * The village, as it is being built up: what has been ordered, what stands, and what there is to do with it. All of it is in the save as
 * `town`: { built: [id], work: { id, ready }, style: { key: n }, gifts: { person: 1 }, best (s down the ice slide), met }. `look()` makes the village fit that, whatever has happened to it.
 */
export class Town {
  /** `o`: resort, save, purse, dodge, say([words, face]), and what else a game can do for it: see main.js. */
  constructor(o) {
    Object.assign(this, { fade: (f) => f(), fx: () => {}, sound: () => {}, shout: () => {}, cheer: () => {}, play: () => {}, clock: () => 720, gladden: () => {}, throne: () => {}, redraw: () => {}, ride: () => {}, lamps: true }, o); this.walkies = false; this.run = null; this.time = 0;
    this.park = { lines: [], point: o.point }; this.sites = new Sites({ resort: o.resort, dodge: o.dodge, park: this.park, child: (id) => CHILDREN.includes(id) }); this.sites.lamps = this.lamps; const { resort } = this;
    this.sites.lay('board', [BOARD.x, BOARD.z], BOARD.rot, (s) => { s.add(kits.planning()); s.wall(0, 0, 1.7, 0.25, 3); s.spot(0, 1.6, { text: 'Plan the village', go: () => this.meet() }); });
    this.marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.24), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.6, 0.4) })); this.marker.scale.y = 1.5; this.marker.visible = false; resort.village.group.add(this.marker);
    this.own = resort.village.flags.map((f) => f.material.color.clone()); resort.people.talk.news = (p) => this.news(p);
  }
  get state() { return { ...EMPTY, ...this.save.progress.town }; }
  note(change) { this.save.note({ town: { ...this.state, ...change } }); }
  get built() { return this.state.built; }
  get work() { return this.state.work; }
  has(id) { return this.built.includes(id); }
  get step() { return stepOf(this.built.length); }
  pick(key) { const { list } = STYLES[key]; return Math.min(list.length - 1, this.state.style[key] ?? 0); }

  /** Whatever the save says stands is there, and nothing else. */
  look() {
    const { built, work } = this.state, want = new Set(['board', ...built]); if (work && !built.includes(work.id)) want.add(`${work.ready ? 'ready' : 'work'}:${work.id}`);
    let news = false; for (const id of [...this.sites.all.keys()]) if (!want.has(id)) { this.sites.clear(id); news = true; }
    for (const id of want) { if (this.sites.has(id)) continue; const [how, of] = id.split(':'), p = plan(of ?? how); if (!p) continue; news = true; this.sites.lay(id, p.at, p.rot, (s) => (of ? this.fence(s, p, how === 'ready') : WORKS[id](s, this))); }
    if (news || !this.looked) { this.sites.settle(); this.redraw(); } this.looked = true; this.dress(); this.move();
  }
  /** Behind poles and sheets for as long as it is being built, and with a ribbon before it when it is done. */
  fence(s, p, ready) {
    const [w, d, h] = p.size; s.add(kits.scaffold(w, d, h)); s.wall(0, 0, w / 2 + 0.3, d / 2 + 0.3, h);
    if (ready) { const out = d / 2 + 1.5, g = kits.ribbon(); g.position.set(0, land(...ribbonAt(p)) - s.y, out); s.add(g); s.spot(0, out + 0.7, { text: 'Cut the ribbon', go: () => this.open() }); return; }
    let next = 1; s.every((dt) => { if ((next -= dt) > 0) return; next = Math.random() < 0.6 ? 0.42 : 1.5 + 3 * Math.random(); this.sound([{ name: Math.random() < 0.8 ? 'wood' : 'metal', gain: 0.45, rate: 1.1 + 0.25 * Math.random() }], s.x, s.z, 40); });
    s.spot(0, d / 2 + 1.4, { text: null, note: `${p.name}: ready after your next run.`, id: 'site' });
  }
  /** The colours he has chosen, and what the sign over the way in says. */
  dress() {
    const { village } = this.resort, roofs = STYLES.roofs.list[this.pick('roofs')], flags = STYLES.flags.list[this.pick('flags')];
    village.christmas.dye(roofs.hues); village.flags.forEach((f, i) => { if (flags.dyes) f.material.color.set(flags.dyes[i % flags.dyes.length]); else f.material.color.copy(this.own[i]); });
    for (const id of ['lights', 'statue']) this.sites.all.get(id)?.style?.(); village.call(STEPS[this.step].sign);
  }
  /** Two more people for every step up. */
  move() {
    const { stroll } = this.resort.people; Object.keys(MOVED).forEach((id, i) => {
      const p = stroll.people.find((q) => q.who.id === id), here = Math.floor(i / 2) < this.step; if (!p) return;
      if (here && p.z < -9000) Object.assign(p, { spot: null, way: [], wait: 2, close: null, ...stroll.stand(p.who.haunts[0]) }); else if (!here && p.z > -9000) { Object.assign(p, { x: 0, z: -9999, spot: { x: 0, z: 0 }, way: [], saying: null }); const v = this.resort.people.views?.find((q) => q.p === p); if (v) v.g.visible = false; }
    });
  }

  // ---- at the board
  /** 'have', 'work', 'busy', 'last', 'short' or null: why it cannot be ordered now. */
  why(id) { const p = plan(id), { built, work } = this.state; return built.includes(id) ? 'have' : work?.id === id ? 'work' : work ? 'busy' : p.last && built.length < PLANS.length - 1 ? 'last' : this.purse.left < p.price ? 'short' : null; }
  order(id) { if (this.why(id)) return false; const p = plan(id); this.purse.pay(p.price); this.note({ work: { id, ready: 0 } }); this.look(); this.say(any(p.bought)); return true; }
  meet() { this.openShop('plans'); const { met } = this.state; if (!met) { this.note({ met: 1 }); this.say(MAYOR.first[0]); this.say(MAYOR.first[1], true); } else this.say(this.work && !this.work.ready ? MAYOR.work : any(MAYOR.again)); }
  /** For the box over the counter (shop/ShopBox.js). */
  counter(id) { if (id !== 'market') return BOARDS[id] ?? null; const goods = offers(this.day(), (g) => this.purse.has(g)); this.purse.deals = Object.fromEntries(goods.map((g) => [g.id, g.price])); return { ...BOARDS.market, goods }; }
  day() { return Math.floor(Date.now() / 864e5); }
  tabs(id) { return id === 'plans' || id === 'style' ? [['plans', 'To build'], ['style', 'Style']] : null; }
  /** Why a line on the board cannot be picked. */
  bar(g) { if (g.kind === 'plan') return this.why(g.id); const { needs } = STYLES[g.id]; return needs && !this.has(needs) ? 'needs' : null; }
  /** What stands at the end of its line. */
  tag(g) { const why = this.bar(g); if (g.kind === 'style') return why ? `Needs: ${plan(STYLES[g.id].needs).name}` : STYLES[g.id].list[this.pick(g.id)].name; return why === 'have' ? 'Built' : why === 'work' ? (this.work.ready ? 'Ribbon!' : 'Being built') : num(g.price); }
  /** A line is picked: gives what the box then says. */
  take(g) {
    const why = this.bar(g);
    if (g.kind === 'style') { if (why) return `Build this first: ${plan(STYLES[g.id].needs).name}.`; const n = (this.pick(g.id) + 1) % STYLES[g.id].list.length; this.note({ style: { ...this.state.style, [g.id]: n } }); this.dress(); this.fx([{ name: 'click', gain: 0.4 }]); if (g.id === 'pose') this.say(any(DOING.pose)); return `${STYLES[g.id].name}: ${STYLES[g.id].list[n].name}.`; }
    if (why) { this.fx([{ name: 'wood', gain: 0.4, rate: 0.8 }]); if (MAYOR[why]) this.say(MAYOR[why]); return why === 'have' ? 'That stands already.' : why === 'work' ? (this.work.ready ? 'It\'s finished. Cut the ribbon!' : 'They\'re on it. Ride one run.') : why === 'busy' ? `${plan(this.work.id).name} first.` : why === 'last' ? 'Everything else has to stand first.' : `${num(g.price - this.purse.left)} points short.`; }
    this.order(g.id); this.fx([{ name: 'metal', gain: 0.22, rate: 2.1 }, { name: 'paper', gain: 0.5, delay: 0.25 }, { name: 'wood', gain: 0.5, delay: 0.6 }]); return `${g.name}: they start now. It's ready after one run.`;
  }

  /** She has crossed a finish line: whatever was being built is done. */
  rode() { const { work, built } = this.state; if (!work || work.ready || built.includes(work.id)) return null; this.note({ work: { ...work, ready: 1 } }); this.look(); this.shout(`${plan(work.id).name}: ready`); this.say(MAYOR.ready, true); return work.id; }
  /** The big scissors. */
  open() {
    const { work, built } = this.state; if (!work?.ready) return; const p = plan(work.id), was = this.step;
    this.fx([{ name: 'cloth', gain: 0.6, rate: 1.6 }, { name: 'click', gain: 0.6, rate: 0.8 }]);
    this.fade(() => { this.note({ built: [...built, work.id], work: null }); this.look(); this.gladden(7); this.cheer(...ribbonAt(p)); this.shout(p.name); this.say(p.open[0]); if (this.step > was) { this.shout(STEPS[this.step].name, true); this.say(STEPS[this.step].says, true); } });
  }

  // ---- what people say to it
  news(p) {
    const { id } = p.who, { built, gifts } = this.state; if (!built.length) return null; const wish = WISHES[id], little = CHILDREN.includes(id);
    if (wish && !gifts[id] && built.includes(wish[0])) { this.note({ gifts: { ...gifts, [id]: 1 } }); this.purse.earn(GIFT); this.fx([{ name: 'metal', gain: 0.2, rate: 2.2, delay: 1 }, { name: 'metal', gain: 0.16, rate: 2.6, delay: 1.1 }]); this.shout(`+${num(GIFT)} points`); return [wish[1], little ? SWEET : any(THANKS)]; }
    if (Math.random() > 0.4) return null; const of = built.filter((b) => (little ? CHILD[b] : NEWS[b])); if (!of.length) return null; const b = any(of); return little ? [any(CHILD[b])] : any(NEWS[b]);
  }

  // ---- on the board, and on the train
  /** Lily, wherever she is in the village: { x, z, vx, vz }, or null. */
  her() { const r = this.resort; if (r.title) return null; if (r.active) { const { position: p, velocity: v } = r.walker; return p.z > TERRACE.z - 70 && !r.atTop ? { x: p.x, z: p.z - TERRACE.z, vx: v.x, vz: v.z } : null; } const p = r.riderAt?.(); return p ? { vx: 0, vz: 0, ...p } : null; }
  /** Thrown off on her board. `from()`: { x, y, z, heading, v, fly } in the village's axes. */
  launch(from, then = () => {}) { this.fade(() => { const o = from(); this.ride({ ...o, position: new THREE.Vector3(o.x, o.y + TERRACE.y, o.z + TERRACE.z) }); then(); }); }
  board(train, i) { const at = { position: new THREE.Vector3(), heading: 0 }; train.seat(i, at); this.resort.climb({ text: 'Little train', at: () => train.seat(i, at), off: () => { const { x, z, rot } = train.cars[i].w, S = Math.sin(rot), C = Math.cos(rot); return [x + C * 1.7, z - S * 1.7]; } }); this.say(any(DOING.aboard)); }
  /** Down the ice slide: from its top to its end, against the clock. */
  timing(dt, at) {
    const r = !this.resort.active && this.resort.riderAt?.(), on = r && at(r.x, r.z); if (!on || on[1] > SLIDE.edge + 1 || r.y > land(r.x, r.z) + 3) { if (this.run && (this.run.off += dt) > 1.2) this.run = null; return; }
    if (!this.run) { if (on[0] < 7) this.run = { t: 0, off: 0, from: on[0] }; return; } this.run.t += dt; this.run.off = 0; if (on[0] < SLIDE.long - 2.5) return;
    const t = Math.round(this.run.t * 100) / 100, { best } = this.state; this.run = null; if (t < 2.5) return; const first = !best || t < best; if (first) this.note({ best: t }); this.shout(`${t.toFixed(2)} s${first ? '' : `, best ${best.toFixed(2)}`}`, first); if (first) this.say(any(DOING.best));
  }
  sat(place, summer) { if (place.kind === 'throne') { this.say(any(DOING.throne)); this.throne(); return true; } if (place.kind === 'spring') { this.say(any(summer ? DOING.summer : DOING.soak)); return true; } return false; }

  update(dt) {
    this.time += dt; this.sites.update(dt, this.time); const w = this.work, m = this.marker; m.visible = !!w?.ready; if (w?.ready) { const [x, z] = ribbonAt(plan(w.id)); m.position.set(x, land(x, z) + 2.6 + 0.12 * Math.sin(this.time * 2.5), z); m.rotation.y = this.time * 1.5; }
  }
}
