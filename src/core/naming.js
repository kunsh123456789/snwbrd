/**
 * What Lily calls the player. Her lines are written with "piggy": once she has a name to use she mostly says that instead,
 * and piggy about one time in four. Words in [square brackets] are only said to somebody with a name, which stands where the @ is.
 */
const ALWAYS = /(?:good|trot trot,|in a trance,) piggy/i; // these are no good with a name in them
export const LONGEST = 16;    // letters

/** A name as it was typed, made fit to be said. */
export const tidy = (text) => [...(text ?? '').replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, LONGEST).join('').trim();

export class Naming {
  constructor(random = Math.random) { this.random = random; this.name = ''; this.deal(); }
  set(name) { this.name = tidy(name); this.deal(); }
  /** How often she uses the name before the next piggy. */
  deal() { this.left = 2 + Math.floor(this.random() * 3); }

  /** A line the way she says it to this player. */
  say(text) {
    const name = this.name;
    text = text.replace(/\[([^\]]*)\]/g, (_, words) => (name ? words.replace('@', () => name) : ''));
    if (!name || ALWAYS.test(text) || !/\bpiggy\b/i.test(text)) return text;
    if (this.left-- <= 0) { this.deal(); return text; }
    return text.replace(/\bpiggy\b/i, () => name);
  }
}
