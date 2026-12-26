import * as THREE from 'three';
import { STANCES } from '../lab/stances.js';
import { Props } from './props.js';

/**
 * Poses, written the way a sketch shows them, in her own space: +x is her left, +y up, +z the way she faces.
 *   hips: [x, y, z]      where her hips are, metres
 *   turn: { hips: [pitch, yaw, roll], spine: …, chest: …, neck: …, head: … }   how each is turned from standing straight, radians; left out, it goes with the one below
 *   aim:  { 'upper_arm.L': [x, y, z], … }   which way a limb points; left out, it goes on from the one before
 * To add one to the changing room: { id: 'flex', name: 'Flex', hips: [0, 0.93, 0], turn: {…}, aim: {…} } in POSES, with what she says about it.
 */
// How she stands when nothing else is said, and the hands she makes.
const LEGS = { 'thigh.L': [0.17, -1, 0.03], 'shin.L': [0.09, -1, -0.02], 'foot.L': [0.2, -0.35, 1], 'thigh.R': [-0.17, -1, 0.03], 'shin.R': [-0.09, -1, -0.02], 'foot.R': [-0.2, -0.35, 1] };
const HIP = (s) => ({ [`upper_arm.${s > 0 ? 'L' : 'R'}`]: [s * 0.8, -0.66, -0.24], [`forearm.${s > 0 ? 'L' : 'R'}`]: [-s * 0.74, -0.62, 0.3], [`hand.${s > 0 ? 'L' : 'R'}`]: [-s * 0.5, -0.6, 0.55] });
/** The poses in her closet. `mood`: her face (render/RiderFace.js); `also`: what is different at the other end of its swing, once every `beat` seconds; `floor`: only on her own two feet; `eye`: how high to look at her on a phone, where the closet takes up half; `say`: her lines, as in swimlines.js. */
export const POSES = [
  { id: 'own', name: 'Her own', say: [['Hold still? *Me*? ...Fine. For you.', 'smug'], ['Just me. No refunds.', 'smug'], ['Finally. I was *stuck* like that.', 'eyeroll']] },
  { id: 'boss', name: 'Boss', mood: 'smug', hips: [0.03, 0.92, 0], turn: { hips: [0, 0, 0.05], chest: [-0.08, 0, -0.06], neck: [0, 0.05, 0], head: [-0.06, 0.12, 0.06] }, aim: { ...HIP(1), ...HIP(-1), ...LEGS }, beat: 4, also: { turn: { chest: [-0.12, 0, -0.06], head: [-0.09, 0.08, 0.05] } },
    say: [['Whose lab is it? Say it. *Louder*.', 'smug', 1], ['This is my "you\'re late" pose. You see it a lot.', 'eyeroll'], ['Yes, boss. That\'s your line. Off you go.', 'smug', 1]] },
  { id: 'wave', name: 'Wave', mood: 'joy', hips: [0, 0.915, 0], turn: { chest: [-0.04, 0, 0.05], head: [-0.02, 0.06, 0.12] }, aim: { 'upper_arm.R': [-0.85, 0.35, 0.2], 'forearm.R': [-0.42, 1, 0.16], 'hand.R': [-0.45, 1, 0.1], 'fingers.R': [-0.45, 1, 0.08], 'tips.R': [-0.45, 1, 0.06], ...HIP(1), ...LEGS }, beat: 0.62, also: { aim: { 'forearm.R': [0.3, 1, 0.16], 'hand.R': [0.42, 1, 0.1], 'fingers.R': [0.42, 1, 0.08], 'tips.R': [0.42, 1, 0.06] } },
    say: [['Hi! Hello! Down here! ...I\'ll stop when you wave back.', 'joy'], ['You\'re waving at a screen, piggy. ...*Keep going*.', 'smug', 1], ['My arm\'s getting tired. My arm. *You\'d* know.', 'wink', 1]] },
  { id: 'cheer', name: 'Hooray', mood: 'joy', hips: [0, 0.9, 0], turn: { chest: [-0.12, 0, 0], head: [-0.16, 0, 0] }, aim: { 'upper_arm.L': [0.6, 0.8, 0.08], 'forearm.L': [0.3, 1, 0.05], 'hand.L': [0.2, 1, 0], 'upper_arm.R': [-0.6, 0.8, 0.08], 'forearm.R': [-0.3, 1, 0.05], 'hand.R': [-0.2, 1, 0], ...LEGS, 'thigh.L': [0.3, -1, 0.05], 'shin.L': [0.2, -1, 0], 'thigh.R': [-0.3, -1, 0.05], 'shin.R': [-0.2, -1, 0] }, beat: 0.9, also: { hips: [0, 0.9, 0], aim: { 'upper_arm.L': [0.8, 0.62, 0.1], 'upper_arm.R': [-0.8, 0.62, 0.1] } },
    say: [['We *did* it! I don\'t know what! *Woo*!', 'joy'], ['That\'s the noise I make when you leave on time.', 'smug', 1], ['Ten out of ten. For *me*. You got a six.', 'wink']] },
  { id: 'flex', name: 'Flex', mood: 'smug', hips: [0, 0.905, 0], turn: { chest: [-0.05, 0, 0], head: [-0.03, 0.4, 0.04] }, aim: { 'upper_arm.L': [1, 0.12, 0.08], 'forearm.L': [-0.12, 1, 0.1], 'hand.L': [-0.5, 0.8, 0.1], 'fingers.L': [-0.6, -0.7, 0.1], 'tips.L': [0.4, -0.8, 0.1], 'upper_arm.R': [-1, 0.12, 0.08], 'forearm.R': [0.12, 1, 0.1], 'hand.R': [0.5, 0.8, 0.1], 'fingers.R': [0.6, -0.7, 0.1], 'tips.R': [-0.4, -0.8, 0.1], ...LEGS, 'thigh.L': [0.26, -1, 0.05], 'shin.L': [0.14, -1, 0], 'thigh.R': [-0.26, -1, 0.05], 'shin.R': [-0.14, -1, 0] }, beat: 1.6, also: { turn: { head: [-0.03, -0.4, -0.04] }, aim: { 'forearm.L': [-0.4, 1, 0.12], 'forearm.R': [0.4, 1, 0.12] } },
    say: [['Tickets to the gun show. You\'re in the cheap seats.', 'smug'], ['Feel that. ...The *air*. Of confidence. Hands down.', 'wink', 1], ['I open all my own jars, piggy. And *yours*.', 'smug']] },
  { id: 'thumb', name: 'Thumbs up', mood: 'wink', hips: [0.02, 0.92, 0], turn: { hips: [0, 0, 0.04], chest: [-0.03, 0.12, -0.05], head: [0, -0.02, 0.14] }, aim: { 'upper_arm.R': [-0.35, -0.55, 0.75], 'forearm.R': [-0.05, 0.42, 1], 'hand.R': [0.12, 0.3, 1], 'fingers.R': [1, 0, 0.1], 'tips.R': [0.4, -0.05, -1], 'thumb.R': [0, 1, 0.12], ...HIP(1), ...LEGS },
    say: [['Good job. Whatever it was. I wasn\'t looking.', 'wink'], ['Thumbs up. Don\'t ask where it\'s been.', 'smug', 1], ['That\'s one thumb. You have to *earn* the other.', 'wink', 1]] },
  { id: 'fold', name: 'Not amused', mood: 'eyeroll', hips: [-0.03, 0.92, 0], turn: { hips: [0, 0, -0.06], chest: [0.02, 0.1, 0.07], head: [-0.04, 0.3, -0.08] }, aim: { 'upper_arm.L': [0.36, -0.85, 0.32], 'forearm.L': [-0.86, 0.12, 0.52], 'hand.L': [-1, 0.12, 0.1], 'upper_arm.R': [-0.36, -0.85, 0.36], 'forearm.R': [0.86, 0.02, 0.62], 'hand.R': [1, 0.16, 0.12], ...LEGS }, beat: 1.1, also: { aim: { 'foot.L': [0.2, -0.05, 1] } },
    say: [['I\'m not angry. I\'m *disappointed*. ...No, I\'m angry.', 'angry'], ['Go on. Explain the scorch mark. I\'ve got all day.', 'bored'], ['Beg. It won\'t work. I just like it.', 'smug', 1]] },
  { id: 'shrug', name: 'Not my fault', mood: 'whoa', hips: [0.02, 0.92, 0], turn: { hips: [0, 0, 0.04], chest: [-0.03, 0, -0.04], head: [0.02, 0.1, 0.2] }, aim: { 'upper_arm.L': [0.42, -0.86, 0.12], 'forearm.L': [0.85, 0.36, 0.5], 'hand.L': [0.95, 0.05, 0.4], 'upper_arm.R': [-0.42, -0.86, 0.12], 'forearm.R': [-0.85, 0.36, 0.5], 'hand.R': [-0.95, 0.05, 0.4], ...LEGS }, beat: 2.2, also: { turn: { head: [0.04, -0.1, -0.16] }, aim: { 'upper_arm.L': [0.5, -0.8, 0.14], 'forearm.L': [0.8, 0.55, 0.45], 'upper_arm.R': [-0.5, -0.8, 0.14], 'forearm.R': [-0.8, 0.55, 0.45] } },
    say: [['It was like that when I got here.', 'whoa'], ['Oops. Was that *yours*?', 'smug'], ['I can\'t help it if you like being told off.', 'wink', 1]] },
  { id: 'think', name: 'Hmm', mood: 'focus', hips: [0.02, 0.92, 0], turn: { hips: [0, 0, 0.04], chest: [0.05, -0.08, -0.03], neck: [0.05, 0, 0], head: [0.03, -0.22, -0.1] }, aim: { 'upper_arm.R': [-0.12, -0.82, 0.55], 'forearm.R': [0.22, 0.92, 0.3], 'hand.R': [0.3, 0.8, -0.1], 'fingers.R': [0.6, 0.35, -0.5], 'upper_arm.L': [0.26, -0.92, 0.26], 'forearm.L': [-0.9, 0.05, 0.42], 'hand.L': [-1, 0.05, 0.1], ...LEGS }, beat: 3.4, also: { turn: { head: [-0.06, 0.12, 0.08] } },
    say: [['I\'m thinking. It\'s when you *don\'t* press the button.', 'eyeroll'], ['Penny for them? Cheap. They\'re *filthy*.', 'wink', 1], ['What if we put a rocket on it. ...That\'s it. That\'s the thought.', 'smug']] },
  { id: 'salute', name: 'Yes, chef', mood: 'content', hips: [0, 0.915, 0], turn: { chest: [-0.08, 0, 0], head: [-0.02, 0, 0] }, aim: { 'upper_arm.R': [-0.95, 0.3, 0.3], 'forearm.R': [0.52, 0.86, 0.2], 'hand.R': [0.75, 0.5, 0], 'fingers.R': [0.85, 0.3, 0], 'tips.R': [0.9, 0.2, 0], 'upper_arm.L': [0.2, -1, 0], 'forearm.L': [0.05, -1, 0.06], 'hand.L': [0, -1, 0.05], ...LEGS, 'thigh.L': [0.05, -1, 0.02], 'shin.L': [0.02, -1, 0], 'thigh.R': [-0.05, -1, 0.02], 'shin.R': [-0.02, -1, 0] },
    say: [['Lily, reporting for duty. Whose? *Nobody\'s*.', 'smug'], ['At ease, piggy. You\'re all... *stiff*.', 'wink', 1], ['Permission to come aboard? It\'s *my* board.', 'smug', 1]] },
  { id: 'dab', name: 'Dab', mood: 'blink', hips: [0, 0.9, 0], turn: { hips: [0, 0, -0.05], chest: [0.12, 0.1, 0.1], neck: [0.3, 0.3, 0.1], head: [0.5, 0.5, 0.15] }, aim: { 'upper_arm.L': [0.62, 0.42, 0.66], 'forearm.L': [-0.86, 0.5, 0.16], 'hand.L': [-0.86, 0.5, 0.1], 'upper_arm.R': [-0.9, 0.44, 0.1], 'forearm.R': [-0.9, 0.46, 0.05], 'hand.R': [-0.9, 0.46, 0], ...LEGS, 'thigh.L': [0.3, -1, 0.1], 'shin.L': [0.12, -1, -0.1], 'thigh.R': [-0.28, -1, 0.02], 'shin.R': [-0.2, -1, 0] },
    say: [['Nobody can stop me. Several people have *tried*.', 'smug'], ['It\'s back. I brought it back. You\'re *welcome*.', 'joy'], ['I\'m not sneezing. ...I\'m a *bit* sneezing.', 'whoa']] },
  { id: 'heart', name: 'Big heart', mood: 'happy', hips: [0, 0.915, 0], turn: { chest: [-0.06, 0, 0.04], head: [0, 0, 0.1] }, aim: { 'upper_arm.L': [0.62, 0.95, 0.06], 'forearm.L': [-0.26, 1, 0.08], 'hand.L': [-0.62, 0.8, 0.05], 'fingers.L': [-0.9, -0.5, 0.05], 'tips.L': [-0.3, -1, 0.05], 'upper_arm.R': [-0.62, 0.95, 0.06], 'forearm.R': [0.26, 1, 0.08], 'hand.R': [0.62, 0.8, 0.05], 'fingers.R': [0.9, -0.5, 0.05], 'tips.R': [0.3, -1, 0.05], ...LEGS }, beat: 1.8, also: { turn: { hips: [0, 0, 0.05], chest: [-0.06, 0, -0.06], head: [0, 0, -0.1] } },
    say: [['It\'s for the *mountain*. ...Fine. You can have a corner.', 'happy'], ['Tell anyone about this and I\'ll wax your eyebrows.', 'angry'], ['Aww. Look at your face. You\'ve gone all *pink*.', 'wink', 1]] },
  { id: 'disco', name: 'Disco', mood: 'joy', hips: [0.04, 0.905, 0], turn: { hips: [0, 0.1, 0.1], chest: [-0.05, 0.1, -0.12], head: [-0.1, -0.35, 0] }, aim: { 'upper_arm.R': [-0.72, 0.72, 0.12], 'forearm.R': [-0.66, 0.8, 0.1], 'hand.R': [-0.6, 0.8, 0.1], ...HIP(1), ...LEGS, 'thigh.L': [0.22, -1, 0.05], 'thigh.R': [-0.3, -1, 0.14], 'shin.R': [-0.16, -1, -0.14] }, beat: 0.95, also: { hips: [-0.04, 0.915, 0], turn: { hips: [0, -0.1, -0.08], chest: [0.02, -0.12, 0.08], head: [0.05, 0.3, 0] }, aim: { 'upper_arm.R': [0.42, -0.42, 0.8], 'forearm.R': [0.95, -0.34, 0.3], 'hand.R': [0.95, -0.4, 0.2] } },
    say: [['Saturday night. It\'s Tuesday. I don\'t *care*.', 'joy'], ['Up there! Down there! Eyes up *here*!', 'wink', 1], ['I learnt this off Santa. Don\'t ask what he learnt off me.', 'smug', 1]] },
  { id: 'kiss', name: 'Blow a kiss', mood: 'wink', hips: [0.03, 0.92, 0], turn: { hips: [0, 0, 0.05], chest: [0.02, 0.12, -0.06], head: [0.02, 0.05, 0.1] }, aim: { 'upper_arm.R': [-0.3, -0.62, 0.62], 'forearm.R': [0.42, 1, 0.12], 'hand.R': [0.35, 0.95, 0.05], 'fingers.R': [0.3, 1, 0], 'tips.R': [0.3, 1, 0], ...HIP(1), ...LEGS }, beat: 2.4, also: { aim: { 'upper_arm.R': [-0.35, -0.3, 0.9], 'forearm.R': [-0.02, 0.3, 1], 'hand.R': [0, 0.12, 1], 'fingers.R': [0, 0.05, 1], 'tips.R': [0, 0.02, 1] } },
    say: [['Catch. ...You *dropped* it. Unbelievable.', 'eyeroll'], ['That was for the person *behind* you.', 'smug', 1], ['Mwah. That\'s your bonus. It\'s taxed.', 'wink', 1]] },
  { id: 'shred', name: 'Shred', floor: true, mood: 'focus', hips: [0, 0.745, -0.04], turn: { hips: [0.12, 0.9, 0], spine: [0.3, 0.75, 0], chest: [0.36, 0.6, 0], neck: [0.12, 0.2, 0], head: [0, -0.05, 0.04] }, aim: { 'thigh.L': [0.72, -0.72, 0.62], 'shin.L': [0.02, -1, -0.34], 'foot.L': [0.72, -0.3, 0.62], 'thigh.R': [-0.5, -0.72, 0.82], 'shin.R': [-0.12, -1, -0.38], 'foot.R': [0.55, -0.3, 0.75], 'upper_arm.L': [0.85, -0.2, 0.2], 'forearm.L': [0.8, 0.12, 0.5], 'hand.L': [0.8, 0, 0.5], 'upper_arm.R': [-0.85, -0.1, -0.2], 'forearm.R': [-0.75, 0.42, 0.25], 'hand.R': [-0.75, 0.3, 0.3] }, beat: 1.5, also: { hips: [0, 0.74, -0.05] },
    say: [['Imagine the board. And the wind. And you, *behind* me.', 'smug'], ['Knees bent, bum down. That\'s *technique*, piggy.', 'wink', 1], ['*Pssshhhh*. That\'s the powder. I do my own noises.', 'joy']] },
  { id: 'hero', name: 'Hero landing', floor: true, eye: 0.72, mood: 'focus', hips: [0, 0.595, -0.08], turn: { hips: [0.35, 0, 0], spine: [0.62, 0, 0], chest: [0.72, 0, 0], neck: [0.35, 0, 0], head: [-0.02, 0, 0] }, aim: { 'thigh.L': [0.42, -0.1, 0.9], 'shin.L': [0.02, -1, -0.12], 'foot.L': [0.15, -0.35, 1], 'thigh.R': [-0.42, -0.85, 0.1], 'shin.R': [-0.18, -0.16, -1], 'foot.R': [-0.1, -0.9, -0.5], 'upper_arm.R': [-0.1, -0.92, 0.36], 'forearm.R': [0.12, -1, 0.1], 'hand.R': [0.05, -0.7, 0.4], 'fingers.R': [0.2, -0.3, 0.9], 'upper_arm.L': [0.8, 0.12, -0.55], 'forearm.L': [0.72, 0.42, -0.6], 'hand.L': [0.7, 0.4, -0.6] },
    say: [['My knee. My *knee*. Worth it.', 'grimace'], ['The rug had a family.', 'smug'], ['On my knees? For a *landing*. Don\'t get ideas.', 'eyeroll', 1]] },
  { id: 'zen', name: 'Zen', floor: true, eye: 0.5, mood: 'blink', hips: [0, 0.19, -0.05], turn: { hips: [-0.04, 0, 0], chest: [-0.02, 0, 0], head: [0.02, 0, 0] }, aim: { 'thigh.L': [0.86, -0.02, 0.62], 'shin.L': [-0.95, -0.12, 0.3], 'foot.L': [-0.8, -0.3, 0.4], 'thigh.R': [-0.86, -0.02, 0.62], 'shin.R': [0.95, -0.12, 0.06], 'foot.R': [0.8, -0.3, 0.3], 'upper_arm.L': [0.52, -0.86, 0.2], 'forearm.L': [0.36, -0.42, 0.85], 'hand.L': [0.25, 0.1, 1], 'upper_arm.R': [-0.52, -0.86, 0.2], 'forearm.R': [-0.36, -0.42, 0.85], 'hand.R': [-0.25, 0.1, 1] }, beat: 5, also: { turn: { chest: [-0.07, 0, 0], head: [-0.02, 0, 0] } },
    say: [['Ommm. ...I can hear you breathing. *Stop*.', 'blink'], ['My mind is empty. Finally we have something in common.', 'smug'], ['I\'m one with the snow. The snow says you owe me lunch.', 'blink']] },
  { id: 'jump', name: 'Star jump', floor: true, eye: 1.42, mood: 'joy', hips: [0, 1.08, 0], turn: { chest: [-0.12, 0, 0], head: [-0.12, 0, 0] }, aim: { 'upper_arm.L': [0.85, 0.6, 0.05], 'forearm.L': [0.8, 0.7, 0.05], 'hand.L': [0.75, 0.7, 0], 'upper_arm.R': [-0.85, 0.6, 0.05], 'forearm.R': [-0.8, 0.7, 0.05], 'hand.R': [-0.75, 0.7, 0], 'thigh.L': [0.7, -0.85, 0.05], 'shin.L': [0.6, -0.85, -0.1], 'foot.L': [0.6, -0.7, 0.4], 'thigh.R': [-0.7, -0.85, 0.05], 'shin.R': [-0.6, -0.85, -0.1], 'foot.R': [-0.6, -0.7, 0.4] }, beat: 1.1, also: { hips: [0, 0.85, 0], aim: { 'upper_arm.L': [0.4, -0.9, 0.1], 'forearm.L': [0.25, -0.95, 0.25], 'hand.L': [0.2, -0.9, 0.3], 'upper_arm.R': [-0.4, -0.9, 0.1], 'forearm.R': [-0.25, -0.95, 0.25], 'hand.R': [-0.2, -0.9, 0.3], 'thigh.L': [0.18, -0.9, 0.4], 'shin.L': [0.05, -0.95, -0.36], 'foot.L': [0.2, -0.35, 1], 'thigh.R': [-0.18, -0.9, 0.4], 'shin.R': [-0.05, -0.95, -0.36], 'foot.R': [-0.2, -0.35, 1] } },
    say: [['One! Two! ...What comes after two?', 'joy'], ['This is my warm-up. I do *one*. Then cake.', 'content'], ['Join in! Or stand there. You\'re *good* at standing there.', 'smug']] },
  // `rude`: only with Sussy on
  { id: 'finger', name: 'The finger', rude: true, mood: 'sneer', carry: 'finger', hips: [0.03, 0.92, 0], turn: { hips: [0, 0, 0.05], chest: [-0.05, 0.1, -0.06], head: [-0.05, 0.06, 0.12] }, aim: { 'upper_arm.R': [-0.42, -0.62, 0.62], 'forearm.R': [-0.02, 0.9, 0.5], 'hand.R': [0, 1, 0.1], 'fingers.R': [0, 0.12, -1], 'tips.R': [0, -1, 0.25], 'thumb.R': [0.8, 0.35, -0.5], ...HIP(1), ...LEGS },
    say: [['For you, piggy. I *grew* it.', 'smug'], ['It\'s my favourite finger. It gets the most exercise.', 'smug'], ['Read between the lines. There\'s only the one.', 'wink']] },
  { id: 'barrels', name: 'Both barrels', rude: true, mood: 'cackle', carry: 'fingers', hips: [0, 0.91, 0], turn: { chest: [-0.1, 0, 0], head: [-0.08, 0, 0.06] }, aim: { 'upper_arm.R': [-0.6, -0.4, 0.62], 'forearm.R': [-0.2, 0.95, 0.35], 'hand.R': [-0.1, 1, 0.1], 'fingers.R': [0, 0.12, -1], 'tips.R': [0, -1, 0.25], 'thumb.R': [0.8, 0.35, -0.5], 'upper_arm.L': [0.6, -0.4, 0.62], 'forearm.L': [0.2, 0.95, 0.35], 'hand.L': [0.1, 1, 0.1], 'fingers.L': [0, 0.12, -1], 'tips.L': [0, -1, 0.25], 'thumb.L': [-0.8, 0.35, -0.5], ...LEGS }, beat: 0.8, also: { aim: { 'upper_arm.R': [-0.62, -0.2, 0.62], 'upper_arm.L': [0.62, -0.2, 0.62] } },
    say: [['One for you. And one for the *horse* you rode in on.', 'joy'], ['Stereo.', 'smug'], ['That\'s "good morning" in the village. Ask anybody.', 'joy']] },
  { id: 'upyours', name: 'Up yours', rude: true, mood: 'swear', hips: [0, 0.905, 0], turn: { hips: [0, 0.1, 0], chest: [0.02, 0.16, 0], head: [-0.02, -0.1, 0.05] }, aim: { 'upper_arm.R': [-0.3, -0.42, 0.86], 'forearm.R': [0.02, 1, 0.12], 'hand.R': [0, 1, 0], 'fingers.R': [0.1, 0.2, -1], 'tips.R': [0, -1, 0.2], 'thumb.R': [0.9, 0.2, -0.4], 'upper_arm.L': [0.3, -0.72, 0.62], 'forearm.L': [-0.86, 0.14, 0.52], 'hand.L': [-1, 0.1, 0.2], 'fingers.L': [-0.9, 0.05, -0.3], ...LEGS }, beat: 1.1, also: { aim: { 'upper_arm.R': [-0.3, -0.24, 0.92], 'forearm.R': [0.02, 1, 0.3] } },
    say: [['That\'s how my grandfather said *goodbye*. To everybody. Every day.', 'smug'], ['Up yours, and round the corner, and out the other side!', 'angry'], ['It\'s a *greeting*. In France. Probably.', 'wink']] },
  { id: 'cackling', name: 'Evil laugh', rude: true, mood: 'cackle', hips: [0, 0.9, 0], turn: { spine: [-0.08, 0, 0], chest: [-0.2, 0, 0], neck: [-0.1, 0, 0], head: [-0.24, 0, 0.04] }, aim: { 'upper_arm.R': [-0.85, -0.42, 0.35], 'forearm.R': [-0.35, 0.72, 0.62], 'hand.R': [0.1, 0.9, 0.5], 'fingers.R': [0.4, 0.7, 0.6], 'tips.R': [0.7, 0.1, 0.4], 'upper_arm.L': [0.85, -0.42, 0.35], 'forearm.L': [0.35, 0.72, 0.62], 'hand.L': [-0.1, 0.9, 0.5], 'fingers.L': [-0.4, 0.7, 0.6], 'tips.L': [-0.7, 0.1, 0.4], ...LEGS }, beat: 0.36, also: { hips: [0, 0.908, 0], turn: { chest: [-0.15, 0, 0], head: [-0.17, 0, 0.04] } },
    say: [['Mwa-ha-ha-*haa*! ...I\'ve been practising. The cat left.', 'joy'], ['They called me mad! Then drunk! Then *banned*!', 'joy'], ['All the snow in the valley will be *mine*! And the bar! Mostly the bar!', 'fierce']] },
  { id: 'dead', name: 'Dead inside', rude: true, mood: 'glare', hips: [0.02, 0.905, -0.02], turn: { hips: [0, 0, 0.03], spine: [0.1, 0, 0], chest: [0.22, 0, 0.03], neck: [0.12, 0, 0], head: [-0.16, 0, 0.1] }, aim: { 'upper_arm.R': [-0.12, -1, 0.12], 'forearm.R': [-0.04, -1, 0.16], 'hand.R': [0, -1, 0.1], 'upper_arm.L': [0.12, -1, 0.12], 'forearm.L': [0.04, -1, 0.16], 'hand.L': [0, -1, 0.1], ...LEGS },
    say: [['I\'m smiling. This is it. This is the *smile*.', 'bored'], ['Go on. Ask me if I\'m all right. I *dare* you.', 'eyeroll'], ['I\'ve seen things. Most of them were you, falling over.', 'bored']] },
  { id: 'legless', name: 'Legless', rude: true, mood: 'tipsy', hips: [0.05, 0.895, 0], turn: { hips: [0, 0, 0.1], spine: [0.04, 0, 0.08], chest: [0.06, 0.1, 0.1], neck: [0.06, 0, 0.1], head: [0.02, 0.1, 0.24] }, aim: { 'upper_arm.R': [-0.66, 0.42, 0.42], 'forearm.R': [-0.2, 0.9, 0.36], 'hand.R': [0, 1, 0.1], 'upper_arm.L': [0.4, -0.9, 0.05], 'forearm.L': [0.4, -0.86, 0.3], 'hand.L': [0.5, -0.6, 0.4], ...LEGS, 'thigh.L': [0.28, -1, 0.08], 'thigh.R': [-0.1, -1, 0.12] }, beat: 3.2, also: { hips: [-0.05, 0.9, 0.01], turn: { hips: [0, 0, -0.08], spine: [-0.02, 0, -0.08], chest: [0, -0.1, -0.1], head: [0.04, -0.1, -0.2] }, aim: { 'upper_arm.R': [-0.5, 0.6, 0.45] } },
    say: [['Cheers! To me! To *you*! To whoever\'s holding the wall!', 'joy'], ['I\'m not swaying. I\'m *dancing*. Slowly. With the planet.', 'smug'], ['One more and I\'ll tell you what I *really* did to the snowmobile.', 'wink']] },
];

