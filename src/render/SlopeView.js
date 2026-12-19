import * as THREE from 'three';

/** Plain grey slope. A faint grid is drawn on it so speed is readable. */
export function createSlopeView(slope) {
  const { width, length, thickness } = slope.cfg;

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#9a9a9a';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#8e8e8e';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(width / 4, length / 4);
  tex.anisotropy = 8;

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, thickness, length),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.95 }),
  );
  mesh.position.copy(slope.center);
  mesh.quaternion.copy(slope.rotation);
  mesh.receiveShadow = true;
  return mesh;
}
