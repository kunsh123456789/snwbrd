import * as THREE from 'three';
import neutral from '../../assets/textures/sheet_faces/neutral.jpg?base64';
import blink from '../../assets/textures/sheet_faces/blink.jpg?base64';
import focus from '../../assets/textures/sheet_faces/focus.jpg?base64';
import happy from '../../assets/textures/sheet_faces/happy.jpg?base64';
import joy from '../../assets/textures/sheet_faces/joy.jpg?base64';
import whoa from '../../assets/textures/sheet_faces/whoa.jpg?base64';
import grimace from '../../assets/textures/sheet_faces/grimace.jpg?base64';
import talk from '../../assets/textures/sheet_faces/talk.jpg?base64';
import wink from '../../assets/textures/sheet_faces/wink.jpg?base64';

import px_neutral from '../../assets/textures/pixel_faces/neutral.png?base64';
import px_blink from '../../assets/textures/pixel_faces/blink.png?base64';
import px_focus from '../../assets/textures/pixel_faces/focus.png?base64';
import px_angry from '../../assets/textures/pixel_faces/angry.png?base64';
import px_happy from '../../assets/textures/pixel_faces/happy.png?base64';
import px_joy from '../../assets/textures/pixel_faces/joy.png?base64';
import px_whoa from '../../assets/textures/pixel_faces/whoa.png?base64';
import px_grimace from '../../assets/textures/pixel_faces/grimace.png?base64';
import px_talk from '../../assets/textures/pixel_faces/talk.png?base64';
import px_wink from '../../assets/textures/pixel_faces/wink.png?base64';
import px_content from '../../assets/textures/pixel_faces/content.png?base64';
import px_bored from '../../assets/textures/pixel_faces/bored.png?base64';
import px_smug from '../../assets/textures/pixel_faces/smug.png?base64';
import px_eyeroll from '../../assets/textures/pixel_faces/eyeroll.png?base64';
import px_drawl from '../../assets/textures/pixel_faces/drawl.png?base64';
import px_sparkle from '../../assets/textures/pixel_faces/sparkle.png?base64';
import px_hearts from '../../assets/textures/pixel_faces/hearts.png?base64';
import px_shock from '../../assets/textures/pixel_faces/shock.png?base64';
import px_dizzy from '../../assets/textures/pixel_faces/dizzy.png?base64';
import px_squee from '../../assets/textures/pixel_faces/squee.png?base64';
import px_teary from '../../assets/textures/pixel_faces/teary.png?base64';
import px_puff from '../../assets/textures/pixel_faces/puff.png?base64';
import px_tongue from '../../assets/textures/pixel_faces/tongue.png?base64';
import px_proud from '../../assets/textures/pixel_faces/proud.png?base64';
import px_cold from '../../assets/textures/pixel_faces/cold.png?base64';
import px_sleepy from '../../assets/textures/pixel_faces/sleepy.png?base64';
import px_fierce from '../../assets/textures/pixel_faces/fierce.png?base64';
import px_sideeye from '../../assets/textures/pixel_faces/sideeye.png?base64';
import px_tipsy from '../../assets/textures/pixel_faces/tipsy.png?base64';
import px_hiccup from '../../assets/textures/pixel_faces/hiccup.png?base64';
import px_hungover from '../../assets/textures/pixel_faces/hungover.png?base64';
import px_glare from '../../assets/textures/pixel_faces/glare.png?base64';
import px_swear from '../../assets/textures/pixel_faces/swear.png?base64';
import px_cackle from '../../assets/textures/pixel_faces/cackle.png?base64';
import px_raspberry from '../../assets/textures/pixel_faces/raspberry.png?base64';
import px_sneer from '../../assets/textures/pixel_faces/sneer.png?base64';
import { FACE_STYLE } from '../config.js';
import { REACTS } from './feelings.js';
import { clearFace, faces } from '../wardrobe/fine.js';

// Two sets of the same expressions: 'pixel' (tools/pixel_face.py) and the earlier smooth 'painted' ones.
const STYLES = {
  pixel: { type: 'png', neutral: px_neutral, blink: px_blink, focus: px_focus, angry: px_angry, happy: px_happy, joy: px_joy, whoa: px_whoa, grimace: px_grimace, talk: px_talk, wink: px_wink, content: px_content, bored: px_bored, smug: px_smug, eyeroll: px_eyeroll, drawl: px_drawl, sparkle: px_sparkle, hearts: px_hearts, shock: px_shock, dizzy: px_dizzy, squee: px_squee, teary: px_teary, puff: px_puff, tongue: px_tongue, proud: px_proud, cold: px_cold, sleepy: px_sleepy, fierce: px_fierce, sideeye: px_sideeye, tipsy: px_tipsy, hiccup: px_hiccup, hungover: px_hungover, glare: px_glare, swear: px_swear, cackle: px_cackle, raspberry: px_raspberry, sneer: px_sneer },
  painted: { type: 'jpeg', neutral, blink, focus, happy, joy, whoa, grimace, talk, wink, content: neutral, bored: neutral, smug: wink, eyeroll: focus, angry: focus, drawl: talk, sparkle: joy, hearts: happy, shock: whoa, dizzy: grimace, squee: joy, teary: grimace, puff: focus, tongue: wink, proud: wink, cold: grimace, sleepy: blink, fierce: focus, sideeye: focus, tipsy: wink, hiccup: whoa, hungover: blink, glare: focus, swear: focus, cackle: joy, raspberry: wink, sneer: wink },
};
const { type: TYPE, ...FACES } = STYLES[FACE_STYLE] ?? STYLES.pixel;
/** One of her faces, as a picture for the page. */
export const portrait = (name) => `data:image/${TYPE};base64,${FACES[name] ?? FACES.neutral}`;
/** What a few glasses, or the morning after them, leave of the ordinary ones. */
const PLAIN = new Set(['neutral', 'content', 'happy', 'focus', 'bored', 'smug', 'sideeye']);
const BLINK = 0.09;           // s
const HOLD = 0.35;            // s an expression stays at least, so she doesn't flicker between them
const STARTLED = new Set(['whoa', 'grimace', 'shock', 'dizzy', 'hiccup']); // these come on at once, with no blink in between
const SHUT = new Set(['joy', 'wink', 'grimace', 'blink', 'squee', 'proud', 'tongue', 'dizzy', 'hearts', 'shock', 'cackle', 'raspberry']); // eyes already closed: no blinking on top

