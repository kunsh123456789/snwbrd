import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Everybody in the village is cut from the same cloth as Lily: her body, clothes, skeleton and walk, let out or taken in,
 * dyed, and given their own hair, hat and things to carry. Measured in her rest pose: metres, feet at 0, facing +z, arms out.
 */
const { lerp, clamp, smoothstep } = THREE.MathUtils;
const C = (hex) => new THREE.Color(hex);
/** Dyes, a little faded: Lily should be the one you look at. */
const D = (hex) => { const c = C(hex), g = 0.3 * c.r + 0.59 * c.g + 0.11 * c.b; return c.lerp(_grey.setRGB(g, g, g), 0.26).multiplyScalar(0.84); }, _grey = new THREE.Color();
const BASE = { JACKET: 0.045, HOOD: 0.048, SLEEVES: 0.047, PANTS_hips: 0.038, PANTS_legs: 0.04, BOOTS: 0.024, GLOVES: 0.022 }; // how light her own are
// How each build differs from hers: at a height, times as wide, as deep in front, and behind.
const BUILDS = {
  man: { arms: 1.1, out: 0.02, cut: [[0.80, 0.95, 1, 0.92], [0.862, 0.91, 1.02, 0.9], [0.955, 0.98, 1.05, 0.95], [1.03, 1.2, 1.14, 1.1], [1.135, 1.27, 1.2, 1.15], [1.235, 1.22, 1.03, 1.08], [1.285, 1.15, 0.9, 1.06], [1.325, 1.13, 0.9, 1.06], [1.415, 1.12, 1.03, 1.04], [1.485, 1.05, 1, 1]] },
  woman: { arms: 1, out: 0, cut: [[0.862, 0.97, 1, 0.96], [0.955, 1.02, 1.03, 1], [1.03, 1.15, 1.1, 1.07], [1.135, 1.19, 1.14, 1.1], [1.235, 1.12, 0.98, 1.05], [1.285, 1.07, 0.87, 1.04], [1.325, 1.03, 0.87, 1.03], [1.415, 1, 1, 1]] },
  stout: { arms: 1.14, out: 0.022, cut: [[0.80, 1.05, 1.1, 1.05], [0.862, 1.08, 1.25, 1.1], [0.955, 1.22, 1.5, 1.15], [1.03, 1.55, 1.75, 1.3], [1.135, 1.6, 1.8, 1.32], [1.235, 1.45, 1.4, 1.22], [1.285, 1.3, 1.16, 1.15], [1.325, 1.22, 1.08, 1.1], [1.415, 1.15, 1.08, 1.06], [1.485, 1.05, 1, 1]] },
};
const cutAt = (cut, y) => { if (y <= cut[0][0]) return cut[0]; for (let i = 1; i < cut.length; i++) if (y <= cut[i][0]) { const k = (y - cut[i - 1][0]) / (cut[i][0] - cut[i - 1][0]); return cut[i].map((v, n) => lerp(cut[i - 1][n], v, k)); } return cut.at(-1); };
export const armLine = (x) => { const p = [[0, 1.40], [0.16, 1.385], [0.423, 1.346], [0.685, 1.318], [0.9, 1.221]]; for (let i = 1; i < 5; i++) if (x <= p[i][0]) return lerp(p[i - 1][1], p[i][1], (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return 1.22; };

/** The middle of a facet, or of the two that make a square (`userData.quads`: whole squares of one colour, so stripes have straight edges). */
const _mean = (p, i, n) => { let x = 0, y = 0, z = 0; for (let k = i; k < i + n; k++) { x += p.getX(k); y += p.getY(k); z += p.getZ(k); } return [y / n, x / n, z / n]; };

export class Tailor {
  /** `parts`: her meshes by name; `bones`: the names of the skeleton's bones, in order. */
  constructor(parts, bones, seed = 11) { this.parts = parts; this.bone = Object.fromEntries(bones.map((n, i) => [n, i])); this.seed = seed; }
  rand() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }

  /** One geometry for the whole person but the face. */
  make(who) {
    this.list = []; this.who = who; this.build = BUILDS[who.build];
    const w = who.wear, jacket = D(w.jacket), trim = D(w.trim ?? '#23232a');
    this.hat = (who.has ?? []).some(([n]) => HATS.has(n)); this.brow = (who.has ?? []).some(([n]) => n === 'toque' || n === 'pillbox' || n === 'flatcap') ? 1.80 : 1.765;
    const dye = w.dye && ((y, x, z) => { const c = w.dye(y, Math.abs(x), z); return c && D(c); });
    this.cloth('JACKET', jacket, trim, dye); this.cloth('SLEEVES', D(w.sleeves ?? w.jacket), trim, w.cuffs && ((y, x) => Math.abs(x) > 0.36 && Math.abs(x) < 0.45 ? D(w.cuffs) : null));
    if (w.hood !== false) this.cloth('HOOD', D(w.hood ?? w.jacket), trim);
    this.cloth('PANTS_hips', D(w.pants), trim); (LEGS[w.legs] ?? LEGS.cargo).call(this, D(w.pants), w.stripe ? D(w.stripe) : null, trim); this.cloth('BOOTS', D(w.boots ?? '#33302f'), D(w.boots ?? '#33302f')); this.cloth('GLOVES', (w.gloves === who.skin ? C : D)(w.gloves ?? '#2b2b31'), trim);
    this.cloth('SKIN', C(who.skin), null); this.cloth('EARS', C(who.skin), null);
    (HAIR[who.hair[0]] ?? (() => {})).call(this, C(who.hair[1]));
    let bare = 0; for (const [name, ...how] of who.has ?? []) { if (name === 'skis') bare = this.list.reduce((n, o) => n + o.attributes.position.count, 0); THINGS[name].call(this, ...how); }
    const g = mergeGeometries(this.list); g.computeVertexNormals(); g.userData.bare = who.has?.at(-1)[0] === 'skis' ? bare : 0; // how much of it is left without the skis on their back
    return g;
  }

  /** Other trousers, one of the THINGS, and everything so far in one piece: for Lily's own wardrobe. */
  legs2(name, color, stripe) { LEGS[name].call(this, color, stripe, stripe); }
  thing(name, ...how) { this.hat = false; THINGS[name].call(this, ...how); return this; }
  join() { const g = mergeGeometries(this.list); g.computeVertexNormals(); return g; }

  /** One of her garments, altered to fit and dyed. Its folds keep their shade; what was trim on hers takes the trim's colour. */
  cloth(name, color, trim, dye) {
    const src = this.parts[name].index ? this.parts[name].toNonIndexed() : this.parts[name], at = src.attributes, n = at.position.count, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), skin = !trim, { cut, arms, out } = this.build;
    const base = BASE[name] ?? null, arm = name === 'SLEEVES' || name === 'GLOVES', c = new THREE.Color(), s0 = at.color.getX(0) > 1.01 ? 1 / 255 : 1;
    const mid = (get, i) => { const t = i - (i % 3); return (get.call(at.position, t) + get.call(at.position, t + 1) + get.call(at.position, t + 2)) / 3; }; let patch = null;
    for (let i = 0; i < n; i++) {
      if (dye && i % 3 === 0) { const p = at.position; patch = dye(mid(p.getY, i), mid(p.getX, i), mid(p.getZ, i)); } // whole facets at a time: clean edges
      let x = at.position.getX(i), y = at.position.getY(i), z = at.position.getZ(i); const s = Math.sign(x), y0 = y, x0 = x;
      if (arm) { const a = Math.abs(x), m = armLine(a), k = smoothstep(a, 0.1, 0.2) * (name === 'GLOVES' ? 0.4 : 1); y = m + (y - m) * lerp(1, arms, k); z *= lerp(1, arms, k); x += s * out * smoothstep(a, 0.02, 0.12); }
      else if (name === 'JACKET' || name === 'PANTS_hips') { const q = cutAt(cut, y); x *= q[1]; z *= z > 0 ? q[2] : q[3]; }
      else if (name === 'PANTS_legs') { const k = smoothstep(y, 0.55, 0.88), q = cutAt(cut, 0.86); x *= lerp(1, q[1], k); z *= lerp(1, z > 0 ? q[2] : q[3], k); }
      pos.set([x, y, z], i * 3);
      const lum = (at.color.getX(i) + at.color.getY(i) + at.color.getZ(i)) * s0 / 3;
      if (skin) c.copy(color).multiplyScalar(name === 'SKIN' ? 0.82 : clamp(lum / 0.31, 0.7, 1.05));
      else { const k = lum / base; if (k < 0.58) c.copy(trim); else if (k > 4 && name === 'BOOTS') c.set('#cfc8bf'); else if (k > 2.2) c.copy(trim).lerp(_white, 0.5); else c.copy(patch ?? color).multiplyScalar(clamp(k, 0.75, 1.3)); }
      col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(Uint16Array.from(at.skinIndex.array), 4));
    const sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) sw[i * 4 + k] = at.skinWeight.getComponent(i, k);
    g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.userData.bare = skin || (name === 'GLOVES' && this.who.skin !== undefined && this.who.wear.gloves === this.who.skin);
    this.list.push(g);
  }

  /** Something new. `hold` is the bone it hangs on, or a function giving [bone, share] pairs for a point. */
  add(geo, color, hold = 'head', vary = 0.12) {
    if (typeof hold === 'object') { const h = hold; hold = () => h; }
    const each = geo.userData.quads ? 6 : 3, g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count, p = g.attributes.position, col = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), c = new THREE.Color();
    for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
    if (!g.attributes.normal) g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    for (let i = 0; i < n; i++) {
      if (i % each === 0) c.copy(typeof color === 'function' ? color(..._mean(p, i, each)) : color.isColor ? color : (this.dye ?? D)(color)).multiplyScalar(1 + (this.rand() * 2 - 1) * vary);
      col.set([c.r, c.g, c.b], i * 3);
      const w = typeof hold === 'string' ? [[hold, 1]] : hold(p.getX(i), p.getY(i), p.getZ(i)); w.forEach(([b, k], j) => { si[i * 4 + j] = this.bone[b]; sw[i * 4 + j] = k; });
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    g.morphAttributes = {}; this.list.push(g); return this;
  }
  box(size, at, color, hold, rot = [0, 0, 0]) { return this.add(new THREE.BoxGeometry(...size).applyMatrix4(_m.makeRotationFromEuler(_e.set(...rot)).setPosition(...at)), color, hold, 0.05); }
  ball(r, at, color, hold = 'head', scale = [1, 1, 1], detail = 1) { return this.add(new THREE.IcosahedronGeometry(r, detail).scale(...scale).translate(...at), color, hold); }
  /** A tube through points, `r` thick at each. */
  tube(points, r, color, hold, sides = 7) {
    const rows = points.map((p, i) => { const a = _a.fromArray(points[Math.max(0, i - 1)]), t = new THREE.Vector3().fromArray(points[Math.min(points.length - 1, i + 1)]).sub(a).normalize(), u = new THREE.Vector3(0.13, 0.2, 1).cross(t).normalize(), v = u.clone().cross(t), k = Array.isArray(r) ? r[i] : r; return Array.from({ length: sides }, (_, j) => new THREE.Vector3().fromArray(p).addScaledVector(u, k * Math.cos(j / sides * 6.2832)).addScaledVector(v, k * Math.sin(j / sides * 6.2832))); });
    return this.add(skinOf(rows, true, true), color, hold);
  }
  /** Where the middle of her left leg is at a height, and which bones move it there. */
  leg(y) {
    if (!this.legs) {
      const a = this.parts.PANTS_legs.attributes, rows = Array.from({ length: 19 }, () => ({ x: [], z: [], w: new Map() })), names = Object.keys(this.bone);
      for (let i = 0; i < a.position.count; i++) { if (a.position.getX(i) < 0.004) continue; const r = rows[clamp(Math.round(a.position.getY(i) / 0.05), 0, 18)]; r.x.push(a.position.getX(i)); r.z.push(a.position.getZ(i)); for (let k = 0; k < 4; k++) { const b = names[a.skinIndex.getComponent(i, k)], v = a.skinWeight.getComponent(i, k); if (v && !/R$/.test(b)) r.w.set(b, (r.w.get(b) ?? 0) + v); } }
      const mid = (l) => { l.sort((p, q) => p - q); return (l[Math.floor(l.length * 0.12)] + l[Math.floor(l.length * 0.88)]) / 2; };
      this.legs = rows.map((r) => r.x.length < 6 ? null : { x: mid(r.x), z: mid(r.z), w: r.w }); for (let i = 1; i < 19; i++) this.legs[i] ??= this.legs[i - 1]; for (let i = 17; i >= 0; i--) this.legs[i] ??= this.legs[i + 1];
      for (let n = 0; n < 3; n++) this.legs = this.legs.map((l, i, all) => ({ ...l, z: (all[Math.max(0, i - 1)].z + l.z + all[Math.min(18, i + 1)].z) / 3 })); // her knees' creases are not everybody's
    }
    const f = clamp(y / 0.05, 0, 17.999), i = Math.floor(f), k = f - i, p = this.legs[i], q = this.legs[i + 1], w = new Map();
    for (const [r, s] of [[p, 1 - k], [q, k]]) { const all = [...r.w.values()].reduce((m, v) => m + v, 0); for (const [b, v] of r.w) w.set(b, (w.get(b) ?? 0) + s * v / all); }
    const top = [...w].sort((m, n) => n[1] - m[1]).slice(0, 4), sum = top.reduce((m, [, v]) => m + v, 0);
    return { x: lerp(0.153, 0.094, clamp((y - 0.05) / 0.85, 0, 1)), z: lerp(p.z, q.z, k), w: top.map(([b, v]) => [b, v / sum]) };
  }
  /** Both legs of a pair of trousers (or socks): [height, half width, half depth] from the top down. `paint(y, way)`: way is 1 on the outside of the leg, -1 inside. */
  trouser(rings, paint, { sides = 10, fold = 0.05, vary = 0.1, quads = false } = {}) {
    for (const s of [1, -1]) {
      const rows = rings.map(([y, w, d], j) => { const m = this.leg(y); return Array.from({ length: sides }, (_, i) => { const a = (i / sides) * 6.2832, k = 1 + (this.rand() * 2 - 1) * fold * (j ? 1 : 0); return new THREE.Vector3(s * Math.max(0.002, m.x + Math.cos(a) * w * k), y, m.z - s * Math.sin(a) * d * k); }); });
      const g = skinOf(rows, true); g.userData.quads = quads; this.add(g, (y, x, z) => { const m = this.leg(y); return paint(y, (Math.abs(x) - m.x) / Math.hypot(Math.abs(x) - m.x, z - m.z || 1e-4), z - m.z); }, (x, y) => this.leg(y).w.map(([b, v]) => [s < 0 ? b.replace(/L$/, 'R') : b, v]), vary);
    }
  }
  /** A garment that goes round: rings [y, half width, half depth, z] from the top down. Open in front by `gap` radians. */
  round(rings, color, hold, { sides = 16, gap = 0, wave = 0 } = {}) {
    const rows = rings.map(([y, w, d, z = 0], i) => Array.from({ length: sides + (gap ? 1 : 0) }, (_, j) => { const a = gap / 2 + (j / sides) * (6.2832 - gap), k = 1 + wave * i / rings.length * (j % 2 ? 1 : -1); return new THREE.Vector3(Math.sin(a) * w * k, y, z + Math.cos(a) * d * k); }));
    return this.add(skinOf(rows, !gap), color, hold);
  }
  /**
   * A shell round the skull from the crown (or `top`) down to an edge whose height depends on the way round: `edge(a)`, a from
   * 0 at the face to pi at the back. Below the ears it hangs straight down instead of following the jaw.
   */
  shell(color, edge, { thick = 0.013, top = 1, rings = 6, sides = 18, jitter = 0.05, flare = 0, hold = 'head', hair = false, from = 0, to = 6.2832 } = {}) {
    const rows = [], round = from === 0 && to > 6.28;
    for (let j = 0; j <= rings + 1; j++) rows.push(Array.from({ length: sides + (round ? 0 : 1) }, (_, i) => {
      const a = from + (i / sides) * (to - from), low = edge(Math.min(a, 6.2832 - a)), up = MID.y + (UP + thick) * top, k = Math.min(1, j / rings), y = lerp(up, low, 1 - (1 - k) ** 1.6), h = clamp((y - MID.y) / (UP + thick), -1, 1), under = y < MID.y, wide = under ? 1 : Math.sqrt(Math.max(0, 1 - h * h));
      if (hair && this.hat && y > this.brow) return new THREE.Vector3(Math.sin(a) * 0.086 * wide, y - thick, MID.z + Math.cos(a) * 0.11 * wide);
      const t = (j > rings ? -0.006 : thick + flare * Math.max(0, MID.y - y)) + (j && j <= rings ? jitter * thick * 2 * (((i * 7 + j * 3) % 5) / 2 - 1) : 0);
      return new THREE.Vector3(Math.sin(a) * (0.084 + t) * wide, y, MID.z + Math.cos(a) * (0.108 + t) * wide);
    }));
    return this.add(skinOf(rows, round), color, hold);
  }
}
const _m = new THREE.Matrix4(), _e = new THREE.Euler(), _a = new THREE.Vector3(), _white = C('#ffffff'), MID = new THREE.Vector3(0, 1.725, -0.004), UP = 0.133;
/** Rows of points made into a surface; `ends` closes both. */
function skinOf(rows, closed, ends = false) {
  const p = [], tri = (a, b, c) => p.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z), n = rows[0].length;
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < (closed ? n : n - 1); i++) { const a = rows[j][i], b = rows[j][(i + 1) % n], c = rows[j + 1][(i + 1) % n], d = rows[j + 1][i]; if ((i + j) % 2) { tri(a, d, b); tri(b, d, c); } else { tri(a, d, c); tri(a, c, b); } }
  if (ends) for (const [r, f] of [[rows[0], 1], [rows.at(-1), 0]]) for (let i = 1; i < n - 1; i++) f ? tri(r[0], r[i], r[i + 1]) : tri(r[0], r[i + 1], r[i]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g;
}
const ease = (a, at) => { for (let i = 1; i < at.length; i++) if (a <= at[i][0]) return lerp(at[i - 1][1], at[i][1], smoothstep(a, at[i - 1][0], at[i][0])); return at.at(-1)[1]; };
const line = (...at) => (a) => ease(a, at);
const PI = Math.PI, SHORT = line([0, 1.812], [0.7, 1.80], [1.25, 1.70], [1.5, 1.712], [1.9, 1.66], [PI, 1.615]);
const swing = (x, y) => { const k = smoothstep(y, 1.44, 1.64); return [['head', k], ['chest', 1 - k]]; };
const skirt = (x, y) => { const k = (1 - smoothstep(y, 0.70, 0.98)) * 0.62, s = smoothstep(x, -0.09, 0.09); return [['hips', 1 - k], ['thigh.L', k * s], ['thigh.R', k * (1 - s)]]; };

