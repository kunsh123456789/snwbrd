import * as THREE from 'three';
import { Kit } from '../resort/Kit.js';

const H = Math.PI / 2, M = { mat: 'metal' }, INK = '#23151a', CREAM = '#f3e9d8', GOLD = '#e9c04a';
const eyes = (k, x, y, z, r = 0.03) => { for (const s of [-1, 1]) k.ball(r, '#ffffff', { at: [s * x, y, z], detail: 2, vary: 0 }).ball(r * 0.55, INK, { at: [s * x, y, z + r * 0.62], detail: 2, vary: 0 }); };
const wheels = (k, w, r, zs) => { for (const z of zs) for (const s of [-1, 1]) k.cyl(r, r, 0.035, INK, { at: [s * w, r, z], rot: [0, 0, H], sides: 16 }).cyl(r * 0.45, r * 0.45, 0.04, GOLD, { at: [s * w, r, z], rot: [0, 0, H], sides: 10, ...M }); };

/** Tin, painted, with a key in its back. They look along +z, on the ground at y 0. `c`: its colour. */
const MAKE = {
  mouse(k, c) {
    k.ball(0.17, c, { at: [0, 0.16, -0.04], scale: [0.85, 0.8, 1.35], detail: 4, ...M }).add(new THREE.ConeGeometry(0.115, 0.2, 18).rotateX(H), c, { at: [0, 0.15, 0.22], ...M }).ball(0.032, '#ff8fb0', { at: [0, 0.15, 0.33], detail: 2 });
    for (const s of [-1, 1]) k.cyl(0.085, 0.085, 0.022, c, { at: [s * 0.115, 0.31, 0.08], rot: [H, 0, s * -0.3], sides: 20, ...M }).cyl(0.058, 0.058, 0.026, '#ff8fb0', { at: [s * 0.115, 0.31, 0.083], rot: [H, 0, s * -0.3], sides: 18 }); eyes(k, 0.055, 0.215, 0.2, 0.026);
    for (const s of [-1, 1]) for (const a of [-0.25, 0.05]) k.pipe([[s * 0.03, 0.15, 0.3], [s * 0.15, 0.16 + a * 0.18, 0.3]], 0.004, INK); k.pipe([[0, 0.14, -0.25], [0.04, 0.2, -0.36], [-0.03, 0.29, -0.43], [0.03, 0.36, -0.47]], 0.012, '#ff8fb0'); wheels(k, 0.12, 0.06, [-0.12, 0.1]);
    return [0, 0.3, -0.08];
  },
  pig(k, c) {
    k.ball(0.2, c, { at: [0, 0.22, -0.02], scale: [0.95, 0.88, 1.25], detail: 4, ...M }).ball(0.135, c, { at: [0, 0.29, 0.21], detail: 4, ...M }).cyl(0.058, 0.064, 0.07, '#ff7fa3', { at: [0, 0.27, 0.35], rot: [H, 0, 0], sides: 18 }); for (const s of [-1, 1]) k.cyl(0.013, 0.013, 0.012, INK, { at: [s * 0.022, 0.27, 0.388], rot: [H, 0, 0], sides: 10 }).add(new THREE.ConeGeometry(0.055, 0.1, 4), c, { at: [s * 0.085, 0.42, 0.17], rot: [0.35, 0.4 * s, -s * 0.35], ...M });
    eyes(k, 0.06, 0.345, 0.315, 0.027); k.torus(0.035, 0.011, '#ff7fa3', { at: [0, 0.29, -0.28], rot: [0, H, 0], arc: 5 }); wheels(k, 0.15, 0.065, [-0.14, 0.12]); k.torus(0.196, 0.014, CREAM, { at: [0, 0.225, 0.02], sides: 26, ...M });
    return [0, 0.39, -0.1];
  },
  yeti(k, c) {
    k.cyl(0.19, 0.13, 0.34, c, { at: [0, 0.24, 0], sides: 20, ...M }).ball(0.155, c, { at: [0, 0.48, 0.02], detail: 4, ...M }).ball(0.105, '#8fb6cf', { at: [0, 0.47, 0.085], scale: [1, 0.95, 0.8], detail: 3 }).box([0.11, 0.03, 0.03], INK, { at: [0, 0.42, 0.165] }); for (const s of [-1, 1]) k.box([0.022, 0.03, 0.012], '#ffffff', { at: [s * 0.032, 0.427, 0.182], vary: 0 });
    eyes(k, 0.045, 0.505, 0.15, 0.027); for (const s of [-1, 1]) k.pipe([[s * 0.15, 0.36, 0], [s * 0.27, 0.42, 0.07], [s * 0.29, 0.56, 0.1]], 0.05, c, M).ball(0.06, '#8fb6cf', { at: [s * 0.29, 0.6, 0.1], detail: 2 }).add(new THREE.ConeGeometry(0.03, 0.12, 8), CREAM, { at: [s * 0.085, 0.63, 0.02], rot: [0, 0, -s * 0.4] });
    k.cyl(0.196, 0.196, 0.025, '#a63d2f', { at: [0, 0.12, 0], sides: 20, ...M }); wheels(k, 0.15, 0.06, [-0.1, 0.1]);
    return [0, 0.3, -0.15];
  },
};
export const COLOURS = ['#e2592f', '#3f86b0', '#4f9a5a', '#a06fc4'], KEY = GOLD;
export function keyKit(k, r = 1) { return k.cyl(0.013 * r, 0.013 * r, 0.12 * r, GOLD, { at: [0, 0.06 * r, 0], ...M }).torus(0.04 * r, 0.014 * r, GOLD, { at: [-0.045 * r, 0.15 * r, 0], sides: 16, ...M }).torus(0.04 * r, 0.014 * r, GOLD, { at: [0.045 * r, 0.15 * r, 0], sides: 16, ...M }); }

/** { group, key }: `key` turns while the spring runs. */
export function toy(kind, colour) {
  const k = new Kit(), at = MAKE[kind](k, colour), group = new THREE.Group(), key = new THREE.Group(); group.add(k.build()); key.add(keyKit(new Kit(), 1.15).build()); key.position.set(...at); if (kind === 'yeti') key.rotation.x = -H; group.add(key);
  const spin = new THREE.Group(); spin.add(key.children[0]); key.add(spin); return { group, key: spin };
}
