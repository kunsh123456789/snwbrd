import * as THREE from 'three';
import { roofOf, off, Tramps, TRAMP } from './roofs.js';
import { Christmas } from './Christmas.js';
import { flames } from '../render/flames.js';
import { Fumes } from '../render/Fumes.js';
import { garage, GARAGE, DOOR } from './garage.js';
import { CHIMNEY, LAB, LabHouse, SOLID, labRoof } from './labhouse.js';
import { Kit, aside, picture, rnd } from './Kit.js';
import { Forest } from '../render/Trees.js';
import { snowMaterial } from './snow.js';
import { TERRACE, RUNS } from './runs.js';
import { STATION } from './Lift.js';
import { uRoom } from './skins.js';
import { calm } from './calm.js';
import { cosy } from './cosy.js';
import { MACHINE } from '../movie/Machine.js';
import { GONDOLA } from './Gondola.js';
import { LEVELS, LIMITS, SIZE, MID, YARD, RAMPS, BOOSTS, HILL, PIPE, ROLLERS, land, sheet, bare, rise, along, tiers } from './land.js';
import { drawMountain } from './trails.js';
import { Breakables } from './Breakables.js';
import { PROPS } from './props.js';
import { rampKit, Strips } from './park.js';
import { lodge, flats, hall, stones, siding, gable, wreath, SIDING, SIDING2, BEAM, GLASS } from './lodge.js';

const WOOD = '#7a5236', DARK = '#4c3527', PLANK = '#8f6340', STONE = '#77757c', SNOW = '#eef2f6', GLOW = '#ffc873', IRON = '#30363e', CREAM = '#e9dfc8', PLASTER = '#dccba6', RED = '#a63d2f', TEAL = '#1f6a6d', CHAIR = '#c8281f';
import { ground } from '../wild/land.js';
export { SIZE, MID };
const FENCE = 3, SPENT = 25142; // m of rope from post to post; throws of the dice it used to take

const { smoothstep } = THREE.MathUtils;

/**
 * The resort at the foot of the hill. Local axes: x to the right as you look up the hill, z down the valley, y up, with
 * the plaza at the middle. Built like the base lodges of Colorado: a great red lodge with a glass hall at the foot of the run,
 * its patio out on the snow, a square, a winding street without cars or right angles further down, and a hamlet at the bottom, with ramps, boosts
 * and things to break in between (land.js, park.js, props.js). Everything solid is also listed in `walls`, for the walker and the camera.
 */
