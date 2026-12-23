/** What is in the jukebox: each a file beside the game, fetched only when it is played. `hers`: what Lily says when it comes on, once; or a list of such lines, a new one each time it comes on, until she has said them all. `level` evens out how loud they are; a long one is in `parts`, cut where it is quiet. Where they are from: files/CREDITS.md */
export const SONGS = [
  { id: 'canye', name: 'Can ye', by: 'your record', level: 0.98, url: new URL('../../assets/audio/jukebox/can-ye.mp3', import.meta.url).href, hers: ['Can *ye*? Piggy, I can. All night. It\'s fifteen minutes long.', 'wink', 'Flip'] },
  { id: 'release', name: 'Release My Friend', by: 'your record', level: 0.79, url: new URL('../../assets/audio/jukebox/release-my-friend.mp3', import.meta.url).href, hers: ['I let him out of the basement for lunch. Isn\'t that enough?', 'smug', 'Talk'] },
  { id: 'tree', name: 'Below a Tree', by: 'your record', level: 0.51, url: new URL('../../assets/audio/jukebox/below-a-tree.mp3', import.meta.url).href, hers: ['Below a tree. Best place to be unwrapped.', 'wink', 'Flip'] },
  { id: 'home', name: 'Bring me home 4 Christmas', by: 'your record', level: 0.54, url: new URL('../../assets/audio/jukebox/bring-me-home.mp3', import.meta.url).href, hers: ['Bring me home for Christmas? I\'m house-trained. Mostly.', 'smug', 'Talk'] },
  { id: 'coldman', name: 'Coldman', by: 'your record', level: 0.54, url: new URL('../../assets/audio/jukebox/coldman.mp3', import.meta.url).href, hers: ['Coldman. I could fix him. I\'ve got a fire and two hands.', 'wink', 'Think'] },
  { id: 'merry', name: 'I wish you a merry Christmas', by: 'your record', level: 0.55, url: new URL('../../assets/audio/jukebox/merry-christmas.mp3', import.meta.url).href, hers: ['You wish me a merry Christmas? Then stay for it.', 'happy', 'Talk'] },
  { id: 'wonderful', name: 'One of the most wonderful times of the year', by: 'your record', level: 0.78, url: new URL('../../assets/audio/jukebox/wonderful-times.mp3', import.meta.url).href, hers: ['*One of*. The other one was you, on that sofa, last Tuesday.', 'wink', 'Talk'] },
  { id: 'speak', name: 'Santa speak to me', by: 'your record', level: 0.51, url: new URL('../../assets/audio/jukebox/santa-speak.mp3', import.meta.url).href, hers: ['Santa won\'t speak to me. Not since the list incident.', 'smug', 'Talk'] },
  { id: 'hear', name: 'Santa, you should hear me', by: 'your record', level: 0.37, url: new URL('../../assets/audio/jukebox/santa-hear.mp3', import.meta.url).href, hers: ['He *should* hear me. The neighbours have.', 'smug', 'Flip'] },
  { id: 'second', name: 'Second to Last Christmas', by: 'your record', level: 0.67, url: new URL('../../assets/audio/jukebox/second-to-last-christmas.mp3', import.meta.url).href, hers: [
    ['Second to last? So there\'s one more after it. Clear your diary.', 'wink', 'Talk'],
    ['I counted. The last one was good. The one before it, I had you to unwrap.', 'wink', 'Flip'],
    ['Imagine coming *second to last*. I always let you go first.', 'smug', 'Talk'],
    ['It isn\'t about losing somebody. It\'s about bad counting. I respect that.', 'content', 'Think']
  ] },
  { id: 'breath', name: 'Every Breath I Take', by: 'your record', level: 0.86, url: new URL('../../assets/audio/jukebox/every-breath.mp3', import.meta.url).href, hers: [
    ['Every breath *I* take. Finally, one about me.', 'smug', 'Point'],
    ['You breathe in when I walk past. I\'ve got it on a graph.', 'wink', 'Think'],
    ['It\'s only creepy if somebody else is counting. I count my own.', 'smug', 'Think'],
    ['Cold air, short breaths. Must be the altitude. Must be.', 'wink', 'Talk']
  ] },
  { id: 'aluminum', name: 'Aluminum Man', by: 'your record', level: 0.89, url: new URL('../../assets/audio/jukebox/aluminum-man.mp3', import.meta.url).href, hers: [
    ['Aluminum Man. Light, shiny, and dents if I sit on him.', 'wink', 'Talk'],
    ['Two point seven grams per cubic centimetre. I\'ve had heavier men on this bench.', 'smug', 'Flip'],
    ['Couldn\'t afford iron. I like him already. He\'s got our budget.', 'happy', 'Talk'],
    ['He won\'t rust when he gets wet. That\'s the first thing I ask.', 'wink', 'Flip']
  ] },
  { id: 'stay', name: 'Should I stay or keep staying', by: 'your record', level: 1.03, url: new URL('../../assets/audio/jukebox/should-i-stay.mp3', import.meta.url).href, hers: [
    ['Stay, or keep staying. I wrote the question. There\'s no third box.', 'smug', 'Point'],
    ['The door\'s not even locked. I just like that you never check.', 'smug', 'Think'],
    ['Both answers end with you on that sofa. I ran it twice.', 'smug', 'Talk'],
    ['Keep staying. ...That was the song. I was only reading it out.', 'content', 'Think']
  ] },
  { id: 'weed', name: 'Pass the weed', by: 'your record', level: 1.49, url: new URL('../../assets/audio/jukebox/pass-the-weed.mp3', import.meta.url).href, hers: [
    ['Pass it? It\'s a *fern*, piggy. It\'s holding the shelf together.', 'eyeroll', 'Talk'],
    ['This one makes the crisps vanish. I\'ve got no other theory.', 'smug', 'Think'],
    ['Everything\'s slower. Either it\'s the song or time\'s broken again.', 'content', 'Think'],
    ['Not near the burner. Not after the last assistant\'s eyebrows.', 'grimace', 'Worry']
  ] },
  { id: 'baby', name: 'Baby please come home', by: 'your record', level: 0.52, url: new URL('../../assets/audio/jukebox/baby-come-home.mp3', import.meta.url).href, hers: [
    ['You come home every night. With snow in your boots, but you come.', 'happy', 'Talk'],
    ['He says please. *You* never say please. We\'ll work on it.', 'smug', 'Flip'],
    ['If you\'re not back by dark I put this on and open a window.', 'content', 'Think'],
    ['Come home, wipe your feet, take the rest off by the fire.', 'wink', 'Flip']
  ] },
  { id: 'white', name: 'Back in White', by: 'your record', level: 0.51, url: new URL('../../assets/audio/jukebox/back-in-white.mp3', import.meta.url).href, hers: [
    ['Back in white. That\'s you after every single jump. Face first.', 'smug', 'Point'],
    ['I look good in white. The lab coat hides nothing I want hidden.', 'wink', 'Flip'],
    ['Turn it up! I want an avalanche to complain about us.', 'joy', 'Flip'],
    ['White\'s a brave colour round here. Ask the sofa.', 'smug', 'Talk']
  ] },
  { id: 'call', name: 'Call Me (Lily)', by: 'your record', level: 0.56, url: new URL('../../assets/audio/jukebox/call-me-lily.mp3', import.meta.url).href, hers: [
    ['It\'s got my name in brackets. That\'s where I keep the good parts.', 'wink', 'Flip'],
    ['Call me. Shout, really. The phone\'s been a lamp since March.', 'happy', 'Talk'],
    ['You could call me anything. I\'d still know which one of us is in charge.', 'smug', 'Flip'],
    ['I\'d pick up on the first ring and pretend it was the fifth.', 'content', 'Think']
  ] },
  { id: 'comeon', name: 'Come On Lily', by: 'your record', level: 0.65, url: new URL('../../assets/audio/jukebox/come-on-lily.mp3', import.meta.url).href, hers: [
    ['Come on, Lily? Ask nicely and give me a minute.', 'wink', 'Flip'],
    ['A whole song begging me. This is the best present you\'ve brought in.', 'joy', 'Flip'],
    ['I\'m *coming*. I was getting my boots on. What did you think?', 'smug', 'Flip'],
    ['Everybody\'s in such a hurry with me. Slow down. Do it properly.', 'wink', 'Talk']
  ] },
  { id: 'nana', name: 'Nanaiendo', by: 'your record', level: 1.30, parts: [{ url: new URL('../../assets/audio/jukebox/nanaiendo-1.mp3', import.meta.url).href, long: 1729.2 }, { url: new URL('../../assets/audio/jukebox/nanaiendo-2.mp3', import.meta.url).href, long: 1529.4 }, { url: new URL('../../assets/audio/jukebox/nanaiendo-3.mp3', import.meta.url).href, long: 1850.6 }], hers: ['An hour and a half? Get comfortable. I\'m not moving, and nor are you.', 'content', 'Talk'] },
  { id: 'c417', name: 'c417 Christmas', by: 'your record', level: 0.90, parts: [{ url: new URL('../../assets/audio/jukebox/c417-1.mp3', import.meta.url).href, long: 1779.0 }, { url: new URL('../../assets/audio/jukebox/c417-2.mp3', import.meta.url).href, long: 1985.4 }], hers: ['An hour of this, a fire and you. I\'ve had worse Decembers.', 'happy', 'Talk'] },
  { id: 'mountain', name: 'The mountain', by: 'what plays outside', url: new URL('../../assets/audio/music.mp3', import.meta.url).href, hers: ['You get this one all day out there. Fine. It\'s a good one.', 'happy', 'Talk'] },
  { id: 'winter', name: 'Sleigh it again', by: 'the village band', url: new URL('../../assets/audio/jukebox/winter.mp3', import.meta.url).href, hers: ['Sleigh bells! I know what I want in my stocking. It has legs.', 'wink', 'Flip'] },
];

/** What she has to say about a song, a list of lines. */
export const about = (song) => !song.hers ? null : Array.isArray(song.hers[0]) ? song.hers : [song.hers];

/** How loud the record and the fire are, and how much of the top is heard, for where you are. Knows nothing about the page. */
/** Where it is heard from. `lab`: living, lab (any other part of it) or null, outside. `worn`: it goes along in the headphones. */
export function where({ lab, worn, paused, film }) { return film || (!lab && !worn) ? 'none' : paused ? 'paused' : lab === 'living' ? 'living' : worn ? 'headphones' : 'lab'; }
export function hear(place) {
  return { living: { gain: 1, tone: 18000 }, lab: { gain: 0.6, tone: 1500 }, headphones: { gain: 0.9, tone: 18000 }, paused: { gain: 0.5, tone: 800 }, none: { gain: 0, tone: 800 } }[place];
}
/** How loud the lab's fire is: all over it, music or not and headphones or not; the most beside it, the least while the game is paused. */
export function crackle({ lab, paused, film }) { return film || !lab ? 0 : paused ? 0.1 : lab === 'living' ? 0.34 : 0.2; }
