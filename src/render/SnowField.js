import { GLITTER_GLSL } from './glitter.js';
import { LITE, gridIndex, thinned } from './Lite.js';
import { DUST_GLSL, cragGlsl } from '../wild/land.js';
import * as THREE from 'three';
import { BOARD, BUMPS } from '../config.js';
import { lumpTexture, lumpsAt, LUMP_GLSL } from '../sim/lumps.js';
import { HAZE_GLSL } from './Scenery.js';
import { DRIFT_GLSL } from './air.js';

/**
 * Snow with real depth. The physics slope stays a flat plane; the generated terrain (see Terrain.js) and the
 * snow you see lie on top of it, so the board rides down inside the snow. A square "print" texture that travels with the rider
 * remembers how the snow was pushed around:
 *
 *   R  how far it is pressed down (0 untouched, 1 down to the base)
 *   G  how much is piled up beside the board
 *   B  how churned up the bottom is (skids leave crumbs, carves leave a clean groove)
 *
 * The surface mesh is displaced by it, and lighting, shadow and tint are worked out per pixel
 * from the same height, so every trench wall and pile catches the sun.
 *
 * Untouched snow is lumpy (see lumps.js). For every pixel nearby a ray is traced through all of this toward
 * the sun, so each mound, ridge and trench wall throws its own shadow.
 *
 * The groomer leaves fine lines down the marked runs, the wind ripples across the rest. Both, and the crystals, only
 * bend the light: the board does not feel them.
 *
 * What kind of snow lies where comes from the same SnowMap the physics uses: powder lies deep and
 * billowy, ice is a hard blue glaze the board only scratches.
 */
export const SNOW_DEPTH = 0.17;   // m of loose snow above the base
const POWDER_DEPTH = 0.25;         // and where it is powder
const ICE_DEPTH = 0.014;          // and on ice
const WINDOW = 40;                // m covered by the print texture, centred on the rider
const TEXELS = 2048;              // ~2 cm each
const SNAP = 0.64;                // m, the print window moves in whole steps
const STEP = 1.28;                // m, and so does the mesh, so its vertices don't swim
const GROOM_ROWS = 512;           // steps down the hill of the picture of where the groomer went
const JUMPS = 24; const ROWS = 4;                  // most of them on one hill that can have their lips dyed
const MAX_STAMPS = 160;
const STAMP_STEP = 0.05;          // m between board prints

const HEIGHT_GLSL = `${LUMP_GLSL}
  uniform sampler2D uPrint; uniform sampler2D uKind; uniform vec2 uCenter; uniform vec4 uBounds;
  float sHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float sNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(sHash(i), sHash(i + vec2(1, 0)), f.x), mix(sHash(i + vec2(0, 1)), sHash(i + vec2(1, 1)), f.x), f.y);
  }
  vec3 snowPrint(vec2 p) {
    vec2 d = abs(p - uCenter);
    float inside = 1.0 - smoothstep(${(WINDOW / 2 - 3).toFixed(1)}, ${(WINDOW / 2 - 1).toFixed(1)}, max(d.x, d.y));
    return inside > 0.0 ? texture2D(uPrint, p / ${WINDOW.toFixed(1)}).rgb * inside : vec3(0.0);
  }
  uniform sampler2D uTerrain;
  vec4 terrain(vec2 p) { return textureLod(uTerrain, (p - uBounds.xy) / (uBounds.zw - uBounds.xy), 0.0); } // height, slope across, slope downhill, sunlight
  vec2 snowKind(vec2 p) { return texture2D(uKind, (p - uBounds.xy) / (uBounds.zw - uBounds.xy)).rg; } // powder, ice
  float snowDepth(vec2 k) { return ${SNOW_DEPTH.toFixed(3)} + ${(POWDER_DEPTH - SNOW_DEPTH).toFixed(3)} * k.x - ${(SNOW_DEPTH - ICE_DEPTH).toFixed(3)} * k.y; }
  uniform float uGroomed; // how much of the lumps the snow groomer left
  float lumpAmount(vec2 k) { return (1.0 + 0.35 * k.x - 0.9 * k.y) * uGroomed; } // drifts in powder, almost none on ice
  // How high the snow carries the board (see Bumps.js): the bottom of a track. Never above the snow it was pressed from.
  uniform float uBumps;
  float rideHeight(vec2 p, vec2 k, float fresh) {
    return uBumps < 0.5 ? 0.0 : clamp(${BUMPS.lift.toFixed(3)} * (1.0 - k.y) + (1.0 - 0.3 * k.x) * (1.0 - 0.9 * k.y) * uGroomed * rideLumps(p) - 0.012, 0.0, max(fresh - 0.012, 0.0));
  }
  // The lumps, trenches and piles without the fine grain: cheap enough to sample many times for shadows.
  float snowShape(vec2 p) {
    vec3 pr = snowPrint(p);
    vec2 k = snowKind(p);
    float fresh = max(snowDepth(k) + lumpAmount(k) * lumps(p, 0.03), 0.012);
    return mix(fresh + (0.075 + 0.06 * k.x) * (1.0 - 0.93 * k.y) * pr.g, (pr.r > 0.0 ? rideHeight(p, k, fresh) : 0.0) + 0.004 + 0.012 * pr.b * (1.0 - k.y), pr.r);
  }
  // From far off, where neither tracks nor grain can be seen.
  float snowSmooth(vec2 p, float px) {
    vec2 k = snowKind(p), e = min(p - uBounds.xy, uBounds.zw - p);
    return max(snowDepth(k) + lumpAmount(k) * lumps(p, px), 0.012) * smoothstep(0.0, 0.6, min(e.x, e.y));
  }
  // Height above the terrain. px is the size of a pixel (or vertex) here: detail finer than that is left out.
  float snowHeight(vec2 p, float px) {
    if (px > 0.25) return snowSmooth(p, px);
    vec3 pr = snowPrint(p);
    vec2 k = snowKind(p);
    float rough = 1.0 - k.y;
    float soft = sNoise(p * vec2(0.55, 0.35)) - 0.5;
    float lump = sNoise(p * 2.3 + 17.0) - 0.5;
    float grain = 0.0, fine = 0.0;
    if (px < 0.09) grain = (sNoise(p * 11.0) - 0.5) * (1.0 - smoothstep(0.03, 0.09, px));
    if (px < 0.024) fine = (sNoise(p * 42.0) - 0.5) * (1.0 - smoothstep(0.008, 0.024, px));
    float fresh = max(snowDepth(k) + lumpAmount(k) * lumps(p, px), 0.012) + rough * (0.012 * (1.0 - 0.6 * k.x) * grain + 0.0026 * fine) + k.y * (0.012 * soft + 0.004 * lump) * (1.0 - smoothstep(0.08, 0.35, px));
    float pile = pr.g < 0.01 ? 0.0 : pr.g * (0.075 + 0.06 * k.x + 0.05 * (sNoise(p * 7.0) - 0.4) + 0.035 * grain + 0.012 * fine) * (1.0 - 0.93 * k.y);
    float base = (pr.r > 0.0 ? rideHeight(p, k, fresh) : 0.0) + 0.004 + 0.002 * fine + pr.b * rough * (0.012 + 0.022 * grain + 0.008 * fine);
    float h = mix(fresh + pile, base, pr.r);
    vec2 e = min(p - uBounds.xy, uBounds.zw - p); // taper to nothing at the edge of the slope
    return h * smoothstep(0.0, 0.6, min(e.x, e.y));
  }`;

