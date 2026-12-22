import * as THREE from 'three';
import { Scenery, SUN, SUN_ON_SNOW, SUN_COLOR } from './Scenery.js';
import { Post } from './Post.js';

export const VILLAGE_SUN = new THREE.Vector3(0.58, 0.36, 0.75).setLength(95);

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
    this.sun = sun;
    this.sunOffset = this.slopeSun = SUN_ON_SNOW.clone().multiplyScalar(45);
    this.scene.add(sun, sun.target);

    // Fill on whoever stands on the snow. It shines level from up the hill, so it slides over the snow without touching it.
    const fill = new THREE.DirectionalLight(0xa9c2ff, 2.6);
    fill.position.set(-0.5, 0.02, -1);
    this.scene.add(fill);

    this.scenery = new Scenery(this.scene, this.renderer, slope);
    this.post = new Post(this.renderer, SUN);
    this.slow = 0;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  /** On the slope the shadow is small and sharp and the sun skims the snow; the village needs wide shade and a higher sun. */
  light(village) {
    if (village === this.lit) return;
    this.lit = village;
    const c = this.sun.shadow.camera, mix = THREE.MathUtils.lerp, w = mix(15, 42, village);
    c.left = c.bottom = -w; c.right = c.top = w; c.far = mix(90, 190, village);
    c.updateProjectionMatrix();
    this.sun.shadow.normalBias = mix(0.015, 0.09, village);
    this.sunOffset = this.slopeSun.clone().lerp(VILLAGE_SUN, village);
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

  /** On a slower graphics card, give up sharpness before smoothness. */
  watchSpeed() {
    const now = performance.now(), dt = (now - (this.last ?? now)) / 1000;
    this.last = now;
    if (dt > 1.5) return; // a pause, such as another tab or the lab, not a slow frame
    this.slow = dt > 1 / 42 ? this.slow + dt : Math.max(0, this.slow - 2 * dt);
    if (this.slow < 2.5 || this.scale <= 0.6) return;
    this.slow = 0;
    this.scale = Math.max(0.6, this.scale * 0.8);
    this.resize();
  }

  render(dt = 0) {
    this.watchSpeed();
    this.scenery.update(dt);
    this.post.render(this.scene, this.camera);
  }
}
