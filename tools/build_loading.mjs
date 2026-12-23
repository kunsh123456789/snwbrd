// Draws the picture behind the loading screen: node tools/build_loading.mjs  ->  src/title/loading.svg
// Flat facets in the colours of the title at sunset. It is on screen before any of the game's code has arrived, so it has to be small.
import { writeFileSync } from 'node:fs';
const W = 1600, H = 900;
let seed = 11; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };
const hex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t);
const poly = (pts, fill) => { const c = hex(fill); return `<path fill="${c}" stroke="${c}" d="M${pts.map((p) => p.map(Math.round).join(' ')).join('L')}z"/>`; }; // the thin line of the same colour closes the seams

/** A mountain: a ridge from its top to its foot, rows of facets on either side; the sun is on the side `sun` points to (-1 left, 1 right). */
function peak(x, top, foot, wide, { lit, dark, snow, line, sun }) {
  const rows = 6, out = [], ridge = [], sides = [[], []];
  for (let r = 0; r <= rows; r++) {
    const t = (r / rows) ** 1.15, y = top + (foot - top) * t, w = wide * t ** 0.86;
    ridge.push([x + (r ? rnd(-0.1, 0.1) * w : 0), y]);
    [-1, 1].forEach((s, k) => { const e = x + s * w * rnd(0.88, 1.08); sides[k].push([[x + s * w * rnd(0.42, 0.58), y + (r && r < rows ? rnd(-14, 14) : 0)], [e, y + (r && r < rows ? rnd(-10, 10) : 0)]]); });
  }
  [-1, 1].forEach((s, k) => {
    for (let r = 0; r < rows; r++) {
      const a = [ridge[r], ...sides[k][r]], b = [ridge[r + 1], ...sides[k][r + 1]];
      for (let i = 0; i < 2; i++) for (const tri of [[a[i], b[i], b[i + 1]], [a[i], b[i + 1], a[i + 1]]]) {
        const on = s === sun, high = 1 - (tri[0][1] + tri[1][1] + tri[2][1]) / 3 / foot, white = high > line + rnd(-0.12, 0.12);
        const base = white ? mix(snow[1], snow[0], on ? 1 : 0.12) : mix(dark, lit, on ? 0.85 : 0.1), j = rnd(-9, 9);
        out.push(poly(tri, base.map((v) => v + j)));
      }
    }
  });
  return out.join('');
}
function fir(x, y, h) {
  let d = ''; const w = h * 0.3;
  for (let i = 0; i < 3; i++) { const t = y - h + h * i * 0.24, b = t + h * 0.44, k = w * (0.5 + i * 0.27); d += poly([[x, t], [x - k, b], [x, b + h * 0.04]], rgb('#4a4146')) + poly([[x, t], [x + k, b], [x, b + h * 0.04]], rgb('#33292f')) + poly([[x, t], [x - k * 0.5, t + (b - t) * 0.52], [x + k * 0.1, t + (b - t) * 0.4]], rgb('#e6d6cb')); }
  return d;
}
const far = { lit: '#b79c8b', dark: '#8d7a78', snow: ['#ecdccb', '#ab9b9b'], line: 0.42 }, near = { lit: '#8a6f64', dark: '#54464b', snow: ['#f3e4d3', '#94868c'], line: 0.4 };
const snow = (pts, c) => poly([...pts, [W, H], [0, H]], rgb(c));
const art = [
  `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9a69c"/><stop offset=".45" stop-color="#ecd3ab"/><stop offset=".72" stop-color="#f8e8c9"/></linearGradient><radialGradient id="g"><stop offset="0" stop-color="#fffaf0"/><stop offset=".13" stop-color="#fff6e2"/><stop offset=".16" stop-color="#fff0d0" stop-opacity=".75"/><stop offset="1" stop-color="#fbe9c6" stop-opacity="0"/></radialGradient></defs>`,
  `<path fill="url(#s)" d="M0 0h${W}v${H}H0z"/>`,
  `<circle cx="760" cy="400" r="330" fill="url(#g)"/>`,
  peak(500, 400, 690, 260, { ...far, sun: 1 }), peak(980, 430, 690, 210, { ...far, sun: -1 }), peak(740, 540, 700, 200, { ...far, sun: 1 }),
  peak(170, 270, 720, 360, { ...near, sun: 1 }), peak(1240, 90, 730, 430, { ...near, sun: -1 }), peak(1560, 330, 730, 260, { ...near, sun: -1 }),
  snow([[0, 668], [260, 700], [620, 684], [980, 706], [1330, 680], [W, 694]], '#dccdc3'),
  ...[[70, 730, 120], [128, 742, 84], [205, 726, 62], [1395, 722, 74], [1450, 738, 118], [1530, 730, 92], [1585, 746, 130], [1330, 712, 48]].map((t) => fir(...t)),
  snow([[0, 742], [380, 716], [800, 756], [1220, 730], [W, 752]], '#e9dcd1'),
  snow([[0, 838], [520, 800], [1050, 822], [W, 776]], '#f4ebe2'),
].join('');
writeFileSync(new URL('../src/title/loading.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice">${art}</svg>\n`);
