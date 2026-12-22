import * as THREE from 'three';
import { Kit, picture, rnd } from './bays/Kit.js';
import { settle } from '../resort/skins.js';
import { WING } from './bays/Bay.js';

const WOOD = '#7a5236', DARKWOOD = '#4c3527', STONE = '#6d6a70', PLASTER = '#8a8078', IRON = '#3b4048', BRASS = '#b98a3e', COPPER = '#a8623c', TEAL = '#1f6a6d', ORANGE = '#d9693a', CREAM = '#e9dfc8';
const BACK = -2.3, LEFT = -3.7, RIGHT = 3.7, CEIL = 3.05;
export const BENCH_TOP = 0.82;

/** The basement under the ski resort: stone walls, a boiler, one snowed-in window, and a workbench under a lamp. */
export class LabRoom {
  constructor(scene) {
    this.group = new THREE.Group();
    scene.add(this.group);
    this.time = 0;
    this.shell();
    this.bench();
    this.boiler();
    this.window();
    this.wall();
    this.clutter();
    this.lights(scene);
    this.air = settle(this.group, { x: 0, half: 3.7, back: BACK, top: CEIL });
  }

  shell() {
    const k = new Kit();
    for (let x = 0; x < 10; x++) for (let z = 0; z < 8; z++) { // flagstones
      k.box([0.76, 0.06, 0.7], '#5b565a', { skin: 'stone', whole: true, at: [LEFT + 0.38 + x * 0.78, -0.03 + rnd(-0.006, 0.004), BACK + 0.35 + z * 0.72], vary: 0.09 });
    }
    k.box([8, 0.02, 7], '#35323a', { skin: 'concrete', at: [0, -0.06, 0.6] });
    // stone courses low on the walls, plaster above
    const course = (len, place) => {
      for (let r = 0; r < 5; r++) {
        let s = -len / 2 - rnd(0, 0.2);
        while (s < len / 2) {
          const w = rnd(0.32, 0.62);
          place(s + w / 2, 0.14 + r * 0.27, w - 0.025, 0.25, rnd(0.1, 0.17));
          s += w;
        }
      }
    };
    course(7.6, (s, y, w, h, d) => k.box([w, h, d], STONE, { skin: 'stone', at: [s, y, BACK + 0.02], vary: 0.13 }));
    // the walls to the areas either side stop short of the camera, which goes past in front of them (bays/Bay.js)
    const deep = WING - BACK, mid = (WING + BACK) / 2;
    course(deep, (s, y, w, h, d) => { k.box([d, h, w], STONE, { skin: 'stone', at: [LEFT, y, s + mid], vary: 0.13 }); k.box([d, h, w], STONE, { skin: 'stone', at: [RIGHT, y, s + mid], vary: 0.13 }); });
    k.box([7.6, 2, 0.1], PLASTER, { skin: 'plaster', at: [0, 2.3, BACK - 0.03], vary: 0 });
    for (const s of [-1, 1]) k.box([0.13, 1.75, deep], PLASTER, { skin: 'plaster', at: [s * 3.77, 2.2, mid], vary: 0 }).box([0.16, CEIL, 0.2], WOOD, { at: [s * 3.77, CEIL / 2, WING], vary: 0.1 }).box([0.16, 0.22, 3], WOOD, { at: [s * 3.77, CEIL - 0.06, WING + 1.4], vary: 0.1 }).box([0.15, 0.03, 3], WOOD, { at: [s * 3.775, 0.012, WING + 1.5], vary: 0.1 });
    k.box([7.6, 0.07, 0.2], DARKWOOD, { at: [0, 1.38, BACK + 0.06] });
    // timber frame
    for (const x of [LEFT + 0.12, -1.62, 1.62, RIGHT - 0.12]) k.box([0.17, CEIL, 0.17], WOOD, { at: [x, CEIL / 2, BACK + 0.1], vary: 0.1 });
    for (const [x, d] of [[-1.62, 1], [1.62, -1], [LEFT + 0.12, 1], [RIGHT - 0.12, -1]]) k.box([0.1, 0.62, 0.1], WOOD, { at: [x + d * 0.22, CEIL - 0.35, BACK + 0.1], rot: [0, 0, -d * Math.PI / 4] });
    k.box([7.6, 0.2, 0.2], WOOD, { at: [0, CEIL - 0.06, BACK + 0.1], vary: 0.1 });
    for (let i = 0; i < 7; i++) k.box([0.16, 0.2, 6], DARKWOOD, { at: [LEFT + 0.5 + i * 1.12, CEIL + 0.02, 0.6], vary: 0.1 });
    k.box([7.8, 0.05, 6.4], '#3a2c25', { at: [0, CEIL + 0.14, 0.6] });
    // round rug under the bench
    for (const [r, c, y] of [[1.55, '#7c3b35', 0.004], [1.4, CREAM, 0.007], [1.3, TEAL, 0.01], [0.95, '#7c3b35', 0.013]]) k.cyl(r, r, 0.006, c, { skin: 'cloth', at: [-0.1, y, 0.35], sides: 28, vary: 0.04 });
    this.group.add(k.build());
  }

