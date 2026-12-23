import * as THREE from 'three';
import { Kit, picture } from '../Kit.js';
import * as F from './furniture.js';

const { WOOD, DARK, PLANK, PALE, IRON, CREAM, RED, TEAL, GOLD, STEEL } = F, H = Math.PI / 2, M = { mat: 'metal' };
const number = (n) => picture(128, 96, 0.24, 0.18, (c, W, Hh) => { c.fillStyle = '#c4933f'; c.fillRect(0, 0, W, Hh); c.strokeStyle = '#4a3022'; c.lineWidth = 6; c.strokeRect(6, 6, W - 12, Hh - 12); c.fillStyle = '#2a1a14'; c.font = 'bold 60px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, W / 2, Hh / 2 + 3); });
/** A bedroom door, standing on the floor, its front to +z. */
const door = (k) => { for (const s of [-1, 1]) k.box([0.12, 2.16, 0.1], DARK, { at: [s * 0.52, 1.08, 0.03] }); k.box([1.16, 0.12, 0.1], DARK, { at: [0, 2.16, 0.03] }).box([0.92, 2.08, 0.05], WOOD, { at: [0, 1.05, 0.02] }); for (const y of [0.55, 1.55]) k.box([0.62, 0.78, 0.03], '#8a6040', { at: [0, y, 0.05] }); k.ball(0.04, GOLD, { at: [0.36, 1.02, 0.1], ...M }); };
/** Its own piece of the room, that can move. */
const own = (r, make) => { const k = new Kit(), g = new THREE.Group(); make(k); g.add(k.build()); r.group.add(g); return g; };
/** No daylight in the door to a hallway. */
const shut = (r) => r.k.box([0.8, 1.16, 0.03], WOOD, { at: [r.door, 1.66, r.d / 2] });
export const CLOSET = { x: 0.9, z: -2.42, far: 1.75 };  // the wardrobe, and how far it can be pushed

/** What is up the hotel's stairs, for story/errands.js. In here nobody comes by a door in the village. */
export const UPSTAIRS = {
  HALL: { name: 'The hotel, upstairs', w: 3.4, d: 13, h: 2.7, low: DARK, wall: '#a9604a', make(r) {
    const { k } = r, b = -6.5; shut(r); r.put(F.rug(1.5, 11.6), 0, 0);
    [[-1, 3.6, 7], [1, 3.6, 8], [-1, -0.2, 9], [1, -0.2, 10], [-1, -4, 11]].forEach(([s, z, n]) => { r.put(door, s * 1.68, z, -s * H); r.hang(number(n), s, z, 1.86, 0.12); });
    r.shaken = own(r, door); r.shaken.position.set(0, 0, b + 0.02); r.plate = number(12); r.plate.geometry.translate(0, -0.07, 0); r.plate.position.set(0, 1.95, 0.09); r.shaken.add(r.plate);
    for (const [s, z] of [[-1, 1.7], [1, 1.7], [-1, -2.1], [1, -4.4]]) k.box([0.1, 0.26, 0.14], '#ffc873', { at: [s * 1.6, 1.85, z], mat: 'glow' }).box([0.14, 0.05, 0.2], GOLD, { at: [s * 1.6, 1.69, z], ...M });
    r.lights.push([0, 2.1, 4, 7], [0, 2.1, 0, 7], [0, 2.1, -4.3, 8]); r.put(F.plant(1.3), 1.25, 5.6, 0, 0.3); r.put(F.table(0.7, 0.32, DARK, 0.8), 1.45, -2.2, H, [0.35, 0.18, 0.85]); k.cyl(0.05, 0.07, 0.2, TEAL, { at: [1.45, 0.9, -2.2] }); r.art(1, -2.2, 1.75, 0.8, 0.55, 5); r.art(-1, 5.3, 1.75, 0.8, 0.55, 8);
  } },
  ROOM12: { name: 'Room 12', w: 6.6, d: 6, h: 2.8, wall: '#7f8f86', make(r) {
    const { k } = r, b = -3; shut(r); r.put(F.rug(2.6, 2.0), 0.4, 0.4);
    // the bed, and a lamp beside it
    r.put((q) => { q.box([1.5, 0.28, 2.1], DARK, { at: [0, 0.2, 0] }).box([1.42, 0.22, 2.0], CREAM, { skin: 'cloth', soft: 0.08, at: [0, 0.43, 0] }).box([1.48, 0.12, 1.35], RED, { skin: 'cloth', soft: 0.05, at: [0, 0.53, 0.36] }).box([1.6, 1.15, 0.1], WOOD, { at: [0, 0.6, -1.04] }); for (const s of [-1, 1]) q.box([0.56, 0.16, 0.36], '#f1ece0', { skin: 'cloth', soft: 0.07, at: [s * 0.35, 0.6, -0.72] }); }, -2.35, b + 1.2, 0, [0.8, 1.1, 0.7]);
    r.put(F.table(0.45, 0.42, WOOD, 0.55), -1.15, b + 0.4, 0, [0.23, 0.21, 0.6]); k.cyl(0.07, 0.09, 0.16, TEAL, { at: [-1.15, 0.64, b + 0.4] }).cyl(0.1, 0.17, 0.2, '#ffe0a8', { at: [-1.15, 0.84, b + 0.4], mat: 'glow' });
    // what is left over: boards, a box of tools, and the paper it all came in
    for (let i = 0; i < 3; i++) k.box([0.3, 0.03, 1.5], [PALE, PLANK, PALE][i], { at: [2.75, 0.03 + i * 0.035, 0.7 + i * 0.09], rot: [0, 0.08 - i * 0.1, 0] }); k.box([0.46, 0.2, 0.22], RED, { at: [1.95, 0.11, 1.5], rot: [0, 0.4, 0] }).cyl(0.012, 0.012, 0.36, STEEL, { at: [1.95, 0.27, 1.5], rot: [0, 0.4, H], ...M }).box([0.5, 0.004, 0.36], CREAM, { at: [1.35, 0.03, 0.75], rot: [0, 0.6, 0] }); r.walls.boxes.push({ x: 2.75, z: 0.75, hw: 0.25, hd: 0.8, h: 0.2, rot: 0 });
    r.lamp(0.3, 2.4, 0.9, GOLD, 13); r.lights.push([-1.15, 1.1, b + 0.8, 5], [1.6, 2.2, -0.9, 6]); r.art(-1, 0.9, 1.75, 1.1, 0.75, 7); r.art(1, 0.8, 1.75, 0.9, 0.65, 6);
    r.closet = own(r, (q) => {
      for (const s of [-1, 1]) q.box([0.04, 2.0, 0.56], PALE, { at: [s * 0.62, 1.05, 0] }); for (const y of [0.1, 2.05]) q.box([1.28, 0.05, 0.6], PALE, { at: [0, y, 0] }); q.box([1.22, 1.95, 0.02], PLANK, { at: [0, 1.07, -0.27] }).box([1.18, 0.03, 0.5], PALE, { at: [0, 1.75, 0] }).cyl(0.014, 0.014, 1.2, STEEL, { at: [0, 1.6, 0], rot: [0, 0, H], ...M });
      q.box([0.6, 1.9, 0.03], PALE, { at: [-0.31, 1.07, 0.29] }).ball(0.025, IRON, { at: [-0.08, 1.05, 0.32], ...M }); for (const s of [-1, 1]) q.box([0.1, 0.08, 0.5], DARK, { at: [s * 0.55, 0.04, 0] });
    });
    r.flap = own(r, (q) => q.box([0.6, 1.9, 0.03], PALE, { at: [-0.3, 0, 0] }).ball(0.025, IRON, { at: [-0.53, 0, 0.03], ...M })); r.closet.add(r.flap); r.flap.position.set(0.61, 1.07, 0.29); // its other door, put on last
    r.closet.position.set(CLOSET.x, 0, CLOSET.z); r.solid = { x: CLOSET.x, z: CLOSET.z, hw: 0.68, hd: 0.34, h: 2.1, rot: 0 }; r.walls.boxes.push(r.solid);
    // what was behind it. The plaster comes off as it is made
    r.marks = [-0.3, 0, 0.3].map((u, n) => { const g = new THREE.Group(); g.position.set(CLOSET.x + u, 1.78 - 0.06 * n, b + 0.075); g.rotation.z = -0.42; for (const [y, w, c, z] of [[0, 0.075, 0xd9cfba, 0], [-0.01, 0.045, 0x120c0c, 0.004]]) { const s = new THREE.Shape(); s.moveTo(-w * 0.4, 0); s.quadraticCurveTo(-w, -0.5, 0.01, -1.12 - y); s.quadraticCurveTo(w * 0.9, -0.5, w * 0.4, 0); const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 8), new THREE.MeshStandardMaterial({ color: c, roughness: 1 })); m.position.z = z; g.add(m); } r.group.add(g); return g; });
    r.again = () => { r.closet.position.x = r.solid.x = CLOSET.x; r.closet.rotation.set(0, 0, 0); r.flap.rotation.y = 1.25; for (const m of r.marks) { m.visible = false; m.scale.y = 0.01; } }; r.again();
  } },
};
