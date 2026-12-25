import { clamp, f, lerp, step } from './sums.js';

/**
 * What stands out there to be reached: one in most squares of the land, seen from far off. Each lies on a slope of its own that has been smoothed for it, and
 * some have a shape of their own on that. `u`: m down the hill from the middle of it; `v`: m to the side. The drawing is SitesView.js, what is solid or ridden along `build` below.
 */
export const SITE = 520, SITES = {
  arch: { name: 'The Eye', r: 48 },
  plane: { name: 'Flight 13', r: 58 },
  fall: { name: 'The Frozen Fall', r: 130 },
  village: { name: 'The buried village', r: 84 },
  train: { name: 'The lost train', r: 88 },
  cave: { name: 'The Blue Throat', r: 190 },
  lift: { name: 'The dead lift', r: 92 },
  wind: { name: 'The Bellows', r: 122 },
};
export const ORDER = Object.keys(SITES);

const bump = (u, a, b, c, d) => step(a, b, u) * (1 - step(c, d, u));
/** The big drop: a long ramp, and then nothing. */
export const FALL = { up: 8.5, down: 8, wide: [21, 40] };
const fall = (u, v) => (u < 0 ? FALL.up * step(-84, -2, u) : (FALL.up + FALL.down) * (1 - step(0, 1.6, u)) - FALL.down * (1 - step(12, 92, u))) * (1 - step(...FALL.wide, Math.abs(v)));
/** The cave: `mouth` where the hole ends and the tunnel begins, `end` where it comes out of the cliff, `under` how far its floor lies under the slope, `R` half as wide as it is. */
export const CAVE = { mouth: -62, end: 62, under: 14.6, below: 6.5, R: 5.2, sway: 11 };
/** How far to the side the tunnel runs. */
export const sway = (u) => { const t = clamp((u - CAVE.mouth) / (CAVE.end - CAVE.mouth)); return CAVE.sway * Math.sin(2 * Math.PI * t) * Math.sin(Math.PI * t); };
function cave(u, v) {
  const e = Math.abs(v);
  if (u < CAVE.mouth) { const t = step(CAVE.mouth - 58, CAVE.mouth - 5, u), wide = lerp(19, CAVE.R + 0.6, step(CAVE.mouth - 50, CAVE.mouth - 4, u)); return -CAVE.under * t * (1 - step(wide * 0.45, wide * 1.9, e)); }
  if (u < CAVE.end) return 0; // over the tunnel lies the mountain
  const t = (CAVE.under + CAVE.below) * (1 - step(24, 118, u)); return -t * step(0, 0.8, u - CAVE.end) * (1 - step(20, 46, e));
}
/** Two ridges, and a big lip at the top end between them. */
export const WIND = { from: -78, to: 96, half: 19 };
const gorge = (u, v) => { const e = Math.abs(v), run = u - WIND.from; return 10 * bump(u, -108, -60, 60, 108) * step(WIND.half, 38, e) * (1 - 0.75 * step(50, 92, e)) + (run > 0 && run < 17.6 ? 3 * (run < 17 ? (run / 17) ** 1.7 : 1 - step(17, 17.6, run)) * (1 - step(7, 9.5, e)) : 0); };
/** A lip to be sent through the arch by. */
const eye = (u, v) => { const run = u + 27; return run > 0 && run < 13.7 ? 2.3 * (run < 13 ? (run / 13) ** 1.7 : 1 - step(13, 13.7, run)) * (1 - step(4.4, 6.6, Math.abs(v))) : 0; };

/** Roofs that still show: [u, v, half as wide, long, high]. She comes up over the drift behind each, along its ridge, and off the end. */
export const ROOFS = [[-52, 4, 4.4, 11, 3.1], [-34, -13, 4.8, 12, 3.4], [-30, 15, 4.2, 10, 2.9], [-12, 1, 5.2, 13, 3.8], [3, -21, 4.4, 11, 3], [6, 20, 4.6, 12, 3.3], [21, -5, 4.8, 12, 3.5], [42, 12, 4.4, 11, 3.1], [44, -16, 5, 12, 3.4]];
const DRIFT = 9, BASE = 0.7;                              // m of snow that leads up to a roof, and how high its eaves lie
function gable(u, v, [a, b, half, long, high]) { const p = u - a, e = Math.abs(v - b); if (p < -DRIFT || p > long || e > half + 1.6) return 0; const roof = e < half ? BASE + (high - BASE) * (1 - e / half) : BASE * (1 - (e - half) / 1.6); return roof * (p < 0 ? step(-DRIFT, 0, p) : 1 - step(long - 0.35, long, p)); }
/** The wagons, up to their windows in snow: [u, v, turned a little]. Their roofs are flat, and there is a drift up onto each. */
export const WAGONS = [[-34, 9], [-14, 10.5], [6, 12.5]], WAGON = { half: 1.6, long: 15, high: 2.7 };
function wagon(u, v, [a, b]) { const p = u - a, e = Math.abs(v - b); if (p < -11 || p > WAGON.long || e > WAGON.half + 3) return 0; return WAGON.high * (e < WAGON.half ? 1 : 1 - step(0, 3, e - WAGON.half)) * (p < 0 ? step(-11, 0, p) : 1 - step(WAGON.long - 0.4, WAGON.long, p)); }

