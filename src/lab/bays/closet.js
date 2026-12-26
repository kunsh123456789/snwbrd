import * as THREE from 'three';
import { Kit, picture } from './Kit.js';
import { Bay, BACK, HAND } from './Bay.js';
import { Poser, POSES } from '../../wardrobe/poses.js';
import { Stand } from '../../wardrobe/Stand.js';
import { Walker } from '../../resort/Walker.js';
import * as F from '../../resort/rooms/furniture.js';
import { poster, toy, ledge } from './fandom.js';

const { WOOD, DARK, PLANK, PALE, IRON, CREAM, RED, TEAL, GOLD, STEEL } = F, ORANGE = '#d9693a', PINK = '#e79aa9', BLACK = '#23232a', LILAC = '#a585d6', M = { mat: 'metal' };
const HER = { x: 1.12, z: -1.55 };          // where she stands to be looked at
const FRONT = -0.84, SIDE = 0.8, ROD = 2.2; // the curtain in front of her: where, half its width, how high

/** One half of the curtain, hung from its outer edge. `s`: which side. */
function drape(s) {
  const g = new THREE.PlaneGeometry(SIDE, ROD - 0.06, 40, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.045 * Math.sin(((p.getX(i) + SIDE / 2) / SIDE) * 44));
  g.computeVertexNormals(); const m = new Kit().add(g, '#a8324a', { at: [-s * SIDE / 2, ROD / 2, 0], vary: 0.03 }).build(); m.traverse((o) => { if (o.isMesh) o.material.side = THREE.DoubleSide; }); return m;
}

