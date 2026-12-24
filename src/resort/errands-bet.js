import * as THREE from 'three';
import { TERRACE } from './runs.js';
import { land } from './land.js';
import { BET } from '../story/errands.js';

export const COURSE = { from: -38, to: 200, stop: 243, hers: -2.5, racers: -6, wide: 7 }; // village z of the line, the gate and where the racer must have stopped at the latest; the x each of them starts from; half as wide as the gate is
/** Her way down: clear of the fire, the stalls and the houses, and over the last ramp. */
export const lane = (z) => -6 + 1.8 * THREE.MathUtils.smoothstep(z, 95, 140) + 1.8 * THREE.MathUtils.smoothstep(z, 164, 184);
const TOP = 17.4, TAU = 1.6, G = 9.8, BRAKE = 9;        // m/s she skis at, s to get there
const REACH = 2.5, near = (p, x, z) => Math.hypot(p.x - x, p.z - z) < REACH;

/** The racer on her way down the village. A little quicker when she is behind, a little slower when she is far in front. Village axes. */
export class Racer {
  constructor(x = COURSE.racers, z = COURSE.from) { Object.assign(this, { x, z, v: 0, vx: 0, up: 0, fall: 0, floor: land(x, z), done: false }); }
  /** `her`: Lily's z. `people`: whoever may stand in the way, [{ x, z }]. */
  update(dt, her, people = []) {
    const lead = this.z - her, want = this.done ? 0 : TOP + (lead < 0 ? Math.min(2.5, -lead * 0.06) : -Math.min(5, lead * 0.12));
    if (this.done) this.v = Math.max(0, this.v - Math.max(BRAKE, this.v * this.v / (2 * Math.max(1, COURSE.stop - this.z))) * dt); else this.v += (want - this.v) * (1 - Math.exp(-dt / TAU));
    const way = lane(this.z); let to = way + 0.4 * Math.sin(this.z * 0.13); for (const p of people) { const a = p.z - this.z; if (a > -0.8 && a < 11 && Math.abs(p.x - to) < 1.2) { to = p.x + (p.x > way ? -1.3 : 1.3); break; } } // round them
    this.vx += (THREE.MathUtils.clamp((to - this.x) * 2.4, -4, 4) - this.vx) * (1 - Math.exp(-6 * dt)); if (this.v < 0.3) this.vx = 0; this.x += this.vx * dt; this.z += this.v * dt;
    const floor = land(this.x, this.z), y = this.floor + this.up + this.fall * dt; // off a ramp she flies
    if (y > floor + 0.04) { this.fall -= G * dt; this.up = y - floor; } else { this.fall = dt > 0 ? THREE.MathUtils.clamp((floor - this.floor) / dt, -6, 6) : 0; this.up = 0; }
    this.floor = floor; this.lean = THREE.MathUtils.clamp(this.vx * 0.09, -0.3, 0.3);
  }
}
/** Who was at the gate first. `a`, `b`: Lily's z and the racer's. */
export const first = (a, b, line = COURSE.to) => (a >= line && a >= b ? 'won' : b >= line ? 'lost' : a >= line ? 'won' : null);

