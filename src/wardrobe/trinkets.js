import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { brush, erase, outline } from './painted.js';
import { HUES } from './swimsets.js';

/**
 * Small things that go with anything: a wreath of leaves, bands on her upper arm, hair ties and scrunchies on her wrist or arm.
 * Each hangs on one bone and is made to measure for what she has on: round her bare arm, or round a sleeve. Metres, in her rest pose, arms out.
 */
const { sin, cos, PI, max, min, abs, hypot } = Math, METALS = [['gold', 'Gold', '#e6b23c'], ['silver', 'Silver', '#d3d8e0'], ['rosegold', 'Rose gold', '#e0a08a']], METAL = new Set(METALS.map((m) => m[0]));
const first = (id) => [...HUES].sort((a, b) => (b[0] === id) - (a[0] === id)), SIDES = [['left', 'Left'], ['right', 'Right'], ['both', 'Both']];
export const WREATH_ROWS = [
  { key: 'wreath', name: 'Greek wreath', view: 'head', options: [['none', 'No wreath'], ['laurel', 'Laurel leaves'], ['olive', 'Olive branch'], ['blossom', 'Leaves and flowers']] },
  { key: 'wreathdye', name: 'Leaves', dyes: [['leaf', 'Green', '#5f9a4a'], ...METALS, ['autumn', 'Autumn', '#c8702c'], ['white', 'White', '#f3eee4']], when: (l) => l.wreath !== 'none' }];
export const ARM_ROWS = [
  { key: 'armband', name: 'Upper arm', view: 'arms', options: [['none', 'Nothing'], ['both', 'Bands and teardrops'], ['bands', 'Two thin bands'], ['drops', 'Teardrop cuff'], ['coil', 'Spiral'], ['leaves', 'Leaf cuff'], ['pearls', 'Pearls'], ['ribbon', 'Ribbon and bow']] },
  { key: 'armdye', name: 'Its colour', dyes: [...METALS, ...HUES], when: (l) => l.armband !== 'none' },
  { key: 'armside', name: 'Which arm', options: SIDES, when: (l) => l.armband !== 'none' },
  { key: 'hairtie', name: 'Hair ties', view: 'arms', options: [['none', 'None'], ['ties', 'Three hair ties'], ['scrunchie', 'Scrunchie'], ['pair', 'Scrunchie and hair ties'], ['cords', 'Curly cord ties'], ['bow', 'Scrunchie with a bow']] },
  { key: 'tiedye', name: 'Its colour', dyes: first('rose'), when: (l) => l.hairtie !== 'none' },
  { key: 'tieon', name: 'Where', options: [['wrist', 'On her wrist'], ['arm', 'On her arm']], when: (l) => l.hairtie !== 'none' },
  { key: 'tieside', name: 'Which arm', options: [SIDES[1], SIDES[0], SIDES[2]], when: (l) => l.hairtie !== 'none' }];
export const TRINKETS = [...WREATH_ROWS, ...ARM_ROWS].map((r) => r.key);
const dyeOf = (key, look) => [...WREATH_ROWS, ...ARM_ROWS].find((r) => r.key === key).dyes.find(([id]) => id === look[key])[2];

