/**
 * The side missions out in the village, word for word from docs/STORY.md. They are picked from the same list in the lab as missions.js.
 * `from`: where they begin (Resort.enter). `carry`: what he has in his hands. `posts`: who waits where. `play(kind)`: the steps of a meeting, for Telling.js:
 * `say` with `who` is over that villager's head, without it is Lily; `do` is something for the hands (resort/Carry.js) or for the one they are with.
 */
export const NAMES = { post: 'Postwoman', grandma: 'Grandma', porter: 'Porter', baker: 'Baker', woodsman: 'Woodsman', racer: 'Racer', barista: 'Barista', tech: 'Lift tech', teal: 'Flirt' };
export const SPEECH = ['Hello.', 'I\'m Lily\'s piggy.', 'I\'m not very good,', 'but I\'m grateful.'];
const says = (who, text) => ({ say: [text], who }), speech = (then) => { const g = { kind: 'beat', beats: SPEECH.length, gap: 1, head: 'Say what she wrote', text: 'Say it' }; g.then = { done: then, poor: [{ do: 'glare', rest: 0.6 }, { say: ['Louder. They should hear how *grateful* you are.', 'eyeroll'] }, { game: g }] }; return [{ do: 'read', rest: 0.6 }, { game: g }]; };
const ITEMS = [['A fluffy cuff', 'cuff'], ['A riding crop', 'crop'], ['Tiny leather shorts', 'shorts']];

/** What each of them says about the one thing they have a word for. Anything else they shake their heads at, and he holds up the next. */
const DENY = { porter: ['cuff', 'Not mine. Mine are *leather*.'], racer: ['crop', 'That\'s not mine. Mine\'s *longer*.'], barista: ['shorts', 'Wrong size. ...I mean, *no*.'], tech: [null, 'I fix lifts. I don\'t ask questions.'] };
const denies = (who, left = ITEMS) => [{ ask: left.map(([text, item]) => ({ text, act: true, then: [{ do: item, rest: 0.8 }, ...(!DENY[who][0] || DENY[who][0] === item ? [{ do: 'deny', rest: 0.5 }, says(who, DENY[who][1]), { do: 'flee' }] : [{ do: 'deny', rest: 1.6 }, ...denies(who, left.filter((o) => o[1] !== item))])] })) }];

/** What the flirt is for. */
export const ORDERS = { teach: { pick: 'Teach him to jump', text: 'Jump. He copies you', need: 3 }, skis: { pick: 'Make him carry everyone\'s skis', text: 'Load everyone\'s skis onto him', who: ['pink', 'dad', 'orange'] }, bark: { pick: 'Make him bark' } };
const barks = () => { const g = { kind: 'beat', beats: 8, gap: 0.62, head: 'Make him bark', text: 'Bark' }; g.then = { done: [{ laugh: true, rest: 1.5 }], poor: [{ do: 'glare', rest: 1.2 }, { game: g }] }; return [{ game: g }]; };
/** He begs, she picks, he says what he always says. `left`: which orders he has not had yet. */
export const begging = (left = Object.keys(ORDERS)) => [{ do: 'beg', rest: 1.5 }, { ask: left.map((id) => ({ text: ORDERS[id].pick, act: true, then: [{ do: id, rest: 0.3 }, says('teal', 'Yes, mommy.'), ...(id === 'bark' ? barks() : [])] })) }];

/** Outside the door, in the room, and behind the wardrobe. */
export const ROOM12 = {
  door: [{ ask: [{ id: 'knock', text: 'Knock', act: true, then: [{ do: 'knock', rest: 1.9 }, { do: 'enter' }] }, { id: 'listen', text: 'Listen', act: true, then: [{ do: 'listen', rest: 5.2 }] }, { id: 'barge', text: 'Barge in', act: true, then: [{ do: 'barge', rest: 0.5 }, { do: 'enter' }] }] }],
  get knocked() { return [{ do: 'proud', rest: 1.5 }, ...this.wardrobe]; },
  get barged() { return [{ do: 'yikes', rest: 1.6 }, { do: 'proud', rest: 1.4 }, ...this.wardrobe]; },
  wardrobe: [{ laugh: true, rest: 1.4 }, { do: 'back', rest: 0.6 }, { do: 'hit', rest: 0.6 }, { do: 'hit', rest: 0.6 }, { do: 'hit', rest: 0.8 }, { do: 'fit', rest: 1.8 }, { do: 'scratch', rest: 2.2 }, { do: 'notme', rest: 1.8 }, { do: 'ready' }],
  behind: [{ game: { kind: 'tap', need: 14, slips: 1.2, head: 'Push the wardrobe away', text: 'Push', then: { done: [{ rest: 1 }, { do: 'claw', rest: 1.1 }, { do: 'claw', rest: 1.0 }, { do: 'claw', rest: 1.5 }, { do: 'run', rest: 2.8 }] } } }],
};

