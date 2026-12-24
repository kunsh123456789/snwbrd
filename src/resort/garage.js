import { Kit } from '../lab/Kit.js';

/** Lily's garage: far back, beside the gate that is shut, where no lamp reaches. The old road starts behind that gate. In the village's axes. */
export const GARAGE = { x: -101, z: 49, w: 7.6, d: 6 };
export const DOOR = { x: GARAGE.x, z: GARAGE.z + GARAGE.d / 2 + 0.9 };
const WOOD = '#5b4636', DARK = '#3a2d25', PALE = '#7a6350', TIN = '#6d7680', SNOW = '#e9eff5', RUST = '#8a5136';
/** Boards that have not been painted for thirty years. Its front is at +z, and one leaf of the door stands open. */
export function garage() {
  const k = new Kit(), { w, d } = GARAGE, H = 2.9, top = 1.35, hw = w / 2, hd = d / 2, gap = 1.35;
  const row = (n, put) => { for (let i = 0; i < n; i++) put((i + 0.5) / n, i); }, shade = (i) => [WOOD, PALE, WOOD, '#51402f'][(i * 7) % 4];
  for (const s of [-1, 1]) { row(17, (u, i) => k.box([0.07, H + 0.5, d / 17 - 0.012], shade(i), { at: [s * hw, H / 2 - 0.25 + 0.02 * ((i * 5) % 3), (u - 0.5) * d] })); } row(21, (u, i) => k.box([w / 21 - 0.012, H + 0.5, 0.07], shade(i), { at: [(u - 0.5) * w, H / 2 - 0.25, -hd] }));
  row(21, (u, i) => { const x = (u - 0.5) * w; if (Math.abs(x) > gap) k.box([w / 21 - 0.012, H + 0.5, 0.07], shade(i + 3), { at: [x, H / 2 - 0.25, hd] }); }); k.box([2 * gap + 0.2, 0.5, 0.09], DARK, { at: [0, H - 0.22, hd] });
  for (const z of [-hd, hd]) for (let i = 0; i < 6; i++) { const h = top / 6, wide = w * (1 - (i + 0.5) / 6); k.box([wide, h + 0.01, 0.06], shade(i), { at: [0, H + h * (i + 0.5), z] }); }
  // the roof: tin, and what fell on it
  const run = hw + 0.55, tilt = Math.atan2(top, hw), long = run / Math.cos(tilt); for (const s of [-1, 1]) { const at = (up) => [s * run / 2 + s * Math.sin(tilt) * up, H + top / 2 - 0.1 + Math.cos(tilt) * up, 0]; k.box([long, 0.07, d + 0.9], TIN, { at: at(0.04), rot: [0, 0, -s * tilt], mat: 'metal' }); k.box([long - 0.15, 0.24, d + 0.6], SNOW, { at: at(0.19), rot: [0, 0, -s * tilt], vary: 0.015 }); } k.box([0.7, 0.24, d + 0.6], SNOW, { at: [0, H + top + 0.08, 0], vary: 0.01 });
  // inside it is only dark; the door slides, and has stuck half open
  k.box([2 * gap, H - 0.4, 0.05], '#0b090a', { at: [0, (H - 0.4) / 2, hd - 0.75], vary: 0 }); for (const s of [-1, 1]) k.box([0.05, H - 0.4, 0.75], '#14100f', { at: [s * gap, (H - 0.4) / 2, hd - 0.4], vary: 0 }); k.box([2 * gap, 0.04, 0.8], '#1d1815', { at: [0, 0.02, hd - 0.4] });
  k.box([3.9, 0.07, 0.06], '#2c3036', { at: [1.3, H - 0.32, hd + 0.13], mat: 'metal' }); row(6, (u, i) => k.box([1.42 / 6 - 0.012, 2.4, 0.06], shade(i + 1), { at: [1.62 + (u - 0.5) * 1.42, 1.24, hd + 0.12] })); for (const [y, r] of [[0.35, 0], [2.1, 0], [1.22, 0.86]]) k.box([r ? 2.0 : 1.4, 0.12, 0.05], DARK, { at: [1.62, y, hd + 0.17], rot: [0, 0, r] });
  // what nobody has cleared away
  for (let i = 0; i < 3; i++) k.torus(0.3, 0.11, '#23252a', { at: [-3.15, 0.12 + i * 0.2, hd + 0.62], rot: [Math.PI / 2, 0, i], tube: 8, sides: 20 }); k.cyl(0.29, 0.29, 0.86, RUST, { at: [-2.35, 0.43, hd + 0.5], sides: 18, mat: 'metal' }).torus(0.295, 0.018, '#6d3f2b', { at: [-2.35, 0.3, hd + 0.5], rot: [Math.PI / 2, 0, 0], sides: 20 }).torus(0.295, 0.018, '#6d3f2b', { at: [-2.35, 0.58, hd + 0.5], rot: [Math.PI / 2, 0, 0], sides: 20 }).cyl(0.27, 0.24, 0.08, SNOW, { at: [-2.35, 0.9, hd + 0.5], sides: 18, vary: 0.01 });
  k.box([1.3, 0.95, 0.05], '#aebbc6', { at: [-2.6, 1.75, hd + 0.02], mat: 'metal', vary: 0.02 }); for (const x of [-3.25, -2.6, -1.95]) k.box([0.07, 1.05, 0.08], DARK, { at: [x, 1.75, hd + 0.05] }); for (const y of [1.25, 1.75, 2.25]) k.box([1.36, 0.07, 0.08], DARK, { at: [-2.6, y, hd + 0.05] }); for (const s of [-1, 1]) k.box([1.6, 0.13, 0.03], PALE, { at: [-2.6, 1.75, hd + 0.11], rot: [0, 0, s * 0.55] }); // boarded up
  for (const [x, z, r] of [[-hw - 0.3, 1, 0.6], [hw + 0.3, -1, 0.7], [hw + 0.25, 1.8, 0.45], [2.7, hd + 0.35, 0.45]]) k.ball(r, SNOW, { at: [x, 0.02, z], scale: [0.8, 0.55, 1.5], detail: 3, vary: 0.01 });
  return k;
}
