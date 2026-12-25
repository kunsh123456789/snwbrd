import { SUN } from './Scenery.js';
import { LITE } from './Lite.js';

/**
 * What the sun does with snow when you look toward it: the light comes through the top of it, so it glows low over the ground, and
 * thousands of crystals flash one after the other, most of them in a road of light that leads to the sun. Not on a phone.
 * `glitter(at, px, look, n, near)`: where on the snow (m), how big a pixel is there, from the eye to it, the way it faces, and how far off that is.
 */
export const GLITTER = { uLite: LITE };
export const GLITTER_GLSL = `
  const vec3 G_SUN = vec3(${SUN.toArray().map((v) => v.toFixed(5)).join(',')});
  float glH(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec3 glitter(vec2 at, float px, vec3 look, vec3 n, float dist) {
    vec3 to = look / max(dist, 0.01), sun = vec3(1.0, 0.80, 0.56) * uAir[3].rgb; float toward = max(dot(to, G_SUN), 0.0), flat_ = 1.0 - max(dot(n, -to), 0.0);
    float road = pow(max(dot(normalize(to.xz), normalize(G_SUN.xz)), 0.0), 22.0) * flat_, glow = 0.30 * pow(toward, 5.0) * pow(flat_, 3.0);
    vec3 sum = sun * glow; if (dist > 120.0) return sum;
    for (int k = 0; k < 2; k++) { // small ones, and a few big ones that flare
      float size = max(px, 0.0035) * (k == 0 ? 1.3 : 2.6), step_ = exp2(ceil(log2(size * 512.0))) / 512.0; vec2 cell = floor(at / step_ + float(k) * 37.0), in_ = fract(at / step_ + float(k) * 37.0) - 0.5; float h = glH(cell); if (h < (k == 0 ? 0.988 : 0.9965) - 0.045 * road) continue;
      float turn = glH(cell + 11.0), flash = smoothstep(0.90, 1.0, sin(turn * 80.0 + dot(look, vec3(3.1, 4.7, 2.3)) * 2.4 / (1.0 + 0.10 * dist)));
      sum += sun * flash * (k == 0 ? 2.2 : 6.5) * (0.35 + 1.3 * road) * (0.4 + turn) * (1.0 - smoothstep(0.25, 0.5, length(in_)));
    }
    return sum * (1.0 - smoothstep(70.0, 120.0, dist)) + sun * glow * smoothstep(70.0, 120.0, dist);
  }`;
