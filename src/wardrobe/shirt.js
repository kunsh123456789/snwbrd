import { HUES } from './swimsets.js';

/**
 * What is drawn on her T-shirt, front (`f`) and back (`b`), and how it is painted. A drawing is a list of marks, not a picture, so it stays sharp
 * and small. Places and sizes are in thousandths of a square that lies over the whole shirt (PLANE), from its top left as you look at that side:
 *   ['l', color, wide, [x, y, x, y, ...]]          a line        ['e', wide, [...]]   rubbed out
 *   ['s', color, size, which, x, y, turn]          a stamp       ['t', color, size, words, x, y, turn]
 */
export const PLANE = { x: 0.40, low: 0.79, high: 1.59 }, MOST = 140, POINTS = 5200, LETTERS = 18;
const N = 1000, num = (v, lo, hi, or) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, Math.round(+v))) : or), ink = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : '#232128'), { PI, cos, sin, max, min, abs } = Math;
/** From her to the drawing: x across and y up, in metres. */
export const across = (x, back) => ((back ? -x : x) / (2 * PLANE.x) + 0.5) * N, down = (y) => (PLANE.high - y) / (PLANE.high - PLANE.low) * N;

// ---- the shirt, laid flat. Metres on her: half as wide at a height, and the top and bottom of a sleeve as far out as x
export const HEM = 0.868, CUFF = 0.362, NECK = { x: 0.080, z: 0.066, mid: -0.020 };
export const along = (rows, v, k = 1) => { let i = 1; while (i < rows.length - 1 && rows[i][0] < v) i++; const a = rows[i - 1], b = rows[i], u = min(1, max(0, (v - a[0]) / (b[0] - a[0]))); return a[k] + (b[k] - a[k]) * u; };
/** [height, half as wide, how far forward, how far back] */
export const BODY = [[0.84, 0.232, 0.160, -0.204], [0.94, 0.222, 0.159, -0.200], [1.04, 0.204, 0.157, -0.170], [1.14, 0.193, 0.160, -0.138], [1.24, 0.190, 0.161, -0.132], [1.32, 0.188, 0.155, -0.132], [1.39, 0.180, 0.133, -0.128], [1.44, 0.162, 0.106, -0.120], [1.48, 0.128, 0.078, -0.106], [1.505, 0.092, 0.058, -0.092], [1.53, 0.050, 0.036, -0.066], [1.56, 0.012, 0.004, -0.030]];
/** [how far out, its top, half as high, half as deep] */
export const SLEEVE = [[0.10, 1.488, 0.090, 0.074], [0.20, 1.472, 0.086, 0.070], [0.30, 1.460, 0.084, 0.070], [0.40, 1.450, 0.084, 0.072]];
/** Its outline, in the drawing's thousandths. */
export function flat(back = false) {
  const p = []; for (let y = HEM; y < 1.29; y += 0.03) p.push([along(BODY, y), y]); for (const x of [0.200, 0.24, 0.30, CUFF]) p.push([x, along(SLEEVE, x) - 2 * along(SLEEVE, x, 2)]); for (const x of [CUFF, 0.30, 0.24, 0.18, 0.13, 0.082]) p.push([x, along(SLEEVE, x) + (x < 0.15 ? 0.010 : 0)]);
  const dip = back ? 0.010 : 0.062; for (let i = 1; i <= 8; i++) { const a = i / 8 * PI / 2; p.push([0.082 * cos(a), 1.498 - dip * sin(a)]); }
  return [...p, ...p.slice(0, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [across(x, false), down(y)]);
}

// ---- the stamps, each in a square from -1 to 1, y down. `q`: the brush, `c`: the colour, `d`: one darker, for the small parts
const TAU = 2 * PI, disc = (q, x, y, r, r2 = r, a = 0) => { q.beginPath(); q.ellipse(x, y, r, r2, a, 0, TAU); q.fill(); }, poly = (q, ...p) => { q.beginPath(); p.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y)); q.closePath(); q.fill(); }, line = (q, w, ...p) => { q.lineWidth = w; q.beginPath(); p.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y)); q.stroke(); }, arc = (q, w, x, y, r, a, b) => { q.lineWidth = w; q.beginPath(); q.arc(x, y, r, a, b); q.stroke(); }, starry = (q, n, r, x = 0, y = 0, R = 1) => poly(q, ...Array.from({ length: n * 2 }, (_, i) => { const a = i / n * PI - PI / 2, k = i % 2 ? r : R; return [x + cos(a) * k, y + sin(a) * k]; }));
const eyes = (q, d, x, y, r) => { q.fillStyle = d; disc(q, -x, y, r, r * 1.25); disc(q, x, y, r, r * 1.25); };
export const STAMPS = {
  heart: ['Heart', (q) => { q.beginPath(); q.moveTo(0, 0.92); q.bezierCurveTo(-1.35, -0.05, -0.95, -0.95, -0.45, -0.88); q.bezierCurveTo(-0.15, -0.85, 0, -0.6, 0, -0.45); q.bezierCurveTo(0, -0.6, 0.15, -0.85, 0.45, -0.88); q.bezierCurveTo(0.95, -0.95, 1.35, -0.05, 0, 0.92); q.fill(); }],
  star: ['Star', (q) => starry(q, 5, 0.42)], bolt: ['Lightning', (q) => poly(q, [0.25, -1], [-0.62, 0.15], [-0.08, 0.15], [-0.30, 1], [0.62, -0.25], [0.06, -0.25])],
  snow: ['Snowflake', (q) => { for (let i = 0; i < 6; i++) { q.save(); q.rotate(i * PI / 3); line(q, 0.15, [0, 0], [0, -0.95]); line(q, 0.13, [-0.28, -0.82], [0, -0.55], [0.28, -0.82]); q.restore(); } }],
  flower: ['Flower', (q, c, d) => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - PI / 2; disc(q, cos(a) * 0.55, sin(a) * 0.55, 0.42); } q.fillStyle = d; disc(q, 0, 0, 0.30); }],
  smile: ['Smiley', (q, c, d) => { disc(q, 0, 0, 0.95); eyes(q, d, 0.32, -0.25, 0.11); q.strokeStyle = d; arc(q, 0.12, 0, 0.05, 0.52, 0.25, PI - 0.25); }],
  pig: ['Piggy', (q, c, d) => { for (const s of [-1, 1]) poly(q, [s * 0.85, -0.95], [s * 0.88, -0.25], [s * 0.25, -0.70]); disc(q, 0, 0.08, 0.90, 0.82); q.fillStyle = d; disc(q, 0, 0.26, 0.38, 0.27); eyes(q, d, 0.44, -0.12, 0.09); q.fillStyle = c; disc(q, -0.14, 0.26, 0.07, 0.11); disc(q, 0.14, 0.26, 0.07, 0.11); }],
  cat: ['Cat', (q, c, d) => { for (const s of [-1, 1]) poly(q, [s * 0.86, -1], [s * 0.90, 0], [s * 0.15, -0.62]); disc(q, 0, 0.12, 0.92, 0.78); eyes(q, d, 0.38, 0.02, 0.11); q.strokeStyle = d; line(q, 0.08, [-0.18, 0.40], [-0.09, 0.50], [0, 0.38], [0.09, 0.50], [0.18, 0.40]); for (const s of [-1, 1]) { line(q, 0.055, [s * 0.52, 0.28], [s * 0.98, 0.18]); line(q, 0.055, [s * 0.52, 0.42], [s * 0.98, 0.48]); } }],
  paw: ['Paw', (q) => { disc(q, 0, 0.38, 0.52, 0.44); for (const [x, y, a] of [[-0.70, -0.08, -0.4], [-0.27, -0.55, -0.1], [0.27, -0.55, 0.1], [0.70, -0.08, 0.4]]) disc(q, x, y, 0.21, 0.29, a); }],
  peaks: ['Mountains', (q, c, d) => { poly(q, [-1, 0.70], [-0.30, -0.80], [0.12, -0.02], [0.42, -0.42], [1, 0.70]); q.fillStyle = d; poly(q, [-0.30, -0.80], [-0.55, -0.27], [-0.38, -0.12], [-0.26, -0.32], [-0.12, -0.10], [-0.04, -0.32]); }],
  board: ['Snowboard', (q, c, d) => { q.save(); q.rotate(0.6); q.beginPath(); q.roundRect(-0.27, -1, 0.54, 2, 0.27); q.fill(); q.strokeStyle = d; line(q, 0.12, [-0.26, -0.42], [0.26, -0.42]); line(q, 0.12, [-0.26, 0.42], [0.26, 0.42]); q.restore(); }],
  crown: ['Crown', (q, c, d) => { poly(q, [-0.90, 0.60], [-0.95, -0.50], [-0.45, 0], [0, -0.80], [0.45, 0], [0.95, -0.50], [0.90, 0.60]); q.fillStyle = d; for (const x of [-0.5, 0, 0.5]) disc(q, x, 0.36, 0.10); }],
  moon: ['Moon', (q) => { q.beginPath(); q.arc(0, 0, 0.92, 0.75, TAU - 0.75, false); q.arc(0.42, 0, 0.67, TAU - 1.22, 1.22, true); q.fill(); }],
  cherry: ['Cherries', (q, c, d) => { q.strokeStyle = d; line(q, 0.10, [-0.45, 0.35], [0.15, -0.80], [0.50, 0.30]); q.fillStyle = d; disc(q, 0.45, -0.72, 0.32, 0.15, -0.25); q.fillStyle = c; disc(q, -0.45, 0.50, 0.40); disc(q, 0.50, 0.45, 0.40); }],
  flame: ['Flame', (q, c, d) => { const f = (k, y) => { q.beginPath(); q.moveTo(0.05 * k, y - 1.0 * k); q.bezierCurveTo(0.15 * k, y - 0.4 * k, 0.75 * k, y - 0.2 * k, 0.65 * k, y + 0.45 * k); q.bezierCurveTo(0.55 * k, y + 1.05 * k, -0.55 * k, y + 1.05 * k, -0.65 * k, y + 0.40 * k); q.bezierCurveTo(-0.70 * k, y, -0.40 * k, y - 0.15 * k, -0.35 * k, y - 0.45 * k); q.bezierCurveTo(-0.15 * k, y - 0.35 * k, 0, y - 0.6 * k, 0.05 * k, y - 1.0 * k); q.fill(); }; f(1, 0.02); q.fillStyle = d; f(0.46, 0.46); }],
  note: ['Music', (q) => { disc(q, -0.52, 0.62, 0.32, 0.25, -0.3); disc(q, 0.52, 0.46, 0.32, 0.25, -0.3); line(q, 0.14, [-0.27, 0.58], [-0.27, -0.62], [0.77, -0.80], [0.77, 0.42]); line(q, 0.22, [-0.27, -0.52], [0.77, -0.70]); }],
  bow: ['Bow', (q, c, d) => { for (const s of [-1, 1]) { q.beginPath(); q.moveTo(0, 0); q.bezierCurveTo(s * 0.4, -0.75, s * 1.05, -0.65, s * 0.95, -0.05); q.bezierCurveTo(s * 1.0, 0.45, s * 0.4, 0.4, 0, 0); q.fill(); poly(q, [0, 0.05], [s * 0.55, 0.85], [s * 0.30, 0.80], [s * 0.18, 0.95]); } q.fillStyle = d; disc(q, 0, 0, 0.20); }],
  wax: ['Wax', (q, c, d) => { q.beginPath(); q.roundRect(-0.85, -0.55, 1.7, 1.1, 0.2); q.fill(); q.fillStyle = d; for (const [x, y] of [[-0.45, -0.15], [0, 0.18], [0.45, -0.15]]) disc(q, x, y, 0.13); }],
};