const _c = new THREE.Color(), mix = (a, b, k) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
const paint = (g, color) => { if (g.index) g = g.toNonIndexed(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); _c.set(color); const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) _c.toArray(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
/** Collects shapes, metal and cloth apart. */
export class Tray {
  constructor() { this.lists = { metal: [], cloth: [] }; }
  add(g, color, shiny = false) { this.lists[shiny ? 'metal' : 'cloth'].push(paint(g, color)); return this; }
  /** Along points, as thick as `r` says `u` of the way. `flat`: how much thinner one way than the other. */
  rope(points, r, color, shiny, { closed = false, sides = 8 } = {}) {
    const curve = new THREE.CatmullRomCurve3(points, closed), n = closed ? points.length * 2 : points.length * 3, g = new THREE.TubeGeometry(curve, n, 1, sides, closed), p = g.attributes.position, at = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i <= n; i++) { curve.getPointAt(i / n, at); for (let j = 0; j <= sides; j++) { const k = i * (sides + 1) + j; v.fromBufferAttribute(p, k).sub(at).multiplyScalar(typeof r === 'function' ? r(i / n) : r).add(at); p.setXYZ(k, v.x, v.y, v.z); } }
    return this.add(g, color, shiny);
  }
  ball(at, r, color, shiny = false, fine = 2) { return this.add(new THREE.IcosahedronGeometry(1, fine).scale(...(Array.isArray(r) ? r : [r, r, r])).translate(at.x, at.y, at.z), color, shiny); }
}
/** One leaf from (0, 0, 0) up along +y, facing +z, folded a little along its middle. */
export function leaf(long, wide) {
  const N = 7, p = [], row = (i) => { const u = i / N, w = wide * sin(PI * min(1, u) ** 0.8) ** 0.9 * (i === N ? 0 : 1), b = 0.10 * long * sin(PI * u); return [[-w, u * long, b - 0.32 * w], [0, u * long, b], [w, u * long, b - 0.32 * w]]; };
  for (let i = 0; i < N; i++) { const a = row(i), b = row(i + 1); for (const k of [0, 1]) for (const q of [a[k], a[k + 1], b[k + 1], a[k], b[k + 1], b[k]]) p.push(...q); }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}
const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _m = new THREE.Matrix4();
/** Put down at `at`, pointing along `to`, its face towards `up`. */
const laid = (g, at, to, up) => { _y.copy(to).normalize(); _z.copy(up).addScaledVector(_y, -up.dot(_y)).normalize(); _x.crossVectors(_y, _z); return g.applyMatrix4(_m.makeBasis(_x, _y, _z).setPosition(at)); };
export const bow = (tray, at, out, along, size, color) => { const over = new THREE.Vector3().crossVectors(out, along).normalize(), put = (a, o, l) => at.clone().addScaledVector(over, a * size).addScaledVector(out, o * size).addScaledVector(along, l * size); for (const s of [1, -1]) { tray.rope([put(0, 0.1, 0), put(s * 0.7, 0.35, 0.42), put(s * 1.25, 0.3, 0.20), put(s * 1.2, 0.25, -0.16), put(s * 0.6, 0.2, -0.24), put(0, 0.1, 0)], (u) => size * (0.13 + 0.10 * sin(PI * u)), color, false, { sides: 7 }); tray.rope([put(0, 0.1, 0), put(s * 0.35, 0.18, -0.7), put(s * 0.62, 0.08, -1.45)], (u) => size * (0.10 + 0.10 * u), mix(color, '#000000', 0.10), false, { sides: 6 }); } tray.ball(put(0, 0.2, 0), size * 0.25, mix(color, '#ffffff', 0.12)); };

