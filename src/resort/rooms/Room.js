import * as THREE from 'three';
import { Kit, picture, rnd } from '../Kit.js';
import { indoors } from '../skins.js';
import { WOOD, DARK, PLANK, PLASTER, IRON, LIT, CREAM, GOLD, lamp } from './furniture.js';

const _m = new THREE.Matrix4();

/**
 * One room, `w` wide, `d` deep and `h` high, round the origin. You come in by a door in the front wall (+z); the windows
 * beside it look out over the village. Whatever is solid is listed in `walls`, as in the village.
 */
export class Room {
  constructor({ name, w, d, h = 3, door = 0, windows = [], floor = PLANK, wall = PLASTER, low = WOOD, vault = 0, beams = true, make }) {
    Object.assign(this, { name, w, d, h, door, vault });
    this.group = new THREE.Group(); this.k = new Kit(); this.time = 0;
    this.lights = []; this.fires = [];
    const t = 0.5;                                      // the walls reach outward, thick enough to stop anybody
    this.walls = { boxes: [[0, d / 2 + t, w / 2 + 1, t], [0, -d / 2 - t, w / 2 + 1, t], [w / 2 + t, 0, t, d / 2 + 1], [-w / 2 - t, 0, t, d / 2 + 1]].map(([x, z, hw, hd]) => ({ x, z, hw, hd, rot: 0, h: 99 })), circles: [], ceiling: (x) => h + vault * (1 - Math.abs(x) / (w / 2)) };
    this.shell(floor, wall, low, windows, beams);
    make(this);
    this.group.add(this.k.build());
    this.group.traverse((o) => { if (o.material?.isMeshBasicMaterial && o.material.vertexColors && !o.material.userData.skin) o.material.color.setRGB(2.1, 1.7, 1.25); });
    indoors(this.group);
    this.start = [door, d / 2 - 2.6]; this.exit = [door, d / 2 - 0.5];
  }