/** Whatever was saved, made into something that can be drawn; null if there is nothing on it. */
export function tidyShirt(s) {
  const out = {}; let left = POINTS;
  for (const k of ['f', 'b']) out[k] = (Array.isArray(s?.[k]) ? s[k] : []).slice(-MOST).map((m) => {
    if (!Array.isArray(m)) return null; const [kind] = m, trace = (p) => { const l = (Array.isArray(p) ? p : []).slice(0, max(0, left)).map((v) => num(v, -100, N + 100, 0)); if (l.length % 2) l.pop(); left -= l.length; return l; };
    if (kind === 'l' || kind === 'e') { const l = trace(m[kind === 'l' ? 3 : 2]); return l.length < 2 ? null : kind === 'l' ? ['l', ink(m[1]), num(m[2], 2, 200, 14), l] : ['e', num(m[1], 2, 200, 30), l]; }
    if (kind === 's' && Object.hasOwn(STAMPS, m[3])) return ['s', ink(m[1]), num(m[2], 10, 400, 80), m[3], num(m[4], 0, N, 500), num(m[5], 0, N, 400), num(m[6], -180, 180, 0)];
    if (kind === 't' && typeof m[3] === 'string' && m[3].trim()) return ['t', ink(m[1]), num(m[2], 10, 400, 80), [...m[3]].slice(0, LETTERS).join(''), num(m[4], 0, N, 500), num(m[5], 0, N, 400), num(m[6], -180, 180, 0)];
    return null;
  }).filter(Boolean);
  return out.f.length || out.b.length ? out : null;
}
export const FONT = 'Unbounded, "Arial Black", sans-serif';
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, k) => { const p = rgb(a), r = rgb(b); return `#${p.map((v, i) => Math.round(v + (r[i] - v) * k).toString(16).padStart(2, '0')).join('')}`; };
/** For the small parts of a stamp: darker, or lighter on something dark. */
const other = (c) => { const [r, g, b] = rgb(c); return 0.3 * r + 0.59 * g + 0.11 * b < 70 ? mix(c, '#ffffff', 0.78) : mix(c, '#1a1216', 0.72); };
/** Half as wide and half as high as a mark that can be moved. */
export const sizeOf = (m) => (m[0] === 's' ? [m[2], m[2]] : [m[2] * 0.40 * max(1.5, [...m[3]].length), m[2] * 0.55]);
/** All of the marks of one side, onto something clear that is `px` across. */
export function marks(q, list, px) {
  q.save(); q.scale(px / N, px / N); q.lineCap = q.lineJoin = 'round';
  for (const m of list ?? []) {
    if (m[0] === 'l' || m[0] === 'e') { const p = m.at(-1); q.globalCompositeOperation = m[0] === 'e' ? 'destination-out' : 'source-over'; q.strokeStyle = m[0] === 'l' ? m[1] : '#000'; q.lineWidth = m[0] === 'l' ? m[2] : m[1]; q.beginPath(); q.moveTo(p[0], p[1]); if (p.length < 4) q.lineTo(p[0] + 0.1, p[1]); for (let i = 2; i < p.length - 2; i += 2) q.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2); if (p.length > 2) q.lineTo(p.at(-2), p.at(-1)); q.stroke(); q.globalCompositeOperation = 'source-over'; continue; }
    q.save(); q.translate(m[4], m[5]); q.rotate(m[6] * PI / 180); q.fillStyle = q.strokeStyle = m[1];
    if (m[0] === 's') { q.scale(m[2], m[2]); STAMPS[m[3]][1](q, m[1], other(m[1])); } else { q.font = `800 ${m[2]}px ${FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(m[3], 0, 0); }
    q.restore();
  }
  q.restore();
}

// ---- the cloth under it
const first = (id) => [...HUES].sort((a, b) => (b[0] === id) - (a[0] === id));
export const TEE_ROWS = [
  { key: 'teedye', name: 'T-shirt colour', dyes: first('white'), when: (l) => l.top === 'tee' },
  { key: 'teeprint', name: 'T-shirt style', options: [['plain', 'Plain'], ['ringer', 'Contrast edges'], ['baseball', 'Contrast sleeves'], ['stripes', 'Striped'], ['tiedye', 'Tie-dye'], ['split', 'Half and half']], when: (l) => l.top === 'tee' },
  { key: 'teetwo', name: 'Second colour', dyes: first('cherry'), when: (l) => l.top === 'tee' && l.teeprint !== 'plain' }];
const hue = (id) => HUES.find((h) => h[0] === id)?.[2] ?? '#f8f3ee';
/** The shirt itself on a square `px` across, cloth and seams; the bottom corners, which are no part of it, are the colour of the collar. */
export function clothOf(q, look, back, px) {
  const main = hue(look.teedye), two = hue(look.teetwo), id = look.teeprint, k = px / N, seam = mix(main, '#1a1216', 0.24), X = (x) => across(x, back) * k, Y = (y) => down(y) * k, box = (x0, x1, y0, y1, c) => { q.fillStyle = c; q.fillRect(min(X(x0), X(x1)), Y(y1), abs(X(x1) - X(x0)), Y(y0) - Y(y1)); }, thin = (...p) => { q.strokeStyle = seam; q.lineWidth = 2.2 * k; q.setLineDash([6 * k, 4 * k]); q.beginPath(); p.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); q.stroke(); q.setLineDash([]); };
  q.save(); q.fillStyle = main; q.fillRect(0, 0, px, px); const { x: W, low, high } = PLANE;
  if (id === 'stripes') for (let y = low; y < high; y += 0.052) box(-W, W, y, y + 0.024, two);
  if (id === 'split') box(0, W, low, high, two);
  if (id === 'baseball') for (const s of [-1, 1]) { q.beginPath(); [[0.186, 1.296], [0.183, 1.40], [0.172, 1.52], [W, 1.52], [W, 1.24], [0.215, 1.24]].forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](X(s * x), Y(y))); q.fillStyle = two; q.fill(); }
  if (id === 'tiedye') { const cx = X(0), cy = Y(1.20), pale = mix(main, '#ffffff', 0.55), tones = [main, two, pale]; for (let r = px * 1.0; r > 0; r -= px / 90) for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + r / px * 7 + 0.10 * sin(r / px * 60 + i * 2); q.fillStyle = tones[Math.floor(((i / 24) * 6 + (sin(i * 5.1) > 0.6 ? 1 : 0)) % 3)]; q.beginPath(); q.moveTo(cx, cy); q.arc(cx, cy, r, a, a + TAU / 24 + 0.03); q.fill(); } }
  if (id === 'ringer') for (const s of [-1, 1]) box(s * (CUFF - 0.020), s * W, 1.20, high, two);
  thin([-W, HEM + 0.016], [W, HEM + 0.016]); for (const s of [-1, 1]) { if (id !== 'ringer') thin([s * (CUFF - 0.016), 1.20], [s * (CUFF - 0.016), 1.50]); thin([s * 0.186, 1.296], [s * 0.183, 1.40], [s * 0.176, 1.50]); }
  q.fillStyle = id === 'plain' || id === 'stripes' || id === 'split' || id === 'tiedye' ? mix(main, '#1a1216', 0.10) : two; q.fillRect(0, px * 0.955, px * 0.07, px * 0.045); q.restore(); q.setLineDash([]);
}