/** `ring`: where her arm is there: x along it, middle [y, z] and half as thick [y, z]. Round it: 0 is up (outside, once her arm hangs), a quarter turn is to the front. `s`: which side of her. */
const round = (ring, s) => (a, d = 0, lift = 0) => new THREE.Vector3(s * (ring.x + d), ring.y + cos(a) * (ring.ry + lift), ring.z + sin(a) * (ring.rz + lift));
export const hoop = (tray, at, d, r, color, shiny, lift = r * 0.6, n = 28) => tray.rope(Array.from({ length: n }, (_, i) => at(i / n * 2 * PI, typeof d === 'function' ? d(i / n * 2 * PI) : d, lift)), r, color, shiny, { closed: true });
const drops = (tray, at, d, color, shiny) => { // open in front, each end swelling into a drop, one above the other
  const mid = 0.95, gap = 0.17, n = 30, thick = 0.0024, end = 0.0066; tray.rope(Array.from({ length: n }, (_, i) => { const u = i / (n - 1), a = mid + gap + u * (2 * PI - 2 * gap), e = 1 - 2 * u, k = max(0, abs(e) - 0.62) / 0.38; return at(a, d + Math.sign(e) * 0.0135 * k * k * (3 - 2 * k), thick + (end - thick) * 0.8 * max(0, abs(e) - 0.86) / 0.14); }), (u) => { const e = min(u, 1 - u) * 2, k = max(0, 1 - e / 0.17); return thick + (end - thick) * k ** 1.5 * (e < 0.022 ? Math.sqrt(max(0.05, 1 - (1 - e / 0.022) ** 2)) : 1); }, color, shiny, { sides: 12 });
};
export const BANDS = {
  bands(tray, at, c, m) { hoop(tray, at, (a) => 0.013 + 0.0035 * sin(a), 0.0022, c, m); hoop(tray, at, (a) => -0.002 - 0.003 * sin(a + 0.6), 0.0022, c, m); },
  drops(tray, at, c, m) { drops(tray, at, 0, c, m); },
  both(tray, at, c, m) { hoop(tray, at, (a) => -0.026 + 0.0035 * sin(a), 0.0021, c, m); hoop(tray, at, (a) => -0.014 - 0.003 * sin(a + 0.6), 0.0021, c, m); drops(tray, at, 0.014, c, m); },
  coil(tray, at, c, m) { const n = 70, turns = 2.75; tray.rope(Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return at(0.8 + (u - 0.5) * turns * 2 * PI, (u - 0.5) * 0.050, 0.0022); }), (u) => { const e = min(u, 1 - u), k = max(0, 1 - e / 0.045); return 0.0027 + 0.0036 * k * (e < 0.008 ? 0.25 + 0.75 * e / 0.008 : 1); }, c, m); },
  leaves(tray, at, c, m) { const n = 11; tray.rope(Array.from({ length: 24 }, (_, i) => at(0.95 + 0.22 + i / 23 * (2 * PI - 0.44), 0, 0.0014)), 0.0021, c, m); for (let i = 0; i < n; i++) for (const s of [1, -1]) { const u = (i + (s > 0 ? 0 : 0.5)) / n, a = 0.95 + 0.20 + u * (2 * PI - 0.40), here = at(a, 0, 0.0020), to = at(a + (u < 0.5 ? -0.42 : 0.42), s * 0.014, 0.0040).sub(here), out = at(a, 0, 0.02).sub(at(a, 0, 0)); tray.add(laid(leaf(0.0225, 0.0062), here, to, out), s > 0 ? c : mix(c, '#ffffff', 0.12), m); } },
  pearls(tray, at, c, m) { const n = 19; for (let i = 0; i < n; i++) tray.ball(at(i / n * 2 * PI, 0, 0.0044), 0.0064, i % 6 === 0 ? c : '#f7efe6', i % 6 === 0 && m); hoop(tray, at, 0.012, 0.0016, c, m); hoop(tray, at, -0.012, 0.0016, c, m); },
  ribbon(tray, at, c) { for (const d of [-0.0055, 0, 0.0055]) hoop(tray, at, d, 0.0036, d ? c : mix(c, '#ffffff', 0.10), false, 0.0008); bow(tray, at(0.75, 0, 0.004), at(0.75, 0, 0.02).sub(at(0.75, 0, 0)).normalize(), at(0.75, -0.01, 0).sub(at(0.75, 0, 0)).normalize(), 0.026, c); },
};
const scrunch = (tray, at, d, c, big = 1) => { const n = 132, folds = 17; const g = new THREE.TorusGeometry(1, 0.5, 14, n), p = g.attributes.position, v = new THREE.Vector3(); for (let j = 0; j <= 14; j++) for (let i = 0; i <= n; i++) { const a = i / n * 2 * PI, q = j / 14 * 2 * PI, r = big * (0.0098 + 0.0030 * sin(a * folds + 0.8 * sin(q)) + 0.0013 * sin(a * (folds * 2 - 5) + q)); v.copy(at(a, d + sin(q) * r * 1.12, 0.0062 * big + cos(q) * r)); p.setXYZ(j * (n + 1) + i, v.x, v.y, v.z); } g.computeVertexNormals(); tray.add(g, c); };
const TIES = {
  ties(tray, at, c) { [[0.010, c], [0.0005, mix(c, '#ffffff', 0.55)], [-0.009, '#2a2830']].forEach(([d, q], i) => hoop(tray, at, (a) => d + 0.0022 * sin(a + i * 2), 0.0030, q, false, 0.0022)); },
  scrunchie(tray, at, c) { scrunch(tray, at, 0, c); },
  pair(tray, at, c) { scrunch(tray, at, 0.009, c, 0.94); hoop(tray, at, (a) => -0.012 + 0.002 * sin(a), 0.0029, mix(c, '#ffffff', 0.55), false, 0.0022); hoop(tray, at, (a) => -0.021 + 0.0022 * sin(a + 2), 0.0029, '#2a2830', false, 0.0022); },
  cords(tray, at, c) { [[0.009, c], [-0.009, mix(c, '#ffffff', 0.5)]].forEach(([d, q]) => { const n = 190, turns = 24; tray.rope(Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI; return at(a, d + 0.0056 * sin(a * turns), 0.0064 + 0.0052 * cos(a * turns)); }), 0.0021, q, false, { closed: true, sides: 6 }); }); },
  bow(tray, at, c) { scrunch(tray, at, 0, c); bow(tray, at(0.75, 0, 0.016), at(0.75, 0, 0.02).sub(at(0.75, 0, 0)).normalize(), at(0.75, -0.01, 0).sub(at(0.75, 0, 0)).normalize(), 0.028, mix(c, '#ffffff', 0.18)); },
};
/** The wreath, open over her forehead. `big`: over a hat. */
export function wreath(kind, color, shiny, big = 1) {
  const tray = new Tray(), slim = kind === 'olive', n = slim ? 11 : 10, C = new THREE.Vector3(0, 1.80, 0.002), at = (a, s, up = 0, out = 0) => new THREE.Vector3(C.x + s * sin(a) * (0.1375 * big + out), C.y + 0.020 * cos(a) + up, C.z + cos(a) * (0.1530 * big + out)), dark = mix(color, '#1c2a14', shiny ? 0 : 0.28), pale = mix(color, '#fff6d8', shiny ? 0.18 : 0.14);
  for (const s of [1, -1]) {
    tray.rope(Array.from({ length: 16 }, (_, i) => at(PI - (i / 15) * (PI - 0.30), s)), 0.0030, shiny ? color : '#7a5a34', shiny);
    for (let i = 0; i < n; i++) for (const k of [1, -1]) {
      const a = PI - 0.06 - ((i + (k > 0 ? 0 : 0.45)) / n) * (PI - 0.36), here = at(a, s, 0, 0.001), go = at(a - 0.05, s).sub(at(a, s)).normalize(), out = here.clone().sub(C).setY(0).normalize(), to = go.multiplyScalar(0.80).add(_v.set(0, k * 0.62, 0)).addScaledVector(out, 0.26);
      tray.add(laid(slim ? leaf(0.046, 0.0070) : leaf(0.050, 0.0135), here, to, out.clone().add(_v.set(0, k * 0.25, 0))), (i + (k > 0)) % 3 ? color : (i % 2 ? dark : pale), shiny);
      if (k < 0 && i % (slim ? 2 : 3) === 1) tray.ball(at(a - 0.05, s, -0.010 * k, 0.009), slim ? [0.0062, 0.0080, 0.0062] : 0.0052, shiny ? pale : slim ? '#4a4a2c' : '#8c2f3a', shiny);
    }
    if (kind === 'blossom') for (const a of [0.42, 0.95, 1.55, 2.2]) { const c = at(a, s, 0.002, 0.011), out = c.clone().sub(C).setY(0).normalize(); for (let i = 0; i < 5; i++) { const q = i * 1.2566 + a, to = new THREE.Vector3().crossVectors(out, _v.set(0, 1, 0)).multiplyScalar(cos(q)).add(_v.set(0, sin(q), 0)).addScaledVector(out, 0.25); tray.add(laid(leaf(0.0175, 0.0072), c, to, out), i % 2 ? '#fdf6f2' : '#f7dfe4'); } tray.ball(c.clone().addScaledVector(out, 0.004), 0.0046, '#f2c14a'); }
  }
  return tray;
}
const _v = new THREE.Vector3();

