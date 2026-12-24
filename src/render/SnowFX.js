import { AIR } from './air.js';
import { KINDS, inLight } from './Weather.js';
import * as THREE from 'three';
import { BOARD } from '../config.js';
import { SnowField } from './SnowField.js';

const HALF_LEN = BOARD.halfExtents.z, HALF_WID = BOARD.halfExtents.x;
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3();
const VEILS = 420;            // the big slow breaths of powder that hang in the air: how many there may be
const rand = (a, b) => a + Math.random() * (b - a);

/**
 * Flying snow. The big ones are breaths of powder: ragged, lit by the sun, bluish where they are thick, glowing when it is behind them.
 * The small ones are grains, drawn as the short streak each makes while a shutter is open.
 */
function sprayMaterial(sun) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uAir: AIR, uPx: { value: 800 }, uAspect: { value: 1 }, uColor: { value: new THREE.Color(1.42, 1.16, 0.92) }, uSun: { value: sun.clone().normalize() }, uCamVel: { value: new THREE.Vector3() }, uUp: { value: new THREE.Vector3(0, 1, 0) }, uTop: { value: 0 } },
    vertexShader: `uniform float uPx, uAspect, uTop; uniform vec3 uSun, uCamVel, uUp; attribute vec4 look; attribute vec3 velocity; // look: size, alpha, age 0..1, a number of its own
      varying vec4 vLook; varying vec2 vDir; varying float vLong, vGlow;
      void main() {
        vec4 mv = viewMatrix * vec4(position, 1.0);
        float mist = step(0.09, look.x), far = max(-mv.z, 0.1), wide = look.x * uPx / far;
        vec4 at = projectionMatrix * mv, was = projectionMatrix * (viewMatrix * vec4(position - (velocity - uCamVel) * 0.007, 1.0));
        float tall = 2.0 * uPx / projectionMatrix[1][1]; // of the picture, in pixels
        vec2 streak = (at.xy / at.w - was.xy / max(was.w, 0.05)) * 0.5 * tall * vec2(uAspect, 1.0);
        float len = min(length(streak), 60.0) * (1.0 - mist);
        vLook = vec4(mist, look.y * smoothstep(0.35, 1.6 + mist, far), look.z, look.w);
        // a grain thinner than a pixel is drawn a pixel wide and that much fainter; a long streak spreads its light
        float thick = max(wide, 1.3); if (mist < 0.5) vLook.y *= min(1.0, wide / 1.3 + 0.25) * mix(1.0, 0.55, smoothstep(2.0, 14.0, len / thick));
        // powder thins out where it meets the snow instead of being cut off by it
        if (mist > 0.5) vLook.y *= smoothstep(-0.02, 0.16, dot(position, uUp) - uTop);
        vDir = len > 0.5 ? normalize(vec2(streak.x, -streak.y)) : vec2(1.0, 0.0);
        float size = mist > 0.5 ? min(wide, 240.0) : thick + len;
        vLong = len / size;
        vGlow = pow(max(dot(normalize(position - cameraPosition), uSun), 0.0), 5.0);
        gl_PointSize = size;
        gl_Position = at;
        if (mist > 0.5) { vec4 nearer = projectionMatrix * vec4(mv.xy, mv.z + look.x * 0.45, 1.0); gl_Position.z = nearer.z / nearer.w * at.w; }
      }`,
    fragmentShader: `uniform vec4 uAir[6]; uniform vec3 uColor; varying vec4 vLook; varying vec2 vDir; varying float vLong, vGlow;
      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y); }
      float cloud(vec2 p) { return 0.55 * noise(p) + 0.29 * noise(p * 2.13 + 7.1) + 0.16 * noise(p * 4.41 + 3.7); }
      void main() {
        vec2 c = gl_PointCoord * 2.0 - 1.0; float a, lit;
        if (vLook.x > 0.5) {
          float t = vLook.w * 6.283 + vLook.z * (vLook.w - 0.5) * 2.0, s = sin(t), k = cos(t);
          vec2 q = mat2(k, s, -s, k) * c * vec2(1.0, 0.82 + 0.36 * vLook.w);
          vec2 at = q * 1.7 + vLook.w * 91.0;
          float n = cloud(at + 0.6 * noise(at * 0.8 + vLook.z));
          float body = 1.0 - smoothstep(0.1, 1.0, length(q) + (0.5 - n) * 0.9);
          a = vLook.y * body * smoothstep(0.18 + 0.3 * vLook.z, 0.85, n + 0.35 * body); // wears into holes as it ages
          lit = 0.55 + 0.35 * dot(normalize(vec2(-0.45, -0.9)), c) + 0.8 * (n - 0.5);
        } else {
          float along = clamp(dot(c, vDir), -vLong, vLong), r = length(c - vDir * along) / max(1.0 - vLong, 0.02);
          a = vLook.y * (1.0 - smoothstep(0.45, 1.0, r));
          lit = 0.55 + 0.45 * vLook.w;
        }
        if (a < 0.006) discard;
        vec3 col = mix(vec3(0.50, 0.60, 0.82) * uAir[4].rgb, uColor, smoothstep(0.05, 0.85, lit)) + vec3(1.0, 0.72, 0.42) * uAir[3].rgb * vGlow * (vLook.x > 0.5 ? 1.1 * (1.0 - 0.5 * a) : 1.6);
        gl_FragColor = vec4(col, a);
        #include <colorspace_fragment>
      }`,
  });
}

