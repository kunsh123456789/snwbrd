import * as THREE from 'three';
import './whoiswho.css';

const LONG = 6.5, _v = new THREE.Vector3();

/** Once, right at the start: which of the two she is, and which is you. */
export class WhoIsWho {
  constructor() {
    const r = this.root = document.createElement('div'); r.id = 'who'; r.setAttribute('role', 'status');
    r.innerHTML = '<p class="her"><b>Lily</b><i></i></p><p class="you"><b>You</b><span>Her assistant, right behind her. This is what you see.</span></p>'; document.body.append(r);
    [this.her, this.you] = r.children; this.t = LONG;
  }
  get on() { return this.t < LONG; }
  start() { this.t = 0; }
  stop() { this.t = LONG; this.show(false); }
  show(v) { if (v === this.shown) return; this.shown = v; this.root.classList.toggle('on', v); document.body.classList.toggle('who-is-who', v); }
  /** `head`: where hers is, in the world. `clear`: nothing else is in the way; otherwise it waits. */
  update(dt, head, camera, clear) {
    if (!this.on) return; if (clear) this.t += dt; this.show(clear && this.on && this.t > 0.3); if (!clear) return;
    _v.copy(head).project(camera); const x = THREE.MathUtils.clamp((_v.x + 1) / 2, 0.06, 0.94) * innerWidth, y = THREE.MathUtils.clamp((1 - _v.y) / 2, 0.12, 0.8) * innerHeight; this.her.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }
}
