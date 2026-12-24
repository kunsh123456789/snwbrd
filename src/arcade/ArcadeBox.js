import { W, H, MACHINES, board, word, px } from './games.js';
import './arcade.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const KEYS = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'f', Enter: 'f', KeyW: 'f', ArrowUp: 'f' }, SOUND = { hit: [{ name: 'voice', gain: 0.05, hz: 620 }], good: [{ name: 'note', gain: 0.07, hz: 880 }], up: [{ name: 'note', gain: 0.08, hz: 990 }, { name: 'note', gain: 0.08, hz: 1320, delay: 0.07 }], bad: [{ name: 'buzz', gain: 0.12, hz: 110 }] };
export const nice = (n) => Math.floor(n).toLocaleString('en');

/** One of the machines in the basement, close up. */
export class ArcadeBox {
  /** `best(id)`: what he has scored so far; `onScore(machine, score, beaten)`; `onClose()`. */
  constructor({ fx, best, onScore, onClose = () => {} }) {
    Object.assign(this, { fx, best, onScore, onClose, on: false }); this.down = new Set(); const r = this.root = el('section', null, document.body); r.id = 'arcade'; r.setAttribute('role', 'dialog');
    const box = el('div', 'cab', r); this.name = el('h2', null, box); const tube = el('div', 'tube', box), cv = this.canvas = el('canvas', null, tube); cv.width = W; cv.height = H; cv.setAttribute('aria-label', 'The screen'); this.c = cv.getContext('2d');
    const bar = this.bar = el('div', 'bar', box); this.points = el('p', 'points', bar); this.aim = el('p', 'aim', bar); this.word = el('p', 'how', box); this.word.setAttribute('role', 'status');
    const acts = el('div', 'acts', box), b = (t, cls, go) => { const q = el('button', cls, acts, t); q.type = 'button'; q.addEventListener('click', go); return q; }; this.again = b('Play', 'main', () => this.begin()); b('Leave', '', () => this.close());
    const at = (e) => { const q = cv.getBoundingClientRect(); return (e.clientX - q.left) / q.width * W; };
    cv.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); if (!this.game || this.game.over) { if (this.rest <= 0) this.begin(); return; } this.finger = at(e); this.hit = true; }); cv.addEventListener('pointermove', (e) => { if (this.finger !== null) this.finger = at(e); }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { this.finger = null; }); this.finger = null;
    addEventListener('keydown', (e) => {
      if (!this.on || e.metaKey || e.ctrlKey || e.altKey) return; const k = KEYS[e.code], button = document.activeElement?.closest?.('#arcade button'), playing = this.game && !this.game.over; if (e.code === 'Tab') { e.stopImmediatePropagation(); return; }
      if (!playing && button && (e.code === 'Enter' || e.code === 'Space')) { e.stopImmediatePropagation(); if (e.repeat || this.rest > 0) e.preventDefault(); return; } e.preventDefault(); e.stopImmediatePropagation();
      if (e.code === 'Escape') { if (!e.repeat) this.close(); return; } if (!k) return; if (k === 'f' && !e.repeat) { if (!playing) { if (this.rest <= 0) this.begin(); return; } this.hit = true; } this.down.add(e.code);
    }, true); addEventListener('keyup', (e) => { this.down.delete(e.code); }, true); addEventListener('blur', () => { this.down.clear(); this.finger = null; });
  }
  open(i) { const m = this.m = MACHINES[i]; if (!m) return false; this.on = true; this.game = null; this.rest = 0.25; this.t = 0; this.name.textContent = m.name; this.root.setAttribute('aria-label', m.name); this.root.dataset.id = m.id; this.root.classList.add('on'); this.down.clear(); this.finger = null; this.idle(); this.show(); this.again.focus({ preventScroll: true }); return true; }
  idle() { this.demo = new this.m.Game(); this.touching = matchMedia('(pointer: coarse)').matches; this.word.textContent = this.touching ? this.m.touch : this.m.how; this.again.textContent = 'Play'; }
  begin() { this.game = new this.m.Game((w) => { for (const s of SOUND[w] ?? []) this.fx.play(s); }); this.hit = false; this.down.clear(); this.finger = null; this.word.textContent = this.touching ? this.m.touch : this.m.how; this.again.textContent = 'Start again'; document.activeElement?.blur?.(); this.fx.all([0, 4, 7].map((n, i) => ({ name: 'note', gain: 0.06, hz: 523 * 2 ** (n / 12), delay: i * 0.07 }))); this.show(); }
  close() { if (!this.on) return; this.on = false; this.game = null; this.root.classList.remove('on'); this.onClose(); }
  update(dt) {
    if (!this.on) return; this.t += dt; this.rest -= dt; const g = this.game;
    if (g && !g.over) {
      const h = (k) => [...this.down].some((c) => KEYS[c] === k), i = { x: (h('r') ? 1 : 0) - (h('l') ? 1 : 0), at: this.finger, fire: h('f') || this.finger !== null, hit: this.hit }; this.hit = false; const pad = navigator.getGamepads?.().find((p) => p?.connected); if (pad) { if (Math.abs(pad.axes[0]) > 0.25) i.x = pad.axes[0]; const b = !!pad.buttons[0]?.pressed; i.fire ||= b; if (b && !this.padWas) i.hit = true; this.padWas = b; }
      for (let left = Math.min(dt, 0.1); left > 1e-4; left -= 1 / 60) { g.step(Math.min(left, 1 / 60), i); i.hit = false; } if (g.over) this.ended();
    }
    this.show();
  }
  ended() { const { m } = this, n = Math.floor(this.game.score), was = this.best(m.id), won = n > m.lil; this.rest = 0.9; this.again.textContent = 'Once more'; this.word.textContent = won ? was > m.lil ? n > was ? 'Your best yet.' : 'Still above hers.' : 'You beat Lily. She will hear about this.' : n > was ? `Your best yet. ${nice(m.lil - n + 1)} to go.` : `${nice(m.lil - n + 1)} short of hers.`; if (won) this.fx.all([0, 4, 7, 12].map((k, i) => ({ name: 'bell', gain: 0.12, rate: 1.3 * 2 ** (k / 12), delay: 0.25 + i * 0.1 }))); this.onScore(m, n, won); this.again.focus({ preventScroll: true }); }
  show() {
    const { c, m } = this, g = this.game ?? this.demo; g.draw(c); this.points.textContent = nice(this.game?.score ?? 0); this.aim.textContent = `Lily ${nice(m.lil)}`;
    if (this.game && !this.game.over) return; px(c, '#0b0b10cc', 0, 0, W, H); word(c, this.game ? 'GAME OVER' : m.name.toUpperCase(), 96, 28, '#f8f1ea', 13, 'center'); board(m, this.best(m.id)).forEach((l, i) => { const q = l.me ? '#f2c14e' : l.who === 'PIG' ? '#e2648f' : '#8fe0dc'; word(c, l.who, 52, 52 + i * 13, q, 10); word(c, nice(l.n), 142, 52 + i * 13, q, 10, 'right'); }); if (this.t % 1.1 < 0.7) word(c, this.touching ? 'TAP TO PLAY' : 'PRESS SPACE', 96, 132, '#f8f1ea', 9, 'center');
  }
}
