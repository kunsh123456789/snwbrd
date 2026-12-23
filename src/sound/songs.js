/** What is in the jukebox: each a file beside the game, fetched only when it is played. `hers`: what Lily says when it comes on. `level` evens out how loud they are; a long one is in `parts`, cut where it is quiet. Where they are from: files/CREDITS.md */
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
  { id: 'nana', name: 'Nanaiendo', by: 'your record', level: 1.30, parts: [{ url: new URL('../../assets/audio/jukebox/nanaiendo-1.mp3', import.meta.url).href, long: 1729.2 }, { url: new URL('../../assets/audio/jukebox/nanaiendo-2.mp3', import.meta.url).href, long: 1529.4 }, { url: new URL('../../assets/audio/jukebox/nanaiendo-3.mp3', import.meta.url).href, long: 1850.6 }], hers: ['An hour and a half? Get comfortable. I\'m not moving, and nor are you.', 'content', 'Talk'] },
  { id: 'c417', name: 'c417 Christmas', by: 'your record', level: 0.90, parts: [{ url: new URL('../../assets/audio/jukebox/c417-1.mp3', import.meta.url).href, long: 1779.0 }, { url: new URL('../../assets/audio/jukebox/c417-2.mp3', import.meta.url).href, long: 1985.4 }], hers: ['An hour of this, a fire and you. I\'ve had worse Decembers.', 'happy', 'Talk'] },
  { id: 'mountain', name: 'The mountain', by: 'what plays outside', url: new URL('../../assets/audio/music.mp3', import.meta.url).href, hers: ['You get this one all day out there. Fine. It\'s a good one.', 'happy', 'Talk'] },
  { id: 'winter', name: 'Sleigh it again', by: 'the village band', url: new URL('../../assets/audio/jukebox/winter.mp3', import.meta.url).href, hers: ['Sleigh bells! I know what I want in my stocking. It has legs.', 'wink', 'Flip'] },
];

/** How loud the record and the fire are, and how much of the top is heard, for where you are. Knows nothing about the page. */
/** Where it is heard from. `lab`: living, lab (any other part of it) or null, outside. `worn`: it goes along in the headphones. */
export function where({ lab, worn, paused, film }) { return film || (!lab && !worn) ? 'none' : paused ? 'paused' : lab === 'living' ? 'living' : worn ? 'headphones' : 'lab'; }
export function hear(place) {
  return { living: { gain: 1, tone: 18000 }, lab: { gain: 0.6, tone: 1500 }, headphones: { gain: 0.9, tone: 18000 }, paused: { gain: 0.5, tone: 800 }, none: { gain: 0, tone: 800 } }[place];
}
/** How loud the lab's fire is: all over it, music or not and headphones or not; the most beside it, the least while the game is paused. */
export function crackle({ lab, paused, film }) { return film || !lab ? 0 : paused ? 0.1 : lab === 'living' ? 0.34 : 0.2; }
