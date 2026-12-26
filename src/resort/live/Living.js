import * as THREE from 'three';
import { ruder, sussy } from '../../core/ruder.js';
import { TERRACE } from '../runs.js';
import { land } from '../land.js';
import { CHILDREN, CHARMER } from '../people/lines.js';
import { Sites } from '../build/Sites.js';
import { PLANS, plan } from '../build/plans.js';
import * as put from './sites.js';
import { homeRoom, hiddenDoor, WAYS, BAR_ROOM, TUNNEL_ROOM, VAULT_ROOM, FLOOR } from './homes.js';
import { Parade, Torches, Sculpt, Siren, Contest, RivalRace } from './events.js';
import { CartRide } from './ride.js';
import { SculptBox, StarBox, LetterBox, Paper } from './boxes.js';
import { SKY } from './stars.js';
import { FEST, LETTERS, HOME, HOUSE, BAR, STARS, MINE, PAPER, FRIENDS, GIVEN } from './words.js';

const any = (l) => { l = ruder(l); return l[Math.floor(Math.random() * l.length)]; }, num = (n) => Math.round(n).toLocaleString('en'), { PLACES } = put, H = Math.PI / 2;
const EMPTY = { home: {}, owned: {}, fest: 0, sculpt: null, siren: 0, contest: 0, cups: 0, letters: 0, wrote: -1, rival: 0, lost: 0, stars: {}, levers: {}, vault: 0, carts: 0, hearts: {}, heard: {}, gifts: {}, rides: 0, moved: 0, last: null };
const NIGHTS = ['parade', 'torches', 'sculpt'], DOOR = [26.7, 78.8], HOURLY = 660; // whose house; s in the village between two real alarms
export const HEARTS = 5;

/**
 * What goes on in the village: festivals, the siren, the trick contest, the mayor over the ridge, Lily's own house, the bar, the observatory, the old mine,
 * the people one makes friends with, and the paper that writes about it. In the save as `live` (see EMPTY). One event at a time: `now` (events.js).
 */
