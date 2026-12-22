/** The evening sun is strong and orange, for the snow's sake: painted wood takes less of it. Lamps and windows shine. */
export function calm(group) {
  group.traverse((o) => {
    if (!o.isMesh || !o.material.vertexColors && !o.material.map) return;
    if (o.material.isMeshBasicMaterial) o.material.color.setRGB(2.3, 1.8, 1.4);
    else if (o.material.isMeshStandardMaterial) o.material.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directDiffuse *= vec3(0.42, 0.50, 0.62);'); };
  });
}
