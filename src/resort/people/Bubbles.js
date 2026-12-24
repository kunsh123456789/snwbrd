import * as THREE from 'three';
import { TERRACE } from '../runs.js';
import { land } from '../land.js';
import './bubbles.css';

const _v = new THREE.Vector3(), FAR = 15, SHOUT = 50, _c = new THREE.Vector3();
/** The villagers' words, over their heads. */
export class Bubbles {
  constructor(people) { this.people = people; this.root = document.createElement('div'); this.root.id = 'bubbles'; document.body.append(this.root); this.all = new Map(); }
  make(p) { const e = document.createElement('p'), said = document.createElement('span'), unsaid = document.createElement('span'); unsaid.className = 'unsaid'; e.append(said, unsaid); this.root.append(e); const b = { e, said, unsaid }; this.all.set(p, b); return b; }
  /** `room`: only whoever is in the same room. */
  update(camera, on, room = false) {
    this.root.hidden = !on; if (!on) return;
    for (const p of this.people) {
      const s = !room === !p.spot ? p.saying : null, at = p.spot ?? p, b = this.all.get(p) ?? (s && this.make(p)); if (!b) continue;
      _v.set(at.x, TERRACE.y + (p.spot ? 0 : land(p.x, p.z)) + 1.96 * p.who.size + (p.who.big ? 0.1 : 0), at.z + TERRACE.z); const near = _v.distanceTo(camera.position) < (s?.loud ? SHOUT : FAR); _c.copy(_v).applyMatrix4(camera.matrixWorldInverse); _v.project(camera);
      const out = s?.loud && (_c.z > -0.5 || Math.abs(_v.x) > 1); if (out) _v.set(_c.x < 0 ? -1 : 1, 0.25, 0); // shouted from behind her: at that side of the screen
      b.e.classList.toggle('out', !!out);
      const show = !!s && near && _v.z < 1 && Math.abs(_v.x) < 1.15; b.e.classList.toggle('on', show); if (!s) continue; // the words stay while it fades
      const n = Math.floor(s.shown); if (b.n !== n || b.text !== s.text) { b.n = n; b.text = s.text; b.said.textContent = s.text.slice(0, n); b.unsaid.textContent = s.text.slice(n); b.w = b.e.offsetWidth / 2; b.h = b.e.offsetHeight; }
      const W = innerWidth, by = s.beside ? 0.19 * innerHeight + b.w : 0, x = THREE.MathUtils.clamp((_v.x + 1) / 2 * W + by, b.w + 12, W - b.w - 12), y = Math.max((1 - _v.y) / 2 * innerHeight, b.h + 120); // `beside`: too near for over their head
      b.e.style.translate = `${(x - b.w).toFixed(1)}px ${(y - b.h).toFixed(1)}px`;
    }
  }
}
