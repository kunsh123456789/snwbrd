import { sussy } from '../core/ruder.js';

/** The faces she can be asked to pull, by name: in her closet and in the photo mode. */
export const FACE_NAMES = { neutral: 'Plain', content: 'Content', happy: 'Happy', joy: 'Joy', sparkle: 'Starry eyes', hearts: 'Heart eyes', squee: 'Squee', wink: 'Wink', tongue: 'Tongue out', smug: 'Smug', proud: 'Proud', fierce: 'Fierce', focus: 'Focused', sideeye: 'Side-eye', bored: 'Bored', eyeroll: 'Eye roll', sleepy: 'Sleepy', whoa: 'Whoa', shock: 'Shocked', dizzy: 'Dizzy', teary: 'Teary', puff: 'Puffed up', angry: 'Angry', cold: 'Freezing', grimace: 'Ouch', tipsy: 'Tipsy', hiccup: 'Hiccup', hungover: 'Hungover', glare: 'Dead-eyed', swear: 'Swearing', cackle: 'Evil cackle', raspberry: 'Raspberry', sneer: 'Sneer' };
/** Only there with Sussy on. */
export const RUDE_FACES = new Set(['tipsy', 'hiccup', 'hungover', 'glare', 'swear', 'cackle', 'raspberry', 'sneer']);
const RUDER = { smug: ['sneer'], wink: ['raspberry'], joy: ['cackle'], eyeroll: ['glare', 'raspberry'], angry: ['swear', 'swear'], bored: ['glare'] };
export const facesNow = () => Object.fromEntries(Object.entries(FACE_NAMES).filter(([id]) => sussy.on || !RUDE_FACES.has(id)));

// What a line was written with, and what else goes with it: the first is the one it says, as often as it is written there
const ALSO = { smug: ['smug', 'smug', 'proud', 'sideeye'], wink: ['wink', 'wink', 'tongue'], joy: ['joy', 'joy', 'squee', 'sparkle'], happy: ['happy', 'happy', 'sparkle'], eyeroll: ['eyeroll', 'eyeroll', 'sideeye', 'puff'], bored: ['bored', 'sleepy'], grimace: ['grimace', 'grimace', 'teary'], whoa: ['whoa', 'shock'], angry: ['angry', 'puff'], focus: ['focus', 'fierce'] };
/** Her face for a line. The same line always gets the same one. */
export function faceFor(mood, text = '') {
  let l = ALSO[mood]; if (!l) return mood; if (sussy.on && RUDER[mood]) l = [...l, ...RUDER[mood]]; let h = 7; for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0; return l[h % l.length];
}
/** What just happened on a ride, and how long it shows on her: one face, or one after the other. */
export const REACTS = {
  near: [['shock', 0.7]], needle: [['shock', 0.8], ['tongue', 1.0]], fell: [['dizzy', 1.3], ['puff', 1.8]], pig: [['hearts', 2.2]], perfect: [['sparkle', 1.1]], hot: [['fierce', 2.0]], strike: [['squee', 1.8]], smashed: [['tongue', 1.2]], wild: [['fierce', 1.2]], last: [['shock', 0.5], ['proud', 1.5]], best: [['squee', 2.4]],
};
