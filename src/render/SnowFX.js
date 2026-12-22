import * as THREE from 'three';
import { BOARD } from '../config.js';
import { SnowField } from './SnowField.js';

const HALF_LEN = BOARD.halfExtents.z, HALF_WID = BOARD.halfExtents.x;
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3();
const rand = (a, b) => a + Math.random() * (b - a);

/** Soft round points, sized in metres. `vertex` sets p (world position), size and alpha. */
function pointsMaterial(declarations, vertex, uniforms = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uPx: { value: 800 }, uColor: { value: new THREE.Color(1.5, 1.18, 0.86) }, ...uniforms },
    vertexShader: `uniform float uPx; varying float vAlpha; ${declarations}
      void main() {
        vec3 p; float size; float alpha; ${vertex}
        vec4 mv = viewMatrix * vec4(p, 1.0);
        vAlpha = alpha * smoothstep(0.4, 1.5, -mv.z);
        gl_PointSize = min(size * uPx / max(-mv.z, 0.1), 90.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform vec3 uColor; varying float vAlpha;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float a = vAlpha * (1.0 - smoothstep(0.35, 1.0, r));
        if (a < 0.01) discard;
        // Lit like a tiny puff: bright toward the sun, blue underneath.
        float lit = 0.5 + 0.5 * dot(normalize(vec2(-0.45, -0.9)), gl_PointCoord * 2.0 - 1.0);
        gl_FragColor = vec4(mix(vec3(0.40, 0.50, 0.74), uColor, smoothstep(0.1, 0.75, lit)), a);
        #include <colorspace_fragment>
      }`,
  });
}

/** Snow thrown off the working edge. The amount and speed come straight from the skid. */
class Spray {
  constructor(field, lumps, max = 3600) {
    this.field = field;
    this.lumps = lumps;
    this.max = max;
    this.next = 0;
    this.debt = 0;
    this.up = new THREE.Vector3(0, 1, 0);
    this.depth = 0;           // top of the snow around the rider, along `up`: where grains drop back in
    this.pos = new Float32Array(max * 3);
    this.vel = new Float32Array(max * 3);
    this.look = new Float32Array(max * 2); // size, alpha
    this.life = new Float32Array(max);
    this.span = new Float32Array(max).fill(1);
    this.size = new Float32Array(max);
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('look', new THREE.BufferAttribute(this.look, 2).setUsage(THREE.DynamicDrawUsage));
    this.object = new THREE.Points(this.geo, pointsMaterial('attribute vec2 look;', 'p = position; size = look.x; alpha = look.y;'));
    this.object.frustumCulled = false;
  }

  spawn(p, v, size, span) {
    const i = this.next;
    this.next = (i + 1) % this.max;
    p.toArray(this.pos, i * 3);
    v.toArray(this.vel, i * 3);
    this.size[i] = size;
    this.life[i] = this.span[i] = span;
  }

  /** Emit from the loaded edge for this frame. */
  emit(dt, group, s) {
    if (!s.grounded || s.speed < 1) return;
    const across = _a.copy(s.velocity).dot(s.right); // m/s the board slides sideways
    const power = Math.abs(across) * (0.3 + 0.12 * s.scrub) * Math.max(0.25, Math.abs(s.lean));
    const { powder, ice } = s.snow;
    // Even a flat board kicks up a little; in powder it throws a wake. Ice only gives up a few chips.
    const amount = (power * 190 * (1 + 0.6 * powder) + s.speed * (3 + 95 * powder)) * (1 - 0.88 * ice);
    this.debt = Math.min(this.debt + Math.min(amount, 2200) * dt, 130);
    const out = Math.sign(across);
    for (; this.debt >= 1; this.debt--) {
      // Right lean loads the right-hand edge, which is local -X (or +X in switch).
      _b.set(-Math.sign(s.lean || 1) * s.stance * HALF_WID, 0.03, rand(-1, 0.75) * HALF_LEN)
        .applyQuaternion(group.quaternion).add(group.position);
      _b.addScaledVector(s.velocity, -Math.random() * dt); // spread along the frame's travel
      const push = Math.min(Math.abs(across), 11), wake = powder * Math.min(1, s.speed / 12);
      _c.copy(s.velocity).multiplyScalar(rand(0.35, 0.75))
        .addScaledVector(s.right, out * push * rand(0.1, 0.5))
        .addScaledVector(s.groundNormal, rand(0.3, 1) * (0.7 + push * 0.36 + 1.5 * wake));
      const fan = 0.6 + 0.9 * wake; // the wake opens out to both sides
      _c.x += rand(-fan, fan); _c.z += rand(-fan, fan);
      const kind = Math.random();
      if (ice > 0.5) this.spawn(_b, _c, rand(0.006, 0.022), rand(0.25, 0.6)); // hard little chips
      else if (kind < 0.07 * (1 - 0.6 * powder) && power > 0.15) this.lumps.spawn(_b, _c.multiplyScalar(rand(0.55, 0.9)), 0.008 + 0.034 * Math.random() ** 2.5);
      else if (kind < 0.3 + 0.25 * powder) this.spawn(_b, _c, rand(0.16, 0.42) * (1 + 0.45 * powder), rand(0.6, 1.2) * (1 + 0.4 * powder)); // hanging mist
      else this.spawn(_b, _c, rand(0.012, 0.05), rand(0.5, 1.1));
    }
  }

