import * as THREE from 'three';
import { wardrobe } from '../wardrobe/Wardrobe.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import lilyB64 from '../../assets/models/lily_lab.glb?base64';
import { RiderFace } from '../render/RiderFace.js';
import { RiderHair } from '../render/RiderHair.js';
import { Kit } from './bays/Kit.js';
import { Kit as Plain } from './Kit.js';
import { solve, strike } from '../wardrobe/poses.js';
import { STANCES } from './stances.js';
import { turnTo } from '../resort/Walker.js';
import { bend } from '../render/limbs.js';
import { BENCH_TOP } from './LabRoom.js';

const SEATED = true; // false: on her feet, clipboard on her arm (also change SEATED in tools/lab_clips.py and rebuild her)
const SEAT = { x: 0.28, z: 0.19, top: 0.58 };
const FADE = 0.35;
const STILL = new THREE.Vector3();
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _e = new THREE.Euler();
const NOD = { head: 0.26, neck: 0.16, chest: 0.05 }; // how far each goes with the music

/** Lily at the side of the bench: body clips, expressions, a talking mouth, and eyes for whatever you are holding. */
export class LabGuide {
  constructor(onReady) {
    this.group = new THREE.Group();
    this.actions = {};
    this.mood = 'content';
    this.talking = false;
    this.watch = null;                   // world point she turns her head to
    this.turn = new THREE.Vector2();
    this.time = 0;
    this.fidget = 7;                     // s of doing nothing until she plays with her foot
    const bytes = Uint8Array.from(atob(lilyB64), (c) => c.charCodeAt(0));
    new GLTFLoader().parse(bytes.buffer, '', (gltf) => this.ready(gltf, onReady), (err) => console.warn('Lily failed to load.', err));
  }

