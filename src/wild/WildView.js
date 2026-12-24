import * as THREE from 'three';
import { SnowFX } from '../render/SnowFX.js';
import { Forest, standing } from '../render/Trees.js';
import { rockGeometry } from '../render/Scenery.js';
import { surface } from '../render/surfaces.js';
import { snowMaterial } from '../resort/snow.js';
import { BOX, WILD_GLSL, cragGlsl, outside, shift } from './land.js';
import { jumpsNear, heightAt } from './Wild.js';

const SEEN = 380, CHUNK = 32, AGAIN = 20;               // m to the last fir that is drawn as one; m of a patch; m she goes before the woods are looked through again
const FINE = 4, EVEN = 128, GROW = 1.07, WIDE = 2700;   // m between the corners of the far land close by, and how far that goes; how they spread; m to its end
const STAKES = 80;                                      // poles at once

function axis() { const out = [0]; let step = FINE, x = 0; while (x < WIDE) { if (x >= EVEN) step *= GROW; out.push(x += step); } return [...out.slice(1).reverse().map((v) => -v), ...out]; }

/** Everything there is to see outside the village: the snow round her, the land beyond it as far as the mountains, firs, rocks, and the poles at the jumps. */
export class WildView {
  constructor({ scene, wild, scenery, riderView, renderer, sun, yard, bumps }) {
    Object.assign(this, { scene, wild, scenery, at: new THREE.Vector3(1e9, 0, 0), near: { value: new THREE.Vector4(1, 1, 0, 0) } });
    this.fx = new SnowFX(scene, riderView, wild.slope, renderer, sun, wild.map, wild.bumps, null, yard.field); // her tracks run on from the village
    this.fx.snowfall.object.visible = false; this.fx.field.base.removeFromParent(); this.fx.show(false);
    this.buildFar(); scenery.clear.value = this.near.value;
    this.forest = new Forest(scene, 5200);
    const rock = surface('stone'); this.rocks = [1, 2, 3].map((n) => { const m = new THREE.InstancedMesh(rockGeometry(n * 5.1, 5), rock, 90); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); return m; });
    const pole = new THREE.CylinderGeometry(0.035, 0.045, 1.9, 7).translate(0, 0.75, 0), stripe = new THREE.MeshStandardMaterial({ color: 0xff6a1f, roughness: 0.5, emissive: 0xff5a14, emissiveIntensity: 0.25 });
    this.stakes = new THREE.InstancedMesh(pole, stripe, STAKES); this.stakes.castShadow = true; this.stakes.frustumCulled = false; this.stakes.count = 0; scene.add(this.stakes);
  }

  /** The land as far as the mountains: a sheet that goes along with her, finer close by, shaped on the graphics card by the sums in land.js. */
  buildFar() {
    const xs = axis(), n = xs.length, pos = new Float32Array(n * n * 3), cell = new Float32Array(n * n), index = [];
    const gap = xs.map((x, i) => Math.max(x - (xs[i - 1] ?? x), (xs[i + 1] ?? x) - x));
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; pos.set([xs[i], 0, xs[j]], k * 3); cell[k] = Math.max(gap[i], gap[j]); if (i && j) index.push(k - n - 1, k - 1, k - n, k - n, k - 1, k); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pos.length).map((_, i) => +(i % 3 === 1)), 3)); geo.setAttribute('cell', new THREE.BufferAttribute(cell, 1)); geo.setIndex(index);
    this.mid = { value: new THREE.Vector2() }; this.wide = { value: SEEN };
    const mat = snowMaterial({ tilted: true }), base = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh) => {
      base(sh); Object.assign(sh.uniforms, { uMid: this.mid, uNear: this.near, uAway: this.scenery.away, uSeen: this.wide });
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\nattribute float cell; uniform vec2 uMid; uniform vec4 uNear; uniform float uAway; varying float vOut; ${WILD_GLSL}`)
        .replace('vAt = position; vSlope = -normal.xz / max(normal.y, 0.2);', `
          vec2 w = position.xz + uMid; vOut = wOutside(w); float h = wGround(w, vOut, cell), e = max(cell * 0.5, 2.0);
          vAt = vec3(w.x, h, w.y); vSlope = vec2(wGround(w + vec2(e, 0.0), wOutside(w + vec2(e, 0.0)), cell) - wGround(w - vec2(e, 0.0), wOutside(w - vec2(e, 0.0)), cell), wGround(w + vec2(0.0, e), wOutside(w + vec2(0.0, e)), cell) - wGround(w - vec2(0.0, e), wOutside(w - vec2(0.0, e)), cell)) / (2.0 * e);
          h -= 30.0 * (1.0 - max(uAway, max(smoothstep(20.0, 50.0, wPiste(w)), smoothstep(715.0, 735.0, w.y)))); // the shoulders of the hill are the mountains' (Scenery.js)
          vec2 inner = min(w - uNear.xy, uNear.zw - w);
          h -= 0.12 + 3.0 * smoothstep(0.0, 8.0, min(inner.x, inner.y)) + 14.0 * smoothstep(0.0, 6.0, -wVillage(w)); // under the better snow
          transformed = vec3(position.x, h, position.z);`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying float vOut; uniform float uSeen; ${WILD_GLSL.replace(/float hillside[^\n]*\n/, 'float hillside(float z) { return 0.0; }\n')}\n float wOne(vec2 p) { return wNoise(p, 1.0, 71u) + 0.5; } ${cragGlsl('wOne')}`)
        .replace('float path = 0.0;', `float path = 0.0; { float wide = max(length(dFdx(vAt.xz)), length(dFdy(vAt.xz))), icy = wIce(vAt.xz, vOut); if (wide < 14.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.57, 0.71), icy * (1.0 - smoothstep(6.0, 14.0, wide)));
            vec4 stone = crag(vAt.xz, vAt.y, 1.25 * length(vSlope)); diffuseColor.rgb = mix(diffuseColor.rgb, stone.rgb, stone.a * (1.0 - smoothstep(10.0, 40.0, wide))); // the woods that are too far off to draw a tree at a time
            float off = length(vViewPosition), here = smoothstep(uSeen * 0.72, uSeen * 1.05, off);
            if (here > 0.0) { float px = max(length(dFdx(vAt.xz)), length(dFdy(vAt.xz))), thick = wWoods(vAt.xz, vOut), one = mix(smoothstep(0.42, 0.62, gN(vAt.xz * 0.24) * 0.6 + gN(vAt.xz * 0.61) * 0.4), 0.55, smoothstep(2.0, 9.0, px));
              diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.075, 0.115, 0.115), here * thick * one * 0.86); } }`);
    };
    mat.customProgramCacheKey = () => 'snowWild';
    this.far = new THREE.Mesh(geo, mat); this.far.frustumCulled = false; this.far.userData.sheet = { round: true }; this.scene.add(this.far);
  }

  /** `p`: where she is; `out`: she is outside; `hill`: she is up on the run, or on her way there. */
  update(p, out, hill, foot = false) { // `foot`: she is up on the summit, walking
    const { wild, near, fx } = this, d = outside(p.x, p.z), show = out || (!hill && Math.min(BOX.x - Math.abs(p.x), BOX.z1 - p.z) < 70);
    if (!hill) wild.terrain.follow(p.x, p.z - BOX.z0, out ? 2 : 1);
    const ready = show && wild.terrain.shown > 2; if (fx.field.mesh.visible !== ready) fx.show(ready);
    if (ready) { const b = wild.terrain.bounds; near.value.set(b[0], b[1] + BOX.z0, b[2], b[3] + BOX.z0); if (!out || foot) fx.settle(0, p); } else near.value.set(1, 1, 0, 0);
    const mx = hill ? 0 : p.x, mz = hill ? 900 : p.z; this.mid.value.set(Math.round(mx / FINE) * FINE, Math.round(mz / FINE) * FINE); this.far.position.set(this.mid.value.x, 0, this.mid.value.y);
    const { shift: move, away } = this.scenery; shift(p.x, p.z, move.value); if (hill) move.value.set(0, 0, 0); away.value = out ? THREE.MathUtils.smoothstep(d, 40, 140) : 0; this.scenery.stones.visible = away.value < 0.6;
    if (hill) { mx === this.at.x || this.woods(mx, mz); return; }
    if (Math.hypot(p.x - this.at.x, p.z - this.at.z) > AGAIN) this.woods(p.x, p.z);
  }
  woods(x, z) {
    this.at.set(x, 0, z); const { wild } = this, firs = [], n = Math.ceil(SEEN / CHUNK), I = Math.floor(x / CHUNK), J = Math.floor(z / CHUNK), o = this.o ??= new THREE.Object3D(); for (const m of this.rocks) m.count = 0;
    for (let j = J - n; j <= J + n; j++) for (let i = I - n; i <= I + n; i++) {
      const far = Math.hypot((i + 0.5) * CHUNK - x, (j + 0.5) * CHUNK - z); if (far > SEEN) continue;
      wild.patch(i, j).forEach((t, k) => {
        if (t.down) return; if (t.kind === 'tree') { if (!t.stands) { o.position.set(t.x, t.y - 0.05, t.z); o.rotation.set(0, t.turn, 0); o.scale.setScalar(t.size); o.updateMatrix(); t.stands = Object.assign(standing(o.matrix.clone()), { i: ((i * 7 + j * 13) & 1023) + k }); } t.stands.gone = false; firs.push(t.stands); return; }
        const m = this.rocks[(i + j + k) % 3 & 3] ?? this.rocks[0]; if (far > 240 || m.count >= m.instanceMatrix.count) return;
        o.position.set(t.x, t.y + 0.28 * t.size, t.z); o.rotation.set(0, t.turn, 0); o.scale.setScalar(t.size); o.updateMatrix(); t.drawn = [m, m.count]; m.setMatrixAt(m.count++, o.matrix);
      });
    }
    for (const m of this.rocks) m.instanceMatrix.needsUpdate = true; this.forest.show(firs); wild.prune(x, z, SEEN + 120);
    let c = 0; o.scale.setScalar(1); o.rotation.set(0, 0, 0);
    for (const f of jumpsNear(x, z, 260)) if (f.type !== 'waves' && f.type !== 'roller') for (const s of [-1, 1]) for (const back of f.type === 'kicker' ? [0.4, f.run * 0.7] : [1]) { if (c >= STAKES) break; const w = s * (f.half + 0.5), px = f.x + f.dir.z * w - f.dir.x * back, pz = f.z - f.dir.x * w - f.dir.z * back; o.position.set(px, heightAt(px, pz), pz); o.updateMatrix(); this.stakes.setMatrixAt(c++, o.matrix); }
    this.stakes.count = c; this.stakes.instanceMatrix.needsUpdate = true;
  }
}

