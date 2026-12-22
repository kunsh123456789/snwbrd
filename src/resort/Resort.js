import * as THREE from 'three';
import { Village } from './Village.js';
import { Walker, turnTo } from './Walker.js';
import { inside } from './walls.js';
import { Lift, LIFT_LENGTH } from './Lift.js';
import { FarHill } from './snow.js';
import { ResortUI } from './ResortUI.js';
import { RUNS, TERRACE } from './runs.js';
import './resort.css';

const { clamp } = THREE.MathUtils;
const REACH = 2.6;                                      // m from something to use it
const STAGES = [[1, 46, 8], [LIFT_LENGTH - 38, LIFT_LENGTH - 3, 7]]; // the lift ride: from and to, metres along the rope, and seconds
const SEAT = 2.5;                                       // m from the rope down to the seat
const _v = new THREE.Vector3(), _q = new THREE.Vector3();

/** The village on foot, and the chairlift up from it. Ends by handing over to the slope with a chosen run. */
export class Resort {
  constructor({ scene, camera, dom, slope, terrain, field, input, onRun, onRide, onLab }) {
    Object.assign(this, { camera, input, onRun, onRide, onLab, field });
    this.village = new Village(scene);
    this.lift = new Lift(scene);
    const { uTerrain, uBounds, uGroomed } = field.uniforms;
    this.far = new FarHill(scene, slope, terrain, { uTerrain, uBounds, uGroomed });
    this.walker = new Walker(scene, this.walls());
    this.walker.group.visible = false;
    this.ui = new ResortUI({ onUse: () => this.use(), onRun: (r) => this.pick(r) });
    this.active = false;
    this.mode = 'foot';
    this.seenLab = false;
    this.yaw = Math.PI; this.pitch = 0.16; this.distance = 3.6; this.dragged = 0;
    this.eye = new THREE.Vector3();
    const v = this.village, at = (x, z) => new THREE.Vector3(x, TERRACE.y, z + TERRACE.z);
    this.spots = [
      { id: 'lab', at: at(...v.labDoor), text: 'Go down to the lab' },
      { id: 'lift', at: at(...v.liftSpot), text: 'Take the chairlift' },
      { id: 'map', at: at(19.8, -19.6), text: 'Look at the piste map' },
      { id: 'gate', at: at(...v.gate), text: null, note: 'The boundary gate is locked.' },
    ];
    this.marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.24), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.6, 0.4) }));
    this.marker.scale.y = 1.5; this.marker.visible = false;
    scene.add(this.marker);
    this.prints(scene);
    this.pointer(dom);
  }

  /** The village's solid things, in world metres. */
  walls() {
    const { boxes, circles, limits } = this.village.walls, z = TERRACE.z;
    return { boxes: boxes.map((b) => ({ ...b, z: b.z + z })), circles: circles.map((c) => ({ ...c, z: c.z + z })), limits: { x: limits.x, z: limits.z.map((v) => v + z) } };
  }

  pointer(dom) {
    let from = null;
    dom.addEventListener('pointerdown', (e) => { if (this.active) { from = [e.clientX, e.clientY]; dom.setPointerCapture(e.pointerId); } });
    dom.addEventListener('pointermove', (e) => {
      if (!from || !this.active) return;
      this.yaw -= (e.clientX - from[0]) * 0.0055; this.pitch = clamp(this.pitch + (e.clientY - from[1]) * 0.004, -0.3, 1.1);
      from = [e.clientX, e.clientY]; this.dragged = 2.5;
    });
    for (const n of ['pointerup', 'pointercancel']) dom.addEventListener(n, () => { from = null; });
    dom.addEventListener('wheel', (e) => { if (this.active) this.distance = clamp(this.distance * (1 + e.deltaY * 0.001), 2, 9); }, { passive: true });
  }

  prints(scene) {
    const shape = new THREE.Shape(); shape.absellipse(0, 0.03, 0.055, 0.12, 0, Math.PI * 2);
    this.foot = new THREE.InstancedMesh(new THREE.ShapeGeometry(shape, 8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x3a4766, transparent: true, opacity: 0.34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), 400);
    this.foot.frustumCulled = false; this.foot.count = 0; this.printed = 0; this.lastPhase = 0;
    scene.add(this.foot);
  }
  print() {
    const w = this.walker, half = Math.floor(w.phase * 2);
    if (half === this.lastPhase || Math.hypot(w.velocity.x, w.velocity.z) < 0.5) { this.lastPhase = half; return; }
    this.lastPhase = half;
    const o = this.dummy ??= new THREE.Object3D(), side = half ? -1 : 1; // the left foot lands as the loop begins
    const ahead = 0.3;
    o.position.set(w.position.x + Math.sin(w.heading) * ahead + Math.cos(w.heading) * 0.11 * side, TERRACE.y + 0.012, w.position.z + Math.cos(w.heading) * ahead - Math.sin(w.heading) * 0.11 * side);
    o.rotation.y = w.heading; o.updateMatrix();
    this.foot.setMatrixAt(this.printed++ % 400, o.matrix); this.foot.count = Math.min(400, this.printed); this.foot.instanceMatrix.needsUpdate = true;
  }

  /** `where`: 'gate' to begin at the entrance, 'finish' after a run, 'lab' out of the basement door. */
  enter(where = 'gate') {
    this.title = where === 'title';
    document.body.classList.toggle('at-title', this.title);
    this.active = true;
    this.mode = 'foot';
    this.walker.sit(false);
    this.walker.group.visible = true;
    this.show(true);
    const L = this.village.lodgeAt.rot, [x, z, h] = where === 'finish' ? [0, -61, 0] : where === 'lab' ? [this.spots[0].at.x + Math.sin(L) * 2.4, this.spots[0].at.z - TERRACE.z + Math.cos(L) * 2.4, L] : [0, 61.5, Math.PI];
    this.walker.place(x, TERRACE.y, z + TERRACE.z, h);
    if (where !== 'finish') this.yaw = where === 'lab' ? h : Math.PI; else this.yaw = 0;
    this.pitch = 0.14; this.distance = 3.6;
    this.input.pressed.clear();
    this.follow(1, true);
  }

  leave() { this.active = this.title = false; document.body.classList.remove('at-title'); this.walker.group.visible = false; this.show(false); }

  show(on) {
    this.ui.show(on);
    this.far.mesh.visible = on;
    this.marker.visible = false;
    if (on) { this.field.refresh(); this.far.rebuild(); }
  }

  get goal() { return this.seenLab ? 'lift' : 'lab'; }

  use() {
    if (this.ui.fading) return;
    if (this.mode === 'lift') return this.next();
    const s = this.near;
    if (!s?.text) return;
    if (s.id === 'lab') this.ui.fade(() => { this.seenLab = true; this.onLab(); });
    else this.ui.choose(true);
  }

  pick(run) {
    this.ui.choose(false);
    if (!run || this.ui.fading) return;
    this.run = run;
    this.ui.fade(() => {
      this.onRun(run);
      this.field.refresh(); this.far.rebuild();
      this.mode = 'lift'; this.stage = -1;
      this.walker.sit(true);
      this.nextStage();
    });
  }

  /** On the lift: the first part up out of the village, then the last part to the top. */
  nextStage() {
    this.stage++;
    this.t = 0;
    this.chair = this.lift.line(STAGES[this.stage][0]);
    this.yaw = this.stage ? 2.45 : Math.PI + 0.75; this.pitch = 0.12; this.distance = 4.6;
    this.seat();
    this.walker.hair && (this.walker.hair.fresh = true);
    this.follow(1, true);
  }
  next() {
    if (this.ui.fading) return;
    this.ui.fade(() => { if (this.stage + 1 < STAGES.length) this.nextStage(); else { this.leave(); this.onRide(this.run); } });
  }
  seat() {
    const c = this.lift.at(this.lift.along(this.chair), this.lift.dummy), w = this.walker;
    w.heading = c.rotation.y;
    w.position.copy(c.position); w.position.y -= SEAT + w.seatHeight;
    w.position.x += Math.sin(w.heading) * w.seatForward; w.position.z += Math.cos(w.heading) * w.seatForward;
  }

  update(dt) {
    dt = Math.min(dt, 0.1);
    this.village.update(dt, this.active);
    const w = this.walker, riding = this.mode === 'lift';
    if (!this.active) { this.lift.update(dt); return; }
    if (this.title) { // behind the start buttons: a slow look over the village
      this.lift.update(dt);
      const a = 0.1 * Math.sin(this.village.time * 0.12), cam = this.camera;
      cam.position.set(9 + 26 * a, TERRACE.y + 5.2, TERRACE.z + 33); cam.up.set(0, 1, 0); cam.lookAt(-3, TERRACE.y + 6.5, TERRACE.z - 30);
      return;
    }
    const { input, ui } = this;

    if (ui.choosing) {
      RUNS.forEach((r, i) => { if (input.consume(`Digit${i + 1}`)) this.pick(r); });
      if (input.consume('Escape')) ui.choose(false);
    }
    if (input.consume('KeyE') || (riding && input.consume('Space'))) { if (ui.choosing) ui.choose(false); else this.use(); }

    if (riding) {
      const [a, b, secs] = STAGES[this.stage];
      this.t += dt;
      this.lift.update((dt * (b - a)) / secs / 5);
      this.seat();
      w.velocity.set(0, 0, -(b - a) / secs);
      w.mood = this.stage ? 'happy' : 'content';
      if (this.t > secs - 0.35) this.next();
      ui.offer('Skip the ride'); ui.say(`${this.run.sign} ${this.run.name}`);
    } else {
      this.lift.update(dt);
      const can = !ui.choosing && !ui.fading;
      let x = 0, z = 0;
      if (can) {
        x = input.has('KeyD', 'ArrowRight') - input.has('KeyA', 'ArrowLeft'); z = input.has('KeyW', 'ArrowUp') - input.has('KeyS', 'ArrowDown');
        const pad = navigator.getGamepads?.().find((g) => g && g.connected);
        if (pad && Math.hypot(pad.axes[0], pad.axes[1]) > 0.2) { x = pad.axes[0]; z = -pad.axes[1]; }
      }
      const n = Math.max(1, Math.hypot(x, z)), s = Math.sin(this.yaw), c = Math.cos(this.yaw); // yaw is the way the camera looks
      w.move(dt, { x: (s * z - c * x) / n, z: (c * z + s * x) / n }, input.has('ShiftLeft', 'ShiftRight'));
      this.print();
      // the camera drifts round behind her, unless you have just turned it yourself
      this.dragged -= dt;
      if (this.dragged < 0 && z >= 0 && Math.hypot(w.velocity.x, w.velocity.z) > 0.5) this.yaw += turnTo(this.yaw, w.heading) * (1 - Math.exp(-(x ? 0.9 : 1.6) * dt));
      this.near = this.spots.filter((p) => p.at.distanceTo(w.position) < REACH).sort((p, q) => p.at.distanceTo(w.position) - q.at.distanceTo(w.position))[0];
      ui.offer(can && this.near?.text);
      ui.say(this.near?.note ?? (this.goal === 'lab' ? 'Go to the lab: the basement door beside the lodge' : 'Take the chairlift, on the right of the village'));
      const g = this.spots.find((p) => p.id === this.goal).at;
      this.marker.visible = true;
      this.marker.position.set(g.x, g.y + 3.1 + 0.12 * Math.sin(this.village.time * 2.5), g.z); this.marker.rotation.y = this.village.time * 1.5;
    }
    this.marker.visible &&= !riding;
    w.update(dt);
    this.follow(dt);
  }

  follow(dt, snap = false) {
    const p = this.walker.position, cam = this.camera, riding = this.mode === 'lift';
    this.eye.lerp(_v.set(p.x, p.y + 1.35, p.z), snap || riding ? 1 : 1 - Math.exp(-14 * dt));
    const cp = Math.cos(this.pitch), dir = _v.set(-Math.sin(this.yaw) * cp, Math.sin(this.pitch), -Math.cos(this.yaw) * cp);
    let d = this.distance;
    if (!riding) for (let k = 0.6; k < this.distance; k += 0.2) { _q.copy(this.eye).addScaledVector(dir, k); if (inside(_q.x, _q.y - TERRACE.y, _q.z, this.walker.walls)) { d = Math.max(0.6, k - 0.3); break; } }
    this.reach = snap || d < this.reach ? d : this.reach + (d - this.reach) * (1 - Math.exp(-4 * dt)); // in at once, out slowly
    cam.position.copy(this.eye).addScaledVector(dir, this.reach);
    if (!riding) cam.position.y = Math.max(cam.position.y, TERRACE.y + 0.35);
    cam.up.set(0, 1, 0);
    cam.lookAt(this.eye);
    if (cam.fov !== 55) { cam.fov = 55; cam.updateProjectionMatrix(); }
  }
}
