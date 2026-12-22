/** What Lily says at the top of the screen while you play. Bossy and a bit annoyed, but she likes you. No story in here. */
export const IDLE = [
  'Chop chop, piggy!',
  'Hello? Did you fall asleep?',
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
  'Yes! Good job! ...I said what I said.',
  'Trot trot, piggy, we haven\'t got all day.',
  'My hair is freezing and it still looks perfect.',
  'Not bad. I\'d have done it better, but not bad.',
  'You\'re lucky I like you.',
  'Less thinking, more snow!',
  'Oh, this is actually fun. Don\'t tell anyone.',
  'Chop chop! That\'s my nice voice.',
  'Stick with me, piggy, and you\'ll go far.',
];
const LONELY = 15;            // s without a key or the mouse before she says something
const between = (a, b) => a + Math.random() * (b - a);

/** Picks the moments and the lines. Knows nothing about the page: see ChatterBox for the words on the screen. */
export class Chatter {
  constructor() {
    this.bags = new Map();
    this.idle = 0;            // s since the player last did anything
    this.nag = LONELY;        // she speaks when `idle` gets here
    this.next = between(40, 80); // s until she speaks up for no reason
    this.line = null;
  }

  /** The player did something. */
  poke() { this.idle = 0; this.nag = LONELY; }

  /** A line at random; none comes round again until all have been said. */
  pick(lines) {
    let bag = this.bags.get(lines);
    if (!bag?.length) {
      const last = bag?.last;
      bag = lines.map((l) => [Math.random(), l]).sort((a, b) => a[0] - b[0]).map((l) => l[1]);
      if (!last && lines === IDLE) bag.push(bag.splice(bag.indexOf(IDLE[0]), 1)[0]); // the first nag is always this one
      else if (bag.at(-1) === last) bag.reverse();
      this.bags.set(lines, bag);
    }
    const line = bag.pop();
    bag.last = line;
    return line;
  }

  say(text) { this.line = { text, shown: 0, left: 2.4 + text.length * 0.045 }; this.next = between(45, 95); }
  hush() { this.line = null; }

  update(dt) {
    this.idle += dt; this.next -= dt;
    const l = this.line;
    if (l) {
      l.shown = Math.min(l.text.length, l.shown + dt * 42);
      if (l.shown >= l.text.length && (l.left -= dt) < 0) this.line = null;
    } else if (this.idle > this.nag) { this.nag = this.idle + between(16, 28); this.say(this.pick(IDLE)); }
    else if (this.next < 0) this.say(this.pick(ANYTIME));
  }

  get talking() { return !!this.line && this.line.shown < this.line.text.length; }
}

/** Her words at the top of the screen. */
export class ChatterBox {
  constructor() {
    this.root = document.createElement('p'); this.root.id = 'chatter';
    const name = document.createElement('b'); name.textContent = 'Lily';
    this.said = document.createElement('span'); this.unsaid = document.createElement('span'); this.unsaid.className = 'unsaid'; // keeps the box its final size
    this.root.append(name, this.said, this.unsaid);
    document.body.append(this.root);
  }
  show(line) {
    this.root.classList.toggle('on', !!line);
    if (!line) return;                       // the words stay while it fades out
    const n = Math.floor(line.shown), said = line.text.slice(0, n);
    if (this.said.textContent !== said || this.unsaid.textContent !== line.text.slice(n)) { this.said.textContent = said; this.unsaid.textContent = line.text.slice(n); }
  }
}
