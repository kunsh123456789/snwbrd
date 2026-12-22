/** What is in the jukebox: each a file beside the game, fetched only when it is played. `hers`: what Lily says when it comes on. Where they are from: files/CREDITS.md */
export const SONGS = [
  { id: 'snwbrd2', name: 'snwbrd 2', by: 'your own record', url: new URL('../../assets/audio/jukebox/snwbrd2.mp3', import.meta.url).href, hers: ['This one\'s *yours*? ...Okay, piggy. That did something to me.', 'wink', 'Flip'] },
  { id: 'mountain', name: 'The mountain', by: 'what plays outside', url: new URL('../../assets/audio/music.mp3', import.meta.url).href, hers: ['You get this one all day out there. Fine. It\'s a good one.', 'happy', 'Talk'] },
  { id: 'winter', name: 'Sleigh it again', by: 'the village band', url: new URL('../../assets/audio/jukebox/winter.mp3', import.meta.url).href, hers: ['Sleigh bells! I know what I want in my stocking. It has legs.', 'wink', 'Flip'] },
  { id: 'campfire', name: 'Campfire Blues', by: 'BaDoink', url: new URL('../../assets/audio/jukebox/campfire.mp3', import.meta.url).href, hers: ['One guitar and one fire. Someone\'s getting *cuddled* tonight.', 'smug', 'Talk'] },
  { id: 'jazz', name: 'Acoustic Jazz', by: 'BaDoink', url: new URL('../../assets/audio/jukebox/jazz.mp3', import.meta.url).href, hers: ['Jazz. It\'s all in the fingers.', 'wink', 'Think'] },
  { id: 'lofi', name: 'Lofi Beat Song Thing', by: 'Seth Makes Sounds', url: new URL('../../assets/audio/jukebox/lofi.mp3', import.meta.url).href, hers: ['Beats to blow up a lab to.', 'smug', 'Talk'] },
  { id: 'dusty', name: 'Dusty Lofi Song Thingy', by: 'Seth Makes Sounds', url: new URL('../../assets/audio/jukebox/dusty.mp3', import.meta.url).href, hers: ['Slow and dusty. Come here and stop talking.', 'content', 'Talk'] },
  { id: 'chill', name: 'FiLo Chillare', by: 'Angelo Rizzo', url: new URL('../../assets/audio/jukebox/chill.mp3', import.meta.url).href, hers: ['If I fall asleep on you, don\'t move. For hours.', 'happy', 'Talk'] },
  { id: 'neon', name: 'Soundtrack 7', by: 'CarnotaurusTeam', url: new URL('../../assets/audio/jukebox/neon.mp3', import.meta.url).href, hers: ['Ooh, eighties. This is what my snow machine sounded like, right at the end.', 'joy', 'Flip'] },
];

/** How loud the record and the fire are, and how much of the top is heard, for where you are. Knows nothing about the page. */
export function hear(place) {
  return { living: { gain: 1, tone: 18000, fire: 0.3 }, lab: { gain: 0.6, tone: 1500, fire: 0 }, paused: { gain: 0.5, tone: 800, fire: 0 }, none: { gain: 0, tone: 800, fire: 0 } }[place];
}
