import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { TINT } from './Trees.js';
import { WIND } from './air.js';
import { LITE } from './Lite.js';

/**
 * What each run has in the air and beside it, on top of its colours (looks.js).
 *   trees   what the firs are dyed, and how much
 *   motes   what drifts by: shape (0 a round speck that shines, 1 a leaf or a scrap that turns over), two colours, how big (m), how many of all there are, how it falls and wanders (m/s), whether it shines
 *   shafts  light that falls in through the trees: its colour, how strong, m between two; `own`: it does not come from the sun
 *   ice     crystals that glow along the sides: their colour, m between two clumps
 *   end     a light far down at the end of it
 */
export const MOODS = {
  green: { trees: [2.5, 1.45, 0.18, 1.0], motes: { shape: 1, a: [1.5, 0.85, 0.16], b: [1.3, 0.5, 0.08], size: 0.128, many: 0.5, fall: 0.8, roam: 0.9 }, shafts: { c: [1.0, 0.72, 0.30], much: 1.02, every: 24 } },   // Snowdrop: golden larches, their needles coming down through the sun
  blue: { trees: [0.55, 0.95, 1.5, 0.45], motes: { shape: 0, a: [1.7, 1.15, 0.5], b: [0.6, 1.2, 2.0], size: 0.060, many: 0.8, fall: 0.15, roam: 0.5, shine: 1 }, shafts: { c: [1.0, 0.60, 0.24], much: 0.78, every: 40 } }, // Long Shadow: amber specks, and blue firs
  black: { trees: [0.62, 1.0, 1.5, 0.72], motes: { shape: 0, a: [0.9, 1.7, 2.6], b: [1.6, 2.0, 2.4], size: 0.044, many: 1, fall: 0.35, roam: 0.25, shine: 1 }, ice: { c: [0.10, 0.62, 1.35], every: 15 } },            // The Icebox: diamond dust, and ice with a light in it
  harold: { trees: [2.3, 0.28, 0.22, 0.95], motes: { shape: 1, a: [1.5, 0.16, 0.10], b: [1.6, 0.42, 0.08], size: 0.145, many: 0.45, fall: 0.9, roam: 1.3 }, shafts: { c: [1.0, 0.36, 0.22], much: 0.72, every: 40 } }, // Harold's Leap: a red wood, red leaves
  washboard: { trees: [0.34, 1.25, 1.12, 0.62], motes: { shape: 1, a: [1.8, 0.62, 0.05], b: [0.05, 1.2, 1.3], size: 0.102, many: 0.55, fall: 0.55, roam: 1.1, third: [1.7, 0.2, 0.7] } },                                 // The Washboard: a party somebody else is cleaning up after
  rope: { trees: [1.05, 0.55, 1.75, 0.70], motes: { shape: 0, a: [1.5, 0.75, 2.4], b: [0.7, 0.8, 2.4], size: 0.085, many: 0.7, fall: -0.12, roam: 0.6, shine: 1 }, shafts: { c: [0.72, 0.42, 1.0], much: 0.60, every: 44 } }, // Past the Rope: violet, and what floats there goes up
  throat: { trees: [0.20, 1.1, 1.0, 0.7], motes: { shape: 0, a: [0.25, 2.2, 1.7], b: [0.5, 1.8, 2.2], size: 0.076, many: 0.6, fall: -0.1, roam: 0.35, shine: 1 }, shafts: { c: [0.22, 0.95, 0.86], much: 0.90, every: 30, own: true }, ice: { c: [0.03, 0.95, 0.80], every: 22 }, end: [1.0, 0.86, 0.55] }, // The Throat: dark, with a light at the end of it
  quiet: { trees: [0.5, 0.75, 1.2, 0.5], motes: { shape: 0, a: [0.5, 1.4, 2.0], b: [1.4, 1.5, 1.0], size: 0.170, many: 0.12, fall: -0.03, roam: 0.7, shine: 1 } },                                                           // The Quiet Side: a few lights that nobody is holding
  forest: { trees: [0.62, 1.12, 0.62, 0.6], motes: { shape: 0, a: [1.5, 1.7, 0.5], b: [0.7, 1.7, 0.9], size: 0.062, many: 0.6, fall: 0.05, roam: 0.6, shine: 1 } },                 // the giant forest: green light, and what lives in it
  glacier: { trees: [0.6, 1.0, 1.4, 0.6], motes: { shape: 0, a: [0.8, 1.6, 2.4], b: [1.6, 2.0, 2.4], size: 0.044, many: 1, fall: 0.35, roam: 0.3, shine: 1 } },
  springs: { trees: [1.15, 1.05, 0.85, 0.35], motes: { shape: 0, a: [1.4, 1.2, 1.2], b: [1.2, 1.2, 1.4], size: 0.11, many: 0.5, fall: -0.45, roam: 0.4 } },                              // steam, going up
  burnt: { motes: { shape: 0, a: [2.6, 0.75, 0.12], b: [0.30, 0.28, 0.30], size: 0.066, many: 0.9, fall: -0.18, roam: 0.9, shine: 1 } },                                                   // embers and ash
  canyon: { trees: [1.6, 1.0, 0.6, 0.45], motes: { shape: 0, a: [1.6, 0.8, 0.45], b: [1.4, 1.0, 0.7], size: 0.050, many: 0.7, fall: 0.1, roam: 1.6 } },                                   // red dust
};
const MOTES = 1300, BOX = new THREE.Vector3(38, 16, 38), SHAFTS = 44, ICE = 96; // m round her that is full of them

