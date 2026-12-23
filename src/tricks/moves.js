/**
 * Every trick there is: its name, what it is worth, how long it takes and how she looks doing it.
 *
 * Which one you get depends on the key and the way you push at that moment: '' none, 'W' toward the leading end, 'S' away,
 * 'A' / 'D' to the sides, and pairs of those. Grabs, board flips and body flips are real ones (snowboarding, and skating
 * for what the board does by itself); the wild ones are not.
 *
 * Poses use the language of tools/rider_clips.py: she faces -Y, +X is the leading end of the board, +Z is up, in metres and degrees.
 *   hip (offset) or hipAt (from the middle of the board)     hips, spine, chest: (fold forward, turn to the nose, tip to the nose)
 *   look: the way her head faces, whatever the body does      L, R: a wrist from its shoulder, or a grip: { on, along, back } on the board
 *   eL, eR: which way an elbow points    kL, kR: a knee       fL, fR: a foot from the middle of the board, off its binding; tL, tR its turn
 *   board: { at, rot } where the board is and (roll, spin, tip) as it is held; `turns` the same in whole flips
 *   body: { yaw, tip, lift } the whole of her, board and all
 */
const { sin, cos, PI, min, max } = Math;
const ramp = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

// --- where a hand takes hold: the wrist just off the edge, fingers over and under it
const toe = (x) => ({ on: [x, -0.185, 0.085], along: [0, 0.34, -0.94], back: [0, -1, -0.3], curl: [52, 58, 22] });
const heel = (x) => ({ on: [x, 0.185, 0.085], along: [0, -0.34, -0.94], back: [0, 1, -0.3], curl: [52, 58, 22] });
const nose = (y = 0) => ({ on: [0.835, y, 0.095], along: [-0.34, 0, -0.94], back: [1, 0, -0.3], curl: [52, 58, 22] });
const tail = (y = 0) => ({ on: [-0.835, y, 0.095], along: [0.34, 0, -0.94], back: [-1, 0, -0.3], curl: [52, 58, 22] });
const flat = (x, y, g = 0) => ({ on: [x, y, 0.045], along: [g, -1, -0.05], back: [0, -0.05, 1], curl: [4, 4, 0] });

