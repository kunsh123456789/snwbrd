import * as THREE from 'three';

/**
 * The state of the air, shared by everything out of doors: one list of numbers that every material reads (Weather.js writes it).
 *   0 haze away from the sun, how thick (1: a clear evening)    1 haze toward the sun, how much of it
 *   2 the sky overhead, how brightly lamps and windows show     3 sunlight, against the evening's; snow blowing over the ground
 *   4 light of the sky, against the evening's; pools of lamplight    5 how far the wind has gone (x, z), night, seconds
 * The evening's are what the game was painted for: with these, all looks as if there were no weather at all.
 */
export const EVENING = [0.30, 0.37, 0.54, 1, 0.95, 0.56, 0.27, 0.75, 0.20, 0.31, 0.55, 1, 1, 1, 1, 0, 1, 1, 1, 0, 0, 0, 0, 0];
export const AIR = { value: new Float32Array(EVENING) };

/** The wind she feels and the firs bend in (x, z: m/s; w: seconds), and what blows past whoever wears the loose clothes (x, y, z; w: how far the folds have run). */
export const WIND = { value: new THREE.Vector4() }, FLAP = { value: new THREE.Vector4() };
/** Whoever moves at `v` with the clothes on: how they flutter. */
export function flutter(dt, v) { const f = FLAP.value, w = WIND.value; f.x = w.x - v.x; f.y = -v.y; f.z = w.z - v.z; f.w = (f.w + dt * (5 + 1.5 * Math.min(Math.hypot(f.x, f.y, f.z), 24))) % 628.3185; }

/** Where the lamps and lit windows of the village throw their light (resort/lamplight.js): which way it comes from (r, g), how much (b), how high up it hangs (a). */
const dark = new THREE.DataTexture(new Uint8Array([128, 128, 0, 255]), 1, 1); dark.needsUpdate = true; dark.clone = () => dark; // one for all: materials would each take a copy
export const LAMPS = { value: dark }, LAMPS_AT = { value: new Float32Array([0, -1e6, 0, 0, 1, 1, 0, 0]) }; // its middle, on the ground; how wide and how long

/** The lamp on her head: where it is and how bright (w), and which way it shines. */
export const HEAD = { value: new Float32Array([0, 0, 0, 0, 0, 0, 1, 0]) };

/** The torches and floodlights nearest to her (NightRide.js), two vec4 each: where, and how far it reaches; its colour, and 1. The first without a colour ends the list. */
export const FIRES_MOST = 8, FIRES = { value: new Float32Array(FIRES_MOST * 8) };

export const AIR_GLSL = `
  #ifndef AIR_
  #define AIR_
  uniform vec4 uAir[6]; uniform sampler2D uLamps; uniform vec4 uLampsAt[2]; uniform vec4 uHead[2]; uniform vec4 uFires[${FIRES_MOST * 2}];
  vec3 firelight(vec3 p, vec3 n) { vec3 sum = vec3(0.0); for (int i = 0; i < ${FIRES_MOST}; i++) { vec4 c = uFires[i * 2 + 1]; if (c.w < 0.5) break; vec4 a = uFires[i * 2]; vec3 d = a.xyz - p; float r2 = dot(d, d) / (a.w * a.w); if (r2 > 1.0) continue; float f = 1.0 - r2; sum += c.rgb * f * f / (0.12 + 3.2 * r2) * 0.42 * (0.3 + 0.7 * max(dot(n, normalize(d)), 0.0)); } return sum; }
  vec3 headlight(vec3 p, vec3 n) { vec3 d = p - uHead[0].xyz; float far = length(d); d /= max(far, 0.01); float c = dot(d, uHead[1].xyz); return vec3(1.0, 0.92, 0.76) * uHead[0].w * (0.85 * smoothstep(0.86, 0.985, c) + 0.15 * smoothstep(0.45, 0.95, c)) * (0.25 + 0.75 * max(dot(n, -d), 0.0)) * 3.2 / (1.0 + 0.035 * far + 0.0035 * far * far); }
  vec3 lamplight(vec3 p, vec3 n) { // on a surface at p that faces n
    vec2 at = (p.xz - uLampsAt[0].xz) / uLampsAt[1].xy + 0.5;
    if (at.x < 0.0 || at.y < 0.0 || at.x > 1.0 || at.y > 1.0) return vec3(0.0);
    vec4 l = texture2D(uLamps, at); if (l.b < 0.004) return vec3(0.0); float high = p.y - uLampsAt[0].y - (l.a * 128.0 - 64.0); vec2 from = l.rg * 2.0 - 1.0; vec3 to = normalize(vec3(from.x, 0.25 + 0.75 * (1.0 - length(from)) - 0.16 * max(high, 0.0), from.y));
    return vec3(1.0, 0.56, 0.24) * l.b * l.b * 1.7 * (0.25 + 0.75 * max(dot(n, to), 0.0)) * (1.0 - smoothstep(3.0, 12.0, high)) * smoothstep(-15.0, -7.0, high) * uAir[4].w;
  }
  #endif
`;

