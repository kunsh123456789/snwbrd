import * as THREE from 'three';
import { Kit, picture } from './Kit.js';
import { flames } from '../../render/flames.js';
import { Bay, BACK, HAND } from './Bay.js';
import { TALL } from '../../shop/cookie.js';
import { drawCookie } from '../../shop/bake.js';
import * as F from '../../resort/rooms/furniture.js';

const { WOOD, DARK, PLANK, PALE, IRON, CREAM, RED, TEAL, GOLD, STEEL } = F, COPPER = '#b8673a', M = { mat: 'metal' }, G = { mat: 'glow', vary: 0 };

/** Where the day ends: a round fire in the middle with a copper hood over it, a sofa to share, and a jukebox. */
export function living(x) {
  const b = new Bay(x, 3.1, { floor: 'wood', wall: '#8a5f4c', low: '#4e3427', used: 0.95 }), { k } = b, wall = BACK + 0.06, music = b.music = { on: false, loud: 0, beat: 0 };
  const FIRE = [-0.1, -0.34], UP = 0.165;

  // --- the fire: a ring of stones, coals, logs leaning together, and flames
  const [fx, fz] = FIRE, R = 0.52, n = 15;
  for (let row = 0; row < 3; row++) for (let i = 0; i < n; i++) { const a = ((i + row / 2) / n) * Math.PI * 2; k.box([2 * Math.PI * R / n - 0.018, 0.16, 0.2], ['#77706c', '#696468', '#857c74'][(i * 2 + row) % 3], { skin: 'stone', soft: 0.035, at: [fx + R * Math.sin(a), 0.08 + row * 0.165, fz + R * Math.cos(a)], rot: [0, a, 0], vary: 0.1 }); }
  k.cyl(R + 0.055, R + 0.055, 0.5, '#4a4441', { skin: 'concrete', at: [fx, 0.25, fz], open: true });
  k.torus(R, 0.1, '#5f5a5c', { skin: 'stone', whole: true, at: [fx, 0.335 + UP, fz], rot: [Math.PI / 2, 0, 0], sides: 30, tube: 5, vary: 0.05 }).cyl(R - 0.08, R - 0.08, 0.05, '#1d1917', { at: [fx, 0.2 + UP, fz], sides: 20 });
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.36 * Math.sqrt(i / 26); k.ball(0.06, '#241a17', { skin: 'ember', scale: [1, 0.8, 1.15], at: [fx + r * Math.cos(a), 0.235 + UP, fz + r * Math.sin(a)], rot: [i, i, 0], detail: 0, flat: true }); }
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; k.pipe([[fx + 0.31 * Math.cos(a), 0.24 + UP, fz + 0.31 * Math.sin(a)], [fx + 0.03 * Math.cos(a), 0.56 + UP, fz + 0.03 * Math.sin(a)]], 0.043, '#3b2a20', { skin: 'bark' }); }
  const fire = flames(1.12, 0.8); fire.group.position.set(fx, 0.22 + UP, fz); b.group.add(fire.group);
  const glow = b.glowAt(fx, 1.1, fz + 0.1, 0xff8a3c, 9, 6), under = b.glowAt(fx, 0.85, fz - 0.9, 0xff7a30, 3, 3);
  const embers = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.007), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 2, 0.5) })); m.userData.o = i / 16; b.group.add(m); return m; });
  let stoked = 0;
  b.ticks.push((t, dt) => {
    stoked = Math.max(0, stoked - dt * 0.45); const big = 1 + 0.55 * stoked + 0.35 * music.loud;
    fire.set(t, 0.85 + 0.32 * (big - 1) + 0.05 * Math.sin(t * 3.1));
    glow.intensity = (9 + 1.3 * Math.sin(t * 11) + 0.9 * Math.sin(t * 23.7)) * big; under.intensity = 0.33 * glow.intensity;
    embers.forEach((m, i) => { const u = (t * (0.3 + 0.03 * (i % 5)) + m.userData.o) % 1; m.position.set(fx + 0.2 * Math.sin(i * 5 + t) * (1 - 0.6 * u), 0.5 + UP + u, fz + 0.16 * Math.cos(i * 3 + t * 1.3)); m.scale.setScalar((1 - u) * (1 + 2 * stoked)); });
  });
  // the hood and its flue, hung from the ceiling
  k.cyl(0.62, 0.13, 0.42, COPPER, { at: [fx, 2.16, fz], sides: 20, open: true, vary: 0.05, ...M }).torus(0.62, 0.02, '#8d4a28', { at: [fx, 1.95, fz], rot: [Math.PI / 2, 0, 0], sides: 26, ...M }).cyl(0.13, 0.13, 1.0, IRON, { at: [fx, 2.86, fz], sides: 14, ...M }).torus(0.135, 0.014, GOLD, { at: [fx, 2.38, fz], rot: [Math.PI / 2, 0, 0], ...M });
  k.cyl(0.6, 0.12, 0.4, '#241815', { at: [fx, 2.145, fz], sides: 20, open: true });
  // sticks and marshmallows on the edge
  k.pipe([[fx + 0.62, 0.36 + UP, fz + 0.24], [fx + 0.14, 0.62 + UP, fz + 0.12]], 0.007, PALE).cyl(0.026, 0.026, 0.05, '#fff6ea', { at: [fx + 0.14, 0.62 + UP, fz + 0.12], rot: [0, 0, 1.1] }).cyl(0.026, 0.026, 0.05, '#c98f4c', { at: [fx + 0.2, 0.588 + UP, fz + 0.135], rot: [0, 0, 1.1] });
  k.cyl(0.09, 0.075, 0.09, TEAL, { at: [fx + 0.44, 0.43 + UP, fz + 0.36], sides: 14 }); for (let i = 0; i < 9; i++) k.ball(0.026, i % 3 ? '#fff6ea' : '#f3b8c4', { at: [fx + 0.44 + 0.045 * Math.cos(i * 2.4), 0.475 + UP + 0.012 * (i % 2), fz + 0.36 + 0.045 * Math.sin(i * 2.4)], detail: 1 });

  // --- the long sofa behind it, cushions, a blanket, and something hanging over her seat
  const sx = -0.75, sz = BACK + 0.62; b.put(F.sofa(2.5, '#a4552f', null), sx, 0, sz);
  for (const [u, c, r] of [[-1.0, TEAL, 0.3], [-0.72, GOLD, -0.25], [0.72, CREAM, 0.2], [0.98, RED, -0.3]]) k.box([0.36, 0.36, 0.13], c, { at: [sx + u, 0.72, sz - 0.12 + (Math.abs(u) < 0.9 ? 0.09 : 0)], rot: [-0.3, 0, r], skin: 'cloth', soft: 0.062 });
  k.box([0.5, 0.03, 0.62], '#d9a441', { skin: 'cloth', at: [sx + 0.62, 0.575, sz + 0.12], rot: [0.02, 0.1, 0] }).box([0.5, 0.36, 0.03], '#d9a441', { skin: 'cloth', at: [sx + 0.65, 0.4, sz + 0.44], rot: [-0.05, 0.1, 0] }); for (let i = 0; i < 3; i++) k.box([0.505, 0.032, 0.04], i % 2 ? RED : CREAM, { skin: 'cloth', at: [sx + 0.62, 0.578, sz + 0.0 + i * 0.13], rot: [0.02, 0.1, 0] });
  const mx = sx - 0.12; k.cyl(0.004, 0.004, 0.85, '#7a1f24', { at: [mx, 2.62, sz + 0.12] }); for (let i = 0; i < 9; i++) { const a = i * 2.4; k.ball(0.05, i % 2 ? '#4f7f3f' : '#5f9150', { at: [mx + 0.07 * Math.cos(a), 2.18 - 0.012 * i, sz + 0.12 + 0.05 * Math.sin(a)], scale: [1, 0.45, 0.6], rot: [0, a, 0.7] }); } for (let i = 0; i < 4; i++) k.ball(0.014, '#fffaf0', { at: [mx + 0.025 * Math.cos(i * 1.6), 2.1, sz + 0.15 + 0.02 * Math.sin(i * 1.6)] }); k.box([0.12, 0.035, 0.03], RED, { at: [mx, 2.225, sz + 0.13] });

  // --- pictures over the sofa: a night window with snow going by, and house rules
  const wx = -1.0, wy = 1.98, ww = 1.35, wh = 0.72;
  b.hang(picture(540, 288, ww, wh, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#101a3a'); g.addColorStop(1, '#4a5b8c'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#e8eeff'; for (let i = 0; i < 50; i++) c.fillRect((i * 97) % W, (i * 53) % (H * 0.5), 2, 2); c.fillStyle = '#f6efd8'; c.beginPath(); c.arc(W * 0.78, 62, 26, 0, 7); c.fill(); for (const [col, h, s] of [['#2b3763', 0.42, 0], ['#dfe7f6', 0.24, 3]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 12; i++) c.lineTo(i * W / 12, H * (1 - h) - (h > 0.3 ? 46 : 12) * Math.abs(Math.sin(i * 1.9 + s))); c.lineTo(W, H); c.fill(); } c.fillStyle = '#ffcf7a'; for (let i = 0; i < 7; i++) c.fillRect(70 + i * 36 + (i % 3) * 7, H - 36 - (i % 2) * 9, 7, 8); }, { glow: true }), wx, wy, wall + 0.03);
  for (const s of [-1, 1]) { k.box([0.06, wh + 0.14, 0.07], PLANK, { at: [wx + s * (ww / 2 + 0.02), wy, wall + 0.05] }).box([ww + 0.16, 0.06, 0.07], PLANK, { at: [wx, wy + s * (wh / 2 + 0.02), wall + 0.05] }); } k.box([0.035, wh, 0.04], PLANK, { at: [wx, wy, wall + 0.05] }).box([ww + 0.3, 0.04, 0.16], PLANK, { at: [wx, wy - wh / 2 - 0.06, wall + 0.09] });
  const flakes = Array.from({ length: 22 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.007 + 0.004 * (i % 3), 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); b.group.add(m); return m; });
  b.ticks.push((t) => flakes.forEach((m, i) => { const u = (t * (0.06 + 0.01 * (i % 4)) + i * 0.137) % 1; m.position.set(wx + ((i * 0.61803) % 1 - 0.5) * (ww - 0.06) + 0.03 * Math.sin(t + i), wy + wh / 2 - 0.02 - u * (wh - 0.05), wall + 0.036); }));
  b.hang(picture(300, 200, 0.5, 0.33, (c, W, H) => { c.fillStyle = '#e9d3a8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#7a4a2a'; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, H - 16); c.fillStyle = '#5a2c1c'; c.textAlign = 'center'; c.font = `bold 40px ${HAND}`; c.fillText('BODY HEAT', W / 2, 72); c.font = `26px ${HAND}`; c.fillText('is free.', W / 2, 112); c.fillText('Please share.', W / 2, 150); }), 0.72, 2.2, wall + 0.03);

  // --- on the left: records, a chair by them, wood for the fire
  const rx = -2.5, rz = BACK + 0.42;
  k.box([0.92, 0.05, 0.42], PLANK, { at: [rx + 0.04, 0.96, rz] }).box([0.92, 0.05, 0.42], PLANK, { at: [rx + 0.04, 0.5, rz] }).box([0.92, 0.05, 0.42], PLANK, { at: [rx + 0.04, 0.06, rz] }).box([0.9, 0.92, 0.03], DARK, { at: [rx + 0.04, 0.5, rz - 0.19] }); for (const s of [-1, 0, 1]) k.box([0.04, 0.95, 0.42], WOOD, { at: [rx + 0.04 + s * 0.44, 0.5, rz] });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 40; i++) { if (i === 19 || i === 20) continue; k.box([0.014, 0.33 + 0.01 * (i % 3), 0.32], [RED, CREAM, TEAL, GOLD, '#23262c', '#7a5aa6', '#d9693a', '#5b8f4e', '#c98aa0'][(i * 5 + r * 3 + (i % 4)) % 9], { at: [rx + 0.04 - 0.4 + i * 0.0205, 0.085 + r * 0.44 + 0.175, rz + 0.02], rot: [0, 0, i % 13 === 5 ? 0.06 : 0], vary: 0.04 }); }
  // on top of them: a lamp, a cassette player with its headphones, and somebody small in a pot
  k.cyl(0.07, 0.09, 0.03, GOLD, { at: [rx - 0.24, 1.0, rz], ...M }).cyl(0.012, 0.012, 0.3, GOLD, { at: [rx - 0.24, 1.15, rz], ...M }).cyl(0.17, 0.1, 0.2, '#ffcf8a', { at: [rx - 0.24, 1.38, rz], sides: 16, open: true, ...G });
  k.box([0.13, 0.09, 0.03], '#2c62a8', { at: [rx + 0.06, 1.0, rz + 0.12], rot: [-1.2, 0.3, 0] }).box([0.09, 0.045, 0.032], '#d9dde2', { at: [rx + 0.06, 1.004, rz + 0.121], rot: [-1.2, 0.3, 0] }).torus(0.085, 0.006, STEEL, { at: [rx + 0.06, 1.0, rz - 0.04], rot: [Math.PI / 2, 0, 0], arc: Math.PI, ...M }); for (const s of [-1, 1]) k.cyl(0.032, 0.032, 0.022, '#e0702a', { at: [rx + 0.06 + s * 0.085, 1.0, rz - 0.04], sides: 10 });
  const gk = new Kit(), bark = '#8a6440', groot = new THREE.Group(); gk.cyl(0.026, 0.02, 0.12, bark, { at: [0, 0.06, 0], sides: 7 }).cyl(0.03, 0.036, 0.075, bark, { at: [0, 0.155, 0], sides: 8 }).ball(0.034, bark, { at: [0, 0.195, 0] }); for (let i = 0; i < 5; i++) gk.pipe([[0.02 * Math.cos(i * 1.26), 0.21, 0.02 * Math.sin(i * 1.26)], [0.03 * Math.cos(i * 1.26), 0.25 + 0.012 * (i % 2), 0.03 * Math.sin(i * 1.26)]], 0.006, '#6f4f31'); for (const s of [-1, 1]) gk.ball(0.0095, '#17110d', { at: [s * 0.015, 0.175, 0.033] }).ball(0.003, '#ffffff', { at: [s * 0.015 + 0.003, 0.179, 0.042], ...G }).pipe([[s * 0.022, 0.1, 0], [s * 0.065, 0.13, 0.01], [s * 0.075, 0.185, 0.01]], 0.007, bark); gk.box([0.02, 0.003, 0.004], '#3a2617', { at: [0, 0.15, 0.036] }).ball(0.012, '#7fb356', { at: [0.03, 0.245, 0], scale: [1, 0.4, 0.7] });
  groot.add(gk.build()); groot.scale.setScalar(1.15); b.hang(groot, rx + 0.32, 1.08, rz + 0.06, -0.1); k.cyl(0.05, 0.068, 0.1, '#b5653c', { at: [rx + 0.32, 1.035, rz + 0.06], sides: 12 }).torus(0.068, 0.009, '#a4562f', { at: [rx + 0.32, 1.08, rz + 0.06], rot: [Math.PI / 2, 0, 0] });
  b.ticks.push((t) => { const m = music.on ? 1 : 0.06; groot.rotation.z = 0.3 * m * Math.sin(t * 6.2); groot.rotation.y = -0.1 + 0.5 * m * Math.sin(t * 3.1); groot.position.y = 1.08 + 0.012 * m * Math.abs(Math.sin(t * 6.2)); });
  for (const [i, [u, v]] of [[0, 0], [1, 0], [2, 0], [3, 0], [0.5, 1], [1.5, 1], [2.5, 1], [1, 2], [2, 2]].entries()) k.cyl(0.075, 0.075, 0.42, '#3b2a20', { skin: 'bark', at: [-2.86 + u * 0.155, 0.08 + v * 0.135, -0.42], rot: [Math.PI / 2, 0, 0], sides: 9 }).cyl(0.066, 0.066, 0.424, PALE, { skin: 'end', at: [-2.86 + u * 0.155, 0.08 + v * 0.135, -0.42], rot: [Math.PI / 2, 0, 0], sides: 9 });

  // --- the jukebox: an arch of coloured tubes that move with what is playing
  const jx = 2.12, jz = BACK + 0.52, turn = -0.42, box = new THREE.Group(), j = new Kit(), arch = (r, h, z, c, w, o) => { const pts = [[-r, 0.16, z], [-r, h, z]]; for (let i = 1; i < 12; i++) { const a = Math.PI - (i / 12) * Math.PI; pts.push([r * Math.cos(a), h + r * Math.sin(a), z]); } pts.push([r, h, z], [r, 0.16, z]); return new Kit().add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), 72, w, 14), c, o); };
  const slab = (r, h, d, c, z, o) => { const s = new THREE.Shape(); s.moveTo(-r, 0.06).lineTo(-r, h).absarc(0, h, r, Math.PI, 0, true).lineTo(r, 0.06); j.add(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 16 }), c, { at: [0, 0, z], ...o }); };
  slab(0.47, 0.98, 0.5, '#5a2f1e', -0.27, { skin: 'wood', vary: 0.04 }); slab(0.35, 0.98, 0.02, '#2a1420', 0.235, { vary: 0 });
  j.box([1.02, 0.1, 0.62], IRON, { at: [0, 0.05, 0] });
  // the window with the records in it, the song list, the buttons, the speaker
  j.box([0.6, 0.02, 0.05], GOLD, { at: [0, 0.98, 0.265], ...M }).box([0.62, 0.17, 0.09], '#e7ded0', { at: [0, 0.86, 0.27], rot: [-0.45, 0, 0], ...M }); for (let i = 0; i < 10; i++) j.box([0.042, 0.03, 0.02], i % 5 === 1 ? RED : '#fffaf0', { at: [-0.235 + i * 0.052, 0.835, 0.325], rot: [-0.45, 0, 0] });
  for (let i = 0; i < 9; i++) j.box([0.05, 0.42, 0.02], i % 2 ? GOLD : '#7a3a1e', { at: [-0.26 + i * 0.065, 0.46, 0.262], ...(i % 2 ? M : {}) }); j.cyl(0.11, 0.11, 0.03, GOLD, { at: [0, 0.47, 0.275], rot: [Math.PI / 2, 0, 0], sides: 18, ...M }).box([0.06, 0.09, 0.02], STEEL, { at: [0.29, 0.72, 0.285], ...M }).box([0.03, 0.006, 0.022], '#17110d', { at: [0.29, 0.735, 0.287] });
  box.add(j.build());
  const tubes = [[0.42, '#ff5a3c', 0.036], [0.36, '#ffc24a', 0.026]].map(([r, c, w], i) => { const m = arch(r, 0.98, 0.25 + 0.01 * i, '#ffffff', w, G).build({ cast: false }); const mat = m.children[0].material; mat.color.set(c); m.userData = { mat, hue: new THREE.Color(c).getHSL({}).h }; box.add(m); return m; });
  const names = picture(320, 80, 0.5, 0.125, (c, W, H) => { c.fillStyle = '#fff1cf'; c.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { const u = 6 + (i % 3) * 104, v = 6 + (i > 2 ? 36 : 0); c.fillStyle = '#c2332c'; c.fillRect(u, v + 12, 98, 5); c.strokeStyle = '#8b5a3c'; c.strokeRect(u, v, 98, 30); c.fillStyle = '#23151a'; c.font = '10px sans-serif'; c.fillText(['SLOW ONE', 'SLOWER ONE', 'OUR SONG', 'MY SONG', 'B SIDE', 'ENCORE'][i], u + 8, v + 10); } }, { glow: true }); names.material.color.set(0xd8c8b0); names.position.set(0, 1.055, 0.258); box.add(names);
  const disc = new THREE.Group(), dk = new Kit(); dk.cyl(0.165, 0.165, 0.008, '#15131a', { rot: [Math.PI / 2, 0, 0], sides: 28, vary: 0.02, ...M }).cyl(0.055, 0.055, 0.011, RED, { rot: [Math.PI / 2, 0, 0], sides: 18 }).cyl(0.008, 0.008, 0.014, CREAM, { rot: [Math.PI / 2, 0, 0] }).box([0.05, 0.012, 0.013], CREAM, { at: [0, 0.028, 0] }); for (const r of [0.085, 0.115, 0.143]) dk.torus(r, 0.0012, '#4a4654', { at: [0, 0, 0.005], tube: 3, sides: 28 }); disc.add(dk.build()); disc.position.set(0, 1.265, 0.268); box.add(disc);
  box.position.set(jx, 0, jz); box.rotation.y = turn; b.group.add(box); const jl = b.glowAt(jx - 0.3, 1.1, jz + 0.75, 0xff9a5a, 2.4, 3.2), hue = new THREE.Color();
  b.ticks.push((t, dt) => { const l = music.on ? 0.65 + 0.9 * music.loud : 0.42 + 0.05 * Math.sin(t * 1.5); tubes.forEach((m, i) => { const { mat, hue: h } = m.userData; mat.color.setHSL(music.on ? (h + t * 0.07 + i * 0.3) % 1 : h, 0.95, 0.55).multiplyScalar(1.3 * l + 0.25); }); jl.color.copy(hue.setHSL(music.on ? (0.05 + t * 0.07) % 1 : 0.06, 0.8, 0.6)); jl.intensity = 1.6 + 3.4 * (music.on ? l : 0.2); if (music.on) disc.rotation.z -= dt * 3.5; });
  // records on the wall round it
  for (const [i, [u, v, c]] of [[1.5, 2.28, GOLD], [1.98, 2.42, '#c8ccd2'], [2.48, 2.3, GOLD]].entries()) k.cyl(0.15, 0.15, 0.012, c, { at: [u, v, wall + 0.03], rot: [Math.PI / 2, 0, 0], sides: 26, vary: 0.02, ...M }).cyl(0.045, 0.045, 0.016, [RED, TEAL, '#7a5aa6'][i], { at: [u, v, wall + 0.032], rot: [Math.PI / 2, 0, 0], sides: 16 });

  // --- a glitter ball, and the spots it throws while there is music
  const ball = new THREE.Group(), bk = new Kit(); bk.ball(0.15, '#c9d2dc', { detail: 6, flat: true, vary: 0.3, ...M }); ball.add(bk.build({ cast: false })); b.hang(ball, 1.2, 2.55, -0.35); k.cyl(0.004, 0.004, 0.5, STEEL, { at: [1.2, 2.9, -0.35] });
  const N = 64, spots = new THREE.InstancedMesh(new THREE.CircleGeometry(0.045, 10), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), N), o = new THREE.Object3D(); spots.frustumCulled = false; for (let i = 0; i < N; i++) spots.setColorAt(i, new THREE.Color(['#ffd9a0', '#ff9ab0', '#9fe0ff', '#fff3d0'][i % 4])); b.group.add(spots); let party = 0, spin = 0, extra = 0;
  b.ticks.push((t, dt) => {
    extra = Math.max(0, extra - dt); party += ((music.on || extra ? 1 : 0) - party) * (1 - Math.exp(-2 * dt)); spin += dt * (0.12 + 0.5 * party + (extra ? 1.6 : 0)); ball.rotation.y = spin * 1.6; spots.material.opacity = party * (0.2 + 0.2 * music.loud); spots.visible = party > 0.02;
    if (spots.visible) for (let i = 0; i < N; i++) { const floor = i % 3 === 0, u = ((i * 0.61803 + spin * 0.16) % 1 - 0.5) * 6; if (floor) { o.position.set(u, 0.012, -1.4 + ((i * 0.377) % 1) * 3); o.rotation.set(-Math.PI / 2, 0, 0); } else { o.position.set(u, 0.3 + ((i * 0.733) % 1) * 2.6, wall + 0.075); o.rotation.set(0, 0, 0); } o.scale.set(1.2, 0.8, 1).multiplyScalar(0.7 + (i % 5) * 0.14); o.updateMatrix(); spots.setMatrixAt(i, o.matrix); } spots.instanceMatrix.needsUpdate = true;
  });

  // --- the floor: a rug, a bear that is not real, and cushions to sit on
  b.put(F.rug(3.5, 2.3, '#7c3b35', '#d9a441', TEAL), fx, 0, fz - 0.05, 0);
  const pelt = '#efe6d6'; b.put((q) => { q.add(new THREE.SphereGeometry(0.5, 14, 8), pelt, { skin: 'fur', at: [0, 0.03, 0], scale: [0.85, 0.09, 1.15], vary: 0.05 }).ball(0.16, pelt, { skin: 'fur', at: [0, 0.11, 0.66], scale: [1, 0.8, 1.05], detail: 2 }).ball(0.07, '#f8f2e6', { skin: 'fur', at: [0, 0.09, 0.81], detail: 2 }).ball(0.026, '#23151a', { at: [0, 0.12, 0.87] }); for (const s of [-1, 1]) { q.ball(0.05, pelt, { skin: 'fur', at: [s * 0.11, 0.23, 0.6] }).ball(0.016, '#23151a', { at: [s * 0.06, 0.18, 0.79] }); for (const z of [-0.4, 0.38]) q.add(new THREE.SphereGeometry(0.2, 10, 6), pelt, { skin: 'fur', at: [s * 0.47, 0.03, z], scale: [1.35, 0.14, 0.7], rot: [0, s * z * 1.2, 0], vary: 0.05 }); } }, -1.75, 0.03, 0.18, 0.75);
  for (const [u, v, c, e] of [[1.12, 0.5, TEAL, CREAM], [1.55, 0.05, '#d9693a', GOLD]]) k.cyl(0.29, 0.27, 0.13, c, { skin: 'cloth', at: [u, 0.1, v], sides: 18, vary: 0.04 }).torus(0.28, 0.02, e, { skin: 'cloth', at: [u, 0.1, v], rot: [Math.PI / 2, 0, 0], sides: 20 }).ball(0.02, e, { at: [u, 0.172, v] });
  F.cup(k, 1.2, 0.165, 0.44, RED); b.steam(1.2, 0.25, 0.44, 0.04, 0.13, 0.2);

  b.fairy([[-2.95, 2.74, BACK + 0.28], [-1.0, 2.82, BACK + 0.28], [1.0, 2.82, BACK + 0.28], [2.95, 2.72, BACK + 0.28]]);
  b.scene.add(new THREE.HemisphereLight(0x8f8fb8, 0x7a4228, 0.7));
  b.lamp(0.6, 2.85, 1.5, 0.1, -1.1, 26, 0xffc48a, 1.05); b.glowAt(rx - 0.1, 1.45, rz + 0.35, 0xffc27a, 1.6, 2.4);

  // --- between the sign and the jukebox: what he hangs there himself
  const mine = new THREE.Group(); b.hang(mine, 0, 0, 0); const slots = [[0.5, 1.875], [0.98, 1.89], [0.52, 1.56], [1.0, 1.575]], tilt = [-0.03, 0.025, 0.02, -0.035]; const hung = { prints: new THREE.Group(), cookie: new THREE.Group() }; mine.add(hung.prints, hung.cookie);
  const empty = (g) => { for (const o of [...g.children]) { g.remove(o); o.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); m.material.map?.dispose(); } }); } };
  /** Prints from the photo booth ({ img, name } or null, four of them), and a gingerbread Lily. */
  b.showPrints = (list) => {
    empty(hung.prints); list.forEach((p, i) => {
      if (!p?.img) return; const [x, y] = slots[i], g = new THREE.Group(), f = new Kit(), w = 0.4, h = 0.267; f.box([w + 0.05, h + 0.05, 0.024], [GOLD, DARK, RED, PLANK][i], { at: [0, 0, -0.014] }); g.add(f.build()); const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); m.position.z = 0.002; g.add(m);
      const im = new Image(); im.onload = () => { t.image = im; t.needsUpdate = true; }; im.src = p.img; g.position.set(x, y, wall + 0.05); g.rotation.z = tilt[i]; hung.prints.add(g);
    });
  };
  b.showCookie = (d) => {
    empty(hung.cookie); if (!d) return; const w = 0.36, m = picture(400, Math.round(400 * TALL), w, w * TALL, (c) => drawCookie(c, 400, d)); m.material.transparent = false; m.material.alphaTest = 0.5; m.material.roughness = 0.75; m.position.set(1.42, 1.62, wall + 0.05); m.rotation.z = 0.03; m.castShadow = true; hung.cookie.add(m);
    hung.cookie.add(new Kit().pipe([[1.41, 1.62 + w * TALL * 0.46, wall + 0.045], [1.41, 1.62 + w * TALL * 0.46 + 0.1, wall + 0.03]], 0.004, RED).ball(0.012, GOLD, { at: [1.41, 1.62 + w * TALL * 0.46 + 0.1, wall + 0.03] }).build());
  };

  b.item('fire', 'The fire', [fx, 0.6, fz], [1.1, 1.0, 1.0], () => { stoked = 1.6; b.sound?.rec('whoosh', 0.35, 0.55); b.sound?.rec('wood', 0.3, 0.8); });
  b.item('jukebox', 'Jukebox', [jx, 0.75, jz], [0.95, 1.5, 0.8], () => b.onJukebox?.());
  b.item('records', 'Records', [rx + 0.04, 0.5, rz], [0.92, 0.94, 0.46]);
  b.item('groot', 'Little tree', [rx + 0.32, 1.17, rz + 0.06], [0.22, 0.38, 0.2]);
  b.item('mixtape', 'Mixtape', [rx + 0.06, 1.03, rz + 0.06], [0.24, 0.12, 0.3]);
  b.item('mistletoe', 'Mistletoe', [mx, 2.15, sz + 0.12], [0.26, 0.24, 0.22]);
  b.item('marshmallows', 'Marshmallows', [fx + 0.42, 0.46 + UP, fz + 0.36], [0.26, 0.2, 0.26]);
  b.item('firewood', 'Firewood', [-2.63, 0.24, -0.42], [0.64, 0.48, 0.46]);
  b.item('bigsofa', 'Sofa', [sx, 0.5, sz], [2.4, 0.9, 0.85]);
  b.item('pelt', 'Bear', [-1.75, 0.1, 0.18], [1.2, 0.2, 1.3]);
  b.item('discoball', 'Glitter ball', [1.2, 2.55, -0.35], [0.34, 0.34, 0.34], () => { extra = 6; });

  // what Lily does in here: warms her hands, and nods along when something is on
  const nod = { deep: 0, down: 0, side: 0 }; b.spot = { x: sx - 0.12, y: 0.53, z: sz + 0.2, turn: 0.42, stance: 'warming', nod };
  b.ticks.push((t, dt) => { nod.deep += ((music.on ? 1 : 0) - nod.deep) * (1 - Math.exp(-3 * dt)); nod.down = (0.5 + 0.5 * Math.cos(music.beat * Math.PI * 2)) ** 1.4 - 0.25; nod.side = Math.sin(music.beat * Math.PI / 2); b.spot.stance = music.on ? 'bopping' : 'warming'; });
  return b.done();
}
