import * as THREE from 'three';

/** A fire that burns: sheets of flame one behind the other, always facing you, each eaten away by rising noise. `set(time, big)` every frame; `glow` for outdoors, where the picture is graded afterwards. */
export function flames(w, h, glow = 1) {
  const group = new THREE.Group(), uniforms = { uT: { value: 0 }, uBig: { value: 1 } };
  const sheet = (z, wide, tall, seed, thick) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w * wide, h * tall * 1.6).translate(0, h * tall * 0.8, 0), new THREE.ShaderMaterial({
      uniforms: { ...uniforms, uSeed: { value: seed }, uThick: { value: thick } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vQ; void main() { vQ = vec2(uv.x * 2.0 - 1.0, uv.y * 1.6); vec4 p = viewMatrix * (modelMatrix * vec4(0.0, position.y, 0.0, 1.0)); p.x += position.x; gl_Position = projectionMatrix * p; }',
      fragmentShader: `varying vec2 vQ; uniform float uT, uBig, uSeed, uThick;
        const float GLOW = ${glow.toFixed(2)};
        float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float noise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
        void main() {
          vec2 q = vQ; q.y /= uBig; float t = uT * 1.5 + uSeed * 9.0;
          q.x += (noise(vec3(q.x * 1.2, q.y * 2.0 - t, uSeed)) - 0.5) * 0.75 * q.y + (noise(vec3(q.x * 4.0, q.y * 5.0 - t * 2.1, uSeed + 3.0)) - 0.5) * 0.28 * smoothstep(0.0, 0.5, q.y);
          float n = 0.62 * noise(vec3(q.x * 2.7, q.y * 1.9 - t * 1.25, uSeed + t * 0.12)) + 0.38 * noise(vec3(q.x * 6.5, q.y * 4.2 - t * 2.2, uSeed + 7.0));
          float wide = max(0.76 * (1.0 - 0.72 * q.y), 0.05), body = 1.0 - pow(abs(q.x) / wide, 2.0), heat = min(body, 1.0) * (1.05 - 0.55 * q.y) + (n - 0.55) * (0.9 + 1.5 * q.y) - 0.35 * q.y * q.y;
          float a = smoothstep(0.02, 0.34, heat) * smoothstep(0.0, 0.10, vQ.y) * smoothstep(1.58, 1.2, vQ.y) * smoothstep(1.0, 0.85, abs(vQ.x)) * uThick;
          vec3 c = mix(vec3(1.3, 0.12, 0.004), vec3(1.9, 0.36, 0.01), smoothstep(0.05, 0.45, heat)); c = mix(c, vec3(2.7, 1.15, 0.10), smoothstep(0.45, 1.05, heat));
          gl_FragColor = vec4(c * GLOW, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` }));
    m.position.z = z; m.renderOrder = 3 + z; group.add(m);
  };
  sheet(-0.16, 1, 1, 0.13, 0.93); sheet(0, 0.8, 1.12, 0.57, 0.93); sheet(0.15, 0.62, 0.62, 0.91, 0.93);
  return { group, set(t, big) { uniforms.uT.value = t; uniforms.uBig.value = big; } };
}
