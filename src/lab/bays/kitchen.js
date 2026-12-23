import * as THREE from 'three';
import { Kit, picture, rnd } from './Kit.js';
import { Bay, BACK, HAND } from './Bay.js';
import { mop } from '../../story/Body.js';
import * as F from '../../resort/rooms/furniture.js';
import { poster, toy, telly } from './fandom.js';

const { WOOD, DARK, PLANK, PALE, IRON, CREAM, RED, TEAL, GOLD, STEEL } = F, ORANGE = '#d9693a', M = { mat: 'metal' };

/** A cup of noodles, with the fork still in it. */
const noodles = (k, x, y, z, c, fork) => { k.cyl(0.042, 0.055, 0.11, '#f4ecd9', { at: [x, y + 0.055, z], sides: 12 }).cyl(0.047, 0.053, 0.05, c, { at: [x, y + 0.06, z], sides: 12 }); if (fork) k.cyl(0.05, 0.05, 0.006, '#e3b95a', { at: [x, y + 0.108, z] }).box([0.012, 0.17, 0.006], STEEL, { at: [x + 0.03, y + 0.17, z], rot: [0, 0, -0.35], ...M }); else k.cyl(0.056, 0.056, 0.006, STEEL, { at: [x, y + 0.112, z], ...M }); };
const beaker = (k, g, x, y, z, c, h = 0.15, full = 0.5) => { if (full) k.cyl(0.043, 0.043, h * full, c, { at: [x, y + h * full / 2 + 0.004, z] }); g.cyl(0.048, 0.048, h, '#dff4f6', { at: [x, y + h / 2, z], mat: 'glass', vary: 0 }); };

