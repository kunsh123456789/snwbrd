import * as THREE from 'three';
import { Kit, picture, rnd } from './Kit.js';
import { Bay, BACK, HAND } from './Bay.js';
import * as F from '../../resort/rooms/furniture.js';
import { poster, toy, ledge, bobble, tower, saddled } from './fandom.js';

const { WOOD, DARK, PLANK, IRON, CREAM, RED, TEAL, GOLD } = F, ORANGE = '#d9693a', LINEN = '#efe6d6', PINK = '#e79aa9';

/** A cloth of w by d metres, `height(x, z)` giving its folds. */
function cloth(w, d, nx, nz, height) {
  const g = new THREE.PlaneGeometry(w, d, nx, nz).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const [x, y, z] = height(p.getX(i), p.getZ(i)); p.setXYZ(i, x, y, z); }
  g.computeVertexNormals(); return g;
}

/** Where Lily sleeps, when she does: a bed nobody made, a chair that is really a wardrobe, and a pig. */
export function den(x) {
  const b = new Bay(x, 2.75, { floor: 'wood', wall: '#9a7f6d', low: '#5f4636' }), { k } = b, wall = BACK + 0.06;

  // the bed, along the wall, left as she got out of it
  const bx = -1.25, bz = BACK + 0.72, top = 0.56;
  k.box([2.1, 0.2, 1.08], WOOD, { at: [bx, 0.3, bz] }).box([2.02, 0.2, 1.0], LINEN, { at: [bx, 0.46, bz], vary: 0.02 });
  for (const s of [-1, 1]) { k.box([0.09, s < 0 ? 1.12 : 0.72, 1.12], WOOD, { at: [bx + s * 1.06, s < 0 ? 0.56 : 0.36, bz] }); for (const q of [-1, 1]) k.cyl(0.055, 0.045, s < 0 ? 1.2 : 0.8, DARK, { at: [bx + s * 1.06, s < 0 ? 0.6 : 0.4, bz + q * 0.55] }).ball(0.06, GOLD, { at: [bx + s * 1.06, s < 0 ? 1.23 : 0.83, bz + q * 0.55], mat: 'metal' }); }
  const pillow = (px, y, pz, turn, tip, c) => k.add(new THREE.SphereGeometry(0.5, 14, 9), c, { at: [px, y, pz], rot: [0, turn, tip], scale: [0.4, 0.17, 0.62], vary: 0.025 });
  pillow(bx - 0.78, top + 0.1, bz - 0.12, 0.12, 0.5, '#f7f1e6'); pillow(bx - 0.62, top + 0.09, bz + 0.16, -0.35, 0.15, '#cfe0e4');
  const quilt = cloth(1.5, 1.5, 26, 24, (u, v) => {
    const px = u * (1 - 0.08 * v), edge = 0.42, over = Math.max(0, v - edge), fold = 0.05 * Math.sin(u * 7 + v * 3) + 0.035 * Math.sin(u * 13 - v * 6 + 1) + 0.03 * Math.sin(v * 11);
    const bunch = 0.17 * Math.exp(-(((u + 0.55) / 0.2) ** 2)) * (0.7 + 0.3 * Math.sin(v * 8)); // pushed down off the pillows
    return [px, top + 0.1 + (over ? fold * 0.3 : fold * 0.6 + bunch) - over * 1.25 * (1 + 0.12 * Math.sin(u * 9)), Math.min(v, edge + 0.08) + (over ? 0.03 * Math.sin(u * 11) + 0.05 : 0)];
  });
  k.add(quilt, '#2b6f74', { at: [bx + 0.25, 0, bz + 0.08], vary: 0.05 });
  for (let i = 0; i < 8; i++) k.box([0.1, 0.012, 0.1], [ORANGE, CREAM][i % 2], { skin: 'cloth', at: [bx + 0.02 + (i % 4) * 0.22, top + 0.15, bz - 0.36 + Math.floor(i / 4) * 0.32], rot: [0.08, 0.785, 0.05] });
  k.box([0.24, 0.012, 0.17], '#7c3b35', { at: [bx + 0.72, top + 0.185, bz + 0.1], rot: [0.16, 0.5, 0.05] }).box([0.24, 0.012, 0.17], '#7c3b35', { at: [bx + 0.82, top + 0.185, bz + 0.22], rot: [-0.24, 0.5, 0.05] }); // a book, face down so as not to lose the page

  // what she really reads, propped on the drawers; and a rule for the door
  const novel = picture(150, 210, 0.15, 0.21, (c, W, H) => { c.fillStyle = '#b3243f'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffd9a0'; c.beginPath(); c.arc(W / 2, 122, 38, 0, 7); c.fill(); c.fillStyle = '#5a1230'; c.beginPath(); c.moveTo(0, 176); c.lineTo(48, 104); c.lineTo(80, 150); c.lineTo(108, 116); c.lineTo(W, 176); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'italic bold 34px Georgia,serif'; c.fillText('Hot Wax', W / 2, 46); c.font = '15px Georgia,serif'; c.fillText('a very slippery', W / 2, 68); c.fillText('romance', W / 2, 196); });
  novel.rotation.x = -0.14; b.hang(novel, 1.3, 1.055, BACK + 0.33); k.box([0.155, 0.215, 0.03], CREAM, { at: [1.3, 1.055, BACK + 0.311], rot: [-0.14, 0, 0] });
  const knock = picture(240, 170, 0.36, 0.255, (c, W, H) => { c.fillStyle = '#f2b8c4'; c.fillRect(0, 0, W, H); c.fillStyle = '#7d1f3a'; c.textAlign = 'center'; c.font = `bold 29px ${HAND}`; c.fillText('KNOCK FIRST', W / 2, 62); c.font = `25px ${HAND}`; c.fillText('(or bring snacks', W / 2, 108); c.fillText('& a good excuse)', W / 2, 140); });
  knock.rotation.z = -0.05; b.hang(knock, 1.95, 2.22, wall + 0.012); k.ball(0.013, GOLD, { at: [1.95, 2.33, wall + 0.02] });

  // the pig, tucked in
  const pig = new Kit(), eye = '#2a2024';
  pig.ball(0.13, PINK, { skin: 'cloth', scale: [1.15, 0.95, 1], detail: 2, vary: 0.03 }).ball(0.105, PINK, { skin: 'cloth', at: [0.03, 0.15, 0.06], detail: 2, vary: 0.03 }).cyl(0.043, 0.047, 0.045, '#d47b8d', { skin: 'cloth', at: [0.045, 0.14, 0.165], rot: [Math.PI / 2, 0, -0.1], sides: 12 });
  for (const s of [-1, 1]) pig.ball(0.009, '#a35468', { at: [0.045 + s * 0.016, 0.142, 0.19], detail: 0 }).ball(0.013, eye, { at: [0.04 + s * 0.052, 0.185, 0.145] }).add(new THREE.ConeGeometry(0.036, 0.07, 5), '#d47b8d', { skin: 'cloth', at: [0.03 + s * 0.065, 0.245, 0.05], rot: [0.3, 0, -s * 0.5] }).ball(0.045, PINK, { skin: 'cloth', at: [s * 0.12, 0.02, 0.09] }).ball(0.05, PINK, { skin: 'cloth', at: [s * 0.075, -0.07, 0.11] });
  pig.torus(0.085, 0.022, RED, { skin: 'cloth', at: [0.02, 0.075, 0.035], rot: [Math.PI / 2, 0, 0] }).box([0.05, 0.12, 0.02], RED, { skin: 'cloth', at: [0.09, 0.02, 0.11], rot: [0.2, 0, 0.25] });
  const pet = b.hang(pig.build(), bx - 0.4, top + 0.25, bz + 0.16, 0.25); pet.userData.t = 9;
  b.ticks.push((t, dt) => { const u = (pet.userData.t += dt), s = 0.28 * Math.exp(-5 * u) * Math.cos(20 * u); pet.scale.set(1 + s * 0.6, 1 - s, 1 + s * 0.6); });

  // an upturned crate for a bedside table
  const nx = 0.28, nz = BACK + 0.55;
  k.box([0.46, 0.5, 0.42], PLANK, { at: [nx, 0.27, nz] }).box([0.36, 0.38, 0.03], DARK, { at: [nx, 0.27, nz + 0.2] }).box([0.5, 0.04, 0.46], WOOD, { at: [nx, 0.54, nz] });
  for (const [i, c] of [[0, RED], [1, GOLD], [2, TEAL], [3, '#7a5aa6']].entries()) k.box([0.2, 0.034, 0.15], c[1], { at: [nx + 0.1, 0.578 + i * 0.036, nz - 0.08], rot: [0, 0.3 - i * 0.23, 0] }).box([0.19, 0.022, 0.154], CREAM, { at: [nx + 0.103, 0.578 + i * 0.036, nz - 0.08], rot: [0, 0.3 - i * 0.23, 0] });
  F.cup(k, nx + 0.12, 0.56, nz + 0.14, ORANGE); F.cup(k, nx + 0.1, 0.722, nz - 0.08, TEAL);
  k.cyl(0.07, 0.05, 0.02, GOLD, { at: [nx - 0.12, 0.57, nz - 0.03], mat: 'metal' }).cyl(0.012, 0.012, 0.24, GOLD, { at: [nx - 0.12, 0.69, nz - 0.03], mat: 'metal' });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.14, 0.17, 14, 1, true), new THREE.MeshBasicMaterial({ color: '#ffcf8a', side: THREE.DoubleSide })); b.hang(shade, nx - 0.12, 0.86, nz - 0.03);
  const clock = picture(128, 64, 0.17, 0.085, (c, W, H) => { c.fillStyle = '#1b1518'; c.fillRect(0, 0, W, H); c.fillStyle = '#ff6a4a'; c.font = 'bold 44px monospace'; c.textAlign = 'center'; c.fillText('3:47', W / 2, 47); }, { glow: true });
  k.box([0.19, 0.1, 0.08], '#2b2a30', { at: [nx - 0.09, 0.61, nz + 0.13] }); b.hang(clock, nx - 0.09, 0.612, nz + 0.172);

  // the chest of drawers, one that will not shut, and a mirror over it
  const dx = 1.32, dz = BACK + 0.4;
  k.box([1.12, 0.86, 0.5], WOOD, { at: [dx, 0.47, dz], vary: 0.03 }).box([1.2, 0.05, 0.56], PLANK, { at: [dx, 0.92, dz] });
  for (const [i, y] of [[0, 0.74], [1, 0.48], [2, 0.22]]) { const out = i === 1 ? 0.17 : 0; k.box([1.02, 0.22, 0.04 + out], '#8f6340', { at: [dx, y, dz + 0.26 + out / 2] }); for (const s of [-1, 1]) k.ball(0.024, GOLD, { at: [dx + s * 0.28, y, dz + 0.29 + out], mat: 'metal' }); }
  for (const [u, c, r] of [[-0.3, '#f4f1ea', 0.3], [-0.05, RED, -0.2], [0.22, '#a585d6', 0.15]]) k.box([0.22, 0.12, 0.13], c, { skin: 'cloth', at: [dx + u, 0.6, dz + 0.36], rot: [0.3, 0, r], vary: 0.05 });
  k.box([0.09, 0.3, 0.02], '#f4f1ea', { at: [dx - 0.33, 0.47, dz + 0.465], rot: [0.03, 0, 0.05], vary: 0.04 });
  k.torus(0.3, 0.035, GOLD, { at: [dx, 1.66, wall + 0.13], sides: 26, mat: 'metal' });
  const mirror = picture(256, 256, 0.6, 0.6, (c, W) => { const g = c.createLinearGradient(0, 0, W, W); g.addColorStop(0, '#b9c9cf'); g.addColorStop(0.45, '#7f8f98'); g.addColorStop(0.5, '#c9d6da'); g.addColorStop(1, '#6b7880'); c.fillStyle = g; c.beginPath(); c.arc(W / 2, W / 2, 124, 0, 7); c.fill(); c.fillStyle = '#d2334a'; c.font = `34px ${HAND}`; c.textAlign = 'center'; c.fillText('still', W / 2, 176); c.fillText('perfect', W / 2, 212); });
  mirror.material.transparent = true; b.hang(mirror, dx, 1.66, wall + 0.125);
  k.cyl(0.03, 0.03, 0.12, PINK, { at: [dx + 0.42, 1.0, dz - 0.05] }).cyl(0.022, 0.026, 0.17, '#8fe0dc', { at: [dx + 0.34, 1.03, dz - 0.1] }).box([0.2, 0.025, 0.05], DARK, { at: [dx + 0.2, 0.96, dz + 0.13], rot: [0, 0.5, 0] });
  for (const [u, v] of [[-0.05, 0.16], [0.02, 0.1], [-0.12, 0.12]]) k.torus(0.03, 0.007, [RED, TEAL, '#23262c'][Math.abs(Math.round(u * 40)) % 3], { at: [dx + u, 0.953, dz + v], rot: [Math.PI / 2, 0, 0], sides: 10 });
  k.torus(0.1, 0.018, '#d9583f', { at: [dx - 0.4, 1.05, dz], arc: Math.PI }); for (const s of [-1, 1]) k.cyl(0.05, 0.05, 0.05, '#23262c', { at: [dx - 0.4 + s * 0.1, 1.03, dz], rot: [0, 0, Math.PI / 2] }); // her headphones

  // hooks: her black jacket, scarf, hats
  const hx = 2.62; k.box([0.03, 0.1, 1.5], PLANK, { at: [hx + 0.06, 1.72, -1.0] });
  for (const z of [-1.6, -1.15, -0.7, -0.4]) k.pipe([[hx + 0.05, 1.72, z], [hx - 0.06, 1.75, z]], 0.012, GOLD, { mat: 'metal' });
  k.coat([0.2, 0.72, 0.46], '#23232a', { at: [hx - 0.06, 1.29, -1.6] }); for (const s of [-1, 1]) k.coat([0.13, 0.6, 0.13], '#2b2b33', { at: [hx - 0.07, 1.27, -1.6 + s * 0.27], rot: [s * 0.1, 0, 0] });
  for (const s of [-1, 1]) k.box([0.03, s > 0 ? 0.85 : 0.65, 0.12], RED, { skin: 'cloth', at: [hx - 0.05, s > 0 ? 1.32 : 1.42, -1.15 + s * 0.05] }).box([0.032, 0.05, 0.12], CREAM, { skin: 'cloth', at: [hx - 0.05, s > 0 ? 0.97 : 1.17, -1.15 + s * 0.05] });
  k.ball(0.11, '#a585d6', { at: [hx - 0.05, 1.68, -0.7], scale: [0.9, 0.9, 1] }).ball(0.04, CREAM, { skin: 'cloth', at: [hx - 0.05, 1.8, -0.7] }).ball(0.11, '#23232a', { at: [hx - 0.05, 1.68, -0.4], scale: [0.9, 0.9, 1] }); for (const s of [-1, 1]) k.add(new THREE.ConeGeometry(0.035, 0.08, 4), '#23232a', { at: [hx - 0.05, 1.79, -0.4 + s * 0.06] });
  F.boot(k, 2.3, 0, -1.55, '#23232a');

  // the chair with all the clothes on it
  b.put(F.chair(PLANK, TEAL), 1.95, 0, -0.45, -0.55);
  for (const [i, c] of ['#f4f1ea', '#1c1c22', '#5a83b5', '#e6bf4b', '#f4f1ea', RED].entries()) k.add(new THREE.SphereGeometry(0.5, 9, 6), c, { at: [1.95 + 0.05 * Math.sin(i * 2.3), 0.55 + i * 0.062, -0.45 + 0.04 * Math.cos(i * 3)], rot: [0.1 * Math.sin(i), i * 1.1, 0.16 * Math.cos(i * 2)], scale: [0.5 - i * 0.03, 0.13, 0.42 - i * 0.02], vary: 0.07 });
  k.box([0.3, 0.5, 0.05], '#f4f1ea', { at: [2.08, 0.74, -0.68], rot: [-0.1, -0.55, 0.04], vary: 0.04 }).box([0.09, 0.42, 0.05], '#f4f1ea', { at: [1.78, 0.38, -0.28], rot: [0.1, -0.5, 0.14], vary: 0.04 });

  // the floor: rug, slippers, washing that nearly made it
  b.put((q) => { for (const [r, c, y] of [[1.12, CREAM, 0.008], [1.0, '#c98d8d', 0.013], [0.72, CREAM, 0.018], [0.42, ORANGE, 0.023]]) q.cyl(r, r, 0.012, c, { skin: 'cloth', at: [0, y, 0], sides: 26, vary: 0.05 }); }, -0.35, 0, -0.35);
  for (const [px, pz, r] of [[-0.62, -0.72, 0.3], [-0.33, -0.5, -0.9]]) k.box([0.1, 0.035, 0.25], PINK, { skin: 'cloth', at: [px, 0.05, pz], rot: [0, r, 0] }).ball(0.065, '#f3c1ca', { skin: 'cloth', at: [px + 0.06 * Math.sin(r), 0.085, pz + 0.06 * Math.cos(r)], scale: [0.95, 0.7, 1.1] });
  const lx = 0.95, lz = -0.65; k.cyl(0.24, 0.19, 0.42, '#b28a58', { skin: 'straw', at: [lx, 0.21, lz], sides: 14, open: true }).cyl(0.2, 0.2, 0.02, DARK, { at: [lx, 0.3, lz] }).torus(0.24, 0.02, '#9a7446', { at: [lx, 0.42, lz], rot: [Math.PI / 2, 0, 0] });
  for (const [i, c] of ['#f4f1ea', TEAL, '#1c1c22', '#f4f1ea', ORANGE].entries()) k.add(new THREE.SphereGeometry(0.5, 8, 6), c, { at: [lx + 0.1 * Math.cos(i * 2.2), 0.4 + 0.03 * i, lz + 0.09 * Math.sin(i * 2.2)], rot: [0.4, i, 0.3], scale: [0.3, 0.16, 0.24], vary: 0.06 });
  const sock = (px, pz, r) => k.box([0.09, 0.03, 0.42], '#f4f1ea', { at: [px, 0.045, pz], rot: [0, r, 0], vary: 0.03 }).box([0.09, 0.034, 0.17], '#f4f1ea', { at: [px + 0.24 * Math.sin(r) + 0.05 * Math.cos(r), 0.046, pz + 0.24 * Math.cos(r) - 0.05 * Math.sin(r)], rot: [0, r + 0.9, 0], vary: 0.03 }).box([0.092, 0.036, 0.03], '#23232a', { at: [px - 0.18 * Math.sin(r), 0.045, pz - 0.18 * Math.cos(r)], rot: [0, r, 0] });
  sock(0.55, -0.35, 0.7); sock(1.35, -0.2, 2.2);
  for (const [px, pz, c, r] of [[-1.55, -0.62, RED, 0.3], [-1.4, -0.55, GOLD, -0.4], [-2.05, -0.5, TEAL, 1.1]]) k.box([0.2, 0.035, 0.15], c, { at: [px, 0.03 + (c === GOLD ? 0.037 : 0), pz], rot: [0, r, 0] }).box([0.19, 0.022, 0.154], CREAM, { at: [px, 0.03 + (c === GOLD ? 0.037 : 0), pz], rot: [0, r, 0] });
  F.boardUp(k, -2.5, BACK + 0.35, '#e79aa9', '#23232a', 1.5);

  // on the wall
  const award = picture(420, 300, 0.56, 0.4, (c, W, H) => { c.fillStyle = '#f6efdc'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c4933f'; c.lineWidth = 8; c.strokeRect(16, 16, W - 32, H - 32); c.textAlign = 'center'; c.fillStyle = '#2b2226'; c.font = 'bold 40px Georgia,serif'; c.fillText('GENIUS', W / 2, 86); c.font = 'italic 25px Georgia,serif'; c.fillText('awarded to', W / 2, 126); c.fillText('by', W / 2, 206); c.font = `36px ${HAND}`; c.fillStyle = '#1f6a6d'; c.fillText('Lily', W / 2, 168); c.fillText('Lily', W / 2, 250); c.fillStyle = '#c2413a'; c.beginPath(); c.arc(W - 62, H - 60, 24, 0, 7); c.fill(); });
  b.hang(award, 0.32, 1.98, wall + 0.02); for (const s of [-1, 1]) k.box([0.62, 0.035, 0.035], DARK, { at: [0.32, 1.98 + s * 0.215, wall + 0.01] }).box([0.035, 0.46, 0.035], DARK, { at: [0.32 + s * 0.295, 1.98, wall + 0.01] });
  const cinema = picture(300, 420, 0.62, 0.87, (c, W, H) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f3b562'); g.addColorStop(0.6, '#e2714a'); g.addColorStop(1, '#c2475a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fbe7b8'; c.beginPath(); c.arc(208, 120, 46, 0, 7); c.fill();
    for (const [a, h, col] of [[70, 170, '#7f3f63'], [230, 210, '#5a2f55']]) { c.fillStyle = col; c.beginPath(); c.moveTo(a - 170, H); c.lineTo(a, h); c.lineTo(a + 170, H); c.fill(); c.fillStyle = '#f8ead6'; c.beginPath(); c.moveTo(a - 34, h + 40); c.lineTo(a, h); c.lineTo(a + 34, h + 40); c.lineTo(a + 12, h + 30); c.lineTo(a, h + 48); c.lineTo(a - 14, h + 30); c.fill(); }
    c.fillStyle = '#23151a'; c.save(); c.translate(140, 262); c.rotate(-0.35); c.fillRect(-52, 0, 104, 8); c.beginPath(); c.arc(4, -46, 13, 0, 7); c.fill(); c.lineWidth = 13; c.lineCap = 'round'; c.strokeStyle = '#23151a'; c.beginPath(); c.moveTo(0, -30); c.lineTo(-10, -14); c.lineTo(-24, 0); c.moveTo(-10, -14); c.lineTo(20, -2); c.moveTo(0, -28); c.lineTo(34, -40); c.moveTo(0, -28); c.lineTo(-34, -34); c.stroke(); c.restore();
    c.fillStyle = '#fff4dc'; c.textAlign = 'center'; c.font = 'bold 42px "Arial Black",sans-serif'; c.fillText('GO FAST', W / 2, H - 36);
  });
  cinema.rotation.z = 0.025; b.hang(cinema, -0.62, 2.1, wall + 0.01);
  const sketches = (w, h, seed) => picture(200, 150, w, h, (c, W, H) => { c.fillStyle = ['#f6f0e2', '#e8eef0', '#f7ecc9'][seed % 3]; c.fillRect(0, 0, W, H); c.strokeStyle = '#3c4a55'; c.lineWidth = 3; c.beginPath(); c.ellipse(W / 2, 62, 78, 13, -0.1, 0, 7); c.stroke(); for (let i = 0; i < 3 + seed; i++) { c.beginPath(); c.moveTo(50 + i * 26, 60); c.lineTo(44 + i * 30, 26 + (i * 17) % 20); c.stroke(); } c.strokeStyle = '#c7522a'; for (const y of [104, 122]) { c.beginPath(); c.moveTo(26, y); c.lineTo(96 + seed * 26, y + 2); c.stroke(); } });
  for (const [i, sx, sy, r] of [[0, -1.32, 2.28, 0.05], [1, -1.7, 2.1, -0.07], [2, -1.28, 1.92, -0.03], [1, -2.12, 2.3, 0.04]]) { const s = sketches(0.34, 0.255, i); s.rotation.z = r; b.hang(s, sx, sy, wall + 0.012); k.ball(0.012, RED, { at: [sx, sy + 0.115, wall + 0.02] }); }
  b.fairy([[-2.6, 2.72, BACK + 0.25], [-1.3, 2.78, BACK + 0.25], [0, 2.72, BACK + 0.25], [1.3, 2.78, BACK + 0.25], [2.6, 2.7, BACK + 0.25]]);

  b.scene.add(new THREE.HemisphereLight(0xb7a6d6, 0x6b4a38, 0.95));
  b.lamp(0.3, 2.75, 1.5, -0.2, -1.2, 30, 0xffcf9a, 0.95);
  const bed = b.glowAt(nx - 0.12, 0.95, nz + 0.12, 0xffb45e, 3.4, 3.4); b.glowAt(-1.2, 2.45, BACK + 0.7, 0xffb890, 3.2, 4);
  let lit = true;

  b.item('pig', 'Definitely not a pig', [bx - 0.39, top + 0.3, bz + 0.18], [0.36, 0.42, 0.34], () => { pet.userData.t = 0; });
  b.item('bedlamp', 'Bedside lamp', [nx - 0.12, 0.78, nz], [0.28, 0.42, 0.26], () => { lit = !lit; bed.intensity = lit ? 3.4 : 0; shade.material.color.set(lit ? '#ffcf8a' : '#6e5c4c'); });
  b.item('clock', 'Alarm clock', [nx - 0.09, 0.61, nz + 0.15], [0.2, 0.11, 0.12]);
  b.item('bed', 'Lily\'s bed', [bx + 0.3, 0.5, bz + 0.05], [1.5, 0.55, 1.2]);
  b.item('chair', 'The chair', [1.95, 0.6, -0.45], [0.6, 1.0, 0.6]);
  b.item('award', 'Certificate', [0.32, 1.98, wall], [0.62, 0.46, 0.1]);
  b.item('mirror', 'Mirror', [dx, 1.66, wall + 0.1], [0.68, 0.68, 0.1]);
  b.item('socks', 'Socks', [0.95, 0.24, -0.5], [1.0, 0.5, 0.7]);
  b.item('hooks', 'Coats and hats', [hx - 0.05, 1.4, -1.0], [0.3, 1.0, 1.6]);
  b.item('novel', 'Bedtime reading', [1.3, 1.06, BACK + 0.32], [0.2, 0.26, 0.12]);
  b.item('knock', 'House rules', [1.95, 2.22, wall], [0.38, 0.28, 0.08]);
  // photographs of her and her friends, from behind, mostly in the snow
  [['day one', 4, '#9fc4dc'], ['never again', 3, '#e2a07a'], ['again', 4, '#5f78a8'], ['whose idea?', 2, '#c9d8df']].forEach(([t, n, sky], i) => {
    const p = picture(150, 180, 0.2, 0.24, (c, W, H) => { c.fillStyle = '#fbf8f0'; c.fillRect(0, 0, W, H); c.fillStyle = sky; c.fillRect(11, 11, W - 22, 124); c.fillStyle = '#f7fafb'; c.beginPath(); c.moveTo(11, 135); c.lineTo(11, 78); c.lineTo(46, 44); c.lineTo(80, 82); c.lineTo(108, 58); c.lineTo(W - 11, 92); c.lineTo(W - 11, 135); c.fill(); for (let j = 0; j < n; j++) { const u = W / 2 + (j - (n - 1) / 2) * 26, up = i === 1 && j === 1 ? 14 : 0; c.fillStyle = ['#23232a', '#d9693a', '#1f6a6d', '#e6bf4b'][j]; c.fillRect(u - 9, 88 - up, 18, 25); c.beginPath(); c.arc(u, 80 - up, 8, 0, 7); c.fill(); c.fillStyle = '#33333c'; c.fillRect(u - 7, 113 - up, 5, 14); c.fillRect(u + 2, 113 - up, 5, 14); } c.fillStyle = '#2b2226'; c.textAlign = 'center'; c.font = `21px ${HAND}`; c.fillText(t, W / 2, 161); });
    p.rotation.z = [0.06, -0.05, 0.03, -0.08][i]; b.hang(p, 0.78 + i * 0.25, 2.36 + 0.03 * (i % 2), wall + 0.012 + i * 0.002); k.ball(0.011, [RED, GOLD, TEAL, ORANGE][i], { at: [0.78 + i * 0.25, 2.465 + 0.03 * (i % 2), wall + 0.024] });
  });
  // a sleeping bag somebody never took home
  k.cyl(0.13, 0.13, 0.52, '#5b8f4e', { at: [-0.02, 0.14, BACK + 0.5], rot: [Math.PI / 2, 0, 0], sides: 14 }).cyl(0.09, 0.09, 0.53, '#e6bf4b', { at: [-0.02, 0.14, BACK + 0.5], rot: [Math.PI / 2, 0, 0], sides: 14 }); for (const z of [0.34, 0.66]) k.cyl(0.136, 0.136, 0.035, DARK, { at: [-0.02, 0.14, BACK + z], rot: [Math.PI / 2, 0, 0], sides: 14 });
  b.item('photos', 'Photographs', [1.15, 2.38, wall], [1.0, 0.3, 0.08]);
  b.item('sleepingbag', 'Sleeping bag', [-0.02, 0.15, BACK + 0.55], [0.3, 0.3, 0.6]);
  b.item('sketches', 'Ideas', [-1.7, 2.1, wall], [1.2, 0.7, 0.08]);
  // what she is a fan of
  poster(b, 'strange', -2.16, 1.74); poster(b, 'disc', -1.76, 1.68); poster(b, 'moon', 0.81, 1.76); poster(b, 'invincible', 2.31, 2.2);
  ledge(b, 2.12, 1.62, 0.84); toy(b, 'monkey', 1.84, 1.62, wall + 0.1, 0.1); toy(b, 'llama', 2.12, 1.62, wall + 0.1, 0.25); bobble(b, 2.39, 1.62, wall + 0.1);
  toy(b, 'cactus', 1.8, 0.93, BACK + 0.34); tower(b, 2.16, BACK + 0.3); saddled(b, 0.3, -0.75, 0.5);
  b.spot = { x: -0.88, y: 0.6, z: BACK + 0.92, turn: 0.22, stance: 'bed' };
  return b.done();
}
