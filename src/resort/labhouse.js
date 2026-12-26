import * as THREE from 'three';
import { Kit, rnd } from './Kit.js';
import { roofOf } from './roofs.js';

/**
 * Lily's lab, as it stands in the village: on the left of the way in from the finish, before the plaza. A workshop to look into, a tower with a telescope,
 * a glasshouse where things bubble. Its front is at +z, its door leads down to the rooms of src/lab. In the village's axes; metres.
 */
export const LAB = { x: 18, z: 17, rot: -2.0, w: 11, d: 9, roof: 0.72, door: 1.9 };
const { PI, sin, cos, hypot, atan, max, min, abs } = Math, TOWER = { x: -7.1, z: 0.2, r: 2.05, h: 5.3 }, HOT = { x0: 5.6, x1: 9.5, z0: -3.1, z1: 2.9 };
const TEAL = '#1f6a6d', DEEP = '#174f51', CREAM = '#e9dfc8', DARK = '#4c3527', STONE = '#77757c', SNOW = '#eef2f6', COPPER = '#a8623c', IRON = '#30363e', ORANGE = '#d9693a', GLOW = '#ffc873', BRASS = '#c4933f';
export const labRoof = (x, y, z) => roofOf({ w: LAB.w, d: LAB.d, roof: LAB.roof }, x, y, z, LAB.rot, 'LILY\'S LAB');
/** What she walks round: half as wide, half as deep, how high, and where, from the middle. */
export const SOLID = [[LAB.w / 2 + 0.15, LAB.d / 2 + 0.15, 3.5, 0, 0], [(HOT.x1 - HOT.x0) / 2 + 0.25, (HOT.z1 - HOT.z0) / 2 + 0.2, 2.6, (HOT.x0 + HOT.x1) / 2, -0.1], [TOWER.r * 0.92, TOWER.r * 0.92, 5.3, TOWER.x, TOWER.z], [1.35, 0.75, 0.5, LAB.door, LAB.d / 2 + 0.3]];
export const CHIMNEY = [-2.7, 8.55, -1.9];
const shine = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), toneMapped: false });

