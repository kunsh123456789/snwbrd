import * as THREE from 'three';

/** Optimized for a phone (Scene.setLite): 1 or 0, read by the shaders of the snow and the peaks as well. */
export const LITE = { value: 0 };
const SMALL = 0.0055, OFTEN = 12, JUMP = 12;       // how big something must look to be worth drawing (its radius by how far off it is); pictures between two looks round; m at once that make it look again
const MANY = 6000, ROUND = 26, TURN = Math.cos(0.09), SPARE = 0.2; // triangles from which a lot of the same is gone through one by one; m round her within which each of it stays, for its shadow; how far she turns, and how wide past the picture, rad
const HEAVY = 20000;                               // triangles of many small things that may still throw shadows
const _p = new THREE.Vector3(), _m = new THREE.Matrix4(), _s = new THREE.Vector3(), _d = new THREE.Vector3();

/** The grid lines `keep` leaves in, of a mesh that is `list.length` lines each way. Always the first and the last. */
export const thinned = (list, keep) => list.map((_, i) => i).filter((i) => i === 0 || i === list.length - 1 || keep(list[i], i));
/** The triangles of a grid of `cols` by however many rows, through these lines of it only. */
export function gridIndex(xs, zs, cols) {
  const out = []; for (let j = 1; j < zs.length; j++) for (let i = 1; i < xs.length; i++) { const d = zs[j] * cols + xs[i], c = zs[j] * cols + xs[i - 1], b = zs[j - 1] * cols + xs[i], a = zs[j - 1] * cols + xs[i - 1]; out.push(a, c, b, b, c, d); } return out;
}

/** In the place of a lot of the same thing: only those of it that can be seen from here. The thing itself is left as it is, with all its numbers. */
class Some {
  constructor(o, k, group) {
    this.of = o; this.k = k; const m = this.mesh = new THREE.InstancedMesh(o.geometry, o.material, o.instanceMatrix.count); m.frustumCulled = false; m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false; m.customDepthMaterial = o.customDepthMaterial; m.renderOrder = o.renderOrder; m.receiveShadow = o.receiveShadow;
    if (o.instanceColor) m.instanceColor = o.instanceColor.clone(); group.add(m); o.layers.disable(0); this.version = -1;
  }
  get shown() { for (let p = this.of; p; p = p.parent) if (!p.visible) return false; return true; }
  pick(at, way, wide) {
    const { of: o, mesh: m, k } = this; this.version = o.instanceMatrix.version; m.material = o.material; m.castShadow = o.castShadow; m.matrixWorld.copy(o.matrixWorld); m.matrix.copy(o.matrixWorld); const by = o.matrixWorld.getMaxScaleOnAxis(); let n = 0;
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, _m); _d.copy(o.geometry.boundingSphere.center).applyMatrix4(_m).applyMatrix4(o.matrixWorld).sub(at); const d = _d.length(), r = o.geometry.boundingSphere.radius * _m.getMaxScaleOnAxis() * by;
      if (!r || (d > ROUND + r && (r < SMALL * d || _d.dot(way) < wide * d - r))) continue;
      m.setMatrixAt(n, _m); if (o.instanceColor) for (let c = 0; c < 3; c++) m.instanceColor.array[n * 3 + c] = o.instanceColor.array[i * 3 + c]; n++;
    }
    m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
  end() { this.of.layers.enable(0); this.mesh.removeFromParent(); this.mesh.dispose(); }
}

/** Leaves out what is too small to be seen from here. It uses layers, so that nobody's `visible` is touched. */
export class Thin {
  constructor() { this.hidden = new Set(); this.quiet = new Set(); this.known = new WeakMap(); this.some = new Map(); this.group = new THREE.Group(); this.way = new THREE.Vector3(); this.n = 0; this.at = new THREE.Vector3(1e9, 0, 0); }
  /** Of one thing: how big, and round where. Null for what comes and goes, or has no fixed shape. */
  size(o) {
    let k = this.known.get(o); if (!k) { k = { version: -1, times: 0 }; this.known.set(o, k); }
    if (k.times > 4) return null;
    if (o.isInstancedMesh) {
      if (k.version !== o.instanceMatrix.version || k.count !== o.count) {
        k.version = o.instanceMatrix.version; k.count = o.count; if (++k.times > 4) return null;
        o.geometry.boundingSphere ?? o.geometry.computeBoundingSphere(); o.computeBoundingSphere(); let most = 0; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, _m); most = Math.max(most, _m.getMaxScaleOnAxis()); }
        k.one = o.geometry.boundingSphere.radius * most; k.mid = o.boundingSphere.center.clone(); k.wide = Math.max(0, o.boundingSphere.radius);
      }
    } else if (!k.mid) { if (!o.frustumCulled) { k.times = 9; return null; } const b = o.geometry.boundingSphere ?? (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere); k.one = b.radius; k.mid = b.center; k.wide = 0; }
    return Number.isFinite(k.one) ? k : null;
  }
  update(scene, camera) {
    camera.getWorldPosition(_p); camera.getWorldDirection(_s); const round = !(this.n++ % OFTEN) || this.at.distanceTo(_p) >= JUMP, turned = _s.dot(this.way) < TURN;
    if (this.group.parent !== scene) scene.add(this.group);
    if (round || turned) { this.way.copy(_s); this.wide = Math.cos(Math.min(3, Math.atan(Math.tan(camera.fov * Math.PI / 360) * Math.hypot(1, camera.aspect)) + SPARE)); }
    for (const [o, s] of this.some) {
      const yes = s.mesh.visible = s.shown; if (!yes) continue; const news = s.version !== o.instanceMatrix.version || s.count !== o.count; s.count = o.count;
      if (news && ++s.k.moved > 90) { s.end(); this.some.delete(o); s.k.times = 9; } else if (news || round || turned) s.pick(_p, this.way, this.wide);
    }
    if (!round) return; this.at.copy(_p);
    scene.traverseVisible((o) => {
      if (!o.isMesh || o.parent === this.group || this.some.has(o)) return; const k = this.size(o); if (!k) { if (this.hidden.has(o)) this.show(o); return; }
      const far = _s.copy(k.mid).applyMatrix4(o.matrixWorld).distanceTo(this.at), scale = o.matrixWorld.getMaxScaleOnAxis(), tiny = k.one * scale < SMALL * Math.max(0, far - k.wide * scale) * (this.hidden.has(o) ? 1.15 : 1);
      if (tiny !== this.hidden.has(o)) { if (tiny) { this.hidden.add(o); o.layers.disable(0); } else this.show(o); }
      if (o.isInstancedMesh && o.castShadow && k.one < 2.2 && o.count >= 12 && o.count * (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 > HEAVY) { this.quiet.add(o); o.castShadow = false; }
      if (o.isInstancedMesh && !tiny && o.count > 7 && !k.moved && o.count * (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 > MANY && !Object.values(o.geometry.attributes).some((a) => a.isInstancedBufferAttribute)) { k.moved = 0; const s = new Some(o, k, this.group); s.count = o.count; this.some.set(o, s); s.pick(this.at, this.way, this.wide); }
    });
  }
  show(o) { this.hidden.delete(o); o.layers.enable(0); }
  /** All of it again. */
  clear() { for (const s of this.some.values()) s.end(); this.some.clear(); this.group.removeFromParent(); for (const o of [...this.hidden]) this.show(o); for (const o of this.quiet) o.castShadow = true; this.quiet.clear(); this.at.set(1e9, 0, 0); this.n = 0; }
}
