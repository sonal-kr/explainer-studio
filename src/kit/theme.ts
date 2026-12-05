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
} as const;
export type MoodName = keyof typeof MOODS;

/** Spring presets. Use these names in scene plans ("pop in", "soft drift" ...). */
export const SPRINGS = {
  pop: { damping: 11, stiffness: 170, mass: 0.7 }, // things appearing — small overshoot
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
