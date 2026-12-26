import * as THREE from 'three';
import { HOUSES, MEDALS, medal } from './games.js';
import { LIVE, spotOf } from './tables.js';
import './parlour.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const SIDE = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }, HIT = ['Space', 'Enter', 'KeyW', 'ArrowUp'], NOTE = [523, 659, 784, 1047], _o = new THREE.Vector3(), _d = new THREE.Vector3(), _m = new THREE.Matrix4();
const tune = (l, gain = 0.13) => l.map((n, i) => ({ name: 'bell', gain, rate: 1.3 * 2 ** (n / 12), delay: i * 0.1 }));
const HEARD = {
  gulp: () => [{ name: 'zip', gain: 0.09, rate: 0.62 }], tick: () => [{ name: 'tick', gain: 0.3, rate: 1.2 }], throw: () => [{ name: 'whoosh', gain: 0.35, rate: 1.7 }], slide: () => [{ name: 'wood', gain: 0.3, rate: 1.3 }, { name: 'cloth', gain: 0.25, rate: 0.7 }], smash: () => [{ name: 'crack', gain: 0.4, rate: 1.5, delay: 0.4 }, { name: 'metal', gain: 0.15, rate: 2, delay: 0.42 }], pop: () => [{ name: 'pop', gain: 0.2, rate: 0.9 }], drop: () => [{ name: 'thud', gain: 0.25, rate: 1.6, delay: 0.1 }], swish: () => [{ name: 'cloth', gain: 0.22, rate: 1.5 }],
  ring: (n) => [{ name: 'note', gain: 0.12, hz: NOTE[n] }, { name: 'bell', gain: 0.1, rate: NOTE[n] / 523 * 1.2 }], good: () => [{ name: 'catch', gain: 0.35, rate: 1.1 }, { name: 'note', gain: 0.05, hz: 880 }], best: () => tune([7, 12], 0.12), bad: () => [{ name: 'buzz', gain: 0.1, hz: 120 }, { name: 'thud', gain: 0.35, rate: 1.1 }],
};
/** One of the games in the village's houses: the table comes alive, he looks at it with his own eyes, and she stands beside him. */
export class Parlour {
  /** `best(id)`: { best, medal }; `onOver(house, score, medal, isNew)`; `onStop()`; `calm()`. */
  constructor({ camera, fx, best, onStart, onOver, onStop, calm }) {
    Object.assign(this, { camera, fx, best, onStart, onOver, onStop, calm, on: false }); this.down = new Set(); this.live = {}; const r = this.root = el('section', null, document.body); r.id = 'parlour'; r.setAttribute('role', 'dialog');
    const card = el('div', 'card', r), top = el('div', 'top', card); this.head = el('h2', null, top); this.points = el('p', 'points', top); this.marks = el('p', 'marks', card); this.word = el('p', 'how', card); this.word.setAttribute('role', 'status'); this.gauge = el('div', 'gauge', card); this.bar = el('i', null, this.gauge); this.zone = el('b', null, this.gauge);
    const acts = el('div', 'acts', card), b = (t, cls, go) => { const q = el('button', cls, acts, t); q.type = 'button'; q.addEventListener('click', go); return q; }; this.go = b('Start', 'main', () => this.begin()); b('Leave', '', () => this.stop());
    r.addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('button')) return; e.preventDefault(); r.setPointerCapture(e.pointerId); if (!this.playing) { if (this.rest <= 0) this.begin(); return; } this.finger = this.local(e); this.held = this.hit = true; const row = this.view.row; if (row && this.finger) { const i = row.reduce((a, x, j) => (Math.abs(x - this.finger.x) < Math.abs(row[a] - this.finger.x) ? j : a), 0); if (Math.abs(row[i] - this.finger.x) < 0.2 && Math.abs(this.finger.y - 0.95) < 0.4) this.pick = i; this.hit = false; } });
    r.addEventListener('pointermove', (e) => { if (this.finger && this.playing) this.finger = this.local(e); }); for (const n of ['pointerup', 'pointercancel']) r.addEventListener(n, () => { this.finger = null; this.held = false; });
    addEventListener('keydown', (e) => {
      if (!this.on || e.metaKey || e.ctrlKey || e.altKey) return; if (e.code === 'Tab') { e.stopImmediatePropagation(); return; } const button = document.activeElement?.closest?.('#parlour button'); if (!this.playing && button && (e.code === 'Enter' || e.code === 'Space')) { e.stopImmediatePropagation(); if (e.repeat || this.rest > 0) e.preventDefault(); return; }
      e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; if (e.code === 'Escape' || e.code === 'KeyE') { this.stop(); return; }
      if (HIT.includes(e.code)) { if (!this.playing) { if (this.rest <= 0) this.begin(); return; } this.hit = this.held = true; } const n = /^(?:Digit|Numpad)([1-4])$/.exec(e.code); if (n && this.playing) this.pick = n[1] - 1; if (e.code in SIDE) { this.down.add(e.code); this.last = e.code; }
    }, true); addEventListener('keyup', (e) => { this.down.delete(e.code); if (HIT.includes(e.code)) this.held = false; }, true); addEventListener('blur', () => this.free());
  }
  free() { this.down.clear(); this.finger = this.pick = this.last = null; this.held = this.hit = false; }
  get playing() { return !!this.game && !this.game.over && this.begun; }
  /** Where a finger points at, on the table: in its own axes. */
  local(e) { const { camera, table, view } = this; _d.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2, 0.5).unproject(camera).applyMatrix4(_m.copy(table.matrixWorld).invert()); _o.copy(camera.position).applyMatrix4(_m); _d.sub(_o); const k = (view.plane - _o.z) / _d.z; return Number.isFinite(k) ? { x: _o.x + _d.x * k, y: _o.y + _d.y * k } : null; }
  /** What there is to play in this room: for the prompt. */
  offer(door) { const h = HOUSES[door]; return h && !(h.grown && !this.grown?.()) && { id: 'play', door, text: h.offer, spot: spotOf(door) }; }
  start(door, room) {
    const h = this.house = HOUSES[door]; this.table = room.table; const v = this.view = this.live[door] ??= LIVE[h.id](); this.table.add(v.group); v.group.visible = true; this.table.updateWorldMatrix(true, true); this.on = true; this.t = 0; this.lean = 0; this.free(); this.rest = 0.3; this.root.classList.add('on'); this.root.dataset.id = h.id; this.root.setAttribute('aria-label', h.name); document.body.classList.add('at-parlour'); this.head.textContent = h.name; this.fresh(); this.word.textContent = h.how; this.go.textContent = 'Start'; this.go.focus({ preventScroll: true }); this.fov = this.camera.fov; this.update(0); this.onStart?.(h);
  }
  fresh() { this.begun = false; this.game = new this.house.Game((w, v) => this.heard(w, v)); this.show(); }
  begin() { this.fresh(); this.free(); this.begun = true; this.word.textContent = this.house.how; this.go.textContent = 'Start again'; document.activeElement?.blur?.(); this.fx.play({ name: 'bell', gain: 0.14, rate: 1.6 }); }
  stop() { if (!this.on) return; this.on = false; this.game = null; this.root.classList.remove('on'); document.body.classList.remove('at-parlour'); if (this.fov && this.camera.fov !== this.fov) { this.camera.fov = this.fov; this.camera.updateProjectionMatrix(); } this.onStop(); }
  heard(what, v) {
    if (what === 'over') return this.ended(); this.fx.all(HEARD[what]?.(v) ?? []); if (what === 'bad' || what === 'smash') this.jolt = 1; const g = this.game, u = this.house.id;
    if (typeof v === 'number' && ['good', 'best', 'bad'].includes(what)) { const say = u === 'darts' ? v ? v === 50 ? 'Bullseye! 50' : `${v}` : 'In the wall.' : u === 'mugs' ? v ? `${v}${v === 100 ? ', dead centre' : ''}` : 'Nowhere near.' : u === 'buns' ? v < 0 ? 'Burnt! −20' : v > 10 ? 'Golden! +30' : '' : u === 'tower' ? v === 2 ? 'Dead centre: counts double' : '' : ''; if (say) this.tell(say); }
    if (what === 'smash') this.tell('Mind the floor.'); if (u === 'down' && what === 'bad') this.tell('All down her front.'); if (u === 'down' && what === 'best') this.tell('They\'re chanting her name.'); if (what === 'bad' && g?.lives) this.tell('One more chance.'); this.onMood?.(what === 'best' ? 'joy' : what === 'good' ? 'happy' : what === 'bad' || what === 'smash' ? 'whoa' : null);
  }
  tell(text) { this.word.textContent = text; }
  ended() { const h = this.house, n = this.game.score, was = this.best(h.id), m = medal(h, n), fresh = m > (was.medal ?? 0); this.rest = 0.9; this.word.textContent = m ? `${MEDALS[m]}! ${fresh ? '' : n > (was.best ?? 0) ? 'And your best yet.' : ''}`.trim() : `${h.marks[0] - n} more for bronze.`; this.go.textContent = 'Once more'; this.go.focus({ preventScroll: true }); this.fx.all(m ? tune([0, 4, 7, 12].slice(0, m + 1), 0.16) : [{ name: 'wood', gain: 0.4, rate: 0.7 }]); this.onOver(h, n, m, fresh); this.show(); }
  update(dt) {
    if (!this.on) return; const { view: v, table, camera, game: g } = this; this.t += dt; this.rest -= dt; this.jolt = Math.max(0, (this.jolt ?? 0) - 3 * dt);
    if (this.playing) {
      const pad = navigator.getGamepads?.().find((p) => p?.connected), b = !!pad?.buttons[0]?.pressed; if (b && !this.padWas) this.hit = true; this.padWas = b;
      const i = { x: pad && Math.abs(pad.axes[0]) > 0.3 ? pad.axes[0] : this.last && this.down.has(this.last) ? SIDE[this.last] : [...this.down].reduce((n, c) => n + SIDE[c], 0), held: this.held || b, hit: this.hit, pick: this.pick, at: v.row ? null : this.finger?.x ?? null }; this.hit = false; this.pick = null; for (let left = Math.min(dt, 0.1); left > 1e-4 && !g.over; left -= 1 / 60) { g.step(Math.min(left, 1 / 60), i); i.hit = false; i.pick = null; }
    }
    v.sync(this.game, this.t, dt); this.show(); const tall = camera.aspect < 1, back = tall ? 1.45 : 1, up = v.up ?? 0; _o.set(v.eye[0], v.eye[1] + up, v.eye[2] * back); if (!this.calm()) { _o.x += 0.012 * Math.sin(this.t * 0.7) + 0.012 * this.jolt * Math.sin(this.t * 50); _o.y += 0.008 * Math.sin(this.t * 0.9); }
    camera.position.copy(table.localToWorld(_o)); camera.up.set(0, 1, 0); camera.lookAt(table.localToWorld(_d.set(v.to[0], v.to[1] + up + (tall ? -0.05 : 0.06), v.to[2]))); if (camera.fov !== 52) { camera.fov = 52; camera.updateProjectionMatrix(); }
  }
  show() {
    const { house: h, game: g } = this, best = this.best(h.id), q = `${g.score}${h.id === 'buns' || h.id === 'down' ? ` · ${g.left} s` : h.id === 'darts' || h.id === 'mugs' ? ` · ${g.left} left` : ''}`; if (this.points.textContent !== q) this.points.textContent = q;
    const m = `${h.marks.join('/')}|${best.best}|${medal(h, g.score)}`; if (this.shown !== m + h.id) { this.shown = m + h.id; this.marks.replaceChildren(...h.marks.map((n, i) => { const s = el('span', `m${i + 1}`, null, `${MEDALS[i + 1]} ${n}`); if (g.score >= n) s.classList.add('got'); return s; }), ...(best.best ? [el('b', null, null, `Best ${best.best}`)] : [])); }
    const aim = h.id === 'mugs' && g.phase === 'aim' && g.held; this.gauge.classList.toggle('on', h.id === 'mugs' || h.id === 'down'); this.zone.hidden = h.id !== 'down'; if (h.id === 'down') { const on = g.phase === 'drink'; this.zone.style.left = `${g.edge * 100}%`; this.zone.style.width = `${(on ? g.room : 0) * 100}%`; this.bar.style.width = `${g.a * 100}%`; return; } this.bar.style.width = `${(aim ? g.g : h.id === 'mugs' && g.phase !== 'aim' ? g.g : 0) * 100}%`;
  }
}
