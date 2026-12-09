/**
 * Minimal on-screen text and pointers. TEXT RULE: at most ~4 words on screen, only for numbers, names
 * and key terms. Never subtitles, never full sentences.
 *
 *  <Label text="Mitochondria" hue="mango" in={cue} />     pill label that springs in
 *  <BigNumber from={0} to={8000000000} start end suffix="" />  counting number
 *  <Arrow from={[x,y]} to={[x,y]} progress color />             soft curved pointer
 *  <Sparkle size hue />                                   4-point twinkle star (accent)
 *  <Particles count area hue />                           floating dust/specks for depth
 *  <Burst at={cue} hue />                                 radial pop of dots for emphasis
 */
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig, spring } from "remotion";
import { alpha, C, FONT, HueName, SPRINGS } from "../theme";
import { rnd, rndRange } from "../motion";
import { CountTicks, Sfx } from "../sound";

export const Label: React.FC<{ text: string; hue?: HueName; in?: number; out?: number; size?: number; solid?: boolean }> = ({
  text,
  hue = "mango",
  in: inAt = 0,
  out,
  size = 44,
  solid = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - inAt, fps, config: SPRINGS.pop });
  const b = out === undefined ? 0 : spring({ frame: frame - out, fps, config: SPRINGS.snappy });
  const v = a * (1 - b);
  const t = C[hue];
  return (
    <>
    {inAt > 0 && <Sfx at={inAt} name="pop" dedupe />}
    <div
      style={{
        transform: `scale(${Math.max(0, v)}) translateY(${(1 - v) * 20}px)`,
        opacity: interpolate(frame - inAt, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * (1 - b),
        fontFamily: FONT.display,
        fontWeight: 600,
        fontSize: size,
        letterSpacing: 0.5,
        color: solid ? C.night : t.light,
        background: solid ? `linear-gradient(180deg, ${t.light}, ${t.base})` : "transparent",
        padding: solid ? `${size * 0.22}px ${size * 0.6}px` : 0,
        borderRadius: size,
        whiteSpace: "nowrap",
        boxShadow: solid ? `0 ${size * 0.12}px 0 ${t.deep}, 0 0 ${size}px ${alpha(t.base, 0.45)}` : "none",
        textShadow: solid ? "none" : `0 0 ${size * 0.5}px ${alpha(t.base, 0.8)}`,
      }}
    >
      {text}
    </div>
    </>
  );
};