export const GRABS = {
  '': { name: 'Indy', points: 200, face: 'happy', pose: { hip: [0, 0.10, -0.40], hips: [38, -4, -6], spine: [24, -6, -6], chest: [16, -10, -6], look: [2, 40, 0], R: toe(-0.03), eR: [-0.6, -0.8, 0.1], L: [0.36, 0.20, 0.34], eL: [0.3, 1, -0.3], board: { at: [0, 0, 0], rot: [-10, 0, 0] } } },
  W: { name: 'Nose grab', points: 250, face: 'smug', pose: { hip: [0.02, 0.05, -0.42], hips: [26, 14, 24], spine: [16, 14, 18], chest: [10, 16, 14], look: [8, 58, 0], L: nose(), eL: [0.6, -0.8, 0.2], R: [-0.40, 0.18, 0.32], eR: [-0.3, 1, -0.3], board: { at: [0, 0, 0.05], rot: [0, 0, -24] } } },
  S: { name: 'Tail grab', points: 250, face: 'smug', pose: { hip: [-0.02, 0.05, -0.42], hips: [26, -14, -24], spine: [16, -14, -18], chest: [10, -14, -14], look: [6, 46, 0], R: tail(), eR: [-0.6, -0.8, 0.2], L: [0.40, 0.10, 0.36], eL: [0.3, 1, -0.3], board: { at: [0, 0, 0.05], rot: [0, 0, 24] } } },
  A: { name: 'Method', points: 350, face: 'wink', pose: { hip: [0.02, -0.06, -0.10], hips: [-16, 6, -4], spine: [-12, 8, 0], chest: [-8, 14, 4], look: [-4, 66, 0], L: heel(0.10), eL: [0.5, 0.9, 0.3], R: [-0.26, -0.08, 0.46], eR: [-0.8, 0.4, -0.2], kL: [0.25, -1, -0.35], kR: [-0.25, -1, -0.35], board: { at: [0, 0.34, 0.33], rot: [62, 16, 0] } } },
  D: { name: 'Mute', points: 250, face: 'focus', pose: { hip: [0, 0.10, -0.40], hips: [38, 10, 4], spine: [24, 10, 6], chest: [16, 14, 6], look: [2, 46, 0], L: toe(0.05), eL: [0.6, -0.8, 0.1], R: [-0.42, 0.24, 0.20], eR: [-0.3, 1, -0.2], board: { at: [0, 0, 0], rot: [-8, 24, 0] } } },
  WA: { name: 'Japan', points: 400, face: 'joy', pose: { hip: [0.05, 0.03, -0.30], hips: [26, 16, 8], spine: [20, 14, 8], chest: [15, 16, 10], look: [-6, 58, 0], L: toe(0.12), eL: [1, 0.2, 0.1], R: [-0.20, 0.02, 0.48], eR: [-1, 0.4, -0.1], kL: [0.5, -1, -0.5], kR: [0, -1, -0.8], board: { at: [0, 0.20, 0.24], rot: [34, -14, 10] } } },
  WD: { name: 'Rocket', points: 450, face: 'whoa', pose: { hip: [-0.20, 0.02, -0.34], hips: [30, 26, 14], spine: [18, 26, 12], chest: [10, 20, 8], look: [-4, 70, 0], L: nose(0.07), R: nose(-0.08), eL: [0.2, 0.9, -0.2], eR: [0, -1, -0.2], board: { at: [0.06, 0, 0.12], rot: [0, 0, -52] } } },
  SA: { name: 'Stalefish', points: 350, face: 'smug', pose: { hip: [0, -0.02, -0.38], hips: [12, -16, -12], spine: [6, -14, -10], chest: [2, -16, -8], look: [2, 54, 0], R: heel(-0.06), eR: [-0.8, 0.8, 0.2], L: [0.44, -0.16, 0.22], eL: [0.4, 0.8, -0.5], board: { at: [0, 0.04, 0.06], rot: [16, -12, 0] } } },
  SD: { name: 'Cannonball', points: 500, face: 'joy', pose: { hip: [0, 0.10, -0.42], hips: [46, 0, 0], spine: [34, 0, 0], chest: [26, 0, 0], look: [-4, 20, 0], kL: [0.7, -0.7, 0.9], kR: [-0.7, -0.7, 0.9], L: { ...nose(), on: [0.66, -0.13, 0.085] }, R: { ...tail(), on: [-0.66, -0.13, 0.085] }, eL: [0.4, -0.4, 0.8], eR: [-0.4, -0.4, 0.8], board: { at: [0, 0, 0.06], rot: [0, 0, 0] } } },
};

/** Feet up out of the way and arms out, while the board does something of its own. `lift` is how far the feet come up. */
const over = (lift, dy = 0) => ({ hip: [0, dy, -0.02], hips: [14, 0, 0], spine: [10, 0, 0], chest: [4, 0, 0], look: [26, 14, 0], L: [0.44, -0.12, 0.10], R: [-0.44, -0.12, 0.12], eL: [0.3, 0.7, -0.8], eR: [-0.3, 0.7, -0.8],
  fL: [0.21, -0.10 + dy, lift], fR: [-0.21, -0.10 + dy, lift], tL: [8, 0, 0], tR: [8, 0, 0], kL: [0.35, -1, 0.4], kR: [-0.35, -1, 0.4] });
export const FLIPS = {
  '': { name: 'Kickflip', points: 300, base: 0.55, turns: [1, 0, 0], pose: () => over(0.36) },
  A: { name: 'Heelflip', points: 300, base: 0.55, turns: [-1, 0, 0], pose: () => over(0.36) },
  S: { name: '360 shuvit', points: 350, base: 0.6, turns: [0, 1, 0], pose: () => over(0.30) },
  D: { name: '360 flip', points: 500, base: 0.72, turns: [1, 1, 0], pose: () => over(0.40) },
  W: { name: 'Impossible', points: 550, base: 0.75, turns: [0, 0, -1], out: [0, -0.44, 0.28], pose: () => ({ ...over(0.34, 0.06), R: [-0.46, 0.06, 0.24], L: [0.46, 0.06, 0.24], look: [30, 6, 0] }) }, // round in front of her shins
  WA: { name: 'Double kickflip', points: 600, base: 0.8, turns: [2, 0, 0], pose: () => over(0.40) },
  WD: { name: 'Laser flip', points: 700, base: 0.82, turns: [-1, -1, 0], pose: () => over(0.42) },
  SA: { name: 'Hardflip', points: 600, base: 0.75, turns: [1, -1, 0], pose: () => over(0.42) },
  SD: { name: 'Nightmare flip', points: 850, base: 0.95, turns: [2, 1, 0], pose: () => over(0.44) },
};

