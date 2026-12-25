import { isTouch } from '../touch/device.js';
import * as THREE from 'three';
import { Scenery, HEIGHT_GLSL, SUN, SUN_ON_SNOW, SUN_COLOR } from './Scenery.js';
import { surface } from './surfaces.js';
import { Post } from './Post.js';
import { CloudSea, within } from './CloudSea.js';
import { Around } from './Around.js';
import { outdoors, roomful } from '../resort/skins.js';
import { TERRACE } from '../resort/runs.js';
import { Weather } from './Weather.js';
import { LITE, Thin, whereabouts } from './Lite.js';
import { NightSky } from './NightSky.js';
import { Flanks } from './Flanks.js';

export const VILLAGE_SUN = new THREE.Vector3(0.58, 0.28, 0.75).setLength(95); // about as low as the disc you see
const PORTRAIT_SUN = new THREE.Vector3(0.58, 0.36, 0.75).setLength(95);        // a little higher for the title, where it is on her face

// Three scatters its shadow samples at random, which shows as dots on bare snow once the edge is soft. Nine in an even square blend cleanly.
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace(/(getShadow\( sampler2DShadow[\s\S]*?)float phi = [\s\S]*?\) \* 0\.2;/, `$1
  shadow = 0.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) shadow += (i == 0 ? 2.0 : 1.0) * (j == 0 ? 2.0 : 1.0) * texture(shadowMap, vec3(shadowCoord.xy + vec2(i, j) * radius, shadowCoord.z));
  shadow /= 16.0;`);

const SPOT = new THREE.Vector3(1, TERRACE.y + 3, TERRACE.z + 78); // the middle of the village, a little above people's heads
const _warm = new THREE.Color(0xeae2ea), _fog = new THREE.Color(0x9aa3bd);

