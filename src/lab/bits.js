/** The small things the jukebox and Lily's iPod are both made of. */
export const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
export const button = (parent, text, click, cls) => { const b = el('button', cls, parent, text); b.type = 'button'; b.addEventListener('click', () => click(b)); return b; };
export const ICONS = {
  back: '<path d="M4 4h3.6v7L20 3.6v16.8L7.6 13v7H4z"/>', next: '<path d="M20 4h-3.6v7L4 3.6v16.8L16.4 13v7H20z"/>',
  play: '<path d="M5 2.6 21.4 12 5 21.4z"/>', pause: '<path d="M4.6 3h5.2v18H4.6zM14.2 3h5.2v18h-5.2z"/>',
  heart: '<path class="shape" d="M12 20.4 3.9 12.3a5 5 0 0 1 7.1-7.1l1 1 1-1a5 5 0 0 1 7.1 7.1z"/>',
  ear: '<path class="line" d="M4 15v-3a8 8 0 0 1 16 0v3"/><path class="shape" d="M3.4 13.6h4.2v6.8H5.2a1.8 1.8 0 0 1-1.8-1.8zM20.6 13.6h-4.2v6.8h2.4a1.8 1.8 0 0 0 1.8-1.8z"/>',
  ban: '<path class="line" d="M12 3.4a8.6 8.6 0 1 0 0 17.2 8.6 8.6 0 0 0 0-17.2zM6 6l12 12"/>',
  loop: '<path class="line" d="M4 11.5V10a4 4 0 0 1 4-4h11M15.6 2.4 19.4 6l-3.8 3.6M20 12.5V14a4 4 0 0 1-4 4H5M8.4 21.6 4.6 18l3.8-3.6"/>',
  tick: '<path class="line" d="m4 13 5.5 5.5L20 6.5"/>', add: '<path class="line" d="M12 4v16M4 12h16"/>', soon: '<path class="line" d="M3.5 5.5h10M3.5 12h7M3.5 18.5h10M15 8l5 4-5 4M20 12h-6"/>',
  mix: '<path class="line" d="M3 7h4l9 10h5M3 17h4l2.6-2.9M13.4 9.9 16 7h5M18 4l3 3-3 3M18 14l3 3-3 3"/>', loud: '<path d="M3 9h4l5-5v16l-5-5H3z"/><path class="line" d="M15.5 8.5a5 5 0 0 1 0 7M18 5.5a9 9 0 0 1 0 13"/>',
  grip: '<path d="M4 6h16v2.4H4zM4 10.8h16v2.4H4zM4 15.6h16V18H4z"/>', out: '<path class="line" d="m6 6 12 12M18 6 6 18"/>',
};
export const icon = (parent, name, label, click, cls = '') => { const b = button(parent, undefined, click, `icon ${cls}`); draw(b, name); b.setAttribute('aria-label', label); b.title = label; return b; };
export const draw = (b, name) => { if (b.drawn !== name) { b.drawn = name; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`; } };
export const press = (b, yes) => { if (b.getAttribute('aria-pressed') !== String(yes)) b.setAttribute('aria-pressed', yes); };
export const call = (b, label) => { if (b.title !== label) { b.title = label; b.setAttribute('aria-label', label); } };
export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** A row of a queue by its handle: it goes with the hand, and the others make way. `ui`: { box, list, rows, fill(), onPress(), drop, idle }, `r`: { id, li, grip }. */
export function dragging(ui, r) {
  const { list } = ui, move = (to) => { const from = ui.rows.indexOf(r); if (!ui.box.shelf.move(from, to)) return; ui.fill(); };
  r.grip.addEventListener('keydown', (e) => { const way = { ArrowUp: -1, ArrowDown: 1 }[e.code]; if (!way) return; e.preventDefault(); move(ui.rows.indexOf(r) + way); const now = ui.rows.find((x) => x.id === r.id); now.grip.focus(); now.li.scrollIntoView({ block: 'nearest' }); });
  r.grip.addEventListener('pointerdown', (e) => {
    if (e.button || ui.drop) return; e.preventDefault(); r.grip.focus({ preventScroll: true });
    let y = e.clientY, frame = 0, held = true; const hold = y - r.li.getBoundingClientRect().top; r.li.classList.add('held');
    const follow = () => { // every frame, for the list may be rolling under it
      if (!held) return;
      const box = list.getBoundingClientRect(), edge = 36; list.scrollTop += y < box.top + edge ? -6 : y > box.bottom - edge ? 6 : 0; ui.idle = 0;
      r.li.style.translate = 'none'; const mid = y - hold + r.li.offsetHeight / 2; let before = null;
      for (const li of list.children) if (li !== r.li) { const b = li.getBoundingClientRect(); if (mid < b.top + b.height / 2) { before = li; break; } }
      if (r.li.nextElementSibling !== before) list.insertBefore(r.li, before);
      const low = box.top, high = box.bottom - r.li.offsetHeight; r.li.style.translate = `0 ${Math.max(low, Math.min(high, y - hold)) - r.li.getBoundingClientRect().top}px`; frame = requestAnimationFrame(follow);
    };
    const go = (m) => { if (m.pointerId === e.pointerId) y = m.clientY; }, end = (u) => { if (u.pointerId === e.pointerId) ui.drop(true); };
    ui.drop = (kept) => { ui.drop = null; held = false; cancelAnimationFrame(frame); window.removeEventListener('pointermove', go); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); const to = [...list.children].indexOf(r.li); r.li.classList.remove('held'); r.li.style.translate = ''; if (kept) { ui.onPress(); move(to); ui.rows.find((x) => x.id === r.id)?.grip.focus({ preventScroll: true }); } };
    window.addEventListener('pointermove', go); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end); follow();
  });
}
