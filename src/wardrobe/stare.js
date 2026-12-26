/**
 * Lily notices where you look while she is trying things on, and says so.
 * [words, face]: said in turn, each part its own.
 */
export const CAUGHT = {
  face: [['Staring contest? ...You blinked. I win. I always win.', 'joy'], ['Have I got cocoa on my face? ...Don\'t tell me. I\'ll own it.', 'grimace'], ['This close I can see you in my eyes. You look worried.', 'smug'], ['Yes, it does this all day. No, there\'s no off switch.', 'wink']],
  chest: [['Eyes up, piggy. The face is on the next floor.', 'eyeroll'], ['Looking for my heart? It\'s in there. It\'s judging you.', 'smug'], ['Lost? The exit\'s *up*. Follow the neck.', 'eyeroll'], ['There\'s no small print there. I\'ve checked. Stop reading.', 'grimace']],
  butt: [['Excuse me. That\'s the *back* of the outfit. The front\'s got a face on it.', 'eyeroll'], ['That\'s landed on more ice than you have, piggy. Show some respect.', 'smug'], ['I can *feel* that, you know. Like a draught.', 'grimace'], ['Drop something back there? Your manners, was it?', 'eyeroll']],
  legs: [['These do ninety down a mountain. Yours do stairs. Badly.', 'smug'], ['Two of them. I counted this morning.', 'happy'], ['Every day\'s leg day. It\'s called a *hill*.', 'wink'], ['If it\'s my knees you\'re after, they\'re the bendy bits.', 'eyeroll']],
  feet: [['They\'re feet, piggy. They go on the floor.', 'eyeroll'], ['A whole closet to look at, and you picked *the feet*. Noted.', 'grimace'], ['Size "none of your business". And a half.', 'smug'], ['Ten toes. One\'s cold. Guess which. You win nothing.', 'wink']],
};
/** What of her is at that height: `front` is 1 when she faces you and -1 when she has her back to you, `at` is how high her { foot, hips, neck } are. Null: nothing she minds. */
export function partAt(y, front, at) {
  if (y > at.neck + 0.40 || y < at.foot - 0.16) return null;
  if (y > at.neck + 0.07) return front > 0.3 ? 'face' : null;
  if (y > at.hips + 0.20) return front > 0.2 && y < at.neck - 0.03 ? 'chest' : null;
  if (y > at.hips - 0.17) return front < -0.3 && y < at.hips + 0.10 ? 'butt' : null;
  return y > at.foot + 0.07 ? 'legs' : 'feet';
}
/** How long for, and what she says about it. */
export class Stare {
  constructor() { this.part = null; this.t = 0; this.rest = 0; this.said = {}; }
  /** `free`: she has nothing else to say just now. Returns [words, face], or null. */
  look(part, dt, free = true) {
    this.rest -= dt; if (part !== this.part) { this.part = part; this.t = 0; }
    if (!part) return null;
    this.t += dt; if (this.t < 1.6 || this.rest > 0 || !free) return null;
    const n = this.said[part] ?? 0; this.said[part] = n + 1; this.rest = 5; return CAUGHT[part][n % CAUGHT[part].length];
  }
}

