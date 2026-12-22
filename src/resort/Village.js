import * as THREE from 'three';
import { Kit, picture, rnd } from '../lab/Kit.js';
import { treeGeometry } from '../render/Things.js';
import { snowMaterial } from './snow.js';
import { TERRACE, RUNS } from './runs.js';
import { STATION } from './Lift.js';
import { calm } from './calm.js';
import { GONDOLA } from './Gondola.js';

const WOOD = '#7a5236', DARK = '#4c3527', PLANK = '#8f6340', STONE = '#77757c', SNOW = '#eef2f6', GLOW = '#ffc873', IRON = '#30363e', CREAM = '#e9dfc8', PLASTER = '#d9cbb2', LARCH = '#4a3022', RED = '#a63d2f', TEAL = '#1f6a6d';
export const SIZE = [170, 172], MID = 0;
const { smoothstep } = THREE.MathUtils;

/**
 * The resort at the foot of the hill. Local axes: x to the right as you look up the hill, z down the valley, y up, with
 * the plaza at the middle. Laid out after real places: no cars, a winding street of shops with no right angles and a plaza the
 * sun gets into (Whistler), and larch barns on stone discs behind the church (Zermatt). Everything solid is also listed in `walls`, for the walker and the camera.
 */
export class Village {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.position.set(0, TERRACE.y, TERRACE.z);
    scene.add(this.group);
    this.walls = { boxes: [], circles: [], limits: { x: [-62, 66], z: [-66, 63] } };
    this.time = 0;
    this.ground(); this.lodge(); this.street(); this.church(); this.barns(); this.base(); this.plaza(); this.signs(); this.finish(); this.edge(); this.groomer(); this.trees(); this.smoke();
    calm(this.group);
  }

  put(kit, x, z, rot = 0, solid = null) {
    const g = kit instanceof Kit ? kit.build() : kit;
    g.position.set(x, 0, z); g.rotation.y = rot;
    this.group.add(g);
    if (solid) this.block(x, z, rot, ...solid);
    return g;
  }
  /** Solid box, given in the axes of something standing at x, z and turned by rot. */
  block(x, z, rot, hw, hd, h = 3, u = 0, v = 0) { const c = Math.cos(rot), s = Math.sin(rot); this.walls.boxes.push({ x: x + u * c + v * s, z: z - u * s + v * c, hw, hd, rot, h }); }
  round(x, z, r) { this.walls.circles.push({ x, z, r }); }
  /** A point given in the axes of something standing at x, z and turned by rot. */
  static from(x, z, rot, u, v) { const c = Math.cos(rot), s = Math.sin(rot); return [x + u * c + v * s, z - u * s + v * c]; }

  // ---------------------------------------------------------------- ground
  ground() {
    // where people walk, drawn from above
    const c = document.createElement('canvas'); c.width = c.height = 1024;
    const g = c.getContext('2d'), X = (x) => (x / SIZE[0] + 0.5) * 1024, Z = (z) => (z / SIZE[1] + 0.5) * 1024;
    g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.filter = 'blur(7px)'; g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
    const path = (w, ...p) => { g.lineWidth = (w / SIZE[0]) * 1024; g.beginPath(); p.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.stroke(); };
    g.beginPath(); g.arc(X(0), Z(4), 78, 0, 7); g.fill();
    path(8, [0, 64], [-1.6, 50], [1.6, 34], [0, 20], [0, 6]); g.beginPath(); g.arc(X(0), Z(4), 105, 0, 7); g.fill(); path(5, [-24, -30], [-44, -38], [-55, -38]); path(4, [4, -8], [16, -30], [22, -36]); path(4, [0, 4], [-14, -14], [-24, -22]); path(4.5, [0, 4], [22, -18], [44, -34], [52, -44]); path(4, [6, 6], [17, 7]); path(3, [-6, 0], [-34, 5], [-60, 4]); path(3, [-30, 5], [-34, 22]); path(3, [8, 20], [30, 27], [44, 26]); path(6, [0, -60], [0, -4]);
    const map = this.paths = new THREE.CanvasTexture(c); map.flipY = false; map.anisotropy = 4;
    const geo = new THREE.PlaneGeometry(...SIZE, 85, 86).rotateX(-Math.PI / 2), pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, Village.height(pos.getX(i), pos.getZ(i)));
    this.hole = { value: 0 };
    const mesh = new THREE.Mesh(geo, snowMaterial({ trod: { map, size: new THREE.Vector2(...SIZE) }, hole: this.hole }));
    mesh.receiveShadow = true;
    this.group.add(mesh);
  }
  /** Flat where she can walk, diving under the hillside at the rim. */
  static height(x, z) { const d = Math.max(Math.abs(x) - 72, Math.abs(z - MID) - 73); return Village.rim(x, z, d) - 2.2 * smoothstep(d, 0, 11); }
  /** The snow banked up round the edge. */
  static rim(x, z, d = Math.max(Math.abs(x) - 72, Math.abs(z - MID) - 73)) {
    return 0.9 * smoothstep(Math.max(Math.abs(x) - 63, z - 64), 0, 3) * smoothstep(-d, -3, 6);
  }

  // ---------------------------------------------------------------- buildings
  /** A timber chalet with a stone base, warm windows and a heavy snow roof. Its front is +z. */
  chalet({ w, d, floors = 1, wall = WOOD, trim = CREAM, roof = 0.72, balcony = false, door = 0, sign = null, ground = null, shop = null }) {
    const k = new Kit(), fh = 2.75, base = 0.75, h = base + floors * fh, f = d / 2;
    k.box([w + 0.24, base, d + 0.24], STONE, { at: [0, base / 2, 0], vary: 0.1 });
    for (let x = -w / 2; x < w / 2; x += 0.55) k.box([0.5, rnd(0.2, 0.34), 0.14], STONE, { at: [x + 0.27, rnd(0.2, 0.6), f + 0.14], vary: 0.2 });
    for (let y = base; y < h - 0.05; y += 0.34) if (ground && y < base + fh - 0.2) k.box([w + 0.1, 0.345, d + 0.1], ground, { at: [0, y + 0.16, 0], vary: ground === STONE ? 0.12 : 0.012 }); else k.box([w, 0.325, d], wall, { at: [0, y + 0.16, 0], vary: 0.06 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.box([0.3, h - base, 0.3], DARK, { at: [x * w / 2, base + (h - base) / 2, z * f] });
    // roof: the ridge runs front to back, gables filled with planks
    const over = 1.1, rise = (w / 2) * roof, len = Math.hypot(w / 2 + over, (w / 2 + over) * roof), tilt = Math.atan(roof), top = h + rise;
    for (let i = 0; i < 12; i++) { const y = (i / 12) * rise, half = w / 2 - y / roof; if (half > 0.1) for (const z of [-1, 1]) k.box([half * 2, rise / 12 + 0.01, 0.16], wall, { at: [0, h + y + rise / 24, z * (f - 0.08)], vary: 0.06 }); }
    for (const s of [-1, 1]) {
      const cx = s * (w / 2 + over) / 2, cy = top - ((w / 2 + over) / 2) * roof;
      k.box([len, 0.16, d + 2.4], DARK, { at: [cx, cy + 0.06, 0], rot: [0, 0, -s * tilt] }).box([len + 0.12, 0.46, d + 2.6], SNOW, { at: [cx + s * 0.05, cy + 0.4, 0], rot: [0, 0, -s * tilt], vary: 0.015 });
      for (let i = 0; i < d; i++) if (rnd() < 0.75) { const l = rnd(0.15, 0.55); k.add(new THREE.ConeGeometry(0.045, l, 5), '#cfe2f2', { at: [s * (w / 2 + over + 0.02), h - over * roof - 0.02 - l / 2, -d / 2 + i + rnd(0, 0.8)], rot: [Math.PI, 0, 0] }); }
      k.box([0.2, 0.3, d + 2.5], DARK, { at: [s * (w / 2 + over), h - over * roof + 0.02, 0] });
      k.box([len, 0.3, 0.14], trim, { at: [cx, cy + 0.02, f + 1.24], rot: [0, 0, -s * tilt] });
    }
    k.box([0.9, 0.42, d + 2.6], SNOW, { at: [0, top + 0.5, 0] });
    for (const x of [-0.92, -0.5, 0, 0.5, 0.92]) k.box([0.24, 0.3, 1.3], DARK, { at: [x * w / 2, top - Math.abs(x * w / 2) * roof - 0.28, f + 0.6] }); // beams carrying the eaves
    const window = (x, y, ww = 1.15, hh = 1.25, z = f, turn = 0, shutters = true) => {
      const at = (dx, dy, dz) => (turn ? [turn * (w / 2 + dz), y + dy, x + dx] : [x + dx, y + dy, z + dz]), sz = (a, b, c) => (turn ? [c, b, a] : [a, b, c]);
      k.box(sz(ww + 0.26, hh + 0.26, 0.1), trim, { at: at(0, 0, 0.03) }).box(sz(ww, hh, 0.06), GLOW, { at: at(0, 0, 0.075), mat: 'glow', vary: 0.05 });
      k.box(sz(0.07, hh, 0.05), trim, { at: at(0, 0, 0.12) }).box(sz(ww, 0.07, 0.05), trim, { at: at(0, 0.1, 0.12) }).box(sz(ww + 0.4, 0.12, 0.3), SNOW, { at: at(0, -hh / 2 - 0.1, 0.16) });
      if (shutters) for (const s of [-1, 1]) k.box(sz(0.34, hh + 0.2, 0.06), TEAL, { at: at(s * (ww / 2 + 0.34), 0, 0.05), vary: 0.1 });
    };
    if (shop) { // big panes with striped awnings over them
      const n = Math.floor((w - 1) / 2.9);
      for (let j = 0; j < n; j++) {
        const x = ((j + 0.5) / n - 0.5) * (w - 0.8); if (Math.abs(x - door) < 2.2) continue;
        window(x, base + 1.35, 2.1, 1.75, f + 0.05, 0, false);
        if (!balcony) for (let q = 0; q < 6; q++) k.box([0.41, 0.07, 1.15], q % 2 ? CREAM : shop, { at: [x - 1.02 + q * 0.41, base + 2.42, f + 0.62], rot: [0.42, 0, 0], vary: 0.02 }).box([0.41, 0.22, 0.05], q % 2 ? CREAM : shop, { at: [x - 1.02 + q * 0.41, base + 2.1, f + 1.14], vary: 0.02 });
        k.box([2.3, 0.4, 0.4], DARK, { at: [x, base + 0.02, f + 0.3] }).box([2.2, 0.16, 0.34], '#3f6b45', { at: [x, base + 0.28, f + 0.3], vary: 0.2 });
      }
    }
    for (let i = 0; i < floors; i++) {
      const y = base + i * fh + 1.5, n = Math.max(2, Math.floor(w / 3.1));
      for (let j = 0; j < n; j++) { const x = ((j + 0.5) / n - 0.5) * (w - 1.2); if (i === 0 && (shop || Math.abs(x - door) < 1.9)) continue; window(x, y); }
      for (const s of [-1, 1]) for (let z = -f + 2; z < f - 1; z += 3) window(z, y, 1.15, 1.25, 0, s);
    }
    if (rise > 3) window(0, h + rise * 0.36, 1.5, 1.4);
    // door with steps and a little roof
    k.box([1.9, 2.35, 0.16], trim, { at: [door, base + 1.17, f + 0.04] }).box([1.6, 2.15, 0.12], DARK, { at: [door, base + 1.08, f + 0.1], vary: 0.03 }).box([0.7, 0.8, 0.05], GLOW, { at: [door, base + 1.6, f + 0.16], mat: 'glow' }).ball(0.06, '#c4933f', { at: [door + 0.6, base + 1, f + 0.2] });
    for (let i = 0; i < 3; i++) k.box([2.6 + i * 0.3, base / 3, 0.42 * (3 - i) + 0.4], STONE, { at: [door, base - (i + 0.5) * (base / 3), f + 0.35 + i * 0.21 + 0.2], vary: 0.06 });
    k.box([2.9, 0.12, 1.5], DARK, { at: [door, base + 2.66, f + 0.7], rot: [0.16, 0, 0] }).box([3, 0.28, 1.6], SNOW, { at: [door, base + 2.86, f + 0.72], rot: [0.16, 0, 0] });
    if (balcony) for (let l = 1; l < (balcony === 'all' ? floors : 2); l++) {
      const y = base + l * fh;
      if (l > 1) for (const x of [-1, 0, 1]) k.box([0.2, 0.9, 0.2], DARK, { at: [x * (w / 2 - 0.8), y - 0.42, f + 0.5], rot: [0.8, 0, 0] });
      for (let x = -w / 2 + 1; x < w / 2 - 1; x += 1.9) { k.box([1.5, 0.2, 0.2], '#3f6b45', { at: [x + 0.5, y + 1.0, f + 1.58], vary: 0.25 }); for (let q = 0; q < 5; q++) k.ball(0.07, RED, { at: [x - 0.1 + q * 0.3, y + 1.12, f + 1.64], detail: 0 }); } // fir and berries along the rail
      k.box([w - 1, 0.16, 1.5], PLANK, { at: [0, y, f + 0.75], vary: 0.1 }).box([w - 1, 0.1, 0.12], DARK, { at: [0, y + 1.02, f + 1.44] }).box([w - 1, 0.1, 0.24], SNOW, { at: [0, y + 1.1, f + 1.44] });
      for (let x = -w / 2 + 0.6; x < w / 2 - 0.4; x += 0.3) k.box([0.1, 0.95, 0.05], PLANK, { at: [x, y + 0.52, f + 1.44], vary: 0.12 });
      if (l === 1) for (const x of [-w / 2 + 0.7, w / 2 - 0.7]) k.box([0.22, y, 0.22], DARK, { at: [x, y / 2, f + 1.4] });
    }
    const cx = w * 0.27; // chimney
    k.box([1.1, 2.6, 1.1], STONE, { at: [cx, top - cx * roof + 0.9, -d * 0.2], vary: 0.14 }).box([1.35, 0.3, 1.35], SNOW, { at: [cx, top - cx * roof + 2.3, -d * 0.2] });
    const g = k.build();
    g.userData.chimney = [cx, top - cx * roof + 2.6, -d * 0.2];
    if (sign) { const s = board(sign.text, sign.w, 0.8, sign.color ?? DARK, CREAM); s.position.set(sign.x ?? 0, sign.y ?? base + 3.35, f + (sign.z ?? 0.2)); g.add(s); }
    return g;
  }

  place(opts, x, z, rot) {
    const g = this.put(this.chalet(opts), x, z, rot, [opts.w / 2 + 0.25, opts.d / 2 + 0.25, 9]);
    this.block(x, z, rot, 1.5, 0.85, 0.6, opts.door ?? 0, opts.d / 2 + 0.35); // reaching back into the house, so that nobody is pushed that way
    (this.chimneys ??= []).push(g.localToWorld(new THREE.Vector3(...g.userData.chimney)).sub(this.group.position));
    return g;
  }

  lodge() {
    const L = this.lodgeAt = { x: -36, z: -32, rot: 0.62 };
    this.group.updateWorldMatrix(true, false);
    this.place({ w: 24, d: 13, floors: 3, roof: 0.5, balcony: 'all', ground: STONE, sign: { text: 'THE LODGE', w: 5.4, y: 4.15, z: 1.56 } }, L.x, L.z, L.rot);
    if (true) { // basement entrance: a low stone hut over the stairs down
      const k = new Kit(), u = 8.4, v = 8.0;
      for (const s of [-1, 1]) k.box([0.4, 1.9, 2.6], STONE, { at: [s * 1.25, 0.95, 0], vary: 0.14 });
      k.box([2.9, 0.4, 0.4], STONE, { at: [0, 2.05, 1.15], vary: 0.1 }).box([3.3, 0.16, 3.2], DARK, { at: [0, 2.32, 0], rot: [0.12, 0, 0] }).box([3.4, 0.34, 3.3], SNOW, { at: [0, 2.56, 0], rot: [0.12, 0, 0] });
      k.box([2.1, 1.9, 0.1], '#1c1712', { at: [0, 0.95, 0.9], vary: 0 });
      for (const s of [-1, 1]) k.box([1.0, 1.75, 0.09], TEAL, { at: [s * 0.51, 0.9, 1.02], vary: 0.05 }).ball(0.05, '#c4933f', { at: [s * 0.12, 0.95, 1.1] });
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) k.box([0.94, 0.09, 0.03], '#174f51', { at: [s * 0.51, 0.35 + i * 0.55, 1.08] });
      k.cyl(0.11, 0.15, 0.24, IRON, { at: [0, 2.0, 1.45], sides: 8 }).ball(0.09, GLOW, { at: [0, 1.86, 1.45], mat: 'glow' });
      const [x, z] = Village.from(L.x, L.z, L.rot, u, v), g = this.put(k, x, z, L.rot, [1.6, 1.35, 2.6]);
      const s = board('BASEMENT  ·  STAFF ONLY', 2.2, 0.34, '#d9b24a', '#23262c'); s.position.set(0, 2.05, 1.38); g.add(s);
      this.labDoor = Village.from(L.x, L.z, L.rot, u, v + 2.4);
    }
  }

  // ---------------------------------------------------------------- the street
  /** Hotels and shops along the winding way in, three storeys on the shady side and two on the sunny one, so that light reaches the plaza. */
  street() {
    const sign = (text, w, y = 4.15, z = 1.62) => ({ text, w, y, z });
    this.place({ w: 14, d: 10, floors: 3, roof: 0.5, wall: '#6d4630', balcony: 'all', ground: STONE, sign: sign('HOTEL', 3) }, -15.5, 47.5, 1.68);
    this.place({ w: 11, d: 9.5, floors: 3, roof: 0.52, wall: '#5e3d2b', balcony: 'all', ground: PLASTER, shop: TEAL, sign: sign('BAKERY', 2.8) }, -13.6, 32.5, 1.42);
    this.place({ w: 12.5, d: 9, floors: 2, roof: 0.5, wall: '#7a4a35', ground: STONE, shop: RED, sign: sign('CAFÉ', 2.3, 4.1, 0.2) }, -21.5, 13, 1.32);
    this.place({ w: 11, d: 9, floors: 2, roof: 0.5, wall: '#7a5236', balcony: 'all', ground: PLASTER, shop: RED, sign: sign('SPORT', 2.6) }, 15, 50, -1.66);
    this.place({ w: 10, d: 8.5, floors: 2, roof: 0.54, wall: '#5e3d2b', ground: STONE, shop: TEAL, sign: sign('CHEESE & CHOCOLATE', 4.4, 4.1, 0.2) }, 13.6, 37.5, -1.44);
    this.place({ w: 13, d: 9, floors: 2, roof: 0.5, wall: '#8a4b38', ground: PLASTER, shop: TEAL, sign: sign('SKI & BOARD HIRE', 4.6, 4.1, 0.2) }, 23.5, 5, -1.52);
    // houses behind, where people live
    this.place({ w: 9, d: 8, floors: 2, roof: 0.55, wall: '#7a5236', balcony: true, ground: PLASTER }, 41, 38, -2.1);
    this.place({ w: 8, d: 7.5, floors: 2, roof: 0.55, wall: '#6d4630', balcony: true, ground: STONE }, 51, 21, -1.8);
    this.place({ w: 8, d: 7, floors: 1, roof: 0.6, wall: '#5e6a5c', ground: STONE }, 32, 53, 2.75);
    this.place({ w: 8.5, d: 7, floors: 2, roof: 0.55, wall: '#7a5236', balcony: true, ground: PLASTER }, -34, 53, 2.6);
    for (const [x, z, w, floors, wall] of [[-52, 71, 9, 2, '#6d4630'], [-22, 72, 10, 2, '#7a5236'], [13, 72.5, 9, 2, '#5e3d2b'], [29, 71.5, 8, 1, '#7a4a35'], [47, 71.5, 10, 2, '#6d4630']]) this.place({ w, d: 6.5, floors, wall, roof: 0.55, balcony: floors > 1, ground: PLASTER }, x, z, Math.PI + (x % 3) * 0.04); // beyond the fence
    const k = new Kit();
    // lights strung over the street, and the snow that was shovelled off it
    const hues = ['#ffd27a', '#ffd27a', '#ffb45e', '#fff0cf'];
    for (const [x, z, u, v] of [[-10, 52, 9.6, 48], [-9.4, 45, 9.4, 41], [-8.6, 36, 9.4, 35], [-8.6, 29.5, 10, 32.5], [-16, 16, -8.8, 27.5]]) { const n = 16; for (let j = 0; j <= n; j++) { const t = j / n; k.ball(0.075, hues[j % 4], { at: [x + (u - x) * t, 6.1 - 5 * t * (1 - t), z + (v - z) * t], detail: 0, mat: 'glow' }); } k.pipe(Array.from({ length: 9 }, (_, j) => { const t = j / 8; return [x + (u - x) * t, 6.16 - 5 * t * (1 - t), z + (v - z) * t]; }), 0.018, IRON); }
    for (const [x, z, r] of [[-7.2, 40, 1.2], [-6.6, 26.2, 1.4], [7.4, 43.6, 1.25], [7.6, 30.6, 1.3], [-6.6, 55.6, 1.1], [30, -4, 1.7], [-12.5, 21.4, 1.1]]) { for (let i = 0; i < 5; i++) k.ball(r * rnd(0.45, 0.8), SNOW, { at: [x + rnd(-0.6, 0.6) * r, 0.05, z + rnd(-0.7, 0.7) * r], scale: [1, 0.72, 1], detail: 2, vary: 0.012 }); this.round(x, z, r * 0.95); }
    for (const [x, z, r] of [[-5.9, 47.5, 1.68], [6.2, 36.5, -1.44], [-5.8, 33, 1.42]]) { k.box([0.5, 0.09, 1.9], PLANK, { at: [x, 0.5, z] }).box([0.09, 0.5, 1.9], PLANK, { at: [x - Math.sign(-x) * 0.25, 0.8, z] }).box([0.46, 0.08, 1.8], SNOW, { at: [x, 0.58, z] }); for (const s of [-0.8, 0.8]) k.box([0.46, 0.5, 0.09], IRON, { at: [x, 0.25, z + s] }); this.block(x, z, 0, 0.32, 1, 1); }
    // an electric taxi: the only thing with wheels allowed in
    const T = '#e9c04a';
    k.box([1.5, 1.15, 3.3], T, { at: [25, 1.0, 58.5], vary: 0.02 }).box([1.44, 0.72, 3.0], '#33424f', { at: [25, 1.9, 58.5], mat: 'metal' }).box([1.54, 0.12, 3.35], T, { at: [25, 2.3, 58.5] }).box([1.5, 0.16, 3.2], SNOW, { at: [25, 2.43, 58.5] });
    for (const s of [-1, 1]) for (const t of [-1, 1]) k.cyl(0.32, 0.32, 0.22, '#1c1f24', { at: [25 + s * 0.68, 0.32, 58.5 + t * 1.05], rot: [0, 0, Math.PI / 2] }).box([0.09, 0.75, 0.09], T, { at: [25 + s * 0.71, 1.9, 58.5 + t * 1.5] });
    this.block(25, 58.5, 0, 0.85, 1.75, 2.4);
    this.group.add(k.build());
    // hot chocolate stall
    this.stall();
  }
  stall() {
    const k = new Kit();
    k.box([3.4, 1.05, 1.9], WOOD, { at: [0, 0.52, 0], vary: 0.1 }).box([3.7, 0.1, 2.2], PLANK, { at: [0, 1.09, 0.1] });
    for (const x of [-1.6, 1.6]) for (const z of [-0.85, 0.85]) k.box([0.12, 1.5, 0.12], DARK, { at: [x, 1.8, z] });
    k.box([3.3, 1.4, 0.08], '#5f3f2b', { at: [0, 1.8, -0.88], vary: 0.08 });
    for (let i = 0; i < 8; i++) k.box([0.54, 0.09, 2.7], i % 2 ? CREAM : RED, { at: [-1.89 + i * 0.54, 2.66, 0.1], rot: [0.14, 0, 0], vary: 0.02 });
    k.box([4.4, 0.24, 2.6], SNOW, { at: [0, 2.86, 0], rot: [0.14, 0, 0] }).cyl(0.26, 0.24, 0.5, '#b5653c', { at: [-1, 1.38, 0], mat: 'metal' });
    for (let i = 0; i < 4; i++) k.cyl(0.06, 0.075, 0.14, i % 2 ? CREAM : RED, { at: [0.1 + i * 0.3, 1.2, 0.5] });
    const g = this.put(k, 15.5, 22.5, -2.2, [1.9, 1.15, 3]);
    const s = board('HOT CHOCOLATE', 2.6, 0.42, DARK, CREAM); s.position.set(0, 2.38, 1.32); g.add(s);
  }

  /** White walls and a needle of a spire over the roofs: you can find the village by it from anywhere on the hill. */
  church() {
    const k = new Kit(), W = '#e6ddcd', SLATE = '#4d5560';
    k.box([8.4, 0.7, 14.4], STONE, { at: [0, 0.35, 0], vary: 0.1 }).box([7.6, 6, 13.6], W, { at: [0, 3.6, 0], vary: 0.012 });
    for (let i = 0; i < 10; i++) k.box([7.6 * (1 - i / 10), 0.42, 13.4], W, { at: [0, 6.8 + i * 0.4, 0], vary: 0.012 });
    for (const s of [-1, 1]) { k.box([5.9, 0.16, 14.8], SLATE, { at: [s * 2.2, 8.62, 0], rot: [0, 0, -s * 0.8] }).box([5.9, 0.34, 15], SNOW, { at: [s * 2.35, 8.86, 0], rot: [0, 0, -s * 0.8], vary: 0.012 }); for (let z = -4.5; z < 5; z += 3) { k.box([0.1, 3, 1.05], GLOW, { at: [s * 3.82, 4, z], mat: 'glow' }).cyl(0.52, 0.52, 0.1, GLOW, { at: [s * 3.82, 5.5, z], rot: [0, 0, Math.PI / 2], mat: 'glow' }).box([0.5, 4.2, 0.6], STONE, { at: [s * 4, 2.4, z + 1.5], vary: 0.1 }); } }
    const T = 9.2; // the tower, over the door
    k.box([4.4, 15.5, 4.4], W, { at: [0, 7.75, T], vary: 0.012 }).box([4.8, 1, 4.8], STONE, { at: [0, 0.5, T], vary: 0.1 }).box([4.9, 0.35, 4.9], STONE, { at: [0, 11, T] }).box([5, 0.4, 5], STONE, { at: [0, 15.6, T] });
    for (const [x, z, r] of [[0, 1, 0], [1, 0, 1], [-1, 0, 1], [0, -1, 0]]) { const y = r ? Math.PI / 2 : 0; for (const u of [-0.75, 0.75]) k.box([0.9, 2.5, 0.1], '#2a2420', { at: [x * 2.22 + (r ? 0 : u), 13.4, T + z * 2.22 + (r ? u : 0)], rot: [0, y, 0] }); k.cyl(1.05, 1.05, 0.12, CREAM, { at: [x * 2.24, 9.6, T + z * 2.24], rot: r ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0], sides: 20, vary: 0 }).box(r ? [0.06, 0.85, 0.1] : [0.1, 0.85, 0.06], IRON, { at: [x * 2.33, 9.95, T + z * 2.33] }).box(r ? [0.06, 0.1, 0.6] : [0.6, 0.1, 0.06], IRON, { at: [x * 2.33 + (r ? 0 : 0.26), 9.6, T + z * 2.33 + (r ? 0.26 : 0)] }); }
    k.add(new THREE.ConeGeometry(3.3, 10.5, 8), SLATE, { at: [0, 21, T], rot: [0, Math.PI / 8, 0], vary: 0.04 }).add(new THREE.ConeGeometry(3.5, 2.2, 8, 1, true), SNOW, { at: [0, 17, T], rot: [0, Math.PI / 8, 0], vary: 0.01 }).box([0.14, 1.9, 0.14], '#c4933f', { at: [0, 27, T] }).box([0.9, 0.14, 0.14], '#c4933f', { at: [0, 27.2, T] });
    k.box([1.9, 3, 0.2], DARK, { at: [0, 1.9, T + 2.2], vary: 0.05 }).cyl(0.95, 0.95, 0.2, DARK, { at: [0, 3.4, T + 2.2], rot: [Math.PI / 2, 0, 0] }).box([3, 0.4, 1.6], STONE, { at: [0, 0.2, T + 3] });
    const x = -42, z = 30, rot = 1.95;
    this.put(k, x, z, rot, [4.4, 7.3, 9]); this.block(x, z, rot, 2.5, 3.1, 16, 0, T + 0.6);
  }

  /** The old quarter: dark larch barns, up on posts with a flat stone on each so that no mouse can climb in. */
  barns() {
    for (const [x, z, rot, w, d] of [[-49, 14.5, 1.2, 6, 5], [-39.5, 13.5, 0.5, 4.8, 4.4], [-55, 24, 1.5, 5, 4.6], [-53.5, -9.5, 0.9, 5.6, 5]]) {
      const k = new Kit(), up = 1.5, h = 2.9, roof = 0.5, over = 0.9, rise = w / 2 * roof;
      for (const u of [-1, 0, 1]) for (const v of [-1, 1]) k.cyl(0.24, 0.17, 1.0, LARCH, { at: [u * (w / 2 - 0.4), 0.55, v * (d / 2 - 0.4)], sides: 7 }).cyl(0.52, 0.5, 0.14, '#8b8a8f', { at: [u * (w / 2 - 0.4), 1.14, v * (d / 2 - 0.4)], sides: 9, vary: 0.12 });
      k.box([w + 0.3, 0.26, d + 0.3], LARCH, { at: [0, up - 0.16, 0] });
      for (let y = 0; y < h; y += 0.36) k.box([w, 0.33, d], LARCH, { at: [0, up + y + 0.16, 0], vary: 0.13 });
      for (let i = 0; i < 6; i++) k.box([w * (1 - i / 6), rise / 6 + 0.02, d], LARCH, { at: [0, up + h + (i + 0.5) * rise / 6, 0], vary: 0.1 });
      for (const u of [-1, 0.25, 1]) for (let y = 0; y < h; y += 0.72) for (const v of [-1, 1]) k.box([0.26, 0.28, 0.5], '#5b3d2a', { at: [u * (w / 2 - 0.2), up + y + 0.2, v * (d / 2 + 0.05)], vary: 0.1 }); // log ends
      const len = Math.hypot(w / 2 + over, (w / 2 + over) * roof), tilt = Math.atan(roof), top = up + h + rise;
      for (const s of [-1, 1]) { const cx = s * (w / 2 + over) / 2, cy = top - Math.abs(cx) * roof; k.box([len, 0.2, d + 1.6], '#6e6c73', { at: [cx, cy + 0.1, 0], rot: [0, 0, -s * tilt], vary: 0.1 }).box([len, 0.4, d + 1.5], SNOW, { at: [cx, cy + 0.38, 0], rot: [0, 0, -s * tilt], vary: 0.015 }); }
      k.box([0.8, 0.36, d + 1.5], SNOW, { at: [0, top + 0.44, 0] }).box([1.2, 1.9, 0.1], '#6b452d', { at: [0, up + 1.05, d / 2 + 0.05], vary: 0.1 }).box([1.5, 0.12, 0.7], PLANK, { at: [0, up - 0.1, d / 2 + 0.45] }).box([0.5, 0.1, 1.9], PLANK, { at: [0, up / 2, d / 2 + 1.2], rot: [0.85, 0, 0] });
      this.put(k, x, z, rot, [w / 2 + 0.2, d / 2 + 0.3, 5]);
    }
    const [x, z] = [-44.5, 20.5], k = new Kit(); // a trough, frozen over
    k.box([2.6, 0.7, 1], STONE, { at: [0, 0.35, 0], vary: 0.14 }).box([2.2, 0.06, 0.66], '#bfe0ee', { at: [0, 0.71, 0] }).box([0.26, 1.7, 0.26], LARCH, { at: [-1.5, 0.85, 0] }).pipe([[-1.5, 1.3, 0], [-0.9, 1.3, 0]], 0.05, IRON);
    this.put(k, x, z, 0.5, [1.6, 0.6, 1]);
  }

  /** What a ski area runs on, along the foot of the slope: tickets, the school, the patrol, gates, snow guns and the shed for the groomer. */
  base() {
    this.place({ w: 8, d: 5.5, floors: 1, roof: 0.5, wall: '#7a4a35', ground: PLASTER, shop: RED, sign: { text: 'TICKETS', w: 3, y: 4.0 } }, 40, -13, -2.3);
    this.place({ w: 6.5, d: 5, floors: 1, roof: 0.55, wall: '#8a3b30', sign: { text: 'SKI PATROL', w: 3.2, y: 4.0 } }, 27, -45, -0.5);
    this.place({ w: 7.5, d: 5.5, floors: 1, roof: 0.5, wall: '#5e6a5c', sign: { text: 'SKI SCHOOL', w: 3.4, y: 4.0 } }, 15, -30, 2.75);
    { // the shed, open at the front
      const k = new Kit(), w = 9, d = 9, h = 4.4;
      for (const s of [-1, 1]) k.box([0.3, h, d], '#59636d', { at: [s * w / 2, h / 2, 0], vary: 0.05 });
      k.box([w, h, 0.3], '#59636d', { at: [0, h / 2, -d / 2], vary: 0.05 }).box([w + 0.4, 0.9, 0.4], '#d9693a', { at: [0, h + 0.1, d / 2], vary: 0.02 }).box([w + 0.8, 0.2, d + 0.8], IRON, { at: [0, h + 0.6, 0], rot: [0.05, 0, 0] }).box([w + 0.9, 0.42, d + 0.9], SNOW, { at: [0, h + 0.9, 0], rot: [0.05, 0, 0] }).box([w - 1, 0.1, 0.2], GLOW, { at: [0, h - 0.5, -1], mat: 'glow' });
      const [x, z, r] = [54, 0, -1.75]; this.put(k, x, z, r); this.block(x, z, r, 0.3, d / 2, 5, -w / 2); this.block(x, z, r, 0.3, d / 2, 5, w / 2); this.block(x, z, r, w / 2, 0.3, 5, 0, -d / 2);
      this.groomerAt = [...Village.from(x, z, r, 0, 1.6), r];
    }
    const k = new Kit();
    // gates that read your pass, at both lifts
    for (const [x0, z, n] of [[-60, -36.5, 5], [47, -45.5, 4]]) for (let i = 0; i < n; i++) { const x = x0 + i * 1.75; k.box([0.34, 1.15, 0.95], IRON, { at: [x, 0.57, z] }).box([0.36, 0.3, 0.5], '#e9c04a', { at: [x, 1.05, z] }).ball(0.07, '#7fe08a', { at: [x, 1.27, z], mat: 'glow', detail: 0 }); if (i) k.box([0.62, 0.07, 0.07], RED, { at: [x - 0.44, 0.85, z] }); this.block(x, z, 0, 0.2, 0.5, 1.2); }
    // snow guns by the finish: a drum on legs with a fan in it
    for (const [x, z, r] of [[-17, -62, -0.5], [17, -62, 0.5], [-26, -57, -0.7]]) { const q = new Kit(); for (const a of [0, 2.1, 4.2]) q.pipe([[0, 1.3, 0], [Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9]], 0.06, IRON); q.cyl(0.5, 0.62, 1.3, '#e9c04a', { at: [0, 1.95, 0], rot: [Math.PI / 2 - 0.35, 0, 0], sides: 12 }).cyl(0.44, 0.54, 1.32, '#23262c', { at: [0, 1.96, 0.01], rot: [Math.PI / 2 - 0.35, 0, 0], sides: 12 }).torus(0.62, 0.07, STONE, { at: [0, 2.17, 0.61], rot: [-0.35, 0, 0] }).box([0.4, 0.5, 0.4], '#2c6fc4', { at: [0.55, 1.3, -0.2] }); this.put(q, x, z, r + Math.PI, [0.7, 0.8, 2.4]); }
    // flags along the end of the slope
    this.flags = [];
    ['#a63d2f', '#e9dfc8', '#1f6a6d', '#e9c04a', '#2c6fc4'].forEach((color, i) => { const x = 12 + i * 3.1, z = -14.5 - i * 0.7; k.cyl(0.07, 0.045, 7.5, '#d5d9de', { at: [x, 3.75, z], sides: 7 }).ball(0.1, '#c4933f', { at: [x, 7.55, z] }); this.round(x, z, 0.14); const geo = new THREE.PlaneGeometry(1.25, 3.2, 5, 1).translate(0.5, 0, 0), m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.9 })); m.position.set(x, 6.1, z); m.rotation.y = -0.6; m.castShadow = true; this.flags.push(m); this.group.add(m); });
    // the school's nursery course
    for (let i = 0; i < 6; i++) k.add(new THREE.ConeGeometry(0.17, 0.5, 8), i % 2 ? '#d9693a' : '#2c6fc4', { at: [12 + (i % 2) * 2.4, 0.25, -36 - i * 2.2] });
    // deck chairs, facing the slope
    for (let i = 0; i < 6; i++) { const x = -5.5 + i * 1.9 + (i > 2 ? 4.2 : -4.2), z = -19 + (i % 2) * 0.3, c = i % 2 ? RED : TEAL; k.box([0.75, 0.05, 1.0], c, { at: [x, 0.42, z - 0.25], rot: [0.12, 0, 0], vary: 0.02 }).box([0.75, 1.0, 0.05], c, { at: [x, 0.85, z + 0.42], rot: [0.5, 0, 0], vary: 0.02 }); for (const q of [-0.4, 0.4]) k.box([0.05, 0.05, 1.5], PLANK, { at: [x + q, 0.36, z], rot: [0.12, 0, 0] }).box([0.05, 0.42, 0.05], PLANK, { at: [x + q, 0.2, z - 0.65] }).box([0.05, 0.42, 0.05], PLANK, { at: [x + q, 0.2, z + 0.5] }); this.block(x, z, 0, 0.45, 0.75, 1); }
    // rescue sledge by the patrol
    k.box([0.75, 0.12, 2.1], RED, { at: [22.4, 0.25, -41.5], rot: [0, 0.4, 0] }).pipe([[22.0, 0.3, -42.5], [21.9, 0.95, -43.2]], 0.03, IRON).pipe([[22.5, 0.3, -42.6], [22.5, 0.95, -43.3]], 0.03, IRON).box([0.5, 0.16, 1.2], CREAM, { at: [22.4, 0.38, -41.4], rot: [0, 0.4, 0] });
    this.group.add(k.build());
    const g = GONDOLA; this.block(g.x, g.z, 0, g.hw + 0.4, g.hd + 0.3, 7);
    const l = board('GONDOLA', 4.6, 0.8, '#23262c', '#ffffff'); l.position.set(g.x, 3.75, g.z + g.hd + 1.95); this.group.add(l);
    this.gondolaSpot = [g.x, g.z + g.hd + 1.6];
  }

  // ---------------------------------------------------------------- the middle
  plaza() {
    const k = new Kit(), z0 = 4;
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; k.ball(0.26, STONE, { at: [Math.cos(a) * 1.15, 0.14, z0 + Math.sin(a) * 1.15], scale: [1, 0.85, 1], vary: 0.2 }); }
    k.cyl(1, 1, 0.08, '#241d1b', { at: [0, 0.06, z0] });
    for (let i = 0; i < 5; i++) { const a = i * 1.257; k.cyl(0.09, 0.08, 1.15, '#3b2a20', { at: [Math.cos(a) * 0.3, 0.42, z0 + Math.sin(a) * 0.3], rot: [Math.sin(a) * 0.6, 0, -Math.cos(a) * -0.6] }); }
    this.round(0, z0, 1.35);
    for (const a of [0.6, 1.9, 3.4, 5.1]) { // log benches
      const x = Math.cos(a) * 3.6, z = z0 + Math.sin(a) * 3.6, r = -a + Math.PI / 2;
      k.cyl(0.27, 0.25, 2.1, WOOD, { at: [x, 0.3, z], rot: [0, r, Math.PI / 2], sides: 9 }).box([1.9, 0.07, 0.36], SNOW, { at: [x, 0.57, z], rot: [0, r, 0] });
      this.block(x, z, r, 1.05, 0.28, 0.6);
    }
    // lamp posts round the plaza with strings of lights between them
    const posts = [0, 1, 2, 3, 4, 5, 6].map((i) => { const a = -Math.PI / 2 + 0.42 + (i / 7) * Math.PI * 2; return [Math.cos(a) * 11.5, z0 + Math.sin(a) * 11.5]; }), more = [[-4.9, 29.5], [5.2, 40.5], [-5.2, 52.5], [5.4, 26], [30, -22], [44, -30], [-19, -13], [-30, 9], [-32, 20], [34, 24], [-44, -34], [-46, 6]];
    for (const [x, z] of [...posts, ...more]) {
      k.cyl(0.09, 0.06, 4, IRON, { at: [x, 2, z], sides: 8 }).cyl(0.2, 0.14, 0.35, IRON, { at: [x, 0.17, z], sides: 8 }).box([0.3, 0.38, 0.3], GLOW, { at: [x, 4.15, z], mat: 'glow', vary: 0.02 }).add(new THREE.ConeGeometry(0.32, 0.25, 4), IRON, { at: [x, 4.45, z], rot: [0, Math.PI / 4, 0] }).add(new THREE.ConeGeometry(0.3, 0.2, 6), SNOW, { at: [x, 4.55, z] });
      this.round(x, z, 0.16);
    }
    const hues = ['#ffd27a', '#ff8a5c', '#7fd6ff', '#ffd27a', '#9be08a'];
    posts.forEach(([x, z], i) => { const [u, v] = posts[(i + 1) % posts.length]; for (let j = 1; j < 14; j++) { const t = j / 14; k.ball(0.065, hues[j % 5], { at: [x + (u - x) * t, 4 - 3.4 * t * (1 - t), z + (v - z) * t], detail: 0, mat: 'glow' }); } k.pipe(Array.from({ length: 8 }, (_, j) => { const t = j / 7; return [x + (u - x) * t, 4.05 - 3.4 * t * (1 - t), z + (v - z) * t]; }), 0.012, IRON, { sides: 4 }); });
    // racks with skis and boards leaning in them
    for (const [x, z, r, n] of [[-17, -20, 0.62, 9], [16.4, 13.4, -1.52, 6]]) {
      const q = new Kit(), w = n * 0.42;
      for (const s of [-1, 1]) q.box([0.12, 1.15, 0.12], WOOD, { at: [s * w / 2, 0.57, 0] });
      q.box([w, 0.12, 0.12], WOOD, { at: [0, 1.1, 0] }).box([w, 0.1, 0.3], WOOD, { at: [0, 0.25, 0] });
      const c = ['#d9693a', '#1f6a6d', '#e9c04a', '#2c6fc4', '#c23f56', '#ece4d4'];
      for (let i = 0; i < n; i++) { const X = -w / 2 + 0.3 + i * 0.41, tilt = rnd(-0.05, 0.05); if (i % 3 === 1) q.box([0.27, 1.5, 0.035], c[i % 6], { at: [X, 0.86, 0.16], rot: [-0.13, 0, tilt] }); else for (const s of [-0.05, 0.05]) q.box([0.075, 1.75, 0.03], c[(i + 2) % 6], { at: [X + s, 0.95, 0.16], rot: [-0.13, 0, tilt] }); }
      this.put(q, x, z, r, [w / 2 + 0.1, 0.3, 1.2]);
    }
    // a snowman, and tables outside the lodge
    k.ball(0.62, SNOW, { at: [10, 0.5, 17], detail: 2, vary: 0.01 }).ball(0.44, SNOW, { at: [10, 1.3, 17], detail: 2, vary: 0.01 }).ball(0.3, SNOW, { at: [10, 1.88, 17], detail: 2, vary: 0.01 }).add(new THREE.ConeGeometry(0.05, 0.34, 6), '#e0762e', { at: [9.78, 1.88, 16.72], rot: [-Math.PI / 2, 0, 0.65] }).torus(0.27, 0.075, RED, { at: [10, 1.62, 17], rot: [Math.PI / 2, 0, 0] });
    k.cyl(0.27, 0.27, 0.05, IRON, { at: [10, 2.08, 17] }).cyl(0.18, 0.17, 0.3, IRON, { at: [10, 2.24, 17] }).pipe([[9.6, 1.4, 17], [9.0, 1.75, 16.8]], 0.025, DARK).pipe([[10.4, 1.4, 17], [11, 1.8, 17.1]], 0.025, DARK);
    for (const [x, z] of [[9.85, 16.74], [10.0, 16.72]]) k.ball(0.035, '#16181c', { at: [x, 1.96, z], detail: 0 });
    this.round(10, 17, 0.65);
    for (const [x, z] of [[-26, -12.5], [-31, -9]]) { k.cyl(0.7, 0.7, 0.07, PLANK, { at: [x, 0.78, z] }).cyl(0.08, 0.08, 0.78, IRON, { at: [x, 0.39, z] }).cyl(0.04, 0.04, 2.4, IRON, { at: [x, 1.5, z] }).add(new THREE.ConeGeometry(1.5, 0.55, 8), RED, { at: [x, 2.65, z], vary: 0.12 }).add(new THREE.ConeGeometry(1.3, 0.42, 8), SNOW, { at: [x, 2.83, z] }); this.round(x, z, 0.75); for (const a of [0.4, 2.5, 4.4]) k.cyl(0.2, 0.2, 0.45, WOOD, { at: [x + Math.cos(a) * 1.15, 0.22, z + Math.sin(a) * 1.15] }); }
    this.group.add(k.build());
    { // the big tree, with lights on
      const [x, z] = [-11.5, -8.5], t = new Kit();
      t.cyl(0.4, 0.3, 1.6, DARK, { at: [0, 0.7, 0] }).cyl(1.25, 1.1, 0.6, STONE, { at: [0, 0.25, 0], sides: 10, vary: 0.12 });
      for (let i = 0; i < 6; i++) { const r = 3.1 - i * 0.48, y = 2.1 + i * 1.32; t.add(new THREE.ConeGeometry(r, 2.4, 11), '#2f5540', { at: [0, y, 0], rot: [0, i, 0], vary: 0.12 }).add(new THREE.ConeGeometry(r * 0.72, 1.5, 11), SNOW, { at: [0, y + 0.52, 0], rot: [0, i, 0], vary: 0.02 }); for (let j = 0; j < 11 - i; j++) { const a = (j / (11 - i)) * 6.283 + i * 0.7; t.ball(0.12, hues[(i + j) % 5], { at: [Math.cos(a) * r * 0.93, y - 1.06, Math.sin(a) * r * 0.93], detail: 0, mat: 'glow' }); } }
      t.add(new THREE.OctahedronGeometry(0.42), GLOW, { at: [0, 10.6, 0], scale: [1, 1.4, 0.5], mat: 'glow' });
      this.put(t, x, z); this.round(x, z, 1.5);
    }
    // tables in the sun outside the café
    { const t = new Kit(); for (const [x, z] of [[-14.2, 9.6], [-13.4, 13.6], [-14.6, 5.8]]) { t.cyl(0.62, 0.62, 0.07, PLANK, { at: [x, 0.76, z] }).cyl(0.06, 0.06, 2.5, IRON, { at: [x, 1.25, z] }).add(new THREE.ConeGeometry(1.45, 0.5, 8), TEAL, { at: [x, 2.6, z] }).add(new THREE.ConeGeometry(1.2, 0.34, 8), SNOW, { at: [x, 2.82, z] }); for (const a of [0.5, 2.6, 4.7]) t.box([0.42, 0.07, 0.42], WOOD, { at: [x + Math.cos(a) * 1.05, 0.46, z + Math.sin(a) * 1.05], rot: [0, -a, 0] }).cyl(0.04, 0.04, 0.45, IRON, { at: [x + Math.cos(a) * 1.05, 0.22, z + Math.sin(a) * 1.05] }).box([0.06, 0.55, 0.42], WOOD, { at: [x + Math.cos(a) * 1.25, 0.76, z + Math.sin(a) * 1.25], rot: [0, -a, 0] }); this.round(x, z, 1.05); } this.group.add(t.build()); }
    // the fire itself
    this.flames = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.2 + 0.05 * (i % 3), 0.9, 5), new THREE.MeshBasicMaterial({ color: i % 2 ? new THREE.Color(5, 1.5, 0.25) : new THREE.Color(6, 3, 0.7), transparent: true, opacity: 0.85, depthWrite: false })); m.position.set(Math.cos(i * 1.3) * 0.22 * (i > 0), 0.6, z0 + Math.sin(i * 1.3) * 0.22 * (i > 0)); this.group.add(m); return m; });
    this.fire = new THREE.PointLight(0xff8a3c, 0, 16, 1.6); this.fire.position.set(0, 1.1, z0); this.group.add(this.fire);
  }

  signs() {
    // the piste map, by the way to the lift
    const map = picture(1024, 640, 5.2, 3.25, (c, w, h) => {
      c.fillStyle = '#cfe3ee'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#f7fafc'; c.beginPath(); c.moveTo(0, h); c.lineTo(120, 300); c.lineTo(300, 210); c.lineTo(470, 70); c.lineTo(560, 120); c.lineTo(690, 60); c.lineTo(880, 260); c.lineTo(w, 360); c.lineTo(w, h); c.fill();
      c.strokeStyle = '#9fb7c6'; c.lineWidth = 3; for (const [a, b, d, e] of [[470, 70, 420, 200], [690, 60, 730, 220], [300, 210, 270, 300], [880, 260, 850, 360]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
      const ways = [[[500, 120], [420, 220], [520, 330], [420, 440], [500, 560]], [[540, 130], [600, 240], [510, 340], [620, 450], [520, 560]], [[590, 120], [690, 210], [650, 320], [740, 430], [545, 560]]];
      ways.forEach((p, i) => { c.strokeStyle = RUNS[i].color; c.lineWidth = 11; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(...p[0]); for (let j = 1; j < p.length - 1; j++) c.quadraticCurveTo(...p[j], (p[j][0] + p[j + 1][0]) / 2, (p[j][1] + p[j + 1][1]) / 2); c.lineTo(...p.at(-1)); c.stroke(); });
      c.strokeStyle = '#a63d2f'; c.lineWidth = 4; c.setLineDash([14, 12]); c.beginPath(); c.moveTo(330, 150); c.lineTo(290, 560); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#a63d2f'; c.font = 'bold 26px Trebuchet MS, sans-serif'; c.textAlign = 'center'; c.fillText('CLOSED', 165, 430); c.font = '20px Trebuchet MS, sans-serif'; c.fillText('beyond the boundary', 165, 460);
      c.fillStyle = '#23262c'; c.fillRect(0, 0, w, 58); c.fillStyle = '#f4ecd9'; c.font = 'bold 34px Trebuchet MS, sans-serif'; c.fillText('PISTE MAP', w / 2, 41);
      c.textAlign = 'left'; RUNS.forEach((r, i) => { c.fillStyle = r.color; c.font = '30px sans-serif'; c.fillText(r.sign, 800, 470 + i * 46); c.fillStyle = '#23262c'; c.font = 'bold 25px Trebuchet MS, sans-serif'; c.fillText(r.name, 836, 468 + i * 46); });
    });
    const k = new Kit();
    for (const x of [-2.8, 2.8]) k.box([0.24, 4.7, 0.24], DARK, { at: [x, 2.35, -0.14] });
    k.box([5.6, 3.6, 0.1], DARK, { at: [0, 2.75, -0.08] }).box([6.4, 0.12, 1.1], DARK, { at: [0, 4.75, 0] }).box([6.5, 0.28, 1.2], SNOW, { at: [0, 4.94, 0] });
    const g = this.put(k, 21, -21, -0.75, [2.95, 0.2, 5]); map.position.set(0, 2.75, 0.01); g.add(map);
    // finger posts, and the arch you come in by
    const post = (x, z, r, arms) => { const q = new Kit(); q.box([0.16, 3.1, 0.16], DARK, { at: [0, 1.55, 0] }).box([0.26, 0.14, 0.26], SNOW, { at: [0, 3.15, 0] }); const p = this.put(q, x, z, r); arms.forEach(([text, turn, color, side = 1], i) => { const s = board(text, 1.9, 0.36, color, '#fff', true); s.rotation.y = turn; s.position.set(side * Math.cos(turn) * 0.75, 2.75 - i * 0.46, -side * Math.sin(turn) * 0.75 + 0.1); p.add(s); }); this.round(x, z, 0.15); };
    post(5.5, 20, 0, [['CHAIRLIFT  →', 0.35, '#2c6fc4'], ['←  LODGE', -0.35, '#7a5236', -1]]);
    const a = new Kit();
    for (const x of [-4, 4]) a.box([0.5, 4.8, 0.5], WOOD, { at: [x, 2.4, 0], vary: 0.1 }).box([0.9, 0.8, 0.9], STONE, { at: [x, 0.4, 0], vary: 0.14 }).box([0.18, 1.6, 0.18], WOOD, { at: [x * 0.86, 4.1, 0], rot: [0, 0, Math.sign(x) * -0.75] });
    a.box([9.6, 0.42, 0.42], WOOD, { at: [0, 4.75, 0], vary: 0.1 }).box([9.7, 0.26, 0.6], SNOW, { at: [0, 5.08, 0] });
    const arch = this.put(a, 0, 58, 0); this.block(0, 58, 0, 0.45, 0.45, 5, -4); this.block(0, 58, 0, 0.45, 0.45, 5, 4);
    for (const r of [0, Math.PI]) { const s = board('MOUNTAIN RESORT', 5.6, 0.95, '#23262c', '#f4ecd9'); s.rotation.y = r; s.position.set(0, 3.95, r ? -0.14 : 0.14); arch.add(s); }
  }

  /** Where the run comes in: a finish arch, with netting to either side. */
  finish() {
    const k = new Kit(), z = -69;
    for (const x of [-9, 9]) k.cyl(0.3, 0.3, 5.2, RED, { at: [x, 2.6, z], sides: 10, vary: 0.02 });
    k.box([18.6, 1.3, 0.3], RED, { at: [0, 4.9, z], vary: 0.02 });
    for (let i = 0; i < 23; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) k.box([0.8, 0.4, 0.34], CREAM, { at: [-8.8 + i * 0.8, 4.45 + j * 0.4 - 0.4, z], vary: 0.01 });
    this.round(-9, z, 0.35); this.round(9, z, 0.35);
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const x = s * (10.5 + i * 3.2); k.cyl(0.05, 0.05, 1.5, '#e9c04a', { at: [x, 0.75, z - 1] }); if (i) { k.box([3.2, 0.9, 0.03], '#d9693a', { at: [x - s * 1.6, 0.85, z - 1], vary: 0.04 }); this.block(x - s * 1.6, z - 1, 0, 1.65, 0.1, 1.4); } }
    this.group.add(k.build());
    for (const r of [0, Math.PI]) { const s = board('FINISH', 5, 1.05, '#23262c', '#ffffff'); s.rotation.y = r; s.position.set(0, 5, z + (r ? -0.2 : 0.2)); this.group.add(s); }
  }

  /** Rope fence round the edge, with one gate that is shut. */
  edge() {
    const k = new Kit(), pts = [];
    const line = (x0, z0, x1, z1) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 4); for (let i = 0; i <= n; i++) pts.push([x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, i > 0]); };
    line(5, 63, 65, 63); line(65, 63, 65, -36); line(-5, 63, -61.5, 63); line(-61.5, 63, -61.5, 8); line(-61.5, 0, -61.5, -36);
    pts.forEach(([x, z, joined], i) => { k.box([0.13, 1.25, 0.13], WOOD, { at: [x, 0.6, z] }).box([0.17, 0.08, 0.17], SNOW, { at: [x, 1.25, z] }); if (joined) for (const y of [0.55, 1.0]) k.pipe([[pts[i - 1][0], y, pts[i - 1][1]], [(pts[i - 1][0] + x) / 2, y - 0.13, (pts[i - 1][1] + z) / 2], [x, y, z]], 0.022, '#d8a24a', { sides: 5 }); });
    // the gate
    for (const z of [0, 8]) k.box([0.3, 2.6, 0.3], DARK, { at: [-61.5, 1.3, z] });
    for (const y of [0.55, 1.15]) for (let i = 0; i < 10; i++) k.box([0.1, 0.24, 0.8], i % 2 ? CREAM : RED, { at: [-61.5, y, 0.4 + i * 0.8], vary: 0.02 });
    this.group.add(k.build());
    const s = board('CLOSED  ·  RESORT BOUNDARY', 4.6, 0.62, '#e9c04a', '#23262c'); s.rotation.y = Math.PI / 2; s.position.set(-61.4, 2.15, 4); this.group.add(s);
    this.gate = [-60.4, 4];
    const lift = [STATION.x, STATION.z - TERRACE.z];
    this.walls.boxes.push({ x: lift[0], z: lift[1] + 1.4, hw: 3.6, hd: 0.5, rot: 0, h: 3 }, { x: lift[0] - 5.2, z: lift[1] + 0.95, hw: 1.15, hd: 1.05, rot: 0, h: 3 });
    this.round(lift[0], lift[1], 0.5);
    this.liftSpot = [lift[0] - 1.9, lift[1] - 2.6];
    const l = board('CHAIRLIFT', 4.4, 0.7, '#23262c', '#ffffff'); l.position.set(lift[0], 5.5, lift[1] + 3.1); this.group.add(l);
  }

  /** The machine that smooths the runs, parked for the day. */
  groomer() {
    const k = new Kit(), Y = '#d9693a';
    for (const s of [-1, 1]) { k.box([0.85, 0.62, 4.2], '#23262c', { at: [s * 1.25, 0.42, 0], vary: 0.05 }); for (let i = 0; i < 13; i++) k.box([0.95, 0.07, 0.12], '#59636d', { at: [s * 1.25, 0.76, -1.95 + i * 0.325], mat: 'metal' }); for (let i = 0; i < 5; i++) k.cyl(0.24, 0.24, 0.9, '#59636d', { at: [s * 1.25, 0.32, -1.6 + i * 0.8], rot: [0, 0, Math.PI / 2] }); }
    k.box([1.9, 0.5, 4], Y, { at: [0, 0.95, 0], vary: 0.03 }).box([2.1, 1.25, 1.7], Y, { at: [0, 1.75, 0.55], vary: 0.03 }).box([1.95, 0.8, 0.06], '#a9d3e6', { at: [0, 1.95, 1.42], mat: 'metal' }).box([2.14, 0.7, 1.2], '#a9d3e6', { at: [0, 1.98, 0.55], mat: 'metal' }).box([2.3, 0.16, 1.95], SNOW, { at: [0, 2.46, 0.55] });
    k.box([4.1, 1.05, 0.14], '#59636d', { at: [0, 0.65, 2.9], rot: [-0.18, 0, 0], mat: 'metal' }).box([0.2, 0.2, 1.2], '#23262c', { at: [0.7, 0.55, 2.3] }).box([0.2, 0.2, 1.2], '#23262c', { at: [-0.7, 0.55, 2.3] }).cyl(0.28, 0.28, 3.9, '#59636d', { at: [0, 0.35, -2.75], rot: [0, 0, Math.PI / 2] }).box([3.9, 0.3, 0.6], '#23262c', { at: [0, 0.72, -2.7] }).box([1.7, 0.12, 1.6], SNOW, { at: [0, 1.26, -1.1] });
    this.put(k, ...this.groomerAt, [2.1, 3.2, 2.6]);
  }

  trees() {
    let seed = 31; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647, spots = [];
    const wild = (x, z) => Math.abs(x) > 60 || z > 60 || (z < -40 && x < -22 && x > -58);
    for (let i = 0; i < 900 && spots.length < 120; i++) {
      const x = (rand() - 0.5) * 152, z = -74 + rand() * 152;
      if (!wild(x, z) || (Math.abs(x) < 9 && z > 40) || (x > 44 && x < 66 && z < -28) || (x < -56 && z > -58 && z < -44) || (z < -58 && x > -30) || (x < -46 && z < -30)) continue;
      if (this.walls.boxes.some((b) => Math.hypot(b.x - x, b.z - z) < Math.max(b.hw, b.hd) + 2.5) || spots.some((s) => Math.hypot(s[0] - x, s[1] - z) < 3)) continue;
      spots.push([x, z, 0.8 + 0.75 * rand()]);
    }
    for (const s of [[-13, 21, 1.25], [14, -7, 1.2], [-30, 27, 1.1], [27, 27, 1.3], [-22, -6, 0.9], [32, -8, 1.1], [-48, 28, 1.3], [48, 20, 1.2]]) if (!this.walls.boxes.some((b) => Math.hypot(b.x - s[0], b.z - s[1]) < Math.max(b.hw, b.hd) + 1.6) && !this.walls.circles.some((c) => Math.hypot(c.x - s[0], c.z - s[1]) < c.r + 1.6)) spots.push(s);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), o = new THREE.Object3D();
    [1, 2, 3].forEach((n) => {
      const mine = spots.filter((_, i) => i % 3 === n - 1), mesh = new THREE.InstancedMesh(treeGeometry(n), mat, mine.length);
      mine.forEach(([x, z, s], i) => { o.position.set(x, Village.height(x, z) - 0.05, z); o.rotation.y = i * 2.4; o.scale.setScalar(s); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); this.round(x, z, 0.4 * s); });
      mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; this.group.add(mesh);
    });
  }

  smoke() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    const map = new THREE.CanvasTexture(c);
    this.puffs = this.chimneys.flatMap((at, i) => Array.from({ length: 7 }, (_, j) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: 0xd8c8c0, transparent: true, depthWrite: false })); s.userData = { at, t: (j + i * 0.37) / 7 }; this.group.add(s); return s; }));
  }

  update(dt, near) {
    this.time += dt;
    const t = this.time;
    this.fire.intensity = near ? 34 + 9 * Math.sin(t * 11) + 6 * Math.sin(t * 23.7) : 0;
    if (!near) return;
    this.flames.forEach((f, i) => { const k = 0.8 + 0.3 * Math.sin(t * (9 + i * 1.7) + i * 2) + 0.12 * Math.sin(t * 27 + i); f.scale.set(1.15 - 0.2 * k, k * (i ? 0.85 : 1.35), 1.15 - 0.2 * k); f.position.y = 0.2 + 0.42 * f.scale.y; f.rotation.y = t * 2 + i; });
    for (const [i, f] of this.flags.entries()) { const p = f.geometry.attributes.position; for (let j = 0; j < p.count; j++) p.setZ(j, 0.22 * p.getX(j) * Math.sin(t * 3.1 + i - p.getX(j) * 4)); p.needsUpdate = true; f.geometry.computeVertexNormals(); }
    for (const s of this.puffs) { const u = s.userData; u.t = (u.t + dt * 0.11) % 1; s.position.set(u.at.x - 2.6 * u.t * u.t, u.at.y + 5.5 * u.t, u.at.z - 1.2 * u.t); s.scale.setScalar(0.7 + 3 * u.t); s.material.opacity = 0.55 * Math.min(1, u.t * 6) * (1 - u.t); }
  }
}

/** A painted sign. */
function board(text, w, h, back, ink, arrow = false) {
  const px = 190, s = picture(Math.round(w * px), Math.round(h * px), w, h, (c, W, H) => {
    c.fillStyle = back; c.fillRect(0, 0, W, H); c.strokeStyle = ink; c.lineWidth = H * 0.045; if (!arrow) c.strokeRect(H * 0.09, H * 0.09, W - H * 0.18, H * 0.82);
    let size = H * 0.56; const font = () => `bold ${size}px "Trebuchet MS", "Gill Sans", sans-serif`;
    c.font = font(); size *= Math.min(1, (W * 0.88) / c.measureText(text).width); c.font = font(); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H * 0.53);
  });
  s.material.side = THREE.DoubleSide;
  return s;
}
