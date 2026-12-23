import './yell.css';

const LONG = [0.8, 1.3, 1.9, 2.4]; // s it stays, by how loud
/** What comes out of him by itself. The louder, the bigger the block and the less it holds still. */
export class YellBox {
  constructor() { const r = this.root = document.createElement('div'), b = document.createElement('b'); r.id = 'yell'; r.setAttribute('aria-live', 'polite'); r.append(b); this.text = b; document.body.append(r); this.left = 0; }
  show(text, loud = 1) { this.text.textContent = text; this.root.dataset.loud = loud; this.root.classList.add('on'); this.left = LONG[loud]; }
  hide() { if (this.left > 0) { this.left = 0; this.root.classList.remove('on'); } }
  update(dt) { if (this.left > 0 && (this.left -= dt) <= 0) { this.left = 0; this.root.classList.remove('on'); } }
}
