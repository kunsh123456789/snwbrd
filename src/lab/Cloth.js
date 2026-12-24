const HAIR = 1e-9, MOST = 12; // m: nothing; how many bars one point minds at once

/**
 * Cloth: points that keep their distance to their neighbours, fall, and stay out of round things and off a box. Metres and seconds. Knows nothing about the page or who wears it.
 * `at`: where the points are now, three numbers each. `quads`: four points each, in order round. `held`: the points somebody holds. `behind`: 1 for the points that belong behind her, whatever happens.
 */
export class Cloth {
  constructor({ at, cut = at, quads, held = [], behind = null }) {
    const n = (this.n = at.length / 3);
    this.x = Float32Array.from(at); this.was = Float32Array.from(at); this.hold = new Uint8Array(n); for (const i of held) this.hold[i] = 1;
    this.behind = behind; this.held = held; this.gravity = 9.8; this.drag = 1.6; this.near = new Int32Array(n * MOST); this.count = new Uint8Array(n);
    const far = (p, i, j) => Math.hypot(p[3 * i] - p[3 * j], p[3 * i + 1] - p[3 * j + 1], p[3 * i + 2] - p[3 * j + 2]), edges = new Map(), over = new Map(), key = (i, j) => (i < j ? i * n + j : j * n + i);
    // threads along and across, and the slant between them; then one point further on, which is what makes a fold round instead of sharp
    for (let q = 0; q < quads.length; q += 4) {
      const c = [quads[q], quads[q + 1], quads[q + 2], quads[q + 3]];
      for (let k = 0; k < 4; k++) {
        const a = c[k], b = c[(k + 1) % 4], d = c[(k + 2) % 4], e = c[(k + 3) % 4], id = key(a, b); edges.set(id, [a, b, 1]);
        const o = over.get(id); if (o) { for (const [i, j] of [[o[a], e], [o[b], d]]) if (i !== j && !edges.has(key(i, j))) edges.set(key(i, j), [i, j, 2]); } else over.set(id, { [a]: e, [b]: d });
      }
      for (const [a, b] of [[c[0], c[2]], [c[1], c[3]]]) edges.set(key(a, b), [a, b, 0]);
    }
    // how far along the cloth each point is from a hand: what hangs from it can be no further away, and it is put right from there down
    const next = Array.from({ length: n }, () => []); for (const [a, b, k] of edges.values()) if (k !== 2) { const l = far(cut, a, b); next[a].push([b, l]); next[b].push([a, l]); }
    const reach = (this.reach = new Float32Array(n).fill(Infinity)), from = (this.from = new Int32Array(n).fill(-1)); let ring = held.slice(); for (const i of held) { reach[i] = 0; from[i] = i; }
    while (ring.length) { const out = new Set(); for (const i of ring) for (const [j, l] of next[i]) if (reach[i] + l < reach[j] - 1e-6) { reach[j] = reach[i] + l; from[j] = from[i]; out.add(j); } ring = [...out]; }
    for (let i = 0; i < n; i++) if (from[i] >= 0) reach[i] = Math.max(reach[i] * 1.02 + 0.04, far(at, i, from[i]));
    const all = [...edges.values()].sort((a, b) => Math.min(reach[a[0]], reach[a[1]]) - Math.min(reach[b[0]], reach[b[1]]));
    this.pair = new Int32Array(all.length * 2); this.long = new Float32Array(all.length); this.kind = new Uint8Array(all.length);
    all.forEach(([a, b, k], c) => { this.pair[2 * c] = a; this.pair[2 * c + 1] = b; this.kind[c] = k; this.long[c] = k === 2 ? far(at, a, b) : Math.max(far(cut, a, b), far(at, a, b)); });
  }

  /** All of it somewhere else, and still. */
  put(at) { this.x.set(at); this.was.set(at); }

