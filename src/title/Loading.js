const QUIET = ['Tab', 'Escape', 'ShiftLeft', 'ShiftRight', 'ControlLeft', 'ControlRight', 'AltLeft', 'AltRight', 'MetaLeft', 'MetaRight', 'CapsLock']; // not somebody asking to come in

/**
 * The name on white in index.html, there before any of the game is. Once the game can be seen, `ready()` asks for a click;
 * a browser lets nothing sound before one, so this is the click the title's music starts with.
 */
export class Loading {
  constructor(onBegin, root = document.getElementById('loading')) {
    this.onBegin = onBegin; this.root = root; this.on = !!root; this.isReady = false;
    if (!root) return;
    this.button = root.querySelector('button');
    root.addEventListener('click', () => this.begin());
    // Made before everything else that listens for keys, so none of them hears one early.
    this.keys = (e) => {
      if (!this.on) return;
      e.stopImmediatePropagation(); if (e.code === 'Space' || e.code === 'Enter') e.preventDefault();
      if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !QUIET.includes(e.code) && !/^F\d/.test(e.code)) this.begin();
    };
    window.addEventListener('keydown', this.keys, true);
  }
  ready() { if (this.isReady || !this.on) return; this.isReady = true; this.root.classList.add('ready'); this.fill(); this.button.textContent = matchMedia('(hover: none) and (pointer: coarse)').matches ? 'tap to play' : 'click to play'; this.button.disabled = false; this.button.focus({ preventScroll: true }); }
  /** The bar goes from wherever it had got to, to its end, and makes way for the words. */
  fill() {
    const bar = this.root.querySelector('.bar'), i = bar?.firstElementChild; if (!i) return;
    i.style.transform = getComputedStyle(i).transform; bar.classList.add('full'); void i.offsetWidth; i.style.transform = 'none'; bar.setAttribute('aria-valuenow', '100');
  }
  begin() {
    if (!this.on || !this.isReady) return;
    this.on = false; window.removeEventListener('keydown', this.keys, true);
    this.button.blur(); this.root.classList.add('gone'); // still in the way of the mouse while it fades, so a double click does not press Play
    setTimeout(() => this.root.remove(), 850);
    this.onBegin();
  }
}

/** Waits for all of `things` (promises); a `late` one is only waited for so long, ms. */
export const within = (thing, late) => Promise.race([Promise.resolve(thing).catch(() => {}), new Promise((done) => setTimeout(done, late))]);