/** Land that rolls along with her (wild/Wild.js): its pictures repeat, and are read cell by cell, since they hold heights of hundreds of metres. */
const ROLLING_GLSL = HEIGHT_GLSL
  .replace(/vec4 terrain\(vec2 p\) \{.*\n/, `vec4 terrain(vec2 p) {
    vec2 t = p * 2.0 - 0.5, f = fract(t); ivec2 i = ivec2(floor(t)), n = textureSize(uTerrain, 0) - 1;
    return mix(mix(texelFetch(uTerrain, i & n, 0), texelFetch(uTerrain, (i + ivec2(1, 0)) & n, 0), f.x), mix(texelFetch(uTerrain, (i + ivec2(0, 1)) & n, 0), texelFetch(uTerrain, (i + ivec2(1, 1)) & n, 0), f.x), f.y);
  }\n`)
  .replace(/vec2 snowKind\(vec2 p\) \{.*\n/, 'vec2 snowKind(vec2 p) { return textureLod(uKind, p * 2.0 / vec2(textureSize(uKind, 0)), 0.0).rg; }\n  vec2 snowDust(vec2 p) { return textureLod(uKind, p * 2.0 / vec2(textureSize(uKind, 0)), 0.0).ba; } // ash, and red dust\n  uniform vec4 uHoles[2]; // the two mouths of a cave: no snow lies in them\n');

/**
 * Grid lines: an even, fine centre, then cells that grow to STEP. From there to `even` they are exactly that, so
 * when the mesh moves on they land on the same spots and the hills ahead don't shimmer. After that they grow again.
 */
function side(even, reach, max) {
  const out = [];
  let step = 0.04, x = 0;
  while (x < 3.59) out.push(x += step);
  while (step < STEP / 1.14) out.push(x += step *= 1.14);
  out.push(x = Math.ceil(x / STEP) * STEP);
  while (x < even) out.push(x += STEP);
  for (step = STEP; x < reach;) out.push(x += step = Math.min(step * 1.09, max));
  return out;
}
const axis = (behind, ahead) => [...behind.reverse().map((v) => -v), 0, ...ahead];

export class SnowField {
  constructor(scene, slope, renderer, sunDir, map, bumps, trod = null, share = null) { // `share`: another field whose tracks run on into this one
    this.trod = trod;               // a picture of trodden paths, with `size` and `offset` in slope metres
    this.bumps = bumps;
    this.terrain = bumps.terrain;
    this.terrainVersion = -1;
    this.renderer = renderer;
    this.map = map;
    this.kind = new THREE.DataTexture(map.data, map.cols, map.rows, map.data.length > 2 * map.cols * map.rows ? THREE.RGBAFormat : THREE.RGFormat);
    this.kind.magFilter = this.kind.minFilter = THREE.LinearFilter;
    this.kind.unpackAlignment = 1; this.rolls = !!this.terrain.rolls; if (this.rolls) this.kind.wrapS = this.kind.wrapT = THREE.RepeatWrapping;
    this.mapVersion = -1;
    this.slope = slope;
    this.toLocal = slope.rotation.clone().invert();
    this.center = share?.center ?? new THREE.Vector2(1e9, 1e9);
    this.prev = null;
    this.recent = []; // last board prints, so flying lumps know where the snow is already gone

    this.target = share?.target ?? new THREE.WebGLRenderTarget(TEXELS, TEXELS, {
      type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping,
    });
    this.buildStamper();
    this.buildSurface(scene, sunDir);
    this.buildBase(scene);
  }

  buildSurface(scene, sunDir) {
    const { width, length } = this.slope.cfg;
    const all = this.rolls && axis(side(30, 112, 5), side(30, 112, 5)), ax = all || axis(side(16, width, 5), side(16, width, 5)), az = all || axis(this.trod ? side(40, length, 8) : side(10, 40, 4), side(56, length, 12));
    this.land = new THREE.DataTexture(null, this.terrain.cols, this.terrain.rows, THREE.RGBAFormat, THREE.HalfFloatType);
    this.land.magFilter = this.land.minFilter = THREE.LinearFilter; if (this.rolls) { this.land.image.data = this.terrain.look; this.land.type = THREE.FloatType; this.land.magFilter = this.land.minFilter = THREE.NearestFilter; }
    this.groom = new THREE.DataTexture(new Float32Array(GROOM_ROWS * 4), 1, GROOM_ROWS, THREE.RGBAFormat, THREE.FloatType); // middle and half width of the run, and which jump is here
    const pos = new Float32Array(ax.length * az.length * 3), nor = new Float32Array(pos.length);
    const index = [];
    az.forEach((z, j) => ax.forEach((x, i) => {
      const k = j * ax.length + i;
      pos.set([x, 0, z], k * 3); nor[k * 3 + 1] = 1;
      if (i && j) { const a = k - ax.length - 1, b = a + 1, c = k - 1; index.push(a, c, b, b, c, k); }
    }));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setIndex(index); // for a phone every other line
    const every = (l) => { const mid = l.indexOf(0); return thinned(l, (v, i) => ((i - mid) % 2 === 0 && (Math.abs(v) < side(0, 0, 5).at(-1) || l[Math.min(i + 1, l.length - 1)] - v > STEP * 1.01 || v - l[Math.max(i - 1, 0)] > STEP * 1.01)) || Math.abs(v / (2 * STEP) - Math.round(v / (2 * STEP))) < 1e-3); };
    this.indexes = [geo.index, () => new THREE.BufferAttribute(new Uint32Array(gridIndex(every(ax), every(az), ax.length)), 1)];

    this.uniforms = {
      uLite: LITE,
      uPrint: { value: this.target.texture },
      uKind: { value: this.kind },
      uTerrain: { value: this.land },
      uLumps: { value: lumpTexture() },
      uBumps: { value: 0 }, uHoles: { value: [new THREE.Vector4(), new THREE.Vector4()] },
      uGroomed: { value: 1 },
      uGroom: { value: this.groom },
      uJumps: { value: Array.from({ length: JUMPS }, () => new THREE.Vector4()) },
      uRows: { value: Array.from({ length: ROWS }, () => new THREE.Vector4()) },
      uCenter: { value: new THREE.Vector2() },
      uMesh: { value: new THREE.Vector2() },
      uBounds: { value: new THREE.Vector4(-width / 2, 0, width / 2, length) },
      uSun: { value: sunDir.clone().normalize().applyQuaternion(this.toLocal) },
      uToWorld: { value: new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(this.slope.rotation)) },
    };
    const mat = new THREE.MeshStandardMaterial({ color: 0xe6e9ee, roughness: 1 });
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.uniforms, this.trod ? { uTrod: { value: this.trod.map }, uTrodAt: { value: new THREE.Vector4(...this.trod.size, ...this.trod.offset) } } : {});
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\nuniform vec2 uMesh; varying vec2 vSnow;\n${this.rolls ? ROLLING_GLSL : HEIGHT_GLSL}`)
        .replace('#include <begin_vertex>', `
          vSnow = clamp(position.xz + uMesh, uBounds.xy, uBounds.zw);
          vec2 away = abs(position.xz);
          vec3 transformed = vec3(vSnow.x, terrain(vSnow).r + snowHeight(vSnow, 0.05 + 0.1 * max(0.0, max(away.x, away.y) - 3.6)), vSnow.y);`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec2 vSnow; ${this.trod ? 'uniform sampler2D uTrod; uniform vec4 uTrodAt;' : ''} uniform vec3 uSun; uniform float uLite; uniform sampler2D uGroom; uniform vec4 uJumps[${JUMPS}]; uniform vec4 uRows[${ROWS}]; uniform mat3 uToWorld;\n${HAZE_GLSL}${GLITTER_GLSL}${DRIFT_GLSL}${this.rolls ? ROLLING_GLSL : HEIGHT_GLSL}
          // Middle and half width of the marked run here.
          vec2 groomAt(float s) {
            float v = clamp((s - uBounds.y) / (uBounds.w - uBounds.y), 0.0, 1.0) * float(${GROOM_ROWS - 1}); int i = int(v);
            return mix(texelFetch(uGroom, ivec2(0, i), 0).rg, texelFetch(uGroom, ivec2(0, min(i + 1, ${GROOM_ROWS - 1})), 0).rg, v - float(i));
          }
          vec2 slopeOf(vec2 p, float f) { return vec2(sNoise(p * f + vec2(0.35, 0.0)) - sNoise(p * f - vec2(0.35, 0.0)), sNoise(p * f + vec2(0.0, 0.35)) - sNoise(p * f - vec2(0.0, 0.35))); }
          // Cracks frozen into the ice: the borders between irregular plates. w is the line width in cells.
          float sCrack(vec2 p, float w) {
            vec2 c = floor(p), f = p - c; float a = 9.0, b = 9.0;
            for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
              vec2 g = vec2(i, j); float d = length(g + 0.1 + 0.8 * vec2(sHash(c + g), sHash(c + g + 71.0)) - f);
              if (d < a) { b = a; a = d; } else if (d < b) b = d;
            }
            return 1.0 - smoothstep(0.0, w, b - a);
          } ${this.rolls ? DUST_GLSL + cragGlsl('sNoise') : ''}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec2 kind = snowKind(vSnow);
          vec3 scuff = snowPrint(vSnow);
          float pxc = max(length(dFdx(vSnow)), length(dFdy(vSnow)));
          float near = 1.0 - smoothstep(0.02, 0.12, pxc);
          float drift = sNoise(vSnow * vec2(0.16, 0.11) + 50.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.86, 0.90, 0.96), vec3(0.96, 0.965, 0.975), smoothstep(0.2, 0.6, drift)), kind.x);
          ${this.trod ? 'diffuseColor.rgb *= mix(vec3(1.0), vec3(0.80, 0.82, 0.87) * (0.92 + 0.16 * sNoise(vSnow * 5.0)), texture2D(uTrod, (vSnow - uTrodAt.zw) / uTrodAt.xy + 0.5).r);' : ''}
          // The groomer's lines, lane beside lane, worn away in places.
          float lines = 0.0, lane = 0.0; vec2 run = groomAt(vSnow.y);
          if (run.y > 0.0) {
            lane = (vSnow.x - run.x) / 4.4 + 0.5;
            lines = (1.0 - smoothstep(run.y - 0.9, run.y + 0.3, abs(vSnow.x - run.x))) * (1.0 - kind.x) * (1.0 - kind.y) * (1.0 - scuff.r) * (1.0 - min(scuff.g * 3.0, 1.0)) * (0.35 + 0.65 * smoothstep(0.25, 0.6, sNoise(vSnow * vec2(0.22, 0.09) + 8.0)));
            diffuseColor.rgb *= 1.0 - lines * (0.035 + 0.05 * step(0.5, fract(lane * 0.5))); // every other lane was combed the other way
          }
          // Blue dye along the lip of a jump and up its sides, sprayed by hand, so you see it coming. Boards wear it off.
          float jump = run.y > 0.0 ? texelFetch(uGroom, ivec2(0, int(clamp((vSnow.y - uBounds.y) / (uBounds.w - uBounds.y), 0.0, 1.0) * ${(GROOM_ROWS - 1).toFixed(1)} + 0.5)), 0).b : 0.0;
          if (jump > 0.5) {
            vec4 J = uJumps[int(jump + 0.5) - 1]; vec2 q = vec2(abs(vSnow.x - J.x) - J.z, vSnow.y - J.y); float hand = 0.10 * (sNoise(vSnow * 1.3) - 0.5), soft = 0.05 + pxc;
            float across = (1.0 - smoothstep(0.15, 0.15 + soft, min(abs(q.y + 0.24 + hand), abs(q.y + 1.5 - hand) + 0.05))) * (1.0 - smoothstep(-0.1, 0.05, q.x)), up = (1.0 - smoothstep(0.12, 0.12 + soft, abs(q.x + 0.14 + hand))) * smoothstep(-J.w * 0.75, -J.w * 0.35, q.y) * (1.0 - smoothstep(-0.2, -0.1, q.y));
            float dye = max(across, up) * (0.7 + 0.3 * sNoise(vSnow * 9.0)) * (1.0 - 0.7 * scuff.r);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.0, 0.13, 0.72), 0.95 * dye);
          }
          // The same on every bump of a row: a line along its top, and on the way down an arrow, where to press.
          for (int i = 0; i < ${ROWS}; i++) {
            vec4 R = uRows[i]; float along = vSnow.y - R.x; if (R.y <= 0.0 || along < 0.0 || along > R.y) continue;
            float x = abs(vSnow.x - run.x - 0.6 * run.y), u = fract(along / R.z) * R.z, hand = 0.12 * (sNoise(vSnow * 1.3) - 0.5), soft = 0.05 + pxc;
            float top = (1.0 - smoothstep(0.15, 0.15 + soft, abs(u - 0.5 * R.z + hand))) * (1.0 - smoothstep(R.w - 0.6, R.w - 0.4, x)), arrow = (1.0 - smoothstep(0.32, 0.32 + soft, abs(u - 0.78 * R.z + 0.75 * x + hand))) * (1.0 - smoothstep(2.4, 2.55, x));
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.0, 0.13, 0.72), 0.95 * max(top, arrow) * (0.7 + 0.3 * sNoise(vSnow * 9.0)) * (1.0 - 0.7 * scuff.r));
          }
          float specks = pxc < 0.03 ? (sHash(floor(vSnow * 160.0)) - 0.5) * (1.0 - smoothstep(0.008, 0.03, pxc)) : 0.0;
          diffuseColor.rgb *= 1.0 + 0.07 * specks * (1.0 - kind.y);
          if (kind.y > 0.01) {
            vec2 warp = vSnow + 0.09 * vec2(sNoise(vSnow * 5.0), sNoise(vSnow * 5.0 + 40.0));
            float depth = sNoise(vSnow * vec2(0.5, 0.28) + 3.0) * 0.65 + mix(sNoise(vSnow * 1.9), 0.5, smoothstep(0.1, 0.4, pxc)) * 0.35;
            depth = mix(depth, 0.5, smoothstep(0.5, 2.5, pxc)); // patterns finer than a pixel average out instead of sparkling
            vec3 glaze = mix(vec3(0.20, 0.42, 0.60), vec3(0.50, 0.70, 0.82), depth);
            float cracks = near < 0.01 ? 0.0 : near * max(sCrack(warp * 0.42, 0.014 + pxc) * smoothstep(0.3, 0.5, sNoise(vSnow * 0.7)), 0.55 * sCrack(warp * 1.3 + 9.0, 0.02 + pxc * 2.5) * smoothstep(0.45, 0.65, sNoise(vSnow * 0.9 + 20.0)));
            float frost = mix(smoothstep(0.62, 0.85, sNoise(vSnow * vec2(1.3, 0.5) + 70.0)), 0.14, smoothstep(0.12, 0.6, pxc)) * 0.55;       // wind-blown dusting
            float scratch = scuff.r * (0.3 + 0.45 * scuff.b) * (0.45 + 0.55 * sNoise(vSnow * 60.0) * near); // where the board has been
            glaze = mix(glaze, vec3(0.88, 0.93, 0.97), clamp(0.55 * cracks + frost + scratch, 0.0, 1.0));
            diffuseColor.rgb = mix(diffuseColor.rgb, glaze, kind.y);
          }
          ${this.rolls ? 'vec4 lie = terrain(vSnow); for (int i = 0; i < 2; i++) if (distance(vec3(vSnow, lie.r), uHoles[i].xyz) < uHoles[i].w) discard; vec4 stone = crag(vSnow, lie.r, length(lie.gb)); vec2 dust = snowDust(vSnow); diffuseColor.rgb = dusted(diffuseColor.rgb, dust, sNoise(vSnow * 0.35) * 0.6 + sNoise(vSnow * 1.7) * 0.4); diffuseColor.rgb = mix(diffuseColor.rgb, stone.rgb * mix(vec3(1.0), vec3(2.3, 0.92, 0.60), dust.y), stone.a);' : ''}`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
          roughnessFactor = mix(roughnessFactor, 0.24 + 0.4 * scuff.r, kind.y);`)
        .replace('#include <normal_fragment_maps>', `
          // A far slope that happens to face the camera must not show more detail than the snow around it.
          vec3 pr0 = snowPrint(vSnow);
          float px = max(max(length(dFdx(vSnow)), length(dFdy(vSnow))), dot(vViewPosition, vViewPosition) * mix(0.0002, 0.0009, smoothstep(18.0, 50.0, length(vViewPosition))));
          float e = clamp(px, 0.012, 1.0);
          float h0 = snowHeight(vSnow, px);
          vec4 land = terrain(vSnow);
          vec3 nLocal = normalize(vec3(
            snowHeight(vSnow - vec2(e, 0), px) - snowHeight(vSnow + vec2(e, 0), px) - 2.0 * e * land.g, 2.0 * e,
            snowHeight(vSnow - vec2(0, e), px) - snowHeight(vSnow + vec2(0, e), px) - 2.0 * e * land.b));
          // Too fine for the height: groomed lines, wind ripples and crystals.
          vec2 tilt = vec2(0.0);
          if (lines > 0.01) {
            float a = (vSnow.x - run.x) / 0.115, w = fwidth(a), seam = abs(fract(lane) - 0.5) * 4.4; seam = 2.2 - seam;
            tilt.x += lines * 0.34 * cos(a * 6.2832) * (1.0 - smoothstep(0.25, 0.7, w)) * smoothstep(0.04, 0.12, seam);
            tilt.x += lines * 0.5 * (fract(lane) < 0.5 ? 1.0 : -1.0) * (1.0 - smoothstep(0.03, 0.11, seam)) * (1.0 - smoothstep(0.03, 0.12, pxc)); // the ridge left between two lanes
          }
          float blown = (run.y > 0.0 ? mix(0.35, 1.0, smoothstep(run.y - 1.0, run.y + 1.5, abs(vSnow.x - run.x))) : 1.0) * (1.0 - lines) * (1.0 - kind.y) * (1.0 - pr0.r) * smoothstep(0.48, 0.8, sNoise(vSnow * vec2(0.13, 0.19) + 31.0)) * (0.4 + 0.6 * sNoise(vSnow * vec2(1.1, 0.7) + 5.0)) * (1.0 - smoothstep(0.04, 0.13, px));
          if (blown > 0.01) {
            float bow = 1.5 * sNoise(vSnow * vec2(0.8, 0.5)) + 0.5 * sNoise(vSnow * 2.7), a = vSnow.y / 0.34 + 0.35 * vSnow.x + 0.9 * bow, c = fract(a);
            tilt += vec2(0.25, 1.0) * blown * (0.05 + 0.05 * kind.x) * (c < 0.7 ? -0.75 * sin(c / 0.7 * 3.1416) : 1.75 * sin((c - 0.7) / 0.3 * 3.1416)); // long on the windward side, steep in the lee
          }
          float close = (1.0 - smoothstep(0.006, 0.022, px)) * (1.0 - kind.y);
          if (close > 0.0) tilt += close * (0.16 + 0.12 * pr0.b) * slopeOf(vSnow, 70.0) + close * 0.10 * slopeOf(vSnow + 9.0, 27.0);
          ${this.rolls ? 'if (stone.a > 0.0) tilt += stone.a * 0.8 * (vec2(sNoise(vSnow * 2.3 + lie.r), sNoise(vSnow * 2.3 + 31.0 - lie.r)) - 0.5);' : ''}
          nLocal = normalize(nLocal - vec3(tilt.x, 0.0, tilt.y));
          normal = normalize((viewMatrix * vec4(uToWorld * nLocal, 0.0)).xyz);
          // March toward the sun: trench walls and piles shade the snow next to them.
          float sunlit = 1.0, sky = 1.0;
          float reach = 1.0 - smoothstep(mix(16.0, 6.0, uLite), mix(34.0, 14.0, uLite), length(vViewPosition));
          if (reach > 0.0 && land.a > 0.01) {
            float s0 = snowShape(vSnow) + clamp(0.35 * (h0 - snowShape(vSnow)), -0.006, 0.02) + 0.005 + 0.0006 * length(vViewPosition); // never start inside the snow
            float rise = uSun.y - dot(land.gb, uSun.xz); // the sun stands lower over ground that tips away from it
            float t = 0.02 + 0.03 * sHash(gl_FragCoord.xy); // start at a random step so the edge is soft, not banded
            for (int i = 0; i < 14; i++) {
              float over = snowShape(vSnow + uSun.xz * t) - (s0 + rise * t);
              sunlit = min(sunlit, 1.0 - smoothstep(0.0, 0.006 + 0.05 * t, over)); // softer the further the shadow falls
              if (sunlit < 0.01) break;
              if (uLite > 0.5) { if (i > 5) break; t *= 1.6; t += 0.03; }
              t *= 1.36; t += 0.012;
            }
            sunlit = mix(1.0, sunlit, reach);
            if (uLite < 0.5) { float around = 0.125 * (snowShape(vSnow + vec2(0.09, 0)) + snowShape(vSnow - vec2(0.09, 0)) + snowShape(vSnow + vec2(0, 0.09)) + snowShape(vSnow - vec2(0, 0.09))
              + snowShape(vSnow + vec2(0.24, 0.24)) + snowShape(vSnow - vec2(0.24, 0.24)) + snowShape(vSnow + vec2(0.24, -0.24)) + snowShape(vSnow - vec2(0.24, -0.24)));
            sky = 1.0 - reach * clamp((around - s0) * 6.0, 0.0, 0.5); }
          }
          sunlit *= clamp(land.a, 0.0, 1.0); // hills, banks and trees, traced once when the terrain was made`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          // Snow lets light through, so shade is blue and never black.
          reflectedLight.directDiffuse *= mix(vec3(0.05, 0.07, 0.12), vec3(1.0), sunlit);
          reflectedLight.indirectDiffuse *= mix(vec3(0.62, 0.78, 1.0), vec3(1.0), sky);
          reflectedLight.indirectDiffuse *= mix(vec3(1.0), vec3(0.86, 0.94, 1.0), pr0.r);`)
        .replace('#include <opaque_fragment>', `
          float dist = length(vViewPosition);
          // Crystals that happen to face the sun, a pixel or two each however far off they are. They wink as you pass.
          float fineness = floor(log2(clamp(pxc, 0.002, 0.2) * 512.0)); vec2 cell = floor(vSnow * 256.0 / exp2(max(fineness, 0.0)));
          float facet = sHash(cell + 3.0), wink = smoothstep(0.93, 1.0, sin(facet * 60.0 + dot(vViewPosition, vec3(3.0, 5.0, 2.0)) * 2.0 / (1.0 + 0.12 * dist)));
          float glint = step(0.9955 - 0.004 * kind.x + 0.002 * lines, sHash(cell)) * wink * (0.5 + 1.8 * facet * facet);
          outgoingLight += glint * vec3(1.0, 0.95, 0.86) * 1.5 * uAir[3].rgb * (1.0 - kind.y) * sunlit * (1.0 - smoothstep(14.0, 38.0, dist));
          if (uLite < 0.5) outgoingLight += glitter(vSnow, pxc, (vec4(-vViewPosition, 0.0) * viewMatrix).xyz, (vec4(normal, 0.0) * viewMatrix).xyz, dist) * (1.0 - kind.y) * (1.0 - 0.6 * scuff.r) * smoothstep(0.02, 0.25, luminance(reflectedLight.directDiffuse));
          // Ice mirrors the sky, more the flatter you look at it.
          float graze = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
          vec3 up_ = (vec4(reflect(-normalize(vViewPosition), normal), 0.0) * viewMatrix).xyz, sky_ = mix(hazeColor(up_) * 1.15, uAir[2].rgb, smoothstep(0.08, 0.7, up_.y));
          float peak = 0.10 + 0.07 * sNoise(up_.xz / max(length(up_.xz), 0.01) * 4.0) + 0.03 * sNoise(up_.xz / max(length(up_.xz), 0.01) * 13.0); sky_ = mix(vec3(0.17, 0.20, 0.29) * uAir[4].rgb, sky_, smoothstep(peak - 0.03, peak + 0.03, up_.y)); // the peaks stand in it too
          outgoingLight = mix(outgoingLight, sky_, kind.y * (0.10 + 0.62 * graze) * (1.0 - 0.6 * scuff.r));
          #include <opaque_fragment>`)
        .replace('#include <fog_fragment>', `
          vec3 look = (vec4(-vViewPosition, 0.0) * viewMatrix).xyz;
          gl_FragColor.rgb = mix(gl_FragColor.rgb, uAir[0].rgb * 1.45, 0.62 * drifting(cameraPosition + look, dist));
          gl_FragColor.rgb = mix(gl_FragColor.rgb, hazeColor(normalize(look)), hazeAt(dist));`);
    };
    mat.customProgramCacheKey = () => `field${this.trod ? 'T' : ''}${this.rolls ? 'R' : ''}`;
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.quaternion.copy(this.slope.rotation);
    this.mesh.position.copy(this.slope.origin);
    this.mesh.receiveShadow = true;
    this.mesh.renderOrder = 1; // after trees and rider: it is the costliest thing to draw, so what they hide is skipped
    this.mesh.frustumCulled = false; this.mesh.userData.sheet = { round: true, at: this.uniforms.uMesh }; // see Lite.js
    scene.add(this.mesh);
  }

  /** The hill itself, just under the snow; only its sides are ever seen. */
  buildBase(scene) {
    const { width, length, thickness } = this.slope.cfg;
    const base = new THREE.Mesh(new THREE.BoxGeometry(width, thickness, length),
      new THREE.MeshStandardMaterial({ color: 0xdfe8f4, roughness: 1 }));
    base.position.copy(this.slope.center).addScaledVector(this.slope.normal, -0.5);
    base.quaternion.copy(this.slope.rotation);
    scene.add(this.base = base);
  }

  /** Draws board-shaped prints into the texture. Overlapping prints keep the strongest value. */
  buildStamper() {
    const geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    this.stampA = new THREE.InstancedBufferAttribute(new Float32Array(MAX_STAMPS * 4), 4); // centre x, s; axis x, s
    this.stampB = new THREE.InstancedBufferAttribute(new Float32Array(MAX_STAMPS * 4), 4); // push across, along; loaded edge; churn
    geo.setAttribute('aPose', this.stampA);
    geo.setAttribute('aPush', this.stampB);
    const mat = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      vertexShader: `attribute vec4 aPose; attribute vec4 aPush; varying vec2 vP; varying vec4 vPush; // boot prints are the same shape, shrunk
        void main() {
          vP = position.xy * vec2(0.55, 1.2); vPush = aPush;
          vec2 f = aPose.zw, r = vec2(f.y, -f.x) * (length(f) < 0.9 ? 2.1 : 1.0);
          vec2 p = aPose.xy + r * vP.x + f * vP.y;
          gl_Position = vec4(p / ${WINDOW.toFixed(1)} * 2.0 - 1.0, 0.0, 1.0);
        }`,
      fragmentShader: `varying vec2 vP; varying vec4 vPush;
        void main() {
          vec2 b = vec2(${BOARD.halfExtents.x.toFixed(3)}, ${BOARD.halfExtents.z.toFixed(3)});
          vec2 q = abs(vP) - b + 0.1;
          float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.1; // distance outside the board
          vec2 near = vP - clamp(vP, -b, b);
          vec2 n = length(near) > 0.001 ? normalize(near) : vec2(0.0);
          // On edge, the loaded side digs in and the other side barely touches.
          float side = clamp(vP.x / b.x * vPush.z, -1.0, 1.0);
          float press = (1.0 - smoothstep(-0.03, 0.03, d)) * mix(1.0, 0.45 + 0.55 * smoothstep(-0.9, 0.3, side), abs(vPush.z));
          float shove = 0.22 + 0.9 * max(0.0, dot(n, vPush.xy));
          float pile = smoothstep(-0.01, 0.05, d) * (1.0 - smoothstep(0.05, 0.1 + 0.16 * min(shove, 1.0), d)) * shove;
          gl_FragColor = vec4(press, pile, press * vPush.w, 1.0);
        }`,
    });
    this.stamps = new THREE.Mesh(geo, mat);
    this.stamps.frustumCulled = false;
    this.stampScene = new THREE.Scene();
    this.stampScene.add(this.stamps);
    this.stampCam = new THREE.Camera();
    this.queued = 0;
  }

  /** Top of the untouched snow, above the flat slope. Takes slope coordinates. */
  depthAt(x, s) {
    const k = this.map.sample(x, s, this._k ??= {});
    return this.terrain.height(x, s) + Math.max(0.012, SNOW_DEPTH + (POWDER_DEPTH - SNOW_DEPTH) * k.powder - (SNOW_DEPTH - ICE_DEPTH) * k.ice + (1 + 0.35 * k.powder - 0.9 * k.ice) * this.terrain.style.groomed * lumpsAt(x, s));
  }

  /** The bottom of a track. */
  trackAt(x, s) { return this.terrain.height(x, s) + 0.004 + Math.max(0, this.bumps.lumps(x, s, this.map.sample(x, s, this._k ??= {})) - 0.012); }

  /** World position -> (x across, height above the base, s downhill). */
  local(world, out = new THREE.Vector3()) { return out.copy(world).sub(this.slope.origin).applyQuaternion(this.toLocal); }

  queue(x, s, fx, fs, push, size = 1) {
    const wrap = (v) => v - Math.floor(v / WINDOW) * WINDOW;
    const wx = wrap(x), ws = wrap(s), m = 1.4;
    // The texture tiles, so a print across its border is drawn on both sides.
    const xs = [wx], ss = [ws];
    if (wx < m) xs.push(wx + WINDOW); else if (wx > WINDOW - m) xs.push(wx - WINDOW);
    if (ws < m) ss.push(ws + WINDOW); else if (ws > WINDOW - m) ss.push(ws - WINDOW);
    for (const a of xs) for (const b of ss) {
      if (this.queued >= MAX_STAMPS) return;
      this.stampA.setXYZW(this.queued, a, b, fx * size, fs * size); // the length of the axis is the size of the print
      this.stampB.setXYZW(this.queued++, ...push);
    }
    if (size === 1) this.recent.push([x, s, fx, fs]);
    if (this.recent.length > 90) this.recent.shift();
  }

  /** True where the board has just pressed the snow away. Takes slope coordinates. */
  pressed(x, s) {
    return this.recent.some(([cx, cs, fx, fs]) => {
      const dx = x - cx, ds = s - cs;
      return Math.abs(dx * fs - ds * fx) < BOARD.halfExtents.x && Math.abs(dx * fx + ds * fs) < BOARD.halfExtents.z;
    });
  }

  /** Print the board's path since the last frame. `impact` (m/s) deepens the piles on landing. */
  print(group, st, impact) {
    const p = this.local(group.position);
    if (!st.grounded || st.groundDistance > 0.13) { this.prev = null; return; } // skipping over a hollow leaves a gap
    const f = new THREE.Vector3(0, 0, 1).applyQuaternion(group.quaternion).applyQuaternion(this.toLocal);
    const a = Math.atan2(f.x, f.z);
    const jumped = this.prev && Math.hypot(p.x - this.prev.x, p.z - this.prev.z) > 4; // teleported, not ridden
    const from = this.prev && !jumped ? this.prev : { x: p.x, z: p.z, a };
    const dist = Math.hypot(p.x - from.x, p.z - from.z);
    const turn = Math.atan2(Math.sin(a - from.a), Math.cos(a - from.a));
    const n = Math.min(60, Math.max(1, Math.ceil(dist / STAMP_STEP), Math.ceil(Math.abs(turn) / 0.05)));
    const across = st.velocity.dot(st.right), along = st.velocity.dot(st.forward);
    const hard = Math.min(1, impact / 4);
    const push = [
      THREE.MathUtils.clamp(across / 3.5, -1, 1), Math.sign(along) * 0.3,
      -Math.sign(st.lean) * st.stance * Math.min(1, Math.abs(st.lean) * 1.3), // right lean loads local -X
      Math.min(1, Math.abs(across) / 5 + hard),
    ];
    if (hard > 0) push[0] = Math.abs(push[0]) < hard ? hard : push[0];
    for (let i = 1; i <= n; i++) {
      const t = i / n, h = from.a + turn * t;
      this.queue(from.x + (p.x - from.x) * t, from.z + (p.z - from.z) * t, Math.sin(h), Math.cos(h), push);
    }
    this.prev = { x: p.x, z: p.z, a };
  }

  /** The line a glove draws in the snow. `p`: where it touches, or null. */
  groove(p, st) {
    if (!p) { this.prevHand = null; return; }
    const q = this.local(p), from = this.prevHand ?? q, d = Math.hypot(q.x - from.x, q.z - from.z), v = this._v ??= new THREE.Vector3();
    v.copy(st.velocity).applyQuaternion(this.toLocal); const a = Math.atan2(v.x, v.z);
    if (d < 4) for (let i = 1, n = Math.min(24, Math.ceil(d / 0.07)); i <= n; i++) this.queue(from.x + ((q.x - from.x) * i) / n, from.z + ((q.z - from.z) * i) / n, Math.sin(a), Math.cos(a), [0, 0.3, 0, 0.8], 0.2);
    this.prevHand = q.clone();
  }

  /** The tiles of rolling land that are new, each into its place in the picture. */
  roll() {
    const T = this.terrain, n = T.cols, w = 32, gl = this.renderer, at = this._at ??= new THREE.Vector2(); this.uniforms.uBounds.value.set(...T.bounds); this.uniforms.uGroomed.value = T.style.groomed;
    if (!T.fresh.size) return;
    if (!this.rolled || T.fresh.size > 40) { this.rolled = true; T.fresh.clear(); this.land.needsUpdate = this.kind.needsUpdate = true; return; }
    const bits = this.bits ??= [[THREE.RGBAFormat, THREE.FloatType, Float32Array, 4, this.land, T.look], [THREE.RGBAFormat, THREE.UnsignedByteType, Uint8Array, 4, this.kind, this.map.data]].map(([format, type, A, size, to, all]) => ({ size, to, all, tex: Object.assign(new THREE.DataTexture(new A(w * w * size), w, w, format, type), { unpackAlignment: 1 }) }));
    for (const slot of T.fresh) {
      const x = (slot % (n / w)) * w, y = Math.floor(slot / (n / w)) * w; at.set(x, y);
      for (const { size, to, all, tex } of bits) { for (let j = 0; j < w; j++) tex.image.data.set(all.subarray(((y + j) * n + x) * size, ((y + j) * n + x + w) * size), j * w * size); tex.needsUpdate = true; gl.copyTextureToTexture(tex, to, null, at); }
    }
    T.fresh.clear();
  }

  /** Take over a newly generated hill. */
  refresh() {
    if (this.rolls) { this.roll(); return; }
    if (this.terrainVersion !== this.terrain.version) {
      this.terrainVersion = this.terrain.version;
      this.land.image.data = this.terrain.picture(this.uniforms.uSun.value, this.land.image.data ?? undefined);
      this.land.needsUpdate = true;
      this.uniforms.uGroomed.value = this.terrain.style.groomed;
      const g = this.groom.image.data, marked = this.terrain.style.rails, jumps = marked ? this.terrain.features.filter((f) => f.type === 'kicker' || f.type === 'table').slice(0, JUMPS) : [];
      const rows = this.terrain.features.filter((f) => f.type === 'rollers' && f.lane === 1); this.uniforms.uRows.value.forEach((v, i) => { const f = rows[i]; v.set(f?.s ?? 0, f?.length ?? 0, f?.run ?? 1, f?.half ?? 0); });
      jumps.forEach((f, i) => this.uniforms.uJumps.value[i].set(f.x, f.s + f.run, f.half, f.run));
      for (let i = 0; i < GROOM_ROWS; i++) { const s = i / (GROOM_ROWS - 1) * this.slope.cfg.length; const j = jumps.findIndex((f) => s > f.s - 2 && s < f.s + f.run + 2); g.set(marked ? [this.terrain.centre(s), this.terrain.half(s), j + 1, 0] : [0, 0, 0, 0], i * 4); }
      this.groom.needsUpdate = true;
    }
  }

  /** A boot print at a world position, toes pointing along the heading. */
  step(p, heading) {
    const q = this.local(p, this._q ??= new THREE.Vector3());
    this.queue(q.x, q.z, Math.sin(heading), Math.cos(heading), [0, 0, 0, 0.6], 0.2);
  }

  /** Follow the rider, wipe the snow that scrolls into the window, then draw the queued prints. */
  update(group) {
    if (!this.rolls && this.mapVersion !== this.map.version) { this.mapVersion = this.map.version; this.kind.needsUpdate = true; }
    this.refresh();
    this.uniforms.uBumps.value = this.bumps.on ? 1 : 0;
    const p = this.local(group.position);
    const cx = Math.round(p.x / SNAP) * SNAP, cs = Math.round(p.z / SNAP) * SNAP;
    const gl = this.renderer, old = this.center, H = WINDOW / 2;
    const target = gl.getRenderTarget(), auto = gl.autoClear;
    const colour = gl.getClearColor(new THREE.Color()), alpha = gl.getClearAlpha();
    gl.autoClear = false;
    gl.setClearColor(0x000000, 0);

    if (Math.abs(cx - old.x) >= WINDOW || Math.abs(cs - old.y) >= WINDOW) this.wipe(0, 0, WINDOW, WINDOW);
    else {
      if (cx !== old.x) this.wipe(cx > old.x ? old.x + H : cx - H, 0, Math.abs(cx - old.x), WINDOW);
      if (cs !== old.y) this.wipe(0, cs > old.y ? old.y + H : cs - H, WINDOW, Math.abs(cs - old.y));
    }
    old.set(cx, cs);
    this.uniforms.uCenter.value.copy(old);
    const step = LITE.value ? 2 * STEP : STEP; this.uniforms.uMesh.value.set(Math.round(p.x / step) * step, Math.round(p.z / step) * step);
    if (LITE.value !== (this.thin ?? 0)) { this.thin = LITE.value; if (typeof this.indexes[1] === 'function') this.indexes[1] = this.indexes[1](); this.mesh.geometry.setIndex(this.indexes[this.thin]); }

    if (this.queued) {
      this.stamps.geometry.instanceCount = this.queued;
      this.stampA.needsUpdate = this.stampB.needsUpdate = true;
      this.target.scissorTest = false;
      gl.setRenderTarget(this.target);
      gl.render(this.stampScene, this.stampCam);
      this.queued = 0;
    }
    gl.setRenderTarget(target);
    gl.setClearColor(colour, alpha);
    gl.autoClear = auto;
  }

  /** Reset a rectangle (slope metres) of the tiling texture to untouched snow. */
  wipe(x, s, w, d) {
    const k = TEXELS / WINDOW, mod = (v) => ((v % TEXELS) + TEXELS) % TEXELS;
    const spans = (start, size) => {
      const a = mod(Math.floor(start * k)), n = Math.min(TEXELS, Math.ceil(size * k) + 1);
      return a + n > TEXELS ? [[a, TEXELS - a], [0, a + n - TEXELS]] : [[a, n]];
    };
    this.target.scissorTest = true;
    for (const [px, pw] of spans(x, w)) for (const [py, ph] of spans(s, d)) {
      this.target.scissor.set(px, py, pw, ph);
      this.renderer.setRenderTarget(this.target);
      this.renderer.clear(true, false, false);
    }
    this.target.scissorTest = false;
  }

  clear() { this.prev = null; this.recent.length = 0; this.queued = 0; this.center.set(1e9, 1e9); }
}
