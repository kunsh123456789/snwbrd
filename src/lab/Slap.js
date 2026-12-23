import * as THREE from 'three';
import { SLAPPED } from './lines.js';
import { BENCH } from './Pan.js';

export const UP = { time: 20 / 24, on: 0.40 };       // LabUp: how long, and how far in front of the stool she ends up (tools/walk_clips.py)
export const PACE = 1.76;
const HURRY = 1.35;              // m one loop of LabStomp carries her, and how much faster than that she goes
const HIT = 37 / 24;                        // s into LabSlap when her hand crosses the lens
const REACH = 0.80;                           // m from the lens she stops at
const FADE = 0.35;                            // as in LabGuide
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4();
const smooth = THREE.MathUtils.smoothstep;

/** The easter egg: poked too often, Lily gets off her stool, walks up to the camera and slaps you. You come round and she is back on it. */
export class Slap {
  constructor(lab) {
    this.lab = lab;
    this.on = false;
    const hand = 'M88 196C60 186 52 160 40 140 30 124 16 116 20 104 26 92 44 102 56 118L62 126 50 48C48 30 70 26 74 44L84 104 86 26C86 8 110 8 110 26L110 102 122 34C126 16 148 22 144 40L134 110 154 66C162 50 182 60 174 78L150 142C146 176 126 206 88 196Z';
    this.print = Object.assign(document.createElement('div'), { className: 'slap-print', innerHTML: `<svg viewBox="0 0 200 210" aria-hidden="true"><path d="${hand}"/></svg>` });
    this.dark = Object.assign(document.createElement('div'), { className: 'slap-dark' });
    this.light = new THREE.PointLight(0xffe2c4, 0, 3, 1.6); // so she is not a shadow against the room up close
    lab.scene.add(this.light);
    document.body.append(this.print, this.dark);
  }

  /** `after`: lines she was in the middle of, for when you come round. */
  start(after = []) {
    this.lab.letGo(); this.lab.below = false; this.lab.depth = 0; this.lab.pan.jump(BENCH); this.lab.arrive(); this.lab.aim(); this.lab.follow(); // from in front of her
    const { guide: g, view } = this.lab;
    this.on = true; this.after = after; this.phase = 'up'; this.t = 0; this.step = 0; this.gone = 0; this.near = 0;
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.lab.press = this.lab.spin = null;
    document.body.classList.add('slapping');
    g.getUp();
    const y = g.group.rotation.y, from = g.group.position.clone().add(_a.set(Math.sin(y), 0, Math.cos(y)).multiplyScalar(UP.on));
    // round the end of the bench, then straight at you
    _b.set(0, 0, -1).applyQuaternion(view.quaternion).setY(0).normalize();
    const to = _a.copy(view.position).setY(0).addScaledVector(_b, REACH).clone();
    this.path = new THREE.QuadraticBezierCurve3(from, new THREE.Vector3(from.x - 0.1, 0, (from.z + to.z) / 2 + 0.1), to);
    this.length = this.path.getLength();
    this.facing = Math.atan2(view.position.x - to.x, view.position.z - to.z);
  }

  update(dt) {
    const { guide: g, sound, camera } = this.lab, was = this.t;
    this.t += dt;
    const t = this.t;
    g.watch = this.lab.view.position;
    if (this.phase === 'up') {
      g.hang(smooth(t, 0.25, 0.65));
      if (t >= UP.time) { this.enter('walk', 'Stomp'); g.actions.Stomp.setEffectiveTimeScale(HURRY); this.y0 = g.group.rotation.y; }
    } else if (this.phase === 'walk') {
      // the clip hands over from standing in front of the stool to standing on the spot, and the group takes over the difference
      const share = Math.min(1, t / FADE);
      this.gone = Math.min(this.length, this.gone + dt * PACE * HURRY * smooth(t, 0, 0.3));
      const u = this.gone / this.length;
      this.path.getPointAt(u, g.group.position);
      g.group.position.addScaledVector(_a.set(Math.sin(this.y0), 0, Math.cos(this.y0)), -UP.on * (1 - share));
      this.path.getTangentAt(u, _a);
      const along = Math.atan2(_a.x, _a.z), k = smooth(u, 0.75, 1);
      g.group.rotation.y = THREE.MathUtils.lerp(THREE.MathUtils.lerp(this.y0, along, smooth(u, 0, 0.25)), this.facing, k);
      this.near = smooth(u, 0.1, 0.9);
      const step = Math.floor((t * HURRY) / 0.5);
      if (step !== this.step) { this.step = step; sound.clunk(0.5 + 0.7 * u); }
      if (u >= 1) { this.enter('slap', 'Slap'); this.lab.hush(); g.mood = 'angry'; }
    } else if (this.phase === 'slap') {
      if (was < HIT && t >= HIT) {
        sound.slap();
        this.print.classList.remove('on', 'fade'); void this.print.offsetWidth; this.print.classList.add('on');
      }
      if (t > HIT + 0.25) g.mood = 'smug';
      if (t > HIT + 0.55) this.dark.classList.add('on');
      if (t > HIT + 1.15) { this.enter('out'); g.sitDown(); this.near = 0; }
    } else if (t > 0.8) return this.stop(true);

    // the camera keeps her face in view, and gets knocked sideways
    const v = this.lab.view, hit = this.phase === 'slap' ? t - HIT : -1;
    camera.position.copy(v.position);
    camera.quaternion.copy(v.quaternion);
    if (this.near) {
      g.headPoint(_b).y -= 0.12;
      camera.quaternion.slerp(_q.setFromRotationMatrix(_m.lookAt(camera.position, _b, camera.up)), this.near);
      camera.fov = THREE.MathUtils.lerp(v.fov, Math.max(v.fov, 50), this.near);
    } else camera.fov = v.fov;
    if (hit > 0 && !this.calm) {
      const k = Math.exp(-3.2 * hit) * Math.min(1, hit / 0.05);
      camera.quaternion.multiply(_q.setFromEuler(new THREE.Euler(0.12 * k * Math.cos(9 * hit), -0.62 * k * Math.cos(5 * hit), -0.42 * k * Math.cos(7 * hit))));
    }
    this.light.position.copy(v.position).y += 0.35;
    this.light.intensity = 1.6 * this.near;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  enter(phase, clip) { this.phase = phase; this.t = 0; if (clip) this.lab.guide.play(clip); }

  /** Everything back where it was. `spoken`: she has something to say about it. */
  stop(spoken = false) {
    if (!this.on) return;
    this.on = false;
    this.light.intensity = 0;
    this.lab.guide.sitDown();
    this.lab.resize();
    document.body.classList.remove('slapping');
    this.dark.classList.remove('on');
    this.print.classList.toggle('fade', spoken);
    if (!spoken) return void this.print.classList.remove('on');
    this.lab.say([...SLAPPED.map((l) => Object.assign([...l], { poke: true })), ...this.after]);
  }
}
