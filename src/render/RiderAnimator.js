import * as THREE from 'three';

const { clamp, smoothstep } = THREE.MathUtils;

/**
 * Chooses and blends the rider's body clips from what the simulation is doing.
 *
 * Loops (cruise, idle, carves, tuck, brake, air, grab, spins) share a weight of 1 between them;
 * one-shots (pop, land, celebrate, wobble) briefly take over from the loops and hand back.
 * Every clip also exists mirrored, so riding switch is a true mirror image rather than a twist.
 */
const LOOPS = ['Cruise', 'Idle', 'Push', 'CarveToe', 'CarveHeel', 'Tuck', 'TuckToe', 'TuckHeel', 'Brake', 'Air', 'Grab', 'GrabOpen', 'GrabClosed', 'SpinOpen', 'SpinClosed'];
const SHOTS = {               // fade in / fade out in seconds; `rate` is playback speed
  Pop: { in: 0.05, out: 0.14, rate: 1.7 },
  Land: { in: 0.05, out: 0.22, rate: 1.15 },
  Celebrate: { in: 0.14, out: 0.35, rate: 1 },
  Wobble: { in: 0.06, out: 0.35, rate: 1.15 },
};
const BLEND = { Idle: 6, Push: 10, Cruise: 9, Tuck: 9, TuckToe: 10, TuckHeel: 10, Brake: 14, Air: 9, Grab: 12, GrabOpen: 11, GrabClosed: 11, SpinOpen: 10, SpinClosed: 10, CarveToe: 9, CarveHeel: 9 }; // 1/s

const TRICK_SPIN = 2.6;       // rad turned in one jump that earns a celebration (about 150 deg)
const PARTY_WAIT = 1.5;       // s she will hold on to a celebration while busy turning
const CLEAN_SLIP = 0.45;      // rad off line at touchdown that still counts as clean
const MESSY_SLIP = 0.75;      // rad off line that throws her off balance

/** The same motion for a left/right mirrored body. */
function mirrored(clip) {
  const tracks = clip.tracks.map((t) => {
    const [, bone, side, prop] = t.name.match(/^(.*?)([LR]?)\.(\w+)$/);
    const values = t.values.slice();
    if (prop === 'quaternion') for (let i = 0; i < values.length; i += 4) { values[i + 1] *= -1; values[i + 2] *= -1; }
    else for (let i = 0; i < values.length; i += 3) values[i] *= -1;
    const other = side === 'L' ? 'R' : side === 'R' ? 'L' : '';
    return new t.constructor(`${bone}${other}.${prop}`, t.times.slice(), values);
  });
  return new THREE.AnimationClip(`${clip.name}_switch`, clip.duration, tracks);
}

export class RiderAnimator {
  static supports(clips) { return LOOPS.every((n) => clips.some((c) => c.name === n)); }

