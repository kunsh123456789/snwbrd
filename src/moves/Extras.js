import * as THREE from 'three';
import { Moves } from './Moves.js';
import { Flow } from './Flow.js';
import { layout } from './Layout.js';
import { course, heading, hillWay, way } from './Course.js';
import { Props } from './Props.js';
import { Toss } from './Toss.js';
import { BeatLine } from './Beat.js';
import { Dares, DARE } from './Dares.js';
import { Rival, BATTLE, RACE } from './Rival.js';
import { RivalView } from './RivalView.js';
import { LESSONS, Lessons, LONG } from './Lessons.js';
import { Card, FlowBar } from './Card.js';
import { NAMED, THEY } from './lines.js';

const V = THREE.Vector3, UP = new V(0, 1, 0), { hypot, abs, min } = Math, _p = new V(), num = (n) => Math.round(n).toLocaleString('en');
const EMPTY = () => ({ walls: [], rows: [], boards: [] }), FOR = { wall: 'wall', beat: 'gates', toss: 'boards' };
const FEAT = { near: 'near', perfect: 'perfect', special: 'special' };

/**
 * All that there is to do on the way down besides tricks, together: the moves (Moves.js), the flow, throwing, dares, gates on the beat, rivals, and the lessons that
 * open them one by one. main.js calls `step` before each step of the physics, `frame` before each picture, and is told of everything by `on(what, v)`.
 *
 * `o`: { scene, physics, rider, tricks, terrain, ground, slope, obstacles(), lines(), where() → 'hill' | 'yard' | 'wild', trees(), boxes(), crowd(), hitCrowd(p, b), cabins(), land: the open land (Course.js: `level`, `trees`, `shut`, and `downhill`, `leaps`, `busy`), people, points(), touch(), kept, keep(kept), hand(out), on }
 */
