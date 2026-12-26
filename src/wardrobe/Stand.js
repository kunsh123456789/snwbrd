import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import lilyB64 from '../../assets/models/rider_sheet.glb?base64';
import { softenSun } from '../render/RiderView.js';
import { Kit } from '../lab/bays/Kit.js';
import { alone, held } from './alone.js';
import { ANKLE, flesh } from './body.js';
import { labClothes } from './lab.js';
import { oldSelf } from './old.js';
import { SEW } from './summer.js';
import { PIECES, SWIM } from './swim.js';
import { Wardrobe } from './Wardrobe.js';

const { abs, min, max } = Math, WOOD = '#8d6a40', GOLD = '#c9a24a', FORM = '#d8cbb8';
/** A shop's dummy, as much of it as the thing needs. `on`: above 0 where there is some. */
const form = (t, on, speck, feet = false) => { SEW.bare(t); flesh(t, (x, y, z) => min(y - ANKLE, on(x, y, z))); const cut = t.skin.pop(); if (feet) t.skin[0] = cut; else t.skin = [cut]; t.add(new THREE.TetrahedronGeometry(1e-4).translate(...speck), FORM, 'chest'); }; // a speck of cloth: she is only sewn if there is some
const whole = (sew, more) => ({ body: true, fits: true, under: 'tuck', sew, ...more }), HIP = (x, y) => min(1.02 - y, 0.25 - abs(x));
const HOLD = {
  head: whole((t) => form(t, (x, y) => min(y - 1.475, 0.10 - abs(x)), [0, 1.6, 0]), { under: false, crown: (t, l) => SWIM.swim.crown(t, l) }),
  legs: whole((t, l) => { form(t, l.socks === 'tights' ? (x, y) => min(1.09 - y, 0.25 - abs(x)) : HIP, [0.09, 0.5, 0], true); PIECES.feet(t, l); }),
  arm: (s) => whole((t, l) => { form(t, (x, y) => min(s * x - 0.205, y - 1.2), [s * 0.5, SEW.armLine(0.5), 0]); const n = t.list.length; t.add(new THREE.CylinderGeometry(0.046, 0.046, 0.012, 20).rotateZ(Math.PI / 2).translate(s * 0.212, SEW.armLine(0.212), 0), FORM, s > 0 ? 'upper_arm.L' : 'upper_arm.R', 0); for (const g of t.list.splice(n)) { g.computeVertexNormals(); t.skin.push(g); } if (l.swimband !== 'none') PIECES.bands(t, l); }),
  top: whole((t, l) => { form(t, (x, y) => y - 1.02, [0, 1.3, 0]); if (l.swimover === 'none') PIECES.top(t, l); else { PIECES.top(t, { ...l, swimtop: 'sporty', swimprint: 'plain', swimmain: 'white', swimtrim: 'white', swimedge: 'none' }); PIECES.over(t, l); } }),
  tee: whole((t) => form(t, (x, y) => max(abs(x) - 0.27, y - 1.37), [0, 1.3, 0]), { tee: true }),
  low: whole((t, l) => { form(t, (x, y) => min(y - 0.56, 1.12 - y, 0.25 - abs(x)), [0, 0.95, 0]); PIECES.bottom(t, l); }),
};
/** Her clothes on a dummy instead of on her: a wardrobe of its own, that shows one thing and nothing else. */
class Rack extends Wardrobe {
  constructor(done) { super(); this.done = done; this.always = true; this.quiet = true; this.item = null; this.fetchOld = oldSelf; this.fetchLab = labClothes; }
  hold(item, look) { this.item = item; const l = alone(item, look), how = held(item, l), on = how === 'arm' ? { armband: l.armside, hairtie: l.tieside, swimband: l.swimwrist }[item] : 0; this.bouncy = how === 'all'; this.stand = item === 'top' ? HOLD.tee : how === 'arm' ? HOLD.arm(on === 'right' ? -1 : 1) : HOLD[how] && item !== 'hat' && item !== 'extra' ? HOLD[how] : null; this.look = l; for (const q of this.lilies) this.change(q); }
  change(l) { if (!this.item) return; super.change(l); this.strip(l); }
  /** Everything off that is not it, and her out of it. */
  strip(l) {
    const it = this.item, how = held(it, this.look), own = { pattern: ['JACKET', 'SLEEVES', 'HOOD'], legs: ['PANTS_hips', 'PANTS_legs'], gloves: ['GLOVES'] }[it], P = l.parts, dummy = this.dummy ??= Object.assign(l.kinds[1].clone(), { onBeforeCompile: l.kinds[1].onBeforeCompile, customProgramCacheKey: l.kinds[1].customProgramCacheKey, vertexColors: false, color: new THREE.Color(FORM) });
    const keep = how === 'head' ? ['HEAD', 'EARS', 'HAIR'] : how === 'top' ? ['HEAD', 'EARS'] : how === 'all' ? null : own ?? [];
    for (const n in P) { if (keep && !(keep.includes(n) && P[n].visible) && !(how && keep.includes(n))) this.show(l, n, false); if (['HEAD', 'EARS', 'SKIN'].includes(n)) P[n].material = dummy; if (n === 'HAIR') P[n].material = how === 'head' ? dummy : this.locks ??= P[n].material; }
    if (how === 'head' || how === 'top') for (const n of keep) this.show(l, n, true);
    if (l.extra) { if (Array.isArray(l.extra.material)) l.extra.material = [l.kinds[0], dummy, l.kinds[2]]; for (const c of [...l.extra.children]) if (c.name === 'WARDROBE_navel') { c.removeFromParent(); c.geometry.dispose(); } }
    const hers = how === 'all' && this.whole?.hair; if (l.loose && !hers) { l.loose.remove(); l.loose = null; } if (!hers && how !== 'head') this.show(l, 'HAIR', false); this.refine(l, this.level(l), this.near === l.model);
    this.done(l);
  }
}

