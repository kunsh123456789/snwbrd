import * as THREE from 'three';
import { Kit, picture } from './bays/Kit.js';
import { DRAWERS, PARTS, buildPart } from './parts.js';
import { SortGame, KINDS, LIVES, LIL } from './SortGame.js';
import { SORTING } from './lines.js';
import './sorting.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const nice = (n) => Math.floor(n).toLocaleString('en'), plain = (t) => t.replace(/\*/g, ''), { clamp, lerp } = THREE.MathUtils, _v = new THREE.Vector3(), _w = new THREE.Vector3(), _box = new THREE.Box3();
export const COLOURS = { speed: '#e9574a', grip: '#2f9a8f', air: '#4f9fe0', weight: '#c4933f', bounce: '#7fb244', show: '#e2648f', wacky: '#9a6fe0', used: '#8b8579' };
const MID = 0.25, DOWN = -3.1, WIDE = 0.8, TALL = 0.5, DEEP = 0.62;     // the middle of the arena, how far under the floor it is kept, and a crate
const name = (id) => DRAWERS.find((d) => d.id === id).name;

/** The sorting belt: kept under the big empty floor of the basement, and up it comes when the red button is pressed. The rules are in SortGame.js. */
export class SortBelt {
  /** `lab`: whose basement it is. `best()`: his best so far. `onDone({ score, sorted, run, won, best })`. */
  constructor(lab, bay) {
    Object.assign(this, { lab, bay, on: false, risen: 0, game: null, best: () => 0, onDone: () => {}, models: new Map(), flying: [], turn: {} });
    this.rig = new THREE.Group(); this.rig.position.y = DOWN; this.rig.visible = false; this.build(); bay.group.add(this.rig); this.page();
  }

