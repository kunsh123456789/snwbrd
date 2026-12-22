import * as THREE from 'three';
import { POKED_TITLE } from '../lab/lines.js';

const AT = { x: 0, z: 717 }, LOOK = 0.221;              // where the camera stands, and the way it looks (0 is down the hill, over the village)
const HIGH = 1.0, PITCH = 0.02, FOV = 55;              // m over the snow, rad up, degrees
const NEAR = 2.22;                                      // m to Lily
const SIDE_ON = 1.5;                                    // rad she is turned from facing the camera: her side, a little from behind
const SWAY = { x: 0.17, y: 0.07, yaw: 0.03, pitch: 0.014 }; // how far the mouse moves the camera, m, and turns it, rad
const { damp, degToRad } = THREE.MathUtils;
const _v = new THREE.Vector3(), _f = new THREE.Vector3(), _q = new THREE.Quaternion(), _w = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);

/** The live picture behind the title: Lily close by on the right, the village and the sun beyond, all sliding past each other as the mouse moves. */
export class TitleShot {
  constructor({ camera, walker, ground, say, snow }) {
    Object.assign(this, { camera, walker, ground, say, snow }); // `snow` gives the effects of the ground she stands on
    this.mouse = { x: 0, y: 0 }; this.at = { x: 0, y: 0 };
    this.jolt = 0; this.turned = 0; this.pokes = 0; this.time = 0;
    this.ray = new THREE.Raycaster();
    this.calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    window.addEventListener('pointermove', (e) => { this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1; this.mouse.y = (e.clientY / window.innerHeight) * 2 - 1; });
  }

  /** How far to the right she stands, of half the picture's width; nearer the middle on a tall window. */
  get side() { return this.camera.aspect > 1.25 ? 0.52 : 0.34; }

  /** Put her where the picture needs her. Her heading is set so that turning to the village is one quarter turn. */
  place() {
    const w = this.walker, a = Math.atan(this.side * Math.tan(degToRad(FOV / 2)) * this.camera.aspect), dir = LOOK - a;
    const far = this.camera.aspect > 1.25 ? NEAR : NEAR * 1.25;
    this.x = AT.x + Math.sin(dir) * far / Math.cos(a); this.z = AT.z + Math.cos(dir) * far / Math.cos(a);
    this.y = this.ground(this.x, this.z).y;
    w.place(this.x, this.y, this.z, dir + Math.PI + SIDE_ON);
    w.titling = true; w.mood = 'smug';
    this.aspect = this.camera.aspect;
    this.pokes = this.jolt = this.turned = 0;
    this.stood = this.time + 0.5; this.toe = null;
  }
  /** The way she looks once she has turned to the village. */
  get onward() { return this.walker.heading + Math.PI / 2; }