/** Every corner of what is there to be seen, as it hangs. `only`: nothing of the dummy. */
function corners(mesh, only, put) {
  const g = mesh.geometry, p = g.attributes.position, idx = g.index, group = only && Array.isArray(mesh.material) ? g.groups.find((q) => q.materialIndex === 0) : null, from = group?.start ?? 0, much = group ? group.count : idx ? idx.count : p.count; if (much < 13) return; const step = max(1, Math.floor(much / 2600)), v = new THREE.Vector3();
  for (let i = from; i < from + much; i += step) { mesh.getVertexPosition(idx ? idx.getX(i) : i, v); put(v.applyMatrix4(mesh.matrixWorld)); }
}

/** The little round stand in front of the curtain, with one thing on it. */
export class Stand {
  constructor(parent, x, z) {
    const g = this.group = new THREE.Group(); g.position.set(x, 0, z); g.visible = false; parent.add(g); this.pivot = new THREE.Group(); g.add(this.pivot); this.hold = new THREE.Group(); this.pivot.add(this.hold);
    this.foot = new Kit().cyl(0.27, 0.29, 0.05, WOOD, { at: [0, 0.025, 0], sides: 28, vary: 0.05 }).build(); this.post = new Kit().cyl(0.045, 0.055, 1, GOLD, { at: [0, 0.5, 0], sides: 14, mat: 'metal' }).build(); this.top = new Kit().cyl(0.19, 0.17, 0.035, WOOD, { at: [0, -0.0175, 0], sides: 28, vary: 0.05 }).cyl(0.196, 0.196, 0.012, GOLD, { at: [0, -0.018, 0], sides: 28, mat: 'metal' }).build(); g.add(this.foot, this.post); this.pivot.add(this.top);
    /** How high its middle is, and how tall and wide it is: what the camera goes by. */
    this.size = { y: 1.1, tall: 1, wide: 1 }; this.rack = null; this.next = null; this.fresh = 0;
  }
  /** Fetches the dummy, the first time. */
  ready() {
    if (this.rack) return; this.rack = new Rack((l) => this.place(l)); const bytes = Uint8Array.from(atob(lilyB64), (c) => c.charCodeAt(0));
    new GLTFLoader().parse(bytes.buffer, '', (gltf) => {
      const m = this.model = gltf.scene, lights = []; m.traverse((o) => { if (o.isLight) lights.push(o); if (o.isMesh) o.castShadow = o.receiveShadow = true; if (o.isSkinnedMesh) o.frustumCulled = false; }); for (const l of lights) l.removeFromParent(); softenSun(m);
      this.board = m.getObjectByName('BOARD_snowboard'); this.board.removeFromParent(); const box = new THREE.Box3().setFromObject(this.board); this.board.position.sub(box.getCenter(new THREE.Vector3())); this.deck = new THREE.Group(); this.deck.add(this.board); this.deck.rotation.set(Math.PI / 2, 0, Math.PI / 2, 'ZXY'); this.hold.add(m, this.deck);
      const mixer = new THREE.AnimationMixer(m), clip = THREE.AnimationClip.findByName(gltf.animations, 'Rest').clone(); clip.tracks = clip.tracks.filter((t) => !/^(hair|bun|root|BOARD)/.test(t.name) && (t.name.endsWith('.quaternion') || t.name === 'hips.position')); mixer.clipAction(clip).play(); mixer.setTime(0);
      this.rack.add(m, this.board); if (this.next) this.show(...this.next);
    }, (err) => console.warn('The dummy failed to load.', err));
  }
  /** `item`: a row of the closet; `look`: what is picked in it. */
  show(item, look) { this.next = [item, look]; this.item = item; if (!this.rack?.lilies.length) { this.ready(); return; } this.model.visible = item !== 'board'; this.deck.visible = item === 'board'; this.rack.hold(item, look); }
  hide() { this.next = null; this.group.visible = false; this.rack?.close(null); }
  /** Put down on the stand, its own middle over the middle of it. */
  place(l) {
    if (!this.next) return; const { pivot, hold, group } = this, was = pivot.rotation.y, how = held(this.item, this.rack.look); pivot.rotation.y = 0; hold.position.set(0, 0, 0); pivot.position.y = 0; group.visible = true; this.rack.shape(); group.updateWorldMatrix(true, false); group.updateMatrixWorld(true); // where it hangs before it is moved
    const thing = new THREE.Box3(), all = new THREE.Box3(), v = new THREE.Vector3(), put = (box) => (p) => box.expandByPoint(pivot.worldToLocal(v.copy(p)));
    if (this.item === 'board') { thing.setFromObject(this.deck); thing.min.sub(group.getWorldPosition(v)); thing.max.sub(v); all.copy(thing); }
    else this.model.traverse((o) => { if (!o.isMesh || !o.visible || /^(INK|LOOSE)/.test(o.name) || !o.geometry.attributes.position) return; for (let q = o.parent; q && q !== this.model; q = q.parent) if (!q.visible) return; const dummy = ['HEAD', 'EARS', 'SKIN', 'HAIR'].includes(o.name) && how !== 'all'; corners(o, false, put(all)); if (!dummy) corners(o, true, put(thing)); });
    if (thing.isEmpty()) thing.copy(all); if (all.isEmpty()) return;
    const mid = how === 'arm' ? all.getCenter(new THREE.Vector3()) : thing.getCenter(new THREE.Vector3()); if (how) { mid.x = how === 'arm' ? mid.x : 0; if (how !== 'arm') mid.z = all.getCenter(v).z; }
    const h = all.max.y - all.min.y, see = how === 'head' || how === 'top' || how === 'low' ? all : thing, base = max(0.10, min(1.02, 1.16 - h / 2)); hold.position.set(-mid.x, base - all.min.y + 0.004, -mid.z); this.post.scale.y = max(0.01, base - 0.05); this.post.visible = base > 0.13; this.foot.visible = base > 0.13; this.top.position.y = base;
    let wide = 0; for (const x of [see.min.x, see.max.x]) for (const z of [see.min.z, see.max.z]) wide = max(wide, Math.hypot(x - mid.x, z - mid.z)); // as it goes round
    this.size = { y: (see.min.y + see.max.y) / 2 + hold.position.y, tall: see.max.y - see.min.y, wide: 2 * wide * 0.92 }; pivot.rotation.y = was; this.fresh++;
  }
  /** Every frame it is there. `near`: he has come close, so it is made finer. */
  update(dt, turn, near, calm) { if (!this.group.visible || !this.rack) return; this.pivot.rotation.y = turn; const r = this.rack; if ((r.near ?? null) !== (near ? this.model : null)) r.close(near ? this.model : null); r.fly(dt, { show: true, calm }); this.group.updateMatrixWorld(); r.trail(dt, { calm }); }
}
