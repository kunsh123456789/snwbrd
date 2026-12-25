import * as THREE from 'three';
import { HEAD } from '../render/surfaces.js';
import { AROUND_GLSL, surround, surroundings } from '../render/Around.js';
import { TERRACE } from './runs.js';

/** What the village is made of, told by the colour a thing was given. All of it is one material, so a house stays one drawing. */
export const KIND = { paint: 0, wood: 1, stone: 2, snow: 3, plaster: 4, iron: 5, cloth: 6, leather: 7, tile: 8, leaf: 9, ice: 10, glass: 11, end: 12, bark: 13, straw: 14, metal: 15, concrete: 16, board: 17, sheet: 18, net: 19, water: 24, rim: 23, ember: 25, fur: 26, enamel: 27, card: 28, window: 20, hall: 21, lamp: 22 };
const BY = {};
const say = (kind, list) => { for (const c of list.split(' ')) BY[`#${c}`] = kind; };
say('wood', '7a5236 4c3527 8f6340 4a3022 966a45 c9a274 a5674b 925a42 4a2f22 6b4530 8a4a2e 6b4a34 7b4a2f 6d4427 8f6847 96704f 8a6547 5d3723 6b4a30 7b4a2c 6b3f2a');
say('stone', '77757c 837a72 8d8276 756d68 9a8d7c 6b6663 9c8468 a5583c'); say('concrete', '8d8f94 a5968a a08c7f 8d7a6e 7c716b'); say('plaster', 'dccba6 d6c7ab c9a878 b58f63');
say('iron', '30363e 23262c 4a5663 2c343d 59636d 39434d 5d6873 8a949e d5d9de 58636f 1c1f24'); say('snow', 'eef2f6'); say('ice', 'cfe2f2'); say('leaf', '2f5540'); say('straw', 'd8b45a a8782e'); say('bark', '3b2a20');
const PANES = new Set(['#34495a', '#33424f', '#a9d3e6', '#9fc3d4', '#2b3440']), LIT = new Set(['#ffc873', '#ffd89a', '#ffd79a']);
export function kindOf(color, mat = 'matte') {
  if (mat === 'glow') return LIT.has(color) ? 'window' : 'lamp';
  if (PANES.has(color)) return 'glass';
  if (mat === 'metal') return BY[color] === 'iron' ? 'iron' : 'metal';
  return BY[color] ?? 'paint';
}

const VERT = ['varying vec3 vP; varying vec2 vRun; varying float vOwn; varying float vKind; varying vec2 vSpan; attribute vec4 run; attribute vec2 span;',
  `vP = position; vRun = run.xy; vOwn = run.z; vKind = run.w; vSpan = span;
   #ifdef USE_INSTANCING
     vP += fract(dot(instanceMatrix[3].xyz, vec3(0.37, 0.71, 0.53))) * vec3(40.0, 70.0, 90.0); vOwn = fract(vOwn + dot(instanceMatrix[3].xyz, vec3(0.37, 0.71, 0.53)));
   #endif`];
const AT = `vec4 at4 = vec4(position, 1.0);
   #ifdef USE_INSTANCING
     at4 = instanceMatrix * at4;
   #endif
   vAt = (modelMatrix * at4).xyz;`;
const MORE = `varying float vKind; varying vec2 vSpan;
  float grey(vec3 c) { return dot(c, vec3(0.30, 0.59, 0.11)); }
  vec3 dull(vec3 c, float k) { return mix(c, grey(c) * vec3(1.06, 1.0, 0.93), k); }`;

/** Rooms are lit by lamps and have a ceiling: how wide, high and deep the one she is in is. */
/** Lily's rooms: `uLab` is the middle of the floor (x, y), half the width, and where the back wall is; `uLab2` the ceiling, the time, and how far eyes are used to the warm light. */
const HOME = () => ({ ...surroundings(), uLab: { value: new THREE.Vector4(0, 0, 3.8, -2.3) }, uLab2: { value: new THREE.Vector4(3.05, 0, 0.5, 0) } });
/** What is all round, for the shiny things outside and in the building she is in. */
const OUT = surroundings(), IN = surroundings();
export const outdoors = (around, at) => surround(OUT, around, at);
export const roomful = (around, r) => surround(IN, around, new THREE.Vector3(0, TERRACE.y + 1.5, TERRACE.z), new THREE.Vector3(-r.w / 2, TERRACE.y, TERRACE.z - r.d / 2), new THREE.Vector3(r.w / 2, TERRACE.y + (r.vault ? r.h + r.vault : r.h), TERRACE.z + r.d / 2));
export const uRoom = { value: new THREE.Vector4(8, 3, 8, 0) };

