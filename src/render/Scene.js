import * as THREE from 'three';
import { Scenery, SUN, SUN_ON_SNOW, SUN_COLOR } from './Scenery.js';
import { surface } from './surfaces.js';
import { Post } from './Post.js';
import { Around } from './Around.js';
import { outdoors, roomful } from '../resort/skins.js';
import { TERRACE } from '../resort/runs.js';

export const VILLAGE_SUN = new THREE.Vector3(0.58, 0.28, 0.75).setLength(95); // about as low as the disc you see
const PORTRAIT_SUN = new THREE.Vector3(0.58, 0.36, 0.75).setLength(95);        // a little higher for the title, where it is on her face

// Three scatters its shadow samples at random, which shows as dots on bare snow once the edge is soft. Nine in an even square blend cleanly.
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace(/(getShadow\( sampler2DShadow[\s\S]*?)float phi = [\s\S]*?\) \* 0\.2;/, `$1
  shadow = 0.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) shadow += (i == 0 ? 2.0 : 1.0) * (j == 0 ? 2.0 : 1.0) * texture(shadowMap, vec3(shadowCoord.xy + vec2(i, j) * radius, shadowCoord.z));
  shadow /= 16.0;`);

const SPOT = new THREE.Vector3(1, TERRACE.y + 3, TERRACE.z + 78); // the middle of the village, a little above people's heads
const _warm = new THREE.Color(0xeae2ea);

export class SceneRenderer {
  constructor(canvas, slope) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.scale = Math.min(window.devicePixelRatio, 2);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x9aa3bd, 90, 1900);

    this.camera = new THREE.PerspectiveCamera(65, 1, 0.3, 14000);

    this.scene.add(new THREE.HemisphereLight(new THREE.Color(0.40, 0.56, 0.95), new THREE.Color(0.66, 0.62, 0.68), 1.4));
    const sun = new THREE.DirectionalLight(SUN_COLOR, 6.6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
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
    this.post = new Post(this.renderer, SUN);
    this.slow = 0;
    this.forests = [];                                  // see Trees.js
    this.picture = 'auto';
    this.air = 0; this.around = new Around();
    this.room = null;                                   // the scene to draw instead, when she is in a building
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  /** On the slope the shadow is small and sharp and the sun skims the snow; the village needs a higher sun, and shade as `wide` as itself. `close` warms the fill for a portrait. */
  light(village, wide = village, close = 0) {
    if (this.close !== close) { this.close = close; this.fill.intensity = 2.6 + 2 * close; this.fill.color.set(0xa9c2ff).lerp(_warm, close); }
    if (village === this.lit && wide === this.wide) return;
    this.lit = village; this.wide = wide;
    const c = this.sun.shadow.camera, mix = THREE.MathUtils.lerp, w = mix(15, 42, wide);
    c.left = c.bottom = -w; c.right = c.top = w; c.far = mix(90, 190, village);
    c.updateProjectionMatrix();
    this.sun.shadow.normalBias = mix(0.015, 0.09, wide);
    this.sunOffset = this.slopeSun.clone().lerp(PORTRAIT_SUN.clone().lerp(VILLAGE_SUN, wide), village);
    this.air = wide;                                    // the haze between the houses, and the beams of sun in it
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
    this.post.resize(this.renderer.domElement.width, this.renderer.domElement.height);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /** 'auto' starts sharp and gives way if it has to; 'sharp' and 'fast' stay as they are. */
  setPicture(how) {
    this.picture = how; this.slow = 0; this.post.fine = how !== 'fast';
    this.scale = how === 'fast' ? 0.6 : Math.min(window.devicePixelRatio, 2);
    this.resize();
  }

  /** On a slower graphics card, give up sharpness before smoothness. */
  watchSpeed() {
    const now = performance.now(), dt = (now - (this.last ?? now)) / 1000;
    this.last = now;
    if (dt > 1.5) return; // a pause, such as another tab or the lab, not a slow frame
    this.slow = dt > 1 / 42 ? this.slow + dt : Math.max(0, this.slow - 2 * dt);
    if (this.picture !== 'auto' || this.slow < 2.5 || this.scale <= 0.6) return;
    this.slow = 0;
    if (this.post.fine && this.scale <= 1) { this.post.fine = false; return; } // first the shade where things touch
    this.scale = Math.max(0.6, this.scale * 0.8);
    this.resize();
  }

  render(dt = 0) {
    this.watchSpeed();
    if (this.room) { this.post.render(this.room, this.camera, null, 0, { reach: 0.5, dark: 0.95 }); return; } // indoors: a world of its own, and no sun
    this.scenery.update(dt); for (const f of this.forests) f.update(this.camera.position);
    if (this.air > 0.99 && !this.around.on && this.around.step(this.renderer, this.scene, SPOT, { shadows: false })) outdoors(this.around, SPOT);
    this.post.render(this.scene, this.camera, this.sun, this.air);
  }

  /** What the shiny things in a room mirror, taken as she goes in. */
  roomLook(room, scene, hide) { roomful(room.around ??= new Around().all(this.renderer, scene, new THREE.Vector3(0, TERRACE.y + 1.5, TERRACE.z), { hide }), room); }
}