const SHAPE = { fall, cave, wind: gorge, arch: eye, village: (u, v) => { let h = 0; for (const r of ROOFS) h = Math.max(h, gable(u, v, r)); return h; }, train: (u, v) => { let h = 0; for (const w of WAGONS) h = Math.max(h, wagon(u, v, w)); return h; } };
/** What one of them adds to its slope. */
export const shapeOf = (kind, u, v) => SHAPE[kind]?.(u, v) ?? 0;
/** From the world to m down and m across, as seen from the middle of it, and back. */
export const into = (s, x, z) => { const a = x - s.x, b = z - s.z; return [a * s.dir.x + b * s.dir.z, a * s.dir.z - b * s.dir.x]; };
export const outOf = (s, u, v) => [s.x + u * s.dir.x + v * s.dir.z, s.z + u * s.dir.z - v * s.dir.x];
/** How much the slope is its own there, 0 to 1. */
export const owned = (s, x, z) => { const a = x - s.x, b = z - s.z, q = a * a + b * b; return q >= s.r * s.r ? 0 : 1 - step(s.r * 0.72, s.r, Math.sqrt(q)); };

/** How many the card is told of at once, and the sums it does for them. uSite: x, z, r, y; uSiteWay: which way is down, how steep, and which kind (1 the fall, 2 the cave, 3 the wind). */
export const TOLD = 7;
export const SITES_GLSL = `
  uniform vec4 uSite[${TOLD}], uSiteWay[${TOLD}];
  float sShape(float kind, float u, float e) {
    if (kind < 0.5) return 0.0;
    if (kind < 1.5) return (u < 0.0 ? ${f(FALL.up)} * smoothstep(-84.0, -2.0, u) : ${f(FALL.up + FALL.down)} * (1.0 - smoothstep(0.0, 1.6, u)) - ${f(FALL.down)} * (1.0 - smoothstep(12.0, 92.0, u))) * (1.0 - smoothstep(${f(FALL.wide[0])}, ${f(FALL.wide[1])}, e));
    if (kind < 2.5) {
      if (u < ${f(CAVE.mouth)}) { float t = smoothstep(${f(CAVE.mouth - 58)}, ${f(CAVE.mouth - 5)}, u), wide = mix(19.0, ${f(CAVE.R + 0.6)}, smoothstep(${f(CAVE.mouth - 50)}, ${f(CAVE.mouth - 4)}, u)); return -${f(CAVE.under)} * t * (1.0 - smoothstep(wide * 0.45, wide * 1.9, e)); }
      return u < ${f(CAVE.end)} ? 0.0 : -${f(CAVE.under + CAVE.below)} * (1.0 - smoothstep(24.0, 118.0, u)) * smoothstep(0.0, 0.8, u - ${f(CAVE.end)}) * (1.0 - smoothstep(20.0, 46.0, e));
    }
    return 10.0 * smoothstep(-108.0, -60.0, u) * (1.0 - smoothstep(60.0, 108.0, u)) * smoothstep(${f(WIND.half)}, 38.0, e) * (1.0 - 0.75 * smoothstep(50.0, 92.0, e));
  }
  float wSites(vec2 p, float h) {
    for (int i = 0; i < ${TOLD}; i++) { vec4 s = uSite[i]; vec2 o = p - s.xy; float off = length(o); if (off >= s.z) continue; vec4 w = uSiteWay[i]; float u = dot(o, w.xy), v = o.x * w.y - o.y * w.x; return mix(h, s.w - w.z * u + sShape(w.w, u, abs(v)), 1.0 - smoothstep(s.z * 0.72, s.z, off)); }
    return h;
  }
  bool wTaken(vec2 p) { for (int i = 0; i < ${TOLD}; i++) if (distance(p, uSite[i].xy) < uSite[i].z + 62.0) return true; return false; }`;
/** Which of the card's shapes a kind has. */
export const cardOf = (kind) => ({ fall: 1, cave: 2, wind: 3 })[kind] ?? 0;