const SOLID = (inside) => `
  vec3 P = vP, base = diffuseColor.rgb, col = base, smoothN = normalize(vNormal), wN = (vec4(smoothN, 0.0) * viewMatrix).xyz; vec2 q = vRun, gap = vSpan - abs(vRun);
  float up = wN.y, px = max(length(dFdx(vP)), length(dFdy(vP))), rough = 0.8, metal = 0.0, h = 0.0, keep = 0.0, e = min(gap.x, gap.y), white = 0.0, sheen = 0.0, fine = 0.0; int kind = int(vKind + 0.5);
  float own = floor(vOwn * 2048.0 + 0.5) / 2048.0 * 37.0, edge = 1.0 - smoothstep(0.0, 0.02, e);
  if (kind == 1 || kind == 17) { // planks and beams; 17 is painted ones
    vec2 g = q + vec2(own * 3.1, own * 1.7); float bend = sN(vec3(g.x * 1.1, g.y * 3.0, own)), knot = smoothstep(0.83, 0.92, sN(vec3(g.x * 2.6, g.y * 9.0, own + 4.0)));
    float line = sN(vec3(g.x * 1.3, g.y * 78.0 + 8.0 * bend + 5.0 * knot, 1.0)), wide = sN(vec3(g.x * 0.7, g.y * 21.0 + 6.0 * bend, 2.0)), hair = sN(vec3(g.x * 8.0, g.y * 240.0, 3.0)); fine = seen(0.013, px);
    float split = smoothstep(0.76, 0.82, sN(vec3(g.x * 0.7 + 5.0, g.y * 38.0 + 3.0 * bend, 4.0))) * seen(0.02, px) * ${inside ? '0.35' : '1.0'};
    if (kind == 1) {
      col = dull(base, ${inside ? '0.34' : '0.42'}) * (0.74 + 0.52 * vOwn) * mix(0.72, 1.22, 0.55 * mix(0.5, line, fine) + 0.45 * mix(0.5, wide, seen(0.05, px)));
      ${inside ? '' : 'col = mix(col, vec3(grey(col) * 1.25 + 0.015), 0.42 * smoothstep(0.38, 0.75, sN(vec3(g.x * 0.6, g.y * 4.0, 7.0)))); // gone grey in the weather'}
      col *= (1.0 - 0.62 * split) * (1.0 - 0.42 * knot) * (0.9 + 0.2 * mix(0.5, hair, seen(0.004, px))); rough = ${inside ? '0.46 + 0.22 * line' : '0.86'}; keep = 0.5;
    } else { // where the paint has gone the wood shows
      float gone = smoothstep(0.80, 0.85, 0.6 * sN(vec3(g.x * 2.0, g.y * 26.0, 8.0)) + 0.4 * sN(P * 9.0) + 0.10 * edge) * ${inside ? '0.3' : '0.85'};
      col = mix(dull(base, 0.22) * (0.90 + 0.16 * vOwn) * (0.93 + 0.14 * mix(0.5, line, fine)), vec3(0.19, 0.15, 0.12) * (0.7 + 0.6 * line), gone); rough = mix(0.6, 0.9, gone); keep = 0.45;
    }
    h = 0.0024 * line * fine + 0.0007 * hair * seen(0.004, px) - 0.005 * split; col *= mix(1.0, 0.42 + 0.58 * smoothstep(0.0, 0.016, e), seen(0.03, px)); // the dark joint between two boards
  } else if (kind == 12) { // sawn across
    vec2 c = q + vec2(0.05, -0.12) * (vOwn - 0.3); float r = length(c) * (1.0 + 0.05 * sin(atan(c.y, c.x) * 3.0 + own)), ring = 0.5 + 0.5 * sin(r * 430.0 + 3.0 * sN(vec3(q * 14.0, own)));
    col = dull(max(base, vec3(0.09, 0.055, 0.035)) * 1.35, 0.35) * mix(0.75, 1.1, mix(0.5, ring, seen(0.014, px))) * (0.8 + 0.4 * sN(vec3(q * 60.0, own))); float at = atan(c.y, c.x); col *= 1.0 - 0.5 * smoothstep(0.97, 0.995, cos(at * 2.0 + own)) * smoothstep(0.02, 0.06, r); rough = 0.92; keep = 0.3;
  } else if (kind == 13) {
    float ridge = abs(sN(vec3(q.x * 3.0, q.y * 22.0 + 3.0 * sN(vec3(q * vec2(1.3, 4.0), 2.0)), own)) - 0.5) * 2.0, plate = vein(sN(vec3(q.x * 9.0, q.y * 11.0, 5.0)), 0.07);
    col = mix(vec3(0.045, 0.034, 0.028), vec3(0.16, 0.125, 0.10), mix(0.45, ridge, seen(0.03, px))) * (1.0 - 0.5 * plate * seen(0.03, px)); rough = 0.95; keep = 0.7; h = 0.02 * ridge * seen(0.04, px) - 0.008 * plate * seen(0.03, px);
  } else if (kind == 2) { // laid stone: courses, each with joints of its own. A small piece is one stone
    vec2 at = q + vSpan; float tall = 2.0 * vSpan.y / max(1.0, floor(2.0 * vSpan.y / 0.31 + 0.5)); if (vSpan.x > 50.0) { at = vec2(0.4); tall = 50.0; }
    float row = floor(at.y / tall), own2 = own + row * 7.3, wide = (vSpan.x > 0.36 && vSpan.x < 50.0) ? 0.62 : 99.0, x = at.x / wide + sH(vec3(own2, 1.0, 2.0)) * step(wide, 50.0), cell = floor(x), a = 0.32 * (sH(vec3(cell, own2, 5.0)) - 0.5), b = 0.32 * (sH(vec3(cell + 1.0, own2, 5.0)) - 0.5);
    float left = (x - cell - a) * wide; if (left < 0.0) { cell -= 1.0; left = -left; } else left = min(left, (cell + 1.0 + b - x) * wide); if (left < 0.0) { cell += 1.0; left = -left; }
    float joint = min(vSpan.x > 50.0 ? 9.0 : left, min(at.y - row * tall, (row + 1.0) * tall - at.y)) + 0.012 * (sN(P * 16.0) - 0.5), t = sH(vec3(cell, own2, 9.0)), mid = sN(P * 4.0 + t * 20.0), grit = sN(P * 80.0), lump = sN(P * 17.0); fine = seen(0.03, px);
    col = dull(base, 0.35) * (0.62 + 0.62 * t) * (0.75 + 0.5 * mid) * mix(vec3(1.04, 0.98, 0.90), vec3(0.92, 0.98, 1.06), sH(vec3(t, 3.0, 4.0))) * (0.82 + 0.36 * mix(0.5, lump, seen(0.05, px))) * (0.86 + 0.28 * mix(0.5, grit, seen(0.012, px)));
    float mortar = 1.0 - smoothstep(0.008, 0.018, joint); col = mix(col, vec3(0.17, 0.155, 0.14) * (0.8 + 0.4 * grit), mortar * fine); rough = 0.93; keep = 0.85 * (1.0 - mortar);
    h = (0.022 * smoothstep(0.0, 0.05, joint) + 0.012 * mid) * seen(0.05, px) + 0.006 * lump * seen(0.05, px) + 0.0014 * grit * seen(0.012, px);
  } else if (kind == 16) {
    float big = sN(P * 1.3), grit = sN(P * 90.0), hole = smoothstep(0.80, 0.86, sN(P * 30.0)) * seen(0.03, px)${inside === 'lab' ? ' * 0.16' : ''}; col = dull(base, 0.45) * (0.7 + 0.45 * big) * (0.85 + 0.3 * mix(0.5, grit, seen(0.012, px))) * (1.0 - 0.45 * hole); rough = 0.94; keep = 0.5; h = 0.0012 * grit * seen(0.012, px) - 0.004 * hole;
  } else if (kind == 4) { // plaster, put on by hand
    float sweep = sN(vec3(P.x + P.z, P.y, P.x - P.z) * vec3(3.0, 5.0, 3.0) + 2.0 * sN(P * 2.0)), small = sN(P * 26.0), grit = sN(P * 110.0), cloud = sN(P * 0.8 + 5.0);
    col = dull(base, ${inside ? '0.42' : '0.20'}) * (0.84 + 0.22 * cloud) * (0.93 + 0.14 * mix(0.5, small, seen(0.04, px))) * (0.95 + 0.1 * mix(0.5, grit, seen(0.01, px))); float crack = vein(sN(P * 1.1 + 0.3 * small + 30.0), 0.006) * smoothstep(0.62, 0.75, sN(P * 0.7 + 9.0)) * seen(0.02, px); col *= 1.0 - 0.35 * crack;
    ${inside ? '' : 'float streak = smoothstep(0.55, 0.85, sN(vec3((P.x + P.z) * 5.0, P.y * 0.35, 3.0))); col *= 1.0 - 0.16 * streak;'} rough = 0.92; h = 0.004 * sweep * seen(0.15, px) + 0.0016 * small * seen(0.03, px) + 0.0004 * grit * seen(0.01, px);
  } else if (kind == 5 || kind == 15) { // painted iron, and bare metal
    float blot = sN(P * 6.0 + own), speck = sN(P * 60.0), rust = kind == 5 ? smoothstep(0.66, 0.80, 0.55 * blot + 0.35 * speck + 0.12 * edge) * ${inside ? '0.15' : '0.75'} : 0.0, brush = sN(vec3(q.x * 2.0, q.y * 300.0, own));
    col = dull(base, 0.15) * (0.85 + 0.3 * blot); if (kind == 15) col *= 0.88 + 0.24 * mix(0.5, brush, seen(0.004, px)); col = mix(col, col * 1.5 + 0.02, edge * seen(0.02, px) * 0.6); col = mix(col, vec3(0.15, 0.07, 0.035) * (0.6 + 0.8 * speck), rust);
    metal = mix(kind == 5 ? 0.35 : 0.85, 0.05, rust); rough = mix(kind == 5 ? 0.46 : 0.30 + 0.12 * blot, 0.9, rust); keep = kind == 5 ? 0.4 : 0.0; h = 0.0004 * speck * seen(0.015, px) * (1.0 + 3.0 * rust);
  } else if (kind == 18) { // folded sheet metal, painted, its ribs upright
    float w = (abs(wN.x) > abs(wN.z) ? P.z : P.x) / 0.24, f = abs(fract(w) - 0.5) * 2.0, rib = smoothstep(0.30, 0.45, f) - smoothstep(0.75, 0.9, f) * 0.4, seam = smoothstep(0.985, 1.0, abs(fract(P.y / 1.4) - 0.5) * 2.0), blot = sN(P * 1.7), run2 = smoothstep(0.5, 0.85, sN(vec3((P.x + P.z) * 7.0, P.y * 0.5, 2.0)));
    col = dull(base, 0.24) * (0.80 + 0.28 * blot) * (1.0 - 0.22 * run2) * (1.0 - 0.45 * seam * seen(0.05, px)) * mix(1.0, 0.72 + 0.4 * rib, seen(0.12, px)); col = mix(col, vec3(0.15, 0.075, 0.04), 0.7 * smoothstep(0.72, 0.84, 0.6 * sN(P * 5.0) + 0.4 * sN(P * 40.0) + 0.12 * edge)); metal = 0.15; rough = 0.45 + 0.2 * blot; h = up > 0.5 ? 0.0 : 0.013 * rib * seen(0.09, px);
  } else if (kind == 19) { // a net: cords, and holes between them
    vec2 n = abs(fract(vec2(q.x + q.y, q.x - q.y) / 0.11) - 0.5) * 2.0; float cord = max(n.x, n.y), far = seen(0.09, px); if (cord < 0.72 && far > 0.02 && e > 0.03 && sH(vec3(gl_FragCoord.xy, 1.0)) < far) discard; col = dull(base, 0.2) * mix(0.8, 0.6 + 0.5 * cord, far); rough = 0.9;
  } else if (kind == 24) { // warm water, lit from below
    float t = uRoom.w; float a = sN(vec3(P.xz * 1.6, t * 0.5)), b = sN(vec3(P.xz * 4.3 + 9.0, t * 0.9)), web = vein(sN(vec3(P.xz * 2.6 + 0.8 * a, t * 0.6)), 0.09);
    col = mix(vec3(0.02, 0.20, 0.24), vec3(0.06, 0.40, 0.44), a) + 0.10 * web; rough = 0.08; h = 0.05 * a + 0.018 * b; sheen = 0.0;
  } ${inside === 'lab' ? `else if (kind == 25) { // charcoal, alight in its cracks
    float crack = vein(sN(P * 26.0), 0.10), breath = 0.55 + 0.45 * sN(vec3(P.xz * 7.0, uLab2.y * 0.7)); col = vec3(0.035, 0.028, 0.026) + 0.10 * smoothstep(0.55, 0.9, sN(P * 40.0)) * max(up, 0.0); rough = 0.95; h = -0.01 * crack;
    totalEmissiveRadiance += (vec3(2.6, 0.55, 0.05) * crack + vec3(0.75, 0.10, 0.01)) * breath * smoothstep(0.75, 0.2, own / 37.0);
  } else if (kind == 26) { // fur, lying one way
    float lie = 3.0 * sN(P * 2.5), a = sN(vec3(P.x * 26.0 + lie * 3.0, P.y * 40.0, P.z * 95.0)), b = sN(vec3(P.x * 70.0 + lie * 6.0, P.y * 60.0, P.z * 260.0)), tuft = sN(P * vec3(9.0, 9.0, 15.0)); fine = seen(0.012, px);
    col = dull(base, 0.2) * (0.62 + 0.30 * tuft + 0.38 * mix(0.5, 0.5 * a + 0.5 * b, fine)); rough = 1.0; sheen = 0.5; h = (0.010 * a + 0.004 * b) * fine + 0.018 * tuft;
  } else if (kind == 27) { float cloud = sN(P * 2.2); col = dull(base, 0.35) * (0.93 + 0.10 * cloud); rough = 0.13; h = 0.0006 * cloud; sheen = 0.0; }
  else if (kind == 28) {
    float fibre = sN(vec3(q.x * 40.0, q.y * 160.0, own)), wave = 0.5 + 0.5 * sin(q.x * 620.0), stain = sN(P * 4.0 + own); col = dull(base, 0.22) * (0.80 + 0.22 * stain) * (0.93 + 0.14 * mix(0.5, fibre, seen(0.008, px))) * (0.97 + 0.05 * wave * seen(0.006, px)); col = mix(col, col * 0.72, edge * 0.6); rough = 0.95; h = 0.0006 * wave * seen(0.008, px) + 0.004 * stain;
  }` : ''} else if (kind == 6) { // woven
    vec2 w = q * ${inside === 'lab' ? '640.0' : '210.0'}; float knit = mix(0.5, 0.5 + 0.5 * sin(w.x) * sin(w.y), seen(${inside === 'lab' ? '0.0035' : '0.012'}, px)), nap = sN(P * 34.0), fold = sN(P * 5.0 + own);
    col = dull(base, 0.34) * (0.82 + 0.28 * knit) * (0.80 + 0.26 * fold) * (0.88 + 0.24 * mix(0.5, nap, seen(0.03, px))); rough = 1.0; sheen = 0.35; h = 0.0012 * knit * seen(0.012, px) + 0.006 * fold + 0.0015 * nap * seen(0.03, px);
  } else if (kind == 7) {
    float crease = vein(sN(P * 11.0 + 2.0 * sN(P * 3.0)), 0.05), grain = vein(sN(P * 95.0), 0.16), worn = sN(P * 3.2 + 8.0); col = dull(base, 0.2) * (0.70 + 0.55 * worn) * (1.0 - 0.28 * crease * seen(0.02, px)) * (1.0 - 0.2 * grain * seen(0.01, px)); rough = 0.42 + 0.2 * worn; h = -0.0022 * crease * seen(0.02, px) - 0.0005 * grain * seen(0.01, px) + 0.008 * sN(P * 4.0);
  } else if (kind == 8) {
    float cloud = sN(P * 3.0 + own), speck = sN(P * 55.0); col = dull(base, 0.38) * (0.74 + 0.26 * vOwn + 0.18 * cloud) * (0.92 + 0.16 * mix(0.5, speck, seen(0.015, px))); col *= 0.5 + 0.5 * smoothstep(0.0, 0.012, e); rough = 0.24 + 0.2 * cloud; h = 0.0004 * cloud;
  } else if (kind == 9) {
    float n1 = sN(P * 38.0), n2 = sN(P * vec3(120.0, 50.0, 120.0)); col = dull(base, 0.1) * (0.35 + 1.0 * mix(0.5, n1, seen(0.03, px)) * (0.5 + mix(0.5, n2, seen(0.01, px)))); rough = 0.95; keep = 0.7; h = 0.02 * n1 * seen(0.03, px) + 0.004 * n2 * seen(0.01, px);
  } else if (kind == 14) {
    float a = sN(vec3(q.x * 9.0, q.y * 150.0, own)), b = sN(vec3(q.x * 120.0 + q.y * 60.0, q.y * 14.0, own)); col = dull(base, 0.3) * (0.5 + 0.9 * mix(0.5, max(a, b * 0.9), seen(0.01, px))); rough = 1.0; keep = 0.3; h = 0.006 * max(a, b) * seen(0.01, px);
  } else if (kind == 10) { col = vec3(0.55, 0.68, 0.80); rough = 0.12; sheen = 1.2; }
  else if (kind == 11) { col = vec3(0.012, 0.016, 0.022); rough = 0.06; float hang = smoothstep(0.62, 0.66, abs(q.x) / max(vSpan.x, 0.01) + 0.05 * sin(q.x * 60.0)); if (vOwn > 0.35 && vSpan.x < 2.0) col = mix(col, vec3(0.16, 0.15, 0.14) * (0.7 + 0.3 * sin(q.x * 70.0)), hang); h = 0.0015 * sN(P * 1.3); }
  else if (kind == 3) white = 1.0;
  else { // paint, plastic, whatever else
    float blot = sN(P * 5.0 + own), speck = sN(P * 48.0); col = dull(base, 0.16) * (0.86 + 0.24 * blot); float chip = smoothstep(0.78, 0.82, 0.5 * speck + 0.3 * blot + 0.28 * edge) * step(e, 50.0) * ${inside ? '0.25' : '0.8'} * seen(0.02, px); col = mix(col, vec3(0.20, 0.17, 0.15), chip); col *= 1.0 - 0.10 * smoothstep(0.5, 0.8, sN(vec3(P.x * 4.0, P.y * 0.6, P.z * 4.0))); rough = mix(0.48, 0.85, chip); keep = 0.35; h = 0.0004 * speck * seen(0.02, px) - 0.0006 * chip;
  }
  vec3 bent = smoothN; float round = min(0.014, 0.35 * min(vSpan.x, vSpan.y)) * (kind == 1 || kind == 17 || kind == 5 || kind == 0 || kind == 15 || kind == 8 ? 1.0 : 0.0);
  vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); vec2 ux = dFdx(vRun), uy = dFdy(vRun); float det = ux.x * uy.y - uy.x * ux.y; vec3 T = (dx * uy.y - dy * ux.y) / (abs(det) < 1e-12 ? 1.0 : det), B = (dy * ux.x - dx * uy.x) / (abs(det) < 1e-12 ? 1.0 : det);
  if (round > 0.0 && e < 0.03 && px < 0.02) bent = normalize(smoothN + (gap.x < gap.y ? T * sign(q.x) : B * sign(q.y)) * 0.8 * (1.0 - smoothstep(0.0, round, e))); // no edge is quite sharp
  ${inside === 'lab' ? 'h *= (kind == 2 || kind == 13 ? 0.55 : 1.0) * smoothstep(0.08, 0.6, dot(smoothN, normalize(vViewPosition))); // seen edge on, bumps would only glitter' : ''}
  vec3 roughN = bumped(bent, h);
  ${inside ? '' : `if (keep > 0.0) { float lies = 0.8 * up + 0.2 * (vec4(roughN, 0.0) * viewMatrix).y + 0.5 * (sN(P * 3.3 + 3.0) - 0.5) + 0.2 * (sN(P * 17.0) - 0.5) * seen(0.05, px); white = smoothstep(-0.02, 0.07, lies - mix(1.12, 0.80, keep)); }`}
  diffuseColor.rgb = mix(col, vec3(0.80, 0.83, 0.88), white);`;

