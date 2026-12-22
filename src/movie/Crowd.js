import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { brush, outline } from '../wardrobe/painted.js';
import { calm } from '../resort/calm.js';

const { lerp, clamp } = THREE.MathUtils;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const JACKETS = ['#d9693a', '#1f6a6d', '#e9b43a', '#3d6fb5', '#b8405a', '#5b8f4e', '#7a5aa6', '#e8dfce', '#c9502f', '#2f8f9a'], PANTS = ['#2b2f38', '#4a4038', '#38465a', '#5c5348', '#23384a'], HATS = ['#e8dfce', '#b8405a', '#23262c', '#e9b43a', '#1f6a6d', '#3d6fb5'], SKIN = ['#f0c6a4', '#d9a07a', '#a8714c', '#7a4c33', '#f5d3b8'], HAIR = ['#2a1c16', '#5a3420', '#a8723a', '#1b1b20', '#8a4a2a'];
const HIP = 0.92, THIGH = 0.43, SHIN = 0.45, SHOULDER = V(0.225, 0.47, 0), UPPER = 0.29, FORE = 0.29; // m, for someone 1.75 m tall; shoulders measured from the hips

const lathe = (points, sides = 9, squash = 1) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), sides).scale(1, 1, squash);
const flat = (...list) => mergeGeometries(list.map((g) => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); return n; }));
/** A down jacket's sleeve or body: rings that bulge between their seams. */
const puff = (from, to, r0, r1, rings, bulge = 1.13) => { const p = [[0.001, from]]; for (let i = 0; i <= rings * 2; i++) { const k = i / (rings * 2); p.push([lerp(r0, r1, k) * (i % 2 ? bulge : 1), lerp(from, to, k)]); } p.push([0.001, to]); return p; };

/** Every part is modelled where its joint is the origin; arms and legs hang down -y. `tint` is which of a person's colours it takes. */
const PARTS = {
  body: { tint: 'jacket', geo: () => flat(lathe([[0.001, -0.08], [0.215, -0.08], [0.235, -0.02], [0.205, 0.05], [0.228, 0.12], [0.205, 0.19], [0.24, 0.26], [0.222, 0.32], [0.252, 0.39], [0.235, 0.45], [0.19, 0.53], [0.11, 0.57], [0.001, 0.57]], 10, 0.74), lathe([[0.095, 0.53], [0.128, 0.56], [0.122, 0.64], [0.09, 0.645]], 9)) },
  seat: { tint: 'pants', geo: () => lathe([[0.001, -0.16], [0.13, -0.15], [0.19, -0.06], [0.2, 0.02], [0.001, 0.02]], 9, 0.78) },
  upper: { tint: 'jacket', two: true, geo: () => lathe(puff(-UPPER - 0.03, 0.05, 0.062, 0.088, 3), 7) },
  fore: { tint: 'jacket', two: true, geo: () => lathe(puff(-FORE + 0.03, 0.04, 0.048, 0.066, 3), 7) },
  hand: { tint: 'glove', two: true, geo: () => flat(new THREE.IcosahedronGeometry(0.062, 1).scale(0.8, 1.25, 1.0).translate(0, -FORE - 0.05, 0), new THREE.IcosahedronGeometry(0.026, 0).scale(1, 1.6, 1).translate(0, -FORE - 0.02, 0.06)) },
  thigh: { tint: 'pants', two: true, geo: () => lathe([[0.001, -THIGH - 0.04], [0.082, -THIGH - 0.03], [0.09, -0.2], [0.108, 0], [0.06, 0.06], [0.001, 0.06]], 8) },
  shin: { tint: 'pants', two: true, geo: () => lathe([[0.001, -SHIN + 0.08], [0.108, -SHIN + 0.08], [0.09, -0.2], [0.08, 0.02], [0.001, 0.03]], 8) },
  boot: { tint: 'boot', two: true, geo: () => flat(new THREE.BoxGeometry(0.13, 0.17, 0.17).translate(0, -SHIN + 0.09, -0.01), new THREE.BoxGeometry(0.135, 0.09, 0.29).translate(0, -SHIN + 0.02, 0.05)) },
  head: { tint: 'skin', geo: () => flat(new THREE.IcosahedronGeometry(0.118, 2).scale(0.92, 1.1, 0.98).translate(0, 0.14, 0), new THREE.CylinderGeometry(0.05, 0.055, 0.12, 8).translate(0, 0.02, -0.01), new THREE.ConeGeometry(0.018, 0.04, 4).rotateX(1.9).translate(0, 0.125, 0.122)) },
  hair: { tint: 'hair', geo: () => flat(new THREE.SphereGeometry(0.126, 10, 7, Math.PI * 0.92, Math.PI * 1.16, 0.3, 1.75).scale(0.98, 1.1, 1).translate(0, 0.142, -0.004)) },
  hat: { tint: 'hat', geo: () => flat(lathe([[0.122, 0.175], [0.136, 0.185], [0.136, 0.232], [0.122, 0.238], [0.116, 0.262], [0.09, 0.305], [0.045, 0.33], [0.001, 0.334]], 11), new THREE.IcosahedronGeometry(0.042, 1).translate(0, 0.355, 0)) },
  band: { tint: 'glove', geo: () => flat(new THREE.TorusGeometry(0.134, 0.014, 4, 14).rotateX(Math.PI / 2).translate(0, 0.222, 0)) },
  lens: { tint: 'lens', geo: () => new THREE.CylinderGeometry(0.15, 0.146, 0.066, 9, 1, true, -0.72, 1.44).translate(0, 0.224, 0) },
};
/** 32 by 32 squares, like Lily's own face. */
function face(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d'), px = (col, ...r) => { g.fillStyle = col; for (const [x, y, w, h] of r) g.fillRect(x, y, w, h); }, wide = kind === 'gasp';
  for (const x of [7, 20]) {
    if (kind === 'cheer') px('#2a1c18', [x, 13, 5, 1], [x - 1, 14, 1, 1], [x + 5, 14, 1, 1]);
    else { px('#fff', [x, wide ? 10 : 12, 5, wide ? 7 : 4]); px('#33241e', [x, wide ? 9 : 11, 5, 1], [x + 1 + !wide, wide ? 12 : 12, 2 + !wide, wide ? 3 : 4]); px('#fff', [x + 2, wide ? 12 : 12, 1, 1]); }
    px('#4a2f24', [x, wide ? 5 : 8, 5, 1]);
    px('rgba(230,110,90,.4)', [x - (x < 16 ? 2 : -3), 18, 4, 2]);
  }
  if (kind === 'cheer') { px('#5a1f1c', [11, 21, 10, 1], [12, 22, 8, 3], [13, 25, 6, 1]); px('#fff', [12, 21, 8, 1]); px('#d9695a', [14, 24, 4, 2]); }
  else if (wide) { px('#5a1f1c', [14, 22, 4, 6], [13, 23, 6, 4]); } else px('#7a3a30', [12, 23, 8, 1]);
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t;
}

