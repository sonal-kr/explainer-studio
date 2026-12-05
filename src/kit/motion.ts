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
