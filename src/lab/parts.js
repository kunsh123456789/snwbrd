import * as THREE from 'three';
import { Kit } from './bays/Kit.js';
import { settle } from '../resort/skins.js';

/**
 * Everything that can go on a board. No part has magic stats: a part is a mass, a size and a place, and the
 * numbers on the test sheet are worked out from those.
 *
 * Models are built around their mounting point, +Y pointing away from the board. On the edges, +X points down.
 *   fits  which sockets take it: top, side (the edges), under
 *   size  bounding box [x, y, z] in metres, for its own inertia
 *   handed it has a front, so on the right edge it is the mirror image (see `hand`)
 *   stack height of a socket on its own top, so other parts can go on it
 *   only  the places it goes, where not every one of its kind will do
 *   drawer which part of the bench it lies in; `use`: it does something when E is pressed (sim/Gear.js)
 * What each of them does on the hill is in sim/Gear.js, and what has to be done to get it in deeds.js.
 * New ones go at the end: a saved board counts them.
 */
export const DRAWERS = [{ id: 'weight', name: 'Weight' }, { id: 'grip', name: 'Grip' }, { id: 'speed', name: 'Speed' }, { id: 'air', name: 'Air' }, { id: 'used', name: 'Used' }, { id: 'wacky', name: 'Wacky' }];
const IRON = '#454b54', BRASS = '#c4933f', TEAL = '#1f7a7a', ORANGE = '#e0703c', STEEL = '#aeb6bf', CREAM = '#efe6d2';

/** One round bar bent through a list of points. */
const coil = (at, r, n) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(at.map((p) => new THREE.Vector3(...p))), n, r, 8, false);