// Body flips: about which axis (forward flip, spin, sideways), and how she holds herself on the way round.
const BALL = { hip: [0, 0.06, -0.40], hips: [34, 0, 0], spine: [26, 0, 0], chest: [18, 0, 0], look: [30, 0, 0], L: [0.10, -0.30, -0.34], R: [-0.10, -0.30, -0.34], eL: [0.9, 0.1, -0.4], eR: [-0.9, 0.1, -0.4], curlL: [40, 40, 10], curlR: [40, 40, 10] };
const LAY = { hip: [0, -0.05, -0.06], hips: [-10, 0, 0], spine: [-10, 0, 0], chest: [-8, 0, 0], look: [-14, 30, 0], L: [0.48, 0.02, 0.14], R: [-0.48, 0.02, 0.14], eL: [0.1, 0.8, -0.6], eR: [-0.1, 0.8, -0.6] };
const WRAP = { hip: [0, 0.03, -0.20], hips: [12, 14, 0], spine: [8, 16, 0], chest: [6, 18, 0], look: [6, 60, 0], L: [-0.10, -0.26, -0.16], R: [0.16, -0.30, -0.02], eL: [0.7, -0.4, -0.6], eR: [-0.8, -0.3, -0.4], curlL: [50, 50, 10], curlR: [50, 50, 10] };
export const WHIRLS = {
  '': { name: 'Backflip', points: 500, base: 0.95, axis: [-1, 0, 0], pose: LAY },
  W: { name: 'Frontflip', points: 500, base: 0.95, axis: [1, 0, 0], pose: BALL },
  S: { name: 'Double backflip', points: 1300, base: 1.45, least: 1.05, axis: [-1, 0, 0], count: 2, pose: BALL, short: '' },
  A: { name: 'Cork', points: 700, base: 1, axis: [-0.8, 0.6, 0], pose: WRAP }, D: { name: 'Cork', points: 700, base: 1, axis: [-0.8, -0.6, 0], pose: WRAP },
  SA: { name: 'Rodeo', points: 800, base: 1, axis: [-0.8, 0.3, 0.52], pose: WRAP }, SD: { name: 'Rodeo', points: 800, base: 1, axis: [-0.8, -0.3, -0.52], pose: WRAP },
  WA: { name: 'Misty', points: 800, base: 1, axis: [0.8, 0.3, 0.52], pose: BALL }, WD: { name: 'Misty', points: 800, base: 1, axis: [0.8, -0.3, -0.52], pose: BALL },
};

