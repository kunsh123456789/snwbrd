import * as THREE from 'three';
import { OUTFITS } from './outfits.js';
import { RIDING } from './riding.js';
import { FAMOUS } from './famous.js';
import { SUMMERS } from './summer.js';
import { SWIM } from './swim.js';
import { GODDESS } from './goddess.js';

const q = (c) => new THREE.Color(c), INK = q('#1c1a22'), GOLD = q('#d9a520'), WHITE = q('#f1eef2'), PINK = q('#ec5f9c');
/**
 * Whole outfits, made for the cold: they go over whatever else is picked, and come off again when any of it is changed.
 * `jacket`, `sleeves`, `hips` and `legs` give the colour at a point of the garment; `sew` adds what has to be made, `crown` what goes on her head. `deck` is what
 * is painted on the board, unless another design was chosen.
 */
export const COSTUMES = {
  magik: { // black, gold plate on the shoulders, a horned band, and the sword along the board
    hair: '#d9b75c', deck: 'soulsword', hood: () => INK,
    jacket: (x, y, z) => (y < 1.06 || (z > 0 && Math.abs(y - 1.17 - 0.85 * Math.abs(x)) < 0.02) ? GOLD : INK), sleeves: (x) => (Math.abs(x) > 0.42 ? GOLD : INK),
    hips: () => INK, legs: (x, y) => (Math.abs(y - 0.52) < 0.045 ? GOLD : INK),
    sew(t) {
      for (const s of [-1, 1]) { const arm = `upper_arm.${s > 0 ? 'L' : 'R'}`; for (let i = 0; i < 3; i++) t.ball(0.086 - i * 0.011, [s * (0.168 + i * 0.05), 1.424 - i * 0.03, -0.012], i % 2 ? '#b8860f' : '#e0ac26', arm, [1, 0.62, 1.05], 1); for (let i = 0; i < 3; i++) t.add(new THREE.ConeGeometry(0.02, 0.085, 5).rotateZ(-s * (0.35 + i * 0.35)).translate(s * (0.165 + i * 0.05), 1.5 - i * 0.032, -0.012), '#f0cf6a', arm); }
    },
    crown(t) {
      t.shell(q('#1c1a22'), (a) => 1.786 - 0.02 * a, { thick: 0.04, top: 0.68, rings: 2, jitter: 0 });
      for (const s of [-1, 1]) t.tube([[s * 0.075, 1.83, 0.055], [s * 0.112, 1.88, 0.045], [s * 0.118, 1.94, 0.01], [s * 0.098, 1.985, -0.02]], [0.019, 0.016, 0.01, 0.002], '#d9a520', 'head'); t.add(new THREE.OctahedronGeometry(0.02).scale(0.8, 1.3, 0.5).translate(0, 1.812, 0.128), '#ffe28a', 'head', 0);
    },
  },
  gwenpool: { // white and pink, with the mask pushed up: she says you came to see her face
    hair: '#e0c068', tip: '#ef6aa4', deck: 'katanas', hood: () => PINK, under: true,
    jacket: (x, y) => (Math.abs(x) < 0.05 + 0.18 * Math.max(0, y - 1.2) || y < 1.05 ? PINK : WHITE), sleeves: (x) => (Math.abs(x) > 0.24 && Math.abs(x) < 0.4 ? PINK : WHITE),
    hips: () => WHITE, legs: (x, y) => (y < 0.5 || Math.abs(y - 0.68) < 0.02 ? PINK : WHITE),
    sew(t) {
      for (const s of [-1, 1]) t.box([0.07, 0.075, 0.035], [s * 0.1, 1.015, 0.128], '#b83a70', 'spine'); t.box([0.05, 0.05, 0.02], [0, 1.02, 0.135], '#23232a', 'spine');
    },
    crown(t) {
      t.thing('beanie', '#f1eef2', '#f1eef2'); for (const s of [-1, 1]) t.add(new THREE.SphereGeometry(0.031, 12, 8).scale(1, 1.05, 0.45).rotateX(-0.55).rotateY(s * 0.42).translate(s * 0.046, 1.838, 0.1), '#ec5f9c', 'head', 0).add(new THREE.SphereGeometry(0.016, 10, 6).scale(1, 1.05, 0.5).rotateX(-0.55).rotateY(s * 0.42).translate(s * 0.048, 1.842, 0.111), '#ffffff', 'head', 0);
    },
  },
  ...OUTFITS, ...RIDING, ...FAMOUS, ...SUMMERS, ...SWIM, ...GODDESS,
};