  // ------------------------------------------------------------ what it looks like
  build() {
    const k = new Kit(), IRON = '#454b54', L = this.long = 5.2; // the belt is as long as that, along x, round its own middle
    k.box([L, 0.05, 0.62], '#23242b', { at: [0, -0.06, 0], soft: 0.01 }); for (const s of [-1, 1]) { k.box([L + 0.1, 0.13, 0.05], '#e0a02c', { at: [0, -0.04, s * 0.34], soft: 0.01 }); for (let i = 0; i < 13; i++) k.box([0.12, 0.131, 0.052], '#23242b', { at: [-L / 2 + 0.2 + i * 0.4, -0.04, s * 0.34], rot: [0, 0, 0], soft: 0.002 }); k.cyl(0.075, 0.075, 0.64, IRON, { at: [s * L / 2, -0.05, 0], rot: [Math.PI / 2, 0, 0], mat: 'metal' }); }
    this.belt = new THREE.Group(); this.belt.add(k.build()); const slat = new Kit().box([0.035, 0.012, 0.6], '#5a5f6b', { soft: 0.003 }).build(); this.slats = Array.from({ length: 26 }, () => { const s = slat.clone(); s.position.y = -0.03; this.belt.add(s); return s; }); this.rig.add(this.belt);
    const bin = new Kit().box([0.5, 0.42, 0.5], '#3a3f49', { at: [0, 0.21, 0], soft: 0.02 }).box([0.42, 0.02, 0.42], '#15161b', { at: [0, 0.421, 0] }).build(); this.bin = bin; this.rig.add(bin); // where they end up otherwise
    this.legs = new Kit().box([0.09, 1, 0.09], IRON, { at: [0, 0.5, 0], mat: 'metal' }).build(); this.props = [-1, 1].map((s) => { const g = this.legs.clone(); g.userData.s = s; this.rig.add(g); return g; });
    this.rack = new Kit().box([2.9, 0.05, 0.7], '#6b4a34', { skin: 'wood', at: [0, 0, 0] }).build(); this.shelves = [0, 1, 2].map(() => { const s = this.rack.clone(); this.rig.add(s); return s; });
    this.crates = Object.fromEntries(KINDS.map((id, i) => {
      const c = new THREE.Group(), q = new Kit(), W = '#b28a58', t = 0.035; q.box([WIDE, 0.03, DEEP], W, { skin: 'wood', at: [0, 0.015, 0] }); for (const s of [-1, 1]) { q.box([t, TALL, DEEP], W, { skin: 'wood', at: [s * (WIDE - t) / 2, TALL / 2, 0], vary: 0.06 }).box([WIDE, TALL, t], W, { skin: 'wood', at: [0, TALL / 2, s * (DEEP - t) / 2], vary: 0.06 }); for (const z of [-1, 1]) q.box([0.05, TALL + 0.02, 0.05], '#7a5236', { at: [s * (WIDE / 2 - 0.02), TALL / 2, z * (DEEP / 2 - 0.02)] }); } q.box([WIDE - 0.08, 0.02, DEEP - 0.08], '#15100c', { at: [0, 0.2, 0] });
      c.add(q.build()); const sign = picture(400, 200, WIDE - 0.1, (WIDE - 0.1) / 2, (x, w, h) => { x.fillStyle = '#f8f1ea'; x.fillRect(0, 0, w, h); x.fillStyle = COLOURS[id]; x.fillRect(10, 10, w - 20, h - 20); x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '800 86px Unbounded,"Arial Black",sans-serif'; x.fillText(name(id), w / 2, 96, w - 44); x.font = '800 62px Unbounded,"Arial Black",sans-serif'; x.fillStyle = '#23151a'; x.fillText(String(i + 1), w / 2, 172); }, { glow: true });
      sign.position.set(0, TALL / 2, DEEP / 2 + 0.012); c.add(sign); c.userData = { id, i, bump: 0, glow: 0, sign, x: 0, y: 0, z: 0, up: 0 }; this.rig.add(c); return [id, c];
    }));
    this.mark = new Kit().cyl(0.055, 0.001, 0.11, '#ffd76b', { sides: 4, at: [0, 0, 0] }).build(); this.mark.visible = false; this.rig.add(this.mark);
    // what is to be seen of it while it is put away: a hatch in the floor, and a button that asks for it
    const h = new Kit(); for (const z of [-3.0, 0.1]) for (let i = 0; i < 14; i++) h.box([0.36, 0.008, 0.09], i % 2 ? '#23242b' : '#e0a02c', { at: [MID - 2.4 + i * 0.37, 0.005, z], soft: 0.001 }); h.box([0.03, 0.006, 3.0], '#23242b', { at: [MID, 0.004, -1.45] });
    this.bay.group.add(h.build()); const bx = 0.95, bz = -3.3, post = this.post = new THREE.Group(); this.bay.group.add(post); post.add(new Kit().cyl(0.13, 0.16, 0.05, IRON, { at: [bx, 0.025, bz], mat: 'metal' }).cyl(0.035, 0.035, 0.82, IRON, { at: [bx, 0.43, bz], mat: 'metal' }).box([0.3, 0.16, 0.26], '#e0a02c', { at: [bx, 0.88, bz], rot: [0.35, 0, 0], soft: 0.02 }).build());
    this.key = new Kit().cyl(0.085, 0.08, 0.05, '#e02f28', { sides: 32, skin: 'enamel' }).build(); this.key.position.set(bx, 0.975, bz + 0.035); this.key.rotation.x = 0.35; post.add(this.key);
    const note = picture(420, 210, 0.42, 0.21, (x, w, hh) => { x.fillStyle = '#f8f1ea'; x.fillRect(0, 0, w, hh); x.fillStyle = '#23151a'; x.textAlign = 'center'; x.font = '800 62px Unbounded,"Arial Black",sans-serif'; x.fillText('SORT', w / 2, 88, w - 40); x.fillText('MY PARTS', w / 2, 164, w - 40); }, { glow: true }); note.position.set(bx, 0.66, bz + 0.1); post.add(note);
    this.bay.item('sorter', 'Sorting belt', [bx, 0.55, bz], [0.55, 1.15, 0.55], () => { this.pressed = 1; this.open(); return false; });
  }
  /** Where everything is: one row in a wide window, a rack of three in a tall one. */
  lay() {
    const tall = this.tall = this.lab.size.w / this.lab.size.h < 0.85, n = this.game?.crates.length ?? 3, per = tall ? [3, 2, 2] : [n]; this.shown = n; let i = 0;
    this.high = tall ? 2.12 : 1.02; this.at = tall ? -1.5 : -1.95; this.span = tall ? 2.75 : 5.2; this.belt.position.set(MID, this.high, this.at); this.belt.scale.x = this.span / this.long; this.bin.position.set(MID + this.span / 2 + (tall ? 0.12 : 0.42), tall ? this.high - 0.62 : 0, this.at); this.bin.visible = !tall;
    for (const g of this.props) { g.position.set(MID + g.userData.s * (this.span / 2 - 0.12), 0, this.at); g.scale.y = this.high - 0.08; } this.shelves.forEach((s, r) => { s.visible = tall; s.position.set(MID, 1.28 - r * 0.64 - 0.03, -1.0); });
    KINDS.forEach((id) => { this.crates[id].userData.used = false; }); per.forEach((many, r) => { const here = KINDS.slice(i, Math.min(n, i + many)); i += many; here.forEach((id, j) => { const u = this.crates[id].userData; u.used = true; u.x = MID + (j - (here.length - 1) / 2) * 0.92; u.y = tall ? 1.28 - r * 0.64 : 0; u.z = tall ? -1.0 : -0.72; }); });
    const t = 2 * Math.tan(THREE.MathUtils.degToRad(20)) * this.lab.size.w / this.lab.size.h, far = tall ? 3.05 / t : Math.max(4.6, 6.3 / t, (n * 0.92 + 0.25) / t + 1.55), mid = tall ? 1.5 : 0.95; this.eye = { from: new THREE.Vector3(this.bay.x + MID, this.bay.y + mid + far * (tall ? 0.1 : 0.27), this.at + far), to: new THREE.Vector3(this.bay.x + MID, this.bay.y + mid + (tall ? 0.12 : 0), -1.1) };
  }
  model(id) {
    if (!this.models.has(id)) { const { model } = buildPart(id), g = new THREE.Group(), size = _box.setFromObject(model).getSize(_v), s = Math.min(4.5, 0.58 / Math.max(size.x, size.y, size.z)), c = _box.getCenter(_w); model.position.set(-c.x * s, -_box.min.y * s, -c.z * s); model.scale.setScalar(s); g.userData.high = size.y * s; g.add(model); this.models.set(id, g); }
    return this.models.get(id).clone(true);
  }