// --- no board does this, and no body. `u` runs 0 to 1 through the trick, `t` in seconds.
const HANG = { fL: [0.10, -0.02, 0.10], fR: [-0.10, 0.02, 0.14], tL: [34, 0, 0], tR: [40, 0, 0], kL: [0.15, -1, 0.2], kR: [-0.15, -1, 0.2] };
export const WILD = {
  '': { name: 'Throne', points: 2000, base: 1.7, face: 'bored', pose: (u) => ({ // a seat, a leg over the other, and nothing to see here
    hipAt: [-0.04, 0.03, 0.15], hips: [-6, 10, 0], spine: [8, 6, 4], chest: [10, 4, 8], look: [-2, 26, 12],
    L: [0.02, -0.26, 0.14], eL: [0.5, -0.7, -0.7], curlL: [60, 70, 20], R: flat(-0.27, 0.10, -0.3), eR: [-0.7, 0.6, 0],
    fL: [0.06, -0.52, -0.10], tL: [20, 8, 0], kL: [0.15, -1, 0.7], fR: [0.10 + 0.02 * sin(u * 30), -0.44, 0.14], tR: [26 + 10 * sin(u * 34), 14, -30], kR: [-0.35, -0.7, 0.9],
    body: { yaw: 360 * ramp(0.1, 0.92, u), lift: 0.35 * sin(PI * u) } }) },
  W: { name: 'Superman', points: 2200, base: 1.5, face: 'joy', pose: (u, t) => ({
    hipAt: [-0.28, 0, 0.95 + 0.02 * sin(t * 9)], hips: [80, 90, 0], spine: [0, 0, -9], chest: [0, 0, -9], look: [8, 90, 0],
    L: { ...heel(0.24) }, R: { ...heel(-0.24) }, eL: [-0.2, 1, -0.2], eR: [-0.2, -1, -0.2],
    fL: [-1.12, 0.12, 0.99 + 0.05 * sin(t * 11)], fR: [-1.12, -0.12, 0.99 - 0.05 * sin(t * 11)], tL: [120, 90, 0], tR: [120, 90, 0], kL: [0, 0, -1], kR: [0, 0, -1],
    board: { at: [0.88, 0, 1.02], rot: [0, 90, 0] }, body: { lift: 0.25 * sin(PI * u) } }) },
  S: { name: 'No look', points: 2400, base: 1.7, face: 'eyeroll', pose: (u, t) => { const k = ramp(0.04, 0.2, u) * (1 - ramp(0.84, 0.98, u)); return { // off it goes; she knows it is coming back
    hipAt: [0, 0.02, 0.90], hips: [-3, -8, 4], spine: [-2, -8, -3], chest: [-3, -12, -2], look: [-10, -66, 6], ...HANG,
    L: [-0.12, -0.24, -0.20], eL: [0.8, -0.5, -0.6], R: [0.12, -0.27, -0.15], eR: [-0.8, -0.5, -0.6], curlL: [40, 40, 8], curlR: [40, 40, 8],
    kL: [0.1, -1, 0], fR: [-0.02, -0.10, 0.12 + 0.02 * sin(t * 7)],
    board: { free: 1, at: [0, -0.72 * k, 1.75 * sin(PI * ramp(0.06, 0.96, u)) ], turns: [0, 0, -4 * ramp(0.06, 0.96, u)] } }; } },
  A: { name: 'Helicopter', points: 2600, base: 1.8, float: 0.7, face: 'whoa', pose: (u, t) => ({
    hipAt: [0, 0, 0.82], hips: [2, 0, 5 * sin(t * 5)], spine: [-2, 0, 0], chest: [-4, 0, -4], look: [-24, 10, 0],
    R: [0.10, -0.02, 0.52], eR: [-1, -0.3, 0], curlR: [20, 20, 0], L: [0.20, 0.10, -0.22], eL: [1, 0.5, 0.1], curlL: [30, 36, 16],
    fL: [0.10, -0.04, -0.02], tL: [44, 0, 0], kL: [0.1, -1, 0], fR: [-0.05, 0.16, 0.34], tR: [70, 0, 0], kR: [-0.15, -1, -0.1],
    board: { free: 1, at: [-0.05, 0, 1.96 * ramp(0, 0.16, u) * (1 - ramp(0.86, 1, u)) ], out: [0, -0.7 * (ramp(0, 0.07, u) - ramp(0.08, 0.18, u) + ramp(0.83, 0.9, u) - ramp(0.93, 1, u)), 0], turns: [0, 6 * ramp(0.05, 0.97, u), 0] }, body: { yaw: -200 * ramp(0.15, 0.6, u) - 160 * ramp(0.55, 0.95, u) } }) },
  D: { name: 'Handstand', points: 2300, base: 1.6, face: 'focus', pose: (u, t) => { const s = sin(t * 4); return {
    hipAt: [0, 0.02, 1.00], hips: [0, 0, 179], spine: [-4, 0, 0], chest: [-4, 0, 0], look: [30, 0, 180], L: flat(-0.23, -0.02), R: flat(0.23, -0.02), eL: [-0.6, 0.8, 0], eR: [0.6, 0.8, 0],
    fL: [-0.52, 0.04 + 0.06 * s, 1.56], fR: [0.30, -0.22 - 0.06 * s, 1.70], tL: [-20, 0, 150], tR: [-20, 0, 200], kL: [-0.4, -1, 0.3], kR: [0.4, -1, 0.3], body: { yaw: -360 * ramp(0.12, 0.9, u), lift: 0.15 * sin(PI * u) } }; } },
  WA: { name: 'Catwalk', points: 2800, base: 1.9, float: 0.6, face: 'smug', pose: (u) => { // up to the nose, one hip at a time, and turn
    const go = ramp(0.06, 0.74, u), p = go * 4 * PI, s = sin(p), x = -0.42 + 0.72 * go, turn = 180 * ramp(0.72, 0.88, u), knee = [cos(turn * PI / 180), sin(turn * PI / 180), 0.1], step = (f) => { const q = p + f, h = max(0, cos(q)); return [x + 0.25 * sin(q), 0.03 * (f ? 1 : -1), 0.02 + 0.13 * h * h]; };
    return { hipAt: [x, 0.03 * s, 0.93 - 0.035 * abs(s)], hips: [-2, 90 + 9 * s + turn, 0], spine: [0, -6 * s, 0], chest: [0, -8 * s, 0], look: [-4, 90 + turn, 0],
      L: [0, 0, 0], eL: [0, 1, 0.1], waist: 1, R: [0.10 * s, -0.10, -0.50], eR: [-0.6, -0.8, 0], curlL: [34, 40, 18], curlR: [16, 24, 6],
      fL: step(0), fR: step(PI), tL: [0, 90 + turn, 0], tR: [0, 90 + turn, 0], kL: knee, kR: knee, board: { at: [0, 0, 0], rot: [0, 0, 0] } }; } },
  WD: { name: 'Boomerang', points: 2700, base: 1.9, float: 0.65, face: 'content', pose: (u, t) => { const a = 2 * PI * ramp(0.08, 0.94, u), far = 1.9 * sin(PI * ramp(0.04, 0.97, u)); return { // once round her while she lies back and waits
    hipAt: [-0.05, 0.05, 0.62], hips: [-34, 0, 0], spine: [6, 0, 0], chest: [10, 0, 0], look: [-8, max(-70, min(80, 70 * sin(a))), 0],
    L: [-0.04, 0.13, 0.20], eL: [1, 0, 0.1], R: [0.04, 0.13, 0.20], eR: [-1, 0, 0.1], curlL: [30, 30, 10], curlR: [30, 30, 10],
    fL: [0.05, -0.76, 0.62 + 0.03 * sin(t * 6)], fR: [-0.04, -0.70, 0.74 + 0.03 * sin(t * 6)], tL: [-30, 0, 0], tR: [-34, 0, 14], kL: [0.2, -0.2, 1], kR: [-0.2, -0.2, 1],
    board: { free: 1, at: [far * sin(a), -far * cos(a), 0.55 * sin(PI * u)], turns: [0, 5 * ramp(0.04, 0.96, u), 0] }, body: { lift: 0.2 * sin(PI * u) } }; } },
  SA: { name: 'Paint me', points: 2600, base: 1.8, float: 0.6, face: 'smug', pose: (u, t) => ({ // stretched out along the board, head in her hand, waiting to be painted
    hipAt: [-0.12, 0.02, 0.17], hips: [0, 0, 84], spine: [0, 0, -20], chest: [0, 4, -22], look: [2, -4, 16],
    L: [0.17, -0.13, 0.09], eL: [0.25, -0.15, -1], curlL: [30, 30, 10], R: [0, 0, 0], eR: [0.1, 0.2, 1], waist: 1, waistSide: 'R', curlR: [20, 24, 6],
    fL: [-0.98, -0.04, 0.02], tL: [0, 0, 78], kL: [0, -0.5, 0.4], fR: [-0.62, -0.22, 0.05 + 0.05 * max(0, sin(t * 7))], tR: [10, 0, 40], kR: [0.2, -0.3, 1],
    board: { at: [0, 0, 0], rot: [0, 0, 0] }, body: { yaw: 360 * ramp(0.12, 0.9, u), lift: 0.3 * sin(PI * u) } }) },
  SD: { name: 'Pole position', points: 2900, base: 2, float: 0.65, face: 'wink', pose: (u) => ({ // the board on end, and she goes round it. Twice
    hipAt: [0.02, -0.36, 0.98], hips: [-14, 0, 8], spine: [-8, 0, 4], chest: [-8, 0, 4], look: [-16, 30, 0],
    L: [0.08, 0.24, 0.44], eL: [0.9, 0.2, -0.3], curlL: [60, 70, 24], R: [0.12, 0.26, 0.02], eR: [-0.8, 0.3, -0.4], curlR: [60, 70, 24],
    fL: [0.10, 0.04, 0.80], tL: [40, 0, 30], kL: [0.7, -0.6, 0.6], fR: [-0.44, -0.66, 0.42], tR: [30, 0, -30], kR: [-0.4, -1, 0.1],
    board: { at: [0, 0, 0.98], rot: [0, 0, 90] }, body: { yaw: -720 * ramp(0.1, 0.92, u), lift: 0.1 * sin(PI * u) } }) },
};
const { abs } = Math;

