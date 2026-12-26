import * as THREE from 'three';
import { FLAP } from '../render/air.js';

/**
 * The painted look: big square brush marks over her clothes, hair and board, and an ink line round everything, as if she had a
 * small hand-painted texture. Laid on by the shader over whatever colours she has on, so it follows every outfit, and gone
 * again at the turn of one number.
 */
export const painted = { on: { value: 1 }, lines: new Set(), set(on) { this.on.value = on ? 1 : 0; for (const l of this.lines) l.visible = on; } };

const KINDS = { // cell: m, one square of paint; low, high: how far it goes darker and lighter; tint: how much the colour wanders
  cloth: { cell: 0.0125, low: 0.42, high: 1.1, tint: 0.5, tall: 1 }, hair: { cell: 0.010, low: 0.5, high: 0.8, tint: 0.35, tall: 3.2 },
  folk: { cell: 0.0135, low: 0.55, high: 0.75, tint: 0.3, tall: 1 }, crowd: { cell: 0.0165, low: 0.6, high: 0.6, tint: 0.25, tall: 1 }, // everybody else: a plainer hand than hers
  linen: { cell: 0.0125, low: 0.6, high: 0.9, tint: 0.22, tall: 1 }, // her lab coat: cloth that moves by itself, so its paint goes by where it was cut (`cut`), not where it is
  cotton: { cell: 0.0125, low: 0.68, high: 0.7, tint: 0.14, tall: 1 }, // her T-shirt: what is drawn on it has to stay what it is
  leather: { cell: 0.0105, low: 0.4, high: 1.1, tint: 0.6, tall: 1 }, skin: { cell: 0.0095, low: 0.9, high: 0.1, tint: 0.1, tall: 1 }, board: { cell: 0.0135, low: 0.72, high: 0.3, tint: 0.25, tall: 1 },
};
/** Loose cloth in the wind: pressed flat on the side it comes from, standing off on the other, with folds running along it. The same for the cloth and the line round it, and only ever outward. */
const LOOSE = ['#include <skinning_vertex>', `#include <skinning_vertex>
  #ifdef USE_SKINNING
    float blow = length(uFlap.xyz);
    if (blow > 0.4 && dot(smoothed, smoothed) > 0.5) {
      vec3 out_ = (skinMatrix * vec4(smoothed, 0.0)).xyz; float lee = 0.5 + 0.5 * dot(normalize(mat3(modelMatrix) * out_), uFlap.xyz / blow), hard = 1.0 - exp(-blow / 11.0);
      float run = sin(dot(position, vec3(37.0, 29.0, 33.0)) - uFlap.w) + 0.6 * sin(dot(position, vec3(-21.0, 47.0, 26.0)) - uFlap.w * 1.7 + 2.0);
      transformed += out_ * hard * (0.011 * lee * lee + 0.0052 * (0.25 + 0.75 * lee) * (1.0 + 0.62 * run));
    }
  #endif`];
const kindOf = (o) => (/^HAIR/.test(o.name) ? 'hair' : /BOOT|GLOVE/.test(o.name) ? 'leather' : /EAR|NECK|SKIN|HAND|BODY|LEGS?$/.test(o.name) && !/PANTS/.test(o.name) ? 'skin' : /^SHEET_board/.test(o.material.name) ? 'board' : 'cloth');

/** Whoever is drawn, not lit like a thing: in the picture's fourth number, which tells the finishing touches to go easy on them (render/Post.js). */
const DRAWN = ['#include <dithering_fragment>', '#include <dithering_fragment>\n#ifdef AIR_\n gl_FragColor.rgb += diffuseColor.rgb * vec3(0.085, 0.095, 0.125) * uAir[5].z;\n#endif\n gl_FragColor.a = 0.22; // never lost in the dark'];
export function drawn(material) {
  const before = material.onBeforeCompile, key = before.toString();
  material.onBeforeCompile = (sh, gl) => { before.call(material, sh, gl); sh.fragmentShader = sh.fragmentShader.replace(...DRAWN); };
  material.customProgramCacheKey = () => `drawn-${key}`; return material;
}

