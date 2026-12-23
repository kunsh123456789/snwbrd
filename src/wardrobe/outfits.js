import * as THREE from 'three';
import { arms, legs, sheet } from './body.js';

/**
 * The hidden outfits, most of them after characters she likes. Worn in place of her winter clothes (`body`), each behind something to find (eggs.js).
 * Those with `made` are modelled in Blender (tools/costumes.py) and come with everything on them, hair too where hers is put away (`bald`).
 */
const q = (c) => new THREE.Color(c), { lerp } = THREE.MathUtils, side = [-1, 1], bone = (n, s) => `${n}.${s > 0 ? 'L' : 'R'}`;
const cone = (r, h, tilt, at, sides = 5) => new THREE.ConeGeometry(r, h, sides).rotateZ(tilt).translate(...at);

export const OUTFITS = {
  // ---- a hero in a white hood, with pink thread up her arms. Takes after Spider-Gwen
  nightsilk: { hair: '#d9b56a', tip: '#ea6fa6', deck: 'thread', body: true, bald: true, made: (l) => (l.mask === 'on' ? 'nightsilk' : 'nightsilk_off'), earless: (l) => l.mask === 'on' },

  // ---- horns, black leather, and a doorway to somewhere worse. Takes after Magik
  ember: { hair: '#dcb866', deck: 'soulsword', body: true, bald: true, made: () => 'ember' },

  // ---- pink, white, too many pouches, and she knows somebody is holding the controls. Takes after Gwenpool
  playertwo: { hair: '#ecc95f', tip: '#ef6aa4', deck: 'arcade', body: true, bald: true, made: () => 'playertwo' },

  // ---- a science teacher, a very long way from home. Takes after Ryland Grace
  astronaut: { hair: null, deck: 'orbit', body: true, made: () => 'astronaut' },

  // ---- purple, and never misses. Takes after Kate Bishop
  foxbow: { hair: '#1f1b26', deck: 'arrows', body: true, bald: true, made: () => 'foxbow' },

  // ---- blue wraps, white fur, and the water does as she says. Mostly. Takes after Katara
  tidecaller: { hair: '#4a2a1a', deck: 'tide', body: true, bald: true, made: () => 'tidecaller' },

  // ---- business
  suit: { hair: null, deck: 'profits', body: true, made: () => 'suit' },

  // ---- her excellency
  president: { hair: null, deck: 'ballot', body: true, made: () => 'president' },

  // ---- the beach, in the snow
  bikini: { hair: '#2b2024', deck: 'surf', body: true, bald: true, made: () => 'bikini' },

  // ---- herself, before the glow-up: the first model there was of her (old.js)
  retro: { hair: null, deck: 'peaks', body: true, bald: true, old: true, earless: () => true },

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