export class Moods {
  constructor(scene, terrain, ground) {
    Object.assign(this, { terrain, ground }); this.k = 0; this.time = 0; this.blown = new THREE.Vector3(); this.tint = new THREE.Vector4(1, 1, 1, 0); const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
    { const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); const at = new Float32Array(MOTES * 4); for (let i = 0; i < at.length; i++) at[i] = Math.random(); g.setAttribute('own', new THREE.InstancedBufferAttribute(at, 4)); g.instanceCount = MOTES;
      this.mote = { uAt: { value: new THREE.Vector3() }, uGone: { value: new THREE.Vector3() }, uBox: { value: BOX }, uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uC: { value: new THREE.Color() }, uLook: { value: new THREE.Vector4() }, uT: { value: 0 }, uLit: { value: new THREE.Color() } }; // uLook: shape, size, how much, whether it shines
      this.motes = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.mote, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
        vertexShader: `uniform vec3 uAt, uGone, uBox, uA, uB, uC, uLit; uniform vec4 uLook; uniform float uT; attribute vec4 own; varying vec2 vQ; varying vec3 vC; varying float vK, vShine;
          void main() {
            float t = uT * (0.5 + own.w); vec3 p = own.xyz * uBox + uGone + vec3(sin(t * 0.9 + own.y * 40.0), 0.4 * sin(t * 1.3 + own.x * 50.0), cos(t * 0.7 + own.z * 60.0)) * 0.7; p = mod(p - uAt + 0.5 * uBox, uBox) - 0.5 * uBox; float far = length(p); vec3 w = uAt + p;
            float size = uLook.y * (0.55 + 0.9 * own.w); vC = own.w < 0.45 ? uA : own.w < 0.8 ? uB : uC; vK = uLook.z * smoothstep(1.2, 3.5, far) * (1.0 - smoothstep(0.30 * uBox.x, 0.49 * uBox.x, max(abs(p.x), abs(p.z)))); vQ = position.xy * 2.0; vShine = uLook.w; vec4 q = viewMatrix * vec4(w, 1.0);
            if (uLook.x > 0.5) { float a = t * 3.1 + own.x * 30.0, b = t * 2.2 + own.z * 30.0; vec3 l = vec3(position.x * 0.62, position.y, 0.0) * size; l.yz = mat2(cos(a), sin(a), -sin(a), cos(a)) * l.yz; l.xz = mat2(cos(b), sin(b), -sin(b), cos(b)) * l.xz; q = viewMatrix * vec4(w + l, 1.0); vC *= uLit * (0.55 + 0.6 * abs(sin(a))); }
            else { float tw = 0.5 + 0.5 * sin(uT * (2.0 + 5.0 * own.w) + own.x * 70.0); q.xy += position.xy * size * 5.0; vK *= 0.25 + 0.75 * tw * tw; }
            gl_Position = vK < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * q;
          }`,
        fragmentShader: `uniform vec4 uLook; varying vec2 vQ; varying vec3 vC; varying float vK, vShine; void main() { float r = length(vQ); if (uLook.x > 0.5) { if (abs(vQ.x) > 1.0 - vQ.y * vQ.y * 0.9) discard; gl_FragColor = vec4(vC * vK, vK); } else { if (r > 1.0) discard; float a = vK * (exp(-r * r * 26.0) * 1.3 + 0.16 * pow(1.0 - r, 2.5)); gl_FragColor = vec4(vC * a, 0.0); } }` }));
      this.motes.frustumCulled = false; this.motes.renderOrder = 4; }
    { const g = new THREE.PlaneGeometry(1, 1, 1, 1).translate(0, 0.5, 0); this.shaft = { uC: { value: new THREE.Color() }, uK: { value: 0 }, uWay: { value: new THREE.Vector3(0.4, 1, 0) }, uT: this.mote.uT };
      this.shafts = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ ...add, uniforms: this.shaft, side: THREE.DoubleSide,
        vertexShader: `uniform vec3 uWay; varying vec2 vQ; varying float vK, vOwn; void main() { vec4 at = instanceMatrix[3]; float wide = instanceMatrix[0].x, tall = instanceMatrix[1].y; vec3 w = at.xyz + uWay * position.y * tall, side = normalize(cross(uWay, cameraPosition - w)); w += side * position.x * wide * (1.25 - 0.45 * position.y); vQ = vec2(position.x * 2.0, position.y); vOwn = fract(at.z * 0.173) * 20.0; float far = distance(cameraPosition, at.xyz); vK = smoothstep(4.0, 16.0, far) * (1.0 - smoothstep(110.0, 170.0, far)); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
        fragmentShader: `uniform vec3 uC; uniform float uK, uT; varying vec2 vQ; varying float vK, vOwn; void main() { float x = vQ.x, rays = 0.62 + 0.38 * sin(x * 7.0 + vOwn + 0.25 * sin(uT * 0.4 + vOwn)) * sin(x * 13.0 - vOwn * 2.0 + uT * 0.13), a = pow(1.0 - x * x, 2.0) * smoothstep(0.0, 0.10, vQ.y) * pow(1.0 - vQ.y, 1.25) * rays * vK * uK; gl_FragColor = vec4(uC * a, 1.0); }` }), SHAFTS);
      this.shafts.frustumCulled = false; this.shafts.renderOrder = 3; }
    { const parts = []; for (const [x, z, h, r, tx, tz] of [[0, 0, 2.6, 0.42, 0.05, 0.1], [0.55, 0.2, 1.7, 0.30, -0.32, 0.12], [-0.5, 0.3, 1.9, 0.32, 0.30, 0.2], [0.15, -0.5, 1.3, 0.26, 0.1, -0.42], [-0.35, -0.42, 0.9, 0.22, 0.45, -0.35], [0.8, -0.35, 0.7, 0.18, -0.6, -0.3]]) { const c = mergeGeometries([new THREE.CylinderGeometry(r, r * 0.86, h * 0.72, 6, 1, true).translate(0, h * 0.36, 0), new THREE.ConeGeometry(r, h * 0.28, 6, 1, true).translate(0, h * 0.86, 0)]); c.rotateX(-tz).rotateZ(tx).translate(x, -0.25, z); parts.push(c); }
      const g = mergeGeometries(parts).toNonIndexed(); g.computeVertexNormals(); this.cold = { uC: { value: new THREE.Color() }, uK: { value: 1 } }; const mat = new THREE.MeshStandardMaterial({ color: 0xbfe4f2, roughness: 0.18, metalness: 0.05 });
      mat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uIceC: this.cold.uC, uIceK: this.cold.uK }); sh.vertexShader = 'varying vec3 vIce;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vIce = position;'); sh.fragmentShader = 'uniform vec3 uIceC; uniform float uIceK; varying vec3 vIce;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n { float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 1.6), low = 1.0 - smoothstep(0.0, 2.4, vIce.y), vein = pow(0.5 + 0.5 * sin(vIce.y * 9.0 + vIce.x * 14.0 + vIce.z * 11.0), 6.0); totalEmissiveRadiance += uIceC * uIceK * (0.22 + 0.95 * rim + 0.55 * low * low + 0.35 * vein); }'); };
      this.ice = new THREE.InstancedMesh(g, mat, ICE); this.ice.castShadow = true; this.ice.frustumCulled = false; }
    this.end = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ ...add, uniforms: { uC: { value: new THREE.Color() }, uK: { value: 0 } }, vertexShader: 'varying vec2 vQ; varying float vF; void main() { vQ = position.xy * 2.0; vec4 p = viewMatrix * modelMatrix * vec4(0.0, 0.0, 0.0, 1.0); float far = length(p.xyz); vF = smoothstep(40.0, 160.0, far); p.xy += position.xy * vec2(130.0, 100.0) * (0.75 + far / 700.0); gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform vec3 uC; uniform float uK; varying vec2 vQ; varying float vF; void main() { float r = length(vQ); if (r > 1.0) discard; gl_FragColor = vec4(uC * (0.9 * pow(1.0 - r, 3.0) + 2.6 * exp(-r * r * 34.0) + 0.3 * pow(1.0 - r, 1.2) * exp(-abs(vQ.x) * 9.0)) * uK * vF, 1.0); }' })); this.end.frustumCulled = false; this.end.renderOrder = 5;
    this.group = new THREE.Group(); this.group.add(this.motes, this.shafts, this.ice, this.end); scene.add(this.group);
  }
  rebuild(id) {
    this.run = this.id_ = null;
    const m = this.m = MOODS[id] ?? null; this.id = id; const { terrain: t, ground } = this, o = new THREE.Object3D(), p = new THREE.Vector3(), r = ((n) => () => (n = (n * 16807) % 2147483647) / 2147483647)(t.seed * 31 + 7), side = (s, w, out) => t.centre(s) + w * (t.half(s) + out); let n = 0; this.shafts.count = this.ice.count = 0; if (!m) return;
    if (m.shafts) { for (let s = 34; s < t.length - 60 && n < SHAFTS; s += m.shafts.every * (0.7 + 0.6 * r())) { const w = r() < 0.5 ? -1 : 1; ground.point(side(s, w, m.shafts.own ? -t.half(s) * r() * 1.6 : -5 + 13 * r()), s, p); o.position.copy(p); o.position.y -= 1; o.rotation.set(0, 0, 0); o.scale.set(4 + 6 * r(), 26 + 14 * r(), 1); o.updateMatrix(); this.shafts.setMatrixAt(n++, o.matrix); } this.shafts.count = n; this.shafts.instanceMatrix.needsUpdate = true; this.shaft.uC.value.setRGB(...m.shafts.c); }
    if (m.ice) { n = 0; for (const w of [-1, 1]) for (let s = 30 + 8 * w; s < t.length - 45 && n < ICE; s += m.ice.every * (0.6 + 0.8 * r())) { ground.point(side(s, w, 3.2 + 2.5 * r()), s, p); o.position.copy(p); o.rotation.set(0.12 * (r() - 0.5), r() * 6.28, -0.16 * w); o.scale.setScalar(1.2 + 2.0 * r() * r()); o.updateMatrix(); this.ice.setMatrixAt(n++, o.matrix); } this.ice.count = n; this.ice.instanceMatrix.needsUpdate = true; this.cold.uC.value.setRGB(...m.ice.c); }
    if (m.end) { ground.point(t.centre(t.length - 12), t.length - 12, p); this.end.position.copy(p); this.end.position.y += 20; this.end.material.uniforms.uC.value.setRGB(...m.end); }
    if (m.motes) { const q = m.motes; this.mote.uA.value.setRGB(...q.a); this.mote.uB.value.setRGB(...q.b); this.mote.uC.value.setRGB(...(q.third ?? q.a)); }
  }
  /** Out in the endless land it is the land that has the mood, not a run: its kind, or null for the run's own again. */
  wild(kind) {
    if (kind === (this.id_ ?? null)) return; this.run ??= { m: this.m, id: this.id }; if (!kind) { this.m = this.run.m; this.id = this.run.id; this.run = null; this.id_ = null; this.k = 0; } else { this.id_ = kind; this.id = kind; this.m = MOODS[kind]; this.k = 0; } this.paint();
  }
  paint() { const q = this.m?.motes; if (q) { this.mote.uA.value.setRGB(...q.a); this.mote.uB.value.setRGB(...q.b); this.mote.uC.value.setRGB(...(q.third ?? q.a)); } }
  /** `much`: 0 to 1 of this run's mood; `state`: the weather; `eye`: the camera's place; `sun`: the way to it; `lit`: what something white is in this light. */
  update(dt, much, state, eye, sun, lit) {
    const m = this.m; this.time += dt; this.k += ((m ? much : 0) - this.k) * (1 - Math.exp(-2.2 * dt)); const k = this.k, on = this.group.visible = !!m && k > 0.01, tint = TINT.value; const [r, g, b, a] = m?.trees ?? [1, 1, 1, 0]; tint.set(r, g, b, a * k); if (!on) return;
    const { air } = state, day = Math.min(1, (air.sun[0] + air.sun[1]) / 2) * (1 - air.night), q = m.motes, clear = 1 - Math.min(1, Math.max(0, air.thick - 1.5) / 6);
    this.mote.uT.value = this.time % 3000; if ((this.motes.visible = !!q)) { const w = WIND.value; this.blown.x = (this.blown.x + (w.x * 0.45 + q.roam * 0.3) * dt) % (BOX.x * 40); this.blown.y = (this.blown.y - q.fall * dt) % (BOX.y * 40); this.blown.z = (this.blown.z + w.z * 0.45 * dt) % (BOX.z * 40); this.mote.uGone.value.copy(this.blown); this.mote.uAt.value.copy(eye); this.mote.uLook.value.set(q.shape, q.size, k, q.shine ?? 0); this.mote.uLit.value.copy(lit); this.motes.geometry.instanceCount = Math.round(MOTES * q.many * (LITE.value ? 0.35 : 1)); }
    if ((this.shafts.visible = !!m.shafts)) { this.shaft.uK.value = k * m.shafts.much * (m.shafts.own ? 0.6 + 0.4 * (1 - air.night) : day * clear); const way = this.shaft.uWay.value; if (m.shafts.own) way.set(0.22, 1, 0.12); else way.set(sun.x, Math.max(sun.y, 0.42), sun.z); way.normalize(); this.shafts.visible = this.shaft.uK.value > 0.01; }
    this.cold.uK.value = k * (0.5 + 0.7 * air.night); this.ice.visible = !!m.ice; this.end.visible = !!m.end; this.end.material.uniforms.uK.value = k * 1.1;
  }
}
