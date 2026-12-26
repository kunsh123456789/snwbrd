import * as THREE from 'three';
import { Tailor, armLine } from '../resort/people/bodies.js';
import { USUAL, colorOf, tidyLook } from './styles.js';
import { deck } from './deck.js';
import { COSTUMES } from './costumes.js';
import { scatter } from './riding.js';
import { paint, brush, drawn, outline, erase, painted, EYES } from './painted.js';
import { FIT, Figure, KINDS, has, sewn } from './sewn.js';
import { navel, reach, with_ } from './body.js';
import { casual } from './casual.js';
import { Print, tee } from './tee.js';
import { Loose } from './loose.js';
import { locks, plan } from './hair.js';
import { Wings } from './wings.js';
import { Critter, crown } from './ears.js';
import { Trinkets } from './trinkets.js';
import { legwear } from './legs.js';
import { clearFace, closeUp, faces, squareFaces } from './fine.js';
import { SWIM } from './swim.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const { clamp, smoothstep, lerp } = THREE.MathUtils;
const CLOTH = { JACKET: 0.045, HOOD: 0.048, SLEEVES: 0.047, PANTS_hips: 0.038, PANTS_legs: 0.04, GLOVES: 0.022, BOOTS: 0.024 }; // how light her own black is
const WINTER = ['JACKET', 'SLEEVES', 'HOOD', 'PANTS_hips', 'PANTS_legs'];                              // what a whole outfit takes the place of
const COVERS = new Set(['beanie', 'pom', 'cat', 'cap', 'beret', 'flaps', 'longcap', 'pig', 'santa', 'bunny']);  // hats her hair has to go under
const HERS = { arms: 1, out: 0, cut: [[0, 1, 1, 1], [2, 1, 1, 1]] };                                // her own shape, nothing let out
const INK = new THREE.Color('#1b1b20');
const hex = (c) => new THREE.Color(c ?? '#24242a');
const lum = (a, i) => (a.getX(i) + a.getY(i) + a.getZ(i)) / 3;

/** Her collar stands round her neck. As it was made it hangs on her chest, and gapes when she folds forward and looks up: the higher up, the more it goes with the neck. */
export function collar(mesh) {
  const g = mesh?.geometry, n = mesh?.skeleton.bones.findIndex((b) => b.name === 'neck') ?? -1; if (n < 0 || g.userData.collar) return;
  g.userData.collar = true; const { position: p, skinIndex: j, skinWeight: w } = g.attributes, bones = new Uint16Array(p.count * 4), much = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) {
    const all = []; let has = 0; for (let k = 0; k < 4; k++) { const b = j.getComponent(i, k), x = w.getComponent(i, k); if (b === n) has += x; else if (x > 0) all.push([b, x]); }
    const to = Math.max(has, FOLLOWS * smoothstep(p.getY(i), 1.47, 1.585)), rest = all.reduce((a, q) => a + q[1], 0) || 1; all.sort((a, b) => b[1] - a[1]);
    [[n, all.length ? to : 1], ...all.slice(0, 3).map(([b, x]) => [b, x / rest * (1 - to)])].forEach(([b, x], k) => { bones[i * 4 + k] = b; much[i * 4 + k] = x; });
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(bones, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(much, 4));
}
/** Only what is higher up than y. */
function above(g, y) { if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, keep = []; for (let i = 0; i < p.count; i += 3) if (Math.max(p.getY(i), p.getY(i + 1), p.getY(i + 2)) > y) keep.push(i, i + 1, i + 2); g.setIndex(keep); return g.toNonIndexed(); }
const FOLLOWS = 0.95, CHIN = 1.6; // how high her chin is, in the model her hair was measured on

/** Dresses every Lily there is: on foot, on the board, and (her hair) in the lab. Nothing of hers is lost: the usual look puts it all back. */
export class Wardrobe {
  /** `fetchOld`: gets her earlier self (old.js), the first time she is asked for; `fetchLab` her lab clothes (lab.js). */
  constructor() { this.look = { ...USUAL }; this.lilies = []; this.old = this.fetchOld = this.lab = this.fetchLab = null; /** Her new hair, all springs (hair.js), or the one she always had. */ this.bouncy = true; }
/** 'old' or 'lab': true if it has to be waited for. */
  wants(what) { const how = what === 'old' ? 'fetchOld' : 'fetchLab', get = this[how]; if (this[what]) return false; if (get) { this[how] = null; get().then((o) => { this[what] = o; this.wear(this.look); }, (err) => console.warn(`Her clothes (${what}) failed to load.`, err)); } return true; }

  /** The new hair, or the old. */
  setHair(on) { if (this.bouncy === !!on) return; this.bouncy = !!on; for (const l of this.lilies) this.change(l); }