/** Loser's Bet: before it, and what the loser says. */
export const BET = {
  start: [{ do: 'nod', rest: 1.1 }, { say: ['Winner gets to be me. Loser gets to be *you*, piggy.', 'smug'] }, { laugh: true, rest: 0.9 }],
  won: [{ do: 'glum', rest: 0.8 }, says('racer', 'Yes, mommy.'), { say: ['Again. Slower. I want to *enjoy* it.', 'smug'] }, { laugh: true, rest: 1.8 }],
  lost: [{ say: ['I\'d rather *die*. ...Yes, mommy.', 'eyeroll'] }, { do: 'chuckle', rest: 1.8 }],
};

/** The Auction. Who is there, what they bid (`by`: which of them), and what he can do about it, which never helps. */
export const BIDDERS = ['porter', 'pink', 'baker', 'orange', 'teal'], BIDS = [{ coins: 10, by: 1 }, { coins: 6, by: 3 }, { coins: 3, by: 0 }, { coins: 1, by: 2 }];
export const MANNERS = { stand: 'Stand up straight', smile: 'Smile', turn: 'Turn around once' };
export const bidding = (left = Object.keys(MANNERS), n = 0) => [...(n ? [] : [{ do: 'hers', rest: 0.6 }, { say: ['One piggy. Lightly used. Mostly by *me*.', 'smug'] }]), { do: `bid${n}`, rest: 1.9 }, ...(left.length
  ? [{ ask: left.map((id) => ({ text: MANNERS[id], act: true, then: [{ do: id, rest: id === 'turn' ? 2.3 : 1.4 }, ...(id === 'smile' ? [{ do: 'hers', rest: 0.5 }, { say: ['Stop that. You\'re costing me money.', 'eyeroll'] }] : []), { do: 'lower', laugh: n === 1, rest: 1.5 }, ...bidding(left.filter((o) => o !== id), n + 1)] })) }]
  : [{ do: 'lower', rest: 1.6 }, { do: 'nobody', rest: 2.4 }, { do: 'himself', rest: 3.2 }, { do: 'refuse', rest: 0.4 }, { say: ['I\'m selling one, not *collecting* them.', 'eyeroll'] }, { rest: 0.8 }, { do: 'coins', rest: 2.6 }, { do: 'hers', rest: 0.7 }, { say: ['Overpaid. Get in the lab.', 'smug'] }])];

