import * as THREE from 'three';

const W = 128, H = 512;                                 // big square pixels, like her face; the board is about 1 to 5
/** What is painted on the top of the board. Drawn the way up it hangs on her back, which is the other way up on the board. */
const DECKS = {
  sunset(c) { ['#2b1b4d', '#5a2467', '#a02f6b', '#dc4d56', '#f3803f', '#f9b64d', '#fde08a'].forEach((q, i) => { c.fillStyle = q; c.fillRect(0, i * 74, W, 75); }); c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(64, 330, 40, 0, 7); c.fill(); c.fillStyle = '#f3803f'; for (let i = 0; i < 4; i++) c.fillRect(20, 338 + i * 9, 90, 2 + i); c.fillStyle = '#1b1233'; c.beginPath(); c.moveTo(0, 440); [[20, 405], [38, 428], [64, 385], [90, 425], [108, 402], [128, 432]].forEach((p) => c.lineTo(...p)); c.lineTo(128, 512); c.lineTo(0, 512); c.fill(); },
  checker(c) { for (let y = 0; y < 16; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? '#17171c' : '#efe9dc'; c.fillRect(x * 32, y * 32, 32, 32); } c.fillStyle = '#d3242f'; c.fillRect(0, 224, W, 64); c.fillStyle = '#efe9dc'; c.fillRect(0, 222, W, 4); c.fillRect(0, 286, W, 4); },
  flames(c) { c.fillStyle = '#16141a'; c.fillRect(0, 0, W, H); const lick = (col, top, w) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); const n = 4; for (let i = 0; i <= n; i++) { const x = (i / n) * W, y = top + (i % 2 ? 70 : 0) + ((i * 37) % 50); c.quadraticCurveTo(x - w, y + 90, x, y); c.quadraticCurveTo(x + 4, y + 110, x + W / n / 2, y + 120); } c.lineTo(W, H); c.fill(); }; lick('#c2201f', 90, 20); lick('#ee6a1c', 190, 16); lick('#fbc13a', 300, 12); lick('#fff0b0', 400, 8); },
  berry(c) { c.fillStyle = '#d8283f'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffe2a6'; for (let i = 0; i < 15; i++) for (let x = 0; x < 5; x++) { c.beginPath(); c.ellipse(x * 30 + (i % 2) * 15, 128 + i * 26, 3, 6, 0, 0, 7); c.fill(); } c.fillStyle = '#3f9a45'; c.fillRect(0, 0, W, 74); c.beginPath(); c.moveTo(0, 70); [[16, 122], [34, 74], [64, 140], [94, 74], [112, 122], [128, 70]].forEach((p) => c.lineTo(...p)); c.fill(); },
  aurora(c) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d1033'); g.addColorStop(1, '#1c2a5e'); c.fillStyle = g; c.fillRect(0, 0, W, H); [['#38e0a0', 170, 30], ['#5ac8f0', 250, 26], ['#a86cf0', 90, 24]].forEach(([q, y, a], n) => { for (let x = 0; x < W; x += 4) { const t = y + Math.sin(x * 0.05 + n * 2) * a; c.globalAlpha = 0.85; c.fillStyle = q; c.fillRect(x, t, 4, 24); c.globalAlpha = 0.4; c.fillRect(x, t - 60, 4, 60); c.globalAlpha = 0.15; c.fillRect(x, t - 110, 4, 50); } }); c.globalAlpha = 1; c.fillStyle = '#fff'; for (let i = 0; i < 46; i++) c.fillRect((i * 53) % 128, (i * 97) % 380, 3, 3); c.fillStyle = '#0a0b1e'; for (let i = 0; i < 6; i++) { const x = i * 25, t = 390 + ((i * 41) % 34); c.beginPath(); c.moveTo(x - 20, 512); c.lineTo(x, t); c.lineTo(x + 20, 512); c.fill(); } },
  piggy(c) { c.fillStyle = '#f2a0b6'; c.fillRect(0, 0, W, H); c.fillStyle = '#e88aa4'; for (let i = 0; i < 16; i++) c.fillRect((i * 47) % 110, (i * 83) % 500, 18, 6); const px = (q, x, y, w, h) => { c.fillStyle = q; c.fillRect(24 + x * 8, 200 + y * 8, w * 8, h * 8); }; c.fillStyle = '#fff4f0'; c.fillRect(0, 180, W, 128); px('#d9607f', 0, -1, 3, 3); px('#d9607f', 7, -1, 3, 3); px('#f2a0b6', 0, 1, 10, 9); px('#23151a', 1, 3, 2, 2); px('#23151a', 7, 3, 2, 2); px('#fff', 1, 3, 1, 1); px('#fff', 7, 3, 1, 1); px('#d9607f', 3, 5, 4, 3); px('#7c2b42', 3.7, 6, 1, 1); px('#7c2b42', 5.3, 6, 1, 1); },
};
const made = {}, drawn = {};
/** The same, small, for a button: an address, or null. */
export const deckIcon = (name) => (deck(name) ? drawn[name].toDataURL() : null);
/** The picture for a design, or null for the one her board came with. */
export function deck(name) {
  if (!DECKS[name]) return null;
  if (made[name]) return made[name];
  const c = document.createElement('canvas'); c.width = W; c.height = H; DECKS[name](c.getContext('2d')); drawn[name] = c;
  const f = document.createElement('canvas'); f.width = W; f.height = H; const g = f.getContext('2d'); g.translate(W, H); g.rotate(Math.PI); g.drawImage(c, 0, 0);
  const t = new THREE.CanvasTexture(f); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.magFilter = THREE.NearestFilter;
  return (made[name] = t);
}
