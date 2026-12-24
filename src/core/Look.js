/**
 * The mouse as a camera control. A click on the picture locks the pointer, so just moving it looks around; Esc lets it go.
 * Where the page may not lock it (some embedded frames), dragging does the same.
 */
export class Look {
  /** `wants` says whether there is a camera to turn right now, rather than something to click on. */
  constructor(dom, wants) {
    this.dom = dom; this.wants = wants;
    this.x = this.y = 0;                  // pixels moved since last taken
    this.speed = 1;                       // from the settings
    this.given = false;                   // the game itself let the pointer go; otherwise the player did, with Esc, and `onLost` is told
    let from = null;
    dom.addEventListener('pointerdown', (e) => {
      if (!wants() || this.locked || (e.pointerType !== 'mouse' && document.body.classList.contains('touch'))) return; // fingers: touch/Touch.js
      from = [e.clientX, e.clientY];
      if (e.pointerType === 'mouse') this.lock();
      else dom.setPointerCapture(e.pointerId);
    });
    window.addEventListener('pointermove', (e) => {
      if (this.locked || !from) return;
      if (wants()) { this.x += e.clientX - from[0]; this.y += e.clientY - from[1]; }
      from = [e.clientX, e.clientY];
    });
    for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, () => { from = null; });
    document.addEventListener('mousemove', (e) => {
      if (this.fresh) { this.fresh = false; return; } // the first one after locking can be the jump to the middle
      if (!this.locked || !wants() || Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return; // some browsers send one wild jump
      this.x += e.movementX * 0.55; this.y += e.movementY * 0.55;
    });
    document.addEventListener('pointerlockchange', () => { from = null; this.fresh = this.locked; document.body.classList.toggle('mouse-locked', this.locked); if (!this.locked && !this.given) this.onLost?.(); });
  }

  get locked() { return document.pointerLockElement === this.dom; }
  /** Only works inside a click. */
  lock() { this.given = false; if (!this.locked) try { this.dom.requestPointerLock?.()?.catch?.(() => {}); } catch { /* not allowed here: drag instead */ } }
  free() { this.given = true; if (this.locked) document.exitPointerLock(); }

  /** Movement since the last call. */
  take() { const out = { x: this.x * this.speed, y: this.y * this.speed }; this.x = this.y = 0; return out; }
}