/** Snow thrown off the working edge. The amount and speed come straight from the skid. */
class Spray {
  constructor(field, lumps, sun, max = 6400) {
    this.field = field;
    this.lumps = lumps;
    this.max = max;
    this.next = this.nextVeil = 0; this.fine = true;
    this.debt = 0;
    this.up = new THREE.Vector3(0, 1, 0);
    this.depth = 0;           // top of the snow around the rider, along `up`: where grains drop back in
    this.pos = new Float32Array(max * 3);
    this.vel = new Float32Array(max * 3);
    this.look = new Float32Array(max * 4); // size, alpha, age, a number of its own
    for (let i = 0; i < max; i++) this.look[i * 4 + 3] = Math.random();
    this.time = 0;
    this.life = new Float32Array(max);
    this.span = new Float32Array(max).fill(1);
    this.size = new Float32Array(max);
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('look', new THREE.BufferAttribute(this.look, 4).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('velocity', new THREE.BufferAttribute(this.vel, 3).setUsage(THREE.DynamicDrawUsage));
    this.object = new THREE.Points(this.geo, sprayMaterial(sun));
    this.object.frustumCulled = false;
  }

  spawn(p, v, size, span, veil = false) {
    let i; if (veil) { i = this.max - VEILS + this.nextVeil; this.nextVeil = (this.nextVeil + 1) % VEILS; } else { i = this.next; this.next = (i + 1) % (this.max - VEILS); } // they last, so nothing may write over them
    p.toArray(this.pos, i * 3);
    v.toArray(this.vel, i * 3);
    this.size[i] = size < 0.09 ? size * 0.5 : size;      // grains are millimetres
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
    this.debt = Math.min(this.debt + Math.min(amount, 2600) * dt, 130);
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

  /** The plume she draws behind her: snow dragged up by the tail, hanging in the air she has just left. */
  trail(dt, group, s) {
    if (!s.grounded || s.speed < 3) return;
    const { powder, ice } = s.snow, fast = Math.min(1, s.speed / 15);
    this.plume = Math.min((this.plume ?? 0) + s.speed * (52 + 50 * powder) * (1 - 0.85 * ice) * dt, 80);
    for (; this.plume >= 1; this.plume--) {
      const side = rand(-1, 1);
      _b.set(side * HALF_WID, 0.02, -s.stance * HALF_LEN * rand(0.75, 1.05)).applyQuaternion(group.quaternion).add(group.position).addScaledVector(s.velocity, -Math.random() * dt);
      _c.copy(s.velocity).multiplyScalar(rand(0.2, 0.62)).addScaledVector(s.right, side * rand(0.3, 1.5)).addScaledVector(s.groundNormal, rand(0.4, 2.5) * (0.35 + 0.65 * fast));
      _c.x += rand(-0.4, 0.4); _c.z += rand(-0.4, 0.4);
      if (Math.random() < 0.4 && ice < 0.5) this.spawn(_b, _c, rand(0.14, 0.4) * (0.7 + 0.5 * fast), rand(0.7, 1.5));
      else this.spawn(_b, _c, rand(0.012, 0.045), rand(0.5, 1.1));
    }
  }

  /** She comes down hard, 0..1: snow bursts out from under the whole board, and goes on doing so for a moment as it ploughs in. */
  slam(hard) { this.hit = { hard, t: 0 }; this.crown = 0; this.ringed = hard < 0.4; }
  /** Off a big one a ring of it as well, running out over the snow all round her. */
  ring(hard, group, s) {
    const n = Math.round((this.fine ? 70 : 32) * hard * (1 - 0.8 * s.snow.ice)), out = 7 + 9 * hard;
    for (let i = 0; i < n; i++) {
      const a = ((i + Math.random()) / n) * Math.PI * 2, k = rand(0.8, 1.1); _a.set(Math.cos(a), 0, Math.sin(a)); _a.addScaledVector(s.groundNormal, -_a.dot(s.groundNormal)).normalize();
      const back = Math.max(0, -_a.dot(s.velocity) / Math.max(s.speed, 1)); if (Math.random() < 0.75 * back) continue; // little of it between her and whoever looks on
      _b.copy(group.position).addScaledVector(_a, 0.9).addScaledVector(s.groundNormal, 0.15);
      _c.copy(s.velocity).multiplyScalar(0.8 - 0.5 * back).addScaledVector(_a, out * k).addScaledVector(s.groundNormal, rand(0.8, 2.6) * hard); this.spawn(_b, _c, rand(0.56, 0.8), rand(0.9, 1.7), true);
    }
  }
  /** What is left of that: wide and low with a curtain above it. It goes along with her, or she would be gone before it is up. */
  erupt(dt, group, s) {
    const h = this.hit; if (!h) return;
    const { powder, ice } = s.snow, { hard } = h, long = 0.12 + 0.2 * hard, k = 1 - h.t / long; h.t += dt; if (k <= 0 || !s.grounded && h.t > 0.1) { this.hit = null; return; }
    if (!this.ringed && s.grounded) { this.ringed = true; this.ring(hard, group, s); }
    for (this.crown += hard * (11000 + 4000 * powder) * (1 - 0.75 * ice) * k * dt; this.crown >= 1; this.crown--) {
      const a = Math.random() * Math.PI * 2, x = Math.cos(a), z = Math.sin(a), up = Math.random() ** 1.5, out = (2.5 + 6.5 * hard) * (0.5 + 0.5 * k) * rand(0.55, 1) * (1 - 0.4 * up);
      _b.set(x * HALF_WID, 0.03, z * HALF_LEN).applyQuaternion(group.quaternion).add(group.position).addScaledVector(s.velocity, -Math.random() * dt);
      _c.set(x * 1.3, 0, z * 0.7).applyQuaternion(group.quaternion).multiplyScalar(out).addScaledVector(s.groundNormal, 0.6 + up * (2 + 6.5 * hard) * (0.5 + 0.5 * k));
      const kind = Math.random(), mist = kind > 0.05 && kind < 0.4 && ice < 0.5;
      _c.addScaledVector(s.velocity, mist ? rand(0.8, 1.15) : rand(0.6, 0.95));
      if (kind < 0.05 * (1 - ice)) this.lumps.spawn(_b, _c.multiplyScalar(0.9), 0.014 + 0.05 * Math.random() ** 2);
      else if (mist) this.spawn(_b, _c.addScaledVector(s.groundNormal, 2.4 * up * hard), rand(0.2, 0.55) * (1 + 0.4 * powder), rand(0.7, 1.5));
      else this.spawn(_b, _c, rand(0.035, 0.1), rand(0.6, 1.3));
    }
  }

  /** A carve: a wall of snow thrown off the edge, away from the turn, higher and thicker the deeper it is in. `dig`: 0..1, see sim/Carve.js. */
  carve(dt, group, s, dig) {
    if (!s.grounded || dig < 0.04) return;
    const { powder, ice } = s.snow, side = Math.sign(s.lean || 1), fast = Math.min(1.25, s.speed / 18);
    this.hang = Math.min((this.hang ?? 0) + dig * dig * fast * (this.fine ? 78 : 36) * (1 - ice) * dt, 12); // and over it a tall veil of the lightest, which stays when she has gone
    for (; this.hang >= 1; this.hang--) {
      const high = Math.random(); _b.set(-side * s.stance * HALF_WID, 0.1, -s.stance * HALF_LEN * rand(0.2, 1)).applyQuaternion(group.quaternion).add(group.position).addScaledVector(s.velocity, -Math.random() * dt);
      _c.copy(s.velocity).multiplyScalar(rand(0.35, 0.6)).addScaledVector(s.right, side * s.stance * fast * rand(2.5, 6.5)).addScaledVector(s.groundNormal, fast * (1.5 + 7.5 * high * dig)); this.spawn(_b, _c, rand(0.56, 0.85) * (1 + 0.25 * powder), rand(1.8, 3.4), true);
    }
    this.wall = Math.min((this.wall ?? 0) + dig * fast * (2300 + 700 * powder) * (1 - 0.75 * ice) * dt, 150);
    for (; this.wall >= 1; this.wall--) {
      const back = Math.random(), high = Math.random() ** 0.7;
      _b.set(-side * s.stance * HALF_WID, 0.03, s.stance * HALF_LEN * (0.35 - 1.3 * back)).applyQuaternion(group.quaternion).add(group.position).addScaledVector(s.velocity, -Math.random() * dt);
      _c.copy(s.velocity).multiplyScalar(rand(0.42, 0.78)).addScaledVector(s.right, side * s.stance * fast * (1 + dig) * rand(1.2, 4.6)).addScaledVector(s.groundNormal, high * fast * (2 + 6.4 * dig));
      _c.x += rand(-0.5, 0.5); _c.z += rand(-0.5, 0.5);
      const kind = Math.random();
      if (kind < 0.05 * (1 - ice)) this.lumps.spawn(_b, _c.multiplyScalar(0.8), 0.014 + 0.045 * Math.random() ** 2);
      else if (kind < 0.34 && ice < 0.5) this.spawn(_b, _c.addScaledVector(s.groundNormal, 2.2 * high * dig), rand(0.2, 0.5) * (1 + 0.4 * powder), rand(0.7, 1.4)); // air stops it at once, so it needs more to get as high
      else this.spawn(_b, _c, rand(0.03, 0.088), rand(0.6, 1.3));
    }
  }

  /** A glove running along the snow at `p`: a low fan off the fingers. */
  skim(dt, p, s) {
    const { powder, ice } = s.snow;
    this.hand = Math.min((this.hand ?? 0) + s.speed * (48 + 30 * powder) * (1 - 0.7 * ice) * dt, 60);
    const out = -Math.sign(s.lean);                       // away from the board
    for (; this.hand >= 1; this.hand--) {
      _b.copy(p).addScaledVector(s.velocity, -Math.random() * dt).addScaledVector(s.groundNormal, 0.04);
      _c.copy(s.velocity).multiplyScalar(rand(0.3, 0.8)).addScaledVector(s.right, out * rand(-0.5, 2)).addScaledVector(s.groundNormal, rand(0.5, 2.6));
      _c.x += rand(-0.3, 0.3); _c.z += rand(-0.3, 0.3);
      const kind = Math.random();
      if (kind < 0.04) this.lumps.spawn(_b, _c, 0.006 + 0.014 * Math.random());
      else if (kind < 0.34 && ice < 0.5) this.spawn(_b, _c, rand(0.1, 0.24), rand(0.5, 0.95));
      else this.spawn(_b, _c, rand(0.01, 0.036), rand(0.4, 0.9));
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
    const n = this.up, depth = this.depth, u = this.object.material.uniforms, T = (this.time += dt);
    u.uUp.value.copy(n); u.uTop.value = depth;
    for (let i = 0; i < this.max; i++) {
      if (life[i] <= 0) { look[i * 4 + 1] = 0; continue; }
      life[i] -= dt;
      const j = i * 3, k = Math.max(0, life[i] / span[i]);
      const mist = size[i] > 0.09; // powder is mostly air: it stops quickly, hangs and curls about; grains fly on, the light ones not far
      const veil = i >= this.max - VEILS, drag = Math.exp(-(veil ? 2.1 : mist ? 3.4 : Math.min(5, 0.012 / size[i] + 0.3)) * dt);
      if (mist) { // slow eddies, the same for grains of powder close together
        const x = pos[j] * 1.7, y = pos[j + 1] * 1.7, z = pos[j + 2] * 1.7, w = 3.2 * dt;
        vel[j] += w * (Math.sin(y * 1.3 + T * 1.9) + Math.cos(z * 0.9 - T * 1.1)); vel[j + 1] += 0.7 * w * (Math.sin(z * 1.1 + T * 1.5) + Math.cos(x * 1.2 + T)); vel[j + 2] += w * (Math.sin(x - T * 1.3) + Math.cos(y * 1.4 + T * 0.8));
      }
      vel[j] *= drag; vel[j + 2] *= drag;
      vel[j + 1] = vel[j + 1] * drag - (veil ? 0.75 : mist ? 1.5 : 9.4) * dt;
      for (let c = 0; c < 3; c++) pos[j + c] += vel[j + c] * dt;
      if (!mist && pos[j] * n.x + pos[j + 1] * n.y + pos[j + 2] * n.z < depth) life[i] = 0; // back into the snow
      const old = 1 - k, q = i * 4;
      look[q] = size[i] * (mist ? 0.8 + 3.2 * Math.sqrt(old) : 1); // spreads fast at first, thinner as it does
      look[q + 1] = veil ? 0.34 * k ** 1.2 * Math.min(1, old * 7 + 0.1) : mist ? 0.5 * k ** 1.3 * Math.min(1, old * 9 + 0.35) / (1 + 0.9 * old) : Math.min(1, k * 3) * 0.95;
      look[q + 2] = old;
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.look.needsUpdate = this.geo.attributes.velocity.needsUpdate = true;
  }

  clear() { this.life.fill(0); this.debt = 0; this.hit = null; }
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
    this.any = true; o.on = true; o.still = false; o.size = size; o.squash = rand(0.65, 1);
    o.p.copy(p); o.v.copy(v);
    o.r.set(rand(0, 6), rand(0, 6), rand(0, 6));
  }

  update(dt) {
    if (!(this.object.visible = this.any)) return; // nothing has been thrown up yet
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
    this.any = this.object.visible = false; this.dummy.scale.setScalar(0);
    this.dummy.updateMatrix();
    this.items.forEach((o, i) => { o.on = false; o.still = true; this.object.setMatrixAt(i, this.dummy.matrix); });
    this.object.instanceMatrix.needsUpdate = true;
  }
}

/**
 * Falling snow: a box of flakes that wraps around the camera, moved on the graphics card. Like the spray, each is drawn as the streak it makes
 * while a shutter is open: round dots when you stand in a calm, long threads when you ride into a storm.
 */
const FLAKES = 7000;
class Snowfall {
  constructor() {
    const pos = new Float32Array(FLAKES * 3); for (let i = 0; i < pos.length; i++) pos[i] = Math.random();
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.uniforms = { uAir: AIR, uPx: { value: 800 }, uTime: { value: 0 }, uSize: { value: 1 }, uGone: { value: new THREE.Vector3() }, uCam: { value: new THREE.Vector3() }, uRun: { value: new THREE.Vector3() }, uLit: { value: new THREE.Color(1.5, 1.18, 0.86) } };
    this.object = new THREE.Points(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.uniforms,
      vertexShader: `uniform float uPx, uTime, uSize; uniform vec3 uGone, uCam, uRun; varying float vAlpha, vLong; varying vec2 vDir;
        void main() {
          vec3 box = vec3(36.0, 20.0, 36.0), w = position * box + uGone * vec3(1.0, 0.75 + 0.5 * position.x, 1.0);
          w.xz += 0.35 * vec2(sin(uTime * 0.9 + position.y * 40.0), cos(uTime * 0.7 + position.x * 40.0));
          vec3 o = mod(w - uCam, box) - 0.5 * box, p = uCam + o;
          vec4 mv = viewMatrix * vec4(p, 1.0), at = projectionMatrix * mv, was = projectionMatrix * (viewMatrix * vec4(p - uRun * 0.010, 1.0)); float far = max(-mv.z, 0.1);
          vec2 streak = (at.xy / at.w - was.xy / max(was.w, 0.05)) * uPx / vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
          float len = min(length(streak), 70.0), size = (0.035 + 0.035 * position.z) * uSize, wide = max(size * uPx / far, 1.4);
          vDir = len > 0.5 ? normalize(vec2(streak.x, -streak.y)) : vec2(1.0, 0.0); wide = min(wide, 60.0); vLong = len / (wide + len);
          vAlpha = 0.85 * (1.0 - smoothstep(0.35, 0.5, length(o.xz) / 36.0)) * smoothstep(0.4, 1.5, -mv.z) * min(1.0, size * uPx / far / 1.4 + 0.25) * mix(1.0, 0.5, smoothstep(2.0, 12.0, len / wide));
          gl_PointSize = wide + len; gl_Position = at;
        }`,
      fragmentShader: `uniform vec3 uLit; uniform vec4 uAir[6]; varying float vAlpha, vLong; varying vec2 vDir;
        void main() {
          vec2 c = gl_PointCoord * 2.0 - 1.0; float along = clamp(dot(c, vDir), -vLong, vLong), r = length(c - vDir * along) / max(1.0 - vLong, 0.02);
          float a = vAlpha * (1.0 - smoothstep(0.35, 1.0, r)); if (a < 0.01) discard;
          float lit = 0.5 + 0.5 * dot(normalize(vec2(-0.45, -0.9)), c); // like a tiny puff: bright toward the sun, blue underneath
          gl_FragColor = vec4(mix(vec3(0.40, 0.50, 0.74) * uAir[4].rgb, uLit, smoothstep(0.1, 0.75, lit)), a);
          #include <colorspace_fragment>
        }` }));
    this.object.frustumCulled = false; this.last = null; this.fewer = false; this.weather(KINDS.sunset, 1);
  }

  /** `gust`: how hard the wind blows just now, against what is usual. */
  weather(s, gust) {
    const v = s.wind * gust; this.uniforms.uSize.value = 1 - 0.38 * s.gale; this.wind = [0.80 * v, -1.5 - 0.35 * s.gale, -0.60 * v]; inLight(s, [1.5, 1.18, 0.86], this.uniforms.uLit.value);
    this.object.geometry.setDrawRange(0, Math.round(Math.min(s.fall, FLAKES) * (this.fewer ? 0.45 : 1)));
  }
  setPx(camera, height) { this.uniforms.uPx.value = height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))); }
  update(dt, camera) {
    const u = this.uniforms, [x, y, z] = this.wind, g = u.uGone.value, run = u.uRun.value; u.uTime.value += dt;
    g.x = (g.x + x * dt) % 3600; g.y += y * dt; g.z = (g.z + z * dt) % 3600; // whole boxes
    this.last ??= camera.position.clone(); run.subVectors(camera.position, this.last).divideScalar(Math.max(dt, 1e-3)); if (run.length() > 60) run.set(0, 0, 0);
    run.set(x - run.x, y - run.y, z - run.z); this.last.copy(camera.position); u.uCam.value.copy(camera.position);
  }
}

