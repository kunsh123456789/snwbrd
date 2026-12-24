import * as THREE from 'three';
import { BONES, body } from './Tape.js';
import './replay.css';

const BEFORE = 0.9, AFTER = 1.5, MOST = 8.5, WORTH = 400; // s shown before she leaves the snow and after she is down; the longest it gets; points from which it is worth a look
const SLOW = 0.34, FAST = 0.85, HOLD = 0.9;              // how fast it runs while she is in the air, and on the snow; s it stands still at the end
const SHOTS = ['side', 'orbit', 'front'];
const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

/** Which of the tricks of a ride was the best, while she rides: the landing after which her combo was worth most. Times are s into the run, as on its tape. */
export class Highlight {
  constructor() { this.clear(); }
  clear() { this.best = null; this.from = null; this.marks = []; this.kind = null; this.boards = []; }
  /** Every picture. `t`: s into the run; `up`: in the air; `kind`: which ribbon her board leaves (render/Flair.js). */
  watch(t, up, kind, board = null) {
    if (board && t >= this.boards.length / 20 && this.boards.length < 4800) while (this.boards.length / 20 <= t) this.boards.push([...board.position.toArray(), ...board.quaternion.toArray()]);
    if (up && !this.up) this.from = t; this.up = up; if (kind !== this.kind) { this.kind = kind; this.marks.push([t, kind]); }
  }
  /** She is down, with a combo worth `points`: { points, names, perfect }. */
  landed(t, c) { if (c.points < WORTH || (this.best && c.points <= this.best.points)) return; const start = Math.max(0, (this.from ?? t - 1) - BEFORE, t - MOST); this.best = { ...c, start, down: t, end: t + AFTER, up: Math.max(start, this.from ?? t - 1) }; }
  /** The board turns under her on its own; the ghost does without that. */
  boardAt(t, o) { const i = Math.min(Math.floor(t * 20), this.boards.length - 1), a = this.boards[i], b = this.boards[Math.min(i + 1, this.boards.length - 1)]; if (!a) return; const k = Math.min(1, t * 20 - i); o.position.fromArray(a).lerp(_a.fromArray(b), k); o.quaternion.fromArray(a, 3).slerp(_q.fromArray(b, 3), k); }
  kindAt(t) { let k = null; for (const [at, kind] of this.marks) { if (at > t) break; k = kind; } return k; }
}