/** Loser's Bet: down through the village against the racer. Whoever loses says it. */
export class LosersBet {
  constructor(host) { Object.assign(this, { host, step: 0, phase: null, t: 0, how: null, racer: null }); }
  get her() { return this.host.one('racer'); }
  /** She is kept on the line until it starts. */
  get held() { return this.phase === 'ready'; }
  begin() {
    const g = this.gate = new THREE.Group(), y = (x) => land(x, COURSE.to), mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.7 }), W = COURSE.wide, red = mat('#c23a3a'), add = (geo, m, x, h) => { const o = new THREE.Mesh(geo, m); o.position.set(x, h, COURSE.to); o.castShadow = true; g.add(o); return o; };
    for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(0.09, 0.11, 4.6, 12), red, s * W, y(s * W) + 2.3); add(new THREE.SphereGeometry(0.17, 16, 12), mat('#e9c04a'), s * W, y(s * W) + 4.66); }
    const c = document.createElement('canvas'); c.width = 512; c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#f7f1e6'; x.fillRect(0, 0, 512, 32); x.fillStyle = '#23151a'; for (let i = 0; i < 32; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) x.fillRect(i * 16, j * 16, 16, 16);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; add(new THREE.PlaneGeometry(2 * W, 0.9), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9 }), 0, y(0) + 4.1);
    this.host.resort.people.group.add(g); this.host.people.day = null;
  }
  stop() { this.gate?.removeFromParent(); this.gate = null; const p = this.her; if (p) Object.assign(p, { racing: false, doing: null, up: 0, lean: 0 }); this.phase = null; }

  offer(x, z) {
    const p = this.her, task = (text, go) => ({ id: 'task', text, go }); if (this.phase || !near(p, x, z)) return null;
    if (this.step === 0) return task('Race the racer', () => this.host.tell(BET.start, p, () => this.line()));
    return task(this.how === 'won' ? 'Hear her say it' : 'Say it', () => this.host.tell(BET[this.how], p, () => { this.step = 3; this.host.people.day = { id: 'racer', how: this.how }; this.host.finish(); }));
  }
  /** Both of them to the start. */
  line() { this.phase = 'going'; this.host.resort.ui.fade(() => { if (this.host.plan !== this) return; const r = this.racer = new Racer(), p = this.her; Object.assign(p, { racing: true, doing: 'ski', heading: 0, x: r.x, z: r.z, up: 0, saying: null }); this.step = 1; this.phase = 'ready'; this.t = -0.9; this.said = 4; this.host.ride(COURSE.hers, COURSE.from + TERRACE.z); }); }
  act(n, p) { if (n === 'glum') { p.sign = { what: 'no', until: this.host.people.time + 0.8 }; this.host.fx.play({ name: 'voice', gain: 0.07, hz: 150 }); } }
  update(dt) {
    const p = this.her, r = this.racer, { fx, yell } = this.host; if (!r || !p?.racing) return;
    if (this.phase === 'ready') {
      this.t += dt; const n = 3 - Math.floor(this.t); if (this.t >= 0 && n < this.said) { this.said = n; yell.show(n > 0 ? `${n}` : 'Go', n > 0 ? 1 : 2); fx.play({ name: 'voice', gain: 0.09, hz: n > 0 ? 190 : 300 }); if (n <= 0) { this.phase = 'race'; fx.play({ name: 'whoosh', gain: 0.4 }); } }
      return;
    }
    const at = this.host.her, z = at.z - TERRACE.z; r.update(dt, this.phase === 'race' ? z : r.z, [{ x: at.x, z }, ...this.host.people.people.filter((o) => o !== p && !o.spot && Math.abs(o.z - r.z) < 14)]); Object.assign(p, { x: r.x, z: r.z, up: r.up, heading: Math.atan2(r.vx, Math.max(r.v, 3)), lean: r.lean, vx: r.vx, vz: r.v });
    if (this.phase === 'race') { const how = first(z, r.z); if (how) { this.how = how; this.step = 2; this.phase = 'over'; this.host.shout(how === 'won' ? 'You won' : 'You lost', how === 'won'); } }
    if (r.z > COURSE.to) r.done = true;
    if (r.done && r.v <= 0) { Object.assign(p, { racing: false, posted: true, look: null, doing: null, up: 0, lean: 0, vx: 0, vz: 0, speed: 0 }); this.phase = null; this.racer = null; }
  }
  get steps() {
    const out = [{ text: 'Race the racer. The loser says “yes, mommy” all day', done: this.step > 0 }]; if (this.step > 0) out.push({ text: 'Be first through the red gate', done: this.step > 1 });
    if (this.step > 1) out.push({ text: this.how === 'won' ? 'Go and hear her say it' : 'You lost. Go and say it to her', done: this.step > 2 }); return out;
  }
  point() { return this.step === 1 ? ['Red gate', { x: 0, z: COURSE.to }] : ['Racer', this.her]; }
}