export class Extras {
  constructor(o) {
    Object.assign(this, o); this.lay = EMPTY(); this.hill = this.path = hillWay(o.ground, o.slope); this.was = 'hill'; this.close = []; this.sinceNear = 9; this.top = 0;
    const world = { things: () => this.things(), springs: () => this.springs(), faces: () => this.close, anchors: () => this.anchors(), high: (p) => this.high(p), down: () => (this.where() === 'hill' ? { x: 0, z: 1 } : null) };
    this.moves = new Moves(o.rider, o.tricks, world, (what, v) => this.moved(what, v)); this.flow = new Flow((what) => { if (what === 'lily') { this.lessons.did('lily'); } if (what === 'over' || what === 'lily') this.mode(what === 'lily'); o.on(what === 'over' ? 'lilyOver' : what === 'lily' ? 'lilyMode' : what, this.flow); });
    this.props = new Props(o.scene, o.physics, this.hill); this.toss = new Toss(o.scene, () => this.targets(), (x, z) => this.level(x, z), (what, b, t) => this.thrown(what, b, t));
    this.beat = new BeatLine((what, n) => this.beats(what, n)); this.dares = new Dares((what, d) => this.dared(what, d)); this.rival = new Rival(this.trail = this.way(), (what, r) => this.rivals(what, r)); this.rivalView = new RivalView(o.scene, o.people);
    this.lessons = new Lessons(o.kept, (what, l) => this.taught(what, l)); this.card = new Card(); this.bar = new FlowBar(document.querySelector('#tricks .tally')); this.open();
  }
  knows(id) { return this.lessons.knows(id) || this.lessons.now?.l.id === id; }
  /** What is learnt is there; what is not does nothing. */
  open() {
    const { moves, flow, tricks, lessons } = this; moves.known.clear(); for (const l of LESSONS) if (lessons.knows(l.id)) moves.known.add(l.id); moves.trial = lessons.now?.l.id ?? null; flow.open = this.knows('flow') || this.knows('lily'); flow.lilyOpen = this.knows('lily'); tricks.stakes = this.knows('bank');
    const show = `${this.knows('wall')}${this.knows('toss')}${this.knows('beat')}${this.quiet}`; if (show !== this.shown && this.laid) { this.shown = show; this.props.build({ walls: this.knows('wall') ? this.lay.walls : [], boards: this.knows('toss') ? this.lay.boards : [], rows: this.knows('beat') ? this.lay.rows : [] }, this.path ?? this.hill, !!this.path && this.path !== this.hill && this.path !== this.risen); this.risen = this.path; this.beat.reset(this.knows('beat') ? this.lay.rows : []); this.nearest = 0; }
  }
  /** Another hill. `quiet`: nothing of this on it. */
  rebuild(quiet) {
    this.quiet = quiet; const T = this.terrain, lines = this.lines().filter((l) => l.kind !== 'fence').map((l) => ({ from: l.from, to: l.to, at: l.at })); this.path = this.hill; this.was = 'hill'; this.course = null; this.lay = this.runs = layout(T, { quiet, lines: lines.map((l) => ({ from: l.from, to: l.to, x: (s) => { const i = Math.max(0, Math.min(l.at.length - 1, Math.round((s - l.from) / (l.to - l.from) * (l.at.length - 1)))); return l.at[i][0]; } })) }); this.laid = true; this.shown = ''; this.open();
    this.jumps = T.features.filter((f) => ['kicker', 'table', 'quarter', 'roof', 'ledge', 'drop'].includes(f.type)).map((f) => ({ s: f.s + f.run + (f.type === 'roof' || f.type === 'ledge' ? f.long : 0), x: T.middle(f, f.s + f.run), high: f.high, type: f.type }));
  }
  /** At the top again. */
  reset() { if (this.flow.mode) this.on('lilyCut'); this.lessons.reset(); this.moves.reset(); this.flow.reset(); this.mode(false); this.dares.reset(); this.rival.reset(); this.toss.clear(); this.props.mend(); this.props.finish(null); this.beat.reset(); this.card.clear(); this.top = 0; this.run = 0; this.open(); }
  /** From the hill to the village, or out into the open land, or back: what stands about is that place's. */
  arrive(w) {
    const was = this.was; this.was = w; if (w === 'yard') return; if (was === 'wild' || w === 'wild') { this.rival.reset(); this.props.finish(null); this.dares.reset(); this.lessons.reset(); }
    if (w === 'wild') { this.path = null; this.lay = EMPTY(); this.course = null; this.rest = 2; this.run = 0; this.shown = ''; this.props.build(this.lay, this.hill); this.beat.reset([]); } else if (this.path !== this.hill) { this.path = this.hill; this.course = null; this.lay = this.runs; this.shown = ''; this.open(); }
  }
  /** Out there the land has no runs: every so often a few gates, a wall or some boards come up out of the snow in front of her, wherever she is going. */
  roam(dt) {
    this.look = (this.look ?? 0) - dt; if (this.look > 0) return; this.look = 0.2; const st = this.rider.state, p = st.position; this.leaps = this.land.leaps(p);
    if (this.course) { const [x, s] = this.path.to(p), c = this.course; if (s < c.to + 14 && s > -40 && abs(x) < 75) return; this.course = null; this.rest = 5 + 6 * Math.random(); }
    if ((this.rest -= 0.2) > 0 || st.speed < 7 || this.land.busy(p)) return; const want = FOR[this.next()?.id], all = ['gates', 'wall', 'boards'].filter((k) => this.knows({ gates: 'beat', wall: 'wall', boards: 'toss' }[k])), kind = want ?? all[Math.floor(Math.random() * all.length)] ?? null; this.rest = 1.6; if (!kind) return;
    const c = this.plan(kind === this.last && all.length > 1 && !want ? all.find((k) => k !== kind) : kind); if (!c) return; this.last = c.walls.length ? 'wall' : c.rows.length ? 'gates' : 'boards'; this.course = c; this.lay = c; this.path = c.way; this.shown = ''; this.open();
  }
  plan(kind) { const { position: p, velocity: v } = this.rider.state; return course(p.x, p.z, heading(v, this.land.downhill(p.x, p.z)), kind, this.land); }
  /** A way for a rival out there: straight on for as far as there is nothing in it; and whether that is far enough for a race. */
  openWay() {
    const p = this.rider.state.position, dir = heading(this.rider.state.velocity, this.land.downhill(p.x, p.z)), self = this, _a = new V(); let best = null, far = -1;
    for (const a of [0, 0.2, -0.2, 0.4, -0.4]) { const w = way(p.x, p.z, { x: dir.x * Math.cos(a) + dir.z * Math.sin(a), z: dir.z * Math.cos(a) - dir.x * Math.sin(a) }, this.land.level); let s = 0; while (s < RACE + 20) { w.point(0, s + 20, _a); if (this.land.shut(_a.x, _a.z, true)) break; s += 20; } if (s > far) { far = s; best = w; } if (s > RACE) break; }
    return Object.assign(best, { far, length: 1e9, centre: () => 0, half: () => 400, get jumps() { return self.leapsOn(best); }, things: (s) => self.trees().filter((t) => !t.down).map((t) => { const [x, at] = best.to(t); return { x, s: at, r: t.r ?? 0.4 }; }).filter((t) => t.s > s - 2 && t.s < s + 32) });
  }
  /** The jumps of the open land, along a way of hers. */
  leapsOn(w) { return (this.leaps ?? []).filter((f) => f.dir.x * w.dir.x + f.dir.z * w.dir.z > 0.8).map((f) => { const [x, s] = w.to(f); return { x, s, high: f.high, type: f.type }; }); }
  meet(kind) { const p = this.rider.state.position, w = this.openWay(); this.rival.way = w; return this.rival.start(0, 0, this.rider.state.speed, kind === 'race' && w.far < RACE ? 'battle' : kind); }
  next() { const { lessons } = this; return lessons.now?.l ?? (lessons.want ? LESSONS.find((q) => q.id === lessons.want) : lessons.next); }
  mode(on) { this.tricks.double = on ? 2 : 1; document.body.classList.toggle('lily-mode', on); }

