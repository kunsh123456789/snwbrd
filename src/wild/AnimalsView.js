import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit, aside } from '../lab/Kit.js';

const { sin, cos, max, min, PI } = Math;
const WHITE = '#f3efe9', CREAM = '#e2d8ca', DARK = '#1d1a22', PINK = '#e59a92', EYE = '#120f16', GLINT = '#ffffff';
/** Two eyes with a glint in each, `w` apart. They look along +z. */
const eyes = (k, w, y, z, r = 0.022) => { for (const s of [-1, 1]) { k.ball(r, EYE, { at: [s * w, y, z], scale: [0.8, 1.1, 0.7], vary: 0 }); k.ball(r * 0.36, GLINT, { at: [s * w + r * 0.25 * s, y + r * 0.45, z + r * 0.62], detail: 0, vary: 0 }); } };
const legs = (at, r, long, color, foot = color) => at.map(([x, y, z], i) => [`leg${i}`, [x, y, z], (k) => { k.cyl(r * 0.8, r, long, color, { at: [0, -long / 2, 0], sides: 6 }); k.ball(r * 1.15, foot, { at: [0, -long, r * 0.35], scale: [1, 0.6, 1.35] }); }]);

/** Each animal in a few pieces that move: name, where it hangs, and its shapes. They face +z and stand at 0; metres. */
const BUILT = {
  hare: [
    ['body', [0, 0.17, 0], (k) => { k.ball(0.14, WHITE, { scale: [0.86, 0.92, 1.3], detail: 2 }); k.ball(0.115, WHITE, { at: [0, 0.015, -0.1], detail: 2 }); k.ball(0.08, WHITE, { at: [0, 0.05, 0.12], detail: 2 }); k.ball(0.05, '#ffffff', { at: [0, 0.05, -0.215] }); k.ball(0.07, CREAM, { at: [0, -0.05, 0.09] }); }],
    ['head', [0, 0.235, 0.125], (k) => { k.ball(0.092, WHITE, { at: [0, 0.045, 0.03], scale: [0.9, 0.95, 1.1], detail: 2 }); eyes(k, 0.07, 0.065, 0.075); k.ball(0.014, PINK, { at: [0, 0.035, 0.133] }); for (const s of [-1, 1]) { k.ball(0.05, WHITE, { at: [s * 0.042, 0.215, -0.025], scale: [0.55, 2.3, 0.4], rot: [-0.2, 0, -s * 0.13] }); k.ball(0.034, PINK, { at: [s * 0.043, 0.2, -0.008], scale: [0.5, 2.2, 0.3], rot: [-0.2, 0, -s * 0.13] }); k.ball(0.022, DARK, { at: [s * 0.056, 0.315, -0.046], scale: [0.7, 1.1, 0.5] }); } }],
    ...legs([[-0.06, 0.12, 0.12], [0.06, 0.12, 0.12]], 0.026, 0.1, WHITE), ...legs([[-0.09, 0.1, -0.1], [0.09, 0.1, -0.1]], 0.04, 0.07, WHITE).map(([n, a, f], i) => [`leg${i + 2}`, a, f])],
  fox: [
    ['body', [0, 0.36, 0], (k) => { k.ball(0.15, WHITE, { scale: [0.82, 0.9, 1.75], detail: 2 }); k.ball(0.13, '#ffffff', { at: [0, 0, 0.16], scale: [0.95, 1.1, 0.9], detail: 2 }); }],
    ['head', [0, 0.47, 0.28], (k) => { k.ball(0.12, WHITE, { at: [0, 0.04, 0.03], scale: [1.05, 0.88, 0.95], detail: 2 }); k.cyl(0.062, 0.022, 0.13, WHITE, { at: [0, 0.01, 0.16], rot: [PI / 2, 0, 0], sides: 8 }); k.ball(0.022, EYE, { at: [0, 0.02, 0.228] }); eyes(k, 0.06, 0.065, 0.118, 0.02); for (const s of [-1, 1]) { k.cyl(0.055, 0.004, 0.13, WHITE, { at: [s * 0.075, 0.165, -0.01], rot: [-0.1, 0, -s * 0.18], sides: 5 }); k.cyl(0.032, 0.003, 0.09, '#8f8794', { at: [s * 0.074, 0.155, 0.018], rot: [-0.1, 0, -s * 0.18], sides: 5 }); k.ball(0.05, '#ffffff', { at: [s * 0.075, -0.01, 0.06] }); } }],
    ['tail', [0, 0.4, -0.24], (k) => { k.ball(0.085, WHITE, { at: [0, 0.02, -0.14], scale: [0.9, 0.9, 2], detail: 2 }); k.ball(0.075, '#ffffff', { at: [0, 0.05, -0.3], scale: [0.9, 0.9, 1.3] }); k.ball(0.035, '#6e6673', { at: [0, 0.06, -0.39] }); }],
    ...legs([[-0.075, 0.28, 0.18], [0.075, 0.28, 0.18], [-0.075, 0.28, -0.17], [0.075, 0.28, -0.17]], 0.03, 0.26, WHITE, '#a29aa6')],
  deer: [
    ['body', [0, 0.95, 0], (k) => { k.ball(0.27, '#75635b', { scale: [0.85, 0.95, 1.75], detail: 2 }); k.ball(0.25, '#dccdb9', { at: [0, 0.03, 0.3], scale: [0.85, 1.05, 0.8], detail: 2 }); k.ball(0.1, WHITE, { at: [0, 0.06, -0.46] }); k.ball(0.2, '#a89689', { at: [0, -0.11, 0], scale: [0.85, 0.7, 1.8] }); k.cyl(0.16, 0.1, 0.42, '#dccdb9', { at: [0, 0.2, 0.48], rot: [0.75, 0, 0], sides: 8 }); }],
    ['head', [0, 1.3, 0.62], (k) => { k.ball(0.115, '#75635b', { at: [0, 0.04, 0.05], scale: [0.9, 0.95, 1.2], detail: 2 }); k.cyl(0.085, 0.06, 0.2, '#85726a', { at: [0, -0.01, 0.2], rot: [PI / 2 + 0.15, 0, 0], sides: 8 }); k.ball(0.066, '#dccdb9', { at: [0, -0.025, 0.3] }); k.ball(0.036, '#c8413a', { at: [0, 0.015, 0.355] }); eyes(k, 0.092, 0.075, 0.11, 0.024);
      for (const s of [-1, 1]) { k.ball(0.05, '#85726a', { at: [s * 0.16, 0.08, 0], scale: [1.6, 0.6, 0.45], rot: [0, 0, s * 0.25] }); const b = '#cbb294'; k.pipe([[s * 0.05, 0.12, 0], [s * 0.17, 0.32, -0.12], [s * 0.27, 0.56, -0.08], [s * 0.21, 0.78, 0.06]], 0.017, b); k.pipe([[s * 0.17, 0.32, -0.12], [s * 0.15, 0.42, 0.1]], 0.014, b); k.pipe([[s * 0.27, 0.56, -0.08], [s * 0.39, 0.7, -0.05]], 0.013, b); k.pipe([[s * 0.24, 0.5, -0.09], [s * 0.27, 0.62, -0.22]], 0.012, b); } }],
    ...legs([[-0.13, 0.82, 0.32], [0.13, 0.82, 0.32], [-0.13, 0.82, -0.32], [0.13, 0.82, -0.32]], 0.05, 0.76, '#6f5041', DARK)],
  penguin: [
    ['body', [0, 0.3, 0], (k) => { k.ball(0.17, '#2a2b3d', { scale: [0.95, 1.5, 0.85], detail: 2 }); k.ball(0.15, WHITE, { at: [0, -0.02, 0.045], scale: [0.86, 1.45, 0.78], detail: 2 }); for (const s of [-1, 1]) k.ball(0.05, '#f0982e', { at: [s * 0.07, -0.25, 0.06], scale: [1, 0.35, 1.5] }); k.cyl(0.06, 0.01, 0.1, '#2a2b3d', { at: [0, -0.2, -0.13], rot: [-2, 0, 0], sides: 5 }); }],
    ['head', [0, 0.53, 0.01], (k) => { k.ball(0.115, '#2a2b3d', { at: [0, 0.05, 0], detail: 2 }); for (const s of [-1, 1]) k.ball(0.06, WHITE, { at: [s * 0.045, 0.045, 0.065], scale: [0.85, 1.05, 0.7] }); k.cyl(0.03, 0.004, 0.085, '#f0982e', { at: [0, 0.03, 0.135], rot: [PI / 2, 0, 0], sides: 6 }); eyes(k, 0.05, 0.068, 0.103, 0.019); k.torus(0.1, 0.026, '#d8433b', { at: [0, -0.045, 0.004], rot: [PI / 2, 0, 0] }); k.box([0.05, 0.13, 0.025], '#d8433b', { at: [0.07, -0.11, 0.115], rot: [0.05, 0, 0.12] }); }],
    ['wing0', [-0.15, 0.4, 0], (k) => k.ball(0.05, '#23243a', { at: [-0.01, -0.11, 0], scale: [0.35, 2.5, 1.1] })], ['wing1', [0.15, 0.4, 0], (k) => k.ball(0.05, '#23243a', { at: [0.01, -0.11, 0], scale: [0.35, 2.5, 1.1] })]],
  owl: [
    ['body', [0, 0.24, 0], (k) => { k.ball(0.15, WHITE, { scale: [1, 1.3, 0.95], detail: 2 }); for (let i = 0; i < 9; i++) k.ball(0.014, '#6d6470', { at: [0.1 * sin(i * 2.4) * (0.5 + i / 18), 0.1 - i * 0.026, 0.128 - 0.002 * i * i * 0.4], scale: [1.4, 0.6, 0.5] }); for (const s of [-1, 1]) k.ball(0.034, '#e7dccb', { at: [s * 0.055, -0.2, 0.05], scale: [1, 0.6, 1.4] }); k.box([0.15, 0.02, 0.15], WHITE, { at: [0, -0.12, -0.17], rot: [-0.5, 0, 0] }); }],
    ['head', [0, 0.42, 0.01], (k) => { k.ball(0.13, WHITE, { at: [0, 0.05, 0], scale: [1.08, 0.92, 0.98], detail: 2 }); for (const s of [-1, 1]) { k.ball(0.055, '#ffffff', { at: [s * 0.05, 0.055, 0.09], scale: [1, 1.05, 0.5] }); k.ball(0.034, '#ffc12e', { at: [s * 0.05, 0.06, 0.113], scale: [1, 1, 0.5], vary: 0 }); k.ball(0.019, EYE, { at: [s * 0.05, 0.06, 0.128], scale: [1, 1, 0.6], vary: 0 }); } k.cyl(0.018, 0.003, 0.045, '#3a333c', { at: [0, 0.022, 0.135], rot: [2.5, 0, 0], sides: 5 }); }],
    ...[-1, 1].map((s, i) => [`wing${i}`, [s * 0.12, 0.32, -0.01], (k) => { k.box([0.36, 0.022, 0.2], WHITE, { at: [s * 0.18, 0, -0.01] }); for (let n = 0; n < 4; n++) k.box([0.16, 0.014, 0.05], n % 2 ? CREAM : WHITE, { at: [s * 0.42, 0, 0.06 - n * 0.05], rot: [0, s * (0.1 + 0.1 * n), 0] }); k.box([0.3, 0.012, 0.025], '#8b818c', { at: [s * 0.2, 0.012, -0.07] }); }])],
  marmot: [
    ['body', [0, 0.21, 0], (k) => { k.ball(0.145, '#7b6759', { scale: [0.95, 1.35, 0.92], detail: 2 }); k.ball(0.12, '#cdb8a2', { at: [0, -0.01, 0.045], scale: [0.85, 1.3, 0.8], detail: 2 }); for (const s of [-1, 1]) { k.ball(0.04, '#6b4d39', { at: [s * 0.07, -0.19, 0.07], scale: [1, 0.6, 1.6] }); k.ball(0.03, '#6b4d39', { at: [s * 0.075, 0.035, 0.135], scale: [1, 1.5, 1] }); } }],
    ['head', [0, 0.41, 0.02], (k) => { k.ball(0.105, '#7b6759', { at: [0, 0.03, 0.01], scale: [1, 0.9, 1.05], detail: 2 }); k.ball(0.058, '#e3c8a4', { at: [0, 0.005, 0.085], scale: [1.15, 0.85, 0.8] }); k.ball(0.019, EYE, { at: [0, 0.035, 0.132] }); k.box([0.03, 0.03, 0.01], '#fffaf0', { at: [0, -0.035, 0.125] }); eyes(k, 0.06, 0.06, 0.085, 0.019); for (const s of [-1, 1]) k.ball(0.028, '#6b4d39', { at: [s * 0.085, 0.11, -0.01], scale: [1, 1, 0.6] }); }]],
  seal: [
    ['body', [0, 0.17, -0.05], (k) => { k.ball(0.2, '#b9bcc9', { scale: [1.05, 0.85, 1.9], detail: 2 }); k.ball(0.17, '#dfe1e8', { at: [0, -0.03, 0.1], scale: [1, 0.8, 1.6], detail: 2 }); for (let i = 0; i < 8; i++) k.ball(0.026, '#7e8193', { at: [0.12 * sin(i * 2.1), 0.15 - 0.012 * (i % 3), -0.26 + 0.07 * i], scale: [1.2, 0.4, 1] }); for (const s of [-1, 1]) k.ball(0.06, '#9094a5', { at: [s * 0.07, -0.02, -0.42], scale: [0.8, 0.35, 1.7], rot: [0, s * -0.35, 0] }); }],
    ['head', [0, 0.27, 0.27], (k) => { k.ball(0.14, '#c6c9d4', { at: [0, 0.04, 0.03], scale: [1, 0.95, 1], detail: 2 }); for (const s of [-1, 1]) { k.ball(0.045, '#eceef3', { at: [s * 0.032, 0.01, 0.15] }); for (const n of [-1, 0, 1]) k.cyl(0.0035, 0.002, 0.11, '#f8f8ff', { at: [s * 0.1, 0.01 + n * 0.018, 0.16], rot: [0, 0, PI / 2 + s * n * 0.2], sides: 3 }); } k.ball(0.023, EYE, { at: [0, 0.045, 0.182], scale: [1.2, 0.8, 0.8] }); eyes(k, 0.068, 0.085, 0.125, 0.032); }],
    ['wing0', [-0.18, 0.13, 0.1], (k) => k.ball(0.06, '#9094a5', { at: [-0.06, -0.02, 0], scale: [1.7, 0.35, 0.9] })], ['wing1', [0.18, 0.13, 0.1], (k) => k.ball(0.06, '#9094a5', { at: [0.06, -0.02, 0], scale: [1.7, 0.35, 0.9] })]],
};

