import * as THREE from 'three';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const spin = (bone, q) => { bone.quaternion.copy(bone.parent.getWorldQuaternion(Q()).invert().multiply(q)); bone.updateWorldMatrix(false, true); };
const point = (bone, from, was, want) => spin(bone, bone.getWorldQuaternion(Q()).premultiply(Q().setFromUnitVectors(was.clone().sub(from).normalize(), want.clone().sub(from).normalize())));
/** Bends an arm or a leg ([upper, lower, end] bones) so that its end comes to `to`, or as near as it reaches, with the joint in the middle out towards `out`. All in the room's terms, matrices up to date. `flat`: how its end is turned, if not as it was. */
export function bend([upper, lower, end], to, out, flat = end.getWorldQuaternion(Q())) {
  const S = upper.getWorldPosition(V()), E = lower.getWorldPosition(V()), W = end.getWorldPosition(V()), a = S.distanceTo(E), b = E.distanceTo(W), line = V().copy(to).sub(S), d = THREE.MathUtils.clamp(line.length(), Math.abs(a - b) + 1e-3, a + b - 1e-3); line.normalize();
  const side = V().copy(out).addScaledVector(line, -out.dot(line)).normalize(), u = (a * a + d * d - b * b) / (2 * d);
  point(upper, S, E, S.clone().addScaledVector(line, u).addScaledVector(side, Math.sqrt(Math.max(0, a * a - u * u))));
  point(lower, lower.getWorldPosition(V()), end.getWorldPosition(V()), S.clone().addScaledVector(line, d)); spin(end, flat);
}
/** How a bone was turned when the model was made. */
export function born(group, bone) { let s; group.traverse((o) => { if (!s && o.isSkinnedMesh && o.skeleton.bones.includes(bone)) s = o; }); const q = Q(); s.skeleton.boneInverses[s.skeleton.bones.indexOf(bone)].clone().invert().decompose(V(), q, V()); return q; }
