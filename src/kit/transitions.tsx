/**
 * Geometric scene transitions (house motion v2). NEVER a plain opacity crossfade between shots.
 * Each takes the outgoing shot `a`, the incoming shot `b`, and the frame `at` where the transition starts.
 * All last 16–20 frames.
 *
 *  <IrisWipe at={300} a={<ShotA />} b={<ShotB />} color={NB.yellow.base} x={960} y={540} />
 *      a solid colour circle expands from a focal point (scale 0 -> 35) and reveals the next shot inside it
 *  <WhipSlide at={300} a={<ShotA />} b={<ShotB />} />
 *      outgoing slides 0 -> -1920 on the slide spring, incoming glides 1920 -> 0 right behind it
 *  <DiveZoom at={300} a={<ShotA />} b={<ShotB />} x={1018} y={500} maxScale={70} />
 *      match-cut dive: zooms into a round focal element (pupil, lens, clock) until it fills the screen,
 *      then cuts to `b`, whose background must be that element's colour
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { NB, SPRINGS, W } from "./theme";
import { Sfx } from "./sound";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const IrisWipe: React.FC<{ at: number; a: React.ReactNode; b: React.ReactNode; color?: string; x?: number; y?: number; duration?: number }> = ({
  at,
  a,
  b,
  color = NB.yellow.base,
  x = 960,
  y = 540,
  duration = 18,
}) => {
  return (
    <>
      {at > 0 && <Sfx at={at + Math.round(duration / 2)} name="whoosh" variant={1} peak dedupe />}
      <IrisWipeInner at={at} a={a} b={b} color={color} x={x} y={y} duration={duration} />
    </>
  );
};
const IrisWipeInner: React.FC<{ at: number; a: React.ReactNode; b: React.ReactNode; color: string; x: number; y: number; duration: number }> = ({ at, a, b, color, x, y, duration }) => {
  const frame = useCurrentFrame();
  if (frame < at) return <AbsoluteFill>{a}</AbsoluteFill>;
  const t = interpolate(frame, [at, at + duration], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  if (t >= 1) return <AbsoluteFill>{b}</AbsoluteFill>;
  const r = 60 * 35 * t; // base radius 60 px, scale 0 -> 35
  // a thin colour band leads (70 px shrinking to 30 px) and the new shot follows right inside it — a thick band
  // reads as a solid blob swallowing the subject (found in showreel round 2)
  const inner = Math.max(0, r - (30 + 40 * (1 - t)));
  return (
    <AbsoluteFill>
      {a}
      <AbsoluteFill style={{ clipPath: `circle(${r}px at ${x}px ${y}px)`, background: color }} />
      <AbsoluteFill style={{ clipPath: `circle(${inner}px at ${x}px ${y}px)` }}>{b}</AbsoluteFill>
    </AbsoluteFill>
  );
};

export const WhipSlide: React.FC<{ at: number; a: React.ReactNode; b: React.ReactNode; dir?: 1 | -1 }> = ({ at, a, b, dir = 1 }) => (
  <>
    {at > 0 && <Sfx at={at + 4} name="whoosh" variant={0} peak dedupe />}
    <WhipSlideInner at={at} a={a} b={b} dir={dir} />
  </>
);
const WhipSlideInner: React.FC<{ at: number; a: React.ReactNode; b: React.ReactNode; dir: 1 | -1 }> = ({ at, a, b, dir }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return <AbsoluteFill>{a}</AbsoluteFill>;
  const s = spring({ frame: frame - at, fps, config: SPRINGS.slide, durationInFrames: 20 });
  if (s >= 0.999) return <AbsoluteFill>{b}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${-dir * W * s}px)` }}>{a}</AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${dir * W * (1 - s)}px)` }}>{b}</AbsoluteFill>
    </AbsoluteFill>
  );
};

export const DiveZoom: React.FC<{ at: number; a: React.ReactNode; b: React.ReactNode; x: number; y: number; maxScale?: number; duration?: number }> = ({
  at,
  a,
  b,
  x,
  y,
  maxScale = 60,
  duration = 20,
}) => (
  <>
    {at > 0 && <Sfx at={at + duration} name="open" variant={0} peak dedupe />}
    <DiveZoomInner at={at} a={a} b={b} x={x} y={y} maxScale={maxScale} duration={duration} />
  </>
);
const DiveZoomInner: React.FC<{ at: number; a: React.ReactNode; b: React.ReactNode; x: number; y: number; maxScale: number; duration: number }> = ({ at, a, b, x, y, maxScale, duration }) => {
  const frame = useCurrentFrame();
  if (frame >= at + duration) return <AbsoluteFill>{b}</AbsoluteFill>;
  // exponential zoom feels like constant speed into the target; ease-in so it starts gently and rushes at the end
  const t = interpolate(frame, [at, at + duration], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const scale = Math.exp(Math.log(maxScale) * t);
  // pull the focal point toward the screen centre while zooming so the dive lands centred
  const cx = interpolate(t, [0, 1], [0, 960 - x]);
  const cy = interpolate(t, [0, 1], [0, 540 - y]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: `${x}px ${y}px`, transform: `translate(${cx}px, ${cy}px) scale(${scale})` }}>{a}</AbsoluteFill>
    </AbsoluteFill>
  );
};
