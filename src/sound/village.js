/** What is heard on foot, from where she is. Knows nothing about the page. Places are in the village's axes. */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const near = (d, r) => clamp(1 - d / r) ** 2;
export const STRIKE = [0.07, 0.56]; // of a stride: her left foot comes down, and her right

/**
 * `at`: { x, z } of who listens. `right`: the way the camera's right points, { x, z }. `spots`: { fire, lift, gondola, flags, guns: [..] }.
 * `room`: null, or { fire: distance to a hearth, or undefined; busy: people sit there }. `riding`: up on the chairlift. `still`: 0..1, how little the wind of her own speed drowns. `gale`: 0..1, how hard it blows.
 */
export function around(at, right, spots, { room = null, riding = false, still = 1, gale = 0 } = {}) {
  const from = (s) => { const x = s.x - at.x, z = s.z - at.z, d = Math.hypot(x, z); return { d, pan: d < 0.5 ? 0 : clamp((x * right.x + z * right.z) / d, -1, 1) * 0.7 * clamp(d / 5) }; };
  const middle = Math.hypot(at.x, at.z);
  const none = { gain: 0, tone: 800, pan: 0 };
  if (room) return { inside: { gain: room.busy ? 0.2 : 0, tone: 3000, pan: 0 }, air: { gain: 0.1 + 0.14 * gale, tone: 260 + 160 * gale, pan: 0 }, flags: none, gun: none, people: { gain: 0.1 * clamp(1.4 - middle / 100), tone: 480, pan: 0 }, fire: { gain: room.fire === undefined ? 0 : 0.6 * near(room.fire, 13), tone: 9000, pan: 0 }, lift: { gain: 0, tone: 800, pan: 0 } };
  const f = from(spots.fire), L = [spots.lift, spots.gondola ?? spots.lift].map(from), l = L[0].d <= L[1].d ? L[0] : L[1], flag = from(spots.flags ?? { x: 1e4, z: 0 }), gun = (spots.guns ?? []).map(from).sort((a, b) => a.d - b.d)[0];
  return {
    inside: none,
    air: { gain: Math.min(1, ((riding ? 0.55 : 0.34) + 0.5 * gale) * still), tone: (riding ? 5200 : 2600) * (1 - 0.35 * gale), pan: 0 }, // a storm is louder, and deeper
    flags: { gain: 0.3 * near(flag.d, 26), tone: 1200 + 5000 * near(flag.d, 18), pan: flag.pan },
    gun: gun ? { gain: 0.3 * near(gun.d, 30), tone: 1000 + 7000 * near(gun.d, 20), pan: gun.pan } : none,
    people: { gain: 0.34 * (1 - 0.4 * gale) * near(Math.max(0, middle - 14), 105), tone: (900 + 3600 * near(middle, 60)) * (1 - 0.4 * gale), pan: 0 },
    fire: { gain: 0.7 * near(f.d, 13), tone: 9000, pan: f.pan },
    lift: { gain: riding ? 0.3 : 0.5 * near(l.d, 48), tone: riding ? 2600 : 700 + 4500 * near(l.d, 30), pan: riding ? 0 : l.pan },
  };
}

/** Tells when a foot comes down. `phase` runs 0..1 through a stride of two steps. */
export class Feet {
  constructor() { this.last = null; }
  /** Returns how hard, or 0. `walk`: { phase, speed, up: off the ground, landed: s since she came down }, or null when she is not walking. */
  update(walk) {
    const last = this.last; this.last = walk && { ...walk };
    if (!walk || !last) return 0;
    if (last.up && !walk.up) return 1;
    if (walk.up || walk.speed < 0.35) return 0;
    const moved = (walk.phase - last.phase + 1) % 1; if (moved === 0 || moved > 0.5) return 0;
    return STRIKE.some((s) => (s - last.phase + 1) % 1 > 0 && (s - last.phase + 1) % 1 <= moved) ? clamp(0.3 + walk.speed / 14, 0, 0.9) : 0;
  }
}
