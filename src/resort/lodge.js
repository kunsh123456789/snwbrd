import * as THREE from 'three';
import { Kit, rnd } from '../lab/Kit.js';

/** The big lodge and its glass hall, after the base lodges of Colorado: red siding, cream panels, stacked low gables, heavy brown timber, stone feet. */
export const SIDING = '#a5674b', SIDING2 = '#925a42', BEAM = '#4a2f22', TRIM = '#6b4530', CREAMY = '#dccba6', ROCK = '#837a72', SNOW = '#eef2f6', LIT = '#ffc873', GLASS = '#34495a', RAIL = '#23262c', FRAME = '#e6dcc8';
const FH = 2.9;

/** Boards from y0 up to y1. */
export function siding(k, w, d, y0, y1, color, { x = 0, z = 0 } = {}) { for (let y = y0; y < y1 - 0.02; y += 0.32) { const h = Math.min(0.32, y1 - y); k.box([w, h - 0.015, d], color, { at: [x, y + h / 2, z], vary: 0.045 }); } }
/** Rough stones laid round the foot of something. */
export function stones(k, w, d, h, { x = 0, z = 0, y = 0 } = {}) {
  k.box([w, h, d], ROCK, { at: [x, y + h / 2, z], vary: 0.06 });
  const tint = ['#8d8276', '#756d68', '#9a8d7c', '#6b6663'];
  for (const s of [-1, 1]) for (let u = -w / 2; u < w / 2 - 0.2; u += 0.62) for (let v = 0; v < h - 0.1; v += 0.36) k.box([rnd(0.42, 0.6), rnd(0.26, 0.34), 0.1], tint[Math.floor(rnd(0, 4))], { at: [x + u + 0.31, y + v + 0.18, z + s * (d / 2 + 0.03)], vary: 0.08 });
}
/** A window in a pale frame, sometimes with somebody at home. `face`: 0 front, 2 back, 1 and -1 the sides; `out` is how far that wall is from the middle. */
export function pane(k, face, along, y, out, w = 1.5, h = 1.35, lit = rnd() < 0.55, cols = 2) {
  const side = face === 1 || face === -1, n = face === 2 ? -1 : side ? face : 1;
  const at = (a, b, c) => (side ? [n * (out + c), y + b, along + a] : [along + a, y + b, n * (out + c)]), sz = (a, b, c) => (side ? [c, b, a] : [a, b, c]);
  k.box(sz(w + 0.24, h + 0.24, 0.1), FRAME, { at: at(0, 0, 0.03), vary: 0.02 }).box(sz(w, h, 0.05), lit ? LIT : GLASS, { at: at(0, 0, 0.07), mat: lit ? 'glow' : 'metal', vary: 0.06 });
  for (let i = 1; i < cols; i++) k.box(sz(0.07, h, 0.05), FRAME, { at: at((i / cols - 0.5) * w, 0, 0.11) });
  k.box(sz(w, 0.06, 0.05), FRAME, { at: at(0, h * 0.18, 0.11) });
}
/** Dark rails with thin bars, along x (or z) from a to b. */
export function rails(k, a, b, y, other, alongZ = false) {
  const p = (t, h, o = 0) => (alongZ ? [other + o, y + h, t] : [t, y + h, other + o]), l = Math.abs(b - a), m = (a + b) / 2, sz = (u, v, w) => (alongZ ? [w, v, u] : [u, v, w]);
  k.box(sz(l, 0.09, 0.1), TRIM, { at: p(m, 1.0) }).box(sz(l, 0.05, 0.05), RAIL, { at: p(m, 0.12) });
  for (let t = Math.min(a, b) + 0.12; t < Math.max(a, b); t += 0.24) k.box([0.03, 0.88, 0.03], RAIL, { at: p(t, 0.55), vary: 0 });
}
/** A low gable from z0 to z1 with its walls filled in: deep eaves, a thick brown edge, snow sliding off unevenly. `y` is where the walls stop. */
export function gable(k, w, y, z0, z1, { pitch = 0.42, over = 1.3, out = 1.4, wall = SIDING, x = 0, truss = true } = {}) {
  const half = w / 2, rise = half * pitch, tilt = Math.atan(pitch), run = half + over, len = run / Math.cos(tilt), top = y + rise, d = z1 - z0 + 2 * out, mid = (z0 + z1) / 2;
  if (wall) for (let i = 0, n = Math.ceil(rise / 0.32); i < n; i++) { const h = (i / n) * rise, ww = 2 * (half - h / pitch); if (ww > 0.2) k.box([ww, rise / n, z1 - z0], wall, { at: [x, y + h + rise / n / 2, mid], vary: 0.045 }); }
  for (const s of [-1, 1]) {
    const cx = x + s * run / 2, cy = top - (run / 2) * pitch, rot = [0, 0, -s * tilt];
    k.box([len, 0.2, d], TRIM, { at: [cx, cy + 0.1, mid], rot, vary: 0.02 }).box([len, 0.42, 0.18], BEAM, { at: [cx, cy + 0.0, z1 + out], rot, vary: 0.02 }).box([len, 0.42, 0.18], BEAM, { at: [cx, cy + 0.0, z0 - out], rot });
    k.box([len - 0.25, 0.42, d - 0.35], SNOW, { at: [cx - s * 0.1, cy + 0.38, mid], rot, vary: 0.012 });
    for (let z = z0 - out + 0.8; z < z1 + out - 0.6; z += 1.5) { const l = rnd(0.5, 1.5); k.box([l, 0.24, 1.45], SNOW, { at: [x + s * (run - l / 2 - 0.05), top - (run - l / 2) * pitch + 0.62, z], rot, vary: 0.012 }); } // it lies thickest along the edge
    for (let z = z0 - out + 0.3; z < z1 + out; z += rnd(0.5, 1.3)) { const l = rnd(0.2, 0.8); k.add(new THREE.ConeGeometry(0.05, l, 5), '#cfe2f2', { at: [x + s * (run - 0.03), top - run * pitch - 0.05 - l / 2, z], rot: [Math.PI, 0, 0] }); }
  }
  k.box([0.9, 0.4, d - 0.35], SNOW, { at: [x, top + 0.46, mid], vary: 0.012 });
  if (truss) { const z = z1 + out - 0.35, low = y + 0.12 * rise, reach = half * 0.86; k.box([2 * reach, 0.26, 0.26], BEAM, { at: [x, low, z] }).box([0.26, rise * 0.86, 0.26], BEAM, { at: [x, y + rise * 0.5, z] }); for (const s of [-1, 1]) k.box([0.24, 0.24, out + 0.1], BEAM, { at: [x + s * reach, low, z1 + out / 2 - 0.2] }).box([0.24, 0.24, out * 1.25], BEAM, { at: [x + s * reach, low - 0.55, z1 + out / 2 - 0.3], rot: [-0.72, 0, 0] }); }
  return top;
}
/** A wreath with a red bow. */
export function wreath(k, x, y, z, r = 0.6) { for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; k.ball(r * 0.34, '#2f5540', { at: [x + Math.cos(a) * r, y + Math.sin(a) * r, z], detail: 0, vary: 0.2 }); if (i % 3 === 0) k.ball(r * 0.1, '#ffd27a', { at: [x + Math.cos(a) * r, y + Math.sin(a) * r, z + r * 0.3], detail: 0, mat: 'glow' }); } for (const s of [-1, 1]) k.box([r * 0.6, r * 0.34, 0.1], '#c0261f', { at: [x + s * r * 0.3, y - r * 0.95, z + r * 0.3], rot: [0, 0, s * 0.5] }); k.box([r * 0.24, r * 0.9, 0.08], '#c0261f', { at: [x, y - r * 1.35, z + r * 0.28] }); }

