import * as THREE from 'three';
import { Kit, picture } from './Kit.js';
import { Bay, BACK, HAND } from './Bay.js';
import * as F from '../../resort/rooms/furniture.js';
import { poster, noclip, qblock, sheep } from './fandom.js';

const { WOOD, DARK, PLANK, PALE, IRON, CREAM, RED, TEAL, GOLD, STEEL } = F, ORANGE = '#d9693a', PINK = '#e79aa9', WHITE = '#f3efe6', YELLOW = '#f2c230', M = { mat: 'metal' };

/** A rubber duck, `s` times life size, looking along +z. */
const duck = (k, x, y, z, s, turn = 0) => {
  const at = (u, v, w) => [x + s * (u * Math.cos(turn) + w * Math.sin(turn)), y + s * v, z + s * (w * Math.cos(turn) - u * Math.sin(turn))];
  k.ball(0.07 * s, YELLOW, { at: at(0, 0.05, 0), scale: [1, 0.8, 1], detail: 2, vary: 0.03 }).ball(0.05 * s, YELLOW, { at: at(0, 0.135, 0.03), detail: 2, vary: 0.03 }).box([0.04 * s, 0.016 * s, 0.045 * s], ORANGE, { at: at(0, 0.125, 0.085), rot: [0, turn, 0] });
  for (const q of [-1, 1]) k.ball(0.008 * s, '#23151a', { at: at(q * 0.024, 0.15, 0.07), detail: 0 });
};
/** A towel over a bar. */
const towel = (k, x, y, z, w, h, c, band) => { k.box([w, h, 0.03], c, { skin: 'cloth', at: [x, y - h / 2, z + 0.03], vary: 0.04 }).box([w, h * 0.7, 0.03], c, { skin: 'cloth', at: [x, y - h * 0.35, z - 0.03], vary: 0.04 }).box([w, 0.03, 0.09], c, { skin: 'cloth', at: [x, y + 0.005, z] }).box([w + 0.004, 0.04, 0.034], band, { skin: 'cloth', at: [x, y - h + 0.09, z + 0.031] }); };

