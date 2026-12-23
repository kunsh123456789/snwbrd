import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Kit as Plain } from '../lab/Kit.js';
import { KIND, kindOf, skin } from './skins.js';
export { aside, picture, rnd } from '../lab/Kit.js';

let seed = 91; const own = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // its own dice, so that nothing else in the village moves
const bump = (x, z) => 0.5 * Math.sin(x * 1.7 + 1.3 * Math.sin(z * 0.9)) + 0.3 * Math.sin(z * 2.3 + x * 0.7) + 0.2 * Math.sin(x * 4.1 - z * 3.3);

/** Snow lying on something `w` by `d`: a box in plan, but thick and soft, rounded over at its edges and never quite level. */
export function drift(w, h, d) {
  const r = Math.min(h * 0.9, w * 0.42, d * 0.42), a0 = own() * 40, b0 = own() * 40;
  const rows = (l) => { const n = Math.min(14, Math.max(1, Math.round((l - 2 * r) / 0.8))), out = [[-l / 2 + 0.12 * r, 0], [-l / 2, 0.38], [-l / 2 + 0.22 * r, 0.8]]; for (let i = 0; i <= n; i++) out.push([-l / 2 + r + (l - 2 * r) * i / n, 1]); return [...out, [l / 2 - 0.22 * r, 0.8], [l / 2, 0.38], [l / 2 - 0.12 * r, 0]]; };
  const X = rows(w), Z = rows(d), pos = [], index = [], lift = Math.min(0.11, h * 0.24), wander = Math.min(0.07, h * 0.16);
  for (const [z, q] of Z) for (const [x, p] of X) { const m = bump(x + a0, z + b0), k = Math.min(p, q); pos.push(x + (p < 1 ? Math.sign(x) * wander * bump(z * 1.6 + a0, 3) : 0), -h / 2 + h * k * (0.35 + 0.65 * Math.max(p, q)) + lift * m * k, z + (q < 1 ? Math.sign(z) * wander * bump(5, x * 1.6 + b0) : 0)); }
  const n = X.length; for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  { const m = pos.length / 3, last = Z.length - 1; for (const [i, j] of [[0, 0], [n - 1, 0], [0, last], [n - 1, last]]) pos.push(...pos.slice((j * n + i) * 3, (j * n + i) * 3 + 3)); index.push(m, m + 1, m + 2, m + 1, m + 3, m + 2); } // and underneath
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(index); g.computeVertexNormals(); g.type = 'Drift'; return g;
}

/**
 * The lab's Kit, for the village: every shape also knows what it is made of (`skins.js`, by its colour, or `skin` where that does not tell)
 * and how it lies along its own grain, in metres. Snow comes as soft drifts; `soft` rounds the edges of a box, by so many metres.
 */