export const PARTS = {
  weight: {
    name: 'Brass weight', drawer: 'weight', mass: 3, size: [0.15, 0.05, 0.15], fits: ['top'], stack: 0.056, count: 3,
    about: 'Just weight. Where you put it is the whole trick.',
    make(k) { k.cyl(0.062, 0.062, 0.012, IRON, { at: [0, 0.006, 0], mat: 'metal' }).cyl(0.075, 0.075, 0.036, BRASS, { at: [0, 0.03, 0], sides: 48, mat: 'metal', vary: 0.04 }).torus(0.0735, 0.0035, BRASS, { at: [0, 0.048, 0], rot: [Math.PI / 2, 0, 0], sides: 48, mat: 'metal' }).torus(0.0735, 0.0035, BRASS, { at: [0, 0.0125, 0], rot: [Math.PI / 2, 0, 0], sides: 48, mat: 'metal' }).cyl(0.05, 0.05, 0.008, '#8f6a2b', { at: [0, 0.05, 0], sides: 40, mat: 'metal' }).cyl(0.02, 0.02, 0.012, IRON, { at: [0, 0.05, 0], sides: 6, mat: 'metal' }); },
  },
  tank: {
    name: 'Water tank', drawer: 'weight', mass: 5, size: [0.17, 0.13, 0.22], fits: ['top'], stack: 0.146, count: 1,
    about: 'Heavy, and the water keeps moving after you stop.',
    make(k) {
      for (const s of [-1, 1]) k.cyl(0.066, 0.066, 0.022, BRASS, { at: [0, 0.076, s * 0.105], rot: [Math.PI / 2, 0, 0], sides: 44, mat: 'metal' }).box([0.13, 0.03, 0.022], IRON, { soft: 0.004, at: [0, 0.015, s * 0.07] }).torus(0.064, 0.006, BRASS, { at: [0, 0.076, s * 0.045], sides: 20, mat: 'metal' });
      k.cyl(0.06, 0.06, 0.2, '#e4fbff', { at: [0, 0.076, 0], rot: [Math.PI / 2, 0, 0], sides: 44, open: true, mat: 'glass', vary: 0 }).cyl(0.028, 0.028, 0.02, BRASS, { at: [0, 0.137, 0], mat: 'metal' });
    },
    extra(group) { // the water itself, which sloshes
      const g = new THREE.CylinderGeometry(0.055, 0.055, 0.19, 40, 1, false, Math.PI / 2, Math.PI);
      g.rotateX(Math.PI / 2); g.rotateZ(0);
      const water = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x3fb4c9, roughness: 0.12, side: THREE.DoubleSide }));
      const top = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.19).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x9be6ee, roughness: 0.15, side: THREE.DoubleSide }));
      const slosh = new THREE.Group();
      slosh.position.y = 0.076;
      slosh.add(water, top);
      group.add(slosh);
      return { slosh };
    },
  },
  fin: {
    name: 'Tail fin', drawer: 'grip', mass: 0.8, size: [0.014, 0.12, 0.17], fits: ['under'], count: 2, lie: [0, 0, Math.PI / 2],
    about: 'Digs in and keeps the board pointing straight.',
    make(k) {
      const s = new THREE.Shape([[-0.075, 0.01], [0.075, 0.01], [0.04, 0.06], [-0.02, 0.105], [-0.07, 0.125], [-0.055, 0.07]].map((p) => new THREE.Vector2(...p)));
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 }); g.translate(0, 0, -0.006); g.rotateY(-Math.PI / 2);
      k.add(g, TEAL, { vary: 0.05 }).box([0.045, 0.014, 0.17], IRON, { soft: 0.004, at: [0, 0.007, 0], mat: 'metal' });
      for (const z of [-0.065, 0.065]) k.cyl(0.007, 0.007, 0.006, BRASS, { at: [0.015, 0.016, z], sides: 6, mat: 'metal' });
    },
  },
  outrigger: {
    name: 'Outrigger', drawer: 'grip', mass: 1.6, size: [0.06, 0.24, 0.42], fits: ['side'], count: 2, lie: [0, 0, -Math.PI / 2],
    about: 'A little side ski. It stops you tipping, but you can\'t lean as far.',
    make(k) {
      k.box([0.03, 0.024, 0.13], IRON, { soft: 0.005, at: [0, 0.012, 0], mat: 'metal' });
      for (const s of [-1, 1]) k.pipe([[0, 0.02, s * 0.045], [-0.03, 0.12, s * 0.03], [0.01, 0.215, s * 0.02]], 0.0085, STEEL, { mat: 'metal' });
      k.cyl(0.016, 0.016, 0.07, ORANGE, { at: [-0.03, 0.12, 0], rot: [Math.PI / 2, 0, 0] });
      k.box([0.012, 0.055, 0.34], ORANGE, { soft: 0.005, at: [0.024, 0.215, 0], vary: 0.04 }).box([0.013, 0.02, 0.34], CREAM, { at: [0.0235, 0.215, 0], vary: 0.03 });
      for (const s of [-1, 1]) k.box([0.012, 0.055, 0.07], ORANGE, { soft: 0.005, at: [0.011, 0.215, s * 0.198], rot: [0, -s * 0.42, 0], vary: 0.04 });
    },
  },
  spoiler: {
    name: 'Spoiler', drawer: 'speed', mass: 1.2, size: [0.34, 0.17, 0.1], fits: ['top'], count: 1,
    about: 'Fast air pushes it down, so you grip harder at speed.',
    make(k) {
      k.box([0.13, 0.014, 0.09], IRON, { soft: 0.004, at: [0, 0.007, 0], mat: 'metal' });
      for (const s of [-1, 1]) k.box([0.012, 0.15, 0.05], STEEL, { soft: 0.004, at: [s * 0.05, 0.08, -0.005], rot: [-0.18, 0, 0], mat: 'metal' }).box([0.012, 0.085, 0.115], CREAM, { soft: 0.005, at: [s * 0.17, 0.155, -0.015], vary: 0.03 });
      k.box([0.335, 0.014, 0.095], TEAL, { soft: 0.006, at: [0, 0.158, -0.018], rot: [0.3, 0, 0], vary: 0.04 }).box([0.335, 0.012, 0.025], ORANGE, { soft: 0.005, at: [0, 0.178, -0.068], rot: [0.7, 0, 0], vary: 0.03 });
    },
  },
  claw: {
    name: 'Drag claw', drawer: 'grip', mass: 1.4, size: [0.1, 0.15, 0.09], fits: ['side', 'under'], count: 1, lie: [0, 0, -Math.PI / 2],
    about: 'Bites the snow on one side, so you pivot around it.',
    make(k) {
      k.box([0.03, 0.02, 0.1], IRON, { soft: 0.005, at: [0, 0.01, 0], mat: 'metal' }).cyl(0.02, 0.02, 0.09, ORANGE, { at: [0, 0.035, 0], rot: [Math.PI / 2, 0, 0] });
      for (const z of [-0.032, 0, 0.032]) k.pipe([[0, 0.035, z], [-0.012, 0.09, z], [0.02, 0.135, z]], 0.009, STEEL, { mat: 'metal' }).cyl(0.01, 0.001, 0.05, STEEL, { at: [0.042, 0.136, z], rot: [0, 0, -Math.PI / 2 - 0.35], sides: 6, mat: 'metal' });
    },
  },
  rocket: {
    name: 'Rocket booster', drawer: 'speed', use: 'Rocket', mass: 3.2, size: [0.12, 0.13, 0.32], fits: ['top'], count: 1,
    about: 'Hold E, or its dial, to fire. Works in the air too. Fills up again while you ride on snow.',
    make(k) {
      for (const z of [-0.07, 0.07]) k.box([0.1, 0.03, 0.022], IRON, { soft: 0.004, at: [0, 0.015, z] }).torus(0.05, 0.006, BRASS, { at: [0, 0.075, z], sides: 24, mat: 'metal' });
      k.cyl(0.048, 0.048, 0.2, ORANGE, { at: [0, 0.075, 0.01], rot: [Math.PI / 2, 0, 0], sides: 40, vary: 0.03 }).cyl(0.048, 0.004, 0.07, CREAM, { at: [0, 0.075, 0.145], rot: [Math.PI / 2, 0, 0], sides: 40 });
      k.cyl(0.044, 0.026, 0.05, IRON, { at: [0, 0.075, -0.112], rot: [Math.PI / 2, 0, 0], sides: 32, open: true, mat: 'metal' });
      for (const a of [0, 1, 2]) { const t = Math.PI / 2 + a * 2.094; k.box([0.05, 0.006, 0.06], CREAM, { soft: 0.002, at: [0.066 * Math.cos(t), 0.075 + 0.066 * Math.sin(t), -0.07], rot: [0, 0, t] }); }
    },
  },
  wing: {
    name: 'Wing', drawer: 'air', mass: 1.1, size: [0.03, 0.42, 0.22], fits: ['side'], count: 2, handed: true, lie: [0, 0, -Math.PI / 2],
    about: 'Carries you further off a jump. With only one you drift to the side.',
    make(k) {
      k.box([0.03, 0.03, 0.15], IRON, { soft: 0.005, at: [0, 0.015, 0], mat: 'metal' });
      const s = new THREE.Shape([[0.09, 0], [0.085, 0.2], [0.02, 0.42], [-0.05, 0.43], [-0.07, 0.2], [-0.1, 0]].map((p) => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }); g.translate(0, 0.02, -0.004); g.rotateY(-Math.PI / 2); g.rotateZ(0.1);
      k.add(g, ORANGE, { vary: 0.03 });
      for (const y of [0.1, 0.2, 0.3]) k.box([0.016, 0.012, 0.165 - y * 0.1], CREAM, { soft: 0.003, at: [-0.1 * y, y + 0.02, 0.01 - y * 0.06], rot: [0, 0, 0.1] });
    },
  },
  spring: {
    name: 'Jump spring', drawer: 'air', mass: 0.9, size: [0.09, 0.075, 0.09], fits: ['under'], count: 2, lie: [Math.PI, 0, 0],
    about: 'Higher jumps. It wobbles a little in hard turns.',
    make(k) {
      const turns = 4.5, at = Array.from({ length: 46 }, (_, i) => { const t = i / 45, a = t * turns * 6.283; return [0.032 * Math.cos(a), 0.014 + 0.046 * t, 0.032 * Math.sin(a)]; });
      k.cyl(0.044, 0.044, 0.012, IRON, { at: [0, 0.006, 0], sides: 32, mat: 'metal' }).add(coil(at, 0.0055, 120), STEEL, { mat: 'metal', vary: 0.02 }).cyl(0.046, 0.04, 0.014, ORANGE, { at: [0, 0.068, 0], sides: 32 });
    },
  },
  chute: {
    name: 'Drag chute', drawer: 'air', use: 'Chute', mass: 1.3, size: [0.15, 0.1, 0.13], fits: ['top'], only: ['tail', 'middle'], count: 1,
    about: 'E opens it and E folds it. Slows you on the snow, and lets you float in the air.',
    make(k) {
      k.box([0.14, 0.02, 0.12], IRON, { soft: 0.005, at: [0, 0.01, 0] }).box([0.135, 0.06, 0.115], TEAL, { skin: 'cloth', soft: 0.02, at: [0, 0.05, 0] }).box([0.14, 0.066, 0.022], ORANGE, { soft: 0.006, at: [0, 0.05, 0] }).torus(0.016, 0.004, BRASS, { at: [0, 0.092, 0], sides: 20, mat: 'metal' });
    },
  },
  fan: {
    name: 'Propeller', drawer: 'speed', mass: 1.8, size: [0.26, 0.28, 0.12], fits: ['top'], count: 1,
    about: 'Keeps pushing where the hill is flat. Holds you back a bit at high speed.',
    make(k) {
      k.box([0.09, 0.018, 0.09], IRON, { soft: 0.004, at: [0, 0.009, 0], mat: 'metal' }).box([0.022, 0.12, 0.05], STEEL, { soft: 0.005, at: [0, 0.07, 0], mat: 'metal' }).cyl(0.026, 0.026, 0.09, ORANGE, { at: [0, 0.145, 0], rot: [Math.PI / 2, 0, 0] });
      k.torus(0.128, 0.006, BRASS, { at: [0, 0.145, -0.055], sides: 44, mat: 'metal' }); for (const a of [0.785, 2.356]) k.box([0.25, 0.006, 0.006], BRASS, { at: [0, 0.145, -0.048], rot: [0, 0, a], mat: 'metal' });
    },
    extra(group) {
      const k = new Kit(); k.cyl(0.016, 0.02, 0.026, BRASS, { rot: [Math.PI / 2, 0, 0], mat: 'metal' }); for (const a of [0, 1, 2]) { const t = a * 2.094; k.box([0.1, 0.034, 0.006], CREAM, { soft: 0.002, at: [0.062 * Math.cos(t), 0.062 * Math.sin(t), 0], rot: [0.45, 0, t] }); }
      const spin = k.build(); spin.position.set(0, 0.145, -0.062); group.add(spin); return { spin };
    },
  },
  gyro: {
    name: 'Gyroscope', drawer: 'weight', mass: 4, size: [0.17, 0.17, 0.17], fits: ['top'], stack: 0.178, count: 1,
    about: 'Hard to knock over. Forgives crooked landings, but you spin slower.',
    make(k) {
      k.cyl(0.055, 0.065, 0.014, IRON, { at: [0, 0.007, 0], sides: 36, mat: 'metal' }).torus(0.076, 0.006, BRASS, { at: [0, 0.092, 0], sides: 44, mat: 'metal' }).torus(0.076, 0.006, BRASS, { at: [0, 0.092, 0], rot: [0, Math.PI / 2, 0], sides: 44, mat: 'metal' }).cyl(0.022, 0.022, 0.008, IRON, { at: [0, 0.172, 0], sides: 24, mat: 'metal' });
    },
    extra(group) {
      const k = new Kit(); k.cyl(0.056, 0.056, 0.02, '#8f6a2b', { sides: 44, mat: 'metal' }).torus(0.056, 0.01, BRASS, { rot: [Math.PI / 2, 0, 0], sides: 44, mat: 'metal' }).cyl(0.006, 0.006, 0.15, STEEL, { mat: 'metal' }); for (const a of [0, 1.571, 3.142, 4.712]) k.cyl(0.009, 0.009, 0.022, ORANGE, { at: [0.034 * Math.cos(a), 0, 0.034 * Math.sin(a)], sides: 12 });
      const wheel = k.build(); wheel.position.y = 0.092; wheel.rotation.z = 0.3; group.add(wheel); return { wheel };
    },
  },
  magnet: {
    name: 'Rail magnet', drawer: 'grip', mass: 2.2, size: [0.12, 0.08, 0.1], fits: ['under'], count: 1, lie: [Math.PI / 2, 0, 0],
    about: 'Pulls you onto metal rails from further away.',
    make(k) {
      k.box([0.07, 0.014, 0.08], IRON, { soft: 0.004, at: [0, 0.007, 0], mat: 'metal' }).torus(0.036, 0.013, '#b8392f', { at: [0, 0.048, 0], rot: [Math.PI, 0, 0], arc: Math.PI, sides: 24, tube: 10 });
      const s = [-1, 1]; for (const x of s) k.cyl(0.013, 0.013, 0.02, '#b8392f', { at: [x * 0.036, 0.057, 0] }).cyl(0.0135, 0.0135, 0.014, STEEL, { at: [x * 0.036, 0.071, 0], mat: 'metal' });
    },
  },
  runner: {
    name: 'Ice runner', drawer: 'grip', mass: 0.9, size: [0.02, 0.07, 0.3], fits: ['under'], count: 2, lie: [0, 0, Math.PI / 2],
    about: 'A skate blade. Holds on blue ice, but sinks into powder.',
    make(k) {
      k.box([0.05, 0.012, 0.16], IRON, { soft: 0.004, at: [0, 0.006, 0], mat: 'metal' }); for (const z of [-0.055, 0.055]) k.cyl(0.01, 0.014, 0.03, ORANGE, { at: [0, 0.026, z] });
      const s = new THREE.Shape(); s.moveTo(-0.14, 0.034); s.lineTo(0.12, 0.034); s.quadraticCurveTo(0.165, 0.034, 0.165, 0.012); s.quadraticCurveTo(0.15, 0.07, 0.1, 0.07); s.lineTo(-0.13, 0.07); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.005, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 1 }); g.translate(0, 0, -0.0025); g.rotateY(-Math.PI / 2); k.add(g, STEEL, { mat: 'metal', vary: 0.02 });
    },
  },
  plough: {
    name: 'Snow plough', drawer: 'speed', mass: 3.4, size: [0.36, 0.14, 0.14], fits: ['top'], only: ['nose'], count: 1,
    about: 'Straight through snowmen, snowballs and benches without slowing down. Goes on the nose.',
    make(k) {
      k.box([0.12, 0.016, 0.1], IRON, { soft: 0.004, at: [0, 0.008, 0], mat: 'metal' });
      for (const s of [-1, 1]) {
        k.pipe([[s * 0.03, 0.018, 0], [s * 0.05, 0.05, 0.07], [s * 0.06, 0.05, 0.13]], 0.008, STEEL, { mat: 'metal' });
        const g = new THREE.CylinderGeometry(0.11, 0.11, 0.2, 18, 1, true, 0.5, 1.7); g.rotateZ(Math.PI / 2);
        k.add(g, '#e0a02c', { at: [s * 0.088, 0.055, 0.235], rot: [0, s * 0.5, 0], vary: 0.03 }).box([0.2, 0.016, 0.02], IRON, { soft: 0.003, at: [s * 0.088, -0.032, 0.165], rot: [0, s * 0.5, 0] });
      }
    },
  },
  balloon: {
    name: 'Pig balloon', drawer: 'air', mass: 0.3, size: [0.1, 0.08, 0.1], fits: ['top'], count: 1,
    about: 'Takes some of the weight off. Longer jumps, less grip.',
    make(k) { k.cyl(0.04, 0.046, 0.014, IRON, { at: [0, 0.007, 0], sides: 32, mat: 'metal' }).cyl(0.02, 0.02, 0.05, '#d98ba0', { at: [0, 0.038, 0], sides: 24 }).cyl(0.027, 0.027, 0.008, BRASS, { at: [0, 0.064, 0], sides: 24, mat: 'metal' }).torus(0.01, 0.003, BRASS, { at: [0, 0.076, 0], sides: 16, mat: 'metal' }); },
  },
  heater: {
    name: 'Hot plate', drawer: 'grip', mass: 2.4, size: [0.16, 0.05, 0.2], fits: ['under'], count: 1, lie: [0, 0, Math.PI / 2],
    about: 'Melts its way through deep and sticky snow. Makes ice even slicker.',
    make(k) {
      k.box([0.15, 0.022, 0.19], IRON, { soft: 0.006, at: [0, 0.011, 0], mat: 'metal' }); const at = [[-0.055, 0.03, -0.075]]; for (let i = 0; i < 5; i++) { const z = -0.07 + i * 0.035, s = i % 2 ? -1 : 1; at.push([s * 0.05, 0.03, z], [s * 0.05, 0.03, z + 0.03]); }
      k.add(coil(at, 0.0065, 90), '#ff6a2a', { mat: 'glow', vary: 0 }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl(0.007, 0.007, 0.012, BRASS, { at: [x * 0.066, 0.026, z * 0.086], sides: 6, mat: 'metal' });
    },
  },
  flywheel: {
    name: 'Flywheel', drawer: 'speed', use: 'Flywheel', mass: 4.2, size: [0.1, 0.2, 0.2], fits: ['top'], count: 1,
    about: 'Braking and skidding wind it up. E gives the speed back.',
    make(k) {
      k.box([0.11, 0.018, 0.12], IRON, { soft: 0.004, at: [0, 0.009, 0], mat: 'metal' }); for (const s of [-1, 1]) k.box([0.012, 0.11, 0.045], STEEL, { soft: 0.004, at: [s * 0.045, 0.065, 0], mat: 'metal' }).cyl(0.017, 0.017, 0.014, ORANGE, { at: [s * 0.054, 0.108, 0], rot: [0, 0, Math.PI / 2] });
    },
    extra(group) {
      const k = new Kit(); k.torus(0.076, 0.015, BRASS, { rot: [0, Math.PI / 2, 0], sides: 48, tube: 12, mat: 'metal' }).cyl(0.02, 0.02, 0.05, IRON, { rot: [0, 0, Math.PI / 2], mat: 'metal' }); for (let i = 0; i < 3; i++) k.box([0.014, 0.145, 0.016], '#8f6a2b', { soft: 0.004, rot: [(i * Math.PI) / 3, 0, 0], mat: 'metal' });
      const wheel = k.build(); wheel.position.y = 0.108; group.add(wheel); return { wheel };
    },
  },
  bell: {
    name: 'Cow bell', drawer: 'weight', mass: 0.7, size: [0.1, 0.11, 0.07], fits: ['top', 'side', 'under'], count: 1,
    about: 'Rings when you land. That\'s all it does.',
    make(k) {
      k.box([0.12, 0.01, 0.04], IRON, { soft: 0.003, at: [0, 0.005, 0], mat: 'metal' }).pipe([[-0.052, 0.008, 0], [-0.052, 0.106, 0], [0.052, 0.106, 0], [0.052, 0.008, 0]], 0.0055, IRON, { mat: 'metal' });
      k.cyl(0.042, 0.022, 0.066, BRASS, { at: [0, 0.062, 0], sides: 36, mat: 'metal', scale: [1, 1, 0.76] }).torus(0.041, 0.004, '#8f6a2b', { at: [0, 0.03, 0], rot: [Math.PI / 2, 0, 0], sides: 36, mat: 'metal', scale: [1, 0.76, 1] }).ball(0.01, IRON, { at: [0, 0.024, 0], mat: 'metal' });
    },
  },
  // ---- from the dealer behind the stalls: each does it better than a good one, until it does not
  party: {
    name: 'Party rocket', drawer: 'used', use: 'Party rocket', mass: 1.4, size: [0.1, 0.13, 0.4], fits: ['top'], count: 1,
    about: 'E lights it: one huge kick. Now and then it goes off backwards.',
    make(k) {
      k.box([0.08, 0.016, 0.2], '#b98a5a', { soft: 0.004, at: [0, 0.008, 0] }); for (const z of [-0.055, 0.055]) k.torus(0.046, 0.007, '#c9ccc4', { at: [0, 0.066, z], sides: 20, vary: 0.05 });
      for (let i = 0; i < 6; i++) k.cyl(0.043, 0.043, 0.0335, i % 2 ? CREAM : '#c2304a', { at: [0, 0.066, -0.083 + i * 0.033], rot: [Math.PI / 2, 0, 0], sides: 24, vary: 0.02 }); k.cyl(0.056, 0.004, 0.075, '#3a63b8', { at: [0, 0.066, 0.152], rot: [Math.PI / 2, 0, 0], sides: 24 });
      k.cyl(0.006, 0.006, 0.26, '#b98a5a', { at: [0.05, 0.03, -0.09], rot: [Math.PI / 2, 0, 0] }).pipe([[0, 0.066, -0.1], [-0.012, 0.075, -0.125], [0.006, 0.09, -0.145]], 0.0035, '#e9dfc8'); for (let i = 0; i < 5; i++) k.ball(0.007, '#ffd76b', { at: [0.043 * Math.cos(i * 1.3), 0.066 + 0.043 * Math.sin(i * 1.3), -0.07 + i * 0.034] });
    },
  },
  whoopee: {
    name: 'Whoopee cushion', drawer: 'used', mass: 0.4, size: [0.17, 0.07, 0.22], fits: ['top'], count: 1,
    about: 'A soft landing and a rude noise. Now and then it throws you back up.',
    make(k) {
      k.ball(0.082, '#d8566f', { at: [0, 0.036, -0.015], scale: [1, 0.42, 1], detail: 4, vary: 0.02 }).torus(0.081, 0.005, '#b23f58', { at: [0, 0.036, -0.015], rot: [Math.PI / 2, 0, 0], sides: 40 });
      k.box([0.036, 0.012, 0.07], '#d8566f', { soft: 0.005, at: [0, 0.036, 0.09] }).box([0.046, 0.016, 0.016], '#b23f58', { soft: 0.005, at: [0, 0.036, 0.122] }).box([0.05, 0.004, 0.045], '#c9ccc4', { soft: 0.0015, at: [-0.022, 0.0685, -0.03], rot: [0.05, 0.5, 0.06] });
    },
  },
  rusty: {
    name: 'Rusty spring', drawer: 'used', mass: 1.3, size: [0.1, 0.08, 0.1], fits: ['under'], count: 1, lie: [Math.PI, 0, 0],
    about: 'Jumps far higher than a good one. Now and then it jams.',
    make(k) {
      const turns = 3.5, at = Array.from({ length: 40 }, (_, i) => { const t = i / 39, a = t * turns * 6.283; return [0.034 * Math.cos(a) + 0.006 * t, 0.014 + 0.05 * t, 0.034 * Math.sin(a)]; }), RUST = '#8f4a26';
      k.cyl(0.046, 0.046, 0.012, '#5c3a2a', { at: [0, 0.006, 0], sides: 18, vary: 0.12 }).add(coil(at, 0.0075, 100), RUST, { vary: 0.16 }).cyl(0.048, 0.044, 0.012, '#5c3a2a', { at: [0.006, 0.071, 0], rot: [0.1, 0, -0.08], sides: 18, vary: 0.12 }).box([0.052, 0.018, 0.004], '#c9ccc4', { soft: 0.001, at: [0, 0.042, 0.043], rot: [0, 0, 0.3] });
    },
  },
  trolley: {
    name: 'Trolley wheel', drawer: 'used', mass: 0.9, size: [0.06, 0.1, 0.09], fits: ['under'], count: 1, lie: [Math.PI, 0, 0],
    about: 'Rolls faster than snow slides. Always wants to go somewhere else.',
    make(k) {
      k.box([0.055, 0.008, 0.06], STEEL, { soft: 0.002, at: [0, 0.004, 0], mat: 'metal' }).cyl(0.012, 0.012, 0.022, STEEL, { at: [0, 0.018, 0], mat: 'metal' }); for (const s of [-1, 1]) k.box([0.004, 0.046, 0.034], STEEL, { soft: 0.001, at: [s * 0.018, 0.046, 0.006], mat: 'metal' });
      k.cyl(0.036, 0.036, 0.024, '#3b3f46', { at: [0, 0.062, 0.01], rot: [0, 0, Math.PI / 2], sides: 26, vary: 0.05 }).cyl(0.018, 0.018, 0.027, '#a9adb0', { at: [0, 0.062, 0.01], rot: [0, 0, Math.PI / 2], sides: 18 }).cyl(0.006, 0.006, 0.044, STEEL, { at: [0, 0.062, 0.01], rot: [0, 0, Math.PI / 2], sides: 8, mat: 'metal' });
    },
  },
  // ---- hers, from a bad week: each is earned somewhere odd (deeds.js)
  spider: {
    name: 'Spider legs', drawer: 'wacky', use: 'Spider legs', mass: 3.2, size: [0.34, 0.2, 0.3], fits: ['top'], only: ['middle'], count: 1,
    about: 'Hold E on the snow and she walks. Uphill, too. Rests when you let go.',
    make(k) {
      k.box([0.12, 0.018, 0.13], IRON, { soft: 0.004, at: [0, 0.009, 0], mat: 'metal' }).ball(0.055, '#2b2430', { at: [0, 0.062, -0.035], scale: [1, 0.85, 1.25], detail: 4 }).ball(0.038, '#3a3040', { at: [0, 0.056, 0.045], detail: 4 });
      for (const s of [-1, 1]) { k.ball(0.0115, '#e9574a', { at: [s * 0.016, 0.068, 0.078], detail: 3 }).ball(0.007, '#e9574a', { at: [s * 0.03, 0.074, 0.066], detail: 2 }); } k.box([0.03, 0.004, 0.02], ORANGE, { at: [0, 0.109, -0.03], rot: [0, Math.PI / 4, 0], soft: 0.001 });
    },
    extra(group) { // eight of them, each on its own hip
      const legs = new THREE.Group(); for (let i = 0; i < 8; i++) { const s = i < 4 ? -1 : 1, k = new Kit(); k.pipe([[0, 0, 0], [0.05, 0.095, 0], [0.105, 0.12, 0]], 0.0075, '#2b2430').ball(0.011, BRASS, { at: [0.105, 0.12, 0], mat: 'metal', detail: 2 }).pipe([[0.105, 0.12, 0], [0.135, 0.04, 0], [0.142, -0.05, 0]], 0.0055, '#3a3040').ball(0.0085, ORANGE, { at: [0.142, -0.05, 0], detail: 2 }); const l = new THREE.Group(); l.add(k.build()); l.position.set(s * 0.032, 0.055, 0.045 - (i % 4) * 0.032); l.rotation.y = (s < 0 ? Math.PI : 0) + s * (-0.6 + (i % 4) * 0.4) * -1; l.userData.yaw = l.rotation.y; legs.add(l); }
      group.add(legs); return { legs };
    },
  },
  dragon: {
    name: 'Dragon wings', drawer: 'wacky', use: 'Flap', mass: 2.6, size: [0.3, 0.4, 0.3], fits: ['top'], only: ['tail', 'middle'], count: 1,
    about: 'E flaps in the air, three times a jump. In between, you glide.',
    make(k) {
      k.box([0.11, 0.018, 0.12], IRON, { soft: 0.004, at: [0, 0.009, 0], mat: 'metal' }).cyl(0.024, 0.03, 0.06, '#7a2f3c', { at: [0, 0.045, 0], sides: 16 }); for (let i = 0; i < 3; i++) k.cyl(0.012, 0.001, 0.03, CREAM, { at: [0, 0.075, 0.03 - i * 0.03], sides: 10 });
    },
    extra(group) { // folded up on the bench
      const flap = new THREE.Group(); for (const s of [-1, 1]) {
        const k = new Kit(), RED = '#b8392f', shape = new THREE.Shape(); shape.moveTo(0, 0.09); shape.lineTo(0.3, 0.13); shape.lineTo(0.78, 0.02); shape.quadraticCurveTo(0.62, 0.0, 0.58, -0.16); shape.quadraticCurveTo(0.44, -0.08, 0.36, -0.22); shape.quadraticCurveTo(0.24, -0.1, 0.14, -0.2); shape.quadraticCurveTo(0.08, -0.08, 0, -0.08); shape.closePath();
        const g = new THREE.ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: false }); g.rotateX(Math.PI / 2); k.add(g, RED, { vary: 0.03 }); for (const [x, z] of [[0.78, 0.02], [0.58, -0.16], [0.36, -0.22], [0.14, -0.2]]) k.pipe([[0.02, 0.004, 0.07], [0.3 * x + 0.05, 0.02, 0.09 + 0.2 * z], [x, 0.002, z]], 0.0065, '#5c2230'); k.cyl(0.012, 0.001, 0.045, CREAM, { at: [0.3, 0.02, 0.145], rot: [1.2, 0, 0], sides: 10 });
        const l = new THREE.Group(), b = k.build(); b.scale.x = s; b.traverse((o) => { if (o.isMesh) o.material.side = THREE.DoubleSide; }); l.add(b); l.position.set(s * 0.02, 0.07, 0); l.rotation.z = s * 1.42; l.scale.setScalar(0.42); l.userData.side = s; flap.add(l);
      } group.add(flap); return { flap };
    },
  },
  dozer: {
    name: 'Monster plough', drawer: 'wacky', mass: 6.5, size: [0.46, 0.24, 0.2], fits: ['top'], only: ['nose'], count: 1,
    about: 'Goes through trees and rocks at any speed. Heavy, and has no manners.',
    make(k) {
      k.box([0.14, 0.02, 0.12], IRON, { soft: 0.004, at: [0, 0.01, 0], mat: 'metal' }); for (const s of [-1, 1]) k.pipe([[s * 0.05, 0.02, 0], [s * 0.08, 0.07, 0.07], [s * 0.1, 0.07, 0.14]], 0.012, STEEL, { mat: 'metal' });
      const g = new THREE.CylinderGeometry(0.17, 0.17, 0.46, 30, 1, true, 0.45, 1.75); g.rotateZ(Math.PI / 2); k.add(g, '#e0a02c', { at: [0, 0.09, 0.31], vary: 0.03 }); const h = new THREE.CylinderGeometry(0.176, 0.176, 0.46, 30, 1, true, 0.45, 1.75); h.rotateZ(Math.PI / 2); h.scale(1, 1, 0.98); k.add(h, '#8d6420', { at: [0, 0.09, 0.305] });
      for (let i = 0; i < 6; i++) k.cyl(0.024, 0.001, 0.075, CREAM, { at: [-0.19 + i * 0.076, -0.035, 0.225], rot: [1.25, 0, 0], sides: 12 }); // teeth
      for (const s of [-1, 1]) k.ball(0.04, '#ffffff', { at: [s * 0.075, 0.215, 0.175], detail: 4, vary: 0 }).ball(0.019, '#1b1a22', { at: [s * 0.068, 0.215, 0.209], detail: 3 }).box([0.085, 0.016, 0.03], '#1b1a22', { at: [s * 0.078, 0.255, 0.19], rot: [0, 0, s * 0.42], soft: 0.004 }).cyl(0.018, 0.018, 0.09, IRON, { at: [s * 0.2, 0.16, 0.05], mat: 'metal' });
    },
  },
  glove: {
    name: 'Boxing glove', drawer: 'wacky', use: 'Punch', mass: 2.2, size: [0.13, 0.12, 0.15], fits: ['under'], count: 1, lie: [Math.PI, 0, 0],
    about: 'E punches the hill, and up you go. No ramp needed.',
    make(k) { k.box([0.11, 0.014, 0.11], IRON, { soft: 0.004, at: [0, 0.007, 0], mat: 'metal' }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl(0.006, 0.006, 0.01, BRASS, { at: [x * 0.043, 0.017, z * 0.043], sides: 6, mat: 'metal' }); },
    extra(group) {
      const fist = new THREE.Group(), k = new Kit(), at = Array.from({ length: 40 }, (_, i) => { const t = i / 39, a = t * 4 * 6.283; return [0.024 * Math.cos(a), -0.055 + 0.055 * t, 0.024 * Math.sin(a)]; }), RED = '#c2332c';
      k.add(coil(at, 0.004, 100), STEEL, { mat: 'metal' }).cyl(0.034, 0.038, 0.026, CREAM, { at: [0, 0.012, 0], sides: 24 }).ball(0.058, RED, { at: [0, 0.062, 0.006], scale: [1.02, 0.92, 1.1], detail: 4, vary: 0.02 }).ball(0.026, RED, { at: [0.052, 0.045, 0.012], scale: [0.8, 1.2, 1], detail: 4, vary: 0.02 }).box([0.05, 0.004, 0.012], CREAM, { at: [0, 0.03, 0.045], soft: 0.001 });
      fist.add(k.build()); fist.position.y = 0.045; group.add(fist); return { fist };
    },
  },
  paw: {
    name: 'Yeti foot', drawer: 'wacky', use: 'Stomp', mass: 3.6, size: [0.24, 0.14, 0.34], fits: ['top'], only: ['tail', 'middle'], count: 1,
    about: 'E in the air: down you come, hard. Everything near you regrets it.',
    make(k) {
      k.box([0.12, 0.016, 0.12], IRON, { soft: 0.004, at: [0, 0.008, 0], mat: 'metal' }); const FUR = '#dfe8ee';
      k.ball(0.09, FUR, { at: [0, 0.075, 0], scale: [1.05, 0.72, 1.5], detail: 5, skin: 'cloth' }); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / 26), x = 0.088 * r * Math.cos(a), z = 0.125 * r * Math.sin(a); k.cyl(0.014, 0.001, 0.045, i % 3 ? FUR : '#c6d5e0', { at: [x, 0.085 + 0.055 * Math.sqrt(1 - r * r), z], rot: [z * 5 - 0.5, 0, -x * 8], sides: 7, skin: 'cloth' }); }
      for (let i = 0; i < 4; i++) { const x = -0.072 + i * 0.048, z = 0.135 - 0.012 * Math.abs(i - 1.2); k.ball(0.028, '#8fa3b5', { at: [x, 0.052, z], detail: 4 }).cyl(0.009, 0.001, 0.032, '#4a5560', { at: [x, 0.05, z + 0.034], rot: [1.5, 0, 0], sides: 10 }); } k.box([0.075, 0.03, 0.003], CREAM, { at: [0.06, 0.12, -0.13], rot: [0.2, 0.3, 0.2], soft: 0.001 });
    },
  },
  sail: {
    name: 'Scrap of sail', drawer: 'speed', mass: 0.9, size: [0.3, 0.5, 0.06], fits: ['top'], only: ['tail', 'middle'], count: 1,
    about: 'Where the hill goes flat, the wind keeps you moving. Catches the air on fast bits.',
    make(k) {
      k.box([0.09, 0.016, 0.09], IRON, { soft: 0.004, at: [0, 0.008, 0], mat: 'metal' }).cyl(0.011, 0.007, 0.56, '#8a5a3c', { at: [0, 0.29, 0], sides: 12 }); const s = new THREE.Shape(); s.moveTo(0, 0.09); s.lineTo(0.27, 0.12); s.quadraticCurveTo(0.2, 0.32, 0.02, 0.55); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false, curveSegments: 10 }), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + 0.55 * p.getX(i) * (0.3 - p.getX(i))); g.computeVertexNormals(); k.add(g, '#efe2c4', { vary: 0.03, skin: 'cloth' });
      k.box([0.09, 0.075, 0.006], ORANGE, { at: [0.09, 0.2, 0.024], rot: [0, 0, 0.12] }).pipe([[0.27, 0.12, 0.004], [0.14, 0.05, 0.005], [0.02, 0.03, 0]], 0.0035, CREAM);
    },
  },
  antlers: {
    name: 'Antlers', drawer: 'wacky', mass: 2.4, size: [0.42, 0.3, 0.16], fits: ['top'], only: ['nose'], count: 1,
    about: 'Trees and rocks give way at 60 instead of 120. The reindeer stay with you for longer.',
    make(k) {
      const BONE = '#d8c4a0'; k.box([0.1, 0.02, 0.09], '#6b4a34', { soft: 0.006, at: [0, 0.01, 0] }).ball(0.036, '#7a5a40', { at: [0, 0.035, 0], scale: [1.3, 0.8, 1], detail: 4 });
      for (const s of [-1, 1]) { k.pipe([[s * 0.022, 0.04, 0], [s * 0.09, 0.1, -0.01], [s * 0.16, 0.18, 0.0], [s * 0.17, 0.29, 0.05]], 0.0105, BONE).pipe([[s * 0.07, 0.085, 0], [s * 0.085, 0.13, 0.06], [s * 0.075, 0.16, 0.11]], 0.008, BONE).pipe([[s * 0.13, 0.145, 0], [s * 0.2, 0.17, 0.03], [s * 0.215, 0.225, 0.06]], 0.0078, BONE).pipe([[s * 0.165, 0.22, 0.02], [s * 0.125, 0.27, 0.05], [s * 0.115, 0.31, 0.08]], 0.007, BONE); }
      k.cyl(0.013, 0.011, 0.02, BRASS, { at: [-0.075, 0.074, 0.03], sides: 12, mat: 'metal' }); // a small bell somebody has tied on
    },
  },
};

