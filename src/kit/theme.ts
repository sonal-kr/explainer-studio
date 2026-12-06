/**
 * LUMEN — the house style of this channel.
 * Every colour used in a scene MUST come from here (or be a mix of two of these).
 * Never use pure black (#000) or pure white (#fff) for shapes. Never draw outlines/strokes around shapes.
 */
import { loadFont as loadFredoka } from "@remotion/google-fonts/Fredoka";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";

const fredoka = loadFredoka("normal", { weights: ["500", "600", "700"], subsets: ["latin"] });
const nunito = loadNunito("normal", { weights: ["700", "800"], subsets: ["latin"] });

export const FONT = {
  /** Big words, numbers, labels. Rounded, friendly. */
  display: fredoka.fontFamily,
  /** Small secondary labels only. */
  body: nunito.fontFamily,
};

/** Canvas: we author in 1920x1080 and the cloud renders at --scale=2 => 3840x2160 (4K). */
export const W = 1920;
export const H = 1080;
export const FPS = 60;

/** Three tones per hue: light (highlight / rim), base (body), deep (shadow side). */
export type Tone = { light: string; base: string; deep: string };

export const C = {
  // ── Signature hues ──────────────────────────────────────────────
  aqua: { light: "#9BFFF2", base: "#2EE6D6", deep: "#0F8F9A" }, // signature / mascot
  coral: { light: "#FFA394", base: "#FF5E57", deep: "#C0334B" }, // viewer hoodie, danger, heat
  mango: { light: "#FFD98A", base: "#FFB23F", deep: "#D9731C" }, // energy, sun, highlights
  lime: { light: "#DDFF94", base: "#9EEB47", deep: "#46A030" }, // life, growth, "good"
  sky: { light: "#94D0FF", base: "#3D9BFF", deep: "#2352C9" }, // tech, data, calm
  orchid: { light: "#DDA8FF", base: "#A65BFF", deep: "#6328BD" }, // mystery, space, quantum
  rose: { light: "#FFA6D4", base: "#FF4FA3", deep: "#BE1F72" }, // biology, cells, warmth
  // ── Neutrals (the darkest colours allowed) ──────────────────────
  ink: "#110D2B", // deepest background only, never a shape fill
  night: "#1B1748",
  dusk: "#2B2468",
  plum: "#3A2560",
  cream: "#FFF3E2", // "white" for shapes, eyes, text
  mist: "#D3DBFF", // pale cool highlight
} as const;

/**
 * NEON BRIGHT palette (house style v3, Dec 2026 — see the cinematic-style skill).
 * Bright, saturated, flat. Every hue has light / base / deep for 2–3 step flat shading.
 * Darkest allowed tone in this style is `NB.night` (deep violet) — never black.
 */
export const NB = {
  grass: { light: "#B9FA3C", base: "#6FDC2E", deep: "#24A02E" }, // lawns, leaves, "alive"
  leaf: { light: "#3BE87A", base: "#0DB548", deep: "#067A40" }, // trees, hedges, deep greens
  mint: { light: "#C2FFD8", base: "#86FCC4", deep: "#2EE6A4" }, // calm skies, lab, clean light
  cyan: { light: "#8CFFF6", base: "#1FF0E6", deep: "#00A8C8" }, // water, eye iris, signals
  blue: { light: "#5CBCFF", base: "#1E7BFF", deep: "#2233D9" }, // sky/ocean, depth, cool
  violet: { light: "#A06BFF", base: "#6A1FF0", deep: "#3E0AA8" }, // night, shadows of cool scenes
  magenta: { light: "#FF6FB5", base: "#F2176E", deep: "#A10C4F" }, // biology, body, energy
  pink: { light: "#FFC2DE", base: "#FF8EC2", deep: "#D9578F" }, // brain, soft tissue, blush
  red: { light: "#FF7A6E", base: "#E8323C", deep: "#A8162E" }, // danger, cricket ball, alarm
  orange: { light: "#FFB83D", base: "#FF7A0A", deep: "#D9420F" }, // warmth, sunsets, heat
  yellow: { light: "#FFF3A3", base: "#FFE14D", deep: "#F2B21B" }, // sun, rays, highlights, labels
  cream: { light: "#FFFDF5", base: "#FFF4DA", deep: "#E9D7B5" }, // "white" shapes, eyes, text
  lilac: { light: "#E2CCFF", base: "#C29BFF", deep: "#8F5CF0" }, // pale far layers, buildings
  // hue-shifted darks of the reference look: shadows go toward plum / teal, never grey or black
  plum: { light: "#B8209E", base: "#820A78", deep: "#52005A" }, // character shadows, dark clothes, trunks
  teal: { light: "#0FA08C", base: "#006A6A", deep: "#003D47" }, // deep foliage shadow, dark greens
  periwinkle: { light: "#C9C8FF", base: "#A7A4FF", deep: "#7A6CF5" }, // sidewalks, paths, cool shaded walls
  night: "#24114F", // darkest background (deep violet) — use instead of black
  dusk: "#3B1F86", // dark backgrounds, night skies
  // skin tones (light, base, deep)
  skinLight: { light: "#FFD9C2", base: "#F6B996", deep: "#D98A6A" },
  skinMedium: { light: "#F5B48D", base: "#E08A5F", deep: "#B0603E" },
  skinDeep: { light: "#C98A66", base: "#9C5A3C", deep: "#6E3A26" },
  skinPeach: { light: "#FFA898", base: "#FF7F72", deep: "#E0506A" }, // coral-pink skin of the reference look
} as const;

/** Hue-shifted shadow: the deep tone pushed toward plum (the reference art never uses plain dark shadows). */
export const shadeOf = (t: Tone, amount = 0.28) => mix(t.deep, NB.plum.deep, amount);

