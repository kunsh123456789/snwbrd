import * as THREE from 'three';
import { armLine } from '../resort/people/bodies.js';
import { belt, fur, reach, ring, strip, with_ } from './body.js';

/**
 * The hidden outfits, most of them after characters she likes, each behind something to find (eggs.js). They are her own winter clothes in
 * other colours, with things out of the closet (`wear`: the same names, but any colour) and one or two that only come with the outfit:
 * `sew` is for her body, `crown` for her head. Two have no winter in them and are modelled in Blender (`made`, tools/costumes.py).
 */
const q = (c) => new THREE.Color(c), side = [-1, 1], bone = (n, s) => `${n}.${s > 0 ? 'L' : 'R'}`;
const BLACK = q('#1d1b22'), WHITE = q('#f1eef2');
/** Big round lenses in rims, `y` up and `z` in front, `turn`ed to the side they are on. */
const lenses = (t, { x = 0.043, y = 1.708, z = 0.104, r = 0.034, rim, glass, tall = 1, wide = 1.1, tilt = 0, turn = 0.42 }) => { for (const s of side) { const put = (g) => g.rotateZ(s * tilt).rotateY(s * turn).translate(s * x, y, z); t.add(put(new THREE.TorusGeometry(r, r * 0.16, 7, 20).scale(wide, tall, 1)), rim, 'head', 0.04); if (glass) t.add(put(new THREE.CylinderGeometry(r, r, 0.008, 20).rotateX(Math.PI / 2).scale(wide, tall, 1)), glass, 'head', 0.03); } };
const pouch = (t, x, y, color, flap, size = 1) => { const s = Math.abs(x) > 0.13 ? 0.5 : 0, z = reach(t, x, y) + 0.016; t.box([0.062 * size, 0.07 * size, 0.036], [x, y, z], color, with_(t)(x, y, z), [0, Math.sign(x) * (0.25 + s), 0]).box([0.066 * size, 0.026 * size, 0.042], [x, y + 0.026 * size, z + 0.001], flap, with_(t)(x, y, z), [0, Math.sign(x) * (0.25 + s), 0]); };
/** Points down both sides of a V on her front. */
const chevron = (t, y, color, w = 0.009, up = 0.75, half = 0.135) => { for (const s of side) strip(t, [[0, y, w], [s * half, y + half * up, w]], color, { lift: 0.007, across: 2 }); };
/** Her hood, up, with a rolled edge round her face. */
const hoodUp = (t, color, trim) => { t.shell(color, (a) => 1.60 - 0.03 * a, { thick: 0.045, rings: 7, jitter: 0.05, from: 0.98, to: 6.2832 - 0.98 }); t.shell(color, () => 1.832, { thick: 0.045, rings: 2, jitter: 0 });
  const on = (a, y) => { const w = Math.sqrt(Math.max(0, 1 - Math.max(0, (y - 1.725) / 0.178) ** 2)); return [Math.sin(a) * 0.129 * w, y, -0.004 + Math.cos(a) * 0.153 * w]; }, edge = [...[1.60, 1.65, 1.70, 1.75, 1.79].map((y) => on(-0.98, y)), ...[-0.85, -0.5, -0.17, 0.17, 0.5, 0.85].map((a) => on(a, 1.832)), ...[1.79, 1.75, 1.70, 1.65, 1.60].map((y) => on(0.98, y))]; t.tube(edge, 0.0145, trim, 'head', 7); };

