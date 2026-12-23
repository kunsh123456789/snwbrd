/** The crank handle of the snow machine. Its wooden grip lies along x round the middle, the arm goes off ahead of it. `k`: a Kit, the lab's or the resort's. */
export function crank(k) {
  k.cyl(0.017, 0.017, 0.105, '#8a4b2a', { rot: [0, 0, Math.PI / 2], sides: 14 }).cyl(0.021, 0.021, 0.012, '#c4933f', { at: [0.056, 0, 0], rot: [0, 0, Math.PI / 2], sides: 14, mat: 'metal' }).cyl(0.021, 0.021, 0.012, '#c4933f', { at: [-0.056, 0, 0], rot: [0, 0, Math.PI / 2], sides: 14, mat: 'metal' });
  k.box([0.016, 0.03, 0.2], '#d9693a', { at: [-0.07, 0, -0.09], vary: 0.03 }).cyl(0.032, 0.032, 0.03, '#c4933f', { at: [-0.07, 0, -0.2], rot: [0, 0, Math.PI / 2], sides: 18, mat: 'metal' }).cyl(0.016, 0.016, 0.05, '#454b54', { at: [-0.082, 0, -0.2], rot: [0, 0, Math.PI / 2], sides: 8, mat: 'metal' });
  return k.build();
}
/** The pressure gauge: a brass clock of a thing on a bent pipe, its needle well into the red. It faces +z, the pipe goes down. */
export function gauge(k) {
  const face = { rot: [Math.PI / 2, 0, 0], sides: 32 };
  k.cyl(0.074, 0.074, 0.04, '#c4933f', { ...face, mat: 'metal' }).cyl(0.066, 0.066, 0.004, '#f3ead6', { ...face, at: [0, 0, 0.0205], vary: 0 }).torus(0.07, 0.008, '#e0b056', { at: [0, 0, 0.021], sides: 32, tube: 8, mat: 'metal' });
  k.torus(0.05, 0.0055, '#2f9a55', { at: [0, 0, 0.0225], arc: Math.PI * 0.8, rot: [0, 0, Math.PI * 0.45], sides: 18, vary: 0 }).torus(0.05, 0.0065, '#c8321f', { at: [0, 0, 0.0225], arc: Math.PI * 0.5, rot: [0, 0, -Math.PI * 0.14], sides: 12, vary: 0 });
  for (let i = 0; i < 9; i++) { const a = -0.44 + i * 0.5; k.box([0.012, 0.0028, 0.002], '#23262c', { at: [0.037 * Math.cos(a), 0.037 * Math.sin(a), 0.0235], rot: [0, 0, a], vary: 0 }); }
  k.box([0.05, 0.005, 0.003], '#23262c', { at: [0.021, 0.002, 0.026], rot: [0, 0, 0.1], vary: 0 }).cyl(0.008, 0.008, 0.008, '#454b54', { ...face, sides: 12, at: [0, 0, 0.026], mat: 'metal' });
  k.cyl(0.017, 0.017, 0.05, '#c4933f', { at: [0, -0.095, 0], sides: 14, mat: 'metal' }).cyl(0.025, 0.025, 0.02, '#8f6a2b', { at: [0, -0.112, 0], sides: 6, mat: 'metal' }).cyl(0.014, 0.014, 0.05, '#454b54', { at: [0, -0.142, 0], sides: 12, mat: 'metal' });
  return k.build();
}
/** One blade of the big fan: a twisted leaf of painted steel, a hub end to hold it by. The hub is at +z, the tip off ahead of it. */
export function blade(k) {
  for (let i = 0; i < 9; i++) { const u = i / 8, w = 0.085 + 0.06 * Math.sin(Math.PI * (0.15 + 0.75 * u)); k.box([w, 0.007, 0.032], i > 6 ? '#efe6d2' : '#d9693a', { at: [0, 0.018 * Math.sin(u * 1.6), -0.015 - 0.029 * i], rot: [0, 0, 0.5 - 0.42 * u], vary: 0.02 }); }
  k.box([0.036, 0.022, 0.09], '#454b54', { at: [0, 0, 0.035], mat: 'metal' }).cyl(0.026, 0.026, 0.03, '#c4933f', { at: [0, 0, 0.092], sides: 20, mat: 'metal' }).cyl(0.011, 0.011, 0.034, '#23262c', { at: [0, 0, 0.092], sides: 12 });
  for (const z of [0.012, 0.05]) for (const x of [-0.009, 0.009]) k.cyl(0.005, 0.005, 0.028, '#c4933f', { at: [x, 0, z], sides: 6, mat: 'metal' });
  return k.build();
}
/** Hers. It ends up on the floor sooner or later. */
export function wrench(k) {
  k.box([0.022, 0.009, 0.15], '#aeb6bf', { mat: 'metal' }).cyl(0.025, 0.025, 0.012, '#aeb6bf', { at: [0, 0, 0.08], sides: 20, mat: 'metal' }).cyl(0.013, 0.013, 0.014, '#23262c', { at: [0, 0, 0.08], sides: 6 });
  for (const s of [-1, 1]) k.box([0.014, 0.011, 0.045], '#aeb6bf', { at: [0.018 * s, 0, -0.092], rot: [0, -0.22 * s, 0], mat: 'metal' }); return k.build();
}
/** The big spring, off Harold's Leap: it lies along z, a plate at each end. */
export function spring(k) {
  const pts = [], TURNS = 7, LONG = 0.24, R = 0.037; for (let i = 0; i <= TURNS * 10; i++) { const a = i / 10 * 2 * Math.PI, u = i / (TURNS * 10); pts.push([R * Math.cos(a), R * Math.sin(a), -LONG / 2 + LONG * u]); }
  k.pipe(pts, 0.0078, '#aeb6bf', { mat: 'metal' }); for (const s of [-1, 1]) k.cyl(0.047, 0.047, 0.011, '#d9693a', { at: [0, 0, s * (LONG / 2 + 0.008)], rot: [Math.PI / 2, 0, 0], sides: 26, vary: 0.02 }).cyl(0.016, 0.016, 0.022, '#454b54', { at: [0, 0, s * (LONG / 2 + 0.014)], rot: [Math.PI / 2, 0, 0], sides: 6, mat: 'metal' });
  return k.build();
}
/** The snow nozzle: a brass trumpet with a ring of little holes, on a stub of hose. It points at -z. */
export function nozzle(k) {
  const lie = { rot: [Math.PI / 2, 0, 0] }; k.cyl(0.026, 0.026, 0.1, '#23262c', { ...lie, at: [0, 0, 0.12], sides: 20 }); for (let i = 0; i < 4; i++) k.torus(0.027, 0.004, '#39434d', { at: [0, 0, 0.09 + i * 0.022], sides: 20, tube: 6 });
  k.cyl(0.031, 0.031, 0.03, '#d9693a', { ...lie, at: [0, 0, 0.055], sides: 8 }).cyl(0.028, 0.028, 0.06, '#c4933f', { ...lie, at: [0, 0, 0.015], sides: 26, mat: 'metal' }).cyl(0.027, 0.058, 0.09, '#c4933f', { ...lie, at: [0, 0, -0.058], sides: 32, mat: 'metal' }).torus(0.058, 0.006, '#e0b056', { at: [0, 0, -0.103], sides: 32, tube: 8, mat: 'metal' });
  k.cyl(0.05, 0.05, 0.004, '#454b54', { ...lie, at: [0, 0, -0.1], sides: 28, mat: 'metal' }); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.cyl(0.0065, 0.0065, 0.006, '#23262c', { ...lie, at: [0.034 * Math.cos(a), 0.034 * Math.sin(a), -0.103], sides: 10 }); } k.cyl(0.011, 0.011, 0.007, '#23262c', { ...lie, at: [0, 0, -0.103], sides: 14 });
  return k.build();
}
/** The pump, from Past the Rope: an orange pot between two brass lids, a wheel on top and a stub of pipe to hold it by, at +z. */
export function pump(k) {
  const lie = { rot: [Math.PI / 2, 0, 0] }; k.cyl(0.055, 0.055, 0.105, '#d9693a', { at: [0, 0, -0.03], sides: 28, vary: 0.02 }); for (const s of [-1, 1]) k.cyl(0.063, 0.063, 0.014, '#c4933f', { at: [0, s * 0.054, -0.03], sides: 28, mat: 'metal' });
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.cyl(0.0055, 0.0055, 0.13, '#454b54', { at: [0.056 * Math.cos(a), 0, -0.03 + 0.056 * Math.sin(a)], sides: 6, mat: 'metal' }); }
  k.cyl(0.026, 0.026, 0.1, '#454b54', { ...lie, at: [0, 0, 0.075], sides: 20, mat: 'metal' }).cyl(0.034, 0.034, 0.014, '#c4933f', { ...lie, at: [0, 0, 0.13], sides: 8, mat: 'metal' }).cyl(0.02, 0.02, 0.05, '#454b54', { ...lie, at: [0, 0.012, -0.105], sides: 18, mat: 'metal' }).cyl(0.029, 0.029, 0.012, '#c4933f', { ...lie, at: [0, 0.012, -0.128], sides: 8, mat: 'metal' });
  k.cyl(0.009, 0.009, 0.05, '#aeb6bf', { at: [0, 0.082, -0.03], sides: 12, mat: 'metal' }).torus(0.04, 0.006, '#c8321f', { at: [0, 0.104, -0.03], rot: [Math.PI / 2, 0, 0], sides: 26, tube: 8, vary: 0 }); for (const a of [0, Math.PI / 2]) k.box([0.076, 0.007, 0.009], '#c8321f', { at: [0, 0.104, -0.03], rot: [0, a, 0], vary: 0 });
  return k.build();
}
/** The long pipe, out of The Throat. Eight inches of it, along z, a collar at each end. */
export function pipe(k) {
  const lie = { rot: [Math.PI / 2, 0, 0] }; k.cyl(0.025, 0.025, 0.2, '#c4933f', { ...lie, sides: 28, mat: 'metal' }); for (const s of [-1, 1]) k.cyl(0.036, 0.036, 0.013, '#aeb6bf', { ...lie, at: [0, 0, s * 0.094], sides: 6, mat: 'metal' }).cyl(0.03, 0.03, 0.012, '#8f6a2b', { ...lie, at: [0, 0, s * 0.078], sides: 24, mat: 'metal' }).cyl(0.019, 0.019, 0.003, '#17191d', { ...lie, at: [0, 0, s * 0.1015], sides: 24, vary: 0 });
  k.cyl(0.027, 0.027, 0.022, '#d9693a', { ...lie, at: [0, 0, -0.03], sides: 28, vary: 0.02 }); return k.build();
}
/** The engine core, off The Quiet Side: something that still glows, in a cage of steel. A stub to hold it by at +z. */
export function core(k) {
  const lie = { rot: [Math.PI / 2, 0, 0] }; k.ball(0.044, '#ff9a3c', { at: [0, 0, -0.03], detail: 3, mat: 'glow', vary: 0 }); for (let i = 0; i < 4; i++) k.torus(0.057, 0.0055, '#5d6873', { at: [0, 0, -0.03], rot: [0, i * Math.PI / 4, 0], sides: 30, tube: 6, mat: 'metal' });
  k.torus(0.058, 0.0075, '#c4933f', { at: [0, 0, -0.03], rot: [Math.PI / 2, 0, 0], sides: 30, tube: 8, mat: 'metal' }); for (const s of [-1, 1]) k.cyl(0.027, 0.033, 0.018, '#454b54', { at: [0, s * 0.06, -0.03], rot: [s > 0 ? 0 : Math.PI, 0, 0], sides: 20, mat: 'metal' }).cyl(0.012, 0.012, 0.014, '#c4933f', { at: [0, s * 0.074, -0.03], sides: 6, mat: 'metal' });
  k.cyl(0.025, 0.025, 0.1, '#23262c', { ...lie, at: [0, 0, 0.08], sides: 20 }).cyl(0.031, 0.031, 0.02, '#c4933f', { ...lie, at: [0, 0, 0.036], sides: 20, mat: 'metal' }); for (let i = 0; i < 3; i++) k.torus(0.026, 0.004, '#39434d', { at: [0, 0, 0.08 + i * 0.02], sides: 20, tube: 6 });
  return k.build();
}
