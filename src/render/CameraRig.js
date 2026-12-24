import * as THREE from 'three';

const { clamp } = THREE.MathUtils;

const UP = new THREE.Vector3(0, 1, 0);

/** Chase camera that follows the direction of travel, smoothed. Set `front` to ride ahead of her, looking back. */
export class CameraRig {
  constructor(camera, riderView, ground) {
    this.ground = ground;          // height of a world position above the snow
    this.up = new THREE.Vector3(0, 1, 0); // the lie of the land, smoothed: rollers and lips don't nod the camera
    this.camera = camera;
    this.view = riderView;
    this.distance = 6;
    this.height = 2.1;
    this.lookAhead = 0.8;          // small, so turning doesn't swing her across the screen
    this.heading = new THREE.Vector3(0, 0, 1); // along the slope, so the hill behind her never rises into view
    this.target = new THREE.Vector3();
    this._desired = new THREE.Vector3();
    this._dir = new THREE.Vector3();
    this.tilt = 0.25;              // rad, looks up from her toward the mountains
    this.baseFov = camera.fov;
    this.roll = 0;
    this.kick = 0;                 // 1 just after a shove: the view opens and she pulls away from it
    this.punch = 0;                // 0 to 1 just after a great landing: the view closes in on her for a moment, and lets go
    this.shake = 0;                // m, dies away quickly
    this.front = false;
    this.film = false; this.swinging = 0;
    this.filming = false;          // in front by itself, on a long combo (FrontShot.js): further off, and it doesn't turn with her
    this.frontMix = 0;             // 0 = behind her, 1 = in front
    this._chest = new THREE.Vector3();
    this.at = new THREE.Vector3(); // where it is before the mouse swings it round her
    this.yaw = this.pitch = 0;     // rad, how far the mouse has
    this.idle = 9;                 // s since it did
    this.show = this.showMix = 0;  // rad to swing round for a trick worth seeing from the side
    this.blocked = null;           // (x, y, z) => true inside a building
    this.trunks = null;            // (position, out) => what stands about there, as { x, z, r }, r how wide it is
    this.aside = 0;                // m it has stepped to its left or right for one of them
    this.stepping = 0;             // m/s, how fast it does
    this.above = 0;                // 0 to 1: she is high in the air, so it looks down to where she will land
    this.vista = this.viewing = 0; // 0 to 1: how much of a big view there is here, and how far it has drawn back to show it
    this.hero = 0;                 // 0 to 1: a big jump, so it hangs back, off to one side and higher up, to show how far down it goes (HeroAir.js)
    this.heroSide = 1;
    this._q = new THREE.Quaternion(); this._side = new THREE.Vector3();
    this.snap();
  }

  snap() {
    this.heading.set(0, 0, 1);
    this.update(1, true);
  }

  /** Take over from another camera, looking along `heading`, without a jump. */
  take(heading) { this.heading.copy(heading).setY(0).normalize(); this.at.copy(this.camera.position); this.yaw = this.pitch = 0; this.idle = 9; this.roll = 0; this.up.set(0, 1, 0); }

  /** Pixels the mouse has moved. */
  look({ x, y }) {
    if (!x && !y) return;
    this.yaw -= x * 0.0055; this.pitch = clamp(this.pitch + y * 0.004, -0.35, 0.9); this.idle = 0;
  }

  /** Round the trees, not through them: to the side the way between it and her is freer on. */
  dodge(dt, snap, pos) {
    const c = this.camera.position, dx = c.x - pos.x, dz = c.z - pos.z, far = Math.hypot(dx, dz) || 1, nx = -dz / far, nz = dx / far;
    let want = 0;
    for (const t of this.trunks(c)) {
      const along = ((t.x - pos.x) * dx + (t.z - pos.z) * dz) / (far * far); if (along < 0.35 || along > 1 + (t.r + 0.6) / far) continue; // beside her, or already behind it
      const off = (t.x - pos.x) * nx + (t.z - pos.z) * nz, room = t.r - Math.abs(off - want * Math.min(1, along));
      if (room > 0) want += (off - want > 0 ? -1 : 1) * room / Math.min(1, along);
    }
    want = clamp(want, -2.4, 2.4); const w = want ? 11 : 4; // a step, not a jump: quick to begin with, and slowly back
    if (snap) { this.aside = want; this.stepping = 0; } else for (let left = Math.min(dt, 0.1); left > 1e-6; left -= 1 / 120) { const h = Math.min(left, 1 / 120); this.stepping += (w * w * (want - this.aside) - 2 * w * this.stepping) * h; this.aside += this.stepping * h; }
    c.x += nx * this.aside; c.z += nz * this.aside;
  }