const _e = new THREE.Euler(0, 0, 0, 'YXZ');
/** The animals, drawn: a handful of each kind, lent to whoever is near. */
export class AnimalsView {
  constructor(scene, animals) { Object.assign(this, { scene, animals, pools: {}, shapes: {}, still: false }); this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 }); }
  /** A new one of its kind. The shapes are made the first time one is seen. */
  make(kind) {
    const shapes = this.shapes[kind] ??= aside(() => BUILT[kind].map(([name, at, draw]) => { const k = new Kit(); draw(k); return { name, at, geo: mergeGeometries(Object.values(k.lists).flat()) }; })), o = { root: new THREE.Group(), parts: {} };
    for (const { name, at, geo } of shapes) { const m = new THREE.Mesh(geo, this.mat); m.position.set(...at); m.castShadow = m.receiveShadow = true; o.root.add(m); o.parts[name] = m; } this.scene.add(o.root); return o;
  }
  show(on) { if (on) return; for (const p of Object.values(this.pools)) for (const o of p) o.root.visible = false; }
  update(dt) {
    const used = {};
    for (const a of this.animals.herd?.all.length ? [...this.animals.all, ...this.animals.herd.all] : this.animals.all) { if (a.d > 130) continue; const pool = this.pools[a.kind] ??= [], n = used[a.kind] = (used[a.kind] ?? -1) + 1, o = pool[n] ??= this.make(a.kind); o.root.visible = true; this.pose(o, a, dt); }
    for (const [kind, pool] of Object.entries(this.pools)) for (let i = (used[kind] ?? -1) + 1; i < pool.length; i++) pool[i].root.visible = false;
  }
  pose({ root, parts: q }, a) {
    const run = min(1, a.v / 4), t = a.beat, s = a.size, away = Math.atan2(sin(a.to - a.turn), cos(a.to - a.turn)), look = a.look * max(-1.3, min(1.3, away)); let hop = 0, tip = 0, roll = 0;
    for (const [n, m] of Object.entries(q)) if (n !== 'body') m.rotation.set(0, 0, 0); q.head.rotation.y = look * (1 - 0.7 * run); q.head.rotation.x = 0.05 * sin(t * 1.7); q.body.scale.setScalar(1 + 0.012 * sin(t * 2.6)); // breathing
    const gait = (stride, wide, bound) => { const c = a.run / stride * PI * 2; for (let i = 0; i < 4; i++) q[`leg${i}`].rotation.x = run * wide * sin(c + (i > 1 ? 2.2 : 0) + (i % 2) * 0.5); return [run * bound * max(0, sin(c + 0.8)), run * 0.16 * cos(c + 0.8)]; };
    switch (a.kind) {
      case 'hare': [hop, tip] = gait(1.9, 1.1, 0.34); q.head.position.y = 0.235 + 0.02 * (1 - run); if (!run) { q.head.rotation.x += 0.05 * max(0, sin(t * 9)) * max(0, sin(t * 0.9)); tip = -0.32 * a.look; } break; // sits up to see
      case 'fox': [hop, tip] = gait(2.6, 0.9, 0.2); q.tail.rotation.set(-0.25 + 0.45 * run * 0.5 + 0.1 * sin(t * 2), (0.25 + 0.5 * a.look * (1 - run)) * sin(t * (4 + 5 * a.look)), 0); break;
      case 'deer': [hop, tip] = gait(4.2, 0.75, 0.5); if (!run && a.look < 0.3) q.head.rotation.x = 0.75 * max(0, sin(t * 0.35)); break; // grazing
      case 'penguin': { const down = a.state === 'slide' && a.t > 0 ? min(1, a.t * 3.5) : a.state === 'calm' ? max(0, min(1, a.v / 2)) : 0; tip = 1.42 * down; hop = -0.02 + 0.17 * down; q.head.rotation.x = -1.05 * down + 0.04 * sin(t * 3); roll = (1 - down) * 0.13 * sin(t * 3.4) + 0.12 * down * sin(t * 5); const flap = (1 - down) * a.look * (0.7 + 0.6 * sin(t * 13)) + down * 0.9; q.wing0.rotation.z = -flap; q.wing1.rotation.z = flap; break; } // waves both wings
      case 'owl': { const f = a.state === 'fly' ? min(1, a.t * 4) : 0, beat = sin(t * (a.t < 1.6 || a.t > 7 ? 15 : 5.5)) * (a.t < 1.6 || a.t > 7 ? 1 : 0.35); for (const [n, d] of [['wing0', -1], ['wing1', 1]]) { q[n].rotation.set(0, 0, d * (f * (0.15 + 0.75 * beat) - (1 - f) * 1.5)); q[n].scale.set(f ? 1.25 : 0.55, 1, f ? 1 : 0.9); } tip = 0.95 * f; q.head.rotation.x = -0.9 * f; q.head.rotation.y = f ? 0 : a.look * away; roll = f * 0.25 * sin(a.t); hop = 0.05 * f * -beat; break; } // turns its head all the way round
      case 'marmot': hop = a.up * 0.75; q.head.rotation.x = -0.35 * max(0, sin(t * 1.1)) ** 8; break;
      case 'seal': { const clap = a.look * (1 - run) * max(0, sin(t * 0.9 + a.size * 9)), c = 0.6 * clap * sin(t * 14); q.wing0.rotation.set(-0.6 * clap, 0.6 * clap + c, 0.4 * clap); q.wing1.rotation.set(-0.6 * clap, -0.6 * clap - c, -0.4 * clap); q.head.rotation.x = -0.25 * clap; roll = run * a.run * 1.6; hop = 0.06 * run; break; }
    }
    root.position.set(a.x, a.y + max(hop, a.kind === 'marmot' ? -9 : -0.02) * s, a.z); root.scale.setScalar(s * SCALE[a.kind]); _e.set(a.pitch + tip, a.turn, roll); root.quaternion.setFromEuler(_e);
  }
}
/** A little bigger than life, so that they can be made out from a board at speed. */
const SCALE = { hare: 1.55, fox: 1.4, deer: 1.12, penguin: 1.35, owl: 1.6, marmot: 1.5, seal: 1.6 };