/** LILY'S LAB, bent out of glass tube. */
function neon(w, h) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = g.lineCap = 'round'; g.font = 'italic 900 150px "Trebuchet MS", "Gill Sans", sans-serif';
  for (const [text, x, hue] of [['Lily\'s', 335, '255,120,170'], ['LAB', 745, '90,235,240']]) { for (const [size, a, blur] of [[26, 0.20, 34], [13, 0.55, 14], [6, 1, 0]]) { g.shadowBlur = blur; g.shadowColor = `rgb(${hue})`; g.lineWidth = size; g.strokeStyle = blur ? `rgba(${hue},${a})` : '#fff6fa'; g.strokeText(text, x, 122); } }
  g.shadowBlur = 16; g.shadowColor = 'rgb(255,180,90)'; g.lineWidth = 8; g.strokeStyle = '#ffd9a0'; g.beginPath(); g.moveTo(120, 226); g.bezierCurveTo(330, 206, 640, 246, 900, 214); g.stroke();
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false })); m.name = 'NEON'; return m;
}
export class LabHouse {
  constructor() {
    this.group = new THREE.Group(); this.group.name = 'LABHOUSE'; this.bubbles = [];
    const k = new Kit(); this.house(k); this.front(k); this.roof(k); this.tower(k); this.glasshouse(k); this.yard(k); this.group.add(k.build()); this.moving();
  }
  /** Boards on a base of stone, but for the front. */
  house(k) {
    const { w, d } = LAB, H = 3.5, B = 0.75, f = d / 2;
    k.box([w + 0.24, B, d + 0.24], STONE, { at: [0, B / 2, 0], vary: 0.1 }); for (let x = -w / 2; x < w / 2; x += 0.55) k.box([0.5, rnd(0.2, 0.34), 0.14], STONE, { at: [x + 0.27, rnd(0.2, 0.6), f + 0.14], vary: 0.2 });
    for (let y = B; y < H - 0.05; y += 0.275) k.box([w, 0.262, d - 1.5], TEAL, { at: [0, y + 0.13, -0.75], vary: 0.05 });
    for (const x of [-1, 1]) for (const z of [-f, f]) k.box([0.3, H - B, 0.3], CREAM, { at: [x * w / 2, (H + B) / 2, z], vary: 0.04 });
    for (const s of [-1, 1]) for (let y = B; y < H - 0.05; y += 0.275) k.box([0.16, 0.262, 1.5], TEAL, { at: [s * (w / 2 - 0.08), y + 0.13, f - 0.75], vary: 0.05 });
    for (const x of [-3.2, 0, 3.2]) this.pane(k, x, 2.1, -f, 1.2, 1.2, -1);
  }
  /** A small lit window; `s`: which way it looks along z. */
  pane(k, x, y, z, w, h, s = 1) { k.box([w + 0.26, h + 0.26, 0.1], CREAM, { at: [x, y, z + s * 0.03] }).box([w, h, 0.06], GLOW, { at: [x, y, z + s * 0.075], mat: 'glow', vary: 0.05 }).box([0.07, h, 0.05], CREAM, { at: [x, y, z + s * 0.12] }).box([w, 0.07, 0.05], CREAM, { at: [x, y + 0.1, z + s * 0.12] }).box([w + 0.4, 0.12, 0.3], SNOW, { at: [x, y - h / 2 - 0.1, z + s * 0.16] }); }
  /** The big window, with the workshop behind it, and the door. */
  front(k) {
    const f = LAB.d / 2, hw = LAB.w / 2, X0 = -4.95, X1 = -0.05, Y0 = 1.25, Y1 = 3.15, D = LAB.door, wall = (x0, x1, y0, y1) => { for (let y = y0; y < y1 - 0.02; y += 0.275) { const h = min(0.275, y1 - y); k.box([x1 - x0, h - 0.013, 0.16], TEAL, { at: [(x0 + x1) / 2, y + h / 2, f - 0.08], vary: 0.05 }); } };
    wall(-hw, X0, 0.75, 3.5); wall(X0, X1, 0.75, Y0); wall(X0, X1, Y1, 3.5); wall(X1, hw, 0.75, 3.5);
    // the room, lit from inside: nothing in there waits for the sun
    const mid = (X0 + X1) / 2, back = f - 1.42, dim = (c) => `#${new THREE.Color(c).multiplyScalar(0.42).getHexString()}`, glow = (size, color, at, o = {}) => k.box(size, dim(color), { at, mat: 'glow', skin: 'lamp', vary: 0.03, ...o });
    for (let i = 0; i < 9; i++) glow([(X1 - X0) / 9 - 0.015, Y1 - Y0 + 0.3, 0.04], ['#8a5c36', '#94643c', '#83562f'][i % 3], [X0 + (i + 0.5) * (X1 - X0) / 9, (Y0 + Y1) / 2, back]);
    glow([X1 - X0, 0.05, 1.4], '#5b3a22', [mid, Y0 - 0.02, f - 0.75]); glow([X1 - X0, 0.05, 1.4], '#6d4a2c', [mid, Y1 + 0.02, f - 0.75]); for (const x of [X0, X1]) glow([0.05, Y1 - Y0, 1.4], '#6b4628', [x, (Y0 + Y1) / 2, f - 0.75]);
    [['#e8622c', '#f6d25a'], ['#2f9aa0', '#e9f2ee'], ['#c9466f', '#ffd3df'], ['#ece4d2', '#3a4f86']].forEach(([a, b], i) => { const x = X0 + 0.55 + i * 0.44; k.add(new THREE.CapsuleGeometry(0.15, 1.05, 6, 14).scale(1, 1, 0.12), dim(a), { at: [x, 2.35, back + 0.07], mat: 'glow', skin: 'lamp', vary: 0 }).add(new THREE.CapsuleGeometry(0.06, 0.62, 5, 12).scale(1, 1, 0.12), dim(b), { at: [x, 2.35, back + 0.085], mat: 'glow', skin: 'lamp', vary: 0 }); }); // her boards, on the wall
    glow([2.5, 0.09, 0.6], '#b9824a', [-1.55, 1.92, f - 0.85]); for (const x of [-2.7, -0.4]) glow([0.1, 0.7, 0.5], '#7b5230', [x, 1.55, f - 0.85]); // the bench, a board across it, and what stands about on it
    k.add(new THREE.CapsuleGeometry(0.16, 1.3, 6, 16).rotateZ(PI / 2).scale(1, 0.12, 1), dim('#f08a3c'), { at: [-1.6, 2.02, f - 0.75], mat: 'glow', skin: 'lamp', vary: 0 });
    for (const [x, c, h] of [[-0.75, '#58d6c8', 0.26], [-0.5, '#f07aa8', 0.34], [-0.28, '#ffd35c', 0.2]]) k.cyl(0.075, 0.05, h, dim(c), { at: [x, 1.97 + h / 2, f - 1.0], sides: 10, mat: 'glow', skin: 'lamp', vary: 0 }); 
    glow([1.9, 0.05, 0.24], '#7b5230', [-1.35, 2.72, back + 0.14]); for (let i = 0; i < 9; i++) glow([0.10, 0.17 + 0.05 * ((i * 3) % 4), 0.14], ['#c65a3a', '#3f7f83', '#d9b24a', '#8a4a6a', '#e9dfc8'][i % 5], [-2.15 + i * 0.2, 2.83 + 0.025 * ((i * 3) % 4), back + 0.14]);
    k.cyl(0.015, 0.015, 0.3, IRON, { at: [-1.7, 3.0, f - 0.8], sides: 6 }).cyl(0.23, 0.07, 0.16, ORANGE, { at: [-1.7, 2.82, f - 0.8], sides: 16, mat: 'glow', skin: 'lamp' }).ball(0.085, '#fff3cf', { at: [-1.7, 2.74, f - 0.8], mat: 'glow', skin: 'lamp', vary: 0 });
    k.box([X1 - X0, Y1 - Y0, 0.02], '#24343a', { at: [mid, (Y0 + Y1) / 2, f - 0.06], mat: 'glass' });
    for (const y of [Y0, Y1]) k.box([X1 - X0 + 0.3, 0.16, 0.2], CREAM, { at: [mid, y, f + 0.02], vary: 0.03 }); for (let i = 0; i <= 3; i++) k.box([i % 3 ? 0.08 : 0.16, Y1 - Y0, 0.18], CREAM, { at: [X0 + (X1 - X0) * i / 3, (Y0 + Y1) / 2, f + 0.02], vary: 0.03 }); k.box([X1 - X0 + 0.5, 0.14, 0.42], SNOW, { at: [mid, Y0 - 0.02, f + 0.22] });
    for (let i = 0; i < 11; i++) k.box([(X1 - X0 + 0.5) / 11, 0.05, 0.9], i % 2 ? CREAM : ORANGE, { at: [X0 - 0.25 + (i + 0.5) * (X1 - X0 + 0.5) / 11, Y1 + 0.18, f + 0.42], rot: [0.42, 0, 0], vary: 0.02 });
    // the door: round at the top, with a porthole and a little roof of its own
    k.box([2.0, 2.5, 0.16], CREAM, { at: [D, 0.75 + 1.25, f + 0.04] }).box([1.62, 2.3, 0.12], ORANGE, { at: [D, 0.75 + 1.15, f + 0.1], vary: 0.03 }); for (const y of [1.0, 1.75, 2.85]) k.box([1.62, 0.1, 0.05], '#a84a26', { at: [D, y, f + 0.18] });
    k.torus(0.31, 0.055, BRASS, { at: [D, 2.32, f + 0.18], tube: 8, sides: 24, mat: 'metal' }).cyl(0.3, 0.3, 0.04, GLOW, { at: [D, 2.32, f + 0.165], rot: [PI / 2, 0, 0], sides: 24, mat: 'glow' }).ball(0.07, BRASS, { at: [D + 0.62, 1.8, f + 0.24], mat: 'metal' });
    for (let i = 0; i < 3; i++) k.box([2.6 + i * 0.3, 0.25, 0.42 * (3 - i) + 0.4], STONE, { at: [D, 0.75 - (i + 0.5) * 0.25, f + 0.35 + i * 0.21 + 0.2], vary: 0.06 });
    k.box([2.8, 0.12, 1.4], DARK, { at: [D, 3.38, f + 0.65], rot: [0.18, 0, 0] }).box([2.9, 0.26, 1.5], SNOW, { at: [D, 3.56, f + 0.67], rot: [0.18, 0, 0] }); for (const s of [-1, 1]) k.box([0.12, 0.12, 1.2], DARK, { at: [D + s * 1.15, 2.98, f + 0.5], rot: [-0.7, 0, 0] });
    for (const s of [-1, 1]) k.cyl(0.13, 0.09, 0.26, IRON, { at: [D + s * 1.28, 2.62, f + 0.22], sides: 8 }).ball(0.1, GLOW, { at: [D + s * 1.28, 2.45, f + 0.22], mat: 'glow' });
    k.torus(0.52, 0.075, BRASS, { at: [4.35, 2.3, f + 0.04], tube: 8, sides: 28, mat: 'metal' }).cyl(0.5, 0.5, 0.05, GLOW, { at: [4.35, 2.3, f + 0.03], rot: [PI / 2, 0, 0], sides: 28, mat: 'glow' }); for (const r of [0, PI / 2]) k.box([1.0, 0.05, 0.05], BRASS, { at: [4.35, 2.3, f + 0.08], rot: [0, 0, r], mat: 'metal' });
  }
  roof(k) {
    const { w, d, roof } = LAB, f = d / 2, H = 3.5, over = 1.1, rise = w / 2 * roof, len = hypot(w / 2 + over, (w / 2 + over) * roof), tilt = atan(roof), top = H + rise;
    for (let i = 0; i < 14; i++) { const y = i / 14 * rise, half = w / 2 - y / roof; if (half > 0.1) for (const z of [-1, 1]) k.box([half * 2, rise / 14 + 0.005, 0.16], TEAL, { at: [0, H + y + rise / 28, z * (f - 0.08)], vary: 0.05 }); }
    for (const s of [-1, 1]) {
      const cx = s * (w / 2 + over) / 2, cy = top - (w / 2 + over) / 2 * roof; k.box([len, 0.16, d + 2.4], DARK, { at: [cx, cy + 0.06, 0], rot: [0, 0, -s * tilt] }).box([len + 0.12, 0.46, d + 2.6], SNOW, { at: [cx + s * 0.05, cy + 0.4, 0], rot: [0, 0, -s * tilt], vary: 0.015 }).box([len, 0.32, 0.14], ORANGE, { at: [cx, cy + 0.02, f + 1.24], rot: [0, 0, -s * tilt], vary: 0.03 });
      for (let i = 0; i < d; i++) if (rnd() < 0.75) { const l = rnd(0.15, 0.55); k.add(new THREE.ConeGeometry(0.045, l, 5), '#cfe2f2', { at: [s * (w / 2 + over + 0.02), H - over * roof - 0.02 - l / 2, -f + i + rnd(0, 0.8)], rot: [PI, 0, 0] }); }
      for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12, x = s * u * (w / 2 + over); k.ball(0.075, ['#ffd27a', '#ff8fb5', '#7fe6e0', '#fff0cf'][i % 4], { at: [x, top - abs(x) * roof - 0.24, f + 1.34], mat: 'glow' }); }
    }
    k.box([0.9, 0.42, d + 2.6], SNOW, { at: [0, top + 0.5, 0] }); for (const x of [-0.92, -0.5, 0, 0.5, 0.92]) k.box([0.24, 0.3, 1.3], DARK, { at: [x * w / 2, top - abs(x * w / 2) * roof - 0.28, f + 0.6] });
    k.box([4.7, 1.3, 0.1], '#20232b', { at: [0, 4.55, f + 0.06], vary: 0.02 }); for (const y of [3.9, 5.2]) k.box([4.8, 0.08, 0.14], BRASS, { at: [0, y, f + 0.08], mat: 'metal' }); for (const x of [-2.36, 2.36]) k.box([0.08, 1.38, 0.14], BRASS, { at: [x, 4.55, f + 0.08], mat: 'metal' });
    k.cyl(0.52, 0.52, 0.06, GLOW, { at: [0, 5.98, f + 0.02], rot: [PI / 2, 0, 0], sides: 28, mat: 'glow' });
    { const [x, y, z] = CHIMNEY, foot = top - abs(x) * roof; k.cyl(0.42, 0.42, 0.5, STONE, { at: [x, foot + 0.4, z], sides: 14 }).cyl(0.27, 0.27, y - foot - 0.4, COPPER, { at: [x, (y + foot) / 2, z], sides: 16, mat: 'metal' }); for (const q of [0.35, 0.7]) k.cyl(0.31, 0.31, 0.1, BRASS, { at: [x, foot + (y - foot) * q, z], sides: 16, mat: 'metal' }); k.cyl(0.33, 0.27, 0.16, COPPER, { at: [x, y - 0.12, z], sides: 16, mat: 'metal' }).cyl(0.05, 0.40, 0.18, COPPER, { at: [x, y + 0.42, z], sides: 16, mat: 'metal' }); for (const a of [0, 2.1, 4.2]) k.cyl(0.018, 0.018, 0.4, IRON, { at: [x + 0.26 * cos(a), y + 0.14, z + 0.26 * sin(a)], sides: 5 }); }
    // a coil that makes sparks, on the ridge
    k.cyl(0.36, 0.30, 0.3, IRON, { at: [0, top + 0.85, -2.6], sides: 16 }).cyl(0.13, 0.13, 1.2, '#7d4a2e', { at: [0, top + 1.5, -2.6], sides: 14 }); for (let i = 0; i < 9; i++) k.torus(0.16, 0.035, COPPER, { at: [0, top + 1.05 + i * 0.115, -2.6], rot: [PI / 2, 0, 0], tube: 6, sides: 18, mat: 'metal' }); k.torus(0.28, 0.09, '#aeb8c2', { at: [0, top + 2.16, -2.6], rot: [PI / 2, 0, 0], tube: 8, sides: 22, mat: 'metal' });
  }
  /** A round tower of stone and boards; its dome is in moving(). */
  tower(k) {
    const { x, z, r, h } = TOWER, n = 22; k.cyl(r + 0.12, r + 0.06, 1.5, STONE, { at: [x, 0.75, z], sides: n, vary: 0.1 });
    for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; k.box([2 * PI * r / n - 0.012, h - 1.5, 0.12], i % 2 ? DEEP : TEAL, { at: [x + sin(a) * r, (h + 1.5) / 2, z + cos(a) * r], rot: [0, a, 0], vary: 0.05 }); }
    k.cyl(r - 0.06, r - 0.06, h - 0.2, '#2a2430', { at: [x, h / 2, z], sides: n }); for (const [y, t] of [[1.5, 0.1], [h - 0.02, 0.13]]) k.torus(r + 0.07, t, y > 2 ? BRASS : CREAM, { at: [x, y, z], rot: [PI / 2, 0, 0], tube: 8, sides: 36, mat: y > 2 ? 'metal' : 'matte' }); k.torus(r + 0.10, 0.09, SNOW, { at: [x, 1.6, z], rot: [PI / 2, 0, 0], tube: 6, sides: 36 });
    for (const [a, y] of [[0.05, 3.9], [-0.75, 2.6], [0.75, 2.6], [-1.5, 3.9]]) { const at = (d) => [x + sin(a) * (r + d), y, z + cos(a) * (r + d)]; k.add(new THREE.TorusGeometry(0.36, 0.06, 8, 24).rotateY(a), BRASS, { at: at(0.07), mat: 'metal' }).add(new THREE.CylinderGeometry(0.35, 0.35, 0.06, 24).rotateX(PI / 2).rotateY(a), GLOW, { at: at(0.05), mat: 'glow' }).add(new THREE.BoxGeometry(0.68, 0.05, 0.05).rotateY(a), BRASS, { at: at(0.10), mat: 'metal' }); }
  }
  /** Glass over a low wall. What bubbles in it is in moving(). */
  glasshouse(k) {
    const { x0, x1, z0, z1 } = HOT, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, hi = 3.15, lo = 2.35, up = atan((hi - lo) / w), long = hypot(w, hi - lo); k.box([w + 0.2, 0.75, d + 0.2], STONE, { at: [xm, 0.375, zm], vary: 0.12 }).box([w + 0.3, 0.09, d + 0.3], CREAM, { at: [xm, 0.79, zm], vary: 0.03 });
    const top = (x) => hi - (x - x0) * (hi - lo) / w; for (const z of [z0, z1]) { k.box([w, 1.6, 0.03], '#bfe6e6', { at: [xm, 1.6, z], mat: 'glass' }); for (let i = 0; i <= 4; i++) { const x = x0 + w * i / 4, h = top(x) - 0.8; k.box([0.08, h, 0.1], IRON, { at: [x, 0.8 + h / 2, z] }); } k.box([w, 0.06, 0.08], IRON, { at: [xm, 1.75, z] }); }
    k.box([0.03, 1.55, d], '#bfe6e6', { at: [x1, 1.58, zm], mat: 'glass' }).box([0.08, 0.06, d], IRON, { at: [x1, 1.75, zm] }); for (let i = 0; i <= 6; i++) k.box([0.1, lo - 0.8, 0.08], IRON, { at: [x1, (lo + 0.8) / 2, z0 + d * i / 6] });
    k.box([long, 0.03, d], '#cdeaea', { at: [xm, (hi + lo) / 2, zm], rot: [0, 0, -up], mat: 'glass' }); for (let i = 0; i <= 6; i++) k.box([long, 0.09, 0.07], IRON, { at: [xm, (hi + lo) / 2 + 0.02, z0 + d * i / 6], rot: [0, 0, -up] }); for (const [x, y] of [[x0 + 0.05, hi], [x1, lo]]) k.box([0.12, 0.12, d + 0.1], CREAM, { at: [x, y, zm] }); k.box([1.25, 0.24, d + 0.1], SNOW, { at: [x0 + 0.7, hi + 0.02, zm], rot: [0, 0, -up] }).box([0.9, 0.18, 2.1], SNOW, { at: [x1 - 0.6, lo + 0.24, zm - 1.6], rot: [0, 0, -up] });
    k.box([w - 0.5, 0.08, d - 0.4], '#6d4a2c', { at: [xm, 0.88, zm] }); for (const [x, z, r, h, c] of [[6.2, 2.1, 0.34, 1.15, '#4f8f4a'], [9.0, 2.2, 0.30, 0.95, '#6aa352'], [9.0, -2.3, 0.36, 1.2, '#3f7f4d'], [6.3, -2.2, 0.3, 1.0, '#74a84e']]) { k.cyl(0.18, 0.24, 0.3, ORANGE, { at: [x, 1.07, z], sides: 12 }); for (let i = 0; i < 9; i++) { const a = i * 2.4; k.add(new THREE.SphereGeometry(1, 8, 6), c, { at: [x + cos(a) * r * 0.55, 1.25 + h * i / 11, z + sin(a) * r * 0.55], scale: [0.20, 0.09, 0.11], rot: [0, -a, 0.5], vary: 0.12 }); } }
    this.tubes = [[7.0, 1.6, '#58e0d2', 1.15], [7.75, 2.0, '#ff7fb0', 0.85], [8.4, 1.5, '#ffc04a', 1.05], [7.4, -0.6, '#8fe05a', 0.95], [8.5, -0.9, '#9a8cff', 1.2]]; for (const [x, z, , h] of this.tubes) { k.cyl(0.25, 0.25, 0.14, BRASS, { at: [x, 0.99, z], sides: 16, mat: 'metal' }).cyl(0.23, 0.23, 0.1, BRASS, { at: [x, 1.08 + h, z], sides: 16, mat: 'metal' }); } k.pipe([[7.0, 2.28, 1.6], [7.0, 2.42, 1.6], [7.75, 2.42, 2.0], [7.75, 1.98, 2.0]], 0.035, COPPER, { mat: 'metal' }); k.pipe([[8.5, 2.3, -0.9], [8.5, 2.42, -0.9], [7.4, 2.5, -0.6], [7.4, 2.05, -0.6]], 0.035, COPPER, { mat: 'metal' });
  }
  /** What she has left outside. */
  yard(k) {
    const f = LAB.d / 2; for (const [x, a, c, b] of [[-5.0, 0.03, '#d23c4a', '#f7e3b0'], [-4.55, -0.04, '#2f7fb8', '#e9f2f6'], [-4.1, 0.05, '#f0a93c', '#6a3a7c']]) k.add(new THREE.CapsuleGeometry(0.145, 1.22, 6, 14).scale(1, 1, 0.14), c, { at: [x, 0.78, f + 0.42], rot: [-0.18, 0, a], vary: 0 }).add(new THREE.CapsuleGeometry(0.05, 0.7, 5, 10).scale(1, 1, 0.14), b, { at: [x, 0.79, f + 0.447], rot: [-0.18, 0, a], vary: 0 });
    for (const [x, y, z, s, r] of [[4.4, 0.3, f + 0.62, 0.6, 0.2], [5.05, 0.26, f + 0.55, 0.52, -0.3], [4.62, 0.82, f + 0.58, 0.44, 0.6]]) { k.box([s, s, s], '#8f6340', { at: [x, y, z], rot: [0, r, 0], vary: 0.08 }); for (const q of [-1, 1]) k.box([s + 0.03, 0.06, s + 0.03], DARK, { at: [x, y + q * s * 0.36, z], rot: [0, r, 0] }); } k.box([0.5, 0.1, 0.5], SNOW, { at: [4.62, 1.08, f + 0.58], rot: [0, 0.6, 0] });
    for (const [x, z, r] of [[-5.9, f + 0.2, 0.6], [6.6, f - 0.6, 0.55], [8.7, f - 0.9, 0.7], [-7.4, 2.9, 0.6], [-9.2, -0.4, 0.65], [5, -f - 0.4, 0.8], [-3, -f - 0.4, 0.9]]) k.ball(r, SNOW, { at: [x, 0.02, z], scale: [1.4, 0.5, 0.8], detail: 3, vary: 0.01 });
  }
  /** The dome and its telescope, a dish, a gear in the gable, the sign, the sparks and the bubbles. */
  moving() {
    const f = LAB.d / 2, top = 3.5 + LAB.w / 2 * LAB.roof, make = (at, draw) => { const g = new THREE.Group(), k = new Kit(); draw(k); g.add(k.build()); g.position.set(...at); this.group.add(g); return g; }, r = TOWER.r + 0.12;
    this.dome = make([TOWER.x, TOWER.h, TOWER.z], (k) => {
      const n = 26, gap = 2; k.cyl(r + 0.03, r + 0.03, 0.22, COPPER, { at: [0, 0.10, 0], sides: 36, mat: 'metal' }); for (let i = gap; i < n; i++) { const a0 = (i - gap / 2) / n * 2 * PI, g = new THREE.SphereGeometry(r, 2, 12, a0 + PI / 2, 2 * PI / n, 0, PI / 2); k.add(g, i % 2 ? COPPER : '#b56d44', { at: [0, 0.2, 0], mat: 'metal', vary: 0.02 }); }
      for (const s of [-1, 1]) k.add(new THREE.TorusGeometry(r + 0.02, 0.055, 6, 18, PI / 2).rotateY(-PI / 2 + s * gap / n * PI), BRASS, { at: [0, 0.2, 0], mat: 'metal' }); k.ball(r - 0.1, '#17141d', { at: [0, 0.18, 0], detail: 3, vary: 0 });
      const t = 0.75, dir = (l) => [0, 0.75 + sin(t) * l, cos(t) * l]; for (const [l, len, a, b, c] of [[1.5, 1.5, 0.27, 0.27, CREAM], [2.35, 0.32, 0.33, 0.33, BRASS], [0.9, 0.2, 0.31, 0.31, BRASS]]) k.cyl(a, b, len, c, { at: dir(l), rot: [PI / 2 - t, 0, 0], sides: 18, mat: c === BRASS ? 'metal' : 'matte', vary: 0.01 }); k.cyl(0.27, 0.27, 0.03, '#bfe6ff', { at: dir(2.5), rot: [PI / 2 - t, 0, 0], sides: 18, mat: 'glow', skin: 'lamp' }); k.ball(0.14, BRASS, { at: [0, r + 0.26, 0], mat: 'metal' });
      k.add(new THREE.SphereGeometry(r + 0.07, 18, 5, PI * 0.72 + PI / 2, PI * 0.95, 0.05, 0.62), SNOW, { at: [0, 0.2, 0] });
    });
    this.dish = make([3.0, top - 3.0 * LAB.roof + 2.35, 0.6], (k) => { k.add(new THREE.SphereGeometry(0.75, 22, 8, 0, 2 * PI, 0, 0.95).rotateX(-PI / 2 - 0.5), '#dfe5ea', { at: [0, -0.3, -0.52], mat: 'metal' }); k.add(new THREE.SphereGeometry(0.73, 22, 8, 0, 2 * PI, 0, 0.95).scale(-1, 1, 1).rotateX(-PI / 2 - 0.5), '#c4ccd4', { at: [0, -0.3, -0.5] }); k.pipe([[0, 0.05, -1.0], [0, 0.42, -0.28]], 0.02, IRON).ball(0.07, ORANGE, { at: [0, 0.42, -0.28] }); }); { const k = new Kit(), y = top - 3 * LAB.roof; k.cyl(0.06, 0.06, 2.2, IRON, { at: [3.0, y + 1.2, 0.6], sides: 8 }); this.group.add(k.build()); }
    this.gear = make([0, 5.98, f + 0.1], (k) => { k.torus(0.34, 0.06, DARK, { tube: 6, sides: 24 }); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; k.box([0.12, 0.13, 0.08], DARK, { at: [cos(a) * 0.43, sin(a) * 0.43, 0], rot: [0, 0, a] }); } for (const a of [0, PI / 3, -PI / 3]) k.box([0.66, 0.05, 0.05], DARK, { rot: [0, 0, a] }); k.ball(0.08, BRASS, { mat: 'metal' }); }); { const k = new Kit(); k.torus(0.56, 0.08, CREAM, { at: [0, 5.98, f + 0.05], tube: 8, sides: 30 }); this.group.add(k.build()); }
    this.sign = neon(4.5, 1.12); this.sign.position.set(0, 4.55, f + 0.16); this.group.add(this.sign);
    this.spark = new THREE.Group(); this.spark.position.set(0, top + 2.2, -2.6); const blue = shine(1.4, 2.6, 4.2); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.5, p = [new THREE.Vector3(0.3 * cos(a), 0, 0.3 * sin(a))]; for (let j = 1; j < 6; j++) p.push(new THREE.Vector3((0.3 + 0.15 * j) * cos(a + 0.3 * sin(j * 2.3 + i)), 0.10 * j + 0.12 * sin(j * 3.1 + i * 2), (0.3 + 0.15 * j) * sin(a + 0.3 * sin(j * 2.3 + i)))); this.spark.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, false, 'catmullrom', 0), 10, 0.016, 4), blue)); } this.group.add(this.spark);
    const ball = new THREE.SphereGeometry(1, 8, 6); for (const [i, [x, z, c, h]] of this.tubes.entries()) { const hue = new THREE.Color(c), m = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, h, 18), new THREE.MeshBasicMaterial({ color: hue.clone().multiplyScalar(0.95), transparent: true, opacity: 0.78 })); m.position.set(x, 1.05 + h / 2, z); this.group.add(m); const light = new THREE.MeshBasicMaterial({ color: hue.clone().lerp(new THREE.Color('#fff'), 0.7) }); for (let j = 0; j < 4; j++) { const b = new THREE.Mesh(ball, light); this.group.add(b); this.bubbles.push({ b, x, z, h, u: j / 4 + i * 0.13, a: i * 2 + j * 1.7 }); } }
    this.update(0);
  }
  /** `t`: seconds since the village was built. `night`: 0 by day, 1 in the dark. */
  update(t, night = 0) {
    this.dome.rotation.y = 0.55 + 0.9 * sin(t * 0.045); this.dish.rotation.y = 0.8 * sin(t * 0.23) + 0.3; this.gear.rotation.z = -t * 0.5;
    const buzz = sin(t * 0.9) > 0.985 ? 0.55 + 0.45 * Math.sign(sin(t * 47)) : 1; this.sign.material.color.setScalar(buzz * (1.15 + 0.35 * night));
    const zap = (t * 0.21) % 1; this.spark.visible = zap < 0.10 && sin(t * 61) > -0.3; this.spark.rotation.y = Math.floor(t * 17) * 1.3;
    for (const q of this.bubbles) { const u = (t * 0.22 + q.u) % 1; q.b.position.set(q.x + 0.09 * sin(q.a + u * 7), 1.09 + u * (q.h - 0.08), q.z + 0.09 * cos(q.a + u * 5)); q.b.scale.setScalar(0.020 + 0.022 * max(0, sin(PI * u))); }
  }
}
