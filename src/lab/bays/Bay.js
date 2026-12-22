import * as THREE from 'three';
import { Kit, rnd } from './Kit.js';
import { settle } from '../../resort/skins.js';

export const BACK = -2.3, CEIL = 3.05, WING = 0.35;  // the back wall, the ceiling, and how far out the walls between the areas come
export const HAND = '"Segoe Print","Bradley Hand","Chalkboard SE","Comic Sans MS",cursive';
const WOOD = '#7a5236', DARK = '#4c3527', STONE = '#6d6a70';

/**
 * One area of the lab beside the workbench, drawn as a scene of its own: its lamps light nothing but itself, and it costs nothing
 * while you are elsewhere. Everything is placed from the middle of its floor; `hw` is half its width.
 */
export class Bay {
  constructor(x, hw, { floor = 'stone', wall = '#8a8078', low = null, gloss = false, bare = false, y = 0, used = 0.5, back = BACK, top = CEIL } = {}) {
    this.room = { x, y, half: hw, back, top: y + top, used }; this.x = x; this.y = y; this.hw = hw; this.time = 0; this.items = []; this.ticks = [];
    this.scene = new THREE.Scene();
    this.group = new THREE.Group(); this.group.position.set(x, y, 0); this.scene.add(this.group);
    this.box = new THREE.Box3(new THREE.Vector3(x - hw - 0.15, -0.1, BACK - 0.2), new THREE.Vector3(x + hw + 0.15, CEIL + 0.2, 3.4));
    this.k = new Kit(); this.glass = new Kit();
    if (!bare) this.shell(floor, wall, low, gloss);
  }

  shell(floor, wall, low, gloss) {
    const k = this.k, { hw } = this, W = 2 * hw + 0.3;
    k.box([W, 0.02, 6], '#35323a', { skin: 'concrete', at: [0, -0.06, 0.65] });
    if (floor === 'stone') { const n = Math.round(W / 0.78), s = W / n; for (let x = 0; x < n; x++) for (let z = 0; z < 8; z++) k.box([s - 0.02, 0.06, 0.7], '#5b565a', { skin: 'stone', whole: true, at: [-W / 2 + (x + 0.5) * s, -0.03 + rnd(-0.006, 0.004), BACK + 0.35 + z * 0.72], vary: 0.09 }); }
    else if (floor === 'tile') { const n = Math.round(W / 0.45), s = W / n; for (let x = 0; x < n; x++) for (let z = 0; z < 13; z++) k.box([s - 0.012, 0.06, 0.438], (x + z) % 2 ? '#b9ab93' : '#7d4a3e', { skin: 'tile', at: [-W / 2 + (x + 0.5) * s, -0.03, BACK + 0.22 + z * 0.45], vary: 0.08 }); }
    else for (let z = 0; z < 26; z++) { const cut = rnd(-hw * 0.6, hw * 0.6); for (const [a, b] of [[-W / 2, cut], [cut, W / 2]]) k.box([b - a - 0.01, 0.06, 0.212], '#84593b', { at: [(a + b) / 2, -0.03 + rnd(-0.003, 0.003), BACK + 0.11 + z * 0.22], vary: 0.13 }); }
    // the back wall and the two between the areas: stone low down (or boards), plaster above
    const course = (len, place) => { for (let r = 0; r < 5; r++) for (let s = -len / 2; s < len / 2 - 0.02;) { const w = Math.min(rnd(0.32, 0.62), len / 2 - s); place(s + w / 2, 0.14 + r * 0.27, Math.max(0.03, w - 0.025), 0.25, rnd(0.1, 0.17)); s += w; } };
    const deep = WING - BACK, mid = (WING + BACK) / 2;
    if (low) { const n = Math.round(W / 0.17); for (let i = 0; i < n; i++) k.box([W / n - 0.012, 1.36, 0.07], low, { skin: gloss ? 'board' : 'wood', at: [-W / 2 + (i + 0.5) * W / n, 0.68, BACK + 0.02], vary: 0.1 }); for (const s of [-1, 1]) for (let i = 0; i < 15; i++) k.box([0.07, 1.36, deep / 15 - 0.012], low, { skin: gloss ? 'board' : 'wood', at: [s * (hw + 0.03), 0.68, BACK + (i + 0.5) * deep / 15], vary: 0.1 }); }
    else { course(W, (s, y, w, h, d) => k.box([w, h, d], STONE, { skin: 'stone', at: [s, y, BACK + 0.02], vary: 0.13 })); for (const q of [-1, 1]) course(deep, (s, y, w, h, d) => k.box([d, h, w], STONE, { skin: 'stone', at: [q * (hw + 0.06), y, mid + s], vary: 0.13 })); }
    k.box([W, 2, 0.1], wall, { skin: 'plaster', at: [0, 2.3, BACK - 0.03], vary: 0 }).box([W, 0.07, 0.2], DARK, { at: [0, 1.38, BACK + 0.06] });
    for (const s of [-1, 1]) {
      k.box([0.1, 1.75, deep], wall, { skin: 'plaster', at: [s * (hw + 0.09), 2.2, mid], vary: 0 }).box([0.12, 0.07, deep], DARK, { at: [s * (hw + 0.06), 1.38, mid] });
      k.box([0.16, CEIL, 0.2], WOOD, { at: [s * (hw + 0.075), CEIL / 2, WING], vary: 0.1 }).box([0.16, 0.22, 3], WOOD, { at: [s * (hw + 0.075), CEIL - 0.06, WING + 1.4], vary: 0.1 }).box([0.15, 0.03, 3], WOOD, { at: [s * (hw + 0.08), 0.012, WING + 1.5], vary: 0.1 });
      k.box([0.17, CEIL, 0.17], WOOD, { at: [s * (hw - 0.05), CEIL / 2, BACK + 0.1], vary: 0.1 }).box([0.1, 0.62, 0.1], WOOD, { at: [s * (hw - 0.27), CEIL - 0.35, BACK + 0.1], rot: [0, 0, s * Math.PI / 4] });
    }
    k.box([W, 0.2, 0.2], WOOD, { at: [0, CEIL - 0.06, BACK + 0.1], vary: 0.1 }).box([W, 0.05, 6.4], '#3a2c25', { at: [0, CEIL + 0.14, 0.6] });
    const n = Math.round(W / 1.12); for (let i = 0; i < n; i++) k.box([0.16, 0.2, 6], DARK, { at: [-W / 2 + (i + 0.5) * W / n, CEIL + 0.02, 0.6], vary: 0.1 });
  }

