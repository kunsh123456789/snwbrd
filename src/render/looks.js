import * as THREE from 'three';

/**
 * Every run has colours of its own, the way a film has: one tint for what is in the shade, one for what is in the light, how rich the
 * colours are, how hard dark stands against light, and what the haze in the distance leans to. The weather and the time of day stay
 * what they are underneath. `plain` is the look of the village, and what every ride comes home to.
 */
const look = (name, shade, light, rich, punch, haze, dim = [1, 1]) => ({ name, shade, light, rich, punch, haze, dim }); // `dim`: how bright the shade and the light are left
export const LOOKS = {
  plain: look('Village', [1, 1, 1], [1, 1, 1], 1.25, 0.22, [1, 1, 1]),
  green: look('Honey', [0.92, 0.96, 1.16], [1.12, 1.01, 0.82], 1.36, 0.34, [1.16, 1.01, 0.82]),        // Snowdrop: honey, and a blush in the shade
  blue: look('Long blue', [0.78, 0.95, 1.28], [1.07, 0.99, 0.88], 1.30, 0.36, [0.90, 0.98, 1.16]),      // Long Shadow: amber light, deep blue shadows
  black: look('Steel', [0.62, 0.97, 1.40], [0.92, 1.02, 1.10], 1.16, 0.46, [0.74, 1.01, 1.28], [0.80, 0.94]),         // The Icebox: cold steel, hard edges
  harold: look('Crimson', [1.20, 0.76, 1.06], [1.24, 0.90, 0.78], 1.32, 0.38, [1.42, 0.80, 0.86], [0.88, 0.97]),      // Harold's Leap: crimson and wine
  washboard: look('Tangerine', [0.52, 1.08, 1.20], [1.16, 0.98, 0.76], 1.40, 0.32, [1.14, 0.99, 0.84]), // The Washboard: tangerine and teal
  rope: look('Violet', [0.98, 0.76, 1.55], [1.12, 0.93, 1.06], 1.34, 0.28, [1.08, 0.80, 1.46], [0.92, 0.98]),         // Past the Rope: violet
  throat: look('Lagoon', [0.36, 1.12, 1.18], [0.72, 1.10, 1.06], 1.34, 0.36, [0.44, 1.18, 1.14], [0.46, 0.66]),       // The Throat: lagoon green
  quiet: look('Moonlight', [0.80, 0.98, 1.20], [1.06, 1.02, 0.88], 0.92, 0.36, [0.84, 1.02, 1.12]),     // The Quiet Side: hardly any colour but in the lamplight
  // the sorts of land outside the village (wild/regions.js)
  forest: look('Deep wood', [0.72, 1.10, 1.02], [1.16, 1.04, 0.74], 1.34, 0.36, [0.80, 1.10, 0.96], [0.84, 0.97]),
  glacier: look('Glacier', [0.56, 1.00, 1.46], [0.84, 1.04, 1.18], 1.26, 0.38, [0.62, 1.02, 1.40]),
  springs: look('Warm milk', [1.10, 0.92, 1.12], [1.12, 1.00, 0.86], 1.22, 0.12, [1.16, 0.98, 0.96]),
  burnt: look('Cinders', [0.92, 0.94, 1.06], [1.20, 0.96, 0.78], 0.82, 0.42, [1.22, 0.92, 0.76], [0.80, 0.90]),
  canyon: look('Red rock', [0.94, 0.84, 1.32], [1.24, 0.94, 0.70], 1.40, 0.32, [1.32, 0.92, 0.72]),
};
/** Only for photographs. */
export const FILMS = { mono: look('Black and white', [1, 1, 1], [1, 1, 1], 0, 0.55, [1, 1, 1]), faded: look('Old postcard', [1.16, 0.96, 0.98], [1.08, 1.01, 0.82], 0.72, 0.06, [1.06, 1.0, 0.9]) };
export const lookOf = (id) => LOOKS[id] ?? FILMS[id] ?? LOOKS.plain;

const LUMA = [0.2126, 0.7152, 0.0722], even = (c) => { const l = c[0] * LUMA[0] + c[1] * LUMA[1] + c[2] * LUMA[2]; return c.map((v) => v / l); }; // a tint changes the colour of a thing, not how bright it is
for (const l of [...Object.values(LOOKS), ...Object.values(FILMS)]) for (const n of ['shade', 'light', 'haze']) l[n] = even(l[n]);
for (const l of [...Object.values(LOOKS), ...Object.values(FILMS)]) { l.shade = l.shade.map((v) => v * l.dim[0]); l.light = l.light.map((v) => v * l.dim[1]); }