/** Where she has her best ideas: a tub, more bottles than anybody needs, and a duck with a job. */
export function bath(x) {
  const b = new Bay(x, 2.6, { floor: 'tile', wall: '#8fa8a6', low: '#6f9896', gloss: true }), { k, glass } = b, wall = BACK + 0.06;

  // the tub, on feet, full of bubbles
  const tx = -1.3, tz = BACK + 0.78, rim = 0.64;
  const shell = new THREE.CylinderGeometry(0.46, 0.412, 0.5, 48, 1, true); k.add(shell, WHITE, { at: [tx, rim - 0.25, tz], scale: [1.95, 1, 0.95], vary: 0.02 }).add(new THREE.CylinderGeometry(0.42, 0.42, 0.02, 24), '#bfe3e6', { at: [tx, rim - 0.09, tz], scale: [1.95, 1, 0.95] }).add(new THREE.TorusGeometry(0.46, 0.035, 12, 56), WHITE, { at: [tx, rim, tz], rot: [Math.PI / 2, 0, 0], scale: [1.95, 0.95, 1], vary: 0.02 });
  for (const s of [-1, 1]) for (const q of [-1, 1]) k.ball(0.07, GOLD, { at: [tx + s * 0.52, 0.07, tz + q * 0.2], ...M }).cyl(0.03, 0.06, 0.2, GOLD, { at: [tx + s * 0.5, 0.15, tz + q * 0.18], ...M });
  k.add(new THREE.CylinderGeometry(0.412, 0.31, 0.06, 48), WHITE, { at: [tx, rim - 0.52, tz], scale: [1.95, 1, 0.95], vary: 0.02 });
  const foam = new Kit(); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i / 46); foam.ball(0.055 + 0.035 * ((i * 7) % 5) / 5, '#ffffff', { at: [0.72 * r * Math.cos(a), 0.05 * (1 - r) + 0.03 * ((i * 3) % 4) / 4, 0.33 * r * Math.sin(a)], vary: 0.02 }); }
  const suds = b.hang(foam.build(), tx, rim - 0.04, tz); let froth = 0; b.ticks.push((t, dt) => { froth = Math.max(0, froth - dt * 0.4); suds.scale.set(1, 1 + 0.05 * Math.sin(t * 0.9) + 0.9 * froth, 1); });
  k.pipe([[tx - 0.98, 0, tz], [tx - 0.98, rim + 0.26, tz], [tx - 0.82, rim + 0.28, tz], [tx - 0.76, rim + 0.17, tz]], 0.02, GOLD, M); for (const s of [-1, 1]) k.cyl(0.035, 0.035, 0.03, [RED, '#4a86b8'][(s + 1) / 2], { at: [tx - 0.98, rim + 0.14, tz + s * 0.09], rot: [Math.PI / 2, 0, 0] });
  const hot = b.steam(tx - 0.1, rim + 0.08, tz, 0.13, 0.6, 0.2);
  // a plank across it: a drink, a candle, and her place in the book
  k.box([0.2, 0.025, 1.02], PLANK, { at: [tx - 0.62, rim + 0.05, tz] }); F.cup(k, tx - 0.62, rim + 0.062, tz + 0.2, RED); k.box([0.16, 0.012, 0.21], '#b3243f', { at: [tx - 0.62, rim + 0.09, tz - 0.08], rot: [0.12, 0.2, 0] }).box([0.15, 0.014, 0.2], CREAM, { at: [tx - 0.62, rim + 0.076, tz - 0.08], rot: [0.12, 0.2, 0] });
  // the duck in charge
  const boss = new Kit(); duck(boss, 0, 0, 0, 1.35); boss.torus(0.034, 0.011, '#23151a', { at: [-0.034, 0.21, 0.098], sides: 10 }).torus(0.034, 0.011, '#23151a', { at: [0.034, 0.21, 0.098], sides: 10 }).torus(0.066, 0.008, '#23151a', { at: [0, 0.21, 0.04], rot: [Math.PI / 2, 0, 0] });
  const chief = b.hang(boss.build(), tx - 0.36, rim + 0.03, tz + 0.27, 0.3); let quack = 9;
  b.ticks.push((t, dt) => { quack += dt; const s = 0.3 * Math.exp(-5 * quack) * Math.cos(20 * quack); chief.scale.set(1 + s * 0.6, 1 - s, 1 + s * 0.6); chief.position.y = rim + 0.03 + 0.008 * Math.sin(t * 1.5); chief.rotation.z = 0.05 * Math.sin(t * 1.1); });
  // the rest of the team, in order of size
  k.box([1.5, 0.04, 0.16], WOOD, { at: [tx, 1.62, wall + 0.09] }); for (const s of [-1, 1]) k.box([0.03, 0.12, 0.12], DARK, { at: [tx + s * 0.6, 1.55, wall + 0.08] }); [1.25, 1.05, 0.88, 0.72, 0.56].forEach((s, i) => duck(k, tx - 0.55 + i * 0.27 - i * i * 0.012, 1.64, wall + 0.09, s, 0.5));
  const rules = picture(300, 210, 0.5, 0.35, (c, W, H) => { c.fillStyle = '#f6efdc'; c.fillRect(0, 0, W, H); c.fillStyle = '#1f6a6d'; c.textAlign = 'center'; c.font = `bold 31px ${HAND}`; c.fillText('THINKING ROOM', W / 2, 52); c.fillStyle = '#2b2226'; c.font = `25px ${HAND}`; c.fillText('max. 2 people', W / 2, 104); c.fillText('(1 if she\'s busy)', W / 2, 138); c.fillText('ducks welcome', W / 2, 178); });
  rules.rotation.z = 0.03; b.hang(rules, tx - 0.05, 2.16, wall + 0.012); k.ball(0.013, RED, { at: [tx - 0.05, 2.31, wall + 0.02] });

  // the basin, her bottles, and everybody else's toothbrushes
  const sx = 0.52, sz = BACK + 0.42, top = 0.88;
  k.box([1.15, 0.74, 0.48], '#2f6a68', { at: [sx, 0.45, sz], vary: 0.02 }).box([1.22, 0.06, 0.56], PALE, { at: [sx, top - 0.03, sz] }); for (const s of [-1, 1]) k.box([0.5, 0.6, 0.03], '#3b7d79', { at: [sx + s * 0.27, 0.43, sz + 0.25] }).ball(0.02, GOLD, { at: [sx + s * 0.07, 0.55, sz + 0.275], ...M });
  k.cyl(0.13, 0.21, 0.12, WHITE, { at: [sx, top + 0.06, sz + 0.03], sides: 18, vary: 0.02 }).cyl(0.18, 0.18, 0.006, '#c4d6d6', { at: [sx, top + 0.118, sz + 0.03], sides: 18 }).pipe([[sx, top, sz - 0.2], [sx, top + 0.26, sz - 0.2], [sx, top + 0.24, sz - 0.06]], 0.016, GOLD, M);
  [['#e2648f', 0.19, 0.034], ['#8fe0dc', 0.24, 0.028], [GOLD, 0.15, 0.036], ['#a585d6', 0.21, 0.03], [CREAM, 0.13, 0.04], [RED, 0.17, 0.028], [TEAL, 0.22, 0.03]].forEach(([c, h, r], i) => k.cyl(r, r * 0.92, h, c, { at: [sx - 0.52 + (i % 4) * 0.082, top + h / 2, sz - 0.16 + Math.floor(i / 4) * 0.13] }).cyl(r * 0.45, r * 0.45, 0.035, i % 2 ? '#23262c' : GOLD, { at: [sx - 0.52 + (i % 4) * 0.082, top + h + 0.015, sz - 0.16 + Math.floor(i / 4) * 0.13] }));
  const bx = sx + 0.42, bz = sz + 0.05; glass.cyl(0.052, 0.045, 0.12, '#dff4f6', { at: [bx, top + 0.06, bz], mat: 'glass' });
  for (const [i, c] of ['#23232a', '#4a86b8', YELLOW, '#5b8f4e'].entries()) { const a = i * 1.571 + 0.4, u = Math.cos(a), v = Math.sin(a); k.pipe([[bx - u * 0.02, top + 0.012, bz - v * 0.02], [bx + u * 0.055, top + 0.2, bz + v * 0.04]], 0.007, c).box([0.018, 0.045, 0.024], '#ffffff', { at: [bx + u * 0.06, top + 0.205, bz + v * 0.044] }); }
  const mirror = picture(360, 440, 0.78, 0.95, (c, W, H) => { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#cfdcdd'); g.addColorStop(0.5, '#a9bbbd'); g.addColorStop(1, '#c6d5d6'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = '#6d8286'; c.fillStyle = '#6d8286'; c.lineWidth = 7; c.textAlign = 'center'; c.font = `bold 66px ${HAND}`; c.fillText('hi piggy', W / 2, 170); c.beginPath(); c.moveTo(W / 2, 300); c.bezierCurveTo(W / 2 - 78, 246, W / 2 - 40, 196, W / 2, 236); c.bezierCurveTo(W / 2 + 40, 196, W / 2 + 78, 246, W / 2, 300); c.stroke(); for (const [u, l] of [[70, 60], [212, 90], [290, 44]]) { c.beginPath(); c.moveTo(u, 186); c.lineTo(u, 186 + l); c.lineWidth = 3; c.stroke(); } });
  b.hang(mirror, sx, 1.84, wall + 0.075); k.box([0.86, 1.03, 0.05], GOLD, { at: [sx, 1.84, wall + 0.04], ...M });
  for (const s of [-1, 1]) k.box([0.05, 0.05, 0.1], GOLD, { at: [sx + s * 0.52, 1.95, wall + 0.06], ...M }).ball(0.065, '#ffe9c2', { at: [sx + s * 0.52, 2.03, wall + 0.13], mat: 'glow', vary: 0 });
  const thanks = picture(190, 190, 0.2, 0.2, (c, W, H) => { c.fillStyle = '#f7e58f'; c.fillRect(0, 0, W, H); c.fillStyle = '#2c4fa8'; c.textAlign = 'center'; c.font = 'italic 27px Georgia,serif'; ['thanks for', 'the sofa!', 'you SNORE', 'x'].forEach((t, i) => c.fillText(t, W / 2, 48 + i * 38)); });
  thanks.rotation.z = -0.09; b.hang(thanks, sx + 0.3, 1.48, wall + 0.082);

  // the other seat
  const lx = 1.86, lz = BACK + 0.5; k.box([0.5, 0.4, 0.2], WHITE, { at: [lx, 0.78, BACK + 0.2], vary: 0.02 }).box([0.54, 0.05, 0.24], WHITE, { at: [lx, 1.0, BACK + 0.2] }).box([0.08, 0.02, 0.02], GOLD, { at: [lx - 0.17, 0.9, BACK + 0.32], ...M }).cyl(0.13, 0.11, 0.3, WHITE, { at: [lx, 0.15, lz], vary: 0.02 }).cyl(0.13, 0.22, 0.16, WHITE, { at: [lx, 0.36, lz + 0.03], sides: 18, vary: 0.02 }).torus(0.17, 0.035, PALE, { at: [lx, 0.46, lz + 0.03], rot: [Math.PI / 2, 0, 0], sides: 20 }).cyl(0.14, 0.14, 0.01, '#7fc4d6', { at: [lx, 0.42, lz + 0.03] });
  k.box([0.24, 0.3, 0.2], WHITE, { at: [lx, 0.46, BACK + 0.22], vary: 0.02 });
  const lid = b.hang(new Kit().cyl(0.21, 0.21, 0.03, PALE, { at: [0, 0, 0.2], sides: 20 }).build(), lx, 0.5, lz - 0.17); let up = false, tilt = 0; b.lid = (on) => { up = on; }; b.ticks.push((t, dt) => { tilt += ((up ? -1.65 : 0) - tilt) * (1 - Math.exp(-9 * dt)); lid.rotation.x = tilt; });
  for (let i = 0; i < 5; i++) k.box([0.2, 0.025, 0.27], [RED, CREAM, TEAL, GOLD, '#e8eef0'][i], { at: [lx - 0.42, 0.02 + i * 0.026, lz + 0.18], rot: [0, 0.25 * Math.sin(i * 2), 0] });
  k.cyl(0.055, 0.055, 0.11, '#ffffff', { at: [lx + 0.12, 1.08, BACK + 0.2], rot: [0, 0, Math.PI / 2] }).cyl(0.055, 0.055, 0.11, '#ffffff', { at: [lx - 0.06, 1.08, BACK + 0.21], rot: [0, 0, Math.PI / 2] });

  // towels, and some trunks nobody came back for
  const ry = 1.88; k.pipe([[1.42, ry, wall + 0.1], [2.34, ry, wall + 0.1]], 0.014, GOLD, M); towel(k, 1.62, ry, wall + 0.1, 0.32, 0.56, PINK, CREAM);
  k.box([0.38, 0.14, 0.05], ORANGE, { skin: 'cloth', at: [2.08, ry - 0.06, wall + 0.12] }); for (const s of [-1, 1]) k.box([0.185, 0.24, 0.05], ORANGE, { skin: 'cloth', at: [2.08 + s * 0.1, ry - 0.23, wall + 0.12], rot: [0, 0, s * 0.07] }); for (let i = 0; i < 6; i++) k.ball(0.028, i % 2 ? YELLOW : '#5b8f4e', { at: [1.96 + (i % 3) * 0.12, ry - 0.12 - Math.floor(i / 3) * 0.15, wall + 0.15], scale: [1, 1, 0.3] });
  // her robe on the end wall
  const rx = 2.5; k.pipe([[rx + 0.06, 1.75, -1.05], [rx - 0.05, 1.78, -1.05]], 0.012, GOLD, M).coat([0.14, 0.98, 0.48], '#a585d6', { at: [rx - 0.05, 1.22, -1.05], vary: 0.05 }).box([0.14, 0.06, 0.48], '#7a5aa6', { at: [rx - 0.05, 1.16, -1.05] }); for (const s of [-1, 1]) k.coat([0.11, 0.55, 0.13], '#a585d6', { at: [rx - 0.06, 1.36, -1.05 + s * 0.27], rot: [s * 0.12, 0, 0], vary: 0.05 });

  // a green pipe, and who lives in it
  const px = 1.32, pz = BACK + 0.36; k.cyl(0.12, 0.12, 0.34, '#3aa648', { at: [px, 0.17, pz], sides: 16 }).cyl(0.15, 0.15, 0.11, '#47bb55', { at: [px, 0.37, pz], sides: 16 }).cyl(0.115, 0.115, 0.006, '#14301a', { at: [px, 0.427, pz], sides: 16 });
  const jaw = new Kit().pipe([[0, -0.2, 0], [0, 0.02, 0]], 0.016, '#3aa648'); for (const s of [-1, 1]) jaw.add(new THREE.SphereGeometry(0.085, 14, 7, 0, 6.2832, 0, 1.45), '#d8332d', { at: [s * 0.012, 0.09, 0.01], rot: [0.25, 0, -s * 0.95], vary: 0.03 }).ball(0.018, '#fff', { at: [s * 0.07, 0.13, 0.055], detail: 1 }).ball(0.014, '#fff', { at: [s * 0.035, 0.075, 0.085], detail: 1 }); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) jaw.add(new THREE.ConeGeometry(0.009, 0.026, 4), '#fff', { at: [s * 0.022, 0.13 + 0.01 * i, 0.06 - i * 0.03], rot: [0, 0, s * 1.2] });
  const nip = b.hang(jaw.build(), px, 0.6, pz); let bite = 9; b.ticks.push((t, dt) => { bite += dt; const u = bite < 1.6 ? Math.min(1, bite * 6, (1.6 - bite) * 3) : 0; nip.position.y = 0.52 - 0.3 * u + 0.025 * Math.sin(t * 1.6); nip.rotation.z = 0.12 * Math.sin(t * 2.1); });
  b.item('pipe', 'The plumbing', [px, 0.38, pz], [0.34, 0.76, 0.3], () => { bite = 0; });

  // the floor: a mat, wet footprints, scales with something on them
  b.put(F.rug(1.3, 0.72, PINK, CREAM, TEAL), -1.0, 0, -0.62, 0.07);
  for (let i = 0; i < 6; i++) k.add(new THREE.CylinderGeometry(0.05, 0.05, 0.004, 10), '#9cc3cc', { at: [-0.25 + i * 0.2, 0.004, -0.42 + (i % 2 ? 0.08 : -0.08) + i * 0.05], scale: [1.7, 1, 0.8], rot: [0, 0.2, 0], vary: 0.02 });
  k.box([0.36, 0.05, 0.36], WHITE, { at: [1.12, 0.03, -0.5], rot: [0, 0.2, 0] }).cyl(0.06, 0.06, 0.006, '#23262c', { at: [1.09, 0.06, -0.62] }).cyl(0.1, 0.1, 0.07, GOLD, { at: [1.13, 0.095, -0.45], ...M }).cyl(0.03, 0.03, 0.075, DARK, { at: [1.13, 0.096, -0.45] });
  // candles by the tub, on a stool
  const cx = -0.12, cz = -1.22; b.put(F.stool(PLANK, 0.42), cx, 0, cz); const wicks = []; for (const [u, v, h, c] of [[-0.07, 0.02, 0.14, CREAM], [0.06, -0.05, 0.1, PINK], [0.05, 0.08, 0.07, CREAM]]) { k.cyl(0.035, 0.035, h, c, { at: [cx + u, 0.45 + h / 2, cz + v] }); const f = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.05, 7), new THREE.MeshBasicMaterial({ color: '#ffc35e' })); b.hang(f, cx + u, 0.48 + h, cz + v); wicks.push(f); }
  k.box([0.1, 0.022, 0.06], RED, { at: [cx - 0.02, 0.46, cz + 0.13], rot: [0, 0.4, 0] });

  b.fairy([[-2.45, 2.72, BACK + 0.25], [-0.8, 2.78, BACK + 0.25], [0.8, 2.78, BACK + 0.25], [2.45, 2.7, BACK + 0.25]]);
  b.scene.add(new THREE.HemisphereLight(0xbfdde0, 0x74513c, 0.95));
  b.lamp(0.2, 2.8, 1.4, -0.2, -1.1, 32, 0xffe0b4, 1.0);
  b.glowAt(sx, 2.0, BACK + 0.65, 0xffd6a0, 3, 3.2); const glow = b.glowAt(cx, 0.8, cz + 0.1, 0xff9a4a, 1.6, 2.2); let lit = true;
  b.ticks.push((t) => { const q = 1 + 0.1 * Math.sin(t * 13) + 0.07 * Math.sin(t * 29); for (const f of wicks) { f.visible = lit; f.scale.y = q; } glow.intensity = lit ? 1.6 * q : 0; });

  b.item('duck', 'Head of research', [tx - 0.28, rim + 0.17, tz + 0.14], [0.26, 0.34, 0.26], () => { quack = 0; });
  b.item('tub', 'The tub', [tx, 0.42, tz], [1.85, 0.75, 0.95], () => { hot.more = 2; froth = 1; });
  b.item('ducks', 'The research team', [tx, 1.76, wall + 0.09], [1.5, 0.28, 0.2]);
  b.item('rules', 'Thinking room', [tx - 0.05, 2.16, wall], [0.52, 0.36, 0.08]);
  b.item('thanks', 'A note', [sx + 0.3, 1.48, wall + 0.1], [0.21, 0.21, 0.05]);
  b.item('steamy', 'Steamed-up mirror', [sx, 1.88, wall + 0.06], [0.86, 0.95, 0.06]);
  b.item('brushes', 'Toothbrushes', [bx, top + 0.12, bz], [0.18, 0.26, 0.18]);
  b.item('bottles', 'Bottles', [sx - 0.4, top + 0.13, sz - 0.1], [0.36, 0.28, 0.32]);
  b.item('loo', 'The other seat', [lx, 0.5, lz - 0.08], [0.55, 1.05, 0.75], () => { up = !up; });
  b.item('towels', 'Towel', [1.62, ry - 0.27, wall + 0.1], [0.34, 0.6, 0.12]);
  b.item('trunks', 'Swimming trunks', [2.08, ry - 0.17, wall + 0.12], [0.42, 0.4, 0.12]);
  b.item('robe', 'Dressing gown', [rx - 0.06, 1.28, -1.05], [0.22, 1.05, 0.7]);
  b.item('scales', 'Scales', [1.12, 0.09, -0.5], [0.4, 0.18, 0.4]);
  b.item('candles', 'Candles', [cx, 0.52, cz], [0.3, 0.3, 0.32], () => { lit = !lit; });
  // what she is a fan of
  poster(b, 'lala', -2.2, 2.28); poster(b, 'good', 1.5, 2.36); poster(b, 'head', 1.88, 2.38); poster(b, 'blackmirror', 2.26, 2.35);
  noclip(b, -0.5, 2.28); qblock(b, 1.32, 1.18, BACK + 0.36); sheep(b, 0.72, -1.2);
  // Lily in it up to the chin, in a mood, blowing bubbles. The water is thick with foam: only her head and her knees are out
  b.spot = { x: tx + 0.22, y: 0.13, z: tz + 0.03, turn: -1.25, stance: 'tub' };
  const pops = Array.from({ length: 5 }, () => b.hang(new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 7), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, roughness: 0.1 })), 0, -1, 0));
  b.ticks.push((t) => pops.forEach((p, i) => { const u = (t * 0.55 + i / 5) % 1, blow = b.here && t % 7 < 4.5; p.position.set(tx + 0.06 - 0.09 * u + 0.03 * Math.sin(i * 4), blow ? rim - 0.01 + 0.035 * Math.sin(Math.PI * u) : -1, tz + 0.1 + 0.05 * Math.sin(i * 7 + u * 3)); p.scale.setScalar(0.4 + u); }));
  return b.done();
}
