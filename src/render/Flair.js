import * as THREE from 'three';
import { Landing } from './Landing.js';
import { PowderWave } from './PowderWave.js';
import { SNOWED } from '../wardrobe/painted.js';
import { inLight, inShade } from './Weather.js';

const TAKES = 26, MELTS = 150, INDOORS = 14; // s of deep snow until she is white with it; s until it has melted, outside and in a room
const HUES = { air: [0.55, 0.95, 1.5], grab: [0.12, 1.25, 2.3], flip: [2.6, 0.75, 0.12], whirl: [2.3, 0.22, 1.5], wild: [2.7, 1.7, 0.18], cork: [1.1, 2.3, 0.3] }; // the flash of a landing, by the last trick
const LIT = [1.5, 1.28, 1.08], SHADE = [0.62, 0.74, 1.0];

/** What a ride leaves behind and on her: waves of deep snow, what a landing throws up, and the snow that sticks to her. */
export class Flair {
  constructor(scene) { this.landing = new Landing(scene); this.wave = new PowderWave(scene); this.lit = new THREE.Color(); this.shade = new THREE.Color(); this.snow = 0; this._p = new THREE.Vector3(); this._v = new THREE.Vector3(); }
  /** What sort of trick it is, or null: a small hop has none. */
  static kind(tricks, s, air) { if (s.grounded) return null; const a = tricks.act, k = a?.kind === 'wild' ? 'wild' : a?.kind === 'flip' ? (tricks.whirl ? 'cork' : 'flip') : tricks.whirl ? 'whirl' : a?.kind === 'grab' ? 'grab' : null; return k ?? (air > 0.45 ? 'air' : null); }
  /** `n`: how many tricks, `points`, `perfect`, `wild`, `kind`: what the last one was. `calm`: nothing flashes or jolts. */
  landed({ n, points, perfect, wild, kind = 'air', calm }, view, spray, sparks) {
    const s = view.rider.state, big = Math.min(1, 0.16 * n + points / 6000 + (perfect ? 0.25 : 0) + (wild ? 0.3 : 0)); if (big < 0.2) return 0; const hue = perfect || wild ? HUES.wild : HUES[kind] ?? HUES.air;
    this.landing.ring(this._p.copy(view.group.position), s.groundNormal, s.velocity, big, big > 0.45 ? hue.map((v) => v * 0.55) : null); if (!calm) this.landing.flare(hue.map((v) => Math.min(1, v / 2.4)), 0.22 + 0.42 * big);
    this.shake(big > 0.4 ? 0.45 + 0.5 * big : 0, view, spray); return big;
  }
  /** Off balance: snow goes everywhere, most of it to one side. */
  sketchy(view, spray) { const s = view.rider.state, side = Math.random() < 0.5 ? -1 : 1; for (let i = 0; i < 90; i++) { const a = Math.random() * 6.283, out = 1 + 4 * Math.random(); spray.spawn(this._p.set(Math.sin(a) * 0.5, 0.06, Math.cos(a) * 0.5).add(view.group.position), this._v.copy(s.velocity).multiplyScalar(0.35 + 0.5 * Math.random()).addScaledVector(s.right, side * out).addScaledVector(s.groundNormal, 0.6 + 3.4 * Math.random()), i % 3 ? 0.02 + 0.04 * Math.random() : 0.2 + 0.3 * Math.random(), 0.5 + 0.7 * Math.random()); } this.snow = Math.min(1, this.snow + 0.35); }
  /** It comes off her: `k` of it. */
  shake(k, view, spray) {
    if (!(k > 0) || this.snow < 0.12) return; const off = this.snow * k, s = view.rider.state; this.snow -= off;
    for (let i = 0; i < Math.round(110 * off); i++) { const a = Math.random() * 6.283, r = 0.18 + 0.2 * Math.random(); spray.spawn(this._p.set(Math.sin(a) * r, 0.2 + 1.15 * Math.random(), Math.cos(a) * r).add(view.group.position), this._v.set(s.velocity.x * 0.7 + Math.sin(a) * 1.8, s.velocity.y * 0.4 + 0.4 + Math.random(), s.velocity.z * 0.7 + Math.cos(a) * 1.8), i % 4 ? 0.015 + 0.03 * Math.random() : 0.12 + 0.16 * Math.random(), 0.5 + 0.6 * Math.random()); }
  }
  /** She rides. `off`: not on the snow of the hill. `falls`: how much it snows, 0 to 1. */
  ride(dt, view, tricks, state, { off = false, falls = 0, lit = null } = {}) {
    const s = view.rider.state; this.air = s.grounded ? 0 : (this.air ?? 0) + dt; inLight(state, LIT, this.lit); if (lit) this.lit.lerp(lit, 0.35); inShade(state, SHADE, this.shade);
    const kind = tricks.rail ? null : Flair.kind(tricks, s, this.air); this.live = kind; if (kind) this.kind = kind; this.wave.update(dt, view.group, s, this.lit, this.shade, off || !!tricks.rail); this.landing.update(dt, this.lit, this.shade);
    this.gather(dt, (s.grounded ? this.wave.much / TAKES : 0) + falls * 0.006 * (1 + Math.min(2, s.speed / 14)), MELTS);
  }
  /** From the tape of a ride (run/Replay.js): what the landing throws up. */
  show(dt, view, kind, best, state) { inLight(state, LIT, this.lit); inShade(state, SHADE, this.shade); if (kind) this.kind = kind; this.landing.update(dt, this.lit, this.shade); }
  /** She does not, or is indoors. */
  rest(dt, state, inside, falls = 0) { inLight(state, LIT, this.lit); inShade(state, SHADE, this.shade); this.landing.update(dt, this.lit, this.shade); this.wave.object.visible = false; this.gather(dt, inside ? 0 : falls * 0.006, inside ? INDOORS : MELTS); }
  gather(dt, more, melts) { this.snow = Math.max(0, Math.min(1, this.snow + more * dt - (more > 0.004 ? 0 : dt / melts))); const v = SNOWED; v.value += (this.snow - v.value) * (1 - Math.exp(-9 * dt)); if (v.value < 0.003) v.value = 0; }
  clear() { this.landing.clear(); this.wave.clear(); this.air = 0; }
}