  // ---------------------------------------------------------------- what there is round her
  things() { return this.where() === 'hill' ? this.obstacles() : this.trees(); }
  springs() {
    const out = this.cabins(_p.copy(this.rider.state.position)); if (this.rival.state) { const p = this.spot(this.rival); out.push({ x: p.x, y: p.y + 1.5, z: p.z, r: 0.5, kind: 'rival', hit: () => this.rival.fall() }); }
    if (this.where() !== 'yard' && this.knows('toss')) for (const b of this.props.boards) if (!b.down) out.push({ x: b.p.x, y: b.p.y + 2.2, z: b.p.z, r: 0.5, kind: 'sign' }); return out;
  }
  anchors() { const p = this.rider.state.position, out = []; for (const t of this.things()) if (abs(t.x - p.x) < 28 && abs(t.z - p.z) < 30 && ['tree', 'tower', 'snag'].includes(t.kind)) { t.top = t.y + (t.kind === 'tree' ? 4 * t.size : 0.92 * t.tall); if (t.kind !== 'tree' || t.size > 0.55) out.push(t); } return out; }
  /** The walls she could be at in a moment, looked up ten times a second. */
  faces() {
    const p = this.rider.state.position, v = this.rider.state.velocity, out = [], land = this.where() !== 'yard'; if (land && this.knows('wall')) for (const w of this.props.walls) if (abs(p.x - w.a.x) < 45 && abs(p.z - w.a.z) < 45) out.push(w);
    for (const t of this.things()) if ((t.kind === 'rock' || t.kind === 'split') && !t.down && t.tall > 1.25 && hypot(t.x - p.x, t.z - p.z) < 9 + 0.2 * hypot(v.x, v.z)) out.push({ x: t.x, y: t.y, z: t.z, r: t.r, tall: t.tall });
    if (this.where() === 'yard') out.push(...this.boxes(p)); this.close = out;
  }
  spot(r, out = new V()) { this.rival.way.point(r.x, r.s, out); out.y += r.y; return out; }
  targets() {
    const out = [], where = this.where(); if (where !== 'yard') { for (const b of this.props.boards) if (!b.down) out.push(Object.assign(b.target, { hit: () => this.props.knock(b) })); if (where === 'hill') out.push(...this.pins()); } else out.push(...this.crowd());
    if (this.rival.on_ && this.rival.state === 'go' && !this.rival.down) { const r = this.rival, p = this.spot(r), q = r.way.point(r.x, r.s + 1, new V()).setY(r.way.point(r.x, r.s + 1, _p).y + r.y).sub(p).multiplyScalar(r.v).addScaledVector(r.way.e, r.vx); out.push({ x: p.x, y: p.y + 0.95, z: p.z, vx: q.x, vy: q.y, vz: q.z, r: 0.55, high: 1, near: true, kind: 'rival', hit: () => r.fall() }); } return out;
  }
  way() { const T = this.terrain, near = []; return { ...this.hill, get length() { return T.length; }, centre: (s) => T.centre(s), half: (s) => T.half(s), get jumps() { return this.of.jumps ?? []; }, of: this, things: (s) => { near.length = 0; for (const t of T.things) if (!t.down && t.s > s - 2 && t.s < s + 32) near.push({ x: t.x, s: t.s, r: t.kind === 'rock' ? 0.5 * t.size : 0.4 }); if (this.knows('wall')) for (const w of this.lay.walls) if (w.a.s < s + 32 && w.b.s > s) near.push({ x: w.a.x + w.side, s: Math.max(w.a.s, s + 1), r: 1.6 }); return near; } }; }
  ahead() {
    if (this.where() === 'wild') {
      const st = this.rider.state, p = st.position, v = st.velocity, l = hypot(v.x, v.z) || 1, w = way(p.x, p.z, { x: v.x / l, z: v.z / l }, () => 0), jump = this.leapsOn(w).some((j) => j.s > 30 && j.s < 78 && abs(j.x) < 13), wall = this.props.walls.some((q) => { const [x, s] = w.to(q.a); return s > 25 && s < 90 && abs(x) < 25; });
      return { jump, roof: false, rail: false, wall, men: false, boards: this.props.boards.filter((b) => { if (b.down) return false; const [x, s] = w.to(b.p); return s > 12 && s < 150 && abs(x) < 40; }).length, trees: this.trees().filter((t) => { if (t.down || t.kind !== 'tree') return false; const [x, s] = w.to(t); return s > 6 && abs(x) < 16; }).length * 2, speed: st.speed * 3.6 };
    }
    const s = this.s, x = this.rider.state.position.x, near = (at, a = 34, b = 78) => at - s > a && at - s < b, jump = (this.jumps ?? []).find((j) => near(j.s) && abs(j.x - x) < 13); let trees = 0; for (const t of this.terrain.things) if (!t.down && t.kind === 'tree' && near(t.s, 15, 130) && abs(t.x - x) < 18) trees++;
    return { jump: jump && jump.type !== 'drop', roof: jump?.type === 'roof', rail: this.lines().some((l) => l.kind !== 'cable' && l.kind !== 'fence' && near(l.from) && abs(l.at[0][0] - x) < 12), wall: this.props.walls.some((w) => near(w.s, 28, 90)), men: this.terrain.racks.some((r) => near(r[0].s) && abs(r[0].x - x) < 13), boards: this.props.boards.filter((b) => !b.down && near(b.s, 12, 170)).length, trees, speed: this.rider.state.speed * 3.6 };
  }
  leapAhead() { const p = this.rider.state.position; return this.leapsOn({ ...way(p.x, p.z, heading(this.rider.state.velocity, this.land.downhill(p.x, p.z)), () => 0) }).some((j) => j.s > 30 && j.s < 120 && abs(j.x) < 18); }
  /** Is there what it takes to learn it, a little way on? */
  possible(l) {
    if (this.where() === 'wild') { if (this.land.busy(this.rider.state.position)) return false; const w = this.course && this.path.to(this.rider.state.position), set = (list) => !!w && list.length > 0 && w[1] > 8 && this.course.from - w[1] > 15; return { wall: () => set(this.lay.walls), beat: () => set(this.lay.rows), toss: () => set(this.lay.boards), plant: () => this.leapAhead(), slam: () => this.leapAhead(), hook: () => this.anchors().length > 1, bounce: () => this.anchors().length > 1 }[l.id]?.() ?? true; }
    const s = this.s, on = (list, a, b) => list.some((q) => q - s > a && q - s < b); if (s > this.terrain.length - 330) return false;
    return { wall: () => on(this.lay.walls.map((w) => w.a.s), 80, 300) && !this.lay.walls.some((w) => w.a.s - s < 40 && w.b.s > s - 10), beat: () => on(this.lay.rows.map((r) => r[0].s), 70, 330), toss: () => this.lay.boards.filter((b) => b.s - s > 50 && b.s - s < 330).length > 2, plant: () => on(this.jumps.map((j) => j.s), 40, 260), slam: () => on(this.jumps.map((j) => j.s), 30, 260), dare: () => true, rival: () => s < this.terrain.length - RACE - 110 }[l.id]?.() ?? true;
  }

