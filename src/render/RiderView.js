import { sledge, SEAT } from './sledge.js';
import { GearView } from './GearView.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
// Inlined (base64) so the game is a single bundle with no separate model file to serve.
import sheetB64 from '../../assets/models/rider_sheet.glb?base64';
import pufferB64 from '../../assets/models/rider_puffer.glb?base64';
import { BOARD, RIDER, RIDER_MODEL } from '../config.js';
import { RiderPose } from './RiderPose.js';
import { RiderAnimator } from './RiderAnimator.js';
import { RiderFace } from './RiderFace.js';
import { TrickPose } from '../tricks/TrickPose.js';
import { RiderHair } from './RiderHair.js';
import { flutter } from './air.js';
import { wardrobe } from '../wardrobe/Wardrobe.js';

const MODELS = { sheet: sheetB64, puffer: pufferB64 };

const POWDER_LIFT = 0.07; // rad it planes up at speed in powder
const NOSE_LIFT = 0.08; // rad the board's nose comes up at full brake (small: the board is sideways and on its edge)

/** The low sun only skims the snow but hits her full in the face, so she takes less of it and more of the sky. */
export function softenSun(model) {
  model.traverse((o) => { if (o.isMesh) o.material.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      reflectedLight.directDiffuse *= vec3(0.40, 0.46, 0.58);
      reflectedLight.indirectDiffuse *= vec3(1.45, 1.25, 1.05);`);
  }; });
}

const _lean = new THREE.Quaternion(), _way = new THREE.Vector3();

/**
 * Rider visuals, posed from the rider's interpolated rigid-body state.
 *
 * Shows the rigged snowboarder model (board + rider). A model with a full set of clips gets an
 * animator, face and swinging hair; one with only a riding loop gets procedural reactions instead.
 * The plain board box and pill are drawn until the model has loaded, or if it fails to load.
 */
export class RiderView {
  constructor(rider) {
    this.rider = rider;
    this.group = new THREE.Group();

    const b = BOARD.halfExtents;
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(b.x * 2, b.y * 2, b.z * 2),
      new THREE.MeshStandardMaterial({ color: 0x3a3f45, roughness: 0.6 }),
    );
    board.castShadow = true;

    const pill = new THREE.Mesh(
      new THREE.CapsuleGeometry(RIDER.radius, RIDER.halfHeight * 2, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5 }),
    );
    pill.position.y = rider.pillCenterY;
    pill.castShadow = true;

    this.placeholder = new THREE.Group();
    this.placeholder.add(board, pill);
    this.group.add(this.placeholder);

    this.model = null;
    this.mixer = null;
    this.pose = null;
    this.anim = this.face = this.hair = null;
    this.tricks = null;        // what she is up to in the air (src/tricks)
    this.frame = new THREE.Group(); this.group.add(this.frame); // turns about inside the group for a flip, while the body in the physics stays level
    this.trickPose = null;
    this.attachmentViews = new Map();
    this._pos = new THREE.Vector3();
    this._rot = new THREE.Quaternion();
    this._lastTime = null;

    this.modelName = MODELS[RIDER_MODEL] ? RIDER_MODEL : 'sheet';
    this.loadModel();
  }

  /** Swap between the available rider models. */
  nextModel() {
    const names = Object.keys(MODELS);
    this.modelName = names[(names.indexOf(this.modelName) + 1) % names.length];
    this.loadModel();
  }

  loadModel() {
    const name = this.modelName;
    const fail = (err) => console.warn('Rider model failed to load; keeping the placeholder.', err);
    try {
      const bytes = Uint8Array.from(atob(MODELS[name]), (c) => c.charCodeAt(0));
      new GLTFLoader().parse(bytes.buffer, '', (gltf) => { if (name === this.modelName) this.onModelLoaded(gltf); }, fail);
    } catch (err) {
      fail(err);
    }
  }

  onModelLoaded(gltf) {
    const model = gltf.scene;
    if (this.tilt) this.frame.remove(this.tilt); // swapping: drop the previous rider
    this.face?.dispose();
    this.mixer = this.pose = this.anim = this.face = this.hair = this.trickPose = null;
    this.frame.position.set(0, 0, 0); this.frame.quaternion.identity();
    // The file was exported with Blender's studio lights in it; they'd light the whole hill and turn with her.
    const lights = [];
    model.traverse((o) => { if (o.isLight) lights.push(o); });
    for (const l of lights) l.removeFromParent();

    model.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      o.receiveShadow = true;
      // Skinned meshes move away from their bind-pose bounds; don't let them get culled.
      if (o.isSkinnedMesh) o.frustumCulled = false;
    });

    // The model's board nose points along +X; the physics board's nose is local +Z.
    const pivot = new THREE.Group();
    pivot.rotation.y = -Math.PI / 2;
    pivot.add(model);

    // Centre the model's board on the physics board, bottoms flush.
    pivot.updateMatrixWorld(true);
    const boardNode = model.getObjectByName('BOARD_snowboard');
    const box = new THREE.Box3().setFromObject(boardNode ?? model);
    const centre = box.getCenter(new THREE.Vector3());
    pivot.position.set(-centre.x, -BOARD.halfExtents.y - box.min.y, -centre.z);

    if (gltf.animations.length) {
      this.mixer = new THREE.AnimationMixer(model);
      const clip = THREE.AnimationClip.findByName(gltf.animations, 'Ride') ?? gltf.animations[0];
      this.mixer.clipAction(clip).play();
      this.mixer.update(0); // stand her in the riding stance
    }

    // Braking lifts the nose: the model pitches up about the tail (visual only; physics stays flat).
    const h = BOARD.halfExtents;
    this.tilt = new THREE.Group();
    this.tilt.position.set(0, -h.y, -h.z);
    const back = new THREE.Group();
    back.position.set(0, h.y, h.z);
    back.add(pivot);
    this.tilt.add(back);

    softenSun(model);

    this.model = pivot;
    this.frame.add(this.tilt);
    this.placeholder.visible = false;
    this.group.updateMatrixWorld(true);
    const animated = RiderAnimator.supports(gltf.animations);
    this.pose = new RiderPose(model, this.frame, animated);
    if (animated) {
      if (TrickPose.supports(model)) this.trickPose = new TrickPose(model, this.frame);
      this.mixer.stopAllAction();
      this.mixer = null;
      this.anim = new RiderAnimator(model, gltf.animations);
      model.traverse((o) => { if (o.isMesh && o.material.name === 'SHEET_face') this.face = new RiderFace(o.material); });
      if (RiderHair.supports(model)) this.hair = new RiderHair(model);
      wardrobe.add(model);
    }
    if (this.sat) this.sit(true);
    this.gear = new GearView(); this.gear.on(boardNode); this.gear.dress(this.fitted?.saved, this.fitted?.can);
  }

  /** In the village she can sit on a sledge instead (render/sledge.js). */
  sit(on) {
    if (on && !this.sledge) { this.sledge = sledge(); this.frame.add(this.sledge); }
    this.sat = on && !!this.trickPose; if (this.sledge) this.sledge.visible = this.sat; if (this.trickPose) { this.trickPose.board.visible = !this.sat; this.trickPose.seat = this.sat ? SEAT : null; }
  }

  /** What is on her board, from the lab. */
  fit(saved, can) { this.fitted = { saved, can }; this.gear?.dress(saved, can); }

  /** Add/remove attachment visuals so they match what is mounted. */
  syncAttachments() {
    const mounted = new Set(this.rider.attachments);
    for (const [a, obj] of this.attachmentViews) {
      if (!mounted.has(a)) { this.group.remove(obj); this.attachmentViews.delete(a); }
    }
    for (const a of mounted) {
      if (this.attachmentViews.has(a)) continue;
      const obj = a.createView();
      if (obj) { this.group.add(obj); this.attachmentViews.set(a, obj); }
      else this.attachmentViews.set(a, new THREE.Object3D());
    }
  }

  update(alpha) {
    this.syncAttachments();
    this.rider.getRenderPose(alpha, this._pos, this._rot);
    this.group.position.copy(this._pos);
    this.group.quaternion.copy(this._rot);
    if (Math.abs(this.lean ?? 0) > 0.01) { const { x, z } = this.rider.state.velocity, v = Math.hypot(x, z) || 1; this.group.quaternion.premultiply(_lean.setFromAxisAngle(_way.set(x / v, 0, z / v), this.lean * 0.42)); } // slipping past something: Dodge.js
    const now = performance.now() / 1000;
    const dt = this._lastTime === null ? 0 : Math.min(now - this._lastTime, 0.1);
    this._lastTime = now;
    this.trickPose?.restore();
    if (this.pose) this.pose.restore();
    if (this.mixer) this.mixer.update(dt);
    if (this.anim) this.anim.update(dt, this.rider);
    if (this.tilt && this.pose) {
      // Lift the leading end, about the trailing one.
      const st = this.rider.state;
      const float = st.grounded ? POWDER_LIFT * st.snow.powder * Math.min(1, st.speed / 10) : 0;
      this.float = (this.float ?? 0) + (float - (this.float ?? 0)) * (1 - Math.exp(-6 * dt));
      const lead = st.stance, z = BOARD.halfExtents.z * lead;
      this.tilt.position.z = -z;
      this.tilt.children[0].position.z = z;
      this.tilt.rotation.x = -lead * (NOSE_LIFT * this.pose.s.brake + this.float);
    }
    if (this.sat && this.trickPose) { this.trickPose.way = this.rider.state.stance; this.sledge.rotation.y = this.rider.state.stance < 0 ? Math.PI : 0; }
    if (this.trickPose && this.tricks) { this.trickPose.turn(this.tricks, this.group); this.group.updateMatrixWorld(true); }
    if (this.pose) this.pose.update(dt, this.rider);
    if (this.tricks) { this.trickPose?.apply(); this.trickPose?.skim(dt, this.rider); }
    if (this.face) this.face.update(dt, this.rider.state, this.rider.input, this.anim, this.tricks?.face);
    this.gear?.update(dt, this.rider.gear, this.rider.state.speed);
    flutter(dt, this.rider.state.velocity);
    if (this.hair) this.hair.update(dt, this.rider.state.velocity);
  }
}