  ready(gltf, onReady) {
    const model = gltf.scene, deck = model.getObjectByName('BOARD_snowboard');
    deck.removeFromParent();
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = true;
      if (o.isSkinnedMesh) o.frustumCulled = false;
      if (o.morphTargetDictionary?.up !== undefined) this.coat = o; // the tails lie on the stool until she gets up
      if (o.material.name === 'SHEET_face') this.face = new RiderFace(o.material);
    });
    this.group.add(model);
    this.hang(0);
    this.head = model.getObjectByName('head'); this.palm = model.getObjectByName('handR') ?? model.getObjectByName('hand.R');
    this.mixer = new THREE.AnimationMixer(model);
    for (const src of gltf.animations) {
      if (!src.name.startsWith('Lab')) continue;
      src.tracks = src.tracks.filter((t) => !/^(hair|bun|root)/.test(t.name) && (t.name.endsWith('.quaternion') || t.name === 'hips.position'));
      this.actions[src.name.slice(3)] = this.mixer.clipAction(src);
    }
    for (const a of ['Flip', 'Fidget', 'Up', 'Slap'].map((n) => this.actions[n])) if (a) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; }
    this.mixer.addEventListener('finished', () => { if (!this.loose) this.play('Idle'); });
    this.play('Idle');
    this.mixer.update(0);
    this.group.updateWorldMatrix(true, true);
    if (SEATED) this.stool();
    this.clipboard(model.getObjectByName('handL') ?? model.getObjectByName('hand.L'));
    this.hair = new RiderHair(model);
    wardrobe.add(model, null, true);     // she keeps her lab clothes on, but her hair is her hair
    onReady?.(deck);
  }

  /** A wide padded stool, with room for her hands either side of her. */
  stool() {
    const k = new Kit(), { x, z, top } = SEAT, r = 0.07, s = new THREE.Shape(), b = 0.022;
    const X = x - b, Z = z - b;
    s.moveTo(-X + r, -Z).lineTo(X - r, -Z).quadraticCurveTo(X, -Z, X, -Z + r).lineTo(X, Z - r).quadraticCurveTo(X, Z, X - r, Z).lineTo(-X + r, Z).quadraticCurveTo(-X, Z, -X, Z - r).lineTo(-X, -Z + r).quadraticCurveTo(-X, -Z, -X + r, -Z);
    k.add(new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelSize: b, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 10 }), '#7c3b35', { skin: 'leather', at: [0, top - 0.02, 0], rot: [Math.PI / 2, 0, 0], vary: 0.03 });
    k.box([2 * x - 0.07, 0.05, 2 * z - 0.07], '#5d3d28', { skin: 'wood', at: [0, top - 0.098, 0] });
    for (const i of [-1, 1]) {
      for (const j of [-1, 1]) {
        k.pipe([[i * (x - 0.07), top - 0.08, j * (z - 0.06)], [i * (x - 0.03), 0, j * (z - 0.01)]], 0.021, '#8f6340', { skin: 'wood' });
        for (let n = -3; n <= 3; n++) k.ball(0.008, '#c4933f', { at: [n * 0.07, top - 0.066, j * (z - 0.004)], detail: 1, mat: 'metal' });
      }
      k.pipe([[i * (x - 0.045), 0.17, -z + 0.03], [i * (x - 0.045), 0.17, z - 0.03]], 0.013, '#8f6340', { skin: 'wood' });
    }
    k.pipe([[-x + 0.05, 0.17, 0], [x - 0.05, 0.17, 0]], 0.013, '#8f6340', { skin: 'wood' });
    this.group.add((this.seat = k.build()));
  }

  clipboard(hand) {
    const k = new Kit();
    k.box([0.2, 0.27, 0.01], '#7a5236', { skin: 'wood', soft: 0.004, vary: 0.03 }).box([0.175, 0.225, 0.004], '#f6f0e2', { at: [0, -0.008, 0.007], vary: 0.01 }).box([0.08, 0.025, 0.014], '#c4933f', { soft: 0.004, at: [0, 0.125, 0.008], mat: 'metal' });
    for (let i = 0; i < 6; i++) k.box([i % 3 === 2 ? 0.08 : 0.135, 0.005, 0.002], i ? '#8b98a3' : '#d9693a', { at: [i % 3 === 2 ? -0.028 : 0, 0.08 - i * 0.031, 0.01], vary: 0 });
    const b = k.build();
    if (SEATED) { // put down on the end of the bench, by the mug
      b.position.set(0.885, BENCH_TOP + 0.012, 0.0);
      b.rotation.set(-Math.PI / 2, 0, 0.22);
      return void this.group.parent.add(b);
    }
    // Resting on her forearm, page turned up toward her: placed in the room, then handed to the hand bone.
    hand.getWorldPosition(b.position).add(_v.set(-0.045, 0.045, 0.02).applyQuaternion(this.group.quaternion));
    b.quaternion.copy(this.group.quaternion).multiply(_q.setFromEuler(_e.set(-1.05, Math.PI - 0.25, 0.12, 'YXZ')));
    this.group.parent.add(b);
    b.updateWorldMatrix(true, true);
    hand.attach(b);
  }

  /** `own`: from whoever sent her on an `errand`; nobody else moves her body meanwhile. */
  play(name, own = false) {
    if (this.errand && !own) return;
    if (this.spot?.walking && name !== 'Stomp' && !this.loose) return; // she can talk while she walks
    const next = this.actions[name];
    if (!next || next === this.current) return;
    next.reset().setEffectiveWeight(1).fadeIn(this.current ? FADE : 0).play();
    this.current?.fadeOut(FADE);
    this.current = next;
    this.name = name;
  }

  /** To another part of the lab: `to` is what holds her there, `spot` where: { x, y, z, turn, stance, stool, chair }. No spot: back to her bench. */
  settle(to, spot) {
    if (!this.mixer || this.loose) return;
    this.bench ??= { to: this.group.parent, x: this.group.position.x, y: 0, z: this.group.position.z, turn: this.group.rotation.y, stool: true };
    this.spot?.act?.(0, this);
    const s = this.spot = spot ?? this.bench; (to ?? this.bench.to).add(this.group);
    if (this.seat) this.seat.visible = !!s.stool;
    this.hang(s.stool ? 0 : 1); this.landed = 0; this.now = null; this.grip = s.stance ? 1 : 0; this.put(0);
    if (this.name === 'Stomp') this.play('Idle');
  }
  /** Where she is and what she is doing: a little bounce as she sits down, wherever her chair rolls, or whatever errand (`act`) she is on. */
  put(dt) {
    const s = this.spot; if (!s || this.loose) return;
    if (!this.staying) this.landed += dt; s.act?.(this.landed, this);
    const hop = s === this.bench || s.act || s.stance === 'tub' ? 0 : 0.16 * Math.exp(-7 * this.landed) * Math.cos(13 * this.landed), at = s.chair?.position ?? s, stand = this.staying?.at;
    this.group.position.set(at.x, (s.y ?? 0) + Math.max(0, hop), at.z);
    if (stand || this.moved > 0.004) { // got up from wherever she was, to stand there
      this.moved = (this.moved ?? 0) + ((stand ? 1 : 0) - (this.moved ?? 0)) * (1 - Math.exp(-9 * dt)); if (stand) this.stood = stand; this.group.position.lerp(_v.set(this.stood[0], this.stood[2] ?? 0, this.stood[1]), this.moved);
    } else this.moved = 0; this.group.rotation.y = s.chair?.rotation.y ?? s.turn;
    const to = this.staying && this.staying.turn !== undefined ? this.staying : null; // turned round to him, and back again when it is over
    if (to || this.facing !== undefined) { const own = s.chair?.rotation.y ?? s.turn; this.facing ??= own; const d = turnTo(this.facing, to?.turn ?? own); this.facing += d * (1 - Math.exp(-7 * dt)); this.group.rotation.y = this.facing; if (!to && Math.abs(d) < 0.01) this.facing = undefined; }
    this.stance = s.stance && !s.walking ? STANCES[to?.stance ?? s.stance] : null;
    if (s.walking && this.name !== 'Stomp') { this.play('Stomp'); this.current.setEffectiveTimeScale(0.8); } else if (!s.walking && s.act && this.name === 'Stomp') this.play('Idle');
  }
  /** Her bones into the stance she is in, easing over from the last one and to and from her clips. */
  hold(dt) {
    const s = this.stance, k = this.now ? 1 - Math.exp(-7 * dt) : 1; this.grip ??= 0; this.grip += ((s ? 1 : 0) - this.grip) * (1 - Math.exp(-9 * dt)); if (this.grip < 0.01 && !s) { this.now = null; return; }
    if (s) {
      const want = s.solved ??= solve(this.group, s);
      if (!this.now) { this.now = new Map([...want].map(([b, q]) => [b, q.clone()])); this.now.hips = { bone: want.hips.bone, at: want.hips.at.clone() }; }
      else { for (const [b, q] of want) this.now.get(b)?.slerp(q, k); this.now.hips.at.lerp(want.hips.at, k); }
    }
    if (!this.now) return;
    strike(this.now, this.grip); const breath = Math.sin(this.time * 1.7), nod = this.spot?.nod;
    for (const [b] of this.now) { if (b.name === 'chest') b.rotateX(0.012 * breath); if (nod?.deep > 0.01 && NOD[b.name]) { b.rotateX(NOD[b.name] * nod.deep * nod.down); b.rotateZ(0.35 * NOD[b.name] * nod.deep * nod.side); } if (s?.warm && b.name.startsWith('forearm')) b.rotateX(0.045 * Math.sin(this.time * 1.3 + (b.name.endsWith('L') ? 0 : 1.4))); if (s?.stir && b.name === s.stir.replace('.', '')) { b.rotateX(0.09 * Math.sin(this.time * 5)); b.rotateZ(0.09 * Math.cos(this.time * 5)); } }
  }

  /** The mixer writes a bone only when its clip moves it: whatever is done to her on top of the clips is taken off again first, or she comes back to her stool with her hips as low as the sofa. */
  unbend() { for (const [b, k] of this.clip ?? []) { b.quaternion.copy(k.q); b.position.copy(k.p); } }
  keep() {
    this.clip ??= new Map([...new Set(Object.values(this.actions).flatMap((a) => a.getClip().tracks.map((t) => t.name.split('.')[0])))].map((n) => this.group.getObjectByName(n)).filter(Boolean).map((b) => [b, { q: b.quaternion.clone(), p: b.position.clone() }]));
    for (const [b, k] of this.clip) { k.q.copy(b.quaternion); k.p.copy(b.position); }
  }

  /** What she has in her hands for it: `carry` of the stance. */
  tools(s) {
    if (!s?.carry && !this.kit) return;
    this.kit ??= (() => {
      const b = new Plain(), m = new Plain(); b.box([0.2, 0.27, 0.01], '#b98455', { vary: 0.03 }).box([0.175, 0.225, 0.004], '#f6f0e2', { at: [0, -0.008, 0.007], vary: 0.01 }).box([0.08, 0.025, 0.014], '#c4933f', { at: [0, 0.125, 0.008], mat: 'metal' });
      for (let i = 0; i < 5; i++) b.box([0.016, 0.016, 0.002], '#d9693a', { at: [-0.066, 0.07 - i * 0.036, 0.01], vary: 0 }).box([0.1, 0.005, 0.002], '#8b98a3', { at: [0.012, 0.07 - i * 0.036, 0.01], vary: 0 });
      m.cyl(0.034, 0.038, 0.085, '#d9693a', { sides: 18 }).torus(0.025, 0.007, '#d9693a', { at: [-0.043, 0, 0] }).cyl(0.033, 0.033, 0.004, '#4a2b1d', { at: [0, 0.036, 0], sides: 18 });
      const p = new Plain(), w = new Plain(); p.box([0.074, 0.15, 0.011], '#23151a', { vary: 0 }).box([0.03, 0.03, 0.004], '#ff9b3d', { at: [0.012, 0.045, -0.007], vary: 0 }); w.box([0.058, 0.058, 0.014], '#23151a', { at: [0, 0, 0.043], vary: 0 }).torus(0.04, 0.009, '#d9693a', { sides: 18, rot: [Math.PI / 2, 0, 0] }); const lit = new THREE.Mesh(new THREE.PlaneGeometry(0.047, 0.047), new THREE.MeshBasicMaterial({ color: '#ffd9a8' })); lit.position.z = 0.0505; const wrist = new THREE.Group(); wrist.add(w.build(), lit);
      const k = { board: b.build(), mug: m.build(), phone: p.build(), watch: wrist }; this.group.add(k.phone, k.watch); k.board.position.set(-0.02, 1.13, 0.31); k.board.rotation.set(-0.95, Math.PI, 0.1, 'YXZ'); this.group.add(k.board, k.mug); return k;
    })();
    for (const [n, o] of Object.entries(this.kit)) o.visible = s?.carry === n && this.moved > 0.9;
    if (this.kit.mug.visible) { this.palm.updateWorldMatrix(true, false); this.group.worldToLocal(this.palm.getWorldPosition(this.kit.mug.position)); this.kit.mug.position.add(_v.set(0.055, 0.05, 0.055)); this.kit.mug.rotation.set(-0.12, 0, 0); }
    if (this.kit.phone.visible) { this.palm.updateWorldMatrix(true, false); this.group.worldToLocal(this.palm.getWorldPosition(this.kit.phone.position)); this.kit.phone.position.add(_v.set(0.05, 0.075, 0.05)); this.kit.phone.rotation.set(0.45, 0, 0.12); }
    if (this.kit.watch.visible) { const [f, h] = (this.wrist ??= ['forearmL', 'handL'].map((n) => this.group.getObjectByName(n))); f.updateWorldMatrix(true, true); const at = this.kit.watch.position; this.group.worldToLocal(h.getWorldPosition(at)); this.group.worldToLocal(f.getWorldPosition(_v)); _v.subVectors(at, _v).normalize(); at.addScaledVector(_v, -0.012); const z = new THREE.Vector3(0, 0.25, 1).addScaledVector(_v, -(0.25 * _v.y + _v.z)).normalize(); this.kit.watch.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(_v, z), _v, z)); }
  }
  /** Her right boot on something: `tread` is { at: her ankle, in her own space, yaw, pitch }. The rest of the leg follows it, knee to the front. */
  step() {
    const t = this.tread; if (!t || !this.head) return; const [hip, knee, foot] = (this.leg ??= ['thighR', 'shinR', 'footR'].map((n) => this.group.getObjectByName(n)));
    this.group.updateWorldMatrix(true, true); const H = hip.getWorldPosition(new THREE.Vector3()), K = knee.getWorldPosition(new THREE.Vector3()), F = foot.getWorldPosition(new THREE.Vector3()), a = H.distanceTo(K), b = K.distanceTo(F), to = this.group.localToWorld(new THREE.Vector3(...t.at)), q = this.group.getWorldQuaternion(new THREE.Quaternion());
    const line = to.clone().sub(H), d = Math.min(line.length(), a + b - 1e-3); line.normalize(); const front = new THREE.Vector3(-0.12, 0, 1).applyQuaternion(q), out = front.addScaledVector(line, -front.dot(line)).normalize(), u = (a * a + d * d - b * b) / (2 * d), bend = H.clone().addScaledVector(line, u).addScaledVector(out, Math.sqrt(Math.max(0, a * a - u * u)));
    const point = (bone, from, was, want) => { const now = bone.getWorldQuaternion(new THREE.Quaternion()).premultiply(new THREE.Quaternion().setFromUnitVectors(was.clone().sub(from).normalize(), want.clone().sub(from).normalize())); bone.quaternion.copy(bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(now)); bone.updateWorldMatrix(false, true); };
    point(hip, H, K, bend); const k = knee.getWorldPosition(new THREE.Vector3()); point(knee, k, foot.getWorldPosition(new THREE.Vector3()), to);
    const rest = (this.sole ??= (() => { let s; this.group.traverse((o) => { if (!s && o.isSkinnedMesh) s = o; }); const i = s.skeleton.bones.indexOf(foot), r = new THREE.Quaternion(); s.skeleton.boneInverses[i].clone().invert().decompose(new THREE.Vector3(), r, new THREE.Vector3()); return r; })());
    foot.quaternion.copy(foot.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(t.pitch ?? 0, t.yaw ?? 0, 0, 'YXZ'))).multiply(rest))); foot.updateWorldMatrix(false, true);
  }

  /** Her right wrist at `reach.at`, in the room, elbow out and down; her hand stays turned the way her stance has it. */
  stroke() {
    const r = this.reach; if (!r || !this.head) return; this.arm ??= ['upper_armR', 'forearmR', 'handR'].map((n) => this.group.getObjectByName(n)); this.group.updateWorldMatrix(true, true);
    bend(this.arm, this.arm[2].getWorldPosition(new THREE.Vector3()).lerp(r.at, r.mix), new THREE.Vector3(-0.8, -0.55, -0.15).applyQuaternion(this.group.getWorldQuaternion(new THREE.Quaternion())));
  }

  /** Stop whatever errand she is on, where she is, for as long as somebody wants her. `yes`: { turn, stance, at: [x, z] } to stand like that meanwhile, and there. `idle` and `pause` belong to the spot. */
  stay(yes) { this.staying = yes; if (!yes) this.tread = null; if (yes && this.spot?.pause) this.landed = this.spot.pause(this.landed); }

  /** Off her stool: it stays where it is while she goes somewhere. */
  getUp() { this.loose = true; this.home = { position: this.group.position.clone(), y: this.group.rotation.y }; if (this.seat) this.group.parent.attach(this.seat); }
  /** 0 the coat lies on the stool, 1 it hangs. */
  hang(k) { if (this.coat) this.coat.morphTargetInfluences[this.coat.morphTargetDictionary.up] = k; }
  /** Back on it, at once. */
  sitDown() {
    if (!this.loose) return;
    this.loose = false; this.watch = null; this.hang(0);
    this.group.position.copy(this.home.position); this.group.rotation.y = this.home.y; this.group.updateWorldMatrix(true, true);
    if (this.seat) this.group.attach(this.seat);
    this.mixer.stopAllAction(); this.current = null; this.play('Idle');
  }

  get hand() { return this.palm; }
  /** Where the top of her head is, for the speech bubble. */
  headPoint(out) { return this.head ? this.head.localToWorld(out.set(0, 0.12, 0)) : out.copy(this.group.position).setY(1.7); }

  update(dt) {
    if (!this.mixer) return;
    this.time += dt;
    this.unbend(); this.mixer.update(dt); this.keep(); this.put(dt); this.hold(dt); this.step(); this.stroke(); this.tools(this.staying && STANCES[this.staying.stance]);
    if (this.name === 'Idle' && (this.fidget -= dt) < 0) { this.fidget = 9 + Math.random() * 9; this.play('Fidget'); }
    // turn her head toward what the player is doing, on top of the clip
    let yaw = 0, pitch = 0;
    const watch = this.stance?.still || this.spot?.walking ? null : this.watch;
    if (watch && this.name !== 'Flip') {
      this.head.getWorldPosition(_v);
      _v.subVectors(watch, _v).applyQuaternion(_q.copy(this.group.quaternion).invert());
      yaw = THREE.MathUtils.clamp(Math.atan2(_v.x, _v.z), -1.05, 0.7);
      pitch = THREE.MathUtils.clamp(-Math.atan2(_v.y, Math.hypot(_v.x, _v.z)), -0.3, 0.5);
    }
    const k = 1 - Math.exp(-5 * dt);
    this.look = (this.look ?? 0) + ((watch ? 1 : 0) - (this.look ?? 0)) * k;
    this.turn.x += (yaw - this.turn.x) * k;
    this.turn.y += (pitch - this.turn.y) * k;
    if (this.look > 0.01) {
      this.head.parent.getWorldQuaternion(_p);
      const want = _q.copy(this.group.quaternion).multiply(new THREE.Quaternion().setFromEuler(_e.set(this.turn.y, this.turn.x, 0, 'YXZ')));
      this.head.quaternion.slerp(_p.invert().multiply(want), this.look * 0.8);
    }
    this.group.updateWorldMatrix(true, true);
    this.hair.update(dt, STILL);
    this.expression(dt);
  }

  expression(dt) {
    const f = this.face;
    if (!f) return;
    f.nextBlink -= dt; f.shut -= dt;
    const closed = this.mood === 'joy' || this.mood === 'wink' || this.mood === 'grimace';
    if (f.nextBlink < 0) { if (!closed) f.shut = 0.17; f.nextBlink = 2.5 + Math.random() * 3; }
    const flap = this.talking && Math.sin(this.time * 21) + 0.6 * Math.sin(this.time * 33.7) > 0.1;
    f.show(f.shut > 0 ? 'blink' : flap && !closed ? (this.mood === 'happy' ? 'talk' : 'drawl') : this.mood === 'content' ? this.stance?.mood ?? this.mood : this.mood);
  }
}
