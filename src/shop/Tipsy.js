const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const MOST = 5, SOBER = 80;                      // glasses until she drops; s for one of them to wear off

/** How much she has had: `level` in glasses. It shows a moment after it goes down, and it goes away by itself. */
export class Tipsy {
  constructor() { this.level = 0; this.felt = 0; this.t = 0; this.sore = 0; }
  /** One more; hot milk takes two away. True if that was the one too many. */
  drink(n = 1) { if (n) this.sore = n > 0 ? 0 : this.sore - 50; this.level = clamp(this.level + n, 0, MOST); return this.level > MOST - 0.6; }
  /** After a night in the snow, or with Sussy off. */
  clear(to = 0) { this.level = to; if (!to) this.felt = this.sore = 0; }
  /** The morning after: for `s` seconds. */
  regret(s = 100) { this.sore = s; this.level = Math.min(this.level, 1); this.felt = Math.min(this.felt, 1); }
  /** How she looks. */
  get state() { return this.sore > 0 ? 'hungover' : this.much > 0.15 ? 'tipsy' : null; }
  /** And how she stands: rad, sideways and forwards. */
  get reel() { return [0.13 * this.much * this.wave, 0.09 * this.much * Math.sin(this.t * 0.9 + 0.6)]; }
  update(dt) { this.t += dt; this.sore = Math.max(0, this.sore - dt); this.level = Math.max(0, this.level - dt / SOBER); this.felt += (this.level - this.felt) * (1 - Math.exp(-0.7 * dt)); if (this.felt < 0.01 && !this.level) this.felt = 0; }
  /** 0 to 1. The first glass hardly counts. */
  get much() { return clamp((this.felt - 0.5) / 3.5, 0, 1); }
  get wave() { return 0.62 * Math.sin(this.t * 1.13) + 0.38 * Math.sin(this.t * 2.41 + 1); }
  /** How far off the way she means to go she goes, rad; and what gets into the steering on the board, -1 to 1. */
  get stray() { return 0.75 * this.much * this.wave; }
  get steer() { return 0.42 * this.much * this.wave; }
  /** What it does to the picture: rad and px. */
  get roll() { return 0.075 * this.much * Math.sin(this.t * 0.83); }
  get blur() { return this.much < 0.12 ? 0 : 2.2 * this.much * (0.55 + 0.45 * Math.sin(this.t * 0.9)); }
}
/** Some of it comes out wrong. */
export function slur(text, much, roll = Math.random) {
  if (much < 0.4) return text; const out = text.replace(/\b([sS])(?=[aeiouln])/g, (m) => (roll() < much * 0.7 ? `${m}h` : m));
  return roll() < much * 0.5 ? out.replace(/([.!?])(\s|$)/, '$1 *Hic.*$2').replace(/\*/g, '') : out;
}
