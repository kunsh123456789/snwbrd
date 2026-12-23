import * as THREE from 'three';
import { Kit } from '../resort/Kit.js';
import { BOARD } from '../config.js';

/** Down on the slats, boots on the front bar, the rope in both hands. In the language of the trick poses (tricks/TrickPose.js). */
const rope = (s) => ({ on: [0.2, s * 0.15, 0.47], along: [1, 0, -0.25], back: [0, s, 0.3], curl: [82, 88, 34] });
export const SEAT = { hipAt: [-0.3, 0, 0.35], hips: [-10, 90, 0], spine: [0, 0, 0], chest: [0, 0, 0], look: [0, 90, 0], fL: [0.44, 0.15, 0.12], fR: [0.44, -0.15, 0.12], tL: [-18, 90, 0], tR: [-18, 90, 0], kL: [0.5, 0.28, 1], kR: [0.5, -0.28, 1], L: rope(1), R: rope(-1), eL: [-0.4, 0.8, -0.6], eR: [-0.4, -0.8, -0.6], board: { at: [0, 0, 0], rot: [0, 0, 0] } };

/** An old wooden sledge on steel runners. The nose is +z, and its runners stand where the board would lie. */
export function sledge() {
  const k = new Kit(), WOOD = '#8f6340', DARK = '#6b4527', RED = '#b3322a', S = { mat: 'metal' }, w = 0.2;
  for (const s of [-1, 1]) {
    const curve = [[s * w, 0.02, -0.56], [s * w, 0.02, 0.42], [s * w, 0.045, 0.54], [s * w, 0.11, 0.64], [s * w, 0.2, 0.68], [s * w, 0.27, 0.64]]; k.pipe(curve, 0.013, '#aeb6bd', S); k.pipe(curve.map(([x, y, z]) => [x, y + 0.026, z - 0.004]), 0.02, DARK);
    for (const z of [-0.42, -0.06, 0.3]) k.box([0.035, 0.17, 0.05], DARK, { at: [s * w, 0.115, z] }); k.box([0.04, 0.035, 1.02], WOOD, { at: [s * w, 0.205, -0.08] });
  }
  for (const z of [-0.42, -0.06, 0.3]) k.box([2 * w, 0.035, 0.045], DARK, { at: [0, 0.18, z] }); for (const x of [-0.16, -0.08, 0, 0.08, 0.16]) k.box([0.066, 0.02, 1.06], x ? WOOD : RED, { at: [x, 0.232, -0.09], vary: 0.06 });
  k.pipe([[-w - 0.03, 0.15, 0.5], [w + 0.03, 0.15, 0.5]], 0.018, WOOD); k.pipe([[-w, 0.27, 0.64], [w, 0.27, 0.64]], 0.017, WOOD);
  const rail = (s) => [[s * 0.16, 0.27, 0.64], [s * 0.17, 0.36, 0.45], [s * 0.15, 0.468, 0.2], [s * 0.13, 0.44, 0.1], [s * 0.07, 0.4, 0.04], [0, 0.385, 0.02]]; for (const s of [-1, 1]) k.pipe(rail(s), 0.008, '#e9dfc8');
  const g = new THREE.Group(), body = k.build(); body.position.y = -BOARD.halfExtents.y - 0.005; g.add(body); return g;
}
