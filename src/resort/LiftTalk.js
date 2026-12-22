import * as THREE from 'three';
import { Hands, GRIPS, facing } from '../story/Hands.js';
import { Telling } from '../story/Telling.js';
import { ChoiceBox } from '../story/ChoiceBox.js';

const { clamp, lerp, smoothstep } = THREE.MathUtils, V = (x, y, z) => new THREE.Vector3(x, y, z), _v = new THREE.Vector3(), _w = new THREE.Vector3();
export const APART = 0.34;                              // m from the middle of the seat to her, and on the other side to him
const EYES = -1.7, BAR = [-2.02, -0.3];                 // his eyes and the bar, from the rope: up, and ahead (the way up is -z)
/** Where his eyes go by themselves: left of straight ahead, and up. She sits on his left, the slope is behind her. */
const LOOKS = { her: [1.18, -0.03], boots: [0.75, -0.72], ahead: [0.42, -0.1] };
/** The ride up through his eyes, next to Lily, as long as the two of them have something to say. */
export class LiftTalk {
  constructor({ camera, scene, walker, chatter, fx, still = () => false }) {
    Object.assign(this, { camera, walker, chatter, fx, still }); this.tale = null;
    this.hands = new Hands(); scene.add(this.hands.group); this.choices = new ChoiceBox((i) => { fx.play({ name: 'click', gain: 0.4 }); this.tale?.pick(i); });
  }
  get on() { return !!this.tale; }
  /** `onEnd(picked)`: they are through. */
  start(scene, onEnd) {
    const { chatter } = this; this.yaw = LOOKS.ahead[0]; this.pitch = LOOKS.ahead[1]; this.look = 'ahead'; this.free = 0; this.t = 0; this.pat = 9; this.show = 9; chatter.hush();
    document.body.classList.add('lift-talk'); this.hands.group.visible = true;
    const host = {
      get line() { return chatter.line; }, say: (l) => chatter.say(l[0].replace(/\*/g, ''), l[1]), eye: () => {}, look: (n) => { this.look = n; }, laugh: () => this.laugh(), shake: () => { this.show = 0; for (const d of [0.1, 0.35, 0.6, 0.85]) this.fx.play({ name: 'cloth', gain: 0.35, rate: 1.5, delay: d }); }, pat: () => { this.pat = 0; for (const d of [0.1, 0.45]) this.fx.play({ name: 'cloth', gain: 0.4, rate: 1.3, delay: d }); },
      ask: (o) => { chatter.hold = !!o; if (!o) chatter.hush(); this.choices.show(o); },
    };
    this.wait = 1.6; this.begin = () => { this.tale = new Telling(scene, host, (picked) => { this.over = 0; this.end = () => onEnd(picked); }); };
    this.tale = { stop() {}, update() {}, pick() {} }; this.over = null;
  }
  laugh() { [420, 455, 400, 365].forEach((hz, i) => this.fx.play({ name: 'voice', gain: 0.07, hz, delay: 0.09 + 0.13 * i })); }
  stop() {
    if (!this.tale) return; this.tale.stop(); this.tale = this.begin = null; this.over = null; this.choices.show(null); this.chatter.hold = false; this.chatter.hush(); this.hands.group.visible = false; this.walker.glance = null; document.body.classList.remove('lift-talk');
  }
  /** Quicker: first the rest of the sentence, then the next. */
  hurry() { const l = this.chatter.line; if (!l || this.tale?.asking) return; if (l.shown < l.text.length) l.shown = l.text.length; else l.left = 0; }

  /** `rope`: where the chair hangs. `turn`: what the mouse did. */
  update(dt, rope, turn) {
    this.t += dt; if (this.begin && this.t > this.wait) { const go = this.begin; this.begin = null; go(); } else this.tale.update(dt);
    if (this.over !== null && (this.over += dt) > 1.1) { this.over = null; this.end(); }
    if (turn.x || turn.y) { this.yaw = clamp(this.yaw - turn.x * 0.0045, -0.9, 1.75); this.pitch = clamp(this.pitch - turn.y * 0.0038, -0.8, 0.55); this.free = 3; }
    const calm = this.still(), sway = calm ? 0 : 1; this.free -= dt; this.pat += dt; this.show += dt;
    if (this.free < 0) { const [y, p] = LOOKS[this.look], tall = this.camera.aspect < 1, k = 1 - Math.exp(-2.6 * dt); this.yaw += (y + (tall && this.look === 'her' ? 0.22 : 0) - this.yaw) * k; this.pitch += (p - this.pitch) * k; }
    const cam = this.camera, nod = calm || this.pat > 0.9 ? 0 : -0.05 * Math.max(0, Math.sin(this.pat * 14)), cp = Math.cos(this.pitch);
    cam.position.set(rope.x + APART + 0.02 + 0.006 * sway * Math.sin(this.t * 0.9), rope.y + EYES + 0.5 * nod + 0.008 * sway * Math.sin(this.t * 1.7), rope.z + 0.12); cam.up.set(0, 1, 0);
    cam.lookAt(_v.set(-Math.sin(this.yaw) * cp, Math.sin(this.pitch) + nod, -Math.cos(this.yaw) * cp).add(cam.position));
    const fov = cam.aspect < 1 ? 72 : 60; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    // she looks at him, most of the time
    const at = this.chatter.line || this.tale.asking; this.walker.glance = { yaw: at || Math.sin(this.t * 0.4) > 0.3 ? -1.25 : -0.12, pitch: 0.02 };
    const rub = this.show < 1.4 ? Math.sin(Math.PI * this.show / 1.4) : 0; // how he waxes a board: along the bar and back
    for (const h of this.hands.both) {
      const s = h.side, x = rope.x + APART + 0.03 + s * 0.13 + (s > 0 ? 0.07 * rub * Math.sin(this.show * 25) : 0); h.put(_w.set(x, rope.y + BAR[0] + 0.05, rope.z + BAR[1] + 0.088), facing(-s * 0.05, -0.12), V(x + s * 0.09, rope.y + BAR[0] + 0.02, rope.z + 0.42), false); h.pose(GRIPS.hold, 1);
    }
  }
}
