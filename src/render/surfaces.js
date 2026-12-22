import * as THREE from 'three';
import { HAZE_GLSL } from './Scenery.js';

/**
 * What the things on the mountain are made of: stone, planks, bark, steel, chipped paint, snow lying on them. No pictures: every
 * pixel works out its own colour and height, in metres, so a big rock has more grain and not bigger grain. Detail finer than a pixel fades out.
 */
export const HEAD = `${HAZE_GLSL}
  varying vec3 vP; varying vec2 vRun; varying float vOwn;
  float sH(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float sN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 o = vec2(0, 1);
    return mix(mix(mix(sH(i), sH(i + o.yxx), f.x), mix(sH(i + o.xyx), sH(i + o.yyx), f.x), f.y), mix(mix(sH(i + o.xxy), sH(i + o.yxy), f.x), mix(sH(i + o.xyy), sH(i + o.yyy), f.x), f.y), f.z); }
  float seen(float size, float px) { return 1.0 - smoothstep(0.25, 0.8, px / size); }
  float vein(float n, float w) { return 1.0 - smoothstep(0.0, w, abs(n - 0.5)); }
  vec3 bumped(vec3 n, float h) { // the surface tips the way its height rises
    vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), a = cross(sy, n), b = cross(n, sx); float det = dot(sx, a);
    return normalize(abs(det) * n - sign(det) * (dFdx(h) * a + dFdy(h) * b));
  }
  vec3 mirrored(vec3 r) { return mix(vec3(0.62, 0.60, 0.66) * mix(uAir[4].rgb, uAir[3].rgb, 0.45), mix(hazeColor(r) * 1.1, uAir[2].rgb, smoothstep(0.05, 0.7, r.y)), smoothstep(-0.12, 0.06, r.y)); } // snow below, sky above
`;
// Each sets col, rough, metal and h (m), and how readily snow stays on it.
const KINDS = {
  stone: `
    float big = sN(P * 0.9), mid = sN(P * 3.1 + 7.0), bands = sN(vec3(P.y * 5.0 + 2.5 * big + 0.8 * P.x, P.x * 0.5, P.z * 0.5));
    float chip = abs(sN(P * 6.5) - 0.5) * 2.0, fine = sN(P * 24.0), grit = sN(P * 85.0);
    float crack = vein(sN(P * 1.7 + 0.35 * mid + 19.0), 0.016) * smoothstep(0.45, 0.6, sN(P * 1.3 + 3.0)) * seen(0.05, px);
    col = mix(vec3(0.060, 0.058, 0.062), vec3(0.205, 0.178, 0.156), clamp(0.55 * bands + 0.45 * mid, 0.0, 1.0)) * (0.8 + 0.4 * mix(0.5, fine, seen(0.04, px))) * (0.85 + 0.3 * mix(0.5, grit, seen(0.012, px)));
    col = mix(col, vec3(0.15, 0.155, 0.07), 0.55 * smoothstep(0.66, 0.8, sN(P * 4.3 + 40.0)) * smoothstep(0.4, 0.6, fine)); // lichen
    col *= 1.0 - 0.75 * crack; rough = 0.9 - 0.15 * bands; keep = 1.0;
    h = 0.045 * mid + 0.035 * chip * seen(0.15, px) + 0.008 * fine * seen(0.04, px) + 0.0016 * grit * seen(0.012, px) - 0.008 * crack;`,
  wood: `
    vec3 g = GRAIN; float bend = sN(vec3(g.x * 1.4, g.yz * 3.0)), knot = smoothstep(0.80, 0.9, sN(vec3(g.x * 3.2, g.yz * 9.0)));
    float line = sN(vec3(g.x * 1.6, g.yz * 85.0 + 7.0 * bend + 5.0 * knot)), hair = sN(vec3(g.x * 9.0, g.yz * 260.0)), split = smoothstep(0.73, 0.80, sN(vec3(g.x * 0.8 + 5.0, g.yz * 42.0 + 3.0 * bend))) * seen(0.02, px);
    col = mix(vec3(0.115, 0.078, 0.052), vec3(0.235, 0.172, 0.125), mix(0.5, line, seen(0.012, px))) * (0.8 + 0.4 * sH(vec3(vOwn, 3.0, 1.0)));
    col = mix(col, vec3(0.20, 0.19, 0.18), 0.25 + 0.5 * smoothstep(0.35, 0.7, sN(vec3(g.x * 0.9, g.yz * 6.0) + 11.0))); // gone grey in the weather
    col *= (1.0 - 0.7 * split) * (1.0 - 0.45 * knot) * (0.88 + 0.24 * mix(0.5, hair, seen(0.004, px))); rough = 0.92; keep = 0.55;
    h = 0.0035 * line * seen(0.012, px) + 0.001 * hair * seen(0.004, px) - 0.006 * split;`,
  bark: `
    float bend = sN(vec3(vRun * vec2(1.3, 4.0), 2.0)), ridge = abs(sN(vec3(vRun.x * 3.0, vRun.y * 24.0 + 4.0 * bend, 1.0)) - 0.5) * 2.0, plate = vein(sN(vec3(vRun.x * 9.0, vRun.y * 11.0, 5.0)), 0.07), fine = sN(vec3(vRun * vec2(40.0, 90.0), 3.0));
    float worn = smoothstep(0.90, 0.965, up + 0.07 * (sN(vec3(vRun * vec2(1.5, 20.0), 8.0)) - 0.5)); // where boards have slid along it
    col = mix(vec3(0.040, 0.031, 0.026), vec3(0.150, 0.118, 0.095), mix(0.45, ridge, seen(0.03, px))) * (0.75 + 0.5 * mix(0.5, fine, seen(0.012, px))) * (1.0 - 0.5 * plate * seen(0.03, px));
    float line = sN(vec3(vRun * vec2(1.2, 130.0), 6.0));
    col = mix(col, mix(vec3(0.26, 0.19, 0.125), vec3(0.42, 0.32, 0.22), mix(0.5, line, seen(0.01, px))), worn); rough = mix(0.95, 0.6, worn); keep = 0.8 * (1.0 - worn);
    h = (1.0 - worn) * (0.022 * ridge * seen(0.04, px) - 0.010 * plate * seen(0.03, px) + 0.003 * fine * seen(0.012, px)) + 0.012 * (1.0 - worn) + worn * 0.0012 * line * seen(0.01, px);`,
  rings: `
    vec2 q = (vRun - 0.5) * 0.48; float a = atan(q.y, q.x), r = length(q) * (1.0 + 0.07 * sin(a * 2.0 + 1.0) + 0.03 * sin(a * 5.0)), ring = 0.5 + 0.5 * sin(r * 520.0 + 3.0 * sN(vec3(q * 14.0, 1.0)));
    float split = smoothstep(0.965, 0.995, cos(a * 3.0 + 0.6 + 2.0 * sN(vec3(q * 9.0, 4.0)))) * smoothstep(0.03, 0.08, r);
    col = mix(vec3(0.33, 0.215, 0.12), vec3(0.50, 0.36, 0.22), mix(0.5, ring, seen(0.012, px))) * (1.0 - 0.6 * split) * (0.8 + 0.4 * sN(vec3(q * 60.0, 2.0)));
    col = mix(col, vec3(0.055, 0.042, 0.034), smoothstep(0.212, 0.222, length(q))); rough = 0.9; keep = 0.3; h = 0.0012 * ring * seen(0.012, px) - 0.004 * split;`,
  steel: `
    float brush = sN(vec3(vRun.x * 1.4, vRun.y * 420.0, 1.0)), gouge = smoothstep(0.70, 0.78, sN(vec3(vRun.x * 0.9 + 3.0, vRun.y * 95.0, 4.0))), dull = sN(vec3(vRun * vec2(2.2, 14.0), 9.0));
    float ridden = smoothstep(0.35, 0.9, up); // polished by boards on top, dull and a little rusty below
    col = mix(vec3(0.30, 0.29, 0.29), vec3(0.62, 0.63, 0.65), ridden) * (0.85 + 0.3 * mix(0.5, brush, seen(0.003, px))); col = mix(col, vec3(0.17, 0.085, 0.045), 0.7 * (1.0 - ridden) * smoothstep(0.5, 0.75, dull));
    metal = 0.92; rough = mix(0.62, 0.24, ridden) + 0.15 * (dull - 0.5) + 0.2 * gouge; keep = 0.0;
    h = 0.0002 * brush * seen(0.003, px) - 0.0007 * gouge * seen(0.012, px);`,
  bolt: `col = vec3(0.34, 0.33, 0.33) * (0.7 + 0.6 * sN(P * 120.0)); col = mix(col, vec3(0.20, 0.10, 0.05), smoothstep(0.5, 0.8, sN(P * 40.0 + 3.0))); metal = 0.85; rough = 0.5; keep = 0.0; h = 0.0;`,
  paint: `
    float blot = sN(P * 7.0), speck = sN(P * 46.0), lost = 0.55 * blot + 0.45 * speck + 0.16 * smoothstep(0.3, 1.0, up), bare = smoothstep(0.66, 0.68, lost), rim = smoothstep(0.62, 0.66, lost) - bare;
    float scrape = smoothstep(0.76, 0.80, sN(vec3(P.x * 60.0, P.y * 60.0, P.z * 2.0))) * seen(0.015, px); bare = max(bare, scrape * step(0.45, blot));
    col = diffuseColor.rgb * (0.82 + 0.3 * sN(P * 2.5)); col = mix(col, col * 1.25 + 0.03, rim); col = mix(col, mix(vec3(0.42, 0.42, 0.43), vec3(0.19, 0.095, 0.05), smoothstep(0.45, 0.7, sN(P * 21.0))), bare);
    metal = 0.8 * bare; rough = mix(0.42, 0.55, bare); keep = 0.35; h = -0.0006 * bare * seen(0.02, px) + 0.0004 * speck;`,
  snow: `keep = 9.0;`,
};
const _bySelf = new Map();

