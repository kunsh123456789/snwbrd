import * as THREE from 'three';
import { lumpTexture, LUMP_GLSL } from '../sim/lumps.js';
import { HAZE_GLSL } from '../render/Scenery.js';
import { DRIFT_GLSL } from '../render/air.js';
import { GLITTER, GLITTER_GLSL } from '../render/glitter.js';

/**
 * A cheaper snow than the piste's (SnowField): lumps by shading only, no tracks and no traced rays.
 * `reach` is how far the better snow goes that takes its place: half its width, and from where to where along.
 * `land` takes the terrain texture and bounds, for the hill seen from the village; `trod` a picture of the paths.
 */
export function snowMaterial({ land = null, trod = null, turn = null, hole = null, tilted = !!trod, reach = [0, 0, 0] } = {}) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xe6e9ee, roughness: 1 });
  const uniforms = { ...GLITTER, uLumps: { value: lumpTexture() }, uTurn: { value: turn ?? new THREE.Matrix3() }, ...(land ?? {}), ...(hole ? { uHole: hole } : {}), ...(trod ? { uTrod: { value: trod.map }, uTrodSize: { value: trod.size } } : {}) };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt; varying vec2 vSlope; ${hole ? 'uniform float uHole;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvAt = position; vSlope = -normal.xz / max(normal.y, 0.2); ${hole // out of the way of the better snow (Yard.js) while that is shown
      ? `transformed.y -= 0.7 * uHole * smoothstep(0.0, 1.5, min(${reach[0].toFixed(1)} - abs(position.x), min(position.z - ${reach[1].toFixed(1)}, ${reach[2].toFixed(1)} - position.z)));` : ''}`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vAt; varying vec2 vSlope; uniform mat3 uTurn; uniform float uLite; ${HAZE_GLSL}${DRIFT_GLSL}${GLITTER_GLSL}${LUMP_GLSL}
        ${land ? 'uniform sampler2D uTerrain; uniform vec4 uBounds; uniform float uGroomed;' : ''} ${trod ? 'uniform sampler2D uTrod; uniform vec2 uTrodSize;' : ''}
        float gH(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        float gN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gH(i), gH(i + vec2(1, 0)), f.x), mix(gH(i + vec2(0, 1)), gH(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float path = 0.0; ${trod ? 'path = texture2D(uTrod, vAt.xz / uTrodSize + 0.5).r; diffuseColor.rgb *= mix(vec3(1.0), vec3(0.80, 0.82, 0.87) * (0.94 + 0.12 * gN(vAt.xz * 5.0)), path);' : ''}`)
      .replace('#include <normal_fragment_maps>', `
        float px = max(length(dFdx(vAt.xz)), length(dFdy(vAt.xz))), e = clamp(px, 0.16, 1.5);
        vec2 at = vAt.xz ${trod ? '+ 300.0' : ''}; vec2 tip = ${tilted ? 'vSlope' : 'vec2(0.0)'}; float sun = 1.0, lump = ${trod ? '0.55 * (1.0 - 0.75 * path)' : land ? 'mix(uGroomed, 1.0, 0.5)' : '1.0'};
        ${land ? 'vec4 T = texture2D(uTerrain, (vAt.xz - uBounds.xy) / (uBounds.zw - uBounds.xy)); tip = T.gb; sun = clamp(T.a, 0.0, 1.0);' : ''}
        vec2 g = lump * vec2(lumps(at + vec2(e, 0), px) - lumps(at - vec2(e, 0), px), lumps(at + vec2(0, e), px) - lumps(at - vec2(0, e), px)) / (2.0 * e);
        float close = 1.0 - smoothstep(0.02, 0.09, px);
        if (close > 0.0) { // trodden paths are dimpled, fresh snow is finely grained
          float s = 6.0, k = close * mix(0.05, 0.16, path);
          g += k * vec2(gN(at * s + vec2(0.4, 0)) - gN(at * s - vec2(0.4, 0)), gN(at * s + vec2(0, 0.4)) - gN(at * s - vec2(0, 0.4)));
        }
        normal = normalize((viewMatrix * vec4(uTurn * normalize(vec3(-tip.x - g.x, 1.0, -tip.y - g.y)), 0.0)).xyz);`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n reflectedLight.directDiffuse *= mix(vec3(0.05, 0.07, 0.12), vec3(${land ? '0.80, 0.80, 0.84' : '1.0'}), sun);`)
      .replace('#include <opaque_fragment>', `
        float far = length(vViewPosition); vec2 cell = floor(vAt.xz * 256.0 / exp2(max(floor(log2(clamp(px, 0.002, 0.2) * 512.0)), 0.0))); float facet = gH(cell + 3.0); // crystals facing the sun, as on the piste
        outgoingLight += step(0.9955, gH(cell)) * smoothstep(0.93, 1.0, sin(facet * 60.0 + dot(vViewPosition, vec3(3.0, 5.0, 2.0)) * 2.0 / (1.0 + 0.12 * far))) * (0.5 + 1.8 * facet * facet) * vec3(1.5, 1.42, 1.29) * uAir[3].rgb * sun * (1.0 - path) * smoothstep(0.02, 0.2, luminance(reflectedLight.directDiffuse)) * (1.0 - smoothstep(14.0, 38.0, far));
        if (uLite < 0.5) outgoingLight += glitter(vAt.xz, px, (vec4(-vViewPosition, 0.0) * viewMatrix).xyz, (vec4(normal, 0.0) * viewMatrix).xyz, far) * sun * (1.0 - 0.8 * path) * smoothstep(0.02, 0.25, luminance(reflectedLight.directDiffuse));
        #include <opaque_fragment>`)
      .replace('#include <fog_fragment>', `float dist = length(vViewPosition); vec3 look = (vec4(-vViewPosition, 0.0) * viewMatrix).xyz;
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uAir[0].rgb * 1.45, 0.62 * (1.0 - 0.6 * path) * drifting(cameraPosition + look, dist));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, hazeColor(normalize(look)), hazeAt(dist));`);
  };
  mat.customProgramCacheKey = () => `snow${land ? 'L' : ''}${trod ? 'T' : ''}`;
  return mat;
}

/** The whole hill as one coarse sheet, for looking up at it from the village and down on it from the lift. */
export class FarHill {
  constructor(scene, slope, terrain, land) {
    this.terrain = terrain;
    const w = slope.cfg.width, l = slope.cfg.length, geo = new THREE.PlaneGeometry(w, l, 74, 400).rotateX(-Math.PI / 2).translate(0, 0, l / 2);
    this.mesh = new THREE.Mesh(geo, snowMaterial({ land, turn: new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(slope.rotation)) }));
    this.mesh.quaternion.copy(slope.rotation);
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false; this.mesh.userData.sheet = {};
    this.mesh.visible = false;
    scene.add(this.mesh);
  }
  rebuild() {
    if (this.version === this.terrain.version) return;
    this.version = this.terrain.version;
    const pos = this.mesh.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, this.terrain.height(pos.getX(i), pos.getZ(i)) + 0.12);
    pos.needsUpdate = true;
  }
}