/** The hall: a wide roof reaching nearly to the ground over a wall of glass. Its front is at z1. */
export function hall(k, w, z0, z1, { x = 0, eave = 2.7, pitch = 0.56, over = 2.0 } = {}) {
  const half = w / 2, top = gable(k, w, eave, z0, z1 - 0.2, { x, pitch, over, out: 2.0, wall: null, truss: false }), d = z1 - z0;
  for (const s of [-1, 1]) siding(k, 0.3, d, 0.9, eave + 0.1, SIDING, { x: x + s * (half - 0.15), z: (z0 + z1) / 2 });
  stones(k, w + 0.3, d, 0.95, { x, z: (z0 + z1) / 2 });
  const n = Math.round(w / 2.1), cw = w / n, height = (u) => eave + (half - Math.abs(u)) * pitch - 0.35;
  for (let i = 0; i < n; i++) { // a grid of panes up to the slope of the roof
    const a = -half + i * cw, b = a + cw, h = Math.min(height(a), height(b)), door = Math.abs((a + b) / 2) < cw * 0.6;
    if (h < 1.6) continue;
    const g = new THREE.Shape(); const bot = door ? 0.35 : 1.0; g.moveTo(a + 0.1, bot); g.lineTo(b - 0.1, bot); g.lineTo(b - 0.1, height(b - 0.1)); if (a < 0 && b > 0) g.lineTo(0, height(0)); g.lineTo(a + 0.1, height(a + 0.1));
    k.add(new THREE.ShapeGeometry(g), '#8a6a4c', { at: [x, 0, z1 - 0.12], mat: 'glow', vary: 0.1 }); // dusk in the high panes, lamplight in the low ones
    k.box([cw - 0.2, Math.min(h, 2.95) - bot, 0.03], i % 3 === 1 ? '#ffd79a' : LIT, { at: [x + (a + b) / 2, (Math.min(h, 2.95) + bot) / 2, z1 - 0.1], mat: 'glow', vary: 0.03 });
    if (i % 2) k.ball(0.17, '#fff0cf', { at: [x + (a + b) / 2, Math.min(h - 0.5, 3.7), z1 - 0.09], mat: 'glow', detail: 1 }); // the lamps inside
    for (const y of [1.0, 2.95, 4.9]) if (y < h) k.box([cw, 0.17, 0.2], TRIM, { at: [x + (a + b) / 2, y, z1 - 0.05] });
  }
  for (let i = 0; i <= n; i++) { const u = -half + i * cw, h = Math.max(1.2, height(u)); k.box([0.26, h, 0.32], i % n ? TRIM : BEAM, { at: [x + u, h / 2, z1 - 0.02] }); }
  { // the great arch under the eaves, on slanting struts
    const z = z1 + 1.65, m = 12, y = (u) => height(u) + 0.02 - 0.5 * (Math.abs(u) / half) ** 2; let was = null;
    for (let i = 0; i <= m; i++) { const u = (i / m - 0.5) * 2 * (half + 0.7), p = [x + u, eave + (half - Math.abs(u)) * pitch * 0.72 + 0.25 * (1 - (u / half) ** 2), z]; if (was) { const dx = p[0] - was[0], dy = p[1] - was[1]; k.box([Math.hypot(dx, dy) + 0.1, 0.34, 0.3], BEAM, { at: [(p[0] + was[0]) / 2, (p[1] + was[1]) / 2, z], rot: [0, 0, Math.atan2(dy, dx)] }); } was = p; }
    for (const s of [-1, 1]) { stones(k, 0.9, 0.9, 1.1, { x: x + s * (half + 0.7), z }); k.box([0.42, eave - 0.6, 0.42], BEAM, { at: [x + s * (half + 0.7), 1.1 + (eave - 1.2) / 2, z] }); }
    k.box([0.3, half * pitch * 0.3, 0.3], BEAM, { at: [x, top - half * pitch * 0.2, z] });
    wreath(k, x, top - 1.75, z + 0.25, w > 14 ? 0.72 : 0.5);
  }
  return top;
}