/** Her best trick once more: slowly, over and over, each time from somewhere else, from the tape of the ride. Knows nothing about the hill but how high it is. */
export class Replay {
  /** `on`: { close(), press(), save(blob) → text }. */
  constructor(view, camera, on) {
    Object.assign(this, { view, camera, on: false, hooks: on, body: body(), calm: false }); const root = this.root = el('section', null, document.body); root.id = 'replay'; root.hidden = true; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Your best trick');
    el('i', 'bar top', root); el('i', 'bar low', root); const c = el('div', 'say', root); this.word = el('small', null, c, 'Your best trick'); this.name = el('h2', null, c); this.points = el('p', null, c);
    const b = (text, cls, go) => { const x = el('button', cls, acts, text); x.type = 'button'; x.addEventListener('click', () => { on.press(); go(); }); return x; }, acts = el('div', 'acts', root);
    this.saveButton = b('Save picture', 'main', () => this.save()); this.stop = b('Stop the time', '', () => this.halt(!this.halted)); b('Another angle', '', () => this.cut()); b('Done', '', () => this.close()); this.note = el('p', 'note', root); this.note.setAttribute('aria-live', 'polite');
    this.keys = (e) => { if (e.code === 'Tab' || e.ctrlKey || e.metaKey) return; const own = this.root.contains(document.activeElement) && ['Enter', 'Space'].includes(e.code); e.stopImmediatePropagation(); if (own) return; e.preventDefault(); if (e.repeat) return; if (e.code === 'Escape') this.close(); else if (e.code === 'Space') this.halt(!this.halted); else if (e.code === 'KeyC') this.cut(); };
  }
  bones() { const f = this.view.frame, all = {}; f.traverse((o) => { if (o.isBone) all[o.name] = o; }); return BONES.map((n) => all[n]); }
  /** `ground(x, z)`: how high the snow is. */
  open(tape, light, ground) {
    this.her = this.bones(); if (!tape || !light?.best || this.her.some((b) => !b)) return false; Object.assign(this, { tape, light, ground }); const { best } = light, f = this.view.frame;
    const board = this.board = this.view.trickPose?.board ?? null; this.was = { board: board && [board.position.clone(), board.quaternion.clone()], at: f.position.clone(), turn: f.quaternion.clone(), hips: this.her[0].position.clone(), bones: this.her.map((b) => b.quaternion.clone()), fov: this.camera.fov, eye: this.camera.position.clone(), look: this.camera.quaternion.clone() };
    best.end = Math.min(best.end, tape.time || tape.n * 0.05); this.name.textContent = best.names.slice(-3).join(' + ') || 'That one'; this.points.textContent = `${Math.round(best.points).toLocaleString('en')} points${best.perfect ? ', and a perfect landing' : ''}`;
    this.on = true; this.shot = -1; this.root.hidden = false; this.note.textContent = ''; document.body.classList.add('replaying'); addEventListener('keydown', this.keys, true); this.halt(false); this.cut(); this.saveButton.focus({ preventScroll: true }); return true;
  }
  close() {
    if (!this.on) return; const f = this.view.frame, w = this.was, c = this.camera; this.on = false; f.position.copy(w.at); f.quaternion.copy(w.turn); if (this.board) { this.board.position.copy(w.board[0]); this.board.quaternion.copy(w.board[1]); } this.her[0].position.copy(w.hips); this.her.forEach((b, i) => b.quaternion.copy(w.bones[i])); c.fov = w.fov; c.position.copy(w.eye); c.quaternion.copy(w.look); c.updateProjectionMatrix();
    removeEventListener('keydown', this.keys, true); document.body.classList.remove('replaying'); this.root.hidden = true; document.activeElement?.blur(); this.hooks.close();
  }
  halt(yes) { this.halted = yes; this.stop.textContent = yes ? 'Let it run' : 'Stop the time'; }
  /** From the top, from somewhere else. */
  cut() {
    const { best } = this.light, mid = (best.up + best.down) / 2; this.shot = (this.shot + 1) % SHOTS.length; this.t = best.start; this.held = 0; this.fresh = true; this.halt(false);
    this.tape.at(best.up, _a, _q); this.tape.at(best.down, _b, _q); this.way = _b.clone().sub(_a).setY(0); if (this.way.lengthSq() < 0.5) this.way.set(0, 0, 1); this.far = this.way.length(); this.way.normalize(); this.side = new THREE.Vector3().crossVectors(UP, this.way).multiplyScalar(this.shot % 2 ? -1 : 1); this.tape.at(mid, this.mid = new THREE.Vector3(), _q);
  }
  get rate() { const { best } = this.light; return this.halted ? 0 : this.t > best.up - 0.12 && this.t < best.down + 0.25 ? SLOW : FAST; }
  /** Gives what the rest of the picture needs: { t, dt (of her time), p, v, up, kind, landed, cut }. */
  update(dt) {
    const { best } = this.light, step = dt * this.rate, was = this.t, cut = this.fresh; this.fresh = false; this.t = Math.min(best.end, was + step); if (this.t >= best.end && !this.halted && (this.held += dt) > HOLD) { this.cut(); return this.update(0); }
    const { group, frame } = this.view, b = this.body; this.tape.at(this.t, group.position, group.quaternion); this.tape.pose(this.t, b); frame.position.copy(b.at); frame.quaternion.copy(b.turn); this.her[0].position.copy(b.hips); this.her.forEach((x, i) => x.quaternion.copy(b.bones[i])); if (this.board) this.light.boardAt(this.t, this.board); group.updateMatrixWorld(true);
    this.tape.at(this.t + 0.05, _a, _q); const v = _a.sub(group.position).multiplyScalar(this.t + 0.05 > best.end ? 0 : 20).clone(), up = this.t > best.up && this.t < best.down; this.film(dt, v);
    return { t: this.t, dt: step, p: group.position, v, up, kind: up ? this.light.kindAt(this.t) : null, landed: was < best.down && this.t >= best.down, cut };
  }
  film(dt, v) {
    const { best } = this.light, c = this.camera, u = (this.t - best.start) / Math.max(0.1, best.end - best.start), kind = SHOTS[this.shot], her = _p.copy(this.view.group.position); her.y += 0.75; let fov = 38;
    if (kind === 'side') { c.position.copy(this.mid).addScaledVector(this.side, 9 + 0.12 * this.far).addScaledVector(this.way, this.far * 0.18 + 2.4 * (u - 0.5)); c.position.y = this.ground(c.position.x, c.position.z) + 0.75; fov = Math.min(52, Math.max(17, 2 * Math.atan(2.5 / c.position.distanceTo(her)) * 180 / Math.PI)); } // from down in the snow beside it, as she goes over
    else if (kind === 'orbit') { const a = Math.atan2(this.way.x, this.way.z) + Math.PI * (0.72 - 1.25 * u) * (this.side.x > 0 ? 1 : -1), r = 4.6; c.position.set(her.x + Math.sin(a) * r, her.y + 0.55 - 0.9 * Math.sin(Math.PI * u), her.z + Math.cos(a) * r); fov = 44; } // round her
    else { c.position.copy(her).addScaledVector(this.way, 5.4 - 1.6 * u).addScaledVector(this.side, 1.7); c.position.y -= 0.35; fov = 42; } // before her, looking back
    c.position.y = Math.max(c.position.y, this.ground(c.position.x, c.position.z) + 0.55); c.up.set(0, 1, 0); c.lookAt(her); if (Math.abs(c.fov - fov) > 0.01) { c.fov = fov; c.updateProjectionMatrix(); } this.reach = c.position.distanceTo(her);
  }
  async save() { if (this.saving) return; this.saving = true; const was = this.halted; this.halt(true); this.note.textContent = ''; try { this.note.textContent = await this.hooks.save(`${this.name.textContent}, ${this.points.textContent}`); } finally { this.saving = false; if (!was && this.on) this.halt(false); } }
}
