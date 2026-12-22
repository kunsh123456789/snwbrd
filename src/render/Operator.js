import * as THREE from 'three';

const { clamp, lerp, smoothstep } = THREE.MathUtils;
const STIFF = 95, DAMP = 11; // the knees: a hard landing is over in about half a second
const DRY = 7;               // s for the glass to dry

/** Slow and never the same twice: what a hand does that tries to be still. About -1 to 1. */
const drift = (t, a) => 0.55 * Math.sin(t * 1.13 + a) + 0.3 * Math.sin(t * 2.31 + a * 2.7) + 0.15 * Math.sin(t * 4.97 + a * 5.3);

/**
 * Whoever holds the camera behind her: Lily's assistant, running and riding after her with it (docs/STORY.md).
 * It comes after the camera has been placed (CameraRig, Resort.follow) and only adds to that, so nothing builds up.
 * It never goes closer to her or turns to her by itself.
 */
export class Operator {
  constructor(camera) {
    this.camera = camera;
    this.steady = false;            // a setting, and where less motion is wanted
    this.time = 0;
    this.dip = this.fall = 0;       // m the knees have given, and how fast
    this.hold = 0;                  // rad, how unsteady the hand is now
    this.wet = 0;                   // 0 to 1, snow on the glass
    this.aloft = 0;                 // s she has been in the air
    this.flying = null;             // speed into the snow while she is in the air
  }

  /** She has come down at `v` m/s; `soft`: how much of the snow flies up (powder 1, ice 0). */
  land(v, soft = 0) {
    if (this.steady || v < 1.5) return;
    this.fall -= Math.min(2.1, 0.22 * v);
    this.wet = Math.min(1, this.wet + (0.12 + 0.5 * soft) * smoothstep(v, 3, 10));
  }

  /** Watches her ride, and feels the landings. */
  follow(s) {
    const into = -(s.velocity.x * s.groundNormal.x + s.velocity.y * s.groundNormal.y + s.velocity.z * s.groundNormal.z);
    if (s.grounded) { if (this.flying !== null && this.aloft > 0.15) this.land(this.flying, s.snow?.name === 'powder' ? 1 : s.snow?.name === 'ice' ? 0 : 0.25); this.flying = null; this.aloft = 0; }
    else this.flying = Math.max(into, 0);
  }

  /** `speed` m/s; `foot`: 0 to 1 through her two steps, or null on the board; `snowing` 0 to 1; `gust` round 1. */
  update(dt, { speed = 0, foot = null, snowing = 0, gust = 1 } = {}) {
    dt = Math.min(dt, 0.1);
    if (this.steady) { this.dip = this.fall = this.hold = this.wet = 0; return; }
    this.time += dt; if (this.flying !== null) this.aloft += dt; if (foot !== null) this.flying = null;
    for (let left = dt; left > 1e-6; left -= 1 / 120) { const h = Math.min(left, 1 / 120); this.fall += (-STIFF * this.dip - DAMP * this.fall) * h; this.dip += this.fall * h; }
    this.dip = clamp(this.dip, -0.3, 0.12);
    const want = foot === null ? lerp(0.0022, 0.0062, smoothstep(speed, 3, 26)) + 0.002 * snowing * gust : lerp(0.002, 0.0045, smoothstep(speed, 0.5, 7));
    this.hold += (want - this.hold) * (1 - Math.exp(-2 * dt));
    // what falls and is thrown up sticks; in still, dry air it goes again
    const most = snowing * lerp(0.25, 0.6, smoothstep(speed, 3, 22));
    this.wet += this.wet < most ? (most - this.wet) * (1 - Math.exp(-dt / 5)) : (most - this.wet) * (1 - Math.exp(-dt / DRY));
    const c = this.camera, t = this.time * lerp(1, 1.7, smoothstep(speed, 4, 24)), h = this.hold;
    let up = this.dip, side = 0;
    if (foot !== null) { const k = 0.022 * smoothstep(speed, 0.8, 7), a = foot * Math.PI * 2; up += -k * Math.abs(Math.cos(a)); side = 0.6 * k * Math.sin(a); } // two steps, two dips
    c.position.y += up; c.translateX(side);
    c.rotateX(h * drift(t, 0.4) + 0.12 * this.dip); c.rotateY(h * drift(t * 0.9, 2.1)); c.rotateZ(0.7 * h * drift(t * 0.8, 4.2));
  }
}