  /**
   * `rods`: round bars it stays out of, each { a: [x, y, z], b, r, slip, front }; what belongs behind her comes out of one with a `front` at the back, however far in it was. `box`: what it lies on, { m: 4 x 4 numbers, column by column, from the box's own space, w: the other way, half: [x, y, z] }.
   * `hand(i, k)`: moves the held points on, a part `k` of the way from the last frame to this one. `floor`: a height it does not go through.
   */
  step(dt, { rods = [], box = null, floor = -Infinity, hand = null, times = 5, keep = null } = {}) {
    const { x, was, hold, pair, long, kind, n, reach, from } = this, h = dt / times, slow = Math.exp(-this.drag * h), g = this.gravity * h * h; this.sort(rods);
    for (let s = 0; s < times; s++) {
      hand?.((s + 1) / times);
      for (let i = 0; i < n; i++) {
        const k = 3 * i; if (hold[i]) { was[k] = x[k]; was[k + 1] = x[k + 1]; was[k + 2] = x[k + 2]; continue; }
        for (let j = 0; j < 3; j++) { const now = x[k + j]; let v = (now - was[k + j]) * slow; if (v > 0.02) v = 0.02; else if (v < -0.02) v = -0.02; x[k + j] = now + v - (j === 1 ? g : 0); was[k + j] = now; }
      }
      keep?.();
      for (let c = 0; c < long.length; c++) {
        const a = pair[2 * c], b = pair[2 * c + 1]; if (hold[a] && hold[b]) continue;
        const i = 3 * a, j = 3 * b, dx = x[j] - x[i], dy = x[j + 1] - x[i + 1], dz = x[j + 2] - x[i + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) + HAIR, off = d - long[c];
        const firm = kind[c] === 2 ? 0.09 : off > 0 ? (kind[c] ? 1 : 0.5) : kind[c] ? 0.25 : 0.08, m = (off / d) * firm, ka = hold[a] ? 0 : hold[b] ? 1 : 0.5, kb = hold[b] ? 0 : hold[a] ? 1 : 0.5;
        x[i] += dx * m * ka; x[i + 1] += dy * m * ka; x[i + 2] += dz * m * ka; x[j] -= dx * m * kb; x[j + 1] -= dy * m * kb; x[j + 2] -= dz * m * kb;
      }
      for (let i = 0; i < n; i++) {
        if (hold[i]) continue; const k = 3 * i, f = 3 * from[i];
        if (f >= 0) { const dx = x[k] - x[f], dy = x[k + 1] - x[f + 1], dz = x[k + 2] - x[f + 2], d2 = dx * dx + dy * dy + dz * dz, r = reach[i]; if (d2 > r * r) { const m = r / Math.sqrt(d2); x[k] = x[f] + dx * m; x[k + 1] = x[f + 1] + dy * m; x[k + 2] = x[f + 2] + dz * m; } }
        for (let c = 0; c < this.count[i]; c++) this.out(i, rods[this.near[MOST * i + c]]);
        if (box) this.off(k, box);
        if (x[k + 1] < floor) { x[k + 1] = floor; was[k] += (x[k] - was[k]) * 0.6; was[k + 2] += (x[k + 2] - was[k + 2]) * 0.6; }
      }
    }
  }

  /** Which bars each point could touch before the next frame. */
  sort(rods) {
    const { x, near, count, n } = this; count.fill(0);
    for (let r = 0; r < rods.length; r++) {
      const o = rods[r], more = o.r + (o.front ? 0.14 : 0.06), [ax, ay, az] = o.a, [bx, by, bz] = o.b, x0 = Math.min(ax, bx) - more, x1 = Math.max(ax, bx) + more, y0 = Math.min(ay, by) - more, y1 = Math.max(ay, by) + more, z0 = Math.min(az, bz) - more, z1 = Math.max(az, bz) + more;
      for (let i = 0, k = 0; i < n; i++, k += 3) if (x[k + 1] > y0 && x[k + 1] < y1 && x[k] > x0 && x[k] < x1 && x[k + 2] > z0 && x[k + 2] < z1 && count[i] < MOST) near[MOST * i + count[i]++] = r;
    }
  }

  /** Out of a round bar, and dragging on it. */
  out(i, { a, b, r, slip = 0.35, front }) {
    const { x, was } = this, k = 3 * i, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], t = Math.max(0, Math.min(1, ((x[k] - a[0]) * ux + (x[k + 1] - a[1]) * uy + (x[k + 2] - a[2]) * uz) / (ux * ux + uy * uy + uz * uz + HAIR)));
    const dx = x[k] - a[0] - t * ux, dy = x[k + 1] - a[1] - t * uy, dz = x[k + 2] - a[2] - t * uz, d2 = dx * dx + dy * dy + dz * dz;
    if (front && this.behind?.[i]) {
      const f = dx * front[0] + dy * front[1] + dz * front[2], side = d2 - f * f; if (side >= r * r || f <= -Math.sqrt(r * r - side)) return;
      const m = -Math.sqrt(r * r - side) - f; for (let j = 0; j < 3; j++) { x[k + j] += front[j] * m; was[k + j] = x[k + j]; } return;
    }
    if (d2 >= r * r || d2 < HAIR) return;
    const m = r / Math.sqrt(d2) - 1; x[k] += dx * m; x[k + 1] += dy * m; x[k + 2] += dz * m; for (let j = 0; j < 3; j++) was[k + j] += (x[k + j] - was[k + j]) * slip;
  }

  /** Off the box, by its nearest side, and lying still on it. */
  off(k, { m, w, half }) {
    const { x, was } = this, X = x[k], Y = x[k + 1], Z = x[k + 2], p = [w[0] * X + w[4] * Y + w[8] * Z + w[12], w[1] * X + w[5] * Y + w[9] * Z + w[13], w[2] * X + w[6] * Y + w[10] * Z + w[14]];
    let j = -1, least = Infinity; for (let i = 0; i < 3; i++) { const left = half[i] - Math.abs(p[i]); if (left <= 0) return; if ((i !== 1 || p[1] > 0) && left < least) { least = left; j = i; } } if (j < 0) return;
    const push = (p[j] < 0 ? -1 : 1) * least; x[k] += m[4 * j] * push; x[k + 1] += m[4 * j + 1] * push; x[k + 2] += m[4 * j + 2] * push; for (let i = 0; i < 3; i++) was[k + i] += (x[k + i] - was[k + i]) * 0.7;
  }

  /** The longest thread, in times what it was cut to. For the tests. */
  get stretch() { let most = 0; for (let c = 0; c < this.long.length; c++) if (this.kind[c] === 1) { const i = 3 * this.pair[2 * c], j = 3 * this.pair[2 * c + 1]; most = Math.max(most, Math.hypot(this.x[i] - this.x[j], this.x[i + 1] - this.x[j + 1], this.x[i + 2] - this.x[j + 2]) / this.long[c]); } return most; }
}
