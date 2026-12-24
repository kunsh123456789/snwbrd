import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { brush, outline, erase } from './painted.js';

/**
 * Wings, for show: they lift nothing. One is drawn lying flat, from where it grows out of her back (0, 0) outward (+x) and up (+y),
 * in metres; the other is the same in a mirror. They hang folded when she stands about, open as she gets going, and beat in the air.
 */
const { smoothstep, lerp } = THREE.MathUtils, D = Math.PI / 180;
const shape = (pts) => { const s = new THREE.Shape(); pts.forEach((p, i) => (i === 0 ? s.moveTo(...p) : p.length === 6 ? s.bezierCurveTo(...p) : p.length === 4 ? s.quadraticCurveTo(...p) : s.lineTo(...p))); return s; };
/** A flat piece, `deep` thick and as far out to the front as to the back, so it looks the same from both sides. `color`: one, or (x, y) => one. */
const piece = (s, color, deep = 0.008, z = 0) => {
  const g = new THREE.ExtrudeGeometry(s, { depth: deep, bevelEnabled: false, curveSegments: 7 }).translate(0, 0, z - deep / 2), p = g.attributes.position, out = new Float32Array(p.count * 3), c = new THREE.Color(); g.deleteAttribute('uv');
  for (let i = 0; i < p.count; i++) { c.set(typeof color === 'function' ? color(p.getX(i), p.getY(i)) : color); out.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(out, 3)); return g;
};
/** Something long from (x, y) towards `a` degrees: `r0` half as wide at the start, `r1` at its widest, `round` how blunt its end is. */
const blade = (x, y, a, long, r0, r1, round = 0.5) => { const c = Math.cos(a * D), s = Math.sin(a * D), at = (u, v) => [x + c * u - s * v, y + s * u + c * v], k = long * (1 - 0.18 * round); return shape([at(0, r0), [...at(long * 0.3, r1), ...at(k, r1), ...at(long, 0)], [...at(k, -r1), ...at(long * 0.3, -r1), ...at(0, -r0)]]); };
const line = (a, b, r0, r1 = r0) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; return shape([[a[0] + nx * r0, a[1] + ny * r0], [b[0] + nx * r1, b[1] + ny * r1], [b[0] - nx * r1, b[1] - ny * r1], [a[0] - nx * r0, a[1] - ny * r0]]); };
const disc = (x, y, r) => { const s = new THREE.Shape(); s.absarc(x, y, r, 0, Math.PI * 2); return s; };
const along = (pts, u) => { const k = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1))), f = u * (pts.length - 1) - k; return [0, 1].map((i) => lerp(pts[k][i], pts[k + 1][i], f)); };
const mix = (a, b, k) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;