export class Kit extends Plain {
  box(size, color, o = {}) {
    const kind = o.skin ?? kindOf(color, o.mat);
    if (kind === 'snow') return this.add(drift(...size), color, { ...o, skin: kind, vary: 0 });
    if (o.soft) return this.add(new RoundedBoxGeometry(...size, 2, Math.min(o.soft, ...size.map((s) => s * 0.45))), color, { ...o, box: size, vary: 0 });
    return super.box(size, color, o);
  }
  ball(r, color, o = {}) { return super.ball(r, color, r > 0.2 && (o.skin ?? kindOf(color, o.mat)) === 'snow' ? { ...o, detail: 6 } : o); }
  add(geo, color, o = {}) {
    const mat = o.mat ?? 'matte', name = o.skin ?? kindOf(color, mat), list = mat === 'metal' ? 'matte' : mat;
    super.add(geo, color, { ...o, mat: list, vary: name === 'window' || name === 'glass' ? 0 : name === 'snow' ? 0.01 : o.vary });
    const g = this.lists[list].at(-1), src = geo.index ? geo.toNonIndexed() : geo, P = src.attributes.position, N = src.attributes.normal, n = P.count, [sx, sy, sz] = o.scale ?? [1, 1, 1];
    const run = new Float32Array(n * 4), span = new Float32Array(n * 2), mine = own(), p = geo.parameters ?? {}, dims = o.box ?? (geo.type === 'BoxGeometry' ? [p.width, p.height, p.depth] : null), S = [sx, sy, sz], half = dims?.map((v, i) => v * S[i] / 2);
    let kind = KIND[name === 'window' && !half ? 'lamp' : name];
    const long = half ? half.indexOf(Math.max(...half)) : 1, thin = half && half.every((v, i) => i === long || v < 0.24);
    if (geo.type === 'ShapeGeometry') geo.computeBoundingBox();
    for (let i = 0; i < n; i++) {
      const x = P.getX(i) * sx, y = P.getY(i) * sy, z = P.getZ(i) * sz, nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), nz = Math.abs(N.getZ(i)); let u, v, a = 99, b = 99, k = kind;
      if (half) {
        const at = [x, y, z], out = nx > ny && nx > nz ? 0 : ny > nz ? 1 : 2, [e, f] = [0, 1, 2].filter((j) => j !== out);
        if (name === 'window' || name === 'glass') { const h = out === 0 ? 2 : 0; [u, v, a, b] = out === 1 ? [x, z, 0.01, 0.01] : [at[h], y, half[h], half[1]]; if (name === 'window') k = Math.max(half[0], half[2]) < 0.24 || half[1] < 0.3 ? KIND.lamp : a < 0.24 || b < 0.3 ? KIND.rim : k; }
        else { const [r, c] = half[e] >= half[f] ? [e, f] : [f, e]; [u, v, a, b] = [at[r], at[c], half[r], half[c]]; if (out === long && thin && k === KIND.wood) k = KIND.end; }
        if (o.soft) a = b = 99;
      } else if (geo.type === 'ShapeGeometry') { const bb = geo.boundingBox; u = x - (bb.min.x + bb.max.x) / 2; v = y - (bb.min.y + bb.max.y) / 2; a = (bb.max.x - bb.min.x) / 2; b = (bb.max.y - bb.min.y) / 2; }
      else if (ny > 0.95 && geo.type === 'CylinderGeometry') { u = x; v = z; if (k === KIND.bark) { k = KIND.end; a = b = 0.24; } }
      else { u = y; v = Math.atan2(z, x) * Math.hypot(p.radiusTop ?? p.radius ?? 0.3, 0) * sx; }
      run.set([u, v, mine, k], i * 4); span.set([a, b], i * 2);
    }
    g.setAttribute('run', new THREE.BufferAttribute(run, 4)); g.setAttribute('span', new THREE.BufferAttribute(span, 2));
    return this;
  }
  /** A little clipped fir: tiers of drooping twigs, from `y` up. `white`: with snow on them. */
  shrub(x, y, z, r, h, color, { tiers = 5, white = false } = {}) {
    for (let i = 0; i < tiers; i++) {
      const t = i / tiers, rad = r * (1 - 0.82 * t), tall = (h / tiers) * 1.7, make = (rr, hh, off) => { const g = new THREE.ConeGeometry(rr, hh, 22, 1, true), p = g.attributes.position; for (let j = 0; j < p.count; j++) if (p.getY(j) < 0) { const q = (j * 7 + i * 3) % 22 / 22, s = (j % 22) % 2 ? 0.62 + 0.12 * q : 0.94 + 0.16 * q; p.setXYZ(j, p.getX(j) * s, p.getY(j) - (s - 0.6) * 0.35 * hh, p.getZ(j) * s); } g.computeVertexNormals(); g.translate(0, off, 0); return g; };
      this.add(make(rad, tall, 0), color, { at: [x, y + tall / 2 + (h - tall) * t, z], rot: [0, i * 1.3 + x, 0], vary: 0.12 });
      if (white) this.add(make(rad * 0.8, tall * 0.72, tall * 0.2), '#eef2f6', { at: [x, y + tall / 2 + (h - tall) * t, z], rot: [0, i * 1.3 + x + 0.14, 0] });
    }
    return this;
  }
  build(o) { const g = super.build(o); for (const m of g.children) m.material = skin(m.material); return g; }
}
