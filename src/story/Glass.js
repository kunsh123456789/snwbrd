/** What there is on the glass in front of his eyes for a moment: drops out of a water bottle, or frost. */
export class Glass {
  constructor() { const r = this.root = document.createElement('div'); r.id = 'glass'; this.c = document.createElement('canvas'); r.append(this.c); document.body.append(r); this.left = 0; }
  size() { const { c } = this; c.width = Math.round(innerWidth * 0.75); c.height = Math.round(innerHeight * 0.75); return [c.getContext('2d'), c.width, c.height]; }
  show(what, long) { this.root.className = what; this.left = long; }
  wet() {
    const [x, w, h] = this.size(), m = Math.max(w, h);
    for (let i = 0; i < 90; i++) { const r = m * (0.004 + 0.022 * Math.random() ** 3), a = Math.random() * 6.3, d = Math.sqrt(Math.random()) * 0.62, px = w / 2 + d * w * Math.cos(a), py = h * 0.48 + d * h * Math.sin(a), g = x.createRadialGradient(px - r * 0.3, py - r * 0.35, r * 0.1, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.62)'); g.addColorStop(0.35, 'rgba(190,220,235,.16)'); g.addColorStop(0.85, 'rgba(40,60,75,.34)'); g.addColorStop(1, 'rgba(230,245,255,.5)'); x.fillStyle = g; x.beginPath(); x.ellipse(px, py, r, r * (1 + 0.5 * Math.random()), 0, 0, 7); x.fill(); if (r > m * 0.013) { x.fillStyle = 'rgba(190,220,235,.2)'; x.fillRect(px - r * 0.2, py, r * 0.4, h * (0.05 + 0.2 * Math.random())); } }
    this.show('wet', 1);
  }
  ice() {
    const [x, w, h] = this.size(), g = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.hypot(w, h) / 2); g.addColorStop(0, 'rgba(225,240,250,0)'); g.addColorStop(1, 'rgba(230,244,255,.92)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineCap = 'round';
    const twig = (px, py, a, l, n) => { const qx = px + l * Math.cos(a), qy = py + l * Math.sin(a); x.lineWidth = 0.6 + n * 0.5; x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke(); if (n) for (const s of [-0.65, 0, 0.65]) twig(qx, qy, a + s + 0.2 * (Math.random() - 0.5), l * 0.62, n - 1); };
    for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283, ex = w / 2 + 0.72 * w * Math.cos(a), ey = h / 2 + 0.72 * h * Math.sin(a), px = Math.min(w, Math.max(0, ex)), py = Math.min(h, Math.max(0, ey)); twig(px, py, Math.atan2(h / 2 - py, w / 2 - px) + 0.5 * (Math.random() - 0.5), h * 0.07, 3); }
    this.show('ice', 2.6);
  }
  /** The lights are out, but for a candle; or something down there shines pink. Until `clear`. */
  stay(what) { this.show(what, Infinity); }
  /** His eyes come open again. */
  wake() { this.show('waking', 1.8); }
  update(dt) { if (this.left > 0 && (this.left -= dt) <= 0) this.root.className = ''; }
  clear() { this.left = 0; this.root.className = ''; }
}
