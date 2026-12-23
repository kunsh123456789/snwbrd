import * as THREE from 'three';

const MAX = 2600, rand = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const RED = [5, 0.55, 0.7], GOLD = [4.6, 2.3, 0.55], PINK = [4.4, 0.8, 2.6], BLUE = [0.7, 1.6, 5.2], GREEN = [0.6, 4, 1.4], WHITE = [3.6, 3.4, 3.8], VIOLET = [2.4, 0.8, 5];
const G = 5.5, SOUND = 340;   // m/s^2 the stars fall by, m/s
/** Where the stars of one go: unit ways, seen from the front (x, y) with z toward whoever looks on. */
const SHAPES = {
  ball: (n) => Array.from({ length: n }, () => { const y = rand(-1, 1), a = rand(0, 6.283), r = Math.sqrt(1 - y * y), k = rand(0.86, 1); return [Math.cos(a) * r * k, y * k, Math.sin(a) * r * k]; }),
  ring: (n) => { const tip = rand(-0.6, 0.6); return Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283; return [Math.cos(a), Math.sin(a) * Math.sin(tip), Math.sin(a) * Math.cos(tip)]; }); },
  heart: (n) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283; return [0.92 * Math.sin(a) ** 3, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17 + 0.1, 0]; }),
  flake: (n) => Array.from({ length: n }, (_, i) => { const arm = i % 6, k = Math.floor(i / 6) / Math.ceil(n / 6), a = (arm / 6) * 6.283 + Math.PI / 2, twig = k > 0.5 && i % 4 < 2 ? 0.3 * (i % 4 ? 1 : -1) : 0; return [Math.cos(a + twig) * (0.25 + 0.75 * k), Math.sin(a + twig) * (0.25 + 0.75 * k), 0]; }),
};