  // ------------------------------------------------------------ the page over it
  page() {
    const r = this.root = el('section', null, document.body); r.id = 'sorting'; r.setAttribute('aria-label', 'Sorting belt');
    const top = el('div', 'top', r); this.points = el('b', 'points', top, '0'); this.combo = el('span', 'combo', top); this.hearts = el('span', 'lives', top); this.aim = el('span', 'aim', top); this.quit = el('button', 'quit', top, 'Leave'); this.quit.type = 'button'; this.quit.addEventListener('click', () => { this.quit.blur(); this.close(); });
    const tag = this.tag = el('div', 'part', r); this.title = el('b', null, tag); this.about = el('span', null, tag); this.quote = el('p', 'quote', r); this.quote.setAttribute('role', 'status'); this.pops = el('div', 'pops', r); this.pops.setAttribute('aria-hidden', 'true');
    const card = this.card = el('div', 'card', r); this.head = el('h2', null, card); this.words = el('p', null, card); this.sums = el('p', 'sums', card); const acts = el('div', 'acts', card); this.play = el('button', 'main', acts, 'Start'); this.play.type = 'button'; this.play.addEventListener('click', () => this.begin()); const off = el('button', null, acts, 'Leave'); off.type = 'button'; off.addEventListener('click', () => this.close());
    addEventListener('keydown', (e) => {
      if (!this.on || e.metaKey || e.ctrlKey || e.altKey) return; const button = document.activeElement?.closest?.('#sorting button'); if (e.code === 'Tab') { e.stopImmediatePropagation(); return; }
      if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) this.close(); return; }
      e.stopImmediatePropagation(); const go = e.code === 'Enter' || e.code === 'Space'; if (go && button) { if (e.repeat || this.rest > 0) e.preventDefault(); return; } e.preventDefault(); if (e.repeat) return;
      if (!this.playing) { if (go && this.rest <= 0) this.begin(); return; } const n = /^(Digit|Numpad)([1-7])$/.exec(e.code)?.[2]; if (n) this.send(this.game.front, KINDS[n - 1]);
    }, true);
  }
  get playing() { return !!this.game && !this.game.over; }
  say(list, secs = 2.6) { const l = Array.isArray(list[0]) ? list[(this.turn[list[0][0]] = (this.turn[list[0][0]] ?? Math.floor(Math.random() * list.length) - 1) + 1) % list.length] : list; this.quote.textContent = `Lily: ${plain(this.lab.call(l[0]))}`; this.quote.classList.add('on'); this.hush = secs; }
  pop(text, at, bad = false) { this.lab.screen(at, _w); const p = el('i', bad ? 'bad' : null, this.pops, text); p.style.left = `${_w.x}px`; p.style.top = `${_w.y}px`; setTimeout(() => p.remove(), 900); }

  open() {
    if (this.on || !this.lab.below || this.lab.tale) return; this.on = true; this.game = null; this.rest = 0.3; document.body.classList.add('sorting'); this.root.classList.add('on'); this.rig.visible = true; this.lay(); this.lab.sound.rec('ratchet', 0.5, 0.6); this.lab.sound.rec('metal', 0.4, 0.5);
    const touch = matchMedia('(pointer: coarse)').matches; this.ask('Sort my parts', touch ? 'Tap a crate to throw the first part in, or drag any part where it belongs. Three mistakes and you are out.' : 'Press the number of a crate, or click it, to throw the first part in. Or drag any part where it belongs. Three mistakes and you are out.', this.best() ? `Your best ${nice(this.best())}. Lily's ${nice(LIL)}.` : `Lily's ${nice(LIL)}.`, 'Start'); this.show();
  }
  ask(head, words, sums, play) { this.head.textContent = head; this.words.textContent = words; this.sums.textContent = sums; this.play.textContent = play; this.card.classList.add('on'); this.play.focus({ preventScroll: true }); }
  begin() { this.clear(); this.game = new SortGame(Object.entries(PARTS).map(([id, d]) => ({ id, drawer: d.drawer })), (what, it, kind) => this.news(what, it, kind)); this.card.classList.remove('on'); document.activeElement?.blur?.(); this.lay(); this.told = false; this.say(SORTING.start, 3.4); [0, 4, 7].forEach((n, i) => this.lab.sound.tone(523 * 2 ** (n / 12), 523 * 2 ** (n / 12), 0.12, 0.05, 'triangle', i * 0.07)); this.show(); }
  clear() { for (const o of [...(this.game?.belt ?? []), ...this.flying]) if (o.body) this.rig.remove(o.body); this.flying = []; this.held = null; this.game = null; }
  /** Told once a game, whether it was played out or left. */
  tell() { const g = this.game; if (!g || this.told) return null; this.told = true; const best = this.best(), o = { score: g.score, sorted: g.sorted, run: g.best, won: g.score > LIL, best: g.score > best }; this.onDone(o); return { ...o, was: best }; }
  close() {
    if (!this.on) return; const o = this.tell(); this.on = false; this.clear(); this.root.classList.remove('on'); this.card.classList.remove('on'); this.quote.classList.remove('on'); document.body.classList.remove('sorting'); document.activeElement?.blur?.(); this.lab.sound.rec('ratchet', 0.4, 0.5); this.lab.arrive();
    if (this.after) { this.lab.aside(this.after); this.after = null; } else if (o?.sorted) this.lab.aside(this.lab.turn('sorting', SORTING.lost));
  }

  // ------------------------------------------------------------ what happens
  news(what, it, kind) {
    const { sound } = this.lab, g = this.game;
    if (what === 'new') { it.body = this.model(it.id); it.body.userData.spin = Math.random() * 6; if (it.gold) { it.halo = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.014, 8, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd76b', toneMapped: false })); it.body.add(it.halo); } this.rig.add(it.body); }
    else if (what === 'right') { sound.tone(660 * 2 ** (Math.min(12, g.run) / 12), 880 * 2 ** (Math.min(12, g.run) / 12), 0.1, 0.06, 'triangle'); if (it.gold) [784, 988, 1319].forEach((f, i) => sound.tone(f, f, 0.12, 0.05, 'square', 0.06 + i * 0.07)); this.fling(it, kind, true); if (g.run % 10 === 0) this.say(SORTING.streak); }
    else if (what === 'wrong') { sound.tone(190, 110, 0.28, 0.1, 'sawtooth'); this.fling(it, kind, false); this.crates[it.drawer].userData.glow = 1.6; this.pop(`That's ${name(it.drawer)}`, this.crates[it.drawer].getWorldPosition(_v).setY(_v.y + TALL + 0.1), true); this.say(SORTING.wrong); }
    else if (what === 'missed') { sound.tone(240, 90, 0.35, 0.1, 'sawtooth'); if (this.held === it) this.held = null; this.fly(it, _w.set(this.bin.position.x, this.bin.position.y + 0.1, this.bin.position.z), 0.45, 'gone'); this.crates[it.drawer].userData.glow = 1.6; this.pop(name(it.drawer), this.crates[it.drawer].getWorldPosition(_v).setY(_v.y + TALL + 0.1), true); this.say(SORTING.missed); }
    else if (what === 'more') { this.lay(); sound.rec('wood', 0.6, 0.8); [523, 659, 784].forEach((f, i) => sound.tone(f, f, 0.12, 0.05, 'square', i * 0.08)); this.say(SORTING.more, 3); }
    else if (what === 'life') { this.pop('+1', it.body.getWorldPosition(_v)); sound.tone(784, 1568, 0.3, 0.07, 'triangle'); }
    else if (what === 'over') {
      this.rest = 0.9; const o = this.tell(); for (const b of g.belt) this.fly(b, _w.copy(b.body.position).setY(-0.3), 0.6, 'gone'); g.belt = []; sound.rec('metal', 0.4, 0.4); this.after = o.won && o.was <= LIL ? SORTING.won : this.lab.turn(o.best && o.was ? 'sortbest' : 'sorting', o.best && o.was ? SORTING.best : SORTING.lost);
      if (o.won) [523, 659, 784, 1047].forEach((f, i) => sound.tone(f, f, 0.2, 0.06, 'square', 0.3 + i * 0.1)); this.say(this.after, 60); this.ask(o.won ? 'You beat Lily' : o.best && o.was ? 'Your best yet' : 'Out of hands', `${o.sorted} ${o.sorted === 1 ? 'part' : 'parts'} sorted, ${o.run} in a row.`, `${nice(o.score)} points. ${o.won ? `Lily's ${nice(LIL)}.` : `${nice(LIL - o.score + 1)} short of Lily's.`}`, 'Once more');
    }
    this.show();
  }
  /** Off the belt with it, in a bow. */
  fly(it, to, secs, how) { it.fly = { from: it.body.position.clone(), to: to.clone(), t: 0, secs, how, high: 0.55, size: it.body.scale.x }; if (!this.flying.includes(it)) this.flying.push(it); }
  fling(it, kind, ok) { const u = this.crates[kind].userData; this.fly(it, _w.set(u.x, u.y + (this.tall ? 0.2 : 0.3), this.tall ? u.z + 0.3 : u.z), 0.3, ok ? 'in' : 'out'); it.into = kind; }
  send(it, kind) { if (!this.playing || !it || !this.game.crates.includes(kind)) return; if (this.held === it) this.held = null; this.game.put(it, kind); }

  // ------------------------------------------------------------ fingers
  /** The crate under a point of the screen, with a little room round it. */
  crateAt(x, y) {
    let best = null; for (const id of this.game?.crates ?? []) { const u = this.crates[id].userData, a = this.lab.screen(_v.set(this.bay.x + u.x - WIDE / 2, this.bay.y + u.y + TALL + (this.tall ? 0.04 : 0.16), u.z + DEEP / 2), _w).clone(), b = this.lab.screen(_v.set(this.bay.x + u.x + WIDE / 2, this.bay.y + u.y - 0.05, u.z + DEEP / 2), _w); if (x > a.x - 5 && x < b.x + 5 && y > a.y && y < b.y + 6) best = id; } return best;
  }
  down(e) {
    if (!this.playing) return; let best = null, near = Math.max(44, this.lab.size.h * 0.075); for (const it of this.game.belt) { const s = this.lab.screen(it.body.getWorldPosition(_v).setY(_v.y + 0.14), _w), d = Math.hypot(s.x - e.clientX, s.y - e.clientY); if (d < near) { near = d; best = it; } }
    if (best) { this.held = best; this.finger = e.pointerId; this.point = { x: e.clientX, y: e.clientY }; this.lab.sound.lift(); return; } const c = this.crateAt(e.clientX, e.clientY); if (c) this.send(this.game.front, c);
  }
  move(e) { if (this.held && e.pointerId === this.finger) this.point = { x: e.clientX, y: e.clientY }; this.over = e.pointerType === 'mouse' && this.playing ? this.crateAt(e.clientX, e.clientY) : null; }
  up(e) { const it = this.held; if (!it || e.pointerId !== this.finger) return; this.held = null; const c = e.type === 'pointerup' ? this.crateAt(e.clientX, e.clientY) : null; if (c) this.send(it, c); }

  // ------------------------------------------------------------ every frame
  /** The camera's place: Lab.attend. */
  see(dt) { const l = this.lab, k = 1 - Math.exp(-(l.calm ? 30 : 5) * dt); l.zoom += (1 - l.zoom) * k; l.quiet = 0; if (!l.close) l.close = { from: this.eye.from.clone(), at: this.eye.to.clone() }; else { l.close.from.lerp(this.eye.from, k); l.close.at.lerp(this.eye.to, k); } }
  update(dt) {
    this.pressed = Math.max(0, (this.pressed ?? 0) - dt * 3); this.key.position.y = 0.975 - 0.025 * Math.sin(Math.PI * this.pressed);
    this.risen = clamp(this.risen + (this.on ? 1 : -1) * dt / (this.lab.calm ? 0.05 : 0.9), 0, 1); const e = this.risen * this.risen * (3 - 2 * this.risen); this.rig.position.y = DOWN * (1 - e); this.post.position.y = -1.25 * e; this.post.visible = !this.lab.tale; this.rig.visible = this.risen > 0; if (!this.rig.visible) return; this.rest -= dt;
    if (this.on && (this.laid !== `${this.lab.size.w}x${this.lab.size.h}`)) { this.laid = `${this.lab.size.w}x${this.lab.size.h}`; this.lay(); }
    const g = this.game; if (this.playing && this.risen > 0.95) { g.step(Math.min(dt, 0.1)); }
    const speed = this.playing ? this.span / g.long : 0; this.run = ((this.run ?? 0) + dt * speed / this.belt.scale.x) % 0.2; this.slats.forEach((s, i) => { s.position.x = -this.long / 2 + 0.05 + i * 0.2 + this.run; s.visible = s.position.x < this.long / 2; });
    const front = g?.front; for (const it of g?.belt ?? []) {
      const b = it.body, x = MID - this.span / 2 + 0.1 + it.u * (this.span - 0.1); b.userData.spin += dt * 0.8; b.rotation.y = b.userData.spin; if (it.halo) it.halo.position.y = 0.03;
      if (it === this.held) { const { lab } = this; lab.toRay(this.point.x, this.point.y); const r = lab.ray.ray, z = this.tall ? -0.45 : -0.95, t = (z - r.origin.z) / r.direction.z; _v.copy(r.origin).addScaledVector(r.direction, t); b.position.lerp(_w.set(_v.x - this.bay.x, _v.y - this.bay.y - 0.16, z), 1 - Math.exp(-26 * dt)); }
      else b.position.lerp(_w.set(x, this.high + (it === front ? 0.02 + 0.02 * Math.sin(g.t * 6) : -0.02), this.at), it.set ? 1 - Math.exp(-20 * dt) : 1); it.set = true;
      const big = it === this.held ? 1.12 : it === front ? 1.16 : 0.9; b.scale.setScalar(lerp(b.scale.x, big, 1 - Math.exp(-12 * dt)));
    }
    this.mark.visible = !!front && front !== this.held && front.u > 0.04; if (this.mark.visible) { const b = front.body; this.mark.position.set(b.position.x, b.position.y + b.userData.high * b.scale.x + 0.13 + 0.025 * Math.sin(g.t * 7), b.position.z); this.mark.rotation.y += dt * 2.5; }
    this.flying = this.flying.filter((it) => {
      const f = it.fly, b = it.body; f.t = Math.min(1, f.t + dt / f.secs); b.position.lerpVectors(f.from, f.to, f.t); b.position.y += f.high * 4 * f.t * (1 - f.t) * (f.how === 'fall' ? 0.4 : 1); b.rotation.x += dt * (f.how === 'in' ? 6 : 9); if (f.how !== 'out') b.scale.setScalar(f.size * (1 - 0.75 * f.t * f.t)); if (f.t < 1) return true;
      if (f.how === 'in') { this.crates[it.into].userData.bump = 1; this.lab.sound.clunk(0.5); this.pop(`+${nice(it.points)}`, b.getWorldPosition(_v)); }
      if (f.how === 'out') { this.crates[it.into].userData.bump = 1; it.fly = { from: b.position.clone(), to: new THREE.Vector3(b.position.x + 0.5, -0.4, 0.5), t: 0, secs: 0.6, how: 'fall', high: 0.8, size: f.size }; this.lab.sound.clunk(0.9); return true; }
      this.rig.remove(b); it.halo?.geometry.dispose(); return false;
    });
    for (const id of KINDS) { const c = this.crates[id], u = c.userData; u.up = clamp(u.up + (u.used ? 1 : -1) * dt * 2.4, 0, 1); c.visible = u.up > 0; const q = 1 - (1 - u.up) ** 3; if (!c.userData.put) { c.position.set(u.x, u.y, u.z); u.put = true; } const k = 1 - Math.exp(-9 * dt); c.position.x += (u.x - c.position.x) * k; c.position.z = u.z; u.bump = Math.max(0, u.bump - dt * 5); u.glow = Math.max(0, u.glow - dt); c.position.y = lerp(u.y - 1.4, u.y, q); c.scale.set(1 + 0.05 * Math.sin(Math.PI * u.bump), 1 - 0.09 * Math.sin(Math.PI * u.bump), 1); const hot = u.glow > 0 && u.glow % 0.4 > 0.2 ? 1.7 : this.over === id || (this.held && this.crateAt(this.point.x, this.point.y) === id) ? 1.25 : 1; u.sign.material.color.setScalar(hot); }
    if (this.hush > 0 && (this.hush -= dt) <= 0) this.quote.classList.remove('on'); this.show();
  }
  show() {
    const g = this.game, it = this.playing ? this.held ?? g.front : null, key = it?.id ?? ''; if (key !== this.reading) { this.reading = key; this.tag.classList.toggle('on', !!it); if (it) { this.title.textContent = PARTS[it.id].name; this.about.textContent = PARTS[it.id].about; } }
    const s = [nice(g?.score ?? 0), g && g.times > 1 ? `× ${g.times}` : '', `${g?.lives ?? LIVES}`, `Lily's ${nice(LIL)}`].join('|'); if (s === this.drawn) return; this.drawn = s; const [a, b, n, l] = s.split('|'); this.points.textContent = a; this.combo.textContent = b; this.aim.textContent = l; this.hearts.setAttribute('aria-label', `${n} of ${LIVES} tries left`); this.hearts.replaceChildren(...Array.from({ length: LIVES }, (_, i) => { const h = el('i', i < +n ? 'full' : null); return h; }));
  }
}