  /** Puff on landing, scaled by how hard she came down. */
  burst(group, s, impact) {
    const { powder, ice } = s.snow;
    const n = Math.min(520, impact * 80 * (1 + 1.2 * powder) * (1 - 0.8 * ice));
    for (let i = 0; i < n; i++) {
      _b.set(rand(-1, 1) * HALF_WID, 0, rand(-1, 1) * HALF_LEN).applyQuaternion(group.quaternion).add(group.position);
      const a = Math.random() * Math.PI * 2, r = rand(0.5, 2.2);
      _c.copy(s.velocity).multiplyScalar(0.6);
      _c.x += Math.cos(a) * r; _c.z += Math.sin(a) * r;
      _c.addScaledVector(s.groundNormal, rand(0.4, 0.5 + impact * (0.5 + 0.35 * powder)));
      if (Math.random() < 0.15 * (1 - ice)) this.lumps.spawn(_b, _c, 0.01 + 0.035 * Math.random() ** 2);
      else this.spawn(_b, _c, Math.random() < (0.35 + 0.2 * powder) * (1 - ice) ? rand(0.15, 0.4) * (1 + 0.5 * powder) : rand(0.015, 0.06), rand(0.5, 1));
    }
  }

  update(dt) {
    const { pos, vel, life, span, look, size } = this;
    const n = this.up, depth = this.depth;
    for (let i = 0; i < this.max; i++) {
      if (life[i] <= 0) { look[i * 2 + 1] = 0; continue; }
      life[i] -= dt;
      const j = i * 3, k = Math.max(0, life[i] / span[i]);
      const mist = size[i] > 0.1; // mist is mostly air: it stops quickly and hangs; grains fly on and drop
      const drag = Math.exp(-(mist ? 3.2 : 1.1) * dt);
      vel[j] *= drag; vel[j + 2] *= drag;
      vel[j + 1] = vel[j + 1] * drag - (mist ? 2.2 : 9) * dt;
      for (let c = 0; c < 3; c++) pos[j + c] += vel[j + c] * dt;
      if (!mist && pos[j] * n.x + pos[j + 1] * n.y + pos[j + 2] * n.z < depth) life[i] = 0; // back into the snow
      look[i * 2] = size[i] * (mist ? 1 + 2 * (1 - k) : 1);
      look[i * 2 + 1] = mist ? 0.24 * k * Math.min(1, (1 - k) * 8 + 0.3) : Math.min(1, k * 2.5) * 0.95;
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.look.needsUpdate = true;
  }

  clear() { this.life.fill(0); this.debt = 0; }
}

/** Lumps of snow that break off, tumble, land and stay lying beside the track until they are recycled. */
class Lumps {
  constructor(field, max = 900) {
    this.field = field;
    this.max = max;
    this.next = 0;
    this.items = Array.from({ length: max }, () => ({
      on: false, still: true, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), size: 0, squash: 1,
    }));
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) { // knobbly, but the same for vertices that share a corner
      _a.fromBufferAttribute(pos, i);
      const k = 0.8 + 0.4 * Math.abs(Math.sin(_a.x * 7.1 + _a.y * 11.3 + _a.z * 5.7));
      pos.setXYZ(i, _a.x * k, _a.y * k, _a.z * k);
    }
    geo.computeVertexNormals();
    this.object = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0x8fb0dc, emissiveIntensity: 0.12 }), max);
    this.object.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.object.castShadow = this.object.receiveShadow = true;
    this.object.frustumCulled = false;
    this.dummy = new THREE.Object3D();
    this.clear();
  }

  spawn(p, v, size) {
    const o = this.items[this.next];
    this.next = (this.next + 1) % this.max;
    o.on = true; o.still = false; o.size = size; o.squash = rand(0.65, 1);
    o.p.copy(p); o.v.copy(v);
    o.r.set(rand(0, 6), rand(0, 6), rand(0, 6));
  }

  update(dt) {
    const { field, dummy } = this, n = field.slope.normal;
    this.items.forEach((o, i) => {
      if (!o.on || o.still) return;
      o.v.y -= 9.81 * dt;
      o.v.multiplyScalar(Math.exp(-0.5 * dt));
      o.p.addScaledVector(o.v, dt);
      const spin = Math.min(o.v.length(), 8) * dt * 2;
      o.r.x += spin; o.r.z += spin * 0.7;
      const q = field.local(o.p, _d);
      const floor = (field.pressed(q.x, q.z) ? field.trackAt(q.x, q.z) : field.depthAt(q.x, q.z) - 0.004) + o.size * 0.35;
      if (q.y < floor) { // soft snow: a dull hop at most, then it sticks
        o.p.addScaledVector(n, floor - q.y);
        const down = o.v.dot(n);
        o.v.addScaledVector(n, -1.2 * down).multiplyScalar(0.45);
        if (o.v.lengthSq() < 0.5) o.still = true;
      }
      dummy.position.copy(o.p);
      dummy.rotation.copy(o.r);
      dummy.scale.set(o.size, o.size * o.squash, o.size);
      dummy.updateMatrix();
      this.object.setMatrixAt(i, dummy.matrix);
    });
    this.object.instanceMatrix.needsUpdate = true;
  }

  clear() {
    this.dummy.scale.setScalar(0);
    this.dummy.updateMatrix();
    this.items.forEach((o, i) => { o.on = false; o.still = true; this.object.setMatrixAt(i, this.dummy.matrix); });
    this.object.instanceMatrix.needsUpdate = true;
  }
}

