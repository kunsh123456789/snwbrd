import * as THREE from 'three';
import { flesh, with_ } from './body.js';
import { SEW } from './summer.js';

/** A goddess off a Greek vase: a pleated white dress pinned at both shoulders, a sash across it, gold at the waist, the hem and the neck, and sandals tied up her shins. Her wreath and arm bands are trinkets.js: LENT puts them on her with it. */
const { bare, front, gown, raw, sandals, side } = SEW, { abs, max, min } = Math, LINEN = '#f6f1e6', FOLD = '#d5cab4', GOLD = '#e0aa38', SHAWL = '#8fb6cf';
export const LENT = { goddess: { wreath: 'laurel', wreathdye: 'gold', armband: 'both', armdye: 'gold' } };
const neck = (x, z) => (z > -0.015 ? 1.392 + 0.85 * max(0, abs(x) - 0.022) : 1.405 + 0.75 * max(0, abs(x) - 0.03)), top = (x, y, z) => min(y - 1.080, neck(x, z) - y, (y > 1.335 ? 0.138 : 0.30) - abs(x), 0.25 - abs(x));
const zig = (v, s) => abs((((v / s) % 1) + 1) % 1 - 0.5) * s;
/** How far off the line from her left shoulder down to her right hip. */
const across = (x, y) => abs((x - 0.092) * 0.866 - (y - 1.47) * 0.5);
export const GODDESS = {
  goddess: { body: true, fits: true, under: 'tuck', deck: 'olympus', eyes: ['#4f86b8', '#cfe9ff'],
    sew(t) {
      const hold = with_(t, 'BODY'); bare(t); raw(t, (x, y) => min(y - 0.735, 1.100 - y, 0.27 - abs(x)), LINEN, 0.0066); raw(t, top, LINEN, 0.0080); // shorts under the skirt: she rides in this
      flesh(t, (x, y, z) => min(top(x, y, z) - 0.004, 0.0026 - zig(abs(x) / (0.42 + 1.25 * (y - 1.10)), 0.052) * 0.55), FOLD, 0.0092);
      flesh(t, (x, y, z) => { const o = top(x, y, z); return min(o, 0.0095 - (neck(x, z) - y)); }, GOLD, 0.0104, 4);
      gown(t, LINEN, { hem: 0.545, wide: 0.262, deep: 0.228, pleats: 60, wave: 0.045, trim: GOLD, fold: FOLD });
      const shawl = (x, y, z) => min(0.034 - across(x, y), y - 1.105, 1.60 - y, 0.17 - abs(x)); raw(t, shawl, SHAWL, 0.0135, 0.0105); flesh(t, (x, y, z) => min(shawl(x, y, z), 0.0042 - abs(across(x, y) - 0.028)), GOLD, 0.0150, 4); flesh(t, (x, y, z) => min(shawl(x, y, z), 0.0015 - abs(across(x, y) - 0.010)), '#6f97b3', 0.0143, 4);
      raw(t, (x, y) => min(0.017 - abs(y - 1.112), 0.25 - abs(x)), GOLD, 0.0185, 0.0145); for (const d of [-0.017, 0.017]) flesh(t, (x, y) => min(0.0030 - abs(y - 1.112 - d), 0.25 - abs(x)), '#f3d27c', 0.0205, 4);
      { const z = front(t, 0, 1.112) + 0.020; t.add(new THREE.CylinderGeometry(0.021, 0.023, 0.008, 22).rotateX(Math.PI / 2).translate(0, 1.112, z), '#f0c654', hold(0, 1.112, z), 0.02); for (let i = 0; i < 8; i++) t.add(new THREE.ConeGeometry(0.0040, 0.013, 4).translate(0, 0.010, 0).rotateZ(i * Math.PI / 4).translate(0, 1.112, z + 0.005), '#fff0b8', hold(0, 1.112, z), 0); }
      for (const s of side) { const x = s * 0.098, y = 1.455, z = front(t, x, y) + 0.012; t.add(new THREE.CylinderGeometry(0.0145, 0.0165, 0.008, 18).rotateX(Math.PI / 2 - 0.55).translate(x, y, z), GOLD, hold(x, y, z), 0.02); t.ball(0.0070, [x, y + 0.003, z + 0.005], '#fff0b8', hold(x, y, z), [1, 1, 0.7], 2); }
      sandals(t, GOLD, [0.200, 0.270, 0.340, 0.405]);
    } },
};
