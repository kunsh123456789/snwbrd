import * as THREE from 'three';

const { clamp, lerp, smootherstep } = THREE.MathUtils, _v = new THREE.Vector3(), _d = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _e = new THREE.Euler(), UP = new THREE.Vector3(0, 1, 0);
const TALL = 1.56, LOW = 0.84;                          // m from the ground to his eyes: standing, and on his knees. `drop`: how far below her face he looks then; `knock`: how hard his head has been hit
const NEAR = 1.75, FAR = 2.3;                           // m he keeps from her
/** How big what she notices is, in metres round the bone. `side`: only from the front (1) or from behind (-1). */
const PARTS = [['face', 'head', 0.17, 0, 0.1], ['chest', 'chest', 0.17, 1, 0.08], ['butt', 'hips', 0.2, -1, -0.03], ['boots', 'footL', 0.17, 0, 0], ['boots', 'footR', 0.17, 0, 0]];
const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** He is behind her with the bags. Held, the camera is his own eyes: it stands where he does and turns, at one height and never any nearer. */
export class HisEyes {
  /** `ground(x, z)`: how high it is. `blocked(x, z)`: there is a wall. */
  constructor({ camera, walker, ground, blocked }) { Object.assign(this, { camera, walker, ground, blocked }); this.on = false; this.mix = 0; this.low = 0; this.drop = 0; this.knock = 0; this.x = this.z = this.yaw = this.pitch = 0; }

  /** `yaw`: the way the camera was looking. False if there is no room for him. */
  start(yaw) {
    const p = this.walker.position; if (this.on) return true;
    for (const off of [0, 0.7, -0.7, 1.5, -1.5, Math.PI]) {
      const a = yaw + off, d = 2.05, x = p.x - Math.sin(a) * d, z = p.z - Math.cos(a) * d; if (this.blocked(x, z)) continue;
      Object.assign(this, { on: true, x, z, yaw: a, pitch: -0.05 }); return true;
    }
    return false;
  }
  stop() { this.on = false; }
  turn(t) { if (!this.on) return; this.yaw -= t.x * 0.0042; this.pitch = clamp(this.pitch - t.y * 0.0036, -1.25, 0.6); }

  /** `kneel`: 0 or 1; on his knees he looks up at her, and nowhere else. */
  update(dt, kneel = 0) {
    this.mix = clamp(this.mix + (this.on ? dt : -dt) / 0.32, 0, 1); if (!this.mix) { this.low = 0; return; }
    this.low += (kneel - this.low) * (1 - Math.exp(-7 * dt)); const p = this.walker.position;
    if (this.on) { // he trots after her, and makes way
      const dx = this.x - p.x, dz = this.z - p.z, d = Math.hypot(dx, dz) || 1, want = clamp(d, NEAR, FAR), k = 1 - Math.exp(-(d < NEAR ? 20 : 6) * dt), x = this.x + dx / d * (want - d) * k, z = this.z + dz / d * (want - d) * k;
      if (!this.blocked(x, z)) { this.x = x; this.z = z; }
    }
    if (kneel && this.on) { const h = this.walker.head?.getWorldPosition(_v); if (h) { const k = 1 - Math.exp(-6 * dt), y = this.ground(this.x, this.z) + lerp(TALL, LOW, this.low); this.yaw += turnTo(this.yaw, Math.atan2(h.x - this.x, h.z - this.z)) * k; this.pitch += (Math.atan2(h.y - this.drop - y, Math.hypot(h.x - this.x, h.z - this.z)) - this.pitch) * k; } }
  }
  /** Where his eyes are. */
  eye(out = new THREE.Vector3()) { return out.set(this.x, this.ground(this.x, this.z) + lerp(TALL, LOW, this.low), this.z); }
  dir(out = _d) { const c = Math.cos(this.pitch); return out.set(Math.sin(this.yaw) * c, Math.sin(this.pitch), Math.cos(this.yaw) * c); }
  /** Puts the camera there, from wherever it was. */
  view() {
    if (!this.mix) return; const cam = this.camera, k = smootherstep(this.mix, 0, 1), p = _v.set(this.x, this.ground(this.x, this.z) + lerp(TALL, LOW, this.low), this.z);
    _m.lookAt(p, this.dir().add(p), UP); cam.position.lerp(p, k); cam.quaternion.slerp(_q.setFromRotationMatrix(_m), k); if (this.knock) cam.quaternion.multiply(_q.setFromEuler(_e.set(0.5 * this.knock, 0.1 * this.knock, 0.3 * this.knock))); cam.updateMatrixWorld();
  }

  /** What is in the middle of what he sees: a name out of story/gaze.js. `others`: people, [{ x, z }]. `shut`: what she would rather not talk about, [Vector3]. */
  seen(others = [], shut = []) {
    if (this.mix < 1) return null; const eye = this.camera.position, dir = this.dir(), w = this.walker, face = Math.sin(w.heading) * (eye.x - w.position.x) + Math.cos(w.heading) * (eye.z - w.position.z);
    this.bones ??= Object.fromEntries(PARTS.map(([, n]) => [n, w.group.getObjectByName(n)]));
    const off = (at) => { const along = at.sub(eye).dot(dir); return along < 0.3 ? [9, 99] : [at.addScaledVector(dir, -along).length(), along]; };
    let best = null, least = 1, how = 99; for (const [what, bone, r, side, up] of PARTS) { const b = this.bones[bone]; if (!b || side * face < 0 || (side && Math.abs(face) < 0.6)) continue; b.getWorldPosition(_v).y += up; const [d, far] = off(_v); if (d / r < least) { least = d / r; best = what; how = far; } }
    if (best) return best;
    for (const o of others) { const [d, far] = off(_v.set(o.x, this.ground(o.x, o.z) + 1.15, o.z)); if (far < 16 && d < 0.55 && far < how) return 'other'; }
    for (const o of shut) { const [d, far] = off(_v.copy(o)); if (far < 45 && d / far < 0.075) return 'shut'; }
    return this.pitch < -0.62 ? 'ground' : null;
  }
}