/** `grain`: which way the planks run, 'y' or 'z'. `patchy`: snow in lumps with gaps, for the tops of fences. */
export function surface(kind, { color = 0xffffff, grain = 'z', patchy = false } = {}) {
  const key = `${kind}${grain}${patchy}`; if (kind !== 'paint' && _bySelf.has(key)) return _bySelf.get(key);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 1 });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vP; varying vec2 vRun; varying float vOwn;${patchy ? '\nfloat bit(float x) { float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(fract(sin(i * 12.99) * 4375.5), fract(sin((i + 1.0) * 12.99) * 4375.5), f); }' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vRun = uv; vP = position; vOwn = 0.0;
        #ifdef USE_INSTANCING
          vP *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vOwn = fract(dot(instanceMatrix[3].xyz, vec3(0.37, 0.71, 0.53))) * 40.0; vP += vOwn * vec3(1.0, 1.7, 2.3);
        #endif
        ${patchy ? 'float z = (instanceMatrix * vec4(position, 1.0)).z, lies = smoothstep(0.22, 0.5, bit(z * 0.9)) * (0.55 + 0.6 * bit(z * 3.7 + 9.0)); transformed.xy *= vec2(min(lies * 1.5, 1.0), lies); transformed.y -= 0.03 * (1.0 - min(lies * 4.0, 1.0));' : ''}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}`)
      .replace('#include <color_fragment>', `
        vec3 P = vP, col = vec3(0.8), smoothN = normalize(vNormal), wN = (vec4(smoothN, 0.0) * viewMatrix).xyz; float up = wN.y, px = max(length(dFdx(vP)), length(dFdy(vP))), rough = 1.0, metal = 0.0, h = 0.0, keep = 0.0;
        ${KINDS[kind].replaceAll('GRAIN', `P.${grain === 'z' ? 'zxy' : 'yxz'}`)}
        vec3 roughN = bumped(smoothN, h);
        float lodged = 0.75 * up + 0.25 * (vec4(roughN, 0.0) * viewMatrix).y + 0.30 * (sN(P * 5.0 + 3.0) - 0.5) + 0.16 * (sN(P * 19.0) - 0.5) * seen(0.05, px);
        float white = keep > 0.0 ? smoothstep(-0.03, 0.05, lodged - mix(1.02, 0.50, min(keep, 1.0))) : 0.0; ${kind === 'snow' ? 'white = 1.0;' : ''}
        ${kind === 'stone' ? 'white = max(white, smoothstep(0.02, 0.12, 0.13 * (0.5 + 1.2 * sN(P * 3.0)) - vLow)); // blown up against its foot' : ''}
        diffuseColor.rgb = mix(col, vec3(0.80, 0.83, 0.88), white);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(clamp(rough, 0.05, 1.0), 1.0, white);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal * (1.0 - white);')
      .replace('#include <normal_fragment_maps>', `normal = normalize(mix(roughN, bumped(smoothN, 0.018 * sN(P * 9.0) + 0.0022 * sN(P * 70.0) * seen(0.014, px) + 0.012 * white), white));`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse *= mix(1.0, 0.62 + 0.38 * smoothstep(-0.6, 0.6, up), 1.0 - white);
        if (metal > 0.01) { vec3 to = normalize(-vViewPosition), r = (vec4(reflect(to, normal), 0.0) * viewMatrix).xyz; reflectedLight.indirectSpecular += mirrored(normalize(mix(r, wN, rough * 0.6))) * mix(col, vec3(1.0), 0.5 * pow(1.0 - max(dot(normal, -to), 0.0), 5.0)) * metal * (1.0 - white); }`)
      .replace('#include <fog_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb, hazeColor(normalize((vec4(-vViewPosition, 0.0) * viewMatrix).xyz)), hazeAt(length(vViewPosition)));');
    if (kind === 'stone') { // how far above the snow, in metres: rocks sit in it up to a bit below their middle
      sh.vertexShader = sh.vertexShader.replace('varying float vOwn;', 'varying float vOwn, vLow;').replace('vOwn = 0.0;', 'vOwn = 0.0; vLow = position.y + 0.28;').replace('vP += vOwn', 'vLow *= length(instanceMatrix[1].xyz); vP += vOwn');
      sh.fragmentShader = sh.fragmentShader.replace('varying float vOwn;', 'varying float vOwn, vLow;');
    }
  };
  mat.customProgramCacheKey = () => key; _bySelf.set(key, mat); return mat;
}

/** Texture coordinates in metres, for whatever runs along something: `long` by `round`. */
export function metres(geo, long, round) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * long, uv.getY(i) * round); return geo; }