  /** Put a piece in the room, turned by `rot`; `solid` is half its width, half its depth and its height, or a radius. */
  put(piece, x, z, rot = 0, solid = null, y = 0) {
    const q = new Kit(); piece(q);
    _m.makeRotationY(rot).setPosition(x, y, z);
    for (const mat in q.lists) for (const g of q.lists[mat]) { g.applyMatrix4(_m); (this.k.lists[mat] ??= []).push(g); }
    if (typeof solid === 'number') this.walls.circles.push({ x, z, r: solid }); else if (solid) this.walls.boxes.push({ x, z, hw: solid[0], hd: solid[1], h: solid[2] ?? 1, rot });
    return this;
  }
  lamp(x, y, z, color, light = 0) { lamp(this.k, x, y, z, this.walls.ceiling(x), color); if (light) this.lights.push([x, y - 0.25, z, light]); }
  /** Something flat on a wall: `side` is 0 for the back, -1 left, 1 right. `u` runs along the wall. */
  hang(mesh, side, u, y, out = 0.06) { const { w, d } = this; mesh.position.set(side ? side * (w / 2 - out) : u, y, side ? u : -d / 2 + out); mesh.rotation.y = -side * Math.PI / 2; this.group.add(mesh); return mesh; }
  /** A framed painting of the mountains. */
  art(side, u, y, w = 1.1, h = 0.75, seed = 1) {
    const p = picture(256, 176, w, h, (c, W, H) => {
      let s = seed * 97 + 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, sky = c.createLinearGradient(0, 0, 0, H), hue = [['#e9a66b', '#f4dcb4'], ['#4a74a8', '#c9dcea'], ['#7a5a86', '#f0b48c']][seed % 3];
      sky.addColorStop(0, hue[0]); sky.addColorStop(1, hue[1]); c.fillStyle = sky; c.fillRect(0, 0, W, H);
      for (const [y0, tall, a, b] of [[0.62, 0.42, '#6d7f9c', '#e9eef4'], [0.8, 0.3, '#47597a', '#ffffff']]) { let x = -20; while (x < W) { const wide = 50 + 60 * r(), top = H * (y0 - tall * (0.5 + 0.5 * r())); c.fillStyle = a; c.beginPath(); c.moveTo(x, H); c.lineTo(x + wide / 2, top); c.lineTo(x + wide, H); c.fill(); c.fillStyle = b; c.beginPath(); c.moveTo(x + wide * 0.32, top + (H - top) * 0.36); c.lineTo(x + wide / 2, top); c.lineTo(x + wide * 0.66, top + (H - top) * 0.32); c.lineTo(x + wide * 0.52, top + (H - top) * 0.22); c.fill(); x += wide * 0.6; } }
      c.fillStyle = '#eef2f6'; c.fillRect(0, H * 0.84, W, H); c.fillStyle = '#2f5540'; for (let i = 0; i < 9; i++) { const x = r() * W, t = 14 + 16 * r(); c.beginPath(); c.moveTo(x, H * 0.9 - t); c.lineTo(x + t / 3, H * 0.9); c.lineTo(x - t / 3, H * 0.9); c.fill(); }
    });
    p.material.color.set(0xb0a698); this.hang(p, side, u, y, 0.09); // old varnish
    const at = side ? [side * (this.w / 2 - 0.05), y, u] : [u, y, -this.d / 2 + 0.05], s = side ? [0.05, h + 0.14, w + 0.14] : [w + 0.14, h + 0.14, 0.05];
    this.k.box(s, seed % 2 ? GOLD : DARK, { at });
  }
  /** Flames, and the light they throw. */
  fire(x, y, z, size = 1, light = 9) {
    const flames = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.11 * size, 0.5 * size, 5), new THREE.MeshBasicMaterial({ color: i % 2 ? new THREE.Color(5, 1.5, 0.25) : new THREE.Color(6, 3, 0.7), transparent: true, opacity: 0.85, depthWrite: false })); m.position.set(x + (i - 2) * 0.13 * size, y, z + (i % 2) * 0.07); this.group.add(m); return m; });
    this.fires.push({ flames, y, size, light: this.lights.push([x, y + 0.35, z + 0.75, light, 0xff8a3c]) - 1 });
  }

  shell(floor, wall, low, windows, beams) {
    const { k, w, d, h, vault, door } = this;
    // floorboards, or tiles if `floor` is a pair of colours
    if (Array.isArray(floor)) { const s = 0.6, nx = Math.ceil(w / s), nz = Math.ceil(d / s); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.box([w / nx - 0.012, 0.05, d / nz - 0.012], floor[(i + j) % 2], { at: [-w / 2 + (i + 0.5) * w / nx, -0.025, -d / 2 + (j + 0.5) * d / nz], vary: 0.05, skin: 'tile' }); }
    else { const n = Math.round(w / 0.24); for (let i = 0; i < n; i++) for (let z = -d / 2 - (i % 3) * 0.8; z < d / 2; z += 2.4) { const a = Math.max(z, -d / 2), b = Math.min(z + 2.4, d / 2); if (b > a) k.box([w / n - 0.008, 0.05, b - a - 0.008], floor, { at: [-w / 2 + (i + 0.5) * w / n, -0.025, (a + b) / 2], vary: 0.09 }); } }
    k.box([w + 1, 0.04, d + 1], '#2a211c', { at: [0, -0.08, 0] });
    // three walls: boards to the hip, plaster above, a rail between
    const side = (len, place) => { place(0, h / 2, len, h, 0.1, wall, 0, 0.015, 'plaster'); const n = Math.round(len / 0.3); for (let i = 0; i < n; i++) place(-len / 2 + (i + 0.5) * len / n, 0.5, len / n - 0.012, 1.0, 0.04, low, 0.06, 0.07); place(0, 1.03, len, 0.07, 0.08, DARK, 0.06); place(0, 0.07, len, 0.14, 0.06, DARK, 0.07); };
    side(w, (u, y, a, b, c, col, out, vary = 0.015, skin) => k.box([a, b, c], col, { at: [u, y, -d / 2 - 0.05 + out], vary, skin }));
    for (const s of [-1, 1]) side(d, (u, y, a, b, c, col, out, vary = 0.015, skin) => k.box([c, b, a], col, { at: [s * (w / 2 + 0.05 - out), y, u], vary, skin }));
    // the front wall, round its door and windows
    const f = d / 2 + 0.05, holes = [{ x: door, w: 1.3, y0: 0, y1: 2.35 }, ...windows.map(([x, ww, y0 = 0.95, y1 = 2.35]) => ({ x, w: ww, y0, y1 }))].sort((a, b) => a.x - b.x);
    const wallBit = (x0, x1, y0, y1) => { if (x1 - x0 < 0.01 || y1 - y0 < 0.01) return; k.box([x1 - x0, y1 - y0, 0.1], wall, { at: [(x0 + x1) / 2, (y0 + y1) / 2, f], vary: 0.015, skin: 'plaster' }); if (y0 < 0.9) k.box([x1 - x0, Math.min(y1, 1) - y0, 0.04], low, { at: [(x0 + x1) / 2, (y0 + Math.min(y1, 1)) / 2, f - 0.06], vary: 0.04 }); };
    let x = -w / 2;
    if (!vault) { for (const o of holes) { wallBit(x, o.x - o.w / 2, 0, h); wallBit(o.x - o.w / 2, o.x + o.w / 2, 0, o.y0); wallBit(o.x - o.w / 2, o.x + o.w / 2, o.y1, h); x = o.x + o.w / 2; } wallBit(x, w / 2, 0, h); }
    for (const o of holes.slice()) if (o.y0) {
      const W = o.w, H = o.y1 - o.y0, y = (o.y0 + o.y1) / 2, n = Math.max(2, Math.round(W / 0.8));
      for (let i = 0; i <= n; i++) k.box([i % n ? 0.05 : 0.1, H + 0.1, 0.14], i % n ? CREAM : DARK, { at: [o.x + (i / n - 0.5) * W, y, f] });
      for (const [v, t] of [[-0.5, 0.1], [0.22, 0.05], [0.5, 0.1]]) k.box([W + 0.1, t, 0.14], t > 0.06 ? DARK : CREAM, { at: [o.x, y + v * H, f] }); k.box([W + 0.3, 0.06, 0.3], WOOD, { at: [o.x, o.y0 - 0.02, f - 0.12] });
      k.box([W, H, 0.01], '#cfe0ea', { at: [o.x, y, f + 0.03], mat: 'glass' });
    }
    // the door: planks, a pane, a handle, and a mat in front
    for (const s of [-1, 1]) k.box([0.14, 2.42, 0.18], DARK, { at: [door + s * 0.66, 1.21, f - 0.02] }); k.box([1.46, 0.14, 0.18], DARK, { at: [door, 2.4, f - 0.02] });
    for (let i = 0; i < 5; i++) k.box([0.235, 1.05, 0.07], WOOD, { at: [door + (i - 2) * 0.24, 0.55, f], vary: 0.09 });
    for (const s of [-1, 1]) k.box([0.22, 1.22, 0.07], WOOD, { at: [door + s * 0.49, 1.7, f] }); k.box([1.2, 0.18, 0.07], WOOD, { at: [door, 2.24, f] }).box([0.76, 0.07, 0.05], DARK, { at: [door, 1.62, f] }).box([0.05, 1.1, 0.05], DARK, { at: [door, 1.62, f] }).ball(0.045, GOLD, { at: [door + 0.46, 1.02, f - 0.09], mat: 'metal' });
    k.box([1.2, 0.02, 0.75], '#4d3b30', { at: [door, 0.01, d / 2 - 0.55], vary: 0.04, skin: 'cloth' }).box([1.05, 0.02, 0.6], '#6b5443', { at: [door, 0.014, d / 2 - 0.55], vary: 0.06, skin: 'cloth' });
    // the ceiling
    if (!vault) {
      for (let i = 0, n = Math.round(d / 0.28); i < n; i++) k.box([w, 0.06, d / n - 0.008], '#8a6547', { at: [0, h + 0.03, -d / 2 + (i + 0.5) * d / n], vary: 0.05 }); k.box([w, 0.02, d], DARK, { at: [0, h + 0.07, 0] });
      if (beams) for (let i = 0, n = Math.round(d / 1.5); i < n; i++) k.box([w, 0.2, 0.18], DARK, { at: [0, h - 0.09, -d / 2 + (i + 0.5) * d / n], vary: 0.08 });
      for (const s of [-1, 1]) for (const q of [-1, 1]) k.box([0.18, h, 0.18], DARK, { at: [s * (w / 2 - 0.06), h / 2, q * (d / 2 - 0.06)] });
      return;
    }
    const half = w / 2, a = Math.atan(vault / half), len = Math.hypot(half, vault), slope = (u) => h + vault * (1 - Math.abs(u) / half);
    for (const s of [-1, 1]) for (let i = 0, n = 14; i < n; i++) { const t = (i + 0.5) / n; k.box([len / n - 0.01, 0.06, d], '#8f6847', { at: [s * half * (1 - t), h + vault * t + 0.04, 0], rot: [0, 0, -s * a], vary: 0.06 }); }
    for (let i = 0, n = Math.ceil(vault / 0.3); i < n; i++) { const y = h + (i + 0.5) * vault / n; k.box([w * (1 - i / n), vault / n - 0.01, 0.1], '#96704f', { at: [0, y, -d / 2 - 0.05], vary: 0.06 }); }
    for (let i = 0, n = Math.round(d / 3); i <= n; i++) { // trusses
      const z = -d / 2 + 0.15 + i * (d - 0.3) / n;
      for (const s of [-1, 1]) k.box([len, 0.3, 0.26], WOOD, { at: [s * half / 2, h + vault / 2 - 0.16, z], rot: [0, 0, -s * a], vary: 0.06 }).box([0.3, h, 0.3], WOOD, { at: [s * (half - 0.12), h / 2, z], vary: 0.06 }).box([0.2, 0.2, 1.7], WOOD, { at: [s * (half - 0.75), h - 0.35, z], rot: [0, Math.PI / 2, 0] });
      k.box([w * 0.62, 0.26, 0.24], WOOD, { at: [0, h + vault * 0.38, z] }).box([0.24, vault * 0.55, 0.24], WOOD, { at: [0, h + vault * 0.65, z] });
    }
    // a front made of glass
    const n = Math.round(w / 1.6); for (let i = 0; i <= n; i++) { const u = (i / n - 0.5) * w, at = i === n / 2 ? null : u; if (at !== null && Math.abs(u - door) > 0.7) k.box([0.15, slope(u), 0.2], DARK, { at: [u, slope(u) / 2, f] }); else k.box([0.15, slope(u) - 2.4, 0.2], DARK, { at: [u, (slope(u) + 2.4) / 2, f] }); }
    for (const y of [0.55, 2.4, 4.3]) { const r = y < h ? half : half * (1 - (y - h) / vault); for (const s of [-1, 1]) if (y < 1) k.box([half - 0.7, 0.14, 0.2], DARK, { at: [s * (half + 0.7) / 2, y, f] }).box([half - 0.7, 0.5, 0.16], '#837a72', { at: [s * (half + 0.7) / 2, 0.25, f], vary: 0.06 }); if (y > 1) k.box([2 * r, 0.14, 0.2], DARK, { at: [0, y, f] }); }
    for (const s of [-1, 1]) k.box([len, 0.34, 0.24], DARK, { at: [s * half / 2, h + vault / 2 - 0.1, f], rot: [0, 0, -s * a] });
  }

  update(dt, lights) {
    this.time += dt; const t = this.time;
    for (const f of this.fires) {
      f.flames.forEach((m, i) => { const s = 0.8 + 0.3 * Math.sin(t * (9 + i * 1.7) + i * 2) + 0.12 * Math.sin(t * 27 + i); m.scale.set(1.15 - 0.2 * s, s * (i === 2 ? 1.4 : 0.9), 1.15 - 0.2 * s); m.position.y = f.y + 0.24 * f.size * m.scale.y; m.rotation.y = t * 2 + i; });
      if (lights[f.light]) lights[f.light].intensity = this.lights[f.light][3] * (1 + 0.16 * Math.sin(t * 11) + 0.1 * Math.sin(t * 23.7));
    }
  }
}
