import * as THREE from 'three';

const TILE = 4; // m covered by one repeat of the groomed texture

/** One tile of groomed snow: fine ridges running downhill plus grain. */
function groomedTexture() {
  const N = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const ridge = 0.5 + 0.5 * Math.sin((x / N) * Math.PI * 2 * 32);
      const h = 0.4 * ridge + 0.6 * Math.random();
      const c = 234 + 21 * h;
      img.data.set([c - 5, c - 2, c, 255], (y * N + x) * 4);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

/** Groomed snow: ridges, soft drifts (large-scale tint, which also makes speed readable) and sparkle. */
export function createSlopeView(slope) {
  const { width, length, thickness } = slope.cfg;
  const map = groomedTexture();
  map.repeat.set(width / TILE, length / TILE);

  const mat = new THREE.MeshStandardMaterial({ color: 0xa9aeb8, map, roughness: 1 });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSnow;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSnow = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vSnow;
        float snowHash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
        float snowNoise(vec2 p) {
          vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(snowHash(i), snowHash(i + vec2(1, 0)), f.x),
                     mix(snowHash(i + vec2(0, 1)), snowHash(i + vec2(1, 1)), f.x), f.y);
        }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec2 sp = vSnow.xz + 500.0;
        float drift = 0.6 * snowNoise(sp * vec2(0.22, 0.09)) + 0.4 * snowNoise(sp * vec2(0.9, 0.5));
        diffuseColor.rgb *= mix(vec3(0.80, 0.85, 0.93), vec3(1.04), drift);`)
      .replace('#include <opaque_fragment>', `
        float dist = length(vViewPosition);
        vec2 cell = floor(sp * 110.0);
        float glint = step(0.997, snowHash(cell)) * step(0.55, fract(snowHash(cell + 7.0) * 9.0 + dist * 0.35));
        outgoingLight += glint * 0.4 * (1.0 - smoothstep(3.0, 10.0, dist));
        #include <opaque_fragment>`);
  };

  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, thickness, length), mat);
  mesh.position.copy(slope.center);
  mesh.quaternion.copy(slope.rotation);
  mesh.receiveShadow = true;
  return mesh;
}
