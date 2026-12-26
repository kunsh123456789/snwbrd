import * as THREE from 'three';
import { N, TIP, TROUGH, lengths, profile, stage } from './wave.js';

/** Where the sun of the summer world stands: low behind the wave, so that it shines through the lip. */
export const SUNWARD = new THREE.Vector3(-0.52, 0.42, 0.74).normalize();
export const FLOW = 7;                                                  // m/s the water runs up the face
const WAKE = 14;
export const SKY = `
  const vec3 SUNWARD = vec3(${SUNWARD.toArray().map((v) => v.toFixed(4)).join(',')});
  vec3 heaven(vec3 d) {
    float up = max(d.y, 0.0); vec3 c = mix(vec3(0.86, 0.92, 0.88), vec3(0.30, 0.66, 0.90), smoothstep(0.0, 0.22, up)); c = mix(c, vec3(0.10, 0.36, 0.78), smoothstep(0.15, 0.85, up));
    float s = max(dot(d, SUNWARD), 0.0); return c + vec3(1.0, 0.72, 0.38) * (0.34 * pow(s, 6.0) + 0.5 * pow(s, 60.0));
  }
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p) { return 0.5 * noise(p) + 0.3 * noise(p * 2.1 + 7.3) + 0.2 * noise(p * 4.3 + 1.7); }`;

const material = () => new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  uniforms: { uTime: { value: 0 }, uWake: { value: Array.from({ length: WAKE }, () => new THREE.Vector4(0, 0, 0, 0)) }, uHer: { value: new THREE.Vector4() }, uFine: { value: 1 } },
  vertexShader: `attribute vec4 how; varying vec4 vHow; varying vec3 vAt, vN; varying vec2 vOn;
    void main() { vHow = how; vAt = position + modelMatrix[3].xyz; vN = normal; vOn = vec2(vAt.z, how.x); gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); }`,
  // how: how far up the face, white water, how thin the water is, how much of a lip
  fragmentShader: `varying vec4 vHow; varying vec3 vAt, vN; varying vec2 vOn; uniform float uTime, uFine; uniform vec4 uWake[${WAKE}], uHer; ${SKY}
    void main() {
      vec2 f = vec2(vOn.x, vOn.y - uTime * ${FLOW.toFixed(1)}); vec3 to = cameraPosition - vAt; float far = length(to); vec3 v = to / far; float near = exp(-far * 0.012);
      vec3 n = normalize(vN), along = vec3(0.0, 0.0, 1.0), up = normalize(cross(along, n));
      vec2 e = vec2(0.12, 0.0), p = f * vec2(0.55, 0.42), p2 = f * vec2(1.9, 1.3) + uTime * 0.6; float a = fbm(p), b = noise(p2);
      vec2 g = vec2(fbm(p + e.xy) - a, fbm(p + e.yx) - a) * 1.7 + vec2(noise(p2 + e.xy) - b, noise(p2 + e.yx) - b) * 0.9; vec3 m = normalize(n - (along * g.x - up * g.y) * mix(0.16, 1.0, near));
      float face = max(dot(m, v), 0.0), fres = 0.03 + 0.80 * pow(1.0 - face, 5.0), thin = vHow.z, back = max(dot(-v, SUNWARD), 0.0), lit = 0.5 + 0.5 * dot(m, SUNWARD);
      vec3 deep = mix(vec3(0.004, 0.15, 0.22), vec3(0.01, 0.30, 0.36), lit), water = mix(deep, vec3(0.06, 0.62, 0.56), clamp(thin * 0.72 + 0.10 * a, 0.0, 1.0));
      water += vec3(0.16, 0.62, 0.40) * thin * thin * (0.25 + 1.0 * back * back);                       // the sun comes through where it is thin
      vec3 mirror = heaven(normalize(reflect(-v, m) * vec3(1.0, 0.9, 1.0) + vec3(0.0, 0.08, 0.0))); vec3 c = mix(water, mirror, fres * mix(1.0, 0.45, thin));
      float glint = pow(max(dot(m, normalize(v + SUNWARD)), 0.0), 260.0); c += vec3(1.0, 0.86, 0.6) * glint * 2.4 * near;
      // --- foam: threads drawn up the face, the crest, the white water, and what the board leaves
      float thread = noise(vec2(f.x * 2.6 + 1.4 * noise(f * 0.5), f.y * 0.32)) * 0.7 + 0.3 * noise(f * vec2(7.0, 1.1)), web = abs(noise(f * vec2(0.9, 0.55) + 3.0 * a) - 0.5) * 2.0;
      float foam = smoothstep(0.80, 0.98, thread) * smoothstep(0.2, 0.9, thin + vHow.w) * 0.55 + smoothstep(0.10, 0.0, web) * 0.16 * near;
      foam += smoothstep(0.35, 0.95, vHow.w * (0.75 + 0.6 * fbm(f * vec2(2.4, 1.2)))); float churn = fbm(vec2(f.x * 1.5, f.y * 1.1) + 1.6 * vec2(noise(f * 0.7 + uTime * 0.7), a)); foam += smoothstep(0.62, 0.30, churn / max(vHow.y, 0.001) * 0.62) * step(0.001, vHow.y);
      if (abs(vAt.z - uHer.x) < 16.0) { float left = 0.0; for (int i = 0; i < ${WAKE - 1}; i++) { vec4 A = uWake[i], B = uWake[i + 1]; if (A.w <= 0.0 || B.w <= 0.0) continue; vec2 ab = B.xy - A.xy, ap = f - A.xy; float k = clamp(dot(ap, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0), w = mix(A.z, B.z, k); left = max(left, smoothstep(w, 0.0, length(ap - ab * k)) * mix(A.w, B.w, k)); }
        foam += smoothstep(0.0, 0.45, left * 1.25 - 0.75 * fbm(f * vec2(5.0, 4.0)) * step(0.001, left)) * 0.85; }                       // it breaks up into bubbles
      foam = clamp(foam, 0.0, 1.0); float lump = fbm(f * vec2(3.1, 2.3) + 2.0 * a) * 0.6 + churn * 0.4; vec3 white = mix(vec3(0.34, 0.60, 0.70), vec3(1.04, 1.01, 0.96), clamp(lit * 0.35 + smoothstep(0.28, 0.62, lump) * 0.75, 0.0, 1.0)); c = mix(c, white, foam * 0.94);
      vec2 s = vec2(vAt.z - uHer.x, vOn.y - uHer.y); c *= 1.0 - uHer.z * 0.45 * exp(-dot(s * vec2(1.0, 2.2), s * vec2(1.0, 2.2)));       // her shade
      c = mix(c, heaven(vec3(-v.x, 0.02, -v.z)), 1.0 - exp(-pow(far * 0.0042, 1.6))); gl_FragColor = vec4(c, 1.0);
    }`,
});

