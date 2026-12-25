import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { armLine } from '../resort/people/bodies.js';
import { belt, fur, reach, ring, sheet, strip, with_ } from './body.js';
import { chevron, lenses, pouch, short } from './outfits.js';

/** More outfits, made the way those in outfits.js are: five that are earned by riding (eggs.js, `deed`), and four from the sport shop (shop/goods.js). */
const q = (c) => new THREE.Color(c), side = [-1, 1], bone = (n, s) => `${n}.${s > 0 ? 'L' : 'R'}`, { smoothstep } = THREE.MathUtils;
const BLACK = q('#1d1b22'), WHITE = q('#f1eef2');
/** Long hair lies on her back: the lower, the less it goes with her head. */
export const hangs = (x, y) => { const u = smoothstep(y, 1.45, 1.66), h = 1 - smoothstep(y, 0.92, 1.12); return [['head', u], ['chest', (1 - u) * (1 - h)], ['hips', (1 - u) * h]]; };
/** A plait along points: knots one after the other, thinner towards the end. */
export const plait = (t, points, r, a, b = a, n = 22) => { const c = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))); for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), k = r * (1 - 0.45 * (i / n)); t.ball(k, [p.x + (i % 2 ? 1 : -1) * k * 0.22, p.y, p.z], i / n > 0.8 ? b : a, hangs, [1, 0.95, 0.85], 1); } return c; };
/** A tube with its corners rounded off: `at` are the points it goes through, `r` how thick it is at each. */
export const smooth = (t, at, r, color, hold, n = 18, sides = 8) => { const c = new THREE.CatmullRomCurve3(at.map((p) => new THREE.Vector3(...p))), m = at.length - 1; return t.tube(Array.from({ length: n + 1 }, (_, i) => c.getPoint(i / n).toArray()), Array.from({ length: n + 1 }, (_, i) => { const u = (i / n) * m, j = Math.min(m - 1, Math.floor(u)); return r[j] + (r[j + 1] - r[j]) * (u - j); }), color, hold, sides); };
/** A flat star, `r` across its points, facing the way she does. */
export const star = (r, deep = 0.008) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const k = i % 2 ? r * 0.44 : r, a = i * 0.6283; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * k, Math.cos(a) * k); } return new THREE.ExtrudeGeometry(s, { depth: deep, bevelEnabled: false }); };
/** A leopard's spot: a ring with gaps in it, no two quite alike. */
const spot = (r, n) => mergeGeometries([0, 1, 2].map((i) => { const a = i * 2.09 + n, w = 0.62 + 0.16 * ((n * 7 + i) % 3), at = (k, u) => [Math.sin(u) * r * k, Math.cos(u) * r * k * (0.82 + 0.1 * (n % 3))], s = new THREE.Shape(), in_ = 0.42; for (let k = 0; k <= 4; k++) s[k ? 'lineTo' : 'moveTo'](...at(1, a - w + k * w / 2)); for (let k = 4; k >= 0; k--) s.lineTo(...at(in_ + 0.12 * Math.abs(k - 2), a - w * 0.8 + k * w * 0.4)); return new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false }); }));
/** Stars, or spots, sewn all over a jacket: front, back, and round the sleeves. */
export const scatter = (t, color, spots = false) => {
  const put = [[-0.085, 1.40, 0.026], [0.10, 1.375, 0.019], [-0.045, 1.315, 0.018], [0.075, 1.295, 0.028], [-0.11, 1.25, 0.022], [0.04, 1.215, 0.017], [-0.045, 1.175, 0.026], [0.115, 1.165, 0.021], [-0.115, 1.115, 0.018], [0.05, 1.105, 0.022]]; if (spots) { put.length = 0; for (let j = 0; j < 8; j++) for (let i = -2; i <= 2; i++) put.push([i * 0.054 + (j % 2) * 0.027 - 0.0135 + 0.006 * Math.sin(i * 5 + j * 3), 1.41 - j * 0.043 + 0.006 * Math.sin(i * 3 + j * 7), 0.019 + 0.004 * Math.sin(i * 9 + j * 4)]); }
  const shape = (r, n) => (spots ? spot(r, n) : star(r, 0.006)); let n = 0;
  for (const f of [1, -1]) for (const [x, y, r] of put) {
    if ((f < 0 && y > 1.33) || (spots && f > 0 && Math.abs(x) < 0.024)) continue; const z = reach(t, x, y, f), dx = (reach(t, x + 0.02, y, f) - reach(t, x - 0.02, y, f)) / 0.04, p = [x, y, z + f * 0.004]; t.add(shape(r, ++n).rotateZ(x * 40).rotateY(f > 0 ? -Math.atan(dx) : Math.PI - Math.atan(dx)).translate(...p), color, with_(t)(...p), 0.03);
  }
  const arm = [[0.25, 0.2, 0.024], [0.30, 1.5, 0.018], [0.34, -1.0, 0.022], [0.41, 0.5, 0.02], [0.46, 1.9, 0.024], [0.50, -0.6, 0.018], [0.56, 0.9, 0.022], [0.62, -0.1, 0.018]]; if (spots) { arm.length = 0; for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) arm.push([0.225 + j * 0.049, i * 1.047 + (j % 2) * 0.52, 0.019 + 0.003 * Math.sin(i * 9 + j * 4)]); }
  for (const s of side) for (const [x, a, r] of arm) t.add(shape(r, ++n).rotateZ(a * 3).rotateX(-Math.PI / 2).translate(0, 0.079, 0).rotateX(a).translate(s * x, armLine(x), 0), color, bone(x < 0.44 ? 'upper_arm' : 'forearm', s), 0.03);
};
/** Fur round her cuffs, and round the tops of her boots. */
export const cuffs = (t, color, r = 0.023) => { for (const s of side) fur(t, ring(11, (a, i) => [s * (0.690 + 0.004 * (i % 3)), armLine(0.69) + 0.052 * Math.cos(a), 0.052 * Math.sin(a)]), r, bone('hand', s), color); };
export const anklets = (t, color, r = 0.027, y = 0.235) => { for (const s of side) fur(t, ring(12, (a) => { const m = t.leg(y); return [s * (m.x + Math.cos(a) * 0.088), y, m.z + Math.sin(a) * 0.092]; }), r, bone('shin', s), color); };
export const ruff = (t, color, r = 0.030) => fur(t, ring(26, (a) => [Math.sin(a) * 0.135, 1.555 - 0.045 * Math.cos(a), -0.005 + Math.cos(a) * 0.115]), r, with_(t, 'HOOD'), color);
export const HIP = [['hips', 0.7], ['thigh.R', 0.3]];

