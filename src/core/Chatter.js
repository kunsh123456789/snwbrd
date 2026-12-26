import { faceFor } from '../render/feelings.js';
import { ruder } from './ruder.js';
/** What Lily says at the top of the screen while you play. Bossy and a bit annoyed, but she likes you. No story in here. */
export const IDLE = [
  'Chop chop, piggy!',
  'Hello?[ @?] Did you fall asleep?',
  'My hand is getting stuck to my hip. Move!',
  'Any day now, piggy.',
  'Fine, I\'ll just stand here and look amazing.',
  'The snow isn\'t going to ride itself.',
  'I\'m not bored. This is just my face. ...Okay, I\'m bored.',
  'Tick tock, piggy, tick tock.',
  'Take your time. No, really. I love being cold.',
  'If you went to get snacks, bring me one.',
  'Psst. The buttons. You press them.',
  'Come on, piggy, I believe in you. Loudly.',
];
export const ANYTIME = [
  'Keep up, piggy!',
  'See? You\'re good at this. Don\'t get smug, that\'s my job.',
  'Are you watching me? Good. Carry on.',
  'Yes! Good job[, @]! ...I said what I said.',
  'Trot trot, piggy, we haven\'t got all day.',
  'My hair is freezing and it still looks perfect.',
  'Not bad. I\'d have done it better, but not bad.',
  'You\'re lucky I like you[, @].',
  'Less thinking, more snow!',
  'Oh, this is actually fun. Don\'t tell anyone.',
  'Chop chop! That\'s my nice voice.',
  'Stick with me, piggy, and you\'ll go far.',
];
/** A secret: when she is standing about and the player swings the camera round to look her in the face. With the face she pulls. */
export const STARE = [
  ['I know I\'m pretty. You can stare more.', 'smug'],
  ['In a trance, piggy?', 'smug'],
  ['Take a picture, piggy. It\'ll last longer.', 'wink'],
  ['Yes, I wake up like this. No, it isn\'t fair.', 'smug'],
  ['Careful. Look too long and you\'ll forget how to snowboard.', 'smug'],
  ['There\'s a whole mountain behind you, you know. ...I get it, though.', 'smug'],
  ['Did you spin the whole camera round just for me? Good piggy.', 'happy'],
  ['Blink, piggy. You have to blink.', 'eyeroll'],
  ['My good side? Trick question. They\'re both my good side.', 'wink'],
  ['Is there something on my face? Other than perfection?', 'smug'],
  ['Shh. Let them look, Lily. Let them look.', 'smug'],
  ['You\'re drooling on the controls.', 'eyeroll'],
  ['Staring contest? You\'re on. ...I win. I always win.', 'smug'],
  ['Go on, say it. "Wow, Lily." I\'ll wait.', 'smug'],
  ['Five more seconds, then we ride. Okay, ten.', 'happy'],
  ['The view up here is lovely, isn\'t it? I mean me.', 'wink'],
  ['Okay, now you\'re making me smile. Stop it. ...Don\'t stop.', 'joy'],
  ['Hi, piggy.', 'happy'],
];
/** And when the player looks away again after a good long stare. */
export const AWAY = [
  ['Hey! I didn\'t say you could stop.', 'eyeroll'],
  ['Oh, so now you\'re shy?', 'smug'],
  ['Come back any time, piggy. I\'ll still be pretty.', 'wink'],
  ['Had enough? Nobody\'s ever had enough.', 'smug'],
  ['That\'s right, eyes on the snow. For now.', 'smug'],
];
/** When the weather has changed. */
export const WEATHER = {
  sunset: [['Golden hour. I was made for this light.', 'smug'], ['Look at that sky, piggy. Nearly as pretty as me.', 'happy'], ['Everything\'s gone pink. Including me. It\'s the cold. Shut up.', 'eyeroll']],
  dusk: [['The lights are coming on. So am I, a bit.', 'wink'], ['Look, the village lit up for us. ...For me. You can stand near me.', 'smug'], ['Pink sky, warm windows. If you were ever going to kiss me, piggy, the lighting\'s free.', 'happy']],
  snow: [['It\'s coming down hard. ...I like it when it does that.', 'wink'], ['Snowing! Tongue out, piggy. For the flakes. What did you think?', 'smug'], ['I can\'t see a thing. Hold on to me. For safety, obviously.', 'happy'], ['Fresh powder tonight. Soft, deep, and nobody\'s been in it yet.', 'smug'], ['There\'s snow down my back. No, you may not get it out.', 'eyeroll']],
  night: [['Night riding! I do my best work in the dark.', 'wink'], ['Just you, me and the moon, piggy. The moon can watch.', 'smug'], ['Look up. Stars. ...Okay, that\'s enough, look at me again.', 'happy'], ['Everyone sensible is in bed by now. Lucky for you, I\'m not sensible.', 'wink']],
  day: [['Blue sky! I might have to take something off. My gloves, piggy. Breathe.', 'smug'], ['Not a cloud. Everyone can see everything. Good.', 'wink'], ['Sun\'s out! Now you\'ve no excuse for hitting trees.', 'happy']],
};
/** Sat down on a log by the village fire (resort/Fireside.js), and after a while there. */
export const FIRESIDE = {
  sit: [['Budge up. That log\'s not big enough for you, me and my ego.', 'smug'], ['Ooh. Hot. No, the *fire*. ...Fine, also me.', 'wink'], ['My hands are freezing. Yours are full of my bags. Shame.', 'smug'], ['Nice wood. Don\'t look at me like that, I\'m *sitting* on it.', 'wink']],
  warm: [['Mmm. Toasty. Another minute. Or ten.', 'content'], ['Okay, I can feel my fingers again. They\'ve got ideas.', 'wink'], ['I could stay here all night. You\'d have to keep it up, though. The fire.', 'smug']],
};
/** After he has had the sun in his hand (hud/LilyTime.js). */
export const SUNHAND = {
  day: [['You moved the sun for me? Most people start with flowers.', 'smug'], ['I built that out of a clock, a magnet and spite. You\'re welcome.', 'wink'], ['Somewhere an astronomer just fell off a chair.', 'happy']],
  night: [['Straight to bedtime. Subtle, piggy.', 'wink'], ['You turned the sun off. You could have just asked me to come closer.', 'smug'], ['Lights out already? You haven\'t even bought me dinner.', 'eyeroll']],
  snow: [['You ordered eight inches? Big talk. We\'ll see what turns up.', 'smug'], ['Snow at the push of a button. If only you found all my buttons that fast.', 'wink']],
  fog: [['Fog. So nobody can see what we\'re up to. I like how you think.', 'wink'], ['I can\'t see my own hands. ...Those aren\'t my hands, piggy.', 'smug']],
  race: [['Slow down! It\'s not a race. It\'s much nicer when you take your time.', 'smug'], ['That\'s three birthdays gone. You owe me presents.', 'eyeroll']],
  back: [['Fine, nature can go on top for a bit.', 'wink'], ['Letting go of the controls? Brave. I never manage it.', 'smug']],
  nice: [['Twenty past four. How mature.', 'eyeroll'], ['4:20. I didn\'t build that in. It just... happened.', 'smug']],
};
const NOTICES = 0.9;          // s face to face before she says something
const OPENERS = new Map([[IDLE, 1], [STARE, 2]]); // how many lines at the head of a list always come first, in order
const LONELY = 15;            // s without a key or the mouse before she says something
const between = (a, b) => a + Math.random() * (b - a);

