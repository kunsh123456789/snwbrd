import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const GOLD = [1.0, 0.42, 0.03], DARK = [0.34, 0.15, 0.03], MOST = 160;
const paint = (geo, c) => { const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };

/** A coin with a snout on both sides. */
function coinGeometry() {
  const parts = [paint(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 28).rotateX(Math.PI / 2), GOLD), paint(new THREE.TorusGeometry(0.35, 0.045, 8, 28), [1, 0.55, 0.1])];
  for (const z of [1, -1]) {
    parts.push(paint(new THREE.CylinderGeometry(0.17, 0.19, 0.07, 20).rotateX(Math.PI / 2).scale(1, 0.78, 1).translate(0, 0, 0.07 * z), [1, 0.5, 0.33]));
    for (const x of [-0.06, 0.06]) parts.push(paint(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 10).rotateX(Math.PI / 2).scale(1, 1.6, 1).translate(x, 0, 0.108 * z), DARK));
  }
  return mergeGeometries(parts);
}
/** The golden pig, with the wings it needs up there. She looks along +Z. */
function pigGeometry() {
  const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1, c = GOLD) => paint(new THREE.SphereGeometry(r, 18, 12).scale(sx, sy, sz).translate(x, y, z), c), parts = [ball(0.42, 0, 0, 0, 0.9, 0.86, 1.15), ball(0.29, 0, 0.14, 0.5)];
  parts.push(paint(new THREE.CylinderGeometry(0.12, 0.13, 0.12, 16).rotateX(Math.PI / 2).translate(0, 0.1, 0.8), [1, 0.5, 0.33]));
  for (const x of [-1, 1]) {
    parts.push(ball(0.022, 0.045 * x, 0.11, 0.86, 1, 1.5, 0.6, DARK), ball(0.035, 0.12 * x, 0.23, 0.74, 1, 1.3, 0.6, DARK));
    parts.push(paint(new THREE.ConeGeometry(0.1, 0.2, 4).rotateZ(-0.35 * x).translate(0.17 * x, 0.42, 0.47), GOLD));
    for (const z of [-0.24, 0.24]) parts.push(paint(new THREE.CylinderGeometry(0.08, 0.07, 0.26, 10).translate(0.2 * x, -0.4, z), GOLD));
  }
  parts.push(paint(new THREE.TorusGeometry(0.07, 0.022, 6, 14, 5).translate(0, 0.12, -0.52), GOLD));
  return mergeGeometries(parts);
}
function wingGeometry() { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.35, 0.5, 0.95, 0.42); s.quadraticCurveTo(0.85, 0.24, 0.72, 0.2); s.quadraticCurveTo(0.66, 0.08, 0.5, 0.06); s.quadraticCurveTo(0.42, -0.08, 0.26, -0.06); s.quadraticCurveTo(0.12, -0.12, 0, 0); return new THREE.ShapeGeometry(s, 8); }

