import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { surface } from './surfaces.js';

const MAX = 320, EVERY_FLAG = 3;

/** The rails and flags down both sides of a marked run. Their solid parts are in `sim/Obstacles.js`. */
export class Rails {
  constructor(scene, slope, terrain, ground) {
    Object.assign(this, { slope, terrain, ground });
    this.time = { value: 0 }; this.her = { value: new THREE.Vector4(1e6, 0, 0, 0) }; // where she is and how fast: the flags whip as she goes by
    const make = (geo, mat, cast = true) => { const m = new THREE.InstancedMesh(geo, mat, MAX * (geo.userData.per ?? 1)); m.count = 0; m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
    this.post = make(new RoundedBoxGeometry(0.14, 1.5, 0.14, 1, 0.018).translate(0, 0.45, 0), surface('wood', { grain: 'y' }));
    const bar = new RoundedBoxGeometry(0.07, 0.15, 1, 1, 0.014), cap = new THREE.CylinderGeometry(0.052, 0.052, 1, 6, 10, true).rotateX(Math.PI / 2).scale(1, 1.15, 1).translate(0, 0.066, 0), hat = new THREE.SphereGeometry(0.092, 8, 5).scale(1, 0.72, 1).translate(0, 1.2, 0);
    const bolt = mergeGeometries([-1, 1].map((x) => new THREE.CylinderGeometry(0.017, 0.017, 0.018, 6).rotateZ(Math.PI / 2).translate(0.074 * x, 0, 0)));
    bar.userData.per = bolt.userData.per = 2;
    this.bar = make(bar, surface('wood'));
    this.cap = make(cap, surface('snow', { patchy: true }), false); this.hat = make(hat, surface('snow'), false);
    this.bolt = make(bolt, surface('bolt'), false);
    this.pole = make(new THREE.CylinderGeometry(0.03, 0.035, 2.9, 6).translate(0, 1.35, 0), new THREE.MeshStandardMaterial({ color: 0xe9e4d8, roughness: 0.7 }));
    // a pennant that ripples, more the further it is from the pole
    const flag = new THREE.PlaneGeometry(1.05, 0.62, 8, 2).translate(0.525, 2.42, 0), pos = flag.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, 2.42 + (pos.getY(i) - 2.42) * (1 - 0.72 * (pos.getX(i) / 1.05)));
    flag.computeVertexNormals();
    this.cloth = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.85 });
    this.cloth.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = this.time; sh.uniforms.uHer = this.her;
      sh.vertexShader = 'uniform float uTime; uniform vec4 uHer;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float gust = uHer.w * smoothstep(17.0, 3.0, distance(instanceMatrix[3].xz, uHer.xz)); transformed.z += position.x * gust * (0.30 * sin(uTime * 31.0 - position.x * 9.0) + 0.22);
        transformed.z += position.x * 0.16 * sin(uTime * 7.0 - position.x * 6.5 + instanceMatrix[3].z);
        transformed.y -= position.x * 0.1;`);
    };
    this.flag = make(flag, this.cloth);
  }

  rebuild(color = '#c23f2f') {
    const o = new THREE.Object3D(), a = new THREE.Vector3(), b = new THREE.Vector3(), all = [this.post, this.bar, this.cap, this.hat, this.bolt, this.pole, this.flag];
    for (const m of all) m.count = 0;
    const put = (m) => { o.updateMatrix(); m.setMatrixAt(m.count++, o.matrix); };
    this.cloth.color.set(color);
    for (const posts of this.terrain.rails()) posts.forEach(([x, s], i) => {
      this.ground.point(x, s, a);
      o.position.copy(a); o.rotation.set(0, 0, 0); o.scale.setScalar(1);
      put(this.post); if ((i * 7) % 5) put(this.hat);
      for (const y of [0.55, 1.0]) { o.position.y += y; put(this.bolt); o.position.y -= y; }
      if (i % EVERY_FLAG === 1) { o.rotation.y = 0.5; put(this.pole); put(this.flag); }
      if (!i) return;
      this.ground.point(...posts[i - 1], b);
      const long = a.distanceTo(b);
      for (const y of [0.55, 1.0]) {
        o.position.addVectors(a, b).multiplyScalar(0.5); o.position.y += y;
        b.y += y; o.lookAt(b); b.y -= y; o.scale.set(1, 1, long);
        put(this.bar);
        if (y === 1.0) put(this.cap);
      }
    });
    for (const m of all) m.instanceMatrix.needsUpdate = true;
  }

  update(dt, p = null, speed = 0) { this.time.value += dt; if (p) this.her.value.set(p.x, p.y, p.z, Math.min(1, speed / 24)); else this.her.value.w = 0; }
}