function solid(inside) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  const lab = inside === 'lab' && HOME(); if (lab) mat.userData.home = lab;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uRoom = uRoom; Object.assign(sh.uniforms, lab || (inside ? IN : OUT));
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${VERT[0]} varying vec3 vAt;`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${VERT[1]}
${AT}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}\n${MORE} uniform vec4 uRoom; varying vec3 vAt; ${AROUND_GLSL}${lab ? ' uniform vec4 uLab, uLab2;' : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${SOLID(inside)}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(clamp(rough, 0.05, 1.0), 1.0, white);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal * (1.0 - white);')
      .replace('#include <normal_fragment_maps>', 'normal = white > 0.0 ? normalize(mix(roughN, bumped(smoothN, 0.014 * sN(P * 7.0) + 0.0022 * sN(P * 70.0) * seen(0.014, px) + 0.010 * white), white)) : roughN;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        vec3 to = normalize(-vViewPosition), r = (vec4(reflect(to, normalize(mix(normal, smoothN, kind == 5 || kind == 15 ? 0.7 : 0.0))), 0.0) * viewMatrix).xyz; float grazing = pow(1.0 - max(dot(normal, -to), 0.0), 5.0);
        vec3 about = ${inside ? 'mix(vec3(0.16, 0.10, 0.06), vec3(0.62, 0.47, 0.33), smoothstep(-0.5, 0.6, r.y)) * (0.7 + 0.6 * sN(r * 3.0))' : 'mirrored(normalize(mix(r, wN, rough * 0.6)))'};
        if (uEnvAt.w > 0.5) about = ${inside ? 'around(vAt, r, rough * 0.8)' : 'mix(about, around(vAt, r, rough * 0.8), 0.85)'};
        ${lab ? `vec3 off = vec3(uLab.z - abs(vAt.x - uLab.x), min(vAt.y - uLab.y, uLab2.x - vAt.y), vAt.z - uLab.w), nook = mix(vec3(1.0), smoothstep(-0.20, 0.70, off), 0.60 * (1.0 - abs(wN))); // corners and the foot of the walls are darker
          float shut = nook.x * nook.y * nook.z; vec3 used = mix(vec3(1.0), vec3(0.74, 1.04, 1.62), uLab2.z); reflectedLight.indirectDiffuse *= 1.12 * shut; reflectedLight.directDiffuse *= used * mix(1.0, shut, 0.6); reflectedLight.directSpecular *= used;
          if (uEnvAt.w > 0.5) reflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * 0.80 + col * around(vAt, wN, 1.0) * mix(vec3(1.0), used, 0.7) * 0.62 * shut; // what the rest of the room throws back`
        : inside ? `vec3 off = vec3(0.5 * uRoom.x - abs(vP.x), min(vP.y, uRoom.y - vP.y), 0.5 * uRoom.z - abs(vP.z)), nook = mix(vec3(1.0), smoothstep(-0.25, 0.75, off), 0.55 * (1.0 - abs(wN))); // corners and the foot of the walls are darker
          float shut = nook.x * nook.y * nook.z; reflectedLight.indirectDiffuse *= 1.38 * shut; reflectedLight.directDiffuse *= mix(1.0, shut, 0.5);
          if (uEnvAt.w > 0.5) reflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * 0.78 + col * around(vAt, wN, 1.0) * 0.45 * shut;`
        : 'reflectedLight.directDiffuse *= mix(vec3(0.72, 0.70, 0.74), vec3(1.0), white); reflectedLight.indirectDiffuse *= mix(0.66 + 0.34 * smoothstep(-0.7, 0.5, up), 1.0, white);\n reflectedLight.indirectDiffuse += col * (1.0 - white) * (vec3(0.30, 0.36, 0.50) * uAir[4].rgb * (0.5 - 0.5 * up) + vec3(0.42, 0.27, 0.15) * uAir[3].rgb * max(dot(wN, vec3(0.61, -0.12, 0.79)), 0.0)) * 0.55; // thrown up by the snow: blue from the shade, warm where the sun is on it'}
        if (kind == 11 || kind == 10 || kind == 24) reflectedLight.indirectSpecular += about * (0.24 + 0.76 * grazing);
        else reflectedLight.indirectSpecular += about * (mix(col, vec3(1.0), 0.5 * grazing) * metal + (1.0 - metal) * (0.04 + 0.5 * grazing) * (1.0 - smoothstep(0.35, 0.8, rough))) * (1.0 - white);
        if (kind == 24) reflectedLight.indirectDiffuse += col * 0.9; // the lamps under it
        reflectedLight.indirectDiffuse += sheen * pow(1.0 - max(dot(normal, -to), 0.0), 3.0) * col * 0.5;`)
      .replace('#include <fog_fragment>', inside ? '' : 'gl_FragColor.rgb = mix(gl_FragColor.rgb, hazeColor(normalize((vec4(-vViewPosition, 0.0) * viewMatrix).xyz)), hazeAt(length(vViewPosition)));');
  };
  mat.customProgramCacheKey = () => `village${inside}`; return mat;
}

/** Lamps, and windows with a room behind the glass: walls, a ceiling, a lamp and curtains, further in than the pane, so that they shift as you pass. */
function shining(inside) {
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, inside ? IN : OUT);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${VERT[0]} varying vec3 vEye, vAt;`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${VERT[1]}
${AT}`).replace('#include <project_vertex>', '#include <project_vertex>\nvEye = mvPosition.xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vEye, vAt;\n${AROUND_GLSL}\n${HEAD.replaceAll('vViewPosition', '(-vEye)')}\n${MORE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= ${inside ? 'vec3(2.1, 1.7, 1.25)' : '(vKind > 21.5 ? vec3(5.2, 3.7, 2.3) : vec3(2.3, 1.8, 1.4)) * uAir[2].a'};
        if (vKind > 22.5) diffuseColor.rgb = vec3(0.10, 0.07, 0.05);
        else if (vKind < 21.5) {
          bool hall = vKind > 20.5; vec2 q = vRun, s = vSpan; float own = floor(vOwn * 2048.0 + 0.5) / 2048.0 * 37.0, lit = 0.65 + 0.5 * sH(vec3(own, 1.0, 1.0));
          vec3 dx = dFdx(vEye), dy = dFdy(vEye); vec2 ux = dFdx(q), uy = dFdy(q); float det = ux.x * uy.y - uy.x * ux.y; det = abs(det) < 1e-12 ? 1e-12 : det;
          vec3 T = normalize((dx * uy.y - dy * ux.y) / det), B = normalize((dy * ux.x - dx * uy.x) / det), N = normalize(cross(dx, dy)), d = normalize(vEye); if (dot(N, d) > 0.0) N = -N;
          vec3 ray = vec3(dot(d, T), dot(d, B), max(-dot(d, N), 0.05)); // into the room
          vec3 lo = vec3(-s.x - 0.9, -s.y - 0.95, 0.0), hi = vec3(s.x + 0.7, s.y + 0.65, hall ? 7.0 : 3.2), at = vec3(q, 0.0), t3 = (mix(lo, hi, step(0.0, ray)) - at) / (ray + sign(ray) * 1e-5); t3 = abs(t3); float t = min(t3.x, min(t3.y, t3.z)); vec3 hit = at + ray * t;
          vec3 wall = mix(vec3(0.62, 0.40, 0.22), mix(vec3(0.55, 0.42, 0.30), vec3(0.44, 0.27, 0.17), step(0.5, sH(vec3(own, 2.0, 2.0)))), 0.7), c;
          if (t == t3.y) c = ray.y > 0.0 ? wall * 1.25 : vec3(0.20, 0.115, 0.06) * (0.8 + 0.4 * step(0.5, fract(hit.x * 4.0)));
          else { vec2 w = t == t3.x ? hit.zy : hit.xy; c = wall * (t == t3.x ? 0.8 : 1.0);
            float id = sH(vec3(own, floor(w.x * 0.9), 5.0)), px2 = fract(w.x * 0.9); if (id > 0.45 && px2 > 0.2 && px2 < 0.75 && w.y > -0.1 && w.y < 0.45) c = mix(vec3(0.12, 0.07, 0.04), vec3(0.25, 0.30, 0.34) * (0.6 + 0.8 * sH(vec3(own, id, floor(w.y * 9.0)))), step(0.25, px2) * step(px2, 0.70) * step(-0.05, w.y) * step(w.y, 0.40)); // a picture
            float top = lo.y + 0.75 + 0.9 * step(0.72, id); if (w.y < top && id > 0.2) c = vec3(0.15, 0.085, 0.05) * (0.6 + 0.8 * sH(vec3(floor(w * vec2(7.0, 3.5)), own))); } // a cupboard or a sofa against it
          vec3 lamp = vec3((sH(vec3(own, 7.0, 1.0)) - 0.5) * s.x, s.y * 0.35 + 0.1, 1.5); float past = length(cross(lamp - at, ray)) / length(ray), glowAt = length(hit - lamp);
          c *= (0.55 + 2.4 / (1.0 + 1.3 * glowAt * glowAt)) * lit * vec3(1.25, 0.95, 0.66); c += lit * vec3(4.2, 2.6, 1.2) * (smoothstep(0.13, 0.09, past) + 0.10 * exp(-past * 3.5));
          if (!hall && s.x < 1.3) { // curtains, lit through from behind
            float open = sH(vec3(own, 4.0, 4.0)), fold = 0.72 + 0.28 * sin(q.x * 46.0 + 2.0 * sin(q.y * 1.5)), half2 = open > 0.86 ? 0.02 : mix(0.60, 0.86, open), hang = smoothstep(half2 - 0.02, half2 + 0.02, abs(q.x) / s.x);
            vec3 cloth = mix(vec3(0.95, 0.66, 0.38), vec3(0.80, 0.34, 0.20), step(0.6, sH(vec3(own, 8.0, 8.0)))); c = mix(c, cloth * fold * lit * (0.65 + 0.5 * exp(-length(q - lamp.xy))), hang * 0.93);
          }
          float rim = min(s.x - abs(q.x), s.y - abs(q.y)); c *= 0.55 + 0.45 * smoothstep(0.0, 0.10, rim); // set back in its frame
          ${inside ? '' : 'vec3 r = (vec4(reflect(d, N), 0.0) * viewMatrix).xyz; c = mix(c, uEnvAt.w > 0.5 ? around(vAt, r, 0.02) : mirrored(r), 0.05 + 0.75 * pow(1.0 - ray.z, 4.0)); c *= mix(1.0, uAir[2].a, 0.8);'}
          diffuseColor.rgb = c;
        }`)
      .replace('#include <fog_fragment>', inside ? '' : 'gl_FragColor.rgb = mix(gl_FragColor.rgb, hazeColor(normalize((vec4(vEye, 0.0) * viewMatrix).xyz)), hazeAt(length(vEye)));');
  };
  mat.customProgramCacheKey = () => `shining${inside}`; return mat;
}

const made = {};
const get = (name, inside) => made[name + inside] ??= Object.assign(name === 'solid' ? solid(inside) : shining(inside), { userData: { skin: name } });
/** The village's own material for what the Kit would have used. Glass you see through stays as it is. */
export const skin = (m, inside = false) => (m.transparent ? m : get(m.isMeshBasicMaterial ? 'shine' : 'solid', inside));
/** The same things, indoors. */
export const indoors = (group) => group.traverse((o) => { const s = o.material?.userData?.skin; if (s) o.material = get(s, true); });
/** For Lily's rooms, each with a room of its own to be dark in the corners of: `settle` says which. */
export const homely = () => solid('lab');
export const settle = (group, { x, y = 0, half, back, top, used = 0.5 }) => { const a = new THREE.Vector4(x, y, half, back), b = new THREE.Vector4(top, 0, used, 0); group.traverse((o) => { const h = o.material?.userData?.home; if (h) { h.uLab.value = a; h.uLab2.value = b; } }); return b; };
/** One of her rooms has been looked at all round: everything in it now mirrors it. `box`: its walls, two corners. */
export const reflect = (scene, around, at, box) => scene.traverse((o) => { const h = o.material?.userData?.home; if (h) surround(h, around, at, box.min, box.max); });
