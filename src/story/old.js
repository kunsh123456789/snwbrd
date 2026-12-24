import * as THREE from 'three';
import { Kit } from '../lab/Kit.js';

const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
/** Dice that always fall the same. */
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** A name with a nail drawn through it, over and over. */
function scratched(x, u, v, w, h, r, dark = '#2a2320', pale = '#d9d2c4') {
  x.lineCap = 'round'; for (let i = 0; i < 46; i++) { const a = v + r() * h, b = a + (r() - 0.5) * h * 0.9; x.strokeStyle = i % 3 ? pale : dark; x.globalAlpha = 0.5 + 0.5 * r(); x.lineWidth = 1 + 2.4 * r(); x.beginPath(); x.moveTo(u + r() * w * 0.25, a); x.lineTo(u + w * (0.6 + 0.4 * r()), b); x.stroke(); } x.globalAlpha = 1;
}
/** The firm's mark, as on the lift and the label: a peak with a hole in it. */
export function mark(x, u, v, r, ink = '#c9ced2') { x.fillStyle = ink; x.beginPath(); x.moveTo(u, v - r); x.lineTo(u + r * 1.12, v + r); x.lineTo(u - r * 1.12, v + r); x.closePath(); x.moveTo(u + r * 0.32, v + r * 0.35); x.arc(u, v + r * 0.35, r * 0.32, 0, 7, true); x.fill('evenodd'); }

