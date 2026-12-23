/** A gingerbread Lily: her outline, what she is made of, and what she is worth out of ten. Nothing is drawn here (CookieBox.js). Across 0 to 1, down 0 to TALL. */
export const TALL = 1.28, ICING = [null, '#fff8ee', '#4a2617', '#d2342f', '#ff8fb8', '#1f8a86', '#f2b632'], NAMES = ['', 'White', 'Chocolate', 'Red', 'Pink', 'Teal', 'Yellow'], TIPS = [0.011, 0.022, 0.043], SWEETS = ['Button', 'Heart', 'Silver ball'];
export const EYES = [[0.425, 0.335], [0.575, 0.335]], EYE = 0.042, MOUTH = Array.from({ length: 11 }, (_, i) => { const u = i / 5 - 1; return [0.5 + 0.085 * u, 0.452 - 0.038 * u * u]; });
const hyp = Math.hypot, W = 100, H = Math.round(W * TALL);
const pill = (x, y, a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return hyp(x - a[0] - dx * t, y - a[1] - dy * t) < r; };
export const HEAD = [0.5, 0.325, 0.195], BUN = [0.5, 0.1, 0.085], ARM = [[0.37, 0.59], [0.17, 0.77], 0.066], LEG = [[0.415, 0.93], [0.4, 1.17], 0.074];
export const coatHalf = (y) => 0.165 + (y - 0.5) * 0.24, hairline = (x) => 0.245 + 0.9 * (x - 0.5) ** 2 * 4;
const bun = (x, y) => hyp(x - BUN[0], y - BUN[1]) < BUN[2], head = (x, y) => hyp(x - HEAD[0], y - HEAD[1]) < HEAD[2], body = (x, y) => y > 0.5 && y < 0.95 && Math.abs(x - 0.5) < coatHalf(y);
export const dough = (x, y) => { const m = 0.5 - Math.abs(x - 0.5); return bun(x, y) || head(x, y) || body(x, y) || pill(m, y, ...ARM) || pill(m, y, ...LEG); };
const zone = (x, y) => (bun(x, y) || (head(x, y) && y < hairline(x)) ? 'hair' : head(x, y) ? 'face' : body(x, y) && y > 0.53 && y < 0.93 ? 'coat' : dough(x, y) ? 'rest' : 'off');

/** `strokes`: [colour, tip, x, y, x, y…] in thousandths, `sweets`: [kind, x, y]. Returns five numbers up to 2, and what they add up to. */
export function rate(strokes, sweets) {
  const g = new Uint8Array(W * H), n = { hair: 0, coat: 0, face: 0, rest: 0, off: 0 }, all = { hair: 0, coat: 0, face: 0, rest: 0, off: 0 };
  const dab = (x, y, r, c) => { for (let j = Math.max(0, Math.floor((y - r) * W)); j <= Math.min(H - 1, (y + r) * W); j++) for (let i = Math.max(0, Math.floor((x - r) * W)); i <= Math.min(W - 1, (x + r) * W); i++) if (hyp((i + 0.5) / W - x, (j + 0.5) / W - y) <= r + 0.004) g[j * W + i] = c; };
  for (const [c, tip, ...p] of strokes) for (let i = 0; i < p.length; i += 2) { const x = p[i] / 1000, y = p[i + 1] / 1000, a = i ? p[i - 2] / 1000 : x, b = i ? p[i - 1] / 1000 : y, k = Math.max(1, Math.ceil(hyp(x - a, y - b) / 0.008)); for (let j = i ? 1 : k; j <= k; j++) dab(a + (x - a) * j / k, b + (y - b) * j / k, TIPS[tip], c); }
  for (const [, x, y] of sweets) dab(x / 1000, y / 1000, 0.024, 7);
  const at = (x, y) => g[Math.min(H - 1, Math.floor(y * W)) * W + Math.min(W - 1, Math.floor(x * W))]; let mess = 0;
  const near = (x, y) => EYES.some(([a, b]) => hyp(x - a, y - b) < EYE * 1.5) || MOUTH.some(([a, b]) => hyp(x - a, y - b) < 0.042) || y < hairline(x) + 0.03 || Math.abs(x - 0.5) > 0.14; // cheeks may be pink
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = (i + 0.5) / W, y = (j + 0.5) / W, z = zone(x, y); all[z]++; if (g[j * W + i]) { n[z]++; if (z === 'face' && !near(x, y)) mess++; } }
  const share = (z) => n[z] / all[z], full = (v, of) => Math.min(1, v / of), part = (cx, cy, r0, r1) => { let hit = 0, m = 0; for (let y = cy - r1; y <= cy + r1; y += 0.007) for (let x = cx - r1; x <= cx + r1; x += 0.007) { const d = hyp(x - cx, y - cy); if (d < r0 || d >= r1) continue; m++; if (at(x, y)) hit++; } return hit / m; };
  const eyes = EYES.reduce((s, [x, y]) => s + Math.max(0, full(part(x, y, 0, EYE), 0.22) - full(part(x, y, EYE * 1.15, EYE * 1.7), 1) * 0.6), 0);
  const smile = 2 * MOUTH.filter(([x, y]) => [[0, 0], [0, 0.014], [0, -0.014]].some(([a, b]) => at(x + a, y + b))).length / MOUTH.length * (part(0.5, 0.43, 0, 0.055) > 0.75 ? 0.4 : 1);
  const hair = 2 * full(share('hair'), 0.82), on = sweets.filter(([, x, y]) => zone(x / 1000, y / 1000) === 'coat').length, clothes = 1.5 * full(share('coat'), 0.75) + 0.5 * full(on, 3);
  const iced = n.hair + n.coat + n.face + n.rest, tidy = iced < 60 ? 0 : Math.max(0, 2 - 14 * n.off / (iced + n.off) - 9 * mess / all.face) * full(iced / (all.hair + all.coat), 0.3);
  const smear = Math.max(0, 1 - 2.2 * mess / all.face), most = (z) => { const m = new Array(8).fill(0); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (g[j * W + i] && zone((i + 0.5) / W, (j + 0.5) / W) === z) m[g[j * W + i]]++; return m.indexOf(Math.max(...m)); }, same = n.hair && n.coat && most('hair') === most('coat'); // one colour all over is not an outfit
  const rows = { eyes: eyes * smear, smile: smile * smear, hair: hair * (0.4 + 0.6 * smear), clothes: Math.max(0, clothes - (same ? 1 : 0)), tidy }; for (const k in rows) rows[k] = Math.round(rows[k] * 2) / 2; return { rows, score: Math.round(Object.values(rows).reduce((a, b) => a + b, 0)) };
}
/** Whatever was in the save, made into something that can be drawn, or null. */
export function tidyCookie(d) {
  if (!d || !Array.isArray(d.strokes) || !Array.isArray(d.sweets)) return null; const nums = (l) => Array.isArray(l) && l.every((v) => Number.isFinite(v));
  return { score: Math.max(0, Math.min(10, d.score | 0)), strokes: d.strokes.filter((l) => nums(l) && l.length >= 4 && ICING[l[0]] && TIPS[l[1]]), sweets: d.sweets.filter((l) => nums(l) && l.length === 3 && SWEETS[l[0]]) };
}
