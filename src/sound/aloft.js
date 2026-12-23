/** The music while she is in the air: it goes under, and comes back with a bump when she lands. A hop hardly touches it. Knows nothing about the page. */
const AFTER = 0.14, clamp = (x) => Math.min(1, Math.max(0, x));
export class Aloft {
  constructor() { this.t = 0; this.under = false; this.gone = false; }
  /** On the big ones it is as good as gone: there is only the wind. `big`: 0 to 1. */
  drop(big) { if (!this.t) return null; this.under = this.gone = true; return { tone: 300, gain: 0.30 - 0.24 * clamp(big), slow: 0.22 }; }
  /** Every frame. `up`: in the air. Gives what to change it to, { tone, gain, slow } and after a landing `back`, how long until it is itself again; or null. */
  update(up, dt) {
    if (up) { this.t += dt; if (this.under || this.t < AFTER) return null; this.under = true; return { tone: 520, gain: 0.7, slow: 0.26 }; }
    const long = this.t; this.t = 0; if (!this.under) return null; this.under = false; const all = this.gone; this.gone = false; return { tone: 20000, gain: 1 + (all ? 0.5 : 0.35) * clamp((long - 0.3) / 1.4), slow: 0.02, back: 0.16 };
  }
}
/** Two more knobs at the end of what plays, for this alone. */
export function airway(ctx) {
  const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'lowpass'; f.Q.value = 0.5; f.frequency.value = 20000; f.connect(g);
  return { in: f, out: g, set({ tone, gain, slow, back }) { const t = ctx.currentTime; for (const [p, v] of [[f.frequency, tone], [g.gain, gain]]) { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, slow); } if (back) g.gain.setTargetAtTime(1, t + back, 0.3); } };
}
