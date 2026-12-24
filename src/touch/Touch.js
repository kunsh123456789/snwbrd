import './touch.css';
import { isTouch } from './device.js';
import { Motion, Tilt } from './Tilt.js';
import { Swipes, RADIUS, stick } from './Swipes.js';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; parent?.append(e); return e; };
const EYES = 0.45;                                 // s a finger lies still before he looks with his own eyes

/**
 * Playing with two thumbs. Fingers on the picture are for her: the left half is a stick that is wherever the thumb comes down, the right half jumps and
 * does tricks while she rides (Swipes.js) and looks round while she walks. Tilting the phone steers as well (Tilt.js). Fingers on buttons are the buttons'.
 */
export class Touch {
  constructor(input, { onPause, onLook }) {
    Object.assign(this, { input, onLook }); this.mode = 'off'; this.air = false; this.motion = new Motion(); this.tilt = new Tilt(); this.wanted = true; this.swipes = new Swipes(); this.walk = this.eye = null; this.keys = new Map(); this.shown = '';
    const root = this.root = el('div'); root.id = 'touch'; document.getElementById('game').after(root);
    this.ring = el('i', 'ring', root); this.knob = el('i', 'knob', this.ring);
    this.pad = el('div', 'pad', document.body); this.pad.id = 'touch-pad'; const p = this.pauseKey = el('button', null, document.body); p.id = 'touch-pause'; p.type = 'button'; p.setAttribute('aria-label', 'Pause'); el('i', null, p); p.addEventListener('click', () => { p.blur(); onPause(); });
    input.touch = null; if (isTouch) this.wake(); else window.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') this.wake(); }, true);
    root.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; e.preventDefault(); this.down(e, e.clientX < window.innerWidth / 2 ? 'left' : 'right'); });
    window.addEventListener('pointermove', (e) => this.move(e)); for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, (e) => this.up(e, n === 'pointercancel'));
    document.addEventListener('contextmenu', (e) => { if (this.on && !(e.target instanceof HTMLInputElement)) e.preventDefault(); });
  }
  wake() { if (this.on) return; this.on = true; this.input.touch = this; document.body.classList.add('touch'); }
  /** The meter for the wild tricks can be pressed, or swiped from. */
  meter(root) { root.addEventListener('pointerdown', (e) => { if (!this.on || this.mode !== 'ride') return; e.preventDefault(); this.down(e, 'wild'); }); }

  down(e, side) {
    const { clientX: x, clientY: y, pointerId: id } = e;
    if (this.mode === 'ride') this.swipes.down(id, side, x, y, this.air);
    else if (side === 'left' && this.mode !== 'look') this.walk ??= { id, x0: x, y0: y, x, y };
    else if (!this.eye) this.eye = { id, x, y, t: 0, far: 0 };
  }
  move(e) {
    if (!this.on) return; const { clientX: x, clientY: y, pointerId: id } = e; this.swipes.move(id, x, y); if (this.walk?.id === id) Object.assign(this.walk, { x, y });
    const f = this.eye; if (f?.id === id) { this.onLook(x - f.x, y - f.y); f.far += Math.hypot(x - f.x, y - f.y); f.x = x; f.y = y; }
  }
  up(e, lost) {
    if (!this.on) return; const id = e.pointerId; if (lost) this.swipes.cancel(id); else this.swipes.up(id, this.air); if (this.walk?.id === id) this.walk = null;
    if (this.eye?.id === id) { if (!lost && !this.eye.eyes && this.eye.far < 12 && this.eye.t < 0.35) this.input.pressed.add('Mouse0'); this.blink(); this.eye = null; } // a tap: what she says, all at once
    for (const [code, k] of this.keys) if (k.id === id) this.let(code);
  }
  blink() { if (this.eye?.eyes) { this.eye.eyes = false; this.input.down.delete('KeyZ'); } }
  let(code) { const k = this.keys.get(code); if (!k) return; k.id = null; k.b.classList.remove('held'); this.input.down.delete(code); }
  clear() { this.swipes.clear(); this.walk = null; this.blink(); this.eye = null; for (const code of this.keys.keys()) this.let(code); }

  /** `mode`: 'ride', 'walk', 'race' (a stick and buttons), 'look' (nothing but looking), or 'off'. `buttons`: [[key, what it does, big]]. `pause`: whether the game can be stopped here. */
  update(dt, { mode, air = false, buttons = [], pause = false, eyes = false }) {
    if (!this.on) return; this.air = air; if (mode !== this.mode) { this.clear(); this.mode = mode; this.root.dataset.mode = mode; if (mode === 'ride') this.tilt.reset(); }
    this.pauseKey.hidden = !pause; this.root.hidden = mode === 'off'; const shown = mode === 'off' ? '' : JSON.stringify(buttons);
    if (shown !== this.shown) {
      this.shown = shown; for (const code of this.keys.keys()) this.let(code); this.keys.clear(); this.pad.replaceChildren();
      if (shown) for (const [code, text, big] of buttons) { const b = el('button', big ? 'big' : '', this.pad, text); b.type = 'button'; b.tabIndex = -1; const k = { b, id: null }; this.keys.set(code, k); b.addEventListener('pointerdown', (e) => { e.preventDefault(); k.id = e.pointerId; b.classList.add('held'); this.input.pressed.add(code); this.input.down.delete(code); this.input.down.add(code); }); }
    }
    if (mode === 'ride') { this.swipes.update(dt, air); this.tilt.update(dt, this.wanted ? this.motion.live : null); }
    if (this.eye) { this.eye.t += dt; if (eyes && !this.eye.eyes && this.eye.t > EYES && this.eye.far < 10) { this.eye.eyes = true; this.input.down.add('KeyZ'); } }
    const f = this.swipes.left ?? this.walk; this.ring.classList.toggle('on', !!f);
    if (f) { const s = stick(f, 0); this.ring.style.transform = `translate(${f.x0}px, ${f.y0}px)`; this.knob.style.transform = `translate(${s.x * RADIUS}px, ${s.y * RADIUS}px)`; }
  }
  get tilting() { return this.wanted && !!this.motion.live; }

  /** The thumb on the left, -1 to 1 each way, y down. */
  get stick() { return this.walk ? stick(this.walk) : this.swipes.stick; }
  /** How she is to ride: into `inp`, over what the keys say. */
  ride(inp) {
    if (this.mode !== 'ride') return; const s = this.swipes.stick, { tilt } = this, thumb = Math.hypot(s.x, s.y) > 0;
    const steer = Math.abs(s.x) > 0.12 ? s.x : tilt.steer; if (steer) inp.steer = steer;
    if (s.y < -0.6 || (!thumb && tilt.fore)) inp.tuck = true; if (s.y > 0.6 || (!thumb && tilt.back)) inp.brake = true;
    if (this.swipes.takeJump()) inp.jump = true; this.side = steer;
  }
  /** Into the trick keys (Input.tricks). */
  trick(keys) {
    if (this.mode !== 'ride') return keys; const { swipes } = this, k = swipes.take(), s = swipes.stick, x = Math.abs(s.x) > 0.4 ? s.x : this.tilt.steer;
    if (k) { keys[k.kind] = true; keys.dir = k.dir; } else if (!keys.dir) keys.dir = (s.y < -0.6 ? 'W' : s.y > 0.6 ? 'S' : '') + (x < -0.5 ? 'A' : x > 0.5 ? 'D' : '');
    keys.holding ||= swipes.holding; keys.jump ||= swipes.high; return keys;
  }
}

/** Once, inside a tap: the whole screen, and the phone on its side, where the browser lets a page have them. */
export async function fill() {
  if (!isTouch || document.fullscreenElement || !document.fullscreenEnabled) return;
  try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } catch { /* it plays the way it is held */ }
}