  constructor(model, clips) {
    this.mixer = new THREE.AnimationMixer(model);
    this.pairs = {};
    for (const name of [...LOOPS, ...Object.keys(SHOTS)]) {
      const src = clips.find((c) => c.name === name);
      if (!src) continue;
      // Hair is simulated, and only the hips move bodily; the rest of the file's tracks hold still.
      const tracks = src.tracks.filter((t) => !/^(hair|bun|root)/.test(t.name) && (t.name.endsWith('.quaternion') || t.name === 'hips.position'));
      const clip = new THREE.AnimationClip(name, src.duration, tracks);
      this.pairs[name] = [clip, mirrored(clip)].map((c) => {
        const a = this.mixer.clipAction(c);
        if (SHOTS[name]) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; }
        a.setEffectiveWeight(0);
        return a.play();
      });
    }
    this.w = Object.fromEntries(LOOPS.map((n) => [n, n === 'Cruise' ? 1 : 0]));
    this.shots = [];          // playing one-shots, newest last: { name, t, length, strength }
    this.switched = 0;
    this.facing = 1;          // the stance the clips are playing for
    this.airTime = 0;
    this.spun = 0;            // rad turned since take-off
    this.stopped = 0;         // s standing still
    this.party = 0;           // s left to start a celebration in, 0 = none queued
    this.wasGrounded = true;
    this._pos = new THREE.Vector3();
  }

  /** Name of the one-shot in charge, if any. */
  get shot() { return this.shots.at(-1)?.name ?? null; }

  play(name, strength = 1) {
    const pair = this.pairs[name];
    if (!pair) return;
    this.shots = this.shots.filter((s) => s.name !== name);
    for (const a of pair) { a.reset(); a.setEffectiveTimeScale(SHOTS[name].rate); a.play(); }
    this.shots.push({ name, t: 0, w: 0, strength, length: pair[0].getClip().duration / SHOTS[name].rate });
  }

  /** She arrives on the board out of a leap: straight into soaking up the landing. */
  touchDown() { this.play('Land', 0.9); const s = this.shots.at(-1); if (s?.name === 'Land') { s.w = 1; s.t = 0.1; for (const a of this.pairs.Land) a.time = 0.1 * SHOTS.Land.rate; } }

  /** Clear everything carried over, for a respawn. */
  reset() { this.shots = []; this.airTime = this.spun = this.party = this.stopped = 0; this.wasGrounded = true; }

  events(dt, st, inp) {
    const moved = this._pos.distanceTo(st.position);
    this._pos.copy(st.position);
    if (moved > 4) this.reset();

    const ground = !!st.grounded;
    if (ground) {
      if (!this.wasGrounded && this.airTime > 0.12) {
        const off = Math.abs(st.slipAngle);
        this.shots = this.shots.filter((s) => s.name !== 'Pop');
        if (off > MESSY_SLIP && st.speed > 4) this.play('Wobble');
        else {
          this.play('Land', clamp(this.airTime / 0.55, 0.4, 1));
          if (Math.abs(this.spun) > TRICK_SPIN && off < CLEAN_SLIP) this.party = PARTY_WAIT + 0.3;
        }
      }
      this.airTime = this.spun = 0;
      // Celebrating waits for a quiet moment, and gives way as soon as she has riding to do.
      const busy = Math.abs(st.lean) > 0.3 || inp.brake;
      if (this.party > 0) {
        this.party -= dt;
        if (this.party < PARTY_WAIT && !busy) { this.party = 0; this.play('Celebrate'); }
      }
      const cheer = this.shots.find((s) => s.name === 'Celebrate');
      if (cheer && busy) cheer.t = Math.max(cheer.t, cheer.length - SHOTS.Celebrate.out);
    } else {
      const before = this.airTime;
      this.airTime += dt;
      this.spun += st.angularVelocity.dot(st.up) * dt;
      // A jump rather than rolling over a lip: she is leaving the snow quickly.
      if (before < 0.03 && this.airTime >= 0.03 && st.velocity.dot(st.groundNormal) > 1.5) this.play('Pop');
      if (this.airTime > 0.1) { this.shots = this.shots.filter((s) => s.name === 'Pop'); this.party = 0; }
    }
    this.wasGrounded = ground;
    // Going into a trick cuts the take-off short.
    const pop = this.shots.find((s) => s.name === 'Pop');
    if (pop && (inp.tuck || Math.abs(inp.steer) > 0.5)) pop.t += dt * 1.2;
    this.stopped = ground && st.speed < 0.6 ? this.stopped + dt : 0;
  }

  update(dt, rider) {
    const st = rider.state, inp = rider.input;
    this.events(dt, st, inp);
    // Halfway through a spin her other end takes the lead; finish the move before mirroring the clips for it.
    if (this.airTime < 0.06 || Math.abs(st.angularVelocity.dot(st.up)) < 2) this.facing = st.stance;
    const stance = this.facing;
    this.switched += ((stance < 0 ? 1 : 0) - this.switched) * (1 - Math.exp(-10 * dt));

    // --- what each loop should weigh: each state takes its share of what the ones before it left
    const want = Object.fromEntries(LOOPS.map((n) => [n, 0]));
    let left = 1;
    const take = (name, amount) => { const got = left * clamp(amount, 0, 1); want[name] += got; left -= got; };
    if (this.airTime > 0.06) {
      const spin = st.angularVelocity.dot(st.up) * stance; // + = her chest opens to the nose
      const spinning = smoothstep(Math.abs(spin), 1.5, 4.5);
      if (inp.tuck) {
        take(spin > 0 ? 'GrabOpen' : 'GrabClosed', spinning);
        take('Grab', 1);
      }
      take(spin > 0 ? 'SpinOpen' : 'SpinClosed', spinning);
      take('Air', 1);
    } else {
      take('Push', st.push);
      take('Idle', smoothstep(this.stopped, 1, 1.6));
      take('Brake', st.skid * smoothstep(st.speed, 0.3, 2.5));
      const toe = st.lean * stance > 0, carve = Math.abs(st.lean);
      if (inp.tuck) {
        take(toe ? 'TuckToe' : 'TuckHeel', smoothstep(carve, 0.08, 0.6));
        take('Tuck', 1);
      }
      take(toe ? 'CarveToe' : 'CarveHeel', smoothstep(carve, 0.1, 0.8));
      take('Cruise', 1);
    }
    let sum = 0;
    for (const n of LOOPS) sum += (this.w[n] += (want[n] - this.w[n]) * (1 - Math.exp(-BLEND[n] * dt)));

    // --- one-shots, newest on top
    let under = 1;
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i], d = SHOTS[s.name];
      s.t += dt;
      s.w = under * s.strength * smoothstep(s.t, 0, d.in) * (1 - smoothstep(s.t, s.length - d.out, s.length));
      under -= s.w;
    }
    this.shots = this.shots.filter((s) => s.t < s.length);

    const set = (name, w) => {
      const [a, b] = this.pairs[name];
      a.setEffectiveWeight(w * (1 - this.switched));
      b.setEffectiveWeight(w * this.switched);
    };
    for (const n of LOOPS) set(n, (under * this.w[n]) / sum);
    for (const n in SHOTS) if (this.pairs[n]) set(n, this.shots.find((s) => s.name === n)?.w ?? 0);

    // Start idling from the top each time she stops; ride faster, bounce faster.
    if (this.w.Idle < 0.01) for (const a of this.pairs.Idle) a.time = 0;
    for (const a of this.pairs.Cruise) a.setEffectiveTimeScale(0.75 + 0.75 * smoothstep(st.speed, 3, 22));
    for (const a of this.pairs.Push) { a.setEffectiveTimeScale(0); a.time = st.pushPhase * a.getClip().duration; }
    this.mixer.update(dt);
  }
}
