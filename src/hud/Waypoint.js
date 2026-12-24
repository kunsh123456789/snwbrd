import * as THREE from 'three';

const _v = new THREE.Vector3(), UP = 2.6;               // m over the place that the words stand
/** Where to go, out in the world: a light over the place, and its name and how far it is, at the edge of the picture when it is out of sight. */
export class Waypoint {
  constructor(scene) {
    const root = this.root = document.createElement('div'); root.id = 'waypoint'; const p = document.createElement('p'); this.name = document.createElement('span'); this.far = document.createElement('b'); p.append(this.name, this.far); this.tip = document.createElement('i'); root.append(p, this.tip); root.setAttribute('aria-hidden', 'true'); document.body.append(root);
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.9, 60, 20, 1, true).translate(0, 30, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.8, 0.25), transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); this.beam.visible = false; scene.add(this.beam);
  }
  /** `point`: { name, at, lit: it has a light of its own } or null. `from`: where she is. `corner`: { x, y }, how far the map and the list under it reach. */
  update(point, camera, from, corner = null) {
    this.root.classList.toggle('on', !!point); this.beam.visible = !!point && !point.lit; if (!point) return;
    const d = Math.hypot(point.at.x - from.x, point.at.z - from.z), { w, h } = page; this.beam.position.copy(point.at); this.beam.material.opacity = 0.2 * Math.min(1, Math.max(0, (d - 5) / 15));
    if (d < 5) return void this.root.classList.remove('on');
    if (this.name.textContent !== point.name) this.name.textContent = point.name; const far = `${Math.round(d)} m`; if (this.far.textContent !== far) this.far.textContent = far;
    const spot = place(_v.copy(point.at).setY(point.at.y + UP + (point.lit ? 2 : 1.6)).applyMatrix4(camera.matrixWorldInverse), camera, w, h), long = 34 + this.name.textContent.length * 5;
    if (corner && spot.edge && spot.x - long < corner.x && spot.y - 44 < corner.y) { if (corner.y + 60 < h - 80 && (Math.cos(spot.turn) < -0.7 || corner.x + long + 20 > w - 92)) spot.y = corner.y + 60; else spot.x = Math.min(w - 92, corner.x + long + 20); } // beside the list, not under it
    this.root.classList.toggle('edge', spot.edge); this.root.style.transform = `translate(${spot.x.toFixed(1)}px, ${spot.y.toFixed(1)}px)`; if (spot.edge) this.tip.style.setProperty('--to', `${spot.turn.toFixed(3)}rad`);
  }
}
/** From where it is as the camera sees it (`v`, -z ahead) to a place on the page. */
const page = { w: 0, h: 0 }, sized = () => { page.w = window.innerWidth; page.h = window.innerHeight; }; if (typeof window !== 'undefined') { sized(); window.addEventListener('resize', sized); } // asking for it every picture makes the browser lay the whole page out again
export function place(v, camera, w, h) {
  const tan = Math.tan((camera.fov * Math.PI) / 360), side = 92, top = 165, foot = 110, ahead = v.z < -0.1, k = Math.max(0.1, Math.abs(v.z)) * tan;
  const x = (v.x / k / camera.aspect) * w / 2, y = (-v.y / k) * h / 2, sx = w / 2 + x, sy = h / 2 + y;
  if (ahead && sx > side && sx < w - side && sy > top && sy < h - foot) return { x: sx, y: sy, edge: false, turn: 0 };
  const dx = x || 0.001, dy = ahead ? y : Math.max(Math.abs(y), h * 0.15), m = Math.min((w / 2 - side) / Math.abs(dx), (dy < 0 ? h / 2 - top : h / 2 - foot) / Math.max(0.001, Math.abs(dy))); // behind her: along the foot of the picture, on its side
  return { x: w / 2 + dx * m, y: h / 2 + dy * m, edge: true, turn: Math.atan2(dy, dx) };
}
