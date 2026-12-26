import * as THREE from 'three';
import { Kit } from './bays/Kit.js';

/**
 * The second lot of parts, made the same way as the first (parts.js, which see). What they do out there is in sim/GearMore.js.
 * What moves on them is built in `extra` and named in MOVES of render/GearView.js.
 */
const IRON = '#454b54', BRASS = '#c4933f', TEAL = '#1f7a7a', ORANGE = '#e0703c', STEEL = '#aeb6bf', CREAM = '#efe6d2', RED = '#c2332c', PINK = '#e78aa6', YELLOW = '#f0c23c', RUBBER = '#2b2e35', GREEN = '#5fa348', M = { mat: 'metal' };

/** One round bar bent through a list of points. */
export const coil = (at, r, n) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(at.map((p) => new THREE.Vector3(...p))), n, r, 8, false);
/** `turns` round and up, from y0 to y1. */
const helix = (turns, r, y0, y1, n = 46) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), a = t * turns * 6.283; return [r * Math.cos(a), y0 + (y1 - y0) * t, r * Math.sin(a)]; });
const plate = (k, w = 0.1, d = 0.1) => k.box([w, 0.016, d], IRON, { soft: 0.004, at: [0, 0.008, 0], ...M });
/** A flat shape with some thickness, standing up and seen from the side (its x runs along the board). */
const blade = (points, thick = 0.01) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(points.map((p) => new THREE.Vector2(...p))), { depth: thick, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 }); g.translate(0, 0, -thick / 2); g.rotateY(-Math.PI / 2); return g; };
const bolts = (k, w, d, y = 0.018) => { for (const x of [-w, w]) for (const z of [-d, d]) k.cyl(0.006, 0.006, 0.008, BRASS, { at: [x, y, z], sides: 6, ...M }); };
/** Something that moves by itself, hung in at a height. */
const part = (group, name, make, y, z = 0, x = 0) => { const k = new Kit(); make(k); const o = k.build(); o.position.set(x, y, z); group.add(o); return { [name]: o }; };