export class SceneRenderer {
  constructor(canvas, slope) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.scale = Math.min(window.devicePixelRatio, 2);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x9aa3bd, 90, 1900);

    this.camera = new THREE.PerspectiveCamera(65, 1, 0.3, 14000);

    this.night = new NightSky(); // northern lights and shooting stars
    this.weather = new Weather();                       // what the light, the sky and the wind are like
    this.scene.add(this.dome = new THREE.HemisphereLight(new THREE.Color(0.40, 0.56, 0.95), new THREE.Color(0.66, 0.62, 0.68), 1.4));
    const sun = new THREE.DirectionalLight(SUN_COLOR, 6.6);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(isTouch ? 2048 : 4096);
    const sc = sun.shadow.camera;
    sc.left = -15; sc.right = 15; sc.top = 15; sc.bottom = -15; sc.near = 1; sc.far = 90;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.015;
    sun.shadow.radius = 1.5;                            // soft at the edges, the sun being no point
    this.sun = sun;
    this.sunOffset = this.slopeSun = SUN_ON_SNOW.clone().multiplyScalar(45);
    this.scene.add(sun, sun.target);

    // Fill on whoever stands on the snow. It shines level from up the hill, so it slides over the snow without touching it.
    const fill = new THREE.DirectionalLight(0xa9c2ff, 2.6);
    fill.position.set(-0.5, 0.02, -1);
    this.scene.add(fill);
    this.fill = fill;

    this.scenery = new Scenery(this.scene, this.renderer, slope, surface('stone'));
    this.sea = new CloudSea(this.scene, this.renderer, this.scenery.height, HEIGHT_GLSL(), this.scenery.turn);
    this.post = new Post(this.renderer, SUN); this.flanks = new Flanks(this.scene, this.scenery); // the woods beside the piste
    this.slow = 0;
    this.sprays = [];                                   // see SnowFX.js
    this.forests = [];                                  // see Trees.js
    this.picture = 'auto'; this.lite = false; this.thin = new Thin(); this.odd = false; this.eye = new THREE.Vector3();
    this.air = 0; this.around = new Around(); this.close = 0;
    this.room = null;                                   // the scene to draw instead, when she is in a building
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  /** On the slope the shadow is small and sharp and the sun skims the snow; the village needs a higher sun, and shade as `wide` as itself. `close` warms the fill for a portrait. */
  light(village, wide = village, close = 0) {
    if (this.close !== close) { this.close = close; this.toned = null; }
    if (village === this.lit && wide === this.wide) return;
    this.lit = village; this.wide = wide;
    const c = this.sun.shadow.camera, mix = THREE.MathUtils.lerp, w = isTouch ? mix(15, 42, wide) : mix(24, 56, wide); // twice as sharp a picture of the shade reaches further
    c.left = c.bottom = -w; c.right = c.top = w; c.far = mix(90, 190, village);
    c.updateProjectionMatrix();
    this.sun.shadow.normalBias = mix(0.015, 0.11, wide);
    this.sunOffset = this.slopeSun.clone().lerp(PORTRAIT_SUN.clone().lerp(VILLAGE_SUN, wide), village);
    this.air = wide; this.toned = null;                                    // the haze between the houses, and the beams of sun in it
  }

  /** Lights, sky and all that hangs on the weather. */
  tone() {
    const w = this.weather, s = w.state, { air } = s; w.cloud = s.sea * within(this.camera.position.y); w.write(); this.scenery.sky(...w.paint);
    this.scenery.night(this.night);
    const c = w.cloud, g = w.glow; this.dome.color.setRGB(s.dome[0] + g[0], s.dome[1] + g[1], s.dome[2] + g[2]); this.scenery.look.uCloud.value = Math.min(1, c * 1.3);
    const { haze: h } = w, hazed = h[0] + 7 * h[1]; if (this.toned === s && this.clouded === c && Math.abs((this.hazed ?? 0) - hazed) < 2e-3) return; this.hazed = hazed; this.toned = s; this.clouded = c;
    this.sun.color.setRGB(SUN_COLOR.r * air.sun[0], SUN_COLOR.g * air.sun[1], SUN_COLOR.b * air.sun[2]);
    this.sun.intensity = 6.6 * (1 - 0.5 * c); this.dome.intensity = 1.4 * (1 + 0.5 * c) * (1 + 0.38 * this.air * (1 - 0.6 * air.night)); // among houses the snow all round throws more of it back into the shade
    this.dome.groundColor.setRGB(...s.ground); this.fill.color.setRGB(...s.fill).lerp(_warm, this.close); this.fill.intensity = (2.6 + 2 * this.close) * (1 + 0.6 * air.night);
    this.scene.fog.color.setRGB(...air.away.map((v, i) => v * w.haze[i])).lerp(_fog, 1 - Math.min(1, Math.abs(air.thick - 1) + air.night)); const thick = air.thick + (34 - air.thick) * c * c; this.scene.fog.near = 90 / thick; this.scene.fog.far = 1900 / thick;
    this.scenery.look.uDisc.value.set(...s.disc); this.scenery.look.uHalo.value = s.halo; this.post.weather(s);
  }

  /** Keep the shadow-casting light centred on what the camera looks at. */
  followSun(target) {
    this.sun.position.copy(target).add(this.sunOffset);
    this.sun.target.position.copy(target);
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setPixelRatio(this.scale);
    this.renderer.setSize(w, h, false);
    this.sea.resize(this.renderer.domElement.width, this.renderer.domElement.height);
    this.post.resize(this.renderer.domElement.width, this.renderer.domElement.height);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /** 'auto' starts sharp and gives way if it has to; 'sharp' and 'fast' stay as they are. */
  setPicture(how) {
    this.picture = how; this.slow = 0; this.post.fine = !this.lite && how !== 'fast' && !(isTouch && how === 'auto');
    this.scale = how === 'fast' ? (isTouch ? 0.8 : 0.6) : Math.min(window.devicePixelRatio, isTouch && how === 'auto' ? 1.4 : 2); // a phone starts lighter; it has many small pixels
    if (this.lite) this.scale = Math.min(window.devicePixelRatio, 1.15);
    this.resize();
  }

  /** Optimized for a phone, or not. What it leaves out is what costs a phone the most and is missed the least; see Lite.js. */
  setLite(on) {
    if (on === this.lite) return; this.lite = on; LITE.value = +on; const { shadow } = this.sun;
    shadow.mapSize.setScalar(on ? 1024 : isTouch ? 2048 : 4096); shadow.map?.dispose(); shadow.map = null; this.post.setLite(on);
    if (!on) this.thin.clear(); this.setPicture(this.picture);
  }

  /** On a slower graphics card, give up sharpness before smoothness. */
  watchSpeed() {
    const now = performance.now(), dt = (now - (this.last ?? now)) / 1000;
    this.last = now;
    if (dt > 1.5) return; // a pause, such as another tab or the lab, not a slow frame
    this.slow = dt > 1 / 42 ? this.slow + dt : Math.max(0, this.slow - 2 * dt);
    if ((this.picture !== 'auto' && !this.lite) || this.slow < (this.lite ? 1.2 : 2.5) || this.scale <= 0.6) return;
    this.slow = 0;
    if (this.lite && this.scale < 0.85 && dt < 1 / 27) return; // a phone that saves its battery stops at 30: no use giving up more for that
    if (this.post.fine && this.scale <= 1) { this.post.fine = false; const { shadow } = this.sun; if (shadow.mapSize.x > 2048) { shadow.mapSize.setScalar(2048); shadow.map?.dispose(); shadow.map = null; } return; } // first the shade where things touch
    this.scale = Math.max(0.6, this.scale * 0.8);
    this.resize();
  }

  render(dt = 0) { this.before?.(dt);
    this.watchSpeed();
    if (this.room) { if (this.lite) this.thin.clear(); Weather.indoors(); this.post.render(this.room, this.camera, null, 0, { reach: 0.5, dark: 0.95 }); return; } // indoors: a world of its own, and no sun
    this.tone(); this.scenery.look.uFine.value = +this.post.fine; if (this.seen !== this.weather.version) { this.seen = this.weather.version; this.around.on = false; this.around.side = 0; } // look round again
    this.sea.update(dt, this.camera, this.weather.state.sea, this.post.fine);
    for (const s of this.sprays) s.fine = this.post.fine;
    this.scenery.update(dt); for (const f of this.forests) f.update(this.camera, this.lite); this.flanks.update(this.camera, this.lite);
    if (this.air > 0.99 && !this.around.on && this.around.step(this.renderer, this.scene, SPOT, { shadows: false })) outdoors(this.around, SPOT);
    if (!this.lite) { this.post.render(this.scene, this.camera, this.sun, this.air); return; }
    whereabouts(this.scene); this.scene.matrixWorldAutoUpdate = false; this.thin.update(this.scene, this.camera); const fast = this.eye.distanceToSquared(this.camera.position) > 0.02, cast = this.renderer.shadowMap; this.eye.copy(this.camera.position); // on foot, shadows every other picture
    cast.autoUpdate = false; cast.needsUpdate = fast || (this.odd = !this.odd) || !this.sun.shadow.map; this.post.render(this.scene, this.camera, this.sun, 0); cast.autoUpdate = true; this.scene.matrixWorldAutoUpdate = true;
  }

  /** What the shiny things in a room mirror, taken as she goes in. */
  roomLook(room, scene, hide) { roomful(room.around ??= new Around().all(this.renderer, scene, new THREE.Vector3(0, TERRACE.y + 1.5, TERRACE.z), { hide }), room); }
}
