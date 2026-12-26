import * as THREE from 'three';
import { DRAWERS } from './parts.js';
import './partsmenu.css';

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const SMALL = 132, cap = (t) => t[0].toUpperCase() + t.slice(1), ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>';

/**
 * Every part there is, in a list that drops down in the lab: a drawer opens under its name, a part opens with the places it could go to.
 * Lab.js does the work: `list()` gives [{ id, def, shut, how, fresh, on: [places], open: [{ on, name }] }].
 */
export class PartsMenu {
  constructor(root, { list, onFit, onOff, onDrawer, onSeen, onSort, onOpen = () => {}, model }) {
    Object.assign(this, { list, onFit, onOff, onDrawer, onSeen, model, onOpen, on: false, drawer: 0, part: null, waiting: [], pictures: new Map() });
    this.key = el('button', 'parts-key', root); this.key.type = 'button'; this.key.setAttribute('aria-expanded', 'false'); this.label = el('span', null, this.key); this.key.insertAdjacentHTML('beforeend', ARROW); this.key.addEventListener('click', () => { this.toggle(!this.on); });
    const box = this.root = el('section', 'parts-menu', root.parentElement); box.hidden = true; box.setAttribute('aria-label', 'Parts for the board'); const top = el('header', null, box); el('h2', null, top, 'Parts'); this.sum = el('span', null, top); const shut = el('button', 'close', top, 'Close'); shut.type = 'button'; shut.addEventListener('click', () => this.toggle(false));
    const roll = this.roll = el('div', 'roll', box); this.heads = DRAWERS.map((d, i) => {
      const s = el('section', null, roll), h = el('button', 'head', s); h.type = 'button'; el('b', null, h, d.name); const n = el('i', null, h); h.insertAdjacentHTML('beforeend', ARROW); const body = el('div', 'rows', s); body.id = `parts-${d.id}`; h.setAttribute('aria-controls', body.id);
      h.addEventListener('click', () => { const open = this.drawer === i && this.shown; this.shown = !open; this.drawer = i; this.part = null; if (!open) this.onDrawer(i); this.fill(); if (!open) this.top(); }); return { d, s, h, n, body };
    });
    const foot = el('footer', null, box), job = el('button', null, foot, 'Sort parts in the basement'); job.type = 'button'; job.addEventListener('click', () => { this.toggle(false); onSort(); });
    addEventListener('keydown', (e) => { // up and down the list, without the room behind it moving
      if (!this.on || !document.body.classList.contains('in-lab') || !(e.code === 'Escape' || (box.contains(document.activeElement) && /^(Arrow|Page|Home|End|Key[WASD])/.test(e.code)))) return; e.stopImmediatePropagation(); if (e.code === 'Escape') { e.preventDefault(); this.toggle(false); this.key.focus(); return; }
      const step = { ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 }[e.code]; if (!step) return; e.preventDefault(); const all = [...box.querySelectorAll('button')].filter((b) => b.offsetParent && !b.disabled), at = all.indexOf(document.activeElement); all[Math.max(0, Math.min(all.length - 1, at + step))]?.focus();
    }, true);
    this.shown = true; this.name();
  }
  name() { this.label.textContent = `Parts: ${DRAWERS[this.drawer].name}`; }
  /** The drawer that lies on the bench, which may have been changed from elsewhere. */
  set(i) { if (i === this.drawer) return; this.drawer = i; this.part = null; this.name(); if (this.on) this.fill(); }
  fresh(which) { this.key.classList.toggle('fresh', Object.keys(which).length > 0); if (this.on) this.fill(); }
  toggle(yes) { if (yes === this.on) return; this.on = yes; this.root.hidden = !yes; this.key.setAttribute('aria-expanded', yes); this.key.classList.toggle('open', yes); this.onOpen(yes); if (yes) { this.shown = true; this.fill(); this.top(); } }

