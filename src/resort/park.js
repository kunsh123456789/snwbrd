import * as THREE from 'three';
import { Kit } from '../lab/Kit.js';
import { BOOSTS, PAD, along, bare, land, rise } from './land.js';

const DECK = '#8f6340', DARK = '#4c3527', BLACK = '#17191d', RED = '#a63d2f', SNOW = '#eef2f6';
const RIDE = -0.12;                                      // m: where the board runs, against the height the land is given in
const from = (r, u, v) => [r.x + v * Math.cos(r.rot) + u * Math.sin(r.rot), r.z - v * Math.sin(r.rot) + u * Math.cos(r.rot)];

/** A wooden kicker with a painted lip, bent to the curve in land.js. Returns it and what is solid about it: the sides and the back, under the deck. */
export function rampKit(r) {
  const k = new Kit(), n = Math.round(r.run / 0.5), top = (u) => bare(...from(r, u, 0)) + rise(r, u) + RIDE, w = r.w;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * r.run, b = ((i + 1) / n) * r.run, y0 = top(a), y1 = top(b), m = (a + b) / 2, len = Math.hypot(b - a, y1 - y0), lip = i >= n - 2;
    k.box([w, 0.1, len - 0.025], lip ? BLACK : DECK, { at: [0, (y0 + y1) / 2 - 0.035, m], rot: [-Math.atan2(y1 - y0, b - a), 0, 0], vary: lip ? 0.01 : 0.1 });
    const foot = bare(...from(r, m, 0)) - 0.4, tall = (y0 + y1) / 2 - 0.08 - foot;
    for (const s of [-1, 1]) k.box([0.09, tall, b - a], i % 2 ? RED : DARK, { at: [s * (w / 2 - 0.05), foot + tall / 2, m], vary: 0.04 }).box([0.16, 0.16, len], RED, { at: [s * w / 2, (y0 + y1) / 2 + 0.02, m], rot: [-Math.atan2(y1 - y0, b - a), 0, 0], vary: 0.02 });
  }
  const end = top(r.run), foot = bare(...from(r, r.run, 0)) - 0.4;
  k.box([w, end - foot - 0.06, 0.1], DARK, { at: [0, (end + foot) / 2 - 0.04, r.run - 0.05], vary: 0.05 });
  for (let i = 0; i < 5; i++) { const x = (i - 2) * (w / 5.4), t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute([-0.42, 0, 0, 0.42, 0, 0, 0, 0, 0.8], 3)); t.setIndex([0, 2, 1]); t.computeVertexNormals(); const u = r.run - 0.95; k.add(t.toNonIndexed(), '#f4f1ea', { at: [x, top(u) + 0.045, u], rot: [-Math.atan2(top(r.run) - top(u), 0.95), 0, 0] }); } // white shards on the black
  for (const s of [-1, 1]) k.box([0.3, 0.06, 0.8], SNOW, { at: [s * (w / 2 + 0.1), bare(...from(r, 0.5, 0)) + 0.02, 0.5] });
  const group = k.build(); group.position.set(r.x, 0, r.z); group.rotation.y = r.rot;
  const walls = [], solid = (u, v, hw, hd, h) => { const [x, z] = from(r, u, v); walls.push({ x, z, hw, hd, rot: r.rot, h, y: bare(x, z) }); };
  solid(r.run + 0.2, 0, r.w / 2, 0.08, r.high - 0.35);
  for (const s of [-1, 1]) solid(r.run * 0.82, s * (w / 2 + 0.05), 0.07, r.run * 0.17, r.high * 0.42);
  return { group, walls };
}

/** Is there a boost strip at x, z? Which one, or -1. */
export function stripAt(x, z) { return BOOSTS.findIndex((b) => { if (Math.abs(x - b.x) + Math.abs(z - b.z) > 6) return false; const [u, v] = along(b, x, z); return Math.abs(u) < PAD.hd && Math.abs(v) < PAD.hw; }); }

/** The boost strips: black, with bright shards running along them the way they throw you. All in one mesh, lying on the land. */
export class Strips {
  constructor(group) {
    const pos = [], uv = [], id = [], index = [], N = 12;
    BOOSTS.forEach((b, i) => {
      for (let j = 0; j <= N; j++) for (const s of [-1, 1]) { const u = (j / N * 2 - 1) * PAD.hd, [x, z] = from({ x: b.x, z: b.z, rot: b.rot }, u, s * PAD.hw); pos.push(x, land(x, z) + RIDE + 0.045, z); uv.push(s, u); id.push(i); }
      const at = i * (N + 1) * 2; for (let j = 0; j < N; j++) { const a = at + j * 2; index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('strip', new THREE.Float32BufferAttribute(id, 1)); geo.setIndex(index);
    this.uniforms = { uTime: { value: 0 }, uHit: { value: new THREE.Vector2(-1, 0) } };
    this.mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: this.uniforms, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: 'attribute float strip; varying vec2 vUv2; varying float vHit; uniform vec2 uHit; void main() { vUv2 = uv; vHit = abs(strip - uHit.x) < 0.5 ? uHit.y : 0.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vUv2; varying float vHit; uniform float uTime;
        void main() {
          float x = abs(vUv2.x), run = vUv2.y + x * 0.95 - uTime * 3.2, f = fract(run / 1.5), w = fwidth(run / 1.5) + 0.01;
          float mark = smoothstep(0.0, w, f) * (1.0 - smoothstep(0.42, 0.42 + w, f)) * (1.0 - smoothstep(0.80, 0.84, x));
          float edge = smoothstep(0.90, 0.92, x) * (1.0 - smoothstep(0.97, 0.99, x));
          float sweep = 0.55 + 0.45 * smoothstep(-3.0, 3.0, vUv2.y);
          vec3 glow = vec3(0.12, 1.55, 2.1) * (mark * sweep + 0.7 * edge) * (1.0 + 2.2 * vHit);
          gl_FragColor = vec4(vec3(0.012, 0.014, 0.02) + glow, 1.0);
        }`,
    }));
    this.mesh.frustumCulled = false; group.add(this.mesh);
  }
  hit(i) { this.uniforms.uHit.value.set(i, 1); }
  update(dt) { this.uniforms.uTime.value = (this.uniforms.uTime.value + dt) % 75; const h = this.uniforms.uHit.value; h.y = Math.max(0, h.y - dt * 1.6); }
}