export type HueName = "aqua" | "coral" | "mango" | "lime" | "sky" | "orchid" | "rose";
export const HUES: HueName[] = ["aqua", "coral", "mango", "lime", "sky", "orchid", "rose"];

/**
 * Moods = the background world of a scene. Pick ONE per scene (a scene may transition to another).
 * bg: [centre, edge] radial gradient. glows: big soft ambient light blobs. accents: hues that pop on it.
 */
export const MOODS = {
  space: { bg: ["#2B2468", "#0D0A26"], glows: ["#A65BFF", "#2EE6D6"], accents: ["aqua", "orchid", "mango"], stars: true },
  deepspace: { bg: ["#1B1748", "#07061A"], glows: ["#3D9BFF", "#A65BFF"], accents: ["aqua", "mango", "rose"], stars: true },
  tech: { bg: ["#1F2C72", "#0B1036"], glows: ["#3D9BFF", "#2EE6D6"], accents: ["aqua", "sky", "rose"], stars: false },
  body: { bg: ["#7A1F52", "#2A0A27"], glows: ["#FF4FA3", "#FFB23F"], accents: ["coral", "mango", "aqua"], stars: false },
  lab: { bg: ["#1E4E66", "#0B1E33"], glows: ["#2EE6D6", "#9EEB47"], accents: ["lime", "aqua", "coral"], stars: false },
  earth: { bg: ["#8FE3FF", "#3D7BE0"], glows: ["#FFD98A", "#FFFFFF"], accents: ["lime", "mango", "coral"], stars: false },
  sunset: { bg: ["#FFB86B", "#C2416A"], glows: ["#FFD98A", "#FF4FA3"], accents: ["orchid", "aqua", "cream"], stars: false },
  void: { bg: ["#151036", "#151036"], glows: ["#A65BFF", "#A65BFF"], accents: ["mango", "aqua"], stars: false },
  // ── NEON BRIGHT moods (house style v3) ──
  brightDay: { bg: ["#D4FFEE", "#7CC6FF"], glows: ["#FFF3A3", "#9DF5D8"], accents: ["lime", "coral", "mango"], stars: false }, // mint sky, sunny outdoor
  brightGrass: { bg: ["#C4F55E", "#3FA535"], glows: ["#FFF3A3", "#9DF5D8"], accents: ["coral", "orchid", "sky"], stars: false }, // lawns, gardens, isometric worlds
  brightBody: { bg: ["#F2176E", "#A10C4F"], glows: ["#FF6FB5", "#FFC35C"], accents: ["lime", "aqua", "mango"], stars: false }, // inside the body / eye
  brightOcean: { bg: ["#7CC6FF", "#2A44D6"], glows: ["#A8FBFF", "#D4FFEE"], accents: ["mango", "rose", "lime"], stars: false }, // water, cool calm
  brightDusk: { bg: ["#FFC35C", "#6A2FD8"], glows: ["#FFE14D", "#FF6FB5"], accents: ["aqua", "lime", "rose"], stars: false }, // sunset, warm evening
  brightNight: { bg: ["#3B1F86", "#24114F"], glows: ["#6A2FD8", "#47E6F0"], accents: ["mango", "aqua", "rose"], stars: true }, // night, stadium, dark moments
  brightLab: { bg: ["#D4FFEE", "#4FD6B4"], glows: ["#FFFDF5", "#A8FBFF"], accents: ["orchid", "coral", "sky"], stars: false }, // clean lab, diagrams
  brightRoom: { bg: ["#F1E4FF", "#A98BE0"], glows: ["#FFF3A3", "#FFC2DE"], accents: ["coral", "aqua", "mango"], stars: false }, // interiors, bedroom, mansion
} as const;
export type MoodName = keyof typeof MOODS;

/** Spring presets. Use these names in scene plans ("pop in", "soft drift" ...). */
export const SPRINGS = {
  // ── house motion v2 (Dec 2026, see motion-direction skill) ──
  pop: { damping: 12, stiffness: 180, mass: 0.7 }, // inflate / pop: 0 -> ~1.06 overshoot -> 1. icons, nodes, labels, characters appearing
  slide: { damping: 20, stiffness: 130, mass: 0.9 }, // glide: fast start, soft zero-bounce landing. camera pans, panels, character travel
  snap: { damping: 26, stiffness: 320, mass: 0.5 }, // mechanical snap: ultra fast, no wobble. switches, dials, eye darts
  snappy: { damping: 16, stiffness: 260, mass: 0.6 }, // UI-like, fast, tiny overshoot
  soft: { damping: 22, stiffness: 80, mass: 1 }, // big objects, camera-ish moves
  wobble: { damping: 7, stiffness: 140, mass: 0.6 }, // jelly / comedic emphasis
  heavy: { damping: 26, stiffness: 60, mass: 2 }, // planets, slow and weighty
} as const;
export type SpringName = keyof typeof SPRINGS;

/** Glow strengths (px at 1080p). */
export const GLOW = { subtle: 12, normal: 24, strong: 48 } as const;

/** Mix two hex colours. t=0 -> a, t=1 -> b. */
export const mix = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (p: number, s: number) => (p >> s) & 255;
  const m = (s: number) => Math.round(ch(pa, s) + (ch(pb, s) - ch(pa, s)) * t);
  return `#${[16, 8, 0].map((s) => m(s).toString(16).padStart(2, "0")).join("")}`;
};

/** Hex -> rgba() string with alpha. */
export const alpha = (hex: string, a: number) => {
  const p = parseInt(hex.slice(1), 16);
  return `rgba(${(p >> 16) & 255},${(p >> 8) & 255},${p & 255},${a})`;
};

export const tone = (h: HueName): Tone => C[h];
