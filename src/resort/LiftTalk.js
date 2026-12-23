import * as THREE from 'three';
import { Hands, GRIPS, facing } from '../story/Hands.js';
import { Telling } from '../story/Telling.js';
import { ChoiceBox } from '../story/ChoiceBox.js';
import { breath } from '../sound/moments.js';

const { clamp, lerp, smoothstep } = THREE.MathUtils, V = (x, y, z) => new THREE.Vector3(x, y, z), _v = new THREE.Vector3(), _w = new THREE.Vector3();
export const APART = 0.34;                              // m from the middle of the seat to her, and on the other side to him
const EYES = -1.7, BAR = [-2.02, -0.3];                 // his eyes and the bar, from the rope: up, and ahead (the way up is -z)
/** Where his eyes go by themselves: left of straight ahead, and up. She sits on his left, the slope is behind her. */
const LOOKS = { her: [1.18, -0.03], boots: [0.75, -0.72], ahead: [0.42, -0.1] };
/** The ride up through his eyes, next to Lily, as long as the two of them have something to say. */
export class LiftTalk {
  constructor({ camera, scene, walker, chatter, fx, still = () => false }) {
    Object.assign(this, { camera, walker, chatter, fx, still }); this.tale = null;
    this.hands = new Hands(); scene.add(this.hands.group); this.shade = document.createElement('div'); this.shade.className = 'lift-faint'; document.body.append(this.shade); this.bead = new THREE.Mesh(new THREE.SphereGeometry(0.006, 14, 10).scale(1, 1.35, 1), new THREE.MeshStandardMaterial({ color: 0xcfe8f2, roughness: 0.05, transparent: true, opacity: 0.8 })); this.bead.visible = false; scene.add(this.bead); this.choices = new ChoiceBox((i) => { fx.play({ name: 'click', gain: 0.4 }); this.tale?.pick(i); });
  }
  get on() { return !!this.tale; }
  /** `onEnd(picked)`: they are through. */
  start(scene, onEnd) {
    const { chatter } = this; this.yaw = LOOKS.ahead[0]; this.pitch = LOOKS.ahead[1]; this.look = 'ahead'; this.free = 0; this.t = 0; this.pat = 9; this.show = this.jig = this.drop = 9; this.halted = this.together = false; this.go = 1; this.joined = 0; this.out = null; this.held = undefined; chatter.hush();
    document.body.classList.add('lift-talk'); this.hands.group.visible = true;
    const host = {
      get line() { return chatter.line; }, say: (l, who) => chatter.say(l[0].replace(/\*/g, ''), l[1], who), eye: () => {}, halt: (on) => { this.halted = on; this.fx.all([{ name: 'metal', gain: 0.35, rate: on ? 0.5 : 0.65 }, { name: 'cloth', gain: 0.3, delay: 0.1 }]); }, pray: (on) => { this.together = on; this.fx.play({ name: 'cloth', gain: 0.3 }); }, faint: () => { this.out = 0; this.fx.play({ name: 'cloth', gain: 0.4, rate: 0.8, delay: 0.5 }); this.fx.play({ name: 'thud', gain: 0.35, rate: 0.9, delay: 0.75 }); }, drip: () => { this.drop = 0; }, breathe: () => { this.fx.all(breath(0.5)); }, hold: () => { this.held = 0; this.fx.play({ name: 'cloth', gain: 0.4 }); }, bounce: () => { this.jig = 0; for (let i = 0; i < 5; i++) this.fx.play({ name: 'cloth', gain: 0.3, rate: 1.4, delay: 0.32 * i }); }, speaker: () => { this.fx.play({ name: 'click', gain: 0.6, rate: 0.8 }); this.fx.play({ name: 'metal', gain: 0.12, rate: 1.9, delay: 0.15 }); },
      look: (n) => { this.look = n; }, laugh: () => this.laugh(), shake: () => { this.show = 0; for (const d of [0.1, 0.35, 0.6, 0.85]) this.fx.play({ name: 'cloth', gain: 0.35, rate: 1.5, delay: d }); }, pat: () => { this.pat = 0; for (const d of [0.1, 0.45]) this.fx.play({ name: 'cloth', gain: 0.4, rate: 1.3, delay: d }); },
      ask: (o) => { chatter.hold = !!o; if (!o) chatter.hush(); this.choices.show(o); },
    };
    this.wait = 1.6; this.begin = () => { this.tale = new Telling(scene, host, (picked) => { this.over = 0; this.end = () => onEnd(picked); }); };
    this.tale = { stop() {}, update() {}, pick() {} }; this.over = null;
  }
  laugh() { [420, 455, 400, 365].forEach((hz, i) => this.fx.play({ name: 'voice', gain: 0.07, hz, delay: 0.09 + 0.13 * i })); }
  stop() {
    if (!this.tale) return; this.tale.stop(); this.tale = this.begin = null; this.over = null; this.choices.show(null); this.chatter.hold = false; this.chatter.hush(); this.hands.group.visible = false; this.shade.style.opacity = 0; this.bead.visible = false; this.halted = false; this.go = 1; this.walker.glance = null; document.body.classList.remove('lift-talk');
  }
  /** Quicker: first the rest of the sentence, then the next. */
  hurry() { const l = this.chatter.line; if (!l || this.tale?.asking) return; if (l.shown < l.text.length) l.shown = l.text.length; else l.left = 0; }

