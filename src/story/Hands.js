import * as THREE from 'three';
import { brush, outline } from '../wardrobe/painted.js';

const SKIN = '#c98d66', NAIL = '#dba888', SLEEVE = '#36424d', CUFF = '#29333c', PLASTER = '#efe0b8';
const _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), BACK = new THREE.Vector3(0, 0, 1);

/** How the fingers are: `curl` at each of the three joints, `spread` between them, and the thumb: [in towards the palm, out to the side, curl]. */
export const GRIPS = {
  flat: { curl: [0.055, 0.02, 0.01], spread: 0.13, thumb: [0.05, 0.95, 0.1] },
  hold: { curl: [0.36, 0.36, 0.3], spread: 0.03, thumb: [0.02, 0.35, 0.15] },
  loose: { curl: [0.25, 0.4, 0.3], spread: 0.04, thumb: [0.25, 0.6, 0.3] },
};
const FINGERS = [[-0.033, -0.093, 0.071, 0.0122], [-0.0112, -0.098, 0.08, 0.0127], [0.0112, -0.095, 0.075, 0.0122], [0.032, -0.085, 0.059, 0.0108]]; // across the palm, along it, how long, how thick: index to little, for the right

/** One of his hands and the sleeve it comes out of. Palm down, fingers along -z, thumb to the left; the left one is the same in a mirror. */
class Hand {
  constructor(side, made) {
    this.side = side; this.group = new THREE.Group(); this.palm = new THREE.Group(); this.palm.scale.x = side; this.joints = []; this.grip = structuredClone(GRIPS.loose);
    const mesh = (g, material, parent, name = 'HAND') => { const m = new THREE.Mesh(g, material); m.name = name; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parent.add(m); outline(m); return m; };
    const bar = (r0, r1, l) => { // from its root forwards: round at both ends, so that the next one sits in it like a joint
      const g = new THREE.CapsuleGeometry(r0, l, 5, 12).rotateX(-Math.PI / 2).translate(0, 0, -l / 2), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const k = 1 + (r1 / r0 - 1) * THREE.MathUtils.clamp(-p.getZ(i) / l, 0, 1); p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) * k * 0.94); if (p.getZ(i) < -l) p.setZ(i, -l + (p.getZ(i) + l) * k); }
      g.computeVertexNormals(); return g;
    };
    const back = new THREE.SphereGeometry(1, 14, 10), p = back.attributes.position; // the palm: a ball pressed into a slab, narrower at the wrist
    for (let i = 0; i < p.count; i++) { const s = (v, k) => Math.sign(v) * Math.abs(v) ** k, x = s(p.getX(i), 0.6), y = s(p.getY(i), 0.7), z = s(p.getZ(i), 0.6); p.setXYZ(i, x * (0.036 - 0.0085 * z), y * 0.017 + 0.002 * (1 - x * x), z * 0.05 - 0.05); }
    back.computeVertexNormals(); this.back = mesh(back, made.skin, this.palm);
    this.print = new THREE.Group(); for (const [w, z] of [[0.03, -0.018], [0.046, -0.036], [0.05, -0.054], [0.046, -0.072], [0.03, -0.088]]) { const m = new THREE.Mesh(made.bar, made.sore); m.scale.set(w, 0.004, 0.0085); m.position.set(0, 0.0165, z); m.rotation.y = 0.1; this.print.add(m); } this.print.visible = false; this.back.add(this.print); // the sole of a boot
    const digit = (x, z, long, thick, thumb) => {
      const root = new THREE.Group(); root.position.set(x, 0.002, z); root.rotation.order = 'YXZ'; this.palm.add(root); let at = root; const joints = [root], lengths = thumb ? [0.45, 0.32, 0.23] : [0.44, 0.31, 0.25];
      lengths.forEach((u, i) => {
        const l = long * u, r = thick * (1 - 0.09 * i); mesh(bar(r, r * 0.91, i === 2 ? l - r * 0.9 : l), made.skin, at);
        if (i === 2) { const n = new THREE.Mesh(made.nail, made.pale); n.scale.set(r * 0.62, r * 0.22, r * 0.85); n.position.set(0, r * 0.78, -l + r * 0.75); n.rotation.x = -0.16; at.add(n); }
        if (i === 1 && !thumb && x < -0.02 && side < 0) { const q = new THREE.Mesh(made.band, made.plaster); q.scale.set(r * 1.12, l * 0.62, r * 1.06); q.rotation.x = Math.PI / 2; q.position.z = -l * 0.5; at.add(q); } // cut himself on something of hers
        if (i < 2) { const next = new THREE.Group(); next.position.z = -l; at.add(next); joints.push(next); at = next; }
      });
      return joints;
    };
    for (const f of FINGERS) this.joints.push(digit(...f)); this.thumb = digit(-0.03, -0.03, 0.07, 0.0145, true);
    this.group.add(this.palm);
    // the sleeve has its own way: from the wrist to wherever his elbow is
    this.arm = new THREE.Group(); this.sleeve = mesh(new THREE.CylinderGeometry(0.047, 0.037, 0.62, 16, 4).translate(0, 0.35, 0).rotateX(Math.PI / 2), made.sleeve, this.arm, 'SLEEVE'); mesh(new THREE.CylinderGeometry(0.038, 0.0365, 0.04, 14).translate(0, 0.026, 0).rotateX(Math.PI / 2), made.cuff, this.arm, 'SLEEVE'); mesh(new THREE.CylinderGeometry(0.024, 0.0265, 0.05, 10).rotateX(Math.PI / 2), made.skin, this.arm);
    this.pose(GRIPS.loose);
  }
  pose(g, k = 1) {
    const mix = (a, b) => a + (b - a) * k, n = this.grip; n.curl = n.curl.map((v, i) => mix(v, g.curl[i])); n.thumb = n.thumb.map((v, i) => mix(v, g.thumb[i])); n.spread = mix(n.spread, g.spread);
    this.joints.forEach((j, i) => { j.forEach((b, q) => { b.rotation.x = -n.curl[q] * (1 + 0.06 * i); }); j[0].rotation.y = (1.4 - i) * n.spread; });
    this.thumb[0].rotation.set(-n.thumb[0], n.thumb[1], 0.35); this.thumb[1].rotation.x = -n.thumb[2] * 0.7; this.thumb[2].rotation.x = -n.thumb[2];
  }
  /** Trodden flat, 0 to 1: the palm, then each finger, then the thumb. */
  flat(f) { [this.back, ...this.joints.map((j) => j[0]), this.thumb[0]].forEach((o, i) => { const k = f[i]; o.scale.set(1 + 0.24 * k, 1 - 0.74 * k, 1 + 0.12 * k); if (o.ink) o.ink.scale.copy(o.scale); }); }
  /** Wrist at `at`, turned by `q`, and the elbow over there, all in the room. */
  put(at, q, elbow, reach = false) {
    this.palm.position.copy(at); this.palm.quaternion.copy(q); this.arm.position.copy(at).addScaledVector(_a.copy(BACK).applyQuaternion(q), 0.004);
    this.arm.quaternion.setFromUnitVectors(BACK, _b.subVectors(elbow, at).normalize()); this.arm.scale.z = 1; const l = reach ? Math.max(1, (elbow.distanceTo(at) - 0.04) / 0.62) : 1; this.sleeve.scale.z = l; if (this.sleeve.ink) this.sleeve.ink.scale.z = l;
  }
}

/** His two hands, the only part of him anybody sees. */
export class Hands {
  constructor() {
    const mat = (color, rough = 0.85) => new THREE.MeshStandardMaterial({ color, roughness: rough });
    const made = { skin: brush(mat(SKIN, 0.7), 'skin'), sleeve: brush(mat(SLEEVE), 'cloth'), cuff: brush(mat(CUFF), 'cloth'), sore: mat('#a5523f', 0.7), bar: new THREE.BoxGeometry(1, 1, 1), pale: mat(NAIL, 0.5), plaster: mat(PLASTER), nail: new THREE.SphereGeometry(1, 8, 6), band: new THREE.CylinderGeometry(1, 1, 1, 12) };
    this.group = new THREE.Group(); this.left = new Hand(-1, made); this.right = new Hand(1, made); this.both = [this.left, this.right]; this.group.add(this.left.group, this.right.group, this.left.arm, this.right.arm); this.group.visible = false;
  }
}
export const facing = (yaw, pitch = 0, roll = 0) => new THREE.Quaternion().setFromAxisAngle(UP, yaw).multiply(_q.setFromEuler(new THREE.Euler(pitch, 0, roll, 'YXZ')));
