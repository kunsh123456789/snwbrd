import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { BONES, body } from '../run/Tape.js';

const PALE = new THREE.Color('#1f9bff'), MOST = 0.78; // what she is seen through, and how much of her there is at most
const NEAR = [1.8, 5];                              // m from the rider between which it comes in: never on top of her
const { smoothstep } = THREE.MathUtils;
const bonesOf = (root) => { const all = {}; root.traverse((o) => { if (o.isBone) all[o.name] = o; }); return BONES.map((n) => all[n]); };

/** Her fastest ride, gone down again beside her: see-through, touching nothing, throwing no shadow. */
export class GhostView {
  constructor(scene, riderView) { this.of = riderView; this.group = new THREE.Group(); this.group.visible = false; this.group.renderOrder = 5; scene.add(this.group); this.mats = []; this.body = body(); this.seen = 0; this.key = null; }

  /** How the rider holds herself now, for the tape. */
  capture() {
    const f = this.of.frame, b = this.body; if (!this.of.model) return null; if (this.model !== this.of.model) { this.model = this.of.model; this.bones = bonesOf(f); }
    if (this.bones.some((x) => !x)) return null;                                                            // the earlier model has other bones
    b.at.copy(f.position); b.turn.copy(f.quaternion); b.hips.copy(this.bones[0].position); this.bones.forEach((x, i) => b.bones[i].copy(x.quaternion)); return b;
  }
  /** Made after the rider as she is dressed now. `key`: what she wears; the same again changes nothing. */
  dress(key) {
    if (!this.of.model || (this.key === key && this.made === this.of.model)) return; this.key = key; this.made = this.of.model;
    this.group.clear(); for (const m of this.mats) m.dispose(); this.mats = []; const f = this.frame = SkeletonUtils.clone(this.of.frame), all = []; f.traverse((o) => { if (o.isMesh || o.isLine) all.push(o); });
    for (const o of all) {
      if (/^(INK|LOOSE)/.test(o.name) || !o.visible) { o.removeFromParent(); continue; }
      const was = [o.material].flat()[0], how = { side: was.side, map: was.map ?? null, alphaTest: was.alphaTest, vertexColors: !!was.vertexColors };
      const m = new THREE.MeshBasicMaterial({ ...how, color: (was.color?.clone() ?? new THREE.Color(1, 1, 1)).lerp(PALE, 0.5), transparent: true, depthWrite: false });
      m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight = mix(vec3(${PALE.r.toFixed(3)}, ${PALE.g.toFixed(3)}, ${PALE.b.toFixed(3)}), outgoingLight, 0.3) * 1.1;\n#include <opaque_fragment>`); };
      const solid = new THREE.MeshBasicMaterial({ ...how, vertexColors: false, colorWrite: false, transparent: true }); this.mats.push(m, solid); // first only how near she is, so that nothing of her shows through her
      const under = o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, solid) : new THREE.Mesh(o.geometry, solid); if (o.isSkinnedMesh) under.bind(o.skeleton, o.bindMatrix); under.position.copy(o.position); under.quaternion.copy(o.quaternion); under.scale.copy(o.scale);
      o.material = m; for (const x of [o, under]) { x.castShadow = x.receiveShadow = false; x.frustumCulled = false; } under.renderOrder = 5; o.renderOrder = 6; o.parent.add(under);
    }
    this.hers = bonesOf(f); this.group.add(f);
  }
  /** Where the ghost of `tape` is `t` s into the run. `near`: where the rider is. `on`: whether there is one to show. */
  update(dt, tape, t, near, on) {
    const g = this.group, go = !!(on && tape && this.frame && this.hers.every(Boolean)); if (!go) { g.visible = false; this.seen = 0; return; }
    tape.at(t, g.position, g.quaternion); tape.pose(t, this.body); const b = this.body;
    this.frame.position.copy(b.at); this.frame.quaternion.copy(b.turn); this.hers[0].position.copy(b.hips); this.hers.forEach((x, i) => x.quaternion.copy(b.bones[i]));
    const want = MOST * smoothstep(g.position.distanceTo(near), ...NEAR) * (t > tape.time ? Math.max(0, 1 - (t - tape.time) / 0.6) : 1);
    this.seen += (want - this.seen) * (1 - Math.exp(-8 * dt)); g.visible = this.seen > 0.01; for (let i = 0; i < this.mats.length; i += 2) this.mats[i].opacity = this.seen;
  }
}
