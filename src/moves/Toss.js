import * as THREE from 'three';
const G = 11, SPEED = 24, MOST = 10, EVERY = 0.32, SEES = 42, { hypot, max, min } = Math; const _m = new THREE.Matrix4();

/** Snowballs from the board, in the world's axes. They look for the nearest thing ahead worth hitting, and are thrown to where it will be. */
export class Toss {
  /** `targets()`: [{ x, y, z, vx, vz, r, kind, hit(ball) }], y their middle. `on(what, ball, target)`: 'throw', 'hit', 'splat'. */
  constructor(scene, targets, ground, on = () => {}) {
    Object.assign(this, { targets, ground, on }); this.balls = []; this.rest = 0;
    if (scene) { this.mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.11, 1), new THREE.MeshStandardMaterial({ color: '#f4f8fc', roughness: 0.92, flatShading: true }), MOST); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.count = 0; scene.add(this.mesh); }
  }
  clear() { this.balls.length = 0; this.draw(); }
  /** What she would throw at now, from `p`, going along `v`. */
  aim(p, v) {
    const flat = hypot(v.x, v.z) || 1, ax = v.x / flat, az = v.z / flat; let best = null, least = 1e9;
    for (const t of this.targets()) { const x = t.x - p.x, z = t.z - p.z, d = hypot(x, z); if (d > SEES || d < 1.2) continue; const on = (x * ax + z * az) / d; if (on < 0.35 && !(t.near && d < 9)) continue; const w = d + 22 * (1 - on) - (t.kind === 'rival' ? 9 : 0); if (w < least) { least = w; best = t; } }
    return best;
  }
  throw(p, v, up = false) {
    if (this.rest > 0) return false; this.rest = EVERY; const t = this.aim(p, v), from = { x: p.x, y: p.y + 1.35, z: p.z }, b = { ...from, up, t: 0, at: t };
    if (t) { const d = hypot(t.x - p.x, t.z - p.z), secs = max(0.16, d / (SPEED + 0.6 * hypot(v.x, v.z))), x = t.x + (t.vx ?? 0) * secs, z = t.z + (t.vz ?? 0) * secs, y = t.y + (t.vy ?? 0) * secs; Object.assign(b, { vx: (x - b.x) / secs, vz: (z - b.z) / secs, vy: (y - b.y) / secs + G * secs / 2 }); }
    else { const flat = hypot(v.x, v.z) || 1, k = (flat + SPEED * 0.8) / flat; Object.assign(b, { vx: v.x * k, vz: v.z * k, vy: 3 + v.y }); }
    if (this.balls.length >= MOST) this.balls.shift(); this.balls.push(b); this.on('throw', b, t); return true;
  }
  update(dt) {
    this.rest = max(0, this.rest - dt); if (!this.balls.length) { if (this.mesh?.count) this.draw(); return; } const all = this.targets(), n = Math.max(1, Math.ceil(dt * 90)), h = dt / n;
    for (const b of this.balls) for (let i = 0; i < n && !b.gone; i++) {
      b.t += h; b.vy -= G * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h;
      const t = b.t > 0.03 && all.find((q) => hypot(q.x - b.x, q.z - b.z) < q.r + 0.2 && Math.abs(q.y - b.y) < (q.high ?? q.r) + 0.25); if (t) { b.gone = true; t.hit?.(b); this.on('hit', b, t); } else if (b.t > 3) b.gone = true; else if (b.y < this.ground(b.x, b.z)) { b.gone = true; this.on('splat', b); }
    }
    this.balls = this.balls.filter((b) => !b.gone); this.draw();
  }
  draw() { if (!this.mesh) return; this.balls.forEach((b, i) => this.mesh.setMatrixAt(i, _m.makeTranslation(b.x, b.y, b.z))); this.mesh.count = min(MOST, this.balls.length); this.mesh.instanceMatrix.needsUpdate = true; }
}
