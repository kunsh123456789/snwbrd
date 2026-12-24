import * as THREE from 'three';
import { Kit, picture, rnd } from './Kit.js';
import { Bay, BACK, HAND } from './Bay.js';
import * as F from '../../resort/rooms/furniture.js';
import { poster, toy, hailMary, eridian, beetles, creeper } from './fandom.js';
import { RUNS } from '../../resort/runs.js';

const { WOOD, DARK, PLANK, IRON, CREAM, RED, TEAL, GOLD, STEEL } = F, ORANGE = '#d9693a', M = { mat: 'metal' };

/** Lily's snow machine, small enough for a table. The same one as movie/Machine.js. `fan` is left out, to turn by itself. */
function model(k) {
  k.cyl(0.21, 0.21, 0.03, DARK, { at: [0, 0.015, 0], sides: 18 });
  for (const s of [-1, 1]) for (const q of [-1, 1]) k.pipe([[s * 0.13, 0.03, q * 0.13], [s * 0.055, 0.3, q * 0.055]], 0.008, STEEL, M);
  const z = { rot: [Math.PI / 2, 0, 0], sides: 14 };
  k.box([0.2, 0.012, 0.2], IRON, { at: [0, 0.3, 0] }).cyl(0.066, 0.066, 0.08, TEAL, { at: [0, 0.4, 0.02], ...z }).cyl(0.052, 0.064, 0.08, CREAM, { at: [0, 0.4, -0.06], ...z }).ball(0.05, ORANGE, { at: [0, 0.4, -0.11], scale: [1, 1, 0.7] }).cyl(0.064, 0.086, 0.07, ORANGE, { at: [0, 0.4, 0.095], ...z, open: true }).cyl(0.06, 0.08, 0.068, '#23262c', { at: [0, 0.4, 0.094], ...z }).torus(0.086, 0.007, CREAM, { at: [0, 0.4, 0.13] });
  for (const s of [-1, 1]) k.cyl(0.021, 0.021, 0.09, s > 0 ? ORANGE : CREAM, { at: [s * 0.084, 0.43, -0.025], ...z }).box([0.02, 0.08, 0.1], IRON, { at: [s * 0.07, 0.34, 0.015], rot: [0, 0, s * 0.3] });
  k.cyl(0.018, 0.018, 0.03, '#7fd6ff', { at: [0, 0.48, 0.02], mat: 'glow' }).cyl(0.014, 0.018, 0.08, IRON, { at: [-0.025, 0.49, -0.05] });
}

