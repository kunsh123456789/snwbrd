import { FACE_NAMES, RUDE_FACES } from '../render/feelings.js';
import { sussy } from '../core/ruder.js';
import './photo.css';
import * as THREE from 'three';
import { PhotoCamera } from './PhotoCamera.js';
import { FRAMES, drawFrame, sizeOf } from './frames.js';
import { wardrobe } from '../wardrobe/Wardrobe.js';
import { POSES, Statue } from '../wardrobe/poses.js';
import { LOOKS, FILMS, lookOf } from '../render/looks.js';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const button = (parent, text, go, cls) => { const b = el('button', cls, parent, text); b.type = 'button'; b.addEventListener('click', () => go(b)); return b; };
const LIGHTS = { sunset: 'Sunset', dusk: 'Dusk', night: 'Night', snow: 'Snow', day: 'Day' };
const TURN = 1.25;                                      // rad she can turn her head from where her shoulders face
const _q = new THREE.Quaternion(), _w = new THREE.Quaternion(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);

/**
 * Everything stands still, and the camera is his: round her, closer, a longer lens, other colours, another time of day, and a face for her to pull.
 * `light(kind)` changes the weather for the picture, or puts it back with null; `draw()` draws the scene; `sound(what)`.
 */
export class PhotoMode {
  constructor({ gfx, draw, light, sound, calm, onClose }) {
    Object.assign(this, { gfx, draw, light, sound, calm, onClose }); this.on = false; this.cam = new PhotoCamera(gfx.camera); this.keys = new Set(); this.stale = 0; this.tab = 'look';
    const root = this.root = el('section', null, document.body); root.id = 'photo'; root.hidden = true; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Photo mode');
    this.over = el('canvas', 'over', root); this.over.setAttribute('aria-hidden', 'true'); this.flash = el('div', 'flash', root);
    this.hint = el('p', 'keys', root, 'Drag to turn, scroll to come closer, WASD to move, Q and E for down and up. H hides all this.');
    const bar = this.bar = el('div', 'bar', root), top = el('div', 'top', bar), tabs = el('div', 'tabs', top); this.pages = {}; this.tabs = {}; this.marks = [];
    for (const [id, name] of [['look', 'Colours'], ['light', 'Light'], ['lens', 'Lens'], ['her', 'Lily'], ['pose', 'Poses'], ['frame', 'Frame']]) { this.tabs[id] = button(tabs, name, () => this.show(id)); this.pages[id] = el('div', 'page', bar); }
    const acts = el('div', 'acts', top); this.takeButton = button(acts, 'Take picture', () => this.take(), 'main'); button(acts, 'Start over', () => this.reset()); button(acts, 'Done', () => this.close());

    const chips = (page, all, get, set) => { const list = Object.entries(all).map(([id, name]) => { const b = button(this.pages[page], name, () => { set(id); this.changed(); }); b.key = id; return b; }); const mark = () => list.forEach((b) => { b.setAttribute('aria-pressed', b.key === get()); if (page === 'her' ? RUDE_FACES.has(b.key) : page === 'pose' && POSES.find((p) => p.id === b.key)?.rude) b.style.display = sussy.on ? '' : 'none'; }); this.marks.push(mark); return list; };
    chips('look', { own: 'As it is', ...Object.fromEntries(Object.entries({ ...LOOKS, ...FILMS }).map(([id, l]) => [id, l.name])) }, () => this.look, (id) => { this.look = id; });
    chips('light', { own: 'As it is', ...LIGHTS }, () => this.lit, (id) => { if (id === this.lit) return; this.lit = id; this.light(id === 'own' ? null : id); this.stale = 14; });
    this.faces = chips('her', { own: 'As she was', ...FACE_NAMES }, () => this.mug, (id) => { this.mug = id; });
    const at = this.atMe = button(this.pages.her, 'Look at the camera', () => { this.eyes = !this.eyes; this.changed(); }, 'wide'); this.marks.push(() => at.setAttribute('aria-pressed', this.eyes));
    this.poses = chips('pose', Object.fromEntries(POSES.map((p) => [p.id, p.id === 'own' ? 'As she was' : p.name])), () => this.pose, (id) => { this.stand(id); });
    const turn = this.other = button(this.pages.pose, 'The other way', () => { this.stand(this.pose, !this.far); this.changed(); }, 'wide'); this.marks.push(() => { turn.setAttribute('aria-pressed', this.far); turn.disabled = !POSES.find((p) => p.id === this.pose)?.also; });
    chips('frame', FRAMES, () => this.frame, (id) => { this.frame = id; });
    const slider = (name, min, max, step, get, set) => { const l = el('label', null, this.pages.lens), i = (el('span', null, l, name), el('input', null, l)); Object.assign(i, { type: 'range', min, max, step }); i.addEventListener('input', () => { set(+i.value); this.changed(false); }); this.marks.push(() => { i.value = get(); }); };
    slider('Zoom', -80, -16, 1, () => -this.cam.fov, (v) => this.cam.lens(-v)); // to the right is closer
    slider('Blur', 0, 2, 0.05, () => this.blur, (v) => { this.blur = v; });
    slider('Tilt', -0.6, 0.6, 0.01, () => this.cam.roll, (v) => this.cam.tilt(v));
    slider('Speed', 0, 1, 0.02, () => this.rush, (v) => { this.rush = v; });

    const card = this.card = el('div', 'card', root); card.hidden = true; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Your picture'); this.print = el('img', null, card); this.print.alt = 'The picture you took';
    this.note = el('p', null, card); this.note.setAttribute('aria-live', 'polite'); const after = el('div', 'acts', card); this.saveButton = button(after, 'Save picture', () => this.save(), 'main'); button(after, 'Take another', () => this.again());

    // the picture itself: drag, pinch, scroll
    const held = new Map(), dom = this.over; let apart = 0;
    dom.addEventListener('pointerdown', (e) => { held.set(e.pointerId, [e.clientX, e.clientY]); try { dom.setPointerCapture(e.pointerId); } catch { /* it has gone already */ } apart = 0; document.activeElement?.blur(); e.preventDefault(); });
    dom.addEventListener('pointermove', (e) => {
      const was = held.get(e.pointerId); if (!was) return; const x = e.clientX - was[0], y = e.clientY - was[1]; held.set(e.pointerId, [e.clientX, e.clientY]);
      if (held.size > 1) { const [a, b] = [...held.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (apart) this.cam.zoom(apart / Math.max(d, 1)); apart = d; const k = this.cam.dist * 0.0006; this.cam.slide(-x * k, y * k); }
      else if (e.buttons & 6 || e.shiftKey) { const k = this.cam.dist * 0.0015; this.cam.slide(-x * k, y * k); } else this.cam.turn(x, y);
      this.moved();
    });
    for (const n of ['pointerup', 'pointercancel']) dom.addEventListener(n, (e) => { held.delete(e.pointerId); apart = 0; });
    dom.addEventListener('contextmenu', (e) => e.preventDefault());
    dom.addEventListener('wheel', (e) => { e.preventDefault(); this.cam.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.0022)); this.moved(); }, { passive: false });
    window.addEventListener('keydown', (e) => { if (this.on) this.key(e); }, true);
    window.addEventListener('keyup', (e) => this.keys.delete(e.code), true); window.addEventListener('blur', () => { this.keys.clear(); held.clear(); });
    window.addEventListener('resize', () => { if (this.on) this.changed(); });
  }

  key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const on = document.activeElement, own = on && on !== document.body && this.root.contains(on);
    if (e.code === 'Tab' || (own && (['Enter', 'Space'].includes(e.code) || (on.tagName === 'INPUT' && e.code.startsWith('Arrow'))))) { e.stopImmediatePropagation(); return; } // for the button he has come to
    e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return;
    if (!this.card.hidden) { if (['Escape', 'KeyU'].includes(e.code)) this.again(); return; }
    if (['Escape', 'KeyU'].includes(e.code)) this.close(); else if (['Enter', 'Space'].includes(e.code)) this.take(); else if (e.code === 'KeyH') this.root.classList.toggle('bare'); else this.keys.add(e.code);
  }

  /** Into a pose. `far`: the other end of it, for the ones that move. */
  stand(id, far = false) {
    this.pose = id; this.far = far; if (!this.statue) return; this.statue.hold(id, far); this.was.head?.copy(this.her.head.quaternion);
    this.her.spot.copy(id === 'own' || !this.her.chest ? this.was.spot : this.her.chest.getWorldPosition(_a)); this.cam.follow(this.her.spot);
  }

  /** `her`: { face, head, chest, spot, model, whole }, `whole` when she is on her feet and free to stand as she likes; `room`: what the camera has to mind there; `rush`: how fast it looked; `caption`: for the postcard. */
  open({ her, room, caption, own }) {
    const { post } = this.gfx; this.on = true; Object.assign(this, { her, caption, own }); this.was = { fine: post.fine, focus: post.focus.value.clone(), rush: post.rush.value, id: post.grade.id, much: post.grade.much, face: her.face?.material.map, head: her.head?.quaternion.clone(), spot: her.spot.clone() }; this.statue = her.model ? new Statue(her.model, her.whole) : null;
    this.root.hidden = false; this.root.classList.remove('bare'); document.body.classList.add('photographing'); this.keys.clear(); post.fine = true;
    for (const b of this.faces) b.hidden = !her.face || (b.key !== 'own' && !her.face.maps[b.key]); this.tabs.her.hidden = !her.face && !her.head; this.tabs.pose.hidden = !this.statue; for (const b of this.poses) b.hidden = !this.statue?.all.some((p) => p.id === b.key); this.tabs.light.hidden = !own.outside; this.atMe.hidden = !her.head;
    this.cam.start(her.spot, room); this.reset(); this.show(this.tabs[this.tab].hidden ? 'look' : this.tab); this.saver = this.findSaver(); this.saver.then((s) => { this.canSave = s; });
  }
  reset() { this.stand('own'); this.look = 'own'; this.mug = 'own'; this.eyes = false; this.frame = 'none'; this.blur = 0.5; this.rush = 0; if (this.lit && this.lit !== 'own') this.light(null); this.lit = 'own'; this.cam.reset(); this.stale = 14; this.changed(); }
  close() {
    if (!this.on) return; const { post } = this.gfx, w = this.was; if (this.lit !== 'own') this.light(null); this.lit = 'own';
    if (this.her.face && w.face) this.her.face.material.map = w.face; this.stand('own'); this.statue = null;
    post.fine = w.fine; post.focus.value.copy(w.focus); post.rush.value = w.rush; post.grade.set(w.id, w.much); post.grade.update(1, true); this.cam.stop(); if (this.fine) { this.fine = false; wardrobe.close(null); } this.again(); this.on = false;
    this.root.hidden = true; document.body.classList.remove('photographing'); document.activeElement?.blur(); this.sound('close'); this.onClose();
  }
  show(id) { this.tab = id; for (const n in this.pages) { this.pages[n].hidden = n !== id; this.tabs[n].setAttribute('aria-pressed', n === id); } }

  /** The camera has gone somewhere: draw again. */
  moved() { this.stale = Math.max(this.stale, 2); }
  changed(mark = true) { if (mark) for (const m of this.marks) m(); this.moved(); this.trim(); }

  /** Her face, her eyes on him or not, and the colours. */
  apply() {
    const { her, gfx: { post, camera } } = this, { grade } = post;
    if (her.face) { const map = this.mug === 'own' ? this.her.face.maps[this.statue && POSES.find((p) => p.id === this.pose)?.mood] ?? this.was.face : her.face.maps[this.mug]; if (map && her.face.material.map !== map) her.face.material.map = map; }
    if (her.head) { her.head.quaternion.copy(this.was.head); if (this.eyes) this.turnTo(camera.position); }
    if (this.look === 'own') grade.set(this.was.id, this.was.much); else grade.set(this.look, 1); grade.update(1, true); this.own.haze([...grade.haze]);
    post.focus.value.set(Math.max(0.3, _a.copy(her.spot).applyMatrix4(camera.matrixWorldInverse).z * -1), this.blur); post.rush.value = this.rush; this.own.aim();
  }
  /** Her head bone has its y up and its z out of her face. It goes no further round than a neck does. */
  turnTo(at) {
    const h = this.her.head; h.updateWorldMatrix(true, false); h.getWorldQuaternion(_w); const from = _a.copy(Z).applyQuaternion(_w), to = h.getWorldPosition(_b).sub(at).negate().normalize(), chest = this.her.chest ? _q.setFromRotationMatrix(this.her.chest.matrixWorld) : _w, ahead = Z.clone().applyQuaternion(chest);
    const off = ahead.angleTo(to); if (off > TURN) to.copy(ahead.applyAxisAngle(new THREE.Vector3().crossVectors(ahead, to).normalize(), TURN)); // as far as it goes
    _q.setFromUnitVectors(from, to).multiply(_w); // in the world
    h.parent.getWorldQuaternion(_w).invert(); h.quaternion.copy(_w.multiply(_q)); h.updateMatrixWorld(true);
  }

  update(dt) {
    const k = this.keys, h = (a) => k.has(a); if (k.size) {
      const go = Math.min(dt, 0.05) * (h('ShiftLeft') || h('ShiftRight') ? 3.2 : 1.3), x = h('KeyD') + h('ArrowRight') - h('KeyA') - h('ArrowLeft'), z = h('KeyW') + h('ArrowUp') - h('KeyS') - h('ArrowDown'), y = h('KeyE') - h('KeyQ');
      if (x || y || z) { this.cam.slide(x * go, y * go, z * go); this.moved(); }
    }
    if (this.stale > 0) { this.stale--; this.apply(); this.nearby(); this.draw(); }
  }

  /** Close enough to see what she is made of? Then she is made finer. */
  nearby() { const { cam, her } = this, h = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.dist, on = !!her.model && h < (this.fine ? 1.8 : 1.55); if (on) wardrobe.close(her.model, her.face?.material.map); else if (this.fine) wardrobe.close(null); this.fine = on; const next = wardrobe.todo?.shift(); if (next) { next(); this.stale = Math.max(this.stale, 1); } }
  /** The frame as it will be, over the live picture. */
  trim() {
    const w = window.innerWidth, h = window.innerHeight, c = this.over, k = Math.min(window.devicePixelRatio, 2); c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k); drawFrame(g, w, h, this.frame, this.caption);
  }

  /** A sharper picture than the screen's, with its frame on, on a sheet of its own. */
  shoot() {
    const { gfx } = this, { renderer } = gfx, was = gfx.scale, w = window.innerWidth, h = window.innerHeight, sheet = document.createElement('canvas');
    try { gfx.scale = sizeOf(w, h, was, matchMedia('(pointer: coarse)').matches ? 1920 : 2560); gfx.resize(); this.apply(); this.draw(); const d = renderer.domElement; sheet.width = d.width; sheet.height = d.height; const c = sheet.getContext('2d'); c.drawImage(d, 0, 0); drawFrame(c, sheet.width, sheet.height, this.frame, this.caption); }
    finally { gfx.scale = was; gfx.resize(); this.stale = 2; }
    return sheet;
  }
  async take() {
    if (this.busy) return; this.busy = true; this.sound('shutter');
    if (!this.calm()) { this.flash.classList.remove('go'); void this.flash.offsetWidth; this.flash.classList.add('go'); }
    try {
      const blob = await new Promise((done) => this.shoot().toBlob(done, 'image/png')); if (!this.on) return; if (!blob) throw new Error('empty');
      this.blob = blob; if (this.url) URL.revokeObjectURL(this.url); this.print.src = this.url = URL.createObjectURL(blob); this.card.hidden = false; this.root.classList.add('done');
      this.say(''); this.saveButton.hidden = false; this.saveButton.focus({ preventScroll: true }); const s = await this.within(this.saver); if (!s && !this.card.hidden) { this.saveButton.hidden = true; this.say('To keep it, right-click the picture, or hold it on a phone, and save it from there.'); }
    } catch { this.card.hidden = true; this.root.classList.remove('done'); } finally { this.busy = false; }
  }
  say(text) { this.note.textContent = text; }
  within(p, ms = 4000) { return Promise.race([p, new Promise((done) => setTimeout(done, ms, null))]); }
  /** Somewhere to save it: what the page offers, or a plain download where the game runs by itself. */
  async findSaver() {
    if (this.canSave) return this.canSave;
    if (window.claude?.use) { try { const d = await window.claude.use('downloads'); return d ? (blob, filename) => d.save({ filename, data: blob }) : null; } catch { return null; } }
    return window.top === window ? async (blob, name) => { const a = document.createElement('a'); a.href = this.url; a.download = name; a.click(); } : null;
  }
  async save() {
    if (!this.canSave || !this.blob || this.saving) return; this.saving = true; this.say('');
    const d = new Date(), two = (n) => String(n).padStart(2, '0');
    try { await this.canSave(this.blob, `snwbrd ${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}.${two(d.getMinutes())}.${two(d.getSeconds())}.png`); this.say('Saved.'); }
    catch (e) { this.say(e?.code === 'declined' ? 'Not saved.' : e?.code === 'rate_limited' ? 'That was a lot of pictures at once. Try again in a moment.' : 'It could not be saved here. Right-click the picture, or hold it on a phone, and save it from there.'); }
    finally { this.saving = false; }
  }
  again() { this.card.hidden = true; this.root.classList.remove('done'); if (this.url) { URL.revokeObjectURL(this.url); this.url = null; this.print.removeAttribute('src'); } this.blob = null; document.activeElement?.blur(); }
}