/** Where her arm is, and how thick with what she has on: the points of `meshes` about x metres out. */
export function armAt(meshes, x, s) {
  for (const w of [0.012, 0.024, 0.045]) {
    let n = 0, y0 = 9, y1 = -9, z0 = 9, z1 = -9; const mid = 1.424 - max(0, x - 0.10) * 0.105;
    for (const m of meshes) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i) * s; if (abs(X - x) > w) continue; const y = p.getY(i), z = p.getZ(i); if (hypot(y - mid, z) > 0.12) continue; n++; y0 = min(y0, y); y1 = max(y1, y); z0 = min(z0, z); z1 = max(z1, z); } }
    if (n > 11 && y1 - y0 > 0.03 && z1 - z0 > 0.03) return { x, y: (y0 + y1) / 2, z: (z0 + z1) / 2, ry: (y1 - y0) / 2, rz: (z1 - z0) / 2 };
  }
  return null;
}
const sides = (which) => (which === 'both' ? [1, -1] : [which === 'left' ? 1 : -1]);
/** What of these one model of hers has on. `body`: { skeleton, bind, meshes } to go by for her arms, or null where they are not to be had; `hat`: something is on her head already. */
export class Trinkets {
  constructor(look, head, body, soft, hat) {
    this.parts = []; this.materials = { metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.30, metalness: 0.38, side: THREE.DoubleSide }), cloth: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }) };
    for (const [k, m] of Object.entries(this.materials)) { m.name = `TRINKET_${k}`; m.onBeforeCompile = soft; brush(m, k === 'metal' ? 'board' : 'cloth'); }
    if (look.wreath !== 'none') this.hang(wreath(look.wreath, dyeOf('wreathdye', look), METAL.has(look.wreathdye), hat ? 1.10 : 1), 'head', head.skeleton, head.bindMatrix); if (!body) return;
    const go = (how, x, which, dye, bone) => { for (const s of sides(which)) { const ring = armAt(body.meshes, x, s); if (!ring) continue; if (ring.ry > 0.056) { ring.ry += 0.009; ring.rz += 0.009; } /* clear of the folds of a thick sleeve */ const tray = new Tray(); how(tray, round(ring, s), dyeOf(dye, look), METAL.has(look[dye])); this.hang(tray, `${bone}${s > 0 ? 'L' : 'R'}`, body.skeleton, body.bind); } };
    if (look.armband !== 'none') go(BANDS[look.armband], 0.300, look.armside, 'armdye', 'upper_arm');
    if (look.hairtie !== 'none') { const arm = look.tieon === 'arm'; go(TIES[look.hairtie], arm ? 0.385 : 0.680, look.tieside, 'tiedye', arm ? 'upper_arm' : 'forearm'); }
  }
  hang(tray, bone, { bones, boneInverses }, bind) {
    const n = bones.findIndex((b) => b.name.replace('.', '') === bone); if (n < 0) return; const g = new THREE.Group(); g.name = 'TRINKET'; _m.copy(boneInverses[n]).multiply(bind).decompose(g.position, g.quaternion, g.scale); bones[n].add(g); this.parts.push(g);
    for (const [k, list] of Object.entries(tray.lists)) { if (!list.length) continue; const m = new THREE.Mesh(mergeGeometries(list), this.materials[k]); m.name = 'TRINKET'; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); outline(m); }
  }
  remove() { for (const g of this.parts) { for (const m of [...g.children]) if (m.name === 'TRINKET') { erase(m); m.geometry.dispose(); } g.removeFromParent(); } for (const m of Object.values(this.materials)) m.dispose(); this.parts = []; }
}