const DOWN = V(0, -1, 0), _d = V(), _k = V(), _p = V(), _q = new THREE.Quaternion(), _one = V(1, 1, 1), _x = V(), _y = V(), _z = V(), _r = new THREE.Matrix4();
/** The matrix of a limb piece from `a` toward `b`, its front (+z) as near `front` as it goes. */
function bone(out, a, b, front) { _y.subVectors(a, b).normalize(); _x.crossVectors(_y, front).normalize(); _z.crossVectors(_x, _y); return out.makeBasis(_x, _y, _z).setPosition(a); }
/** Where the elbow or knee goes between a and b, bending toward `pole`. Moves b if it is out of reach. */
function bend(a, b, l1, l2, pole) {
  _d.subVectors(b, a); let far = _d.length(); const most = (l1 + l2) * 0.995;
  if (far > most) { b.copy(a).addScaledVector(_d, most / far); _d.subVectors(b, a); far = most; }
  _d.divideScalar(far || 1);
  const along = clamp((l1 * l1 - l2 * l2 + far * far) / (2 * far), -l1, l1), off = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  _k.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize();
  return new THREE.Vector3().copy(a).addScaledVector(_d, along).addScaledVector(_k, off);
}

/** People watching: one mesh for each part of the body, however many there are. Set `mood` and they do the rest; one of them can be told exactly what to do. */
export class Crowd {
  constructor(scene, places) {
    let seed = 5; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647, any = (l) => l[Math.floor(rand() * l.length)];
    this.group = new THREE.Group(); this.group.visible = false; scene.add(this.group);
    this.people = places.map(({ x, y, z, turn, ...own }) => ({ at: V(x, y, z), turn, size: 0.93 + 0.13 * rand(), beat: 7.5 + 3 * rand(), phase: rand() * 6.3, act: any(['clap', 'clap', 'clap', 'arms', 'fist']), late: rand() * 0.7, fear: rand(), mix: 0, own: null,
      color: { jacket: any(JACKETS), pants: any(PANTS), hat: any(HATS), skin: any(SKIN), hair: any(HAIR), glove: any(['#23262c', '#3a2f2a', '#e8dfce']), boot: '#2a2624', lens: any(['#f09a3e', '#3fa7c4', '#c8547a']) }, ...own }));
    this.meshes = {};
    const mat = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.85, vertexColors: false }), bare = mat.clone();
    for (const [name, { geo, tint, two }] of Object.entries(PARTS)) {
      const m = this.meshes[name] = new THREE.InstancedMesh(geo(), name === 'lens' ? new THREE.MeshStandardMaterial({ roughness: 0.2, metalness: 0.3, side: THREE.DoubleSide }) : name === 'head' ? bare : mat, places.length * (two ? 2 : 1));
      this.people.forEach((p, i) => { const c = new THREE.Color(p.color[tint]); for (let k = 0; k < (two ? 2 : 1); k++) m.setColorAt(i * (two ? 2 : 1) + k, c); });
      m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.two = two; this.group.add(m);
    }
    this.faces = { cheer: face('cheer'), gasp: face('gasp'), calm: face('calm') };
    const skin = () => new THREE.SphereGeometry(0.1215, 12, 10, Math.PI / 2 - 0.86, 1.72, 0.98, 1.36).scale(0.92, 1.1, 0.98).translate(0, 0.14, 0.0015);
    this.masks = ['cheer', 'gasp', 'calm'].map((n) => { const m = new THREE.InstancedMesh(skin(), new THREE.MeshStandardMaterial({ map: this.faces[n], transparent: true, roughness: 0.9, depthWrite: false }), places.length); m.frustumCulled = false; m.userData.kind = n; this.group.add(m); return m; });
    // evening light, taken down as on the houses
    for (const m of [mat, bare, ...this.masks.map((k) => k.material)]) m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directDiffuse *= vec3(0.50, 0.56, 0.66);'); };
    brush(mat, 'crowd'); brush(bare, 'skin'); for (const n in this.meshes) if (n !== 'lens') outline(this.meshes[n]);
    this.mood = 'cheer'; this.since = 0; this.time = 0;
    this.lookAt = V(0, 60, 0);
    this.update(0);
  }
  show(on) { this.group.visible = on; }
  feel(mood) { if (this.mood !== mood) { this.mood = mood; this.since = 0; } }

  /** What someone's hands, body and head do, measured from the hips; +z is ahead of them and +x their left. */
  pose(p, t) {
    const s = Math.sin(t * p.beat + p.phase), out = { y: 0, lean: 0, roll: 0, turn: 0, look: 0, tip: 0, L: V(0.27, -0.06, 0.05), R: V(-0.27, -0.06, 0.05), face: 'calm' };
    if (this.mood === 'cheer' || this.since < p.late) {
      out.face = 'cheer'; out.roll = 0.05 * Math.sin(t * p.beat * 0.25 + p.phase); out.tip = 0.06 * s;
      if (p.act === 'clap') { const gap = 0.035 + 0.13 * (0.5 + 0.5 * s) ** 1.4, up = 0.36 + 0.05 * Math.sin(t * 1.3 + p.phase); out.L = V(gap, up, 0.36); out.R = V(-gap, up + 0.03, 0.36); out.y = 0.012 * Math.abs(s); }
      else if (p.act === 'arms') { const hop = Math.max(0, Math.sin(t * p.beat * 0.7 + p.phase)); out.y = 0.16 * hop; out.L = V(0.33, 0.93 + 0.06 * s, 0.05); out.R = V(-0.33, 0.93 - 0.06 * s, 0.05); out.lean = -0.08; }
      else { const up = 0.5 + 0.5 * Math.sin(t * p.beat * 0.8 + p.phase); out.R = V(-0.26, 0.45 + 0.5 * up, 0.22 - 0.12 * up); out.L = V(0.30, 0.0, 0.12); out.y = 0.03 * up; out.lean = -0.05 * up; }
      return out;
    }
    out.face = 'gasp'; out.up = 1;                       // everyone is looking at the same thing
    if (this.mood === 'stare') { if (p.fear > 0.6) { out.R = V(-0.03, 0.62, 0.16); } else if (p.fear > 0.4) { out.point = 1; } out.lean = -0.07; }
    else { // cover: ducked, arms over their heads
      const k = Math.min(1, this.since * 7) * (1 - 0.45 * clamp((this.since - 1.1) / 1, 0, 1)), shake = 0.01 * Math.sin(t * 31 + p.phase);
      out.y = -0.24 * k + shake; out.lean = 0.42 * k; out.up = 1 - 0.5 * k; out.L.lerp(V(0.13, 0.74, 0.14), k); out.R.lerp(V(-0.13, 0.74, 0.14), k);
    }
    return out;
  }

  update(dt) {
    this.time += dt; this.since += dt;
    const root = new THREE.Matrix4(), chest = new THREE.Matrix4(), neck = new THREE.Matrix4(), m = new THREE.Matrix4(), e = new THREE.Euler(), M = this.meshes, F = V(0, 0, 1), none = new THREE.Matrix4().makeScale(0, 0, 0);
    this.people.forEach((p, i) => {
      const o = p.own ? p.own(this.time, p, this) : this.pose(p, this.time);
      p.now ??= o; const k = 1 - Math.exp(-(o.quick ?? 13) * dt); // eased from whatever they were doing
      const n = p.now; for (const a of ['y', 'lean', 'roll', 'turn', 'look', 'tip']) n[a] = lerp(n[a] ?? 0, o[a] ?? 0, k); n.up = lerp(n.up ?? 0, o.up ?? 0, k); n.point = lerp(n.point ?? 0, o.point ?? 0, k); n.L.lerp(o.L, k); n.R.lerp(o.R, k); n.face = o.face; n.feet = o.feet;
      root.compose(p.at, _q.setFromEuler(e.set(0, p.turn, 0)), _p.setScalar(p.size));
      const put = (name, side, matrix) => M[name].setMatrixAt(M[name].userData.two ? i * 2 + side : i, m.multiplyMatrices(root, matrix));
      const y = HIP + Math.max(n.y, -0.5);
      chest.makeRotationFromEuler(e.set(n.lean, n.turn, n.roll)).setPosition(0, y, -0.35 * n.lean * 0.4);
      put('body', 0, chest);
      put('seat', 0, _r.makeRotationFromEuler(e.set(n.lean * 0.3, 0, 0)).setPosition(0, y, -0.35 * n.lean * 0.4));
      // the head turns to what they are looking at, whichever way they stand
      _p.copy(this.lookAt).applyMatrix4(m.copy(root).invert()).sub(V(0, 1.6, 0));
      const yaw = clamp(Math.atan2(_p.x, _p.z), -1.25, 1.25), pitch = -Math.atan2(_p.y, Math.hypot(_p.x, _p.z));
      neck.makeRotationFromEuler(e.set(lerp(n.tip, clamp(pitch, -0.75, 0.4), n.up), lerp(n.look, yaw, n.up), 0, 'YXZ')).setPosition(V(0, 0.585, 0.01).applyMatrix4(chest));
      for (const a of ['head', 'hair', 'hat', 'band', 'lens']) put(a, 0, neck);
      for (const mask of this.masks) mask.setMatrixAt(i, mask.userData.kind === n.face ? m.multiplyMatrices(root, neck) : none);
      for (const side of [0, 1]) {
        const s = side ? -1 : 1, a = V(SHOULDER.x * s, SHOULDER.y, 0).applyMatrix4(chest), b = (side ? n.R : n.L).clone().applyMatrix4(chest);
        if (n.point > 0.01 && side) b.lerp(_p.normalize().multiplyScalar(0.56).add(a), n.point);
        const pole = V(0.55 * s, -0.7, -0.6), el = bend(a, b, UPPER, FORE, pole);
        put('upper', side, bone(_r, a, el, F)); bone(_r, el, b, V(-s * 0.4, 0, 1)); put('fore', side, _r); put('hand', side, _r);
        const h = V(0.095 * s, y - 0.05, -0.05 * n.lean), f = n.feet?.[side] ?? V(0.11 * s, Math.max(0, n.y - 0.02), 0.02 * s), ankle = f.clone().add(V(0, SHIN * 0.02, 0)), knee = bend(h, ankle, THIGH, SHIN, V(0.12 * s, 0, 1));
        put('thigh', side, bone(_r, h, knee, F)); bone(_r, knee, ankle, F); put('shin', side, _r); put('boot', side, _r);
      }
    });
    for (const a of [...Object.values(M), ...this.masks]) a.instanceMatrix.needsUpdate = true;
  }
}