/** Draws what `sim/Park.js` laid out: rails, logs, piggy coins and the golden pig. */
export class ParkView {
  constructor(scene, park) {
    Object.assign(this, { park, t: 0, seen: -1 });
    this.group = new THREE.Group(); scene.add(this.group);
    this.steel = new THREE.MeshStandardMaterial({ color: 0xb7bfca, roughness: 0.32, metalness: 0.35 }); this.paint = new THREE.MeshStandardMaterial({ color: 0xc23f2f, roughness: 0.6 });
    this.bark = new THREE.MeshStandardMaterial({ color: 0x553a28, roughness: 1 }); this.cut = new THREE.MeshStandardMaterial({ color: 0xd9ad75, roughness: 0.9 }); this.snow = new THREE.MeshStandardMaterial({ color: 0xf2f5f9, roughness: 1 });
    const gold = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.2, emissive: 0xffffff, emissiveIntensity: 0.45 });
    gold.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= vColor.rgb;'); }; // it glows in its own colours
    this.coins = new THREE.InstancedMesh(coinGeometry(), gold, MOST); this.coins.castShadow = true; this.coins.frustumCulled = false; scene.add(this.coins);
    this.pig = new THREE.Group(); const body = new THREE.Mesh(pigGeometry(), gold); body.castShadow = true; this.pig.add(body);
    const feather = new THREE.MeshStandardMaterial({ color: 0xfff3df, emissive: 0xffd9a0, emissiveIntensity: 0.5, side: THREE.DoubleSide, roughness: 0.8 });
    this.wings = [1, -1].map((x) => { const w = new THREE.Mesh(wingGeometry(), feather); w.position.set(0.3 * x, 0.25, -0.05); w.scale.x = x; this.pig.add(w); return w; });
    this.pig.scale.setScalar(1.35); scene.add(this.pig);
    this.lines = []; this.rebuild();
  }

  /** `color`: of the marked run. */
  rebuild(color = '#c23f2f') {
    for (const m of this.lines) { m.geometry.dispose(); m.removeFromParent(); } this.lines = []; this.paint.color.set(color);
    const n = this.park.slope.normal, add = (geos, mat) => { if (!geos.length) return; const m = new THREE.Mesh(mergeGeometries(geos.map((g) => (g.index ? g.toNonIndexed() : g))), mat); m.castShadow = m.receiveShadow = true; this.group.add(m); this.lines.push(m); };
    const steel = [], paint = [], bark = [], cut = [], snow = [];
    for (const l of this.park.lines) {
      if (l.kind === 'fence') continue;
      const drop = l.kind === 'log' ? 0.24 : 0.05, pts = l.pts.map((p) => p.clone().addScaledVector(n, -drop)), curve = new THREE.CatmullRomCurve3(pts);
      if (l.kind === 'log') {
        bark.push(new THREE.TubeGeometry(curve, pts.length * 2, 0.24, 10)); const end = curve.getPointAt(1), way = curve.getTangentAt(1);
        const disc = new THREE.CircleGeometry(0.24, 14).lookAt(way); cut.push(disc.translate(end.x, end.y, end.z));
        for (let i = 2; i < pts.length - 1; i += 3) snow.push(new THREE.SphereGeometry(0.5, 10, 6).scale(1, 0.34, 1.2).translate(pts[i].x + 0.3 * (i % 2 ? 1 : -1), l.pts[i].y - 0.5, pts[i].z)); // the drifts it lies in
      } else {
        steel.push(new THREE.TubeGeometry(curve, pts.length * 2, 0.055, 8));
        for (const side of [-1, 1]) paint.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => p.clone().add(new THREE.Vector3(0.13 * side, -0.06, 0)))), pts.length * 2, 0.035, 6));
        for (let i = 2; i < pts.length; i += 2) { const p = pts[i]; paint.push(new THREE.BoxGeometry(0.34, 0.06, 0.1).translate(p.x, p.y - 0.07, p.z), new THREE.BoxGeometry(0.09, 0.8, 0.09).translate(p.x, p.y - 0.45, p.z)); }
      }
    }
    add(steel, this.steel); add(paint, this.paint); add(bark, this.bark); add(cut, this.cut); add(snow, this.snow); this.update(0, new THREE.Vector3());
  }

  update(dt, eye) {
    this.t += dt; const o = this.o ??= new THREE.Object3D(); let n = 0; this.pig.visible = false;
    for (const c of this.park.coins) {
      if (c.got || c.p.z < eye.z - 14 || c.p.z > eye.z + 260) continue;
      if (c.big) { this.pig.visible = true; this.pig.position.copy(c.p); this.pig.position.y += 0.16 * Math.sin(this.t * 2.6); this.pig.rotation.y = Math.PI + 0.5 * Math.sin(this.t * 0.8); this.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (0.25 + 0.55 * Math.sin(this.t * 15)); }); continue; }
      o.position.copy(c.p); o.position.y += 0.06 * Math.sin(this.t * 3 + c.s); o.rotation.set(0, this.t * 3.2 + c.s * 0.35, 0); o.updateMatrix(); if (n < MOST) this.coins.setMatrixAt(n++, o.matrix);
    }
    this.coins.count = n; this.coins.instanceMatrix.needsUpdate = true;
  }
}