/** What she does around the lab (lab/stances.js), for the closet and for pictures. There the heights are above whatever she is on; `up`: her hips above the floor here, on `sit` (props.js). `face`: how far to turn her so that she looks at us. */
const lab = (id, name, mood, say, o = {}) => { const { hips, solved, on, ...s } = STANCES[o.from ?? id], { up, ...more } = o; return { ...s, id: `lab.${id}`, name, mood, lab: true, hips: up ? [hips[0], up, hips[2]] : hips, ...more, say }; }, DOWN = { floor: true, eye: 0.5 }, SAT = { floor: true, eye: 0.85 };
POSES.push(
  lab('bed', 'On the bed', 'content', [['Five minutes. I said that at *nine*.', 'content'], ['This is my thinking spot. I think about naps.', 'smug']], DOWN),
  lab('carpet', 'On the carpet', 'happy', [['Chin on hands. Feet in the air. I\'m *reading*. The book is optional.', 'happy'], ['I dropped a screw down here in March. Still looking.', 'eyeroll']], { ...DOWN, eye: 0.4 }),
  lab('huddle', 'Film night', 'content', [['Shh. This is the bit where the snowman *remembers*.', 'whoa'], ['I\'m not crying. It\'s the wax fumes.', 'content']], DOWN),
  lab('tub', 'Bath day', 'bored', [['No water. No bubbles. No *peace*, either.', 'bored'], ['Do Not Disturb. It says so on the door. In *crayon*.', 'eyeroll']], { ...DOWN, up: 0.13, sit: 'bag', carry: undefined }),
  lab('lounge', 'The good sofa', 'smug', [['My sofa. My lab. My *mountain*, basically.', 'smug'], ['You may sit. Over *there*. On the crate.', 'smug']], { ...SAT, up: 0.49, sit: 'sofa' }),
  lab('warming', 'By the fire', 'content', [['Ten fingers. All present. Give me a minute.', 'content'], ['Imagine the fire. ...Bigger. *There* we go.', 'happy']], { ...SAT, up: 0.58, sit: 'sofa' }),
  lab('bopping', 'Record on', 'joy', [['Side B. Track three. Don\'t *talk* over the drums.', 'joy'], ['This one\'s called "Wax On". I wrote the title. Only the title.', 'joy']], { ...SAT, up: 0.58, sit: 'sofa', beat: 1.1, also: { turn: { chest: [0.4, 0, 0.09], neck: [0.24, 0, 0.12], head: [0.2, 0, 0.2] } } }),
  lab('chair', 'Desk chair', 'happy', [['Go on, then. Tell me *everything*. Start with the crash.', 'happy'], ['It spins. I\'m being very grown-up about it.', 'smug']], { ...SAT, up: 0.51, sit: 'stool' }),
  lab('booted', 'Boot stuck', 'smug', [['Pull. *Harder*. It\'s a boot, not a flower.', 'smug'], ['If the sock comes too, we never speak of it.', 'grimace']], { ...SAT, up: 0.55, sit: 'stool' }),
  lab('typing', 'Typing', 'focus', [['Dear Sir. Your snowboard is *bad*. Regards.', 'focus'], ['Ninety words a minute. Eleven of them are *words*.', 'smug']], { ...SAT, up: 0.54, sit: 'stool' }),
  lab('glance', 'Who\'s there?', 'bored', [['I heard that. I hear *everything*. Mostly you, tripping.', 'bored'], ['Knock next time. Or bring cake. Cake *is* a knock.', 'smug']], { ...SAT, up: 0.54, sit: 'stool', face: -1.8 }),
  lab('shoulder', 'Stiff shoulder', 'grimace', [['That\'s not a knot. That\'s a whole *rope*.', 'grimace'], ['Eight hours over a bench. Lovely boards. *Terrible* neck.', 'eyeroll']], { ...SAT, up: 0.54, sit: 'stool' }),
  lab('stir', 'Stirring', 'content', [['Cocoa. Or glue. We\'ll *know* when it sets.', 'happy'], ['Clockwise. Always. Grandma was very clear.', 'content']], { beat: 1, also: { aim: { 'upper_arm.R': [-0.12, -0.95, 0.36], 'forearm.R': [0.36, -0.15, 0.9] } } }),
  lab('round', 'Over the counter', 'smug', [['Dinner\'s in ten. It\'s *toast*. Act surprised.', 'smug'], ['Out of my kitchen. ...Fine. One biscuit.', 'eyeroll']], { face: 2.1 }),
  lab('high', 'Top shelf', 'focus', [['Who puts the good jam *up there*? Me. To stop me.', 'focus'], ['Nearly. Nearly. ...Get the ladder.', 'grimace']]),
  lab('waxing', 'Waxing', 'content', [['Long, slow, tip to tail. The *board*. Pay attention.', 'eyeroll'], ['Wax on. Wax off. Wax on my sleeve.', 'content']], { over: undefined }),
  lab('notes', 'Taking notes', 'focus', [['"Subject still standing about." Underlined. *Twice*.', 'focus'], ['Spell "catastrophe". No reason.', 'smug']]),
  lab('sip', 'Cocoa', 'content', [['Three marshmallows. That\'s a serving. I *checked*.', 'content'], ['Too hot. Too hot. *Worth it*.', 'happy']]),
  lab('phone', 'New message', 'whoa', [['Forty-one unread. Forty are you. One\'s a *goat*.', 'whoa'], ['Seen. Not answering. Enjoy the little ticks.', 'smug']]),
  lab('watch', 'What time is it?', 'eyeroll', [['You\'re late. I don\'t know what for. You just *are*.', 'eyeroll'], ['Half past snow. Get your board.', 'happy']]),
  lab('peek', 'My own boots', 'content', [['Left. Right. Both there. Good *meeting*.', 'content'], ['New laces. *Somebody* should have said something.', 'smug']]),
  lab('home', 'Just got in', 'whoa', [['I ran. There was a *goose*. We won\'t discuss the goose.', 'whoa'], ['What? Why are you looking at me? What did you *press*?', 'whoa']]),
);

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

