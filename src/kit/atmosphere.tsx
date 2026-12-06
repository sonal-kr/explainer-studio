/**
 * Atmosphere: the things that make a flat scene feel rich.
 *  <Backdrop mood="space" />   gradient world + ambient light blobs + stars + vignette
 *  <Grain />                   film grain on top of everything (SceneShell adds it for you)
 *  <Glow color size>           soft light around any child (CSS filter: SMALL things only)
 *  <Halo color size>           cheap round glow behind a child (gradient: planets, suns, big or zoomed things)
 *  <LightBlob>                 a big soft coloured light in the background
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { alpha, H, MOODS, MoodName, W } from "./theme";
import { float, rnd, rndRange } from "./motion";

export const LightBlob: React.FC<{ x: number; y: number; r: number; color: string; opacity?: number }> = ({
  x,
  y,
  r,
  color,
  opacity = 0.35,
}) => (
  <div
    style={{
      position: "absolute",
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: "50%",
      background: `radial-gradient(circle, ${alpha(color, opacity)} 0%, ${alpha(color, opacity * 0.4)} 40%, ${alpha(color, 0)} 70%)`,
    }}
  />
);

export const Stars: React.FC<{ count?: number; seed?: string; drift?: number; twinkle?: boolean }> = ({
  count = 160,
  seed = "stars",
  drift = 0,
  twinkle = true,
}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {new Array(count).fill(0).map((_, i) => {
        const x = (rnd(`${seed}x${i}`) * (W + 200) - 100 - frame * drift * (0.3 + rnd(`${seed}d${i}`))) % (W + 200);
        const y = rnd(`${seed}y${i}`) * H;
        const big = rnd(`${seed}b${i}`) > 0.93;
        const r = big ? rndRange(`${seed}r${i}`, 1.8, 3) : rndRange(`${seed}r${i}`, 0.6, 1.6);
        const tw = twinkle ? 0.55 + 0.45 * Math.sin(frame / 25 + rnd(`${seed}p${i}`) * 20) : 1;
        const hue = rnd(`${seed}h${i}`);
        const fill = hue > 0.85 ? "#FFD98A" : hue > 0.7 ? "#9BFFF2" : "#FFF3E2";
        return (
          <g key={i} opacity={tw * (big ? 1 : 0.75)}>
            {big && <circle cx={x < 0 ? x + W + 200 : x} cy={y} r={r * 3.5} fill={alpha(fill, 0.15)} />}
            <circle cx={x < 0 ? x + W + 200 : x} cy={y} r={r} fill={fill} />
          </g>
        );
      })}
    </svg>
  );
};

export const Vignette: React.FC<{ strength?: number; color?: string }> = ({ strength = 0.55, color = "#07061A" }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 70% at 50% 50%, ${alpha(color, 0)} 55%, ${alpha(color, strength)} 100%)`,
      pointerEvents: "none",
    }}
  />
);

/** Animated film grain. Cheap SVG noise, reseeded 12x per second (looks like real grain, not static). */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.07 }) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 5) % 30;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <filter id={`grain${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter={`url(#grain${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Backdrop: React.FC<{ mood: MoodName; stars?: boolean; glows?: boolean; vignette?: boolean; starDrift?: number }> = ({
  mood,
  stars,
  glows = true,
  vignette = true,
  starDrift = 0.05,
}) => {
  const m = MOODS[mood];
  const frame = useCurrentFrame();
  const showStars = stars ?? m.stars;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 85% at 50% 45%, ${m.bg[0]} 0%, ${m.bg[1]} 100%)` }}>
      {glows && (
        <>
          <LightBlob x={W * 0.22 + float(frame, 30, 14)} y={H * 0.3} r={700} color={m.glows[0]} opacity={0.22} />
          <LightBlob x={W * 0.8} y={H * 0.75 + float(frame, 25, 17, 1)} r={650} color={m.glows[1]} opacity={0.18} />
        </>
      )}
      {showStars && <Stars drift={starDrift} />}
      {vignette && <Vignette />}
    </AbsoluteFill>
  );
};

/**
 * Halo: a soft round glow behind the child, drawn with a radial gradient (no CSS filter).
 * Costs almost nothing at any size, so use it for big objects and anything the camera zooms into.
 * Assumes the child is roughly round and fills its box (planets, suns, cells, Nova).
 * size: px the glow reaches past the child's edge (at 1080p).
 */
export const Halo: React.FC<{ color: string; size?: number; intensity?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  color,
  size = 24,
  intensity = 1,
  children,
  style,
}) => {
  const reach = size * 1.6;
  const a = (k: number) => alpha(color, Math.min(1, k * intensity));
  return (
    <div style={{ position: "relative", ...style }}>
      <div
        style={{
          position: "absolute",
          inset: -reach,
          borderRadius: "50%",
          pointerEvents: "none",
          // inner part hides under the child; the visible ring fades from the child's edge outwards
          background: `radial-gradient(circle closest-side, ${a(0.85)} 0%, ${a(0.85)} calc(100% - ${reach}px), ${a(0.45)} calc(100% - ${reach * 0.72}px), ${a(0.14)} calc(100% - ${reach * 0.35}px), ${a(0)} 100%)`,
        }}
      />
      <div style={{ position: "relative" }}>{children}</div>
    </div>
  );
};

/**
 * Glow around any child (uses drop-shadow so it follows the real shape).
 * size: px of blur at 1080p. Two layered shadows = soft core + wide halo.
 *
 * SPEED RULE: CSS filters are redrawn at full 4K size on every frame. On a big object, or anything the
 * camera zooms into, one cloud chunk can take HOURS. Use <Glow> only on small things (stars, icons,
 * labels, small screens). For planets, suns, cells and other big/round things use <Halo>, or pass
 * `fast` (draws a <Halo> instead of the filter).
 */
export const Glow: React.FC<{ color: string; size?: number; intensity?: number; fast?: boolean; children: React.ReactNode; style?: React.CSSProperties }> = ({
  color,
  size = 24,
  intensity = 1,
  fast = false,
  children,
  style,
}) =>
  fast ? (
    <Halo color={color} size={size} intensity={intensity} style={style}>
      {children}
    </Halo>
  ) : (
    <div
      style={{
        filter: `drop-shadow(0 0 ${size * 0.35}px ${alpha(color, 0.9 * intensity)}) drop-shadow(0 0 ${size}px ${alpha(color, 0.55 * intensity)})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