  update(dt) {
    const { camera: c, walker: w, at, mouse } = this;
    if (this.aspect !== c.aspect) this.place();
    this.time += dt;
    const still = this.calm.matches, breathe = still ? 0 : 0.12;   // it drifts a little by itself, for touch screens
    at.x = damp(at.x, still ? 0 : mouse.x + breathe * Math.sin(this.time * 0.37), 4, dt);
    at.y = damp(at.y, still ? 0 : mouse.y + breathe * Math.sin(this.time * 0.29 + 1), 4, dt);
    c.position.set(AT.x - Math.cos(LOOK) * SWAY.x * at.x, this.y + HIGH - SWAY.y * at.y, AT.z + Math.sin(LOOK) * SWAY.x * at.x);
    c.rotation.set(0, 0, 0); c.up.copy(UP);
    c.quaternion.setFromAxisAngle(UP, LOOK + Math.PI - SWAY.yaw * at.x).multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), PITCH - SWAY.pitch * at.y));
    if (Math.abs(c.fov - FOV) > 1e-3) { c.fov = FOV; c.updateProjectionMatrix(); }
    this.jolt = Math.max(0, this.jolt - dt * 2.6);
    this.glare = Math.max(0, (this.glare ?? 0) - dt);
    this.turned = damp(this.turned, this.glare > 0 ? 1 : 0, this.glare > 0 ? 11 : 4, dt);
    if (!this.glare) w.mood = 'smug';
  }

  /** After her clip has posed her: a start when poked, and her head comes round to whoever did it. */
  react(dt) {
    const w = this.walker;
    if (!w.head) return;
    this.scuff(dt);
    w.position.y = this.y + 0.05 * Math.sin(Math.PI * Math.min(1, this.jolt * 1.4)) * (this.jolt > 0);
    if (this.turned < 0.005) return;
    w.head.getWorldQuaternion(_w); w.head.getWorldPosition(_v);
    const face = new THREE.Vector3(0, 0, 1).applyQuaternion(_w), to = this.camera.position.clone().sub(_v).normalize();
    _q.setFromUnitVectors(face, to); _q.slerp(new THREE.Quaternion(), 1 - 0.8 * this.turned);
    const parent = w.head.parent.getWorldQuaternion(new THREE.Quaternion());
    w.head.quaternion.copy(parent.invert().multiply(_q.multiply(_w)));
    w.head.updateWorldMatrix(false, true);
  }

  /** Her toe in the snow: it leaves a mark, and while she rubs it there (frames 114 to 190 of her clip) grains fly off it. */
  scuff(dt) {
    const w = this.walker, fx = this.snow(), foot = (s) => (this.feet ??= {})[s] ??= w.model.getObjectByName(`foot${s}`), f = w.actions.Title.time * 24;
    if (this.stood && this.time > this.stood) {
      this.stood = 0;
      fx.field.step(foot('R').getWorldPosition(_v).addScaledVector(_f.set(Math.sin(w.heading), 0, Math.cos(w.heading)), 0.05), w.heading);
    }
    const toe = foot('L').localToWorld(_v.set(0, 0.15, 0)), last = this.toe;
    this.toe = toe.clone();
    if (!last || dt <= 0 || f < 114 || f > 190) return;
    const go = _f.copy(toe).sub(last).setY(0), far = go.length();
    if (far > 0.2) return;
    this.rubbed = (this.rubbed ?? 0) + far;
    toe.y = this.y + 0.02;
    fx.spray.up.copy(UP); fx.spray.depth = this.y - 0.02;
    if (this.rubbed > 0.03) { this.rubbed = 0; fx.field.step(toe, w.heading + 0.3 * Math.sin(f)); }
    const near = new THREE.Vector3().subVectors(this.camera.position, toe).setY(0).normalize(); // up past her dark trousers, or white on white is lost
    toe.addScaledVector(near, 0.07);
    for (let n = Math.min(9, far * 520 * Math.random()); n > 0; n--) {
      const v = go.clone().multiplyScalar((0.5 + 0.8 * Math.random()) / dt).addScaledVector(near, 0.15 + 0.35 * Math.random()), at = toe.clone();
      v.x += (Math.random() - 0.5) * 0.5; v.z += (Math.random() - 0.5) * 0.3; v.y = 0.7 + 1.1 * Math.random();
      at.x += (Math.random() - 0.5) * 0.10; at.z += (Math.random() - 0.5) * 0.06;
      const kind = Math.random();
      if (kind < 0.25) fx.lumps.spawn(at, v, 0.005 + 0.010 * Math.random());
      else if (kind < 0.33) fx.spray.spawn(at, v.multiplyScalar(0.5), 0.13 + 0.08 * Math.random(), 0.5 + 0.3 * Math.random()); // a little powder in the air
      else fx.spray.spawn(at, v, 0.014 + 0.03 * Math.random(), 0.5 + 0.3 * Math.random());
    }
  }

  /** Is she under this point of the window? */
  hit(x, y) {
    if (!this.walker.model) return false;
    this.camera.updateMatrixWorld();
    this.ray.setFromCamera(new THREE.Vector2((x / window.innerWidth) * 2 - 1, 1 - (y / window.innerHeight) * 2), this.camera);
    const skin = []; this.walker.model.traverse((o) => { if (o.isSkinnedMesh) { o.computeBoundingSphere(); skin.push(o); } });
    return this.ray.intersectObjects(skin, false).length > 0;
  }
  poke() {
    const [text, mood] = POKED_TITLE[this.pokes++ % POKED_TITLE.length];
    this.jolt = 1; this.glare = 3 + text.length * 0.045; this.walker.mood = mood;
    this.say(text);
  }
}