/** `earned`: she has to be given it first (Story.tools). */
export const CHOICES = {
  length: {
    name: 'Length', start: 1,
    options: [
      { label: 'Short', scale: 0.88, say: 'Short. Turns fast, twitchy at speed. Fun, if you\'re awake.' },
      { label: 'Medium', scale: 1, say: 'Medium. Good at everything, best at nothing. A very sensible choice.' },
      { label: 'Long', scale: 1.14, say: 'Long. Steady, floats in powder, turns when it feels like it. I relate.' },
    ],
  },
  flex: {
    name: 'Flex', start: 1, earned: true,
    options: [
      { label: 'Bendy', rods: 0, mass: 0, say: 'Bendy. Nice pop off jumps. Folds a bit when you need grip.' },
      { label: 'Medium', rods: 1, mass: 0.2, say: 'One rod. Just enough bend. Nice.' },
      { label: 'Stiff', rods: 2, mass: 0.4, say: 'Two rods. Holds on ice, and you\'ll feel every bump. Worth it.' },
    ],
  },
  edges: {
    name: 'Edges', start: 0, earned: true,
    options: [
      { label: 'Smooth', teeth: false, say: 'Smooth edges. They glide, and they forgive crooked landings. Good pick.' },
      { label: 'Toothed', teeth: true, say: 'Teeth. They bite ice. They also bite when you land sideways. So land straight. You can do it.' },
    ],
  },
  stance: {
    name: 'Stance', start: 1, earned: true,
    options: [{ label: 'Narrow', apart: 0.74 }, { label: 'Medium', apart: 1 }, { label: 'Wide', apart: 1.24, say: 'Wider? You only had to ask.' }],
  },
  weight: {
    name: 'Ballast', start: 1, earned: true,
    options: [{ label: 'Nose', brass: 1 }, { label: 'None', brass: 0 }, { label: 'Tail', brass: -1 }],
  },
  shape: {
    name: 'Shape', start: 0, earned: true,
    options: [{ label: 'Flat', bow: 0 }, { label: 'Curved', say: 'Curved. It goes all the way round and hits the right spot. You wouldn\'t know.', bow: 1 }],
  },
  lamp: {
    name: 'Lamp', start: 0, earned: true,
    options: [{ label: 'Off' }, { label: 'On', lit: true, say: 'There. Now you can see what you\'re doing. First time for everything.' }],
  },
  /** It has to be rubbed on, see Lab.rubIn(). */
  wax: { name: 'Wax', start: 0, earned: true, options: [{ label: 'Bare' }, { label: 'Waxed', todo: 'Wax it', rub: true }] },
};

/** By the light of the workbench, in their own true colours: what is made of brass or painted orange has to look it. */
export const onBench = (o) => { settle(o, { x: 0, half: 3.7, back: -2.3, top: 3.05, used: 0.12 }); return o; };

export function buildPart(id) {
  const def = PARTS[id], k = new Kit();
  def.make(k);
  const body = k.build(), extra = def.extra?.(body) ?? {}, model = new THREE.Group(); model.add(body);
  onBench(model);
  model.traverse((o) => { if (o.isMesh) o.castShadow = !o.material.transparent; });
  return { model, body, ...extra };
}
/** Turned the right way round for where it is. */
export const hand = (part, def, root) => { part.body.scale.z = def.handed && root === 'right edge' ? -1 : 1; };
