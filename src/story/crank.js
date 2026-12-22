/** The crank handle of the snow machine. Its wooden grip lies along x round the middle, the arm goes off ahead of it. `k`: a Kit, the lab's or the resort's. */
export function crank(k) {
  k.cyl(0.017, 0.017, 0.105, '#8a4b2a', { rot: [0, 0, Math.PI / 2], sides: 14 }).cyl(0.021, 0.021, 0.012, '#c4933f', { at: [0.056, 0, 0], rot: [0, 0, Math.PI / 2], sides: 14, mat: 'metal' }).cyl(0.021, 0.021, 0.012, '#c4933f', { at: [-0.056, 0, 0], rot: [0, 0, Math.PI / 2], sides: 14, mat: 'metal' });
  k.box([0.016, 0.03, 0.2], '#d9693a', { at: [-0.07, 0, -0.09], vary: 0.03 }).cyl(0.032, 0.032, 0.03, '#c4933f', { at: [-0.07, 0, -0.2], rot: [0, 0, Math.PI / 2], sides: 18, mat: 'metal' }).cyl(0.016, 0.016, 0.05, '#454b54', { at: [-0.082, 0, -0.2], rot: [0, 0, Math.PI / 2], sides: 8, mat: 'metal' });
  return k.build();
}
