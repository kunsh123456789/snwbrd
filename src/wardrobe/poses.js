import * as THREE from 'three';

/**
 * Poses, written the way a sketch shows them, in her own space: +x is her left, +y up, +z the way she faces.
 *   hips: [x, y, z]      where her hips are, metres
 *   turn: { hips: [pitch, yaw, roll], spine: …, chest: …, neck: …, head: … }   how each is turned from standing straight, radians; left out, it goes with the one below
 *   aim:  { 'upper_arm.L': [x, y, z], … }   which way a limb points; left out, it goes on from the one before
 * To add one to the changing room: { id: 'flex', name: 'Flex', hips: [0, 0.93, 0], turn: {…}, aim: {…} } in POSES. `SLOTS` is how many places the tab shows.
 */
export const POSES = [{ id: 'own', name: 'Her own' }];
export const SLOTS = 8;

const TIP = { hand: 'fingers', foot: null }, clean = (n) => THREE.PropertyBinding.sanitizeNodeName(n), _a = new THREE.Quaternion(), _v = new THREE.Vector3();

/** A pose worked out for a skeleton: every bone's own turn, and where the hips go. `model` holds the bones; `space` is what the pose is measured in. */
export function solve(model, pose) {
  let skin; model.traverse((o) => { if (!skin && o.isSkinnedMesh) skin = o; });
  const bones = skin.skeleton.bones, bind = new Map(bones.map((b, i) => { const m = skin.skeleton.boneInverses[i].clone().invert(), at = new THREE.Vector3(), q = new THREE.Quaternion(); m.decompose(at, q, new THREE.Vector3()); return [b, { at, q }]; }));
  const named = (o) => Object.fromEntries(Object.entries(o ?? {}).map(([n, v]) => [clean(n), v])), turn = named(pose.turn), aim = named(pose.aim), twist = named(pose.twist), out = new Map(), moved = new Map(), world = new Map();
  for (const b of bones) { // parents come first
    const rest = bind.get(b); if (!rest) continue;
    const up = moved.get(b.parent) ?? new THREE.Quaternion(), by = up.clone();
    if (turn[b.name]) by.setFromEuler(new THREE.Euler(...turn[b.name], 'YXZ'));
    if (aim[b.name]) {
      const stem = b.name.replace(/[LR]$/, ''), next = b.children.find((c) => c.isBone && (TIP[stem] ? c.name.startsWith(TIP[stem]) : true) && bind.has(c));
      const along = next ? bind.get(next).at.clone().sub(rest.at) : stem === 'foot' ? new THREE.Vector3(0, -0.35, 1) : rest.at.clone().sub(bind.get(b.parent).at);
      by.premultiply(_a.setFromUnitVectors(along.normalize().applyQuaternion(up), _v.set(...aim[b.name]).normalize()));
      if (twist[b.name]) by.premultiply(_a.setFromAxisAngle(_v, twist[b.name])); // `twist`: and turned round the way it points
    }
    moved.set(b, by); const now = by.clone().multiply(rest.q); world.set(b, now);
    const over = world.get(b.parent); if (over && (aim[b.name] || /^(hips|spine|chest|neck|head|shoulder|upper_arm|forearm|hand|thigh|shin|foot)/.test(b.name))) out.set(b, over.clone().invert().multiply(now));
    if (b.name === 'hips' && pose.hips) { const p = bind.get(b.parent); out.hips = { bone: b, at: new THREE.Vector3(...pose.hips).sub(p?.at ?? new THREE.Vector3()).applyQuaternion((p?.q ?? new THREE.Quaternion()).clone().invert()) }; }
  }
  return out;
}
/** Puts the bones there, `k` of the way from where the animation has them. Call it every frame, after the animation. */
export function strike(solved, k = 1) { for (const [b, q] of solved) b.quaternion.slerp(q, k); if (solved.hips) solved.hips.bone.position.lerp(solved.hips.at, k); }
