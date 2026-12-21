import * as THREE from 'three';
import { BOARD } from '../config.js';

const HALF_LEN = BOARD.halfExtents.z, HALF_WID = BOARD.halfExtents.x;
const UP = new THREE.Vector3(0, 1, 0);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3();
const rand = (a, b) => a + Math.random() * (b - a);

/** Soft round points, sized in metres. `vertex` sets p (world position), size and alpha. */
function pointsMaterial(declarations, vertex, uniforms = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uPx: { value: 800 }, uColor: { value: new THREE.Color(0xffffff) }, ...uniforms },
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
        gl_FragColor = vec4(uColor, a);
        #include <colorspace_fragment>
      }`,
  });
}

/** Snow thrown off the working edge. The amount and speed come straight from the skid. */
class Spray {
  constructor(max = 1600) {
    this.max = max;
    this.next = 0;
    this.debt = 0;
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
    if (!s.grounded || s.speed < 1.5) return;
    const across = _a.copy(s.velocity).dot(s.right); // m/s the board slides sideways
    const power = Math.abs(across) * (0.3 + 0.12 * s.scrub) * Math.max(0.25, Math.abs(s.lean));
    this.debt = Math.min(this.debt + Math.min(power * 85, 900) * dt, 60);
    const out = Math.sign(across);
    for (; this.debt >= 1; this.debt--) {
      // Right lean loads the right-hand edge, which is local -X (or +X in switch).
      _b.set(-Math.sign(s.lean || 1) * s.stance * HALF_WID, 0, rand(-1, 0.75) * HALF_LEN)
        .applyQuaternion(group.quaternion).add(group.position);
      _b.addScaledVector(s.velocity, -Math.random() * dt); // spread along the frame's travel
      const push = Math.min(Math.abs(across), 11);
      _c.copy(s.velocity).multiplyScalar(rand(0.35, 0.75))
        .addScaledVector(s.right, out * push * rand(0.1, 0.5))
        .addScaledVector(s.groundNormal, rand(0.3, 1) * (0.7 + push * 0.36));
      _c.x += rand(-0.6, 0.6); _c.z += rand(-0.6, 0.6);
      const mist = Math.random() < 0.3;
      this.spawn(_b, _c, mist ? rand(0.18, 0.4) : rand(0.03, 0.09), mist ? rand(0.5, 0.9) : rand(0.4, 0.8));
    }
  }

  /** Puff on landing, scaled by how hard she came down. */
  burst(group, s, impact) {
    const n = Math.min(140, impact * 35);
    for (let i = 0; i < n; i++) {
      _b.set(rand(-1, 1) * HALF_WID, 0, rand(-1, 1) * HALF_LEN).applyQuaternion(group.quaternion).add(group.position);
      const a = Math.random() * Math.PI * 2, r = rand(0.5, 2.2);
      _c.copy(s.velocity).multiplyScalar(0.6);
      _c.x += Math.cos(a) * r; _c.z += Math.sin(a) * r;
      _c.addScaledVector(s.groundNormal, rand(0.4, 0.5 + impact * 0.5));
      this.spawn(_b, _c, rand(0.05, 0.3), rand(0.4, 0.8));
    }
  }

  update(dt) {
    const { pos, vel, life, span, look, size } = this;
    const drag = Math.exp(-1.8 * dt);
    for (let i = 0; i < this.max; i++) {
      if (life[i] <= 0) { look[i * 2 + 1] = 0; continue; }
      life[i] -= dt;
      const j = i * 3, k = Math.max(0, life[i] / span[i]);
      vel[j] *= drag; vel[j + 2] *= drag;
      vel[j + 1] = vel[j + 1] * drag - 7.5 * dt;
      for (let c = 0; c < 3; c++) pos[j + c] += vel[j + c] * dt;
      look[i * 2] = size[i] * (1 + 1.2 * (1 - k));
      look[i * 2 + 1] = Math.min(1, k * 1.6) * (size[i] > 0.15 ? 0.28 : 0.95);
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.look.needsUpdate = true;
  }

  clear() { this.life.fill(0); this.debt = 0; }
}

/** The groove behind the board: a pencil line when carving, a wide smear when skidding. */
class Tracks {
  constructor(max = 2400) {
    this.max = max;
    this.next = 0;
    this.count = 0;
    this.row = null; // last cross-section: 4 points + strength
    this.last = new THREE.Vector3();
    // Each segment owns 8 vertices (two cross-sections of 4), so recycling old ones never leaves a seam.
    const pos = new Float32Array(max * 8 * 3), col = new Float32Array(max * 8 * 4);
    const index = new Uint32Array(max * 18);
    for (let s = 0; s < max; s++) {
      for (let q = 0; q < 3; q++) {
        const a = s * 8 + q, b = a + 1, c = a + 4, d = a + 5;
        index.set([a, c, b, b, c, d], (s * 3 + q) * 6);
      }
    }
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('color', new THREE.BufferAttribute(col, 4).setUsage(THREE.DynamicDrawUsage));
    this.geo.setIndex(new THREE.BufferAttribute(index, 1));
    this.geo.setDrawRange(0, 0);
    this.object = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    }));
    this.object.frustumCulled = false;
  }

  update(group, s) {
    if (!s.grounded) { this.row = null; return; }
    if (this.row && this.last.distanceToSquared(group.position) < 0.2 * 0.2) return;
    const n = s.groundNormal;
    const dir = _a.copy(s.velocity).addScaledVector(n, -s.velocity.dot(n));
    if (dir.lengthSq() < 0.05) return;
    dir.normalize();
    const side = _b.crossVectors(n, dir);
    const sin = Math.abs(s.forward.dot(side)), edge = Math.min(1, Math.abs(s.lean));
    // On edge only a line touches the snow; flat, the whole base does.
    const half = sin * HALF_LEN + (1 - sin) * HALF_WID * (1 - 0.65 * edge) + 0.02;
    const strength = 0.13 + 0.27 * edge * (1 - 0.35 * sin);
    // Drop from the body to the snow surface, under the loaded edge.
    const centre = _c.copy(group.position).addScaledVector(n, -(s.groundDistance + BOARD.halfExtents.y) * s.up.dot(n) + 0.008)
      .addScaledVector(_d.crossVectors(n, s.lead).normalize(), -Math.sign(s.lean) * edge * HALF_WID);
    const points = [-half - 0.05, -half, half, half + 0.05].map((o) => centre.clone().addScaledVector(side, o));
    const row = { points, strength };
    if (this.row && this.last.distanceToSquared(group.position) < 9) this.write(this.row, row);
    this.row = row;
    this.last.copy(group.position);
  }

  write(from, to) {
    const { position, color } = this.geo.attributes;
    const v = this.next * 8;
    [from, to].forEach((row, r) => row.points.forEach((p, i) => {
      const at = v + r * 4 + i;
      position.setXYZ(at, p.x, p.y, p.z);
      color.setXYZW(at, 0.2, 0.3, 0.46, i === 0 || i === 3 ? 0 : row.strength);
    }));
    position.addUpdateRange(v * 3, 24);
    color.addUpdateRange(v * 4, 32);
    position.needsUpdate = color.needsUpdate = true;
    this.next = (this.next + 1) % this.max;
    this.count = Math.min(this.count + 1, this.max);
    this.geo.setDrawRange(0, this.count * 18);
  }

  clear() { this.row = null; this.next = this.count = 0; this.geo.setDrawRange(0, 0); }
}

/** Falling snow: a box of flakes that wraps around the camera, animated on the GPU. */
class Snowfall {
  constructor(count = 1800) {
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

  update(dt, camera) {
    this.uniforms.uTime.value += dt;
    this.uniforms.uCam.value.copy(camera.position);
  }
}

/** All moving snow. Purely visual: it reads rider.state and never touches the physics. */
export class SnowFX {
  constructor(scene, riderView) {
    this.view = riderView;
    this.spray = new Spray();
    this.tracks = new Tracks();
    this.snowfall = new Snowfall();
    this.parts = [this.spray, this.snowfall];
    scene.add(this.spray.object, this.tracks.object, this.snowfall.object);
    this.airTime = 0;
    this.fall = 0;
  }

  update(dt, camera, viewportHeight) {
    const s = this.view.rider.state, group = this.view.group;
    // Pixels per metre at 1 m, so points are true to size at any resolution and field of view.
    const px = viewportHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    for (const p of this.parts) p.object.material.uniforms.uPx.value = px;

    if (s.grounded) {
      if (this.airTime > 0.15) this.spray.burst(group, s, this.fall);
      this.airTime = 0;
    } else {
      this.airTime += dt;
      this.fall = Math.max(0, -s.velocity.dot(s.groundNormal ?? UP));
    }
    this.spray.emit(dt, group, s);
    this.spray.update(dt);
    this.tracks.update(group, s);
    this.snowfall.update(dt, camera);
  }

  clear() { this.spray.clear(); this.tracks.clear(); this.airTime = 0; }
}