  update(dt, snap = false) {
    if (snap) { this.yaw = this.pitch = 0; this.idle = 9; }
    const rider = this.view.rider;
    const pos = this.view.group.position;

    // Heading: velocity along the snow when moving; when stopped, keep looking the way we were.
    const { velocity: v } = rider.state, n = this.up.lerp(rider.state.groundNormal, snap ? 1 : 1 - Math.exp(-1.5 * dt)).normalize();
    this._dir.copy(v).addScaledVector(n, -v.dot(n));
    if (this._dir.lengthSq() < 1) {
      this._dir.copy(snap ? rider.state.forward : this.heading);
      this._dir.addScaledVector(n, -this._dir.dot(n));
    }
    if (this._dir.lengthSq() > 1e-6) {
      this._dir.normalize();
      this.heading.lerp(this._dir, snap ? 1 : 1 - Math.exp(-4 * dt)).normalize();
    }

    this.viewing += (this.vista - this.viewing) * (snap ? 1 : 1 - Math.exp(-2.2 * dt)); const wide = this.viewing, far = this.hero * (1 - this.frontMix);
    this._desired.copy(pos).addScaledVector(this.heading, -this.distance - 1.1 * this.kick - 1.7 * wide - 5.5 * far).addScaledVector(UP, this.height + 1.7 * wide + 2.6 * far);
    const k = snap ? 1 : 1 - Math.exp(-Math.max(6, rider.state.speed / 3.2) * dt); // never more than 3.2 m behind where it would be
    this.camera.position.copy(this.at.lerp(this._desired, k));
    this.target.copy(pos).addScaledVector(this.heading, this.lookAhead + 5 * far).addScaledVector(UP, 0.8 - 0.8 * far);
    // In front: off the leading end of the board, round on the side her chest faces, and close.
    if (this.filming) this.film = true; else if (this.front) this.film = false;
    if (this.film && !snap) { for (let left = Math.min(dt, 0.1); left > 1e-6; left -= 1 / 120) { const h = Math.min(left, 1 / 120); this.swinging += (81 * ((this.filming ? 1 : 0) - this.frontMix) - 18 * this.swinging) * h; this.frontMix = clamp(this.frontMix + this.swinging * h, 0, 1); } } // softly off, and softly there
    else { this.swinging = 0; this.frontMix += ((this.front ? 1 : 0) - this.frontMix) * (snap ? 1 : 1 - Math.exp(-7 * dt)); }
    if (this.film && (this.filming || this.frontMix > 0.001)) { // round her in a wide arc, never over her head
      const c = this._dir.subVectors(this.camera.position, pos), k = this.frontMix, r = Math.hypot(c.x, c.z), turn = (Math.PI - 0.4) * k * this.heroSide, sin = Math.sin(turn), cos = Math.cos(turn), wide = (r + (3.8 - r) * k) / Math.max(r, 0.01), x = c.x, z = c.z;
      c.set((x * cos + z * sin) * wide, c.y + (0.9 - c.y) * k, (z * cos - x * sin) * wide); this.camera.position.copy(pos).add(c); this.target.lerp(this._desired.copy(pos).addScaledVector(UP, 0.72), k); this.frontPos = c.clone();
    } else if (this.frontMix > 0.001) {
      this._chest.set(-1, 0, 0).applyQuaternion(this.view.group.quaternion);
      this._desired.copy(pos).addScaledVector(rider.state.lead, 1.9).addScaledVector(this._chest, 1.5).addScaledVector(UP, 1.15);
      this.frontPos = (this.frontPos ?? this._desired.clone().sub(pos)).lerp(this._desired.sub(pos), 1 - Math.exp(-5 * dt));
      this._dir.subVectors(this.camera.position, pos).lerp(this.frontPos, this.frontMix);
      this._dir.setLength(Math.max(this._dir.length(), 2.2)); // swing round her, not through her
      this.camera.position.copy(pos).add(this._dir);
      this.target.lerp(this._desired.copy(pos).addScaledVector(UP, 0.72), this.frontMix);
    } else { this.frontPos = null; this.film = false; }
    // The mouse swings it round her; once she is under way and it is left alone, it drifts back behind.
    this.idle += dt;
    this.yaw = Math.atan2(Math.sin(this.yaw), Math.cos(this.yaw));
    if (this.idle > 1.6 && rider.state.speed > 2) { const back = Math.exp(-1.6 * dt); this.yaw *= back; this.pitch *= back; }
    this.showMix += (this.show - this.showMix) * (snap ? 1 : 1 - Math.exp(-3.5 * dt));
    const swing = this.yaw + this.showMix * (this.film ? 1 - this.frontMix : 1) + 0.42 * far * this.heroSide * (1 - clamp(Math.abs(this.yaw) * 2, 0, 1));
    if (Math.abs(swing) > 1e-4 || this.pitch) {
      for (const p of [this.camera.position, this.target]) {
        p.sub(pos).applyQuaternion(this._q.setFromAxisAngle(UP, swing));
        if (p === this.camera.position) p.applyQuaternion(this._q.setFromAxisAngle(this._side.crossVectors(p, UP).normalize(), this.pitch));
        p.add(pos);
      }
    }
    if (this.trunks) this.dodge(dt, snap, pos);
    this.above += ((snap || rider.state.grounded ? 0 : THREE.MathUtils.smoothstep(this.ground(pos), 1.2, 5)) - this.above) * (snap ? 1 : 1 - Math.exp(-3.2 * dt));
    this.camera.position.y += 0.9 * this.above * (1 - this.frontMix);
    const clear = 1.1 - this.ground(this.camera.position); // over a crest, not through it
    if (clear > 0) this.camera.position.y += clear;
    if (this.blocked) { // in front of a wall, not behind it
      const eye = this._desired.copy(pos).addScaledVector(UP, 1.2), way = this._dir.subVectors(this.camera.position, eye), far = way.length();
      way.divideScalar(far);
      for (let d = 0.8; d < far; d += 0.25) if (this.blocked(eye.x + way.x * d, eye.y + way.y * d, eye.z + way.z * d)) { this.camera.position.copy(eye).addScaledVector(way, Math.max(0.7, d - 0.35)); break; }
    }
    if (this.shake > 0.002) { const t = this.shakeAt = (this.shakeAt ?? 0) + dt * 47, k = this.shake; this.camera.position.y += k * Math.sin(t); this.target.y += 0.6 * k * Math.sin(t * 1.31 + 1); this.target.x += 0.5 * k * Math.sin(t * 0.83); this.shake *= Math.exp(-7 * dt); }
    this.camera.lookAt(this.target);
    this.camera.rotateX(this.tilt * (1 - 0.55 * this.above) * (1 - 0.55 * far) * (1 - this.frontMix) * (1 - clamp(Math.abs(this.pitch) * 2, 0, 1)));

    // Bank slightly into the lean and widen with speed.
    const s = rider.state;
    this.roll += (-(0.07 + 0.075 * (this.dig ?? 0)) * (s.grounded ? s.lean : 0) - this.roll) * (snap ? 1 : 1 - Math.exp(-5 * dt));
    this.camera.rotateZ(this.roll);
    const fov = this.baseFov + 13 * THREE.MathUtils.smoothstep(s.speed, 6, 26) + 5 * THREE.MathUtils.smoothstep(s.speed, 17, 29) + 5 * THREE.MathUtils.smoothstep(s.speed, 30, 54) + 9 * this.kick - 11 * this.punch + 4 * wide + 7 * far; this.kick = snap ? 0 : this.kick * Math.exp(-2.6 * dt); if (snap) this.shake = 0;
    this.camera.fov += (fov - this.camera.fov) * (snap ? 1 : 1 - Math.exp(-(3 + 7 * this.kick + 20 * this.punch) * dt)); this.punch = snap || this.punch < 0.01 ? 0 : this.punch * Math.exp(-5.5 * dt);
    this.camera.updateProjectionMatrix();
  }
}