  // ---------------------------------------------------------------- before each step of the physics
  /** `keys`: { shift, shiftDown, hook, hookDown, toss, bank, lily }; `may`: she is on a run, nobody is asking her for anything else. */
  step(dt, keys, { may, on, s }) {
    const { rider, moves, flow, tricks, lessons } = this, st = rider.state, where = this.where(), wild = where === 'wild'; if (where !== this.was) this.arrive(where); this.s = s; if (!on) { moves.press = null; return; } if (may) this.run += dt;
    lessons.update(dt, may && where !== 'yard' && !this.quiet && !this.dares.now && !this.rival.state && this.canTeach(), this.points()); if (this.lessons.now && where === 'yard') lessons.stop(); if (wild) this.roam(dt);
    if ((this.nearest = (this.nearest ?? 0) - dt) <= 0) { this.nearest = 0.08; this.faces(); }
    const hold = moves.shift(dt, keys.shift, keys.shiftDown) || (keys.boost && st.grounded); if (keys.hook) moves.throw(); if (!keys.hookDown && moves.hook) moves.let();
    const push = flow.update(dt, hold, st.speed, st.grounded); if (push && !rider.calm) { rider.applyImpulse(_p.copy(st.velocity).normalize().multiplyScalar(push * dt * st.mass)); rider.rush = Math.max(rider.rush ?? 0, 0.4); if (flow.rushing && (this.spent = (this.spent ?? 0) + dt) > 0.6) { this.spent = 0; this.lessons.did('rushed'); } } else this.spent = 0;
    if (where === 'hill') { const x = st.position.x, vx = st.velocity.x, far = abs(x) - 44; if (far > 0 && x * vx > 0) rider.applyImpulse(_p.set(-Math.sign(x) * min(1, far / 10) * min(80, 8 * abs(vx)) * dt * st.mass, 0, 0)); } // faster than anybody was before, and still not off the side of the mountain
    if (keys.toss && this.knows('toss') && !moves.held) this.toss.throw(st.position, st.velocity, !st.grounded); this.toss.update(dt);
    if (keys.bank && tricks.stop()) this.on('stopped'); if (keys.lily) flow.lily();
    if (where !== 'yard') {
      if (!wild) this.beat.update(dt, st.position.x, s, this.count()); else if (this.course) { const [x, at] = this.path.to(st.position); this.beat.update(dt, x, at, this.count()); if (!this.dares.now) this.dares.n = 0; } this.dares.update(dt, may && (this.knows('dare') && !(lessons.now && lessons.now.l.id !== 'dare')) && !this.rival.state && !moves.held && (wild ? this.run > 10 : s < this.terrain.length - 190), () => this.ahead(), (id) => this.knows(id)); if (lessons.now?.l.id === 'dare' && !this.dares.now) { this.dares.rest = min(this.dares.rest, 1); this.dares.n = 0; }
      if (wild && !this.rival.state && this.rival.n) { this.rival.n = 0; this.rival.rest = 60 + 50 * Math.random(); } if (!this.rival.state && !wild) this.rival.way = this.trail;
      if (wild && !this.rival.state) { this.rival.rest -= dt; if (may && this.rival.rest < 0 && lessons.knows('rival') && !lessons.now && !this.dares.now && this.run > 25 && st.speed > 7) { this.meet(this.rival.met % 2 ? 'battle' : 'race'); } } const at = this.rival.way.to(st.position); this.rival.at = at[1];
      if (this.rival.state || !wild) this.rival.update(dt, { s: at[1], x: at[0], v: st.speed, high: st.grounded ? 0 : this.high(st.position) }, may && this.lessons.knows('rival') && !lessons.now && !this.dares.now && this.run > 14 && (this.lucky ??= Math.random() < 0.62)); if (st.speed * 3.6 > 108) this.dares.see('speed', st.speed * 3.6);
    } else if (this.rival.state) { this.rival.state = null; this.props.finish(null); this.dares.now = null; } else if (this.dares.now) this.dares.now = null;
  }
  /** The next lesson that can be had here. */
  canTeach() { const { lessons } = this, l = lessons.want ? LESSONS.find((q) => q.id === lessons.want) : lessons.next; return !!l && this.rider.state.speed > 4 && this.possible(l); }

