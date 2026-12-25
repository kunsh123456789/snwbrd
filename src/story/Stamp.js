import './stamp.css';

export const LINES = { down: ['Down.', 'smug'], wear: ['Wear it. It suits you.', 'smug'], wanted: ['...Did you just *want* that one?', 'whoa'], full: ['I\'ve run out of *face*.', 'eyeroll'] };
export const MOST = 3;
const LIFTS = 0.85, AIMS = 1.4, COMES = 1.78, HITS = 1.9, GRINDS = 2.05, LEAVES = 2.95, CLEAR = 3.2, SAYS = 3.3, UP = 5.4, OVER = 6; // s: her knee comes up, she takes aim, the boot comes, lands, twists, lifts off again, …
const LASTS = 40, FADES = 5; // s a print stays on his face, and how long it takes to go
const { min, max, sin, exp } = Math, ramp = (t, a, b) => { const u = min(1, max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const LUGS = 9, CLOSE = 1.6; // how much longer than the screen her sole is when it is on his face

/** The sole of her boot, 1 long and about 0.4 wide, toes up: `rubber` round it, and only the `tread` in a print. */
function sole(c, rubber, tread, real = false) {
  const shape = () => { c.beginPath(); c.moveTo(-0.02, -0.5); c.bezierCurveTo(0.16, -0.51, 0.215, -0.36, 0.205, -0.2); c.bezierCurveTo(0.2, -0.05, 0.13, 0.02, 0.135, 0.14); c.bezierCurveTo(0.17, 0.3, 0.17, 0.5, 0.01, 0.5); c.bezierCurveTo(-0.16, 0.5, -0.155, 0.3, -0.13, 0.14); c.bezierCurveTo(-0.12, 0.02, -0.2, -0.05, -0.205, -0.2); c.bezierCurveTo(-0.21, -0.38, -0.16, -0.49, -0.02, -0.5); };
  c.save(); if (rubber) { shape(); c.fillStyle = rubber; c.fill(); } shape(); c.clip(); c.strokeStyle = c.fillStyle = tread; c.lineWidth = 0.034; c.lineJoin = 'miter';
  for (let i = 0; i < LUGS; i++) { const y = -0.52 + i * 0.066; if (y > 0) break; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 0.015, y); c.lineTo(s * 0.115, y + 0.045); c.lineTo(s * 0.22, y + 0.015); c.stroke(); } }
  for (let i = 0; i < 5; i++) c.fillRect(-0.2, 0.2 + i * 0.062, 0.4, 0.034);
  if (real) { // worn edges catching the light, and snow packed between the lugs
    let n = 41; const rand = () => (n = (n * 16807) % 2147483647) / 2147483647; const g = c.createLinearGradient(-0.2, -0.5, 0.2, 0.5); g.addColorStop(0, 'rgba(255,236,214,.2)'); g.addColorStop(0.5, 'rgba(255,236,214,.03)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = g; c.fillRect(-0.3, -0.6, 0.6, 1.2);
    for (let i = 0; i < 26; i++) { const x = -0.2 + 0.4 * rand(), y = -0.5 + rand(), wide = 0.012 + 0.03 * rand(); for (let k = 0; k < 60; k++) { const a = 6.3 * rand(), far = wide * Math.sqrt(rand()), s = 0.0012 + 0.0045 * rand() * rand(); c.fillStyle = `rgba(${222 + 28 * rand()}, ${232 + 18 * rand()}, 250, ${0.4 + 0.55 * rand()})`; c.fillRect(x + 1.5 * far * Math.cos(a), y + 0.6 * far * Math.sin(a), s * 1.4, s); } }
  }
  c.restore(); shape(); c.strokeStyle = tread; c.lineWidth = 0.022; c.stroke();
}

/** Her trademark. "Down.", his eyes drop, and the boot comes. What it leaves stays on the screen for a while, or until the end of the next run. */
export class Stamp {
  /** `say(line)`, `thump()`, `grind()`: what it needs. `still()`: nothing may rush at him. `boot()`: where her real boot is on the screen, see Stomp.seen. */
  constructor({ say, thump, grind = () => {}, still = () => false, boot = () => null }) {
    Object.assign(this, { say, thump, grind, still, real: boot }); this.t = -1; this.prints = 0; this.age = 0;
    const root = this.root = document.createElement('div'); root.id = 'stamp'; root.setAttribute('aria-hidden', 'true');
    this.left = document.createElement('canvas'); this.boot = document.createElement('canvas'); this.boot.className = 'boot'; this.dark = document.createElement('div'); this.dark.className = 'dark'; root.append(this.left, this.dark, this.boot); document.body.append(root);
    this.boot.width = this.boot.height = 1600; const c = this.boot.getContext('2d'); c.translate(800, 800); c.scale(1564, 1564); sole(c, '#1b1417', '#3a2c31', true);
    window.addEventListener('resize', () => this.draw());
  }
  get on() { return this.t >= 0; }
  /** Her boot comes up, stays there, and goes down again. Nothing is said about it. */
  spare() { if (this.on) return; this.t = 0; this.spared = true; }
  /** How far down his eyes are, 0 to 1. */
  get low() { if (this.spared) return this.on && this.t < 4.6 ? 1 : 0; return this.on && this.t < UP ? 1 : 0; }
  /** `wanted`: he has been asking for it. */
  start(wanted = false) { if (this.on) return; this.t = 0; this.after = this.prints + 1 >= MOST ? LINES.full : wanted && this.prints ? LINES.wanted : LINES.wear; this.say(LINES.down); }
  /** What her leg does: `up` her knee, `out` the boot towards his face, both 0 to 1. */
  get leg() { const { t } = this; if (t < 0) return { up: 0, out: 0 }; if (this.spared) return { up: ramp(t, LIFTS, AIMS) * (1 - ramp(t, 2.9, 3.9)), out: 0 }; return { up: ramp(t, LIFTS, AIMS) * (1 - ramp(t, CLEAR, CLEAR + 0.55)), out: -0.12 * ramp(t, AIMS, COMES - 0.04) * (1 - ramp(t, COMES - 0.04, COMES)) + ramp(t, COMES - 0.09, COMES + 0.03) * (1 - ramp(t, LEAVES + 0.1, CLEAR + 0.2)) }; }
  /** How hard his head is knocked back, 0 to 1. */
  get knock() { const u = this.t - HITS; if (u < 0 || this.still()) return 0; return 0.55 * exp(-5 * u) * min(1, u / 0.04) * Math.cos(9 * u) + (this.t > GRINDS && this.t < LEAVES ? 0.05 * sin(13 * u) : 0); }
  /** Off again, whatever it was doing. */
  stop() { this.t = -1; this.spared = false; this.root.classList.remove('kick'); this.boot.style.opacity = this.dark.style.opacity = 0; }
  /** Gives 'hit' on the frame it lands. */
  update(dt) {
    if (this.on && this.spared) { if ((this.t += dt) > 5) this.stop(); return null; } if (!this.on) return null; const was = this.t, t = this.t += dt, past = (at) => was < at && t >= at, calm = this.still(), { boot, dark } = this;
    this.root.classList.toggle('kick', t > COMES && t < CLEAR);
    if (calm) { boot.style.opacity = ramp(t, COMES, HITS) * (1 - ramp(t, LEAVES, CLEAR)); boot.style.transform = 'translate(-50%, -50%) rotate(-7deg)'; }
    else if (t < COMES || t > CLEAR) boot.style.opacity = 0;
    else { // it takes over from her real boot as far off as that is, and comes the rest of the way: twice as near, twice as big
      const W = window.innerWidth, H = window.innerHeight, full = 1.9 * max(W, H) * 880 / 900, real = this.real() ?? { x: W / 2, y: H * 0.6, d: 0.9, long: 0.3 * H }, near = real.long / full / CLOSE;
      const k = t < HITS ? ((t - COMES) / (HITS - COMES)) ** 1.6 : t < LEAVES ? 1 : 1 - ramp(t, LEAVES, CLEAR), d = max(0.02, real.d + (near - real.d) * k), size = real.long / d / full, twist = ramp(t, GRINDS, GRINDS + 0.2) * (1 - ramp(t, LEAVES - 0.1, LEAVES)) * sin((t - GRINDS) * 9.5), press = t > HITS && t < LEAVES ? 0.09 * exp(-9 * (t - HITS)) * Math.cos(26 * (t - HITS)) + 0.04 * Math.abs(twist) : 0;
      boot.style.opacity = min(1, (t - COMES) / 0.03) * (t > LEAVES ? 1 - ramp(t, CLEAR - 0.07, CLEAR) : 1);
      boot.style.transform = `translate(-50%, -50%) translate(${((real.x - W / 2) * (1 - k)).toFixed(1)}px, ${((real.y - H / 2) * (1 - k) + 0.2 * full * CLOSE * k ** 3).toFixed(1)}px) perspective(${(1.5 * max(W, H)).toFixed(0)}px) rotateX(${(26 * (1 - k)).toFixed(1)}deg) rotate(${(-7 + 11 * twist).toFixed(2)}deg) scale(${(size * (1 + press)).toFixed(4)})`;
    }
    dark.style.opacity = calm ? 0 : 0.55 * ramp(t, AIMS, HITS) * (1 - ramp(t, LEAVES, CLEAR));
    if (past(GRINDS) || past(GRINDS + 0.33) || past(GRINDS + 0.66)) this.grind(); if (past(SAYS)) this.say(this.after); if (t > OVER) this.stop();
    if (!past(HITS)) return null; this.thump(); this.show(min(MOST, this.prints + 1)); return 'hit';
  }
  /** Time goes by, wherever he is. Gives 'gone' when the last of it has faded from his face. */
  wear(dt) {
    if (!this.prints) return null; if (!this.on) this.age += dt; const u = max(0, this.age - LASTS) / FADES; this.left.style.opacity = u ? (this.root.classList.contains('faint') ? 0.35 : 1) * max(0, 1 - u) : '';
    if (u < 1) return null; this.show(0); return 'gone';
  }
  /** This many prints on his face, fresh. */
  show(n) { this.age = 0; this.left.style.opacity = ''; if (n === this.prints) return; this.prints = n; this.draw(); this.root.classList.toggle('worn', n > 0); }
  /** 'full' or 'faint', from the settings. */
  set(how) { this.root.classList.toggle('faint', how === 'faint'); }
  draw() {
    const { left } = this, w = left.width = Math.ceil(window.innerWidth / 2), h = left.height = Math.ceil(window.innerHeight / 2), c = left.getContext('2d'), long = 1.12 * Math.max(w, h); if (!this.prints) return;
    const wide = w > h;
    for (let i = 0; i < this.prints; i++) { c.save(); c.translate(w * [0.5, 0.42, 0.57][i], h * [0.5, 0.6, 0.42][i]); c.rotate((wide ? Math.PI / 2 : 0) + [-0.13, 0.3, -0.42][i]); c.scale(long * (wide ? 1 : 0.92), long * (wide ? 0.92 : 0.8)); if (wide) c.scale(1.35, 1); sole(c, 'rgba(58, 38, 34, .26)', 'rgba(46, 29, 27, .74)'); c.restore(); }
    // it did not take everywhere: crumbs of snow and dirt
    c.globalCompositeOperation = 'destination-out'; let n = 77; const rand = () => (n = (n * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 900; i++) { c.globalAlpha = 0.25 + 0.6 * rand(); c.fillRect(rand() * w, rand() * h, 1 + 3 * rand(), 1 + 3 * rand()); } c.globalAlpha = 1;
    // and the middle stays clear, so that a run can always be finished
    c.save(); c.translate(w / 2, h / 2); c.scale(w * 0.6, h * 0.62); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.52, 'rgba(0,0,0,.94)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  }
}