/** Lines across the wave, close together where it changes and where she is; m from the break. */
const LINES = (() => { const out = []; for (let q = -420; q < 620;) { out.push(q); const d = Math.abs(q - 3); q += d < 17 ? 0.55 : d < 45 ? 1.3 : d < 110 ? 4 : 28; } return out; })();

/** The water: the wave, built anew every picture around where it breaks, and the flat sea before and behind it. */
export class Sea {
  constructor(scene) {
    this.material = material(); const n = LINES.length, g = this.geometry = new THREE.BufferGeometry(), index = []; this.pos = new Float32Array(n * N * 3); this.nor = new Float32Array(n * N * 3); this.how = new Float32Array(n * N * 4);
    for (let j = 1; j < n; j++) for (let i = 1; i < N; i++) { const a = (j - 1) * N + i - 1, b = a + 1, c = j * N + i - 1, d = c + 1; index.push(a, b, c, c, b, d); }
    g.setIndex(index); for (const [k, v, s] of [['position', this.pos, 3], ['normal', this.nor, 3], ['how', this.how, 4]]) g.setAttribute(k, new THREE.BufferAttribute(v, s).setUsage(THREE.DynamicDrawUsage));
    this.wave = new THREE.Mesh(g, this.material); this.wave.frustumCulled = false; scene.add(this.wave);
    this.flats = [[30, 900], [-900, -30]].map(([a, b]) => { const p = new THREE.PlaneGeometry(b - a, 2400, 24, 40).rotateX(-Math.PI / 2).translate((a + b) / 2, 0, 0), h = new Float32Array(p.attributes.position.count * 4); for (let i = 0; i < p.attributes.position.count; i++) h[i * 4] = 3.6 - p.attributes.position.getX(i); p.setAttribute('how', new THREE.BufferAttribute(h, 4)); const m = new THREE.Mesh(p, this.material); m.frustumCulled = false; scene.add(m); return m; });
    this.wake = []; this.p = new Float32Array(N * 2); this.l = new Float32Array(N); this.t = 0;
  }
  /** Where the board has just been, on the water: `much` 0 to 1. */
  mark(u, w, much, wide) { const last = this.wake[0], f = w - this.t * FLOW; if (last && Math.hypot(last.x - u, last.y - f) < 0.9) { Object.assign(last.now, { x: u, y: f, much, wide }); return; } const m = { x: u, y: f, much, wide, age: 0 }; m.now = { ...m }; this.wake.unshift(m); if (this.wake.length > WAKE - 1) this.wake.pop(); }
  lift() { this.wake.unshift({ x: 0, y: 1e5, much: 0, wide: 0.1, age: 0, now: null }); if (this.wake.length > WAKE - 1) this.wake.pop(); }

