import { GearView } from '../render/GearView.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import lilyB64 from '../../assets/models/rider_sheet.glb?base64';
import { RiderFace } from '../render/RiderFace.js';
import { Give } from '../render/Give.js';
import { flutter } from '../render/air.js';
import { RiderHair } from '../render/RiderHair.js';
import { softenSun } from '../render/RiderView.js';
import { pushOut } from './walls.js';
import { wardrobe } from '../wardrobe/Wardrobe.js';

export const WALK = 2.1, SPRINT = 9;                    // m/s
const METRES = { Walk: 1.76, Run: 3.40, Sprint: 5.20, Dash: 4.20, Carry: 1.76 };               // one loop of each clip carries her this far (tools/walk_clips.py)
const RUNNING = 3.5;                                    // m/s from which she leaps onto the board
const AIR = 11, HOP = 0.42;                             // that leap: frames in the air, metres up
const JUMP = 4.7, WEIGHT = 13, STEER = 0.22;            // m/s up, m/s^2 down (0.85 m and 0.72 s of it), and how much say she has over where she goes meanwhile
const PATIENCE = 1;                                     // s she just stands there before she gets bored
export const RADIUS = 0.34;
const { smoothstep, lerp, clamp } = THREE.MathUtils;
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _r = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
const FPS = 24;                                         // the clips' frames, for timing the board to her hands
export const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** Lily on foot, board on her back: moves over the ground, slides along whatever is solid, and picks her own stride. She also gets on and off the board. */
export class Walker {
  constructor(scene, walls, onModel = () => {}) {
    this.onModel = onModel;                             // told when her model is there, before anything is done to it
    this.walls = walls;                                 // { boxes: [{ x, z, hw, hd, rot }], circles: [{ x, z, r }], limits }
    this.group = new THREE.Group();
    this.position = this.group.position;
    this.velocity = new THREE.Vector3();
    this.heading = 0;                                   // rad, 0 faces +z
    this.phase = 0;
    this.top = SPRINT;                                  // m/s she can run at here
    this.time = 0;
    this.seated = false;
    this.seatHeight = 0.8; this.seatForward = -0.1;
    this.still = 0;                                     // s since she stopped
    this.effort = 0;                                    // 0..1, driving hard to get up to a sprint
    this.w = { Stand: 0, Rest: 1, Walk: 0, Run: 0, Sprint: 0, Dash: 0, Sit: 0, Mount: 0, Leap: 0, Stow: 0, Jump: 0, Bound: 0, Title: 0, Arrive: 0, Cheer: 0, Carry: 0, Shove: 0, LookUp: 0, Despair: 0 };
    this.part = null;                                   // a clip of the film she is in: { name, t } (src/movie)
    this.lean = this.pitch = 0;                         // rad, into a turn and into speeding up
    this.air = null;                                    // off the ground: { name, up } with `up` in m/s
    this.reel = [0, 0];
    this.over = null;                                   // moves her body on top of all that: { undo(), pose() } (src/story/Stomp.js)
    this.fist = null;                                   // and for a punch (Punch.js)
    this.perch = null;                                  // the same, for sitting by the fire (Fireside.js)
    this.landed = 9;                                    // s since she came down
    this.asked = 0;                                     // s for which a press of jump is still good
    this.shot = null;                                   // getting on or off the board: { name, t, heading }
    scene.add(this.group);
    const bytes = Uint8Array.from(atob(lilyB64), (c) => c.charCodeAt(0));
    new GLTFLoader().parse(bytes.buffer, '', (gltf) => this.ready(gltf), (err) => console.warn('Lily failed to load.', err));
  }

