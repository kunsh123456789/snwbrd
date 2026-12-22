import { SLOPE, SNOW_TYPES } from '../config.js';

const CELL = 0.5;             // m per map cell
const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Patches down the plain hill, until the generated one brings its own: [x across (+ = left when riding), s downhill, half width, half length]. Everything else is packed. */
const PATCHES = {
  powder: [[14, 72, 10, 36], [-2, 170, 20, 32], [-25, 300, 13, 60], [8, 385, 22, 32], [21, 520, 14, 50], [-6, 645, 26, 38], [18, 745, 14, 38]],
  ice: [[-14, 92, 7, 28], [8, 245, 15, 24], [-15, 455, 13, 32], [5, 575, 16, 20], [-22, 725, 12, 36]],
};
const EDGE = { powder: 1.6, ice: 0.7 }; // m over which a patch fades into the snow around it
export const SNOW_MODES = ['mixed', 'packed', 'powder', 'ice'];

/**
 * Which kind of snow lies where, as two weights per cell (powder, ice). The physics and the
 * snow shader read this same map, so what you see is what you ride on.
 */
export class SnowMap {
  constructor(cfg = SLOPE, mode = 'mixed') {
    this.width = cfg.width;
    this.length = cfg.length;
    this.cols = Math.round(cfg.width / CELL);
    this.rows = Math.round(cfg.length / CELL);
    this.data = new Uint8Array(this.cols * this.rows * 2);
    this.version = 0;
    this.patches = PATCHES;
    this.setMode(mode);
  }

  /** 'mixed' lays out the patches; any other mode covers the whole hill in that snow. */
  setMode(mode) {
    this.mode = mode;
    const { data, cols, rows } = this;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = (i + 0.5) * CELL - this.width / 2, s = (j + 0.5) * CELL;
      const powder = mode === 'mixed' ? this.cover('powder', x, s) : +(mode === 'powder');
      const ice = mode === 'mixed' ? this.cover('ice', x, s) * (1 - powder) : +(mode === 'ice');
      data[(j * cols + i) * 2] = Math.round(powder * 255);
      data[(j * cols + i) * 2 + 1] = Math.round(ice * 255);
    }
    this.version++;
  }

  cover(type, x, s) {
    // Ragged, drifted borders rather than ellipses.
    const ragged = 1.5 * Math.sin(x * 0.31 + s * 0.17) + 1.1 * Math.sin(s * 0.43 - x * 0.23) + 0.5 * Math.sin(x * 1.1 + s * 0.9);
    let most = 0;
    for (const [cx, cs, rx, rs] of this.patches[type]) {
      const outside = (Math.hypot((x - cx) / rx, (s - cs) / rs) - 1) * Math.min(rx, rs) + ragged;
      most = Math.max(most, 1 - smoothstep(-EDGE[type], EDGE[type], outside));
    }
    return most;
  }

  /** Weights and blended physics multipliers at a point (x across, s downhill). */
  sample(x, s, out = {}) {
    const u = Math.min(this.cols - 1.001, Math.max(0, (x + this.width / 2) / CELL - 0.5));
    const v = Math.min(this.rows - 1.001, Math.max(0, s / CELL - 0.5));
    const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, at = (a, b, c) => this.data[((j + b) * this.cols + i + a) * 2 + c] / 255;
    const read = (c) => (at(0, 0, c) * (1 - fu) + at(1, 0, c) * fu) * (1 - fv) + (at(0, 1, c) * (1 - fu) + at(1, 1, c) * fu) * fv;
    return blend(read(0), read(1), out);
  }
}

/** Mix the feel of each kind of snow by how much of it there is. */
export function blend(powder, ice, out = {}) {
  out.powder = powder;
  out.ice = ice;
  const packed = 1 - powder - ice;
  for (const k in SNOW_TYPES.packed) out[k] = packed * SNOW_TYPES.packed[k] + powder * SNOW_TYPES.powder[k] + ice * SNOW_TYPES.ice[k];
  out.name = powder > 0.5 ? 'powder' : ice > 0.5 ? 'ice' : 'packed';
  return out;
}
