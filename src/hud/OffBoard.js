import './offboard.css';
import { Hold } from './Hold.js';

/** "Hold Q: get off board", while she rides. It fills up as it is held, by the key or with the mouse. */
export class OffBoard {
  constructor() {
    const b = this.root = document.createElement('button'); b.id = 'off-board'; b.type = 'button'; b.tabIndex = -1; b.innerHTML = '<i></i><span>Hold</span><kbd>Q</kbd><span></span>'; document.body.append(b);
    this.fill = b.firstChild; this.what = b.lastChild; this.hold = new Hold(); this.hit = this.down = false;
    b.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); b.setPointerCapture(e.pointerId); this.hit = this.down = true; });
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture', 'contextmenu']) b.addEventListener(k, (e) => { if (k === 'contextmenu') e.preventDefault(); this.down = false; });
  }
  /** `on`: she can get off. `stopping`: she is about to, and can think again. True once, when it has been held for long enough. */
  update(dt, input, on, stopping, can) {
    const hit = input.consume('KeyQ') || this.hit; this.hit = false; if (on !== this.on) { this.on = on; this.root.classList.toggle('on', on); }
    const done = this.hold.update(dt, on && hit, on && (input.has('KeyQ') || this.down), can), text = stopping ? 'keep riding' : 'get off board';
    if (this.what.textContent !== text) this.what.textContent = text; const u = this.hold.u.toFixed(3); if (u !== this.u) this.fill.style.scale = `${this.u = u} 1`;
    return done;
  }
}
