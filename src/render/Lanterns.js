import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const MOST = 130, EVERY = 3, BIG = 1.75;            // one on every so many posts, on both sides
const AHEAD = 18, FURTHER = 22, BEHIND = 40; // m of the way before her that is lit, how much more for each step of the multiplier, and what stays lit behind her
const WARM = new THREE.Color(1.0, 0.56, 0.20), HOT = new THREE.Color(1.0, 0.20, 0.26);

/** Lanterns along the fence of a marked run. They light up before her as her combo grows, all of them once she is on fire, and go out when it is lost. */
export class Lanterns {
  constructor(scene, terrain, ground) {
    Object.assign(this, { terrain, ground }); this.at = []; this.hot = 0; this.rung = 0;
    this.lit = new THREE.InstancedBufferAttribute(new Float32Array(MOST), 1).setUsage(THREE.DynamicDrawUsage); this.look = { uTint: { value: WARM.clone() } };
    const paint = (g, glass) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.computeVertexNormals(); return g.setAttribute('aGlass', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(glass), 1)); };
    const box = (w, h, d, x, y) => paint(new THREE.BoxGeometry(w, h, d).translate(x, y, 0), 0); // on an arm that reaches over the run
    const lamp = mergeGeometries([box(0.06, 0.75, 0.06, 0, 1.5), box(0.5, 0.045, 0.045, 0.23, 1.85), box(0.012, 0.13, 0.012, 0.44, 1.78), paint(new THREE.ConeGeometry(0.17, 0.12, 4, 1).rotateY(Math.PI / 4).translate(0.44, 1.69, 0), 0), paint(new THREE.CylinderGeometry(0.105, 0.075, 0.25, 4, 1).rotateY(Math.PI / 4).translate(0.44, 1.505, 0), 1), box(0.15, 0.03, 0.15, 0.44, 1.37), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => paint(new THREE.BoxGeometry(0.018, 0.27, 0.018).translate(0.44 + 0.066 * a, 1.505, 0.066 * b), 0))]);
    lamp.translate(0, -1.15, 0).scale(BIG, BIG * 0.92, BIG).translate(0, 1.15, 0); lamp.setAttribute('aLit', this.lit);
    const mat = new THREE.MeshStandardMaterial({ color: 0x2b211c, roughness: 0.6 });
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uTint = this.look.uTint; sh.vertexShader = 'attribute float aGlass, aLit; varying vec2 vLamp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLamp = vec2(aGlass, aLit);');
      sh.fragmentShader = 'varying vec2 vLamp; uniform vec3 uTint;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if (vLamp.x > 0.5) diffuseColor.rgb = vec3(0.30, 0.27, 0.22);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += step(0.5, vLamp.x) * vLamp.y * (uTint * 3.4 + 0.5);');
    };
    const make = (g, m, order = 0) => { const o = new THREE.InstancedMesh(g, m, MOST); o.count = 0; o.frustumCulled = false; o.renderOrder = order; scene.add(o); return o; };
    this.lamps = make(lamp, mat); this.lamps.castShadow = true;
    const glow = (pool) => {
      const g = new THREE.PlaneGeometry(1, 1); if (pool) g.rotateX(-Math.PI / 2); g.setAttribute('aLit', this.lit);
      return make(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.look, polygonOffset: pool, polygonOffsetFactor: -4, polygonOffsetUnits: -40,
        vertexShader: `attribute float aLit; varying float vLit; varying vec2 vAt; void main() { vLit = aLit; vAt = ${pool ? 'position.xz' : 'position.xy'} * 2.0; ${pool ? 'vec4 at = viewMatrix * instanceMatrix * vec4(position, 1.0); float far = length(at.xyz); at.xyz *= 1.0 - min(0.5, (1.6 + 0.10 * far) / far); gl_Position = projectionMatrix * at;' : 'vec4 at = viewMatrix * vec4(instanceMatrix[3].xyz, 1.0); at.xy += position.xy * max(4.2, 0.075 * -at.z); at.z += 0.5; gl_Position = projectionMatrix * at;'} if (aLit < 0.01) gl_Position = vec4(0.0, 0.0, 2.0, 1.0); }`,
        fragmentShader: `uniform vec3 uTint; varying float vLit; varying vec2 vAt; void main() { float r = length(vAt); if (r > 1.0) discard; float k = ${pool ? '0.62 * pow(1.0 - r * r, 2.0) / (1.0 + 6.0 * r * r)' : '0.20 * pow(1.0 - r, 2.5) + 1.1 * exp(-r * r * 110.0)'}; gl_FragColor = vec4(uTint * k * vLit, 1.0); }` }), 5);
    };
    this.pools = glow(true); this.halos = glow(false);
  }
  rebuild() {
    const o = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); this.at = []; this.lit.array.fill(0);
    this.terrain.rails().forEach((posts, side) => { for (let i = side ? 5 : 3; i < posts.length - 1 && this.at.length < MOST; i += EVERY) {
      const [x, s] = posts[i], n = this.at.length, inward = side ? -1 : 1, p = this.ground.point(x, s, a), at = { x: p.x, z: p.z, s, side: -inward, lit: 0, want: 0 }; this.at.push(at);
      o.position.copy(p); o.quaternion.identity(); o.rotation.set(0, side ? Math.PI : 0, 0); o.scale.setScalar(1); o.updateMatrix(); this.lamps.setMatrixAt(n, o.matrix);
      const down = this.ground.point(x + inward * 1.6, s, new THREE.Vector3()); this.ground.point(x + inward * 2.4, s, b).sub(p); this.ground.point(x, s + 2, c).sub(p); up.crossVectors(c, b).normalize(); if (up.y < 0) up.negate();
      o.position.copy(down).addScaledVector(up, 0.32); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up); o.scale.setScalar(11); o.updateMatrix(); this.pools.setMatrixAt(n, o.matrix);
      o.position.set(p.x + inward * 0.44 * BIG, p.y + 1.15 + 0.355 * BIG * 0.92, p.z); o.quaternion.identity(); o.scale.setScalar(1); o.updateMatrix(); this.halos.setMatrixAt(n, o.matrix);
    } });
    for (const m of [this.lamps, this.pools, this.halos]) { m.count = this.at.length; m.instanceMatrix.needsUpdate = true; }
  }
  /** `times`: what her combo is multiplied by, 1 without one; `s` where she is; `lost`: it has just been spoilt; `night`: 0 to 1. Returns those that have just come on. */
  update(dt, { times = 1, s = 0, hot = false, lost = false, night = 0 }) {
    if (!this.at.length) return []; const far = times > 1 ? (hot ? 400 : AHEAD + FURTHER * (times - 1)) : 0, on = [], dim = 0.2 * night; if (lost) this.lost = 0.5; this.lost = Math.max(0, (this.lost ?? 0) - dt);
    this.hot += ((hot ? 1 : 0) - this.hot) * (1 - Math.exp(-4 * dt)); this.look.uTint.value.copy(WARM).lerp(HOT, this.hot); this.t = (this.t ?? 0) + dt;
    this.at.forEach((l, i) => {
      const d = l.s - s, lit = far > 0 && d < far && d > -BEHIND; if (lit && !l.on && (l.wait = (l.wait ?? 0.006 * Math.max(0, d)) - dt) <= 0) { l.on = true; on.push(l); } if (!lit) { l.on = false; l.wait = undefined; }
      const want = l.on ? 1 + 0.35 * this.hot : dim, k = want > l.lit ? 9 : this.lost ? 12 : 0.7; l.lit += (want - l.lit) * (1 - Math.exp(-k * dt));
      this.lit.array[i] = l.lit < 0.012 ? 0 : l.lit * (0.95 + 0.05 * Math.sin(this.t * 7 + i * 2.3));
    });
    this.lit.needsUpdate = true; return on;
  }
}