/** The whole building. Its front is +z: rooms behind, the hall out in front, balconies stacked at both corners. */
export function lodge() {
  const k = new Kit(), f = 8, W = 20, top = 0.9 + 4 * FH, L = (i) => 0.9 + i * FH; // f: from the middle to the front wall
  stones(k, 28.4, 2 * f + 0.5, 0.95);
  siding(k, W, 2 * f, 0.9, top, SIDING);
  siding(k, 6.4, 0.3, L(1), top, CREAMY, { z: f + 0.05 });
  for (let i = 1; i < 4; i++) { for (const x of [-7.9, -4.9, 4.9, 7.9]) pane(k, 0, x, L(i) + 1.55, f, Math.abs(x) > 6 ? 1.2 : 1.9); for (const x of [-1.6, 1.6]) pane(k, 0, x, L(i) + 1.55, f + 0.2, 1.6); }
  for (let i = 0; i < 4; i++) for (const x of [-8, -4, 0, 4, 8]) pane(k, 2, x, L(i) + 1.55, f, 1.6);
  k.box([W + 0.2, 0.22, 2 * f + 0.2], TRIM, { at: [0, L(1), 0] });
  for (const s of [-1, 1]) { // the corners: balconies one over another, front and back, rooms between
    siding(k, 4.2, 9.6, 0.9, top, s > 0 ? SIDING2 : CREAMY, { x: s * 12, z: 0 });
    for (let i = 0; i < 4; i++) for (const z of [-3, 0, 3]) pane(k, s, z, L(i) + 1.55, 14.1, 1.5);
    for (const [z0, z1] of [[4.8, f], [-f, -4.8]]) {
      const zo = Math.abs(z0) > Math.abs(z1) ? z0 : z1;
      for (let i = 0; i < 4; i++) {
        k.box([4.3, 0.22, 3.3], TRIM, { at: [s * 12, L(i), (z0 + z1) / 2] });
        if (i) { rails(k, s * 10.1, s * 14, L(i), zo); rails(k, z0, z1, L(i), s * 14, true); }
        pane(k, zo > 0 ? 0 : 2, s * 12, L(i) + 1.4, 4.8, 2.2, 1.9);
      }
      for (const x of [10.35, 14]) k.box([0.36, top - 0.9, 0.36], BEAM, { at: [s * x, 0.9 + (top - 0.9) / 2, zo] });
      for (const x of [10.35, 14]) k.box([0.2, 0.2, 1.3], BEAM, { at: [s * x, top - 0.5, zo - Math.sign(zo) * 0.5], rot: [Math.sign(zo) * 0.8, 0, 0] });
    }
    // a lean-to roof over them, loaded with snow
    k.box([5.4, 0.24, 2 * f + 1.8], TRIM, { at: [s * 12.3, top + 0.75, 0], rot: [0, 0, -s * 0.36] }).box([5.5, 0.4, 0.2], BEAM, { at: [s * 12.3, top + 0.68, f + 0.9], rot: [0, 0, -s * 0.36] }).box([5.2, 0.5, 2 * f + 1.5], SNOW, { at: [s * 12.25, top + 1.1, 0], rot: [0, 0, -s * 0.36], vary: 0.012 }).box([2.4, 0.34, 2 * f + 1.2], SNOW, { at: [s * 13.4, top + 1.0, 0], rot: [0, 0, -s * 0.36], vary: 0.012 });
  }
  // the top: a terrace, a gable set back behind it, and a wider one behind that
  const t2 = top + FH, t3 = t2 + 1.9, set = f - 2.2;
  k.box([W, 0.26, 2 * f + 0.3], TRIM, { at: [0, top + 0.05, 0] }).box([W - 0.5, 0.14, 2.0], SNOW, { at: [0, top + 0.2, f - 1.1] });
  siding(k, W + 0.1, 0.24, top, top + 0.5, SIDING, { z: f }); rails(k, -8.2, 8.2, top + 0.1, f - 0.05);
  siding(k, 17, 2 * set, top + 0.1, t2, SIDING, { z: -0.2 }); siding(k, 20.6, 10.6, top + 0.1, t2 - 0.2, CREAMY, { z: -2.6 });
  for (const x of [-7, -3.5, 0, 3.5, 7]) pane(k, 2, x, top + 1.5, 7.9, 1.6);
  for (const x of [-6.4, -2.6, 2.6, 6.4]) pane(k, 0, x, top + 1.5, set - 0.2, 2.6, 2.0, x !== 2.6, 3);
  gable(k, 17, t2, f - 7, set - 0.2, { pitch: 0.36, over: 1.4, out: 2.2 });
  for (const x of [-7.6, 0, 7.6]) k.box([0.34, t2 - top + (x ? 0.1 : 1.9), 0.34], BEAM, { at: [x, top + (t2 - top + (x ? 0.1 : 1.9)) / 2, f - 0.4] });
  for (const x of [-1.2, 1.2]) pane(k, 0, x, t2 + 1.1, set - 0.2, 1.2, 1.3);
  siding(k, 21, 11, t2 - 0.2, t3, CREAMY, { z: -2.4 }); siding(k, 21.05, 0.2, t2 + 0.6, t3, SIDING, { z: 3.1 });
  for (const x of [-8.4, 8.4]) pane(k, 0, x, t3 - 0.55, 3.2, 1.2, 0.6);
  for (const s of [-1, 1]) for (const z of [-6, -2.5, 1]) pane(k, s, z, t3 - 0.95, 10.5, 1.3, 1.2);
  const peak = gable(k, 21, t3, -7.6, 3.2, { pitch: 0.36, over: 1.3, out: 1.6, truss: false });
  stones(k, 2, 1.7, 3.6, { x: 4.4, y: peak - 3.2, z: -3.4 }); k.box([2.4, 0.3, 2.1], SNOW, { at: [4.4, peak + 0.55, -3.4] });
  // the hall and the low wings to either side of it
  for (const s of [-1, 1]) {
    siding(k, 6, 6, 0.9, 3.3, SIDING2, { x: s * 11, z: f + 3 }); stones(k, 6.2, 6.2, 0.95, { x: s * 11, z: f + 3 }); pane(k, 0, s * 11.6, 2.15, f + 6, 2.8, 1.2, true, 3); pane(k, s, f + 3, 2.15, 14, 2.4, 1.2, true, 3);
    k.box([7.6, 0.22, 8], TRIM, { at: [s * 11, 3.75, f + 3.2], rot: [0.09, 0, 0] }).box([7.6, 0.34, 0.2], BEAM, { at: [s * 11, 3.4, f + 7.2] }).box([7.5, 0.5, 7.8], SNOW, { at: [s * 11, 4.05, f + 3.2], rot: [0.09, 0, 0], vary: 0.012 });
  }
  hall(k, 16, f - 0.2, f + 9);
  stones(k, 1.9, 1.6, 7, { x: 5.6, z: f + 3 }); k.box([2.3, 0.3, 2], SNOW, { at: [5.6, 7.15, f + 3] });
  for (const s of [-1, 1]) stones(k, 3.4, 0.5, 1.0, { x: s * 4.2, z: f + 9.5 });
  for (let i = 0; i < 2; i++) k.box([4.4 + i * 0.5, 0.2, 1.4 - i * 0.4], ROCK, { at: [0, 0.3 - i * 0.18, f + 9.8 + i * 0.3], vary: 0.05 });
  const g = k.build(); g.userData.chimney = [5.6, 7.4, f + 3];
  return g;
}