export const LONG = 1.52, HIGH = 0.026;
/** The snowboard from under the dust sheet: it lies along z, its nose at +z, its top at y = 0. */
export function oldBoard() {
  const N = 40, M = 8, pos = [], uv = [], index = [], half = LONG / 2;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const z = (i / N * 2 - 1) * half, e = Math.min(1, (half - Math.abs(z)) / 0.15), wide = (0.122 + 0.022 * (z / half) ** 2) * Math.sqrt(Math.max(0, 1 - (1 - e) ** 2)), up = 0.1 * Math.max(0, (Math.abs(z) - 0.55) / 0.21) ** 1.7; pos.push((j / M * 2 - 1) * wide, up, z); uv.push(j / M, i / N); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j; index.push(a, a + M + 1, a + 1, a + 1, a + M + 1, a + M + 2); }
  const top = new THREE.BufferGeometry(); top.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); top.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); top.setIndex(index); top.computeVertexNormals();
  const under = top.clone(); under.translate(0, -0.014, 0); under.index.array.reverse(); under.computeVertexNormals();
  const map = canvas(256, 1024, (x, w, h) => {
    const r = dice(77); x.fillStyle = '#27506a'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8783a'; x.beginPath(); x.moveTo(0, h * 0.62); x.lineTo(w, h * 0.5); x.lineTo(w, h * 0.6); x.lineTo(0, h * 0.72); x.fill(); x.fillStyle = '#e4d3ac'; x.beginPath(); x.moveTo(0, h * 0.73); x.lineTo(w, h * 0.61); x.lineTo(w, h * 0.635); x.lineTo(0, h * 0.755); x.fill();
    for (let i = 0; i < 260; i++) { x.strokeStyle = r() < 0.5 ? 'rgba(225,220,205,.35)' : 'rgba(20,25,30,.35)'; x.lineWidth = 0.6 + 1.6 * r(); const u = r() * w, v = r() * h, l = 10 + 60 * r(), a = (r() - 0.5) * 1.4 + 1.57; x.beginPath(); x.moveTo(u, v); x.lineTo(u + Math.cos(a) * l, v + Math.sin(a) * l); x.stroke(); }
    for (let i = 0; i < 70; i++) { x.fillStyle = 'rgba(214,204,180,.55)'; const s = r() < 0.5 ? r() * 9 : w - r() * 9; x.fillRect(s, r() * h, 3 + 8 * r(), 4 + 14 * r()); }
    x.save(); x.translate(w / 2, h * 0.865); x.fillStyle = '#e9dfc8'; x.fillRect(-88, -26, 176, 52); x.fillStyle = '#3a3230'; x.font = '700 38px Unbounded, "Arial Black", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 5; i++) x.fillRect(-66 + i * 28, -16, 13, 32); scratched(x, -90, -28, 180, 56, r); scratched(x, -90, -28, 180, 56, r, '#17120f', '#efe6d2'); x.restore();
  });
  const g = new THREE.Group(), add = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  add(top, new THREE.MeshStandardMaterial({ map, roughness: 0.62, side: THREE.DoubleSide })); add(under, new THREE.MeshStandardMaterial({ color: '#8f8a7c', roughness: 0.7, side: THREE.DoubleSide })); return g;
}
/** A binding for one boot, along x (the toes at -x): a plate, a highback, and two straps. `straps`: turned from 0, done up, to 1, hanging open. */
export function binding() {
  const k = new Kit(), g = new THREE.Group(); k.box([0.27, 0.018, 0.115], '#2c2f35', { at: [0, 0.01, 0] }).box([0.03, 0.2, 0.1], '#33373e', { at: [0.125, 0.11, 0], rot: [0, 0, -0.16] }); for (const s of [-1, 1]) k.box([0.2, 0.035, 0.012], '#3b4048', { at: [0.02, 0.035, s * 0.062], mat: 'metal' }); g.add(k.build());
  g.straps = [-0.055, 0.03].map((x, i) => { const p = new THREE.Group(), q = new Kit(), high = i ? 0.13 : 0.098; q.add(new THREE.TorusGeometry(0.066, 0.011, 8, 20, Math.PI).scale(1, (high - 0.03) / 0.066, 1).rotateY(Math.PI / 2), '#9a4a2c', { vary: 0.03 }).box([0.05, 0.014, 0.05], '#6a3322', { at: [0, high - 0.028, 0], rot: [0, 0, 0] }).box([0.03, 0.03, 0.012], '#aeb6bd', { at: [0, 0.012, -0.068], mat: 'metal' }); const m = q.build(); m.position.z = -0.066; p.add(m); p.position.set(x, 0.035, 0.066); g.add(p); return p; });
  g.open = (k0, k1 = k0) => g.straps.forEach((p, i) => { p.rotation.x = 1.9 * (i ? k1 : k0); }); return g;
}
/** The second helmet: small, dusty, and there was a name on it. Its rim is at y = 0, its front at +z. */
export function oldHelmet() {
  const g = new THREE.Group(), map = canvas(512, 256, (x, w, h) => { const r = dice(41); x.fillStyle = '#b9503a'; x.fillRect(0, 0, w, h); x.fillStyle = '#e9dfc8'; x.fillRect(w * 0.18, h * 0.6, w * 0.14, h * 0.2); x.fillStyle = '#3a3230'; for (let i = 0; i < 5; i++) x.fillRect(w * 0.195 + i * 12, h * 0.645, 6, h * 0.11); scratched(x, w * 0.17, h * 0.58, w * 0.16, h * 0.24, r); x.fillStyle = 'rgba(176,166,146,.5)'; x.fillRect(0, 0, w, h * 0.42); for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(196,186,164,${0.12 + 0.3 * r()})`; const s = 2 + 9 * r(); x.fillRect(r() * w, r() * h, s, s * 0.6); } });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.108, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.56).scale(0.95, 1.05, 1.12), new THREE.MeshStandardMaterial({ map, roughness: 0.75, side: THREE.DoubleSide })), rim = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.0065, 8, 40).rotateX(Math.PI / 2).scale(0.95, 1, 1.12), new THREE.MeshStandardMaterial({ color: '#2f2a28', roughness: 0.8 })); rim.position.y = -0.02; g.add(shell, rim); g.position.y = 0;
  for (const m of [shell, rim]) m.castShadow = true; return g;
}
/** The ninth part: black, smooth, and nothing on it but a tiny logo. It lies along z like the rest, to be held at +z. */
export function ninth() {
  const g = new THREE.Group(), black = new THREE.MeshStandardMaterial({ color: '#0b0c10', roughness: 0.16, metalness: 0.35 }), body = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.1, 14, 34).rotateX(Math.PI / 2).scale(1, 0.72, 1), black); body.position.z = -0.01; g.add(body);
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.019, 0.019).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: canvas(128, 128, (x) => { x.clearRect(0, 0, 128, 128); mark(x, 64, 62, 44, '#b9c4cc'); }), transparent: true })); logo.position.set(0, 0.0368, -0.055); g.add(logo);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g;
}
/** A left glove, frozen stiff, palm down, its fingers along -z. Of the kind Lily gave him. */
export function frozenGlove() {
  const k = new Kit(), C = '#2f5a5c', ICE = '#cfe0ea'; k.ball(0.055, C, { at: [0, 0.03, 0], scale: [0.82, 0.42, 1], detail: 3 }); [[-0.034, 0.055, 0.12], [-0.012, 0.066, 0.03], [0.012, 0.062, -0.04], [0.034, 0.05, -0.13]].forEach(([x, l, a]) => k.add(new THREE.CapsuleGeometry(0.0135, l, 5, 10).rotateX(Math.PI / 2), C, { at: [x - 0.02 * a, 0.026, -0.045 - l / 2], rot: [0.12, a, 0] }));
  k.add(new THREE.CapsuleGeometry(0.0145, 0.036, 5, 10).rotateX(Math.PI / 2), C, { at: [0.052, 0.025, -0.012], rot: [0, -0.75, 0] }).cyl(0.047, 0.041, 0.055, '#c8783a', { at: [0, 0.03, 0.07], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.6], sides: 18 });
  for (const [x, y, z, r] of [[-0.01, 0.052, -0.01, 0.02], [0.02, 0.045, -0.06, 0.014], [-0.03, 0.043, -0.075, 0.011], [0.01, 0.055, 0.075, 0.018]]) k.ball(r, ICE, { at: [x, y, z], scale: [1.4, 0.35, 1.2], detail: 2 }); return k.build();
}
/** Where somebody lived, or a few people did: two tents gone flat, crates, a cold fire, a mast that has come down. The way in is from -z. */
export function camp() {
  const k = new Kit(), g = new THREE.Group(), SNOW = '#e6ecf2', CANVAS = '#7d7a5e', WOOD = '#6b553f', IRON = '#353a42';
  const tent = (x, z, turn, sag, c) => { const w = 1.25, l = 1.7, h = 1.5, P = []; const at = (u, v, y) => { const q = new THREE.Vector3(u, y, v).applyAxisAngle(new THREE.Vector3(0, 1, 0), turn); return [q.x + x, q.y, q.z + z]; }; // two sides, its ridge let down in the middle
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { const p = (a, b) => { const u = b / 5, v = a / 8 * 2 - 1, ridge = h * (1 - sag * (1 - v * v)) * (v < -0.8 ? 0.75 : 1); return at(s * w * (1 - u) + s * 0.1 * Math.sin(a * 2.1 + b), v * l, ridge * u - 0.25 * Math.sin(u * 3.1) * (0.6 + sag)); }; const A = p(i, j), B = p(i + 1, j), C = p(i, j + 1), D = p(i + 1, j + 1); P.push(...A, ...B, ...C, ...B, ...D, ...C); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: 1, side: THREE.DoubleSide, flatShading: true })); m.castShadow = m.receiveShadow = true; g.add(m);
    for (const v of [-l, l]) { const [a, , b] = at(0, v, 0); k.cyl(0.028, 0.028, h, WOOD, { at: [a, h / 2, b] }); } const [a, , b] = at(0.75, 0.1, 0); k.ball(0.9, SNOW, { at: [a, 0.12, b], scale: [0.7, 0.34, 1.5], detail: 3, vary: 0.01 }); };
  tent(-3.1, 2.6, 0.5, 0.28, CANVAS); tent(3.2, 3.6, -0.45, 0.62, '#6f6652');
  const crate = (x, y, z, turn, tip = 0) => { k.box([0.72, 0.5, 0.5], '#8a7452', { at: [x, y + 0.25, z], rot: [0, turn, tip] }); for (const v of [-0.2, 0.2]) k.box([0.75, 0.06, 0.53], WOOD, { at: [x - Math.sin(tip) * v, y + 0.25 + v, z], rot: [0, turn, tip] }); const l = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.17), new THREE.MeshStandardMaterial({ map: canvas(128, 128, (c) => { c.clearRect(0, 0, 128, 128); mark(c, 64, 62, 46, '#231c18'); }), transparent: true, roughness: 1 })); l.position.set(x - Math.sin(turn) * 0.27, y + 0.25, z - Math.cos(turn) * 0.27); l.rotation.set(0, turn + Math.PI, -tip); g.add(l); };
  crate(1.5, -0.04, 1.7, 0.35); crate(2.05, -0.1, 0.95, -0.5, 0.18); crate(1.62, 0.46, 1.74, 0.62); k.box([0.8, 0.09, 0.56], SNOW, { at: [1.62, 1.0, 1.74], rot: [0, 0.62, 0], vary: 0.01 });
  for (let i = 0; i < 9; i++) { const a = i * 0.7; k.ball(0.12, '#4d4a4a', { at: [-0.75 + 0.42 * Math.cos(a), 0.03, 1.9 + 0.42 * Math.sin(a)], scale: [1, 0.7, 1.1], detail: 1 }); } for (let i = 0; i < 4; i++) k.cyl(0.035, 0.03, 0.55, '#17120f', { at: [-0.75, 0.08, 1.9], rot: [1.35, i * 0.8, 0] });
  k.cyl(0.035, 0.035, 4.6, IRON, { at: [0.3, 0.55, 5.2], rot: [0, 0.2, 1.42], mat: 'metal' }); for (const u of [-1.6, -0.9, -0.2]) k.cyl(0.014, 0.014, 0.9, IRON, { at: [0.3 + u, 0.55 - u * 0.15, 5.2], rot: [Math.PI / 2 - 0.3, 0, 0], mat: 'metal' }); // the mast of a radio
  k.cyl(0.05, 0.05, 0.1, '#5d6873', { at: [-1.35, 0.05, 1.35], rot: [1.4, 0, 0.5], mat: 'metal' }); g.add(k.build()); return g;
}
/** A dust sheet over something `w` wide, `d` deep and `h` high, round its own foot. */
export function dustSheet(w, h, d, seed = 1, color = '#b9b3a4') {
  const r = dice(seed * 991), N = 44, M = 16, a0 = r() * 6, pos = [], index = [];
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, u = j / M, top = u < 0.35, k = top ? u / 0.35 : 1, down = top ? 0 : (u - 0.35) / 0.65, c = Math.cos(a), s = Math.sin(a), sq = 1 / Math.max(Math.abs(c), Math.abs(s)) ** 0.62, fold = (0.03 + 0.1 * down) * Math.sin(a * 11 + a0) + 0.05 * down * Math.sin(a * 5 + 2 * a0), out = k * sq * (0.93 + 0.16 * down + fold * (0.35 + 0.65 * down)); pos.push(c * w / 2 * out, h * (1 - down) + (top ? 0.05 * h * (1 - k * k) : 0.012) - (top ? 0.02 : 0), s * d / 2 * out); }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; index.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(index); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; return m;
}