const fmt = (n: number, decimals: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export const BigNumber: React.FC<{
  from?: number;
  to: number;
  start?: number; // frame counting starts
  end?: number; // frame counting ends
  decimals?: number;
  prefix?: string;
  suffix?: string;
  hue?: HueName;
  size?: number;
}> = ({ from = 0, to, start = 0, end = 60, decimals = 0, prefix = "", suffix = "", hue = "mango", size = 150 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - start, fps, config: SPRINGS.pop });
  const t = interpolate(frame, [start, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eased = 1 - Math.pow(1 - t, 3);
  const val = from + (to - from) * eased;
  const c = C[hue];
  return (
    <>
    {start > 0 && <Sfx at={start} name="pop" dedupe />}
    {start > 0 && from !== to && <CountTicks start={start + 4} end={end} />}
    <div
      style={{
        fontFamily: FONT.display,
        fontWeight: 700,
        fontSize: size,
        color: c.light,
        transform: `scale(${Math.max(0, pop)})`,
        textShadow: `0 ${size * 0.05}px 0 ${c.deep}, 0 0 ${size * 0.4}px ${alpha(c.base, 0.7)}`,
        whiteSpace: "nowrap",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {prefix}
      {fmt(val, decimals)}
      {suffix}
    </div>
    </>
  );
};

/** Curved soft arrow from -> to (absolute px in a full-frame svg). progress 0..1 draws it. */
export const Arrow: React.FC<{ from: [number, number]; to: [number, number]; bend?: number; color?: string; progress?: number; width?: number }> = ({
  from,
  to,
  bend = 0.25,
  color: col = C.cream,
  progress = 1,
  width = 10,
}) => {
  const mx = (from[0] + to[0]) / 2 - (to[1] - from[1]) * bend;
  const my = (from[1] + to[1]) / 2 + (to[0] - from[0]) * bend;
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]) * 1.2;
  const ang = Math.atan2(to[1] - my, to[0] - mx);
  const head = 26;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <path d={`M${from[0]},${from[1]} Q${mx},${my} ${to[0]},${to[1]}`} fill="none" stroke={col} strokeWidth={width} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - progress)} />
      {progress > 0.95 && (
        <path
          d={`M${to[0] - Math.cos(ang - 0.5) * head},${to[1] - Math.sin(ang - 0.5) * head} L${to[0]},${to[1]} L${to[0] - Math.cos(ang + 0.5) * head},${to[1] - Math.sin(ang + 0.5) * head}`}
          fill="none"
          stroke={col}
          strokeWidth={width}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

export const Sparkle: React.FC<{ size?: number; hue?: HueName; twinkle?: boolean; seed?: string }> = ({ size = 40, hue = "mango", twinkle = true, seed = "sp" }) => {
  const frame = useCurrentFrame();
  const s = twinkle ? 0.6 + 0.4 * Math.abs(Math.sin(frame / 20 + rnd(seed) * 6)) : 1;
  const c = C[hue];
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ overflow: "visible", transform: `scale(${s}) rotate(${frame * 0.3}deg)` }}>
      <circle r={30} fill={alpha(c.light, 0.25)} />
      <path d="M0,-50 C6,-8 8,-6 50,0 C8,6 6,8 0,50 C-6,8 -8,6 -50,0 C-8,-6 -6,-8 0,-50Z" fill={c.light} />
    </svg>
  );
};

/** Floating specks across an area. Put in a near <Layer depth={1.3}> for parallax depth. */
export const Particles: React.FC<{ count?: number; width?: number; height?: number; hue?: HueName; seed?: string; maxR?: number; speed?: number }> = ({
  count = 40,
  width = 1920,
  height = 1080,
  hue = "aqua",
  seed = "pt",
  maxR = 6,
  speed = 0.3,
}) => {
  const frame = useCurrentFrame();
  const c = C[hue];
  return (
    <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {new Array(count).fill(0).map((_, i) => {
        const x = rnd(`${seed}x${i}`) * width + Math.sin(frame / 90 + i) * 20;
        const y = (((rnd(`${seed}y${i}`) * height - frame * speed * rndRange(`${seed}s${i}`, 0.3, 1)) % height) + height) % height;
        const r = rndRange(`${seed}r${i}`, 1.5, maxR);
        return <circle key={i} cx={x} cy={y} r={r} fill={i % 4 === 0 ? c.light : alpha(c.base, 0.6)} opacity={0.4 + 0.4 * Math.sin(frame / 30 + i)} />;
      })}
    </svg>
  );
};

/** Emphasis burst: dots fly out from centre at frame `at`. */
export const Burst: React.FC<{ at?: number; hue?: HueName; size?: number; count?: number }> = ({ at = 0, hue = "mango", size = 300, count = 12 }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame - at, [0, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (t <= 0 || t >= 1) return null;
  const ease = 1 - Math.pow(1 - t, 3);
  const c = C[hue];
  return (
    <svg width={size} height={size} viewBox="-100 -100 200 200" style={{ overflow: "visible" }}>
      <circle r={30 + ease * 70} fill="none" stroke={alpha(c.light, 1 - t)} strokeWidth={6 * (1 - t)} />
      {new Array(count).fill(0).map((_, i) => {
        const a = (i / count) * Math.PI * 2;
        return <circle key={i} cx={Math.cos(a) * (30 + ease * 80)} cy={Math.sin(a) * (30 + ease * 80)} r={7 * (1 - t)} fill={i % 2 ? c.light : c.base} />;
      })}
    </svg>
  );
};
