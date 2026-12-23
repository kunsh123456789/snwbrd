import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const _c = new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
let seed = 7;
export const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + ((b - a) * seed) / 2147483647; };
/** Do something without its throws of the dice counting: what comes after stays as it was. */
export function aside(make) { const was = seed; const out = make(); seed = was; return out; }

const MATERIALS = {
  matte: () => new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.88 }),
  metal: () => new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.36, metalness: 0.35 }),
  glow: () => new THREE.MeshBasicMaterial({ vertexColors: true }),
  glass: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }),
};

/** Collects many small coloured shapes and merges them into one mesh per material: hand-cut look, few draw calls. */
export class Kit {
  constructor() { this.lists = {}; }

  /** `vary` is how much the shade wanders from face to face. */
  add(geo, color, { at = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], mat = 'matte', vary = 0.07 } = {}) {
    const quads = /Box|Plane/.test(geo.type) ? 6 : 3;
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(_m.compose(new THREE.Vector3(...at), _q.setFromEuler(_e.set(...rot)), new THREE.Vector3(...scale)));
    g.deleteAttribute('uv');
    const n = g.attributes.position.count, col = new Float32Array(n * 3);
    _c.set(color);
    for (let i = 0; i < n; i += quads) {
      const k = 1 + rnd(-vary, vary);
      for (let j = i; j < Math.min(n, i + quads); j++) col.set([_c.r * k, _c.g * k, _c.b * k], j * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    (this.lists[mat] ??= []).push(g);
    return this;
  }
  box(size, color, o) { return this.add(new THREE.BoxGeometry(...size), color, o); }
  cyl(r0, r1, h, color, o = {}) { return this.add(new THREE.CylinderGeometry(r1, r0, h, o.sides ?? 12, 1, o.open ?? false), color, o); }
  ball(r, color, o = {}) { return this.add(new THREE.IcosahedronGeometry(r, o.detail ?? 1), color, o); }
  torus(r, t, color, o = {}) { return this.add(new THREE.TorusGeometry(r, t, o.tube ?? 6, o.sides ?? 16, o.arc ?? Math.PI * 2), color, o); }
  /** A round bar through a list of points. */
  pipe(points, r, color, o = {}) {
    for (let i = 0; i < points.length - 1; i++) {
      const a = new THREE.Vector3(...points[i]), b = new THREE.Vector3(...points[i + 1]), d = b.clone().sub(a), len = d.length();
      _q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      const e = new THREE.Euler().setFromQuaternion(_q);
      this.cyl(r, r, len, color, { sides: 8, ...o, at: a.add(b).multiplyScalar(0.5).toArray(), rot: [e.x, e.y, e.z] });
      if (i) this.ball(r * 1.25, color, { ...o, at: points[i] });
    }
    return this;
  }

  /** Everything in one lump, whatever it is made of, with its middle at the origin. Returns the shape and where that middle was. */
  fuse() {
    const geo = mergeGeometries(Object.values(this.lists).flat()), at = new THREE.Vector3();
    geo.computeBoundingBox(); geo.boundingBox.getCenter(at); geo.translate(-at.x, -at.y, -at.z);
    return { geo, at };
  }

  build({ cast = true, receive = true } = {}) {
    const group = new THREE.Group();
    for (const [mat, list] of Object.entries(this.lists)) {
      const mesh = new THREE.Mesh(mergeGeometries(list), MATERIALS[mat]());
      mesh.castShadow = cast && mat !== 'glow' && mat !== 'glass';
      mesh.receiveShadow = receive && mat !== 'glow';
      group.add(mesh);
    }
    return group;
  }
}

/** A flat picture drawn with canvas commands. */
export function picture(w, h, width, height, draw, { glow = false } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, height), glow ? new THREE.MeshBasicMaterial({ map }) : new THREE.MeshStandardMaterial({ map, roughness: 0.95 }));
  m.receiveShadow = !glow;
  return m;
}
