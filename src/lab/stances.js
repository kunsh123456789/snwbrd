/** What Lily does in each part of the lab, in the terms of wardrobe/poses.js. Drawn after the sketches she was given. Heights are above what she is on; `on`: how far that goes to either side of her, before and behind her, and how much further forward it is, for her coat to lie on. */
export const STANCES = {
  // on her bed: knees apart, feet out behind her, one hand to her chest
  bed: { on: [0.9, 0.9], hips: [0, 0.19, 0], turn: { hips: [-0.02, 0, 0], spine: [-0.05, 0, -0.04], chest: [0.02, 0.08, 0.05], neck: [0.05, 0.04, 0.03], head: [0.1, 0.1, 0.12] },
    aim: { 'thigh.L': [0.55, -0.27, 0.8], 'thigh.R': [-0.55, -0.27, 0.8], 'shin.L': [0.42, -0.02, -0.9], 'shin.R': [-0.42, -0.02, -0.9], 'foot.L': [0.4, -0.1, -0.9], 'foot.R': [-0.4, -0.1, -0.9],
      'upper_arm.L': [0.2, -0.93, 0.28], 'forearm.L': [-0.5, -0.72, 0.5], 'hand.L': [-0.25, -0.75, 0.6], 'upper_arm.R': [-0.42, -0.82, 0.3], 'forearm.R': [0.36, 0.82, 0.42], 'hand.R': [0.95, 0.12, 0.05] } },
  // on the carpet: on her front, chin on her hands, feet in the air
  carpet: { on: [0.9, 0.9], hips: [0, 0.15, 0], turn: { hips: [1.5, 0, 0], spine: [1.2, 0, 0], chest: [0.82, 0, 0], neck: [0.4, 0, 0], head: [0.02, 0, 0.06] },
    aim: { 'thigh.L': [0.12, -0.06, -1], 'thigh.R': [-0.1, -0.06, -1], 'shin.L': [-0.2, 0.95, -0.12], 'shin.R': [0.2, 0.95, -0.3], 'foot.L': [-0.05, 0.9, -0.4], 'foot.R': [0.05, 0.9, -0.4],
      'upper_arm.L': [0.22, -0.8, 0.55], 'upper_arm.R': [-0.22, -0.8, 0.55], 'forearm.L': [-0.5, 0.82, 0.05], 'forearm.R': [0.5, 0.82, 0.05], 'hand.L': [-0.8, 0.35, 0.1], 'hand.R': [0.8, 0.3, 0.2] } },
  // in the desk chair: leaning forward, both hands on the seat between her knees
  chair: { on: [0.25, 0.24], hips: [0, 0.13, -0.06], turn: { hips: [0.22, 0, 0], spine: [0.42, 0, 0], chest: [0.5, 0, 0], neck: [0.3, 0, 0], head: [0.05, 0, 0.05] },
    aim: { 'thigh.L': [0.55, -0.12, 0.83], 'thigh.R': [-0.55, -0.12, 0.83], 'shin.L': [-0.42, -0.9, -0.1], 'shin.R': [0.42, -0.9, -0.02], 'foot.L': [0.1, -0.6, 0.8], 'foot.R': [-0.1, -0.6, 0.8],
      'upper_arm.L': [-0.06, -0.97, 0.2], 'upper_arm.R': [0.06, -0.97, 0.2], 'forearm.L': [-0.38, -0.92, 0.1], 'forearm.R': [0.38, -0.92, 0.1], 'hand.L': [-0.2, -0.7, 0.65], 'hand.R': [0.2, -0.7, 0.65] } },
  // in the tub up to her chin: sunk down, knees up, not amused
  tub: { mood: 'bored', still: true, hips: [0, 0.29, 0], turn: { hips: [-1.12, 0, 0], spine: [-1.12, 0, 0], chest: [-0.95, 0.1, 0], neck: [-0.35, 0.3, 0], head: [0.16, 0.75, 0.06] },
    aim: { 'thigh.L': [0.12, 0.96, 0.4], 'thigh.R': [-0.1, 0.92, 0.48], 'shin.L': [0.02, -0.9, 0.3], 'shin.R': [-0.02, -0.9, 0.24], 'foot.L': [0, -0.3, 1], 'foot.R': [0, -0.3, 1],
      'upper_arm.L': [0.15, -0.8, 0.5], 'upper_arm.R': [-0.15, -0.8, 0.5], 'forearm.L': [-0.4, -0.2, 0.8], 'forearm.R': [0.4, -0.2, 0.8] } },
  // on the good sofa downstairs: sunk back into it, arms along the back of it, one leg over the other
  lounge: { on: [0.9, 0.5, -0.28], mood: 'smug', hips: [0, 0.11, 0.02], turn: { hips: [-0.42, 0, 0], spine: [-0.36, 0, 0], chest: [-0.24, 0, 0.04], neck: [-0.1, 0, 0.04], head: [0.04, 0.05, 0.08] },
    aim: { 'thigh.L': [0.12, 0.02, 1], 'thigh.R': [0.3, 0.26, 0.95], 'shin.L': [0.02, -0.98, 0.16], 'shin.R': [0.62, -0.6, 0.45], 'foot.L': [0.1, -0.35, 1], 'foot.R': [0.3, -0.3, 1],
      'upper_arm.L': [0.95, -0.05, -0.35], 'upper_arm.R': [-0.95, -0.05, -0.35], 'forearm.L': [0.95, 0.02, 0.15], 'forearm.R': [-0.55, 0.75, 0.3], 'hand.L': [0.8, -0.35, 0.35], 'hand.R': [0.25, 0.9, 0.2] } },
  // by the fire: on the edge of the sofa, leaning in, both palms out to it
  warming: { on: [0.9, 0.5, -0.28], warm: true, hips: [0, 0.13, 0], turn: { hips: [0.12, 0, 0], spine: [0.3, 0, 0], chest: [0.36, 0, 0], neck: [0.16, 0, 0], head: [0.04, 0, 0.05] },
    aim: { 'thigh.L': [0.13, -0.2, 0.96], 'thigh.R': [-0.13, -0.2, 0.96], 'shin.L': [-0.06, -0.98, 0.04], 'shin.R': [0.06, -0.98, -0.1], 'foot.L': [-0.12, -0.45, 0.9], 'foot.R': [0.12, -0.45, 0.9],
      'upper_arm.L': [0.24, -0.72, 0.62], 'upper_arm.R': [-0.24, -0.72, 0.62], 'forearm.L': [-0.12, 0.3, 0.95], 'forearm.R': [0.12, 0.3, 0.95], 'hand.L': [0.05, 0.85, 0.5], 'hand.R': [-0.05, 0.85, 0.5], 'fingers.L': [0.1, 0.95, 0.3], 'fingers.R': [-0.1, 0.95, 0.3], 'tips.L': [0.1, 0.98, 0.16], 'tips.R': [-0.1, 0.98, 0.16] } },
  // at the counter, stirring
  stir: { still: true, stir: 'upper_arm.R', hips: [0, 0.92, 0], turn: { hips: [0.03, 0, 0.02], spine: [0.06, 0, 0], chest: [0.1, 0, 0], neck: [0.2, 0, 0], head: [0.42, -0.1, 0.05] },
    aim: { 'thigh.L': [0.06, -1, 0.02], 'thigh.R': [-0.05, -1, 0.1], 'shin.L': [0.04, -1, -0.02], 'shin.R': [-0.04, -1, -0.14], 'foot.L': [0.15, -0.35, 1], 'foot.R': [-0.15, -0.35, 1],
      'upper_arm.L': [0.2, -0.95, 0.2], 'upper_arm.R': [-0.2, -0.95, 0.25], 'forearm.L': [-0.4, -0.25, 0.85], 'forearm.R': [0.2, -0.15, 0.95], 'hand.L': [-0.5, -0.3, 0.8], 'hand.R': [0.2, -0.45, 0.85] } },
  // and looking round at you: one hand along the counter, the other on her hip
  round: { still: true, mood: 'smug', hips: [-0.04, 0.915, 0], turn: { hips: [0, -0.2, -0.08], spine: [0.03, -0.32, 0], chest: [0.02, -0.75, 0.06], neck: [0.02, -1.45, 0.02], head: [0.04, -2.4, 0.05] },
    aim: { 'thigh.L': [0.16, -0.95, 0.24], 'thigh.R': [-0.02, -1, 0], 'shin.L': [0.02, -0.95, -0.28], 'shin.R': [-0.02, -1, 0], 'foot.L': [0.3, -0.55, 0.9], 'foot.R': [-0.2, -0.35, 1],
      'upper_arm.L': [0.8, -0.65, -0.3], 'forearm.L': [-0.72, -0.62, -0.1], 'hand.L': [-0.7, -0.5, 0.4], 'upper_arm.R': [-0.55, -0.75, 0.3], 'forearm.R': [-0.7, -0.6, 0.45], 'hand.R': [-0.8, -0.25, 0.5] } },
  // standing over you, hands on her hips, looking down
  over: { still: true, hips: [0.03, 0.915, 0], turn: { hips: [0, 0, 0.07], spine: [0.04, 0, 0], chest: [0.08, 0, -0.05], neck: [0.2, 0, 0], head: [0.3, 0, 0.1] },
    aim: { 'thigh.L': [0.02, -1, 0.02], 'thigh.R': [-0.2, -0.95, 0.16], 'shin.L': [0, -1, -0.03], 'shin.R': [-0.06, -0.97, -0.16], 'foot.L': [0.2, -0.35, 1], 'foot.R': [-0.35, -0.35, 1],
      'upper_arm.L': [0.74, -0.66, -0.3], 'forearm.L': [-0.66, -0.72, 0.1], 'hand.L': [-0.35, -0.3, 0.85], 'upper_arm.R': [-0.74, -0.66, -0.3], 'forearm.R': [0.66, -0.72, 0.1], 'hand.R': [0.35, -0.3, 0.85] } },
  // at the desk downstairs, her back to whoever is there: sat up, both hands on the keys
  typing: { on: [0.2, 0.2], still: true, warm: true, hips: [0, 0.11, 0], turn: { hips: [0.06, 0, 0], spine: [0.1, 0, 0], chest: [0.14, 0, 0], neck: [0.1, 0, 0], head: [0.08, 0, 0.04] },
    aim: { 'thigh.L': [0.16, -0.1, 0.96], 'thigh.R': [-0.16, -0.1, 0.96], 'shin.L': [0.02, -0.98, -0.12], 'shin.R': [-0.02, -0.98, 0.1], 'foot.L': [0.1, -0.5, 0.86], 'foot.R': [-0.1, -0.5, 0.86],
      'upper_arm.L': [0.22, -0.9, 0.36], 'upper_arm.R': [-0.22, -0.9, 0.36], 'forearm.L': [-0.14, -0.08, 0.98], 'forearm.R': [0.14, -0.08, 0.98], 'hand.L': [-0.05, -0.25, 0.96], 'hand.R': [0.05, -0.25, 0.96] } },
  // she has heard something
  heard: { on: [0.2, 0.2], still: true, hips: [0, 0.11, 0], turn: { hips: [0.02, 0, 0], spine: [0.02, 0.12, 0], chest: [0.04, 0.3, 0], neck: [0, 0.6, 0], head: [0, 0.95, 0.05] },
    aim: { 'thigh.L': [0.16, -0.1, 0.96], 'thigh.R': [-0.16, -0.1, 0.96], 'shin.L': [0.02, -0.98, -0.12], 'shin.R': [-0.02, -0.98, 0.1], 'foot.L': [0.1, -0.5, 0.86], 'foot.R': [-0.1, -0.5, 0.86],
      'upper_arm.L': [0.3, -0.9, 0.3], 'upper_arm.R': [-0.2, -0.9, 0.4], 'forearm.L': [0.1, -0.1, 0.98], 'forearm.R': [0.3, -0.08, 0.95], 'hand.L': [0.1, -0.25, 0.96], 'hand.R': [0.2, -0.25, 0.96] } },
  // and looks round, over her shoulder
  glance: { on: [0.2, 0.2], still: true, mood: 'bored', hips: [0, 0.11, 0], turn: { hips: [0, 0.1, 0], spine: [0, 0.4, 0], chest: [0, 0.85, -0.04], neck: [0, 1.4, 0], head: [0.04, 1.95, 0.1] },
    aim: { 'thigh.L': [0.2, -0.1, 0.96], 'thigh.R': [-0.12, -0.1, 0.96], 'shin.L': [0.02, -0.98, -0.12], 'shin.R': [-0.02, -0.98, 0.1], 'foot.L': [0.1, -0.5, 0.86], 'foot.R': [-0.1, -0.5, 0.86],
      'upper_arm.L': [0.75, -0.62, -0.2], 'upper_arm.R': [0.15, -0.85, 0.5], 'forearm.L': [0.35, -0.75, 0.55], 'forearm.R': [0.45, 0.02, 0.9], 'hand.L': [0.3, -0.5, 0.8], 'hand.R': [0.4, -0.2, 0.9] } },
  // eyes on the screen, one hand back over her own shoulder: elbow up in front, forearm folded over it, as far as an arm goes
  shoulder: { on: [0.2, 0.2], still: true, mood: 'bored', hips: [0, 0.11, 0], turn: { hips: [0.02, 0, 0], spine: [0.02, -0.06, 0.02], chest: [0.02, -0.14, 0.05], neck: [0.06, -0.04, 0.02], head: [0.08, 0, 0.04] },
    aim: { 'thigh.L': [0.16, -0.1, 0.96], 'thigh.R': [-0.16, -0.1, 0.96], 'shin.L': [0.02, -0.98, -0.12], 'shin.R': [-0.02, -0.98, 0.1], 'foot.L': [0.1, -0.5, 0.86], 'foot.R': [-0.1, -0.5, 0.86],
      'upper_arm.L': [0.22, -0.9, 0.36], 'forearm.L': [-0.14, -0.08, 0.98], 'hand.L': [-0.05, -0.25, 0.96], 'upper_arm.R': [-0.62, 0.3, 0.72], 'forearm.R': [-0.02, 0.62, -0.78], 'hand.R': [0.02, 0.3, -0.95], 'fingers.R': [0.55, 0.82, -0.1], 'tips.R': [0.42, 0.2, 0.88] }, twist: { 'forearm.R': 1, 'hand.R': 1.04 } },
  // on the floor on a cushion, knees up, arms round them
  huddle: { on: [0.5, 0.5], hips: [0, 0.1, 0], turn: { hips: [0.1, 0, 0], spine: [0.32, 0, 0], chest: [0.42, 0, 0.02], neck: [0.2, 0, 0], head: [0.1, 0, 0.07] },
    aim: { 'thigh.L': [-0.06, 0.76, 0.64], 'thigh.R': [0.06, 0.76, 0.64], 'shin.L': [0.0, -0.94, 0.34], 'shin.R': [0.0, -0.94, 0.34], 'foot.L': [0.08, -0.35, 0.94], 'foot.R': [-0.08, -0.35, 0.94],
      'upper_arm.L': [0.3, -0.55, 0.78], 'upper_arm.R': [-0.3, -0.55, 0.78], 'forearm.L': [-0.62, -0.1, 0.78], 'forearm.R': [0.62, -0.1, 0.78], 'hand.L': [-0.95, -0.25, 0.1], 'hand.R': [0.95, -0.25, 0.1] } },
  // just in by the door, out of breath, hands not on anything yet
  home: { mood: 'whoa', hips: [0.02, 0.912, 0], turn: { hips: [0.02, 0, 0.05], spine: [0.05, 0, 0], chest: [0.08, 0, -0.03], neck: [0.05, 0, 0], head: [0, 0, 0.04] },
    aim: { 'thigh.L': [0.05, -1, 0.02], 'thigh.R': [-0.16, -0.96, 0.12], 'shin.L': [0.02, -1, -0.03], 'shin.R': [-0.05, -0.97, -0.14], 'foot.L': [0.2, -0.35, 1], 'foot.R': [-0.25, -0.35, 1],
      'upper_arm.L': [0.3, -0.95, 0.02], 'forearm.L': [0.12, -0.95, 0.28], 'hand.L': [0.05, -0.9, 0.4], 'upper_arm.R': [-0.3, -0.95, 0.02], 'forearm.R': [-0.12, -0.95, 0.28], 'hand.R': [-0.05, -0.9, 0.4] } },
  // taking notes: weight on one leg, clipboard up on her arm, pencil at it
  notes: { still: true, carry: 'board', hips: [0.03, 0.912, -0.01], turn: { hips: [0.02, 0, 0.05], spine: [0.02, 0, 0], chest: [0.05, 0, -0.04], neck: [0.14, 0, 0], head: [0.26, 0.04, 0.12] },
    aim: { 'thigh.L': [0.05, -1, 0.02], 'thigh.R': [-0.16, -0.96, 0.12], 'shin.L': [0.02, -1, -0.03], 'shin.R': [-0.05, -0.97, -0.14], 'foot.L': [0.2, -0.35, 1], 'foot.R': [-0.25, -0.35, 1],
      'upper_arm.L': [0.34, -0.93, 0.1], 'forearm.L': [-0.52, 0.12, 0.84], 'hand.L': [-0.75, 0.2, 0.62], 'upper_arm.R': [-0.36, -0.92, 0.14], 'forearm.R': [0.5, 0.34, 0.8], 'hand.R': [0.62, 0.1, 0.78] } },
  // leaning over the board from behind the bench, rubbing it with her right hand (LabGuide.stroke), the other on her hip
  waxing: { over: { x: 0, y: 0.055, z: -0.085 }, hips: [0.02, 0.905, -0.02], turn: { hips: [0.1, 0, 0.05], spine: [0.24, 0, 0], chest: [0.32, 0.1, -0.03], neck: [0.2, 0, 0], head: [0.12, 0, 0.06] },
    aim: { 'thigh.L': [0.04, -1, 0.02], 'thigh.R': [-0.16, -0.96, 0.12], 'shin.L': [0.02, -1, -0.03], 'shin.R': [-0.05, -0.97, -0.14], 'foot.L': [0.2, -0.35, 1], 'foot.R': [-0.25, -0.35, 1],
      'upper_arm.L': [0.74, -0.66, -0.3], 'forearm.L': [-0.66, -0.72, 0.1], 'hand.L': [-0.35, -0.3, 0.85], 'upper_arm.R': [-0.3, -0.7, 0.6], 'forearm.R': [0.05, -0.35, 0.95], 'hand.R': [0, -0.22, 1] } },
  // and a mug of cocoa, on the job
  sip: { still: true, carry: 'mug', hips: [0.03, 0.912, -0.01], turn: { hips: [0.02, 0, 0.05], spine: [0, 0, 0], chest: [0.02, 0.06, -0.04], neck: [0.1, 0, 0], head: [0.2, 0.05, 0.1] },
    aim: { 'thigh.L': [0.05, -1, 0.02], 'thigh.R': [-0.16, -0.96, 0.12], 'shin.L': [0.02, -1, -0.03], 'shin.R': [-0.05, -0.97, -0.14], 'foot.L': [0.2, -0.35, 1], 'foot.R': [-0.25, -0.35, 1],
      'upper_arm.L': [0.74, -0.66, -0.3], 'forearm.L': [-0.66, -0.72, 0.1], 'hand.L': [-0.35, -0.3, 0.85], 'upper_arm.R': [-0.42, -0.86, 0.3], 'forearm.R': [0.42, 0.62, 0.66], 'hand.R': [0.5, 0.5, 0.7] } },
};
// on a stool, one leg straight out, for somebody to pull the boot off
STANCES.booted = { ...STANCES.chair, still: true, mood: 'smug', turn: { hips: [-0.12, 0, 0], spine: [-0.05, 0, 0], chest: [0.02, -0.2, 0], neck: [0.08, -0.4, 0], head: [0.1, -0.62, 0.06] }, aim: { ...STANCES.chair.aim, 'thigh.L': [0.12, -0.12, 0.95], 'shin.L': [0, -0.98, -0.1], 'thigh.R': [-0.06, 0.02, 1], 'shin.R': [0, 0.06, 1], 'foot.R': [0, 0.85, 0.5], 'upper_arm.L': [0.35, -0.9, -0.35], 'upper_arm.R': [-0.35, -0.9, -0.35], 'forearm.L': [0.05, -0.95, -0.2], 'forearm.R': [-0.05, -0.95, -0.2], 'hand.L': [0.2, -0.5, 0.8], 'hand.R': [-0.2, -0.5, 0.8] } };
const UPRIGHT = STANCES.stir, reach = (arm, fore, turn = {}, more = {}) => ({ still: true, hips: more.hips ?? UPRIGHT.hips, turn: { ...UPRIGHT.turn, ...turn }, aim: { ...UPRIGHT.aim, 'upper_arm.L': [0.25, -0.95, 0.1], 'forearm.L': [0.05, -0.9, 0.4], 'hand.L': [0, -0.9, 0.4], ...more.aim, 'upper_arm.R': arm, 'forearm.R': fore, 'hand.R': fore } });
// at the fridge: a hand on the door, then every shelf in turn
STANCES.handle = reach([0.1, -0.5, 0.9], [0.25, -0.1, 1]);
STANCES.high = reach([0.1, 0.02, 1], [0.15, 0.08, 1], { head: [-0.02, 0, 0.05] });
STANCES.mid = reach([0.05, -0.55, 0.9], [0.15, -0.35, 1], { chest: [0.16, 0, 0], head: [0.3, 0, 0.05] });
STANCES.low = reach([0.05, -0.62, 0.8], [0.1, -0.5, 0.9], { spine: [0.3, 0, 0], chest: [0.5, 0, 0], neck: [0.45, 0, 0], head: [0.5, 0, 0.05] }, { hips: [0, 0.83, -0.06], aim: { 'thigh.L': [0.1, -0.9, 0.42], 'thigh.R': [-0.1, -0.9, 0.42], 'shin.L': [0.02, -0.92, -0.36], 'shin.R': [-0.02, -0.92, -0.36] } });
// the same with a record on: eyes shut, in it
STANCES.bopping = { ...STANCES.warming, still: true, mood: 'joy' };

// somebody's message: on her phone, on her watch, and then down at her own boots
STANCES.phone = { ...STANCES.sip, carry: 'phone', turn: { ...STANCES.sip.turn, head: [0.26, -0.1, 0.06] } };
STANCES.watch = { ...STANCES.notes, carry: 'watch', turn: { ...STANCES.notes.turn, neck: [0.16, 0.1, 0], head: [0.2, 0.2, 0.08] }, aim: { ...STANCES.notes.aim, 'upper_arm.L': [0.42, -0.86, 0.3], 'forearm.L': [-0.62, 0.62, 0.5], 'hand.L': [-0.7, 0.55, 0.45], 'upper_arm.R': [-0.74, -0.66, -0.3], 'forearm.R': [0.66, -0.72, 0.1], 'hand.R': [0.35, -0.3, 0.85] } };
STANCES.peek = { ...STANCES.over, turn: { ...STANCES.over.turn, neck: [0.42, 0, 0], head: [0.55, 0.1, 0.16] } };
