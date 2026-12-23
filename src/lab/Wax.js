import * as THREE from 'three';

export const CELLS = 12, ENDS = 0.78;     // stretches of the board from nose to tail, and how far each end is from the middle, m
const PASSES = 3;                         // how often a stretch has to be gone over
const LONG = (2 * ENDS) / CELLS;
const cellOf = (z) => THREE.MathUtils.clamp(Math.floor((ENDS - z) / LONG), 0, CELLS - 1);

/** How well each stretch of the board has been waxed, 0 to 1, nose first; and what that looks like on the deck. */
export class Wax {
  constructor() { this.cells = new Array(CELLS).fill(0); this.bytes = new Uint8Array(CELLS); this.map = new THREE.DataTexture(this.bytes, CELLS, 1, THREE.RedFormat); this.map.minFilter = this.map.magFilter = THREE.LinearFilter; this.dull = { value: 0 }; this.fill(0); }
  get n() { return this.cells.reduce((a, c) => a + c, 0) / CELLS; }
  get done() { return this.cells.every((c) => c >= 1); }
  fill(u) { this.cells.fill(u); this.draw(); }
  /** Rubbed from `a` to `b` along the board (m, + to the nose), and `side` m across it. */
  rub(a, b, side = 0) {
    const tip = (z) => (Math.abs(z) > 0.7 ? Math.sign(z) * ENDS : z), lo = tip(Math.min(a, b)), hi = tip(Math.max(a, b)), { cells } = this; // the very ends are hard to hit
    for (let i = 0; i < CELLS; i++) { const top = ENDS - i * LONG, over = Math.min(hi, top) - Math.max(lo, top - LONG); if (over > 0) cells[i] = Math.min(1, cells[i] + over / LONG / PASSES); }
    const here = cellOf(b); cells[here] = Math.min(1, cells[here] + side / LONG / PASSES);
    for (let i = 0; i < CELLS; i++) if (cells[i] > 0.94) cells[i] = 1; // near enough
    this.draw();
  }
  /** The middle of the driest stretch, the one nearest to `z` if there are several. */
  driest(z = ENDS) { let best = 0, least = Infinity; this.cells.forEach((c, i) => { const v = c + 0.08 * Math.abs(ENDS - (i + 0.5) * LONG - z); if (c < 1 && v < least) { least = v; best = i; } }); return ENDS - (best + 0.5) * LONG; }
  draw() { this.cells.forEach((c, i) => { this.bytes[i] = Math.round(255 * c); }); this.map.needsUpdate = true; }

  /** On the deck: dry is chalky while it is being worked on (`dull`), waxed mirrors the lamp. `tip`: what the board's own metres are measured in. */
  coat(deck, tip) {
    tip.updateWorldMatrix(true, true); const back = tip.matrixWorld.clone().invert(), m = new THREE.Matrix4(), v = new THREE.Vector3();
    deck.traverse((o) => {
      if (!o.isMesh || o.userData.waxed) return; o.userData.waxed = true;
      const p = o.geometry.attributes.position, at = new Float32Array(p.count); m.multiplyMatrices(back, o.matrixWorld);
      for (let i = 0; i < p.count; i++) at[i] = 0.5 - v.fromBufferAttribute(p, i).applyMatrix4(m).z / (2 * ENDS);
      o.geometry.setAttribute('aWax', new THREE.BufferAttribute(at, 1));
      const mat = o.material = o.material.clone(); mat.customProgramCacheKey = () => 'waxed';
      mat.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, { uWax: { value: this.map }, uDull: this.dull });
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aWax; varying float vWax;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWax = aWax;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWax; uniform sampler2D uWax; uniform float uDull;')
          .replace('#include <color_fragment>', '#include <color_fragment>\nfloat wax = texture2D(uWax, vec2(vWax, 0.5)).r;\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.6, 0.61, 0.6), 0.6 * uDull * (1.0 - wax));')
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.16, wax);')
          .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.18, wax);');
      };
    });
  }
}