/** The apartments across the way: sandy walls stepping up between square towers. */
export function flats() {
  const k = new Kit(), SAND = '#c9a878', D = 10, steps = [[-9, 6, 3], [-3, 6, 4], [3, 6, 4], [9, 6, 3]];
  stones(k, 24.6, D + 0.5, 0.8);
  for (const [x, w, n] of steps) {
    k.box([w, n * FH, D], SAND, { at: [x, 0.8 + n * FH / 2, 0], vary: 0.012 }).box([w + 0.3, 0.3, D + 0.6], TRIM, { at: [x, 0.9 + n * FH, 0] }).box([w + 0.1, 0.42, D + 0.4], SNOW, { at: [x, 1.25 + n * FH, 0], vary: 0.012 });
    for (let i = 0; i < n; i++) { const y = 0.8 + i * FH; pane(k, 0, x, y + 1.5, D / 2, 2.4, 1.7, rnd() < 0.6, 3); pane(k, 2, x, y + 1.5, D / 2, 1.6); if (i) { k.box([3.4, 0.2, 1.3], TRIM, { at: [x, y, D / 2 + 0.65] }); rails(k, x - 1.7, x + 1.7, y, D / 2 + 1.25); } }
  }
  for (const x of [-12, -6, 0, 6, 12]) { const h = Math.abs(x) > 8 ? 10.6 : 13.6; k.box([1.5, h, 1.7], SAND, { at: [x, 0.8 + h / 2, D / 2 - 0.2], vary: 0.012 }).box([1.9, 0.4, 2.1], '#b58f63', { at: [x, 0.9 + h, D / 2 - 0.2] }).box([1.7, 0.26, 1.9], SNOW, { at: [x, 1.2 + h, D / 2 - 0.2] }); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (const z of [-2.5, 1.5]) pane(k, s, z, 0.8 + i * FH + 1.5, 12, 1.5);
  k.box([24, 0.2, 2.6], TRIM, { at: [0, 3.45, D / 2 + 1.3], rot: [0.12, 0, 0] }).box([24, 0.4, 2.6], SNOW, { at: [0, 3.72, D / 2 + 1.3], rot: [0.12, 0, 0], vary: 0.012 });
  for (let x = -11.5; x <= 12; x += 4.6) k.box([0.28, 3.2, 0.28], BEAM, { at: [x, 1.6, D / 2 + 2.3] });
  return k.build();
}
