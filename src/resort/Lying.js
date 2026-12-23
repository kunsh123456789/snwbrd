import * as THREE from 'three';
import { land } from './land.js';
import { TERRACE } from './runs.js';

const INK = '#23151a', PAPER = '#efe6d6';
/** What the finds look like, half a metre wide so that they can be seen: src/story/bag.js. */
const DRAW = {
  label: (c) => { c.fillStyle = '#c9a877'; c.beginPath(); c.moveTo(0, 0); c.lineTo(256, 0); c.lineTo(250, 60); c.lineTo(236, 92); c.lineTo(246, 130); c.lineTo(226, 180); c.lineTo(0, 180); c.fill(); c.fillStyle = INK; c.fillRect(18, 22, 120, 12); c.fillRect(18, 46, 86, 8); c.fillRect(18, 62, 100, 8); for (let i = 0; i < 22; i++) c.fillRect(18 + i * 6, 122, 1 + (i * 7) % 4, 38); c.beginPath(); c.moveTo(196, 116); c.lineTo(214, 148); c.lineTo(178, 148); c.fill(); c.fillStyle = '#c9a877'; c.beginPath(); c.arc(196, 138, 5, 0, 7); c.fill(); },
  photo: (c) => { c.fillStyle = PAPER; c.fillRect(0, 0, 256, 180); const g = c.createLinearGradient(0, 10, 0, 150); g.addColorStop(0, '#7d8ea6'); g.addColorStop(1, '#d9dfe8'); c.fillStyle = g; c.fillRect(12, 10, 232, 140); c.fillStyle = '#4c5a6b'; c.beginPath(); c.moveTo(12, 118); c.lineTo(80, 52); c.lineTo(130, 100); c.lineTo(180, 40); c.lineTo(244, 112); c.lineTo(244, 150); c.lineTo(12, 150); c.fill(); c.filter = 'blur(3px)'; c.fillStyle = '#17131a'; c.beginPath(); c.ellipse(176, 100, 7, 17, 0.12, 0, 7); c.fill(); c.filter = 'none'; },
};
/** Things to pick up in the village, stuck in the snow under a small light. Each is a spot of the resort's, like a door. */
export class Lying {
  /** `free(id)`: whether it is still there. */
  constructor(resort, finds, free) {
    Object.assign(this, { free, now: null, t: 0 });
    this.all = finds.map((find) => {
      const [x, z] = find.at, y = TERRACE.y + land(x, z), group = new THREE.Group(), c = document.createElement('canvas'); c.width = 256; c.height = 180; DRAW[find.id](c.getContext('2d')); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
      const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.35), new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 })); paper.position.y = 0.2; paper.rotation.set(-0.45, find.turn, 0.12, 'YXZ'); paper.castShadow = true;
      const mark = new THREE.Mesh(new THREE.OctahedronGeometry(0.07), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.2, 2) })); group.add(paper, mark); group.position.set(x, y, z + TERRACE.z); resort.scene.add(group);
      const spot = { id: 'find', find, at: group.position, text: 'Pick it up' }; return { find, group, mark, spot };
    });
    this.resort = resort; this.rebuild();
  }
  rebuild() { const { spots } = this.resort; for (const a of this.all) { const yes = this.free(a.find.id), i = spots.indexOf(a.spot); a.group.visible = yes; if (yes && i < 0) spots.push(a.spot); else if (!yes && i >= 0) spots.splice(i, 1); } }
  update(dt) { this.t += dt; for (const { mark } of this.all) { mark.position.y = 0.72 + 0.05 * Math.sin(this.t * 2.4); mark.rotation.y = this.t * 1.6; } }
}
