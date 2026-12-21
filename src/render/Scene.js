import * as THREE from 'three';

export class SceneRenderer {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xb4c8de);
    this.scene.fog = new THREE.Fog(0xb4c8de, 45, 230);

    this.camera = new THREE.PerspectiveCamera(65, 1, 0.1, 1000);

    this.scene.add(new THREE.HemisphereLight(0xcfe0fb, 0xb4c4da, 1.65));
    const sun = new THREE.DirectionalLight(0xfff0dc, 3.6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera;
    sc.left = -15; sc.right = 15; sc.top = 15; sc.bottom = -15; sc.near = 1; sc.far = 80;
    sun.shadow.bias = -0.0005;
    this.sun = sun;
    this.sunOffset = new THREE.Vector3(-26, 17, 5); // low, from the side: it rakes across the snow and shows its shape;
    this.scene.add(sun, sun.target);

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  /** Keep the shadow-casting light centred on what the camera looks at. */
  followSun(target) {
    this.sun.position.copy(target).add(this.sunOffset);
    this.sun.target.position.copy(target);
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
