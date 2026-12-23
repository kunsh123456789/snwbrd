const { sin, cos, asin, atan2, sign, abs, min, max, PI } = Math, RAD = PI / 180, wrap = (a) => atan2(sin(a), cos(a));
const DEAD = 2.5, FULL = 24;                       // degrees to the side that do nothing yet, and that are a full turn
const FORE = 15, BACK = 17, EASE = 5;              // degrees away from him to tuck, towards him to brake; and how much of that lets go again
const SETTLE = 3.5;                                // s in which the way he holds it becomes the middle, as long as he asks for nothing

/** How the phone is held, whichever way up the screen is: `side`, its right edge down (degrees), and `pitch`, 0 upright and 90 flat on its back. From the angles of a `deviceorientation`. */
export function held(beta, gamma, screen = 0) {
  const b = beta * RAD, g = gamma * RAD, a = screen * RAD, ux = -cos(b) * sin(g), uy = sin(b), uz = cos(b) * cos(g); // which way is up, seen from the phone
  const x = ux * cos(a) - uy * sin(a), y = ux * sin(a) + uy * cos(a);
  return { side: asin(max(-1, min(1, -x))) / RAD, pitch: atan2(uz, y) / RAD };
}

/** From how it is held to what she does. `strength`: 1 as it is, more for less tilting. */
export class Tilt {
  constructor() { this.strength = 1; this.reset(); }
  /** Held anew: the first moment of it is the middle. */
  reset() { this.mid = null; this.steer = 0; this.fore = this.back = false; }
  update(dt, h) {
    if (!h) { this.steer = 0; this.fore = this.back = false; return this; }
    this.mid ??= h.pitch; const s = abs(h.side) * this.strength, off = wrap((h.pitch - this.mid) * RAD) / RAD * this.strength;
    this.steer = sign(h.side) * min(1, max(0, (s - DEAD) / (FULL - DEAD))) ** 1.2;
    this.fore = off > (this.fore ? FORE - EASE : FORE); this.back = off < -(this.back ? BACK - EASE : BACK);
    if (!this.fore && !this.back) this.mid += wrap((h.pitch - this.mid) * RAD) / RAD * (1 - Math.exp(-dt / SETTLE));
    return this;
  }
}

const late = (p, ms) => Promise.race([p, new Promise((done) => setTimeout(done, ms))]);
/** The phone's own sense of which way is up, if the browser shares it. */
export class Motion {
  constructor() { this.now = null; this.on = false; this.last = 0; this.state = 'asleep'; } // asleep, asking, on, none
  listen() {
    if (this.listening) return; this.listening = true;
    window.addEventListener('deviceorientation', (e) => { if (e.beta === null || e.gamma === null) return; this.now = held(e.beta, e.gamma, screen.orientation?.angle ?? window.orientation ?? 0); this.last = performance.now(); this.state = 'on'; });
  }
  get live() { return this.now && performance.now() - this.last < 1200 ? this.now : null; }
  /** Only inside a tap: iPhones ask him then. Where the page itself needs leave first (claude.ai), that is asked for if nothing comes. */
  async ask() {
    if (this.state === 'on' || this.state === 'asking' || typeof DeviceOrientationEvent === 'undefined') { if (this.state === 'asleep') this.state = 'none'; return this.state === 'on'; }
    this.state = 'asking'; let ok = true; const own = DeviceOrientationEvent.requestPermission;
    if (own) try { ok = (await own.call(DeviceOrientationEvent)) === 'granted'; } catch { ok = false; }
    this.listen(); if (ok) await late(new Promise(() => {}), 1100);
    if (this.state !== 'on' && !this.asked) { this.asked = true; try { const p = await late(window.claude?.use?.('permissions') ?? null, 4000); if (p && (await p.state?.('motion')) !== 'unavailable') await p.request(['motion']); await late(new Promise(() => {}), 1100); } catch { /* he would rather not, or it cannot be had here */ } }
    if (this.state !== 'on') this.state = 'none'; return this.state === 'on';
  }
}