/** Everything she owns to wear, and a curtain to change behind. `dress(on)` draws it back; `her` is the Lily behind it. */
export function closet(x) {
  const b = new Bay(x, 2.7, { floor: 'wood', wall: '#a88078', low: '#6b4a40' }), { k } = b, wall = BACK + 0.06;

  // the long rail: hers are the black ones
  const rx = -1.42, rz = BACK + 0.42, ry = 1.72;
  k.pipe([[rx - 1.05, ry, rz], [rx + 1.05, ry, rz]], 0.02, GOLD, M); for (const s of [-1, 0, 1]) k.pipe([[rx + s * 1.03, ry, rz], [rx + s * 1.03, ry + 0.24, rz]], 0.014, GOLD, M);
  const coats = [BLACK, '#e8e6e2', BLACK, '#b3202c', BLACK, '#d9651d', '#2c2c34', '#e6bf4b', BLACK, '#2c6242', '#7fb9dc', BLACK, LILAC];
  coats.forEach((c, i) => { const cx = rx - 0.93 + i * 0.155, h = [0.72, 0.62, 0.78, 0.66][i % 4]; k.pipe([[cx, ry + 0.02, rz], [cx, ry - 0.06, rz]], 0.006, STEEL, M).coat([0.12, h, 0.42], c, { at: [cx, ry - 0.09 - h / 2, rz], rot: [0, 0.06 * Math.sin(i * 3), 0], vary: 0.06 }); for (const s of [-1, 1]) k.coat([0.085, h * 0.86, 0.12], c, { at: [cx, ry - 0.12 - h * 0.43, rz + s * 0.24], rot: [-s * 0.1, 0, 0], vary: 0.06 }); if (i % 3 === 1) k.box([0.118, 0.07, 0.415], coats[(i + 5) % 13], { skin: 'cloth', at: [cx, ry - 0.34, rz] }); });
  // hats along the top
  k.box([2.2, 0.045, 0.42], WOOD, { at: [rx, 1.98, rz - 0.06] });
  [[RED, 'pom'], [LILAC, 'plain'], [BLACK, 'cat'], ['#e6bf4b', 'pom']].forEach(([c, kind], i) => { const hx = rx - 0.86 + i * 0.36, hy = 2.06, hz = rz; k.ball(0.115, c, { skin: 'cloth', at: [hx, hy, hz], scale: [1, 0.85, 1], detail: 2, vary: 0.04 }).cyl(0.118, 0.115, 0.05, c, { skin: 'cloth', at: [hx, 2.025, hz], vary: 0.1 }); if (kind === 'pom') k.ball(0.04, CREAM, { at: [hx, hy + 0.12, hz] }); if (kind === 'cat') for (const s of [-1, 1]) k.add(new THREE.ConeGeometry(0.036, 0.08, 4), c, { skin: 'cloth', at: [hx + s * 0.06, hy + 0.11, hz] }); });
  F.helmet(k, rx + 0.92, 2.03, rz, ORANGE);
  // shoes under it, in what used to be pairs
  k.box([2.1, 0.035, 0.4], PLANK, { at: [rx, 0.34, rz] }); for (const s of [-1, 0, 1]) k.box([0.035, 0.34, 0.38], DARK, { at: [rx + s * 1.03, 0.17, rz] });
  [BLACK, CREAM, RED, BLACK, TEAL].forEach((c, i) => F.boot(k, rx - 0.8 + i * 0.38, 0.36, rz + 0.02, c)); [PINK, BLACK, GOLD, CREAM].forEach((c, i) => { for (const s of [-1, 1]) if (i !== 2 || s > 0) k.box([0.08, 0.06, 0.24], c, { at: [rx - 0.78 + i * 0.5 + s * 0.055, 0.035, rz + 0.04], rot: [0, s * 0.08 * i, 0] }); });

  // her boards, between the rail and the curtain
  F.boardUp(k, -0.16, BACK + 0.42, '#34476f', CREAM, 1.5); F.boardUp(k, 0.1, BACK + 0.36, '#e2648f', BLACK, 1.45);

  // where she changes
  const { x: hx, z: hz } = HER; for (const [p, q] of [[[hx - SIDE, ROD, FRONT], [hx + SIDE, ROD, FRONT]], [[hx - SIDE, ROD, FRONT], [hx - SIDE, ROD, BACK]], [[hx + SIDE, ROD, FRONT], [hx + SIDE, ROD, BACK]]]) k.pipe([p, q], 0.02, GOLD, M);
  for (const s of [-1, 1]) k.ball(0.035, GOLD, { at: [hx + s * SIDE, ROD, FRONT], ...M }).pipe([[hx + s * SIDE, ROD, FRONT], [hx + s * SIDE, 3.05, FRONT]], 0.01, GOLD, M);
  b.put((q) => { for (const [r, c, y] of [[0.68, CREAM, 0.008], [0.6, '#a8324a', 0.013], [0.3, CREAM, 0.018]]) q.cyl(r, r, 0.012, c, { skin: 'cloth', at: [0, y, 0], sides: 26, vary: 0.04 }); }, hx, 0, hz);
  const halves = [-1, 1].map((s) => ({ s, m: b.hang(drape(s), hx + s * SIDE, 0, FRONT) }));
  const sign = picture(300, 120, 0.46, 0.184, (c, W, H) => { c.fillStyle = '#f6efdc'; c.fillRect(0, 0, W, H); c.fillStyle = '#a8324a'; c.textAlign = 'center'; c.font = `bold 38px ${HAND}`; c.fillText('NO PEEKING', W / 2, 52); c.font = `24px ${HAND}`; c.fillText('(ok, a bit)', W / 2, 92); });
  sign.rotation.z = 0.04; b.hang(sign, hx - 0.02, 1.62, FRONT + 0.07);
  const her = b.her = new Walker(b.group, { boxes: [], circles: [] }); her.place(hx, 0, hz, 0.25); her.group.visible = false;
  const stand = b.stand = new Stand(b.group, hx, -0.12); // what he takes off the rail to look at, before she puts it on

  // a stool with the outfit that did not make it
  const sx = 0.02, sz = -1.45; b.put(F.stool(PINK, 0.46), sx, 0, sz); for (const [i, c] of [BLACK, '#5a83b5', RED].entries()) k.add(new THREE.SphereGeometry(0.5, 9, 6), c, { at: [sx + 0.03 * Math.sin(i * 2), 0.52 + i * 0.05, sz], rot: [0.1, i, 0.1], scale: [0.4 - i * 0.04, 0.12, 0.34], vary: 0.07 }); k.box([0.1, 0.34, 0.03], BLACK, { at: [sx + 0.17, 0.38, sz + 0.06], rot: [0, 0.4, 0.12] });

  // what other people leave behind
  const nx = -1.0, nz = -0.42; for (const s of [-1, 1]) k.box([0.72, 0.36, 0.02], '#b28a58', { at: [nx, 0.19, nz + s * 0.24] }).box([0.02, 0.36, 0.48], '#b28a58', { at: [nx + s * 0.36, 0.19, nz] }).box([0.02, 0.2, 0.46], '#c29a68', { at: [nx + s * 0.44, 0.33, nz], rot: [0, 0, -s * 0.9] });
  k.box([0.7, 0.02, 0.46], '#8d6a40', { at: [nx, 0.05, nz] }); for (const [i, c] of [TEAL, '#e6bf4b', '#5b8f4e', '#2a4bb0'].entries()) k.add(new THREE.SphereGeometry(0.5, 9, 6), c, { at: [nx - 0.2 + i * 0.13, 0.31 + 0.02 * (i % 2), nz + 0.08 * Math.sin(i * 2)], rot: [0.3, i, 0.2], scale: [0.34, 0.18, 0.32], vary: 0.07 });
  for (const s of [-1, 1]) k.box([0.1, 0.32, 0.03], '#5a83b5', { at: [nx + 0.25 + s * 0.06, 0.26, nz + 0.27], rot: [0, 0, s * 0.05], vary: 0.05 }); k.box([0.23, 0.1, 0.1], '#5a83b5', { at: [nx + 0.25, 0.42, nz + 0.22] });                                     // trousers over the edge
  k.box([0.09, 0.13, 0.04], ORANGE, { skin: 'cloth', at: [nx - 0.24, 0.45, nz + 0.05], rot: [0.1, 0.3, 0.2] }); for (let i = 0; i < 4; i++) k.box([0.018, 0.08, 0.03], ORANGE, { skin: 'cloth', at: [nx - 0.29 + i * 0.024, 0.545, nz + 0.05], rot: [0.1, 0.3, 0.2] });                                    // one glove, waving
  for (const s of [-1, 1]) k.cyl(0.042, 0.042, 0.012, '#15151a', { at: [nx + 0.02 + s * 0.05, 0.44, nz + 0.1], rot: [1.1, 0, 0] });
  const mine = picture(300, 120, 0.42, 0.168, (c, W, H) => { c.fillStyle = '#c9a272'; c.fillRect(0, 0, W, H); c.fillStyle = '#23151a'; c.textAlign = 'center'; c.font = `bold 50px ${HAND}`; c.fillText('NOT MINE', W / 2, 62); c.font = `24px ${HAND}`; c.fillText('come and get it', W / 2, 98); }); b.hang(mine, nx - 0.12, 0.19, nz + 0.254);
  F.boot(k, nx - 0.62, 0, nz + 0.02, '#8a6a3c');

  // the end wall: a mirror to walk past, belts
  const mx = 2.6; k.box([0.04, 1.5, 0.62], GOLD, { at: [mx, 0.95, -0.2], rot: [0, 0, 0.05], ...M }).box([0.045, 1.38, 0.5], '#b9c9cf', { at: [mx - 0.006, 0.95, -0.2], rot: [0, 0, 0.05], ...M });
  b.put(F.rug(2.7, 1.5, '#7c3b35', CREAM, TEAL), 0.95, 0, -0.05, -0.03); // room for all of her

  b.fairy([[-2.55, 2.72, BACK + 0.25], [-0.9, 2.78, BACK + 0.25], [0.3, 2.74, BACK + 0.25]]);
  b.scene.add(new THREE.HemisphereLight(0xcdbfe0, 0x74513c, 1.05));
  const lamp = b.lamp(0.1, 2.85, 1.7, 0.2, -1.2, 36, 0xffdcb4, 1.0); b.glowAt(rx, 2.4, BACK + 0.9, 0xffc890, 2.6, 3.4); b.glowAt(hx - 0.6, 1.9, -0.4, 0xffe2c4, 1.4, 2.6);

  let open = 0; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; b.dressed = false; b.pose = null;
  b.ticks.push((t, dt) => {
    const out = b.dressed && !b.item3d ? 1 : 0, was = open; open += (out - open) * (1 - Math.exp(-6 * dt)); if (Math.abs(open - out) < 0.002) open = out;
    for (const { s, m } of halves) { m.scale.x = 1 - 0.84 * open; m.rotation.z = s * 0.04 * Math.sin(Math.PI * open); }
    sign.position.x = hx - 0.02 - (SIDE - 0.1) * open; sign.scale.x = 1 - 0.6 * open;
    if (b.glad > 0) b.glad -= dt; her.mood = b.face ?? (b.glad > 0 ? 'sparkle' : POSES.find((o) => o.id === b.pose)?.mood ?? null); her.group.visible = open > 0.01; if (her.group.visible) { her.update(dt); if (her.mixer) { (b.poser ??= new Poser(her.group, calm)).update(dt, b.pose); } }
    if (b.dressed || open !== was) lamp.shadow.needsUpdate = true;
  });
  b.show = (item) => { b.item3d = item; if (item) stand.show(item.key, item.look); else stand.hide(); };
  b.dress = (on) => { b.dressed = on; if (on) stand.ready(); b.show(null); b.pose = b.face = null; b.glad = 0; if (on) { her.place(hx, 0, hz, 0.25); her.still = 0; } };

  b.item('curtain', 'Get changed', [hx, 1.1, FRONT], [2 * SIDE, 2.2, 0.16], () => b.onDress());
  b.item('rail', 'Lily\'s clothes', [rx, 1.3, rz], [2.1, 0.95, 0.6], () => b.onDress());
  b.item('hats', 'Hats', [rx, 2.12, rz], [2.2, 0.26, 0.4]);
  b.item('shoes', 'Boots and shoes', [rx, 0.36, rz], [2.1, 0.7, 0.42]);
  b.item('boards', 'Old boards', [-0.03, 0.8, BACK + 0.36], [0.56, 1.5, 0.3]);
  b.item('reject', 'Not today', [sx, 0.45, sz], [0.44, 0.5, 0.4]);
  b.item('notmine', 'Not hers', [nx, 0.28, nz], [0.8, 0.62, 0.62]);
  b.item('longmirror', 'Long mirror', [mx, 0.95, -0.2], [0.12, 1.5, 0.64]);
  // what she is a fan of
  poster(b, 'spider', -0.16, 2.42); poster(b, 'page', 0.2, 2.4); poster(b, 'marathon', -0.16, 1.92); ledge(b, 0.2, 1.72, 0.34); toy(b, 'doom', 0.2, 1.72, wall + 0.1, 0, 1.25); toy(b, 'helmet', rx + 0.58, 2.0, rz, 0.1, 1.15);
  b.spot = { x: 1.3, y: 0.015, z: -0.56, turn: -1.2, stance: 'carpet' };
  return b.done();
}
