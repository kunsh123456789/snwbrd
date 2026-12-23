import * as THREE from 'three';

const { clamp, smoothstep } = THREE.MathUtils;
const FROM = 11.5, FULL = 27, TOP = 52;                  // m/s: 41 km/h, where it starts to show, 97, where most of it is there, and 187
const _at = new THREE.Vector3();

/** 0..1, how fast it should look. `kick`: a push she has just had (a pump, a boost). `heat`: 0..1, a good combo. */
export const rushOf = (speed, kick = 0, heat = 0) => clamp(0.72 * smoothstep(speed, FROM, FULL) + 0.28 * smoothstep(speed, FULL, TOP) + 0.45 * kick + 0.15 * heat, 0, 1);

/** Where on the screen (0..1) she is headed, which the lines fly out of. Never far off the middle; the middle itself if that is not in view. */
export function aimOf(camera, velocity, out) {
  _at.copy(velocity); if (_at.lengthSq() < 1) return out.set(0.5, 0.5);
  _at.normalize().multiplyScalar(100).add(camera.position).applyMatrix4(camera.matrixWorldInverse);
  if (_at.z > -20) return out.set(0.5, 0.5);
  _at.applyMatrix4(camera.projectionMatrix); return out.set(clamp(0.5 + _at.x / 2, 0.36, 0.64), clamp(0.5 + _at.y / 2, 0.42, 0.62));
}

/** Drawn over the finished picture: strokes that fly outward past the edges, white ones and inked ones, more and longer the faster she goes. */
export const SPEED_GLSL = /* glsl */ `
  uniform vec2 uAim; uniform float uRushAt;
  float spHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec3 speedLines(vec2 uv, vec3 c, float k) {
    vec2 d = (uv - uAim) * vec2(uAspect, 1.0); float r = length(d) / length(vec2(uAspect, 1.0) * 0.5), a = atan(d.y, d.x) / 6.2831853 + 0.5;
    for (int i = 0; i < 2; i++) {
      float many = i == 0 ? 74.0 : 118.0, cell = floor(a * many), own = spHash(vec2(cell, 7.0 + float(i) * 31.0));
      float beat = uRushAt * (2.2 + 1.6 * own) + own * 17.0, go = fract(beat), one = spHash(vec2(cell + float(i) * 211.0, floor(beat)));
      if (one > 0.1 + 0.36 * k) continue;                                  // few at first
      float pick = spHash(vec2(one * 917.0, cell)), across = abs(fract(a * many) - (0.3 + 0.4 * pick)) / many * 6.2831853 * r;
      float head = mix(0.5, 1.5, go), tail = head - (0.16 + 0.34 * k) * (0.6 + 0.8 * pick), wide = (0.0011 + 0.0021 * pick) * (0.5 + r);
      float along = smoothstep(tail, head, r) * step(r, head), px = fwidth(r) + 1e-5;
      float s = (1.0 - smoothstep(wide * along, wide * along + px, across)) * step(tail, r) * step(r, head) * smoothstep(0.42 - 0.08 * k, 0.8 - 0.12 * k, r);
      c = i == 0 ? mix(c, vec3(1.0), s * (0.35 + 0.5 * k)) : mix(c, vec3(0.10, 0.10, 0.20), s * (0.12 + 0.34 * k));
    }
    return c;
  }`;