/** Fireworks over the village, for a run that beats the best she has done. `flash` is the light they throw on the snow just now. */
export class Fireworks {
  /** `play(sound)`: each heard as much later as it is far away. */
  constructor(scene, play = () => {}) {
    this.play = play; this.todo = []; this.rockets = []; this.flash = [0, 0, 0]; this.i = 0; this.alive = 0; this.calm = false;
    this.p = new Float32Array(MAX * 3); this.v = new Float32Array(MAX * 3); this.c = new Float32Array(MAX * 3); this.look = new Float32Array(MAX * 2); this.life = new Float32Array(MAX); this.span = new Float32Array(MAX).fill(1); this.how = new Float32Array(MAX * 3); // how: drag, fall, twinkles
    const g = this.geo = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', this.p, 3], ['tint', this.c, 3], ['look', this.look, 2], ['velocity', this.v, 3]]) g.setAttribute(n, new THREE.BufferAttribute(a, k).setUsage(THREE.DynamicDrawUsage));
    this.object = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uPx: { value: 800 }, uAspect: { value: 1 } },
      vertexShader: `uniform float uPx, uAspect; attribute vec3 tint, velocity; attribute vec2 look; varying vec3 vC; varying vec2 vDir; varying float vLong; // each with the streak it leaves behind it
        void main() {
          vec4 mv = viewMatrix * vec4(position, 1.0), at = projectionMatrix * mv, was = projectionMatrix * (viewMatrix * vec4(position - velocity * 0.19, 1.0)); float tall = 2.0 * uPx / projectionMatrix[1][1];
          vec2 streak = (at.xy / at.w - was.xy / max(was.w, 0.05)) * 0.5 * tall * vec2(uAspect, 1.0); float px = look.x * uPx / max(-mv.z, 1.0) * 3.0, thick = max(px, 3.5), len = min(length(streak), 110.0);
          vC = tint * look.y * min(1.0, px * px / (thick * thick) + 0.25); vDir = len > 0.5 ? normalize(vec2(streak.x, -streak.y)) : vec2(1.0, 0.0); vLong = len / (len + thick); gl_PointSize = look.y > 0.002 ? len + thick : 0.0; gl_Position = at;
        }`,
      fragmentShader: `varying vec3 vC; varying vec2 vDir; varying float vLong; void main() {
        vec2 c = gl_PointCoord * 2.0 - 1.0; float along = dot(c, vDir), on = clamp(along, -vLong, vLong), r = length(c - vDir * on) / max(1.0 - vLong, 0.02); if (r > 1.0) discard;
        float up = vLong > 0.05 ? 0.5 + 0.5 * on / vLong : 1.0, head = exp(-pow(length(c - vDir * vLong) / max(1.0 - vLong, 0.02), 2.0) * 7.0); // bright at its head, dying away behind
        gl_FragColor = vec4(vC * (exp(-r * r * 9.0) * up * up * 0.75 + head * 1.3 + 0.05 * (1.0 - r) * up), 1.0); }` }));
    this.object.frustumCulled = false; this.object.visible = false; scene.add(this.object);
  }
  get on() { return this.todo.length + this.rockets.length + this.alive > 0; }
  /** The whole show, sent up from around `at` and seen by one who looks along `yaw`; ends with a heart. `calm`: few of them, and no flashes. */
  show(at, calm = false, yaw = 0) {
    this.right = [-Math.cos(yaw), Math.sin(yaw)];
    this.clear(); this.calm = calm; let t = 0.5; const shell = (shape, more = {}) => ({ shape, x: rand(-75, 75), high: rand(74, 112), tint: pick([RED, GOLD, PINK, BLUE, GREEN, VIOLET]), ...more });
    const list = calm ? [shell('ball'), shell('flake', { tint: WHITE }), shell('heart', { tint: PINK, x: 0, high: 92 })]
      : [shell('ball', { x: -30 }), shell('ball', { x: 34 }), shell('ring'), shell('willow', { tint: GOLD }), shell('flake', { tint: WHITE }), shell('ball'), shell('ball'), shell('willow', { tint: GOLD }), shell('ring', { tint: BLUE }), ...Array.from({ length: 5 }, (_, i) => shell('ball', { x: -80 + 40 * i, quick: 0.12 })), shell('heart', { tint: PINK, x: 0, high: 104, gap: 1.6 })];
    for (const s of list) { t += s.quick ?? s.gap ?? (calm ? 1.8 : rand(0.35, 0.85)); this.todo.push({ ...s, t, z: rand(-14, 14), at }); }
  }
  clear() { this.todo.length = this.rockets.length = 0; this.life.fill(0); this.look.fill(0); this.flash.fill(0); this.alive = 0; this.object.visible = false; }

  star(p, v, tint, size, span, drag, fall, twinkle = 0) {
    const i = this.i = (this.i + 1) % MAX, k = i * 3; this.p.set(p, k); this.v.set(v, k); this.c.set(tint, k); this.how.set([drag, fall, twinkle], k); this.look[i * 2] = size; this.life[i] = this.span[i] = span;
  }
  heard(name, gain, rate, p, more = 0) { const e = this.eye ?? { x: 0, y: 0, z: 0 }, far = Math.hypot(p[0] - e.x, p[1] - e.y, p[2] - e.z); this.play({ name, gain: gain * Math.min(1.2, 130 / Math.max(far, 60)), rate, delay: more + far / SOUND, pan: 0.5 * (p[0] - e.x) / Math.max(far, 1) }); }
  burst(r) {
    const { p, s } = r, [a, b] = this.right, willow = s.shape === 'willow', flat = s.shape === 'heart' || s.shape === 'flake', n = willow ? 110 : flat ? 84 : s.shape === 'ring' ? 60 : 130, speed = willow ? 34 : flat ? 58 : rand(50, 68);
    const inner = !flat && !willow && Math.random() < 0.5 ? pick([WHITE, GOLD, PINK]) : null;
    for (const [i, w] of (SHAPES[willow ? 'ball' : s.shape](n)).entries()) this.star(p, [a * w[0] + b * w[2], w[1], b * w[0] - a * w[2]].map((q) => q * speed * (inner && i % 3 === 0 ? 0.5 : 1)), inner && i % 3 === 0 ? inner : s.tint, willow ? 0.5 : 0.7, willow ? rand(2.4, 3.4) : flat ? 2.3 : rand(1.4, 2.1), willow ? 1.0 : 1.4, flat ? 1.2 : willow ? 5 : G * 0.6, willow || i % 4 === 0 ? 1 : 0);
    this.star(p, [0, 0, 0], s.tint.map((q) => 0.5 * q + 1.2), this.calm ? 6 : 15, 0.28, 1, 0);
    if (!this.calm) for (let i = 0; i < 3; i++) this.flash[i] = Math.min(0.5, this.flash[i] + 0.075 * s.tint[i]);
    this.heard('boom', 0.5, rand(0.85, 1.15), p); this.heard('sub', 0.5, 0.7, p); if (willow) for (let i = 0; i < 7; i++) this.heard('tick', 0.22, rand(1.4, 2.4), p, 0.5 + i * 0.11 + rand(0, 0.08));
  }
  update(dt, camera, height) {
    if (!this.on) { if (this.object.visible) { this.object.visible = false; this.flash.fill(0); } return; }
    this.object.visible = true; this.eye = camera.position; this.object.material.uniforms.uPx.value = height / (2 * Math.tan((camera.fov * Math.PI) / 360)); this.object.material.uniforms.uAspect.value = camera.aspect;
    for (let i = 0; i < 3; i++) this.flash[i] *= Math.exp(-3.2 * dt);
    this.todo = this.todo.filter((s) => {
      if ((s.t -= dt) > 0) return true; const up = Math.sqrt(2 * 9 * s.high), [a, b] = this.right, p = [s.at.x + a * s.x + b * s.z, s.at.y, s.at.z + b * s.x - a * s.z];
      this.rockets.push({ s, p, v: [rand(-2, 2), up, 0], left: up / 9 * 0.93 }); this.heard('whoosh', 0.10, 1.7, p); return false;
    });
    this.rockets = this.rockets.filter((r) => {
      r.left -= dt; r.v[1] -= 9 * dt; for (let i = 0; i < 3; i++) r.p[i] += r.v[i] * dt;
      if (r.left <= 0) { this.burst(r); return false; }
      for (let n = dt * 70; n > Math.random(); n--) this.star(r.p, [rand(-1, 1), r.v[1] * 0.2 + rand(-1, 1), rand(-1, 1)], [2.6, 1.4, 0.5], 0.3, rand(0.25, 0.6), 1, 3); return true;
    });
    const { p, v, how, life, span, look } = this; this.alive = 0; this.clock = (this.clock ?? 0) + dt;
    for (let i = 0; i < MAX; i++) {
      if (life[i] <= 0) continue; life[i] -= dt; const k = i * 3, u = Math.max(0, life[i] / span[i]), drag = Math.exp(-how[k] * dt); if (u > 0) this.alive++;
      for (let j = 0; j < 3; j++) { v[k + j] *= drag; p[k + j] += v[k + j] * dt; } v[k + 1] -= how[k + 1] * dt;
      look[i * 2 + 1] = Math.min(1, u * 2.2) * (how[k + 2] && u < 0.6 && !this.calm ? 0.35 + 1.1 * Math.max(0, Math.sin(this.clock * 38 + i * 2.4)) : 1);
    }
    for (const n of ['position', 'tint', 'look', 'velocity']) this.geo.attributes[n].needsUpdate = true;
  }
}
