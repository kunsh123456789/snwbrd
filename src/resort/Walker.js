import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import lilyB64 from '../../assets/models/rider_sheet.glb?base64';
import { RiderFace } from '../render/RiderFace.js';
import { RiderHair } from '../render/RiderHair.js';
import { softenSun } from '../render/RiderView.js';
import { pushOut } from './walls.js';

export const WALK = 1.9, RUN = 5.6;                     // m/s
const METRES = { Walk: 1.40, Run: 2.90 };               // one loop of each clip carries her this far (tools/walk_clips.py)
export const RADIUS = 0.34;
const { smoothstep } = THREE.MathUtils;
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
export const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** Lily on foot, board on her back: moves over flat ground, slides along whatever is solid, and picks her own stride. */
export class Walker {
  constructor(scene, walls) {
    this.walls = walls;                                 // { boxes: [{ x, z, hw, hd, rot }], circles: [{ x, z, r }], limits }
    this.group = new THREE.Group();
    this.position = this.group.position;
    this.velocity = new THREE.Vector3();
    this.heading = 0;                                   // rad, 0 faces +z
    this.phase = 0;
    this.time = 0;
    this.seated = false;
    this.seatHeight = 0.8; this.seatForward = -0.1;
    this.w = { Stand: 1, Walk: 0, Run: 0, Sit: 0 };
    scene.add(this.group);
    const bytes = Uint8Array.from(atob(lilyB64), (c) => c.charCodeAt(0));
    new GLTFLoader().parse(bytes.buffer, '', (gltf) => this.ready(gltf), (err) => console.warn('Lily failed to load.', err));
  }

  ready(gltf) {
    const model = gltf.scene, lights = [];
    model.traverse((o) => {
      if (o.isLight) lights.push(o);
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = true;
      if (o.isSkinnedMesh) o.frustumCulled = false;
      if (o.material.name === 'SHEET_face') this.face = new RiderFace(o.material);
    });
    for (const l of lights) l.removeFromParent();
    softenSun(model);
    this.board = model.getObjectByName('BOARD_snowboard');
    this.board.removeFromParent();
    this.mixer = new THREE.AnimationMixer(model);
    this.actions = {};
    for (const name in this.w) {
      const clip = THREE.AnimationClip.findByName(gltf.animations, name).clone();
      clip.tracks = clip.tracks.filter((t) => !/^(hair|bun|root|BOARD)/.test(t.name) && (t.name.endsWith('.quaternion') || t.name === 'hips.position'));
      const a = this.actions[name] = this.mixer.clipAction(clip);
      a.play(); a.setEffectiveWeight(this.w[name]);
    }
    this.mixer.update(0);
    this.group.add(model);
    this.model = model;
    this.group.updateWorldMatrix(true, true);
    this.chest = model.getObjectByName('chest');
    this.head = model.getObjectByName('head');
    const box = new THREE.Box3().setFromObject(this.board);
    this.board.position.sub(box.getCenter(new THREE.Vector3())); // so it turns about its middle
    this.pack = new THREE.Group();
    this.pack.add(this.board);
    this.carry();
    this.hair = new RiderHair(model);
  }

  /** Board slung across her back, or under her feet when she sits on the lift. */
  carry(onFeet = false) {
    if (!this.pack) return;
    const at = this.pack;
    this.model.add(at);
    this.group.updateWorldMatrix(true, true);
    if (onFeet) { at.position.set(0, 0.42, 0.5); at.rotation.set(0.1, Math.PI / 2, 0, 'YXZ'); at.rotation.set(0, -Math.PI / 2, 0); return; }
    at.position.set(0.02, 1.13, -0.27);
    at.quaternion.setFromEuler(_e.set(Math.PI / 2 - 0.1, 0, 0)).premultiply(_q.setFromAxisAngle(_v.set(0, 0, 1), 1.15)); // base outward, leaning
    at.updateWorldMatrix(true, true);
    this.chest.attach(at);
  }

  sit(on) {
    this.seated = on;
    for (const n in this.w) this.w[n] = +(n === (on ? 'Sit' : 'Stand'));
    this.velocity.set(0, 0, 0);
    this.carry(on);
  }

  place(x, y, z, heading = this.heading) {
    this.position.set(x, y, z); this.heading = heading; this.velocity.set(0, 0, 0);
    this.group.rotation.set(0, heading, 0);
    if (this.hair) this.hair.fresh = true;
  }

  /** `want` is the direction to go in, x and z, up to length 1. */
  move(dt, want, run) {
    const amount = Math.min(1, Math.hypot(want.x, want.z)), top = run ? RUN : WALK;
    const k = 1 - Math.exp(-(amount ? 7 : 11) * dt);
    if (amount > 0.05) this.heading += turnTo(this.heading, Math.atan2(want.x, want.z)) * (1 - Math.exp(-10 * dt));
    // she goes the way she faces, so turning round is an arc and not a slide
    const facing = amount > 0.05 ? Math.max(0, Math.cos(turnTo(this.heading, Math.atan2(want.x, want.z)))) : 0;
    this.velocity.x += (Math.sin(this.heading) * top * amount * facing - this.velocity.x) * k;
    this.velocity.z += (Math.cos(this.heading) * top * amount * facing - this.velocity.z) * k;
    const x0 = this.position.x, z0 = this.position.z;
    this.position.x += this.velocity.x * dt; this.position.z += this.velocity.z * dt;
    pushOut(this.position, this.walls, RADIUS);
    if (dt > 0) { this.velocity.x = (this.position.x - x0) / dt; this.velocity.z = (this.position.z - z0) / dt; } // walking into a wall stops her legs too
  }

  update(dt) {
    this.time += dt;
    this.group.rotation.set(0, this.heading, 0);
    if (!this.mixer) return;
    const speed = Math.hypot(this.velocity.x, this.velocity.z), run = smoothstep(speed, 2.3, 4.2), go = smoothstep(speed, 0.1, 0.9);
    const want = this.seated ? { Stand: 0, Walk: 0, Run: 0, Sit: 1 } : { Stand: 1 - go, Walk: go * (1 - run), Run: go * run, Sit: 0 };
    this.phase = (this.phase + (speed * dt) / (METRES.Walk + (METRES.Run - METRES.Walk) * run)) % 1;
    for (const n in this.w) {
      this.w[n] += (want[n] - this.w[n]) * (1 - Math.exp(-12 * dt));
      const a = this.actions[n];
      a.setEffectiveWeight(this.w[n]);
      if (METRES[n]) a.time = this.phase * a.getClip().duration; // both gaits share one step, so the feet agree while they blend
      a.setEffectiveTimeScale(METRES[n] ? 0 : 1);
    }
    this.mixer.update(dt);
    this.group.updateWorldMatrix(true, true);
    this.hair.update(dt, this.velocity);
    const f = this.face;
    f.nextBlink -= dt; f.shut -= dt;
    if (f.nextBlink < 0) { f.shut = 0.15; f.nextBlink = 2 + Math.random() * 3; }
    f.show(f.shut > 0 ? 'blink' : this.mood ?? 'content');
  }
}
