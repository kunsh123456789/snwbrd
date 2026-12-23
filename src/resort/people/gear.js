import * as THREE from 'three';

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const mat = (color, glow = 0) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, emissive: glow ? color : '#000000', emissiveIntensity: glow });
const add = (g, geo, m, at = [0, 0, 0], rot = null) => { const o = new THREE.Mesh(geo, m); o.position.set(...at); if (rot) o.rotation.set(...rot); o.castShadow = true; g.add(o); return o; };
const cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), box = (...s) => new THREE.BoxGeometry(...s);

/** What they carry, each made the way it hangs: y up its own length. */
const MAKE = {
  torch(g) { add(g, cyl(0.02, 0.018, 0.17), mat('#23262c')); add(g, cyl(0.032, 0.022, 0.05), mat('#3a3f49'), [0, 0.1, 0]); add(g, cyl(0.028, 0.028, 0.006), mat('#fff0c0', 1.6), [0, 0.127, 0]); },
  lantern(g) { add(g, cyl(0.075, 0.085, 0.025, 6), mat('#30363e'), [0, -0.33, 0]); add(g, cyl(0.055, 0.06, 0.15, 6), mat('#ffc060', 1.8), [0, -0.24, 0]); add(g, new THREE.ConeGeometry(0.09, 0.07, 6), mat('#30363e'), [0, -0.13, 0]); for (let i = 0; i < 6; i++) add(g, box(0.008, 0.17, 0.008), mat('#30363e'), [Math.sin(i * 1.047) * 0.068, -0.24, Math.cos(i * 1.047) * 0.068]); add(g, new THREE.TorusGeometry(0.05, 0.006, 5, 12), mat('#30363e'), [0, -0.055, 0]); },
  shovel(g) { add(g, cyl(0.016, 0.016, 1.1, 8), mat('#a5764a'), [0, -0.4, 0]); add(g, cyl(0.014, 0.014, 0.13, 8), mat('#2f3a44'), [0, 0.16, 0], [0, 0, Math.PI / 2]); add(g, box(0.32, 0.34, 0.02), mat('#c0392f'), [0, -1.08, 0.02], [0.12, 0, 0]); add(g, box(0.27, 0.16, 0.12), mat('#eef4fa'), [0, -1.06, 0.08]); },
  phone(g) { add(g, box(0.072, 0.145, 0.01), mat('#15161a')); add(g, box(0.062, 0.128, 0.002), mat('#a9c8e8', 0.5), [0, 0, -0.006]); },
  needles(g) { const w = mat('#c0563a'); add(g, box(0.17, 0.2, 0.03), w, [0, -0.1, 0]); add(g, box(0.17, 0.035, 0.034), mat('#e9c04a'), [0, -0.12, 0]); for (const s of [-1, 1]) add(g, cyl(0.006, 0.006, 0.32, 5), mat('#e8d8b0'), [s * 0.05, 0.05, 0], [0.1, 0, s * 0.9]); add(g, new THREE.IcosahedronGeometry(0.05, 1), w, [0.02, -0.3, 0.02]); },
  book(g) { for (const s of [-1, 1]) { add(g, box(0.15, 0.2, 0.012), mat('#7a2f35'), [s * 0.074, 0, 0], [0, -s * 0.22, 0]); add(g, box(0.138, 0.185, 0.012), mat('#f0e8d4'), [s * 0.072, 0.002, 0.012], [0, -s * 0.22, 0]); } },
  cup(g) { add(g, cyl(0.04, 0.034, 0.085), mat('#c0392f')); add(g, cyl(0.036, 0.036, 0.006), mat('#4a2a1c'), [0, 0.041, 0]); for (const [x, z] of [[0.012, 0.01], [-0.014, 0.002], [0.002, -0.016]]) add(g, box(0.016, 0.016, 0.016), mat('#fbf6ee'), [x, 0.05, z]); add(g, new THREE.TorusGeometry(0.024, 0.006, 5, 9), mat('#c0392f'), [0.052, 0, 0]); },
  accordion(g) { // laid along x, 1 m long: hang() pulls it out and pushes it in
    const red = mat('#a82a2c'), pale = mat('#f0e6d2'), dark = mat('#2a1c1a'); g.ends = [-1, 1].map((s) => { const e = new THREE.Group(); add(e, box(0.09, 0.32, 0.17), red); add(e, box(0.02, 0.27, 0.14), pale, [s * 0.05, 0, 0]); for (let i = 0; i < 7; i++) add(e, box(0.045, 0.03, 0.012), i % 3 === 1 ? dark : pale, [0, -0.12 + i * 0.04, 0.09]); g.add(e); return e; });
    g.folds = Array.from({ length: 9 }, (_, i) => add(g, box(0.02, i % 2 ? 0.3 : 0.26, i % 2 ? 0.155 : 0.125), i % 2 ? dark : pale));
  },
};
/** Have `name` ready for somebody (`v`: one of People's views), and put away anything else. */
export function gear(v, name, doing) {
  if (v.gear && v.gear.name !== name) { v.gear.removeFromParent(); v.gear = null; }
  if (name && !v.gear) { const g = v.gear = new THREE.Group(); g.name = name; MAKE[name](g); v.g.add(g); }
  if (v.gear) v.gear.visible = name !== 'phone' || doing === 'phone' || doing === 'selfie';
}
const grip = (v, s, out) => { v.at[`hand${s}`].getWorldPosition(out); v.at[`fingers${s}`].getWorldPosition(_c); out.lerp(_c, 0.75); return v.g.worldToLocal(out); };
/** Put it in their hands, wherever those are now. */
export function hang(v, what, t) {
  const o = v.gear, n = o.name; if (!o.visible) return; v.g.updateWorldMatrix(true, true); const R = grip(v, 'R', _a), L = grip(v, 'L', _b);
  if (n === 'lantern') { o.position.copy(L); o.rotation.set(0.12 * Math.sin(v.phase * 12.57) * v.go, 0, 0.08 * Math.sin(v.phase * 6.28 + 1) * v.go); return; }
  if (n === 'torch') { o.position.copy(R); o.rotation.set(1.9, 0, 0); return; }
  if (n === 'cup') { o.position.copy(R); o.position.y += 0.035; o.rotation.set(-0.5 * Math.max(0, (R.y - 1.35) * 5), 0, 0); return; }
  if (n === 'phone') { o.position.copy(R); if (what === 'selfie') { o.position.y += 0.06; o.rotation.set(0.15, 0, 0); } else { o.position.y += 0.03; o.rotation.set(0.3, Math.PI / 2, 0); } return; }
  if (n === 'shovel') { if (what === 'shovel') { o.position.copy(L); _c.copy(L).sub(R).normalize(); o.quaternion.setFromUnitVectors(UP, _c); } else { o.position.copy(R); o.rotation.set(-0.12, 0, 0.05); o.position.y = Math.max(R.y, 1.02); } return; }
  o.position.copy(R).add(L).multiplyScalar(0.5);
  if (n === 'book') { o.position.y += 0.05; o.position.z += 0.02; o.rotation.set(-0.75, Math.PI, 0); }
  if (n === 'needles') { o.position.y += 0.02; o.rotation.set(-0.35, 0, 0); }
  if (n === 'accordion') { const w = Math.max(0.12, R.distanceTo(L) - 0.1); o.rotation.set(0, 0, 0); o.ends.forEach((e, i) => { e.position.x = (i ? 1 : -1) * w / 2; }); o.folds.forEach((f, i) => { f.position.x = -w / 2 + (i + 1) * w / 10; f.scale.x = Math.max(1, w / 0.24); }); o.position.z = Math.max(o.position.z, 0.26); }
}