  update(dt, broke, her, fine) {
    this.t += dt; const { pos, nor, how, p, l } = this, t = this.t, s = {}, u0 = this.material.uniforms; u0.uTime.value = t; u0.uFine.value = +fine;
    for (let j = 0; j < LINES.length; j++) {
      const q = LINES[j], u = broke + q; profile(q, u, p); lengths(p, l); stage(q, s); const big = s.wall * (1 - s.foam), rough = s.foam * (q > -120 ? 1 : 0.4);
      for (let i = 0; i < N; i++) {
        const k = j * N + i, x = i / (N - 1); let a = p[i * 2], y = p[i * 2 + 1]; const body = i > TROUGH - 5 && i < N - 5 ? 1 : 0;
        if (rough && body) { const b = Math.sin(u * 1.7 + t * 5 + i * 0.7) * Math.sin(u * 0.63 - t * 3.1 + i * 0.41) + 0.5 * Math.sin(u * 3.1 - i * 1.3 + t * 7); y += b * 0.17 * rough; a += b * 0.18 * rough; }
        if (s.tube > 0.02 && i > TIP - 8 && i < TIP + 4) a += 0.14 * Math.sin(u * 2.3 + t * 4) * s.tube * (1 - s.foam);   // the edge of the lip is ragged
        pos[k * 3] = a; pos[k * 3 + 1] = y; pos[k * 3 + 2] = u; how[k * 4] = l[i];
        how[k * 4 + 1] = s.foam * (i > TROUGH - 9 ? (i < N - 4 ? 1 : 0) : 0) * (q > -60 ? 1 : Math.max(0.35, 1 + (q + 60) / 90)); const high = Math.min(1, Math.max(0, (i - TROUGH - 7) / 16)), over = Math.max(0, 1 - Math.abs(i - TIP + 4) / 13);
        how[k * 4 + 2] = big * Math.min(1, high * high * 0.8 + 0.5 * over) * (i > TIP + 9 ? Math.max(0, 1 - (i - TIP - 9) / 6) : 1); how[k * 4 + 3] = big * Math.max(0, 1 - Math.abs(i - TIP) / 5) * (0.42 + 0.58 * s.tube) + 0.75 * s.tube * (1 - s.foam) * Math.max(0, 1 - Math.abs(x - 0.02 - (TROUGH - 4) / (N - 1)) * 14);
      }
    }
    for (let j = 0; j < LINES.length; j++) for (let i = 0; i < N; i++) { // facing out of the water
      const k = (j * N + i) * 3, a = i ? k - 3 : k, b = i < N - 1 ? k + 3 : k, c = j ? k - N * 3 : k, d = j < LINES.length - 1 ? k + N * 3 : k;
      const ax = pos[b] - pos[a], ay = pos[b + 1] - pos[a + 1], az = pos[b + 2] - pos[a + 2], bx = pos[d] - pos[c], by = pos[d + 1] - pos[c + 1], bz = pos[d + 2] - pos[c + 2];
      const x = by * az - bz * ay, y = bz * ax - bx * az, z = bx * ay - by * ax, m = Math.hypot(x, y, z) || 1; nor[k] = -x / m; nor[k + 1] = -y / m; nor[k + 2] = -z / m;
    }
    for (const k of ['position', 'normal', 'how']) this.geometry.attributes[k].needsUpdate = true; for (const f of this.flats) f.position.z = Math.round(broke / 60) * 60;
    const w = u0.uWake.value; for (const m of this.wake) { m.age += dt; if (m.now && m === this.wake[0]) Object.assign(m, { x2: m.now.x }); }
    w.forEach((v, i) => { const m = i === 0 ? (this.wake[0]?.now ?? this.wake[0]) : this.wake[i - 1]; if (!m) { v.set(0, 0, 0.1, 0); return; } const age = this.wake[Math.max(0, i - 1)].age; v.set(m.x, m.y, m.wide * (0.5 + 0.7 * Math.min(age, 2)), m.much * Math.max(0, 1 - age / 1.1)); });
    u0.uHer.value.set(her.u, her.w, her.shade, 0);
  }
}