export class Living {
  /** `o`: resort, save, purse, town, scene, camera, snaps, and what else a game can do for it: see main.js. `page`: false where there is no page to put boxes on. */
  constructor(o) {
    Object.assign(this, { now: null, box: null, time: 0, quiet: HOURLY * 0.6, save: o.save, purse: o.purse }, { o: { lite: () => false, bright: () => 1, clap: () => {}, cheer: () => {}, bank: () => {}, redraw: () => {}, ground: () => 0, sky: null, busy: () => false, away: () => false, music: () => false, ...o } }); const { resort } = o; this.doors = resort.village.doors;
    this.sites = new Sites({ resort, dodge: o.dodge, park: o.town.park, child: (id) => CHILDREN.includes(id) }); this.sites.lamps = o.lamps ?? true;
    this.marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.24), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.9, 1.5) })); this.marker.scale.y = 1.5; this.marker.visible = false; resort.village.group.add(this.marker);
    if (o.page !== false) this.pages(); this.house = this.doors.find((d) => Math.hypot(d.x - DOOR[0], d.z - DOOR[1]) < 2); const spot = resort.spots.find((s) => s.door === this.house); if (spot) Object.assign(spot, { door: { ...this.house, id: 'HOME' }, text: 'Go into Lily\'s house', note: undefined });
    if (resort.rooms) resort.rooms.extra = { HOME: () => homeRoom({ home: this.state.home, gifts: this.state.gifts, cups: this.state.cups }), BAR: () => BAR_ROOM, TUNNEL: () => TUNNEL_ROOM, VAULT: () => VAULT_ROOM }; resort.inside = (door) => this.nooks(door); resort.outside = () => this.leaveRoom();
    const news = resort.people.talk.news; resort.people.talk.news = (p) => this.friend(p) ?? news?.(p); const { stroll } = resort.people; this.stroll = stroll; this.lay();
  }
  pages() {
    const shut = { onClose: () => { this.box = null; this.o.free(); }, fx: (l) => this.fx(l) }; this.boxes = { sculpt: new SculptBox(shut), letter: new LetterBox(shut), paper: new Paper(shut), stars: new StarBox({ ...shut, found: () => this.state.stars, onFind: (s) => this.found(s) }) };
    this.bar_ = Object.assign(document.createElement('div'), { id: 'live-line' }); this.bar_.append(document.createElement('span'), document.createElement('b')); this.pale = Object.assign(document.createElement('div'), { id: 'live-white' }); document.body.append(this.bar_, this.pale);
  }
  get state() { return { ...EMPTY, ...this.save.progress.live }; }
  note(change) { this.save.note({ live: { ...this.state, ...change } }); }

  // ---- what an event may ask for
  say(l, after) { this.o.say(l, after); } shout(t, big) { this.o.shout(t, big); } fx(l) { this.o.fx(l); } fade(f) { this.o.fade(f); }
  land(x, z) { return land(x, z); }
  her() { return this.o.town.her(); }
  grown(p) { return !CHILDREN.includes(p.who.id); }
  /** Whoever has nothing better to do. */
  free() { return this.stroll.people.filter((p) => !p.spot && p.z > -9000 && !p.who.spot && !p.who.towed && !p.who.rink && !p.posted && !p.follow && !p.led && !p.racing && !p.hold && p.who.id !== CHARMER); }
  up(p) { if (p.sit) { p.x = p.sit.front.x; p.z = p.sit.front.z; } p.sit = p.seat = p.chat = null; p.low = 0; p.habit = null; }
  view(p) { return this.o.resort.people.views?.find((v) => v.p === p); }
  /** Indoors, or over the ridge: not to be seen. */
  away(p) { this.up(p); Object.assign(p, { x: 0, z: -9999, spot: { x: 0, z: 0 }, way: [], saying: null, led: false, racing: false, posted: false, doing: null }); const v = this.view(p); if (v) v.g.visible = false; }
  back(p, x, z) { Object.assign(p, { spot: null, way: [], wait: 1 + 6 * Math.random(), close: null, x, z }); }
  mark(at) { this.goal = at; }
  white(k) { if (this.pale) this.pale.style.opacity = k.toFixed(3); }
  /** Dark enough for lanterns; afterwards the day is as it was. */
  evening(t) { const s = this.o.sky; if (!s || s.dark()) return; this.was = { held: s.held() }; s.hold({ t, what: 'clear', rate: 'stop' }); }
  openBox(id, ...a) { const b = this.boxes?.[id]; if (!b) return false; this.box = b; this.o.hold(b.root.getAttribute('aria-label')); b.open(...a); return true; }

  // ---- events
  get busy() { return !!this.now || this.o.busy(); }
  get held() { return !!this.now?.held; }
  begin(Kind, more = {}) { if (this.busy) return false; this.now = Object.assign(new Kind(this), more); this.now.begin(); return true; }
  /** It has come to its end: what it was worth. */
  done({ points = 0, text = '', fest = false, siren = 0, cup = false }) { const s = this.state; this.over(); this.note({ fest: s.fest + +fest, siren: s.siren + siren, cups: s.cups + +cup }); if (points) this.purse.earn(points); this.shout(points ? `${text}: +${num(points)}` : text, points >= 1000); if (fest) this.look(); this.quiet = Math.max(this.quiet, HOURLY * 0.5); }
  /** Called off. */
  quit() { this.over(); }
  over() { const n = this.now; if (!n) return; this.now = null; n.stop(); this.mark(null); this.bar(null); if (this.was) { const { held } = this.was; this.was = null; this.o.sky.back(held); } }
  bar(what, much = '', late = false) { const b = this.bar_; if (!b) return; b.classList.toggle('on', !!what); b.classList.toggle('late', late); b.classList.toggle('ride', !this.o.resort.active); if (!what) return; if (b.children[0].textContent !== what) b.children[0].textContent = what; if (b.children[1].textContent !== `${much}`) b.children[1].textContent = much; }
  banked(n) { this.now?.banked(n); }

  // ---- what stands about
  get night() { return NIGHTS[this.state.fest % 3]; }
  /** A letter is waiting. */
  get mail() { const s = this.state; return s.letters < LETTERS.length && s.rides > s.wrote ? LETTERS[s.letters] : null; }
  lay() {
    const at = (id, make) => { const [x, z, rot] = PLACES[id]; this.sites.lay(id, [x, z], rot, make); }, idle = (text) => (this.busy ? null : text), me = this, spot = (s, u, v, text, go) => s.spot(u, v, { get text() { return idle(typeof text === 'function' ? text() : text); }, go, note: undefined });
    at('siren', (s) => { s.add(put.sirenPost()); s.round(0, 0.1, 0.32, 4.4); spot(s, 0, 1.1, 'Sound the siren', () => this.begin(Siren, { drill: true })); }); at('news', (s) => { s.add(put.newsStand()); s.wall(0, 0, 0.75, 0.42, 2.3); spot(s, 0, 1.2, 'Read the paper', () => this.read()); });
    at('contest', (s) => { s.add(put.contestDesk()); s.wall(0, 0, 0.85, 0.4, 1); spot(s, 0, 1.2, 'Enter the trick contest', () => this.begin(Contest)); });
    at('dome', (s) => { const g = s.add(put.observatory()); s.round(0, 0, 3.2, 6); s.avoid(s.x, s.z, 3.6, 3.6); s.spot(0, 4.6, { get text() { return idle('Look through the telescope'); }, go: () => this.gazing() }); s.haunt('dome', 0, 7.5, 3, false); s.every((dt, t) => { g.userData.dome.rotation.y = 0.5 * Math.sin(t * 0.05); }); });
    const h = this.house; if (h) this.sites.lay('mail', [h.x + 1.75 * Math.cos(h.rot) + 1.1 * Math.sin(h.rot), h.z - 1.75 * Math.sin(h.rot) + 1.1 * Math.cos(h.rot)], h.rot, (s) => { const g = s.add(put.letterbox()); s.round(0, 0, 0.26, 1.4); s.every(() => { g.userData.flag.rotation.x = me.mail ? 0 : 1.5; }); s.spot(0, 0.9, { get text() { return me.busy || !me.mail ? me.state.rival || me.state.letters >= LETTERS.length ? (me.busy ? null : 'Challenge the mayor again') : null : 'Read the letter'; }, go: () => (me.mail ? me.post() : me.begin(RivalRace)), note: 'Lily\'s letterbox. Nothing in it yet.' }); });
    this.look();
  }
  /** Whatever changes with what has been done: the poster, the trophy, the ice. */
  look() {
    const s = this.state; this.sites.lay('fest', PLACES.fest.slice(0, 2), PLACES.fest[2], (q) => { q.add(put.festPost(FEST.names[this.night])); q.wall(0, 0, 0.85, 0.2, 2.8); const me = this; q.spot(0, 1.2, { get text() { return me.busy ? null : `Start: ${FEST.names[me.night].toLowerCase()}`; }, go: () => this.festival() }); });
    if (s.rival && !this.sites.has('trophy')) this.sites.lay('trophy', PLACES.trophy.slice(0, 2), PLACES.trophy[2], (q) => { q.add(put.trophy()); q.wall(0, 0, 0.9, 0.9, 3); q.haunt('trophy', 0, 2.6, 1.6); }); if (!s.rival) this.sites.clear('trophy');
    this.sites.clear('ice'); if (s.sculpt?.rows) this.sites.lay('ice', PLACES.sculpt.slice(0, 2), PLACES.sculpt[2], (q) => { q.add(put.iceSculpture(s.sculpt.rows)); q.wall(0, 0, 1.2, 0.5, 2.6); }); this.sites.settle(); this.o.redraw?.();
  }
  /** For the big map. */
  get places() { return [['dome', 'Observatory'], ['contest', 'Trick contest'], ['news', 'News stand']].map(([id, name]) => ({ name, at: new THREE.Vector3(PLACES[id][0], 0, PLACES[id][1] + TERRACE.z) })); }
  festival() { this.begin({ parade: Parade, torches: Torches, sculpt: Sculpt }[this.night]); }
  gazing() { if (!Object.keys(this.state.stars).length) this.say(STARS.first); else this.say(any(STARS.open)); this.openBox('stars'); }
  found(s) { const stars = { ...this.state.stars, [s.id]: 1 }; this.note({ stars }); this.give(`board.star_${s.id}`); this.fx([{ name: 'bell', gain: 0.16, rate: 1.4 }, { name: 'bell', gain: 0.14, rate: 1.9, delay: 0.16 }, { name: 'bell', gain: 0.12, rate: 2.4, delay: 0.32 }]); this.say(s.says); if (SKY.every((q) => stars[q.id])) { this.say(STARS.all, true); this.purse.earn(5000); } }
  give(id) { this.save.note({ bought: { ...this.save.progress.bought, [id]: 1 } }); }
  post() {
    const l = this.mail; if (!l) return; this.say(l.says); const picks = l.race ? ['Race him, right now', 'Let him wait'] : l.replies.map(([t]) => t);
    this.openBox('letter', l, picks, (i) => { const s = this.state; if (l.race) { if (i) return; this.note({ letters: s.letters + 1, wrote: s.rides }); return this.begin(RivalRace); } this.note({ letters: s.letters + 1, wrote: s.rides }); this.fx([{ name: 'paper', gain: 0.6 }, { name: 'thud', gain: 0.3, rate: 1.8, delay: 0.4 }]); this.say(l.replies[i]); this.purse.earn(500); this.shout('Posted. +500', false); });
  }

  // ---- friends
  /** A word with somebody: once after each run it brings them closer. */
  friend(p) {
    const { id } = p.who, f = FRIENDS[id], s = this.state, was = s.hearts[id] ?? 0; if (!f || was >= HEARTS || this.now || (s.heard[id] !== undefined && s.heard[id] >= s.rides)) return null; const n = was + 1; this.note({ hearts: { ...s.hearts, [id]: n }, heard: { ...s.heard, [id]: s.rides } }); this.shout(`${f.name}  ${'♥'.repeat(n)}${'♡'.repeat(HEARTS - n)}`, false);
    if (n === 3) return f.mid; if (n < HEARTS) return null; const [gift, , more] = f.gift; this.note({ gifts: { ...this.state.gifts, [id]: 1 } }); this.purse.earn(GIVEN); this.o.resort.rooms?.forget?.('HOME'); this.shout(`${gift}: on Lily's shelf`, true); this.fx([{ name: 'bell', gain: 0.12, rate: 1.5, delay: 0.5 }]); if (more === 'dance') this.dancing = 14; return f.end;
  }
  /** Before a run: the baker's bread is in his pocket if there is nothing else. */
  packed(snack) { return snack ?? (this.state.gifts.baker ? { name: 'Nut bread', mercy: 1.15 } : null); }

  // ---- the paper
  read() {
    const s = this.state, l = s.last, says = (k) => PAPER[k][s.rides % PAPER[k].length], best = this.o.snaps?.roll?.[0], hearts = Object.entries(s.hearts).sort((a, b) => b[1] - a[1])[0], town = this.o.town, out = [];
    const head = !l ? PAPER.none[0] : l.best ? says('best') : l.falls >= 3 ? says('falls') : !l.falls ? says('clean') : says('plain'), text = !l ? PAPER.none[1] : `The mayor came down ${l.name} yesterday for ${num(l.total)} points, at up to ${Math.round(l.top * 3.6)} km/h. ${l.falls ? `She fell over ${l.falls === 1 ? 'once' : `${l.falls} times`}. "The snow started it," she told this paper, which she owns.` : 'She did not fall over once. "I know," she told this paper, which she owns.'} Witnesses describe her hair as "incredible".`;
    out.push(town.work ? ['Building', `${plan(town.work.id).name}: ${town.work.ready ? 'finished. The ribbon is waiting for the scissors.' : 'being built. Hammering until late.'}`] : ['The village', town.built.length ? `${town.built.length} of ${PLANS.length} new things stand. The mayor takes the credit for all of them.` : 'Nothing has been built yet. The mayor is "still thinking about the statue".']);
    out.push(hearts ? ['Seen together', `${FRIENDS[hearts[0]].name} and the mayor, ${hearts[1] >= HEARTS ? 'who are now officially friends. It says so on a shelf.' : 'deep in conversation. "She did most of it," says one of them.'}`] : ['Society', 'The mayor has no close friends yet. She suggests that people talk to her. "Queue on the left."']);
    out.push(['Overheard', PAPER.gossip[(s.rides * 3 + s.fest) % PAPER.gossip.length]], s.rival ? ['Sport', `${num(s.rival)} to ${num(s.lost)} against Upper Puffington. Their fountain has been turned off out of respect.`] : s.letters ? ['Abroad', 'The mayor of Upper Puffington has written again. The reply cannot be printed here. Children read this.'] : ['Festival', `Tonight: ${FEST.names[this.night].toLowerCase()}. ${FEST.about[this.night]}`], ['Weather', 'Cold, with a chance of Lily.'], ['Small ads', PAPER.ads[s.rides % PAPER.ads.length]]);
    this.fx([{ name: 'paper', gain: 0.7 }]); this.openBox('paper', { no: s.rides + 1, head, text, img: best?.img, caption: best && `${best.name}. Photo: her assistant`, columns: out, editor: PAPER.editor });
  }
  /** Over the finish line. */
  rode(done) { const s = this.state, mail = !!this.mail; this.note({ rides: s.rides + 1, last: done && { name: done.name ?? 'the mountain', total: Math.round(done.total ?? 0), falls: done.falls ?? 0, top: done.top ?? 0, best: !!done.newBest } }); this.now?.rode(done); if (!mail && this.mail) this.say(['There\'s something in my letterbox. Please let it be fan mail.', 'happy'], true); }

  // ---- indoors
  at(x, z) { return new THREE.Vector3(x, TERRACE.y, z + TERRACE.z); }
  nook(x, z, text, go) { return { id: 'task', at: this.at(x, z), text, go }; }
  /** What there is to do in the room she has come into. */
  nooks(door) {
    const { resort } = this.o, room = resort.room, { id } = door; this.leaveRoom(); if (this.now && !this.now.indoors) this.quit();
    if (id === 'lodge') { if (!room.cellar) { room.cellar = true; const k = put.barDoor(); room.hang(k, 1, 4.9, 0, 0.03); } return [this.nook(7.0, 4.9, 'Go down to the bar', () => this.fade(() => this.intoBar()))]; }
    if (WAYS[id]) { const w = WAYS[id], known = this.state.levers[id]; if (!room.hidden) { room.hidden = true; const d = hiddenDoor(); d.position.set(w.wall[0], 0, w.wall[1]); d.rotation.y = w.wall[2]; room.group.add(d); } return [this.nook(...w.at, known ? 'Down to the old mine' : 'Push the bookcase', () => { if (!known) this.say(any(MINE.door)); this.fx([{ name: 'wood', gain: 0.6, rate: 0.5 }, { name: 'crack', gain: 0.3, rate: 0.6, delay: 0.3 }]); this.fade(() => this.below(id)); })]; }
    if (id === 'HOME') return this.homely(room); return id === 'BAR' ? this.barred() : id === 'TUNNEL' ? this.mine() : id === 'VAULT' ? this.vault() : null;
  }
  leaveRoom() { for (const p of this.guests ?? []) { this.o.resort.people.bring(p, null, null); p.habit = p.doing = null; p.low = p.lean = 0; p.saying = null; const d = this.doors.find((q) => q.id === 'lodge'); this.back(p, d.x + Math.sin(d.rot) * (2 + 3 * Math.random()), d.z + Math.cos(d.rot) * (2 + 3 * Math.random())); } this.guests = null; if (this.sitting) this.rise(); if (this.cart) { this.cart.stop(); this.cart = null; } const w = this.o.resort.walker; if (w.part) w.part = null; this.dancing = 0; }
  homely(room) {
    const s = this.state, sofa = s.home.sofa ?? 'crate'; if (!s.moved) { this.note({ moved: 1 }); this.say(HOUSE.first[0]); this.say(HOUSE.first[1], true); } else if (!this.o.busy() && !this.redoing) this.say(any(HOUSE.home));
    return [this.nook(2.0, 2.9, 'Furnish the house', () => this.o.openShop('deco:walls')), this.nook(-1.55, -2.6, 'Lie on the bed', () => this.sit({ x: -2.35, y: s.home.bed && s.home.bed !== 'camp' ? 0.62 : 0.42, z: -2.6, heading: H, by: [-1.5, -2.6] }, HOUSE.bed)), this.nook(1.5, 1.05, 'Sit down', () => this.sit({ x: 1.5, y: sofa === 'crate' ? 0.44 : 0.46, z: 0.05, heading: Math.PI, by: [1.5, 1.1], from: 0.7 }, HOUSE.sofa)), this.nook(-4.0, 1.0, 'Look at the shelf', () => { this.say(any(Object.keys(this.state.gifts).length ? HOUSE.shelf : HOUSE.bare)); })];
  }
  /** Down on something soft, until she is told otherwise. */
  sit({ x, y, z, heading, by, from = 1.0 }, lines) {
    const { resort } = this.o, w = resort.walker; w.sit(true); w.velocity.set(0, 0, 0); w.heading = heading; w.position.set(x + Math.sin(heading) * w.seatForward, TERRACE.y + y - w.seatHeight, z + TERRACE.z + Math.cos(heading) * w.seatForward); this.sitting = { by, t: 0 }; this.say(any(lines)); this.fx([{ name: 'cloth', gain: 0.5 }]); resort.yaw = heading + Math.PI - from; resort.pitch = 0.14; resort.near = null;
    resort.driven = (dt) => { const { input, look, ui } = resort, turn = look.take(); this.sitting.t += dt; resort.yaw -= turn.x * 0.0055; resort.pitch = THREE.MathUtils.clamp(resort.pitch + turn.y * 0.004, -0.2, 1); w.mood = 'content'; ui.offer('Get up'); ui.say(''); const go = ['KeyE', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].map((k) => input.consume(k)).some(Boolean) || (input.touch?.walk && Math.hypot(input.touch.stick.x, input.touch.stick.y) > 0.5); if (go && this.sitting.t > 0.4) return this.rise(); resort.rooms.update(dt); w.update(dt); resort.follow(dt); };
  }
  rise() { const { resort } = this.o, w = resort.walker, { by } = this.sitting; this.sitting = null; resort.driven = null; w.sit(false); w.mood = null; if (resort.room) w.place(by[0], TERRACE.y, by[1] + TERRACE.z, w.heading); }

  // the bar
  intoBar() { const { resort } = this.o, lodge = this.doors.find((d) => d.id === 'lodge'); resort.goIn({ ...lodge, id: 'BAR' }, { out: 'Back up to the lodge', go: () => resort.goIn(lodge, { start: [5.9, 4.9], heading: -H }) }); this.say(any(BAR.in)); }
  barred() {
    const { resort } = this.o, list = this.free().filter((p) => this.grown(p) && !p.who.old && !p.who.face?.old).sort(() => Math.random() - 0.5).slice(0, this.o.lite() ? 4 : FLOOR.length); this.guests = list; list.forEach((p, i) => { this.up(p); const [x, z, heading] = FLOOR[i]; resort.people.bring(p, resort.rooms.root, { x, z, heading }); p.habit = 'dance'; });
    const near = (l, then) => () => { this.say(any(l)); then?.(); }; return [this.nook(-1.0, 0.4, 'Dance', near(BAR.dance, () => { this.dancing = 9; })), this.nook(4.6, 1.6, 'Sit with her', () => this.sit({ x: 5.1, y: 0.46, z: 1.6, heading: -H, by: [3.4, 1.0], from: 0.8 }, BAR.booth))];
  }

  /** The regulars, with Sussy on: none too steady, and now and then one of them says so. */
  regulars(dt, lines) { const all = this.guests; if (!all?.length || !sussy.on || this.o.resort.room?.group === undefined) return; this.round = (this.round ?? 0) + dt; all.forEach((p, i) => { p.lean = 0.13 * Math.sin(this.round * (0.9 + 0.13 * i) + i * 2); }); if ((this.nextOne = (this.nextOne ?? 3) - dt) > 0) return; this.nextOne = 4 + 4 * Math.random(); const p = all[Math.floor(Math.random() * all.length)]; this.heard = ((this.heard ?? Math.floor(Math.random() * lines.length)) + 1) % lines.length; if (!p.saying) p.saying = { text: lines[this.heard].replace(/\*/g, ''), shown: 0, left: 2.6, loud: false }; }

  // the mine
  below(id) { const { resort } = this.o, w = WAYS[id], shop = this.doors.find((d) => d.id === id); this.way = id; resort.goIn({ ...shop, id: 'TUNNEL' }, { start: w.below, heading: w.turn, exit: w.out, out: `Back up to ${w.name}`, go: () => resort.goIn(shop, { start: w.at, heading: w.face }) }); if (!Object.keys(this.state.levers).length) this.say(any(MINE.in), true); }
  mine() {
    const { resort } = this.o, { room } = resort, on = this.state.levers, all = () => Object.keys(WAYS).every((k) => this.state.levers[k]); this.levers(room); const out = Object.entries(WAYS).map(([id, w]) => { const o = this.nook(w.lever[0] * 0.92, w.lever[1] - 0.8, on[id] ? null : 'Pull the lever', () => { if (this.way !== id) { this.fx([{ name: 'metal', gain: 0.3, rate: 0.7 }]); return this.say(any(MINE.stuck)); } this.note({ levers: { ...this.state.levers, [id]: 1 } }); o.text = null; this.levers(room); this.fx([{ name: 'metal', gain: 0.5, rate: 0.6 }, { name: 'thud', gain: 0.6, rate: 0.6, delay: 0.3 }]); this.say(any(MINE.lever)); if (all()) this.shout('The vault is open', true); }); return o; });
    out.push(this.nook(0, -0.6, 'Get into the cart', () => this.fade(() => this.roll())), this.nook(5, -3.2, 'Open the vault', () => { if (!all()) { this.fx([{ name: 'metal', gain: 0.4, rate: 0.5 }]); return this.say(any(MINE.shut)); } this.fx([{ name: 'metal', gain: 0.6, rate: 0.4 }, { name: 'thud', gain: 0.7, rate: 0.5, delay: 0.4 }]); this.fade(() => { const shop = this.doors.find((d) => d.id === this.way); resort.goIn({ ...shop, id: 'VAULT' }, { out: 'Back to the mine', go: () => { this.below(this.way); resort.walker.place(5, TERRACE.y, -2.6 + TERRACE.z, 0); } }); if (!this.state.vault) this.say(MINE.vault); }); })); return out;
  }
  levers(room) { const on = this.state.levers; for (const [id, m] of room.lit) m.material.color.set(on[id] ? '#7dff8a' : '#5a1a16'); for (const [id, g] of room.levers) g.rotation.x = on[id] ? 0.7 : -0.6; }
  roll() { const { resort, input } = this.o, r = this.cart = new CartRide({ resort, input, fx: (l) => this.fx(l), line: (...a) => this.bar(...a), over: ({ got, all }) => this.fade(() => { r.stop(); this.cart = null; resort.walker.place(0, TERRACE.y, 1 + TERRACE.z, Math.PI); resort.yaw = Math.PI; resort.pitch = 0.24; resort.distance = 3.3; resort.follow(1, true); const best = Math.max(got, this.state.carts), full = got === all; this.note({ carts: best }); this.purse.earn(got * 75 + (full ? 2500 : 0)); this.shout(`${got} of ${all} crystals: +${num(got * 75 + (full ? 2500 : 0))}`, full); if (full) this.say(MINE.full); }) }); r.start(); this.say(any(MINE.cart)); }
  vault() { return [this.nook(1.1, -1.2, 'Open the chest', () => { if (this.state.vault) return this.say(any(MINE.empty)); this.note({ vault: 1 }); this.purse.earn(10000); this.give('board.gold'); this.shout('+10,000 and a golden board', true); this.fx([0, 0.1, 0.2, 0.32].map((delay, i) => ({ name: 'metal', gain: 0.2, rate: 1.8 + 0.25 * i, delay }))); this.say(MINE.chest); })]; }

  // ---- furnishing: for the box over the counter (shop/ShopBox.js)
  counter(id) { if (!id.startsWith('deco:')) return null; const slot = id.slice(5), { name, list } = HOME[slot]; return { name: 'Lily\'s house', offer: '', about: `${name}. What you have bought can always be put back.`, goods: list.map(([k, n, price]) => ({ id: k, slot, kind: 'deco', name: n, price, about: price ? `${num(price)} points` : 'Came with the house.' })) }; }
  tabs(id) { return id.startsWith('deco:') ? Object.entries(HOME).map(([k, h]) => [`deco:${k}`, h.name]) : null; }
  has(g) { return !g.price || !!this.state.owned[`${g.slot}.${g.id}`]; }
  stands(g) { const s = this.state; return (s.home[g.slot] ?? HOME[g.slot].list[0][0]) === g.id ? 'have' : this.has(g) || this.purse.left >= g.price ? null : 'short'; }
  tag(g) { return this.stands(g) === 'have' ? 'Here' : this.has(g) ? 'Put back' : num(g.price); }
  take(g) {
    const why = this.stands(g); if (why) { this.fx([{ name: 'wood', gain: 0.4, rate: 0.8 }]); return why === 'have' ? 'It\'s already here.' : `${num(g.price - this.purse.left)} points short.`; } const s = this.state, had = this.has(g); if (!had && !this.purse.pay(g.price)) return 'Not enough points.';
    this.note({ home: { ...s.home, [g.slot]: g.id }, owned: { ...s.owned, [`${g.slot}.${g.id}`]: 1 } }); this.fx([{ name: 'wood', gain: 0.5 }, { name: 'cloth', gain: 0.5, delay: 0.1 }, ...(had ? [] : [{ name: 'metal', gain: 0.2, rate: 2.1 }])]); this.refit(); this.say(HOME[g.slot].list.find(([k]) => k === g.id)[3]); return `${g.name}: there it stands.`;
  }
  /** The same room again, as it is now, round her where she stands. */
  refit() { const { resort } = this.o, w = resort.walker; resort.rooms?.forget('HOME'); if (resort.room?.name !== 'Lily\'s house') return; const { x, z } = w.position, h = w.heading, { yaw, pitch, distance, held } = resort; this.redoing = true; resort.goIn({ ...this.house, id: 'HOME' }); this.redoing = false; w.place(x, TERRACE.y, z, h); Object.assign(resort, { yaw, pitch, distance, held }); resort.follow(1, true); }

  update(dt) {
    this.time += dt; this.sites.update(dt, this.time); this.box?.update(dt); const { resort } = this.o, n = this.now, m = this.marker;
    if (n) { if (this.o.away(n)) this.quit(); else { n.update(dt, this.time); const l = this.now?.line; if (l) this.bar(...l); else if (this.now) this.bar(null); } }
    else if (resort.active && !resort.room && !resort.title && !this.busy && resort.mode === 'foot' && (this.quiet -= dt) < 0 && !this.box && resort.walker.position.z > TERRACE.z - 45) { this.quiet = HOURLY; this.begin(Siren); }
    const at = this.goal ?? (!n && this.mail && this.house ? { ...this.sites.all.get('mail') } : null); m.visible = !!at && !at.hide; if (m.visible) { m.position.set(at.x, land(at.x, at.z) + 2.6 + 0.12 * Math.sin(this.time * 2.5), at.z); m.rotation.y = this.time * 1.5; }
    if (this.dancing > 0) { this.dancing -= dt; const w = resort.walker, still = Math.hypot(w.velocity.x, w.velocity.z) < 0.4 && !w.air && !resort.driven && resort.active; if (still && this.dancing > 0) { const clip = Math.floor(this.time / 2.2) % 2 ? 'Celebrate' : 'Cheer'; if (w.part?.name !== clip) w.part = { name: clip, t: 0 }; if (w.part.t > 2.2) w.part.t = 0; w.heading += Math.sin(this.time * 2.1) * dt * 1.6; w.mood = 'joy'; } else { this.dancing = 0; w.part = null; w.mood = null; } if (!resort.room) for (const p of this.stroll.people) if (!p.spot && !p.way.length && Math.hypot(p.x - w.position.x, p.z - w.position.z + TERRACE.z) < 12 && !p.sit) p.habit = 'dance'; }
    if (this.guests && !this.o.music() && (this.beat = (this.beat ?? 0) - dt) < 0) { this.beat = 0.5; this.odd = !this.odd; this.fx([{ name: 'sub', gain: 0.35 }, { name: 'click', gain: this.odd ? 0.2 : 0.08, rate: 1.7, delay: 0.25 }]); }
  }
}