/** Picks the moments and the lines. Knows nothing about the page: see ChatterBox for the words on the screen. */
export class Chatter {
  /** `call` puts the player's name into a line. */
  constructor(call = (text) => text) {
    this.call = call;
    this.bags = new Map();
    this.idle = 0;            // s since the player last did anything
    this.nag = LONELY;        // she speaks when `idle` gets here
    this.next = between(40, 80); // s until she speaks up for no reason
    this.line = null;
    this.gaze = 0;            // s the player has been looking her in the face
    this.away = 0;            // s since they stopped
    this.rest = 0;            // s she lets pass before the next line about it
    this.caught = 0;          // lines she has said about this stare
  }

  /** The player did something. */
  poke() { this.idle = 0; this.nag = LONELY; }

  /** A line at random; none comes round again until all have been said. */
  pick(lines) {
    lines = ruder(lines);
    let bag = this.bags.get(lines);
    if (!bag?.length) {
      const last = bag?.last;
      bag = lines.map((l) => [Math.random(), l]).sort((a, b) => a[0] - b[0]).map((l) => l[1]);
      if (!last && OPENERS.has(lines)) for (const l of lines.slice(0, OPENERS.get(lines)).reverse()) bag.push(bag.splice(bag.indexOf(l), 1)[0]);
      else if (bag.at(-1) === last) bag.reverse();
      this.bags.set(lines, bag);
    }
    const line = bag.pop();
    bag.last = line;
    return line;
  }

