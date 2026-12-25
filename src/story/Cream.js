import * as THREE from 'three';
import { wardrobe } from '../wardrobe/Wardrobe.js';
import { painted } from '../wardrobe/painted.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), ease = THREE.MathUtils.smoothstep, NOT_HER = /INK|HAIR|hair|GOGGLES|bun/;
/** What he does with it, one after the other. */
export const CREAMS = ['cream', 'splat', 'nose', 'cheeks', 'brow', 'ears', 'neck', 'spine', 'waist', 'flinch', 'dressed'];
/** Where a dab goes: [bone, from where a line is drawn at her (as she is modelled), to where, how big]. */
const DABS = {
  nose: [['head', [0, 1.628, 1], [0, 1.628, 0], 0.014]], brow: [['head', [0.012, 1.69, 1], [0.012, 1.69, 0], 0.016]],
  cheeks: [-1, 1].map((s) => ['head', [s * 0.046, 1.607, 1], [s * 0.046, 1.607, 0], 0.014]),
};
const NAPE = [-0.02, 0.022].map((x) => ['neck', [x, 1.53, -1], [x, 1.53, 0], 0.013]);
/** Her shoulders, then the small of her back, where her swim top leaves them bare; and either side of her waist. */
const BACK = [[0.092, 1.425], [0.098, 1.372], [0.05, 1.15], [0.054, 1.108]].flatMap(([x, y]) => [-1, 1].map((s) => ['chest', [s * x, y, -1], [s * x, y, 0], 0.015])), SIDES = [-1, 1].map((s) => ['spine', [s * 0.75, 1.15, -0.4], [0, 1.15, 0], 0.012]);
const white = () => new THREE.MeshStandardMaterial({ color: '#fffdf6', roughness: 0.45, emissive: '#55524c', transparent: true }), BALL = new THREE.SphereGeometry(1, 14, 10);

