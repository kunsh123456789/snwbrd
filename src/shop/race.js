/** The race of the wind-up toys down the village street, without its pictures (ToyRace.js draws it). Along `z`, metres down the valley; `x` across. */
export const TRACK = { from: 91, to: 170, half: 3.7 };
/** `top`: m/s with a full spring, `run`: s until it has run down, `grip`: how fast it goes aside, `heft`: how little it minds being hit. */
export const KINDS = {
  mouse: { name: 'Tin mouse', top: 5.9, run: 6.5, grip: 4.6, heft: 0, r: 0.2 },
  pig: { name: 'Tin pig', top: 5.78, run: 12, grip: 3.8, heft: 0.45, r: 0.24 },
  yeti: { name: 'Tin yeti', top: 5.8, run: 18, grip: 3, heft: 0.9, r: 0.27 },
};
export const PAY = [2000, 800, 300, 0], SWEET = [0.82, 0.97];
const KEYS = 7, LUMPS = 13, REACH = 0.62, WIND = 0.62; // how much of the spring is wound in a second
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export class Race {
  /** `people()`: who stands or walks in the street, [{ x, z }]. */
  constructor(kind, { random = Math.random, people = () => [] } = {}) {
    Object.assign(this, { random, people, on: () => {} }); this.phase = 'wind'; this.t = 0; this.gauge = 0; this.wound = false; this.slips = 0; this.done = [];
    const others = ['mouse', 'pig', 'yeti'], lanes = [-0.6, 0.6, -1.9, 1.9]; this.toys = [kind, ...others].map((k, i) => ({ id: i, kind: k, ...KINDS[k], x: lanes[i], z: TRACK.from, v: 0, side: 0, spin: 0, spring: 0, spun: 0, hit: 0, stuck: 0, far: TRACK.from, wind: false, hue: i, skill: 0.93 + 0.12 * random(), place: 0 })); this.me = this.toys[0];
    const len = TRACK.to - TRACK.from; this.keys = Array.from({ length: KEYS }, (_, i) => ({ x: (random() * 2 - 1) * (TRACK.half - 0.5), z: TRACK.from + len * (i + 0.9) / (KEYS + 0.7), got: 0 }));
    this.lumps = []; for (let tries = 0; this.lumps.length < LUMPS && tries < 400; tries++) { const p = { x: (random() * 2 - 1) * (TRACK.half - 1.15), z: TRACK.from + 8 + random() * (len - 14), r: 0.2 + 0.14 * random() }; if (this.keys.every((k) => Math.hypot(k.x - p.x, (k.z - p.z) / 2) > 1) && this.lumps.every((l) => Math.hypot(l.x - p.x, l.z - p.z) > 2.6)) this.lumps.push(p); }
  }
  get place() { return this.me.place || 1 + this.toys.filter((o) => o !== this.me && (o.place || o.z > this.me.z)).length; }
  /** `steer`: which way across, -1 to 1, `hold`: his thumb is on the key. */
  update(dt, { steer = 0, hold = false } = {}) {
    this.t += dt; const me = this.me;
    if (this.phase === 'wind') {
      this.rest = Math.max(0, (this.rest ?? 0) - dt);
      if (hold && !this.rest) { this.wound = true; this.gauge += WIND * dt * (0.75 + 0.5 * this.gauge); if (this.gauge > 1) { this.gauge = 0; this.wound = false; this.slips++; this.rest = 0.5; this.on('slip'); } }
      else if (this.wound && !hold) { const good = this.gauge >= SWEET[0] && this.gauge <= SWEET[1]; me.spring = good ? 1 : this.gauge; me.v = good ? me.top * 0.8 : 0; for (const o of this.toys.slice(1)) { o.spring = 0.72 + 0.28 * this.random(); } this.phase = 'go'; this.on('go', good); }
      return;
    }
    const crowd = this.people();
    for (const o of this.toys) {
      const mine = o === me; let way = 0;
      if (o.place) { o.v *= Math.exp(-1.6 * dt); o.z += o.v * dt; o.spin = o.spin + o.v * dt; continue; }
      if (mine) way = steer; else way = this.mind(o, crowd);
      o.hit = Math.max(0, o.hit - dt); o.wind = o.spring <= 0.02 ? (mine ? hold : true) : o.wind && (mine ? hold && o.spring < 0.98 : o.spring < 0.7);
      if (o.wind && o.v < 1.2) { o.spring = Math.min(1, o.spring + WIND * dt * (mine ? 1 : 0.8)); o.v *= Math.exp(-6 * dt); }
      else { o.wind = false; o.spring = Math.max(0, o.spring - dt / o.run); const want = o.spring > 0 ? o.top * (mine ? 1 : o.skill + 0.02) * (0.45 + 0.55 * Math.sqrt(o.spring)) : 0; o.v += (want - o.v) * (1 - Math.exp(-(want > o.v ? 2.2 : 1.4) * dt)); }
      if (o.spring <= 0 && o.v < 0.6) o.v = 0;
      const go = o.hit ? 0 : way * o.grip * clamp(o.v / 3, 0, 1); o.side += (go - o.side) * (1 - Math.exp(-(o.hit ? 2.5 : 9) * dt)); o.x += o.side * dt; o.z += o.v * dt; o.spin = o.spin + o.v * dt;
      if (o.z > o.far + 0.25 || o.v < 0.6) { o.far = Math.max(o.far, o.z); o.stuck = 0; } else o.stuck += dt; // between two things it cannot get past: after a while over the top
      if (Math.abs(o.x) > TRACK.half) { o.x = Math.sign(o.x) * TRACK.half; o.side *= -0.3; }
      for (const k of this.keys) if (this.t > k.got && Math.hypot(k.x - o.x, k.z - o.z) < REACH) { k.got = this.t + 3; o.spring = Math.min(1, o.spring + 0.45); o.v = Math.max(o.v, o.top * 0.95); if (mine) this.on('key'); }
      if (o.stuck < 2) { for (const p of this.lumps) this.knock(o, p, p.r, 'lump'); for (const p of crowd) this.knock(o, p, 0.24, 'person'); }
      if (o.z >= TRACK.to) { o.z = Math.max(o.z, TRACK.to); this.done.push(o); o.place = this.done.length; if (mine) { this.phase = 'over'; this.on('over', o.place); } }
    }
    for (let i = 0; i < this.toys.length; i++) for (let j = i + 1; j < this.toys.length; j++) { // tin against tin: the lighter one gives way
      const a = this.toys[i], b = this.toys[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), near = a.r + b.r; if (a.place || b.place || d >= near) continue;
      const n = Math.sign(dx || (i % 2 ? 1 : -1)), wa = 1.1 - a.heft, wb = 1.1 - b.heft, push = near - Math.abs(dx); a.x -= n * push * wa / (wa + wb) * 0.5; b.x += n * push * wb / (wa + wb) * 0.5; a.side -= n * 1.6 * wa; b.side += n * 1.6 * wb; if ((a === me || b === me) && !(this.t < (this.tin ?? 0))) { this.tin = this.t + 0.4; this.on('tin'); }
    }
  }
  knock(o, p, r, what) {
    const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz), near = r + o.r; if (d >= near) return; const n = d > 1e-4 ? dx / d : 1, m = d > 1e-4 ? dz / d : 0, k = 1 - o.heft * 0.75;
    o.x += n * (near - d); o.z += m * (near - d); if (o.hit > 0.25) return; const hard = o.v; o.v *= 1 - 0.7 * k; o.side += (TRACK.half - Math.abs(o.x) < 0.5 ? -Math.sign(o.x) : Math.sign(n) || 1) * Math.max(1.6, 3.4 * k * Math.abs(n)); o.hit = 0.35 + 0.25 * k; o.spun = 1; if (o === this.me) this.on(what, Math.min(1, hard / 6)); if (what === 'person') this.on('ankle', p);
  }
  /** Where a rival wants to go: to the next key it can still reach, round whatever is in the way. */
  mind(o, crowd) {
    const key = this.keys.find((k) => this.t > k.got && k.z > o.z + 0.4 && Math.abs(k.x - o.x) < (k.z - o.z) * 0.45); let to = key && key.z - o.z < 16 && o.spring < 0.85 ? key.x : clamp(o.x, -2.6, 2.6);
    for (const p of [...this.lumps, ...crowd]) { const ahead = p.z - o.z; if (ahead > 0 && ahead < 3.2 && Math.abs(p.x - o.x) < (p.r ?? 0.25) + o.r + 0.2) { to = p.x + (o.x >= p.x ? 1 : -1) * 0.95; break; } }
    return clamp((to - o.x) * 2.2, -1, 1) * o.skill;
  }
}