  ready(gltf) {
    this.onModel(gltf);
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
    this.group.add(model);
    this.model = model;
    this.chest = model.getObjectByName('chest');
    const box = new THREE.Box3().setFromObject(this.board);
    this.board.position.sub(box.getCenter(new THREE.Vector3())); // so it turns about its middle
    this.pack = new THREE.Group(); this.pack.name = 'PACK';
    this.pack.add(this.board);
    model.add(this.pack);
    this.group.updateWorldMatrix(true, true);
    this.pack.position.set(0.02, 1.21, -0.28);
    this.pack.quaternion.setFromEuler(_e.set(Math.PI / 2 - 0.1, 0, 0)).premultiply(_q.setFromAxisAngle(_v.set(0, 0, 1), 0.93)); // base outward, slanted so its tail is clear of her heels
    this.pack.updateWorldMatrix(true, true);
    this.chest.attach(this.pack);
    this.onBack = { p: this.pack.position.clone(), q: this.pack.quaternion.clone() }; this.plain = { p: this.onBack.p.clone(), q: this.onBack.q.clone() };
    this.gear = new GearView(); this.gear.on(this.board); this.fit(this.fitted?.saved, this.fitted?.can);
    this.mixer = new THREE.AnimationMixer(model);
    this.actions = {};
    for (const name in this.w) {
      const clip = THREE.AnimationClip.findByName(gltf.animations, name).clone();
      clip.tracks = clip.tracks.filter((t) => !/^(hair|bun|root|BOARD)/.test(t.name) && (t.name.endsWith('.quaternion') || t.name === 'hips.position'));
      const a = this.actions[name] = this.mixer.clipAction(clip);
      a.play(); a.setEffectiveWeight(this.w[name]);
    }
    this.hideBoard(this.bare);
    this.mixer.update(0);
    this.head = model.getObjectByName('head');
    this.give = new Give(); this.loose = ['spine', 'chest', 'head', 'upper_armL', 'upper_armR'].map((n) => model.getObjectByName(n)); this.clean = null;
    this.hair = new RiderHair(model);
    wardrobe.add(model, this.board);
  }