export const OUTFITS = {
  // ---- a white hood, pink sleeves, and goggles with very big eyes. Takes after Spider-Gwen
  nightsilk: { hair: '#d9b56a', tip: '#ea6fa6', deck: 'thread', under: 'tuck', gloves: WHITE, boots: q('#23b3ad'), hood: () => WHITE,
    jacket: (x, y, z) => (y > 1.36 - (z > 0 ? 0.5 : 0.2) * Math.max(0, 0.13 - Math.abs(x)) || Math.abs(x) > 0.165 ? WHITE : BLACK), sleeves: (x) => (Math.abs(x) > 0.40 ? q('#e0317f') : WHITE), hips: () => BLACK, legs: () => BLACK,
    sew(t, k) {
      for (const s of side) for (const x of [0.46, 0.53, 0.60, 0.66]) t.add(new THREE.TorusGeometry(0.069 - (x - 0.46) * 0.05, 0.0035, 5, 18).rotateY(Math.PI / 2).translate(s * x, armLine(x), 0), '#f7c3da', with_(t, 'SLEEVES'), 0); // thread round and round her sleeves
      const on = k.mask !== 'off', y = on ? 1.712 : 1.823, z = on ? 0.106 : 0.112;
      lenses(t, { x: 0.047, y, z, r: 0.039, rim: '#e0317f', glass: '#ffffff', tall: 0.86, wide: 1.16, tilt: 0.3, turn: 0.46 }); t.box([0.03, 0.01, 0.01], [0, y - 0.004, z + 0.017], '#e0317f', 'head');
      if (on) t.shell(WHITE, () => 1.612, { thick: 0.012, top: -0.30, rings: 3, jitter: 0, from: -1.35, to: 1.35 }); // pulled up over her nose
    },
    crown(t) { hoodUp(t, WHITE, '#e0317f'); } },

  // ---- horns, black and embers, and spikes on the side you shouldn't hug. Takes after Magik
  ember: { hair: '#dcb866', deck: 'soulsword', hood: () => q('#c8431f'), gloves: BLACK, boots: BLACK, under: false,
    jacket: (x, y, z) => (y < 1.075 ? q('#c8431f') : BLACK), sleeves: (x) => (Math.abs(x) > 0.60 ? q('#c8431f') : Math.abs(x) > 0.40 && Math.abs(x) < 0.45 ? q('#8f8a9c') : BLACK), hips: () => BLACK, legs: (x, y) => (y < 0.24 ? q('#c8431f') : Math.abs(y - 0.5) < 0.05 ? q('#8f8a9c') : BLACK),
    sew(t) {
      for (const y of [1.13, 1.19, 1.25]) chevron(t, y, '#a49fb2', 0.0065, 0.55, 0.13);
      for (let i = 0; i < 3; i++) t.ball(0.090 - i * 0.011, [0.165 + i * 0.052, 1.424 - i * 0.028, -0.008], i % 2 ? '#3a3542' : '#2a2630', 'upper_arm.L', [1, 0.66, 1.1], 1);
      for (let i = 0; i < 4; i++) for (const z of [-0.055, 0, 0.055]) { const l = (0.15 - 0.018 * i) * (z ? 0.8 : 1); t.add(new THREE.ConeGeometry(0.02, l, 6).translate(0, l / 2, 0).rotateX(z * 9).rotateZ(-0.30 - i * 0.3).translate(0.15 + i * 0.045, 1.455 - i * 0.022, z - 0.008), '#8f8a9c', 'upper_arm.L', 0.05); }
    },
    crown(t) {
      t.shell(q('#232028'), (a) => 1.786 - 0.02 * a, { thick: 0.04, top: 0.68, rings: 2, jitter: 0 });
      for (const s of side) { t.tube([[s * 0.070, 1.825, 0.055], [s * 0.115, 1.880, 0.055], [s * 0.165, 1.915, 0.035], [s * 0.205, 1.965, 0.000], [s * 0.200, 2.02, -0.02]], [0.023, 0.022, 0.017, 0.010, 0.002], '#3b3644', 'head', 8); t.tube([[s * 0.108, 1.800, 0.010], [s * 0.158, 1.805, 0.015], [s * 0.185, 1.765, 0.035], [s * 0.172, 1.72, 0.065]], [0.019, 0.017, 0.011, 0.002], '#5a5266', 'head', 8); }
      t.add(new THREE.OctahedronGeometry(0.019).scale(0.8, 1.3, 0.5).translate(0, 1.812, 0.146), '#ff8a3c', 'head', 0);
    } },

  // ---- pink, white, too many pouches, and a shark for a hat. Takes after Gwenpool
  playertwo: { hair: '#ecc95f', tip: '#ef6aa4', deck: 'arcade', under: true, gloves: WHITE, boots: q('#ec5f9c'), hood: () => WHITE,
    jacket: (x, y) => (Math.abs(x) < 0.062 ? WHITE : q('#ec5f9c')), sleeves: (x) => (Math.abs(x) < 0.30 ? q('#ec5f9c') : Math.abs(x) > 0.5 && Math.abs(x) < 0.58 ? q('#f0752e') : WHITE), hips: () => WHITE, legs: (x, y) => (y < 0.44 && Math.floor(y / 0.06) % 2 ? q('#ec5f9c') : WHITE),
    sew(t) { belt(t, 1.082, 0.017, '#f0752e'); for (const x of [-0.128, -0.068, 0.068, 0.128]) pouch(t, x, 1.075, '#f0752e', '#c9531a'); t.box([0.05, 0.05, 0.02], [0, 1.082, reach(t, 0, 1.082) + 0.016], '#f4d04a', 'spine'); },
    crown(t) {
      const BLUE = q('#6fb3d6'), low = (a) => 1.80 - 0.075 * THREE.MathUtils.smoothstep(a, 0.7, 1.5); t.shell(BLUE, low, { thick: 0.034, rings: 5, jitter: 0.02 }); // its mouth is open round her face
      t.add(new THREE.SphereGeometry(0.082, 16, 10).scale(1.0, 0.50, 1.0).translate(0, 1.838, 0.092), BLUE, 'head', 0.05).add(new THREE.SphereGeometry(0.072, 14, 8).scale(1.0, 0.32, 1.0).translate(0, 1.812, 0.092), '#f3f5f7', 'head', 0.02);
      for (let i = -3; i <= 3; i++) { const a = i * 0.36; t.add(new THREE.ConeGeometry(0.010, 0.024, 4).rotateX(Math.PI).translate(Math.sin(a) * 0.069, 1.795, 0.092 + Math.cos(a) * 0.069), '#ffffff', 'head', 0); }
      for (const s of side) { t.ball(0.013, [s * 0.066, 1.856, 0.125], '#17171c', 'head', [0.8, 1.1, 0.8], 2).ball(0.004, [s * 0.071, 1.862, 0.136], '#ffffff', 'head'); t.add(new THREE.ConeGeometry(0.034, 0.075, 4).scale(1, 1, 0.35).rotateZ(-s * 2.0).translate(s * 0.142, 1.745, -0.01), BLUE, 'head', 0.05); }
      t.add(new THREE.ConeGeometry(0.052, 0.12, 4).rotateY(Math.PI / 4).scale(0.3, 1, 1).rotateX(-0.5).translate(0, 1.925, -0.045), q('#5a9cc2'), 'head', 0.05);
    } },

  // ---- a science teacher, a very long way from home, and the friend he made there. Takes after Ryland Grace
  astronaut: { hair: null, deck: 'orbit', gloves: q('#f1ece2'), boots: q('#e6e3dc'), hood: () => q('#f1ece2'), wear: { hat: 'beanie', hatdye: '#7f9c86' }, under: true,
    jacket: (x, y) => (y > 1.27 && y < 1.33 ? q('#f1ece2') : y < 1.27 ? q('#e07a26') : q('#7f9c86')), sleeves: (x) => (Math.abs(x) > 0.38 && Math.abs(x) < 0.45 ? q('#f1ece2') : Math.abs(x) < 0.38 ? q('#7f9c86') : q('#e07a26')), hips: () => q('#e07a26'), legs: (x, y) => (Math.abs(y - 0.5) < 0.06 ? q('#f1ece2') : q('#e07a26')),
    sew(t) {
      lenses(t, { r: 0.036, y: 1.706, rim: '#2b2e38' }); t.box([0.022, 0.006, 0.006], [0, 1.712, 0.121], '#2b2e38', 'head'); for (const s of side) t.box([0.005, 0.006, 0.10], [s * 0.096, 1.716, 0.045], '#2b2e38', 'head');
      const at = [0.170, 1.478, 0.005], stone = ['#8a7360', '#74604f', '#9b846e']; // sat on her shoulder: five legs, no face, very good at sums
      t.ball(0.052, [at[0], at[1] + 0.025, at[2]], stone[0], 'shoulder.L', [1.1, 0.72, 1.1], 1); ring(5, (a, i) => { const c = Math.sin(a + 0.4), d = Math.cos(a + 0.4); t.tube([[at[0] + c * 0.04, at[1] + 0.028, at[2] + d * 0.04], [at[0] + c * 0.074, at[1] + 0.036, at[2] + d * 0.074], [at[0] + c * 0.084, at[1] - 0.012 - 0.02 * Math.max(0, c), at[2] + d * 0.082]], [0.019, 0.018, 0.013], stone[1 + (i % 2)], 'shoulder.L', 6); }); t.ball(0.017, [at[0] - 0.012, at[1] + 0.058, at[2] + 0.02], '#d9a94c', 'shoulder.L', [1, 0.5, 1], 1);
      const z = reach(t, -0.09, 1.21) + 0.006; t.add(new THREE.CylinderGeometry(0.034, 0.034, 0.008, 20).rotateX(Math.PI / 2).translate(-0.09, 1.21, z), '#1f2f5c', 'chest', 0).box([0.044, 0.007, 0.006], [-0.09, 1.21, z + 0.004], '#f1ece2', 'chest', [0, 0, 0.5]).ball(0.008, [-0.082, 1.222, z + 0.004], '#e8b04a', 'chest', [1, 1, 0.5]);
    } },

  // ---- purple, and never misses. Takes after Kate Bishop
  foxbow: { hair: '#1f1b26', deck: 'arrows', gloves: BLACK, boots: q('#5b2f94'), hood: () => q('#5b2f94'), wear: { hat: 'headband', hatdye: '#7a3fc0' },
    jacket: (x, y, z) => { return y - (z > 0 ? 0.75 * Math.abs(x) : 0) > 1.24 ? q('#8b4fd0') : BLACK; }, sleeves: (x) => (Math.abs(x) < 0.30 ? q('#8b4fd0') : Math.abs(x) > 0.5 && Math.abs(x) < 0.62 ? q('#5b2f94') : BLACK), hips: () => BLACK, legs: (x, y) => (Math.abs(y - 0.5) < 0.075 ? q('#8b4fd0') : Math.abs(x) > 0.17 ? q('#5b2f94') : BLACK),
    sew(t) {
      lenses(t, { r: 0.036, y: 1.706, rim: '#3a2358', glass: '#b07cf0', tall: 0.9 }); t.box([0.022, 0.006, 0.006], [0, 1.712, 0.121], '#3a2358', 'head'); for (const s of side) t.box([0.005, 0.006, 0.10], [s * 0.096, 1.716, 0.045], '#3a2358', 'head');
      chevron(t, 1.235, '#f1eef2', 0.011); chevron(t, 1.195, '#a46cf0', 0.009); chevron(t, 1.160, '#6f3bb0', 0.008);
      // a quiver at her hip: there is a board on her back
      const go = (g) => g.rotateX(-0.28).rotateZ(0.10).translate(-0.245, 0.84, -0.02), hip = [['hips', 0.55], ['thigh.R', 0.45]]; t.add(go(new THREE.CylinderGeometry(0.050, 0.040, 0.30, 12)), '#4a2a78', hip, 0.05); for (const y of [0.14, 0.02, -0.13]) t.add(go(new THREE.CylinderGeometry(0.054 - (0.15 - y) * 0.03, 0.054 - (0.15 - y) * 0.03, 0.022, 12).translate(0, y, 0)), y > 0.1 ? '#f1eef2' : '#8b4fd0', hip, 0.03);
      for (const [x, z, h] of [[-0.018, 0.016, 0.02], [0.018, 0.012, 0.0], [0.0, -0.02, 0.03], [0.022, -0.02, 0.012]]) { t.add(go(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 5).translate(x, 0.20 + h, z)), '#cfc6d8', hip, 0); for (const r of [0, 1.571]) t.add(go(new THREE.BoxGeometry(0.026, 0.05, 0.003).rotateY(r).translate(x, 0.255 + h, z)), '#a46cf0', hip, 0.04); }
      belt(t, 1.078, 0.012, '#8b4fd0');
    } },

  // ---- hood up, lights down, and something dark round her hands. Takes after Raven
  raven: { hair: '#5b3f9e', deck: 'omen', under: 'tuck', gloves: q('#23264f'), boots: q('#2f3a86'), hood: () => q('#2f3a86'),
    jacket: (x, y, z) => (Math.abs(x) > 0.105 || z < 0 ? q('#2f3a86') : q('#1f2145')), sleeves: (x) => (Math.abs(x) > 0.56 ? q('#6a45b8') : q('#2f3a86')), hips: () => q('#1f2145'), legs: (x, y) => (y < 0.26 ? q('#2f3a86') : Math.abs(y - 0.5) < 0.05 ? q('#6a45b8') : q('#1f2145')),
    sew(t) {
      const gem = (x, y, r, to) => { const s = Math.cos(x / 0.17) < 0 ? -1 : 1, z = reach(t, x, y, s) + s * 0.016; t.ball(r * 1.3, [x, y, z], '#e2b13c', to(x, y, z), [1, 1, 0.45], 2).ball(r, [x, y, z + s * 0.007], '#e0243a', to(x, y, z), [1, 1, 0.55], 1); };
      belt(t, 1.082, 0.015, '#e2b13c'); for (const x of [-0.12, -0.06, 0, 0.06, 0.12]) gem(x, 1.082, x ? 0.015 : 0.021, with_(t));
      // what she does with her hands when she says the words
      for (const s of side) { for (let n = 0; n < 3; n++) { const c = Array.from({ length: 16 }, (_, i) => { const u = i / 15, a = u * 5 + n * 2.09, r = 0.078 - 0.030 * u; return [s * (0.66 + u * 0.20), armLine(0.74) + Math.cos(a) * r, 0.010 + Math.sin(a) * r]; }); t.tube(c, c.map((_, i) => 0.0135 * Math.sin(((i + 0.4) / 15.8) * Math.PI)), n ? '#8a4fe0' : '#17122b', bone('hand', s), 6); } }
    },
    crown(t) { hoodUp(t, q('#2f3a86'), '#6a45b8'); t.add(new THREE.ConeGeometry(0.075, 0.15, 7).rotateX(-0.75).translate(0, 1.905, -0.075), q('#2f3a86'), 'head', 0.05); t.add(new THREE.OctahedronGeometry(0.019).scale(0.8, 1.15, 0.5).translate(0, 1.782, 0.131), '#f0203c', 'head', 0); } },

  // ---- from another planet, very strong, very pleased to be here. Takes after Starfire
  starfire: { hair: '#e8391f', deck: 'bolts', under: true, gloves: q('#6528a6'), boots: q('#7431bd'), hood: () => q('#c9cede'), wear: { hat: 'headband', hatdye: '#c9cede' },
    jacket: (x, y) => (y > 1.38 ? q('#c9cede') : q('#7431bd')), sleeves: (x) => (Math.abs(x) > 0.52 ? q('#c9cede') : Math.abs(x) > 0.34 && Math.abs(x) < 0.40 ? q('#f08ac8') : q('#7431bd')), hips: () => q('#6528a6'), legs: (x, y) => (y < 0.26 ? q('#c9cede') : Math.abs(y - 0.5) < 0.055 ? q('#f08ac8') : q('#7431bd')),
    sew(t) {
      belt(t, 1.082, 0.016, '#c9cede'); t.ball(0.026, [0, 1.082, reach(t, 0, 1.082) + 0.018], '#3df06a', 'spine', [1.2, 0.9, 0.5], 1);
      // hair down to her waist, over the hood: the lower, the more it goes with her back
      for (let i = -4; i <= 4; i++) for (const back of [0, 1]) { if (back && Math.abs(i) === 4) continue; const x = i * 0.026, end = 1.10 + 0.02 * Math.abs(i) + 0.05 * ((i + 9 + back) % 3), d = back * 0.022; t.tube([[x * 0.7, 1.885, -0.030 - d], [x * 0.9, 1.84, -0.098 - d], [x * 1.0, 1.75, -0.135 - d], [x * 1.25, 1.62, -0.185 - d], [x * 1.5, 1.48, -0.232 - d], [x * 1.65, 1.34, -0.215 - d], [x * 1.75, (1.34 + end) / 2, -0.190 - d], [x * 1.6 + 0.012 * ((i & 1) ? 1 : -1), end, -0.185 - d]], [0.016, 0.026, 0.028, 0.030, 0.030, 0.027, 0.020, 0.003], back ? '#e8391f' : '#c42a18', (_, y) => { const u = THREE.MathUtils.smoothstep(y, 1.42, 1.66); return [['head', u], ['chest', 1 - u]]; }, 7); }
      // starbolts
      for (const s of side) { const x = s * 0.775, y = armLine(0.775) - 0.012, h = bone('hand', s); t.ball(0.070, [x, y, 0.014], '#3df06a', h, [1.05, 1, 1], 2).ball(0.050, [x + s * 0.032, y, 0.014], '#d2ffd0', h, [1, 1, 1], 2); ring(9, (a, i) => t.add(new THREE.ConeGeometry(0.026, 0.12 + 0.05 * (i % 3), 5).rotateZ(s * 1.571).rotateX(0).translate(x - s * (0.055 + 0.02 * (i % 3)), y + Math.cos(a) * 0.052, 0.014 + Math.sin(a) * 0.052), i % 3 ? '#3df06a' : '#a8ffb0', h, 0)); }
    },
    crown(t) { t.add(new THREE.OctahedronGeometry(0.022).scale(1, 1.1, 0.5).translate(0, 1.820, 0.131), '#3df06a', 'head', 0); } },

  // ---- blue wraps, white fur, and the water does as she says. Mostly. Takes after Katara
  tidecaller: { hair: '#4a2a1a', deck: 'tide', body: true, bald: true, made: () => 'tidecaller' },

  // ---- the same, from the cold end of the world: a parka, fur wherever there is an edge, and her own water with her
  tidewinter: { hair: '#4a2a1a', deck: 'tide', gloves: q('#8a5a3a'), boots: q('#7a4a2c'), hood: () => q('#2f56b8'),
    jacket: (x, y, z) => (y < 1.075 ? q('#8fc0ea') : z > 0 && Math.abs(x) < 0.055 ? q('#8fc0ea') : q('#2f56b8')), sleeves: (x) => (Math.abs(x) > 0.34 && Math.abs(x) < 0.42 ? q('#8fc0ea') : q('#2f56b8')), hips: () => q('#223f8c'), legs: (x, y) => (y > 0.42 && y < 0.50 ? q('#8fc0ea') : q('#223f8c')),
    sew(t) {
      const j = with_(t), h = with_(t, 'HOOD'); fur(t, ring(26, (a) => [Math.sin(a) * 0.135, 1.555 - 0.045 * Math.cos(a), -0.005 + Math.cos(a) * 0.115]), 0.030, h);
      fur(t, ring(26, (a) => [Math.sin(a) * 0.172, 1.062, (Math.cos(a) > 0 ? reach(t, 0, 1.062) : -reach(t, 0, 1.062, -1)) * Math.cos(a)]), 0.021, j);
      for (const s of side) { fur(t, ring(11, (a, i) => [s * (0.690 + 0.004 * (i % 3)), armLine(0.69) + 0.052 * Math.cos(a), 0.052 * Math.sin(a)]), 0.023, bone('hand', s)); fur(t, ring(12, (a) => { const m = t.leg(0.23); return [s * (m.x + Math.cos(a) * 0.088), 0.235, m.z + Math.sin(a) * 0.092]; }), 0.027, bone('shin', s)); }
      // the skin she carries water in, and some of it out for a walk
      const hip = [['hips', 0.7], ['thigh.R', 0.3]]; t.ball(0.062, [-0.215, 0.885, 0.075], '#8a5a34', hip, [0.8, 1.15, 0.62], 2).add(new THREE.CylinderGeometry(0.014, 0.020, 0.04, 10).translate(-0.215, 0.968, 0.075), '#6b4022', hip, 0).ball(0.017, [-0.215, 0.993, 0.075], '#8fc0ea', hip); belt(t, 1.10, 0.014, '#8a5a34');
      const curl = Array.from({ length: 34 }, (_, i) => { const u = i / 33, a = u * 14, x = 0.655 - u * 0.20, r = 0.090 + 0.014 * Math.sin(u * 3.14); return [x, armLine(x) + Math.cos(a) * r, Math.sin(a) * r]; }); t.tube(curl, curl.map((_, i) => 0.0125 * Math.sin(Math.min(1, (i + 1) / 9) * 1.571) * Math.min(1, (34 - i) / 7)), '#a9e2fa', 'forearm.L', 7);
    },
    crown(t) { for (const s of side) { t.tube([[s * 0.045, 1.832, 0.098], [s * 0.098, 1.80, 0.092], [s * 0.118, 1.735, 0.072], [s * 0.108, 1.695, 0.022], [s * 0.095, 1.71, -0.03]], [0.010, 0.013, 0.013, 0.012, 0.009], '#4a2a1a', 'head', 7); t.add(new THREE.CylinderGeometry(0.0185, 0.0185, 0.030, 10).rotateZ(s * 0.35).translate(s * 0.113, 1.758, 0.080), '#4f9be0', 'head', 0.03); } } },

  // ---- business
  suit: { hair: null, deck: 'profits', gloves: q('#23232a'), boots: q('#1f1c20'), hood: () => q('#f1eef2'),
    jacket: (x, y, z) => (z > 0 && Math.abs(x) < 0.02 + 0.34 * (y - 1.17) ? WHITE : q('#4a4f5e')), sleeves: (x) => (Math.abs(x) > 0.635 ? WHITE : q('#4a4f5e')), hips: () => q('#4a4f5e'), legs: () => q('#4a4f5e'),
    sew(t) {
      for (const s of side) { strip(t, [[s * 0.115, 1.44, 0.020], [s * 0.082, 1.33, 0.034], [s * 0.022, 1.155, 0.012]], '#343844', { lift: 0.008 }); for (const f of [1, -1]) for (const x of f > 0 ? [0.095, 0.128] : [0.03, 0.08, 0.125]) strip(t, [[s * x, f > 0 ? 1.27 : 1.36, 0.0026], [s * x, 1.085, 0.0026]], '#b9bfd0', { side: f, lift: 0.004, puff: 0, across: 1 }); }
      strip(t, [[0, 1.432, 0.026], [0, 1.395, 0.015], [0, 1.20, 0.036], [0, 1.135, 0.004]], (y) => (Math.floor((y + 0.004) / 0.032) % 3 ? q('#c2273a') : q('#8f1a2a')), { lift: 0.014, puff: 0.012, step: 0.016 }); // a puffer tie
      const z = reach(t, 0.118, 1.285) + 0.012; t.box([0.045, 0.02, 0.006], [0.128, 1.285, z], '#f1eef2', 'chest', [0, 0.25, 0.1]).box([0.018, 0.018, 0.006], [0.118, 1.299, z], '#f1eef2', 'chest', [0, 0.25, 0.78]);
    },
    crown(t) { t.thing('headphones', '#23232a'); t.tube([[0.118, 1.705, 0.03], [0.120, 1.665, 0.075], [0.085, 1.645, 0.122], [0.040, 1.648, 0.142]], 0.005, '#23232a', 'head', 6).ball(0.013, [0.036, 1.648, 0.143], '#c2273a', 'head', [1.3, 0.9, 0.9], 1); } }, // on a call. Always

  // ---- her excellency
  president: { hair: null, deck: 'ballot', under: true, gloves: WHITE, boots: q('#1f1c20'), hood: () => q('#e2b13c'), wear: { hat: 'flaps', hatdye: '#24408f' },
    jacket: (x, y) => (y < 1.045 ? q('#e2b13c') : q('#24408f')), sleeves: (x) => (Math.abs(x) > 0.58 && Math.abs(x) < 0.63 ? q('#e2b13c') : q('#24408f')), hips: () => q('#24408f'), legs: (x) => (Math.abs(x) > 0.185 ? q('#e2b13c') : q('#24408f')),
    sew(t) {
      const path = [[0.155, 1.455], [0.05, 1.29], [-0.07, 1.15], [-0.15, 1.085]], off = (x, y) => Math.min(...path.slice(1).map((b, i) => { const a = path[i], X = b[0] - a[0], Y = b[1] - a[1], u = THREE.MathUtils.clamp(((x - a[0]) * X + (y - a[1]) * Y) / (X * X + Y * Y), 0, 1); return Math.hypot(a[0] + X * u - x, a[1] + Y * u - y); })); // over her shoulder and down to her hip
      for (const f of [1, -1]) strip(t, path.map(([x, y]) => [x, y, 0.042]), (y, x) => q(off(x, y) < 0.015 ? '#f5f3ee' : '#6fb7dc'), { side: f, lift: 0.012, puff: 0.003, across: 6 });
      for (const s of side) { t.ball(0.078, [s * 0.185, 1.438, -0.006], '#e2b13c', bone('shoulder', s), [1.1, 0.30, 0.95], 2); ring(12, (a) => { if (Math.sin(a) * 1 > -0.35) t.box([0.012, 0.036, 0.012], [s * (0.185 + Math.sin(a) * 0.082), 1.418, -0.006 + Math.cos(a) * 0.072], '#f0cf6a', bone('shoulder', s)); }); }
      const x = -0.10, y = 1.115, z = reach(t, x, y) + 0.026, h = with_(t)(x, y, z); for (const [dx, r] of [[-0.018, 0.2], [0.018, -0.2]]) t.box([0.024, 0.075, 0.005], [x + dx, y - 0.055, z - 0.004], '#6fb7dc', h, [0, 0, -r]); // the pig's own order, first class
      ring(12, (a) => t.ball(0.013, [x + Math.sin(a) * 0.036, y + Math.cos(a) * 0.036, z], '#e2b13c', h, [1, 1, 0.5])); t.add(new THREE.CylinderGeometry(0.034, 0.034, 0.012, 20).rotateX(Math.PI / 2).translate(x, y, z + 0.002), '#f29bb8', h, 0).ball(0.015, [x, y - 0.006, z + 0.009], '#d9607f', h, [1.2, 0.85, 0.5], 1); for (const s of side) t.ball(0.0045, [x + s * 0.016, y + 0.012, z + 0.009], '#23151a', h).ball(0.0032, [x + s * 0.006, y - 0.006, z + 0.017], '#7a2c44', h);
    },
    crown(t) { const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.0115 : 0.027, a = i * 0.6283; star[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } t.add(new THREE.ExtrudeGeometry(star, { depth: 0.008, bevelEnabled: false }).rotateX(-0.25).translate(0, 1.832, 0.128), '#f0c850', 'head', 0.03); } },

  // ---- the beach, in the snow
  bikini: { hair: '#2b2024', deck: 'surf', body: true, bald: true, made: () => 'bikini' },

  // ---- herself, before the glow-up: the first model there was of her (old.js)
  retro: { hair: null, deck: 'peaks', body: true, bald: true, old: true, earless: () => true },

  // ---- a very small dinosaur
  dinosaur: { hair: null, deck: 'fossils', under: true, gloves: q('#5fae4b'), boots: q('#4b9440'), hood: () => q('#f08a3c'),
    jacket: (x, y, z) => (z > 0.02 && Math.abs(x) < 0.115 - Math.abs(y - 1.17) * 0.18 ? (Math.floor(y / 0.06) % 2 ? q('#f1e3a2') : q('#e2cf80')) : q('#5fae4b')), sleeves: (x) => (Math.abs(x) > 0.60 ? q('#458c3c') : q('#5fae4b')), hips: () => q('#5fae4b'), legs: (x, y) => (y < 0.22 || Math.abs(y - 0.5) < 0.05 ? q('#458c3c') : q('#5fae4b')),
    sew(t) {
      const tail = [[0, 0.93, -0.10], [0, 0.86, -0.21], [0, 0.75, -0.33], [0, 0.67, -0.46], [0, 0.66, -0.58], [0, 0.71, -0.68]]; t.tube(tail, [0.105, 0.098, 0.080, 0.056, 0.032, 0.008], q('#5fae4b'), 'hips', 12);
      tail.slice(1, 5).forEach(([, y, z], i) => t.add(new THREE.ConeGeometry(0.036 - i * 0.005, 0.085 - i * 0.012, 4).rotateX(-0.75 + i * 0.25).translate(0, y + [0.112, 0.092, 0.068, 0.046][i], z - 0.02), '#f08a3c', 'hips'));
      for (const s of side) for (const z of [-0.028, 0, 0.028]) t.add(new THREE.ConeGeometry(0.010, 0.034, 5).rotateZ(-s * 1.75).translate(s * 0.815, 1.247, z), '#fbf4dc', bone('fingers', s));
    },
    crown(t) {
      const G = q('#5fae4b'), low = (a) => 1.80 - 0.09 * THREE.MathUtils.smoothstep(a, 0.7, 1.5); t.shell(G, low, { thick: 0.036, rings: 5, jitter: 0.02 });
      t.add(new THREE.SphereGeometry(0.078, 16, 10).scale(1.0, 0.52, 1.1).translate(0, 1.846, 0.115), G, 'head', 0.05).add(new THREE.SphereGeometry(0.070, 14, 8).scale(1.0, 0.30, 1.08).translate(0, 1.818, 0.113), '#f1e3a2', 'head', 0.02);
      for (let i = -3; i <= 3; i++) { const a = i * 0.36; t.add(new THREE.ConeGeometry(0.010, 0.024, 4).rotateX(Math.PI).translate(Math.sin(a) * 0.068, 1.802, 0.113 + Math.cos(a) * 0.074), '#fbf4dc', 'head', 0); }
      for (const s of side) t.ball(0.030, [s * 0.056, 1.895, 0.070], G, 'head', [1, 1, 1], 2).ball(0.021, [s * 0.062, 1.900, 0.086], '#ffffff', 'head', [1, 1.1, 0.8], 2).ball(0.012, [s * 0.063, 1.901, 0.101], '#17171c', 'head', [0.9, 1.1, 0.6], 1).ball(0.006, [s * 0.022, 1.874, 0.190], '#2f6a2c', 'head', [1, 0.7, 0.7]);
      for (const [y, z, r] of [[1.905, 0.0, -0.1], [1.875, -0.075, -0.8], [1.805, -0.125, -1.35], [1.725, -0.135, -1.6]]) t.add(new THREE.ConeGeometry(0.033, 0.08, 4).rotateX(r).translate(0, y, z), '#f08a3c', 'head');
    } },
};
