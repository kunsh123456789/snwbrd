import * as THREE from 'three';
import { SKIN, torso, arms, legs, front, patch, band, skirt, sheet, onBody } from './body.js';

/**
 * The hidden outfits: all her own, worn in place of her winter clothes (`body`), each behind something to find (eggs.js).
 * `gloves` and `boots` dye those; `sew(t, look)` makes the rest, and returns where the things on her head begin.
 */
const q = (c) => new THREE.Color(c), { lerp } = THREE.MathUtils, side = [-1, 1], bone = (n, s) => `${n}.${s > 0 ? 'L' : 'R'}`;
const cone = (r, h, tilt, at, sides = 5) => new THREE.ConeGeometry(r, h, sides).rotateZ(tilt).translate(...at);
const disc = (r, h, at, sides = 14) => new THREE.CylinderGeometry(r, r, h, sides).rotateX(Math.PI / 2).translate(...at);
const chest = (x, y, out = 0) => front(y, x) + out;
/** Bare hands, where a costume has none on: her own gloves, in the colour of her skin. */
const BARE = SKIN;
/** A pair of shades: on her nose, or pushed up. */
const shades = (t, frame, lens, y = 1.708, z = 0.103, tip = 0) => { for (const s of side) t.add(new THREE.CylinderGeometry(0.034, 0.034, 0.012, 14).scale(1.14, 1, 1.05).rotateX(Math.PI / 2 + tip).rotateY(s * 0.42).translate(s * 0.043, y, z), lens, 'head', 0.05).box([0.006, 0.008, 0.115], [s * 0.093, y + 0.014, z - 0.063], frame, 'head'); t.box([0.03, 0.008, 0.008], [0, y + 0.014, z + 0.013], frame, 'head'); };
/** A jacket with lapels, a shirt and a tie: what a suit is made of. */
function suit(t, { cloth, lapel, shirt, tie, buttons, stripe = null }) {
  const wool = (y, x) => (stripe && Math.abs(((x * 40) % 1 + 1) % 1 - 0.5) < 0.07 ? stripe : cloth);
  legs(t, (y, way) => (stripe && Math.abs(((way * 3) % 1 + 1) % 1 - 0.5) < 0.1 ? stripe : cloth), { to: 0.13, out: 0.014, flare: 0.012 }); torso(t, cloth, { to: 1.0, out: 0.012 });
  torso(t, shirt, { from: 1.0, to: 1.47, out: 0.004 });
  torso(t, wool, { from: 0.95, to: 1.455, out: 0.018, sides: 28 }); skirt(t, cloth, { top: 0.97, to: 0.83, wide: 0.188, gap: 0.16 });
  arms(t, wool, { from: 0.08, to: 0.655, out: 0.013, flare: 0.004 }); arms(t, shirt, { from: 0.64, to: 0.68, out: 0.011 });
  const v = [[1.462, 0.052], [1.42, 0.045], [1.36, 0.034], [1.30, 0.022], [1.23, 0.004]];
  patch(t, v.map(([y, w]) => [-w, -w / 3, w / 3, w].map((x) => [x, y])), shirt, { out: 0.021 });
  patch(t, [[1.452, 0.013], [1.435, 0.010], [1.36, 0.014], [1.28, 0.017], [1.235, 0.006]].map(([y, w]) => [[-w, y], [0, y], [w, y]]), tie, { out: 0.026 }); t.ball(0.013, [0, 1.447, chest(0, 1.447, 0.024)], tie, 'chest', [1.1, 0.8, 0.6]);
  for (const s of side) patch(t, [[1.468, 0.05, 0.078], [1.42, 0.044, 0.09], [1.37, 0.034, 0.088], [1.355, 0.032, 0.07], [1.30, 0.02, 0.05], [1.225, 0.002, 0.012]].map(([y, a, b]) => [[s * a, y], [s * b, y]]), lapel, { out: 0.027 });
  for (const y of [1.19, 1.12, 1.05]) t.ball(0.0085, [0.012, y, chest(0.012, y, 0.021)], buttons, onBody, [1, 1, 0.5], 0);
  for (const s of side) t.box([0.062, 0.010, 0.006], [s * 0.088, 1.03, chest(s * 0.088, 1.03, 0.024)], lapel, 'hips', [0, s * 0.6, 0]);
  t.add(sheet([[1.505, 0.056, 0.060], [1.472, 0.072, 0.070]].map(([y, w, d]) => Array.from({ length: 13 }, (_, i) => { const a = 0.28 + (i / 12) * 5.72; return [Math.sin(a) * w, y, Math.cos(a) * d + 0.004]; }))), shirt, () => [['chest', 0.7], ['neck', 0.3]], 0.02);
}