/** The sunscreen of the side mission: what is on her, and his hands rubbing it in. `u`: how far he is with it, 0 to 1. */
export class Cream {
  constructor(desk) { this.desk = desk; this.marks = {}; this.at = {}; this.rubbed = 9; }
  /** Where that line meets her: on which bone, and which way is out. Worked out on her as she is modelled, so that it goes with her afterwards. */
  spot([bone, from, to]) {
    const group = this.desk.guide?.group; if (!group?.getObjectByName(bone)) return null; const ray = new THREE.Raycaster(V(...from), V(...to).sub(V(...from)).normalize()); let best = null, inverse = null;
    group.traverse((o) => { if (!o.isSkinnedMesh || !o.visible || NOT_HER.test(o.name)) return; const i = o.skeleton.bones.findIndex((b) => b.name === bone); if (i < 0) return; const hit = ray.intersectObject(new THREE.Mesh(o.geometry, SOLID))[0]; if (hit && !(best?.distance <= hit.distance)) { best = hit; inverse = o.skeleton.boneInverses[i]; } });
    if (!best) return null; const n = best.face.normal.clone(); if (n.dot(ray.ray.direction) > 0) n.negate(); return { bone: group.getObjectByName(bone), at: best.point.clone().applyMatrix4(inverse), out: n.transformDirection(inverse) };
  }
  put(name, spec, mesh) { const s = this.spot(spec); if (!s) return; mesh.position.copy(s.at); mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(...(([x, z]) => [x, z.clone().cross(x), z])([V(0, 1, 0).cross(s.out).normalize(), s.out]))); mesh.userData = { ...mesh.userData, ...s}; s.bone.add(mesh); (this.marks[name] ??= []).push(mesh); }
  dabs(of = DABS) { for (const [name, all] of Object.entries(of)) for (const spec of all) { const m = new THREE.Mesh(BALL, white()); m.userData.r = spec[3]; this.put(name, spec, m); this.spread(name, 0); } }
  /** Rubbed in it gets wider, flatter, and is gone; on her nose it stays. */
  spread(name, u, some = this.marks[name] ?? []) { for (const m of some) { const { r, big: fat = 1 } = m.userData, stays = name === 'nose', big = fat + (stays ? (0.85 - fat) * u : 0); m.scale.set(r * big * (1 + (stays ? 1.1 : 0.9) * u), r * big * (1 + (stays ? 0 : 0.9) * u), 0.6 * r * big * (1 - (stays ? 0.65 : 0.8) * u)); m.material.opacity = stays ? 1 : 1 - u * u; m.visible = stays || u < 0.98; } }
  clear(all = true) { for (const [name, list] of Object.entries(this.marks)) { if (!all && name === 'nose') continue; for (const m of list) { m.removeFromParent(); m.traverse((o) => o.material?.dispose()); } delete this.marks[name]; } this.coat(true); }
  /** Her lab coat on or off, and the line round it. Off: there is a swim top under it, in place of her T-shirt. */
  coat(on) { const g = this.desk.guide, m = g?.coat?.mesh; if (!m || !!this.bare === !on) return; this.bare = !on; m.visible = on; if (m.ink) m.ink.visible = on && painted.on.value > 0.5; wardrobe.under(g.model, !on); }
  act(name) {
    const { things: T, sound: s } = this.desk; this.name = name; this.t = 0; this.u = 0; if (!CREAMS.includes(name)) return;
    if (name === 'cream') { this.clear(); T.bottle.visible = true; s.rec('clip', 0.5, 1.2, 0.35); s.rec('snow', 0.5, 1.5, 0.75); this.dabs(); }
    if (name === 'splat') { for (const m of this.marks.nose ?? []) m.userData.big = 1.9; this.spread('nose', 0); s.rec('snow', 1, 1.3); s.rec('slap', 0.35, 1.3, 0.05); }
    if (name === 'neck') { T.table.visible = T.bottle.visible = false; this.coat(false); s.rec('cloth', 0.6, 0.8); s.rec('snow', 0.5, 1.5, 0.5); this.dabs({ neck: NAPE }); }
    if (name === 'spine') { s.rec('snow', 0.7, 1.4); this.dabs({ back: BACK }); } if (name === 'waist') { this.dabs({ waist: SIDES }); s.rec('snow', 0.4, 1.7); }
    if (name === 'dressed') { this.clear(false); s.rec('cloth', 0.6, 0.9); }
  }
  tap() { this.rubbed = 0; this.desk.sound.rec('snow', 0.3, 1.5 + 0.4 * Math.random()); }
  world(m) { return m.userData.bone.localToWorld(m.userData.at.clone()); }
  update(dt, camera, facing, grips) {
    const { name } = this; if (!CREAMS.includes(name)) return false; this.t += dt; this.rubbed += dt; const d = this.desk, e = camera.position, k = ease(this.t, 0.05, 0.5), a = Math.exp(-3 * this.rubbed), w = 17 * this.rubbed, cx = 0.013 * a * Math.cos(w), cy = 0.011 * a * Math.sin(w), low = V(0, -0.35 * (1 - k), 0.25 * (1 - k));
    if (name === 'nose' || name === 'brow' || name === 'neck') {
      this.spread(name, this.u); const m = this.marks[name]?.[0]; if (!m) return false; const at = this.world(m).add(V(0.045 + cx, -0.035 + cy, 0.165)).add(low), h = d.only(); h.put(at, facing(0.12, 0.2, 0.25), e.clone().add(V(0.4, -0.65, 0)), true); h.pose(grips.point); return true;
    }
    if (name === 'cheeks' || name === 'ears') {
      if (name === 'cheeks') this.spread(name, this.u); const ms = this.marks.cheeks; if (!ms) return false; const far = name === 'ears' ? 0.055 : 0, [l, r] = ms.map((m, i) => { const s = i ? 1 : -1; return this.world(m).add(V(s * (0.05 + far + cx), -0.045 + 0.6 * far + cy, 0.13 - 0.9 * far)).add(low); });
      d.two([l, facing(-0.25, 0.42, -0.75), e.clone().add(V(-0.42, -0.7, 0))], [r, facing(0.25, 0.42, 0.75), e.clone().add(V(0.42, -0.7, 0))], grips.soft); return true;
    }
    if (name === 'spine' || name === 'waist') { // her shoulders first, then lower down
      const side = name === 'waist', all = this.marks[side ? 'waist' : 'back'] ?? [], half = this.u < 0.5 ? 0 : 1; if (all.length < (side ? 2 : 8)) return false;
      if (side) this.spread('waist', this.u); else [0, 1].forEach((n) => this.spread('back', Math.min(1, Math.max(0, 2 * this.u - n)), all.slice(4 * n, 4 * n + 4)));
      const four = side ? all : all.slice(4 * half, 4 * half + 4), to = [0, 1].map((i) => { const mine = four.filter((_, n) => n % 2 === i).map((m) => this.world(m)); return mine.reduce((p, q) => p.add(q), V(0, 0, 0)).divideScalar(mine.length); }).sort((p, q) => p.x - q.x);
      if (!this.was || this.was.name !== name) this.was = { name, p: to.map((p) => p.clone()) }; this.was.p.forEach((p, i) => p.lerp(to[i], 1 - Math.exp(-9 * dt)));
      const [l, r] = this.was.p.map((p, i) => { const s = i ? 1 : -1; return p.clone().add(V(s * ((side ? 0.05 : 0.02) + cx), (side || !half ? -0.095 : -0.13) + cy, 0.045)).add(low); }), q = (s) => facing(s * (side ? 0.45 : 0.1), side ? 0.85 : 1.1, s * (side ? 0.35 : 0)); d.two([l, q(-1), e.clone().add(V(-0.44, -0.7, 0))], [r, q(1), e.clone().add(V(0.44, -0.7, 0))], grips.soft); return true;
    }
    return false;
  }
}
const SOLID = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