/** Swaps painted expressions onto the rider's head, passing through a blink. */
export class RiderFace {
  constructor(material) {
    this.material = material;
    this.maps = {};
    const loader = new THREE.TextureLoader();
    for (const [name, data] of Object.entries(FACES)) {
      const t = loader.load(`data:image/${TYPE};base64,${data}`, () => { t.ready = true; });
      t.flipY = false; // glTF texture coordinates
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      if (FACE_STYLE === 'pixel') t.magFilter = THREE.NearestFilter; // keep the squares square up close
      this.maps[name] = t;
    }
    this.name = 'neutral';
    this.mouth = null;        // the face for an open mouth, while she is saying something
    this.pull = null;         // an expression that goes before whatever else she feels
    this.after = [];          // what is still on her face from something that happened: [name, s] one after another
    this.state = null;        // what she has had to drink: 'tipsy', 'hungover' or nothing
    this.held = 0;
    this.shut = 0;            // s left of the current blink
    this.nextBlink = 2;
    this.show('neutral');
  }

  show(name) {
    const map = this.maps[name];
    if (!map.ready) return; if (faces.clear) clearFace(map); if (this.material.map !== map) this.material.map = map;
  }

  /** Something happened (feelings.js), and it shows for a moment. */
  react(what) { if (what === 'near' && this.after.length) return; this.after = REACTS[what].map((r) => [...r]); }

  /** What she feels about what is going on. */
  mood(st, inp, anim) {
    const shot = anim.shots.at(-1);
    if (shot?.name === 'Wobble') return shot.t < 1.2 ? 'grimace' : 'neutral';
    if (shot?.name === 'Celebrate' || anim.party > 0) return 'joy';
    if (anim.airTime > 0.06) {
      if (inp.tuck) return 'happy';
      if (Math.abs(st.angularVelocity.dot(st.up)) > 2.5) return 'focus';
      return anim.airTime < 0.3 || anim.airTime > 1.4 ? 'whoa' : 'happy';
    }
    if (shot?.name === 'Land' && shot.strength > 0.8 && shot.t < 0.25) return st.snow.powder > 0.5 ? 'happy' : 'grimace';
    if (anim.stopped > 1.2) {
      const t = anim.pairs.Idle[0].time; // she has seen it all: rolls her eyes at the view, then sighs with them shut
      if (anim.stopped > 14 && anim.stopped % 12 < 5) return anim.stopped % 24 < 12 ? 'cold' : 'sleepy'; // and nobody has moved for a while
      return t > 3.2 && t < 4.2 ? 'eyeroll' : t > 4.6 && t < 5.5 ? 'blink' : 'bored';
    }
    if (st.push > 0.5) return 'content';
    if (inp.tuck || (st.skid > 0.5 && st.speed > 2) || Math.abs(st.lean) > 0.6) return 'focus';
    if (st.snow.ice > 0.5 && st.speed > 8) return st.slip > 0.35 ? 'grimace' : 'focus';
    return st.speed > (st.snow.powder > 0.5 ? 6 : 13) ? 'happy' : 'neutral';
  }

  update(dt, st, inp, anim, trick = null) {
    this.held += dt;
    this.shut -= dt;
    this.nextBlink -= dt;
    const now = this.after[0]; if (now && (now[1] -= dt) <= 0) this.after.shift();
    const want = now?.[0] ?? trick ?? this.mood(st, inp, anim);
    if (want !== this.name && (this.held > HOLD || STARTLED.has(want))) {
      if (!STARTLED.has(want) && !SHUT.has(want) && !SHUT.has(this.name)) this.shut = BLINK;
      this.name = want;
      this.held = 0;
    }
    if (this.nextBlink < 0) {
      if (!SHUT.has(this.name)) this.shut = BLINK;
      this.nextBlink = Math.random() < 0.2 ? 0.25 : 2 + Math.random() * 3.5; // now and then a double blink
    }
    if (this.state) { // 'tipsy' or 'hungover': main.js
      this.hic = (this.hic ?? 4) - dt; if (this.hic < -0.45) this.hic = 5 + 7 * Math.random(); const f = this.pull ?? this.name;
      if (this.state === 'tipsy' && this.hic < 0) return this.show('hiccup'); if (!this.mouth && PLAIN.has(f) && this.shut <= 0) return this.show(this.state);
    }
    this.show(this.shut > 0 && !SHUT.has(this.pull) ? 'blink' : this.mouth ?? this.pull ?? this.name);
  }

  dispose() { for (const t of Object.values(this.maps)) t.dispose(); }
}
