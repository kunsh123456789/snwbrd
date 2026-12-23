import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import oldB64 from '../../assets/models/rider_puffer.glb?base64';

/**
 * How she looked at first, worn as an outfit: the whole earlier model, face and all, hung on the bones she has now (they are the
 * same ones, standing the same way). Two groups: plain colours, and the face with its picture. No brush marks and no ink: she had none then.
 */
export async function oldSelf() {
  const { scene } = await new GLTFLoader().parseAsync(Uint8Array.from(atob(oldB64), (c) => c.charCodeAt(0)).buffer, ''), flat = [], face = []; let map = null; const names = [];
  scene.traverse((o) => {
    if (!o.isSkinnedMesh) return; const src = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, n = src.attributes.position.count, g = new THREE.BufferGeometry(), own = o.material.map, col = new Float32Array(n * 3), si = new Uint16Array(n * 4), c = own ? new THREE.Color(1, 1, 1) : o.material.color;
    for (let i = 0; i < n; i++) { c.toArray(col, i * 3); for (let k = 0; k < 4; k++) { const name = o.skeleton.bones[src.attributes.skinIndex.getComponent(i, k)].name; let at = names.indexOf(name); if (at < 0) at = names.push(name) - 1; si[i * 4 + k] = at; } }
    const sw = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) sw[i] = src.attributes.skinWeight.getComponent(i >> 2, i & 3);
    g.setAttribute('position', src.attributes.position).setAttribute('normal', src.attributes.normal).setAttribute('uv', own ? src.attributes.uv : new THREE.BufferAttribute(new Float32Array(n * 2), 2)).setAttribute('color', new THREE.BufferAttribute(col, 3)).setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)).setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    if (own) { map = own; face.push(g); } else flat.push(g);
  });
  const all = mergeGeometries([mergeGeometries(flat), mergeGeometries(face)], true);
  return { map, /** `at(name)`: where a bone is in the skeleton. */ sewn(at) { const g = all.clone(), where = names.map(at), j = g.attributes.skinIndex.array; for (let i = 0; i < j.length; i++) j[i] = where[j[i]]; return g; } };
}
