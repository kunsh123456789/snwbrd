/** The music while she is in the air: the higher, the more muffled, and as loud as ever. Over bumps nothing happens to it. Knows nothing about the page. */
const FROM = 3, FULL = 15;           // m above the snow: under the first it is left alone (bumps and hops stay below it), at the second it is at its dullest
const OPEN = 20000, TOP = 14000, DULL = 450; // Hz

/** What a record sounds like on the whole: a slow average over what an analyser hears of it, and how much of its loudness is under a tone. */
export class Timbre {
  constructor(size, hz) { this.p = new Float32Array(size); this.hz = hz; this.t = 0; this.heavy = Float32Array.from(this.p, (_, i) => { const f = (i + 0.25) * hz; return (f < 90 ? 0.6 : 1) * (1 + 1.5 * Math.min(1, Math.max(0, (f - 800) / 1200))); }); } // the ear hears the top of it better
  clear() { this.t = 0; }
  hear(dt, bins, from, to) { this.t += dt; const k = Math.max(dt / this.t, 1 - Math.exp(-dt / 3)), step = (to - from) / 255; for (let i = 0; i < bins.length; i++) this.p[i] += (bins[i] ? 10 ** ((from + bins[i] * step) / 10) - this.p[i] : -this.p[i]) * k; }
  /** How much louder to play it with only what is under `tone` Hz left, for it to be as loud as before. */
  makeup(tone) {
    if (tone >= OPEN) return 1; let all = 0, left = 0; this.p.forEach((p, i) => { const e = p * this.heavy[i]; all += e; left += e / (1 + ((i + 0.25) * this.hz / tone) ** 2) ** 2; });
    return all > 0 ? Math.min(2.4, Math.sqrt(all / left)) : 1;
  }
}
export const muffled = (high) => (high <= FROM ? OPEN : TOP * (DULL / TOP) ** Math.min(1, (high - FROM) / (FULL - FROM)) ** 0.85);

export class Aloft {
  constructor() { this.on = true; this.tone = OPEN; }
  /** Every frame. `high`: m above the snow, 0 for on it. Gives what to change the music to, { tone, slow }, or null: how loud, each record knows itself (Timbre). */
  update(high) {
    const tone = this.on ? muffled(high) : OPEN; if (tone === this.tone || (tone !== OPEN && this.tone !== OPEN && Math.abs(Math.log(tone / this.tone)) < 0.03)) return null;
    this.tone = tone; return { tone, slow: tone === OPEN ? 0.05 : 0.09 };
  }
}
/** Two more knobs at the end of what plays, for this alone. */
export function airway(ctx) {
  const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'lowpass'; f.Q.value = 0.5; f.frequency.value = OPEN; f.connect(g);
  return { in: f, out: g, set({ tone, gain, slow }) { const t = ctx.currentTime; for (const [p, v] of [[f.frequency, tone], [g.gain, gain]]) { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, slow); } } };
}