/** How much of a run's own look there is `u` of the way down it, 0 to 1: gone by the time the village comes up. */
export const fading = (u) => 1 - THREE.MathUtils.smoothstep(u, 0.80, 0.98);

/** What the picture is coloured with just now, on its way to what it should be. */
export class Grade {
  constructor() { this.shade = new THREE.Vector4(1, 1, 1, 1.25); this.light = new THREE.Vector4(1, 1, 1, 0.22); this.haze = [1, 1, 1]; this.set('plain'); this.update(1, true); }
  /** The look of run `id`, `much` of it. */
  set(id, much = 1) { this.id = id; this.much = much; }
  update(dt, cut = false) {
    const a = LOOKS.plain, b = lookOf(this.id), k = cut ? 1 : 1 - Math.exp(-1.8 * dt), m = this.much, to = (v, x, y) => v + (x + (y - x) * m - v) * k, { shade: s, light: l, haze: h } = this;
    s.set(to(s.x, a.shade[0], b.shade[0]), to(s.y, a.shade[1], b.shade[1]), to(s.z, a.shade[2], b.shade[2]), to(s.w, a.rich, b.rich));
    l.set(to(l.x, a.light[0], b.light[0]), to(l.y, a.light[1], b.light[1]), to(l.z, a.light[2], b.light[2]), to(l.w, a.punch, b.punch));
    for (let i = 0; i < 3; i++) h[i] = to(h[i], a.haze[i], b.haze[i]);
  }
}
/** `shade`: a tint, and how rich the colours are; `light`: a tint, and how hard the contrast. People keep most of their own colours (`own`, 0 to 1). */
export const LOOK_GLSL = `
      uniform vec4 uGradeShade, uGradeLight;
      vec3 graded(vec3 c, float own) {
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); vec3 tint = mix(uGradeShade.rgb, uGradeLight.rgb, smoothstep(0.04, 0.62, l));
        c *= mix(tint, vec3(1.0), max(0.6 * own, smoothstep(0.42, 0.90, l) * 0.55)); // snow in the sun stays snow
        c = max(mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, mix(uGradeShade.w, max(uGradeShade.w, min(uGradeShade.w + 0.25, 1.25)), own)), 0.0); // richer colour
        return clamp(mix(c, c * c * (3.0 - 2.0 * c), uGradeLight.w), 0.0, 1.0);
      }`;

/**
 * A line of light round whoever is drawn, on the side the sun is: they stand out from the hill behind them. Seen where somebody ends and
 * something further off begins. \`uRim\`: its colour; \`uRimAt\`: which way the sun is on the screen, how far round it reaches, how wide it is in metres.
 */
export const RIM_GLSL = `
      uniform vec3 uRim; uniform vec4 uRimAt;
      float beyond(vec2 at, float d) { float gap = away(texture2D(uDepth, at).r) - d; return max(smoothstep(0.18, 0.60, gap), smoothstep(-0.02, 0.01, gap) * smoothstep(0.35, 0.60, texture2D(uTex, at).a)); } // the board lies right on the snow: there it is enough that nobody is drawn beside it
      vec3 rimmed(vec3 c, vec2 uv, float own) {
        float d = away(texture2D(uDepth, uv).r), wide = uRimAt.w * uLens.y * 0.5 / d; // in heights of the picture
        float far = smoothstep(0.0006, 0.0016, wide); if (far <= 0.0) return c; wide = clamp(wide, 0.0032, 0.011);
        vec2 s = uRimAt.xy, t = vec2(-s.y, s.x), px = vec2(1.0 / uAspect, 1.0) * wide; float round_ = uRimAt.z;
        float at = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5, edge = 0.0;
        for (int i = 0; i < 5; i++) edge += 0.2 * beyond(uv + s * px * (float(i) + 0.9 + 0.8 * at) / 5.0, d); // brightest at the very edge, and gone a little way in
        if (round_ > 0.02) edge = max(edge, 0.55 * round_ * max(beyond(uv + normalize(s + 1.4 * t) * px * 0.4, d), beyond(uv + normalize(s - 1.4 * t) * px * 0.4, d))); // with the sun behind them, a little of the other sides
        edge = edge * sqrt(edge);
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); // the ink round them stays ink
        return c + uRim * edge * far * own * (1.8 * c + 0.62 * smoothstep(0.0045, 0.013, l));
      }`;