/** Her eyes in other colours, for some of the outfits: the iris, and the light at the bottom of it. The last number of the first: whether. */
export const EYES = { iris: { value: new THREE.Vector4(0, 0, 0, 0) }, glow: { value: new THREE.Vector3() }, wear(two) { const { iris, glow } = this; iris.value.w = two ? 1 : 0; if (!two) return; const [a, b] = two.map((h) => new THREE.Color(h)); iris.value.set(a.r, a.g, a.b, 1); glow.value.set(b.r, b.g, b.b); } };
function eyed(material) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.onBeforeCompile = (sh, gl) => { before.call(material, sh, gl); sh.uniforms.uIris = EYES.iris; sh.uniforms.uGlow = EYES.glow; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uIris; uniform vec3 uGlow;').replace('#include <map_fragment>', `#include <map_fragment>
    if (uIris.w > 0.5) { vec3 hers = diffuseColor.rgb; diffuseColor.rgb = mix(diffuseColor.rgb, uIris.rgb, 1.0 - smoothstep(0.03, 0.09, distance(hers, vec3(0.195, 0.069, 0.025)))); diffuseColor.rgb = mix(diffuseColor.rgb, uGlow, 1.0 - smoothstep(0.05, 0.13, distance(hers, vec3(0.584, 0.254, 0.069)))); }`); };
  material.customProgramCacheKey = () => `eyes-${key}`; return material;
}

/** How much snow sticks to her, 0 to 1: on her clothes, her boots, her hair and her board, thickest on what faces up. Nobody else has any. */
export const SNOWED = { value: 0 };
const STUCK = `
      if (uSnowed > 0.004) {
        float up = normalize((vec4(vNormal, 0.0) * viewMatrix).xyz).y; vec2 sq = vPaintP.xy * 38.0 + vPaintP.z * 23.0 + vPaintN.xz;
        float clump = 0.55 * pNoise(sq * 0.55) + 0.3 * pNoise(sq * 1.7 + 11.0) + 0.15 * pHash(floor(sq * 3.2)), lies = clump + 0.34 * up + 0.10;
        float on = smoothstep(1.08 - 0.60 * uSnowed, 1.24 - 0.60 * uSnowed, lies); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.60, 0.68, 0.84), vec3(0.93, 0.95, 0.99), smoothstep(0.35, 0.9, clump + 0.25 * up)), on * 0.95);
      }`;
/**
 * What is only to be seen from close by, by kind: `h` is how high it stands (m, for the light to catch), `tone` what it does to the colour. `q` is
 * where on her in mm, `n1` comes in from about 1.5 m and `n2` from half that. None of it is worked out further off, or on anybody else.
 */
const WEAVE = `vec2 th = q / 1.7; float over = mod(floor(th.x) + floor(th.y), 2.0); vec2 r = abs(fract(th) - 0.5); float yarn = 1.0 - 2.0 * mix(r.x, r.y, over); // over one, under one
        float fold = pNoise(q * 0.045 + 5.0) + 0.5 * pNoise(q * 0.13 + 31.0); h = 0.00016 * yarn * n2 + 0.0011 * fold * n1; tone *= 1.0 + (0.20 * (yarn - 0.5) + 0.10 * (pHash(floor(th)) - 0.5)) * n2 + 0.10 * (fold - 0.75) * n1;`;
const CLOSE = {
  cloth: WEAVE, linen: WEAVE, cotton: WEAVE,
  skin: `float pore = pNoise(q * 1.5) * 0.6 + pNoise(q * 3.1 + 9.0) * 0.4, flush = pNoise(q * 0.035 + 3.0), mole = pHash(floor(q / 21.0) + 7.0); vec2 mq = fract(q / 21.0) - 0.3 - 0.4 * vec2(pHash(floor(q / 21.0) + 1.0), pHash(floor(q / 21.0) + 2.0));
        h = 0.00005 * pore * n2; tone *= mix(vec3(1.0), mix(vec3(0.97, 0.985, 1.0), vec3(1.05, 0.965, 0.94), flush), n1) * (1.0 + 0.07 * (pore - 0.5) * n2); tone *= 1.0 - 0.38 * step(0.965, mole) * (1.0 - smoothstep(0.022, 0.050, length(mq))) * n1;`,
  hair: `vec2 st = vec2(q.x + 2.5 * pNoise(vec2(q.x * 0.10, q.y * 0.030)), q.y); float one = pNoise(vec2(st.x * 1.7, st.y * 0.020)), lock = pNoise(vec2(st.x * 0.42 + 13.0, st.y * 0.012)); h = 0.00030 * one * n2 + 0.0008 * lock * n1; tone *= 1.0 + 0.62 * (one - 0.5) * n2 + 0.50 * (lock - 0.5) * n1;`,
  leather: `vec2 g1 = q * 0.62; float bump = abs(pNoise(g1) - 0.5) * 2.0, crack = abs(pNoise(g1 * 0.32 + 4.0) - 0.5) * 2.0; h = 0.00030 * bump * n2 + 0.0005 * smoothstep(0.0, 0.25, crack) * n1; tone *= 1.0 + 0.22 * (bump - 0.4) * n2 - 0.22 * (1.0 - smoothstep(0.0, 0.10, crack)) * n1;`,
};
/** `folk` geometry says for every corner how bare it is (skin is painted softly) and whose it is, so no two wear the same marks: see `folk` below. */
function brush(material, kind) {
  const near = CLOSE[kind], k = KINDS[kind], before = material.onBeforeCompile, f = (n) => n.toFixed(4);
  material.onBeforeCompile = (sh, gl) => {
    before?.call(material, sh, gl); sh.uniforms.uPainted = painted.on; sh.uniforms.uSnowed = SNOWED;
    if (kind === 'linen') sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 cut;');
    if (kind === 'cloth' || kind === 'cotton') { sh.uniforms.uFlap = FLAP; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 smoothed; uniform vec4 uFlap;').replace(...LOOSE); }
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vPaintP, vPaintN; varying vec2 vPaintWho; ${kind === 'folk' ? 'attribute vec2 paintWho;' : ''}`).replace('#include <begin_vertex>', '#include <begin_vertex>\nvPaintP = ' + (kind === 'linen' ? 'cut' : 'position') + '; vPaintN = normal; vPaintWho = ' + ({ folk: 'paintWho', crowd: 'vec2(0.0, float(gl_InstanceID) * 3.0)' }[kind] ?? 'vec2(0.0)') + ';');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vPaintP, vPaintN; varying vec2 vPaintWho; uniform float uPainted, uSnowed; float pHigh = 0.0;
      float pHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float pNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(pHash(i), pHash(i + vec2(1, 0)), f.x), mix(pHash(i + vec2(0, 1)), pHash(i + 1.0), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      if (uPainted > 0.5) {
        vec3 pn = normalize(vPaintN), pa = abs(pn);
        vec2 puv = pa.y > max(pa.x, pa.z) ? vPaintP.xz + 3.0 : pa.x > pa.z ? vPaintP.zy + 7.0 : vPaintP.xy + 11.0;
        ${kind === 'linen' ? 'puv = vPaintP.xy;' : ''}
        puv = floor(vPaintWho.y + 0.5) * 17.0 + puv / vec2(${f(k.cell)}, ${f(k.cell * k.tall)});
        float fine = 1.0 - smoothstep(0.45, 1.3, max(length(dFdx(puv)), length(dFdy(puv)))); // too far off to see the squares: only the big patches stay
        ${near ? `float px = max(length(dFdx(vPaintP)), length(dFdy(vPaintP))) * 1000.0, n1 = 1.0 - smoothstep(0.7, 1.7, px), n2 = 1.0 - smoothstep(0.25, 0.75, px); // mm to a pixel` : 'const float n1 = 0.0, n2 = 0.0;'}
        vec2 cell = floor(puv), soft = mix(puv, cell, fine); if (n1 > 0.0) { vec2 small = floor(puv * 5.0) / 5.0; soft = mix(soft, small, n1); cell = mix(cell, small, step(0.5, n1)); } // a finer brush
        float patchy = pNoise(soft * 0.115), dab = pNoise(soft * 0.37 + 19.0), grain = pHash(cell + 3.0);
        float light = 0.5 + 0.5 * dot(pn, vec3(0.18, 0.52, 0.83)); // the light the painter had in mind: from the front and above
        float v = 0.78 * light * light + 0.27 * patchy + 0.17 * dab + (0.08 * (grain - 0.5)) * fine - 0.08;
        v = mix(v, (floor(v * 6.0) + 0.5) / 6.0, 0.8 - 0.6 * n1);
        float lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), top = 1.0 + ${f(k.high)} * mix(2.3, 0.38, smoothstep(0.015, 0.22, lum));
        vec3 tone = diffuseColor.rgb * mix(${f(k.low)}, top, smoothstep(0.2, 0.92, v));
        float moss = step(0.60, pNoise(soft * 0.16 + 41.0)) * step(0.42, dab), rust = step(0.70, pNoise(soft * 0.21 + 77.0)) * step(0.5, pHash(cell + 9.0) * fine + 0.5 * (1.0 - fine));
        tone *= mix(vec3(1.0), mix(vec3(0.90, 0.96, 1.14), vec3(1.10, 1.02, 0.90), v), ${f(k.tint)}); // cool where it is dark, warm where it is light
        tone *= mix(vec3(1.0), vec3(0.74, 1.10, 0.88), moss * ${f(0.8 * k.tint)}); tone *= mix(vec3(1.0), vec3(1.34, 0.92, 0.74), rust * ${f(0.7 * k.tint)});
        ${near ? `if (n1 > 0.0) { vec2 q = puv * vec2(${f(k.cell * 1000)}, ${f(k.cell * k.tall * 1000)}); float h = 0.0; ${near} pHigh = h; }` : ''}
        diffuseColor.rgb = mix(tone, diffuseColor.rgb * (0.95 + 0.1 * v), vPaintWho.x);
      }${/cloth|cotton|hair|leather|board/.test(kind) ? STUCK : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>${near ? `
      { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1), hx = dFdx(pHigh), hy = dFdy(pHigh); // the light catches on it
        vec3 lean = sign(det) * (hx * r1 + hy * r2); if (abs(det) > 1e-12) normal = normalize(abs(det) * normal - lean * min(1.0, 0.7 * abs(det) / max(1e-12, length(lean)))); }` : ''}`).replace(...DRAWN);
  };
  material.userData.loose = kind === 'cloth' || kind === 'cotton'; material.customProgramCacheKey = () => `painted-${kind}-${material.name}`;
  return material;
}

/** Normals that agree wherever corners meet, so the line has no gaps at hard edges. */
function smooth(geometry) {
  const p = geometry.attributes.position, n = geometry.attributes.normal, sum = new Map(), keys = new Array(p.count), out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const key = keys[i] = `${Math.round(p.getX(i) * 4000)},${Math.round(p.getY(i) * 4000)},${Math.round(p.getZ(i) * 4000)}`; let s = sum.get(key); if (!s) sum.set(key, s = [0, 0, 0]);
    s[0] += n.getX(i); s[1] += n.getY(i); s[2] += n.getZ(i);
  }
  for (let i = 0; i < p.count; i++) { const [x, y, z] = sum.get(keys[i]), l = Math.hypot(x, y, z) || 1; out[i * 3] = x / l; out[i * 3 + 1] = y / l; out[i * 3 + 2] = z / l; }
  geometry.setAttribute('smoothed', new THREE.BufferAttribute(out, 3));
}
const inked = (loose) => { const ink = new THREE.MeshBasicMaterial({ color: '#0c090d', side: THREE.BackSide }); ink.name = 'INK'; ink.customProgramCacheKey = () => `ink-${loose}`;
ink.onBeforeCompile = (sh) => {
  if (loose) { sh.uniforms.uFlap = FLAP; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uFlap;').replace(...LOOSE); }
  sh.fragmentShader = sh.fragmentShader.replace(...DRAWN);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 smoothed;').replace('#include <begin_vertex>', `#include <begin_vertex>
    vec4 at = vec4(position, 1.0);
    #ifdef USE_INSTANCING
      at = instanceMatrix * at;
    #endif
    transformed += smoothed * clamp(-(modelViewMatrix * at).z * 0.0015, 0.0016, 0.0085);`);
}; return ink; };
const INKS = [inked(false), inked(true)];
/** An ink line round a mesh: the same mesh a hair bigger, inside out and black. It moves with it by itself. */
export function outline(mesh) {
  if (!mesh.geometry.attributes.normal) return null;
  smooth(mesh.geometry); const ink = INKS[+!!mesh.material.userData?.loose];
  let l; if (mesh.isSkinnedMesh) { l = new THREE.SkinnedMesh(mesh.geometry, ink); l.bind(mesh.skeleton, mesh.bindMatrix); } else l = new THREE.Mesh(mesh.geometry, ink);
  if (mesh.isInstancedMesh) { l = new THREE.InstancedMesh(mesh.geometry, ink, mesh.count); l.instanceMatrix = mesh.instanceMatrix; }
  if (mesh.morphTargetInfluences) { l.morphTargetInfluences = mesh.morphTargetInfluences; l.morphTargetDictionary = mesh.morphTargetDictionary; }
  l.name = `INK_${mesh.name}`; l.position.copy(mesh.position); l.quaternion.copy(mesh.quaternion); l.scale.copy(mesh.scale); l.frustumCulled = false; l.visible = painted.on.value > 0.5;
  mesh.parent.add(l); painted.lines.add(l); mesh.ink = l; return l;
}
export function erase(mesh) { const l = mesh?.ink; if (!l) return; l.removeFromParent(); painted.lines.delete(l); mesh.ink = null; }

/** Paint a whole model of hers. Her face stays: it is painted already. */
export function paint(...roots) {
  const meshes = new Set(), made = {};
  for (const r of roots) r?.traverse((o) => { if (o.isMesh && o.material.name.startsWith('SHEET_') && !o.ink) meshes.add(o); });
  for (const o of meshes) {
    if (o.material.name !== 'SHEET_face') {
      const kind = kindOf(o); if (o.material.name.startsWith('SHEET_board')) brush(o.material, kind);
      else { const was = o.material; o.material = made[kind] ??= brush(Object.assign(was.clone(), { onBeforeCompile: was.onBeforeCompile }), kind); }
      o.material.needsUpdate = true;
    } else { eyed(drawn(o.material)); o.material.needsUpdate = true; }
    outline(o);
  }
}
/** Marks a person's geometry for the `folk` brush, from the pieces it was joined out of. */
export function folk(geometry, pieces, who) {
  const out = new Float32Array(geometry.attributes.position.count * 2); let i = 0;
  for (const g of pieces) for (let n = g.attributes.position.count; n--; i++) { out[i * 2] = g.userData.bare ? 1 : 0; out[i * 2 + 1] = who; }
  geometry.setAttribute('paintWho', new THREE.BufferAttribute(out, 2));
}
export { brush };
