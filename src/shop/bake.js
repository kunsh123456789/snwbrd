import { TALL, ICING, TIPS, EYES, EYE, MOUTH, HEAD, BUN, ARM, LEG, coatHalf, hairline, dough } from './cookie.js';

/** Draws the gingerbread Lily and her icing. `s`: how many pixels she is wide; the canvas is s by s * TALL. */
function outline(c, s, grow = 0) {
  const disc = (x, y, r) => { c.moveTo((x + r + grow) * s, y * s); c.arc(x * s, y * s, (r + grow) * s, 0, 7); };
  c.beginPath(); disc(...BUN); disc(...HEAD); const a = coatHalf(0.5) + grow, b = coatHalf(0.95) + grow; c.moveTo((0.5 - a) * s, (0.5 - grow) * s); c.lineTo((0.5 + a) * s, (0.5 - grow) * s); c.lineTo((0.5 + b) * s, (0.95 + grow) * s); c.lineTo((0.5 - b) * s, (0.95 + grow) * s); c.closePath(); c.fill();
  c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle; for (const [p, q, r] of [ARM, LEG]) for (const m of [0, 1]) { const f = (v) => (m ? 1 - v : v); c.lineWidth = (r + grow) * 2 * s; c.beginPath(); c.moveTo(f(p[0]) * s, p[1] * s); c.lineTo(f(q[0]) * s, q[1] * s); c.stroke(); }
}
export function drawDough(c, s, guides = true) {
  c.save(); c.shadowColor = 'rgba(40,18,8,.5)'; c.shadowBlur = 0.03 * s; c.shadowOffsetY = 0.012 * s; c.fillStyle = '#8a4a22'; outline(c, s, 0.006); c.restore(); c.fillStyle = '#b26a34'; outline(c, s, -0.004); c.fillStyle = '#c07a40'; outline(c, s, -0.018);
  let r = 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 420; i++) { const x = rnd(), y = rnd() * TALL; if (!dough(x, y)) continue; c.fillStyle = rnd() < 0.5 ? 'rgba(96,46,16,.28)' : 'rgba(255,214,160,.2)'; c.beginPath(); c.arc(x * s, y * s, (0.002 + 0.0035 * rnd()) * s, 0, 7); c.fill(); }
  if (!guides) return; // pressed into the dough: where everything goes
  c.strokeStyle = 'rgba(92,42,14,.55)'; c.lineWidth = 0.006 * s; c.setLineDash([0.014 * s, 0.013 * s]); const line = (pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x * s, y * s) : c.moveTo(x * s, y * s))); c.stroke(); };
  for (const [x, y] of EYES) { c.beginPath(); c.arc(x * s, y * s, EYE * s, 0, 7); c.stroke(); } line(MOUTH); line(Array.from({ length: 21 }, (_, i) => { const x = 0.325 + i * 0.0175; return [x, hairline(x)]; }).filter(([x, y]) => dough(x, y))); line([[0.5 - coatHalf(0.53), 0.53], [0.5 + coatHalf(0.53), 0.53]]); line([[0.5, 0.55], [0.5, 0.92]]); c.setLineDash([]);
}
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = (v) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
export function drawStroke(c, s, [col, tip, ...p]) {
  const w = TIPS[tip] * 2 * s, path = (dx, dy) => { c.beginPath(); c.moveTo((p[0] / 1000) * s + dx, (p[1] / 1000) * s + dy); if (p.length === 2) c.lineTo((p[0] / 1000) * s + dx + 0.01, (p[1] / 1000) * s + dy); for (let i = 2; i < p.length; i += 2) c.lineTo((p[i] / 1000) * s + dx, (p[i + 1] / 1000) * s + dy); c.stroke(); };
  c.lineCap = c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = 'rgba(50,20,8,.28)'; path(0, w * 0.09 + 1); c.strokeStyle = shade(ICING[col], -0.18); path(0, 0); c.lineWidth = w * 0.82; c.strokeStyle = ICING[col]; path(-w * 0.03, -w * 0.05); c.lineWidth = Math.max(1, w * 0.16); c.strokeStyle = shade(ICING[col], col === 2 ? 0.3 : 0.6); c.globalAlpha = 0.65; path(-w * 0.17, -w * 0.21); c.globalAlpha = 1;
}
export function drawSweet(c, s, [kind, x, y]) {
  const u = (x / 1000) * s, v = (y / 1000) * s, r = 0.024 * s; c.save(); c.translate(u, v); c.shadowColor = 'rgba(40,18,8,.5)'; c.shadowBlur = r * 0.4; c.shadowOffsetY = r * 0.2;
  if (kind === 1) { c.fillStyle = '#e23a4e'; c.beginPath(); c.moveTo(0, r); c.bezierCurveTo(-1.9 * r, -0.3 * r, -0.8 * r, -1.5 * r, 0, -0.45 * r); c.bezierCurveTo(0.8 * r, -1.5 * r, 1.9 * r, -0.3 * r, 0, r); c.fill(); }
  else { const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); if (kind === 2) { g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#cfd5dc'); g.addColorStop(1, '#7d858f'); } else { g.addColorStop(0, '#ffc75a'); g.addColorStop(1, '#e0801c'); } c.fillStyle = g; c.beginPath(); c.arc(0, 0, kind === 2 ? r * 0.75 : r, 0, 7); c.fill(); if (!kind) { c.shadowColor = 'transparent'; c.fillStyle = '#8a4510'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.arc(a * r * 0.3, b * r * 0.3, r * 0.14, 0, 7); c.fill(); } } }
  c.restore();
}
export function drawCookie(c, s, d, guides = false) { drawDough(c, s, guides); for (const l of d.strokes) drawStroke(c, s, l); for (const w of d.sweets) drawSweet(c, s, w); }