export const MORE = {
  // ---- weight
  anvil: {
    name: 'Anvil', drawer: 'weight', mass: 9, size: [0.12, 0.13, 0.24], fits: ['top'], stack: 0.134, count: 1,
    about: 'Nine kilos of bad idea. Hard to stop, harder to jump with.',
    make(k) { k.box([0.12, 0.028, 0.15], '#3b4048', { soft: 0.006, at: [0, 0.014, 0], ...M }).box([0.06, 0.05, 0.085], '#3b4048', { soft: 0.012, at: [0, 0.052, 0], ...M }).box([0.1, 0.05, 0.15], '#4a5059', { soft: 0.006, at: [0, 0.106, -0.012], ...M }).cyl(0.034, 0.004, 0.11, '#4a5059', { at: [0, 0.108, 0.115], rot: [Math.PI / 2, 0, 0], sides: 20, scale: [1.2, 1, 0.62], ...M }).box([0.085, 0.004, 0.13], STEEL, { soft: 0.001, at: [0, 0.131, -0.014], ...M }); },
  },
  keel: {
    name: 'Lead keel', drawer: 'weight', mass: 5, size: [0.07, 0.06, 0.34], fits: ['under'], count: 1, lie: [0, 0, Math.PI / 2],
    about: 'Weight right at the bottom. Very hard to tip over, a bit slow to jump.',
    make(k) { k.box([0.05, 0.012, 0.2], BRASS, { soft: 0.003, at: [0, 0.006, 0], ...M }).add(new THREE.CapsuleGeometry(0.03, 0.27, 10, 24), '#6b7078', { at: [0, 0.038, 0], rot: [Math.PI / 2, 0, 0], scale: [1.1, 1, 0.8], ...M }); for (const z of [-0.09, 0.09]) k.torus(0.031, 0.005, BRASS, { at: [0, 0.038, z], sides: 24, ...M }); },
  },
  sandbag: {
    name: 'Sandbag', drawer: 'weight', use: 'Drop sand', mass: 3.5, size: [0.17, 0.09, 0.22], fits: ['top'], stack: 0.088, count: 1,
    about: 'E lets the sand out: up you hop, and you come down slower.',
    make(k) { const S = '#c9a272'; k.box([0.16, 0.044, 0.21], S, { skin: 'cloth', soft: 0.02, at: [0, 0.022, 0] }).box([0.15, 0.044, 0.2], '#bb9462', { skin: 'cloth', soft: 0.02, at: [0.004, 0.064, 0.004], rot: [0, 0.12, 0] }); for (const z of [-0.055, 0.055]) k.box([0.166, 0.096, 0.018], '#6b4a34', { soft: 0.005, at: [0, 0.044, z] }).box([0.03, 0.012, 0.024], BRASS, { at: [0, 0.094, z], ...M }); },
  },
  // ---- grip
  spikes: {
    name: 'Ice spikes', drawer: 'grip', mass: 1.1, size: [0.14, 0.055, 0.16], fits: ['under'], count: 2, lie: [Math.PI, 0, 0],
    about: 'Bite into blue ice. On anything softer they only slow you down.',
    make(k) { k.box([0.13, 0.012, 0.15], IRON, { soft: 0.004, at: [0, 0.006, 0], ...M }); for (const x of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || z) k.cyl(0.011, 0.001, 0.042, STEEL, { at: [x * 0.048, 0.032, z * 0.057], sides: 6, ...M }); k.box([0.03, 0.012, 0.03], ORANGE, { at: [0, 0.017, 0], soft: 0.002 }); },
  },
  rudder: {
    name: 'Rudder', drawer: 'grip', mass: 1.2, size: [0.02, 0.15, 0.16], fits: ['under'], only: ['under the tail'], count: 1, lie: [0, 0, Math.PI / 2],
    about: 'Turns much tighter. Goes under the tail.',
    make(k) { k.box([0.05, 0.014, 0.12], IRON, { soft: 0.004, at: [0, 0.007, 0], ...M }).cyl(0.009, 0.009, 0.13, BRASS, { at: [0, 0.07, 0.03], ...M }).add(blade([[-0.085, 0.022], [0.022, 0.022], [0.022, 0.125], [-0.06, 0.145], [-0.095, 0.1]], 0.012), '#9a5a34', { skin: 'wood', vary: 0.05 }); for (const y of [0.045, 0.105]) k.box([0.022, 0.012, 0.09], BRASS, { at: [0, y, 0.0], soft: 0.002, ...M }); },
  },
  chains: {
    name: 'Snow chains', drawer: 'grip', mass: 2.2, size: [0.28, 0.05, 0.16], fits: ['top'], count: 1,
    about: 'Wrapped right round the board. Never slips. Never hurries, either.',
    make(k) { for (const z of [-0.055, 0.055]) for (let i = 0; i < 9; i++) k.torus(0.016, 0.005, i % 2 ? STEEL : '#8d949c', { at: [-0.128 + i * 0.032, 0.012, z], rot: [i % 2 ? Math.PI / 2 : 0.5, 0, Math.PI / 2], sides: 14, scale: [1, 1.25, 1], ...M }); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) k.torus(0.014, 0.0045, STEEL, { at: [-0.085 + i * 0.085, 0.012, -0.028 + j * 0.028], rot: [j % 2 ? 1.57 : 0.4, 0, 0], sides: 14, ...M }); k.box([0.05, 0.034, 0.03], BRASS, { soft: 0.004, at: [0, 0.03, 0.055], ...M }).pipe([[-0.014, 0.044, 0.055], [-0.014, 0.066, 0.055], [0.014, 0.066, 0.055], [0.014, 0.044, 0.055]], 0.004, STEEL, M); },
  },
  anchor: {
    name: 'Anchor', drawer: 'grip', use: 'Anchor', mass: 4, size: [0.2, 0.05, 0.26], fits: ['top'], only: ['tail'], count: 1,
    about: 'Hold E and it bites. You stop. So does your lunch.',
    make(k) { const A = '#59616b'; plate(k, 0.1, 0.09); k.cyl(0.011, 0.011, 0.2, A, { at: [0, 0.034, 0], rot: [Math.PI / 2, 0, 0], ...M }).torus(0.02, 0.006, BRASS, { at: [0, 0.034, 0.118], rot: [Math.PI / 2, 0, 0], sides: 20, ...M }).cyl(0.008, 0.008, 0.12, '#7a5236', { at: [0, 0.034, 0.07], rot: [0, 0, Math.PI / 2] }).torus(0.085, 0.011, A, { at: [0, 0.034, -0.02], rot: [Math.PI / 2, 0, Math.PI], arc: Math.PI, sides: 24, ...M }); for (const s of [-1, 1]) k.cyl(0.02, 0.001, 0.045, A, { at: [s * 0.088, 0.034, 0.0], rot: [Math.PI / 2, 0, 0], sides: 6, ...M }); k.torus(0.03, 0.006, CREAM, { at: [0.05, 0.022, -0.02], rot: [Math.PI / 2, 0, 0], sides: 20 }); },
  },
  // ---- speed
  exhaust: {
    name: 'Twin exhaust', drawer: 'speed', mass: 1.9, size: [0.16, 0.09, 0.26], fits: ['top'], only: ['tail', 'middle'], count: 1,
    about: 'Pushes only while you tuck. Loud the rest of the time.',
    make(k) { plate(k, 0.12, 0.09); for (const s of [-1, 1]) k.cyl(0.024, 0.024, 0.2, STEEL, { at: [s * 0.036, 0.048, 0.01], rot: [Math.PI / 2, 0, 0], sides: 24, ...M }).cyl(0.024, 0.033, 0.045, '#c9ccc4', { at: [s * 0.036, 0.048, -0.11], rot: [-Math.PI / 2, 0, 0], sides: 24, open: true, ...M }).cyl(0.02, 0.02, 0.01, '#1b1a22', { at: [s * 0.036, 0.048, -0.093], rot: [Math.PI / 2, 0, 0], sides: 20 }).pipe([[s * 0.036, 0.048, 0.1], [s * 0.03, 0.04, 0.13], [0, 0.02, 0.13]], 0.014, '#8f6a2b', M); k.box([0.12, 0.02, 0.03], ORANGE, { soft: 0.004, at: [0, 0.076, 0] }); },
  },
  glide: {
    name: 'Glide plate', drawer: 'speed', mass: 0.8, size: [0.18, 0.02, 0.3], fits: ['under'], count: 1, lie: [0, 0, Math.PI / 2],
    about: 'As slippery as it gets. Quicker everywhere, looser everywhere.',
    make(k) { k.box([0.17, 0.01, 0.29], '#e9f3f7', { skin: 'enamel', soft: 0.004, at: [0, 0.009, 0], vary: 0 }).box([0.12, 0.006, 0.2], IRON, { at: [0, 0.003, 0], ...M }); for (const x of [-0.05, 0, 0.05]) k.box([0.012, 0.004, 0.25], '#5cc3dc', { at: [x, 0.0155, 0], soft: 0.001 }); },
  },
  nitro: {
    name: 'Nitro bottle', drawer: 'speed', use: 'Nitro', mass: 1.6, size: [0.09, 0.1, 0.26], fits: ['top'], count: 1,
    about: 'E: one hard shove, all at once. Only a good jump fills it up again.',
    make(k) { for (const z of [-0.055, 0.055]) k.box([0.08, 0.022, 0.018], IRON, { soft: 0.003, at: [0, 0.011, z], ...M }).torus(0.04, 0.005, STEEL, { at: [0, 0.056, z], sides: 24, ...M }); k.add(new THREE.CapsuleGeometry(0.036, 0.13, 10, 28), '#2f6fd0', { at: [0, 0.056, 0], rot: [Math.PI / 2, 0, 0] }).cyl(0.012, 0.012, 0.03, BRASS, { at: [0, 0.056, 0.115], rot: [Math.PI / 2, 0, 0], ...M }).torus(0.016, 0.004, RED, { at: [0, 0.056, 0.128], sides: 18 }).box([0.03, 0.002, 0.075], CREAM, { at: [0, 0.0925, 0], soft: 0.0005 }); k.pipe([[0, 0.056, -0.1], [0, 0.05, -0.125], [0, 0.03, -0.14]], 0.007, BRASS, M); },
  },
  cone: {
    name: 'Nose cone', drawer: 'speed', mass: 0.9, size: [0.24, 0.12, 0.26], fits: ['top'], only: ['nose'], count: 1,
    about: 'Cuts the wind. Does nothing when you are slow, a lot when you are fast.',
    make(k) { plate(k, 0.12, 0.08); const g = new THREE.SphereGeometry(0.12, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2); g.rotateX(Math.PI / 2); k.add(g, '#d8412f', { at: [0, 0.055, 0.02], scale: [1, 0.44, 1.9], skin: 'enamel' }).torus(0.12, 0.007, CREAM, { at: [0, 0.055, 0.02], sides: 44, scale: [1, 0.44, 1] }).cyl(0.012, 0.002, 0.05, STEEL, { at: [0, 0.055, 0.262], rot: [Math.PI / 2, 0, 0], ...M }).box([0.05, 0.006, 0.17], CREAM, { at: [0, 0.103, 0.09], rot: [0.17, 0, 0], soft: 0.002 }); },
  },
  blower: {
    name: 'Leaf blower', drawer: 'speed', use: 'Blow', mass: 2, size: [0.13, 0.15, 0.32], fits: ['top'], only: ['tail', 'middle'], count: 1,
    about: 'Hold E for a gentle push. It never runs out. The neighbours hate it.',
    make(k) { plate(k); k.cyl(0.05, 0.05, 0.075, ORANGE, { at: [0, 0.07, 0.035], rot: [0, 0, Math.PI / 2], sides: 32 }).cyl(0.032, 0.032, 0.08, RUBBER, { at: [0, 0.07, 0.035], rot: [0, 0, Math.PI / 2], sides: 24 }).cyl(0.026, 0.02, 0.2, RUBBER, { at: [0, 0.055, -0.1], rot: [-Math.PI / 2, 0, 0], sides: 24 }).box([0.045, 0.012, 0.02], RUBBER, { at: [0, 0.055, -0.205], soft: 0.004 }).pipe([[0, 0.11, 0.07], [0, 0.15, 0.05], [0, 0.15, -0.02], [0, 0.1, -0.045]], 0.01, RUBBER).box([0.02, 0.012, 0.03], YELLOW, { at: [0, 0.138, 0.02], soft: 0.003 }); },
  },
  // ---- air
  kite: {
    name: 'Kite', drawer: 'air', mass: 0.5, size: [0.28, 0.44, 0.2], fits: ['top'], only: ['tail', 'middle'], count: 1,
    about: 'The faster you leave the ramp, the longer it holds you up.',
    make(k) { plate(k, 0.08, 0.08); k.cyl(0.005, 0.005, 0.1, STEEL, { at: [0, 0.06, 0], ...M }); const F = [['#e9574a', [[0, 0.44], [0.13, 0.28], [0, 0.28]]], ['#f2c14e', [[0, 0.44], [0, 0.28], [-0.13, 0.28]]], ['#2f9a8f', [[0.13, 0.28], [0, 0.08], [0, 0.28]]], ['#3a63b8', [[-0.13, 0.28], [0, 0.28], [0, 0.08]]]]; for (const [c, pts] of F) { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))), { depth: 0.004, bevelEnabled: false }); k.add(g, c, { skin: 'cloth', vary: 0.02 }); } k.cyl(0.004, 0.004, 0.36, '#8a5a3c', { at: [0, 0.26, -0.004] }).cyl(0.004, 0.004, 0.26, '#8a5a3c', { at: [0, 0.28, -0.004], rot: [0, 0, Math.PI / 2] }); },
    extra(group) { return part(group, 'tail', (k) => { k.pipe([[0, 0, 0], [0.02, -0.02, -0.06], [-0.02, -0.03, -0.12], [0.02, -0.03, -0.18]], 0.003, CREAM); for (const [i, c] of ['#e9574a', '#f2c14e', '#2f9a8f'].entries()) for (const s of [-1, 1]) k.cyl(0.012, 0.001, 0.028, c, { at: [s * 0.013 + (i % 2 ? -0.02 : 0.02), -0.022 - i * 0.004, -0.06 - i * 0.055], rot: [0, 0, s * 1.57], sides: 4 }); }, 0.09); },
  },
  plane: {
    name: 'Paper plane', drawer: 'air', mass: 0.2, size: [0.26, 0.09, 0.34], fits: ['top'], count: 1,
    about: 'Swaps falling for flying forward. Further, not higher.',
    make(k) { plate(k, 0.07, 0.08); const W = '#f4f1ea', tri = (pts, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...pts, ...[pts.slice(0, 3), pts.slice(6, 9), pts.slice(3, 6)].flat()].flat(), 3)); g.computeVertexNormals(); g.type = 'Fold'; k.add(g, c, { vary: 0, skin: 'paint' }); }; for (const s of [-1, 1]) { tri([0, 0.08, 0.2, s * 0.13, 0.095, -0.14, s * 0.012, 0.085, -0.14], W); tri([0, 0.08, 0.2, s * 0.012, 0.085, -0.14, 0, 0.018, -0.12], '#d9d4c8'); tri([0, 0.0815, 0.19, s * 0.06, 0.0915, -0.05, s * 0.012, 0.0865, -0.05], '#8fb7e8'); } },
  },
  rotor: {
    name: 'Helicopter', drawer: 'air', use: 'Hover', mass: 2.4, size: [0.36, 0.19, 0.36], fits: ['top'], only: ['tail', 'middle'], count: 1,
    about: 'Hold E in the air and you nearly stop falling. For two seconds.',
    make(k) { plate(k); k.box([0.06, 0.07, 0.08], YELLOW, { soft: 0.014, at: [0, 0.05, 0] }).cyl(0.012, 0.012, 0.1, STEEL, { at: [0, 0.13, 0], ...M }).box([0.062, 0.02, 0.082], RUBBER, { at: [0, 0.05, 0], soft: 0.004 }); },
    extra(group) { return part(group, 'rotor', (k) => { k.ball(0.018, RED, { detail: 3 }); for (const a of [0, 1, 2, 3]) k.box([0.17, 0.005, 0.03], a % 2 ? CREAM : RUBBER, { at: [0.09 * Math.cos(a * 1.571), 0, 0.09 * Math.sin(a * 1.571)], rot: [0.16, -a * 1.571, 0], soft: 0.002 }); }, 0.182); },
  },
  feather: {
    name: 'Tail feathers', drawer: 'air', mass: 0.2, size: [0.22, 0.24, 0.06], fits: ['top'], only: ['tail'], count: 1,
    about: 'Light as nothing. You spin much faster in the air.',
    make(k) { plate(k, 0.07, 0.06); const C = ['#2f9a8f', '#e9574a', '#f2c14e', '#e9574a', '#2f9a8f']; C.forEach((c, i) => { const a = (i - 2) * 0.36, r = 0.13; k.add(new THREE.SphereGeometry(0.06, 24, 14).scale(0.36, 1.7, 0.12), c, { at: [r * Math.sin(a), 0.02 + r * Math.cos(a), -0.01 * Math.abs(i - 2)], rot: [-0.25, 0, -a], skin: 'cloth' }).cyl(0.003, 0.002, 0.2, CREAM, { at: [0.09 * Math.sin(a), 0.02 + 0.09 * Math.cos(a), 0.009], rot: [-0.25, 0, -a] }); }); },
  },
  cloud: {
    name: 'Pocket cloud', drawer: 'air', use: 'Jump again', mass: 0.4, size: [0.2, 0.11, 0.2], fits: ['top', 'under'], count: 1, lie: [0, 0, 0],
    about: 'E in the air: a second jump, off nothing at all. Once each time.',
    make(k) { plate(k, 0.08, 0.08); for (const [x, y, z, r] of [[0, 0.065, 0, 0.056], [0.055, 0.052, 0.01, 0.042], [-0.055, 0.052, -0.008, 0.043], [0.012, 0.052, 0.055, 0.04], [-0.015, 0.05, -0.055, 0.041], [0.03, 0.082, -0.02, 0.034], [-0.03, 0.08, 0.022, 0.034]]) k.ball(r, '#f6fbff', { at: [x, y, z], detail: 4, vary: 0, skin: 'cloth' }); for (const s of [-1, 1]) k.ball(0.007, '#3a4a5c', { at: [s * 0.02, 0.062, 0.093], detail: 2 }).ball(0.008, PINK, { at: [s * 0.036, 0.05, 0.088], detail: 2, scale: [1, 0.6, 0.6] }); },
  },
  // ---- bounce
  pogo: {
    name: 'Pogo stick', drawer: 'bounce', mass: 1.3, size: [0.07, 0.13, 0.07], fits: ['under'], count: 1, lie: [Math.PI, 0, 0],
    about: 'Every landing bounces. Every. Single. One.',
    make(k) { k.box([0.08, 0.014, 0.08], IRON, { soft: 0.004, at: [0, 0.007, 0], ...M }).cyl(0.02, 0.02, 0.05, RED, { at: [0, 0.036, 0], sides: 24 }).add(coil(helix(5, 0.02, 0.055, 0.11), 0.004, 110), STEEL, M).cyl(0.009, 0.009, 0.08, STEEL, { at: [0, 0.08, 0], ...M }).cyl(0.02, 0.026, 0.022, RUBBER, { at: [0, 0.122, 0], sides: 24 }).cyl(0.007, 0.007, 0.1, BRASS, { at: [0, 0.052, 0], rot: [0, 0, Math.PI / 2], ...M }); },
  },
  mattress: {
    name: 'Mattress', drawer: 'bounce', mass: 1.6, size: [0.22, 0.06, 0.34], fits: ['under'], count: 1, lie: [0, 0, 0],
    about: 'Forgives nearly any landing. Drags a little, and never wants to get up.',
    make(k) { k.box([0.21, 0.05, 0.33], '#e8e2f2', { skin: 'cloth', soft: 0.018, at: [0, 0.028, 0] }); for (let i = 0; i < 5; i++) k.box([0.212, 0.052, 0.014], '#8a9cd0', { skin: 'cloth', soft: 0.005, at: [0, 0.028, -0.13 + i * 0.065] }); for (const x of [-0.055, 0, 0.055]) for (let i = 0; i < 4; i++) k.ball(0.006, ORANGE, { at: [x, 0.053, -0.0975 + i * 0.065], detail: 2 }); },
  },
  shocks: {
    name: 'Shock absorber', drawer: 'bounce', mass: 1.2, size: [0.09, 0.09, 0.14], fits: ['under'], count: 2, lie: [Math.PI, 0, 0],
    about: 'Swallows bumps and rough ground. Smooth, even when you are not.',
    make(k) { k.box([0.085, 0.012, 0.13], IRON, { soft: 0.004, at: [0, 0.006, 0], ...M }); for (const z of [-0.036, 0.036]) k.cyl(0.017, 0.017, 0.045, '#2f6fd0', { at: [0, 0.034, z], sides: 24 }).cyl(0.008, 0.008, 0.05, STEEL, { at: [0, 0.062, z], ...M }).add(coil(helix(4, 0.021, 0.016, 0.078).map(([x, y, q]) => [x, y, q + z]), 0.0035, 100), YELLOW, {}); k.box([0.07, 0.012, 0.12], IRON, { soft: 0.004, at: [0, 0.084, 0], ...M }); },
  },
  jelly: {
    name: 'Jelly', drawer: 'bounce', mass: 1.4, size: [0.15, 0.12, 0.15], fits: ['top'], count: 1,
    about: 'Much higher jumps. It wobbles, so you wobble.',
    make(k) { k.cyl(0.082, 0.088, 0.01, CREAM, { at: [0, 0.006, 0], sides: 40 }); },
    extra(group) { // the wobbly half
      const g = new THREE.LatheGeometry([[0, 0], [0.074, 0], [0.076, 0.012], [0.066, 0.045], [0.054, 0.08], [0.036, 0.096], [0, 0.099]].map((p) => new THREE.Vector2(...p)), 56), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), m = 1 + 0.07 * Math.cos(a * 8); p.setX(i, p.getX(i) * m); p.setZ(i, p.getZ(i) * m); } g.computeVertexNormals();
      const slosh = new THREE.Group(); slosh.position.y = 0.012; slosh.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#e0304f', roughness: 0.12, transparent: true, opacity: 0.86 })));
      const k = new Kit(); k.ball(0.017, '#b01030', { at: [0, 0.112, 0], detail: 4 }).pipe([[0, 0.126, 0], [0.006, 0.145, 0], [0.018, 0.152, 0]], 0.002, GREEN); slosh.add(k.build()); group.add(slosh); return { slosh };
    },
  },
  frog: {
    name: 'Frog legs', drawer: 'bounce', mass: 1.1, size: [0.2, 0.09, 0.16], fits: ['under'], count: 1, lie: [Math.PI, 0, 0],
    about: 'Kicks off by itself whenever you jump. You go further, not higher.',
    make(k) { k.box([0.08, 0.012, 0.09], IRON, { soft: 0.004, at: [0, 0.006, 0], ...M }); for (const s of [-1, 1]) { k.pipe([[s * 0.03, 0.018, 0.02], [s * 0.09, 0.04, -0.05], [s * 0.05, 0.07, 0.02]], 0.017, GREEN).ball(0.024, '#6fb955', { at: [s * 0.09, 0.04, -0.05], detail: 3 }); for (const a of [-0.5, 0, 0.5]) k.pipe([[s * 0.05, 0.078, 0.02], [s * 0.05 + 0.05 * Math.sin(a), 0.084, 0.02 + 0.055 * Math.cos(a)]], 0.007, '#6fb955').ball(0.011, YELLOW, { at: [s * 0.05 + 0.052 * Math.sin(a), 0.084, 0.02 + 0.058 * Math.cos(a)], detail: 2 }); } },
  },
  // ---- show: nothing but looks, and the judges like looks
  horn: {
    name: 'Air horn', drawer: 'show', use: 'Honk', mass: 0.6, size: [0.09, 0.14, 0.18], fits: ['top'], count: 1, show: 0.04,
    about: 'E honks. Tricks score 4% more, out of shock.',
    make(k) { plate(k, 0.07, 0.07); k.cyl(0.03, 0.03, 0.085, RED, { at: [0, 0.06, -0.015], sides: 28 }).cyl(0.031, 0.031, 0.02, CREAM, { at: [0, 0.06, -0.015], sides: 28 }).cyl(0.012, 0.012, 0.022, RUBBER, { at: [0, 0.112, -0.015] }).cyl(0.01, 0.012, 0.05, STEEL, { at: [0, 0.122, 0.02], rot: [Math.PI / 2, 0, 0], ...M }).cyl(0.012, 0.04, 0.09, YELLOW, { at: [0, 0.122, 0.085], rot: [Math.PI / 2, 0, 0], sides: 32, open: true }).torus(0.04, 0.004, YELLOW, { at: [0, 0.122, 0.13], sides: 32 }); },
  },
  disco: {
    name: 'Disco ball', drawer: 'show', mass: 1, size: [0.13, 0.2, 0.13], fits: ['top'], count: 1, show: 0.08,
    about: 'Tricks score 8% more. Everything is a dance floor now.',
    make(k) { plate(k, 0.08, 0.08); k.cyl(0.007, 0.007, 0.19, BRASS, { at: [0, 0.1, -0.075], ...M }).pipe([[0, 0.19, -0.075], [0, 0.215, -0.04], [0, 0.215, 0]], 0.006, BRASS, M); },
    extra(group) { return part(group, 'turn', (k) => { k.ball(0.056, '#7f8aa0', { detail: 3, ...M }).cyl(0.004, 0.004, 0.05, BRASS, { at: [0, 0.07, 0], ...M }); const C = ['#f4f8ff', '#9fd8ff', '#ffb3da', '#fff0b0', '#c9ccd6']; let n = 0; for (let j = 1; j < 9; j++) { const v = (j / 9) * Math.PI, r = 0.058 * Math.sin(v), m = Math.max(4, Math.round(r * 6.283 / 0.018)); for (let i = 0; i < m; i++) { const a = (i / m) * 6.283; k.box([0.0145, 0.0145, 0.004], C[(n++ * 7) % 5], { at: [r * Math.sin(a), 0.058 * Math.cos(v), r * Math.cos(a)], rot: [-(Math.PI / 2 - v), a, 0], mat: n % 6 ? 'metal' : 'glow', soft: 0 }); } } }, 0.125); },
  },
  flag: {
    name: 'Pig flag', drawer: 'show', mass: 0.4, size: [0.05, 0.42, 0.24], fits: ['top'], only: ['tail', 'middle'], count: 1, show: 0.04,
    about: 'Tricks score 4% more. You fly the flag, you are the flag.',
    make(k) { plate(k, 0.07, 0.07); k.cyl(0.006, 0.005, 0.44, '#8a5a3c', { at: [0, 0.23, 0], sides: 12 }).ball(0.012, BRASS, { at: [0, 0.455, 0], ...M, detail: 3 }); },
    extra(group) { return part(group, 'flutter', (k) => { k.box([0.004, 0.13, 0.2], PINK, { skin: 'cloth', at: [0, 0, -0.105] }); for (const s of [-1, 1]) { k.cyl(0.026, 0.026, 0.004, '#d2708a', { at: [s * 0.0035, -0.008, -0.105], rot: [0, 0, Math.PI / 2], sides: 24, scale: [0.8, 1, 1.15] }); for (const z of [-1, 1]) k.cyl(0.005, 0.005, 0.005, '#4a2433', { at: [s * 0.005, -0.008, -0.105 + z * 0.011], rot: [0, 0, Math.PI / 2] }).cyl(0.007, 0.007, 0.004, '#2a1a20', { at: [s * 0.0035, 0.03, -0.105 + z * 0.035], rot: [0, 0, Math.PI / 2] }); } }, 0.365); },
  },
  lights: {
    name: 'Fairy lights', drawer: 'show', mass: 0.3, size: [0.24, 0.06, 0.26], fits: ['top'], count: 1, show: 0.05,
    about: 'Tricks score 5% more. Cosy at any speed.',
    make(k) { const at = Array.from({ length: 24 }, (_, i) => { const a = (i / 23) * 12.56; return [0.105 * Math.cos(a), 0.012 + 0.0016 * i, (0.115 - 0.02 * (i > 11)) * Math.sin(a)]; }); k.add(coil(at, 0.0035, 160), '#2f5a3c', {}); at.forEach((p, i) => { if (i % 2) k.ball(0.0115, ['#ffd76b', '#ff6f6f', '#7de0ff', '#9dff8a', '#ff9ae0'][(i >> 1) % 5], { at: [p[0], p[1] + 0.012, p[2]], mat: 'glow', vary: 0 }); }); k.box([0.05, 0.03, 0.04], RUBBER, { at: [0, 0.015, 0], soft: 0.006 }); },
  },
  bubbles: {
    name: 'Bubble machine', drawer: 'show', mass: 0.9, size: [0.12, 0.13, 0.12], fits: ['top'], count: 1, show: 0.05,
    about: 'Tricks score 5% more. Leaves bubbles all the way down.',
    make(k) { k.box([0.11, 0.07, 0.11], '#8a63c9', { soft: 0.014, at: [0, 0.036, 0] }).box([0.08, 0.004, 0.08], '#6fe0e8', { at: [0, 0.072, 0], soft: 0.002 }).cyl(0.012, 0.012, 0.01, YELLOW, { at: [0.035, 0.036, 0.056], rot: [Math.PI / 2, 0, 0] }); for (const s of [-1, 1]) k.box([0.008, 0.07, 0.012], CREAM, { at: [s * 0.046, 0.1, 0] }); },
    extra(group) { return part(group, 'wands', (k) => { k.cyl(0.005, 0.005, 0.09, CREAM, { rot: [0, 0, Math.PI / 2] }); for (const a of [0, 1.571, 3.142, 4.712]) k.torus(0.018, 0.0032, PINK, { at: [0, 0.036 * Math.cos(a), 0.036 * Math.sin(a)], rot: [0, 0, 0], sides: 20 }); }, 0.12); },
  },
  confetti: {
    name: 'Confetti cannon', drawer: 'show', mass: 0.8, size: [0.1, 0.18, 0.14], fits: ['top'], count: 1, show: 0.07,
    about: 'Goes off whenever you land a trick, which scores 7% more.',
    make(k) { plate(k, 0.08, 0.08); k.cyl(0.03, 0.038, 0.13, '#3a63b8', { at: [0, 0.095, 0.012], rot: [0.35, 0, 0], sides: 28 }).torus(0.037, 0.005, YELLOW, { at: [0, 0.156, 0.034], rot: [Math.PI / 2 + 0.35, 0, 0], sides: 28 }).cyl(0.032, 0.032, 0.006, '#1b1a22', { at: [0, 0.153, 0.033], rot: [0.35, 0, 0], sides: 24 }); for (let i = 0; i < 7; i++) k.box([0.014, 0.014, 0.002], ['#ff6f6f', '#ffd76b', '#7de0ff', '#9dff8a', '#ff9ae0'][i % 5], { at: [0.02 * Math.cos(i * 2.2), 0.162 + 0.006 * (i % 3), 0.036 + 0.02 * Math.sin(i * 2.2)], rot: [i, i * 1.7, 0], soft: 0 }); for (let i = 0; i < 6; i++) k.ball(0.006, CREAM, { at: [0.036 * Math.cos(i * 1.05), 0.06 + 0.02 * (i % 3), 0.006 + 0.036 * Math.sin(i * 1.05)], detail: 1 }); },
  },
  duck: {
    name: 'Rubber duck', drawer: 'show', mass: 0.2, size: [0.09, 0.11, 0.13], fits: ['top', 'side'], count: 1, show: 0.04, lie: [0, -0.6, 0],
    about: 'Squeaks when you land. Tricks score 4% more. Everyone trusts a duck.',
    make(k) { k.box([0.05, 0.01, 0.05], IRON, { soft: 0.003, at: [0, 0.005, 0], ...M }).ball(0.046, YELLOW, { at: [0, 0.043, -0.008], scale: [0.95, 0.75, 1.25], detail: 4, vary: 0, skin: 'enamel' }).ball(0.033, YELLOW, { at: [0, 0.09, 0.026], detail: 4, vary: 0, skin: 'enamel' }).cyl(0.016, 0.006, 0.026, ORANGE, { at: [0, 0.084, 0.064], rot: [Math.PI / 2, 0, 0], scale: [1.2, 1, 0.5], sides: 16 }).cyl(0.02, 0.002, 0.035, YELLOW, { at: [0, 0.058, -0.066], rot: [-0.9, 0, 0], sides: 16 }); for (const s of [-1, 1]) k.ball(0.0055, '#1b1a22', { at: [s * 0.018, 0.1, 0.052], detail: 2 }).ball(0.02, '#e5b22e', { at: [s * 0.041, 0.046, -0.014], scale: [0.35, 0.7, 1.3], detail: 3 }); },
  },
  // ---- wacky
  snail: {
    name: 'Snail shell', drawer: 'wacky', mass: 3, size: [0.15, 0.17, 0.2], fits: ['top'], only: ['tail', 'middle'], count: 1,
    about: 'You can hardly fall over. You can hardly hurry, either.',
    make(k) { plate(k); const at = Array.from({ length: 60 }, (_, i) => { const t = i / 59, a = t * 13.5, r = 0.072 * (1 - t) + 0.004; return [0.034 * t, 0.095 + r * Math.sin(a), r * Math.cos(a)]; }); for (let i = 0; i < 46; i++) { const [x, y, z] = at[i], r = 0.036 * (1 - i / 62); for (const s of [-1, 1]) k.ball(r, i % 6 < 3 ? '#b5713c' : '#e2b070', { at: [s * x, y, z], detail: 2, vary: 0.02 }); } k.ball(0.03, '#b9c48a', { at: [0, 0.035, 0.09], scale: [0.9, 0.7, 1.5], detail: 4 }); for (const s of [-1, 1]) k.pipe([[s * 0.01, 0.045, 0.12], [s * 0.022, 0.085, 0.135]], 0.004, '#b9c48a').ball(0.009, '#2a1a20', { at: [s * 0.022, 0.09, 0.136], detail: 2 }); },
  },
  toaster: {
    name: 'Toaster', drawer: 'wacky', mass: 1.8, size: [0.12, 0.13, 0.19], fits: ['top'], count: 1,
    about: 'Pops when the toast is ready, and so do you. You are never ready.',
    make(k) { k.box([0.11, 0.1, 0.18], '#d9dde0', { soft: 0.022, at: [0, 0.062, 0], ...M }).box([0.112, 0.014, 0.182], RUBBER, { at: [0, 0.012, 0], soft: 0.004 }).box([0.016, 0.012, 0.022], RUBBER, { at: [0, 0.075, 0.1], soft: 0.004 }).cyl(0.011, 0.011, 0.01, RED, { at: [0, 0.04, 0.093], rot: [Math.PI / 2, 0, 0] }); for (const s of [-1, 1]) k.box([0.02, 0.004, 0.13], '#1b1a22', { at: [s * 0.023, 0.112, 0], soft: 0.001 }); },
    extra(group) { return part(group, 'toast', (k) => { for (const s of [-1, 1]) k.box([0.014, 0.075, 0.09], '#c98a45', { at: [s * 0.023, 0, 0], soft: 0.006 }).box([0.0155, 0.06, 0.074], '#eac68a', { at: [s * 0.023, 0, 0], soft: 0.004 }); }, 0.1); },
  },
  cannon: {
    name: 'Snow cannon', drawer: 'wacky', use: 'Cannon', mass: 4.5, size: [0.16, 0.15, 0.28], fits: ['top'], only: ['tail', 'middle'], count: 1,
    about: 'E fires out of the back, and you leave by the front. Two shots.',
    make(k) { plate(k, 0.12, 0.12); for (const s of [-1, 1]) k.box([0.016, 0.07, 0.13], '#7a5236', { skin: 'wood', at: [s * 0.055, 0.05, 0.01], soft: 0.004 }).cyl(0.045, 0.045, 0.014, '#7a5236', { at: [s * 0.072, 0.05, 0.01], rot: [0, 0, Math.PI / 2], sides: 28 }).torus(0.045, 0.006, IRON, { at: [s * 0.072, 0.05, 0.01], rot: [0, Math.PI / 2, 0], sides: 28, ...M }).cyl(0.012, 0.012, 0.02, BRASS, { at: [s * 0.078, 0.05, 0.01], rot: [0, 0, Math.PI / 2], ...M }); k.cyl(0.034, 0.045, 0.21, '#3b4048', { at: [0, 0.092, -0.035], rot: [Math.PI / 2 - 0.12, 0, 0], sides: 32, ...M }).torus(0.036, 0.008, '#3b4048', { at: [0, 0.079, -0.138], rot: [-0.12, 0, 0], sides: 32, ...M }).cyl(0.029, 0.029, 0.006, '#f4f8ff', { at: [0, 0.0785, -0.139], rot: [Math.PI / 2 - 0.12, 0, 0], sides: 24 }).ball(0.044, '#3b4048', { at: [0, 0.104, 0.07], detail: 4, ...M }).ball(0.013, BRASS, { at: [0, 0.112, 0.118], detail: 3, ...M }); },
  },
  ufo: {
    name: 'Flying saucer', drawer: 'wacky', mass: 1.5, size: [0.26, 0.12, 0.26], fits: ['top'], count: 1,
    about: 'Moon jumps. Every jump. The snow lets go of you a little, too.',
    make(k) { plate(k, 0.08, 0.08); k.cyl(0.05, 0.12, 0.03, STEEL, { at: [0, 0.035, 0], sides: 44, ...M }).cyl(0.12, 0.045, 0.026, '#c9d2da', { at: [0, 0.063, 0], sides: 44, ...M }).add(new THREE.SphereGeometry(0.046, 32, 12, 0, 6.3, 0, 1.6), '#7dffb0', { at: [0, 0.072, 0], mat: 'glass', vary: 0 }).ball(0.02, GREEN, { at: [0, 0.086, 0], detail: 3 }); for (const s of [-1, 1]) k.ball(0.006, '#101418', { at: [s * 0.008, 0.092, 0.016], detail: 2 }); },
    extra(group) { return part(group, 'turn', (k) => { for (let i = 0; i < 10; i++) k.ball(0.0095, i % 2 ? '#ffd76b' : '#ff6fd0', { at: [0.112 * Math.cos(i * 0.628), 0, 0.112 * Math.sin(i * 0.628)], mat: 'glow', vary: 0 }); }, 0.05); },
  },
  bees: {
    name: 'Beehive', drawer: 'wacky', mass: 1.2, size: [0.14, 0.17, 0.14], fits: ['top'], count: 1,
    about: 'The slower you go, the angrier they get. So you will not go slowly.',
    make(k) { plate(k, 0.09, 0.09); const Y = '#e8b14a'; [[0.05, 0.03], [0.064, 0.056], [0.066, 0.084], [0.058, 0.111], [0.042, 0.136], [0.022, 0.156]].forEach(([r, y], i) => k.torus(r, 0.0165, i % 2 ? Y : '#d99c35', { at: [0, y, 0], rot: [Math.PI / 2, 0, 0], sides: 36, tube: 12 })); k.cyl(0.055, 0.03, 0.12, '#d99c35', { at: [0, 0.09, 0], sides: 28 }).cyl(0.017, 0.017, 0.012, '#2a1a20', { at: [0, 0.062, 0.078], rot: [Math.PI / 2, 0, 0], sides: 20 }); },
    extra(group) { return part(group, 'swarm', (k) => { for (let i = 0; i < 5; i++) { const a = i * 1.257, r = 0.095 + 0.012 * (i % 2), y = 0.02 * Math.sin(i * 2.1), p = [r * Math.cos(a), y, r * Math.sin(a)]; k.ball(0.0095, '#ffcf3a', { at: p, scale: [1, 0.9, 1.4], detail: 2 }).torus(0.0088, 0.0022, '#1b1a22', { at: p, sides: 12 }); for (const s of [-1, 1]) k.ball(0.007, '#ffffff', { at: [p[0] + s * 0.008, y + 0.0095, p[2]], scale: [1.1, 0.25, 0.7], detail: 2 }); } }, 0.11); },
  },
};
