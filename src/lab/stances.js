/** What Lily does in each part of the lab, in the terms of wardrobe/poses.js. Drawn after the sketches she was given. Heights are above what she is on. */
export const STANCES = {
  // on her bed: knees apart, feet out behind her, one hand to her chest
  bed: { hips: [0, 0.19, 0], turn: { hips: [-0.02, 0, 0], spine: [-0.05, 0, -0.04], chest: [0.02, 0.08, 0.05], neck: [0.05, 0.04, 0.03], head: [0.1, 0.1, 0.12] },
    aim: { 'thigh.L': [0.55, -0.27, 0.8], 'thigh.R': [-0.55, -0.27, 0.8], 'shin.L': [0.42, -0.02, -0.9], 'shin.R': [-0.42, -0.02, -0.9], 'foot.L': [0.4, -0.1, -0.9], 'foot.R': [-0.4, -0.1, -0.9],
      'upper_arm.L': [0.2, -0.93, 0.28], 'forearm.L': [-0.5, -0.72, 0.5], 'hand.L': [-0.25, -0.75, 0.6], 'upper_arm.R': [-0.42, -0.82, 0.3], 'forearm.R': [0.36, 0.82, 0.42], 'hand.R': [0.95, 0.12, 0.05] } },
  // on the carpet: on her front, chin on her hands, feet in the air
  carpet: { hips: [0, 0.15, 0], turn: { hips: [1.5, 0, 0], spine: [1.2, 0, 0], chest: [0.82, 0, 0], neck: [0.4, 0, 0], head: [0.02, 0, 0.06] },
    aim: { 'thigh.L': [0.12, -0.06, -1], 'thigh.R': [-0.1, -0.06, -1], 'shin.L': [-0.2, 0.95, -0.12], 'shin.R': [0.2, 0.95, -0.3], 'foot.L': [-0.05, 0.9, -0.4], 'foot.R': [0.05, 0.9, -0.4],
      'upper_arm.L': [0.22, -0.8, 0.55], 'upper_arm.R': [-0.22, -0.8, 0.55], 'forearm.L': [-0.5, 0.82, 0.05], 'forearm.R': [0.5, 0.82, 0.05], 'hand.L': [-0.8, 0.35, 0.1], 'hand.R': [0.8, 0.3, 0.2] } },
  // in the desk chair: leaning forward, both hands on the seat between her knees
  chair: { hips: [0, 0.13, -0.06], turn: { hips: [0.22, 0, 0], spine: [0.42, 0, 0], chest: [0.5, 0, 0], neck: [0.3, 0, 0], head: [0.05, 0, 0.05] },
    aim: { 'thigh.L': [0.55, -0.12, 0.83], 'thigh.R': [-0.55, -0.12, 0.83], 'shin.L': [-0.42, -0.9, -0.1], 'shin.R': [0.42, -0.9, -0.02], 'foot.L': [0.1, -0.6, 0.8], 'foot.R': [-0.1, -0.6, 0.8],
      'upper_arm.L': [-0.06, -0.97, 0.2], 'upper_arm.R': [0.06, -0.97, 0.2], 'forearm.L': [-0.38, -0.92, 0.1], 'forearm.R': [0.38, -0.92, 0.1], 'hand.L': [-0.2, -0.7, 0.65], 'hand.R': [0.2, -0.7, 0.65] } },
  // in the tub up to her chin: sunk down, knees up, not amused
  tub: { mood: 'bored', still: true, hips: [0, 0.29, 0], turn: { hips: [-1.12, 0, 0], spine: [-1.12, 0, 0], chest: [-0.95, 0.1, 0], neck: [-0.35, 0.3, 0], head: [0.16, 0.75, 0.06] },
    aim: { 'thigh.L': [0.12, 0.96, 0.4], 'thigh.R': [-0.1, 0.92, 0.48], 'shin.L': [0.02, -0.9, 0.3], 'shin.R': [-0.02, -0.9, 0.24], 'foot.L': [0, -0.3, 1], 'foot.R': [0, -0.3, 1],
      'upper_arm.L': [0.15, -0.8, 0.5], 'upper_arm.R': [-0.15, -0.8, 0.5], 'forearm.L': [-0.4, -0.2, 0.8], 'forearm.R': [0.4, -0.2, 0.8] } },
  // on the good sofa downstairs: sunk back into it, arms along the back of it, one leg over the other
  lounge: { mood: 'smug', hips: [0, 0.11, 0.02], turn: { hips: [-0.42, 0, 0], spine: [-0.36, 0, 0], chest: [-0.24, 0, 0.04], neck: [-0.1, 0, 0.04], head: [0.04, 0.05, 0.08] },
    aim: { 'thigh.L': [0.12, 0.02, 1], 'thigh.R': [0.3, 0.26, 0.95], 'shin.L': [0.02, -0.98, 0.16], 'shin.R': [0.62, -0.6, 0.45], 'foot.L': [0.1, -0.35, 1], 'foot.R': [0.3, -0.3, 1],
      'upper_arm.L': [0.95, -0.05, -0.35], 'upper_arm.R': [-0.95, -0.05, -0.35], 'forearm.L': [0.95, 0.02, 0.15], 'forearm.R': [-0.55, 0.75, 0.3], 'hand.L': [0.8, -0.35, 0.35], 'hand.R': [0.25, 0.9, 0.2] } },
  // by the fire: legs crossed under her, elbows on them, chin in her hands
  fireside: { hips: [0, 0.12, 0], turn: { hips: [0.12, 0, 0], spine: [0.34, 0, 0], chest: [0.46, 0, 0.02], neck: [0.2, 0, 0], head: [0.02, 0, 0.1] },
    aim: { 'thigh.L': [0.82, 0.04, 0.6], 'thigh.R': [-0.82, 0.04, 0.6], 'shin.L': [-0.9, -0.2, 0.32], 'shin.R': [0.9, -0.2, 0.18], 'foot.L': [-0.7, -0.15, 0.6], 'foot.R': [0.7, -0.15, 0.5],
      'upper_arm.L': [0.22, -0.82, 0.55], 'upper_arm.R': [-0.22, -0.82, 0.55], 'forearm.L': [-0.45, 0.86, 0.22], 'forearm.R': [0.45, 0.86, 0.22], 'hand.L': [-0.5, 0.8, 0.1], 'hand.R': [0.5, 0.8, 0.1] } },
  // dancing: the same four over and over, a beat each
  dance1: { still: true, mood: 'joy', hips: [0.07, 0.89, 0], turn: { hips: [0.02, 0.12, -0.13], spine: [0, 0.05, 0.04], chest: [0.02, -0.12, 0.12], neck: [0.05, -0.05, 0.05], head: [0.02, -0.05, 0.16] },
    aim: { 'thigh.L': [0.1, -1, 0.05], 'thigh.R': [-0.22, -0.92, 0.3], 'shin.L': [0.02, -1, -0.02], 'shin.R': [0, -0.92, -0.36], 'foot.L': [0.2, -0.35, 1], 'foot.R': [-0.3, -0.6, 0.8],
      'upper_arm.L': [0.75, 0.55, 0.2], 'forearm.L': [-0.25, 0.95, 0.1], 'hand.L': [-0.4, 0.9, 0.1], 'upper_arm.R': [-0.7, -0.65, 0.25], 'forearm.R': [0.75, -0.35, 0.5], 'hand.R': [0.6, -0.6, 0.4] } },
  dance2: { still: true, mood: 'joy', hips: [-0.07, 0.89, 0], turn: { hips: [0.02, -0.12, 0.13], spine: [0, -0.05, -0.04], chest: [0.02, 0.12, -0.12], neck: [0.05, 0.05, -0.05], head: [0.02, 0.05, -0.16] },
    aim: { 'thigh.L': [0.22, -0.92, 0.3], 'thigh.R': [-0.1, -1, 0.05], 'shin.L': [0, -0.92, -0.36], 'shin.R': [-0.02, -1, -0.02], 'foot.L': [0.3, -0.6, 0.8], 'foot.R': [-0.2, -0.35, 1],
      'upper_arm.L': [0.7, -0.65, 0.25], 'forearm.L': [-0.75, -0.35, 0.5], 'hand.L': [-0.6, -0.6, 0.4], 'upper_arm.R': [-0.75, 0.55, 0.2], 'forearm.R': [0.25, 0.95, 0.1], 'hand.R': [0.4, 0.9, 0.1] } },
  dance3: { still: true, mood: 'wink', hips: [0.06, 0.86, -0.02], turn: { hips: [0.1, 0.2, -0.12], spine: [0.05, 0.05, 0.05], chest: [0, -0.05, 0.1], neck: [-0.05, 0, 0.04], head: [-0.06, 0.1, 0.14] },
    aim: { 'thigh.L': [0.16, -0.94, 0.3], 'thigh.R': [-0.2, -0.9, 0.38], 'shin.L': [0.06, -0.94, -0.34], 'shin.R': [-0.06, -0.9, -0.42], 'foot.L': [0.3, -0.4, 0.9], 'foot.R': [-0.3, -0.45, 0.9],
      'upper_arm.L': [0.6, 0.75, 0.1], 'forearm.L': [-0.72, 0.6, -0.1], 'hand.L': [-0.8, 0.3, -0.2], 'upper_arm.R': [-0.6, 0.75, 0.1], 'forearm.R': [0.72, 0.6, -0.1], 'hand.R': [0.8, 0.3, -0.2] } },
  dance4: { still: true, mood: 'joy', hips: [-0.06, 0.86, -0.02], turn: { hips: [0.1, -0.2, 0.12], spine: [0.05, -0.05, -0.05], chest: [0, 0.05, -0.1], neck: [-0.05, 0, -0.04], head: [-0.06, -0.1, -0.14] },
    aim: { 'thigh.L': [0.2, -0.9, 0.38], 'thigh.R': [-0.16, -0.94, 0.3], 'shin.L': [0.06, -0.9, -0.42], 'shin.R': [-0.06, -0.94, -0.34], 'foot.L': [0.3, -0.45, 0.9], 'foot.R': [-0.3, -0.4, 0.9],
      'upper_arm.L': [0.6, 0.75, 0.1], 'forearm.L': [-0.72, 0.6, -0.1], 'hand.L': [-0.8, 0.3, -0.2], 'upper_arm.R': [-0.6, 0.75, 0.1], 'forearm.R': [0.72, 0.6, -0.1], 'hand.R': [0.8, 0.3, -0.2] } },
  // at the counter, stirring
  stir: { still: true, stir: 'upper_arm.R', hips: [0, 0.92, 0], turn: { hips: [0.03, 0, 0.02], spine: [0.06, 0, 0], chest: [0.1, 0, 0], neck: [0.2, 0, 0], head: [0.42, -0.1, 0.05] },
    aim: { 'thigh.L': [0.06, -1, 0.02], 'thigh.R': [-0.05, -1, 0.1], 'shin.L': [0.04, -1, -0.02], 'shin.R': [-0.04, -1, -0.14], 'foot.L': [0.15, -0.35, 1], 'foot.R': [-0.15, -0.35, 1],
      'upper_arm.L': [0.2, -0.95, 0.2], 'upper_arm.R': [-0.2, -0.95, 0.25], 'forearm.L': [-0.4, -0.25, 0.85], 'forearm.R': [0.2, -0.15, 0.95], 'hand.L': [-0.5, -0.3, 0.8], 'hand.R': [0.2, -0.45, 0.85] } },
  // and looking round at you: one hand along the counter, the other on her hip
  round: { still: true, mood: 'smug', hips: [-0.04, 0.915, 0], turn: { hips: [0, -0.2, -0.08], spine: [0.03, -0.32, 0], chest: [0.02, -0.75, 0.06], neck: [0.02, -1.45, 0.02], head: [0.04, -2.4, 0.05] },
    aim: { 'thigh.L': [0.16, -0.95, 0.24], 'thigh.R': [-0.02, -1, 0], 'shin.L': [0.02, -0.95, -0.28], 'shin.R': [-0.02, -1, 0], 'foot.L': [0.3, -0.55, 0.9], 'foot.R': [-0.2, -0.35, 1],
      'upper_arm.L': [0.8, -0.65, -0.3], 'forearm.L': [-0.72, -0.62, -0.1], 'hand.L': [-0.7, -0.5, 0.4], 'upper_arm.R': [-0.55, -0.75, 0.3], 'forearm.R': [-0.7, -0.6, 0.45], 'hand.R': [-0.8, -0.25, 0.5] } },
};
const UPRIGHT = STANCES.stir, reach = (arm, fore, turn = {}, more = {}) => ({ still: true, hips: more.hips ?? UPRIGHT.hips, turn: { ...UPRIGHT.turn, ...turn }, aim: { ...UPRIGHT.aim, 'upper_arm.L': [0.25, -0.95, 0.1], 'forearm.L': [0.05, -0.9, 0.4], 'hand.L': [0, -0.9, 0.4], ...more.aim, 'upper_arm.R': arm, 'forearm.R': fore, 'hand.R': fore } });
// at the fridge: a hand on the door, then every shelf in turn
STANCES.handle = reach([0.1, -0.5, 0.9], [0.25, -0.1, 1]);
STANCES.high = reach([0.1, 0.02, 1], [0.15, 0.08, 1], { head: [-0.02, 0, 0.05] });
STANCES.mid = reach([0.05, -0.55, 0.9], [0.15, -0.35, 1], { chest: [0.16, 0, 0], head: [0.3, 0, 0.05] });
STANCES.low = reach([0.05, -0.62, 0.8], [0.1, -0.5, 0.9], { spine: [0.3, 0, 0], chest: [0.5, 0, 0], neck: [0.45, 0, 0], head: [0.5, 0, 0.05] }, { hips: [0, 0.83, -0.06], aim: { 'thigh.L': [0.1, -0.9, 0.42], 'thigh.R': [-0.1, -0.9, 0.42], 'shin.L': [0.02, -0.92, -0.36], 'shin.R': [-0.02, -0.92, -0.36] } });