export class Village {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.position.set(0, TERRACE.y, TERRACE.z);
    scene.add(this.group);
    this.walls = { boxes: [], circles: [], limits: { x: LIMITS.x, z: LIMITS.z } };
    this.time = 0;
    this.outside = [];                                  // firs just past the fence: { x, z, size }, in the world
    this.roofs = [];                                    // see roofs.js
    this.doors = [];                                    // { id, x, z, rot }: what is behind them is in rooms/
    this.props = new Breakables(this.group);
    this.chimneys = [];
    this.near(0, 0, 0, () => { this.finish(); this.base(); });
    this.near(4, 46, 1, () => { this.plaza(); this.flagpoles(); this.boards(); });
    this.near(-15, 46, 1, () => { this.lodge(); this.patio(); });
    this.near(-11, 64, 1, () => this.cafe());
    this.near(0, 120, 2, () => this.street());
    this.near(-32, 132, 2, () => this.pool());
    this.homes(); this.signs(); this.edge(); this.lamps(); this.park(); this.scatter(); cosy(this, board); this.cosy.seat(); this.springs(); this.ground(); this.trees(); this.smoke();
    calm(this.group);
    this.props.build();
    for (const p of this.props.all) { const { r, box, h, rope } = PROPS[p.kind], w = { x: p.x, z: p.z, y: p.y, h, prop: p }; if (rope) continue; if (box) this.walls.boxes.push({ ...w, hw: box[0], hd: box[1], rot: p.rot }); else this.walls.circles.push({ ...w, r }); }
    this.strips = new Strips(this.group); this.tramps = new Tramps(this.group, this.jumps); { const [x, z, y, S] = this.tall; this.christmas = new Christmas(this.group, this.roofs, [x, z, y, S]); }
  }

  /** Build a part of the village round a point of its own, on one of the broad steps of the valley. */
  near(x, z, level, make) {
    const was = [this.here, this.ox, this.oz, this.oy];
    this.here = new THREE.Group(); this.here.position.set(x, LEVELS[level], z); this.group.add(this.here); Object.assign(this, { ox: x, oz: z, oy: LEVELS[level] });
    make(); [this.here, this.ox, this.oz, this.oy] = was;
  }
  here = null; ox = 0; oz = 0; oy = null;
  /** From the part being built to the whole village. */
  out(x, z) { return [x + this.ox, z + this.oz]; }
  /** Something that breaks. */
  prop(kind, x, z, rot = 0, words = null) { const [u, v] = this.out(x, z); return this.props.add(kind, u, v, rot, words); }

  put(kit, x, z, rot = 0, solid = null) {
    const g = kit instanceof Kit ? kit.build() : kit;
    g.position.set(x, this.here ? 0 : this.oy ?? land(x, z), z); g.rotation.y = rot;
    (this.here ?? this.group).add(g);
    if (solid) this.block(x, z, rot, ...solid);
    return g;
  }
  /** Solid box, given in the axes of something standing at x, z and turned by rot. */
  block(x, z, rot, hw, hd, h = 3, u = 0, v = 0) { const c = Math.cos(rot), s = Math.sin(rot); const X = this.ox + x + u * c + v * s, Z = this.oz + z - u * s + v * c; this.walls.boxes.push({ x: X, z: Z, hw, hd, rot, h, y: this.oy ?? land(X, Z) }); }
  round(x, z, r) { const [X, Z] = this.out(x, z); this.walls.circles.push({ x: X, z: Z, r, y: this.oy ?? land(X, Z) }); }
  /** A point given in the axes of something standing at x, z and turned by rot. */
  static from(x, z, rot, u, v) { const c = Math.cos(rot), s = Math.sin(rot); return [x + u * c + v * s, z - u * s + v * c]; }

  // ---------------------------------------------------------------- ground
  ground() {
    // where people walk, drawn from above
    const N = 2048, c = document.createElement('canvas'); c.width = c.height = N;
    const g = c.getContext('2d'), X = (x) => (x / SIZE[0] + 0.5) * N, Z = (z) => ((z - MID) / SIZE[1] + 0.5) * N, m = N / SIZE[0], n = N / SIZE[1];
    g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.filter = 'blur(7px)'; g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
    const path = (w, ...p) => { g.lineWidth = w * m; g.beginPath(); p.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.stroke(); };
    const round = (x, z, r) => { g.beginPath(); g.ellipse(X(x), Z(z), r * m, r * n, 0, 0, 7); g.fill(); };
    for (const [w, ...p] of WAYS) path(w, ...p);
    round(4, 50, 13.5); round(4, 120, 9); round(0, 238, 9); round(-37, 27, 9);
    const map = this.paths = new THREE.CanvasTexture(c); map.flipY = false; map.anisotropy = 4;
    const geo = new THREE.PlaneGeometry(...SIZE, 146, 190).rotateX(-Math.PI / 2), pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, sheet(pos.getX(i), pos.getZ(i) + MID));
    geo.computeVertexNormals();
    this.hole = { value: 0 };
    const mesh = new THREE.Mesh(geo, snowMaterial({ trod: { map, size: new THREE.Vector2(...SIZE) }, hole: this.hole, reach: [YARD.half - 1, YARD.z0 + 1 - MID, YARD.z1 - 1 - MID] })); mesh.userData.sheet = {}; // see render/Lite.js
    mesh.position.z = MID; mesh.receiveShadow = true;
    this.group.add(mesh);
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
    const window = (x, y, ww = 1.15, hh = 1.25, z = f, turn = 0) => {
      const lit = ww > 1.6 || rnd() < 0.55;
      const at = (dx, dy, dz) => (turn ? [turn * (w / 2 + dz), y + dy, x + dx] : [x + dx, y + dy, z + dz]), sz = (a, b, c) => (turn ? [c, b, a] : [a, b, c]);
      k.box(sz(ww + 0.26, hh + 0.26, 0.1), trim, { at: at(0, 0, 0.03) }).box(sz(ww, hh, 0.06), lit ? GLOW : GLASS, { at: at(0, 0, 0.075), mat: lit ? 'glow' : 'metal', vary: 0.05 });
      k.box(sz(0.07, hh, 0.05), trim, { at: at(0, 0, 0.12) }).box(sz(ww, 0.07, 0.05), trim, { at: at(0, 0.1, 0.12) }).box(sz(ww + 0.4, 0.12, 0.3), SNOW, { at: at(0, -hh / 2 - 0.1, 0.16) });
    };
    if (shop) { // big panes with striped awnings over them
      const n = Math.floor((w - 1) / 2.9);
      for (let j = 0; j < n; j++) {
        const x = ((j + 0.5) / n - 0.5) * (w - 0.8); if (Math.abs(x - door) < 2.2) continue;
        window(x, base + 1.35, 2.1, 1.75, f + 0.05);
        if (!balcony) for (let q = 0; q < 6; q++) k.box([0.41, 0.07, 1.15], shop, { at: [x - 1.02 + q * 0.41, base + 2.42, f + 0.62], rot: [0.42, 0, 0], vary: 0.02 }).box([0.41, 0.22, 0.05], shop, { at: [x - 1.02 + q * 0.41, base + 2.1, f + 1.14], vary: 0.02 });
        k.box([2.3, 0.4, 0.4], DARK, { at: [x, base + 0.02, f + 0.3] }).box([2.2, 0.16, 0.34], '#3f6b45', { at: [x, base + 0.28, f + 0.3], vary: 0.2 });
      }
    }
    for (let i = 0; i < floors; i++) {
      const y = base + i * fh + 1.5, n = Math.max(2, Math.floor(w / 3.1));
      for (let j = 0; j < n; j++) { const x = ((j + 0.5) / n - 0.5) * (w - 1.2); if (i === 0 && (shop || Math.abs(x - door) < 1.9)) continue; window(x, y); }
      for (const s of [-1, 1]) for (let z = -f + 2; z < f - 1; z += 3) window(z, y, 1.15, 1.25, 0, s);
    }
    if (rise > 3) window(0, h + rise * 0.36, 1.5, 1.4);
    if (floors > 1) k.box([w * 0.3, (floors - 1) * fh - 0.1, 0.05], PLASTER, { at: [0, base + fh + (floors - 1) * fh / 2, f + 0.01], vary: 0.012 }); // a pale panel up the middle
    { const z = f + 1.05, low = h + rise * 0.1; k.box([w * 0.88, 0.24, 0.24], BEAM, { at: [0, low, z] }).box([0.24, rise * 0.85, 0.24], BEAM, { at: [0, h + rise * 0.48, z] }); for (const s of [-1, 1]) k.box([0.22, rise * 0.62, 0.22], BEAM, { at: [s * w * 0.17, h + rise * 0.36, z], rot: [0, 0, s * 0.75] }); } // timbers in the gable
    // door with steps and a little roof
    k.box([1.9, 2.35, 0.16], trim, { at: [door, base + 1.17, f + 0.04] }).box([1.6, 2.15, 0.12], DARK, { at: [door, base + 1.08, f + 0.1], vary: 0.03 }).box([0.7, 0.8, 0.05], GLOW, { at: [door, base + 1.6, f + 0.16], mat: 'glow' }).ball(0.06, '#c4933f', { at: [door + 0.6, base + 1, f + 0.2] });
    for (let i = 0; i < 3; i++) k.box([2.6 + i * 0.3, base / 3, 0.42 * (3 - i) + 0.4], STONE, { at: [door, base - (i + 0.5) * (base / 3), f + 0.35 + i * 0.21 + 0.2], vary: 0.06 });
    if (!balcony) k.box([2.9, 0.12, 1.5], DARK, { at: [door, base + 2.66, f + 0.7], rot: [0.16, 0, 0] }).box([3, 0.28, 1.6], SNOW, { at: [door, base + 2.86, f + 0.72], rot: [0.16, 0, 0] });
    if (balcony) for (let l = 1; l < (balcony === 'all' ? floors : 2); l++) {
      const y = base + l * fh;
      if (l > 1) for (const x of [-1, 0, 1]) k.box([0.2, 0.9, 0.2], DARK, { at: [x * (w / 2 - 0.8), y - 0.42, f + 0.5], rot: [0.8, 0, 0] });
      k.box([w - 1, 0.16, 1.5], PLANK, { at: [0, y, f + 0.75], vary: 0.1 }).box([w - 1, 0.1, 0.12], DARK, { at: [0, y + 1.02, f + 1.44] }).box([w - 1, 0.1, 0.24], SNOW, { at: [0, y + 1.1, f + 1.44] });
      for (let x = -w / 2 + 0.6; x < w / 2 - 0.4; x += 0.3) k.box([0.035, 0.95, 0.035], IRON, { at: [x, y + 0.52, f + 1.44], vary: 0 });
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
    const [X, Z] = this.out(x, z), roof = roofOf(opts, X, this.oy ?? land(X, Z), Z, rot, opts.sign?.text ?? 'House'), g = this.put(this.chalet(opts), x, z, rot, [opts.w / 2 + 0.25, opts.d / 2 + 0.25, roof.wall]);
    if (!opts.beyond) { this.roofs.push(roof); const [u, v] = off(roof, g.userData.chimney[0], g.userData.chimney[2]); this.walls.boxes.push({ x: u, z: v, hw: 0.6, hd: 0.6, rot, h: g.userData.chimney[1] - roof.wall - 0.2, y: roof.y + roof.wall }); }
    this.block(x, z, rot, 1.5, 0.85, 0.6, opts.door ?? 0, opts.d / 2 + 0.35); // reaching back into the house, so that nobody is pushed that way
    this.chimneys.push(g.localToWorld(new THREE.Vector3(...g.userData.chimney)).sub(this.group.position));
    if (!opts.beyond) this.door(opts.sign?.text ?? null, ...Village.from(x, z, rot, opts.door ?? 0, opts.d / 2 + 1.75), rot);
    return g;
  }

  door(id, x, z, rot) { const [X, Z] = this.out(x, z); this.doors.push({ id, x: X, z: Z, y: this.oy ?? land(X, Z), rot }); }

  lodge() {
    const L = this.inn = { x: -40, z: -4, rot: 2.35 }; this.lodgeAt = { x: L.x + this.ox, z: L.z + this.oz, rot: L.rot };
    this.group.updateWorldMatrix(true, false);
    const g = this.put(lodge(), L.x, L.z, L.rot, [14.3, 8.2, 20]);
    this.block(L.x, L.z, L.rot, 14.2, 6.1, 5, 0, 8.1); this.block(L.x, L.z, L.rot, 9.2, 9.6, 8, 0, 8.4); // each centred inside the house, so that every push is outward
    for (const u of [-8.7, 8.7]) this.round(...Village.from(L.x, L.z, L.rot, u, 18.65), 0.6);
    this.chimneys.push(g.localToWorld(new THREE.Vector3(...g.userData.chimney)).sub(this.group.position));
    { const [x, z] = Village.from(L.x, L.z, L.rot, 0, 19.2); this.door('lodge', x, z, L.rot); }
    { // a second, smaller hall on the side toward the gondola
      const k = new Kit(); hall(k, 10.5, -5, 5, { eave: 2.5, over: 1.6 }); siding(k, 10, 0.3, 0.9, 5, SIDING, { z: -4.9 }); stones(k, 1.6, 1.5, 6.4, { x: -3.6, z: -1 }); k.box([2, 0.3, 1.9], SNOW, { at: [-3.6, 6.5, -1] });
      const [x, z] = Village.from(L.x, L.z, L.rot, 20.6, 3); this.put(k, x, z, L.rot); this.block(x, z, L.rot, 5.75, 5.4, 7, -13.05); this.block(x, z, L.rot, 7.0, 5.4, 2.3, -0.6); this.block(x, z, L.rot, 1, 0.95, 6.6, -3.6, -1);
      { const [X, Z] = this.out(x, z); this.roofs.push({ x: X, z: Z, y: this.oy, rot: L.rot, name: 'THE LODGE', hw: 5.25 + 1.6, hd: 6.2, k: 0.56, top: 2.5 + 5.25 * 0.56, wall: 2.5 }); } for (const u of [-6, 6]) this.round(...Village.from(x, z, L.rot, u, 6.65), 0.6);
    }
    { const s = board('THE LODGE', 4.2, 0.85, '#4a2f22', '#f4ecd9'), [x, z] = Village.from(L.x, L.z, L.rot, 13.4, 19), k = new Kit(); k.box([0.4, 5, 0.4], BEAM, { at: [-2.4, 2.5, 0] }).box([5, 0.28, 0.28], BEAM, { at: [-0.1, 4.6, 0] }).box([5.1, 0.16, 0.4], SNOW, { at: [-0.1, 4.82, 0] }); for (const u of [-1.6, 1.6]) k.pipe([[u, 4.5, 0], [u, 4.1, 0]], 0.025, IRON); const p = this.put(k, x, z, L.rot); s.position.set(0, 3.7, 0.02); p.add(s); this.round(...Village.from(x, z, L.rot, -2.4, 0), 0.3); }
    if (true) { // the lodge's own cellar: a low stone hut over the stairs down
      const k = new Kit(), u = -11.7, v = 16.2;
      for (const s of [-1, 1]) k.box([0.4, 1.9, 2.6], STONE, { at: [s * 1.25, 0.95, 0], vary: 0.14 });
      k.box([2.9, 0.4, 0.4], STONE, { at: [0, 2.05, 1.15], vary: 0.1 }).box([3.3, 0.16, 3.2], DARK, { at: [0, 2.32, 0], rot: [0.12, 0, 0] }).box([3.4, 0.34, 3.3], SNOW, { at: [0, 2.56, 0], rot: [0.12, 0, 0] });
      k.box([2.1, 1.9, 0.1], '#1c1712', { at: [0, 0.95, 0.9], vary: 0 });
      for (const s of [-1, 1]) k.box([1.0, 1.75, 0.09], TEAL, { at: [s * 0.51, 0.9, 1.02], vary: 0.05 }).ball(0.05, '#c4933f', { at: [s * 0.12, 0.95, 1.1] });
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) k.box([0.94, 0.09, 0.03], '#174f51', { at: [s * 0.51, 0.35 + i * 0.55, 1.08] });
      k.cyl(0.11, 0.15, 0.24, IRON, { at: [0, 2.0, 1.45], sides: 8 }).ball(0.09, GLOW, { at: [0, 1.86, 1.45], mat: 'glow' });
      const [x, z] = Village.from(L.x, L.z, L.rot, u, v), g = this.put(k, x, z, L.rot, [1.6, 1.35, 2.6]);
      const s = board('LODGE CELLAR  ·  POTATOES', 2.2, 0.34, '#d9b24a', '#23262c'); s.position.set(0, 2.05, 1.38); g.add(s);
    }
  }

  // ---------------------------------------------------------------- the street
  /** Hotels and shops along the winding way in, three storeys on the shady side and two on the sunny one, so that light reaches the plaza. */
  street() {
    const sign = (text, w, y = 4.15, z = 1.62) => ({ text, w, y, z });
    this.place({ w: 14, d: 10, floors: 3, roof: 0.42, wall: SIDING2, balcony: 'all', ground: STONE, sign: sign('HOTEL', 3) }, -15.5, 47.5, 1.68);
    this.place({ w: 11, d: 9.5, floors: 3, roof: 0.42, wall: SIDING, balcony: 'all', ground: PLASTER, shop: DARK, sign: sign('BAKERY', 2.8) }, -13.6, 32.5, 1.42);
    this.place({ w: 11, d: 9, floors: 2, roof: 0.42, wall: '#8a4a2e', balcony: 'all', ground: PLASTER, shop: DARK, sign: sign('SPORT', 2.6) }, 15, 50, -1.66);
    this.place({ w: 10, d: 8.5, floors: 2, roof: 0.42, wall: SIDING, ground: STONE, shop: DARK, sign: sign('CHEESE & CHOCOLATE', 4.4, 4.1, 0.2) }, 13.6, 37.5, -1.44);
    const k = new Kit();
    // lights strung over the street, and the snow that was shovelled off it
    const hues = ['#ffd27a', '#ffd27a', '#ffb45e', '#fff0cf'];
    for (const [x, z, u, v] of [[-10, 52, 9.6, 48], [-9.4, 45, 9.4, 41], [-8.6, 36, 9.4, 35], [-8.6, 29.5, 10, 32.5]]) { const n = 16; for (let j = 0; j <= n; j++) { const t = j / n; k.ball(0.075, hues[j % 4], { at: [x + (u - x) * t, 6.1 - 5 * t * (1 - t), z + (v - z) * t], mat: 'glow' }); } k.pipe(Array.from({ length: 9 }, (_, j) => { const t = j / 8; return [x + (u - x) * t, 6.16 - 5 * t * (1 - t), z + (v - z) * t]; }), 0.018, IRON); }
    for (const [x, z, r] of [[-7.2, 40, 1.2], [-6.6, 26.2, 1.4], [7.4, 43.6, 1.25], [7.6, 30.6, 1.3], [-6.6, 55.6, 1.1], [-12.5, 21.4, 1.1]]) { for (let i = 0; i < 5; i++) k.ball(r * rnd(0.45, 0.8), SNOW, { at: [x + rnd(-0.6, 0.6) * r, 0.05, z + rnd(-0.7, 0.7) * r], scale: [1, 0.72, 1], detail: 2, vary: 0.012 }); this.round(x, z, r * 0.95); }
    for (const [x, z, r] of [[-5.9, 47.5, 1.68], [6.2, 36.5, -1.44], [-5.8, 33, 1.42], [6.4, 50, -1.66]]) this.prop('bench', x, z, r);
    for (const [x, z, r] of [[-5.6, 36.6, 1.5], [6.6, 40.6, -1.5], [-6.4, 28.4, 1.4], [6.6, 46.4, -1.6]]) this.prop('menu', x, z, r);
    for (const [x, z, r] of [[7.2, 33.6, 0.4], [-6.6, 52.4, 1.2], [6.9, 54.4, 2]]) this.prop('gifts', x, z, r);
    for (const [x, z, r] of [[-6.6, 42.6, 1.6], [-7, 27, 1.4], [8, 44.6, -1.5]]) this.prop('planter', x, z, r);
    for (const [x, z] of [[8.6, 30.8], [9.5, 31.4], [8.9, 29.7], [-9, 55.8], [-8.2, 56.6]]) this.prop('barrel', x, z);
    this.here.add(k.build());
  }
  /** The bar out on the snow: a stone and timber counter under its own roof. */
  stall() {
    const k = new Kit(), w = 6, d = 4.6, L = this.inn, [X, Z] = Village.from(L.x, L.z, L.rot, 13.5, 23.5), rot = L.rot - 0.45;
    for (const x of [-1, 1]) for (const z of [-1, 1]) { stones(k, 0.8, 0.8, 1.2, { x: x * w / 2, z: z * d / 2 }); k.box([0.34, 2, 0.34], BEAM, { at: [x * w / 2, 2.1, z * d / 2] }).box([0.18, 0.18, 1.1], BEAM, { at: [x * w / 2, 2.75, z * (d / 2 - 0.4)], rot: [z * 0.8, 0, 0] }); }
    siding(k, w - 0.8, 0.3, 0, 1.1, SIDING2, { z: d / 2 }); siding(k, 0.3, d - 0.8, 0, 1.1, SIDING2, { x: w / 2 }); siding(k, 0.3, d - 0.8, 0, 1.1, SIDING2, { x: -w / 2 }); siding(k, w - 0.8, 0.3, 0, 2.9, SIDING2, { z: -d / 2 });
    k.box([w - 0.4, 0.12, 0.8], PLANK, { at: [0, 1.16, d / 2 + 0.05] }); for (const s of [-1, 1]) k.box([0.8, 0.12, d - 0.4], PLANK, { at: [s * w / 2, 1.16, 0] });
    for (const y of [1.5, 2.05]) { k.box([w - 1.4, 0.07, 0.36], PLANK, { at: [0, y, -d / 2 + 0.36] }); for (let i = 0; i < 12; i++) k.cyl(0.07, 0.07, 0.24, [CREAM, RED, TEAL, '#c4933f'][i % 4], { at: [-2 + i * 0.37, y + 0.16, -d / 2 + 0.36], sides: 7 }); }
    k.box([w - 1, 0.06, 0.1], GLOW, { at: [0, 2.8, -d / 2 + 0.4], mat: 'glow' }).cyl(0.26, 0.24, 0.5, '#b5653c', { at: [-1.6, 1.46, d / 2], mat: 'metal' });
    for (let i = 0; i < 5; i++) k.cyl(0.06, 0.075, 0.14, i % 2 ? CREAM : RED, { at: [0.2 + i * 0.34, 1.29, d / 2 + 0.1] });
    for (let i = 0; i < 5; i++) { const x = -2 + i; k.cyl(0.19, 0.19, 0.07, CHAIR, { at: [x, 0.76, d / 2 + 0.95] }).cyl(0.03, 0.03, 0.75, IRON, { at: [x, 0.38, d / 2 + 0.95] }); }
    gable(k, w, 3.1, -d / 2, d / 2, { pitch: 0.42, over: 1.1, out: 0.9, wall: SIDING2 }); wreath(k, 0, 3.75, d / 2 + 1, 0.36);
    const g = this.put(k, X, Z, rot, [w / 2 + 0.4, d / 2 + 0.4, 3.4]); this.block(X, Z, rot, 2.4, 1.1, 1, 0, d / 2 + 0.15);
    const s = board('HOT CHOCOLATE', 2.8, 0.42, DARK, CREAM); s.position.set(0, 2.72, d / 2 + 0.24); g.add(s);
  }

  // ---------------------------------------------------------------- the patio
  /** Everything standing on the snow in front of the lodge. */
  patio() {
    const L = this.inn, k = new Kit(), at = (u, v) => Village.from(L.x, L.z, L.rot, u, v);
    { const [x, z] = at(0, 21); k.box([15, 0.16, 5.4], '#7c716b', { at: [x, 0.02, z], rot: [0, L.rot, 0], vary: 0.02 }); } // paving by the doors
    for (const [u, v] of [[-5.6, 21], [-3.0, 24.2], [3.6, 21], [6.6, 23.4], [0.2, 26.4]]) { // metal tables
      const [x, z] = at(u, v); this.prop('table', x, z); for (let i = 0; i < 4; i++) { const a = i * 1.571 + u; this.prop('seat', x + Math.cos(a) * 1.02, z + Math.sin(a) * 1.02, -a - Math.PI / 2); }
    }
    for (const [u, v] of [[5.2, 30], [1.6, 30.4], [-2, 30.2], [-6.6, 28.6], [-10.2, 28.2]]) this.prop('rack', ...at(u, v), L.rot); // boards standing in rows
    for (const [u, v, a] of [[9.4, 28.6, 0.25], [10.7, 28.9, 0.05], [12, 28.7, -0.15], [-13.2, 24.5, 0.2], [-14.5, 24.6, 0], [-15.8, 24.2, -0.2]]) this.prop('chair', ...at(u, v), L.rot + a);
    // ploughed-up snow
    for (const [x, z, r] of [[...at(18.5, 24), 1.9], [...at(21.5, 23), 1.4]]) { for (let i = 0; i < 6; i++) k.ball(r * rnd(0.45, 0.85), SNOW, { at: [x + rnd(-0.8, 0.8) * r, 0.1, z + rnd(-0.6, 0.6) * r], scale: [1, 0.55, 1], detail: 2, vary: 0.012 }); this.round(x, z, r); }
    this.here.add(k.build());
    this.stall(); // hot chocolate
  }

  /** The hot pool beside the lodge: rocks with caps of snow, loungers, and steam. */
  pool() {
    const k = new Kit(), X = -46, Z = 26;
    k.box([23, 0.2, 15], '#a08c7f', { at: [X, 0.02, Z], vary: 0.02 });
    for (let i = 0; i < 26; i++) for (let j = 0; j < 17; j++) if ((i + j) % 2) k.box([0.8, 0.02, 0.8], '#8d7a6e', { at: [X - 11 + i * 0.88, 0.125, Z - 7 + j * 0.88], vary: 0.06 });
    const ring = (rx, rz, h, color, y, o) => k.cyl(1, 1, h, color, { at: [X, y, Z], scale: [rx, 1, rz], sides: 30, ...o });
    ring(5.9, 3.9, 0.3, '#a5968a', 0.16, { vary: 0.05 }); ring(5.4, 3.4, 0.05, '#4fb8c4', 0.32, { skin: 'water' }); { const { boxes, circles } = this.walls, a = boxes.length, b = circles.length; this.block(X, Z, 0, 4.6, 3.3, 0.5); for (const s of [-1, 1]) this.round(X + s * 3.2, Z, 2.7); for (const w of [...boxes.slice(a), ...circles.slice(b)]) w.wet = true; } // nobody walks into it. On the board she can
    this.poolAt = { x: this.ox + X, z: this.oz + Z, y: this.oy + 0.34, rx: 5.8, rz: 3.8 };
    for (const [x, z, r, h] of [[-7, 2.6, 1.7, 1.5], [-5.2, 4.3, 1.4, 1.0], [-7.6, 0.2, 1.2, 0.9], [8.6, 5.6, 1.3, 0.9]]) { k.cyl(r, r * 0.86, h, '#9c8468', { at: [X + x, h / 2, Z + z], sides: 9, vary: 0.1 }).cyl(r * 0.96, r * 0.8, 0.42, SNOW, { at: [X + x, h + 0.18, Z + z], sides: 14, vary: 0.012 }); this.round(X + x, Z + z, r); }
    for (const u of [-0.35, 0.35]) k.pipe([[X + 5.1, 0.3, Z + u], [X + 5.2, 1.0, Z + u], [X + 5.9, 1.0, Z + u], [X + 6.1, 0.2, Z + u]], 0.03, '#d5d9de', { mat: 'metal' });
    for (let i = 0; i < 7; i++) this.prop('lounger', X - 8.6 + i * 1.8, Z - 5.7, 0);
    const fence = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 2.6), r = -Math.atan2(z1 - z0, x1 - x0), m = [(x0 + x1) / 2, (z0 + z1) / 2]; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; k.box([0.26, 1.35, 0.26], BEAM, { at: [x, 0.67, z] }).ball(0.24, SNOW, { at: [x, 1.4, z], scale: [1, 0.6, 1] }); } for (const y of [0.2, 1.1]) k.box([l, 0.07, 0.07], IRON, { at: [m[0], y, m[1]], rot: [0, r, 0] }); for (let i = 1; i < l / 0.32; i++) { const t = i * 0.32 / l; k.box([0.035, 0.9, 0.035], IRON, { at: [x0 + (x1 - x0) * t, 0.65, z0 + (z1 - z0) * t], vary: 0 }); } this.block(m[0], m[1], r, l / 2, 0.14, 1.4); };
    fence(X - 11.4, Z - 7.4, X + 7, Z - 7.4); fence(X - 11.4, Z - 7.4, X - 11.4, Z + 7.4); fence(X - 11.4, Z + 7.4, X + 11.4, Z + 7.4); fence(X + 11.4, Z + 7.4, X + 11.4, Z + 3.8); // wide open towards the village, for whoever comes on a board
    this.here.add(k.build());
    for (const [x, z] of [[-3, 0.6], [0.6, -1], [3, 1]]) this.chimneys.push(new THREE.Vector3(this.ox + X + x, this.oy + 0.2, this.oz + Z + z)); // steam
  }

  /** What a ski area runs on, along the foot of the slope: tickets, the school, the patrol, gates, snow guns and the shed for the groomer. */
  base() {
    this.place({ w: 8, d: 5.5, floors: 1, roof: 0.42, wall: SIDING, ground: PLASTER, shop: DARK, sign: { text: 'TICKETS', w: 3, y: 4.0 } }, 80, -42, -1.9);
    this.place({ w: 6.5, d: 5, floors: 1, roof: 0.42, wall: SIDING, sign: { text: 'SKI PATROL', w: 3.2, y: 4.0 } }, 27, -45, -0.5);
    this.place({ w: 7.5, d: 5.5, floors: 1, roof: 0.42, wall: SIDING2, sign: { text: 'SKI SCHOOL', w: 3.4, y: 4.0 } }, 100, -47, -0.9);
    { // the shed, open at the front
      const k = new Kit(), w = 9, d = 9, h = 4.4;
      for (const s of [-1, 1]) k.box([0.3, h, d], '#59636d', { at: [s * w / 2, h / 2, 0], skin: 'sheet' });
      k.box([w, h, 0.3], '#59636d', { at: [0, h / 2, -d / 2], skin: 'sheet' }).box([w + 0.4, 0.9, 0.4], '#d9693a', { at: [0, h + 0.1, d / 2], vary: 0.02 }).box([w + 0.8, 0.2, d + 0.8], IRON, { at: [0, h + 0.6, 0], rot: [0.05, 0, 0] }).box([w + 0.9, 0.42, d + 0.9], SNOW, { at: [0, h + 0.9, 0], rot: [0.05, 0, 0] }).box([w - 1, 0.1, 0.2], GLOW, { at: [0, h - 0.5, -1], mat: 'glow' });
      const [x, z, r] = [-98, -46, 1.1]; this.put(k, x, z, r); this.block(x, z, r, 0.3, d / 2, 5, -w / 2); this.block(x, z, r, 0.3, d / 2, 5, w / 2); this.block(x, z, r, w / 2, 0.3, 5, 0, -d / 2);
      this.groomer(...Village.from(x, z, r, 0, 1.6), r);
    }
    const k = new Kit();
    // gates that read your pass, at both lifts
    for (const [x0, z, n] of [[-60, -36.5, 5], [47, -45.5, 4]]) for (let i = 0; i < n; i++) { const x = x0 + i * 1.75; k.box([0.34, 1.15, 0.95], IRON, { at: [x, 0.57, z] }).box([0.36, 0.3, 0.5], '#e9c04a', { at: [x, 1.05, z] }).ball(0.07, '#7fe08a', { at: [x, 1.27, z], mat: 'glow', detail: 0 }); if (i) k.box([0.62, 0.07, 0.07], RED, { at: [x - 0.44, 0.85, z] }); this.block(x, z, 0, 0.2, 0.5, 1.2); }
    // snow guns by the finish: a drum on legs with a fan in it
    for (const [x, z, r] of [[-17, -62, -0.5], [17, -62, 0.5], [-26, -57, -0.7]]) { const q = new Kit(); for (const a of [0, 2.1, 4.2]) q.pipe([[0, 1.3, 0], [Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9]], 0.06, IRON); q.cyl(0.5, 0.62, 1.3, '#e9c04a', { at: [0, 1.95, 0], rot: [Math.PI / 2 - 0.35, 0, 0], sides: 12 }).cyl(0.44, 0.54, 1.32, '#23262c', { at: [0, 1.96, 0.01], rot: [Math.PI / 2 - 0.35, 0, 0], sides: 12 }).torus(0.62, 0.07, STONE, { at: [0, 2.17, 0.61], rot: [-0.35, 0, 0] }).box([0.4, 0.5, 0.4], '#2c6fc4', { at: [0.55, 1.3, -0.2] }); this.put(q, x, z, r + Math.PI, [0.7, 0.8, 2.4]); }
    // the school's nursery course, and where the run ends: slow down
    for (let i = 0; i < 7; i++) for (const j of [0, 1]) this.prop('cone', 84 + i * 3 + j * 1.2, -57 + (i % 2) * 2.4 + j * 1.6);
    for (const x of [-8.2, 8.2]) { const s = board('SLOW', 1.0, 0.36, '#e8691f', '#23262c'); s.scale.setScalar(1.55); s.rotation.set(0, Math.PI, Math.PI / 2); s.position.set(0, 1.05, -0.06); s.children[0].position.z = -0.08; this.prop('slow', x, -38, 0, s); }
    for (const [x, z, r] of [[35.6, -36.4, 0.2], [38.4, -36.2, -0.1], [84, -36, 0.3]]) this.prop('bench', x, z, r + Math.PI);
    for (const [x, z] of [[33, -45], [33.9, -45.7], [31.6, -48], [-88, -40], [-88.9, -41.2], [-87.2, -41.6]]) this.prop('crate', x, z, x);
    // rescue sledge by the patrol
    k.box([0.75, 0.12, 2.1], RED, { at: [22.4, 0.25, -41.5], rot: [0, 0.4, 0] }).pipe([[22.0, 0.3, -42.5], [21.9, 0.95, -43.2]], 0.03, IRON).pipe([[22.5, 0.3, -42.6], [22.5, 0.95, -43.3]], 0.03, IRON).box([0.5, 0.16, 1.2], CREAM, { at: [22.4, 0.38, -41.4], rot: [0, 0.4, 0] });
    this.here.add(k.build());
    const g = GONDOLA; this.block(g.x, g.z, 0, g.hw + 0.4, g.hd + 0.3, 7);
    const l = board('GONDOLA', 4.6, 0.8, '#23262c', '#ffffff'); l.position.set(g.x, 3.75, g.z + g.hd + 1.95); this.here.add(l);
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
      k.cyl(0.27, 0.25, 2.1, WOOD, { at: [x, 0.3, z], rot: [0, r, Math.PI / 2], sides: 16, skin: 'bark' }).box([1.9, 0.09, 0.4], SNOW, { at: [x, 0.57, z], rot: [0, r, 0] });
      this.block(x, z, r, 1.05, 0.28, 0.6); const [X, Z] = this.out(x, z); (this.logs ??= []).push({ x: X, z: Z, y: this.oy, along: [Math.cos(r), -Math.sin(r)] }); // to sit on: Fireside.js
    }
    // lamp posts round the plaza with strings of lights between them
    const posts = [0, 1, 2, 3, 4, 5, 6].map((i) => { const a = -Math.PI / 2 + 0.42 + (i / 7) * Math.PI * 2; return [Math.cos(a) * 11.5, z0 + Math.sin(a) * 11.5]; });
    for (const [x, z] of posts) lamp(k, x, 0, z), this.round(x, z, 0.16);
    const hues = ['#ffd27a', '#ff8a5c', '#7fd6ff', '#ffd27a', '#9be08a'];
    posts.forEach(([x, z], i) => { const [u, v] = posts[(i + 1) % posts.length]; for (let j = 1; j < 14; j++) { const t = j / 14; k.ball(0.065, hues[j % 5], { at: [x + (u - x) * t, 4 - 3.4 * t * (1 - t), z + (v - z) * t], mat: 'glow' }); } k.pipe(Array.from({ length: 8 }, (_, j) => { const t = j / 7; return [x + (u - x) * t, 4.05 - 3.4 * t * (1 - t), z + (v - z) * t]; }), 0.012, IRON, { sides: 4 }); });
    for (const [x, z, r] of [[16.4, 14.6, -1.52], [16.2, 18.2, -1.52]]) this.prop('rack', x, z, r);
    this.prop('snowman', 10, 17, 2.5);
    for (const [x, z, a] of [[7.6, -20.6, 3.4], [8.9, -20.3, 3.1], [10.2, -20.5, 2.9], [-13.5, 8, 1.7], [-13.7, 9.6, 1.5]]) this.prop('chair', x, z, a);
    for (const [x, z, r] of [[-9.4, -8.4, 0.8], [12.6, 6.4, -1.6], [-4.4, 17.8, 3], [4.8, -10.4, 0.2]]) this.prop('bench', x, z, r);
    this.here.add(k.build());
    { // the big tree, with lights on
      const [x, z] = [8.5, -11], t = new Kit(), S = 2.75, reach = (y) => S * (1.42 * (1 - y) ** 0.86 + 0.2); this.tall = [...this.out(x, z), this.oy, S]; // a real fir, planted with the others in trees()
      t.cyl(1.55, 1.4, 0.6, STONE, { at: [0, 0.25, 0], sides: 18, vary: 0.12 }).cyl(1.4, 1.3, 0.16, SNOW, { at: [0, 0.6, 0], sides: 18 });
      [['#c0392b', '#f4ecd9'], ['#2c6fc4', '#ffd27a'], ['#2f9a55', '#c0392b'], ['#e9c04a', '#c0392b'], ['#7a4fa3', '#f4ecd9'], ['#f4ecd9', '#2f9a55'], ['#e8622c', '#f4ecd9'], ['#1f6a6d', '#ffd27a']].forEach(([c, tie], i) => { // presents all round it
        const a = i * 0.785 + 0.3, r = 2.15 + 0.25 * Math.sin(i * 2.7), w = 0.42 + 0.22 * ((i * 0.618) % 1), h = 0.32 + 0.3 * ((i * 0.37) % 1), at = (y) => [Math.cos(a) * r, y, Math.sin(a) * r], rot = [0, i * 1.1, 0];
        t.box([w, h, w * 0.9], c, { at: at(h / 2), rot, vary: 0.03 }).box([w * 0.16, h + 0.02, w * 0.92], tie, { at: at(h / 2), rot }).box([w * 1.02, h + 0.02, w * 0.15], tie, { at: at(h / 2), rot }).ball(0.075, tie, { at: at(h + 0.05), scale: [1.6, 0.8, 0.8] });
      });
      for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.8, r = 3.0, [px, pz] = [Math.cos(a) * r, Math.sin(a) * r]; for (let j = 0; j < 7; j++) t.cyl(0.065, 0.065, 0.2, j % 2 ? '#c0392b' : '#f4ecd9', { at: [px, 0.1 + j * 0.2, pz], sides: 8 }); for (let j = 0; j < 5; j++) { const b = Math.PI * (j + 0.5) / 5; t.ball(0.075, j % 2 ? '#f4ecd9' : '#c0392b', { at: [px + Math.cos(a) * 0.19 * (Math.cos(b) - 1) * -1, 1.4 + 0.19 * Math.sin(b), pz + Math.sin(a) * 0.19 * (1 - Math.cos(b))] }); } } // sugar sticks
      for (let i = 0; i < 150; i++) { const u = i / 150, a = i * 0.41 - 0.6 * Math.sin(i * 1.7) * 0.1, r = reach(u) * 0.80, y = S * (0.36 + 4.08 * u ** 0.86); t.ball(0.085, hues[i % 5], { at: [Math.cos(a) * r, y, Math.sin(a) * r], mat: 'glow' }); } // lights wound round it
      t.add(new THREE.OctahedronGeometry(0.42), GLOW, { at: [0, S * 4.95, 0], scale: [1, 1.4, 0.5], mat: 'glow' });
      this.put(t, x, z); this.round(x, z, 1.8);
    }
    // the fire itself
    this.flames = flames(1.25, 0.98, 1.5); this.flames.group.position.set(0, 0.12, z0); this.here.add(this.flames.group);
    this.fire = new THREE.PointLight(0xff8a3c, 0, 16, 1.6); this.fire.position.set(0, 1.1, z0); this.here.add(this.fire); this.fireAt = this.out(0, z0);
  }

  flagpoles() {
    const k = new Kit();
    this.flags = [];
    ['#a63d2f', '#e9dfc8', '#1f6a6d', '#e9c04a', '#2c6fc4'].forEach((color, i) => { const x = 12 + i * 3.1, z = -14.5 - i * 0.7; k.cyl(0.07, 0.045, 7.5, '#d5d9de', { at: [x, 3.75, z], sides: 7 }).ball(0.1, '#c4933f', { at: [x, 7.55, z] }); this.round(x, z, 0.14); const geo = new THREE.PlaneGeometry(1.25, 3.2, 5, 1).translate(0.5, 0, 0), m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.9 })); m.position.set(x, 6.1, z); m.rotation.y = -0.6; m.castShadow = true; this.flags.push(m); this.here.add(m); });
    this.here.add(k.build());
  }
  boards() { this.place({ w: 13, d: 9, floors: 2, roof: 0.42, wall: SIDING, ground: PLASTER, shop: DARK, sign: { text: 'SKI & BOARD SHOP', w: 4.6, y: 4.1, z: 0.2 } }, 34, 8, -1.52); for (const [z, r] of [[1.6, -1.5], [14.4, -1.5]]) this.prop('rack', 27.6, z, r); this.prop('menu', 27, 5.4, -1.4); }
  cafe() {
    this.place({ w: 12.5, d: 9, floors: 2, roof: 0.42, wall: SIDING, ground: STONE, shop: DARK, sign: { text: 'CAFÉ', w: 2.3, y: 4.1, z: 0.2 } }, -21.5, 13, 1.32);
    for (const [x, z] of [[-13.4, 9.6], [-12.6, 14.6], [-13.8, 4.8], [-9.6, 11.8], [-9.2, 6.6]]) { this.prop('parasol', x, z); for (const a of [0.5, 2.6, 4.7]) this.prop('stool', x + Math.cos(a) * 1.1, z + Math.sin(a) * 1.1, -a - Math.PI / 2); } // tables in the sun
    this.prop('menu', -14.4, 17.8, 1.3); for (const [x, z] of [[-15.4, 1.2], [-15.6, 21.6]]) this.prop('planter', x, z, 1.3);
  }

  signs() {
    // the piste map, by the way to the lift
    const map = picture(1024, 640, 5.2, 3.25, (c, w, h) => { drawMountain(c, w, h); c.fillStyle = '#23262c'; c.fillRect(0, 0, w, 50); c.fillStyle = '#f4ecd9'; c.font = 'bold 30px Trebuchet MS, sans-serif'; c.textAlign = 'center'; c.fillText('TRAIL MAP', w / 2, 26); });
    const k = new Kit();
    for (const x of [-2.8, 2.8]) k.box([0.24, 4.7, 0.24], DARK, { at: [x, 2.35, -0.14] });
    k.box([5.6, 3.6, 0.1], DARK, { at: [0, 2.75, -0.08] }).box([6.4, 0.12, 1.1], DARK, { at: [0, 4.75, 0] }).box([6.5, 0.28, 1.2], SNOW, { at: [0, 4.94, 0] });
    const g = this.put(k, 40, -39, -0.75, [2.95, 0.2, 5]); this.mapAt = [38.8, -37.6]; map.position.set(0, 2.75, 0.01); g.add(map);
    // finger posts, and the arch you come in by
    for (const [x, z, r, text] of [[-10, 24, 0, '←  LODGE'], [12, 30, Math.PI, 'CHAIRLIFT  →'], [-9, 88, 0, 'STREET'], [12, 122, 0, 'POOL  →'], [-22, 124, 0, '←  POOL'], [38, 84, 0, 'HALF-PIPE  →'], [104, 246, Math.PI, 'BACK UP'], [-104, 246, Math.PI, 'BACK UP']]) { const s = board(text, 1.55, 0.5, '#23262c', '#fff', true); s.position.set(0, 1.9, 0.105); s.children[0].position.z = -0.09; this.prop('sign', x, z, r, s); }
    const a = new Kit();
    for (const x of [-4, 4]) a.box([0.5, 4.8, 0.5], WOOD, { at: [x, 2.4, 0], vary: 0.1 }).box([0.9, 0.8, 0.9], STONE, { at: [x, 0.4, 0], vary: 0.14 }).box([0.18, 1.6, 0.18], WOOD, { at: [x * 0.86, 4.1, 0], rot: [0, 0, Math.sign(x) * -0.75] });
    a.box([9.6, 0.42, 0.42], WOOD, { at: [0, 4.75, 0], vary: 0.1 }).box([9.7, 0.26, 0.6], SNOW, { at: [0, 5.08, 0] });
    const arch = this.put(a, 0, 250, 0); this.block(0, 250, 0, 0.45, 0.45, 5, -4); this.block(0, 250, 0, 0.45, 0.45, 5, 4);
    this.arch = arch; this.call('MOUNTAIN RESORT');
  }
  /** What the sign over the way in says, on both sides. */
  call(name) {
    if (this.named?.name === name) return; for (const s of this.named?.signs ?? []) s.removeFromParent();
    this.named = { name, signs: [0, Math.PI].map((r) => { const s = board(name, 5.6, 0.95, '#23262c', '#f4ecd9'); s.rotation.y = r; s.position.set(0, 3.95, r ? -0.14 : 0.14); this.arch.add(s); return s; }) };
  }

  /** Where the run comes in: a finish arch, with netting to either side. */
  finish() {
    const k = new Kit(), z = -69;
    for (const x of [-9, 9]) k.cyl(0.3, 0.3, 5.2, RED, { at: [x, 2.6, z], sides: 10, vary: 0.02 });
    k.box([18.6, 1.3, 0.3], RED, { at: [0, 4.9, z], vary: 0.02 });
    for (let i = 0; i < 23; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) k.box([0.8, 0.4, 0.34], CREAM, { at: [-8.8 + i * 0.8, 4.45 + j * 0.4 - 0.4, z], vary: 0.01 });
    this.round(-9, z, 0.35); this.round(9, z, 0.35);
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const x = s * (10.5 + i * 3.2); k.cyl(0.05, 0.05, 1.5, '#e9c04a', { at: [x, 0.75, z - 1] }); if (i) { k.box([3.2, 0.9, 0.03], '#d9693a', { at: [x - s * 1.6, 0.85, z - 1], skin: 'net' }); this.block(x - s * 1.6, z - 1, 0, 1.65, 0.1, 1.4); } }
    this.here.add(k.build());
    for (const r of [0, Math.PI]) { const s = board('FINISH', 5, 1.05, '#23262c', '#ffffff'); s.rotation.y = r; s.position.set(0, 5, z + (r ? -0.2 : 0.2)); this.here.add(s); }
  }

  /** Rope fence round the edge, with one gate that is shut. */
  edge() {
    const [x0, x1] = LIMITS.x, z1 = LIMITS.z[1] + 0.6, g = 60;
    // Rope between posts, a length at a time: on her board she goes right through it, wherever she likes. The way out by the road stands open.
    const line = (a, b, c, d) => { const n = Math.round(Math.hypot(c - a, d - b) / FENCE), rot = Math.atan2(b - d, c - a); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; this.prop('fence', a + (c - a) * t, b + (d - b) * t, rot); } };
    line(5, z1, x1 + 0.6, z1); line(-5, z1, x0 - 0.6, z1); line(x1 + 0.6, z1, x1 + 0.6, -60); line(x0 - 0.6, z1, x0 - 0.6, g + 4); line(x0 - 0.6, g - 4, x0 - 0.6, -60);
    for (let i = 0; i < SPENT; i++) rnd(); // the dice as they always fell, so that nothing else moves
    // the gate
    const k = new Kit(), y = land(x0, g);
    aside(() => { this.prop('barrier', x0 - 0.6, g, Math.PI / 2);
    for (const z of [g - 4, g + 4]) k.box([0.3, 2.6, 0.3], DARK, { at: [x0 - 0.6, y + 1.3, z] });
    this.group.add(k.build()); });
    aside(() => this.put(garage(), GARAGE.x, GARAGE.z, 0, [GARAGE.w / 2, GARAGE.d / 2, 3.2])); this.garageAt = [DOOR.x, DOOR.z + 0.6];
    aside(() => this.lab());
    const s = board('CLOSED  ·  RESORT BOUNDARY', 4.6, 0.62, '#e9c04a', '#23262c'); s.rotation.y = Math.PI / 2; s.position.set(x0 - 0.5, y + 2.15, g); this.group.add(s);
    this.gate = [x0 + 1, g];
    const lift = [STATION.x, STATION.z - TERRACE.z];
    for (const side of [-1, 1]) this.walls.boxes.push({ x: lift[0] + side * 3.3, z: lift[1] + 2.48, hw: 0.2, hd: 0.2, rot: 0, h: 4, y: 0 }); // the two posts: she can walk between them
    this.walls.boxes.push({ x: lift[0] - 5.2, z: lift[1] + 0.95, hw: 1.15, hd: 1.05, rot: 0, h: 3, y: 0 });
    this.round(lift[0], lift[1], 0.7);
    this.liftSpot = [lift[0] - 1.9, lift[1] - 2.6];
    const l = board('CHAIRLIFT', 4.4, 0.7, '#23262c', '#ffffff'); l.position.set(lift[0], 5.5, lift[1] + 3.1); this.group.add(l);
  }

  /** The machine that smooths the runs, parked for the day. */
  groomer(x, z, rot) {
    const k = new Kit(), Y = '#d9693a';
    for (const s of [-1, 1]) { k.box([0.85, 0.62, 4.2], '#23262c', { at: [s * 1.25, 0.42, 0], vary: 0.05 }); for (let i = 0; i < 13; i++) k.box([0.95, 0.07, 0.12], '#59636d', { at: [s * 1.25, 0.76, -1.95 + i * 0.325], mat: 'metal' }); for (let i = 0; i < 5; i++) k.cyl(0.24, 0.24, 0.9, '#59636d', { at: [s * 1.25, 0.32, -1.6 + i * 0.8], rot: [0, 0, Math.PI / 2] }); }
    k.box([1.9, 0.5, 4], Y, { at: [0, 0.95, 0], vary: 0.03 }).box([2.1, 1.25, 1.7], Y, { at: [0, 1.75, 0.55], vary: 0.03 }).box([1.95, 0.8, 0.06], '#a9d3e6', { at: [0, 1.95, 1.42], mat: 'metal' }).box([2.14, 0.7, 1.2], '#a9d3e6', { at: [0, 1.98, 0.55], mat: 'metal' }).box([2.3, 0.16, 1.95], SNOW, { at: [0, 2.46, 0.55] });
    k.box([4.1, 1.05, 0.14], '#59636d', { at: [0, 0.65, 2.9], rot: [-0.18, 0, 0], mat: 'metal' }).box([0.2, 0.2, 1.2], '#23262c', { at: [0.7, 0.55, 2.3] }).box([0.2, 0.2, 1.2], '#23262c', { at: [-0.7, 0.55, 2.3] }).cyl(0.28, 0.28, 3.9, '#59636d', { at: [0, 0.35, -2.75], rot: [0, 0, Math.PI / 2] }).box([3.9, 0.3, 0.6], '#23262c', { at: [0, 0.72, -2.7] }).box([1.7, 0.12, 1.6], SNOW, { at: [0, 1.26, -1.1] });
    this.put(k, x, z, rot, [2.1, 3.2, 2.6]);
  }

  // ---------------------------------------------------------------- further out
  /** Where people live: up on the sunny steps, and a whole hamlet at the bottom. */
  homes() {
    const house = (w, d, floors, wall, x, z, rot, more) => this.place({ w, d, floors, wall, roof: 0.42, balcony: floors > 1, ground: floors > 1 ? PLASTER : STONE, ...more }, x, z, rot), RUST = '#8a4a2e';
    this.oy = LEVELS[1]; house(9, 8, 2, RUST, 52, 21, -2.2); house(8, 7, 1, SIDING2, 26, 84, 3.0); house(8.5, 7, 2, SIDING, -84, 76, 1.9); house(8, 7, 1, RUST, -80, 14, 0.9);
    this.oy = LEVELS[2]; this.put(flats(), 78, 162, -1.75, [12.4, 5.4, 13]); this.block(78, 162, -1.75, 12, 2.9, 3.4, 0, 4.7); house(8.5, 7, 2, RUST, -42, 141, 1.2); house(9, 8, 2, SIDING2, -46, 178, 2.3); house(8, 7, 1, SIDING, 33, 146, -1.7); house(8.5, 7, 2, SIDING2, 32, 176, -2.2);
    this.oy = LEVELS[3]; house(9, 8, 2, SIDING, -84, 236, 2.6); house(8, 7, 1, RUST, -62, 241, 2.9); house(9.5, 8, 2, SIDING2, -47, 226, 1.9); house(8.5, 7, 2, RUST, 50, 234, -2.4); house(8, 7, 1, SIDING2, 68, 241, -2.9); house(9, 8, 2, SIDING, 86, 230, -2.5);
    for (const [x, w, floors, wall] of [[-78, 9, 2, SIDING2], [-48, 10, 2, RUST], [-20, 9, 1, SIDING], [22, 9, 2, SIDING], [46, 8, 1, SIDING], [74, 10, 2, SIDING2]]) house(w, 6.5, floors, wall, x, 267, Math.PI + (x % 3) * 0.04, { beyond: true }); // beyond the fence
    { const k = new Kit(), y = LEVELS[3]; // an electric taxi: the only thing with wheels allowed in
    const T = '#e9c04a';
    k.box([1.5, 1.15, 3.3], T, { at: [25, y + 1.0, 250.5], vary: 0.02 }).box([1.44, 0.72, 3.0], '#33424f', { at: [25, y + 1.9, 250.5], mat: 'metal' }).box([1.54, 0.12, 3.35], T, { at: [25, y + 2.3, 250.5] }).box([1.5, 0.16, 3.2], SNOW, { at: [25, y + 2.43, 250.5] });
    for (const s of [-1, 1]) for (const t of [-1, 1]) k.cyl(0.32, 0.32, 0.22, '#1c1f24', { at: [25 + s * 0.68, y + 0.32, 250.5 + t * 1.05], rot: [0, 0, Math.PI / 2] }).box([0.09, 0.75, 0.09], T, { at: [25 + s * 0.71, y + 1.9, 250.5 + t * 1.5] });
    this.group.add(k.build()); this.block(25, 250.5, 0, 0.85, 1.75, 2.4);
    }
    this.oy = null;
    this.block(MACHINE.x, MACHINE.z - TERRACE.z, 0.95, 3.6, 3.6, 9); // the feet of the snow machine's tower
  }

  /** Lamps along the ways, each at the height of the snow there. */
  lamps() {
    const k = new Kit(), at = [[-6, -36], [22, -40], [46, -36], [66, -38], [-46, -35], [-9, 10], [8.6, 5.2], [-9, 88], [11, 92], [-9, 108], [11, 110], [-22, 58], [-24, 30], [-60, 62], [-86, 58], [30, 66], [48, 34], [-9, 128], [12, 134], [-5, 149.5], [5.3, 160.5], [-5.3, 172.5], [5.5, 146], [-28, 150], [-56, 148], [-30, 166], [40, 160], [62, 146], [-9, 182], [9, 184], [-9, 214], [10, 216], [-8, 236], [9, 238], [-30, 240], [34, 240], [-66, 226], [68, 224], [-100, 0], [100, -8], [104, 90], [-104, 100], [104, 184], [-104, 184]];
    for (const [x, z] of at) { lamp(k, x, land(x, z), z); this.round(x, z, 0.16); }
    this.group.add(k.build());
  }

  /** Ramps, half-pipe, slalom gates: everything that is there to be ridden. The snow for it is in land.js. */
  park() {
    for (const r of RAMPS) {
      const { group, walls } = rampKit(r); this.group.add(group);
      for (const w of walls) this.walls.boxes.push(w);
      (this.walls.keep ??= []).push({ ...toBox(r), h: 3 });
    }
    const k = new Kit(), P = PIPE; // poles to find the pipe by
    for (const s of [-1, 1]) for (let z = P.z0 + 8; z < P.z1 - 4; z += 7.5) { const x = P.x + s * (P.deck + 0.4), y = land(x, z); k.cyl(0.04, 0.03, 1.9, z % 2 ? '#e9c04a' : '#a63d2f', { at: [x, y + 0.9, z], sides: 6 }); this.round(x, z, 0.06); }
    { const y = land(HILL.x, HILL.z); k.cyl(0.07, 0.045, 7, '#d5d9de', { at: [HILL.x + 3, y + 3.3, HILL.z - 4], sides: 7 }).box([1.7, 1, 0.04], '#a63d2f', { at: [HILL.x + 3.85, y + 6.2, HILL.z - 4] }); this.round(HILL.x + 3, HILL.z - 4, 0.14); }
    this.group.add(k.build());
    // slaloms down the three slopes
    [[-34, -26], [-30, -18], [-35, -10], [-30, -2], [-35, 6], [18, 96], [23, 103], [18, 110], [23, 117], [18, 124], [-24, 192], [-29, 199], [-24, 206], [40, 190], [45, 197], [40, 204], [45, 211]].forEach(([x, z], i) => this.prop(i % 2 ? 'gate' : 'gateBlue', x, z));
  }

  /** Things left about, for people to sit on and for her to go through. */
  scatter() {
    const heap = (kind, x, z, n, r) => { for (let i = 0; i < n; i++) { const a = i * 2.4; this.prop(kind, x + Math.cos(a) * r * Math.sqrt(i / n) * 1.2, z + Math.sin(a) * r * Math.sqrt(i / n) * 1.2, a); } };
    for (const r of RAMPS) for (const s of [-1, 1]) { const [x, z] = Village.from(r.x, r.z, r.rot, s * (r.w / 2 + 1.5), 0.6); this.prop('bale', x, z, r.rot); }
    for (const [x, z, r] of [[-22, 14, 0.5], [40, 8, 2.8], [-10, 72, 0.4], [14, 76, 3], [-70, 122, 0.3], [30, 128, 2.7], [-14, 220, 0.4], [16, 226, 2.7], [-74, 220, 0], [74, 216, 0.3], [90, 44, 3], [-90, 104, 1], [92, 196, 3], [22, 240, 3]]) this.prop('snowman', x, z, r);
    heap('barrel', -30, 90, 5, 1.6); heap('crate', 24, 70, 5, 1.9); heap('crate', -60, 172, 6, 2.1); heap('barrel', 44, 130, 4, 1.4); heap('crate', 60, 226, 5, 1.8); heap('barrel', -23, 225, 5, 1.6); heap('crate', -92, 134, 4, 1.6); heap('gifts', 9, 128, 3, 1.3); heap('barrel', 96, 112, 4, 1.4);
    for (const [x, z, r] of [[-12, 128, 1.2], [14, 128, -1.2], [-11, 232, 1.4], [12, 232, -1.4], [-28, 14, 0.4], [40, 74, -0.4], [-70, 86, 0.2], [62, 180, -1.7], [-86, 172, 1.5], [96, 58, 3.6], [84, 46, 0.6]]) this.prop('bench', x, z, r);
    for (const [x, z, r] of [[-40, 236, 2.4], [-38.6, 237.2, 2.6], [40, 226, -2.4], [38.8, 227.4, -2.6], [96, 51.6, 0.2], [97.4, 51.6, -0.1], [87, 54, 0.3]]) this.prop('chair', x, z, r);
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) this.prop('cone', ROLLERS[0].x + s * 6.2, ROLLERS[0].z0 + 2 + i * 5);
    for (const [x, z] of [[-3, 212.5], [3, 212.5]]) this.prop('cone', x, z);
  }

  /** For every roof a trampoline that throws her onto it, on whichever side there is room to come at it: { x, y, z, roof, aim, way }. */
  springs() {
    this.jumps = []; const free = (x, z, r) => Math.abs(x) < 118 && z > -60 && z < 252 && !this.walls.boxes.some((b) => { const c = Math.cos(b.rot), s = Math.sin(b.rot), dx = x - b.x, dz = z - b.z; return Math.abs(dx * c - dz * s) < b.hw + r && Math.abs(dx * s + dz * c) < b.hd + r; }) && !this.walls.circles.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + r) && !this.props.all.some((p) => Math.hypot(p.x - x, p.z - z) < 0.6 + r)
      && !RAMPS.some((q) => { const [u, v] = along(q, x, z); return u > -6 && u < q.run + 6 && Math.abs(v) < q.w / 2 + r; }) && !BOOSTS.some((b) => Math.hypot(b.x - x, b.z - z) < 3.4 + r) && !this.doors.some((d) => Math.hypot(d.x - x, d.z - z) < 2.4 + r) && !this.jumps.some((t) => Math.hypot(t.x - x, t.z - z) < 9);
    for (const roof of this.roofs) {
      let best = null;
      for (const side of [-1, 1]) for (let far = 5; far <= 12; far += 1) for (const v of [0, -1.6, 1.6, -3, 3]) {
        const [x, z] = off(roof, side * (roof.hw + far), v), way = [(roof.x - x), (roof.z - z)], l = Math.hypot(...way); way[0] /= l; way[1] /= l; if (!free(x, z, TRAMP.r + 0.8)) continue;
        let run = 0; while (run < 16 && free(x - way[0] * (run + 2), z - way[1] * (run + 2), 0.9)) run += 1; if (run < 5) continue;
        const steep = Math.abs(land(x + 1.5, z) - land(x - 1.5, z)) + Math.abs(land(x, z + 1.5) - land(x, z - 1.5)); if (steep > 0.5) continue;
        const inWay = WAYS.some(([w, ...p]) => p.some(([a, b], i) => { if (!i) return false; const [c, d] = p[i - 1], dx = a - c, dz = b - d, t = Math.min(1, Math.max(0, ((x - c) * dx + (z - d) * dz) / (dx * dx + dz * dz))); return Math.hypot(c + dx * t - x, d + dz * t - z) < w / 2 + 1; })), good = run - Math.abs(far - 7) - Math.abs(v) * 0.5 - (inWay ? 30 : 0);
        if (good > -12 && (!best || good > best.good)) best = { x, z, y: land(x, z), roof, aim: { x: roof.x, z: roof.z }, way, good };
      }
      if (best) this.jumps.push(best);
    }
    for (const t of this.jumps) (this.walls.keep ??= []).push({ x: t.x, z: t.z, y: t.y, hw: 1.7, hd: 1.7, rot: 0, h: 1 });
  }

  /** Is this somewhere she might be riding, or people walking? */
  busy(x, z) {
    if (this.cosy.busy(x, z)) return true;
    if (Math.abs(x) < 15 && z < 262 || Math.abs(Math.abs(x) - 112) < 5.5) return true;
    if (Math.hypot(x - HILL.x, z - HILL.z) < HILL.r + 1 || (Math.abs(x - PIPE.x) < PIPE.foot + 1 && z > PIPE.z0 - 10 && z < PIPE.z1 + 8)) return true;
    if (ROLLERS.some((r) => Math.abs(x - r.x) < r.half + 3.5 && z > r.z0 - 8 && z < r.z1 + 8)) return true;
    if (RAMPS.some((r) => { const [u, v] = along(r, x, z); return u > -18 && u < r.run + 30 && Math.abs(v) < r.w / 2 + 3.5; }) || BOOSTS.some((b) => { const [u, v] = along(b, x, z); return u > -8 && u < 16 && Math.abs(v) < 3.6; })) return true;
    if (z < -30 && ((x > -20 && x < 74) || (x < -46 && x > -70) || (x > 78 && z < -50))) return true;
    if (this.doors.some((d) => Math.hypot(d.x - x, d.z - z) < 6) || Math.hypot(x - this.gate[0], z - this.gate[1]) < 6) return true;
    return WAYS.some(([w, ...p]) => p.some(([u, v], i) => { if (!i) return false; const [a, b] = p[i - 1], dx = u - a, dz = v - b, t = Math.min(1, Math.max(0, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); return Math.hypot(a + dx * t - x, b + dz * t - z) < w / 2 + 1.4; }));
  }
  trees() {
    let seed = 31; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647, spots = [], beyond = (x, z) => Math.abs(x) > 122.5 || z > 259;
    const grove = (x, z) => Math.sin(x * 0.085 + 1.3) * Math.cos(z * 0.071 - 0.6) + 0.5 * Math.sin(x * 0.19 - z * 0.15);
    for (let i = 0; i < 6000 && spots.length < 430; i++) {
      const x = (rand() - 0.5) * 286, z = -74 + rand() * 352, wild = beyond(x, z);
      if (wild ? (Math.abs(x) < 9 && z > 250) : grove(x, z) < 0.42 - 0.5 * rand() || this.busy(x, z)) continue;
      if (this.walls.boxes.some((b) => Math.hypot(b.x - x, b.z - z) < Math.max(b.hw, b.hd) + 2.5) || this.walls.circles.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 1.8) || this.props.all.some((c) => Math.hypot(c.x - x, c.z - z) < 2.2) || this.jumps.some((t) => { const [u, v] = [x - t.x, z - t.z], a = -(u * t.way[0] + v * t.way[1]); return Math.hypot(u, v) < 4.5 || (a > 0 && a < 14 && Math.abs(u * t.way[1] - v * t.way[0]) < 2.6); }) || spots.some((s) => Math.hypot(s[0] - x, s[1] - z) < 3)) continue;
      spots.push([x, z, 0.8 + 0.75 * rand()]);
    }
    const o = new THREE.Object3D(); this.forest = new Forest(this.group, spots.length + 4);
    this.forest.set([...spots.map(([x, z, s], i) => { o.position.set(x, (beyond(x, z) ? ground(x, z + TERRACE.z) - TERRACE.y : sheet(x, z)) - 0.05, z); o.rotation.y = i * 2.4; o.scale.setScalar(s); o.updateMatrix(); if (!beyond(x, z)) { this.round(x, z, 0.4 * s); const c = this.walls.circles.at(-1); c.tree = { size: s, walls: [c] }; } else this.outside.push({ x, z: z + TERRACE.z, size: s }); return o.matrix.clone(); }), (() => { const [x, z, y, s] = this.tall; o.position.set(x, y + 0.2, z); o.rotation.y = 1; o.scale.setScalar(s); o.updateMatrix(); return o.matrix.clone(); })()]);
  }

  /** Lily's lab. It smokes, and its roof can be ridden, like any other. */
  lab() {
    const { x, z, rot } = LAB, [X, Z] = this.out(x, z), y = this.oy ?? land(X, Z); this.labhouse = new LabHouse(); this.put(this.labhouse.group, x, z, rot); for (const [hw, hd, h, u, v] of SOLID) this.block(x, z, rot, hw, hd, h, u, v);
    const roof = labRoof(X, y, Z), [a, h, b] = CHIMNEY, [p, q] = off(roof, a, b); this.roofs.push(roof); this.walls.boxes.push({ x: p, z: q, hw: 0.45, hd: 0.45, rot, h: h - roof.wall - 0.2, y: y + roof.wall }); this.chimneys.push(new THREE.Vector3(p, y + h + 0.3, q));
    this.labRot = rot; this.labDoor = this.out(...Village.from(x, z, rot, LAB.door, LAB.d / 2 + 1.9));
  }
  /** From the chimneys, all leaning with the same wind. */
  smoke() { this.fumes = new Fumes(this.chimneys.length * 10); this.group.add(this.fumes.object); }

  /** `her`: where she is, { x, z }, for what gets put up again behind her back. */
  update(dt, near, her = null) {
    this.time += dt; uRoom.value.w = this.time; this.props.update(dt, her); this.strips.update(dt); this.tramps.update(dt); this.christmas.update(dt, this.beat, this.night ?? 0);
    const t = this.time;
    this.fire.intensity = near ? 34 + 9 * Math.sin(t * 11) + 6 * Math.sin(t * 23.7) : 0;
    if (!near) return;
    this.flames.set(t, 1 + 0.1 * Math.sin(t * 7.3) + 0.06 * Math.sin(t * 13.1));
    for (const [i, f] of this.flags.entries()) { const p = f.geometry.attributes.position; for (let j = 0; j < p.count; j++) p.setZ(j, 0.22 * p.getX(j) * Math.sin(t * 3.1 + i - p.getX(j) * 4)); p.needsUpdate = true; f.geometry.computeVertexNormals(); }
    this.labhouse.update(t, this.night ?? 0); this.cosy.update(t, her); this.fumes.begin();
    this.chimneys.forEach((at, i) => { for (let j = 0; j < 10; j++) { const u = (t * 0.075 + (j + i * 0.37) / 10) % 1, own = (i * 0.37 + j * 0.618) % 1; this.fumes.put(at.x - 3.6 * u ** 1.6 + 0.25 * u * Math.sin(t * 0.6 + j), at.y + 0.1 + 6 * u ** 0.85, at.z - 1.6 * u, 0.38 + 2.0 * u, 0.62 * Math.min(1, u * 9) * (1 - u) ** 1.25, u, own, 0.80, 0.77, 0.78); } });
    this.fumes.end();
  }
}

