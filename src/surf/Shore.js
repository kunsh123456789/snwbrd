import * as THREE from 'three';
import { SKY, SUNWARD } from './Sea.js';

const seeded = (k) => () => (k = (k * 16807) % 2147483647) / 2147483647, SPAN = 720, FAR = 210; // m the beach goes on for before it starts again, and how far off it is
const std = (color, more = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true, ...more });
const leaning = (g, k) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + k * y * y); } g.computeVertexNormals(); return g; };

/** What is round the water: the sky, a beach with palms that goes past, and one island far out ahead. */
export class Shore {
  constructor(scene) {
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTime: { value: 0 } },
      vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 vD; uniform float uTime; ${SKY}
        void main() { vec3 d = normalize(vD), c = heaven(d); float s = dot(d, SUNWARD); c += vec3(5.0, 4.0, 2.4) * smoothstep(0.99935, 0.9996, s);
          vec2 p = d.xz / (abs(d.y) + 0.16) * 1.5 + vec2(uTime * 0.004, 0.0); float puff = fbm(p) * 0.75 + 0.25 * noise(p * 7.0), high = smoothstep(0.03, 0.14, d.y), k = smoothstep(0.56, 0.68, puff) * high, under = smoothstep(0.56, 0.78, fbm(p + SUNWARD.xz * 0.12));
          c = mix(c, mix(vec3(1.08, 1.02, 0.94), vec3(0.66, 0.76, 0.86), under) + 0.25 * pow(max(s, 0.0), 8.0), k * 0.92); gl_FragColor = vec4(c, 1.0); }` })); this.sky.frustumCulled = false; this.sky.renderOrder = -1;
    const rnd = seeded(11), g = this.group = new THREE.Group(), sand = std('#f0d9a8'), green = std('#3f9a55'), wood = std('#a9804f', { roughness: 1 });
    for (const at of [-SPAN, 0, SPAN]) { // the same stretch three times over
      const b = new THREE.PlaneGeometry(120, SPAN, 10, 90).rotateX(-Math.PI / 2), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 60, z = p.getZ(i), w = (z / SPAN) * Math.PI * 2; p.setY(i, -0.6 + 0.055 * x + (x > 40 ? 6 * (1 + Math.sin(w * 3) * 0.5 + 0.4 * Math.sin(w * 7)) * Math.min(1, (x - 40) / 40) : 0)); p.setX(i, x + 9 * Math.sin(w * 2) + 4 * Math.sin(w * 5)); } b.computeVertexNormals(); const m = new THREE.Mesh(b, sand); m.position.set(FAR, 0, at); g.add(m);
    }
    const trunk = leaning(new THREE.CylinderGeometry(0.16, 0.3, 8, 6, 5).translate(0, 4, 0), 0.028), leaf = new THREE.PlaneGeometry(0.95, 4.2, 2, 4).rotateX(-Math.PI / 2).translate(0, 0, 2.1); { const p = leaf.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), x = p.getX(i); p.setX(i, x * Math.sin(Math.PI * Math.min(0.96, 0.12 + z / 4.6))); p.setY(i, 0.5 * z - 0.2 * z * z - Math.abs(x) * 0.5); } leaf.computeVertexNormals(); }
    const spots = []; for (let i = 0; i < 74; i++) spots.push([FAR + 26 + 46 * rnd(), (rnd() - 0.5) * SPAN, 0.8 + 0.7 * rnd(), rnd() * 6.3]); const all = [-SPAN, 0, SPAN].flatMap((at) => spots.map(([x, z, s, r]) => [x, z + at, s, r])), o = new THREE.Object3D(), LEAVES = 8;
    const T = new THREE.InstancedMesh(trunk, wood, all.length), L = new THREE.InstancedMesh(leaf, std('#4fae4c', { side: THREE.DoubleSide }), all.length * LEAVES), B = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), green, all.length);
    all.forEach(([x, z, s, r], i) => { o.position.set(x, 1.4, z); o.rotation.set(0, r, 0); o.scale.setScalar(s); o.updateMatrix(); T.setMatrixAt(i, o.matrix); const top = new THREE.Vector3(0.028 * 64, 8, 0).applyMatrix4(o.matrix); for (let k = 0; k < LEAVES; k++) { o.position.copy(top); o.rotation.set(0, r + (k / LEAVES) * 6.283 + (i % 3) * 0.2, 0); o.scale.setScalar(s * (0.9 + 0.2 * ((k * 7) % 3) / 2)); o.updateMatrix(); L.setMatrixAt(i * LEAVES + k, o.matrix); } o.position.set(x + 9, 2.4, z + 6); o.scale.set(4 * s, 2.4 * s, 5 * s); o.updateMatrix(); B.setMatrixAt(i, o.matrix); });
    for (const m of [T, L, B]) { m.frustumCulled = false; g.add(m); }
    const shades = ['#ef5a4c', '#f7c948', '#33a7c9', '#f38fb0']; const cone = new THREE.ConeGeometry(1.7, 0.8, 8), pole = new THREE.CylinderGeometry(0.05, 0.05, 2.2, 5); for (let i = 0; i < 9; i++) { const x = FAR + 14 + 8 * rnd(), z = (rnd() - 0.5) * SPAN; for (const at of [-SPAN, 0, SPAN]) { const c = new THREE.Mesh(cone, std(shades[i % 4])), q = new THREE.Mesh(pole, wood); c.position.set(x, 2.9, z + at); q.position.set(x, 1.6, z + at); g.add(c, q); } }
    this.isle = new THREE.Group(); for (const [x, z, r, h] of [[0, 0, 120, 130], [95, 30, 80, 70], [-90, 20, 70, 48]]) { const c = new THREE.ConeGeometry(r, h, 11, 4), p = c.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < h / 2 - 1) { const k = 1 + 0.16 * Math.sin(i * 12.9 + p.getY(i)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } c.computeVertexNormals(); const m = new THREE.Mesh(c, std('#4c8f7d')); m.position.set(x, h / 2 - 8, z); this.isle.add(m); }
    scene.add(this.sky, g, this.isle);
  }
  update(dt, eye, u) { this.sky.material.uniforms.uTime.value += dt; this.sky.position.copy(eye); this.group.position.z = Math.round(u / SPAN) * SPAN; this.isle.position.set(eye.x + 330, 0, eye.z + 1250); }
}