export const RIDING = {
  // ---- two plaits down to her knees and a small bomb with a face. Takes after Jinx
  jinx: { hair: '#3f7fd8', deck: 'scrawl', gloves: BLACK, boots: q('#4a3a44'), hood: () => q('#3a3340'),
    crop: 1.19, jacket: (x, y, z) => (z > 0 && Math.abs(Math.abs(x) - 0.07) < 0.022 ? q('#e0508f') : q('#3a3340')), sleeves: (x) => (Math.abs(x) > 0.44 && Math.floor(Math.abs(x) / 0.05) % 2 ? q('#e0508f') : q('#3a3340')), hips: () => q('#5b3a63'), legs: (x, y) => (x > 0 ? (Math.floor(y / 0.075) % 2 ? q('#e0508f') : q('#5b3a63')) : q('#5b3a63')),
    sew(t) {
      short(t, 1.19, '#e0508f', '#5b3a63');
      if (!t.springs) for (const s of side) { const c = plait(t, [[s * 0.062, 1.80, -0.095], [s * 0.115, 1.70, -0.150], [s * 0.165, 1.52, -0.205], [s * 0.195, 1.30, -0.205], [s * 0.205, 1.05, -0.195], [s * 0.215, 0.80, -0.185], [s * 0.215, 0.58, -0.175]], 0.036, '#3f7fd8', '#74b4f5', 27); for (const u of [0.10, 0.52, 0.93]) { const p = c.getPointAt(u); t.add(new THREE.CylinderGeometry(0.037, 0.037, 0.026, 10).translate(p.x, p.y, p.z), '#d9b04a', hangs, 0.03); } }
      const x = -0.105, y = 0.985, z = reach(t, x, y, 1, 'PANTS_hips') + 0.045; t.ball(0.050, [x, y, z], '#e0508f', HIP, [1, 1, 0.92], 2).add(new THREE.CylinderGeometry(0.014, 0.018, 0.024, 8).translate(x, y + 0.056, z), '#d9b04a', HIP, 0); // it's only a small one
      for (const s of side) t.ball(0.011, [x + s * 0.019, y + 0.010, z + 0.042], '#ffffff', HIP, [1, 1.1, 0.5], 1).ball(0.005, [x + s * 0.018, y + 0.010, z + 0.048], '#1d1b22', HIP); t.tube([[x - 0.022, y - 0.013, z + 0.041], [x, y - 0.022, z + 0.045], [x + 0.022, y - 0.013, z + 0.041]], 0.0036, '#1d1b22', HIP, 5);
    },
    crown(t) { for (const s of side) t.add(new THREE.BoxGeometry(0.034, 0.010, 0.010).rotateZ(s * 0.5).rotateY(s * 0.5).translate(s * 0.066, 1.795, 0.112), '#e0508f', 'head', 0); } },

  // ---- one half red, one half blue, a bunch of hair each, and a mallet. Takes after Harley Quinn
  harley: { hair: '#efdca0', deck: 'diamonds', gloves: WHITE, boots: BLACK, hood: () => WHITE,
    jacket: (x) => (x > 0 ? q('#c8283c') : q('#2b4fae')), sleeves: (x) => (Math.abs(x) > 0.58 ? BLACK : x > 0 ? q('#2b4fae') : q('#c8283c')), hips: (x) => (x > 0 ? q('#2b4fae') : q('#c8283c')), legs: (x, y) => (y < 0.22 ? BLACK : x > 0 ? q('#2b4fae') : q('#c8283c')),
    sew(t) {
      const card = (x, y, c, part, r = 0.026) => { const z = reach(t, x, y, 1, part) + 0.007; t.add(new THREE.CylinderGeometry(r, r, 0.008, 4).rotateX(Math.PI / 2).scale(0.72, 1.1, 1).translate(x, y, z), c, with_(t, part)(x, y, z), 0); };
      for (const [x, y] of [[-0.090, 1.33], [-0.058, 1.265], [-0.122, 1.265]]) card(x, y, '#c8283c', 'JACKET'); for (const [x, y] of [[0.090, 1.21], [0.058, 1.145], [0.122, 1.145]]) card(x, y, '#2b4fae', 'JACKET'); belt(t, 1.078, 0.014, '#1d1b22'); t.box([0.05, 0.045, 0.02], [0, 1.078, reach(t, 0, 1.078) + 0.014], '#e2b13c', 'spine');
      for (const s of side) { const c = s > 0 ? '#d23a58' : '#3f74d6'; t.ball(0.030, [s * 0.128, 1.808, -0.020], '#1d1b22', 'head', [0.7, 1, 1], 1); if (t.springs) continue; for (let n = 0; n < 4; n++) smooth(t, [[s * 0.130, 1.810, -0.020], [s * (0.172 + n * 0.008), 1.822 - n * 0.006, -0.022 + (n - 1.5) * 0.018], [s * (0.200 + n * 0.010), 1.765 - n * 0.008, -0.020 + (n - 1.5) * 0.026], [s * (0.196 + n * 0.012), 1.690 - n * 0.012, -0.014 + (n - 1.5) * 0.028], [s * (0.212 + n * 0.016), 1.625 - (n % 2) * 0.025, -0.008 + (n - 1.5) * 0.030]], [0.022, 0.030, 0.034, 0.024, 0.002], (y) => (y > 1.775 ? q('#efdca0') : q(c)), 'head', 12, 7); }
      const go = (g) => g.rotateX(0.20).rotateZ(0.14).translate(-0.262, 0.80, 0.0); t.add(go(new THREE.CylinderGeometry(0.013, 0.013, 0.52, 8)), '#7a4a2c', HIP, 0.04).add(go(new THREE.CylinderGeometry(0.066, 0.066, 0.17, 14).rotateX(Math.PI / 2).translate(0, -0.25, 0)), '#c98d58', HIP, 0.05); for (const z of [-0.07, 0.07]) t.add(go(new THREE.CylinderGeometry(0.070, 0.070, 0.022, 14).rotateX(Math.PI / 2).translate(0, -0.25, z)), z > 0 ? '#c8283c' : '#2b4fae', HIP, 0.03);
    } },

  // ---- green and cream, a band round her head, and stones that do as they're told. Takes after Toph
  toph: { hair: '#1c1a20', deck: 'strata', gloves: q('#d9cfa4'), boots: q('#d9cfa4'), hood: () => q('#3f7a4c'), wear: { hat: 'headband', hatdye: '#d9cfa4' },
    jacket: (x, y, z) => (z > 0 && Math.abs(x) < 0.05 + 0.12 * Math.max(0, 1.36 - y) || y < 1.075 ? q('#e4dab0') : q('#3f7a4c')), sleeves: (x) => (Math.abs(x) > 0.36 ? q('#e4dab0') : q('#3f7a4c')), hips: () => q('#3f7a4c'), legs: (x, y) => (y < 0.44 ? q('#e4dab0') : q('#3f7a4c')),
    sew(t) {
      belt(t, 1.100, 0.024, '#c9a24e'); const z = reach(t, 0, 1.1) + 0.018; t.add(new THREE.CylinderGeometry(0.034, 0.034, 0.014, 6).rotateX(Math.PI / 2).translate(0, 1.100, z), '#6d7a4e', 'spine', 0);
      for (const s of side) { // round and round her fists
        for (const x of [0.60, 0.645]) t.add(new THREE.TorusGeometry(0.060, 0.010, 6, 14).rotateY(Math.PI / 2).translate(s * x, armLine(x), 0), '#5f6672', bone('forearm', s), 0.05);
        ring(6, (a, i) => { const x = 0.76 + 0.03 * Math.sin(a * 2), g = new THREE.DodecahedronGeometry(0.024 + 0.008 * (i % 3), 0).rotateX(i).rotateY(i * 2).translate(s * x, armLine(0.76) + Math.cos(a) * 0.112, Math.sin(a) * 0.112); t.add(g, i % 2 ? '#8a7a62' : '#6f6250', bone('hand', s), 0.1); });
      }
    },
    crown(t) { for (const s of side) t.ball(0.024, [s * 0.112, 1.80, 0.050], '#6fae5c', 'head', [1, 1, 1], 1); t.add(new THREE.CylinderGeometry(0.020, 0.020, 0.010, 6).rotateX(Math.PI / 2).translate(0, 1.808, 0.128), '#c9a24e', 'head', 0); } },

  // ---- nobody has ever got a sharp photograph of her
  yeti: { hair: '#dfe9f2', deck: 'prints', under: 'tuck', gloves: q('#7fa8c8'), boots: q('#e6eef5'), hood: () => q('#e6eef5'),
    jacket: (x, y, z) => (z > 0.02 && Math.abs(x) < 0.105 - Math.abs(y - 1.2) * 0.2 ? q('#a9c8de') : q('#e6eef5')), sleeves: () => q('#e6eef5'), hips: () => q('#e6eef5'), legs: () => q('#e6eef5'),
    sew(t) {
      const F = '#f4f8fc', G = '#d3e1ec'; ruff(t, F, 0.036); cuffs(t, F, 0.030); anklets(t, F, 0.036, 0.21); anklets(t, G, 0.030, 0.47);
      for (const s of side) { const h = bone('upper_arm', s); for (let i = 0; i < 9; i++) { const a = i * 0.698; t.add(new THREE.ConeGeometry(0.030, 0.085, 5).rotateZ(s * 1.95).rotateX(a).translate(s * 0.215, armLine(0.215) + 0.052 * Math.cos(a), 0.056 * Math.sin(a)), i % 2 ? F : G, h, 0.03); } for (const z of [-0.030, 0, 0.030]) t.add(new THREE.ConeGeometry(0.011, 0.042, 5).rotateZ(-s * 1.75).translate(s * 0.818, 1.247, z), '#39475a', bone('fingers', s), 0); }
      const j = with_(t); ring(22, (a, i) => { const f = Math.cos(a) > 0 ? reach(t, 0, 1.07) : -reach(t, 0, 1.07, -1), p = [Math.sin(a) * 0.176, 1.060, Math.cos(a) * (f + 0.004)]; t.add(new THREE.ConeGeometry(0.026, 0.085, 5).rotateX(Math.PI).translate(...p), i % 2 ? F : G, j(...p), 0.03); });
    },
    crown(t) {
      const F = q('#eef4f9'), low = (a) => 1.80 - 0.15 * smoothstep(a, 0.75, 1.35); t.shell(F, low, { thick: 0.040, rings: 6, jitter: 0.10 }); for (let i = 0; i < 13; i++) { const a = -0.95 + i * 0.158; t.add(new THREE.ConeGeometry(0.020, 0.062, 5).rotateX(Math.PI - 0.35).rotateY(a).translate(Math.sin(a) * 0.118, 1.798 + 0.012 * (i % 2), Math.cos(a) * 0.134), i % 2 ? '#ffffff' : '#d3e1ec', 'head', 0.02); }
      for (const s of side) { t.tube([[s * 0.075, 1.868, 0.030], [s * 0.128, 1.905, 0.030], [s * 0.158, 1.955, 0.022], [s * 0.150, 2.00, 0.012]], [0.024, 0.021, 0.013, 0.002], '#5d6f86', 'head', 8); t.ball(0.030, [s * 0.140, 1.775, -0.005], '#eef4f9', 'head', [0.6, 1.1, 1], 1).ball(0.018, [s * 0.152, 1.773, 0.010], '#a9c8de', 'head', [0.5, 1.1, 1], 1); }
    } },

  // ---- it was lying on the throne (resort/build/Town.js): splinters of ice for a crown, and a cloak like a frozen fall
  icequeen: { hair: '#eef3f8', deck: 'frost', gloves: q('#dff0fb'), boots: q('#4a78b8'), hood: () => q('#f4f9fd'),
    jacket: (x, y, z) => (z > 0 && Math.abs(x) < 0.075 - Math.abs(y - 1.27) * 0.28 ? q('#f4f9fd') : y < 1.07 ? q('#dff0fb') : q('#6fb1e0')), sleeves: (x) => (Math.abs(x) > 0.55 ? q('#dff0fb') : q('#8cc4ea')), hips: () => q('#4a78b8'), legs: (x, y) => (y < 0.30 + 0.05 * Math.abs(Math.sin(x * 60)) ? q('#dff0fb') : q('#4a78b8')),
    sew(t) {
      const rows = [[1.475, 0.140, -0.110, 0.05], [1.38, 0.190, -0.160, 0.09], [1.24, 0.205, -0.188, 0.09], [1.06, 0.215, -0.194, 0.08], [0.88, 0.235, -0.205, 0.08], [0.66, 0.265, -0.225, 0.08]].map(([y, w, z, round], r) => Array.from({ length: 17 }, (_, i) => { const u = i / 8 - 1; return [u * w, y - (r === 5 ? 0.07 * (i % 2) : 0), z + round * u * u + 0.012 * Math.sin(u * 13) * Math.min(1, r / 3)]; }));
      const way = (x, y) => { const c = smoothstep(y, 1.14, 1.30), h = 1 - smoothstep(y, 0.92, 1.10); return [['chest', c], ['spine', (1 - c) * (1 - h)], ['hips', (1 - c) * h]]; }; t.add(sheet(rows), (y) => (y < 0.80 ? q('#f4f9fd') : y < 1.05 ? q('#bfe0f4') : q('#8cc4ea')), way, 0.03).add(sheet(rows.map((l) => l.map(([x, y, z]) => [x, y, z + 0.006]).reverse())), '#4a78b8', way, 0.03);
      ruff(t, '#ffffff', 0.036); cuffs(t, '#ffffff', 0.026); belt(t, 1.085, 0.015, '#e8f4fc'); const z = reach(t, 0, 1.085) + 0.016; t.add(new THREE.OctahedronGeometry(0.030).scale(0.8, 1.3, 0.4).translate(0, 1.085, z), '#3f8fd6', 'spine', 0);
      for (const s of side) for (let i = 0; i < 3; i++) t.add(new THREE.ConeGeometry(0.020, 0.095 - i * 0.018, 5).rotateZ(-s * (0.55 + i * 0.4)).translate(s * (0.165 + i * 0.030), 1.49 - i * 0.022, 0.01 - i * 0.02), i % 2 ? '#bfe0f4' : '#ffffff', 'chest', 0.02);
    },
    crown(t) { for (let i = -5; i <= 5; i++) { const a = i * 0.27, h = 0.135 - 0.013 * Math.abs(i) - (i % 2 ? 0.035 : 0); t.add(new THREE.ConeGeometry(0.015, h, 5).rotateX(-0.10).translate(0, 1.806 + h / 2, 0.116).rotateY(a), i % 2 ? '#8cc4ea' : '#f4fbff', 'head', 0.02); } t.tube(Array.from({ length: 15 }, (_, i) => { const a = -1.5 + i * 0.2143; return [Math.sin(a) * 0.112, 1.808, Math.cos(a) * 0.118]; }), Array(15).fill(0.010), '#dff0fb', 'head', 6); t.add(new THREE.OctahedronGeometry(0.020).scale(0.8, 1.4, 0.5).translate(0, 1.822, 0.130), '#3f8fd6', 'head', 0); } },

  // ---- every run on the map. A wreath, a cup, and a cloak nobody asked for
  champion: { hair: null, deck: 'podium', gloves: WHITE, boots: q('#c9992e'), hood: () => WHITE,
    jacket: (x, y) => (Math.abs(y - 1.17 - 0.7 * Math.abs(x)) < 0.032 || y < 1.065 ? q('#e0ac34') : WHITE), sleeves: (x) => (Math.abs(x) > 0.56 || Math.abs(Math.abs(x) - 0.36) < 0.03 ? q('#e0ac34') : WHITE), hips: () => WHITE, legs: (x, y) => (Math.abs(x) > 0.185 || y < 0.20 ? q('#e0ac34') : WHITE),
    sew(t) {
      const rows = [[1.475, 0.135, -0.110, 0.05], [1.40, 0.180, -0.155, 0.09], [1.28, 0.196, -0.182, 0.09], [1.12, 0.200, -0.186, 0.08], [0.96, 0.208, -0.186, 0.08], [0.82, 0.216, -0.192, 0.08]].map(([y, w, z, round], r) => Array.from({ length: 17 }, (_, i) => { const u = i / 8 - 1; return [u * w, y, z + round * u * u + 0.010 * Math.sin(u * 11) * Math.min(1, r / 3)]; }));
      const way = (x, y) => { const c = smoothstep(y, 1.14, 1.30), h = 1 - smoothstep(y, 0.92, 1.10); return [['chest', c], ['spine', (1 - c) * (1 - h)], ['hips', (1 - c) * h]]; }; t.add(sheet(rows), (y) => (y < 0.92 ? q('#e0ac34') : q('#a3203a')), way, 0.04).add(sheet(rows.map((l) => l.map(([x, y, z]) => [x, y, z + 0.006]).reverse())), '#7a1830', way, 0.03);
      ruff(t, '#f6f2ea', 0.029); belt(t, 1.085, 0.013, '#a3203a');
      const go = (g) => g.rotateZ(0.08).translate(-0.245, 0.90, 0.02), G = '#f0c04a'; t.add(go(new THREE.CylinderGeometry(0.052, 0.026, 0.085, 14).translate(0, 0.045, 0)), G, HIP, 0.03).add(go(new THREE.CylinderGeometry(0.010, 0.012, 0.045, 8).translate(0, -0.015, 0)), G, HIP, 0).add(go(new THREE.CylinderGeometry(0.034, 0.038, 0.026, 12).translate(0, -0.048, 0)), '#5a3524', HIP, 0); for (const s of side) t.add(go(new THREE.TorusGeometry(0.024, 0.006, 6, 14).translate(s * 0.055, 0.050, 0)), G, HIP, 0);
    },
    crown(t) { for (const s of side) for (let i = 0; i < 8; i++) { const a = s * (0.22 + i * 0.31), x = Math.sin(a) * 0.112, z = -0.004 + Math.cos(a) * 0.136; for (const u of [-1, 1]) t.add(new THREE.SphereGeometry(0.026, 7, 5).scale(0.42, 1.15, 0.24).rotateZ(-s * 0.9 + u * 0.45).rotateY(a).translate(x, 1.806 + u * 0.013, z), i % 2 ? '#f0c04a' : '#d79a24', 'head', 0.05); } t.add(star(0.024).rotateX(-0.2).translate(0, 1.812, 0.128), '#fff0b8', 'head', 0); } },

  // ---- 1986. All of it at once
  neon: { hair: null, deck: 'eighties', gloves: q('#f7e04a'), boots: q('#e83f9a'), hood: () => q('#f7e04a'), wear: { hat: 'headband', hatdye: '#e83f9a' },
    jacket: (x, y) => { const k = y - 0.7 * x; return k > 1.36 ? q('#e83f9a') : k > 1.26 ? q('#f7e04a') : k > 1.17 ? q('#7a3fd0') : q('#18b7b0'); }, sleeves: (x) => (x > 0 ? (x > 0.45 ? q('#7a3fd0') : q('#18b7b0')) : x < -0.45 ? q('#f7e04a') : q('#e83f9a')), hips: () => q('#18b7b0'), legs: (x, y) => (y + 0.5 * Math.abs(x) < 0.36 ? q('#e83f9a') : y + 0.5 * Math.abs(x) < 0.44 ? q('#f7e04a') : q('#18b7b0')),
    sew(t) {
      for (const s of side) t.ball(0.080, [s * 0.170, 1.418, -0.006], s > 0 ? '#f7e04a' : '#7a3fd0', bone('shoulder', s), [1.05, 0.62, 1.0], 2); // the shoulders came separately
      belt(t, 1.078, 0.017, '#23202c'); const z = reach(t, 0.04, 1.06) + 0.034; t.ball(0.075, [0.04, 1.052, z], '#e83f9a', 'spine', [1.25, 0.66, 0.55], 2).box([0.13, 0.008, 0.010], [0.04, 1.064, z + 0.037], '#f7e04a', 'spine'); // the pinnacle of fashion: a bag for your bum, worn at the front
    },
    crown(t) { const at = (r, h, a) => new THREE.CylinderGeometry(r, r, h, 18, 1, true, -a, 2 * a).scale(0.90, 1, 1.09).translate(0, 1.712, 0.000); t.add(at(0.106, 0.058, 0.92), '#23202c', 'head', 0); t.add(at(0.109, 0.044, 0.86), (y) => (y > 1.712 ? q('#ff7a3c') : q('#c43ff0')), 'head', 0.10); for (const s of side) t.box([0.006, 0.014, 0.10], [s * 0.094, 1.720, 0.018], '#f7e04a', 'head'); } },

  // ---- she'll dig you out. Then she'll never let you forget it
  rescue: { hair: null, deck: 'cross', under: true, gloves: BLACK, boots: BLACK, hood: () => BLACK, wear: { hat: 'beanie', hatdye: '#c8242f' },
    jacket: (x, y) => (y < 1.12 && y > 1.075 ? q('#d8dde2') : y > 1.40 ? BLACK : q('#c8242f')), sleeves: (x) => (Math.abs(Math.abs(x) - 0.42) < 0.028 ? q('#d8dde2') : Math.abs(x) > 0.56 ? BLACK : q('#c8242f')), hips: () => BLACK, legs: (x, y) => (Math.abs(y - 0.36) < 0.03 ? q('#d8dde2') : BLACK),
    sew(t) {
      const cross = (x, y, r, f) => { const z = reach(t, x, y, f) + f * 0.008; for (const s of [[r * 2, r * 0.68], [r * 0.68, r * 2]]) t.box([...s, 0.010], [x, y, z], '#ffffff', 'chest'); }; cross(-0.085, 1.315, 0.030, 1); cross(0, 1.27, 0.082, -1);
      const x = 0.100, y = 1.335, z = reach(t, x, y) + 0.018; t.box([0.044, 0.078, 0.030], [x, y, z], '#23232a', 'chest', [0, 0.25, 0]).box([0.028, 0.018, 0.006], [x + 0.004, y + 0.016, z + 0.017], '#ffb347', 'chest', [0, 0.25, 0]).tube([[x + 0.014, y + 0.036, z], [x + 0.016, y + 0.125, z + 0.004]], 0.0045, '#23232a', 'chest', 6); // over and out
      belt(t, 1.050, 0.014, '#23232a'); for (const [u, c] of [[-0.12, '#c8242f'], [0.12, '#23232a']]) pouch(t, u, 1.045, c, '#d8dde2');
      const go = (g) => g.rotateX(Math.PI / 2 + 0.25).translate(-0.236, 0.90, 0.0); for (let i = 0; i < 3; i++) t.add(go(new THREE.TorusGeometry(0.068 + 0.004 * (i % 2), 0.0095, 6, 18).rotateY(Math.PI / 2 + 0.1).translate((i - 1) * 0.017, 0, 0)), i % 2 ? '#e8862c' : '#f2a03c', HIP, 0.06); // and a rope
    } },

  // ---- the captain of Flight 13: leather, sheepskin, and a scarf that never hangs down
  aviator: { hair: null, deck: 'strata', gloves: q('#3d2a20'), boots: q('#3d2a20'), hood: () => q('#e9dcc0'), wear: { hat: 'goggles', hatdye: '#b98a3c' },
    jacket: (x, y, z) => (y < 1.105 ? q('#4b3325') : z > 0 && Math.abs(x) < 0.018 ? q('#c49a4a') : q('#7a4b2e')), sleeves: (x) => (Math.abs(x) > 0.64 ? q('#4b3325') : q('#7a4b2e')), hips: () => q('#b7a27c'), legs: (x, y) => (y < 0.40 ? q('#3d2a20') : q('#b7a27c')),
    sew(t) {
      ruff(t, '#efe4cb', 0.034); cuffs(t, '#efe4cb', 0.020); belt(t, 1.078, 0.014, '#3d2a20'); t.box([0.045, 0.036, 0.014], [0, 1.078, reach(t, 0, 1.078) + 0.014], '#c49a4a', 'spine');
      const x = -0.090, y = 1.325, z = reach(t, x, y) + 0.008; for (const s of side) for (let i = 0; i < 3; i++) t.box([0.030 - i * 0.006, 0.006, 0.006], [x + s * (0.022 + i * 0.003), y + 0.010 - i * 0.008, z], '#d9b04a', 'chest'); t.ball(0.013, [x, y, z], '#c8402f', 'chest', [1, 1, 0.5], 1); // her wings
      { const b = reach(t, 0.02, 1.27, -1) - 0.008; t.box([0.17, 0.12, 0.008], [0, 1.27, b], '#e9dcc0', 'chest').box([0.014, 0.075, 0.006], [-0.030, 1.27, b - 0.006], '#c8402f', 'chest').box([0.050, 0.013, 0.006], [0.028, 1.300, b - 0.006], '#c8402f', 'chest').box([0.042, 0.012, 0.006], [0.030, 1.271, b - 0.006], '#c8402f', 'chest').box([0.050, 0.013, 0.006], [0.028, 1.241, b - 0.006], '#c8402f', 'chest').box([0.013, 0.070, 0.006], [0.050, 1.270, b - 0.006], '#c8402f', 'chest'); } // number 13
      smooth(t, [[-0.09, 1.50, -0.10], [-0.13, 1.47, -0.20], [-0.10, 1.40, -0.29], [-0.16, 1.36, -0.37], [-0.12, 1.33, -0.46]], [0.034, 0.030, 0.034, 0.030, 0.036], '#f4efe6', 'chest', 20); // it has its own wind
    } },

  // ---- black, white fur, and nine lives, six of them used. Takes after Black Cat
  felicia: { hair: '#e9e6ee', deck: 'whiskers', gloves: BLACK, boots: BLACK, hood: () => BLACK,
    jacket: () => BLACK, sleeves: () => BLACK, hips: () => BLACK, legs: () => BLACK,
    sew(t) {
      ruff(t, '#f6f3f8', 0.038); cuffs(t, '#f6f3f8', 0.029); anklets(t, '#f6f3f8', 0.032); strip(t, [[0, 1.44, 0.016], [0, 1.075, 0.005]], '#b9bfd0', { lift: 0.007, puff: 0.002, across: 2 });
      for (const s of side) { for (const y of [1.33, 1.27, 1.21]) strip(t, [[s * 0.115, y + 0.020, 0.003], [s * 0.030, y, 0.003]], '#5b5868', { lift: 0.006, puff: 0, across: 1 }); for (const z of [-0.028, 0, 0.028]) t.add(new THREE.ConeGeometry(0.0085, 0.036, 5).rotateZ(-s * 1.75).translate(s * 0.815, 1.247, z), '#e4e7ee', bone('fingers', s), 0); }
      belt(t, 1.078, 0.010, '#b9bfd0'); const z = reach(t, 0, 1.078) + 0.012; t.ball(0.021, [0, 1.076, z], '#e4e7ee', 'spine', [1.1, 1, 0.5], 1); for (const s of side) t.add(new THREE.ConeGeometry(0.010, 0.020, 4).scale(1, 1, 0.6).translate(s * 0.014, 1.097, z), '#e4e7ee', 'spine', 0);
      // it has a mind of its own
      smooth(t, [[0, 1.00, -0.115], [0.02, 0.90, -0.24], [0.10, 0.80, -0.32], [0.20, 0.80, -0.33], [0.265, 0.92, -0.29], [0.250, 1.04, -0.26], [0.205, 1.07, -0.25]], [0.022, 0.022, 0.022, 0.022, 0.023, 0.026, 0.012], (y, _, z) => (y > 0.99 && z < -0.2 ? WHITE : BLACK), 'hips', 26);
    },
    crown(t) {
      lenses(t, { x: 0.044, y: 1.710, z: 0.104, r: 0.036, rim: '#17151c', tall: 0.72, wide: 1.25, tilt: 0.32, turn: 0.46 }); t.box([0.030, 0.014, 0.008], [0, 1.712, 0.120], '#17151c', 'head');
      for (const s of side) { t.add(new THREE.ConeGeometry(0.036, 0.075, 4).rotateY(0.785).scale(1, 1, 0.5).rotateZ(-s * 0.30).translate(s * 0.072, 1.895, 0.005), '#1d1b22', 'head', 0.05); t.add(new THREE.ConeGeometry(0.021, 0.048, 4).rotateY(0.785).scale(1, 1, 0.5).rotateZ(-s * 0.30).translate(s * 0.071, 1.888, 0.017), '#f3b6c8', 'head', 0.03); }
    } },

  // ---- a new colour every week and a very big bag. Takes after Ramona Flowers
  ramona: { hair: '#1fa39a', tip: '#e0508f', deck: 'subspace', gloves: q('#23232a'), boots: q('#23232a'), hood: () => q('#5d6f9c'), wear: { hat: 'goggles', hatdye: '#f0b23c' },
    jacket: (x, y, z) => (z > 0 && Math.abs(x) < 0.05 ? q('#23232a') : q('#5d6f9c')), sleeves: (x) => (Math.abs(x) > 0.40 ? (Math.floor(Math.abs(x) / 0.045) % 2 ? q('#e0508f') : q('#23232a')) : q('#5d6f9c')), hips: () => q('#2c2b36'), legs: (x, y) => (y < 0.46 ? (Math.floor(y / 0.06) % 2 ? q('#1fa39a') : q('#23232a')) : q('#2c2b36')),
    sew(t) {
      for (const f of [1, -1]) strip(t, [[-0.165, 1.07, 0.014], [0.140, 1.45, 0.014]], '#23232a', { side: f, lift: 0.010 }); const go = (g) => g.rotateZ(0.06).translate(-0.262, 0.905, 0.01); // there's a door in it. Don't
      t.add(go(new THREE.BoxGeometry(0.085, 0.20, 0.25)), '#8a4a63', HIP, 0.04).add(go(new THREE.BoxGeometry(0.095, 0.105, 0.262).translate(-0.003, 0.055, 0)), '#a55c78', HIP, 0.04).add(go(star(0.060, 0.012).rotateY(-Math.PI / 2).translate(-0.050, 0.020, 0)), '#f4d04a', HIP, 0);
      const x = 0.095, y = 1.325, z = reach(t, x, y) + 0.006; t.add(star(0.028).translate(x, y, z), '#f4d04a', 'chest', 0); chevron(t, 1.13, '#1fa39a', 0.008, 0.3, 0.12);
    } },
};
