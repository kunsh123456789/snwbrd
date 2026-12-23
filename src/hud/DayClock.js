/** What time it is on the mountain when each kind of weather comes in, in minutes past midnight. Read down the list `Weather` goes through, time never seems to run backwards: evening, next morning, night, next noon. */
const COMES = { sunset: 16 * 60 + 20, dusk: 17 * 60 + 35, snow: 8 * 60 + 40, night: 21 * 60 + 15, mist: 23 * 60 + 40, day: 11 * 60 + 30 };
const LASTS = { sunset: 75, dusk: 80, snow: 420, night: 560, mist: 400, day: 270 }; // minutes until the sky would no longer fit
const PACE = 6, DAY = 1440;       // seconds played for a minute on the clock
const SWEEP = 1.4;                // s that the hands take to get to another time of day

/** The time on the mountain. It goes with the sky, and runs on by itself. */
export class DayClock {
  constructor(kind = 'sunset') { this.kind = kind; this.gone = 0; this.now = COMES[kind]; this.sweep = null; }
  /** Slower and slower towards the end of its part of the day, so that it never gets there. */
  get due() { const m = this.gone / PACE, all = LASTS[this.kind]; return COMES[this.kind] + all * (1 - Math.exp(-m / all)); }
  update(dt, kind = this.kind, at = null) { // `at`: the time itself, where somebody has it in hand
    if (at !== null) { this.now = at; this.sweep = null; this.kind = 'held'; return; }
    if (kind !== this.kind && kind in COMES) { this.kind = kind; this.gone = 0; const from = this.now, ahead = (((COMES[kind] - from) % DAY) + DAY) % DAY; this.sweep = { t: 0, from, ahead }; }
    this.gone += dt;
    if (this.sweep) { const s = this.sweep; s.t += dt; const u = Math.min(1, s.t / SWEEP); this.now = (s.from + s.ahead * u * u * (3 - 2 * u)) % DAY; if (u >= 1) this.sweep = null; } else this.now = this.due % DAY;
  }
}
/** Minutes past midnight as they are written where the player is. */
export function written(minutes, twelve = true) {
  const t = Math.floor(minutes) % DAY, h = Math.floor(t / 60), m = String(t % 60).padStart(2, '0');
  return twelve ? `${h % 12 || 12}:${m} ${h < 12 ? 'am' : 'pm'}` : `${String(h).padStart(2, '0')}:${m}`;
}
/** Minutes past midnight for a hand that points `x`, `y` (down is plus) from the middle: midnight at the bottom, noon at the top, round with the clock. */
export const pointed = (x, y) => (((Math.atan2(-x, y) / (2 * Math.PI)) * DAY) % DAY + DAY) % DAY;
