import './stamp.css';

export const LINES = { down: ['Down.', 'smug'], wear: ['Wear it. It suits you.', 'smug'], wanted: ['...Did you just *want* that one?', 'whoa'], full: ['I\'ve run out of *face*.', 'eyeroll'] };
export const MOST = 3;
const COMES = 1.7, HITS = 1.9, SAYS = 2.7, UP = 5, OVER = 5.6; // s
const LUGS = 9;

/** The sole of her boot, 1 long and about 0.4 wide, toes up: `rubber` round it, and only the `tread` in a print. */
function sole(c, rubber, tread) {
  const shape = () => { c.beginPath(); c.moveTo(-0.02, -0.5); c.bezierCurveTo(0.16, -0.51, 0.215, -0.36, 0.205, -0.2); c.bezierCurveTo(0.2, -0.05, 0.13, 0.02, 0.135, 0.14); c.bezierCurveTo(0.17, 0.3, 0.17, 0.5, 0.01, 0.5); c.bezierCurveTo(-0.16, 0.5, -0.155, 0.3, -0.13, 0.14); c.bezierCurveTo(-0.12, 0.02, -0.2, -0.05, -0.205, -0.2); c.bezierCurveTo(-0.21, -0.38, -0.16, -0.49, -0.02, -0.5); };
  c.save(); if (rubber) { shape(); c.fillStyle = rubber; c.fill(); } shape(); c.clip(); c.strokeStyle = c.fillStyle = tread; c.lineWidth = 0.034; c.lineJoin = 'miter';
  for (let i = 0; i < LUGS; i++) { const y = -0.52 + i * 0.066; if (y > 0) break; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 0.015, y); c.lineTo(s * 0.115, y + 0.045); c.lineTo(s * 0.22, y + 0.015); c.stroke(); } }
  for (let i = 0; i < 5; i++) c.fillRect(-0.2, 0.2 + i * 0.062, 0.4, 0.034);
  c.restore(); shape(); c.strokeStyle = tread; c.lineWidth = 0.022; c.stroke();
}

/** Her trademark. "Down.", his eyes drop, and the boot comes. What it leaves stays on the screen until the end of the next run. */
export class Stamp {
  /** `say(line)`, `thump()`: what it needs. `still()`: nothing may rush at him. */
  constructor({ say, thump, still = () => false }) {
    Object.assign(this, { say, thump, still }); this.t = -1; this.prints = 0;
    const root = this.root = document.createElement('div'); root.id = 'stamp'; root.setAttribute('aria-hidden', 'true');
    this.left = document.createElement('canvas'); this.boot = document.createElement('canvas'); this.boot.className = 'boot'; root.append(this.left, this.boot); document.body.append(root);
    this.boot.width = this.boot.height = 900; const c = this.boot.getContext('2d'); c.translate(450, 450); c.scale(880, 880); sole(c, '#1b1417', '#3a2c31');
    window.addEventListener('resize', () => this.draw());
  }
  get on() { return this.t >= 0; }
  /** How far down his eyes are, 0 to 1. */
  get low() { return this.on && this.t < UP ? 1 : 0; }
  /** `wanted`: he has been asking for it. */
  start(wanted = false) { if (this.on) return; this.t = 0; this.after = this.prints + 1 >= MOST ? LINES.full : wanted && this.prints ? LINES.wanted : LINES.wear; this.say(LINES.down); }
  /** Off again, whatever it was doing. */
  stop() { this.t = -1; this.boot.style.opacity = 0; }
  /** Gives 'hit' on the frame it lands. */
  update(dt) {
    if (!this.on) return null; const was = this.t, t = this.t += dt, past = (at) => was < at && t >= at, calm = this.still();
    const k = Math.min(1, Math.max(0, (t - COMES) / (HITS - COMES))), gone = Math.min(1, Math.max(0, (t - HITS - 0.14) / 0.3)); this.boot.style.opacity = t < COMES ? 0 : calm ? k * (1 - gone) : 1 - gone; this.boot.style.transform = `translate(-50%, ${calm ? -50 : -50 + 70 * (1 - k)}%) rotate(-7deg) scale(${calm ? 1 : 0.22 + 0.78 * k * k + 0.35 * gone})`;
    if (past(SAYS)) this.say(this.after); if (t > OVER) this.stop();
    if (!past(HITS)) return null; this.thump(); this.show(Math.min(MOST, this.prints + 1)); return 'hit';
  }
  /** This many prints on his face. */
  show(n) { if (n === this.prints) return; this.prints = n; this.draw(); this.root.classList.toggle('worn', n > 0); }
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
