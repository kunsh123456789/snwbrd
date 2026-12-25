import * as THREE from 'three';
import { Hands, GRIPS, facing } from './Hands.js';

const { clamp, smoothstep } = THREE.MathUtils, _v = new THREE.Vector3(), _w = new THREE.Vector3(), _d = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
const LONG = 5.5, NEAR = 2.4, HIGH = 0.95, HIP = 0.98;   // m: the rope; no closer to her than that; his eyes over the snow; where the rope is tied to her
const DRAG = 0.55, WIDE = 0.42, LINKS = 14;              // 1/s his belly brakes; m to each side of him; pieces the rope is drawn with
const BAR = new THREE.Vector3(0, -0.285, -0.6);           // the handle, before his eyes

/**
 * The human tow rope: he is pulled down behind her on his stomach, and sees it with his own eyes. He is a weight on a string: he swings out where she turns,
 * flies where she jumps, bounces off trees, and goes through snowmen like a bowling ball.
 */
export class Tow {
  /** `on(what)`: 'tree' when he hits one, 'down' when he lands. */
  constructor(scene, on = () => {}) {
    this.on = on; this.held = false; this.mix = 0; this.p = new THREE.Vector3(); this.v = new THREE.Vector3(); this.t = 0; this.jolt = 9; this.air = 0; this.look = new THREE.Vector3(); this.hands = new Hands(); this.stuff = new THREE.Group(); scene.add(this.hands.group, this.stuff);
    const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.8 }), cord = new THREE.MeshStandardMaterial({ color: 0xd8432f, roughness: 0.9 });
    this.bar = new THREE.Mesh(new THREE.CylinderGeometry(0.0165, 0.0165, 0.46, 16).rotateZ(Math.PI / 2), wood); this.links = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.009, 0.009, 1, 7).rotateX(Math.PI / 2), cord, LINKS + 2); this.links.frustumCulled = false;
    for (const m of [this.bar, this.links]) { m.castShadow = true; this.stuff.add(m); } this.stuff.visible = false;
  }

  /** `her`: where she is, `v`: how fast. */
  grab(her, v) { this.held = true; this.p.copy(her).addScaledVector(_v.copy(v).setY(0).lengthSq() > 1 ? _v.normalize() : _v.set(0, 0, 1), -LONG * 0.9); this.p.y += HIGH; this.v.copy(v); this.look.copy(her).setY(her.y + 1.15); this.air = 0; this.jolt = 9; }
  let() { this.held = false; }
  /** The rope in another colour, or its own; one of them is made of gold, and shines. */
  dye(color = null) { const m = this.links.material; m.color.set(color ?? 0xd8432f); m.emissive.set(color ?? 0); m.emissiveIntensity = color ? 0.55 : 0; }

  /** `on`: { above(p) height over the snow, normal, things [{ x, z, r }] near, through(p, v, dt) what he keeps of his speed }. Gives the pull on her, 0 to 1. */
  step(dt, her, on) {
    if (!this.held) return 0; const { p, v } = this, n = on.normal; this.t += dt; this.jolt += dt;
    v.y -= 9.81 * dt; p.addScaledVector(v, dt);
    const low = HIGH - on.above(p);
    if (low > 0) { // on his belly
      const down = v.dot(n); p.addScaledVector(n, low); if (down < 0) v.addScaledVector(n, -down); if (this.air > 0.35) { this.jolt = 0; this.on('down'); } this.air = 0; v.multiplyScalar(Math.exp(-DRAG * dt));
    } else this.air += dt;
    for (const t of on.things) { const x = p.x - t.x, z = p.z - t.z, far = Math.hypot(x, z) || 0.01, room = t.r + WIDE; if (far >= room) continue; p.x += x / far * (room - far); p.z += z / far * (room - far); const into = (v.x * x + v.z * z) / far; if (into < 0) { v.x -= 1.5 * into * x / far; v.z -= 1.5 * into * z / far; } if (into < -2 && this.jolt > 0.3) { this.jolt = 0; this.on('tree'); } }
    _w.copy(p).setY(p.y - HIGH); const keep = on.through(_w, v, dt); if (keep < 1) { v.multiplyScalar(0.5 + 0.5 * keep); this.jolt = Math.min(this.jolt, 0.1); }
    _d.subVectors(p, _w.copy(her).addScaledVector(UP, HIP)); const far = _d.length() || 1; _d.divideScalar(far); let pull = 0;
    if (far > LONG) { p.addScaledVector(_d, LONG - far); const out = v.dot(_d); if (out > 0) { v.addScaledVector(_d, -out); } pull = 1; } // the rope is tight
    if (far < NEAR) { p.x += _d.x * (NEAR - far); p.z += _d.z * (NEAR - far); v.addScaledVector(_d, 4 * dt); }
    if (far > LONG * 3) this.grab(her, v);
    return pull;
  }

  /** The camera, wherever it is now, goes over to his eyes, or back. `calm`: nothing shakes. */
  see(dt, camera, her, calm, above) {
    this.mix = clamp(this.mix + (this.held ? dt / 0.55 : -dt / 0.4), 0, 1); const k = smoothstep(this.mix, 0, 1), show = this.held && k > 0.35; this.hands.group.visible = this.stuff.visible = show; if (!k) return false;
    const { p } = this, hit = calm ? 0 : Math.exp(-7 * this.jolt) * 0.09; if (!this.held) p.lerp(camera.position, 1 - Math.exp(-5 * dt));
    this.look.lerp(_v.copy(her).setY(her.y + 1.15), 1 - Math.exp(-9 * dt)); // her back and her head, never lower
    camera.position.lerp(_v.copy(p).addScaledVector(UP, calm ? 0 : 0.012 * Math.sin(this.t * 31) - hit), k); const clear = HIGH - 0.1 - above(camera.position); if (clear > 0) camera.position.y += clear;
    const roll = calm ? 0 : clamp(-0.03 * (this.v.x), -0.22, 0.22) * 0.5 + hit * Math.sin(this.t * 40);
    _m.lookAt(camera.position, this.look, UP); _q.setFromRotationMatrix(_m).multiply(new THREE.Quaternion().setFromAxisAngle(_w.set(0, 0, 1), roll)); camera.quaternion.slerp(_q, k); camera.updateMatrixWorld();
    if (show) this.draw(camera, her); return true;
  }
  draw(camera, her) {
    const g = this.hands.group, shiver = 0.004 * Math.sin(this.t * 43); g.position.copy(camera.position); g.quaternion.copy(camera.quaternion);
    for (const h of this.hands.both) { const s = h.side; h.put(_v.set(BAR.x + s * 0.13, BAR.y + 0.05 + shiver, BAR.z + 0.088), facing(-s * 0.05, -0.12), new THREE.Vector3(s * 0.25, BAR.y - 0.06, BAR.z + 0.6), false); h.pose(GRIPS.hold, 1); }
    this.bar.position.copy(BAR).setY(BAR.y + shiver).applyQuaternion(camera.quaternion).add(camera.position); this.bar.quaternion.copy(camera.quaternion);
    const end = (s) => new THREE.Vector3(BAR.x + s * 0.215, BAR.y + shiver, BAR.z).applyQuaternion(camera.quaternion).add(camera.position), to = _d.copy(her).addScaledVector(UP, HIP).clone(), l = end(-1), r = end(1), knot = l.clone().lerp(r, 0.5).lerp(to, 0.09), slack = Math.max(0, LONG - this.p.distanceTo(to)) * 0.25; let i = 0;
    const o = new THREE.Object3D(), piece = (a, b) => { o.position.copy(a).lerp(b, 0.5); o.lookAt(b); o.scale.set(1, 1, a.distanceTo(b) * 1.02); o.updateMatrix(); this.links.setMatrixAt(i++, o.matrix); };
    piece(l, knot); piece(r, knot); let was = knot; for (let q = 1; q <= LINKS; q++) { const u = q / LINKS, at = knot.clone().lerp(to, u); at.y -= slack * 4 * u * (1 - u) * 0.5; piece(was, at); was = at; } this.links.instanceMatrix.needsUpdate = true;
  }
}
