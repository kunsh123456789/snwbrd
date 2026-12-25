import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SnowFX } from '../render/SnowFX.js';
import { Forest, standing } from '../render/Trees.js';
import { rockGeometry } from '../render/Scenery.js';
import { surface } from '../render/surfaces.js';
import { snowMaterial } from '../resort/snow.js';
import { BOX, DUST_GLSL, WILD_GLSL, cragGlsl, outside, shift, sitesRound } from './land.js';
import { TOLD, cardOf } from './sites.js';
import { RIDE_Y } from '../resort/runs.js';
import { jumpsNear, heightAt } from './Wild.js';

const SEEN = 380, CHUNK = 32, AGAIN = 20;               // m to the last fir that is drawn as one; m of a patch; m she goes before the woods are looked through again
const FINE = 4, EVEN = 128, GROW = 1.07, WIDE = 2700;   // m between the corners of the far land close by, and how far that goes; how they spread; m to its end
const STAKES = 80;                                      // poles at once

function axis() { const out = [0]; let step = FINE, x = 0; while (x < WIDE) { if (x >= EVEN) step *= GROW; out.push(x += step); } return [...out.slice(1).reverse().map((v) => -v), ...out]; }

/** A tree after a fire: a black pole, a few stumps of branches, and red still in it here and there. */
function snag() {
  const parts = [], put = (g, c) => { g = g.toNonIndexed(); g.deleteAttribute('uv'); const n = g.attributes.position.count, col = new Float32Array(n * 3), q = new THREE.Color(c); for (let i = 0; i < n; i += 3) { const k = 0.7 + 0.6 * Math.abs(Math.sin(i * 12.9 + parts.length)); for (let j = 0; j < 3; j++) col.set([q.r * k, q.g * k, q.b * k], (i + j) * 3); } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); parts.push(g); };
  put(new THREE.CylinderGeometry(0.05, 0.2, 3.6, 7, 4).translate(0, 1.7, 0), '#1b181b'); put(new THREE.ConeGeometry(0.06, 0.5, 5).rotateZ(0.2).translate(-0.03, 3.6, 0), '#2a2426'); put(new THREE.CylinderGeometry(0.21, 0.25, 0.3, 7).translate(0, 0.12, 0), '#3a2622');
  for (let i = 0; i < 8; i++) { const a = i * 2.4, l = 0.85 - 0.07 * i, y = 1.1 + i * 0.3; put(new THREE.CylinderGeometry(0.012, 0.04, l, 5).translate(0, l / 2, 0).rotateZ(-1.05).rotateY(a).translate(0, y, 0), i % 3 ? '#211d20' : '#342a29'); }
  const g = mergeGeometries(parts); g.computeVertexNormals(); return g;
}