  /** `rope`: where the chair hangs. `turn`: what the mouse did. */
  update(dt, rope, turn) {
    this.t += dt; if (this.begin && this.t > this.wait) { const go = this.begin; this.begin = null; go(); } else this.tale.update(dt);
    if (this.over !== null && (this.over += dt) > 1.1) { this.over = null; this.end(); }
    if (turn.x || turn.y) { this.yaw = clamp(this.yaw - turn.x * 0.0045, -0.9, 1.75); this.pitch = clamp(this.pitch - turn.y * 0.0038, -0.8, 0.55); this.free = 3; }
    const calm = this.still(), sway = calm ? 0 : 1; this.free -= dt; this.pat += dt; this.show += dt; this.jig += dt; this.drop += dt;
    this.go += ((this.halted ? 0 : 1) - this.go) * (1 - Math.exp(-(this.halted ? 5 : 2) * dt)); this.joined += ((this.together ? 1 : 0) - this.joined) * (1 - Math.exp(-7 * dt));
    let limp = 0; if (this.out !== null) { this.out += dt; limp = smoothstep(this.out, 0.1, 0.8) * (1 - smoothstep(this.out, 2.2, 3.1)); this.shade.style.opacity = smoothstep(this.out, 0.35, 0.95) * (1 - smoothstep(this.out, 2, 3)); if (this.out > 3.3) { this.out = null; this.shade.style.opacity = 0; } } // out like a light, and back
    if (this.free < 0) { const [y, p] = LOOKS[this.look], tall = this.camera.aspect < 1, k = 1 - Math.exp(-2.6 * dt); this.yaw += (y + (tall && this.look === 'her' ? 0.22 : 0) - this.yaw) * k; this.pitch += (p - this.pitch) * k; }
    const cam = this.camera, nod = calm || this.pat > 0.9 ? 0 : -0.05 * Math.max(0, Math.sin(this.pat * 14)), cp = Math.cos(this.pitch);
    cam.position.set(rope.x + APART + 0.02 + 0.006 * sway * Math.sin(this.t * 0.9), rope.y + EYES + 0.5 * nod + 0.008 * sway * Math.sin(this.t * 1.7), rope.z + 0.12); cam.position.y += (calm || this.jig > 1.7 ? 0 : 0.045 * Math.abs(Math.sin(this.jig * 9.5))) - 0.12 * limp; cam.up.set(0, 1, 0);
    cam.lookAt(_v.set(-Math.sin(this.yaw) * cp, Math.sin(this.pitch) + nod, -Math.cos(this.yaw) * cp).add(cam.position));
    const fov = cam.aspect < 1 ? 72 : 60; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    // she looks at him, most of the time
    const at = this.chatter.line || this.tale.asking; this.walker.glance = { yaw: at || Math.sin(this.t * 0.4) > 0.3 ? -1.25 : -0.12, pitch: 0.02 };
    const rub = this.show < 1.4 ? Math.sin(Math.PI * this.show / 1.4) : 0; // how he waxes a board: along the bar and back
    const j = smoothstep(this.joined, 0, 1);
    const lent = this.held === undefined ? 0 : smoothstep(this.held += dt, 0.2, 1.1); // his left hand, in hers
    for (const h of this.hands.both) {
      const s = h.side, x = rope.x + APART + 0.03 + s * 0.13 + (s > 0 ? 0.07 * rub * Math.sin(this.show * 25) : 0), on = _w.set(x, rope.y + BAR[0] + 0.05 - 0.25 * limp, rope.z + BAR[1] + 0.088), q = facing(-s * 0.05, -0.12), elbow = V(x + s * 0.09, rope.y + BAR[0] + 0.02, rope.z + 0.42);
      if (s < 0 && lent) { on.lerp(_v.set(rope.x + APART - 0.19, rope.y + EYES - 0.42, rope.z - 0.16), lent); q.slerp(facing(0.35, 0.05, 0.9), lent); }
      if (j > 0.001) { on.lerp(_v.set(rope.x + APART - 0.1 + s * 0.0165, rope.y + EYES - 0.21, rope.z - 0.27), j); q.slerp(facing(0, 1.12, -s * Math.PI / 2), j); elbow.lerp(_v.set(rope.x + APART - 0.02 + s * 0.24, rope.y + EYES - 0.48, rope.z + 0.05), j); } // palm to palm, fingers up
      h.put(on, q, elbow, false); h.pose(j > 0.5 ? GRIPS.flat : GRIPS.hold, 1);
    }
    const b = this.bead; b.visible = this.drop < 1.25; if (b.visible) { // off her headband, onto the end of his nose
      const u = this.drop; cam.updateMatrixWorld(); b.position.set(0.012, 0.084 - (u < 0.8 ? 0 : 6 * (u - 0.8) ** 2), -0.24).applyMatrix4(cam.matrixWorld); b.scale.setScalar(Math.min(1, u / 0.6)); if (u > 1.0 && !this.wet) { this.wet = true; this.fx.play({ name: 'note', gain: 0.07, rate: 3.2 }); this.fx.play({ name: 'click', gain: 0.25, rate: 1.7 }); }
    } else this.wet = false;
  }
}
