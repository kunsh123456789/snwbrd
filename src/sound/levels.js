/** How loud, how bright and how fast each sound plays, from what she is doing. Knows nothing about the page. */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const QUIET = Object.fromEntries(['glide', 'carve', 'wind', 'glove'].map((n) => [n, { gain: 0, tone: 1000, rate: 1 }]));
const FAST = 26;              // m/s, by when everything is as loud as it gets

/** `gale`: 0..1, how hard it blows by itself. `dig`: 0..1, how deep her edge is in (sim/Carve.js): louder and lower. `high`: 0..1, how far into a big jump: the wind is all there is. */
export function levels(s, glove = false, gale = 0, dig = 0, high = 0) {
  if (!s) return QUIET;
  const v = s.speed, k = clamp(v / FAST), on = s.grounded ? 1 : 0, { powder = 0, ice = 0 } = s.snow ?? {};
  const edge = clamp(0.75 * Math.abs(s.lean) ** 1.5 * clamp(v / 9) + s.scrub / 9), moving = clamp((v - 0.3) / 1.5);
  if (s.rail) return { ...QUIET, carve: { gain: 0.3 + 0.35 * k, tone: s.rail === 1 ? 11000 : 2600, rate: s.rail === 1 ? 1.75 + 0.3 * k : 0.8 + 0.3 * k }, glove: { gain: s.rail === 1 ? 0.25 : 0, tone: 4200, rate: 1.9 }, wind: { gain: 0.8 * k ** 1.6, tone: 350 + 3600 * k, rate: 0.85 + 0.45 * k } }; // steel sings, wood grumbles
  return {
    glide: { gain: on * moving * (0.12 + 0.5 * k) * (1 - 0.35 * ice) * (1 - 0.4 * edge), tone: (700 + 6500 * k) * (1 - 0.55 * powder) * (1 + 0.5 * ice), rate: 0.82 + 0.4 * k },
    carve: { gain: Math.min(1.1, on * moving * edge * (0.3 + 0.7 * k) * (1 - 0.25 * powder) * (1 + 0.7 * dig)), tone: (2200 + 7500 * k) * (1 - 0.5 * powder) * (1 + 0.5 * ice), rate: (0.85 + 0.3 * k) * (1 + 0.25 * ice) * (1 - 0.2 * dig) },
    wind: { gain: Math.min(1, 1.25 * k ** 1.7 * (on ? 0.8 : 1) + 0.34 * gale) + 0.55 * high, tone: (350 + 3600 * k + 500 * gale) * (1 - 0.3 * high), rate: (0.85 + 0.45 * k) * (1 - 0.22 * high) },
    glove: { gain: glove && on ? 0.45 * clamp(v / 9) : 0, tone: 1500, rate: 1.35 },
  };
}

/** Tells when she comes down, and how hard: 0 none, up to 1. */
export class Landing {
  constructor() { this.last = null; this.fall = 0; this.up = false; this.high = 0; }
  update(s) {
    if (!s) { this.up = false; this.high = 0; return 0; }
    const n = s.groundNormal, down = -(s.velocity.x * n.x + s.velocity.y * n.y + s.velocity.z * n.z);
    if (!s.grounded) { this.up = true; this.high = Math.max(this.high, down); return 0; }
    const hit = this.up && this.high > 1.2 ? clamp(this.high / 8, 0.15) : 0;
    this.up = false; this.high = 0; return hit;
  }
}
