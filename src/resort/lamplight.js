import * as THREE from 'three';
import { LAMPS, LAMPS_AT } from '../render/air.js';

/**
 * The light that lamps and lit windows throw on whatever is near them, gathered once into a picture of the village from above: so there may be
 * any number of them, and each costs nothing. It is found from the shining things themselves, wherever they have been put.
 */
const W = 260, L = 560, STEP = 0.5, CELL = 1, REACH = 15; // m
export function lamplight(group, [x0, z0] = [0, 60]) {
  group.updateMatrixWorld(true);
  const cells = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), home = group.position;
  group.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.material?.userData?.skin !== 'shine') return;
    const p = o.geometry.attributes.position, run = o.geometry.attributes.run, at = o.geometry.index, m = at ? at.count : p.count;
    for (let i = 0; i < m; i += 3) {
      const [q, r, s] = [0, 1, 2].map((k) => (at ? at.getX(i + k) : i + k)), kind = run ? Math.round(run.getW(q)) : 22; if (kind === 23) continue; // a dark rim
      a.fromBufferAttribute(p, q).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(p, r).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(p, s).applyMatrix4(o.matrixWorld);
      n.subVectors(b, a).cross(c.clone().sub(a)).multiplyScalar(0.5); const size = n.length() * (kind === 22 ? 3.2 : 0.75); if (!(size > 0)) continue;
      const x = (a.x + b.x + c.x) / 3 - home.x, y = (a.y + b.y + c.y) / 3 - home.y, z = (a.z + b.z + c.z) / 3 - home.z, key = `${Math.floor(x / CELL)},${Math.floor(z / CELL)},${Math.floor(y / 3)}`;
      let e = cells.get(key); if (!e) cells.set(key, e = [0, 0, 0, 0, 0, 0]);
      e[0] += size; e[1] += x * size; e[2] += y * size; e[3] += z * size; e[4] += n.x * (kind === 22 ? 0 : 1); e[5] += n.z * (kind === 22 ? 0 : 1);
    }
  });
  const w = Math.round(W / STEP), h = Math.round(L / STEP), sum = new Float32Array(w * h * 4), near = Math.ceil(REACH / STEP);
  for (const [size, sx, sy, sz, nx, nz] of cells.values()) {
    const x = sx / size, y = sy / size, z = sz / size, flat = Math.hypot(nx, nz), one = flat > 0.25 * size, i0 = Math.round((x - x0 + W / 2) / STEP), j0 = Math.round((z - z0 + L / 2) / STEP), up = 3; // as if from a lamp post, whatever it hangs on
    for (let j = Math.max(0, j0 - near); j <= Math.min(h - 1, j0 + near); j++) for (let i = Math.max(0, i0 - near); i <= Math.min(w - 1, i0 + near); i++) {
      const dx = x - ((i + 0.5) * STEP - W / 2 + x0), dz = z - ((j + 0.5) * STEP - L / 2 + z0), d2 = dx * dx + dz * dz, far = Math.sqrt(d2); if (far > REACH) continue;
      let v = size / (d2 + up * up) * (1 - far / REACH) ** 2; if (one) v *= Math.max(0, -(dx * nx + dz * nz) / (flat * Math.sqrt(d2 + up * up))) * 2.2; // a window shines the way it looks
      const k = (j * w + i) * 4, l = Math.sqrt(d2 + up * up); sum[k] += v; sum[k + 1] += v * dx / l; sum[k + 2] += v * dz / l; sum[k + 3] += v * y;
    }
  }
  const data = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) { const v = sum[i * 4], to = v > 1e-5 ? 127 / v : 0; data[i * 4] = 128 + sum[i * 4 + 1] * to; data[i * 4 + 1] = 128 + sum[i * 4 + 2] * to; data[i * 4 + 2] = 255 * Math.sqrt(v / (0.45 + v)); data[i * 4 + 3] = v > 1e-5 ? 2 * (sum[i * 4 + 3] / v + 64) : 128; }
  const t = LAMPS.value; t.dispose(); t.image = { data, width: w, height: h }; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  LAMPS_AT.value.set([home.x + x0, home.y, home.z + z0, 0, W, L, 0, 0]);
  return cells.size;
}
