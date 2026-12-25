/** The six pictures in the sky over the observatory: where they are (`at`, degrees round and up), their stars, the lines between them, and the board each of them turns into. */
export const SKY = [
  { id: 'pig', name: 'The Piglet', at: [40, 32], hint: 'East, low down. It has a curly tail.', tint: '#ff9ccf', stars: [[-7, 0], [-5, 4], [0, 5], [5, 4], [7, 0], [4, -4], [-4, -4], [9, 3], [11, 1], [10, 5]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [4, 7], [7, 8], [8, 9]], says: ['It\'s got a little curly tail! It\'s *you*, piggy. You\'re in *space*.', 'joy'] },
  { id: 'fox', name: 'The Fox', at: [115, 55], hint: 'South, high up. Two ears and a long tail.', tint: '#ffa24a', stars: [[-8, 6], [-6, 1], [-4, 6], [-2, 0], [4, 0], [9, 4], [12, 1], [4, -5], [-2, -5]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [4, 7], [3, 8], [0, 2]], says: ['Clever, fast, good tail. That\'s me. That\'s just me with four legs.', 'smug'] },
  { id: 'skier', name: 'The Fallen Skier', at: [185, 28], hint: 'South-west, just over the peaks. Upside down.', tint: '#8fd4ff', stars: [[0, -6], [0, -1], [-5, 3], [-9, 6], [4, 4], [9, 3], [-4, -4], [5, -4], [-12, 4]], lines: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [0, 6], [0, 7], [3, 8]], says: ['Upside down for ten thousand years. Should have learned to *board*.', 'joy'] },
  { id: 'wheel', name: 'The Big Cheese', at: [240, 60], hint: 'West, high up. Round, with a slice missing.', tint: '#ffe06a', stars: [[0, 7], [5, 5], [7, 0], [0, 0], [5, -5], [0, -7], [-5, -5], [-7, 0], [-5, 5]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 0]], says: ['The ancients looked up at the endless night and thought: *cheese*. I love people.', 'joy'] },
  { id: 'heart', name: 'The Broken Heart', at: [300, 38], hint: 'North-west. It has a crack down the middle.', tint: '#ff5a72', stars: [[0, 4], [-4, 7], [-8, 4], [-6, -1], [0, -7], [6, -1], [8, 4], [4, 7], [1, 1], [-1, -2]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [0, 8], [8, 9], [9, 4]], says: ['Who broke it? ...I didn\'t do that one. Probably.', 'content'] },
  { id: 'crown', name: 'The Crown', at: [350, 70], hint: 'Almost straight up, a little to the north.', tint: '#c9a2ff', stars: [[-8, -4], [-9, 4], [-4, 0], [0, 6], [4, 0], [9, 4], [8, -4]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]], says: ['A crown. Right over my village. I didn\'t pay for that one. *Destiny* did.', 'smug'] },
];
export const FIELD = 34;                                // degrees up and down that the telescope sees
const turn = (a, b) => ((b - a + 540) % 360) - 180;
/** Where something `at` [round, up] is for a telescope that looks `to`: in degrees from its middle, right and up. */
export const seen = (at, to) => [turn(to[0], at[0]) * Math.cos(at[1] * Math.PI / 180), at[1] - to[1]];
/** What stands in the middle of the glass, or null. */
export const inGlass = (to, reach = 5.5) => SKY.find((s) => Math.hypot(...seen(s.at, to)) < reach) ?? null;

/** Its board: the night, and the picture in it, glowing. For wardrobe/deck.js, 128 by 512. */
export const starDeck = (id) => (c) => {
  const s = SKY.find((o) => o.id === id), W = 128, H = 512, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0f2c'); g.addColorStop(0.55, '#1b1f56'); g.addColorStop(1, '#3a2a6e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  let n = s.at[0] * 77 + 5; const r = () => (n = (n * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { c.globalAlpha = 0.35 + 0.65 * r(); c.fillStyle = i % 5 ? '#ffffff' : s.tint; const q = i % 9 ? 2 : 4; c.fillRect(Math.floor(r() * 32) * 4, Math.floor(r() * 128) * 4, q, q); } c.globalAlpha = 1;
  for (const [y, k] of [[132, 4.6], [380, 4.6]]) { const P = s.stars.map(([a, b]) => [64 + a * k, y - b * k * 1.5]); c.strokeStyle = s.tint; for (const [wide, a] of [[12, 0.2], [6, 0.35], [2.5, 1]]) { c.globalAlpha = a; c.lineWidth = wide; for (const [a1, b1] of s.lines) { c.beginPath(); c.moveTo(...P[a1]); c.lineTo(...P[b1]); c.stroke(); } } c.globalAlpha = 1; for (const [x, v] of P) { c.fillStyle = s.tint; c.fillRect(x - 6, v - 6, 12, 12); c.fillStyle = '#ffffff'; c.fillRect(x - 3, v - 3, 6, 6); } }
};
/** And the one from the vault: solid gold. */
export const goldDeck = (c) => { const g = c.createLinearGradient(0, 0, 128, 512); [[0, '#7a4e0c'], [0.2, '#f2c64a'], [0.35, '#fff3b0'], [0.5, '#d9992a'], [0.7, '#ffe27a'], [1, '#8a5a10']].forEach(([a, q]) => g.addColorStop(a, q)); c.fillStyle = g; c.fillRect(0, 0, 128, 512); c.strokeStyle = '#7a4e0c'; c.lineWidth = 6; c.strokeRect(10, 14, 108, 484); c.fillStyle = '#7a4e0c'; c.font = '900 74px Georgia, serif'; c.textAlign = 'center'; [...'GOLD'].forEach((l, i) => c.fillText(l, 64, 150 + i * 88)); };
