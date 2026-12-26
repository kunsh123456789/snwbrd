import * as THREE from 'three';

const { abs, cos, pow, sin, sign } = Math, LONG = 1.96, WIDE = 0.27, THICK = 0.032;
const outline = (t) => WIDE * pow(Math.max(0, 1 - pow(abs(t), t > 0 ? 2.3 : 3.4)), t > 0 ? 0.78 : 0.6);     // t -1 the tail, 1 the nose
const rocker = (t) => (t > 0 ? 0.13 * pow(t, 3.2) : 0.05 * pow(-t, 3));

/** Her surfboard, painted like a sunset, with three fins. Nose along +z, the deck where the top of the snowboard was. */
export function surfboard() {
  const g = new THREE.Group(), C = 48, R = 20, pos = [], col = [], idx = [], c = new THREE.Color(), cream = new THREE.Color('#fff3dc'), bands = ['#ff6b4a', '#ff9f43', '#ffd25e', '#2bb3b1'].map((s) => new THREE.Color(s));
  for (let j = 0; j <= C; j++) { const t = -cos((j / C) * Math.PI), w = outline(t), y = rocker(t); for (let i = 0; i <= R; i++) { const a = (i / R) * Math.PI * 2, x = cos(a), top = sin(a); pos.push(sign(x) * pow(abs(x), 0.55) * w, y + top * THICK * (1 - 0.55 * pow(abs(t), 4)) * (0.35 + 0.65 * Math.min(1, w / 0.1)), t * LONG / 2); const d = t * 0.9 + 0.5 * abs(sign(x) * pow(abs(x), 0.55) * w) * 3, k = Math.floor((d - 0.42) / 0.1); c.copy(k >= 0 && k < 4 ? bands[k] : t < -0.7 ? bands[3] : cream); if (top < -0.15) c.copy(t > 0.3 ? bands[0] : cream); col.push(c.r, c.g, c.b); } }
  for (let j = 0; j < C; j++) for (let i = 0; i < R; i++) { const a = j * (R + 1) + i, b = a + R + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; g.add(m);
  const line = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.004, LONG * 0.9), new THREE.MeshStandardMaterial({ color: '#c98d54' })); line.position.y = THICK + 0.001; g.add(line);
  const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(-0.04, -0.09, -0.12, -0.13); s.quadraticCurveTo(-0.13, -0.05, -0.12, 0); const fin = new THREE.ShapeGeometry(s, 6).rotateY(-Math.PI / 2), dark = new THREE.MeshStandardMaterial({ color: '#1f6f78', side: THREE.DoubleSide, roughness: 0.4 });
  for (const [x, z] of [[0, -0.76], [0.14, -0.6], [-0.14, -0.6]]) { const f = new THREE.Mesh(fin, dark); f.position.set(x, -0.012, z); g.add(f); }
  return g;
}
