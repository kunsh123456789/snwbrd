import * as THREE from 'three';
import { PARTS, CHOICES } from './parts.js';

/**
 * Where parts go on a board and what that comes to, as plain numbers: the bench, the physics on the hill (sim/Gear.js) and the
 * parts to be seen on her board (render/GearView.js) all work from this.
 * +Z is the nose, +Y up from the base, and -X the right hand of somebody who faces the nose.
 */
export const HALF = 0.78, WIDTH = 0.26, TOP = 0.017, BARE_MASS = 4, MAX_STACK = 3;
export const BRASS = 0.9, BRASS_AT = 0.86;                    // kg of the little weight, and how far out it goes, in halves of the board
const { PI } = Math;
/** `f`: how far along, in halves of the board. */
export const SOCKETS = [
  { id: 'nose', type: 'top', f: 0.72, x: 0, y: TOP, rot: [0, 0, 0] },
  { id: 'middle', type: 'top', f: 0, x: 0, y: TOP, rot: [0, 0, 0] },
  { id: 'tail', type: 'top', f: -0.72, x: 0, y: TOP, rot: [0, 0, 0] },
  { id: 'right edge', type: 'side', f: 0, x: -WIDTH / 2 + 0.013, y: 0.01, rot: [0, PI, -PI / 2] },
  { id: 'left edge', type: 'side', f: 0, x: WIDTH / 2 - 0.013, y: 0.01, rot: [0, 0, -PI / 2] },
  { id: 'under the nose', type: 'under', f: 0.52, x: 0, y: 0, rot: [0, 0, PI] },
  { id: 'under the tail', type: 'under', f: -0.52, x: 0, y: 0, rot: [0, 0, PI] },
];
/** Every part there is, one by one, as they lie on the bench. A saved board names them by their place in this list, so new ones go at its end. */
export const ALL = Object.keys(PARTS).flatMap((id) => Array(PARTS[id].count).fill(id));
/** Whether this kind goes there at all. */
export const fits = (def, type, root) => def.fits.includes(type) && (!def.only || def.only.includes(root));

/** `things`: [{ m, at, size }]. Mass, balance point and swing weight. */
export function weigh(things) {
  const mass = things.reduce((a, t) => a + t.m, 0), com = new THREE.Vector3();
  for (const t of things) com.addScaledVector(t.at, t.m / mass);
  const swing = things.reduce((a, t) => a + t.m * ((t.size[0] ** 2 + t.size[2] ** 2) / 12 + (t.at.x - com.x) ** 2 + (t.at.z - com.z) ** 2), 0);
  return { mass, com, swing, swingRatio: swing / ((BARE_MASS * (WIDTH ** 2 + (HALF * 2) ** 2)) / 12), toNose: com.z, toRight: -com.x, height: com.y };
}
/** The board itself, before anything is on it. */
export function bare(choice = {}) {
  const pick = (k) => CHOICES[k].options[choice[k]] ?? CHOICES[k].options[CHOICES[k].start], length = pick('length'), brass = pick('weight').brass, half = HALF * length.scale;
  const things = [{ m: BARE_MASS * length.scale + pick('flex').mass, at: new THREE.Vector3(0, 0.02, 0), size: [WIDTH, 0.02, half * 2] }];
  if (brass) things.push({ m: BRASS, at: new THREE.Vector3(0, TOP + 0.02, brass * BRASS_AT * half), size: [0.12, 0.04, 0.05] });
  return { things, half };
}
/** What a mounted part counts as. `matrix`: from the part to the board. */
export const thing = (def, type, matrix) => ({ m: def.mass, at: new THREE.Vector3(0, def.size[1] / 2, 0).applyMatrix4(matrix), size: type === 'side' ? [def.size[1], def.size[0], def.size[2]] : def.size });

/** A saved board, checked: { half, parts: [{ id, def, i, socket, type, depth, matrix }], stats }. `can(id)`: whether he has that part. Whatever does not go is left out. */
export function layout(saved, can = () => true) {
  const { things, half } = bare(saved?.choice), parts = [], by = new Map(), taken = new Set(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
  for (const [i, on] of Array.isArray(saved?.parts) ? saved.parts : []) {
    const id = ALL[i], def = PARTS[id], under = typeof on === 'number' ? by.get(on) : null, s = under ? null : SOCKETS.find((o) => o.id === on), root = under?.socket ?? s?.id;
    if (!def || by.has(i) || taken.has(on) || !(under?.def.stack || s) || !fits(def, under ? 'top' : s.type, root) || !can(id)) continue;
    const depth = under ? under.depth + 1 : 1; if (depth > MAX_STACK) continue;
    const matrix = under ? under.matrix.clone().multiply(m.makeTranslation(0, under.def.stack, 0)) : new THREE.Matrix4().compose(new THREE.Vector3(s.x, s.y, s.f * half), q.setFromEuler(e.set(...s.rot)), one);
    const p = { id, def, i, socket: root, type: under ? under.type : s.type, depth, matrix }; by.set(i, p); taken.add(on); parts.push(p); things.push(thing(def, p.type, matrix));
  }
  return { half, parts, things, stats: weigh(things) };
}