export const OUTFITS = {
  // ---- a hero with a hood who spins amber thread
  nightsilk: { hair: null, deck: 'thread', body: true, gloves: q('#e59a2b'), boots: q('#1d3f46'), tuck: 'tuck',
    sew(t, l) {
      const TEAL = q('#17606b'), DEEP = q('#10323b'), AMBER = q('#eda233'), PALE = q('#f6e3bd');
      const thread = (pts, r = 0.0042) => t.tube(pts.map(([x, y]) => [x, y, front(y, x) + 0.004]), r, AMBER, onBody, 5);
      torso(t, (y, x) => (Math.abs(x) > 0.088 ? DEEP : TEAL), { sides: 32, vary: 0.02 });
      for (const a of [-1.05, -0.62, -0.2, 0.2, 0.62, 1.05]) thread(Array.from({ length: 9 }, (_, i) => { const r = 0.02 + i * 0.036 * (1 - 0.32 * Math.abs(a)); return [Math.sin(a) * r * 0.62, 1.13 + Math.cos(a) * r]; })); for (const r of [0.10, 0.175, 0.25]) thread(Array.from({ length: 13 }, (_, i) => { const a = -1.05 + i * 0.175, k = r * (1 - 0.32 * Math.abs(a)) * (1 - 0.05 * Math.sin(i * 1.5708) ** 2); return [Math.sin(a) * k * 0.62, 1.13 + Math.cos(a) * k]; })); thread([[0, 1.13], [0, 1.08], [0, 1.02]]);
      arms(t, (y, x) => { const a = Math.abs(x); return a > 0.46 ? (a % 0.05 < 0.012 ? DEEP : AMBER) : a > 0.24 && a < 0.26 ? AMBER : DEEP; }, { to: 0.68, out: 0.002, sides: 16 });
      legs(t, (y, way) => (y < 0.5 ? (y > 0.47 ? AMBER : DEEP) : way > 0.8 ? AMBER : TEAL), { out: 0.003 }); band(t, 1.0, 0.03, AMBER, 0.012); t.ball(0.026, [0, 1.0, chest(0, 1.0, 0.012)], PALE, 'hips', [1, 1, 0.5]);
      // a short cape in points, like a moth at rest
      for (const s of side) t.add(sheet([[1.46, 0.02, 0.10], [1.40, 0.015, 0.17], [1.28, 0.012, 0.19], [1.12, 0.01, 0.17], [0.97, 0.008, 0.06]].map(([y, a, b], j) => [0, 0.33, 0.66, 1].map((k) => [s * lerp(a, b, k), y - 0.03 * k * j * (k < 1 ? 0.4 : -0.2), -0.115 - j * 0.014 + 0.03 * k * k]))), (y, x) => (Math.hypot(Math.abs(x) - 0.10, y - 1.24) < 0.032 ? PALE : Math.hypot(Math.abs(x) - 0.10, y - 1.24) < 0.055 ? AMBER : DEEP), 'chest', 0.04);
      t.round([[1.55, 0.085, 0.09, -0.012], [1.50, 0.115, 0.115, -0.008], [1.455, 0.142, 0.118, -0.004]], AMBER, () => [['chest', 0.75], ['neck', 0.25]], { sides: 14, gap: 0.6 });
      const from = t.list.length;
      if (l.mask === 'on') {
        t.shell(q('#1a4b55'), () => 1.61, { thick: 0.014, rings: 9, sides: 24, jitter: 0 });
        for (const s of side) { for (const [x, y, r] of [[0.041, 1.705, 0.027], [0.026, 1.757, 0.013]]) t.add(disc(r + 0.007, 0.012, [s * x, y, 0.121 - x * 0.25]).translate(0, 0, 0), DEEP, 'head', 0).add(disc(r, 0.016, [s * x, y, 0.123 - x * 0.25]), PALE, 'head', 0); } // four round eyes
        t.box([0.008, 0.05, 0.006], [0, 1.635, 0.124], AMBER, 'head');
      }
      t.add(sheet(Array.from({ length: 10 }, (_, j) => { const k = j / 9, y = 1.925 - 0.435 * k ** 1.2, fall = 1 + 0.16 * Math.max(0, (1.62 - y) / 0.13), up = Math.sqrt(Math.max(0, 1 - ((y - 1.745) / 0.19) ** 2)), w = y > 1.745 ? up : 1; return Array.from({ length: 19 }, (_, i) => { const g = 0.80 + 0.12 * Math.sin(k * 3.14), a = g + (i / 18) * (6.28319 - 2 * g); return [Math.sin(a) * (0.118 * w + 0.004) * fall, y, Math.cos(a) * (0.140 * w + 0.004) - 0.004]; }); })), (y, x, z) => (z > 0.055 ? AMBER : TEAL), 'head', 0.04);
      for (const s of side) t.tube([[s * 0.03, 1.905, 0.05], [s * 0.055, 1.965, 0.06], [s * 0.10, 2.0, 0.045], [s * 0.135, 1.985, 0.03]], [0.006, 0.005, 0.005, 0.011], AMBER, 'head', 5); // feelers
      return from;
    } },

  // ---- a sorceress who keeps the fire in
  ember: { hair: '#c8481c', tip: '#ffb24a', deck: 'emberglass', body: true, gloves: q('#2a1c20'), boots: q('#2a1c20'),
    sew(t) {
      const COAL = q('#2b2026'), CHAR = q('#1b1418'), GLOW = q('#ff8a2a'), HOT = q('#ffd06a'), GLASS = q('#e4551f');
      const crack = (y, x, z) => { const k = Math.sin(x * 47 + y * 31) + Math.sin(y * 58 - z * 33) + Math.sin(x * 21 - y * 17 + z * 40); return Math.abs(k) < 0.13 ? GLOW : COAL; };
      legs(t, (y, way, z) => (y < 0.52 ? CHAR : Math.abs(Math.sin(y * 61 + way * 5)) < 0.09 ? GLOW : COAL), { out: 0.004 }); torso(t, crack, { out: 0.005, sides: 40 });
      arms(t, (y, x) => (Math.abs(x) > 0.44 ? CHAR : COAL), { to: 0.68, out: 0.005 });
      skirt(t, (y, x, z) => (y < 0.50 ? HOT : y < 0.56 ? GLOW : y < 0.63 ? GLASS : COAL), { top: 1.02, to: 0.42, wide: 0.27, gap: 1.5, zig: 0.05, sides: 26 });
      band(t, 1.055, 0.06, GLASS, 0.018); t.add(new THREE.OctahedronGeometry(0.034).scale(1, 1.2, 0.5).translate(0, 1.055, chest(0, 1.055, 0.024)), HOT, 'spine', 0.05);
      patch(t, [[1.42, 0.012], [1.36, 0.045], [1.30, 0.03], [1.22, 0.004]].map(([y, w]) => [[-w, y], [0, y], [w, y]]), GLOW, { out: 0.012 });
      // glass plates on one shoulder, a flame along the arm
      for (let i = 0; i < 4; i++) t.add(new THREE.OctahedronGeometry(0.085 - i * 0.009).scale(0.8, 0.55, 1).rotateZ(-0.5 - i * 0.12).translate(0.165 + i * 0.047, 1.435 - i * 0.028, 0), i % 2 ? HOT : GLASS, bone('upper_arm', 1), 0.12);
      for (let i = 0; i < 3; i++) t.add(cone(0.022, 0.12, -0.5 - i * 0.2, [0.15 + i * 0.05, 1.52 - i * 0.025, -0.02]), GLOW, bone('upper_arm', 1));
      for (const s of side) { for (const x of [0.49, 0.56, 0.63]) t.add(new THREE.CylinderGeometry(0.047, 0.043, 0.018, 9).rotateZ(Math.PI / 2).translate(s * x, 1.335 - (x - 0.49) * 0.12, 0), GLASS, bone('forearm', s)); }
      t.add(sheet([[1.60, 0.105, 0.105], [1.53, 0.088, 0.09], [1.46, 0.118, 0.098]].map(([y, w, d], j) => Array.from({ length: 17 }, (_, i) => { const a = 0.85 + (i / 16) * 4.58; return [Math.sin(a) * w, y + (j ? 0 : 0.028 * (i % 2)), Math.cos(a) * d - 0.012]; }))), (y) => (y > 1.575 ? GLOW : CHAR), () => [['chest', 0.8], ['neck', 0.2]], 0.05);
      const from = t.list.length; // a crown that burns
      t.shell(CHAR, (a) => 1.80 - 0.012 * a, { thick: 0.032, top: 0.67, rings: 2, jitter: 0 });
      for (let i = 0; i < 7; i++) { const a = -1.25 + i * 0.4167, h = [0.05, 0.075, 0.095, 0.135, 0.095, 0.075, 0.05][i]; t.add(new THREE.ConeGeometry(0.021, h, 5).translate(Math.sin(a) * 0.106, 1.81 + h / 2, Math.cos(a) * 0.13 - 0.004), i % 2 ? HOT : GLOW, 'head', 0.1); }
      return from;
    } },

  // ---- she knows somebody is holding the controls
  playertwo: { hair: '#f1f0f4', tip: '#8d5cf0', deck: 'arcade', body: true, gloves: q('#23212e'), boots: q('#b9f03c'),
    sew(t) {
      const LIME = q('#b9f03c'), VIO = q('#6a41d8'), INK = q('#23212e'), WHITE = q('#f3f1f8'), HEART = q('#ff4f6d');
      legs(t, (y, way) => (y < 0.47 ? (Math.floor(y / 0.035) % 2 ? LIME : INK) : way > 0.72 ? LIME : INK), { out: 0.006 });
      torso(t, (y, x) => (y < 0.98 ? INK : y > 1.395 || Math.abs(x) > 0.112 ? VIO : y < 1.09 && (Math.floor(x / 0.03 + 50) + Math.floor(y / 0.03)) % 2 ? VIO : WHITE), { out: 0.008, sides: 40 });
      arms(t, (y, x) => { const a = Math.abs(x); return a < 0.3 ? VIO : a < 0.33 ? LIME : a < 0.47 ? WHITE : INK; }, { to: 0.68, out: 0.01 });
      band(t, 0.985, 0.04, LIME, 0.016); for (const s of side) t.box([0.055, 0.06, 0.035], [s * 0.115, 0.955, 0.085], VIO, 'hips', [0, s * 0.6, 0]).box([0.055, 0.016, 0.04], [s * 0.115, 0.985, 0.085], LIME, 'hips', [0, s * 0.6, 0]);
      const px = 0.0165; ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'].forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') { const x = (i - 3) * px, y = 1.335 - j * px; t.box([px, px, 0.012], [x, y, chest(x, y, 0.010)], i === 1 && j === 1 ? WHITE : HEART, 'chest'); } })); // one life, on her chest
      ['####', '...#', '####', '#...', '####'].forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') { const x = (1.5 - i) * 0.026, y = 1.36 - j * 0.026; t.box([0.026, 0.026, 0.012], [x, y, front(y, x, -1) - 0.010], LIME, 'chest'); } })); // and a 2 on her back
      for (const s of side) { t.box([0.10, 0.10, 0.03], [s * 0.121, 0.50, 0.066], LIME, bone('shin', s), [0.1, 0, 0]).box([0.06, 0.05, 0.02], [s * 0.121, 0.50, 0.083], VIO, bone('shin', s), [0.1, 0, 0]); t.box([0.085, 0.05, 0.075], [s * 0.56, 1.35, 0], VIO, bone('forearm', s)).box([0.05, 0.012, 0.045], [s * 0.56, 1.379, 0], LIME, bone('forearm', s)); }
      const from = t.list.length; t.thing('headphones', '#6a41d8'); t.shell(VIO, () => 1.80, { thick: 0.034, top: 0.66, rings: 1, jitter: 0 }); t.add(new THREE.CylinderGeometry(0.122, 0.122, 0.05, 16, 1, true, -0.85, 1.7).scale(0.95, 1, 1.12).translate(0, 1.812, 0.002), LIME, 'head', 0.02);
      for (const [x, c] of [[-0.05, INK], [-0.017, INK], [0.017, INK], [0.05, HEART]]) t.box([0.016, 0.016, 0.01], [x, 1.812, 0.139 - Math.abs(x) * 0.2], c, 'head'); for (const s of side) t.add(cone(0.026, 0.075, -s * 0.3, [s * 0.062, 1.90, 0], 4), LIME, 'head');
      return from;
    } },

  // ---- a long way from home, and still marking homework
  astronaut: { hair: null, deck: 'orbit', body: true, gloves: q('#e8a02c'), boots: q('#d9d4c8'),
    sew(t) {
      const SUIT = q('#e9e3d4'), OCHRE = q('#e8a02c'), GREY = q('#8c96a0'), DARK = q('#39424c'), BLUE = q('#3b7fb0');
      const puff = (v, each) => (Math.abs(((v / each) % 1 + 1) % 1 - 0.5) < 0.07);
      legs(t, (y, way) => (y > 0.47 && y < 0.56 ? OCHRE : puff(y, 0.085) ? GREY : way > 0.85 ? BLUE : SUIT), { to: 0.10, out: 0.030, flare: 0.012 }); torso(t, (y, x) => (y > 1.38 ? OCHRE : puff(y, 0.12) && y < 1.16 ? GREY : SUIT), { to: 1.455, out: 0.028, sides: 30 });
      arms(t, (y, x) => { const a = Math.abs(x); return a < 0.17 ? OCHRE : puff(a, 0.082) ? GREY : a > 0.27 && a < 0.33 ? BLUE : SUIT; }, { from: 0.08, to: 0.67, out: 0.022 });
      band(t, 1.0, 0.045, DARK, 0.042); t.round([[1.525, 0.098, 0.104], [1.535, 0.122, 0.128], [1.495, 0.130, 0.136], [1.465, 0.112, 0.116]], GREY, () => [['chest', 1]], { sides: 18 });
      t.box([0.17, 0.115, 0.05], [0, 1.225, 0.155], DARK, 'chest').box([0.06, 0.035, 0.012], [-0.043, 1.25, 0.183], '#7fe0b0', 'chest'); for (const [x, c] of [[0.02, '#e2503e'], [0.045, '#e8c23c'], [0.07, '#59b86a']]) t.ball(0.0095, [x, 1.252, 0.182], c, 'chest', [1, 1, 0.8], 1); t.box([0.12, 0.012, 0.01], [0, 1.198, 0.183], GREY, 'chest');
      for (const s of side) t.tube([[s * 0.06, 1.19, 0.17], [s * 0.13, 1.14, 0.16], [s * 0.165, 1.2, 0.06], [s * 0.14, 1.28, -0.12]], 0.013, s > 0 ? OCHRE : BLUE, 'chest', 6);
      t.box([0.27, 0.36, 0.13], [0, 1.27, -0.205], SUIT, 'chest').box([0.20, 0.10, 0.03], [0, 1.36, -0.278], OCHRE, 'chest').box([0.20, 0.13, 0.03], [0, 1.19, -0.278], GREY, 'chest');
      t.box([0.058, 0.062, 0.008], [0.082, 1.355, chest(0.082, 1.355, 0.032)], BLUE, 'chest', [0, 0.45, 0]).ball(0.015, [0.084, 1.358, chest(0.084, 1.358, 0.038)], '#f2d06b', 'chest', [1, 1, 0.4]); for (const [i, c] of ['#e2503e', '#f1efe8', '#59b86a'].entries()) t.box([0.007, 0.06, 0.007], [-0.075 - i * 0.013, 1.36, chest(-0.075 - i * 0.013, 1.36, 0.036)], c, 'chest'); // a mission patch, and three pens
      const from = t.list.length; t.thing('headband', '#39424c'); for (const s of side) t.ball(0.030, [s * 0.112, 1.70, -0.005], '#e9e3d4', 'head', [0.5, 1, 1]); t.tube([[0.112, 1.69, 0.01], [0.105, 1.645, 0.07], [0.06, 1.625, 0.115]], 0.005, '#39424c', 'head', 5).ball(0.011, [0.057, 1.625, 0.117], '#e8a02c', 'head');
      return from;
    } },

  // ---- quick, russet, and never misses
  foxbow: { hair: '#6b3217', tip: '#f0dfc4', deck: 'arrows', body: true, gloves: q('#3a2620'), boots: q('#4a2e22'),
    sew(t) {
      const RUST = q('#bd4f1f'), CREAM = q('#f3e6cf'), BARK = q('#3c2821'), GOLD = q('#d2a044'), PINE = q('#28524a');
      legs(t, (y) => (y < 0.44 && Math.floor((y + 0.01) / 0.05) % 2 ? RUST : BARK), { out: 0.004 }); torso(t, (y, x, z) => (z > 0 && Math.abs(x) < 0.02 + Math.max(0, y - 1.12) * 0.24 ? CREAM : RUST), { out: 0.010, sides: 40 });
      arms(t, (y, x) => (Math.abs(x) > 0.42 ? BARK : Math.abs(x) > 0.38 ? GOLD : RUST), { to: 0.68, out: 0.008 }); skirt(t, (y) => (y < 0.775 ? CREAM : RUST), { top: 1.0, to: 0.72, wide: 0.205, gap: 0.45, zig: 0.035, sides: 22 });
      band(t, 1.04, 0.045, BARK, 0.020); t.add(new THREE.TorusGeometry(0.022, 0.006, 6, 14).translate(0, 1.04, chest(0, 1.04, 0.024)), GOLD, 'spine');
      patch(t, [[-0.10, 1.41, 1.45], [-0.03, 1.30, 1.335], [0.05, 1.18, 1.215], [0.105, 1.08, 1.12]].map(([x, a, b]) => [[x, a], [x + 0.01, b]]), BARK, { out: 0.022 }); // the strap of the quiver
      t.add(sheet([[1.475, 0.085, 0.10], [1.43, 0.165, 0.135], [1.36, 0.212, 0.150], [1.27, 0.232, 0.158]].map(([y, w, d], j) => Array.from({ length: 21 }, (_, i) => { const a = 0.55 + (i / 20) * 5.18; return [Math.sin(a) * w, y + (j === 3 ? 0.03 * (i % 2) : 0), Math.cos(a) * d - 0.012]; }))), (y) => (y < 1.31 ? CREAM : PINE), (x, y) => [['chest', 0.55], [bone('shoulder', x), 0.45]], 0.05);
      const m = new THREE.Matrix4().makeRotationZ(-0.42).setPosition(-0.03, 1.28, -0.215), put = (g, c) => t.add(g.applyMatrix4(m), c, 'chest', 0.06); put(new THREE.CylinderGeometry(0.052, 0.040, 0.42, 10), BARK); for (const y of [-0.14, 0.14]) put(new THREE.CylinderGeometry(0.056, 0.054, 0.028, 10).translate(0, y, 0), GOLD);
      for (const [x, z, c] of [[-0.02, 0.015, CREAM], [0.02, 0.012, RUST], [0.0, -0.022, CREAM], [0.026, -0.02, PINE]]) { put(new THREE.CylinderGeometry(0.004, 0.004, 0.12, 5).translate(x, 0.26, z), GOLD); put(new THREE.BoxGeometry(0.030, 0.06, 0.004).translate(x, 0.30, z), c); put(new THREE.BoxGeometry(0.004, 0.06, 0.030).translate(x, 0.30, z), c); }
      const bow = Array.from({ length: 13 }, (_, i) => { const a = -1.25 + i * 0.2083; return [0.10 - 0.13 * (Math.cos(a) - 0.315) / 0.685 - 0.02, Math.sin(a) * 0.46, -0.075]; }); t.tube(bow.map(([x, y, z]) => new THREE.Vector3(x + 0.06, y, z).applyMatrix4(m).toArray()), bow.map((_, i) => 0.006 + 0.008 * Math.sin(i / 12 * Math.PI)), GOLD, 'chest', 6); t.tube([bow[0], bow[12]].map(([x, y, z]) => new THREE.Vector3(x + 0.06, y, z).applyMatrix4(m).toArray()), 0.0022, CREAM, 'chest', 4);
      const from = t.list.length; t.shell(RUST, (a) => 1.80 - 0.02 * a, { thick: 0.03, top: 0.70, rings: 2, jitter: 0 }); for (const s of side) { t.add(cone(0.046, 0.115, -s * 0.3, [s * 0.070, 1.888, -0.004], 4), RUST); t.add(cone(0.024, 0.07, -s * 0.3, [s * 0.069, 1.876, 0.022], 4), CREAM); t.add(cone(0.018, 0.035, -s * 0.3, [s * 0.084, 1.933, -0.004], 4), BARK); }
      return from;
    } },

  // ---- the sea does as she says. Mostly
  tidecaller: { hair: '#1c4a5c', tip: '#6fdcc4', deck: 'tide', body: true, gloves: BARE, boots: q('#e8745c'),
    sew(t) {
      const CORAL = q('#ee7a62'), FOAM = q('#d9f5ea'), SEA = q('#2fa39a'), DEEP = q('#14606c'), PEARL = q('#fbf1e6'), SAND = q('#e9c98f');
      torso(t, SKIN, { from: 1.35 }); arms(t, SKIN); legs(t, (y) => (Math.floor(y / 0.05) % 2 ? DEEP : SEA), { out: 0.003 });
      torso(t, (y, x, z) => { const k = Math.floor((y + 0.012 * Math.sin(Math.atan2(x, z) * 9)) / 0.045) % 3; return y > 1.355 ? PEARL : k ? (k > 1 ? CORAL : q('#f59a80')) : PEARL; }, { to: 1.385, out: 0.009, sides: 40 });
      for (const s of side) patch(t, [[1.375, 0.075, 0.105], [1.42, 0.078, 0.104], [1.452, 0.078, 0.10]].map(([y, a, b]) => [[s * a, y], [s * b, y]]), CORAL, { out: 0.008 });
      for (const s of side) patch(t, [[1.375, 0.075, 0.105], [1.42, 0.078, 0.104], [1.452, 0.078, 0.10]].map(([y, a, b]) => [[s * a, y], [s * b, y]]), CORAL, { out: 0.008, side: -1 });
      // three waves for a skirt, the longest underneath
      for (const [to, wide, a, b] of [[0.56, 0.265, DEEP, FOAM], [0.68, 0.245, SEA, FOAM], [0.80, 0.215, q('#66c9b4'), PEARL]]) skirt(t, (y) => (y < to + 0.045 ? b : a), { top: 1.03, to, wide, gap: 0.12, wave: 0.05, zig: 0.022, sides: 30 });
      band(t, 1.04, 0.04, SAND, 0.022); t.add(new THREE.SphereGeometry(0.036, 9, 5, 0, 6.3, 0, 1.6).rotateX(Math.PI / 2).scale(1.15, 1, 0.55).translate(0, 1.04, chest(0, 1.04, 0.020)), PEARL, 'spine', 0.16);
      for (let i = 0; i < 9; i++) { const a = -0.95 + i * 0.2375, x = Math.sin(a) * 0.082; t.ball(i === 4 ? 0.014 : 0.0085, [x, 1.452 - Math.cos(a) * 0.036, chest(x, 1.42, 0.012)], PEARL, 'chest', [1, 1, 1], 1); }
      for (const s of side) { for (const [x, w] of [[0.27, 0.05], [0.60, 0.06]]) t.add(new THREE.CylinderGeometry(w, w - 0.004, 0.024, 12).rotateZ(Math.PI / 2).translate(s * x, x < 0.4 ? 1.369 : 1.325, 0), SAND, bone(x < 0.4 ? 'upper_arm' : 'forearm', s)); arms(t, (y, x) => (Math.floor(Math.abs(x) / 0.022) % 2 ? SEA : FOAM), { from: 0.47, to: 0.585, out: 0.007 }); if (s > 0) break; }
      for (let i = 0; i < 4; i++) t.add(new THREE.SphereGeometry(0.08 - i * 0.011, 9, 5, 0, 6.3, 0, 1.5).scale(0.95, 0.62, 1.1).rotateZ(-0.35 - i * 0.1).translate(0.162 + i * 0.04, 1.402 - i * 0.014, 0), i % 2 ? PEARL : CORAL, bone('upper_arm', 1), 0.1); // a shell on one shoulder
      const from = t.list.length; for (let i = 0; i < 5; i++) t.add(cone(0.016, 0.052, 0, [0, 0.026, 0], 4).rotateZ(i * 1.2566).scale(1, 1, 0.5).rotateY(0.85).translate(0.088, 1.80, 0.075), CORAL, 'head'); // a starfish
      for (let i = 0; i < 11; i++) { const a = 0.95 + i * 0.41; t.ball(0.0095, [Math.sin(a) * 0.112, 1.80 - 0.012 * a + 0.002, Math.cos(a) * 0.134 - 0.004], PEARL, 'head', [1, 1, 1], 1); }
      return from;
    } },

  // ---- business
  suit: { hair: null, deck: 'profits', body: true, gloves: BARE, boots: q('#1b1a1d'),
    sew(t) {
      suit(t, { cloth: q('#3c414c'), lapel: q('#2a2e37'), shirt: q('#f2f0ea'), tie: q('#8c2f3d'), buttons: '#17171c', stripe: q('#6d7484') }); t.box([0.030, 0.022, 0.006], [0.088, 1.365, chest(0.088, 1.365, 0.028)], '#f2f0ea', 'chest', [0, 0.55, 0.12]);
      t.box([0.27, 0.19, 0.075], [-0.255, 0.90, -0.02], '#6a4027', 'hips', [0, 1.5708, 0]).box([0.275, 0.022, 0.08], [-0.255, 0.94, -0.02], '#4b2c1a', 'hips', [0, 1.5708, 0]); t.tube([[-0.255, 0.995, -0.07], [-0.255, 1.03, -0.06], [-0.255, 1.03, 0.02], [-0.255, 0.995, 0.03]], 0.008, '#4b2c1a', 'hips', 5); t.tube([[-0.235, 0.99, 0.08], [-0.15, 1.12, 0.128], [0.0, 1.32, 0.150], [0.10, 1.47, 0.075], [0.10, 1.475, -0.07], [0.0, 1.34, -0.140], [-0.15, 1.12, -0.13], [-0.235, 0.99, -0.12]], 0.009, '#4b2c1a', 'chest', 5); // the case hangs from a strap: she needs both hands
      const from = t.list.length; for (const s of side) { t.add(new THREE.TorusGeometry(0.030, 0.0035, 5, 18).scale(1.12, 0.92, 1).rotateY(s * 0.42).translate(s * 0.043, 1.706, 0.107), '#1d1d22', 'head', 0).box([0.005, 0.006, 0.11], [s * 0.092, 1.716, 0.043], '#1d1d22', 'head'); } t.box([0.02, 0.005, 0.005], [0, 1.712, 0.119], '#1d1d22', 'head');
      return from;
    } },

  // ---- her excellency
  president: { hair: null, deck: 'ballot', body: true, gloves: q('#f4f1ea'), boots: q('#1b1a1d'),
    sew(t) {
      const NAVY = q('#1f2f5c'), GOLD = q('#e2b13c'), SNOW = q('#f5f3ee'), ICE = q('#6fb7dc'); suit(t, { cloth: NAVY, lapel: q('#17244a'), shirt: SNOW, tie: q('#c22f38'), buttons: '#e2b13c' });
      const at = (k, w) => { const x = lerp(-0.125, 0.135, k), y = lerp(1.445, 1.03, k); return [[x - w, y - w * 0.62], [x + w, y + w * 0.62]]; }, rows = Array.from({ length: 12 }, (_, i) => i / 11);
      for (const sd of [1, -1]) for (const [a, b, c] of [[-0.033, -0.012, ICE], [-0.012, 0.012, SNOW], [0.012, 0.033, ICE]]) patch(t, rows.map((k) => { const [p] = at(k, -a), [r] = at(k, -b); return [[p[0], p[1]], [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2], [r[0], r[1]]]; }), c, { out: sd > 0 ? 0.033 : 0.026, side: sd }); // the sash of the mountain
      t.add(disc(0.040, 0.012, [0.115, 1.055, chest(0.115, 1.055, 0.045)], 12).applyMatrix4(new THREE.Matrix4()), GOLD, 'spine'); t.ball(0.017, [0.115, 1.055, chest(0.115, 1.055, 0.054)], '#f08ab0', 'spine', [1, 0.8, 0.5]); // a medal, with a pig on it
      for (const s of side) { t.box([0.10, 0.012, 0.075], [s * 0.165, 1.452, 0], GOLD, bone('shoulder', s), [0, 0, -s * 0.12]); for (let i = 0; i < 6; i++) t.box([0.009, 0.035, 0.010], [s * 0.215, 1.424, -0.032 + i * 0.013], GOLD, bone('shoulder', s)); }
      const from = t.list.length; shades(t, '#c79a35', '#15151a'); return from;
    } },

  // ---- the beach, in the snow
  bikini: { hair: '#8a5a2c', tip: '#e0b468', deck: 'surf', body: true, gloves: BARE, boots: q('#2fb0b4'),
    sew(t) {
      const SUN = q('#ffb52e'), REEF = q('#f2604a'), SEA = q('#2fb0b4'), WHITE = q('#fbf6ea'); torso(t, SKIN, { vary: 0.012, sides: 30 }); arms(t, SKIN, { vary: 0.012, sides: 14 }); legs(t, SKIN, { vary: 0.012, sides: 16 });
      const piece = (from, to, c) => torso(t, c, { from, to, out: 0.008, sides: 32 }); piece(1.255, 1.295, REEF); piece(1.295, 1.312, WHITE); piece(1.312, 1.378, SUN);
      for (const sd of [1, -1]) for (const s of side) patch(t, [[1.37, 0.066, 0.096], [1.42, 0.074, 0.098], [1.455, 0.080, 0.100]].map(([y, a, b]) => [[s * a, y], [s * b, y]]), SUN, { out: 0.007, side: sd }); // cut like a sports top: she means to surf in it
      piece(0.79, 0.945, REEF); piece(0.945, 0.957, WHITE); piece(0.957, 0.985, SUN); legs(t, REEF, { from: 0.90, to: 0.815, out: 0.010 });
      for (let i = 0; i < 16; i++) { const a = i * 0.3927, x = Math.sin(a) * 0.105; t.add(new THREE.OctahedronGeometry(0.021).scale(1, 0.7, 1).translate(x, 1.445 - 0.028 * (1 + Math.cos(a)), Math.cos(a) * (Math.cos(a) > 0 ? 0.108 : 0.100)), [SUN, REEF, WHITE, q('#f08ab8')][i % 4], 'chest', 0.05); } // flowers round her neck
      t.add(new THREE.CylinderGeometry(0.056, 0.056, 0.032, 12).translate(0.144, 0.225, -0.012), SEA, bone('shin', 1)); t.tube([[0.15, 0.225, -0.065], [0.17, 0.15, -0.13], [0.20, 0.10, -0.12], [0.19, 0.13, -0.05]], 0.006, SEA, bone('shin', 1), 5); // the leash for the board
      const from = t.list.length; shades(t, '#f4f1ea', '#2fb0b4', 1.822, 0.088, -0.5); t.add(new THREE.IcosahedronGeometry(0.016, 1).translate(-0.098, 1.765, 0.055), SUN, 'head'); for (let i = 0; i < 5; i++) { const a = i * 1.2566; t.ball(0.017, [-0.100 - 0.004, 1.765 + Math.sin(a) * 0.024, 0.055 + Math.cos(a) * 0.024], REEF, 'head', [0.5, 1, 1]); }
      return from;
    } },

  // ---- full of air
  dinosaur: { hair: null, deck: 'fossils', body: true, gloves: q('#5fae4b'), boots: q('#4b9440'), tuck: 'tuck',
    sew(t) {
      const GREEN = q('#66b84f'), DARK = q('#458c3c'), BELLY = q('#f1e3a2'), SPIKE = q('#f08a3c'), CLAW = q('#fbf4dc');
      const skin = (y, x, z) => (z > 0.08 && Math.abs(x) < 0.20 - Math.abs(y - 0.98) * 0.22 ? (Math.floor(y / 0.075) % 2 ? BELLY : q('#e6d288')) : z < 0.12 && Math.sin(x * 23 + y * 13) + Math.sin(y * 21 - z * 25) > 1.25 ? DARK : GREEN);
      const hold = (x, y) => { const up = THREE.MathUtils.smoothstep(y, 0.95, 1.3), hd = THREE.MathUtils.smoothstep(y, 1.52, 1.72); return [['hips', 1 - up], ['chest', up * (1 - hd)], ['head', up * hd]].filter(([, w]) => w > 0.002); };
      legs(t, (y) => (y < 0.18 ? DARK : GREEN), { from: 0.88, to: 0.11, out: 0.055, flare: 0.035, sides: 14 }); arms(t, GREEN, { from: 0.10, to: 0.66, out: 0.030, flare: 0.012 });
      t.round([[0.56, 0.06, 0.06], [0.57, 0.16, 0.15], [0.64, 0.255, 0.235, -0.01], [0.75, 0.315, 0.290, -0.015], [0.90, 0.335, 0.305, -0.015], [1.05, 0.315, 0.285, -0.01], [1.20, 0.275, 0.245], [1.35, 0.235, 0.210], [1.47, 0.200, 0.190], [1.55, 0.184, 0.186], [1.60, 0.180, 0.182]].reverse(), skin, hold, { sides: 28 });
      // a tail, to clear tables with
      const tail = [[0, 0.80, -0.20], [0, 0.74, -0.40], [0, 0.64, -0.58], [0, 0.58, -0.76], [0, 0.60, -0.92], [0, 0.66, -1.02]]; t.tube(tail, [0.20, 0.165, 0.120, 0.080, 0.042, 0.010], skin, 'hips', 12);
      tail.slice(0, 5).forEach(([, y, z], i) => t.add(new THREE.ConeGeometry(0.045 - i * 0.006, 0.12 - i * 0.014, 4).rotateX(-0.5).translate(0, y + [0.24, 0.20, 0.155, 0.11, 0.07][i], z), SPIKE, 'hips')); for (const [y, z] of [[1.02, -0.32], [1.18, -0.28], [1.34, -0.235]]) t.add(new THREE.ConeGeometry(0.05, 0.13, 4).rotateX(-1.1).translate(0, y, z - 0.03), SPIKE, 'chest');
      for (const s of side) for (const z of [-0.035, 0, 0.035]) t.add(cone(0.013, 0.05, -s * 1.9, [s * 0.80, 1.235, z]), CLAW, bone('hand', s)); // the arms are hers, but the claws are not
      // round her face, which looks out of its neck, and up into its head
      t.round([[1.98, 0.170, 0.170, 0.02], [1.90, 0.176, 0.176], [1.80, 0.172, 0.174, -0.004], [1.70, 0.172, 0.174, -0.004], [1.60, 0.176, 0.178], [1.54, 0.180, 0.180]], GREEN, 'head', { sides: 24, gap: 1.0 }); t.add(sheet(Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * Math.PI * 2, x = Math.sin(a) * 0.098, y = 1.735 + Math.cos(a) * 0.150, z = 0.150; return [[x, y, z - 0.012], [x * 1.18, y + Math.cos(a) * 0.012, z + 0.006], [x * 1.32, y + Math.cos(a) * 0.034, z - 0.024]]; })), DARK, 'head', 0.03);
      t.ball(0.215, [0, 2.10, 0.015], GREEN, 'head', [0.95, 0.78, 1.02], 2).ball(0.165, [0, 2.065, 0.215], GREEN, 'head', [1.0, 0.62, 1.05], 2).ball(0.150, [0, 2.005, 0.200], BELLY, 'head', [0.98, 0.40, 1.02], 2);
      for (const s of side) { t.ball(0.050, [s * 0.115, 2.195, 0.120], '#ffffff', 'head', [1, 1.1, 0.8], 2).ball(0.027, [s * 0.120, 2.200, 0.158], '#17171c', 'head', [1, 1.1, 0.6], 1).ball(0.014, [s * 0.052, 2.120, 0.372], '#2f6a2c', 'head', [1, 0.7, 0.7]); for (let i = 0; i < 5; i++) t.add(new THREE.ConeGeometry(0.016, 0.038, 4).rotateX(Math.PI).translate(s * (0.035 + i * 0.024), 2.015, 0.365 - i * i * 0.011), CLAW, 'head'); }
      for (const [y, z] of [[2.285, 0.03], [2.235, -0.12], [2.09, -0.215], [1.92, -0.21], [1.74, -0.205]]) t.add(new THREE.ConeGeometry(0.045, 0.12, 4).rotateX(-Math.atan2(-z + 0.03, y - 1.98) * (y > 2.1 ? 1 : 0) - (y > 2.1 ? 0 : 1.4)).translate(0, y, z), SPIKE, 'head');
      return t.list.length;
    } },
};