const down = (...at) => { const out = []; for (let i = 0; i < at.length - 1; i++) { const n = Math.max(1, Math.round((at[i][0] - at[i + 1][0]) / 0.1)); for (let k = 0; k < n; k++) out.push(at[i].map((v, j) => lerp(v, at[i + 1][j], k / n))); } out.push(at.at(-1)); return out; };
const side = (c, stripe) => (y, way) => (stripe && way > 0.86 ? stripe : c);
/** What they wear on their legs. Lily's cargo trousers are only one of them. */
const LEGS = {
  cargo(c, stripe, trim) { this.cloth('PANTS_legs', c, trim); },
  jeans(c) { const roll = c.clone().lerp(_white, 0.45); this.trouser(down([0.9, 0.09, 0.105], [0.72, 0.082, 0.092], [0.48, 0.066, 0.072], [0.17, 0.062, 0.068]), (y, way, z) => (z > 0.02 && y > 0.4 && y < 0.78 ? c.clone().lerp(_white, 0.09) : c)); this.trouser([[0.2, 0.071, 0.078], [0.135, 0.072, 0.079], [0.133, 0.05, 0.055]], () => roll); },
  smart(c, stripe) { this.trouser(down([0.9, 0.09, 0.105], [0.7, 0.078, 0.088], [0.48, 0.066, 0.076], [0.07, 0.066, 0.092]), side(c, stripe), { fold: 0.015, vary: 0.05 }); },
  check(c, stripe) { this.trouser(Array.from({ length: 15 }, (_, i) => { const y = 0.9 - i * 0.0585, k = i / 14; return [y, lerp(0.095, 0.072, k), lerp(0.108, 0.085, k)]; }), (y, way, z) => ((Math.floor(y / 0.0585) + Math.floor((Math.atan2(z, way) + 7) / 0.6283)) % 2 ? c : stripe), { fold: 0.01, vary: 0.03 }); },
  cord(c) { const dark = c.clone().multiplyScalar(0.72); this.trouser(down([0.9, 0.096, 0.108], [0.5, 0.08, 0.088], [0.09, 0.078, 0.094]), (y, way, z) => (Math.floor((Math.atan2(z, way * 0.08) + 7) / 0.393) % 2 ? c : dark), { sides: 16, fold: 0.01, vary: 0.04 }); },
  tight(c, stripe) { this.trouser(down([0.9, 0.088, 0.102], [0.7, 0.074, 0.085], [0.49, 0.053, 0.06], [0.36, 0.055, 0.064], [0.14, 0.042, 0.05]), side(c, stripe), { fold: 0.015, vary: 0.05 }); },
  snow(c, stripe) { const cuff = c.clone().multiplyScalar(0.6); this.trouser(down([0.9, 0.094, 0.112], [0.66, 0.098, 0.105], [0.46, 0.088, 0.096], [0.12, 0.098, 0.112], [0.05, 0.1, 0.122]), (y, way, z) => (y < 0.12 || (z > 0.045 && y > 0.42 && y < 0.56) ? cuff : side(c, stripe)(y, way)), { fold: 0.04 }); },
  puffer(c) { const seam = c.clone().multiplyScalar(0.62), at = []; for (let y = 0.89, i = 0; y > 0.1; y -= 0.048, i++) at.push([y, i % 2 ? 0.102 : 0.08, i % 2 ? 0.112 : 0.09]); at.push([0.09, 0.066, 0.078]); this.trouser(at, (y) => (y < 0.12 ? seam : c), { fold: 0.02 }); },
  jogger(c, stripe) { const cuff = c.clone().multiplyScalar(0.62); this.trouser(down([0.9, 0.094, 0.11], [0.66, 0.092, 0.1], [0.42, 0.078, 0.086], [0.22, 0.078, 0.084], [0.185, 0.05, 0.058], [0.13, 0.048, 0.056]), (y, way) => (y < 0.2 ? cuff : side(c, stripe)(y, way))); },
  baggy(c, stripe) { this.trouser(down([0.9, 0.096, 0.112], [0.7, 0.102, 0.112], [0.45, 0.112, 0.118], [0.2, 0.118, 0.13], [0.15, 0.104, 0.118], [0.11, 0.124, 0.138], [0.04, 0.118, 0.142]), side(c, stripe), { fold: 0.05 }); },
  breeches(c, sock) { const s2 = sock.clone().lerp(_white, 0.55); this.trouser(down([0.9, 0.096, 0.112], [0.66, 0.108, 0.115], [0.47, 0.108, 0.115], [0.43, 0.06, 0.066], [0.41, 0.056, 0.062]), () => c, { fold: 0.04 }); this.trouser(Array.from({ length: 9 }, (_, i) => [0.44 - i * 0.04, i < 3 ? 0.056 : 0.05, i < 3 ? 0.064 : 0.058]), (y) => (Math.floor(y / 0.04) % 3 === 1 ? s2 : sock), { fold: 0.01, vary: 0.05 }); },
  skirt(c, sock) { const s2 = sock.clone().lerp(_white, 0.6), { hem = 0.52, bands } = this.who.wear, hw = cutAt(this.build.cut, 0.95); this.trouser(Array.from({ length: 20 }, (_, i) => { const y = 0.88 - i * 0.04; return [y, y > 0.5 ? lerp(0.05, 0.08, (y - 0.5) / 0.4) : 0.05, y > 0.5 ? lerp(0.058, 0.09, (y - 0.5) / 0.4) : 0.058]; }), (y) => (bands && Math.floor(y / 0.04) % 2 ? s2 : sock), { fold: 0.01, vary: 0.05 }); this.round([[1.06, 0.135 * hw[1], 0.12 * hw[2]], [0.95, 0.185 * hw[1], 0.15 * hw[2]], [lerp(0.95, hem, 0.5), 0.225, 0.2], [hem, 0.265, 0.24]], c, skirt, { sides: 20, wave: 0.06 }); },
  bib(c, stripe) { LEGS[this.who.wear.under ?? 'snow'].call(this, c, stripe); const f = Math.max(1, cutAt(this.build.cut, 1.12)[2]), g = Math.max(1, cutAt(this.build.cut, 1.25)[2]), b = cutAt(this.build.cut, 1.2)[3], w = cutAt(this.build.cut, 1.09)[1], sheet = (rows, sg = 1) => skinOf(rows.map(([y, hw, z]) => [-1, -0.6, 0, 0.6, 1].map((u) => new THREE.Vector3(u * hw * sg, y, sg * (z - u * u * hw * 0.4)))), false); this.add(sheet([[1.31, 0.085, 0.158 * g], [1.2, 0.1, 0.156 * g], [1.1, 0.125, 0.126 * f + 0.012], [1.03, 0.13, 0.122 * f + 0.014]]), c, 'chest', 0.05); this.round([[1.11, 0.128 * w, 0.114 * f], [1.05, 0.136 * w, 0.122 * f]], c, 'spine'); for (const s of [-1, 1]) { this.tube([[s * 0.07, 1.3, 0.158 * g], [s * 0.085, 1.41, 0.13], [s * 0.09, 1.475, 0.03], [s * 0.075, 1.42, -0.125 * b], [s * 0.04, 1.25, -0.14 * b], [s * 0.03, 1.09, -0.12 * b]], 0.0145, c, 'chest', 5); this.ball(0.015, [s * 0.07, 1.295, 0.168 * g], '#d8b45a', 'chest', [1, 1, 0.5], 0); } },
};
const HATS = new Set(['beanie', 'helmet', 'cap', 'flatcap', 'beret', 'toque', 'pillbox', 'bowler', 'kerchief', 'longcap', 'alpine', 'ushanka', 'bobble', 'marmot']);
const HAIR = {
  short(c) { this.shell(c, SHORT, { hair: true }); if (!this.hat) for (const [x, z, r] of [[-0.05, 0.085, 0.4], [0, 0.1, 0.1], [0.045, 0.09, -0.3]]) this.add(new THREE.ConeGeometry(0.026, 0.07, 4).rotateX(1.1).rotateY(r).translate(x, 1.83, z), c); },
  crop(c) { this.shell(c, SHORT, { hair: true, thick: 0.006 }); },
  mop(c) { this.shell(c, line([0, 1.80], [0.8, 1.775], [1.3, 1.69], [2, 1.64], [PI, 1.60]), { hair: true, thick: 0.022, jitter: 0.14 }); for (let i = 0; i < 9; i++) { const a = -1.1 + i * 0.275; this.add(new THREE.ConeGeometry(0.024, 0.07, 4).rotateX(PI - 0.35).rotateY(a).translate(Math.sin(a) * 0.09, 1.79 - (this.hat ? 0.034 : 0) + (i % 2) * 0.012, Math.cos(a) * (this.hat ? 0.106 : 0.115)), c); } },
  bob(c) { this.shell(c, line([0, 1.815], [0.55, 1.80], [0.95, 1.60], [PI, 1.575]), { hair: true, thick: 0.017, flare: 0.09, rings: 8 }); },
  long(c) { this.shell(c, line([0, 1.815], [0.6, 1.80], [1.05, 1.56], [1.7, 1.46], [PI, 1.40]), { hair: true, thick: 0.016, flare: 0.05, rings: 10, hold: swing }); },
  tail(c) { this.shell(c, SHORT, { hair: true }); this.ball(0.024, [0, 1.76, -0.135], '#2a2a30'); this.tube([[0, 1.765, -0.135], [0, 1.755, -0.18], [0.004, 1.69, -0.2], [0, 1.61, -0.185], [0, 1.545, -0.17]], [0.022, 0.036, 0.04, 0.028, 0.004], c); },
  bun(c) { this.shell(c, SHORT, { hair: true }); this.ball(0.052, this.hat ? [0, 1.74, -0.15] : [0, 1.845, -0.075], c); },
  curls(c) { this.shell(c, SHORT, { hair: true, thick: 0.02 }); for (let i = 0; i < 34; i++) { const h = 1 - (i + 0.5) / 34 * 1.15, a = i * 2.4, w = Math.sqrt(1 - Math.min(1, h * h)), x = Math.sin(a) * w, z = Math.cos(a) * w; if ((z > 0.35 && h < 0.62) || (this.hat && h > 0.25)) continue; this.ball(0.036, [x * 0.1, MID.y + h * 0.142, MID.z + z * 0.122], c); } },
  thin(c) { this.shell(c, SHORT, { hair: true, top: 0.36, from: 1.05, to: 6.2832 - 1.05, rings: 4 }); },
  pigtails(c) { this.shell(c, SHORT, { hair: true }); for (const s of [-1, 1]) { this.ball(0.018, [s * 0.103, 1.70, -0.03], RED); this.tube([[s * 0.105, 1.70, -0.03], [s * 0.135, 1.68, -0.035], [s * 0.14, 1.61, -0.03], [s * 0.125, 1.55, -0.02]], [0.016, 0.03, 0.026, 0.004], c); } },
  none() {},
};
const RED = '#b23a34';
const brim = (r0, r1, y, tilt = 0) => new THREE.CylinderGeometry(r1, r0, 0.012, 14, 1).scale(1, 1, 1.16).rotateX(tilt).translate(0, y, 0);
const THINGS = {
  // ---- on the head
  beanie(c, band = c, pom = null) { this.shell(C(c), line([0, 1.80], [PI, 1.745]), { thick: 0.026, jitter: 0.03 }); this.shell(C(band), line([0, 1.79], [PI, 1.735]), { thick: 0.034, top: 0.66, rings: 2, jitter: 0.05 }); if (pom) this.ball(0.04, [0, 1.905, -0.01], pom); },
  helmet(c, lens = '#e08a34', down = false) {
    this.shell(C(c), line([0, 1.80], [0.9, 1.79], [1.35, 1.66], [PI, 1.635]), { thick: 0.034, jitter: 0, rings: 7 });
    const y = down ? 1.695 : 1.80, z = down ? 0 : 0.03, at = (r, h, t) => new THREE.CylinderGeometry(r, r, h, 16, 1, true, -t, 2 * t).scale(0.95, 1, 1.12);
    this.shell(C('#1d1d22'), () => y - 0.018, { thick: 0.04, top: (y + 0.012 - MID.y) / (UP + 0.04), rings: 1, jitter: 0, from: 0.9, to: 6.2832 - 0.9 });
    this.add(at(0.112 + z * 0.4, 0.078, 0.95).translate(0, y, 0.002), '#1d1d22', 'head', 0).add(at(0.115 + z * 0.4, 0.058, 0.88).translate(0, y, 0.003), lens, 'head', 0.1);
  },
  cap(c, peak = c) { this.shell(C(c), line([0, 1.80], [PI, 1.75]), { thick: 0.021, jitter: 0 }); this.add(new THREE.CylinderGeometry(0.095, 0.095, 0.01, 12, 1, false, -1.25, 2.5).scale(0.9, 1, 1.15).rotateX(0.16).translate(0, 1.808, 0.068), peak); },
  flatcap(c) { this.shell(C(c), line([0, 1.812], [PI, 1.775]), { thick: 0.03, jitter: 0.08 }); this.add(brim(0.1, 0.1, 0, 0.12).scale(1, 1, 0.7).translate(0, 1.815, 0.06), c); },
  beret(c) { this.add(new THREE.SphereGeometry(0.135, 12, 6).scale(1.05, 0.34, 1.1).rotateZ(-0.22).translate(0.02, 1.85, -0.012), c); this.ball(0.012, [0.03, 1.9, -0.01], c); },
  toque() { this.shell(C('#f1ece2'), line([0, 1.785], [PI, 1.75]), { thick: 0.02, top: 0.98, jitter: 0 }); this.add(new THREE.CylinderGeometry(0.112, 0.105, 0.1, 14).scale(0.95, 1, 1.1).translate(0, 1.87, -0.004), '#f1ece2', 'head', 0.03); for (let i = 0; i < 8; i++) this.ball(0.06, [Math.sin(i * 0.785) * 0.075, 1.935, Math.cos(i * 0.785) * 0.085], '#f7f3ea', 'head', [1, 0.8, 1]); this.ball(0.09, [0, 1.955, 0], '#f7f3ea', 'head', [1, 0.6, 1.1]); },
  pillbox(c, gold) { this.add(new THREE.CylinderGeometry(0.098, 0.103, 0.075, 16).scale(0.95, 1, 1.1).rotateZ(-0.09).scale(1.03, 1, 1.03).translate(0.008, 1.84, -0.008), c, 'head', 0.05).add(new THREE.CylinderGeometry(0.1055, 0.1065, 0.018, 16).scale(0.95, 1, 1.1).rotateZ(-0.09).scale(1.03, 1, 1.03).translate(0.005, 1.808, -0.008), gold, 'head', 0.05); },
  bobble(c, band) { THINGS.beanie.call(this, c, band, band); for (const s of [-1, 1]) { this.shell(C(c), () => 1.63, { thick: 0.026, top: 0.42, rings: 2, jitter: 0, from: s > 0 ? 1.15 : 6.2832 - 2.0, to: s > 0 ? 2.0 : 6.2832 - 1.15 }); this.tube([[s * 0.112, 1.635, -0.005], [s * 0.112, 1.53, 0.03]], 0.008, band, 'head', 5); this.ball(0.022, [s * 0.112, 1.515, 0.032], band); } },
  /** A round hard hat with a rolled brim. */
  bowler(c, ribbon) { this.shell(C(c), line([0, 1.806], [PI, 1.78]), { thick: 0.034, jitter: 0 }); this.shell(C(ribbon), line([0, 1.803], [PI, 1.777]), { thick: 0.038, top: 0.72, rings: 1, jitter: 0 }); this.add(brim(0.128, 0.15, 1.8, 0.03), c, 'head', 0.05); },
  /** Felt, with a cord and a feather. */
  alpine(c, feather) { this.shell(C(c), line([0, 1.806], [PI, 1.775]), { thick: 0.03, jitter: 0 }); this.add(new THREE.ConeGeometry(0.075, 0.07, 10).scale(0.7, 1, 1.3).translate(0, 1.905, -0.01), c); this.shell(C('#d8c08a'), line([0, 1.812], [PI, 1.785]), { thick: 0.034, top: 0.68, rings: 1, jitter: 0 }); this.add(brim(0.12, 0.158, 1.8, 0.05), c, 'head', 0.05); this.tube([[0.115, 1.82, -0.02], [0.125, 1.9, -0.05], [0.118, 1.99, -0.1]], [0.012, 0.02, 0.002], feather, 'head', 5); },
  /** Tied at the back of the neck. */
  kerchief(c) { this.shell(C(c), line([0, 1.80], [0.9, 1.775], [1.4, 1.67], [PI, 1.60]), { thick: 0.022, jitter: 0.03, rings: 7 }); this.ball(0.024, [0, 1.625, -0.13], c); for (const s of [-1, 1]) this.add(new THREE.ConeGeometry(0.024, 0.09, 4).rotateZ(s * 0.5).translate(s * 0.024, 1.57, -0.14), c); },
  /** Long, soft and folded over to one side. */
  longcap(c, trim) { this.shell(C(c), line([0, 1.80], [PI, 1.75]), { thick: 0.024, jitter: 0.03 }); this.tube([[0, 1.85, -0.005], [0.03, 1.925, -0.03], [0.09, 1.945, -0.06], [0.135, 1.885, -0.075], [0.145, 1.80, -0.08]], [0.09, 0.066, 0.046, 0.032, 0.016], c, 'head', 9); this.shell(C(trim), line([0, 1.79], [PI, 1.74]), { thick: 0.036, top: 0.66, rings: 2, jitter: 0.06 }); this.ball(0.034, [0.146, 1.775, -0.08], trim); },
  /** Fur, with its flaps down. */
  ushanka(c, fur) { this.shell(C(c), line([0, 1.81], [PI, 1.75]), { thick: 0.032, jitter: 0 }); this.shell(C(fur), line([0, 1.79], [1.0, 1.785], [1.3, 1.62], [1.95, 1.62], [2.2, 1.68], [PI, 1.68]), { thick: 0.044, top: 0.72, rings: 4, jitter: 0.14 }); },
  /** Somebody is in there: a head of plush with big teeth, put on over their own. */
  marmot(c, light) {
    this.ball(0.2, [0, 1.79, -0.01], c, 'head', [1.05, 1.1, 1.0], 2); this.ball(0.115, [0, 1.735, 0.135], light, 'head', [1.25, 0.8, 0.8], 2); this.ball(0.034, [0, 1.79, 0.225], '#2a1a16', 'head', [1.3, 0.85, 0.8]);
    for (const s of [-1, 1]) { this.ball(0.062, [s * 0.155, 1.955, -0.02], c, 'head', [1, 1, 0.55]).ball(0.036, [s * 0.155, 1.955, 0.012], light, 'head', [1, 1, 0.4]); this.ball(0.036, [s * 0.082, 1.862, 0.165], '#f6f2ea', 'head', [1, 1.15, 0.6]).ball(0.02, [s * 0.078, 1.86, 0.186], '#15100e', 'head', [1, 1.2, 0.5]); this.box([0.032, 0.055, 0.014], [s * 0.018, 1.67, 0.214], '#f8f5ee', 'head'); this.box([0.06, 0.016, 0.02], [s * 0.085, 1.922, 0.16], '#6b4426', 'head', [0, 0, -s * 0.25]); }
    this.tube([[0, 1.0, -0.12], [0, 0.93, -0.24], [0, 0.98, -0.36], [0, 1.08, -0.42]], [0.04, 0.06, 0.066, 0.02], '#6b4426', 'hips', 8);
  },
  earmuffs(c, bow) { this.tube(Array.from({ length: 9 }, (_, i) => { const a = -PI / 2 + i * PI / 8; return [Math.sin(a) * 0.112, 1.72 + Math.cos(a) * 0.148, -0.008]; }), 0.011, bow, 'head', 5); for (const s of [-1, 1]) this.ball(0.05, [s * 0.11, 1.705, -0.006], c, 'head', [0.6, 1, 1]); },
  shades() { for (const s of [-1, 1]) this.box([0.066, 0.034, 0.012], [s * 0.038, 1.737, 0.108], '#0f1013', 'head', [0, s * 0.18, 0]).box([0.008, 0.012, 0.1], [s * 0.079, 1.744, 0.058], '#0f1013', 'head'); this.box([0.02, 0.01, 0.01], [0, 1.745, 0.112], '#0f1013', 'head'); },
  headband(c) { this.shell(C(c), line([0, 1.785], [PI, 1.715]), { thick: 0.026, top: 0.68, rings: 2, jitter: 0 }); },
  headphones(c) {
    const arc = (n, w, h, y) => Array.from({ length: n }, (_, i) => { const a = -PI / 2 + i * PI / (n - 1); return [Math.sin(a) * w, y + Math.cos(a) * h, -0.01]; }), cup = [[0, 0.017], [0.026, 0.017], [0.034, 0.013], [0.039, 0.004], [0.039, -0.004], [0.034, -0.008]];
    for (const s of [-1, 1]) {
      this.add(new THREE.LatheGeometry(cup.map(([r, y]) => new THREE.Vector2(r, y)).reverse(), 20).rotateZ(-s * PI / 2).translate(s * 0.123, 1.69, -0.01), c, 'head', 0.03);
      this.add(new THREE.TorusGeometry(0.029, 0.0115, 8, 20).rotateY(PI / 2).translate(s * 0.111, 1.69, -0.01), '#26262c', 'head', 0.03); // the soft part, against her ear
      this.add(new THREE.CylinderGeometry(0.018, 0.018, 0.004, 16).rotateZ(PI / 2).translate(s * 0.141, 1.69, -0.01), '#d8d4cc', 'head', 0.02);
    }
    this.tube(arc(17, 0.127, 0.193, 1.70), 0.009, c); this.tube(arc(17, 0.121, 0.185, 1.70).slice(4, 13), 0.012, '#26262c');
  },
  beard(c, long = 0) { const at = []; for (let i = 0; i < 9; i++) { const a = -1.3 + i * 0.325; at.push([a, 1.655 - 0.036 * Math.cos(a) ** 2]); } const row = (d, dy) => at.map(([a, y]) => new THREE.Vector3(Math.sin(a) * (0.082 + d), y - dy * (0.35 + 0.65 * Math.cos(a)), 0.002 + Math.cos(a) * (0.1 + d))); this.add(skinOf([row(-0.012, -0.004), row(0.012, 0.004), row(0.016, 0.025 + long * 0.5), row(-0.012, 0.045 + long), row(-0.045, 0.03 + long * 0.5)], false), c); },
  // ---- round the neck and body
  scarf(c, end = c) { this.round([[1.60, 0.078, 0.08, 0.005], [1.575, 0.108, 0.11, 0.008], [1.535, 0.116, 0.118, 0.008], [1.495, 0.105, 0.112, 0.006], [1.48, 0.07, 0.08, 0]], c, () => [['neck', 0.6], ['chest', 0.4]], { sides: 12 }); this.box([0.075, 0.24, 0.026], [0.05, 1.39, 0.142], end, 'chest', [-0.06, 0, 0.08]); },
  collar(c) { this.round([[1.545, 0.062, 0.064, 0.004], [1.555, 0.076, 0.078, 0.006], [1.49, 0.098, 0.1, 0.003], [1.45, 0.125, 0.105, 0]], c, () => [['chest', 0.75], ['neck', 0.25]], { sides: 12, gap: 0.35 }); },
  coat(c, to = 0.6) { const { cut } = this.build, [, w, f, b] = cutAt(cut, 1.0); this.round([[1.10, 0.122 * w, 0.112 * Math.max(f, b), 0.004], [1.0, 0.152 * w, 0.135 * Math.max(f, b), 0], [0.88, 0.212, 0.17 * f, -0.004], [lerp(0.88, to, 0.5), 0.235, 0.195 * f, -0.006], [to, 0.252, 0.215 * f, -0.008]], c, skirt, { gap: 0.16, sides: 18, wave: 0.05 }); },
  apron(c) { const { cut } = this.build, f = cutAt(cut, 1.0)[2], g = cutAt(cut, 1.25)[2], sheet = (rows) => skinOf(rows.map(([y, w, z]) => [-1, -0.6, 0, 0.6, 1].map((u) => new THREE.Vector3(u * w, y, z - u * u * w * 0.42))), false); this.add(sheet([[1.40, 0.075, 0.146], [1.28, 0.1, 0.152 * Math.max(1, g)], [1.10, 0.13, 0.122 * f + 0.012]]), c, 'chest', 0.04); this.add(sheet([[1.13, 0.135, 0.124 * f + 0.012], [1.0, 0.165, 0.128 * f + 0.014], [0.85, 0.18, 0.155 * f + 0.012], [0.62, 0.185, 0.165 * f + 0.016]]), c, skirt, 0.04); this.round([[1.125, 0.122 * cutAt(cut, 1.12)[1], 0.112 * f, 0], [1.09, 0.122 * cutAt(cut, 1.09)[1], 0.114 * f, 0]], c, 'spine'); },
  /** What you see from a long way off, over the jacket. */
  vest(c, tape) { const { cut } = this.build, at = (y, k = 1) => { const q = cutAt(cut, y); return [y, 0.132 * q[1] * k, 0.128 * Math.max(q[2], q[3]) * k, 0.002]; }, paint = (y, x, z) => D((y > 1.13 && y < 1.175) || (Math.abs(Math.abs(x) - 0.075) < 0.018 && y > 1.17) ? tape : c); this.round([[1.43, 0.13, 0.125, 0], at(1.36, 1.06), at(1.29, 1.1), at(1.22, 1.1), at(1.17, 1.1), at(1.13, 1.1), at(1.04, 1.12)], paint, () => [['chest', 0.7], ['spine', 0.3]], { sides: 22, gap: 0.12 }); },
  radio() { const z = 0.142 * Math.max(1, cutAt(this.build.cut, 1.36)[2]); this.box([0.04, 0.075, 0.028], [0.085, 1.365, z - 0.004], '#15161a', 'chest').box([0.008, 0.07, 0.008], [0.098, 1.43, z - 0.004], '#15161a', 'chest'); this.tube([[0.08, 1.33, z], [0.1, 1.24, z], [0.13, 1.12, 0.08]], 0.005, '#15161a', 'chest', 4); },
  badge(c) { const z = 0.146 * Math.max(1, cutAt(this.build.cut, 1.34)[2]); this.add(new THREE.CylinderGeometry(0.024, 0.024, 0.008, 6).rotateX(PI / 2).translate(-0.075, 1.345, z), c, 'chest', 0); this.box([0.2, 0.045, 0.01], [0, 1.345, -0.132 * cutAt(this.build.cut, 1.34)[3]], c, 'chest'); },
  tie(c) { const z = 0.142 * Math.max(1, cutAt(this.build.cut, 1.3)[2]); this.box([0.03, 0.03, 0.02], [0, 1.445, 0.115], c, 'chest').box([0.036, 0.25, 0.012], [0, 1.31, z], c, 'chest', [-0.06, 0, 0]); },
  /** Round the shoulders, down to the elbows. */
  cape(c) { const rim = C(c).multiplyScalar(0.7); this.round([[1.50, 0.07, 0.072, 0], [1.45, 0.15, 0.11, 0], [1.40, 0.215, 0.145, 0], [1.28, 0.25, 0.175, 0], [1.12, 0.272, 0.2, 0], [1.09, 0.274, 0.202, 0]], (y) => (y < 1.11 ? rim : D(c)), 'chest', { sides: 20, wave: 0.05, gap: 0.14 }); },
  /** Wool in stripes, with a fringe. */
  poncho(a, b, c) { this.round([[1.51, 0.075, 0.078, 0], [1.46, 0.15, 0.11, 0], [1.40, 0.22, 0.15, 0], [1.33, 0.24, 0.17, 0], [1.26, 0.255, 0.185, 0], [1.19, 0.268, 0.198, 0], [1.12, 0.28, 0.21, 0], [1.05, 0.29, 0.218, 0]], (y, x) => D([a, b, a, c, a, b][Math.floor((y - 1.02) / 0.06) % 6] ?? a).multiplyScalar(y < 1.07 && Math.floor((x + 1) / 0.03) % 2 ? 0.6 : 1), 'chest', { sides: 24, wave: 0.05 }); },
  /** Tied on behind, for falling over. */
  cushion(c, cord) { const b = cutAt(this.build.cut, 0.95)[3]; this.ball(0.17, [0, 0.93, -0.15 * b], c, 'hips', [1.15, 0.85, 0.5], 2); this.round([[1.03, 0.14, 0.13 * b], [1.0, 0.142, 0.132 * b]], cord, 'hips'); },
  belt(c, gold) { const [, w, f, b] = cutAt(this.build.cut, 1.08); this.round([[1.105, 0.126 * w, 0.112 * Math.max(f, b)], [1.065, 0.126 * w, 0.112 * Math.max(f, b)]], c, 'hips'); this.box([0.04, 0.04, 0.014], [0, 1.085, 0.114 * Math.max(f, b) + 0.004], gold, 'hips'); },
  buttons(c) { for (const y of [1.15, 1.21, 1.27, 1.33, 1.39]) for (const s of [-1, 1]) this.ball(0.0115, [s * (0.03 + (y - 1.15) * 0.12), y, (y > 1.24 && y < 1.36 ? 0.128 : 0.118) * cutAt(this.build.cut, y)[2] + 0.004], c, 'chest', [1, 1, 0.6], 0); },
  plus(c) { const z = -0.128 * cutAt(this.build.cut, 1.32)[3]; this.box([0.17, 0.055, 0.012], [0, 1.32, z], c, 'chest').box([0.055, 0.17, 0.013], [0, 1.32, z], c, 'chest'); },
  // ---- carried
  pack(c, c2) { this.box([0.27, 0.36, 0.15], [0, 1.27, -0.215], c, 'chest', [0.05, 0, 0]).box([0.21, 0.17, 0.05], [0, 1.2, -0.305], c2, 'chest', [0.05, 0, 0]).box([0.275, 0.06, 0.16], [0, 1.455, -0.2], c2, 'chest', [0.05, 0, 0]); for (const s of [-1, 1]) this.tube([[s * 0.09, 1.46, -0.13], [s * 0.1, 1.51, -0.02], [s * 0.1, 1.42, 0.115], [s * 0.115, 1.28, 0.125], [s * 0.14, 1.16, 0.03], [s * 0.12, 1.14, -0.13]], 0.014, c2, 'chest', 5); },
  board(c, c2) { const m = new THREE.Matrix4().makeRotationZ(0.75).setPosition(0, 1.2, -0.2), g = (s, y, z, col) => this.add(new THREE.BoxGeometry(...s).translate(0, y, z).applyMatrix4(m), col, 'chest', 0.04); g([0.27, 1.18, 0.022], 0, 0, c); g([0.272, 0.3, 0.024], 0.2, 0, c2); g([0.272, 0.1, 0.024], -0.2, 0, c2); for (const s of [-1, 1]) this.add(new THREE.CylinderGeometry(0.135, 0.135, 0.022, 14).rotateX(PI / 2).translate(0, s * 0.59, 0).applyMatrix4(m), c, 'chest', 0.04); for (const s of [-1, 1]) g([0.2, 0.1, 0.09], s * 0.24, -0.05, '#26262c'); },
  skis(c) { const m = new THREE.Matrix4().makeRotationZ(-0.6).setPosition(0, 1.28, -0.2); for (const s of [-1, 1]) { const g = (size, x, y, z, col, r = 0) => this.add(new THREE.BoxGeometry(...size).rotateX(r).translate(x + s * 0.055, y, z).applyMatrix4(m), col, 'chest', 0.04); g([0.085, 1.5, 0.018], 0, 0, 0, c); g([0.085, 0.16, 0.018], 0, 0.82, -0.02, c, -0.3); g([0.07, 0.26, 0.06], 0, -0.05, -0.035, '#26262c'); this.add(new THREE.CylinderGeometry(0.009, 0.009, 1.15, 5).rotateZ(1.25).translate(0, 1.22 + s * 0.05, -0.235), '#8f979e', 'chest', 0.05); } },
  camera() { const z = 0.142 * Math.max(1, cutAt(this.build.cut, 1.24)[2]); this.box([0.13, 0.085, 0.06], [0, 1.2, z + 0.03], '#26262c', 'chest').box([0.05, 0.025, 0.05], [0, 1.25, z + 0.03], '#3a3a42', 'chest'); this.add(new THREE.CylinderGeometry(0.034, 0.038, 0.07, 12).rotateX(PI / 2).translate(0, 1.2, z + 0.09), '#3a3a42', 'chest').add(new THREE.CylinderGeometry(0.027, 0.027, 0.01, 12).rotateX(PI / 2).translate(0, 1.2, z + 0.125), '#6a8fb0', 'chest'); for (const s of [-1, 1]) this.tube([[s * 0.065, 1.23, z + 0.03], [s * 0.085, 1.36, 0.137], [s * 0.1, 1.5, 0.05], [s * 0.05, 1.53, -0.12]], 0.008, RED, 'chest', 5); },
  satchel(c, flap) { this.box([0.09, 0.24, 0.3], [-0.25, 0.95, 0], c, 'hips').box([0.1, 0.12, 0.31], [-0.252, 1.02, 0], flap, 'hips'); this.box([0.02, 0.1, 0.2], [-0.24, 1.1, 0], '#efe6d2', 'hips', [0, 0, 0.1]); this.tube([[-0.21, 1.06, 0.1], [-0.13, 1.18, 0.135], [0.02, 1.34, 0.15], [0.12, 1.48, 0.06], [0.1, 1.48, -0.08], [-0.03, 1.32, -0.15], [-0.15, 1.17, -0.13], [-0.21, 1.06, -0.1]], 0.013, flap, 'chest', 5); },
  cane(c) { this.stick = c; },
};