/** Where she is working out what her machine did to the snow, and where its pieces came down. */
export function study(x) {
  const b = new Bay(x, 2.8, { floor: 'stone', wall: '#5f7f80' }), { k, glass } = b, wall = BACK + 0.06;

  // the mountain, pinned and strung
  const mw = 1.9, mh = 1.08, mx = -0.75, my = 1.99;
  const spots = [[0.2, 0.33], [0.43, 0.22], [0.36, 0.55], [0.63, 0.42], [0.8, 0.3], [0.74, 0.68]];
  const map = picture(1024, 646, mw, mh, (c, W, H) => {
    c.fillStyle = '#ece2c8'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(150,120,80,${rnd(0.015, 0.05)})`; c.beginPath(); c.ellipse(rnd(0, W), rnd(0, H), rnd(30, 150), rnd(20, 70), rnd(0, 3), 0, 7); c.fill(); }
    c.fillStyle = '#d3dde0'; c.strokeStyle = '#6a7b84'; c.lineWidth = 4; c.beginPath(); c.moveTo(30, 560); c.lineTo(180, 300); c.lineTo(250, 350); c.lineTo(450, 70); c.lineTo(560, 230); c.lineTo(640, 180); c.lineTo(800, 390); c.lineTo(860, 340); c.lineTo(1000, 560); c.closePath(); c.fill(); c.stroke();
    c.lineWidth = 1.5; c.strokeStyle = 'rgba(90,110,120,.45)'; for (let i = 1; i < 8; i++) { c.beginPath(); for (let u = 0; u <= 40; u++) { const px = 60 + u * 22.5, py = 560 - i * 52 * Math.sin((u / 40) * Math.PI) - 14 * Math.sin(u * 0.7 + i); u ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
    c.lineWidth = 8; c.lineCap = 'round'; RUNS.forEach((r, i) => { const k = [0, 1, 2, -1.1, 3.2, -1.9, 3.9, -2.6][i]; c.strokeStyle = r.color; c.setLineDash(r.off ? [14, 14] : []); c.beginPath(); c.moveTo(450 + (k - 1) * (k > 2 ? 85 : 50), 170 + Math.abs(k) * 26); c.bezierCurveTo(330 + k * 150, 290, 560 + (k - 1) * 60, 400, 500 + (k - 1) * 90, 545); c.stroke(); c.fillStyle = r.color; c.font = `bold 25px ${HAND}`; c.fillText(r.name, [250, 470, 640, 110, 700][i], [460, 505, 478, 520, 405][i]); });
    c.strokeStyle = '#23262c'; c.lineWidth = 3; c.setLineDash([8, 7]); c.beginPath(); c.moveTo(520, 555); c.lineTo(455, 120); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#7a4a36'; for (const u of [470, 505, 540]) { c.fillRect(u, 566, 24, 18); c.beginPath(); c.moveTo(u - 5, 567); c.lineTo(u + 12, 551); c.lineTo(u + 29, 567); c.fill(); } c.font = `24px ${HAND}`; c.fillText('us', 578, 586);
    c.fillStyle = '#c2332c'; c.strokeStyle = '#c2332c'; c.lineWidth = 6; for (const [u, v] of spots) { const px = u * W, py = v * H; c.beginPath(); c.arc(px, py, 26, 0.3, 6.2); c.stroke(); } c.font = `bold 34px ${HAND}`; c.fillText('?', 250, 180); c.fillText('?', 850, 250); c.fillText('here??', 770, 520); c.fillText('WHERE ARE MY PIECES', 40, 54);
  });
  b.hang(map, mx, my, wall + 0.02); k.box([mw + 0.1, mh + 0.1, 0.03], WOOD, { at: [mx, my, wall] });
  const at = ([u, v]) => [mx - mw / 2 + u * mw, my + mh / 2 - v * mh, wall + 0.06];
  spots.forEach((p, i) => { const q = at(p); k.cyl(0.004, 0.004, 0.04, STEEL, { at: [q[0], q[1], q[2] - 0.02], rot: [Math.PI / 2, 0, 0] }).ball(0.018, [RED, GOLD, TEAL][i % 3], { at: q }); if (i) k.pipe([at(spots[i - 1]), q], 0.004, RED); });
  let layer = 0;
  const slip = (t, sx, sy, r, paper) => { const p = picture(180, 130, 0.22, 0.16, (c, W, H) => { c.fillStyle = paper; c.fillRect(0, 0, W, H); c.fillStyle = '#23262c'; c.font = `bold 27px ${HAND}`; c.textAlign = 'center'; t.forEach((l, i) => c.fillText(l, W / 2, H / 2 + 10 + (i - (t.length - 1) / 2) * 34)); }); p.rotation.z = r; b.hang(p, sx, sy, wall + 0.05 + 0.002 * layer++); };
  slip(['why is it', 'BLUE'], -1.78, 2.42, 0.1, '#f7e58f'); slip(['too shiny'], -1.8, 1.62, -0.08, '#f2b8c4'); slip(['not my', 'fault'], 0.28, 1.6, 0.07, '#bfe3e0'); slip(['ok a bit', 'my fault'], 0.36, 1.45, -0.09, '#f7e58f');

  // how it was put together
  const plan = picture(560, 720, 0.82, 1.05, (c, W, H) => {
    c.fillStyle = '#23527e'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(200,225,245,.16)'; c.lineWidth = 1; for (let i = 0; i < W; i += 28) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, H); c.stroke(); } for (let i = 0; i < H; i += 28) { c.beginPath(); c.moveTo(0, i); c.lineTo(W, i); c.stroke(); }
    c.strokeStyle = c.fillStyle = '#e4f1fa'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeRect(14, 14, W - 28, H - 28);
    c.strokeRect(170, 190, 110, 120); c.strokeRect(280, 200, 90, 100); c.beginPath(); c.arc(370, 250, 48, -1.57, 1.57); c.stroke(); c.beginPath(); c.moveTo(170, 190); c.lineTo(80, 155); c.lineTo(80, 345); c.lineTo(170, 310); c.stroke(); c.beginPath(); c.ellipse(80, 250, 20, 95, 0, 0, 7); c.stroke(); c.strokeRect(225, 150, 40, 40); c.beginPath(); c.moveTo(310, 200); c.lineTo(310, 130); c.lineTo(345, 130); c.stroke();
    c.beginPath(); c.moveTo(160, 330); c.lineTo(110, 640); c.moveTo(340, 330); c.lineTo(390, 640); for (let i = 0; i < 4; i++) { c.moveTo(152 - i * 12, 380 + i * 65); c.lineTo(360 + i * 11, 445 + i * 62); c.moveTo(348 + i * 12, 380 + i * 65); c.lineTo(140 - i * 11, 445 + i * 62); } c.stroke();
    c.font = `bold 38px ${HAND}`; c.fillText('SNOW MACHINE', 60, 80); c.font = `25px ${HAND}`; c.fillText('fan', 40, 385); c.fillText('drum', 190, 258); c.fillText('45 m', 420, 520); c.fillStyle = '#ffb27d'; c.fillText('do NOT press', 385, 130); c.fillText('v2: less boom', 330, 685);
  });
  plan.rotation.z = -0.015; b.hang(plan, 1.1, 2.06, wall + 0.015); for (const s of [-1, 1]) k.box([0.1, 0.035, 0.004], '#e8dcae', { at: [1.1 + s * 0.38, 2.56, wall + 0.022], rot: [0, 0, s * 0.7] });

  const cheek = picture(200, 130, 0.27, 0.175, (c, W, H) => { c.fillStyle = '#f2b8c4'; c.fillRect(0, 0, W, H); c.fillStyle = '#2c4fa8'; c.textAlign = 'center'; c.font = 'italic 27px Georgia,serif'; c.fillText('have you tried', W / 2, 52); c.fillText('your pockets?', W / 2, 90); }); // in somebody else's writing
  cheek.rotation.z = 0.08; b.hang(cheek, 0.78, 1.63, wall + 0.03);

  // her desk, somewhere under there
  const dx = -0.75, dz = BACK + 0.62, top = 0.78; b.put(F.table(1.9, 0.78, PLANK, top), dx, 0, dz);
  k.box([0.44, 0.58, 0.62], WOOD, { at: [dx + 0.66, 0.4, dz] }); for (const y of [0.56, 0.32]) k.box([0.38, 0.2, 0.03], '#8f6340', { at: [dx + 0.66, y, dz + 0.32] }).ball(0.018, GOLD, { at: [dx + 0.66, y, dz + 0.345], ...M });
  for (let i = 0; i < 16; i++) k.box([0.21, 0.004, 0.29], ['#f6f0e2', '#e8eef0', '#f7ecc9'][i % 3], { at: [dx - 0.55 + rnd(0, 1.15), top + 0.004 + i * 0.0045, dz + rnd(-0.12, 0.2)], rot: [0, rnd(-0.9, 0.9), 0], vary: 0.02 });
  for (let i = 0; i < 9; i++) k.box([0.23, 0.032, 0.17], [RED, TEAL, GOLD, '#7a5aa6', CREAM][i % 5], { at: [dx - 0.78 + 0.02 * Math.sin(i * 2), top + 0.02 + i * 0.034, dz - 0.18], rot: [0, 0.18 * Math.sin(i * 1.7), 0] }).box([0.22, 0.021, 0.173], '#efe6d6', { at: [dx - 0.774, top + 0.02 + i * 0.034, dz - 0.18], rot: [0, 0.18 * Math.sin(i * 1.7), 0] }); F.cup(k, dx - 0.78, top + 0.31, dz - 0.18, ORANGE);
  F.cup(k, dx - 0.6, top + 0.03, dz + 0.24, CREAM); F.cup(k, dx + 0.83, top, dz + 0.22, TEAL); F.cup(k, dx + 0.72, top, dz + 0.05, '#e79aa9'); F.cup(k, dx + 0.855, top, dz - 0.05, GOLD);
  // the microscope, with some snow under it
  const ux = dx - 0.12, uz = dz + 0.05, uy = top + 0.07; k.box([0.17, 0.03, 0.22], IRON, { at: [ux, uy, uz], ...M }).box([0.05, 0.26, 0.05], IRON, { at: [ux, uy + 0.14, uz - 0.08], ...M }).box([0.14, 0.015, 0.13], '#1d2226', { at: [ux, uy + 0.1, uz + 0.01] }).cyl(0.026, 0.026, 0.2, CREAM, { at: [ux, uy + 0.27, uz], rot: [0.35, 0, 0] }).cyl(0.032, 0.026, 0.05, GOLD, { at: [ux, uy + 0.38, uz + 0.04], rot: [0.35, 0, 0], ...M }).cyl(0.012, 0.018, 0.06, GOLD, { at: [ux, uy + 0.155, uz - 0.03], ...M }).box([0.05, 0.008, 0.025], '#a9e4ff', { at: [ux, uy + 0.112, uz + 0.005], mat: 'glow' }); for (const s of [-1, 1]) k.cyl(0.024, 0.024, 0.02, GOLD, { at: [ux + s * 0.035, uy + 0.09, uz - 0.08], rot: [0, 0, Math.PI / 2], ...M });
  // a lamp bent over the papers
  const lx = dx + 0.42, lz = dz - 0.2; k.cyl(0.08, 0.07, 0.025, TEAL, { at: [lx, top + 0.07, lz] }).pipe([[lx, top + 0.08, lz], [lx + 0.1, top + 0.32, lz], [lx - 0.1, top + 0.5, lz + 0.1]], 0.009, GOLD, M).cyl(0.085, 0.03, 0.11, TEAL, { at: [lx - 0.13, top + 0.46, lz + 0.13], rot: [-0.25, 0, -0.35], open: true, sides: 14 }).ball(0.034, '#fff0cf', { at: [lx - 0.14, top + 0.43, lz + 0.14], mat: 'glow' });
  // from the auction (story/errands.js): what she paid for him, two coins, sticking out of her drawer
  b.receipt = picture(110, 170, 0.11, 0.17, (c, W, H) => { c.fillStyle = '#fbf7ec'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, H - 8); for (let i = 10; i >= 0; i--) c.lineTo(i * 11, H - (i % 2 ? 0 : 8)); c.fill(); c.fillStyle = '#b9b2a2'; for (let i = 0; i < 4; i++) c.fillRect(16, 78 + i * 13, [78, 60, 70, 44][i], 5); for (const s of [-1, 1]) { c.fillStyle = '#d9a52e'; c.beginPath(); c.arc(W / 2 + s * 21, 40, 17, 0, 7); c.fill(); c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(W / 2 + s * 21 - 2, 38, 11, 0, 7); c.fill(); } });
  k.box([0.42, 0.11, 0.3], WOOD, { at: [dx - 0.62, top - 0.115, dz + 0.26] }).box([0.4, 0.1, 0.025], '#8f6340', { at: [dx - 0.62, top - 0.115, dz + 0.425] }).ball(0.016, GOLD, { at: [dx - 0.62, top - 0.115, dz + 0.447], ...M });
  b.receipt.scale.setScalar(1.15); b.receipt.rotation.set(-0.1, 0, 0.1); b.hang(b.receipt, dx - 0.72, top - 0.14, dz + 0.45); b.receipt.visible = false;
  b.item('receipt', 'Receipt', [dx - 0.72, top - 0.14, dz + 0.46], [0.17, 0.24, 0.06]); b.items.at(-1).there = () => b.receipt.visible;
  // her chair: the spare coat over the back, a cushion, pushed out as she left it
  const q = new Kit(); { q.cyl(0.03, 0.03, 0.36, IRON, { at: [0, 0.24, 0], ...M }).box([0.46, 0.07, 0.44], TEAL, { skin: 'cloth', at: [0, 0.46, 0] }).add(new THREE.SphereGeometry(0.5, 12, 8), ORANGE, { skin: 'cloth', at: [0, 0.52, 0], scale: [0.42, 0.13, 0.4], vary: 0.04 }).box([0.42, 0.42, 0.06], TEAL, { skin: 'cloth', at: [0, 0.82, -0.23], rot: [-0.1, 0, 0] }).box([0.05, 0.3, 0.03], IRON, { at: [0, 0.6, -0.24] }); for (let i = 0; i < 5; i++) { const a = i * 1.257; q.pipe([[0, 0.08, 0], [0.26 * Math.cos(a), 0.06, 0.26 * Math.sin(a)]], 0.018, IRON, M).ball(0.03, '#1c1c20', { at: [0.27 * Math.cos(a), 0.03, 0.27 * Math.sin(a)] }); }
    q.box([0.5, 0.56, 0.035], '#f4f1ea', { at: [0, 0.76, -0.285], rot: [-0.08, 0, 0.03], vary: 0.03 }).box([0.5, 0.05, 0.13], '#f4f1ea', { at: [0, 1.04, -0.25], vary: 0.03 }).box([0.48, 0.2, 0.03], '#f4f1ea', { at: [0, 0.95, -0.195], rot: [-0.1, 0, 0], vary: 0.03 }); for (const s of [-1, 1]) q.box([0.12, 0.5, 0.09], '#f4f1ea', { at: [s * 0.27, 0.78, -0.22], rot: [0.06, 0, s * 0.12], vary: 0.03 }).box([0.125, 0.05, 0.095], ORANGE, { at: [s * 0.302, 0.55, -0.205], rot: [0.06, 0, s * 0.12] }); } const chair = b.hang(q.build(), 0, 0, 0); // it rolls about the room, and round
  const AWAY = new THREE.Vector3(0.62, 0, -1.0), roll = (t) => { const u = t * 0.32; chair.position.set(-0.42 + 0.46 * Math.sin(u), 0, -0.72 + 0.1 * Math.sin(2 * u)); const lap = (t % 17) / 3.2, s = Math.min(1, lap); chair.rotation.y = 0.42 * Math.sin(u + 1.1) + 2 * Math.PI * s * s * (3 - 2 * s); }; roll(0); let clock = 0; b.ticks.push((t, dt) => { if (b.idle) { chair.position.lerp(AWAY, 1 - Math.exp(-8 * dt)); return; } clock += dt; roll(clock); }); b.pause = (yes) => { b.idle = yes; }; // out of her way while she is on her feet

  // the cold cabinet: snow from everywhere, one jar of it wrong
  const gx = 2.12, gz = BACK + 0.42, tags = ['POWDER', 'ICE', 'SLUSH', 'CRUST', 'YELLOW', '???'];
  k.box([1.0, 1.72, 0.05], '#1b3b4a', { at: [gx, 0.92, gz - 0.27], vary: 0.02 }); for (const s of [-1, 1]) k.box([0.05, 1.72, 0.56], '#d5dee0', { at: [gx + s * 0.5, 0.92, gz], vary: 0.02 }); for (const y of [0.06, 1.8]) k.box([1.06, 0.1, 0.6], '#d5dee0', { at: [gx, y, gz], vary: 0.02 }); k.box([0.94, 0.02, 0.03], '#c9f1ff', { at: [gx, 1.735, gz + 0.22], mat: 'glow', vary: 0 });
  const odd = [];
  for (const [r, y] of [0.13, 0.66, 1.2].entries()) {
    if (r) k.box([0.95, 0.02, 0.5], '#9fb4bb', { at: [gx, y - 0.01, gz - 0.01] });
    for (let i = 0; i < 2; i++) { const n = r * 2 + i, jx = gx - 0.23 + i * 0.46, h = 0.26, wrong = n === 5;
      if (!wrong) k.cyl(0.115, 0.115, h * [0.75, 0.6, 0.35, 0.65, 0.5][n], ['#ffffff', '#a9dcf2', '#c3ced2', '#e6edf0', '#f0de7c'][n], { at: [jx, y + h * [0.375, 0.3, 0.175, 0.325, 0.25][n] + 0.01, gz], sides: 14, vary: 0.03 }); else { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.075, 1), new THREE.MeshBasicMaterial({ color: '#59d8ff' })); b.hang(m, jx, y + 0.14, gz); odd.push(m); }
      k.cyl(0.11, 0.11, 0.035, wrong ? RED : IRON, { at: [jx, y + h + 0.03, gz], sides: 14 }); glass.cyl(0.128, 0.128, h, '#dff4f6', { at: [jx, y + h / 2 + 0.01, gz], mat: 'glass', sides: 14, vary: 0 });
      const label = picture(160, 60, 0.19, 0.071, (c, W, H) => { c.fillStyle = wrong ? '#f7e58f' : '#f6f0e2'; c.fillRect(0, 0, W, H); c.fillStyle = wrong ? '#c2332c' : '#23262c'; c.textAlign = 'center'; c.font = `bold 33px ${HAND}`; c.fillText(tags[n], W / 2, 41); }); b.hang(label, jx, y + 0.09, gz + 0.132); }
  }
  F.helmet(k, gx + 0.18, 1.9, gz, ORANGE); k.box([0.3, 0.16, 0.24], '#b28a58', { at: [gx - 0.24, 1.93, gz] });
  let wild = 0; b.ticks.push((t, dt) => { wild = Math.max(0, wild - dt * 0.6); for (const m of odd) { m.rotation.set(t * 0.7, t * (0.9 + 5 * wild), 0); m.scale.setScalar(1 + (0.07 + 0.15 * wild) * Math.sin(t * (2.3 + 9 * wild))); m.position.y = 1.34 + 0.012 * Math.sin(t * 1.7); } });

  // the machine as it was, in miniature
  const tx = -1.75, tz = -0.35, ty = 0.7; b.put(F.round(0.36, PLANK, ty), tx, 0, tz); b.put(model, tx, ty, tz, 0.5);
  const blades = new Kit(); blades.ball(0.018, CREAM); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; blades.box([0.02, 0.055, 0.004], STEEL, { at: [Math.cos(a + 1.571) * 0.042, Math.sin(a + 1.571) * 0.042, 0], rot: [0.45, 0, a], ...M }); }
  const fan = blades.build(), hub = new THREE.Group(); hub.add(fan); fan.position.set(0, 0.4, 0.132); b.hang(hub, tx, ty, tz, 0.5); let spin = 0; b.ticks.push((t, dt) => { spin += (0.35 - spin) * (1 - Math.exp(-0.7 * dt)); fan.rotation.z += spin * dt; });
  k.cyl(0.014, 0.014, 0.05, GOLD, { at: [tx + 0.24, ty + 0.03, tz + 0.12], rot: [Math.PI / 2, 0, 0.6] }).cyl(0.03, 0.03, 0.05, RED, { at: [tx + 0.26, ty + 0.025, tz - 0.05] });

  // a crate for what you bring back, with nothing in it yet; paper that missed the bin
  const cx = 0.95, cz = -0.35; for (const s of [-1, 1]) { k.box([0.72, 0.36, 0.03], PLANK, { at: [cx, 0.2, cz + s * 0.24] }).box([0.03, 0.36, 0.48], PLANK, { at: [cx + s * 0.35, 0.2, cz] }); for (const q of [-1, 1]) k.box([0.06, 0.4, 0.04], DARK, { at: [cx + s * 0.33, 0.2, cz + q * 0.25] }); } k.box([0.68, 0.03, 0.46], DARK, { at: [cx, 0.035, cz] });
  for (let i = 0; i < 16; i++) k.box([0.2, 0.01, 0.016], '#dcc27e', { at: [cx + rnd(-0.24, 0.24), 0.07 + rnd(0, 0.06), cz + rnd(-0.14, 0.14)], rot: [rnd(-0.3, 0.3), rnd(0, 3), rnd(-0.3, 0.3)] });
  const sign = picture(256, 100, 0.42, 0.164, (c, W, H) => { c.fillStyle = '#f6f0e2'; c.fillRect(0, 0, W, H); c.fillStyle = '#23151a'; c.textAlign = 'center'; c.font = `bold 40px ${HAND}`; c.fillText('PIECES', W / 2, 46); c.font = `25px ${HAND}`; c.fillStyle = '#c7522a'; c.fillText('(any day now)', W / 2, 82); }); sign.rotation.z = -0.03; b.hang(sign, cx, 0.21, cz + 0.263);
  k.cyl(0.13, 0.16, 0.34, IRON, { at: [0.35, 0.17, BACK + 0.45], open: true, sides: 12 });
  for (let i = 0; i < 15; i++) { const binned = i < 6; k.ball(rnd(0.035, 0.052), ['#f6f0e2', '#e8eef0', '#f7ecc9'][i % 3], { at: binned ? [0.35 + 0.07 * Math.cos(i * 1.9), 0.32 + 0.03 * (i % 3), BACK + 0.45 + 0.07 * Math.sin(i * 1.9)] : [0.3 + 0.75 * Math.sin(i * 2.7), 0.04, -1.15 + 0.55 * Math.cos(i * 1.7)], detail: 0, rot: [i, i * 2, 0], vary: 0.12 }); }
  b.put(F.rug(2.4, 1.5, '#7c3b35', CREAM, TEAL), -0.2, 0, -0.35, -0.06);

  k.cyl(0.008, 0.008, 0.5, '#1c1c20', { at: [-0.4, 2.8, -0.5] }).cyl(0.26, 0.07, 0.19, TEAL, { at: [-0.4, 2.5, -0.5], sides: 16, open: true }).ball(0.06, '#ffe3ae', { at: [-0.4, 2.44, -0.5], mat: 'glow', vary: 0 });
  k.pipe([[-2.95, 2.72, BACK + 1.12], [1.4, 2.72, BACK + 1.12], [1.4, 2.72, BACK + 0.15], [1.4, 3.05, BACK + 0.15]], 0.055, '#a8623c', M); // from the boiler
  b.scene.add(new THREE.HemisphereLight(0xa4c4de, 0x6b4a38, 0.95));
  b.lamp(-0.1, 2.75, 1.35, -0.2, -1.1, 34, 0xffdcb0, 1.0);
  b.glowAt(lx - 0.14, top + 0.4, lz + 0.3, 0xffc27a, 1.5, 2); b.glowAt(gx - 0.05, 1.5, gz + 0.45, 0x8fe0ff, 2.6, 2.6);

  b.item('microscope', 'Microscope', [ux, uy + 0.2, uz], [0.24, 0.46, 0.28]);
  b.item('map', 'The mountain', [mx, my, wall], [mw, mh, 0.08]);
  b.item('cheek', 'Not her writing', [0.78, 1.63, wall + 0.05], [0.28, 0.18, 0.06]);
  b.item('plan', 'Snow machine', [1.1, 2.06, wall], [0.82, 1.05, 0.08]);
  b.item('model', 'Little snow machine', [tx, ty + 0.27, tz], [0.42, 0.56, 0.42], () => { spin = 26; });
  b.item('samples', 'Snow samples', [gx, 0.92, gz], [1.05, 1.8, 0.62], () => { wild = 1.6; });
  b.item('crate', 'Empty crate', [cx, 0.22, cz], [0.76, 0.46, 0.54]);
  b.item('paper', 'Bad ideas', [0.35, 0.2, BACK + 0.45], [0.42, 0.46, 0.4]);
  b.item('coat', 'Spare coat', [-0.42, 0.65, -0.72], [1.0, 0.95, 0.5]);
  b.item('desk', 'Lily\'s desk', [dx, 0.85, dz], [1.9, 0.5, 0.78]);
  // what she is a fan of
  poster(b, 'rick', -2.27, 2.36); poster(b, 'mischief', -2.27, 1.86); poster(b, 'inside', 0.47, 2.3); toy(b, 'portalgun', -1.24, top + 0.01, dz + 0.24, 0.25);
  hailMary(b, 0.95, BACK + 0.55); beetles(b, 0.98, 1.4); eridian(b, 2.08, 2.25); creeper(b, -2.16, BACK + 0.38);
  b.spot = { chair, y: 0.53, stance: 'chair' };
  return b.done();
}
