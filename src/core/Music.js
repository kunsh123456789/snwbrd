import { AUDIO } from '../config.js';

const TRACK_URL = new URL('../../assets/audio/music.mp3', import.meta.url).href;

/**
 * Looping background music. Browsers only allow sound after a user gesture, so
 * call start() from a click handler. Silent while the tab is hidden.
 */
export class Music {
  constructor() {
    this.audio = new Audio(TRACK_URL); // streamed, not decoded into memory up front
    this.audio.loop = true;
    this.audio.volume = AUDIO.musicVolume;
    this.started = false;
    document.addEventListener('visibilitychange', () => {
      if (!this.started) return;
      if (document.hidden) this.audio.pause();
      else this.play();
    });
  }

  start() {
    this.started = true;
    this.play();
  }

  play() {
    // The game should carry on without music if playback is refused.
    this.audio.play().catch((err) => console.warn('Music could not play:', err.message));
  }

  toggleMute() {
    this.audio.muted = !this.audio.muted;
  }
}