  say(text, face = null, who = null) { text = this.call(text, who); this.line = { text, face, who, shown: 0, left: 2.4 + text.length * 0.045 }; this.next = between(45, 95); }
  hush() { this.line = null; }

  /** `eyes`: the player is looking her in the face. `still`: she is just standing there. */
  watch(dt, eyes, still) {
    if (!this.line) this.rest -= dt;
    if (eyes) {
      this.gaze += dt; this.away = 0;
      this.nag = Math.max(this.nag, this.idle + 6); this.next = Math.max(this.next, 6); // no nagging through it
      if (this.gaze > NOTICES && this.rest <= 0 && !this.line?.face) { this.say(...this.pick(STARE)); this.rest = between(4, 7); this.caught++; }
    } else if (this.gaze && ((this.away += dt) > 0.6 || !still)) {
      if (still && this.caught > 1) { this.say(...this.pick(AWAY)); this.rest = between(4, 7); } // whatever she was saying
      this.gaze = this.caught = 0;
    }
  }
  /** The face she pulls about it, if any. */
  get face() { return this.line ? faceFor(this.line.face, this.line.text) : this.gaze > NOTICES ? 'smug' : null; }

  update(dt) {
    this.idle += dt; this.next -= dt;
    const l = this.line;
    if (l) {
      l.shown = Math.min(l.text.length, l.shown + dt * 42);
      if (l.shown >= l.text.length && !this.hold && (l.left -= dt) < 0) // `hold`: he has not answered yet
        this.line = null;
    } else if (this.idle > this.nag) { this.nag = this.idle + between(16, 28); this.say(this.pick(IDLE)); }
    else if (this.next < 0) this.say(this.pick(ANYTIME));
  }

  get talking() { return !!this.line && this.line.shown < this.line.text.length; }
}

/** Her words at the top of the screen. */
export class ChatterBox {
  constructor() {
    this.root = document.createElement('p'); this.root.id = 'chatter';
    const name = this.name = document.createElement('b'); name.textContent = 'Lily';
    this.said = document.createElement('span'); this.unsaid = document.createElement('span'); this.unsaid.className = 'unsaid'; // keeps the box its final size
    this.root.append(name, this.said, this.unsaid);
    document.body.append(this.root);
  }
  show(line) {
    this.root.classList.toggle('on', !!line);
    if (!line) return;                       // the words stay while it fades out
    if (this.name.textContent !== (line.who ?? 'Lily')) this.name.textContent = line.who ?? 'Lily';
    const n = Math.floor(line.shown), said = line.text.slice(0, n);
    if (this.said.textContent !== said || this.unsaid.textContent !== line.text.slice(n)) { this.said.textContent = said; this.unsaid.textContent = line.text.slice(n); }
  }
}
