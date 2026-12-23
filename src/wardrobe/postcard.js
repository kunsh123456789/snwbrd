import './postcard.css';

/** A picture postcard from the next game, drawn in big squares: Lily on a wave, a pier, and a low sun. It hangs about for a while and goes by itself. */
function draw(c) {
  const px = (q, x, y, w, h) => { c.fillStyle = q; c.fillRect(x, y, w, h); }, W = 160, H = 100;
  ['#2d1b52', '#5a2568', '#a43a72', '#e25a5e', '#f78a4a', '#ffb750', '#ffdc83'].forEach((q, i) => px(q, 0, i * 8, W, 9));
  for (let y = -13; y <= 13; y++) { const w = Math.round(Math.sqrt(182 - y * y)); px(y % 4 === 3 && y > 0 ? '#f78a4a' : '#fff1b8', 112 - w, 44 + y, 2 * w, 1); }
  ['#1f7f95', '#1a6b83', '#155a72'].forEach((q, i) => px(q, 0, 57 + i * 8, W, 9)); for (let i = 0; i < 22; i++) px('#ffd98a', 98 + (i * 17) % 32, 58 + i, 5 + (i * 7) % 9, 1);
  for (const [x, y, s] of [[22, 40, 1], [38, 44, 0.8]]) { px('#241334', x, y - 18 * s, 2, 36 * s); for (let i = 0; i < 6; i++) for (let k = 0; k < 9 * s; k++) { const a = -0.3 + i * 0.75; px('#241334', Math.round(x + Math.cos(a) * k), Math.round(y - 18 * s + Math.sin(a) * k * 0.6 + k * k * 0.03), 2, 1); } }
  px('#241334', 0, 55, 62, 5); for (let x = 3; x < 62; x += 9) px('#241334', x, 59, 2, 10); // the pier
  for (let x = 44; x < W; x++) { const t = (x - 44) / 116, top = Math.round(80 - 26 * Math.sin(Math.min(1, t * 1.5) * 1.57) + 9 * t); px('#27a9b0', x, top, 1, H - top); px('#6fdcd0', x, top + 5, 1, 2); px('#f4fbf6', x, top - 1 - (x * 7) % 3, 1, 3); if (x % 7 < 3) px('#1c8896', x, top + 13, 1, 18); }
  px('#e8f7f2', 0, 90, W, 1); px('#155a72', 0, 91, W, 9);
  // her, on the face of it
  c.save(); c.translate(88, 50); c.scale(1.5, 1.5); c.imageSmoothingEnabled = false; px('#ff6b4a', -17, 6, 34, 3); px('#ffd98a', -9, 6, 14, 3); px('#e3ab86', -5, -2, 3, 8); px('#e3ab86', 3, -2, 3, 8); px('#f2604a', -5, -4, 11, 3); px('#e3ab86', -3, -10, 7, 6); px('#ffb52e', -4, -12, 9, 4); px('#e3ab86', -13, -11, 9, 2); px('#e3ab86', 5, -11, 9, 2); px('#e3ab86', -2, -19, 6, 7); px('#50382f', -4, -21, 8, 4); px('#50382f', -5, -19, 3, 8); px('#50382f', -8, -24, 5, 5); c.restore();
  for (let i = 0; i < 16; i++) px('#ffffff', 60 + (i * 13) % 20, 60 + (i * 5) % 18, 2, 2);
}
let gone = 0;
export function postcard() {
  document.getElementById('postcard')?.remove(); clearTimeout(gone);
  const root = document.createElement('figure'), c = document.createElement('canvas'), t = document.createElement('figcaption'); root.id = 'postcard'; c.width = 160; c.height = 100; draw(c.getContext('2d'));
  c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'A postcard: Lily surfing off a beach in California at sunset'); t.innerHTML = '<b>SRFBRD</b><span>California. Sand. No jackets.</span>'; root.append(c, t); document.body.append(root);
  gone = setTimeout(() => { root.classList.add('off'); gone = setTimeout(() => root.remove(), 700); }, 11000);
}
