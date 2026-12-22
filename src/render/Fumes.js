import * as THREE from 'three';

/**
 * Smoke, steam and balls of fire: soft ragged clouds that always face you, all in one drawing. Each is lit from above, dark where it is
 * thick, and wears into holes as it ages. Fill it every frame: `begin()`, `put()` each cloud, far ones first, `end()`.
 */
export class Fumes {
  constructor(max, { sun = [1.25, 1.12, 1.0], shade = [0.42, 0.47, 0.62] } = {}) {
    this.max = max; this.n = 0;
    this.at = new Float32Array(max * 4); this.look = new Float32Array(max * 4); this.tint = new Float32Array(max * 3);
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position);
    for (const [n, a, k] of [['at', this.at, 4], ['look', this.look, 4], ['tint', this.tint, 3]]) g.setAttribute(n, new THREE.InstancedBufferAttribute(a, k).setUsage(THREE.DynamicDrawUsage));
    g.instanceCount = 0;
    this.uniforms = { uSun: { value: new THREE.Color(...sun) }, uShade: { value: new THREE.Color(...shade) }, uFlash: { value: 0 } };
    this.object = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.uniforms,
      vertexShader: `attribute vec4 at, look; attribute vec3 tint; varying vec2 vQ; varying vec4 vLook; varying vec3 vTint; // at: where, how big; look: how thick, its age, a number of its own, how much it is fire
        void main() { vQ = position.xy; vLook = look; vTint = tint; vec4 p = modelViewMatrix * vec4(at.xyz, 1.0); p.xy += position.xy * at.w; vLook.x *= smoothstep(0.15, 0.6, -p.z / max(at.w, 0.02) * 0.5); gl_Position = projectionMatrix * p; }`,
      fragmentShader: `uniform vec3 uSun, uShade; uniform float uFlash; varying vec2 vQ; varying vec4 vLook; varying vec3 vTint;
        float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y); }
        float cloud(vec2 p) { return 0.54 * noise(p) + 0.28 * noise(p * 2.13 + 7.1) + 0.18 * noise(p * 4.41 + 3.7); }
        void main() {
          float r = length(vQ); if (r > 1.0) discard;
          float t = vLook.z * 6.283 + vLook.y * (vLook.z - 0.5) * 2.4, s = sin(t), k = cos(t); mat2 m = mat2(k, s, -s, k);
          vec2 at = m * vQ * 1.9 + vLook.z * 91.0; at += 0.7 * noise(at * 0.9 + vLook.y * 1.5);
          float n = cloud(at), body = 1.0 - smoothstep(0.15, 1.0, r + (0.5 - n) * 0.85), thick = body * smoothstep(0.12 + 0.34 * vLook.y, 0.72, n + 0.4 * body);
          float a = thick * vLook.x; if (a < 0.004) discard;
          float lit = clamp(0.5 + 0.42 * vQ.y - 0.2 * vQ.x + 1.6 * (n - cloud(at + m * vec2(-0.12, 0.3))) + 0.5 * (n - 0.5), 0.0, 1.0);
          vec3 smoke = vTint * mix(uShade, uSun, lit) + vec3(1.6, 0.55, 0.12) * uFlash * (1.0 - lit) * (1.0 - 0.6 * body);
          float heat = clamp(thick * 0.75 + 0.9 * (n - 0.42), 0.0, 1.0); vec3 fire = vTint * mix(vec3(0.30, 0.10, 0.05), vec3(1.15, 1.05, 0.95), heat * heat);
          gl_FragColor = vec4(mix(smoke, fire, vLook.w), a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` }));
    this.object.frustumCulled = false; this.object.renderOrder = 2;
  }
  begin() { this.n = 0; }
  put(x, y, z, size, thick, age, own, r = 1, g = r, b = r, fire = 0) {
    const i = this.n; if (i >= this.max) return; this.n++;
    this.at.set([x, y, z, size], i * 4); this.look.set([thick, age, own, fire], i * 4); this.tint.set([r, g, b], i * 3);
  }
  end() { const g = this.object.geometry; g.instanceCount = this.n; for (const n of ['at', 'look', 'tint']) g.attributes[n].needsUpdate = true; }
}

/** Steam from something hot, for indoors: a thread that curls as it climbs. `rise(time, more)` every frame. */
export function steam({ size = 0.05, high = 0.2, thick = 0.24, sway = 0.015, n = 7 } = {}) {
  const f = new Fumes(n, { sun: [1, 0.97, 0.93], shade: [0.62, 0.62, 0.68] });
  return { object: f.object, rise(t, more = 0) {
    const m = 1 + more; f.begin();
    for (let i = n - 1; i >= 0; i--) { const u = (t * 0.24 + i / n) % 1; f.put(sway * (0.4 + 1.6 * u) * Math.sin(t * 1.1 + u * 5), u * high * 1.25 * m, sway * 0.6 * u * Math.cos(t * 0.9 + u * 4), size * (0.45 + 1.15 * u) * m, thick * 1.7 * m * Math.min(1, u * 5) * (1 - u) ** 1.1, u, (i * 0.618) % 1); }
    f.end();
  } };
}
