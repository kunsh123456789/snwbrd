import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const MOST = 90, GONE = 6.5, FEW = 8;  // of them on a hill, s until one that has taken off is out of sight, in a flock
const SEES = 130;                      // m from which they are drawn
const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _m = new THREE.Matrix4(), _e = new THREE.Euler(0, 0, 0, 'YXZ');
const pseudo = (seed) => () => { seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x6d2b79f5 | 0; return ((seed ^ (seed >>> 13)) >>> 0) / 4294967296; };

/** An alpine chough: black all over, with a yellow bill and red legs. Looks along +z, its feet at 0. `aWing`: how far out on a wing. */
function bird() {
  const paint = (g, c, wing = null) => {
    g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.computeVertexNormals(); const n = g.attributes.position.count, col = new Float32Array(n * 3), w = new Float32Array(n);
    for (let i = 0; i < n; i++) { col.set(c, i * 3); if (wing) w[i] = g.attributes.position.getX(i); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aWing', new THREE.BufferAttribute(w, 1)); return g;
  };
  const black = [0.016, 0.017, 0.026], sheen = [0.026, 0.028, 0.044], bill = [0.85, 0.5, 0.05], leg = [0.6, 0.07, 0.04];
  const tri = (pts) => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)), parts = [
    paint(new THREE.IcosahedronGeometry(0.085, 1).scale(0.82, 0.86, 1.75).rotateX(-0.28).translate(0, 0.155, 0), black),
    paint(new THREE.IcosahedronGeometry(0.052, 1).translate(0, 0.232, 0.135), black),
    paint(new THREE.ConeGeometry(0.014, 0.062, 5).rotateX(Math.PI / 2 + 0.15).translate(0, 0.226, 0.206), bill),
    paint(tri([[-0.03, 0.13, -0.1], [0.03, 0.13, -0.1], [-0.052, 0.10, -0.29], [0.03, 0.13, -0.1], [0.052, 0.10, -0.29], [-0.052, 0.10, -0.29]]), sheen),
    ...[-1, 1].map((x) => paint(new THREE.CylinderGeometry(0.006, 0.006, 0.09, 4).translate(0.028 * x, 0.045, 0.01), leg)),
  ];
  for (const x of [-1, 1]) { // three pieces from the shoulder to the fingers
    const row = [[0.05, 0.10, -0.09], [0.20, 0.12, -0.11], [0.35, 0.05, -0.13], [0.47, -0.06, -0.12]], pts = [];
    for (let i = 0; i < 3; i++) { const [a, f, b] = row[i], [c, g, d] = row[i + 1], y = 0.185; pts.push([a * x, y, f], [a * x, y, b], [c * x, y, g], [c * x, y, g], [a * x, y, b], [c * x, y, d]); }
    const w = paint(tri(pts), sheen, true), up = w.attributes.normal; for (let i = 0; i < up.count; i++) up.setXYZ(i, 0, 1, 0); parts.push(w);
  }
  return mergeGeometries(parts);
}