/** On the snow: up on one end of the board. */
export const PRESSES = {
  nose: { name: 'Nose press', points: 100, tip: 13, pose: { hip: [0.25, 0.03, -0.10], hips: [10, 6, 12], spine: [6, 6, 4], chest: [2, 8, -6], look: [2, 40, 0], L: [0.46, -0.06, 0.02], eL: [0.2, 0.7, -0.8], R: [-0.44, 0.06, 0.26], eR: [-0.2, 0.8, -0.6] } },
  tail: { name: 'Tail press', points: 100, tip: -13, pose: { hip: [-0.25, 0.03, -0.10], hips: [10, -4, -12], spine: [6, 0, -4], chest: [2, 8, 6], look: [2, 40, 0], L: [0.44, 0.02, 0.26], eL: [0.2, 0.8, -0.6], R: [-0.46, -0.06, 0.02], eR: [-0.2, 0.7, -0.8] } },
};
/** On a rail: `tip` is the end she is up on, `pose` how she keeps her balance. Which way round the board is: sim/Grind.js. */
const EVEN = { hip: [0, 0.04, -0.20], hips: [16, 0, 0], spine: [8, 4, 0], chest: [2, 8, 0], look: [4, 44, 0], L: [0.46, -0.06, 0.16], eL: [0.2, 0.8, -0.6], R: [-0.46, 0.02, 0.20], eR: [-0.2, 0.8, -0.6] };
export const GRINDS = {
  flat: { name: '50-50', points: 200, tip: 0, pose: EVEN },
  board: { name: 'Boardslide', points: 350, tip: 0, pose: { ...EVEN, hip: [0, 0.06, -0.26], hips: [24, 0, 0], spine: [6, 0, 0], chest: [-4, 0, 0], look: [6, 0, 0], L: [0.50, 0.02, 0.10], R: [-0.50, 0.02, 0.10] } },
  nose: { name: 'Nose grind', points: 300, tip: 15, pose: { ...PRESSES.nose.pose, hip: [0.22, 0.04, -0.16] } },
  tail: { name: 'Tail grind', points: 300, tip: -15, pose: { ...PRESSES.tail.pose, hip: [-0.22, 0.04, -0.16] } },
};