/** The ways people wear in the snow: how wide, and from where to where. */
const WAYS = [
  [8, [0, -60], [0, -34], [1, 6], [4, 36], [4, 50]], [8, [4, 50], [0, 90], [0, 128], [1.6, 150], [-1.6, 170], [0, 186]], [8, [0, 196], [0, 216], [0, 254]],
  [5, [0, -42], [-38, -39], [-56, -39]], [5, [0, -42], [30, -37], [50, -43], [74, -39], [94, -42]], [5, [54, -42], [46, -20], [36, 12], [18, 38], [4, 50]],
  [7, [4, 50], [-12, 34], [-30, 28]], [5, [4, 50], [-14, 66], [-26, 76]], [5, [4, 50], [24, 52], [30, 54]], [4, [-30, 30], [-66, 58], [-92, 62], [-119, 60]], [4, [24, 52], [46, 28], [60, 24]],
  [5, [0, 132], [-34, 128], [-60, 142], [-68, 150]], [4, [0, 132], [28, 136], [40, 150], [60, 158]], [4, [0, 184], [-34, 172], [-60, 170]], [4, [1, 180], [24, 172]],
  [5, [0, 226], [-34, 232], [-58, 230], [-80, 228]], [5, [0, 226], [40, 226], [66, 230], [84, 222]], [4, [0, 240], [25, 246]],
];
/** The ground a ramp stands on, for people to walk round. */
const toBox = (r) => { const [x, z] = Village.from(r.x, r.z, r.rot, 0, r.run / 2); return { x, z, hw: r.w / 2 + 0.3, hd: r.run / 2 + 0.3, rot: r.rot, y: land(r.x, r.z) }; };
function lamp(k, x, y, z) { k.cyl(0.09, 0.06, 4, IRON, { at: [x, y + 2, z], sides: 8 }).cyl(0.2, 0.14, 0.35, IRON, { at: [x, y + 0.17, z], sides: 8 }).box([0.3, 0.38, 0.3], GLOW, { at: [x, y + 4.15, z], mat: 'glow', vary: 0.02 }).add(new THREE.ConeGeometry(0.32, 0.25, 4), IRON, { at: [x, y + 4.45, z], rot: [0, Math.PI / 4, 0] }).add(new THREE.ConeGeometry(0.3, 0.2, 6), SNOW, { at: [x, y + 4.55, z] }); }

