import * as THREE from 'three';

const { clamp, smoothstep } = THREE.MathUtils;
const LEAN = { stiff: 62, damp: 9.5, gain: 0.42, most: 0.17 };   // rad: how her upper body lags behind when she is pushed about
const KNEES = { stiff: 150, damp: 15, gain: 0.42, low: -0.13, high: 0.035 }; // m: how far her hips go down and up over bumps and at landings
const ARMS = { stiff: 48, damp: 7.5, gain: 0.55, most: 0.34 };   // rad: her arms fly up when she drops and are pulled down when she lands
const STEP = 1 / 120, _d = new THREE.Vector3(), _u = new THREE.Vector3();

/**
 * What her body does by itself when it is pushed: springs that lag behind every change of speed. It goes on top of her poses
 * (RiderPose, Walker) and is nothing while nothing happens, so her poses stay as they were made.
 */
export class Give {
  constructor() { this.last = new THREE.Vector3(); this.clear(); }
  clear() {
    this.fresh = true; this.lean ??= new THREE.Vector3(); this.leaning ??= new THREE.Vector3(); this.lean.set(0, 0, 0); this.leaning.set(0, 0, 0); // which way, in the world, across the ground
    this.knees = this.sinking = this.arms = this.lifting = this.time = 0;
  }

  /** `v`: how she moves, in the world; `up`: away from the ground. `air`: 0 to 1, off it. `rough`: 0 to 1, how much the snow rattles her. */
  update(dt, v, up, { air = 0, rough = 0, weight = 1 } = {}) {
    if (dt <= 0) return; dt = Math.min(dt, 0.1);
    if (!this.fresh) {
      _d.subVectors(v, this.last); const push = _d.length();
      if (push < 16) { // more than that is no push, she has been put somewhere else
        const rise = _d.dot(_u.copy(up)); _d.addScaledVector(up, -rise);
        this.leaning.addScaledVector(_d, -LEAN.gain); this.sinking -= KNEES.gain * clamp(rise, -6, 9) * (1 - 0.7 * air); this.lifting -= ARMS.gain * clamp(rise, -6, 9);
      } else this.clear();
    }
    this.fresh = false; this.last.copy(v); this.time += dt;
    const float = 0.16 * air * smoothstep(-v.dot(up), 0, 9);
    for (let left = dt; left > 1e-6; left -= STEP) {
      const h = Math.min(left, STEP);
      this.leaning.addScaledVector(this.lean, -LEAN.stiff * h).multiplyScalar(Math.exp(-LEAN.damp * h)); this.lean.addScaledVector(this.leaning, h);
      this.sinking = (this.sinking - KNEES.stiff * this.knees * h) * Math.exp(-KNEES.damp * h); this.knees += this.sinking * h;
      this.lifting = (this.lifting - ARMS.stiff * (this.arms - float) * h) * Math.exp(-ARMS.damp * h); this.arms += this.lifting * h;
    }
    this.lean.clampLength(0, LEAN.most); this.knees = clamp(this.knees, KNEES.low, KNEES.high); this.arms = clamp(this.arms, -ARMS.most, ARMS.most);
    const t = this.time, rattle = 0.0045 * rough * (Math.sin(t * 61) + 0.7 * Math.sin(t * 97 + 1));
    this.out = { knees: (this.knees + rattle) * weight, arms: this.arms * weight, tilt: this.lean.length() * weight }; // `tilt` rad toward `lean`
  }
  /** The upper body's turn, in the world; `share` of it. */
  turn(share, out, up = THREE.Object3D.DEFAULT_UP) { return this.out?.tilt > 1e-5 ? out.setFromAxisAngle(_d.crossVectors(up, this.lean).normalize(), this.out.tilt * share) : out.identity(); }
}