/** Where she eats, out of whatever is clean: cocoa over a burner, mugs everywhere, and a sofa she falls asleep on. */
export function kitchen(x) {
  const b = new Bay(x, 2.7, { floor: 'tile', wall: '#a0917a' }), { k, glass } = b, wall = BACK + 0.06;

  // the counter, tiles behind it
  const cx = -0.55, cz = BACK + 0.48, top = 0.9;
  for (let i = 0; i < 17; i++) for (let j = 0; j < 3; j++) k.box([0.166, 0.146, 0.02], (i * 5 + j * 3) % 11 === 0 ? TEAL : '#dcd2bd', { at: [cx - 1.36 + i * 0.17, 1.0 + j * 0.15, BACK + 0.13], vary: 0.05 });
  k.box([2.9, 0.8, 0.62], '#2f6a68', { at: [cx, 0.46, cz], vary: 0.02 }).box([3.0, 0.06, 0.7], PLANK, { at: [cx, top - 0.03, cz], vary: 0.05 }).box([2.9, 0.08, 0.56], DARK, { at: [cx, 0.04, cz] });
  for (let i = 0; i < 4; i++) { const px = cx - 1.08 + i * 0.72; k.box([0.64, 0.6, 0.03], '#3b7d79', { at: [px, 0.42, cz + 0.32], vary: 0.05 }).ball(0.02, GOLD, { at: [px + 0.24, 0.5, cz + 0.345], ...M }); }
  // the sink, and what is waiting beside it
  const sx = cx - 0.88; k.box([0.6, 0.02, 0.42], STEEL, { at: [sx, top + 0.005, cz + 0.02], ...M }).box([0.5, 0.01, 0.32], '#5c676c', { at: [sx, top + 0.018, cz + 0.03] }).pipe([[sx, top, cz - 0.24], [sx, top + 0.27, cz - 0.24], [sx, top + 0.29, cz - 0.12], [sx, top + 0.23, cz - 0.06]], 0.016, STEEL, M);
  for (const s of [-1, 1]) k.cyl(0.03, 0.03, 0.03, [RED, '#4a86b8'][(s + 1) / 2], { at: [sx + s * 0.1, top + 0.05, cz - 0.24] });
  for (const [i, c] of [CREAM, TEAL, '#e79aa9', CREAM].entries()) k.cyl(0.115 - i * 0.004, 0.08, 0.018, c, { skin: 'enamel', at: [sx - 0.06 + 0.012 * Math.sin(i * 2), top + 0.035 + i * 0.022, cz + 0.05], rot: [0.06 * Math.sin(i * 3), 0, 0.05] });
  F.cup(k, sx - 0.06, top + 0.115, cz + 0.05, ORANGE); F.cup(k, sx + 0.16, top + 0.02, cz + 0.1, GOLD); beaker(k, glass, sx + 0.12, top + 0.02, cz - 0.06, '#6b4630', 0.16, 0.18); beaker(k, glass, sx + 0.25, top + 0.02, cz - 0.03, '#6b4630', 0.13, 0.25);
  // cocoa, the scientific way
  const bx = cx + 0.12, by = top;
  k.cyl(0.07, 0.06, 0.02, IRON, { at: [bx, by + 0.01, cz], ...M }).cyl(0.014, 0.014, 0.11, GOLD, { at: [bx, by + 0.07, cz], ...M }).torus(0.075, 0.007, IRON, { at: [bx, by + 0.19, cz], rot: [Math.PI / 2, 0, 0], ...M });
  for (let i = 0; i < 3; i++) { const a = i * 2.094; k.pipe([[bx + 0.075 * Math.cos(a), by + 0.19, cz + 0.075 * Math.sin(a)], [bx + 0.11 * Math.cos(a), by, cz + 0.11 * Math.sin(a)]], 0.006, IRON, M); }
  k.cyl(0.078, 0.05, 0.075, '#6b3f27', { at: [bx, by + 0.235, cz], sides: 14 }); glass.cyl(0.088, 0.034, 0.15, '#dff4f6', { at: [bx, by + 0.272, cz], mat: 'glass', sides: 14 }).cyl(0.032, 0.036, 0.09, '#dff4f6', { at: [bx, by + 0.385, cz], mat: 'glass' });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.017, 0.07, 8), new THREE.MeshBasicMaterial({ color: '#6fc7ff' })); b.hang(flame, bx, by + 0.155, cz); b.ticks.push((t) => flame.scale.set(1, 1 + 0.16 * Math.sin(t * 23) + 0.1 * Math.sin(t * 37), 1));
  const cocoa = b.steam(bx, by + 0.44, cz, 0.06, 0.26);
  k.box([0.13, 0.19, 0.08], '#7a4a36', { at: [bx + 0.24, by + 0.095, cz - 0.12], rot: [0, 0.2, 0] }).box([0.1, 0.07, 0.082], CREAM, { at: [bx + 0.24, by + 0.1, cz - 0.119], rot: [0, 0.2, 0] }); // the tin of cocoa
  for (let i = 0; i < 9; i++) k.box([0.026, 0.022, 0.026], '#fff6ea', { at: [bx + 0.22 + 0.028 * (i % 4) + rnd(-0.008, 0.008), by + 0.012 + 0.02 * Math.floor(i / 7), cz + 0.08 + 0.03 * Math.floor((i % 7) / 4)], rot: [0, i, 0] }); // marshmallows
  // the kettle and the bread
  const kx = cx + 0.86; k.cyl(0.13, 0.13, 0.03, IRON, { at: [kx, top + 0.015, cz - 0.05] }).cyl(0.115, 0.085, 0.16, RED, { at: [kx, top + 0.11, cz - 0.05], sides: 14, ...M }).ball(0.026, DARK, { at: [kx, top + 0.21, cz - 0.05] }).torus(0.09, 0.011, DARK, { at: [kx, top + 0.2, cz - 0.05], arc: Math.PI }).pipe([[kx + 0.09, top + 0.11, cz - 0.05], [kx + 0.17, top + 0.18, cz - 0.05]], 0.018, RED, M);
  b.steam(kx + 0.18, top + 0.2, cz - 0.05, 0.045, 0.16, 0.16);
  k.box([0.3, 0.02, 0.2], PALE, { at: [cx + 1.18, top + 0.012, cz + 0.14] }); F.loaf(k, cx + 1.15, top + 0.02, cz + 0.13, 0.22); k.box([0.09, 0.09, 0.015], '#e8c48a', { at: [cx + 1.3, top + 0.03, cz + 0.18], rot: [-1.45, 0, 0.4] });

  // a shelf of tins and noodles, mugs hung under it
  const sy = 1.78; k.box([2.3, 0.045, 0.26], WOOD, { at: [cx - 0.1, sy, BACK + 0.2] }); for (const s of [-1, 0, 1]) k.box([0.04, 0.2, 0.18], DARK, { at: [cx - 0.1 + s * 1.02, sy - 0.11, BACK + 0.16] });
  for (let i = 0; i < 6; i++) noodles(k, cx - 1.12 + (i % 3) * 0.125 + (i > 2 ? 0.02 : 0), sy + 0.022 + (i > 2 ? 0.118 : 0), BACK + 0.2, [ORANGE, RED, TEAL][i % 3]); noodles(k, cx - 0.99, sy + 0.258, BACK + 0.2, ORANGE);
  for (const [u, c, h, lid] of [[-0.55, TEAL, 0.24, GOLD], [-0.38, RED, 0.2, STEEL], [-0.22, GOLD, 0.26, DARK]]) k.cyl(0.07, 0.07, h, c, { at: [cx + u, sy + 0.022 + h / 2, BACK + 0.2], sides: 14, ...M }).cyl(0.073, 0.073, 0.03, lid, { at: [cx + u, sy + 0.03 + h, BACK + 0.2], sides: 14, ...M }).cyl(0.0715, 0.0715, h * 0.4, CREAM, { at: [cx + u, sy + 0.022 + h * 0.48, BACK + 0.2], sides: 14 });
  for (let i = 0; i < 5; i++) { const h = [0.24, 0.27, 0.22, 0.26, 0.23][i]; k.box([0.045, h, 0.17], [RED, CREAM, TEAL, ORANGE, '#7a5aa6'][i], { at: [cx + 0.1 + i * 0.053, sy + 0.022 + h / 2, BACK + 0.2], rot: [0, 0, i === 4 ? -0.16 : 0] }); }
  k.cyl(0.06, 0.045, 0.1, ORANGE, { at: [cx + 0.7, sy + 0.072, BACK + 0.2] }); for (let i = 0; i < 9; i++) { const a = i * 2.4; k.pipe([[cx + 0.7, sy + 0.1, BACK + 0.2], [cx + 0.7 + 0.08 * Math.cos(a), sy + 0.2 - 0.012 * i, BACK + 0.22 + 0.06 * Math.sin(a)], [cx + 0.7 + 0.12 * Math.cos(a), sy + 0.08 - 0.03 * (i % 4), BACK + 0.25 + 0.08 * Math.abs(Math.sin(a))]], 0.008, '#4d7a45'); }
  for (let i = 0; i < 7; i++) { if (i === 2 || i === 5) continue; const mx = cx - 0.95 + i * 0.27, c = [ORANGE, CREAM, 0, TEAL, '#e79aa9', 0, GOLD][i]; k.torus(0.02, 0.005, GOLD, { at: [mx, sy - 0.04, BACK + 0.26], ...M }).cyl(0.036, 0.042, 0.085, c, { at: [mx + 0.035, sy - 0.12, BACK + 0.26], rot: [0, 0, 0.3] }).torus(0.024, 0.007, c, { at: [mx - 0.01, sy - 0.09, BACK + 0.26] }); }

  // the fridge, which is not only for food
  const fx = 1.95, fz = BACK + 0.45, SHELL = '#cfe0d8', INSIDE = '#eef6f2';
  for (const s of [-1, 1]) k.box([0.05, 1.78, 0.58], SHELL, { at: [fx + s * 0.385, 0.93, fz - 0.04], vary: 0.015 }); k.box([0.82, 1.78, 0.04], INSIDE, { at: [fx, 0.93, fz - 0.31], vary: 0.01 }).box([0.76, 0.06, 0.6], IRON, { at: [fx, 0.03, fz] });
  for (const y of [0.09, 1.8]) k.box([0.82, 0.06, 0.58], SHELL, { at: [fx, y, fz - 0.04], vary: 0.015 }); for (const y of [0.5, 0.92, 1.36]) k.box([0.72, 0.015, 0.5], '#b9d3d6', { at: [fx, y, fz - 0.05] });
  [[-0.24, 0.13, 0.12, 0.2, RED], [0.02, 0.13, 0.2, 0.14, GOLD], [0.25, 0.13, 0.1, 0.24, '#8fae4a'], [0.22, 0.51, 0.16, 0.12, ORANGE], [0.04, 0.51, 0.1, 0.2, CREAM], [0.26, 0.93, 0.12, 0.24, '#e79aa9'], [0.06, 0.93, 0.18, 0.1, TEAL], [0.2, 1.37, 0.22, 0.14, CREAM]].forEach(([u, y, w, h, c]) => k.box([w, h, w], c, { at: [fx + u, y + h / 2, fz - 0.06], vary: 0.04 }));
  k.cyl(0.07, 0.07, 0.2, '#3f7fe0', { at: [fx - 0.02, 1.47, fz - 0.14], mat: 'glow' }).cyl(0.074, 0.074, 0.03, IRON, { at: [fx - 0.02, 1.58, fz - 0.14] }); // the blue jar. Top shelf, with the food
  const dk = new Kit(), door = new THREE.Group(), hinge = fx + 0.41; dk.box([0.82, 1.78, 0.08], SHELL, { at: [-0.41, 0.93, 0.04], vary: 0.015 }).box([0.8, 0.012, 0.085], '#7f9a93', { at: [-0.41, 1.28, 0.04] }).box([0.66, 0.1, 0.09], INSIDE, { at: [-0.41, 0.6, -0.04] }).box([0.66, 0.1, 0.09], INSIDE, { at: [-0.41, 1.1, -0.04] }); for (const [u, c] of [[-0.6, RED], [-0.45, '#8fae4a'], [-0.3, GOLD]]) dk.cyl(0.03, 0.035, 0.2, c, { at: [u, 1.2, -0.045] });
  for (const [y, h] of [[1.45, 0.2], [1.02, 0.34]]) dk.box([0.03, h, 0.045], STEEL, { at: [-0.74, y, 0.105], ...M });
  b.hang(door, hinge, 0, fz + 0.25); const cold = b.glowAt(fx, 1.2, fz + 0.3, 0xd8f3ff, 0, 1.8);
  const note = (w, h, paper, draw, nx, ny, r = 0) => { const p = picture(256, Math.round(256 * h / w), w, h, (c, W, H) => { c.fillStyle = paper; c.fillRect(0, 0, W, H); c.fillStyle = '#2b2a30'; draw(c, W, H); }); p.rotation.z = r; p.position.set(nx - hinge, ny, 0.086); door.add(p); dk.ball(0.014, [RED, TEAL, GOLD][Math.round(ny * 10) % 3], { at: [nx - hinge, ny + h / 2 - 0.02, 0.09] }); };
  note(0.26, 0.2, '#f7e58f', (c, W) => { c.textAlign = 'center'; c.font = `bold 52px ${HAND}`; c.fillText('BLUE JAR', W / 2, 82); c.fillStyle = '#c2332c'; c.fillText('NOT FOOD', W / 2, 150); }, fx - 0.02, 1.62, 0.05);
  note(0.3, 0.36, '#f6f0e2', (c, W, H) => { c.font = `bold 32px ${HAND}`; c.fillText('TO DO', 20, 46); c.font = `25px ${HAND}`; ['fix snow', 'noodles', 'tease piggy', 'be amazing', 'sleep (alone)'].forEach((t, i) => { const y = 92 + i * 44; c.strokeRect(20, y - 19, 20, 20); c.fillText(t, 54, y); if (i === 1 || i === 3) { c.strokeStyle = '#c2332c'; c.lineWidth = 5; c.beginPath(); c.moveTo(20, y - 12); c.lineTo(30, y); c.lineTo(46, y - 26); c.stroke(); c.strokeStyle = '#2b2a30'; c.lineWidth = 2; } }); c.fillRect(54, H - 38, 0, 0); }, fx + 0.12, 1.02, -0.04);
  note(0.2, 0.15, '#bfe3e0', (c, W, H) => { c.lineWidth = 7; c.strokeStyle = '#d2708a'; c.beginPath(); c.arc(W / 2, H / 2 + 8, 56, 0, 7); c.stroke(); c.beginPath(); c.ellipse(W / 2, H / 2 + 22, 24, 17, 0, 0, 7); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.arc(W / 2 + s * 22, H / 2 - 12, 5, 0, 7); c.fill(); c.beginPath(); c.moveTo(W / 2 + s * 30, 44); c.lineTo(W / 2 + s * 58, 24); c.lineTo(W / 2 + s * 52, 62); c.stroke(); } }, fx + 0.24, 1.5, -0.08);
  door.add(dk.build());
  k.box([0.34, 0.1, 0.24], '#b28a58', { at: [fx - 0.1, 1.87, fz] }).cyl(0.09, 0.07, 0.1, CREAM, { at: [fx + 0.24, 1.87, fz] }); for (const [i, c] of [RED, GOLD, '#8fae4a'].entries()) k.ball(0.045, c, { at: [fx + 0.2 + i * 0.045, 1.94, fz + 0.03 * (i % 2)] });
  // what day it is, more or less
  const cal = picture(256, 300, 0.36, 0.42, (c, W, H) => { c.fillStyle = '#f8f1e2'; c.fillRect(0, 0, W, H); c.fillStyle = '#c2413a'; c.fillRect(0, 0, W, 62); c.fillStyle = '#fff'; c.font = 'bold 32px "Arial Black",sans-serif'; c.textAlign = 'center'; c.fillText('SNOW', W / 2, 44); c.strokeStyle = '#8d857a'; c.lineWidth = 2; for (let i = 0; i < 35; i++) { const px = 12 + (i % 7) * 33, py = 74 + Math.floor(i / 7) * 43; c.strokeRect(px, py, 33, 43); if (i < 19) { c.strokeStyle = '#c2413a'; c.lineWidth = 4; c.beginPath(); c.moveTo(px + 6, py + 8); c.lineTo(px + 27, py + 35); c.moveTo(px + 27, py + 8); c.lineTo(px + 6, py + 35); c.stroke(); c.strokeStyle = '#8d857a'; c.lineWidth = 2; } } });
  cal.rotation.z = -0.03; b.hang(cal, 1.18, 1.95, wall + 0.02);

  // her apron, on the side of the shelf wall
  const ax = 1.17, ay = 1.12; k.ball(0.02, GOLD, { at: [ax, ay + 0.33, wall + 0.12], mat: 'metal' }).box([0.36, 0.5, 0.03], RED, { skin: 'cloth', at: [ax, ay - 0.08, wall + 0.12], vary: 0.03 }).box([0.24, 0.2, 0.03], RED, { skin: 'cloth', at: [ax, ay + 0.2, wall + 0.12], vary: 0.03 }).pipe([[ax - 0.1, ay + 0.29, wall + 0.13], [ax, ay + 0.35, wall + 0.14], [ax + 0.1, ay + 0.29, wall + 0.13]], 0.008, CREAM);
  b.hang(picture(220, 200, 0.32, 0.29, (c, W, H) => { c.fillStyle = '#a63d2f'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff3dc'; c.textAlign = 'center'; c.font = 'bold 40px Georgia,serif'; c.fillText('KISS', W / 2, 50); c.fillText('THE CHEF', W / 2, 96); c.font = `23px ${HAND}`; c.fillText('(she can\'t cook,', W / 2, 140); c.fillText('kiss her anyway)', W / 2, 172); }), ax, ay - 0.08, wall + 0.138);

  // the table: tonight's dinner, last night's too, and a place for you
  const tx = 0.45, tz = -0.42; b.put(F.round(0.56, PLANK, 0.72), tx, 0, tz); const ty = 0.72;
  noodles(k, tx - 0.22, ty, tz + 0.12, ORANGE, true); noodles(k, tx - 0.36, ty, tz - 0.08, RED, false); F.cup(k, tx + 0.05, ty, tz + 0.3, TEAL); b.steam(tx + 0.05, ty + 0.09, tz + 0.3, 0.04, 0.13, 0.2); F.cup(k, tx + 0.36, ty, tz - 0.16, CREAM);
  k.cyl(0.11, 0.08, 0.014, CREAM, { skin: 'enamel', at: [tx + 0.02, ty + 0.008, tz - 0.22] }).box([0.09, 0.09, 0.016], '#c98f4c', { at: [tx, ty + 0.026, tz - 0.22], rot: [-1.5, 0, 0.3] });
  for (const s of [-1, 1]) k.box([0.15, 0.012, 0.2], '#f6f0e2', { at: [tx + 0.2 + s * 0.076, ty + 0.012, tz + 0.1], rot: [0, 0, s * 0.05] }); for (let i = 0; i < 5; i++) k.box([0.1, 0.002, 0.005], i ? '#8b98a3' : ORANGE, { at: [tx + 0.125, ty + 0.021, tz + 0.03 + i * 0.03] }); k.cyl(0.006, 0.006, 0.15, GOLD, { at: [tx + 0.28, ty + 0.03, tz + 0.12], rot: [Math.PI / 2, 0, 0.6] });
  b.put(F.chair(WOOD, '#e79aa9'), tx + 0.82, 0, tz - 0.12, -1.25);
  const tag = picture(200, 80, 0.24, 0.096, (c, W, H) => { c.fillStyle = '#f7e58f'; c.fillRect(0, 0, W, H); c.fillStyle = '#23151a'; c.textAlign = 'center'; c.font = `bold 46px ${HAND}`; c.fillText('PIGGY', W / 2, 56); }); tag.material.side = THREE.DoubleSide; tag.rotation.set(0.1, -1.25, 0, 'YXZ'); tag.position.set(tx + 1.0, 0.8, tz - 0.17); b.group.add(tag); tag.position.x -= 0.02;

  // the sofa, slept on
  const ox = -1.95, oz = -0.55; b.put(F.sofa(1.5, '#8a4f3a', null), ox, 0, oz, 0.95);
  b.put((q) => {
    const sheet = (w, from, to, up) => { const g = new THREE.PlaneGeometry(w, to - from, 30, Math.max(2, Math.round((to - from) * 26))).rotateX(-Math.PI / 2), p = g.attributes.position; // thrown over the seat, hanging down in front
      for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getZ(i) + (from + to) / 2, over = Math.max(0, v - 0.2); p.setXYZ(i, u, up + 0.625 + 0.016 * Math.sin(u * 9 + v * 5) + 0.012 * Math.sin(v * 13) + 0.3 * Math.max(0, -v - 0.3) - over * 0.85, Math.min(v, 0.26) + 0.2 + (over ? up + 0.03 * Math.sin(u * 12) : 0)); }
      g.computeVertexNormals(); return g; };
    q.add(sheet(0.98, -0.42, 0.575, 0), '#d9a441', { at: [0.05, 0, 0] });
    for (let i = 0; i < 5; i++) q.add(sheet(0.98, -0.3 + i * 0.17, -0.26 + i * 0.17, 0.005), [CREAM, RED][i % 2], { skin: 'cloth', at: [0.05, 0, 0] });
    q.add(new THREE.SphereGeometry(0.5, 12, 8), CREAM, { at: [-0.5, 0.64, 0.02], rot: [0.9, 0, 0.4], scale: [0.42, 0.17, 0.42], vary: 0.03 });
  }, ox, 0, oz, 0.95);
  k.box([0.42, 0.3, 0.34], PLANK, { at: [-1.05, 0.16, 0.12], rot: [0, 0.3, 0] }).box([0.2, 0.03, 0.15], TEAL, { at: [-1.1, 0.33, 0.1], rot: [0, 0.7, 0] }).box([0.2, 0.03, 0.15], RED, { at: [-1.09, 0.36, 0.1], rot: [0, 0.2, 0] }); F.cup(k, -0.95, 0.31, 0.2, '#e79aa9');
  k.box([0.21, 0.02, 0.29], '#f6f0e2', { at: [-0.55, 0.015, -0.05], rot: [0, 0.5, 0] }).box([0.21, 0.02, 0.29], '#e8eef0', { at: [-0.4, 0.02, -0.28], rot: [0, -0.3, 0] });
  b.put(F.rug(1.7, 1.2, TEAL, CREAM, ORANGE), -1.0, 0, -0.2, 0.12);

  k.cyl(0.008, 0.008, 0.62, '#1c1c20', { at: [tx, 2.74, tz] }).cyl(0.25, 0.06, 0.18, ORANGE, { at: [tx, 2.36, tz], sides: 16, open: true }).ball(0.06, '#ffe3ae', { at: [tx, 2.3, tz], mat: 'glow', vary: 0 });
  b.fairy([[-2.55, 2.74, BACK + 0.28], [-0.85, 2.8, BACK + 0.28], [0.85, 2.8, BACK + 0.28], [2.55, 2.72, BACK + 0.28]]);
  b.scene.add(new THREE.HemisphereLight(0xb9c4de, 0x74513c, 0.95));
  b.lamp(0.1, 2.8, 1.25, -0.1, -0.9, 34, 0xffdcaa, 1.0);
  b.glowAt(tx, 2.1, tz, 0xffc98a, 2.2, 3); b.glowAt(cx, 1.55, BACK + 0.75, 0xffb870, 2.6, 3.2);

  b.item('cocoa', 'Cocoa', [bx, by + 0.22, cz], [0.26, 0.48, 0.26], () => { cocoa.more = 2.2; });
  b.item('kettle', 'Kettle', [kx + 0.04, top + 0.13, cz - 0.05], [0.38, 0.3, 0.28]);
  b.item('dishes', 'Washing-up', [sx + 0.05, top + 0.12, cz + 0.02], [0.66, 0.34, 0.4]);
  b.item('noodles', 'Noodles', [cx - 0.99, sy + 0.19, BACK + 0.2], [0.44, 0.38, 0.24]);
  b.item('mugs', 'Mugs', [cx - 0.12, sy - 0.12, BACK + 0.28], [1.9, 0.2, 0.16]);
  b.item('fridge', 'Fridge', [fx, 0.95, fz + 0.02], [0.84, 1.8, 0.7]);
  b.item('calendar', 'Calendar', [1.18, 1.95, wall], [0.38, 0.44, 0.08]);
  b.item('yourchair', 'Your chair', [tx + 0.86, 0.5, tz - 0.12], [0.5, 1.0, 0.5]);
  b.item('dinner', 'Dinner', [tx - 0.25, ty + 0.1, tz + 0.04], [0.34, 0.26, 0.34]);
  b.item('apron', 'Apron', [ax, ay + 0.05, wall + 0.12], [0.4, 0.62, 0.12]);
  // a friend's guitar, a string short; and a game of cards nobody finished
  b.put((q) => { q.cyl(0.19, 0.19, 0.09, '#c98f4c', { at: [0, 0.2, 0], rot: [Math.PI / 2, 0, 0], sides: 18 }).cyl(0.145, 0.145, 0.09, '#c98f4c', { at: [0, 0.44, 0], rot: [Math.PI / 2, 0, 0], sides: 18 }).cyl(0.055, 0.055, 0.094, '#23151a', { at: [0, 0.36, 0], rot: [Math.PI / 2, 0, 0], sides: 14 }).box([0.11, 0.02, 0.1], DARK, { at: [0, 0.16, 0] }).box([0.05, 0.56, 0.035], DARK, { at: [0, 0.82, 0.035] }).box([0.085, 0.14, 0.03], WOOD, { at: [0, 1.15, 0.03] }); for (let i = 0; i < 5; i++) q.box([0.003, 0.94, 0.003], CREAM, { at: [-0.018 + i * 0.008, 0.64, 0.06] }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) q.ball(0.012, GOLD, { at: [s * 0.055, 1.11 + i * 0.04, 0.03] }); q.box([0.07, 0.05, 0.01], RED, { at: [0.09, 0.14, 0.05], rot: [0, 0, 0.4] }); }, -1.02, 0.02, -1.2, 0.12, -0.2);
  for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.25; k.box([0.06, 0.003, 0.09], '#fbf8f0', { at: [tx - 0.12 + 0.09 * Math.sin(a), ty + 0.004 + i * 0.002, tz + 0.42 - 0.09 * Math.cos(a)], rot: [0, -a, 0], vary: 0.01 }).box([0.018, 0.001, 0.022], i % 2 ? '#c2332c' : '#23151a', { at: [tx - 0.12 + 0.09 * Math.sin(a), ty + 0.007 + i * 0.002, tz + 0.42 - 0.09 * Math.cos(a)], rot: [0, 0.785 - a, 0] }); } k.box([0.06, 0.03, 0.09], '#a8324a', { at: [tx - 0.02, ty + 0.017, tz + 0.06], rot: [0, 0.4, 0] });
  // cabbages. Hers, she says, in a voice
  { const u = 1.1, z = BACK + 0.42; k.box([0.42, 0.24, 0.02], PLANK, { at: [u, 0.13, z + 0.17] }).box([0.42, 0.24, 0.02], PLANK, { at: [u, 0.13, z - 0.17] }).box([0.02, 0.24, 0.34], WOOD, { at: [u - 0.21, 0.13, z] }).box([0.02, 0.24, 0.34], WOOD, { at: [u + 0.21, 0.13, z] }); for (const [i, [a, c, e]] of [[-0.11, 0.24, 0.05], [0.09, 0.25, 0.06], [0, 0.26, -0.08], [-0.01, 0.39, 0]].entries()) for (let j = 0; j < 3; j++) k.ball(0.1 - j * 0.012, ['#8fc25a', '#a9d36e', '#7db24c'][(i + j) % 3], { at: [u + a + 0.012 * j, c + 0.012 * j, z + e + 0.014 * j], rot: [j, i, j], vary: 0.12 });
    b.hang(picture(240, 70, 0.34, 0.1, (c, W, H) => { c.fillStyle = '#f0dcae'; c.fillRect(0, 0, W, H); c.fillStyle = '#6b2f1c'; c.textAlign = 'center'; c.font = `bold 34px ${HAND}`; c.fillText('MY CABBAGES!', W / 2, 47, W - 16); }), u, 0.13, z + 0.183); b.item('cabbages', 'Cabbages', [u, 0.26, z], [0.46, 0.5, 0.4]); }
  b.item('guitar', 'A guitar', [-1.02, 0.6, -1.3], [0.42, 1.2, 0.34]);
  b.item('cards', 'Cards', [tx - 0.08, ty + 0.03, tz + 0.32], [0.3, 0.08, 0.22]);
  b.item('sofa', 'Sofa', [ox, 0.45, oz], [1.35, 0.9, 1.3]);
  { const m = mop(); m.rotation.set(-0.14, 0.4, 0.05, 'YXZ'); b.hang(m, -0.74, 0, -1.28).rotation.y = 0.25; }
  // what she is a fan of
  poster(b, 'fallout', -1.14, 2.44, 0.88); poster(b, 'south', -0.81, 2.45, 0.88); poster(b, 'titans', -0.48, 2.43, 0.88); poster(b, 'college', -0.15, 2.45, 0.88); poster(b, 'avatar', 0.18, 2.44, 0.88);
  telly(b, -2.12, 1.9); toy(b, 'reactor', -0.74, top, cz, 0.1); toy(b, 'pizzabear', -1.02, top, cz + 0.04, 0.2, 1.05);
  // what Lily gets up to in here: stirs something, looks round at you, then goes and sorts the fridge, which never stays sorted
  k.cyl(0.13, 0.08, 0.1, '#e79aa9', { at: [-0.16, top + 0.05, cz + 0.16], sides: 18 }).cyl(0.115, 0.115, 0.01, '#7a4a36', { at: [-0.16, top + 0.092, cz + 0.16], sides: 18 });
  const pots = [[fx - 0.24, 0.51, RED], [fx - 0.26, 1.37, GOLD]].map(([u, y, c]) => { const q = new Kit(); q.cyl(0.06, 0.06, 0.13, c, { at: [0, 0.065, 0] }).cyl(0.063, 0.063, 0.025, CREAM, { at: [0, 0.14, 0] }); return b.hang(q.build(), u, y, fz + 0.06); }), shelf = pots.map((p) => p.position.clone()), empty = new THREE.Vector3(fx - 0.24, 0.93, fz + 0.06), held = new THREE.Vector3();
  const { smoothstep: ease, lerp } = THREE.MathUtils, HERE = [-0.36, -1.24], THERE = [1.4, -1.0], IN = 3.05, OUT = 2.55, LOOP = 31;
  const walk = (u, spot) => { spot.x = lerp(HERE[0], THERE[0], u); spot.z = lerp(HERE[1], THERE[1], ease(u, 0.6, 1)); };
  b.spot = { x: HERE[0], y: 0, z: HERE[1], turn: IN, stance: 'stir',
    idle: (t) => t % LOOP < 12, pause: (t) => (Math.floor(t / LOOP) + (t % LOOP > 13 ? 1 : 0)) * LOOP + 10, // at the counter, and free to talk
    act(t, guide) {
      const u = t % LOOP, open = ease(u, 16.6, 17.6) * (1 - ease(u, 25.4, 26.2)); this.walking = false;
      door.rotation.y = 1.75 * open; cold.intensity = 2.2 * open;
      if (u < 13) { walk(0, this); this.turn = IN; this.stance = (u > 6 && u < 9.6) || (guide.talking && u > 1) ? 'round' : 'stir'; }
      else if (u < 16) { const k = ease(u, 13, 16); walk(k, this); this.walking = true; this.turn = lerp(lerp(IN, Math.PI / 2, ease(u, 13, 13.6)), OUT, ease(u, 15.3, 16)); }
      else if (u < 26.4) { walk(1, this); this.turn = OUT; this.stance = u < 17.4 || u > 25.2 ? 'handle' : u < 19.4 ? 'low' : u < 21.4 ? 'high' : u < 23.6 ? 'mid' : 'round'; }
      else { const k = 1 - ease(u, 26.4, 29.6); walk(k, this); this.walking = true; this.turn = lerp(lerp(OUT, 1.5 * Math.PI, ease(u, 26.4, 27)), IN, ease(u, 28.8, 29.6)); if (u > 29.6) this.walking = false; this.stance = 'stir'; }
      // the two jars change places, by way of the shelf in the middle; next time round they change back
      const hand = guide.hand; if (!hand) return; b.group.worldToLocal(hand.getWorldPosition(held)); held.y -= 0.04; held.z -= 0.05;
      const [p, q] = Math.floor(t / LOOP) % 2 ? [pots[1], pots[0]] : pots, go = (o, a, c, s, e) => { o.position.copy(a).lerp(held, ease(u, s, s + 0.35)); if (u > e) o.position.copy(held).lerp(c, ease(u, e, e + 0.35)); };
      if (u < 18.4) { p.position.copy(shelf[0]); q.position.copy(shelf[1]); } else if (u < 20.3) { go(p, shelf[0], empty, 18.5, 19.7); } else if (u < 22.1) go(q, shelf[1], shelf[0], 20.4, 21.6); else go(p, empty, shelf[1], 22.2, 23.2);
    } };
  return b.done();
}