/** Everything there is to see outside the village: the snow round her, the land beyond it as far as the mountains, firs, rocks, and the poles at the jumps. */
export class WildView {
  constructor({ scene, wild, scenery, riderView, renderer, sun, yard, bumps }) {
    Object.assign(this, { scene, wild, scenery, at: new THREE.Vector3(1e9, 0, 0), near: { value: new THREE.Vector4(1, 1, 0, 0) } });
    this.fx = new SnowFX(scene, riderView, wild.slope, renderer, sun, wild.map, wild.bumps, null, yard.field); // her tracks run on from the village
    this.fx.snowfall.object.visible = false; this.fx.field.base.removeFromParent(); this.fx.show(false);
    this.buildFar(); scenery.clear.value = this.near.value;
    this.forest = new Forest(scene, 5200);
    const rock = surface('stone'); this.rocks = [1, 2, 3].map((n) => { const m = new THREE.InstancedMesh(rockGeometry(n * 5.1, 5), rock, 90); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); return m; });
    this.black = new THREE.InstancedMesh(snag(), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 }), 900); this.black.castShadow = true; this.black.frustumCulled = false; this.black.count = 0; scene.add(this.black); // what the fire has left standing
    const pole = new THREE.CylinderGeometry(0.035, 0.045, 1.9, 7).translate(0, 0.75, 0), stripe = new THREE.MeshStandardMaterial({ color: 0xff6a1f, roughness: 0.5, emissive: 0xff5a14, emissiveIntensity: 0.25 });
    this.stakes = new THREE.InstancedMesh(pole, stripe, STAKES); this.stakes.castShadow = true; this.stakes.frustumCulled = false; this.stakes.count = 0; scene.add(this.stakes);
  }

  /** The land as far as the mountains: a sheet that goes along with her, finer close by, shaped on the graphics card by the sums in land.js. */
  buildFar() {
    const xs = axis(), n = xs.length, pos = new Float32Array(n * n * 3), cell = new Float32Array(n * n), index = [];
    const gap = xs.map((x, i) => Math.max(x - (xs[i - 1] ?? x), (xs[i + 1] ?? x) - x));
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; pos.set([xs[i], 0, xs[j]], k * 3); cell[k] = Math.max(gap[i], gap[j]); if (i && j) index.push(k - n - 1, k - 1, k - n, k - n, k - 1, k); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pos.length).map((_, i) => +(i % 3 === 1)), 3)); geo.setAttribute('cell', new THREE.BufferAttribute(cell, 1)); geo.setIndex(index);
    this.told = { uSite: { value: Array.from({ length: TOLD }, () => new THREE.Vector4(0, 0, 0, 0)) }, uSiteWay: { value: Array.from({ length: TOLD }, () => new THREE.Vector4(1, 0, 0, 0)) }, uHoles: { value: [new THREE.Vector4(), new THREE.Vector4()] } }; this.mid = { value: new THREE.Vector2() }; this.wide = { value: SEEN };
    const mat = snowMaterial({ tilted: true }), base = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh) => {
      base(sh); Object.assign(sh.uniforms, { uMid: this.mid, uNear: this.near, uAway: this.scenery.away, uSeen: this.wide, ...this.told });
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\nattribute float cell; uniform vec2 uMid; uniform vec4 uNear; uniform float uAway; varying float vOut, vWood, vFlow; varying vec4 vLand; ${WILD_GLSL}`)
        .replace('vAt = position; vSlope = -normal.xz / max(normal.y, 0.2);', `
          vec2 w = position.xz + uMid; vOut = wOutside(w); float h = wGround(w, vOut, cell), e = max(cell * 0.5, 2.0);
          vAt = vec3(w.x, h, w.y); vSlope = vec2(wGround(w + vec2(e, 0.0), wOutside(w + vec2(e, 0.0)), cell) - wGround(w - vec2(e, 0.0), wOutside(w - vec2(e, 0.0)), cell), wGround(w + vec2(0.0, e), wOutside(w + vec2(0.0, e)), cell) - wGround(w - vec2(0.0, e), wOutside(w - vec2(0.0, e)), cell)) / (2.0 * e);
          vLand = wRegion(w, vOut); vWood = wForest; vFlow = 0.0; if (cell < 14.0) { vec2 q = w - vec2(0.0, ${((BOX.z0 + BOX.z1) / 2).toFixed(3)}); vFlow = (1.0 - vLand.w) * wRiver(w, vOut, atan(q.x, q.y), length(q)).y; } for (int i = 0; i < ${TOLD}; i++) { float own = smoothstep(uSite[i].z, uSite[i].z * 0.72, distance(w, uSite[i].xy)); if (uSite[i].z > 0.0) { vFlow *= 1.0 - own; vWood *= 1.0 - own; vLand *= 1.0 - 0.6 * own; } }
          h -= 30.0 * (1.0 - max(uAway, max(smoothstep(20.0, 50.0, wPiste(w)), smoothstep(715.0, 735.0, w.y)))); // the shoulders of the hill are the mountains' (Scenery.js)
          vec2 inner = min(w - uNear.xy, uNear.zw - w);
          h -= 0.12 + 3.0 * smoothstep(0.0, 8.0, min(inner.x, inner.y)) + 14.0 * smoothstep(0.0, 6.0, -wVillage(w)); // under the better snow
          transformed = vec3(position.x, h, position.z);`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying float vOut, vWood, vFlow; varying vec4 vLand; uniform float uSeen; uniform vec4 uHoles[2]; ${WILD_GLSL.replace(/float hillside[^\n]*\n/, 'float hillside(float z) { return 0.0; }\n')}\n float wOne(vec2 p) { return wNoise(p, 1.0, 71u) + 0.5; } ${DUST_GLSL}${cragGlsl('wOne')}`)
        .replace('float path = 0.0;', `float path = 0.0; for (int i = 0; i < 2; i++) if (distance(vAt.xzy, uHoles[i].xyz) < uHoles[i].w) discard; { float wide = max(length(dFdx(vAt.xz)), length(dFdy(vAt.xz))), icy = max(max(wIce(vAt.xz, vOut) * (1.0 - vLand.y), vFlow), vLand.x * 0.85 * smoothstep(-0.05, 0.1, wNoise(vAt.xz, 46.0, 21u))); if (wide < 14.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.57, 0.71), icy * (1.0 - smoothstep(6.0, 14.0, wide)));
            vec4 stone = crag(vAt.xz, vAt.y, 1.25 * length(vSlope)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.76, 0.86), 0.35 * vLand.x); diffuseColor.rgb = dusted(diffuseColor.rgb, vLand.zw, gN(vAt.xz * 0.35) * 0.6 + gN(vAt.xz * 1.7) * 0.4); diffuseColor.rgb = mix(diffuseColor.rgb, stone.rgb * mix(vec3(1.0), vec3(2.3, 0.92, 0.60), vLand.w), stone.a * (1.0 - smoothstep(10.0, 40.0, wide))); // the woods that are too far off to draw a tree at a time
            float off = length(vViewPosition), here = smoothstep(uSeen * 0.72, uSeen * 1.05, off);
            if (here > 0.0) { float px = max(length(dFdx(vAt.xz)), length(dFdy(vAt.xz))), thick = mix(wWoods(vAt.xz, vOut) * (1.0 - 0.9 * vLand.x) * (1.0 - 0.55 * vLand.y) * (1.0 - 0.7 * vLand.w) * (1.0 - vFlow), 1.0, vWood), one = mix(smoothstep(0.42, 0.62, gN(vAt.xz * 0.24) * 0.6 + gN(vAt.xz * 0.61) * 0.4), 0.55, smoothstep(2.0, 9.0, px));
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
  /** The card is told of the places round here, and where the mouths of a cave are. */
  places(x, z) {
    const { uSite, uSiteWay } = this.told, near = this.sites = sitesRound(x, z, 2600).slice(0, TOLD);
    for (let i = 0; i < TOLD; i++) { const s = near[i]; if (s) { uSite.value[i].set(s.x, s.z, s.r, s.y); uSiteWay.value[i].set(s.dir.x, s.dir.z, s.slope, cardOf(s.kind)); } else uSite.value[i].set(0, 0, 0, 0); }
  }
  /** `two`: [[x, y, z], [x, y, z]], or null; `r`: how wide. The better snow has its own measure of where things are. */
  holes(two, r) { for (let i = 0; i < 2; i++) { const p = two?.[i]; for (const [u, z0, y0] of [[this.told.uHoles, 0, 0], [this.fx.field.uniforms.uHoles, BOX.z0, RIDE_Y]]) if (p) u.value[i].set(p[0], p[2] - z0, p[1] - y0, r); else u.value[i].set(0, 0, 0, 0); } }
  woods(x, z) {
    this.places(x, z);
    this.at.set(x, 0, z); const { wild } = this, firs = [], n = Math.ceil(SEEN / CHUNK), I = Math.floor(x / CHUNK), J = Math.floor(z / CHUNK), o = this.o ??= new THREE.Object3D(); for (const m of this.rocks) m.count = 0; let burnt = 0;
    for (let j = J - n; j <= J + n; j++) for (let i = I - n; i <= I + n; i++) {
      const far = Math.hypot((i + 0.5) * CHUNK - x, (j + 0.5) * CHUNK - z); if (far > SEEN) continue;
      wild.patch(i, j).forEach((t, k) => {
        if (t.down) return; if (t.burnt) { if (burnt < 900 && far < 330) { o.position.set(t.x, t.y - 0.1, t.z); o.rotation.set(0.10 * Math.sin(t.turn * 7), t.turn, 0.10 * Math.cos(t.turn * 5)); o.scale.set(t.size, t.size * 1.25, t.size); o.updateMatrix(); t.drawn = [this.black, burnt]; this.black.setMatrixAt(burnt++, o.matrix); } return; } if (t.kind === 'tree') { if (!t.stands) { o.position.set(t.x, t.y - 0.05, t.z); o.rotation.set(0, t.turn, 0); o.scale.setScalar(t.size); o.updateMatrix(); t.stands = Object.assign(standing(o.matrix.clone()), { i: ((i * 7 + j * 13) & 1023) + k }); } t.stands.gone = false; firs.push(t.stands); return; }
        const m = this.rocks[(i + j + k) % 3 & 3] ?? this.rocks[0]; if (far > 240 || m.count >= m.instanceMatrix.count) return;
        o.position.set(t.x, t.y + 0.28 * t.size, t.z); o.rotation.set(0, t.turn, 0); o.scale.setScalar(t.size); o.updateMatrix(); t.drawn = [m, m.count]; m.setMatrixAt(m.count++, o.matrix);
      });
    }
    this.black.count = burnt; this.black.instanceMatrix.needsUpdate = true; for (const m of this.rocks) m.instanceMatrix.needsUpdate = true; this.forest.show(firs); wild.prune(x, z, SEEN + 120);
    let c = 0; o.scale.setScalar(1); o.rotation.set(0, 0, 0);
    for (const f of jumpsNear(x, z, 260)) if (f.type !== 'waves' && f.type !== 'roller') for (const s of [-1, 1]) for (const back of f.type === 'kicker' ? [0.4, f.run * 0.7] : [1]) { if (c >= STAKES) break; const w = s * (f.half + 0.5), px = f.x + f.dir.z * w - f.dir.x * back, pz = f.z - f.dir.x * w - f.dir.z * back; o.position.set(px, heightAt(px, pz), pz); o.updateMatrix(); this.stakes.setMatrixAt(c++, o.matrix); }
    this.stakes.count = c; this.stakes.instanceMatrix.needsUpdate = true;
  }
}