/** Choughs that sit about on the hill, on the fence and in the firs, and are off when she comes. The next time down they are back. */
export class Birds {
  /** `ground.point(x, s, out)`: the snow there. */
  constructor(scene, { slope, terrain, ground }) {
    Object.assign(this, { slope, terrain, ground }); this.flocks = []; this.time = { value: 0 };
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 0.5 }), depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
    const beat = (sh) => { sh.vertexShader = 'attribute float aWing; attribute vec2 aFly;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { float out_ = abs(aWing), open = aFly.x, up_ = sin(aFly.y) * 0.95 + 0.12, tip = sin(aFly.y - 0.9) * 0.5; // the fingers come after the arm
        float bend = up_ + tip * smoothstep(0.18, 0.47, out_); vec2 arm = vec2(cos(bend), sin(bend)) * out_;
        if (out_ > 0.0) { transformed.x = mix(sign(aWing) * (0.055 + 0.03 * out_), sign(aWing) * arm.x, open); transformed.y = mix(0.205 - 0.12 * out_, 0.185 + arm.y, open); transformed.z = mix(position.z * 0.55 - 0.35 * out_ + 0.03, position.z, open); } }`); };
    mat.onBeforeCompile = beat; depth.onBeforeCompile = beat; const g = bird(); this.fly = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 2), 2).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aFly', this.fly);
    const m = this.mesh = new THREE.InstancedMesh(g, mat, MOST); m.customDepthMaterial = depth; m.castShadow = true; m.frustumCulled = false; m.count = 0; m.visible = false; scene.add(m);
  }

  /** `forest`: the firs there. `none`: a hill they stay away from. */
  rebuild(seed = 1, forest = null, none = false) {
    const { terrain: T, ground } = this, r = pseudo(seed * 7919 + 13), rails = T.rails(3); this.flocks = []; if (none) return;
    const flat = (x, s) => { const h = T.height(x, s); return [[1.5, 0], [-1.5, 0], [0, 2], [0, -2]].every(([a, b]) => Math.abs(T.height(x + a, s + b) - h) < 0.3); }, free = (x, s, room) => T.things.every((t) => Math.hypot(t.x - x, t.s - s) > (t.r ?? 0.5) + room);
    let turn = Math.floor(r() * 3);
    for (let s = 52 + 20 * r(); s < T.length - 60 && this.flocks.length < Math.floor(MOST / FEW); s += 46 + 30 * r()) {
      const kind = ['snow', 'fence', 'fir'][turn++ % 3], birds = [], sit = (p, wild = 0) => birds.push({ home: p.clone(), at: p.clone(), v: new THREE.Vector3(), yaw: r() * 6.283, size: 1.3 + 0.35 * r(), t: -1, wait: 0, beat: r() * 6, hop: r() * 9, wild });
      if (kind === 'fence' && rails.length) { const side = rails[r() < 0.5 ? 0 : 1], i = Math.max(1, side.findIndex(([, at]) => at > s)); for (let n = 0; n < FEW - 1; n++) { const a = ground.point(...side[i - 1], new THREE.Vector3()), b = ground.point(...side[Math.min(i + 1, side.length - 1)], _p); sit(a.lerp(b, (n + 0.2 + 0.5 * r()) / (FEW - 1)).add(_s.set(0, 1.09, 0))); } }
      else if (kind === 'fir' && forest) { const o = forest.parent.position, z = ground.point(T.centre(s), s, _p).z; for (const t of forest.at.filter((f) => Math.abs(f.z + o.z - z) < 16 && Math.abs(f.x + o.x - T.centre(s)) < T.half(s) + 12).slice(0, 5)) sit(new THREE.Vector3(t.x + o.x, t.y + o.y + 4.86 * t.s, t.z + o.z)); }
      if (!birds.length) for (let n = 0, tries = 0, x0 = T.centre(s) + (r() - 0.5) * T.half(s); n < FEW && tries < 40; tries++) { const x = x0 + 5.5 * (r() - 0.5), at = s + 6 * (r() - 0.5); if (flat(x, at) && free(x, at, 0.9) && Math.abs(x - T.centre(at)) < T.half(at) - 1) { sit(ground.point(x, at, _p).setY(_p.y + 0.06)); n++; } }
      if (birds.length) this.flocks.push({ birds, at: birds.reduce((a, b) => a.add(b.home), new THREE.Vector3()).divideScalar(birds.length), up: false });
    }
  }
  /** Every one back where it sat. */
  reset() { for (const f of this.flocks) { f.up = false; for (const b of f.birds) { b.t = -1; b.at.copy(b.home); } } }

  /** They are off. `v`: what comes at them. */
  flush(f, p, v) {
    f.up = true; const fast = Math.hypot(v.x, v.z), nx = fast > 0.5 ? v.x / fast : 0, nz = fast > 0.5 ? v.z / fast : 1;
    for (const b of f.birds) {
      const dx = b.home.x - p.x, dz = b.home.z - p.z, off = dx * nz - dz * nx, side = off || Math.random() - 0.5, away = Math.sign(side) * (2.5 + 4.5 * Math.random());
      b.t = 0; b.wait = 0.02 * Math.hypot(dx, dz) * Math.random() + 0.16 * Math.random(); const on = 0.62 * Math.min(fast, 26) * (0.8 + 0.4 * Math.random()) + 2;
      b.want = new THREE.Vector3(nz * away + nx * on, 3.4 + 2.6 * Math.random(), -nx * away + nz * on); b.v.set(0, 1.5, 0); b.turn = (Math.random() - 0.5) * 0.9;
    }
  }
  /** `p`, `v`: her. `bang`: m round her within which everything has heard her land. Returns the flocks that have just taken off. */
  update(dt, p, v, eye, bang = 0) {
    this.time.value += dt; const fast = Math.hypot(v.x, v.z), off = [], { mesh, fly } = this; let n = 0;
    for (const f of this.flocks) {
      const far = f.at.distanceTo(p); if (!f.up && (far < bang || (far < 7 + 0.75 * fast && fast > 1.2))) { this.flush(f, p, v); off.push(f); }
      if (f.at.distanceTo(eye) > SEES && !f.birds.some((b) => b.t >= 0 && b.t < GONE)) continue;
      for (const b of f.birds) {
        if (b.t > GONE) continue; let open = 0, tip = 0, roll = 0, size = b.size;
        if (b.t >= 0 && (b.wait -= dt) <= 0) {
          b.t += dt; const { want: w } = b, a = b.turn * dt, c = Math.cos(a), s = Math.sin(a); [w.x, w.z] = [w.x * c - w.z * s, w.z * c + w.x * s]; b.v.lerp(w, 1 - Math.exp(-2.6 * dt)); b.at.addScaledVector(b.v, dt);
          open = Math.min(1, b.t * 7); b.beat += dt * (b.t < 1.4 ? 34 : 21 + 5 * Math.sin(b.t * 2 + b.hop)); b.yaw = Math.atan2(b.v.x, b.v.z); tip = -0.45 * Math.min(1, b.v.y / 7); roll = -b.turn * 0.7; size *= Math.min(1, (GONE - b.t) * 1.2);
        } else if (b.t < 0) { const k = (this.time.value * 0.9 + b.hop) % 7; tip = k < 1.6 ? 0.75 * Math.max(0, Math.sin(k * 11)) : 0; if (k > 5.2 && k < 5.2 + dt) b.yaw += (Math.random() - 0.5) * 2; } // pecks about, and turns
        _e.set(tip, b.yaw, roll); mesh.setMatrixAt(n, _m.compose(b.at, _q.setFromEuler(_e), _s.setScalar(Math.max(0.001, size)))); fly.setXY(n++, open, b.beat);
      }
    }
    mesh.count = n; mesh.visible = n > 0; if (n) { mesh.instanceMatrix.needsUpdate = true; fly.needsUpdate = true; }
    return off;
  }
}
