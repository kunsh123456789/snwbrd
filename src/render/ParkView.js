import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { surface, metres } from './surfaces.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const GOLD = [1.0, 0.42, 0.03], DARK = [0.34, 0.15, 0.03];
const paint = (geo, c) => { const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };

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

/** Draws what `sim/Park.js` laid out: rails, logs and the golden pig. */
export class ParkView {
  constructor(scene, park) {
    Object.assign(this, { park, t: 0 });
    this.group = new THREE.Group(); scene.add(this.group);
    this.steel = surface('steel'); this.paint = surface('paint', { color: 0xc23f2f }); this.bolts = surface('bolt');
    this.bark = surface('bark'); this.cut = surface('rings'); this.snow = surface('snow'); this.green = new THREE.MeshStandardMaterial({ color: 0x3c5a3a, roughness: 0.95, flatShading: true });
    const gold = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.2, emissive: 0xffffff, emissiveIntensity: 0.45 });
    gold.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= vColor.rgb;'); }; // it glows in its own colours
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
    const steel = [], paint = [], bark = [], cut = [], snow = [], bolts = [], needles = [];
    for (const l of this.park.lines) {
      if (l.kind === 'fence') continue;
      if (l.kind === 'cable' || l.kind === 'roof') { const r = l.kind === 'cable' ? 0.045 : 0.075; steel.push(metres(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.pts.map((p) => p.clone().addScaledVector(n, -r))), l.pts.length * 3, r, 12), l.total, 0.35)); continue; }
      const drop = l.kind === 'log' ? 0.24 : 0.05, pts = l.pts.map((p) => p.clone().addScaledVector(n, -drop)), curve = new THREE.CatmullRomCurve3(pts);
      if (l.kind === 'log') {
        for (const at of l.branches ?? []) { // the ones still on it, to be hopped over: up out of the trunk, with twigs and what is left of the needles
          const u = Math.min(1, at / l.total), p = curve.getPointAt(u), way = curve.getTangentAt(u), across = new THREE.Vector3().crossVectors(n, way).normalize();
          for (const [lean, tall, r] of [[0.1, 0.95, 0.05], [0.75, 0.8, 0.036], [-0.7, 0.85, 0.036]]) {
            const up = n.clone().addScaledVector(across, lean).normalize(), tip = p.clone().addScaledVector(up, tall), mid = p.clone().lerp(tip, 0.55).addScaledVector(way, 0.05); bark.push(metres(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p, mid, tip), 8, r, 8), tall, 0.3));
            for (let j = 0; j < 5; j++) { const f = 0.45 + 0.13 * j, q = p.clone().lerp(tip, f), s = j % 2 ? 1 : -1, end = q.clone().addScaledVector(across, 0.24 * s).addScaledVector(n, 0.13); bark.push(metres(new THREE.TubeGeometry(new THREE.LineCurve3(q, end), 1, 0.012, 5), 0.3, 0.3)); needles.push(new THREE.ConeGeometry(0.1, 0.34, 6).rotateZ(-0.9 * s).translate(q.x + 0.14 * s, q.y + 0.07, q.z)); }
          }
          cut.push(new THREE.TorusGeometry(0.262, 0.035, 8, 22).lookAt(way).translate(p.x, p.y, p.z)); // seen from afar by the pale bark round its foot
        }
        bark.push(metres(new THREE.TubeGeometry(curve, pts.length * 3, 0.24, 18), l.total, 1.5)); const end = curve.getPointAt(1), way = curve.getTangentAt(1);
        const disc = new THREE.CircleGeometry(0.24, 22).lookAt(way); cut.push(disc.translate(end.x, end.y, end.z));
        for (let i = 3; i < pts.length - 1; i += 4) { // where branches were
          const s = i % 8 === 3 ? 1 : -1, stub = metres(new THREE.CylinderGeometry(0.035, 0.06, 0.16, 9, 1), 0.3, 0.16).translate(0, 0.27, 0).rotateZ(-s * 1.25), top = new THREE.CircleGeometry(0.035, 9).rotateX(-Math.PI / 2).translate(0, 0.351, 0).rotateZ(-s * 1.25);
          bark.push(stub.translate(pts[i].x, pts[i].y, pts[i].z)); cut.push(top.translate(pts[i].x, pts[i].y, pts[i].z));
        }
        for (let i = 2; i < pts.length - 1; i += 3) snow.push(new THREE.SphereGeometry(0.5, 18, 10).scale(1, 0.34, 1.2 + 0.25 * (i % 4)).translate(pts[i].x + 0.3 * (i % 2 ? 1 : -1), l.pts[i].y - 0.5, pts[i].z)); // the drifts it lies in
      } else {
        steel.push(metres(new THREE.TubeGeometry(curve, pts.length * 2, 0.055, 14), l.total, 0.35)); for (const p of [pts[0], pts.at(-1)]) steel.push(new THREE.SphereGeometry(0.055, 12, 8).translate(p.x, p.y, p.z));
        for (const side of [-1, 1]) paint.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => p.clone().add(new THREE.Vector3(0.13 * side, -0.06, 0)))), pts.length * 2, 0.035, 9));
        for (let i = 2; i < pts.length; i += 2) { const p = pts[i]; paint.push(new THREE.BoxGeometry(0.34, 0.06, 0.1).translate(p.x, p.y - 0.07, p.z), new RoundedBoxGeometry(0.09, 0.8, 0.09, 2, 0.012).translate(p.x, p.y - 0.45, p.z), new RoundedBoxGeometry(0.28, 0.025, 0.28, 1, 0.008).translate(p.x, p.y - 0.5, p.z)); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bolts.push(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 6).translate(p.x + 0.1 * x, p.y - 0.48, p.z + 0.1 * z)); for (const x of [-1, 1]) bolts.push(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 6).rotateX(Math.PI / 2).translate(p.x + 0.13 * x, p.y - 0.07, p.z - 0.055)); }
      }
    }
    add(steel, this.steel); add(paint, this.paint); add(bark, this.bark); add(cut, this.cut); add(snow, this.snow); add(bolts, this.bolts); add(needles, this.green); this.update(0, new THREE.Vector3());
  }

  update(dt, eye) {
    this.t += dt; const g = this.park.pig, pig = this.pig; pig.visible = !!g && !g.got && g.p.z > eye.z - 14 && g.p.z < eye.z + 260; if (!pig.visible) return;
    pig.position.copy(g.p); pig.position.y += 0.16 * Math.sin(this.t * 2.6); pig.rotation.y = Math.PI + 0.5 * Math.sin(this.t * 0.8); this.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (0.25 + 0.55 * Math.sin(this.t * 15)); });
  }
}