  // ---------------------------------------------------------------- what comes of it
  moved(what, v) {
    if (what === 'bounce') { v.thing?.hit?.(); } this.on(what, v); const is = { revert: 'revert', wall: null, unwall: v?.t > 0.35 ? 'wall' : null, kick: 'wall', bounce: 'bounce', crash: 'crash', unplant: 'plant', unhook: v?.t > 0.35 ? 'hook' : null }[what]; if (!is) return;
    this.lessons.did(is); this.dares.see('moved', is); if (is !== 'revert') this.flow.add({ crash: 'slam' }[is] ?? is);
  }
  /** From Tricks.js, by way of main.js. */
  news(what, v, m) {
    if (what === 'landed') { const names = v.items.map((i) => i.label), n = v.items.filter((i) => !i.bonus).length; for (const i of v.items) if (!i.counted) { i.counted = true; if (!i.bonus) this.flow.add(i.kind === 'wild' ? 'wild' : 'trick', min(4, 0.6 + (i.points ?? 0) / 500)); } this.dares.see('landed', [...names, ...v.items.map((i) => i.name)], n); }
    else if (FEAT[what]) { this.flow.add(what); if (what === 'near') this.dares.see('near'); } else if (what === 'moved' && v === 'drag') { this.lessons.did('drag'); this.flow.add('drag'); } else if (what === 'rail') { this.dares.see('rail'); this.flow.add('trick'); } else if (what === 'strike') { this.dares.see('strike'); this.flow.add('special'); }
    else if (what === 'banked') { if (v.hand) { this.lessons.did('banked'); this.flow.add('bank'); } this.rival.scored(v.score); if (v.lost > 800) this.on('lostIt', v.lost); }
  }
  beats(what, n) { if (what === 'hit') { this.tricks.moved('gate', n); this.flow.add('gate'); this.lessons.did('gate'); } else if (what === 'whole') { this.tricks.moved('line'); this.flow.add('special', 2); } this.on(`beat-${what}`, n); }
  thrown(what, b, t) {
    if (what === 'hit') { const air = !!b.up; this.tricks.moved('hit', 1, air ? 250 : 0); if (air && this.tricks.combo) this.tricks.combo.items.at(-1).label = 'Snowball from the air'; this.flow.add('hit', air ? 2 : 1); if (t.kind === 'board') this.lessons.did('hit'); this.dares.see('moved', 'hit', air ? 'air' : ''); } this.on(`toss-${what}`, { b, t });
  }
  dared(what, d) {
    if (what !== 'dared' && this.where() === 'wild') this.dares.rest = 34;
    if (what === 'dared') { if (this.lessons.now?.l.id !== 'dare') this.on('dared', d); } else { this.card.end({ kind: what === 'done' ? 'Dare done' : 'Dare missed', name: d.text, how: what === 'done' ? 'won' : 'lost', line: what === 'done' ? `+${num(DARE.prize)}` : undefined }); if (what === 'done') { this.prize(DARE.prize); this.flow.add('dare'); this.on('dareDone', d); this.lessons.did('dared'); } else this.on('dareMissed', d); }
  }
  prize(n) { this.pay(n * this.tricks.double); }
  rivals(what, r) {
    if (what === 'go' && r.kind === 'race') this.props.finish({ s: r.flag, x: r.way.centre(r.flag) }, r.way); if (what === 'shoved') { this.tricks.moved('shove'); this.flow.add('hit'); }
    if (what === 'won' || what === 'lost') { const prize = r.kind === 'race' ? 3000 : 3500; this.card.end({ kind: what === 'won' ? 'You won' : 'You lost', name: `“${THEY[r.who][what === 'won' ? 'lost' : 'won'].replace(/\*/g, '')}”`, line: what === 'won' ? `+${num(prize)}` : undefined, how: what }, 3.4); if (what === 'won') { this.prize(prize); this.flow.add('rival'); } if (r.kind === 'battle') this.props.finish(null); this.lessons.did(what === 'won' ? 'met' : 'none'); if (what === 'lost' && this.lessons.now?.l.id === 'rival') { this.lessons.stop(); } }
    if (what === 'gone') this.props.finish(null); this.on(`rival-${what}`, r);
  }
  taught(what, l) {
    this.open(); if (what === 'start') { if (l.id === 'flow') this.flow.level = Math.max(this.flow.level, 0.55); if (l.id === 'lily') this.flow.level = Math.max(this.flow.level, 0.7); if (l.id === 'rival') this.where() === 'wild' ? this.meet('race') : this.rival.start(this.s, this.rider.state.position.x, this.rider.state.speed, 'race'); if (l.id === 'dare') { this.dares.n = 0; this.dares.rest = 1.5; } }
    if (what === 'learnt') { this.card.end({ kind: 'Learnt', name: l.name, line: l.does, how: 'won' }, 4.2); this.keep(this.lessons.kept); } this.on(`lesson-${what}`, l);
  }