  bench() {
    const k = new Kit(), z0 = -0.28, y = BENCH_TOP;
    for (let i = 0; i < 5; i++) k.box([2.86, 0.06, 0.196], '#8f6340', { at: [-0.42, y - 0.03, z0 - 0.1 + i * 0.2], vary: 0.1 });
    for (const x of [-1.75, 0.91]) for (const z of [-0.36, 0.48]) k.box([0.1, y - 0.06, 0.1], WOOD, { at: [x, (y - 0.06) / 2, z] });
    k.box([2.7, 0.12, 0.05], WOOD, { at: [-0.42, y - 0.12, 0.5] }).box([2.6, 0.04, 0.7], WOOD, { at: [-0.42, 0.24, 0.05] });
    for (const x of [-1.2, -0.42, 0.36]) k.box([0.62, 0.1, 0.03], '#9a6d48', { at: [x, y - 0.12, 0.53] }).ball(0.018, BRASS, { at: [x, y - 0.12, 0.555], mat: 'metal' });
    // crates on the lower shelf
    for (const [x, w, c] of [[-1.35, 0.5, '#8a6a45'], [-0.75, 0.42, TEAL], [-0.1, 0.55, '#8a6a45'], [0.5, 0.36, ORANGE]]) k.box([w, 0.24, 0.44], c, { at: [x, 0.38, 0.1] }).box([w + 0.02, 0.03, 0.46], DARKWOOD, { at: [x, 0.46, 0.1] });
    // felt mat the parts lie on
    k.box([2.5, 0.008, 0.36], '#2c4a4d', { at: [-0.42, y + 0.004, 0.31], vary: 0.02 });
    for (const s of [-1, 1]) k.box([2.5, 0.01, 0.012], CREAM, { at: [-0.42, y + 0.005, 0.31 + s * 0.168], vary: 0.02 });
    // the board stand: turntable, post and a ball joint
    k.cyl(0.19, 0.17, 0.035, IRON, { at: [-0.2, y + 0.018, -0.1], sides: 20, mat: 'metal' }).cyl(0.13, 0.12, 0.02, BRASS, { at: [-0.2, y + 0.045, -0.1], sides: 20, mat: 'metal' });
    k.cyl(0.034, 0.026, 0.22, IRON, { at: [-0.2, y + 0.155, -0.1], mat: 'metal' }).torus(0.036, 0.009, BRASS, { at: [-0.2, y + 0.22, -0.1], rot: [Math.PI / 2, 0, 0], mat: 'metal' });
    // lamp over the bench
    k.cyl(0.006, 0.006, 0.75, '#1c1c20', { at: [-0.3, CEIL - 0.42, 0.15] }).cyl(0.27, 0.07, 0.2, TEAL, { at: [-0.3, 2.2, 0.15], sides: 18, open: true }).cyl(0.075, 0.05, 0.07, BRASS, { at: [-0.3, 2.33, 0.15], mat: 'metal' });
    k.ball(0.06, '#ffe3ae', { at: [-0.3, 2.16, 0.15], mat: 'glow', vary: 0 });
    // things people leave on benches
    k.cyl(0.036, 0.04, 0.085, ORANGE, { at: [0.72, y + 0.043, -0.22] }).torus(0.026, 0.008, ORANGE, { at: [0.765, y + 0.045, -0.22] }).cyl(0.034, 0.034, 0.004, '#4a2b1d', { at: [0.72, y + 0.08, -0.22] });
    for (const [x, z] of [[0.712, -0.225], [0.73, -0.212]]) k.box([0.016, 0.012, 0.016], '#fff6ea', { at: [x, y + 0.085, z], rot: [0, 0.5, 0] });
    for (const [i, c] of [[0, '#7c3b35'], [1, TEAL], [2, '#c9a24f']]) k.box([0.24, 0.035, 0.17], c, { at: [-1.62, y + 0.02 + i * 0.037, -0.22], rot: [0, 0.2 - i * 0.22, 0] }).box([0.225, 0.026, 0.165], CREAM, { at: [-1.612, y + 0.02 + i * 0.037, -0.215], rot: [0, 0.2 - i * 0.22, 0] });
    k.box([0.028, 0.03, 0.3], IRON, { at: [0.5, y + 0.02, -0.27], rot: [0, 1.1, 0], mat: 'metal' }).torus(0.026, 0.012, IRON, { at: [0.36, y + 0.02, -0.34], rot: [Math.PI / 2, 0, 0], arc: 4.6, mat: 'metal' });
    this.group.add(k.build());
    this.steam = this.puffs(5, 0xffffff, 0.05);
    this.steam.position.set(0.72, y + 0.1, -0.22);
  }

