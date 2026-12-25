import * as THREE from 'three';
import { TERRACE } from '../runs.js';
import { Room } from './Room.js';
import { uRoom } from '../skins.js';
import { PLANS } from './plans.js';
import { UPSTAIRS } from './upstairs.js';
import { GARAGE_ROOM } from './garage.js';
import { AIR } from '../../render/air.js';
import { HOUSES } from '../../parlour/games.js';
import { furnish } from '../../parlour/tables.js';

const FOV = 80, WIDE = 2.2, FAR = 15, LAMPS = 5;         // the view out: degrees up and down, width to height, metres away from the glass
export const lampLight = 0xffecd2;

/** The insides of the buildings. They share one little world of their own, and are built the first time you go in. */
export class Rooms {
  constructor() {
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0x8c9cbb);
    this.root = new THREE.Group(); this.root.position.set(0, TERRACE.y, TERRACE.z); this.scene.add(this.root); // where the plaza is, so that heights and distances mean the same in and out
    this.made = {}; this.now = null;
    this.root.add(new THREE.HemisphereLight(0xfff2e4, 0xa8968c, 2.5));
    const top = this.top = new THREE.DirectionalLight(0xffeedb, 1.5); top.position.set(2.2, 9, 3); top.castShadow = true; top.shadow.mapSize.set(2048, 2048); top.shadow.bias = -0.0006; top.shadow.normalBias = 0.03; top.shadow.radius = 5;
    const c = top.shadow.camera; c.left = c.bottom = -10; c.right = c.top = 10; c.near = 0.5; c.far = 20; this.root.add(top, top.target);
    this.lamps = Array.from({ length: LAMPS }, () => { const l = new THREE.PointLight(lampLight, 0, 14, 1.7); this.root.add(l); return l; }); // always as many: the materials need not be made anew
    this.view = new THREE.WebGLRenderTarget(1408, 640, { type: THREE.HalfFloatType, samples: 4 });
    const tall = 2 * FAR * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    this.outside = new THREE.Mesh(new THREE.PlaneGeometry(tall * WIDE, tall), new THREE.MeshBasicMaterial({ map: this.view.texture, fog: false })); this.outside.rotation.y = Math.PI; this.root.add(this.outside);
    this.eye = new THREE.PerspectiveCamera(FOV, WIDE, 0.3, 14000);
  }

  room(id) { return this.made[id] ??= new Room(this.extra && id in this.extra ? this.extra[id]() : id === 'GARAGE' ? GARAGE_ROOM : id in HOUSES ? { ...PLANS[id], make: (r) => { PLANS[id].make(r); furnish(r, id); } } : PLANS[id] ?? UPSTAIRS[id]); }

  /** To be built anew the next time: something in it has changed. */
  forget(id) { const r = this.made[id]; if (!r) return; delete this.made[id]; if (this.now === r) return; r.group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); }

  /** Go in by `door`: { id, x, z, rot }, in the village's axes. */
  enter(door) {
    if (this.now) this.root.remove(this.now.group);
    const r = this.now = this.room(door.id); this.root.add(r.group); uRoom.value.set(r.w, r.vault ? 60 : r.h, r.d, uRoom.value.w);
    r.group.traverse((o) => { if (o.isMesh && o.position.y === 0 && o.material.vertexColors) o.castShadow = !o.material.isMeshBasicMaterial && !o.material.transparent; });
    this.lamps.forEach((l, i) => { const [x, y, z, power, color] = r.lights[i] ?? [0, 2, 0, 0]; l.position.set(x, y, z); l.intensity = power; l.color.set(color ?? lampLight); });
    this.outside.position.set(0, 1.7, r.d / 2 + FAR);
    this.eye.position.set(door.x, TERRACE.y + 1.7, door.z + TERRACE.z);
    this.eye.lookAt(door.x + Math.sin(door.rot), TERRACE.y + 1.7, door.z + TERRACE.z + Math.cos(door.rot));
    return r;
  }
  leave() { if (this.now) this.root.remove(this.now.group); this.now = null; }

  /** What the windows show: the village as it is right now, seen from the door. */
  look(renderer, village) {
    const night = AIR.value[22]; // the light of day on the panes is gone then
    this.now?.group.traverse((o) => { const m = o.material; if (m?.transparent && m.isMeshStandardMaterial) m.opacity = (m.userData.day ??= m.opacity) * (1 - 0.75 * night); });
    const was = renderer.getRenderTarget(), tone = renderer.toneMapping;
    renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(this.view); renderer.render(village, this.eye); renderer.setRenderTarget(was); renderer.toneMapping = tone;
  }
  update(dt) { this.now?.update(dt, this.lamps); }
}