/** The face: 32 by 40 squares, big enough to count, four expressions side by side. Smaller eyes than Lily's, and plainer. */
export const LOOKS = ['calm', 'blink', 'smile', 'talk', 'cross', 'shout'];
const W = 32, H = 40;
export function paintFace(who) {
  const c = document.createElement('canvas'); c.width = W * LOOKS.length; c.height = H;
  const g = c.getContext('2d'), skin = C(who.skin), hex = (q) => `#${q.getHexString()}`, tone = (k, to = null, t = 0) => { const q = skin.clone().multiplyScalar(k); if (to) q.lerp(C(to), t); return hex(q); };
  const f = who.face ?? {}, hair = C(who.hair[1]).multiplyScalar(0.8), brow = f.brow ?? hex(hair), her = who.build === 'woman', old = f.old, ink = '#231713', lip = her ? tone(0.82, '#b03a40', 0.5) : tone(0.62, '#8a3430', 0.2), shade = tone(0.8), light = tone(1.1), pale = skin.r * 0.3 + skin.g * 0.6 + skin.b * 0.1, blush = tone(1.02, '#dd5a48', 0.12 + 0.5 * pale);
  LOOKS.forEach((look, n) => {
    const px = (col, x, y, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(n * W + x, y, w, h); }, both = (col, x, y, w = 1, h = 1) => { px(col, x, y, w, h); px(col, W - x - w, y, w, h); };
    const weave = (col, x, y, w, h, odd = 0) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if ((x + i + y + j + odd) % 2) both(col, x + i, y + j); }; // every other square, as old games shade
    px(tone(1), 0, 0, W, H);
    for (let y = 2; y < H; y++) for (let x = 3; x < W - 3; x++) { const r = (Math.imul(x * 73 + y * 151 + 7, 2654435761) >>> 0) / 4294967296; if (r < 0.13) px(tone(0.955), x, y); else if (r > 0.9) px(tone(1.045), x, y); }
    // shade down the sides and under the chin, a light on the brow and nose
    both(shade, 3, 12, 1, 28); weave(shade, 4, 10, 1, 30); for (let y = 28; y < H; y++) { const w = Math.floor(((y - 27) / 13) ** 1.3 * 9); both(shade, 4, y, w, 1); weave(shade, 4 + w, y, 2, 1); }
    px(light, 14, 14, 4); px(light, 15, 13, 2);
    both(blush, 5, 28, 4, 1); both(blush, 6, 29, 2, 1);
    if (f.stubble) { const t = tone(0.72, hex(hair), 0.35); weave(t, 5, 30, 11, 8); both(t, 4, 30, 2, 5); both(t, 7, 35, 4, 2); px(t, 13, 36, 6, 2); }
    if (f.freckles) for (const [x, y] of [[7, 26], [9, 27], [10, 26], [12, 27]]) both(tone(0.66), x, y);
    // eyes
    const smile = look === 'smile', shut = look === 'blink', ey = f.high ? 21 : 20, white = '#f6f0ea', iris = f.eyes ?? '#6b4429', pool = hex(C(iris).lerp(C('#ffd9a0'), 0.45));
    if (shut) { both(ink, 7, ey + 4, 5); both(ink, 6, ey + 3); }
    else {
      const top = f.sleepy ? ey + 1 : ey, open = ey + 4 - top; // the lid, and how many rows of eye show under it
      both(ink, 7, top, 5); if (her && !old) { both(ink, 6, top); both(ink, 5, top - 1); }
      both(white, 7, top + 1, 5, open);
      for (const x of [8, 21]) { px(iris, x, top + 1, 3, open); px(ink, x + 1, top + 1, 1, open - 1); px(ink, x, top + 1, 3, 1); px(pool, x, ey + 4, 3, 1); px('#ffffff', x, top + 1); }
      both(tone(1), 7, ey + 4); both(tone(1), 11, ey + 4);
      if (smile) { both(tone(1), 7, ey + 4, 5); both(shade, 8, ey + 4, 3); } else both(shade, 8, ey + 5, 3);
    }
    // brows
    const b = ey - (smile ? 4 : 3), thick = f.thick ?? !her, mad = look === 'cross' || look === 'shout';
    if (mad) { both(brow, 6, b - 1, 2, 2); both(brow, 8, b, 2, 2); both(brow, 10, b + 1, 3, 2); both(tone(0.62), 13, b + 1, 1, 3); both(tone(0.9, '#d8452f', 0.45), 5, 27, 5, 3); }
    else { both(brow, 7, b, 5); both(brow, 6, b + 1); if (thick) both(brow, 7, b + 1, 3); if (f.stern) { both(tone(1), 11, b); both(brow, 10, b + 1, 3); } }
    if (old) { both(shade, 7, ey + 6, 4); both(shade, 5, ey + 1); both(shade, 5, ey + 4); both(shade, 10, 30, 1, 2); px(shade, 12, 13, 8); px(shade, 13, 11, 6); }
    if (f.glasses) { const G = f.glasses; for (const x of [6, 19]) { px(G, x, ey - 1, 7); px(G, x, ey + 6, 7); px(G, x, ey - 1, 1, 8); px(G, x + 6, ey - 1, 1, 8); } px(G, 13, ey + 1, 6); both(G, 3, ey + 1, 3); }
    // nose and mouth
    px(light, 15, 25, 1, 2); px(shade, 17, 26, 1, 1); px(tone(0.72), 15, 28, 2); if (f.nose) { px(tone(0.96, '#d9604c', 0.4), 14, 26, 4, 2); px(light, 15, 26); px(tone(0.66), 14, 28, 4); }
    const my = 32, mouth = '#5a1f24', teeth = '#f6efe9';
    if (smile) { px(lip, 11, my - 1); px(lip, 20, my - 1); px(mouth, 12, my, 8, 1); px(teeth, 13, my, 6, 1); px(mouth, 13, my + 1, 6, 1); px(lip, 14, my + 2, 4, 1); }
    else if (look === 'talk') { px(lip, 14, my - 1, 4); px(mouth, 13, my, 6, 2); px(teeth, 14, my, 4); px(lip, 14, my + 2, 4); }
    else if (look === 'cross') { px(lip, 13, my, 6); both(lip, 12, my + 1); both(lip, 11, my + 2); px(shade, 14, my + 2, 4); }
    else if (look === 'shout') { px(lip, 12, my - 2, 8); px(mouth, 11, my - 1, 10, 4); px(teeth, 12, my - 1, 8); px(lip, 12, my + 3, 8); }
    else { px(lip, 13, my, 6); px(lip, 12, my - (f.stern ? -1 : 1)); if (!f.stern) px(lip, 19, my - 1); if (her) px(tone(0.95, '#c8505a', 0.5), 14, my + 1, 4); else px(shade, 14, my + 2, 4); }
    if (f.moustache) { px(f.moustache, 12, my - 2, 8, 2); both(f.moustache, 10, my - 1, 3, 1); both(f.moustache, 9, my); for (const x of [12, 15, 18]) px(hex(C(f.moustache).multiplyScalar(0.7)), x, my - 1); }
  });
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearFilter; t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.repeat.set(1 / LOOKS.length, 1); return t;
}