/** Falling snow: a box of flakes that wraps around the camera, animated on the GPU. */
class Snowfall {
  constructor(count = 900) {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < pos.length; i++) pos[i] = Math.random();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.uniforms = { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() } };
    this.object = new THREE.Points(geo, pointsMaterial('uniform float uTime; uniform vec3 uCam;', `
      vec3 box = vec3(36.0, 20.0, 36.0);
      vec3 w = position * box + vec3(0.7, -1.5 - position.x, 0.3) * uTime;
      w.xz += 0.35 * vec2(sin(uTime * 0.9 + position.y * 40.0), cos(uTime * 0.7 + position.x * 40.0));
      vec3 o = mod(w - uCam, box) - 0.5 * box;
      p = uCam + o;
      size = 0.035 + 0.035 * position.z;
      alpha = 0.85 * (1.0 - smoothstep(0.35, 0.5, length(o.xz) / 36.0));`, this.uniforms));
    this.object.frustumCulled = false;
  }

  setPx(camera, height) { this.object.material.uniforms.uPx.value = height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))); }
  update(dt, camera) {
    this.uniforms.uTime.value += dt;
    this.uniforms.uCam.value.copy(camera.position);
  }
}

/** All moving snow. Purely visual: it reads rider.state and never touches the physics. */
export class SnowFX {
  constructor(scene, riderView, slope, renderer, sunDir, map, bumps, trod) {
    this.view = riderView;
    this.field = new SnowField(scene, slope, renderer, sunDir, map, bumps, trod);
    this.lumps = new Lumps(this.field);
    this.spray = new Spray(this.field, this.lumps);
    this.snowfall = new Snowfall();
    this.points = [this.spray, this.snowfall];
    scene.add(this.spray.object, this.lumps.object, this.snowfall.object);
    this.airTime = 0;
    this.fall = 0;
  }

  update(dt, camera, viewportHeight) {
    const s = this.view.rider.state, group = this.view.group;
    // Pixels per metre at 1 m, so points are true to size at any resolution and field of view.
    const px = viewportHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    for (const p of this.points) p.object.material.uniforms.uPx.value = px;

    let impact = 0;
    if (s.grounded) {
      if (this.airTime > 0.15) this.spray.burst(group, s, impact = this.fall);
      this.airTime = 0;
    } else {
      this.airTime += dt;
      this.fall = Math.max(0, -s.velocity.dot(s.groundNormal));
    }
    this.field.print(group, s, impact);
    this.field.update(group);
    const at = this.field.local(group.position, _d);
    const top = this.field.depthAt(at.x, at.z) - at.y;
    this.spray.up.copy(s.groundNormal);
    this.spray.depth = s.groundNormal.dot(group.position) + top * s.groundNormal.dot(this.field.slope.normal);
    this.spray.emit(dt, group, s);
    this.spray.update(dt);
    this.lumps.update(dt);
    this.snowfall.update(dt, camera);
  }

  /** Show or hide everything but the falling snow. */
  show(on) { this.field.mesh.visible = this.field.base.visible = this.spray.object.visible = this.lumps.object.visible = on; }

  /** While she is not riding here: snow in the air still comes down. */
  settle(dt, at) { this.field.update({ position: at }); this.spray.update(dt); this.lumps.update(dt); }

  clear() { this.field.clear(); this.lumps.clear(); this.spray.clear(); this.airTime = 0; }
}