/** `beat`: how often they beat, 1/s; `fold`: how wide they still are when folded, and `droop` how far they hang; `glow`: a light of their own. */
export const WINGS = {
  // her first pair: a parcel, a marker and a roll of tape
  cardboard: { beat: 2.6, fold: 0.72, draw() {
    const edge = [[0, 0.06], [0.14, 0.25], [0.34, 0.36], [0.62, 0.37], [0.57, 0.27], [0.66, 0.22], [0.55, 0.14], [0.60, 0.06], [0.47, 0.01], [0.48, -0.09], [0.35, -0.10], [0.33, -0.20], [0.22, -0.17], [0.17, -0.26], [0.08, -0.17], [0, -0.10]], INK = '#4a3020', g = [piece(shape(edge), (x) => (Math.floor(x / 0.03) % 2 ? '#c08f56' : '#b98850'), 0.016)];
    for (const [a, b] of [[[0.10, 0.10], [0.50, 0.26]], [[0.10, 0.04], [0.46, 0.12]], [[0.09, -0.02], [0.37, 0.00]], [[0.08, -0.07], [0.25, -0.10]]]) g.push(piece(line(a, b, 0.006), INK, 0.020));
    for (const [a, b, r] of [[[0.02, 0.13], [0.15, -0.02], 0.028], [[0.26, 0.37], [0.36, 0.20], 0.026], [[0.50, 0.10], [0.62, 0.17], 0.024]]) g.push(piece(line(a, b, r), '#aeb4bd', 0.023));
    const h = (x, y, k) => shape([[x, y - k], [x - 1.5 * k, y, x - k, y + k, x, y + 0.4 * k], [x + k, y + k, x + 1.5 * k, y, x, y - k]]); g.push(piece(h(0.255, 0.235, 0.042), '#d5365a', 0.022)); return g;
  } },
  butterfly: { beat: 2.2, fold: 0.7, droop: 0.12, draw() {
    const fore = (k, x = 0.31, y = 0.24) => shape([[0, 0.0], [0.05, 0.30, 0.34, 0.60, 0.66, 0.55], [0.74, 0.50, 0.62, 0.22, 0.50, 0.08], [0.34, 0.00, 0.16, -0.03, 0, 0]].map((p) => p.map((v, i) => (i % 2 ? y : x) + (v - (i % 2 ? y : x)) * k)));
    const hind = (k, x = 0.24, y = -0.16) => shape([[0, 0.0], [0.18, 0.05, 0.46, 0.06, 0.50, -0.08], [0.54, -0.22, 0.42, -0.30, 0.36, -0.34], [0.37, -0.42, 0.34, -0.52, 0.30, -0.53], [0.27, -0.46, 0.27, -0.38, 0.22, -0.33], [0.10, -0.26, 0.02, -0.12, 0, 0]].map((p) => p.map((v, i) => (i % 2 ? y : x) + (v - (i % 2 ? y : x)) * k)));
    const blue = (x, y) => mix('#7fe0ff', '#1d4fd0', smoothstep(Math.hypot(x, y), 0.08, 0.58)), g = [piece(hind(1), '#15121c', 0.010, -0.004), piece(fore(1), '#15121c', 0.010, 0.004), piece(hind(0.76), blue, 0.016, -0.004), piece(fore(0.80), blue, 0.018, 0.004)];
    for (const [a, b] of [[[0, 0], [0.60, 0.48]], [[0, 0], [0.60, 0.30]], [[0, 0], [0.50, 0.12]], [[0, 0], [0.42, -0.10]], [[0, 0], [0.32, -0.30]], [[0.22, 0.18], [0.40, 0.46]]]) g.push(piece(line(a, b, 0.008, 0.004), '#15121c', 0.024));
    for (const [x, y, r] of [[0.63, 0.49, 0.016], [0.645, 0.42, 0.013], [0.62, 0.34, 0.011], [0.585, 0.26, 0.010], [0.54, 0.52, 0.012], [0.45, 0.485, 0.010], [0.47, -0.10, 0.012], [0.465, -0.18, 0.012], [0.41, -0.26, 0.011]]) g.push(piece(disc(x, y, r), '#f6f2ff', 0.026)); return g;
  } },
  devil: { beat: 1.7, fold: 0.6, draw() {
    const W = [0.22, 0.34], T = [[0.74, 0.34], [0.70, -0.02], [0.47, -0.26], [0.20, -0.32]], g = [piece(shape([[0, 0.04], [0.10, 0.22, ...W], [0.46, 0.44, ...T[0]], [0.58, 0.14, ...T[1]], [0.50, -0.04, ...T[2]], [0.32, -0.12, ...T[3]], [0.12, -0.14, 0, -0.12]]), (x, y) => mix('#c2203a', '#5c0f26', smoothstep(Math.hypot(x - W[0], y - W[1]), 0.1, 0.62)), 0.008)];
    g.push(piece(line([0, 0.0], W, 0.026, 0.020), '#2a1420', 0.036)); for (const t of T) g.push(piece(line(W, t, 0.014, 0.003), '#2a1420', 0.026)); g.push(piece(disc(...W, 0.026), '#2a1420', 0.040), piece(shape([[W[0] - 0.02, W[1] + 0.01], [W[0] - 0.02, W[1] + 0.09, W[0] + 0.035, W[1] + 0.125], [W[0] + 0.005, W[1] + 0.06, W[0] + 0.022, W[1] + 0.008]]), '#efe3cc', 0.026)); return g;
  } },
  fairy: { beat: 5, fold: 0.7, droop: 0.2, glow: '#3a2070', draw() {
    const g = [], tone = (x, y) => mix(mix('#e05ac0', '#5a48d8', smoothstep(Math.hypot(x, y), 0.05, 0.4)), '#22c4b0', smoothstep(Math.hypot(x, y), 0.36, 0.72));
    [[52, 0.74, 0.118, 0.004], [20, 0.66, 0.100, -0.004], [-22, 0.50, 0.084, 0.004], [-56, 0.44, 0.070, -0.004]].forEach(([a, l, r, z]) => { const c = Math.cos(a * D), s = Math.sin(a * D); g.push(piece(blade(0, 0, a, l, 0.012, r, 0.2), '#2a1a52', 0.007, z), piece(blade(c * 0.03, s * 0.03, a, l * 0.90, 0.006, r * 0.80, 0.2), tone, 0.013, z)); for (const v of [-1, 0, 1]) g.push(piece(line([c * 0.05, s * 0.05], [c * l * (v ? 0.62 : 0.84) - s * v * r * 0.42, s * l * (v ? 0.62 : 0.84) + c * v * r * 0.42], 0.0045, 0.002), '#fff6ff', 0.017, z)); }); return g;
  } },
  angel: { beat: 1.5, fold: 0.58, draw() {
    const A = [[0, 0], [0.14, 0.19], [0.30, 0.31], [0.46, 0.32]], g = [], row = (n, u0, u1, a0, a1, l0, l1, r, deep, c, tip) => { for (let i = 0; i < n; i++) { const k = i / (n - 1), [x, y] = along(A, lerp(u0, u1, k)), a = lerp(a0, a1, k), l = lerp(l0, l1, k), s = blade(x, y, a, l, r * 0.6, r, 0.75); g.push(piece(s, (X, Y) => mix(c, tip, smoothstep(Math.hypot(X - x, Y - y) / l, 0.45, 1)), deep, 0.0012 * (i % 3 - 1))); } };
    row(9, 0.04, 0.70, -96, -74, 0.30, 0.46, 0.036, 0.008, '#e9ecf6', '#bcc8e6'); row(8, 0.72, 1, -68, 12, 0.50, 0.38, 0.036, 0.010, '#f1f3fa', '#b4c2e4'); // the long ones: down from her arm, and fanned out from the tip
    row(9, 0.05, 1, -92, -22, 0.20, 0.24, 0.032, 0.018, '#f7f7fb', '#dde3f2'); row(8, 0.06, 1, -88, -30, 0.11, 0.12, 0.028, 0.027, '#ffffff', '#f3f3fa');
    for (let i = 0; i < 3; i++) g.push(piece(line(A[i], A[i + 1], 0.030 - i * 0.002, 0.028 - i * 0.003), '#ffffff', 0.036), piece(disc(...A[i + 1], 0.028 - i * 0.003), '#ffffff', 0.037)); return g;
  } },
};