/** A painted sign, on both sides. */
export function board(text, w, h, back, ink, arrow = false, reverse = false) {
  const px = 190, s = picture(Math.round(w * px), Math.round(h * px), w, h, (c, W, H) => {
    let n = text.length * 131 + 7; const r = () => (n = (n * 16807) % 2147483647) / 2147483647, dark = parseInt(back.slice(1, 3), 16) < 128;
    c.fillStyle = back; c.fillRect(0, 0, W, H); const rows = Math.max(1, Math.round(h / 0.32)); // planks, painted over
    for (let i = 0; i < W * 0.55; i++) { const y = r() * H, x = r() * W, l = W * (0.05 + 0.3 * r()); c.strokeStyle = r() < 0.5 ? `rgba(0,0,0,${0.05 + 0.13 * r()})` : `rgba(255,240,215,${(dark ? 0.02 : 0.05) + 0.06 * r()})`; c.lineWidth = 0.6 + 1.4 * r(); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + l * 0.3, y + 2 * r() - 1, x + l * 0.6, y + 3 * r() - 1.5, x + l, y); c.stroke(); }
    for (let i = 1; i < rows; i++) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, i * H / rows - 1, W, 2.5); c.fillStyle = 'rgba(255,240,215,.10)'; c.fillRect(0, i * H / rows + 1.5, W, 1.5); }
    const cut = (draw) => { for (const [d, k] of [[-1.6, 'rgba(0,0,0,.55)'], [1.6, 'rgba(255,245,225,.22)'], [0, ink]]) { c.save(); c.translate(d, d); c.strokeStyle = c.fillStyle = k; draw(); c.restore(); } }; // carved in: a shadow above, light below
    c.lineWidth = H * 0.045; if (!arrow) cut(() => c.strokeRect(H * 0.09, H * 0.09, W - H * 0.18, H * 0.82));
    let size = H * 0.56; const font = () => `bold ${size}px "Trebuchet MS", "Gill Sans", sans-serif`;
    c.font = font(); size *= Math.min(1, (W * 0.88) / c.measureText(text).width); c.font = font(); c.textAlign = 'center'; c.textBaseline = 'middle'; cut(() => c.fillText(text, W / 2, H * 0.53));
    for (let i = 0; i < W * H / 700; i++) { c.globalAlpha = 0.25 + 0.5 * r(); c.fillStyle = back; const l = 2 + 9 * r(); c.fillRect(r() * W, r() * H, l, 0.7 + 1.1 * r()); } c.globalAlpha = 1; // worn by the weather
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,.28)'); g.addColorStop(0.2, 'rgba(0,0,0,0)'); g.addColorStop(0.85, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  });
  const turned = text.startsWith('←') ? `${text.slice(1).trim()}  →` : text.endsWith('→') ? `←  ${text.slice(0, -1).trim()}` : text; // from behind, the same way is on the other hand
  if (!reverse) { const b = turned === text ? new THREE.Mesh(s.geometry, s.material) : board(turned, w, h, back, ink, arrow, true); b.rotation.y = Math.PI; b.position.z = -0.004; b.receiveShadow = true; s.add(b); }
  return s;
}
