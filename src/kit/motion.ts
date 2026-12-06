/**
 * Motion helpers. Everything is frame-based and deterministic (no Math.random, no Date).
 * Frames are at 60 fps: 60 = 1 second.
 */
import { Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SPRINGS, SpringName } from "./theme";

/** 0 -> 1 spring that starts at `start` (frame, relative to the current Sequence/scene). */
export const useSpring = (start = 0, preset: SpringName = "pop", durationInFrames?: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - start, fps, config: SPRINGS[preset], durationInFrames });
};

/** Pure version for loops / maps: springAt(frame, fps, start, preset). */
export const springAt = (frame: number, fps: number, start = 0, preset: SpringName = "pop") =>
  spring({ frame: frame - start, fps, config: SPRINGS[preset] });

/** Appear + optional disappear. Returns a 0..1(+overshoot) value; 0 before `inAt` and after `outAt` finishes. */
export const useInOut = (inAt: number, outAt?: number, preset: SpringName = "pop") => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - inAt, fps, config: SPRINGS[preset] });
  if (outAt === undefined) return a;
  const b = spring({ frame: frame - outAt, fps, config: SPRINGS.snappy });
  return a * (1 - b);
};

/** Standard "pop in" style: scale from 0 with overshoot, quick fade. */
export const popStyle = (v: number): React.CSSProperties => ({
  transform: `scale(${Math.max(0, v)})`,
  opacity: Math.min(1, v * 2.5),
});

/** Rise in: slides up `dist` px and fades. */
export const riseStyle = (v: number, dist = 60): React.CSSProperties => ({
  transform: `translateY(${(1 - v) * dist}px)`,
  opacity: Math.min(1, Math.max(0, v * 1.6)),
});

/** Idle floating offset (px). Use on everything that "lives": characters, planets, cells. */
export const float = (frame: number, amp = 8, periodSec = 3, phase = 0, fps = 60) =>
  Math.sin((frame / fps / periodSec) * Math.PI * 2 + phase) * amp;

/** Gentle breathing scale around 1. */
export const breathe = (frame: number, amount = 0.02, periodSec = 3.5, phase = 0, fps = 60) =>
  1 + Math.sin((frame / fps / periodSec) * Math.PI * 2 + phase) * amount;

/** Stagger: delay for item i. */
export const stagger = (i: number, gap = 4, start = 0) => start + i * gap;

/** Eased tween between two frames (for camera moves, paths). Clamped. */
export const tween = (
  frame: number,
  from: number,
  to: number,
  a: number,
  b: number,
  ease: (t: number) => number = Easing.inOut(Easing.cubic),
) => interpolate(frame, [from, to], [a, b], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/** Seeded random in [0,1). Same seed => same number in every render (required for cloud chunks). */
export const rnd = (seed: string | number) => random(seed);

/** Seeded random in [min,max). */
export const rndRange = (seed: string | number, min: number, max: number) => min + random(seed) * (max - min);

/** Blink: returns eye scaleY (1 open, ~0.1 closed). Blinks roughly every `everySec` seconds, seeded. */
export const blink = (frame: number, seed = "b", everySec = 3.2, fps = 60) => {
  const period = Math.round(everySec * fps);
  const offset = Math.floor(random(seed) * period);
  const t = (frame + offset) % period;
  if (t < 4) return interpolate(t, [0, 4], [1, 0.08]);
  if (t < 9) return interpolate(t, [4, 9], [0.08, 1]);
  return 1;
};

/* ──────────────────────────────────────────────────────────────────────────────
 * HOUSE MOTION v2 — Sonal's kinetic spec (Dec 2026). Full rules: motion-direction skill.
 * Springs: SPRINGS.pop (inflate, ~6% overshoot), SPRINGS.slide (glide, no bounce), SPRINGS.snap (no wobble).
 * Never Easing.linear for UI, characters or camera.
 * ────────────────────────────────────────────────────────────────────────────── */
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Opacity 0 -> 1 over the first 5 frames after `at` (pair with every scale-from-0 entrance). */
export const fadeIn5 = (frame: number, at: number) => interpolate(frame - at, [0, 5], [0, 1], clamp);

/** Inflate / pop entrance: scale 0 -> ~1.06 -> 1 with a 5-frame fade-in. */
export const popIn = (frame: number, fps: number, at: number) => ({
  scale: Math.max(0, spring({ frame: frame - at, fps, config: SPRINGS.pop })),
  opacity: fadeIn5(frame, at),
});
export const popInStyle = (frame: number, fps: number, at: number, origin = "50% 50%"): React.CSSProperties => {
  const p = popIn(frame, fps, at);
  return { transform: `scale(${p.scale})`, opacity: p.opacity, transformOrigin: origin };
};

/**
 * Glide from `from` to `to` starting at `at` (slide spring), with ANTICIPATION:
 * a pull backward of `pull` (5–10 %) of the distance over the 5 frames before `at`.
 */
export const glide = (frame: number, fps: number, at: number, from: number, to: number, pull = 0.08, preset: SpringName = "slide") => {
  const s = spring({ frame: frame - at, fps, config: SPRINGS[preset] });
  const back = interpolate(frame, [at - 5, at, at + 6], [0, 1, 0], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return from + (to - from) * s - (to - from) * pull * back;
};

/** Per-frame velocity of any frame -> value function (px per frame). */
export const velocity = (fn: (f: number) => number, frame: number) => fn(frame) - fn(frame - 1);

/**
 * SQUASH & STRETCH from speed: at peak speed stretch along the travel axis to (1.25, 0.85), back to (1, 1) at rest.
 * Returns scale along / across the travel axis; rotate your element to the travel angle to apply it.
 */
export const squashStretch = (speed: number, peakSpeed: number) => {
  const k = Math.min(1, Math.abs(speed) / Math.max(1e-6, peakSpeed));
  return { along: 1 + 0.25 * k, across: 1 - 0.15 * k };
};

/** FOLLOW-THROUGH: sample the same motion `frames` (2–3) later than the body. */
export const lagged = (fn: (f: number) => number, frame: number, frames = 3) => fn(frame - frames);

/** STAGGERED CASCADE: start frame of item i, 3–5 frames apart (never the same frame). */
export const cascade = (i: number, start = 0, gap = 4) => start + i * gap;

/** CONTINUOUS MICRO-LIFE for every resting object: vertical float (±6 px) + gentle tilt (±1.8°). */
export const microLife = (frame: number, offset = 0) => ({
  y: Math.sin((frame + offset) / 28) * 6,
  rot: Math.sin((frame + offset) / 40) * 1.8,
});
export const microLifeStyle = (frame: number, offset = 0): React.CSSProperties => {
  const m = microLife(frame, offset);
  return { transform: `translateY(${m.y}px) rotate(${m.rot}deg)` };
};

/** SLOW ORBITAL DRIFT for background rings, stars, motes (degrees). */
export const orbitDrift = (frame: number, speed = 0.08) => (frame * speed) % 360;
