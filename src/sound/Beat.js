const HZ = 50, KEEP = 6 * HZ, NEAR = 0.45, FAR = 1; // a head nods between once in 0.45 s and once a second, whatever the drummer does

/** Finds the beat in a record by ear: feed it how loud the low notes are, and ask it where in the beat you are. */
export class Beat {
  constructor() { this.hits = new Float32Array(KEEP); this.clear(); }
  clear() { this.hits.fill(0); this.n = 0; this.owed = 0; this.was = 0; this.period = 0.7; this.count = 0; this.sure = 0; this.behind = 0; }
  /** `count` goes up by one each beat, whole on the beat itself. */
  hear(dt, low) {
    const step = dt / this.period, catching = Math.max(-0.3 * step, Math.min(0.3 * step, this.behind)); this.behind -= catching; this.count += step + catching; this.owed += dt; // late or early, she eases back into it
    let hit = Math.max(0, low - this.was); this.was = low;
    while (this.owed >= 1 / HZ) { this.owed -= 1 / HZ; this.hits.copyWithin(0, 1); this.hits[KEEP - 1] = hit; hit = 0; if (++this.n % 25 === 0 && this.n >= 100) this.find(); }
  }
  find() {
    const from = Math.max(0, KEEP - this.n), h = this.hits.map((v, i) => (i < from ? 0 : v + 0.6 * ((this.hits[i - 1] ?? 0) + (this.hits[i + 1] ?? 0)) + 0.2 * ((this.hits[i - 2] ?? 0) + (this.hits[i + 2] ?? 0))));
    let mean = 0; for (let i = from; i < KEEP; i++) mean += h[i] / (KEEP - from); for (let i = from; i < KEEP; i++) h[i] -= mean;
    const like = (lag) => { let s = 0; for (let i = from + lag; i < KEEP; i++) s += h[i] * h[i - lag]; return s / (KEEP - from - lag); }, all = like(0); if (all < 1e-7) { this.sure *= 0.7; return; }
    let best = 0, top = -1; for (let lag = Math.round(NEAR * HZ); lag <= FAR * HZ; lag++) { const v = like(lag) * Math.exp(-0.5 * (Math.log2(lag / HZ / 0.62) / 0.75) ** 2) * (this.sure && Math.abs(lag / HZ / this.period - 1) < 0.05 ? 1.35 : 1); if (v > top) { top = v; best = lag; } } // and what she is nodding to already has the better of it
    const a = like(best - 1), b = like(best), c = like(best + 1), bend = a - 2 * b + c, lag = best + (bend < 0 ? Math.max(-0.5, Math.min(0.5, (a - c) / (2 * bend))) : 0);
    this.sure += (Math.max(0, Math.min(1, b / all)) - this.sure) * 0.5; if (b / all < 0.12) return;
    let ago = 0, most = -Infinity; for (let o = 0; o < lag; o++) { let s = 0; for (let k = 0; ; k++) { const i = Math.round(KEEP - 1 - o - k * lag); if (i < from) break; s += h[i]; } if (s > most) { most = s; ago = o; } }
    this.period += (lag / HZ - this.period) * (Math.abs(lag / HZ - this.period) > 0.08 ? 1 : 0.4);
    const off = (ago / lag - (this.count % 1) + 1.5) % 1 - 0.5; this.behind = off * Math.min(1, 0.3 + 2 * this.sure);
  }
}