/** Tricks that are something else together. `when` gets the names in the combo and in this jump, and the kinds (grab, flip, whirl, wild, spin) in this jump. */
const both = (names, a, b) => names.includes(a) && names.includes(b);
export const SPECIALS = [
  { name: 'Full English', points: 2500, how: 'A grab, a board flip, a body flip and a spin in one jump', when: ({ kinds }) => ['grab', 'flip', 'whirl', 'spin'].every((k) => kinds.has(k)) },
  { name: 'McTwist', points: 1500, how: 'Frontflip, Mute grab and a spin in one jump', when: ({ jump }) => both(jump, 'Frontflip', 'Mute') && jump.includes('Spin') },
  { name: 'Happy ending', points: 3000, how: 'Finish a combo of six or more with a wild trick', when: ({ kinds, items }) => kinds.has('wild') && items.filter((i) => !i.bonus).length >= 6 },
  { name: 'Nose job', points: 1000, how: 'Nose grab, and a Nose press or Nose grind, in one combo', when: ({ names }) => both(names, 'Nose grab', 'Nose press') || both(names, 'Nose grab', 'Nose grind') },
  { name: 'Tail chaser', points: 1000, how: 'Tail grab, and a Tail press or Tail grind, in one combo', when: ({ names }) => both(names, 'Tail grab', 'Tail press') || both(names, 'Tail grab', 'Tail grind') },
  { name: 'Friction burn', points: 1500, how: 'Powerslide, Boardslide and any press in one combo', when: ({ names }) => both(names, 'Powerslide', 'Boardslide') && names.some((n) => / press$/.test(n)) },
];
export { ramp, mix };