  /** A piece of furniture (`make` builds it round the origin, facing +z), moved to its place and merged with the rest. */
  put(make, x, y, z, turn = 0, tip = 0) {
    const kit = new Kit(), m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(tip, turn, 0, 'YXZ')), new THREE.Vector3(1, 1, 1));
    make(kit);
    for (const [mat, list] of Object.entries(kit.lists)) (((mat === 'glass' ? this.glass : this.k).lists)[mat] ??= []).push(...list.map((g) => g.applyMatrix4(m)));
    return this;
  }
  /** Something that moves by itself, or a picture. */
  hang(object, x, y, z, turn = 0) { object.position.set(x, y, z); if (turn) object.rotation.y = turn; this.group.add(object); return object; }

  /** Something she has a word to say about: a box round it, its name, and what happens when it is pressed. */
  item(id, name, at, size, press = null) { this.items.push({ id, name, press, box: new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(at[0] + this.x, at[1] + this.y, at[2]), new THREE.Vector3(...size)) }); }

  /** The one lamp that throws shadows. Nothing here moves enough to draw them more than once. */
  lamp(x, y, z, tx, tz, strength = 40, color = 0xffd9a0, wide = 1) {
    const l = new THREE.SpotLight(color, strength, 7.5, wide, 0.7, 1.6);
    l.position.set(x + this.x, y + this.y, z); l.target.position.set(tx + this.x, 0.5 + this.y, tz);
    l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.014; l.shadow.radius = 4; l.shadow.camera.near = 0.3; l.shadow.camera.far = 7.5;
    l.shadow.autoUpdate = false; l.shadow.needsUpdate = true;
    this.scene.add(l, l.target); return l;
  }
  glowAt(x, y, z, color, strength, far = 4) { const l = new THREE.PointLight(color, strength, far, 1.6); l.position.set(x + this.x, y + this.y, z); this.scene.add(l); return l; }

  /** Small coloured bulbs on a wire that sags between `points`. */
  fairy(points, each = 9) {
    const wire = new Kit(), colours = ['#ffcf7a', '#ff9a6b', '#8fe0dc', '#ffcf7a', '#ffe9c2']; let last = null, n = 0;
    for (let i = 0; i < points.length - 1; i++) for (let j = 0; j <= each; j++) {
      const u = j / each, [a, b] = [points[i], points[i + 1]], p = [0, 1, 2].map((q) => a[q] + (b[q] - a[q]) * u); p[1] -= 0.2 * Math.sin(Math.PI * u);
      if (last) wire.pipe([last, p], 0.005, '#22242a');
      wire.ball(0.024, colours[n++ % 5], { at: [p[0], p[1] - 0.03, p[2]], mat: 'glow', vary: 0 }); last = p;
    }
    this.group.add(wire.build({ cast: false }));
  }

  /** Steam from something hot. */
  steam(x, y, z, size = 0.05, high = 0.2, thick = 0.24) {
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const q = c.getContext('2d'), g = q.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 32, 32);
    const map = new THREE.CanvasTexture(c), puffs = Array.from({ length: 5 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0 })); this.group.add(s); return s; }), jet = { more: 0 };
    this.ticks.push((t, dt) => { jet.more = Math.max(0, jet.more - dt * 0.5); puffs.forEach((s, i) => { const u = (t * 0.28 + i / 5) % 1, m = 1 + jet.more; s.position.set(x + 0.015 * Math.sin(t * 1.4 + i * 2), y + u * high * m, z); s.material.opacity = thick * m * Math.sin(Math.PI * u); s.scale.setScalar(size * (0.7 + 1.2 * u) * m); }); });
    return jet;
  }

  /** Lily is here, or not: with somebody moving about, the shadows have to be drawn every time. */
  company(yes) { this.here = yes; this.scene.traverse((o) => { if (o.isSpotLight) { o.shadow.autoUpdate = yes; o.shadow.needsUpdate = true; } }); }

  done() { this.group.add(this.k.build(), this.glass.build({ cast: false, receive: false })); this.k = this.glass = null; this.air = settle(this.group, this.room); return this; }
  update(dt) { this.time += dt; if (this.air) this.air.y = this.time; for (const f of this.ticks) f(this.time, dt); }
}
