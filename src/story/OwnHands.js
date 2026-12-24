import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { brush, outline } from '../wardrobe/painted.js';
import { Hands, GRIPS, facing } from './Hands.js';

const { clamp, smoothstep, lerp } = THREE.MathUtils, V = (x, y, z) => new THREE.Vector3(x, y, z), DEEP = 0.46, CLAPS = 1.5, RUB = 2.2, LOOK = 3.4; // m before his eyes; s
const near = (k, dt) => 1 - Math.exp(-k * dt), _q = new THREE.Quaternion(), _p = new THREE.Vector3();

/** One hand and its sleeve as a single thing that does not bend: two draws instead of fifty, as they are there nearly all the time. */
function cast(hand, grip, material) {
  hand.pose(grip, 1); hand.put(V(0, 0, 0), facing(0), V(hand.side * 0.12, -0.2, 0.42)); const all = new THREE.Group(); all.add(hand.group, hand.arm); all.updateMatrixWorld(true); const parts = [];
  all.traverse((o) => {
    if (!o.isMesh || o.name.startsWith('INK')) return; for (let p = o; p; p = p.parent) if (!p.visible) return;
    const g = o.geometry.clone().applyMatrix4(o.matrixWorld), n = g.attributes.position.count, c = o.material.color, colour = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(colour, i * 3);
    if (o.matrixWorld.determinant() < 0) { const x = g.index.array; for (let i = 0; i < x.length; i += 3) [x[i], x[i + 1]] = [x[i + 1], x[i]]; } // the left one is a mirror picture
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); g.setAttribute('color', new THREE.BufferAttribute(colour, 3)); parts.push(g);
  });
  const m = new THREE.Mesh(mergeGeometries(parts), material); m.name = 'HAND_own'; m.frustumCulled = false; for (const g of parts) g.dispose(); return m;
}

/**
 * His own two hands, at the foot of the picture wherever he follows Lily: whoever holds the camera is somebody, and it is not her.
 * They swing as he runs after her, go out to the sides when he rides, get rubbed warm when they stand about, and clap when she lands something good.
 */