export const ERRANDS = [
  {
    id: 'special', name: 'Special Delivery', village: true, from: 3, needs: 'mword', start: 'post', posts: { post: 'entrance', grandma: 'BAKERY' },
    steps: [{ text: 'Fetch Grandma\'s parcel', again: 'Fetch another parcel', who: ['post'], offer: 'Take the parcel' }, { text: 'Take it to Grandma without crashing', who: ['grandma'], offer: 'Give it to her', parcel: true }],
    meet: {
      post: [{ do: 'take', rest: 1.3 }],
      grandma: [{ do: 'give', rest: 0.9 }, says('grandma', 'It\'s for my back, dear.'), { do: 'gone', laugh: true, rest: 1.4 }],
    },
    peek: [{ do: 'open', rest: 1.9 }, { say: ['...That is *not* for her back.', 'whoa'] }, { do: 'shut', rest: 0.6 }],
  },
  {
    id: 'lost', name: 'Lost Property', village: true, from: 3, needs: 'mword', start: 'lab', posts: { porter: 'HOTEL', barista: 'CAFÉ', tech: 'SKI & BOARD SHOP', racer: 'finish', grandma: 'fire' },
    steps: [{ text: 'Find out who lost these', who: ['porter', 'barista', 'tech', 'racer'], offer: 'Ask whose it is' }, { text: 'Ask Grandma', who: ['grandma'], offer: 'Ask whose they are' }],
    meet: {
      ...Object.fromEntries(Object.keys(DENY).map((who) => [who, denies(who)])),
      grandma: [{ do: 'all', rest: 1 }, says('grandma', 'Oh, lovely, there they are.'), { do: 'give', rest: 1 }, { do: 'gone', laugh: true, rest: 1.4 }],
    },
  },
  {
    id: 'introduce', name: 'Introduce Yourself', village: true, from: 3, needs: 'mword', start: 'lab', posts: { porter: 'HOTEL', baker: 'BAKERY', woodsman: 'fire', grandma: 'CAFÉ' },
    steps: [{ text: 'Introduce yourself', who: ['porter', 'baker', 'woodsman'], offer: 'Introduce yourself' }, { text: 'Introduce yourself to Grandma', who: ['grandma'], offer: 'Introduce yourself' }],
    meet: {
      porter: speech([{ do: 'nod', rest: 1.5 }]),
      baker: speech([{ do: 'chuckle', rest: 1.3 }, says('baker', 'Does he do weddings?')]),
      woodsman: speech([{ do: 'deny', rest: 1.7 }]),
      grandma: speech([{ do: 'nod', rest: 0.5 }, says('grandma', 'Lovely posture, dear. Harold used to slouch.'), { say: ['Good boy. I might get you *business cards*.', 'wink'] }, { laugh: true, rest: 1.5 }]),
    },
  },
  { // resort/errands-yes.js
    id: 'yes', name: 'Yes, Mommy', village: true, from: 3, needs: 'mword', start: 'lab', posts: { teal: 'racks', pink: 'tree', dad: 'fire', orange: 'square' },
    steps: [{ text: 'See what the flirt wants', who: ['teal'], offer: 'Talk to the flirt' }], meet: { teal: begging() },
  },
  { // resort/errands-room.js
    id: 'room12', name: 'Room 12', village: true, from: 3, needs: 'mword', start: 'lab', posts: { porter: 'HOTEL' },
    steps: [{ text: 'Go up to room 12 in the hotel', who: ['porter'], offer: 'Room 12' }], meet: { porter: [...ROOM12.door, ...ROOM12.knocked, ...ROOM12.barged, ...ROOM12.behind] },
  },
  { // resort/errands-bet.js
    id: 'bet', name: 'Loser\'s Bet', village: true, from: 3, needs: 'mword', start: 'lab', posts: { racer: 'finish' },
    steps: [{ text: 'Race the racer', who: ['racer'], offer: 'Race the racer' }], meet: { racer: [...BET.start, ...BET.won, ...BET.lost] },
  },
  { // resort/errands-auction.js
    id: 'auction', name: 'The Auction', village: true, from: 3, needs: 'mword', start: 'lab', posts: Object.fromEntries(BIDDERS.map((id) => [id, 'square'])),
    steps: [{ text: 'Take him to the square', who: ['teal'], offer: 'Start the auction' }], meet: { teal: bidding() },
  },
];

const RUMBLE = 0.12, CALM = 1.1;                       // how much it always buzzes, and how fast it settles again
/** Grandma's parcel: every knock is one it will not take many more of, and makes it buzz louder. */
export class Parcel {
  constructor() { this.whole = 1; this.buzz = RUMBLE; this.was = null; }
  /** `hard` 0..1 and up. */
  knock(hard) { if (hard <= 0) return; this.buzz = Math.min(1, this.buzz + 0.25 + hard); this.whole = Math.max(0, this.whole - Math.min(0.5, hard)); }
  /** `v`: how she is moving, { x, y, z } in m/s, or null on foot. On the board a sudden stop or a hard landing knocks it. */
  update(dt, v = null) {
    const now = v && { h: Math.hypot(v.x, v.z), y: v.y }, w = this.was; this.was = now;
    if (now && w) { const free = 1.6 + 16 * dt, stop = w.h - now.h - free, down = (w.y < -1 ? Math.min(-w.y, now.y - w.y) : 0) - 3; this.knock(Math.max(stop, down) * 0.07); this.buzz = Math.max(this.buzz, RUMBLE + Math.min(0.55, Math.max(0, Math.abs(now.y - w.y) - 0.06) * 0.9)); }
    this.buzz += (RUMBLE - this.buzz) * (1 - Math.exp(-CALM * dt));
  }
  get broken() { return this.whole <= 0; }
}
