import * as THREE from 'three';
import { flesh, rim } from './body.js';
import { SEW } from './summer.js';

/** Her T-shirt and her jean shorts, each to go with whatever else she has on: her jacket over the shorts, or the shirt over any trousers. Her boots stay on, unless there are sandals. */
const { abs, max, min } = Math;
export const DENIM = [['blue', 'Blue', '#6d96c6', '#4d77aa', '#dfe9f3'], ['light', 'Light blue', '#a9c6e2', '#7d9fc4', '#f3f7fb'], ['dark', 'Dark blue', '#36507c', '#263a5e', '#9db4d4'], ['black', 'Black', '#33323a', '#232228', '#85838f'], ['white', 'White', '#ece9e2', '#c8c3b9', '#ffffff'], ['pink', 'Pink', '#e79ab4', '#c87392', '#fbe3ea']];
/** What the shorts are cut from. */
export const denim = (look) => { const [, , color, dark, pale] = DENIM.find((d) => d[0] === look.denimdye) ?? DENIM[0]; return { color, dark, pale }; };
/** On her legs when she is in neither trousers nor a whole outfit. */
export const bareLegs = (look) => (look.costume ?? 'none') === 'none' && look.legs === 'denim';
/** The two of them as an outfit (Wardrobe.dress), or null if she has neither on. `under`: a hat her hair goes under. */
export function casual(look, under) {
  const shirt = look.top === 'tee', shorts = look.legs === 'denim'; if (!shirt && !shorts) return null; const sandals = shorts && look.straps !== 'none';
  return { own: true, tee: shirt, fits: shirt, shorts, under, boots: !sandals, off: [...(shirt ? ['JACKET', 'SLEEVES', 'HOOD'] : []), ...(shorts ? ['PANTS_hips', 'PANTS_legs'] : [])], sew(t) {
    const top = shirt ? (x, y) => max(abs(x) - 0.27, y - 1.37, min(1.12 - y, 0.25 - abs(x))) : (x, y) => min(1.10 - y, 0.25 - abs(x)), low = shorts ? (sandals ? 0 : 0.20) : 1.045; // nothing of her where the cloth is, or it comes through
    if (sandals) SEW.bare(t, top); else { t.full = false; t.toes = null; flesh(t, (x, y, z) => min(y - low, top(x, y, z))); }
    if (shorts) { SEW.jeans(t, { hem: 0.752, covered: shirt, ...denim(look) }); /* the end of a vest between the two */ if (!shirt) { SEW.raw(t, (x, y) => min(1.12 - y, y - 0.995, 0.25 - abs(x)), '#ebe6dc', 0.0060); rim(t, 'JACKET', 1.058, '#1d1b22', 0.006); } if (!sandals && look.warmers === 'none') t.trouser([[0.335, 0.062, 0.064], [0.345, 0.080, 0.082], [0.30, 0.088, 0.090], [0.262, 0.082, 0.084], [0.225, 0.092, 0.094], [0.17, 0.088, 0.092]], () => new THREE.Color('#26252c'), { sides: 12, fold: 0.03, vary: 0.05 }); }
    else t.add(new THREE.TetrahedronGeometry(1e-4).translate(0, 1, 0), '#26252c', 'hips'); // a speck of cloth: she is only sewn if there is some
  } };
}
