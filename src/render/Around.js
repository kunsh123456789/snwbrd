import * as THREE from 'three';

/**
 * What can be seen all round from one spot, taken once and kept: shiny things mirror it, dull ones are tinted by the light it throws back.
 * One of its six sides a frame, so that nothing stutters; `on` when all six are there.
 */
export class Around {
  constructor(size = 128) {
    this.target = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearMipmapLinearFilter });
    this.cube = new THREE.CubeCamera(0.12, 9000, this.target); this.side = 0; this.on = false;
  }
  get texture() { return this.target.texture; }

  /** The next side of it. `hide` is what should not be in it, `behind` the colour where there is nothing, `shadows` whether they must be drawn first. True once it is complete. */
  step(renderer, scene, at, { hide = [], behind = null, shadows = true } = {}) {
    if (this.on) return true;
    const { cube } = this;
    if (!this.side) { cube.position.copy(at); cube.coordinateSystem = renderer.coordinateSystem; cube.updateCoordinateSystem(); cube.updateMatrixWorld(true); }
    const was = { target: renderer.getRenderTarget(), tone: renderer.toneMapping, clear: renderer.autoClear, back: scene.background, cast: renderer.shadowMap.autoUpdate, seen: hide.map((o) => o.visible) };
    for (const o of hide) o.visible = false;
    if (behind) scene.background = behind;
    renderer.toneMapping = THREE.NoToneMapping; renderer.autoClear = true; renderer.shadowMap.autoUpdate &&= shadows;
    this.texture.generateMipmaps = this.side === 5;      // the blurred copies, for what is not so shiny
    renderer.setRenderTarget(this.target, this.side); renderer.render(scene, cube.children[this.side]);
    renderer.setRenderTarget(was.target); renderer.toneMapping = was.tone; renderer.autoClear = was.clear; renderer.shadowMap.autoUpdate = was.cast; scene.background = was.back; hide.forEach((o, i) => { o.visible = was.seen[i]; });
    return (this.on = ++this.side === 6);
  }
  all(renderer, scene, at, how) { while (!this.step(renderer, scene, at, how)); return this; }
}

// One pixel brighter than the picture can hold, or no number at all, would spread over a whole reflection.
THREE.ShaderChunk.opaque_fragment = `outgoingLight = clamp(outgoingLight, vec3(0.0), vec3(60.0)); if (!(outgoingLight.r + outgoingLight.g + outgoingLight.b >= 0.0)) outgoingLight = vec3(0.0);\n${THREE.ShaderChunk.opaque_fragment}`;

const none = new THREE.CubeTexture();
/** What a material needs to know of it: the picture, where it was taken (w: 1 when there is one), and the walls round it, so that a reflection sits where the thing is. */
export const surroundings = () => ({ uEnv: { value: none }, uEnvAt: { value: new THREE.Vector4() }, uEnvLo: { value: new THREE.Vector3(-1e4, -1e4, -1e4) }, uEnvHi: { value: new THREE.Vector3(1e4, 1e4, 1e4) } });
export function surround(u, around, at, lo = null, hi = null) {
  u.uEnv.value = around ? around.texture : none; u.uEnvAt.value.set(at?.x ?? 0, at?.y ?? 0, at?.z ?? 0, around ? 1 : 0);
  if (lo) { u.uEnvLo.value.copy(lo); u.uEnvHi.value.copy(hi); }
}
/** `p` and `r` in the world; `rough` 0 a mirror, 1 only the general light from that side. */
export const AROUND_GLSL = `uniform samplerCube uEnv; uniform vec4 uEnvAt; uniform vec3 uEnvLo, uEnvHi;
  vec3 around(vec3 p, vec3 r, float rough) {
    r += (1.0 - step(1e-4, abs(r))) * 1e-4; vec3 far = max((uEnvHi - p) / r, (uEnvLo - p) / r); float t = clamp(min(far.x, min(far.y, far.z)), 0.0, 1e4);
    return min(textureLod(uEnv, p + r * t - uEnvAt.xyz, min(rough * 7.0, 6.0)).rgb, vec3(7.0));
  }`;
