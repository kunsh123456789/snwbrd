import * as THREE from 'three';

const V = () => new THREE.Vector3(), _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _r = new THREE.Quaternion();
/** Turn a bone in the world so that what was the way `from` goes `to`, as far as `k`. */
export function turn(b, from, to, k) { _r.setFromUnitVectors(from.normalize(), to.normalize()); _r.slerp(_p.identity(), 1 - k); b.getWorldQuaternion(_q); _r.multiply(_q); b.parent.getWorldQuaternion(_q).invert(); b.quaternion.copy(_q.multiply(_r)); b.updateWorldMatrix(false, true); }
/** An arm stretched out until its wrist is at `to`, in the world, its elbow bent towards `pole`. `side`: L or R. Gives [bone, how it was] of what it turned. */
export function reach(at, side, to, k, pole) {
  const u = at[`upper_arm${side}`], f = at[`forearm${side}`], h = at[`hand${side}`], was = [[u, u.quaternion.clone()], [f, f.quaternion.clone()]]; if (k <= 0) return was; u.updateWorldMatrix(true, true);
  const U = u.getWorldPosition(V()), F = f.getWorldPosition(V()), H = h.getWorldPosition(V()), a = U.distanceTo(F), b = F.distanceTo(H), way = to.clone().sub(U), d = Math.min(way.length(), (a + b) * 0.995); way.normalize();
  const along = (a * a - b * b + d * d) / (2 * d), out = Math.sqrt(Math.max(0, a * a - along * along)), side_ = pole.clone().addScaledVector(way, -pole.dot(way)).normalize(), elbow = U.clone().addScaledVector(way, along).addScaledVector(side_, out);
  turn(u, F.sub(U), elbow.sub(U), k); f.getWorldPosition(F); h.getWorldPosition(H); turn(f, H.sub(F), U.addScaledVector(way, d).sub(F), k); return was;
}