/** All moving snow. Purely visual: it reads rider.state and never touches the physics. */
export class SnowFX {
  constructor(scene, riderView, slope, renderer, sunDir, map, bumps, trod, share) {
    this.view = riderView;
    this.field = new SnowField(scene, slope, renderer, sunDir, map, bumps, trod, share);
    this.lumps = new Lumps(this.field);
    this.spray = new Spray(this.field, this.lumps, sunDir);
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
    const u = this.spray.object.material.uniforms, eye = this.eye ??= camera.position.clone();
    u.uAspect.value = camera.aspect; u.uCamVel.value.subVectors(camera.position, eye).divideScalar(Math.max(dt, 1e-3)); if (u.uCamVel.value.length() > 60) u.uCamVel.value.set(0, 0, 0);
    eye.copy(camera.position);

    let impact = 0;
    if (s.grounded) {
      if (this.airTime > 0.15) this.spray.burst(group, s, impact = this.fall);
      this.airTime = 0;
    } else {
      this.airTime += dt;
      this.fall = Math.max(0, -s.velocity.dot(s.groundNormal));
    }
    if (this.aloft) this.field.prev = null; else this.field.print(group, s, impact); // `aloft`: on a roof, whose snow is not this
    this.field.update(group);
    const at = this.field.local(group.position, _d);
    const top = this.field.depthAt(at.x, at.z) - at.y;
    this.spray.up.copy(s.groundNormal);
    this.spray.depth = s.groundNormal.dot(group.position) + top * s.groundNormal.dot(this.field.slope.normal);
    if (this.aloft) this.spray.depth = s.groundNormal.dot(group.position) - 0.06;
    this.spray.emit(dt, group, s);
    this.spray.trail(dt, group, s);
    this.spray.erupt(dt, group, s);
    this.spray.carve(dt, group, s, this.view.rider.carve?.dig ?? 0);
    const hand = this.view.trickPose?.touch;
    this.field.groove(hand, s);
    if (hand) this.spray.skim(dt, hand, s);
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