  boiler() {
    const k = new Kit(), x = -2.85, z = BACK + 0.72;
    k.cyl(0.56, 0.56, 0.12, IRON, { at: [x, 0.08, z], sides: 18 }).cyl(0.5, 0.5, 1.35, '#7a4a36', { at: [x, 0.8, z], sides: 18, vary: 0.05 }).ball(0.5, '#7a4a36', { at: [x, 1.46, z], scale: [1, 0.5, 1], detail: 2, vary: 0.05 });
    for (const y of [0.26, 0.86, 1.42]) k.torus(0.505, 0.022, BRASS, { at: [x, y, z], rot: [Math.PI / 2, 0, 0], sides: 24, mat: 'metal' });
    for (let i = 0; i < 18; i++) k.ball(0.014, BRASS, { at: [x + 0.51 * Math.cos(i * 0.349), 0.34, z + 0.51 * Math.sin(i * 0.349)], detail: 0, mat: 'metal' });
    // fire door
    k.box([0.4, 0.34, 0.08], IRON, { at: [x, 0.6, z + 0.49] }).box([0.29, 0.22, 0.02], '#ff9a3d', { at: [x, 0.6, z + 0.53], mat: 'glow', vary: 0 });
    for (let i = 0; i < 6; i++) k.box([0.022, 0.24, 0.025], '#25272c', { at: [x - 0.125 + i * 0.05, 0.6, z + 0.545] });
    k.cyl(0.11, 0.11, 0.04, BRASS, { at: [x + 0.2, 1.12, z + 0.47], rot: [Math.PI / 2, 0, -0.35], sides: 18, mat: 'metal' }).cyl(0.09, 0.09, 0.045, CREAM, { at: [x + 0.2, 1.12, z + 0.473], rot: [Math.PI / 2, 0, -0.35], sides: 18, vary: 0 });
    // pipes across the ceiling
    k.pipe([[x, 1.6, z], [x, 2.72, z], [-1.2, 2.72, z - 0.35], [1.1, 2.72, z - 0.35], [1.1, 2.72, z + 0.4], [RIGHT, 2.72, z + 0.4]], 0.055, COPPER, { mat: 'metal' });
    k.pipe([[x + 0.3, 1.55, z], [x + 0.3, 2.52, z - 0.2], [2.7, 2.52, z - 0.55], [2.7, 1.45, z - 0.55]], 0.032, '#6f7680', { mat: 'metal' });
    k.torus(0.085, 0.014, ORANGE, { at: [x + 0.3, 2.05, z + 0.02], mat: 'metal' }).torus(0.085, 0.014, ORANGE, { at: [2.7, 1.9, z - 0.46], mat: 'metal' });
    this.group.add(k.build());
    this.needle = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.07, 0.004), new THREE.MeshBasicMaterial({ color: 0xb53a26 }));
    this.needle.geometry.translate(0, 0.028, 0);
    this.needle.position.set(x + 0.208, 1.12, z + 0.5);
    this.group.add(this.needle);
  }

  window() {
    const x = -0.75, y = 2.17, w = 1.15, h = 0.62, z = BACK + 0.03;
    const view = picture(512, 280, w, h, (c, W, H) => {
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1a2c52'); g.addColorStop(0.7, '#4a74a8'); g.addColorStop(1, '#8fb4d6');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#f4f1dc'; c.beginPath(); c.arc(400, 55, 20, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 30; i++) c.fillRect(rnd(0, W), rnd(0, 130), 2, 2);
      const peak = (px, py, s, a, b) => { c.fillStyle = a; c.beginPath(); c.moveTo(px - s, H); c.lineTo(px, py); c.lineTo(px + s, H); c.fill(); c.fillStyle = b; c.beginPath(); c.moveTo(px, py); c.lineTo(px + s, H); c.lineTo(px + s * 0.2, H); c.fill(); };
      peak(130, 70, 210, '#c4d8ec', '#8aa9cb'); peak(330, 110, 190, '#b3cbe4', '#7d9dc2');
      c.strokeStyle = '#1b2740'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 95); c.lineTo(W, 175); c.stroke();
      for (const a of [90, 250, 420]) { const b = 95 + a * 80 / W; c.fillStyle = '#1b2740'; c.fillRect(a, b, 2.5, 26); c.fillRect(a - 11, b + 26, 24, 5); c.fillRect(a - 11, b + 16, 3, 12); }
      for (let i = 0; i < 9; i++) { const a = 20 + i * 62 + rnd(-14, 14), s = rnd(50, 95); c.fillStyle = '#16283a'; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(a, H - s - 25 + j * s * 0.25); c.lineTo(a - s * (0.16 + j * 0.07), H - 25 - s * 0.55 + j * s * 0.28); c.lineTo(a + s * (0.16 + j * 0.07), H - 25 - s * 0.55 + j * s * 0.28); c.fill(); } }
    }, { glow: true });
    view.position.set(x, y, z);
    this.group.add(view);
    const k = new Kit();
    k.box([w + 0.18, 0.09, 0.14], WOOD, { at: [x, y + h / 2 + 0.03, z + 0.03] }).box([w + 0.26, 0.07, 0.24], WOOD, { at: [x, y - h / 2 - 0.03, z + 0.07] });
    for (const s of [-1, 0, 1]) k.box([s ? 0.09 : 0.035, h, s ? 0.14 : 0.05], WOOD, { at: [x + s * (w / 2 + 0.03), y, z + 0.03] });
    // snow piled against the glass, and some on the sill
    for (let i = 0; i < 12; i++) k.ball(rnd(0.09, 0.15), '#dfeaf6', { skin: 'snow', at: [x - w / 2 + 0.05 + i * 0.096, y - h / 2 + 0.01 + 0.09 * Math.abs(Math.sin(i * 0.55 + 0.6)), z + 0.02], scale: [1, 0.8, 0.25], vary: 0.03 });
    k.cyl(0.05, 0.04, 0.09, ORANGE, { at: [x + 0.48, y - h / 2 + 0.05, z + 0.13] });
    for (let i = 0; i < 6; i++) k.ball(0.035, '#4d7a45', { at: [x + 0.48 + 0.035 * Math.cos(i), y - h / 2 + 0.13 + 0.03 * (i % 3), z + 0.13 + 0.03 * Math.sin(i)], detail: 0, vary: 0.15 });
    this.group.add(k.build());
    this.flakes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xffffff, size: 0.016 }));
    this.fall = Array.from({ length: 46 }, () => ({ x: rnd(-w / 2, w / 2), y: rnd(-h / 2, h / 2), v: rnd(0.05, 0.12), p: rnd(0, 6) }));
    this.flakes.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(46 * 3), 3));
    this.flakes.position.set(x, y, z + 0.012);
    this.flakes.frustumCulled = false;
    this.size = { w, h };
    this.group.add(this.flakes);
  }

  wall() {
    // chalkboard
    const board = picture(1024, 560, 1.5, 0.82, (c, W, H) => {
      c.fillStyle = '#233c39'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(220,235,225,${rnd(0.008, 0.03)})`; c.beginPath(); c.ellipse(rnd(0, W), rnd(0, H), rnd(60, 190), rnd(16, 50), rnd(-0.6, 0.6), 0, 7); c.fill(); }
      c.strokeStyle = c.fillStyle = 'rgba(238,242,232,.88)'; c.lineWidth = 4; c.lineCap = c.lineJoin = 'round';
      const write = (t, x, y, s = 34, col) => { c.save(); if (col) c.fillStyle = col; c.font = `${s}px "Segoe Print","Bradley Hand","Chalkboard SE","Comic Sans MS",cursive`; c.translate(x, y); c.rotate(-0.02); c.fillText(t, 0, 0); c.restore(); };
      const line = (...p) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
      // the board from the side, balanced on a point
      c.beginPath(); c.moveTo(70, 205); c.quadraticCurveTo(105, 236, 150, 236); c.lineTo(560, 236); c.quadraticCurveTo(605, 236, 640, 205); c.stroke();
      line([355, 242], [325, 292], [385, 292], [355, 242]);
      c.strokeStyle = '#f0a878'; line([520, 90], [520, 200]); line([504, 182], [520, 207], [536, 182]); c.strokeStyle = '#9fd8d6'; line([190, 140], [190, 205]); line([176, 184], [190, 207], [204, 184]);
      write('BALANCE', 60, 70, 44); write('heavy', 545, 130, 32, '#f0a878'); write('light', 105, 175, 30, '#9fd8d6'); write('tips this way!', 590, 330, 30, '#f0a878');
      c.strokeStyle = 'rgba(238,242,232,.88)'; c.beginPath(); c.arc(430, 235, 150, 0.35, 0.9); c.stroke();
      write('spin:', 60, 400, 40); write('weight far out = slow', 170, 400, 34); write('weight in the middle = fast', 170, 455, 34);
      c.lineWidth = 3; c.strokeRect(700, 50, 275, 210); write('lift', 725, 105, 40); write('grows with', 725, 155, 30); write('speed × speed', 725, 205, 34, '#f0a878');
      for (const [x, y, r] of [[770, 350, 34], [860, 420, 44], [940, 340, 26]]) for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; line([x - r * Math.cos(a), y - r * Math.sin(a)], [x + r * Math.cos(a), y + r * Math.sin(a)]); }
    });
    board.position.set(0.72, 1.93, BACK + 0.12);
    this.group.add(board);
    const k = new Kit();
    for (const s of [-1, 1]) k.box([1.6, 0.055, 0.05], WOOD, { at: [0.72, 1.93 + s * 0.435, BACK + 0.12] }).box([0.055, 0.92, 0.05], WOOD, { at: [0.72 + s * 0.775, 1.93, BACK + 0.12] });
    k.box([1.4, 0.02, 0.09], WOOD, { at: [0.72, 1.475, BACK + 0.17] });
    for (const [x, c] of [[0.3, '#ffffff'], [0.4, '#f0a878'], [0.95, '#9fd8d6']]) k.box([0.06, 0.014, 0.014], c, { at: [x, 1.493, BACK + 0.17] });
    // boards and skis leaning in the corner by the boiler
    const deck = (x, z, len, lean, a, b) => { k.box([0.25, len, 0.025], a, { at: [x, len / 2, z], rot: [-lean, 0, 0], vary: 0.03 }).box([0.252, len * 0.3, 0.027], b, { at: [x, len * 0.62, z - Math.sin(lean) * len * 0.12], rot: [-lean, 0, 0], vary: 0.03 }); for (const e of [0, 1]) k.cyl(0.125, 0.125, 0.025, e ? b : a, { at: [x, len / 2 + (e - 0.5) * len * Math.cos(lean), z - (e - 0.5) * len * Math.sin(lean)], rot: [Math.PI / 2 - lean, 0, 0], sides: 14, vary: 0.03 }); };
    deck(-1.98, BACK + 0.36, 1.45, 0.1, ORANGE, CREAM); deck(-1.38, BACK + 0.36, 1.38, 0.1, TEAL, '#c9a24f');
    // peg board of tools
    k.box([1.15, 0.8, 0.03], '#a9835a', { at: [2.55, 1.85, BACK + 0.06], vary: 0.02 });
    for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) k.box([0.012, 0.012, 0.002], '#5d452f', { at: [2.07 + i * 0.12, 1.53 + j * 0.128, BACK + 0.077] });
    for (const [x, len, c] of [[2.12, 0.34, ORANGE], [2.28, 0.3, TEAL], [2.42, 0.24, ORANGE]]) k.box([0.03, len, 0.02], IRON, { at: [x, 1.86, BACK + 0.1], mat: 'metal' }).box([0.045, len * 0.4, 0.035], c, { at: [x, 1.86 - len * 0.35, BACK + 0.1] });
    k.torus(0.1, 0.014, IRON, { at: [2.68, 1.93, BACK + 0.1], mat: 'metal' }).box([0.24, 0.1, 0.02], '#c4c8cc', { at: [2.92, 1.98, BACK + 0.1], mat: 'metal' }).box([0.1, 0.12, 0.035], WOOD, { at: [3.03, 1.94, BACK + 0.1] });
    this.group.add(k.build());
    // string lights
    const wire = new Kit(), colours = ['#ffcf7a', '#ff9a6b', '#8fe0dc', '#ffcf7a', '#ffe9c2'];
    let last = null;
    for (let i = 0; i <= 30; i++) {
      const u = i / 30, s = (u * 3) % 1, p = [LEFT + 0.2 + u * 7, 2.8 - 0.26 * Math.sin(Math.PI * s), BACK + 0.3];
      if (last) wire.pipe([last, p], 0.005, '#22242a');
      wire.ball(0.026, colours[i % 5], { at: [p[0], p[1] - 0.035, p[2]], mat: 'glow', vary: 0 });
      last = p;
    }
    this.group.add(wire.build({ cast: false }));
  }

  clutter() {
    const k = new Kit(), glass = new Kit();
    // shelves behind Lily, full of jars
    for (const y of [0.42, 0.86, 1.28]) k.box([1.3, 0.04, 0.34], WOOD, { at: [2.6, y, BACK + 0.32] });
    for (const x of [1.98, 3.22]) k.box([0.05, 1.3, 0.34], WOOD, { at: [x, 0.65, BACK + 0.32] });
    const liquids = ['#4fc3c7', '#e98a4e', '#cfe6f5', '#b06bb5', '#f0c95a'];
    for (const [row, y] of [[0, 0.44], [1, 0.88], [2, 1.3]]) for (let i = 0; i < 6; i++) {
      const x = 2.1 + i * 0.2 + rnd(-0.02, 0.02), z = BACK + 0.32 + rnd(-0.06, 0.06), h = rnd(0.13, 0.24), r = rnd(0.045, 0.07), c = liquids[(i * 2 + row) % 5];
      if ((i + row * 2) % 5 === 4) { k.box([0.13, h, 0.16], [ORANGE, TEAL, CREAM][row], { at: [x, y + h / 2, z] }); continue; }
      k.cyl(r * 0.88, r * 0.88, h * 0.6, c, { at: [x, y + h * 0.31, z], mat: row === 2 ? 'glow' : 'matte', vary: 0.04 }).cyl(r * 0.8, r * 0.8, 0.025, IRON, { at: [x, y + h + 0.012, z] });
      glass.cyl(r, r, h, '#dff4f6', { at: [x, y + h / 2, z], mat: 'glass', vary: 0 });
    }
    // glassware on the left end of the bench
    const y = BENCH_TOP;
    k.cyl(0.055, 0.02, 0.09, '#4fc3c7', { at: [-1.36, y + 0.047, -0.28], mat: 'glow', vary: 0.05 }).cyl(0.018, 0.018, 0.09, '#e98a4e', { at: [-1.24, y + 0.05, -0.3], mat: 'glow', vary: 0.05 });
    glass.cyl(0.066, 0.02, 0.13, '#dff4f6', { at: [-1.36, y + 0.065, -0.28], mat: 'glass' }).cyl(0.02, 0.022, 0.06, '#dff4f6', { at: [-1.36, y + 0.155, -0.28], mat: 'glass' }).cyl(0.024, 0.024, 0.17, '#dff4f6', { at: [-1.24, y + 0.085, -0.3], mat: 'glass' });
    // boot rack and a crate on the left wall
    k.box([0.4, 0.05, 1.3], WOOD, { at: [LEFT + 0.32, 0.5, -0.33] }).box([0.4, 0.05, 1.3], WOOD, { at: [LEFT + 0.32, 0.95, -0.33] });
    for (const [bz, by, c] of [[-0.73, 0.52, TEAL], [-0.38, 0.52, ORANGE], [-0.03, 0.52, CREAM], [-0.58, 0.97, '#7c3b35'], [-0.18, 0.97, TEAL]]) for (const s of [-1, 1]) k.box([0.26, 0.1, 0.1], c, { at: [LEFT + 0.34, by + 0.05, bz + s * 0.062] }).box([0.12, 0.2, 0.1], c, { at: [LEFT + 0.27, by + 0.17, bz + s * 0.062] });
    // stool, coiled rope, bin of rolled-up plans
    k.cyl(0.17, 0.17, 0.045, '#7c3b35', { at: [-1.95, 0.6, 0.1], sides: 16 });
    for (let i = 0; i < 3; i++) k.pipe([[-1.95 + 0.1 * Math.cos(i * 2.1), 0.58, 0.1 + 0.1 * Math.sin(i * 2.1)], [-1.95 + 0.2 * Math.cos(i * 2.1), 0, 0.1 + 0.2 * Math.sin(i * 2.1)]], 0.016, IRON, { mat: 'metal' });
    k.cyl(0.16, 0.19, 0.4, IRON, { at: [1.72, 0.2, BACK + 0.42], open: true, sides: 14 });
    for (let i = 0; i < 6; i++) k.cyl(0.024, 0.024, 0.75, i % 3 ? CREAM : '#8fb4c9', { at: [1.72 + 0.07 * Math.cos(i), 0.45, BACK + 0.42 + 0.07 * Math.sin(i)], rot: [0.16 * Math.sin(i), 0, -0.16 * Math.cos(i)], sides: 9 });
    this.group.add(k.build(), glass.build({ cast: false, receive: false }));
  }

  /** Soft drifting puffs, for steam. */
  puffs(n, color, size) {
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32);
    this.soft = new THREE.CanvasTexture(c);
    const grp = new THREE.Group();
    for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.soft, color, transparent: true, depthWrite: false, opacity: 0 })); s.scale.setScalar(size); grp.add(s); }
    this.group.add(grp);
    return grp;
  }

  lights(scene) {
    scene.background = new THREE.Color(0x15161c);
    scene.add(new THREE.HemisphereLight(0x9fb6de, 0x6b4a38, 0.95));
    const lamp = new THREE.SpotLight(0xffd9a0, 42, 7, 0.98, 0.65, 1.6);
    lamp.position.set(-0.25, 2.62, 0.55); lamp.target.position.set(-0.25, 0.6, 0.1);
    lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.bias = -0.0004; lamp.shadow.normalBias = 0.012; lamp.shadow.radius = 4;
    lamp.shadow.camera.near = 0.4; lamp.shadow.camera.far = 6;
    const face = new THREE.SpotLight(0xffe2c4, 13, 7, 0.5, 0.8, 1.5); // keeps Lily and the front of the board readable
    face.position.set(0.1, 2.3, 3.2); face.target.position.set(0.75, 1.1, 0);
    this.fire = new THREE.PointLight(0xff7a2e, 5, 4.5, 1.7); this.fire.position.set(-2.75, 0.75, BACK + 1.55);
    const moon = new THREE.PointLight(0x7fb0ff, 3.2, 4.5, 1.6); moon.position.set(-0.75, 2.1, BACK + 0.6);
    const shelf = new THREE.PointLight(0x7fe0dc, 1.6, 2.6, 1.6); shelf.position.set(2.6, 1.55, BACK + 0.75);
    const string = new THREE.PointLight(0xffb870, 4.5, 5, 1.5); string.position.set(1.3, 2.6, BACK + 0.9);
    scene.add(lamp, lamp.target, face, face.target, this.fire, moon, shelf, string);
    // the visible pool of light under the lamp
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 1.05, 1.32, 32, 1, true), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying float h; varying float e; void main(){ h = uv.y; vec4 p = modelViewMatrix * vec4(position,1.); e = abs(dot(normalize(normalMatrix*normal), normalize(-p.xyz))); gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying float h; varying float e; void main(){ gl_FragColor = vec4(vec3(1.,.8,.5) * h * h * e * e * .13, 1.); }',
    }));
    cone.position.set(-0.3, 1.46, 0.15);
    this.group.add(cone);
  }

  update(dt) {
    const t = (this.time += dt);
    this.fire.intensity = 5 + Math.sin(t * 9) * 0.5 + Math.sin(t * 23.7) * 0.4;
    this.needle.rotation.z = 0.5 + 0.12 * Math.sin(t * 1.3) + 0.04 * Math.sin(t * 17);
    const a = this.flakes.geometry.attributes.position, { w, h } = this.size;
    this.fall.forEach((f, i) => { f.y -= f.v * dt; if (f.y < -h / 2) f.y = h / 2; a.setXYZ(i, THREE.MathUtils.clamp(f.x + 0.03 * Math.sin(t + f.p), -w / 2, w / 2), f.y, 0); });
    a.needsUpdate = true;
    this.steam.children.forEach((s, i) => { const u = (t * 0.28 + i / 5) % 1; s.position.set(0.012 * Math.sin(t * 1.4 + i * 2), u * 0.17, 0); s.material.opacity = 0.22 * Math.sin(Math.PI * u); s.scale.setScalar(0.035 + 0.06 * u); });
  }
}