/** Holds one pose after another, easing from each to the next, and swings the ones that move. `calm`: nothing swings, and she is there at once. */
export class Poser {
  constructor(model, calm = false) { this.props = new Props(model); Object.assign(this, { model, calm, pose: null, t: 0, k: 0, up: 0, at: new Map(), hips: new THREE.Vector3(), done: new Map() }); }
  ends(p) { let e = this.done.get(p); if (!e) { const o = p.also; this.done.set(p, e = [solve(this.model, p), o && solve(this.model, { ...p, ...o, turn: { ...p.turn, ...o.turn }, aim: { ...p.aim, ...o.aim } })]); } return e; }
  /** `id`: the one she should be in. Call it every frame, after the animation. */
  update(dt, id) {
    const p = POSES.find((o) => o.id === id && o.aim) ?? null; if (p !== this.pose) { this.pose = p; this.t = 0; }
    this.t += dt; const e = this.calm ? 1 : 1 - Math.exp(-9 * dt); this.k += ((p ? 1 : 0) - this.k) * e; if (!p && this.k < 0.004) { this.k = 0; this.at.clear(); this.props.clear(); return; }
    if (p) {
      const [a, b] = this.ends(p), u = b && !this.calm ? 0.5 - 0.5 * Math.cos(this.t / p.beat * 2 * Math.PI) : 0, fresh = !this.at.size;
      for (const [bone, q] of a) { _a.copy(q); if (b) _a.slerp(b.get(bone) ?? q, u); const now = this.at.get(bone); if (now) now.slerp(_a, p.beat < 1.2 ? Math.min(1, e * 2) : e); else this.at.set(bone, _a.clone()); }
      _v.copy(a.hips.at); if (b) _v.lerp(b.hips.at, u); if (fresh) this.hips.copy(_v); else this.hips.lerp(_v, p.beat < 1.2 ? Math.min(1, e * 2) : e); this.at.hips = { bone: a.hips.bone, at: this.hips };
    }
    strike(this.at, this.k);
    const seat = p?.sit && this.at.hips; this.up = seat ? this.up + (1 - this.up) * e : 0; this.props.sit(p?.sit, p?.hips?.[1], this.up); this.props.carry(p && this.k > 0.9 && this.t > (this.calm ? 0 : 0.35) ? p.carry : null);
  }
}
const TOP = /^(chest|neck|head|shoulder|upper_arm|forearm|hand|fingers|tips|thumb)/;
/** Holds a pose while everything stands still (photo/PhotoMode.js). `whole`: all of her; if not, only from the chest up, as on her board or in a seat. `undo()` gives back what the animation had. */
export class Statue {
  constructor(model, whole = true) { this.props = new Props(model); this.model = model; this.whole = whole; this.was = []; this.turned = model.rotation.clone(); model.traverse((o) => { if (o.isBone) this.was.push([o, o.position.clone(), o.quaternion.clone()]); }); }
  /** The ones she can do here. */
  get all() { return POSES.filter((p) => this.whole || !p.floor); }
  /** `far`: the other end of its swing. */
  hold(id, far = false) {
    this.undo(); const p = this.all.find((o) => o.id === id && o.aim); if (!p) return; const o = (far && p.also) || {}, at = solve(this.model, { ...p, ...o, turn: { ...p.turn, ...o.turn }, aim: { ...p.aim, ...o.aim } });
    if (this.whole) this.model.rotation.set(0, 0, 0); else { delete at.hips; for (const b of at.keys()) if (!TOP.test(b.name)) at.delete(b); }
    strike(at); this.model.updateWorldMatrix(true, true); if (this.whole) { this.props.sit(p.sit, p.hips[1]); if (p.lab && p.floor && (this.pack = this.model.getObjectByName('PACK'))) { this.worn = this.pack.visible; this.pack.visible = false; } } // she takes her board off to sit or lie down
    this.props.carry(p.carry);
  }
  undo() { this.props.clear(); if (this.pack) { this.pack.visible = this.worn; this.pack = null; } for (const [b, p, q] of this.was) { b.position.copy(p); b.quaternion.copy(q); } this.model.rotation.copy(this.turned); this.model.updateWorldMatrix(true, true); }
}
