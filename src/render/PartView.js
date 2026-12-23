import * as THREE from 'three';
import { Kit } from '../resort/Kit.js';
import { crank, gauge, blade, spring, nozzle, pump, pipe, core } from '../story/machine.js';

const MADE = { crank, gauge, blade, spring, nozzle, pump, pipe, core }, SIZE = 6, NEAR = 3.4;           // times as big as it is, to be seen from up the hill; m she has to come within

/** The lost part of the snow machine lying on this run: turning over the snow under a marker, until she has it. */
export class PartView {
  constructor(scene) {
    this.group = new THREE.Group(); this.group.visible = false; this.made = {}; this.t = 0; this.id = null; scene.add(this.group);
    const mark = this.mark = new THREE.Mesh(new THREE.OctahedronGeometry(0.42), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.6, 0.4) })); mark.scale.y = 1.5; this.group.add(mark);
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.9, 26, 20, 1, true).translate(0, 13, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.85, 0.3), transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); this.group.add(this.beam);
  }
  /** `part`: { id, s } and the point on the snow, or null when there is nothing to find. */
  put(part, at) {
    this.id = part?.id ?? null; this.group.visible = !!part; for (const m of Object.values(this.made)) m.visible = false; if (!part) return;
    const m = this.made[part.id] ??= (() => { const g = new THREE.Group(), o = MADE[part.id](new Kit()); if (part.id === 'crank') o.position.set(0.035, 0, 0.09); g.add(o); g.scale.setScalar(SIZE); this.group.add(g); return g; })(); m.visible = true; this.model = m; this.group.position.copy(at);
  }
  /** Has she got to it? `p`: her middle. */
  caught(p) { if (!this.id) return null; const g = this.group.position; if (Math.hypot(p.x - g.x, p.z - g.z) > NEAR || p.y - g.y > 6) return null; const id = this.id; this.put(null); return id; }
  update(dt) { if (!this.group.visible) return; this.t += dt; const y = 0.18 * Math.sin(this.t * 2.2); this.model.position.y = 1.25 + y; this.model.rotation.set(0.5, this.t * 1.4, 0); this.mark.position.y = 3.3 + y; this.mark.rotation.y = -this.t * 2; }
}