  /** What is on her board, from the lab. With anything bolted to its top it hangs the other way out, and far enough from her that nothing sticks into her. */
  fit(saved, can) {
    this.fitted = { saved, can }; if (!this.gear) return; this.gear.dress(saved, can); const { high, low } = this.gear, { p, q } = this.onBack; p.copy(this.plain.p); q.copy(this.plain.q);
    if (high) q.multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), Math.PI)); const gap = high ? low : 0; if (gap) p.addScaledVector(_v.set(0, 1, 0).applyQuaternion(q), gap);
    if (this.pack.parent === this.chest && !this.shot) { this.pack.position.copy(p); this.pack.quaternion.copy(q); }
  }

  /** Board slung across her back, or under her feet when she sits on the lift. */
  carry(onFeet = false) {
    const at = this.pack;
    if (!at) return;
    if (onFeet) { this.model.add(at); at.position.set(0, 0.42, 0.5); at.rotation.set(0, -Math.PI / 2, 0); return; }
    this.chest.add(at);
    at.position.copy(this.onBack.p); at.quaternion.copy(this.onBack.q);
  }

  /** Throw the board down ahead of her and jump on; at a run it is one leap, and she keeps all her speed. `board` is told where it lands: { position, normal }. */
  /** Where what she eats goes in, in the world. */
  mouth(out) { return this.head ? this.head.localToWorld(out.set(0, 0.06, 0.1)) : out.copy(this.position).setY(this.position.y + 1.6); }
  mount(board) { this.begin(Math.hypot(this.velocity.x, this.velocity.z) > RUNNING ? 'Leap' : 'Mount', this.heading, board); }
  /** Off the board, which points along `heading`, and sling it on her back. */
  stow(board, heading) { this.begin('Stow', heading, board); this.shot.turned = true; this.w.Stow = 1; this.w.Stand = this.w.Rest = 0; }
  begin(name, heading, board) {
    this.air = null;
    this.shot = { name, t: 0, heading, board, speed: Math.hypot(this.velocity.x, this.velocity.z) };
    if (this.pack) this.group.parent.add(this.pack);
    this.poseBoard();
  }
  get busy() { return !!this.shot; }

  /** Where the board is while she gets on or off: on her back, on the snow, or on its way between them. */
  poseBoard() {
    const { name, t, heading, board } = this.shot, f = t * FPS, down = name === 'Mount' ? smoothstep(f, 3.5, 11) : name === 'Leap' ? smoothstep(f, 1, 8) : 1 - smoothstep(f, 3, 10);
    if (!this.pack) return;
    this.chest.updateWorldMatrix(true, false);
    _p.copy(this.onBack.p).applyMatrix4(this.chest.matrixWorld);
    this.chest.getWorldQuaternion(_r).multiply(this.onBack.q);
    this._turn ??= new THREE.Quaternion();
    _q.setFromUnitVectors(UP, board.normal).multiply(this._turn.setFromAxisAngle(UP, heading - Math.PI / 2)); // the model's nose is its +x
    // round her right side, never through her; coming off the snow it is kicked out in front of her toes first
    const out = 0.42 * Math.sin(Math.PI * down), toes = name === 'Stow' ? 0.5 * Math.sin(Math.PI * (1 - down) ** 0.55) : 0, sin = Math.sin(this.heading), cos = Math.cos(this.heading);
    this.pack.position.lerpVectors(_p, board.position, down);
    this.pack.position.x += toes * sin - out * cos; this.pack.position.z += toes * cos + out * sin; this.pack.position.y += 0.5 * out;
    this.pack.quaternion.slerpQuaternions(_r, _q, down);
  }

  /** One frame of getting on or off. Returns true when it is over. */
  act(dt) {
    const s = this.shot, f0 = s.t * FPS; s.t += dt;
    const f = s.t * FPS;
    if (s.name === 'Leap') {
      const u = Math.min(1, f / AIR), x = this.position.x, z = this.position.z;
      this.position.x += this.velocity.x * dt; this.position.z += this.velocity.z * dt;
      pushOut(this.position, this.walls, RADIUS);
      this.held(x, z, dt);
      s.speed = Math.hypot(this.velocity.x, this.velocity.z);
      s.board = s.board.at(this.position, s.heading, 0);           // under her all the way: down on the snow as she lands
      this.position.y = s.board.position.y + (s.from ??= this.position.y - s.board.position.y) * (1 - u) + HOP * 4 * u * (1 - u);
      s.board.position.y = this.position.y + 0.24 * (1 - smoothstep(f, 7.5, 11)); // her feet are drawn up until just before
      this.heading = s.heading - (Math.PI / 2) * smoothstep(f, 2, 9);
      return f >= AIR;
    }
    if (s.name === 'Mount') {
      const slow = Math.exp(-6 * dt); this.velocity.x *= slow; this.velocity.z *= slow;
      if (f < 11) { this.position.x += this.velocity.x * dt; this.position.z += this.velocity.z * dt; pushOut(this.position, this.walls, RADIUS); s.board = s.board.at(this.position, s.heading); }
      else { // the jump: over onto the board, turning side-on in the air
        const k = smoothstep(f, 11.5, 17), k0 = smoothstep(f0, 11.5, 17), share = k0 < 1 ? (k - k0) / (1 - k0) : 1;
        this.position.x += (s.board.position.x - this.position.x) * share; this.position.z += (s.board.position.z - this.position.z) * share; this.position.y += (s.board.position.y - this.position.y) * share;
        this.heading = s.heading - (Math.PI / 2) * k;
      }
    } else this.heading = s.heading - (Math.PI / 2) * (1 - smoothstep(f, 1, 9));
    return f >= (s.name === 'Mount' ? 21.5 : 15.5);
  }
  finish() { this.shot = null; this.carry(); }

  /** On the title screen her back is empty. */
  hideBoard(on) { this.bare = on; if (this.pack) this.pack.visible = !on; }

  sit(on) {
    this.seated = on;
    for (const n in this.w) this.w[n] = +(n === (on ? 'Sit' : 'Rest')); this.still = 0;
    this.velocity.set(0, 0, 0); this.air = null;
    this.carry(on);
  }

  place(x, y, z, heading = this.heading) {
    if (this.shot) this.finish();
    this.lean = this.pitch = 0; this.air = null; this.landed = 9;
    this.position.set(x, y, z); this.heading = heading; this.velocity.set(0, 0, 0);
    this.group.rotation.set(0, heading, 0);
    if (this.hair) this.hair.fresh = true;
  }

  /** Asked for a moment too early, it still counts. */
  jump() { this.asked = 0.14; }
  /** Up, along and down, or simply on the `ground`: its height under her. Returns how hard she lands, m/s, if she does. */
  stand(dt, ground) {
    this.asked -= dt; this.landed += dt;
    const p = this.position;
    if (!this.air && this.asked > 0 && !this.shot && !this.seated) { this.air = { name: Math.hypot(this.velocity.x, this.velocity.z) > 3 ? 'Bound' : 'Jump', up: JUMP }; this.asked = 0; this.fresh = true; }
    if (!this.air && !this.shot && p.y - ground > 0.45 && p.y - ground < 14 && Math.hypot(this.velocity.x, this.velocity.z) > 2.5) { this.air = { name: 'Bound', up: clamp(this.climb ?? 0, 0, 5) }; this.fresh = true; } // off the end of something
    if (!this.air) { const y = p.y; p.y += (ground - p.y) * (1 - Math.exp(-(Math.abs(ground - p.y) > 1 ? 60 : 16) * dt)); if (dt > 0) this.climb = lerp(this.climb ?? 0, (p.y - y) / dt, 1 - Math.exp(-12 * dt)); return 0; }
    const a = this.air; p.y += a.up * dt - 0.5 * WEIGHT * dt * dt; a.up -= WEIGHT * dt;
    if (p.y > ground || a.up > 0) return 0;
    p.y = ground; this.air = null; this.landed = 0; this.last = a.name;
    if (a.name === 'Bound') this.phase = 0.04;          // down on her left foot, and on she runs
    return -a.up;
  }

  /** Her speed after a step from `x`, `z`: what the walls have left of it. Being put out of one is not speed, however far that was. */
  held(x, z, dt) {
    if (!(dt > 0)) return;
    const v = this.velocity, most = Math.hypot(v.x, v.z), a = (this.position.x - x) / dt, b = (this.position.z - z) / dt, k = Math.min(1, most / Math.max(1e-6, Math.hypot(a, b)));
    v.x = a * k; v.z = b * k;
  }
  /** `want` is the direction to go in, x and z, up to length 1. */
  move(dt, want, run) {
    const amount = Math.min(1, Math.hypot(want.x, want.z)), top = run ? this.top : WALK, v0 = Math.hypot(this.velocity.x, this.velocity.z), h0 = this.heading;
    const say = this.air ? STEER : 1, k = 1 - Math.exp(-(amount ? (run ? 3.6 : 7) : this.air ? 1 : 9) * say * dt);              // it takes her a moment to get up to a sprint
    if (amount > 0.05) this.heading += turnTo(this.heading, Math.atan2(want.x, want.z)) * (1 - Math.exp(-(v0 > 5 ? 7 : 10) * (this.air ? 0.4 : 1) * dt));
    // she goes the way she faces, so turning round is an arc and not a slide
    const facing = amount > 0.05 ? Math.max(0, Math.cos(turnTo(this.heading, Math.atan2(want.x, want.z)))) : 0;
    this.velocity.x += (Math.sin(this.heading) * top * amount * facing - this.velocity.x) * k;
    this.velocity.z += (Math.cos(this.heading) * top * amount * facing - this.velocity.z) * k;
    const x0 = this.position.x, z0 = this.position.z;
    this.position.x += this.velocity.x * dt; this.position.z += this.velocity.z * dt;
    pushOut(this.position, this.walls, RADIUS);
    this.held(x0, z0, dt);                              // walking into a wall stops her legs too
    if (dt > 0) {
      const ease = 1 - Math.exp(-8 * dt), v = Math.hypot(this.velocity.x, this.velocity.z);
      this.lean += (clamp((-turnTo(h0, this.heading) / dt) * v * 0.013, -0.36, 0.36) - this.lean) * ease;
      this.effort = run && amount > 0.05 ? smoothstep(this.top - v, 0.9, 3.5) : 0;
      this.pitch += (clamp(((v - v0) / dt) * 0.012, -0.16, 0.14) - this.pitch) * ease;
    }
  }

  update(dt) {
    this.time += dt;
    this.group.rotation.set(0, this.heading, 0);
    if (!this.mixer) return;
    if (this.seated || this.shot) this.lean = this.pitch = 0;
    this.model.rotation.set(this.pitch + 0.5 * this.reel[1], 0, this.lean + this.reel[0]); // `reel`: not quite steady on her feet, rad (shop/Tipsy.js)
    const speed = Math.hypot(this.velocity.x, this.velocity.z), go = smoothstep(speed, 0.1, 0.9), run = smoothstep(speed, 2.2, 4.8), sprint = smoothstep(speed, 5, 8);
    this.still = speed > 0.3 || this.shot || this.seated || this.titling || this.part || this.air || this.perch?.on ? 0 : this.still + dt;
    const want = {}; for (const n in this.w) want[n] = 0;
    const hop = this.air?.name ?? (this.last === 'Jump' && this.landed < 0.24 && speed < 3 ? 'Jump' : this.last === 'Bound' && this.landed < 0.07 ? 'Bound' : null); // still coming down through her knees
    if (this.part) { want[this.part.name] = 1; this.part.t += dt; }
    else if (this.titling) want.Title = 1;
    else if (this.shot) want[this.shot.name] = 1;
    else if (this.seated) want.Sit = 1;
    else if (hop) want[hop] = 1;
    else {
      const dash = run * this.effort, on = go * (1 - dash);
      Object.assign(want, { [this.still > PATIENCE ? 'Stand' : 'Rest']: 1 - go, Walk: on * (1 - run), Run: on * run * (1 - sprint), Sprint: on * run * sprint, Dash: go * dash });
    }
    if (!this.air) this.phase = (this.phase + (speed * dt) / lerp(lerp(lerp(METRES.Walk, METRES.Run, run), METRES.Sprint, sprint), METRES.Dash, run * this.effort)) % 1;
    for (const n in this.w) {
      this.w[n] += (want[n] - this.w[n]) * (1 - Math.exp(-(this.shot ? 22 : hop ? 26 : want.Stand ? 4.5 : 12) * dt)); // she sinks into being bored
      const a = this.actions[n];
      a.setEffectiveWeight(this.w[n]);
      if (METRES[n]) a.time = this.phase * a.getClip().duration; // the gaits share one step, so the feet agree while they blend
      else if (n === this.shot?.name) a.time = Math.min(this.shot.t, a.getClip().duration - 1e-3);
      else if (n === hop) a.time = (this.air ? clamp(5 - 5 * this.air.up / JUMP, 0, 10) : hop === 'Jump' ? Math.min(17.9, 11 + this.landed * FPS * 1.2) : Math.min(13.9, 11 + this.landed * FPS * 1.6)) / FPS;
      else if (n === this.part?.name) a.time = Math.min(this.part.t, a.getClip().duration - 1e-3);
      else if (n === 'Stand' && this.w.Stand < 0.02) a.time = 0;                                                  // she has to stand a while before she sighs
      a.setEffectiveTimeScale(n === 'Stand' || n === 'Rest' || n === 'Sit' || n === 'Title' ? 1 : 0);
    }
    this.fist?.undo(); this.perch?.undo(); this.clean?.forEach((q, i) => this.loose[i].quaternion.copy(q)); this.over?.undo(); this.mixer.update(dt); wardrobe.shape(); // the mixer only writes what changes
    const g = this.glance, turned = this.turned ??= { yaw: 0, pitch: 0 }, slow = 1 - Math.exp(-5 * dt); turned.yaw += ((g?.yaw ?? 0) - turned.yaw) * slow; turned.pitch += ((g?.pitch ?? 0) - turned.pitch) * slow; // `glance`: she looks aside, over whatever she is doing
    if (this.head && Math.abs(turned.yaw) > 0.01) for (const [bone, share] of [[this.chest, 0.2]]) {
      bone.parent.updateWorldMatrix(true, false); bone.parent.getWorldQuaternion(_q); _r.setFromAxisAngle(UP, turned.yaw * share);
      bone.quaternion.premultiply(_r.multiply(_q)).premultiply(_q.invert());
      this.head.parent.updateWorldMatrix(true, false); this.head.parent.getWorldQuaternion(_q).invert(); // and her head all the way, whatever it was doing
      this.head.quaternion.slerp(_q.multiply(_r.setFromEuler(_e.set(turned.pitch, this.heading + turned.yaw, 0, 'YXZ'))), 0.9 * Math.min(1, Math.abs(turned.yaw) * 2));
    }
    this.group.updateWorldMatrix(true, true); this.sway(dt); this.perch?.pose(); this.over?.pose(); this.fist?.pose();
    if (this.shot) this.poseBoard();
    flutter(dt, this.velocity); this.hair.update(dt, this.velocity);
    const f = this.face;
    f.nextBlink -= dt; f.shut -= dt;
    if (f.nextBlink < 0) { f.shut = 0.15; f.nextBlink = 2 + Math.random() * 3; }
    f.show(f.shut > 0 ? 'blink' : f.mouth ?? this.mood ?? this.feeling(speed));
  }

  /** Her weight carries on when she stops, starts, turns and lands; her head stays level and looks where she is turning. */
  sway(dt) {
    const free = this.perch?.on || this.seated || this.shot || this.titling || this.part ? 0 : 1; this.freed = (this.freed ?? 0) + (free - (this.freed ?? 0)) * (1 - Math.exp(-8 * dt));
    const g = this.give, [spine, chest, head, armL, armR] = this.loose; this.clean = this.loose.map((b) => b.quaternion.clone());
    g.update(dt, _v.set(this.velocity.x, this.air?.up ?? 0, this.velocity.z), UP, { air: this.air ? 1 : 0, weight: 0.8 * this.freed }); if (!g.out) return;
    const turn = (bone, q) => { if (!bone) return; bone.parent.getWorldQuaternion(_r); bone.quaternion.premultiply(_q.copy(_r).invert().multiply(q).multiply(_r)); bone.updateWorldMatrix(false, true); }, w = new THREE.Quaternion();
    if (this.toss !== undefined && (this.toss += dt) < 0.55) { const t = this.toss, k = (a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }; turn(chest, w.setFromAxisAngle(UP, -0.45 * k(0, 0.12) + 0.85 * k(0.12, 0.26) - 0.4 * k(0.3, 0.55))); turn(armR, w.setFromAxisAngle(_p.set(Math.cos(this.heading), 0, -Math.sin(this.heading)), -3.5 * k(0, 0.12) + 2.6 * k(0.12, 0.27) + 0.9 * k(0.3, 0.55))); } // a snowball: up, back and over
    turn(spine, g.turn(0.45, w)); turn(chest, g.turn(0.6, w)); turn(head, g.turn(-0.7, w)); turn(head, w.setFromAxisAngle(UP, clamp(-1.1 * this.lean, -0.38, 0.38) * this.freed));
    const along = _p.set(Math.sin(this.heading), 0, Math.cos(this.heading)).clone(); turn(armL, w.setFromAxisAngle(along, 0.8 * g.out.arms)); turn(armR, w.setFromAxisAngle(along, -0.8 * g.out.arms));
  }

  /** Bored when nothing is happening, and it shows: see the Stand clip in tools/walk_clips.py. */
  feeling(speed) {
    if (this.shot) return 'focus';
    if (this.air) return 'happy';
    if (this.w.Stand < 0.8) return speed > 5 || this.w.Dash > 0.4 ? 'focus' : 'content';
    const f = this.actions.Stand.time * FPS;
    return f > 22 && f < 48 ? 'blink' : f > 208 && f < 242 ? 'eyeroll' : 'bored';
  }
}