export class OwnHands {
  constructor(scene) {
    const material = brush(new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.8 }), 'skin'), from = new Hands();
    this.group = new THREE.Group(); this.group.visible = false; scene.add(this.group);
    this.both = [from.left, from.right].map((h) => { const root = new THREE.Group(), [loose, flat] = [GRIPS.loose, GRIPS.flat].map((g) => { const m = new THREE.Group(); m.add(cast(h, g, material)); outline(m.children[0]); root.add(m); return m; }); this.group.add(root); return { side: h.side, root, loose, flat, at: V(0, -1, -DEEP), turn: new THREE.Quaternion() }; });
    Object.assign(this, { up: 0, t: 0, still: 0, clap: 9, look: 9, air: 0, dip: 0, fall: 0, lean: 0, run: 0 });
  }
  /** She has done something good. */
  cheer() { if (this.clap > CLAPS) this.clap = 0; }
  /** Whose hands are these? He holds them up and turns them over. */
  study() { this.look = 0; }

  /**
   * After the camera has gone where it is going. `on`: there is room for them. `speed` m/s; `foot`: 0 to 1 through his two steps, or null on a board;
   * `turn`: -1 to 1, the way he leans; `flying`: she is in the air, and so is he.
   */
  see(dt, camera, on, { speed = 0, foot = null, turn = 0, flying = false, calm = false } = {}) {
    this.up += ((on ? 1 : 0) - this.up) * near(on ? 6 : 14, dt); this.group.visible = this.up > 0.02; if (!this.group.visible) { this.clap = 9; this.still = 0; return; }
    this.t += dt; this.clap += dt; this.look += dt; const t = this.t, walks = foot !== null, moving = smoothstep(speed, 0.4, 2);
    this.run += (moving - this.run) * near(8, dt); this.lean += (clamp(turn, -1, 1) - this.lean) * near(6, dt); if (!flying && this.air > 0.5 && !walks) this.fall = -0.55 * this.air; this.air += ((flying && !walks ? 1 : 0) - this.air) * near(flying ? 5 : 16, dt);
    this.fall += (-120 * this.dip - 13 * this.fall) * dt; this.dip = clamp(this.dip + this.fall * dt, -0.07, 0.04); // a landing goes through his arms too
    this.still = walks && speed < 0.3 ? this.still + dt : 0; const rubs = this.still > 5 ? (this.still - 5) % 13 : 99;

    camera.updateMatrixWorld(); this.group.position.setFromMatrixPosition(camera.matrixWorld); this.group.quaternion.setFromRotationMatrix(camera.matrixWorld);
    const tall = Math.tan(camera.fov * Math.PI / 360) * DEEP, wide = tall * camera.aspect, small = clamp(wide / 0.3, 0.55, 1), low = 0.3 * (1 - smoothstep(this.up, 0, 1)), shake = calm ? 0 : 1;
    const span = (from, to, whole, x) => smoothstep(x, 0, from) * (1 - smoothstep(x, whole - to, whole)), clap = span(0.18, 0.3, CLAPS, this.clap), rub = span(0.45, 0.4, RUB, rubs) * (1 - clap), study = span(0.45, 0.5, LOOK, this.look), out = walks ? 0 : 1;
    for (const h of this.both) {
      const s = h.side, step = walks ? Math.sin((foot + (s > 0 ? 0.5 : 0)) * Math.PI * 2) * this.run : 0, wob = shake * (0.6 * Math.sin(t * 2.1 + s) + 0.4 * Math.sin(t * 3.7 + 2 * s));
      // after her on foot: elbows bent, one forwards, one back
      let x = s * lerp(Math.min(0.2, wide * 0.6), Math.min(0.31, wide * 0.7), out), y = lerp(0.012 + 0.03 * this.run + 0.045 * step, 0.055 + s * 0.05 * this.lean + 0.006 * wob + 0.055 * this.air + this.dip, out), z = lerp(-0.055 * step, 0.015 * wob, out);
      let yaw = lerp(s * 0.12, -s * (0.42 + 0.25 * this.air), out), pitch = lerp(0.45 + 0.35 * step, 0.2 + 0.25 * this.air, out), roll = lerp(-s * 1.05, s * (0.18 + 0.2 * this.air) - 0.35 * this.lean + 0.05 * wob, out);
      if (rub || clap) { // palms together, fingers up
        const k = Math.max(rub, clap), gap = clap ? 0.021 + 0.05 * Math.abs(Math.sin(this.clap * 13)) : 0.021, slide = rub ? 0.02 * s * Math.sin(t * 15) : 0;
        x = lerp(x, s * gap * small, k); y = lerp(y, 0.075 * small + slide, k); z = lerp(z, 0.02, k); yaw = lerp(yaw, 0, k); pitch = lerp(pitch, 0.85, k); roll = lerp(roll, -s * 1.5, k);
      }
      if (study) { const over = smoothstep(this.look, 1.5, 2.1); x = lerp(x, s * Math.min(0.15, wide * 0.42), study); y = lerp(y, 0.055 * small + 0.004 * wob, study); z = lerp(z, 0, study); yaw = lerp(yaw, s * 0.1, study); pitch = lerp(pitch, 1.15, study); roll = lerp(roll, -s * Math.PI * (1 - over), study); }
      h.at.lerp(_p.set(x, -tall + y * small - low, -DEEP + z), near(20, dt)); h.turn.slerp(facing(yaw, pitch, roll), near(18, dt)); h.root.position.copy(h.at); h.root.quaternion.copy(h.turn); h.root.scale.setScalar(small);
      const open = out > 0.5 || rub > 0.4 || clap > 0.3 || study > 0.4; h.loose.visible = !open; h.flat.visible = open;
    }
  }
}