/** Right down at her feet with the camera, by what is on them. `any` goes for all of them, `closest` is as near as it gets and `back` is for coming up again. */
export const TOES = {
  bare: [['Ten. You can stop counting. ...You started again.', 'eyeroll'], ['That\'s the big one. Be polite. It\'s got *opinions*.', 'smug'], ['The little one\'s called Kevin. He finds every table leg in this lab.', 'grimace'], ['No tickling. I kick. It\'s a reflex *and* a hobby.', 'smug'], ['They\'re freezing. It\'s a ski resort. *Think*, piggy.', 'grimace'], ['See that arch? Bridges are jealous of that arch.', 'smug'], ['This little piggy went to the lab. That\'s *you*. You\'re the little piggy.', 'joy'], ['Nails: done by me. In the dark. On a *chairlift*.', 'wink']],
  sandals: [['Straps. Buckle. Foot. That\'s the whole tour.', 'eyeroll'], ['I\'m going to tan like a zebra crossing.', 'grimace'], ['Sandals, in snow. Fashion doesn\'t check the *weather*.', 'smug'], ['One strap\'s holding up the rest. I know how it feels.', 'content']],
  flipflops: [['A bit of string between two toes. That\'s the *technology*.', 'smug'], ['I tried running in these once. *Once*.', 'grimace'], ['One always goes missing. If you\'ve got it, I *will* know.', 'eyeroll'], ['Steel toecaps? No. String. I run a very safe lab.', 'wink']],
  trainers: [['Double knots. I don\'t trust you.', 'smug'], ['New soles. Don\'t *breathe* on them.', 'grimace'], ['That mark\'s cocoa. It\'s always cocoa.', 'content'], ['Air in the heel. Same as your head.', 'joy']],
  boots: [['Snowboard boots. Size "kick". Want a go?', 'smug'], ['There\'s snow in the left one. There\'s *always* snow in the left one.', 'grimace'], ['Three pairs of socks in there. It\'s basically a duvet.', 'happy'], ['Looking for scuffs? Every one of them\'s a trick you can\'t do.', 'smug']],
  any: [['Lost something down there? Your dignity went that way.', 'smug'], ['Is this the *science* bit? Should I hold still?', 'eyeroll'], ['A whole mountain outside, and here you are. On the *rug*.', 'grimace'], ['Careful. I have to walk on those.', 'eyeroll'], ['Say hello. They carry me *and* all this talent.', 'joy']],
  closest: [['Any closer and you\'ll need a *passport*.', 'grimace'], ['That\'s as near as it goes. I had it *limited*. For you.', 'smug'], ['You\'ve steamed up the camera. Wipe it.', 'eyeroll']],
  back: [['And you\'re back. Did we learn anything?', 'eyeroll'], ['There\'s a whole rest of me, you know. Hi.', 'wink'], ['Welcome back up. The air\'s better, isn\'t it?', 'smug']],
};
/** What is on them, going by the `look`. Null: something else, so only `any`. */
export const onFeet = (look) => (look.costume === 'swim' || look.costume === 'goddess' ? ((look.straps ?? 'none') !== 'none' ? 'sandals' : (look.socks ?? 'none') !== 'none' ? null : look.costume === 'goddess' ? 'sandals' : look.swimfeet) : !look.costume || look.costume === 'none' ? (look.legs === 'denim' && (look.straps ?? 'none') !== 'none' ? 'sandals' : 'boots') : null);
/** Looking closely at them: something when he gets there, more if he stays, and a word when he comes up. */
export class Toes {
  constructor() { this.on = false; this.t = 0; this.rest = 0; this.spoke = this.told = false; this.said = {}; }
  next(of, all = TOES[of]) { const n = this.said[of] ?? 0; this.said[of] = n + 1; this.rest = 6; this.spoke = true; return all[n % all.length]; }
  /** `near`: 0 is not at her feet, 1 is as close as it goes; `free`: she has nothing else to say just now. Returns [words, face], or null. */
  look(near, wear, dt, free = true) {
    const on = near > (this.on ? 0.25 : 0.4); this.rest -= dt; if (on !== this.on) { this.on = on; this.t = 0; if (on) this.spoke = this.told = false; }
    this.t += dt; if (!free) return null;
    if (!on) { if (!this.spoke || this.t < 0.4) return null; this.spoke = false; const l = this.next('back'); this.spoke = false; return l; }
    if (near > 0.97 && !this.told && this.spoke && this.rest < 4) { this.told = true; return this.next('closest'); }
    if (this.t < 0.6 || (this.spoke && this.rest > 0)) return null;
    return this.next(wear ?? 'any', [...(TOES[wear] ?? []), ...TOES.any]);
  }
}