  // ---------------------------------------------------------------- before each picture
  frame(dt, { camera, still, riding }) {
    const { moves, lessons } = this, out = this.where() !== 'yard'; this.props.group.visible = out;
    if (!riding && this.flow.mode) { this.flow.reset(); this.mode(false); this.on('lilyCut'); }
    this.aim = riding && lessons.now?.l.id !== 'rival' ? moves.hook ? null : moves.seek() : null; this.props.update(dt, { line: this.beat, rows: this.knows('beat'), hook: moves.hook, hand: this.hand(_p), aim: this.aim, camera, still });
    this.rivalView.update(dt, out ? this.rival : { state: null }, this.rival.way, this.rival.way === this.trail ? this.slope.normal : UP); this.bar.update(this.flow, this.touch() ? 'Lily Mode' : '1: Lily Mode'); this.card.update(dt, riding ? this.says() : null);
  }
  says() {
    const { lessons, dares, rival } = this, l = lessons.now; if (dares.now) return { kind: l ? `Lesson: ${l.l.name}` : 'Dare', name: dares.now.text, left: dares.now.left / dares.now.secs };
    if (rival.on_) { const who = NAMED[rival.who]; if (rival.state === 'in') return { kind: rival.kind === 'race' ? 'Race to the flag' : 'Trick battle', name: `“${THEY[rival.who][rival.kind]}”`, line: who }; if (rival.kind === 'race') return { kind: 'Race to the flag', name: rival.s > rival.at ? `${Math.max(1, Math.round(rival.s - rival.at))} m behind` : `${Math.max(1, Math.round(rival.at - rival.s))} m ahead`, left: Math.max(0, Math.min(1, 1 - (rival.flag - rival.at) / RACE)) }; return { kind: 'Trick battle', name: `You ${num(rival.mine)}`, line: `${who}: ${num(rival.points)}`, left: rival.left / BATTLE }; }
    if (l) { const k = this.touch() ? l.l.thumbs : l.l.keys; return { kind: `Lesson: ${l.l.name}`, name: k || l.l.how, line: k ? l.l.how : l.l.does, n: l.n, of: l.l.times, left: 1 - l.t / LONG }; } return null;
  }
  /** For thumbs: the few buttons that mean something this moment, the most pressing first. */
  buttons() {
    const { moves, flow, tricks, rider } = this, s = rider.state, out = [], add = (id, code, text, when) => { if (when && this.knows(id)) out.push([code, text]); }, up = !s.grounded && !rider.grind.on, now = this.lessons.now?.l.id;
    add('lily', 'Digit1', 'Lily Mode', flow.full && !flow.mode); add('hook', 'Semicolon', 'Hook', !!moves.hook || (!!this.aim && (up || now === 'hook' || this.aim.top - s.position.y > 2))); add('plant', 'ShiftLeft', 'Plant', up && moves.atLip); add('slam', 'ShiftLeft', 'Slam', up && !moves.atLip && this.high(s.position) > 2); add('bank', 'Enter', 'Bank', !up && !!tricks.combo && tricks.total > 400);
    add('flow', 'KeyZ', 'Boost', !up && (flow.level > 0.25 || flow.rushing || flow.mode)); add('toss', 'KeyF', 'Throw', !!this.toss.aim(s.position, s.velocity)); add('switch', 'ShiftLeft', 'Revert', !up && (s.stance < 0 || !!tricks.combo || now === 'switch') && !out.some((b) => b[0] === 'ShiftLeft')); return out.slice(0, 3);
  }
}