  fill() {
    this.name(); if (!this.on) return; const all = this.list(), held = document.activeElement?.closest?.('.parts-menu [data-key]')?.dataset.key, was = this.roll.scrollTop, kinds = all.filter((p) => !p.shut).length; this.sum.textContent = `${kinds} of ${all.length}`; this.waiting = [];
    this.heads.forEach(({ d, s, h, n, body }, i) => {
      const mine = all.filter((p) => p.def.drawer === d.id), open = this.shown && i === this.drawer; n.textContent = `${mine.filter((p) => !p.shut).length} of ${mine.length}`; h.dataset.key = d.id; h.setAttribute('aria-expanded', open); s.classList.toggle('open', open); h.classList.toggle('fresh', mine.some((p) => p.fresh)); body.replaceChildren(); if (!open) return;
      for (const p of mine.sort((a, b) => a.shut - b.shut)) this.row(p, body);
    });
    this.roll.scrollTop = was; if (held) (this.roll.querySelector(`[data-key="${CSS.escape(held)}"]`) ?? this.roll.querySelector(`[data-key="part ${this.part}"]`))?.focus({ preventScroll: true });
  }
  row(p, body) {
    const open = this.part === p.id && !p.shut, r = el('div', `row${p.shut ? ' locked' : ''}${p.on.length ? ' on' : ''}${open ? ' open' : ''}`, body), b = el('button', p.fresh ? 'fresh' : null, r); b.type = 'button'; b.dataset.key = `part ${p.id}`; b.setAttribute('aria-expanded', open); this.draw(p.id, el('canvas', null, b));
    const t = el('span', null, b), what = el('b', null, t, p.def.name); el('small', null, what, ` ${p.def.mass} kg`); el('span', null, t, p.shut ? p.how : p.def.about); if (p.on.length) el('em', null, t, `On: ${p.on.join(', ')}`);
    b.addEventListener('click', () => { if (p.shut) { r.classList.remove('no'); void r.offsetWidth; r.classList.add('no'); return; } this.part = open ? null : p.id; if (p.fresh) this.onSeen(p.id); this.fill(); this.roll.querySelector('.row.open')?.scrollIntoView({ block: 'nearest' }); }); if (!open) return;
    const at = el('div', 'places', r); at.setAttribute('role', 'group'); at.setAttribute('aria-label', `Where to put the ${p.def.name.toLowerCase()}`); for (const o of p.open) { const q = el('button', null, at, cap(o.name)); q.type = 'button'; q.dataset.key = `at ${o.name}`; q.addEventListener('click', () => this.onFit(p.id, o.on)); }
    if (p.on.length) { const q = el('button', 'off', at, 'Take off'); q.type = 'button'; q.dataset.key = 'off'; q.addEventListener('click', () => this.onOff(p.id)); } if (!p.open.length && !p.on.length) el('span', 'full', at, 'No free place for it. Take something off first.');
  }

  /** The open drawer to the top of the list. */
  top() { this.roll.scrollTop = this.heads[this.drawer].s.offsetTop - this.roll.offsetTop - 4; }

  /** A small picture of it: one a frame is made, the first time it is needed. */
  draw(id, c) { c.width = c.height = SMALL; c.setAttribute('aria-hidden', 'true'); const p = this.pictures.get(id); if (p) c.getContext('2d').drawImage(p, 0, 0); else this.waiting.push([id, c]); }
  update(renderer) {
    if (!this.on || !this.waiting.length) return; const [id, c] = this.waiting.shift(), g = c.getContext('2d');
    if (!this.studio) { const s = this.studio = new THREE.Scene(), l = new THREE.DirectionalLight(0xfff2de, 3.4), m = new THREE.DirectionalLight(0x9fc4ff, 1.3); l.position.set(1.4, 2.4, 2); m.position.set(-2, 0.6, -0.6); s.add(new THREE.HemisphereLight(0xffffff, 0x8a7a8a, 1.9), l, m); this.eye = new THREE.PerspectiveCamera(24, 1, 0.05, 20); this.film = new THREE.WebGLRenderTarget(SMALL, SMALL, { samples: 4, colorSpace: THREE.SRGBColorSpace }); this.bits = new Uint8Array(SMALL * SMALL * 4); }
    const { studio, eye, film, bits } = this, o = this.model(id), box = new THREE.Box3().setFromObject(o), mid = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2, far = r / Math.sin(0.2094) * 0.94; eye.position.set(mid.x + far * 0.52, mid.y + far * 0.36, mid.z + far * 0.77); eye.lookAt(mid); studio.add(o);
    const was = { t: renderer.getRenderTarget(), a: renderer.getClearAlpha(), c: renderer.getClearColor(new THREE.Color()), auto: renderer.autoClear, tone: renderer.toneMapping }; renderer.setRenderTarget(film); renderer.setClearColor(0, 0); renderer.autoClear = true; renderer.toneMapping = THREE.NoToneMapping; renderer.clear(); renderer.render(studio, eye); renderer.readRenderTargetPixels(film, 0, 0, SMALL, SMALL, bits); renderer.setRenderTarget(was.t); renderer.setClearColor(was.c, was.a); renderer.autoClear = was.auto; renderer.toneMapping = was.tone; studio.remove(o);
    const pic = document.createElement('canvas'); pic.width = pic.height = SMALL; const x = pic.getContext('2d'), d = x.createImageData(SMALL, SMALL); for (let y = 0; y < SMALL; y++) d.data.set(bits.subarray((SMALL - 1 - y) * SMALL * 4, (SMALL - y) * SMALL * 4), y * SMALL * 4); x.putImageData(d, 0, 0); this.pictures.set(id, pic); g.drawImage(pic, 0, 0);
  }
}
