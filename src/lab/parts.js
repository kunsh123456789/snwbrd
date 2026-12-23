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
 *   stack height of a socket on its own top, so other parts can go on it
 */
const IRON = '#454b54', BRASS = '#c4933f', TEAL = '#1f7a7a', ORANGE = '#e0703c', STEEL = '#aeb6bf', CREAM = '#efe6d2';

export const PARTS = {
  weight: {
    name: 'Brass weight', mass: 3, size: [0.15, 0.05, 0.15], fits: ['top'], stack: 0.056, count: 3,
    about: 'Just weight. Where you put it is the whole trick.',
    make(k) { k.cyl(0.062, 0.062, 0.012, IRON, { at: [0, 0.006, 0], mat: 'metal' }).cyl(0.075, 0.075, 0.036, BRASS, { at: [0, 0.03, 0], sides: 48, mat: 'metal', vary: 0.04 }).torus(0.0735, 0.0035, BRASS, { at: [0, 0.048, 0], rot: [Math.PI / 2, 0, 0], sides: 48, mat: 'metal' }).torus(0.0735, 0.0035, BRASS, { at: [0, 0.0125, 0], rot: [Math.PI / 2, 0, 0], sides: 48, mat: 'metal' }).cyl(0.05, 0.05, 0.008, '#8f6a2b', { at: [0, 0.05, 0], sides: 40, mat: 'metal' }).cyl(0.02, 0.02, 0.012, IRON, { at: [0, 0.05, 0], sides: 6, mat: 'metal' }); },
  },
  tank: {
    name: 'Water tank', mass: 5, size: [0.17, 0.13, 0.22], fits: ['top'], stack: 0.146, count: 1,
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
    name: 'Tail fin', mass: 0.8, size: [0.014, 0.12, 0.17], fits: ['under'], count: 2, lie: [0, 0, Math.PI / 2],
    about: 'Digs in and keeps the board pointing straight.',
    make(k) {
      const s = new THREE.Shape([[-0.075, 0.01], [0.075, 0.01], [0.04, 0.06], [-0.02, 0.105], [-0.07, 0.125], [-0.055, 0.07]].map((p) => new THREE.Vector2(...p)));
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 }); g.translate(0, 0, -0.006); g.rotateY(-Math.PI / 2);
      k.add(g, TEAL, { vary: 0.05 }).box([0.045, 0.014, 0.17], IRON, { soft: 0.004, at: [0, 0.007, 0], mat: 'metal' });
      for (const z of [-0.065, 0.065]) k.cyl(0.007, 0.007, 0.006, BRASS, { at: [0.015, 0.016, z], sides: 6, mat: 'metal' });
    },
  },
  outrigger: {
    name: 'Outrigger', mass: 1.6, size: [0.06, 0.24, 0.42], fits: ['side'], count: 2, lie: [0, 0, -Math.PI / 2],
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
    name: 'Spoiler', mass: 1.2, size: [0.34, 0.17, 0.1], fits: ['top'], count: 1,
    about: 'Fast air pushes it down, so you grip harder at speed.',
    make(k) {
      k.box([0.13, 0.014, 0.09], IRON, { soft: 0.004, at: [0, 0.007, 0], mat: 'metal' });
      for (const s of [-1, 1]) k.box([0.012, 0.15, 0.05], STEEL, { soft: 0.004, at: [s * 0.05, 0.08, -0.005], rot: [-0.18, 0, 0], mat: 'metal' }).box([0.012, 0.085, 0.115], CREAM, { soft: 0.005, at: [s * 0.17, 0.155, -0.015], vary: 0.03 });
      k.box([0.335, 0.014, 0.095], TEAL, { soft: 0.006, at: [0, 0.158, -0.018], rot: [0.3, 0, 0], vary: 0.04 }).box([0.335, 0.012, 0.025], ORANGE, { soft: 0.005, at: [0, 0.178, -0.068], rot: [0.7, 0, 0], vary: 0.03 });
    },
  },
  claw: {
    name: 'Drag claw', mass: 1.4, size: [0.1, 0.15, 0.09], fits: ['side', 'under'], count: 1, lie: [0, 0, -Math.PI / 2],
    about: 'Bites the snow on one side, so you pivot around it.',
    make(k) {
      k.box([0.03, 0.02, 0.1], IRON, { soft: 0.005, at: [0, 0.01, 0], mat: 'metal' }).cyl(0.02, 0.02, 0.09, ORANGE, { at: [0, 0.035, 0], rot: [Math.PI / 2, 0, 0] });
      for (const z of [-0.032, 0, 0.032]) k.pipe([[0, 0.035, z], [-0.012, 0.09, z], [0.02, 0.135, z]], 0.009, STEEL, { mat: 'metal' }).cyl(0.01, 0.001, 0.05, STEEL, { at: [0.042, 0.136, z], rot: [0, 0, -Math.PI / 2 - 0.35], sides: 6, mat: 'metal' });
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
  const model = k.build();
  onBench(model);
  const extra = def.extra?.(model) ?? {};
  model.traverse((o) => { if (o.isMesh) o.castShadow = !o.material.transparent; });
  return { model, ...extra };
}
