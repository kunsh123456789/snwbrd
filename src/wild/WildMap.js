import { BOX, ground, outside, snowAt, steepness } from './land.js';
import { jumpsNear, patch } from './Wild.js';

const M = 32, PX = 1, MOST = 300;                       // m of one tile, pixels to a metre; tiles kept
const SNOW = [248, 241, 234], DRIFT = [205, 188, 178], ICE = [190, 220, 232], FIRS = '#2b4a3c', STONE = '#8d7d80', ORANGE = '#ff7a2a', ASH = [150, 142, 144], RED = [214, 140, 112];

/** The land outside the village from above, for the little map: drawn a tile at a time, when it is first looked at. */
export class WildMap {
  constructor() { this.tiles = new Map(); }
  tile(i, j) {
    const c = document.createElement('canvas'), n = M * PX; c.width = c.height = n; const g = c.getContext('2d'), w = n / 4 + 2, img = g.createImageData(w, w), k = {}, x0 = i * M, z0 = j * M;
    for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) { // one more all round, so that the edges run together
      const x = x0 + (a - 0.5) * 4, z = z0 + (b - 0.5) * 4; snowAt(x, z, k); const lit = 1 + 0.55 * Math.max(-0.35, Math.min(0.2, (ground(x + 3, z, 3) - ground(x - 3, z, 3)) / 6)), deep = 0.45 * k.powder, rock = Math.min(1, Math.max(0, (steepness(x, z, 1.6) - 0.75) * 2.5)); // lit from one side, so that the shape of it shows
      img.data.set([0, 1, 2].map((q) => { const v = SNOW[q] + (DRIFT[q] - SNOW[q]) * deep, a = v + (ASH[q] - v) * 0.75 * (k.ash ?? 0); return (a + (RED[q] - a) * 0.6 * (k.red ?? 0)) * (1 - k.ice) * lit + ICE[q] * k.ice; }).map((v, q) => v + ([126, 104, 100][q] - v) * rock).concat(255), (b * w + a) * 4);
    }
    const small = document.createElement('canvas'); small.width = small.height = w; small.getContext('2d').putImageData(img, 0, 0); g.drawImage(small, -4, -4, n + 8, n + 8);
    g.setTransform(PX, 0, 0, PX, -x0 * PX, -z0 * PX);
    for (const t of patch(i, j)) { g.fillStyle = t.burnt ? '#1b181b' : t.kind === 'tree' ? FIRS : STONE; g.beginPath(); g.arc(t.x, t.z, t.kind === 'tree' ? 1.5 * t.size : 0.8 * t.size, 0, 7); g.fill(); }
    g.strokeStyle = ORANGE; g.lineWidth = 1.6; for (const f of jumpsNear(x0 + M / 2, z0 + M / 2, 24)) if (f.type !== 'waves' && f.type !== 'roller') { g.beginPath(); g.moveTo(f.x + f.dir.z * f.half, f.z - f.dir.x * f.half); g.lineTo(f.x - f.dir.z * f.half, f.z + f.dir.x * f.half); g.stroke(); }
    return c;
  }
  /** `g` is set to metres of the world. At most `many` new ones at a time. */
  draw(g, x, z, r, many = 2) {
    if (Math.abs(x) < BOX.x - r && z < BOX.z1 - r) return;
    const near = []; for (let j = Math.floor((z - r) / M); j <= (z + r) / M; j++) for (let i = Math.floor((x - r) / M); i <= (x + r) / M; i++) { const u = (i + 0.5) * M, v = (j + 0.5) * M; if (Math.hypot(u - x, v - z) < r + 0.7 * M && (outside(u, v) > 0 || outside(u + M / 2, v) + outside(u - M / 2, v) > 0) && v > BOX.z0 - 60) near.push([i, j, Math.hypot(u - x, v - z)]); }
    near.sort((a, b) => a[2] - b[2]);
    for (const [i, j] of near) { const key = `${i},${j}`; let t = this.tiles.get(key); if (!t) { if (many-- <= 0) continue; if (this.tiles.size > MOST) this.tiles.delete(this.tiles.keys().next().value); this.tiles.set(key, t = this.tile(i, j)); } g.drawImage(t, i * M - 0.25, j * M - 0.25, M + 0.5, M + 0.5); }
  }
}
