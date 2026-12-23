import { el, button, press } from '../lab/bits.js';
import { hour, DAY } from '../render/Weather.js';
import { written, pointed } from './DayClock.js';
import './lilytime.css';

const SKIES = [['clear', 'Clear'], ['snow', 'Snow'], ['fog', 'Fog']], RATES = [['stop', 'Stopped'], ['run', 'Running'], ['race', 'Racing']];
const STEP = 5, SNAP = 15; // minutes: what the hand goes by, and what an arrow key does
/** What part of the day it is, in a word. */
export const part = (t) => (t < 285 ? 'Dead of night' : t < 385 ? 'First light' : t < 480 ? 'Golden morning' : t < 700 ? 'Morning' : t < 740 ? 'High noon' : t < 940 ? 'Afternoon' : t < 1017 ? 'Golden hour' : t < 1120 ? 'Dusk' : t < 1290 ? 'Evening' : 'Night');
/**
 * Lily Time: she has built a thing that turns the sun, and it hangs on the map. The day is a ring: pull the sun round it. Under it are the
 * weather, and whether time stands still. The ride waits meanwhile, and the world outside follows the hand.
 */
export class LilyTime {
  /** `now()`: { t, what, rate, held }. `onTurn(change, smooth)`: any of { t, what, rate }. `onLet()`: nature may have it back. */
  constructor({ now, onTurn, onLet, onTick, onPress, onClose, twelve = () => true }) {
    Object.assign(this, { now, onTurn, onLet, onTick, onPress, onClose, twelve, on: false });
    const root = this.root = el('section', null, document.body); root.id = 'lily-time'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Lily Time'); root.inert = true;
    const body = this.body = el('div', 'body', root); el('h2', null, body, 'Lily Time');
    const dial = this.dial = el('div', 'dial', body), ring = el('div', 'ring', dial); for (const [cls, text] of [['n', '12'], ['e', '6'], ['s', '12'], ['w', '6']]) el('span', cls, ring, text);
    const face = el('div', 'face', dial); this.time = el('b', null, face); this.word = el('span', null, face);
    const hand = this.hand = el('div', 'hand', dial), knob = this.knob = el('div', 'knob', hand); knob.tabIndex = 0; knob.setAttribute('role', 'slider'); knob.setAttribute('aria-label', 'Time of day'); knob.setAttribute('aria-valuemin', 0); knob.setAttribute('aria-valuemax', DAY - 1);
    dial.addEventListener('pointerdown', (e) => this.grab(e)); dial.addEventListener('wheel', (e) => { e.preventDefault(); this.turn(this.now().t + Math.sign(e.deltaY) * SNAP); }, { passive: false });
    const set = (label, all, go) => { const g = el('div', 'set', body); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label); return all.map(([id, name]) => { const b = button(g, undefined, () => { onPress(); go(id); this.show(); }); if (label === 'Weather') el('i', id, b); b.append(name); b.id_ = id; return b; }); };
    this.skies = set('Weather', SKIES, (what) => onTurn({ what }, true)); this.rates = set('Time', RATES, (rate) => onTurn({ rate }));
    const foot = el('div', 'foot', body); this.nature = button(foot, 'Let nature do it', () => { onPress(); onLet(); this.show(); }); button(foot, 'Close', () => this.close(true));
    el('p', 'tape', body, 'Do NOT touch. (You will.)');
    root.addEventListener('pointerdown', (e) => { if (e.target === root) this.close(true); }); root.addEventListener('keydown', (e) => e.stopPropagation());
    window.addEventListener('keydown', (e) => this.key(e), true);
  }
  key(e) {
    if (!this.on || e.ctrlKey || e.metaKey || e.altKey) return; const stop = () => { e.stopImmediatePropagation(); e.preventDefault(); };
    if (e.code === 'KeyY' || e.code === 'Escape') { stop(); if (!e.repeat) this.close(false); return; }
    const way = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.code]; if (way) { stop(); this.turn(this.now().t + way * SNAP); }
  }
  turn(t) { t = ((Math.round(t / STEP) * STEP) % DAY + DAY) % DAY; const was = this.now(); if (was.held && was.t === t) return; if (Math.floor(was.t / 30) !== Math.floor(t / 30)) this.onTick(); this.onTurn({ t }); this.show(); }
  /** The hand goes wherever the finger is, all the way round. */
  grab(e) {
    if (e.button) return; e.preventDefault(); this.knob.focus({ preventScroll: true }); const r = this.dial.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const go = (m) => { if (m.pointerId !== e.pointerId) return; const x = m.clientX - cx, y = m.clientY - cy; if (Math.hypot(x, y) > r.width * 0.1) this.turn(pointed(x, y)); };
    const end = (m) => { if (m.pointerId !== e.pointerId) return; this.dial.classList.remove('held'); window.removeEventListener('pointermove', go); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); };
    this.dial.classList.add('held'); window.addEventListener('pointermove', go); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end); go(e);
  }
  show() {
    const { t, what, rate, held } = this.now(), put = (e, text) => { if (e.textContent !== text) e.textContent = text; }, said = written(t, this.twelve());
    this.hand.style.rotate = `${((t / DAY) * 360 + 180).toFixed(2)}deg`; this.knob.style.rotate = `${(-(t / DAY) * 360 - 180).toFixed(2)}deg`; const kind = hour(t).kind; if (this.knob.dataset.sky !== kind) this.knob.dataset.sky = kind;
    put(this.time, said); put(this.word, part(t)); if (this.said !== said) { this.said = said; this.knob.setAttribute('aria-valuenow', Math.floor(t)); this.knob.setAttribute('aria-valuetext', `${said}, ${part(t)}`); }
    for (const b of this.skies) press(b, b.id_ === what); for (const b of this.rates) press(b, held ? b.id_ === rate : b.id_ === 'run'); this.nature.disabled = !held;
  }
  open() { if (this.on) return; this.on = true; this.root.inert = false; this.root.classList.add('on'); document.body.classList.add('sky-in-hand'); this.show(); this.knob.focus({ preventScroll: true }); }
  close(click = false) { if (!this.on) return; this.on = false; this.root.inert = true; this.root.classList.remove('on'); document.body.classList.remove('sky-in-hand'); document.activeElement?.blur?.(); this.onClose(click); }
  update() { if (this.on) this.show(); }
}