  /** A model of hers has loaded. `board` may have been taken off it already. */
  add(model, board = model.getObjectByName('BOARD_snowboard'), hairOnly = false) {
    let soft = () => {}; model.traverse((o) => { if (o.name === 'HEAD') soft = o.material.onBeforeCompile; }); // how the light is taken, before any paint
    paint(model, board);
    const parts = {}, first = {}; model.traverse((o) => { if (o.isSkinnedMesh && !o.name.startsWith('INK')) parts[o.name] = o; });
    if (!parts.HAIR || (!hairOnly && !parts.JACKET)) return;              // the earlier puffer model has none of this
    for (const n in parts) { const g = parts[n].geometry; first[n] = { color: g.attributes.color, position: g.attributes.position }; }
    const deckMat = [], both = /^SHEET_board(_base)?$/; board?.traverse((o) => { if (o.isMesh && both.test(o.material.name)) deckMat.push({ m: o.material, map: o.material.map, color: o.material.color.clone() }); }); // the top, and the base: that is what shows on her back
    const l = { model, parts, first, soft, hairOnly, deckMat, extra: null };
    if (!hairOnly) {
      collar(parts.HOOD);
      const bones = parts.JACKET.skeleton.bones.map((b) => b.name.replace(/(?<=[a-z\d])([LR])$/, '.$1'));
      l.tailor = new Tailor(Object.fromEntries(Object.entries(parts).map(([n, m]) => [n, m.geometry.clone()])), bones);
      l.figure = new Figure(parts.JACKET.skeleton);
      l.tailor.dye = hex; l.tailor.build = HERS; l.tailor.who = { wear: {} };
      l.cloth = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }); l.cloth.onBeforeCompile = parts.HEAD?.material.onBeforeCompile ?? (() => {}); brush(l.cloth, 'cloth');
      l.kinds = KINDS.map((k) => { if (k === 'cloth') return l.cloth; const m = l.cloth.clone(); m.onBeforeCompile = parts.HEAD?.material.onBeforeCompile ?? (() => {}); return brush(m, k); });
    }
    this.lilies = this.lilies.filter((o) => !hairOnly || o.model !== model).concat(l); this.change(l);
  }
  remove(model) { for (const l of this.lilies) if (l.model === model) { l.loose?.remove(); l.critter?.remove(); l.trinkets?.remove(); } this.lilies = this.lilies.filter((l) => l.model !== model); }

  /** The outfit that is on: one of the costumes, or what a dummy has instead (Stand.js). */
  get whole() { return this.stand ?? COSTUMES[this.look.costume] ?? casual(this.look, COVERS.has(this.look.hat)); }
  wear(look) { this.look = tidyLook(look); for (const l of this.lilies) this.change(l); }
  /** All she has on, on one model of hers. */
  change(l) { this.refine(l, 0); this.dress(l); this.shirt(l); this.wing(l); this.furry(l); this.trim(l); if (this.level(l)) this.refine(l, this.level(l), this.near === l.model); }
  /** Her T-shirt, and what is drawn on it. */
  shirt(l) {
    if (l.hairOnly) return; const on = !!this.whole?.tee; if (!on) { if (l.tee) { erase(l.tee); l.tee.removeFromParent(); l.tee = null; } return; }
    this.tee ??= new Print(); this.tee.draw(this.look); if (l.tee) { l.tee.visible = true; return; }
    const from = l.parts.JACKET, was = l.parts.HEAD?.material.onBeforeCompile ?? (() => {}); l.teeCloth ??= brush(Object.assign(new THREE.MeshStandardMaterial({ map: this.tee.texture, roughness: 0.9, side: THREE.DoubleSide }), { onBeforeCompile: was, name: 'TEE' }), 'cotton');
    const m = l.tee = new THREE.SkinnedMesh(tee(l.tailor), l.teeCloth); m.name = 'TEE'; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.position.copy(from.position); m.quaternion.copy(from.quaternion); m.scale.copy(from.scale); m.bind(l.figure.on ? l.figure.skeleton : from.skeleton, from.bindMatrix); from.parent.add(m); outline(m);
  }
  /** Only the drawing on it is another: nothing has to be sewn. */
  print(look) { this.look = tidyLook(look); this.tee?.draw(this.look); }
  /** Her wings, over whatever else she has on. */
  wing(l) { const id = this.look.wings; if (l.hairOnly || (l.wings?.id ?? 'none') === id) return; l.wings?.remove(); l.wings = id === 'none' ? null : new Wings(id, l.parts.JACKET, { x: 0.05, y: 1.27, z: reach(l.tailor, 0.05, 1.27, -1) - 0.012 }, l.soft); }
  /** Every frame: see Wings.update. */
  fly(dt, how) { this.todo?.shift()?.(); for (const l of this.lilies) { l.wings?.update(dt, how); l.critter?.update(dt, how); } }
  /** Her ears and her tail, over whatever else she has on. */
  furry(l) {
    const { ears, tail, furdye, horn, horndye } = this.look, whole = this.whole, fur = colorOf('furdye', this.look) ?? whole?.hair ?? colorOf('hair', this.look) ?? '#4a2c1c', key = JSON.stringify([ears, tail, furdye, horn, horndye, fur, this.look.hat, this.look.costume, !!l.loose, l.parts.HEAD.userData.fitted]);
    if (l.furry === key) return; l.furry = key; l.critter?.remove(); l.critter = null; if (ears === 'none' && tail === 'none' && horn === 'none') return;
    const head = l.parts.HEAD, small = head.userData.fitted, back = l.hairOnly ? -0.115 : reach(l.tailor, 0, 1.0, -1, l.parts.PANTS_hips?.visible ? 'PANTS_hips' : 'BODY') + 0.006;
    const top = (x, z) => { const on = _v.set(x, 0, z).applyMatrix4(small ? FIT : _i), hat = crown([l.extra], on.x, on.z); return Math.max(crown([head], x, z) + 0.036, hat === null ? 0 : (small ? (hat - FIT.elements[13]) / FIT.elements[5] : hat) - 0.012); }; // on her hair, which is as thick as that, or on her hat
    l.critter = new Critter(ears, tail, fur, head, { top, back }, l.soft, horn === 'none' ? null : horndye);
  }
  /** A wreath, arm bands, hair ties: made to measure over whatever else she has on. */
  trim(l) {
    const look = this.look, on = ['wreath', 'armband', 'hairtie'].some((k) => look[k] !== 'none'), key = on ? JSON.stringify(look) + l.parts.HEAD.userData.fitted : ''; if ((l.trimmed ?? '') === key) return; l.trimmed = key; l.trinkets?.remove(); l.trinkets = null; if (!on) return;
    const jacket = l.parts.JACKET, whole = this.whole, body = l.hairOnly || !jacket ? null : { skeleton: l.figure.on ? l.figure.skeleton : jacket.skeleton, bind: jacket.bindMatrix, meshes: [...Object.entries(l.parts).filter(([n, m]) => m?.visible && !/HEAD|HAIR|HOOD|PANTS/.test(n)).map(([, m]) => m), l.extra].filter(Boolean) };
    l.trinkets = new Trinkets(look, l.parts.HEAD, body, l.soft, whole && !whole.own ? !!whole.crown && look.costume !== 'swim' : look.hat !== 'none');
  }
  /** Whether she is made finer all the time, not only close by: once as fine then, and as fine as it goes close by. */
  setFine(on) { if (!!this.always === !!on) return; this.always = faces.clear = !!on; for (const l of this.lilies) this.refine(l); if (!on && !this.near) squareFaces(); }
  level(l) { return this.near && l.model === this.near ? 9 : this.always ? 1 : 0; }
  /** The camera has come right up to one of her, or left again (null): she is made finer meanwhile. `face`: what her face is painted with just now. */
  close(model, face = null) {
    if ((this.near ?? null) !== model) { const was = this.near; this.near = model; for (const l of this.lilies) if (l.model === was || l.model === model) this.refine(l); if (!model && !this.always) squareFaces(); }
    if (model && face) clearFace(face);
  }
  /** Coming closer it is done a piece at a time, one a frame (see fly), so that the picture does not stop; `now`: all of it, for whoever changes clothes just then. */
  refine(l, level = this.level(l), now = !level) {
    const under = this.whole?.under || COVERS.has(this.look.hat), list = [...Object.keys(l.parts).filter((n) => n !== 'HEAD').map((n) => l.parts[n]), l.extra, l.tee, ...(l.critter?.meshes ?? [])].filter((m) => m && (m.visible || !level)).map((m) => () => closeUp(m, level)); if (l.loose?.mesh) list.push(() => closeUp(l.loose.mesh, level, under ? 0 : undefined)); // hair under a hat gets no thicker, or it would come through
    this.todo = (this.todo ?? []).filter((f) => f.l !== l); if (now) for (const f of list) f(); else this.todo.push(...list.map((f) => Object.assign(f, { l })));
  }

  /** After she has been posed, just before she is drawn: hair that is really loose. See Loose.update. */
  trail(dt, how) { for (const l of this.lilies) l.loose?.update(dt, how); }
  /** Every frame, as soon as her clips have run. See Figure.hold. */
  shape() { for (const l of this.lilies) l.figure?.hold(); }

  /** Something close, or a clean landing: what some outfits have to show for it. See Loose.flash. */
  flare() { for (const l of this.lilies) l.loose?.flash(); }

  dress(l) {
    const k = this.look; let whole = this.whole; if ((whole?.old && this.wants('old')) || (whole?.lab && this.wants('lab'))) whole = null; // in her usual things until it is here
    this.hair(l, whole?.hair ?? colorOf('hair', k), !l.hairOnly && (whole ? (whole.under || whole.tuck) : COVERS.has(k.hat)), whole?.tip);
    this.loosen(l, whole, k); this.show(l, 'HAIR', !whole?.bald && !this.springs(whole)); if (!this.quiet) EYES.wear(whole?.eyes); l.dressed = true; const set = whole?.own ? null : whole, art = deck(set && k.board === 'peaks' ? (typeof whole.deck === 'function' ? whole.deck(k) : whole.deck) : k.board); if (!l.hairOnly) for (const { m, map, color } of l.deckMat) { m.map = art ?? map; if (art) m.color.set('#ffffff'); else m.color.copy(color); m.needsUpdate = true; }
    if (l.hairOnly) return;
    this.dye(l, 'GLOVES', set ? (set.gloves ? () => set.gloves : null) : mitts(k)); this.dye(l, 'BOOTS', set?.boots ? () => whole.boots : null);
    const made = !!whole?.old || (!!whole?.made && has(whole.made(k))); this.show(l, 'HEAD', !whole?.old); for (const n of WINTER) this.show(l, n, !whole?.body && !whole?.off?.includes(n)); this.crop(l, whole?.crop ?? null); for (const n of ['GLOVES', 'BOOTS', 'SKIN']) this.show(l, n, !made && (n === 'BOOTS' && whole?.own ? whole.boots : !whole?.fits)); this.show(l, 'EARS', !whole?.earless?.(k)); { const own = (made && !whole.old) || !!whole?.fits; this.fit(l, own); l.figure.wear(own); l.tailor.figure = own || whole?.shorts ? 'bare' : 'under'; }
    if (whole?.body) { this.sew(l, null, whole); return; }
    if (set) {
      this.dye(l, 'JACKET', whole.jacket); this.dye(l, 'SLEEVES', whole.sleeves); this.dye(l, 'HOOD', whole.hood); this.dye(l, 'PANTS_hips', whole.hips); this.dye(l, 'PANTS_legs', whole.legs);
      this.sew(l, null, whole); return;
    }
    const main = colorOf('jacket', k), second = hex(colorOf('second', k)), base = main ? hex(main) : INK;
    const paint = {
      plain: main ? () => base : null,
      blocks: (x, y) => (y > 1.31 ? second : base), fade: (x, y) => _c.copy(second).lerp(base, smoothstep(y, 1.1, 1.42)),
      stripe: (x, y) => (y > 1.27 && y < 1.33 ? second : base), checks: (x, y, z) => ((Math.floor(y / 0.052) + Math.floor((Math.atan2(z, x) + 7) / 0.42)) % 2 ? base : second),
      stars: () => base, leopard: () => base,
    }[k.pattern], sleeve = {
      plain: paint, blocks: (x) => (Math.abs(x) < 0.36 ? second : base), fade: (x) => _c.copy(base).lerp(second, smoothstep(Math.abs(x), 0.3, 0.64)),
      stripe: (x) => (Math.abs(x) > 0.27 && Math.abs(x) < 0.34 ? second : base), checks: (x, y, z) => ((Math.floor(Math.abs(x) / 0.055) + Math.floor((Math.atan2(z, y - 1.36) + 7) / 1.047)) % 2 ? base : second),
      stars: () => base, leopard: () => base,
    }[k.pattern];
    this.dye(l, 'JACKET', paint); this.dye(l, 'SLEEVES', sleeve); this.dye(l, 'HOOD', ['blocks', 'checks', 'stars', 'leopard'].includes(k.pattern) ? () => second : main ? () => base : null);
    const pants = colorOf('pants', k), pc = pants ? hex(pants) : INK, flat = pants ? () => pc : null, own = k.legs === 'cargo', bare = k.legs === 'denim';
    this.dye(l, 'PANTS_hips', flat); this.dye(l, 'PANTS_legs', flat); this.showLegs(l, own);
    this.sew(l, own || bare ? null : pc, whole);
  }
  /** Whether she has the new hair in this outfit. In her earliest things she is all her earlier self. */
  springs(whole) { return this.bouncy && !whole?.old; }
  loosen(l, whole, k) {
    if (this.springs(whole)) { // all of her hair, whatever she has on
      const own = l.first.HAIR.color, plain = new THREE.Color(0, 0, 0), id = whole ? k.costume : 'none', hat = (!whole || whole.own) && !l.hairOnly && COVERS.has(k.hat), hood = !l.hairOnly && !whole?.body && !whole?.off?.includes('HOOD'); for (let i = 0; i < own.count; i += 7) { plain.r += own.getX(i); plain.g += own.getY(i); plain.b += own.getZ(i); } plain.multiplyScalar(1.12 / Math.ceil(own.count / 7));
      const how = plan(l.hairOnly && whole?.under ? 'none' : id, l.hairOnly ? null : whole, { color: whole?.hair ?? colorOf('hair', k) ?? `#${plain.getHexString()}`, tip: whole?.tip, hood, hat }), key = JSON.stringify([id, how]); if (l.loose?.key === key) return;
      const head = l.parts.HEAD.geometry; head.boundingBox ?? head.computeBoundingBox(); const kit = { ...(l.hairOnly ? {} : whole), locks: locks(how), cap: how.color, back: how.back, fits: !l.hairOnly && (!!whole?.fits || !!(whole?.made && has(whole.made(k)))), lift: head.boundingBox.min.y - CHIN };
      const changed = l.loose?.id !== id; l.loose?.remove(); l.loose = new Loose(kit, l.parts[l.hairOnly ? 'HAIR' : 'JACKET'], l.kinds?.[KINDS.indexOf('hair')] ?? l.parts.HAIR.material, !!l.dressed && changed); Object.assign(l.loose, { key, id }); return;
    }
    const on = whole && !l.hairOnly && (whole.mane || whole.friend || whole.lights || whole.flare) ? whole : null; if ((l.loose?.whole ?? null) === on) return; l.loose?.remove(); l.loose = on && new Loose(on, l.parts.JACKET, l.kinds[KINDS.indexOf('hair')], !!l.dressed);
  }
  /** Her head, a little bigger and lower on her neck, for a body that isn't wrapped up to the chin. */
  fit(l, on) { for (const n of ['HEAD', 'EARS', 'HAIR']) { const m = l.parts[n]; if (!m || !!m.userData.fitted === on) continue; m.userData.fitted = on; for (const o of [m, m.ink]) { if (!o) continue; o.userData.bind ??= o.bindMatrix.clone(); o.bindMatrix.copy(o.userData.bind); if (on) o.bindMatrix.multiply(FIT); } } }
  /** Her jacket cut off at a height, or whole again. What was below is folded in under the edge. */
  crop(l, at) {
    const g = l.parts.JACKET.geometry, first = l.first.JACKET; if ((l.cropped ?? null) === at) return; l.cropped = at; first.skinIndex ??= g.attributes.skinIndex; first.skinWeight ??= g.attributes.skinWeight;
    if (at === null) { for (const k of ['position', 'skinIndex', 'skinWeight']) g.setAttribute(k, first[k]); return; }
    const p = first.position.clone(), j = first.skinIndex.clone(), w = first.skinWeight.clone(), hold = with_(l.tailor);
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y >= at) continue; const x = p.getX(i) * 0.94, z = p.getZ(i) * 0.94; p.setXYZ(i, x, at, z); const all = hold(x, at, z); for (let k = 0; k < 4; k++) { j.setComponent(i, k, all[k] ? l.tailor.bone[all[k][0]] : 0); w.setComponent(i, k, all[k]?.[1] ?? 0); } }
    g.setAttribute('position', p); g.setAttribute('skinIndex', j); g.setAttribute('skinWeight', w);
  }
  /** One of her own garments, and the line round it. */
  show(l, name, own) { const m = l.parts[name]; if (!m) return; m.visible = own; const line = m.ink; if (line) { if (own) painted.lines.add(line); else painted.lines.delete(line); line.visible = own && painted.on.value > 0.5; } }
  showLegs(l, own) { this.show(l, 'PANTS_legs', own); }

  /** One garment dyed: `paint(x, y, z)` gives its colour there, a whole facet at a time. Folds, trim and stitching keep their shade. */
  dye(l, name, paint) {
    if (!l.parts[name]) return; const m = l.parts[name], { color, position: p } = l.first[name], g = m.geometry;
    if (!paint) { g.setAttribute('color', color); return; }
    const n = color.count, out = new Float32Array(n * 3), index = g.index, base = CLOTH[name], c = new THREE.Color();
    const put = (i, q) => { const k = lum(color, i) / base; if (k < 0.58) c.setRGB(color.getX(i), color.getY(i), color.getZ(i)); else if (k > 2.2) c.copy(q).lerp(_w, lum2(q) > 0.45 ? -0.35 : 0.6); else c.copy(q).multiplyScalar(clamp(k, 0.72, 1.3)); out[i * 3] = Math.max(0, c.r); out[i * 3 + 1] = Math.max(0, c.g); out[i * 3 + 2] = Math.max(0, c.b); };
    const at = index ? (t) => index.getX(t) : (t) => t, total = index ? index.count : n;
    for (let t = 0; t < total; t += 3) { const a = at(t), b = at(t + 1), d = at(t + 2), q = paint((p.getX(a) + p.getX(b) + p.getX(d)) / 3, (p.getY(a) + p.getY(b) + p.getY(d)) / 3, (p.getZ(a) + p.getZ(b) + p.getZ(d)) / 3); put(a, q); put(b, q); put(d, q); }
    g.setAttribute('color', new THREE.BufferAttribute(out, 3));
  }

  /** Her hair's colour, and out of the way of a hat: flat to her head under it, the bun low at the back. */
  hair(l, color, under, tip = null) {
    const m = l.parts.HAIR, { color: own, position } = l.first.HAIR, g = m.geometry, n = own.count;
    if (color) { const root = new THREE.Color(color), end = tip && new THREE.Color(tip), out = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = clamp(lum(own, i) / 0.037, 0.5, 1.7), q = end && position.getY(i) < 1.69 ? end : root; out[i * 3] = q.r * k; out[i * 3 + 1] = q.g * k; out[i * 3 + 2] = q.b * k; } g.setAttribute('color', new THREE.BufferAttribute(out, 3)); }
    else g.setAttribute('color', own);
    if (!under) { g.setAttribute('position', position); return; }
    const p = position.clone(), { skinIndex: j, skinWeight: w } = g.attributes, bun = m.skeleton.bones.findIndex((b) => b.name === 'bun');
    for (let i = 0; i < n; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i), b = 0; for (let k = 0; k < 4; k++) if (j.getComponent(i, k) === bun) b += w.getComponent(i, k);
      if (b > 0.5 && under === 'tuck') { x *= 0.5; y = 1.70 + (y - 1.8) * 0.4; z = -0.085 + (z + 0.169) * 0.3; } // right in under it
      else if (b > 0.5) { x *= 0.86; y = 1.672 + (y - 1.8) * 0.8; z = -0.15 + (z + 0.169) * 0.8; }
      else { const k = lerp(1, 0.87, smoothstep(y, 1.775, 1.82)); x *= k; z = -0.01 + (z + 0.01) * k; if (y > 1.8) y = 1.8 + (y - 1.8) * 0.66; }
      p.setXYZ(i, x, y, z);
    }
    g.setAttribute('position', p);
  }

  /** In the lab, with her coat off: her bare arms and back and a sporty swim top, over the shorts she has on (`on`), or her T-shirt again. Sewn by the tailor of another of her. */
  under(model, on) {
    const l = this.lilies.find((o) => o.model === model), t = this.lilies.find((o) => o.tailor)?.tailor; if (!l || (on && !t)) return false;
    if (on && !l.top) {
      const { list, tight, skin, figure } = t; Object.assign(t, { list: [], tight: [], skin: [], figure: 'bare' }); SWIM.swim.sew(t, { ...USUAL, swimtop: 'sporty', swimlow: 'classic', swimprint: 'plain', swimmain: 'teal', swimtrim: 'white', swimedge: 'thin', swimband: 'none', swimankle: 'none', swimover: 'none', swimfeet: 'bare' });
      const cloth = above(mergeGeometries([...(t.list.length ? [t.join()] : []), ...t.tight]), 1.012), hers = above(mergeGeometries(t.skin), 1.008), kinds = this.lilies.find((o) => o.tailor).kinds; Object.assign(t, { list, tight, skin, figure });
      l.figure = new Figure(l.parts.TOP.skeleton); const m = l.top = new THREE.SkinnedMesh(mergeGeometries([cloth, hers], true), kinds); m.name = 'UNDER'; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.bind(l.figure.skeleton, l.parts.TOP.bindMatrix); l.parts.TOP.parent.add(m); outline(m);
    }
    if (!l.top) return false; for (const n of ['TOP', 'TOP_shoulders', 'TOP_sleeves', 'SKIN_chest', 'CUFFS', 'GLOVES']) this.show(l, n, !on); l.top.visible = on; if (l.top.ink) l.top.ink.visible = on && painted.on.value > 0.5; l.figure.wear(on); return true;
  }
  /** The things that aren't cut from her own clothes: other trousers, hats, a scarf. One mesh on her skeleton. */
  sew(l, legs, whole = null) {
    const look = this.look, set = whole?.own ? null : whole, k = set ? { hat: 'none', extra: 'none', gloves: 'none', ...whole.wear } : look, t = l.tailor, hc = (set ? k.hatdye : colorOf('hatdye', k)) ?? '#24242a', sc = (set ? k.extradye : colorOf('extradye', k)) ?? '#24242a'; t.list = []; t.tight = []; t.skin = []; t.seed = 11; t.springs = this.springs(whole);
    if (legs) { t.legs2(k.legs, legs, legs.clone().lerp(lum2(legs) > 0.4 ? INK : _w, k.legs === 'check' ? 0.72 : 0.85)); }
    if (!set && !whole?.tee && (k.pattern === 'stars' || k.pattern === 'leopard')) scatter(t, hex(colorOf('second', k)), k.pattern === 'leopard');
    t.polish = colorOf('toenails', look); t.unshod = !!(whole?.body || whole?.shorts) && look.straps !== 'none'; whole?.sew?.(t, t.unshod ? { ...look, swimfeet: 'bare' } : look); t.unshod = false; if (whole?.body || whole?.shorts) legwear(t, look); const from = t.list.length, dark = `#${hex(hc).multiplyScalar(0.62).getHexString()}`;
    whole?.crown?.(t, look);
    if (k.hat === 'beanie') t.thing('beanie', hc, dark);
    if (k.hat === 'pom') t.thing('beanie', hc, dark, '#f1ece2');
    if (k.hat === 'cat') { t.thing('beanie', hc, dark); for (const s of [-1, 1]) { t.add(new THREE.ConeGeometry(0.042, 0.075, 4).rotateY(0.785).scale(1, 1, 0.5).rotateZ(-s * 0.36).translate(s * 0.066, 1.885, 0.004), hc); t.add(new THREE.ConeGeometry(0.024, 0.048, 4).rotateY(0.785).scale(1, 1, 0.5).rotateZ(-s * 0.36).translate(s * 0.065, 1.876, 0.018), '#f0a3b8'); } }
    if (k.hat === 'cap') t.thing('cap', hc, dark);
    if (k.hat === 'beret') t.thing('beret', hc);
    if (k.hat === 'flaps') t.thing('bobble', hc, '#f1ece2');
    if (k.hat === 'longcap') t.thing('longcap', hc, '#f1ece2');
    if (k.hat === 'santa') { // flopped over to one side, with thick fur round it
      t.thing('beanie', hc, hc); t.tube([[0, 1.845, 0], [0.018, 1.93, -0.012], [0.062, 1.99, -0.03], [0.118, 1.985, -0.045], [0.155, 1.925, -0.05], [0.166, 1.86, -0.045]], [0.098, 0.076, 0.055, 0.041, 0.028, 0.014], hc, 'head', 11);
      t.shell(new THREE.Color('#f6f3ec'), (a) => 1.772 - 0.016 * a, { thick: 0.046, top: 0.60, rings: 3, sides: 26, jitter: 0.11 });
      t.ball(0.036, [0.168, 1.835, -0.045], '#f6f3ec', 'head', [1, 1, 1], 2);
    }
    if (k.hat === 'pig') { // knitted: ears that flop, and a snout over her forehead
      t.thing('beanie', hc, dark); const nose = `#${hex(hc).lerp(_w, 0.3).getHexString()}`;
      t.add(new THREE.CylinderGeometry(0.031, 0.037, 0.046, 14).rotateX(1.32).scale(1.15, 1, 1).translate(0, 1.838, 0.106), nose, 'head', 0.05); for (const s of [-1, 1]) t.ball(0.0075, [s * 0.0125, 1.845, 0.1295], '#3a1c26', 'head', [0.8, 1.3, 0.5]);
      for (const s of [-1, 1]) { t.add(new THREE.ConeGeometry(0.044, 0.078, 4).rotateY(0.785).scale(1, 1, 0.42).rotateX(0.75).rotateZ(-s * 0.55).translate(s * 0.077, 1.885, 0.03), hc); t.add(new THREE.ConeGeometry(0.026, 0.05, 4).rotateY(0.785).scale(1, 1, 0.42).rotateX(0.75).rotateZ(-s * 0.55).translate(s * 0.078, 1.876, 0.043), nose); }
    }
    if (k.hat === 'bunny') { // two long ones, and one of them has had enough
      t.thing('beanie', hc, dark); for (const s of [-1, 1]) { const up = s > 0 ? [[0.052, 1.86, 0], [0.066, 1.95, -0.004], [0.078, 2.04, -0.012], [0.082, 2.10, -0.020]] : [[-0.052, 1.86, 0], [-0.070, 1.95, 0], [-0.098, 2.00, 0.012], [-0.142, 1.965, 0.026]], put = (o, r, c) => t.tube(up.map(([x, y, z]) => [x, y, z + o]), r, c, 'head', 8); put(0, [0.024, 0.031, 0.027, 0.006], hc); put(0.017, [0.010, 0.018, 0.015, 0.003], '#f3b6c8'); }
    }
    if (k.hat === 'headband') t.shell(new THREE.Color(hc), (a) => 1.782 - 0.02 * a, { thick: 0.043, top: 0.66, rings: 2, jitter: 0 });
    if (k.hat === 'headphones') t.thing('headphones', hc);
    if (k.hat === 'goggles') { const at = (r, h, a) => new THREE.CylinderGeometry(r, r, h, 16, 1, true, -a, 2 * a).scale(0.95, 1, 1.12).translate(0, 1.812, 0.002); t.shell(new THREE.Color('#1d1d22'), () => 1.794, { thick: 0.036, top: 0.62, rings: 1, jitter: 0, from: 0.8, to: 6.2832 - 0.8 }); t.add(at(0.124, 0.08, 0.95), '#1d1d22', 'head', 0).add(at(0.127, 0.056, 0.88), hc, 'head', 0.12); }
    // her hair is thicker than anybody's: everything on her head is a size up
    const knit = ['beanie', 'pom', 'cat', 'bunny'].includes(k.hat), up = knit ? 1.17 : 1.12; _m.makeScale(knit ? 1.18 : 1.13, up, knit ? 1.18 : 1.13).setPosition(0, (1 - up) * 1.745, knit ? 0.003 : 0.001); // and a woollen one two, or her fringe comes through
    for (const g of t.list.slice(from)) { g.applyMatrix4(_m); if (whole?.fits) g.applyMatrix4(FIT); }
    const extras = t.list.length; if (k.gloves === 'fluffy' && !whole?.tee) for (const [s, side] of [[1, 'L'], [-1, 'R']]) for (let i = 0; i < 11; i++) { const a = i * 0.571; t.ball(0.021 + 0.003 * (i % 2), [s * (0.706 + 0.005 * (i % 3)), armLine(0.706) + 0.047 * Math.cos(a), 0.047 * Math.sin(a)], '#f1ece2', `hand.${side}`, [0.95, 1, 1], 2); }
    if (k.extra === 'scarf' || k.extra === 'both') t.thing('scarf', sc);
    if (k.extra === 'stripes') { // long, its two ends down her front
      const pale = '#f1ece2'; t.thing('scarf', sc); t.list.pop();
      for (const [x, z, n, a] of [[0.055, 0.142, 7, -0.05], [-0.035, 0.15, 5, 0.05]]) { for (let i = 0; i < n; i++) t.box([0.07, 0.047, 0.024], [x + a * i * 0.045, 1.475 - i * 0.046, z + 0.004 * Math.min(i, 3)], i % 2 ? pale : sc, 'chest', [-0.06, 0, a]); for (let i = 0; i < 4; i++) t.box([0.009, 0.034, 0.012], [x + a * n * 0.045 + (i - 1.5) * 0.018, 1.475 - n * 0.046 + 0.008, z + 0.012], n % 2 ? pale : sc, 'chest'); }
    }
    if (k.extra === 'cowl') { // rolls of thick wool, one on the other
      const deep = `#${hex(sc).multiplyScalar(0.8).getHexString()}`; for (const [y, r, w, c] of [[1.485, 0.1, 0.036, sc], [1.535, 0.092, 0.036, deep], [1.583, 0.084, 0.032, sc]]) t.add(new THREE.TorusGeometry(r, w, 8, 26).rotateX(Math.PI / 2).scale(1, 0.86, 1.04).translate(0, y, 0.006), c, 'neck', 0.06);
    }
    if (k.extra === 'shades' || k.extra === 'both') { for (const s of [-1, 1]) { t.add(new THREE.CylinderGeometry(0.034, 0.034, 0.012, 14).scale(1.14, 1, 1.05).rotateX(Math.PI / 2).rotateY(s * 0.42).translate(s * 0.043, 1.708, 0.103), '#15151a', 'head', 0.05); t.box([0.006, 0.008, 0.115], [s * 0.093, 1.722, 0.04], '#2a2a30', 'head'); } t.box([0.03, 0.008, 0.008], [0, 1.722, 0.116], '#2a2a30', 'head'); }
    if (k.extra === 'hearts') { for (const s of [-1, 1]) { const f = new THREE.Shape(); f.moveTo(0, -0.034); f.bezierCurveTo(-0.046, 0.002, -0.036, 0.034, -0.016, 0.034); f.bezierCurveTo(-0.006, 0.034, 0, 0.026, 0, 0.020); f.bezierCurveTo(0, 0.026, 0.006, 0.034, 0.016, 0.034); f.bezierCurveTo(0.036, 0.034, 0.046, 0.002, 0, -0.034); const at = (k2, z) => new THREE.ExtrudeGeometry(f, { depth: 0.006, bevelEnabled: false, curveSegments: 5 }).scale(k2, k2, 1).translate(0, 0, z).rotateY(s * 0.42).translate(s * 0.043, 1.708, 0.100); t.add(at(1.16, 0), '#e8437a', 'head', 0).add(at(0.90, 0.003), '#3a1430', 'head', 0.05); t.box([0.006, 0.008, 0.115], [s * 0.093, 1.722, 0.04], '#e8437a', 'head'); } t.box([0.03, 0.008, 0.008], [0, 1.722, 0.116], '#e8437a', 'head'); }
    if (whole?.own && whole.fits) for (const g of t.list.slice(extras)) g.applyMatrix4(FIT); // what is on her face goes with her head
    if (l.extra) { erase(l.extra); l.extra.removeFromParent(); l.extra.geometry.dispose(); l.extra = null; }
    const coat = whole?.lab && this.lab.sewn(l.figure.skeleton), made = whole?.old ? this.old.sewn((n) => l.parts.JACKET.skeleton.bones.findIndex((b) => b.name === n)) : whole?.made && sewn(whole.made(look), (n) => t.bone[n]);
    if (made && t.springs && made.groups.at(-1).materialIndex === 2) { const { start } = made.groups.pop(); made.setIndex(new THREE.BufferAttribute(made.index.array.slice(0, start), 1)); } // the hair it was modelled with
    if (whole?.old && !l.was) l.was = [null, this.old.map].map((map) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, map }); m.onBeforeCompile = l.soft; return drawn(m); }); if (!t.list.length && !t.tight.length && !made) return;
    const both = !made && t.skin.length ? mergeGeometries([mergeGeometries([...(t.list.length ? [t.join()] : []), ...t.tight, ...(coat ? [coat] : [])]), mergeGeometries(t.skin)], true) : null, plain = !made && !both && (t.tight.length ? mergeGeometries([...(t.list.length ? [t.join()] : []), ...t.tight]) : t.join());
    const from2 = l.parts.JACKET, m = l.extra = new THREE.SkinnedMesh(made || both || plain, whole?.old ? l.was : made || both ? l.kinds : l.cloth); m.name = 'WARDROBE'; m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    m.position.copy(from2.position); m.quaternion.copy(from2.quaternion); m.scale.copy(from2.scale); const joints = l.figure.on ? l.figure.skeleton : from2.skeleton; m.bind(joints, from2.bindMatrix); from2.parent.add(m); if (!whole?.old) outline(m);
    if (whole?.navel) { t.list = []; t.skin = []; navel(t); const n = new THREE.SkinnedMesh(mergeGeometries(t.skin), l.kinds[1]); n.name = 'WARDROBE_navel'; n.frustumCulled = false; n.bind(joints, from2.bindMatrix); m.add(n); }
  }
}
/** Gloves from Woollens: white fingers, or fluff at the wrist. */
const WRIST = 0.722, FINGERS = 0.764, GLOVE = { fingers: (a, b) => (x) => (Math.abs(x) > FINGERS ? b : a), fluffy: (a, b) => (x) => (Math.abs(x) < WRIST ? b : a) };
function mitts(k) { return GLOVE[k.gloves]?.(new THREE.Color(colorOf('glovedye', k) ?? '#24242a'), new THREE.Color('#f1ece2')) ?? null; }
const _c = new THREE.Color(), _w = new THREE.Color(1, 1, 1), _m = new THREE.Matrix4(), _i = new THREE.Matrix4(), _v = new THREE.Vector3(), lum2 = (c) => 0.3 * c.r + 0.59 * c.g + 0.11 * c.b;
/** The one there is. Her models find it by themselves as they load. */
export const wardrobe = new Wardrobe();