const _m = new THREE.Matrix4();
/** A pair of them on one model of hers, growing out of her jacket. `at`: where the left one does, in her rest pose; `skin`: any skinned mesh of hers. */
export class Wings {
  constructor(id, skin, at, soft) {
    const { draw, glow } = this.how = WINGS[id]; this.id = id; this.open = 0; this.t = 0; this.puff = 0;
    const geometry = mergeGeometries(draw()), material = this.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, emissive: glow ?? '#000000', emissiveIntensity: glow ? 0.35 : 0 }); material.name = `WINGS${glow ? '_glow' : ''}`; material.onBeforeCompile = soft; brush(material, 'board');
    const bones = skin.skeleton.bones, n = bones.findIndex((b) => b.name === 'chest'), root = this.root = new THREE.Group(); root.name = 'WINGS'; _m.copy(skin.skeleton.boneInverses[n]).multiply(skin.bindMatrix).decompose(root.position, root.quaternion, root.scale); bones[n].add(root);
    this.sides = [1, -1].map((s) => { const g = new THREE.Group(), m = new THREE.Mesh(geometry, material); g.position.set(s * at.x, at.y, at.z); g.rotation.order = 'YZX'; m.name = 'WING'; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); root.add(g); outline(m); return { s, g, m }; });
    this.update(0, {});
  }
  /** `air`: she is off the ground; `speed`, m/s; `show`: held open to be looked at; `calm`: as little as can be. */
  update(dt, { air = false, speed = 0, show = false, calm = false }) {
    const { beat, fold, droop = 0.5 } = this.how, want = show || air ? 1 : 0.92 * smoothstep(speed, 3, 10); this.open += (want - this.open) * (1 - Math.exp(-(air ? 11 : 4.5) * dt)); this.puff += ((air && !calm ? 1 : 0) - this.puff) * (1 - Math.exp(-9 * dt));
    this.t = (this.t + dt * beat * (0.16 + 0.84 * this.puff)) % 1000; const w = Math.sin(this.t * Math.PI * 2), o = this.open, much = lerp(calm ? 0.015 : 0.05, 0.42, this.puff);
    for (const { s, g } of this.sides) { g.rotation.set(0, s * (lerp(0.16, 0.24 + 0.2 * smoothstep(speed, 8, 25) * (1 - this.puff), o) - w * much * 0.9), s * (lerp(-droop, 0.06, o) + w * much * 0.7)); g.scale.set(s * lerp(fold, 1, o), lerp(0.94, 1, o), 1); }
  }
  remove() { for (const { m } of this.sides) erase(m); this.sides[0].m.geometry.dispose(); this.material.dispose(); this.root.removeFromParent(); }
}
