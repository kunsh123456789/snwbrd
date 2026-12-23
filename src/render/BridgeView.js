import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const THICK = 0.55, _q = new THREE.Quaternion(), _v = new THREE.Vector3();
const wobble = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x) - 0.5; };

/** Draws the ice bridge of sim/Bridge.js: slabs with ragged sides and icicles under them, that shudder, drop and turn over as they go. */
export class BridgeView {
  constructor(scene, bridge) {
    Object.assign(this, { bridge, slabs: [] }); this.group = new THREE.Group(); scene.add(this.group);
    this.ice = new THREE.MeshPhysicalMaterial({ color: 0xffffff, emissive: 0x1c4a68, emissiveIntensity: 0.12, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.25, flatShading: true, vertexColors: true });
    this.rebuild();
  }
  /** `slope`: the hill's. */
  rebuild(slope = this.slope) {
    this.slope = slope; for (const m of this.slabs) { m.geometry.dispose(); m.removeFromParent(); } this.slabs = []; const g = this.bridge.terrain.gorge; if (!g || !slope) return;
    this.bridge.slabs.forEach((b, i) => {
      const long = b.to - b.from, half = g.half, s = new THREE.Shape(), N = 5, turn = Math.atan2(this.bridge.terrain.lane(g.lane, b.to) - this.bridge.terrain.lane(g.lane, b.from), long);
      const edge = (side, k) => side * (half + 0.12 + 0.35 * wobble(i, k + side * 9)), joint = (j, k) => 0.16 * wobble(j + 40, k); // the crack between two slabs is the same line for both
      for (let k = 0; k <= N; k++) s[k ? 'lineTo' : 'moveTo'](edge(-1, k), -long / 2 + (k / N) * long); for (let k = 1; k < 6; k++) s.lineTo(-half + (k / 6) * 2 * half, long / 2 - 0.03 + joint(i + 1, k));
      for (let k = N; k >= 0; k--) s.lineTo(edge(1, k), -long / 2 + (k / N) * long); for (let k = 5; k > 0; k--) s.lineTo(-half + (k / 6) * 2 * half, -long / 2 + 0.03 + joint(i, k));
      const slab = new THREE.ExtrudeGeometry(s, { depth: THICK, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1 }).rotateX(Math.PI / 2), parts = [slab];
      for (let k = 0; k < 9; k++) { const h = 0.5 + 1.3 * Math.abs(wobble(i, k + 60)); parts.push(new THREE.ConeGeometry(0.07 + 0.05 * h, h, 6).rotateX(Math.PI).toNonIndexed().translate((half - 0.1) * (k % 2 ? 1 : -1) * (0.7 + 0.6 * Math.abs(wobble(i, k + 20))), -THICK - h / 2, (wobble(i, k + 80)) * long * 0.9)); }
      const geo = mergeGeometries(parts.map((p) => { p.deleteAttribute('uv'); return p; })), c = new Float32Array(geo.attributes.position.count * 3), P = geo.attributes.position;
      for (let k = 0; k < P.count; k++) { // frosted and trodden on top, blue where it has broken, darker below; every slab a little different
        const y = P.getY(k), f = Math.floor(k / 3), own = 0.1 * wobble(i, 5), n = 0.14 * wobble(f, i); if (y > 0.02) c.set([0.6 + own + n, 0.76 + own + n, 0.84 + own + 0.6 * n], k * 3); else if (y > -0.09) c.set([0.86, 0.94, 0.98], k * 3); else { const d = Math.max(0.25, 1 + y * 0.8); c.set([0.2 * d, 0.5 * d + 0.3 * n, 0.68 * d + 0.3 * n], k * 3); }
      }
      geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, this.ice); m.castShadow = m.receiveShadow = true; m.userData = { b, turn, v: 0, r: new THREE.Vector3(), spin: [wobble(i, 1) * 1.4, wobble(i, 2) * 0.4, wobble(i, 3) * 1.8] }; this.group.add(m); this.slabs.push(m); this.place(m);
    });
  }
  place(m) { const { b, turn } = m.userData, g = this.bridge.terrain.gorge, mid = (b.from + b.to) / 2; this.slope.surfacePoint(this.bridge.terrain.lane(g.lane, mid), mid, m.position).addScaledVector(this.slope.normal, g.level - 0.03); m.quaternion.copy(this.slope.rotation).multiply(_q.setFromAxisAngle(_v.set(0, 1, 0), turn)); m.userData.home = m.position.y; m.userData.v = 0; m.visible = true; }
  reset() { for (const m of this.slabs) this.place(m); }
  update(dt) {
    for (const m of this.slabs) {
      const u = m.userData, { b } = u; if (b.t === null || !m.visible) continue;
      if (!b.gone) { m.position.y = u.home - 0.1 * b.t + 0.03 * Math.sin(b.t * 90 + b.i); continue; }
      u.v -= 9.8 * dt; m.position.y += u.v * dt; m.rotateX(u.spin[0] * dt); m.rotateZ(u.spin[2] * dt); m.rotateY(u.spin[1] * dt); if (m.position.y < u.home - 9) m.visible = false;
    }
  }
}