// Every lit material of the game reads them, whoever made it.
for (const [name, lib] of Object.entries(THREE.ShaderLib)) if (/^(standard|physical|lambert|phong|toon|basic)$/.test(name)) Object.assign(lib.uniforms, { uAir: AIR, uLamps: LAMPS, uLampsAt: LAMPS_AT, uHead: HEAD, uFires: FIRES });
THREE.ShaderChunk.lights_pars_begin = `${AIR_GLSL}\n${THREE.ShaderChunk.lights_pars_begin}`;
THREE.ShaderChunk.lights_fragment_end += `
  if (uHead[0].w > 0.0) reflectedLight.indirectDiffuse += diffuseColor.rgb * headlight(cameraPosition - (vec4(vViewPosition, 0.0) * viewMatrix).xyz, normalize((vec4(normal, 0.0) * viewMatrix).xyz));
  if (uFires[1].w > 0.5) reflectedLight.indirectDiffuse += diffuseColor.rgb * firelight(cameraPosition - (vec4(vViewPosition, 0.0) * viewMatrix).xyz, normalize((vec4(normal, 0.0) * viewMatrix).xyz));
  if (uAir[4].w > 0.0) reflectedLight.indirectDiffuse += diffuseColor.rgb * lamplight(cameraPosition - (vec4(vViewPosition, 0.0) * viewMatrix).xyz, normalize((vec4(normal, 0.0) * viewMatrix).xyz));`;

/** Air between you and what you look at: golden toward the evening sun, blue-violet away from it; `hazeAt` how much of it, d metres away. */
export const hazeGlsl = (sun) => `${AIR_GLSL}
  vec3 hazeColor(vec3 dir) {
    float s = max(dot(dir, vec3(${sun})), 0.0);
    return mix(uAir[0].rgb, uAir[1].rgb, uAir[1].a * pow(s, 5.0));
  }
  float hazeAt(float d) { return 1.0 - exp(-pow(d * uAir[0].a / 1050.0, 1.35)); }`;

/** Loose snow running over the ground before the wind, in long threads. */
export const DRIFT_GLSL = `
  float dH(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float dN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(dH(i), dH(i + vec2(1, 0)), f.x), mix(dH(i + vec2(0, 1)), dH(i + 1.0), f.x), f.y); }
  float drifting(vec3 p, float far) {
    if (uAir[3].w < 0.01) return 0.0;
    vec2 q = p.xz - uAir[5].xy; q = vec2(dot(q, vec2(0.80, -0.60)), dot(q, vec2(0.60, 0.80))); q.y += 0.7 * dN(q * vec2(0.20, 0.35));
    float n = 0.62 * dN(q * vec2(0.22, 1.5)) + 0.38 * dN(q * vec2(0.6, 4.2) + 9.0), gust = smoothstep(0.35, 0.75, dN(p.xz * 0.045 - uAir[5].xy * 0.030 + 5.0));
    return smoothstep(0.50, 0.80, n) * (0.35 + 0.65 * gust) * uAir[3].w * (1.0 - smoothstep(60.0, 140.0, far));
  }`;
