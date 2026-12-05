/**
 * Space shapes. All sizes in px at 1080p. Each component renders its own <svg> centred on its box,
 * so place them with <Place x y>.
 *
 *  <Planet size={300} hue="aqua" bands ring spin spot="coral" />    gas giant / rocky world
 *  <Sun size={260} />                                   glowing star with pulsing corona
 *  <Orbit rx ry color />                                dashed-free soft orbit ellipse
 *  <Comet size angle />                                 glowing head + tapered tail
 *  <Asteroid size seed />                               lumpy rock
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { alpha, C, HueName, Tone } from "../theme";
import { ShadedCircle, Shine, TOP_LEFT, Light, useUid } from "../shading";
import { rnd, rndRange } from "../motion";

export const Planet: React.FC<{
  size?: number;
  hue?: HueName;
  tone?: Tone; // custom colours instead of hue
  bands?: boolean; // gas-giant stripes
  craters?: boolean; // rocky spots
  ring?: HueName | false;
  ringTilt?: number; // degrees
  spin?: number; // band scroll speed (px per frame)
  atmosphere?: boolean; // outer glow halo
  light?: Light;
  spot?: HueName | false; // a storm spot (like Jupiter's Great Red Spot)
  seed?: string;
}> = ({ spot = false, size = 300, hue = "aqua", tone, bands = true, craters = false, ring = false, ringTilt = -18, spin = 0.25, atmosphere = true, light = TOP_LEFT, seed = "p" }) => {
  const frame = useCurrentFrame();
  const t = tone ?? C[hue];
  const id = useUid("pl");
  const R = 100;
  const box = ring ? 340 : 240; // viewBox size
  const rt = ring ? C[ring] : null;
  const ringEl = (half: "back" | "front") =>
    rt && (
      <g transform={`rotate(${ringTilt})`}>
        <clipPath id={`${id}${half}`}>
          {half === "back" ? <rect x={-200} y={-200} width={400} height={200} /> : <rect x={-200} y={0} width={400} height={200} />}
        </clipPath>
        <g clipPath={`url(#${id}${half})`}>
          <ellipse rx={165} ry={34} fill="none" stroke={alpha(rt.deep, 0.9)} strokeWidth={14} />
          <ellipse rx={148} ry={29} fill="none" stroke={alpha(rt.base, 0.95)} strokeWidth={10} />
          <ellipse rx={133} ry={25} fill="none" stroke={alpha(rt.light, 0.7)} strokeWidth={4} />
        </g>
      </g>
    );
  return (
    <svg width={size * (box / 240)} height={size * (box / 240)} viewBox={`${-box / 2} ${-box / 2} ${box} ${box}`} style={{ overflow: "visible" }}>
      {atmosphere && (
        <circle r={R * 1.18} fill={`url(#${id}atm)`} />
      )}
      <defs>
        <radialGradient id={`${id}atm`}>
          <stop offset="80%" stopColor={alpha(t.light, 0.35)} />
          <stop offset="100%" stopColor={alpha(t.light, 0)} />
        </radialGradient>
      </defs>
      {ringEl("back")}
      <ShadedCircle cx={0} cy={0} r={R} tone={t} light={light}>
        {bands &&
          [0, 1, 2, 3, 4, 5].map((i) => {
            const y = -80 + i * 30 + rndRange(`${seed}by${i}`, -6, 6);
            const h = rndRange(`${seed}bh${i}`, 8, 20);
            const off = ((frame * spin * (1 + i * 0.15)) % 400) - 200;
            const col = i % 2 ? t.light : t.deep;
            return (
              <g key={i} opacity={i % 2 ? 0.45 : 0.35}>
                {[-400, 0, 400].map((k) => (
                  <rect key={k} x={off + k - 200 + rnd(`${seed}bx${i}`) * 120} y={y} width={rndRange(`${seed}bw${i}`, 180, 320)} height={h} rx={h / 2} fill={col} />
                ))}
              </g>
            );
          })}
        {craters &&
          [0, 1, 2, 3, 4].map((i) => {
            const cx = rndRange(`${seed}cx${i}`, -70, 70);
            const cy = rndRange(`${seed}cy${i}`, -70, 70);
            const r = rndRange(`${seed}cr${i}`, 8, 22);
            return (
              <g key={i}>
                <circle cx={cx} cy={cy} r={r} fill={t.deep} opacity={0.45} />
                <circle cx={cx + r * 0.2} cy={cy + r * 0.2} r={r * 0.75} fill={t.base} opacity={0.5} />
              </g>
            );
          })}
        {spot && (
          <g transform={`translate(30 34)`}>
            <ellipse rx={30} ry={17} fill={C[spot].deep} />
            <ellipse rx={22} ry={11} cy={-2} fill={C[spot].base} />
            <ellipse rx={10} ry={4} cx={-6} cy={-5} fill={C[spot].light} opacity={0.8} />
          </g>
        )}
      </ShadedCircle>
      <Shine cx={-48} cy={-52} r={13} opacity={0.35} />
      {ringEl("front")}
    </svg>
  );
};

export const Sun: React.FC<{ size?: number; hue?: HueName; pulse?: boolean }> = ({ size = 260, hue = "mango", pulse = true }) => {
  const frame = useCurrentFrame();
  const t = C[hue];
  const id = useUid("sun");
  const p = pulse ? 1 + Math.sin(frame / 22) * 0.03 : 1;
  return (
    <svg width={size * 2} height={size * 2} viewBox="-200 -200 400 400" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id={`${id}c`}>
          <stop offset="35%" stopColor={alpha(t.light, 0.55)} />
          <stop offset="100%" stopColor={alpha(t.base, 0)} />
        </radialGradient>
        <radialGradient id={`${id}b`} cx="40%" cy="38%">
          <stop offset="0%" stopColor={C.cream} />
          <stop offset="40%" stopColor={t.light} />
          <stop offset="100%" stopColor={t.base} />
        </radialGradient>
      </defs>
      <circle r={190 * p} fill={`url(#${id}c)`} />
      {new Array(12).fill(0).map((_, i) => {
        const a = (i / 12) * Math.PI * 2 + frame / 400;
        const len = 120 + Math.sin(frame / 18 + i) * 10;
        return (
          <ellipse key={i} cx={Math.cos(a) * len} cy={Math.sin(a) * len} rx={18} ry={8} transform={`rotate(${(a * 180) / Math.PI} ${Math.cos(a) * len} ${Math.sin(a) * len})`} fill={alpha(t.light, 0.6)} />
        );
      })}
      <circle r={100} fill={`url(#${id}b)`} />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={rndRange(`sx${i}`, -50, 50)} cy={rndRange(`sy${i}`, -50, 50)} r={rndRange(`sr${i}`, 8, 16)} fill={t.base} opacity={0.35 + Math.sin(frame / 30 + i) * 0.15} />
      ))}
    </svg>
  );
};

/** Orbit path ellipse. progress (0..1) draws it on. */
export const Orbit: React.FC<{ rx: number; ry: number; color?: string; width?: number; progress?: number; rotate?: number }> = ({
  rx,
  ry,
  color = C.mist,
  width = 3,
  progress = 1,
  rotate = 0,
}) => {
  const len = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  return (
    <svg width={rx * 2 + 20} height={ry * 2 + 20} viewBox={`${-rx - 10} ${-ry - 10} ${rx * 2 + 20} ${ry * 2 + 20}`} style={{ overflow: "visible" }}>
      <ellipse rx={rx} ry={ry} transform={`rotate(${rotate})`} fill="none" stroke={alpha(color, 0.35)} strokeWidth={width} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - progress)} />
    </svg>
  );
};

/** Point on an orbit at angle (radians). Use with <Place> to move a moon along an <Orbit>. */
export const orbitPoint = (rx: number, ry: number, angle: number, rotateDeg = 0) => {
  const x = Math.cos(angle) * rx;
  const y = Math.sin(angle) * ry;
  const r = (rotateDeg * Math.PI) / 180;
  return { x: x * Math.cos(r) - y * Math.sin(r), y: x * Math.sin(r) + y * Math.cos(r), behind: Math.sin(angle) < 0 };
};

export const Comet: React.FC<{ size?: number; angle?: number; hue?: HueName }> = ({ size = 200, angle = 200, hue = "aqua" }) => {
  const t = C[hue];
  const id = useUid("cm");
  return (
    <svg width={size * 2} height={size * 2} viewBox="-200 -200 400 400" style={{ overflow: "visible", transform: `rotate(${angle}deg)` }}>
      <defs>
        <linearGradient id={`${id}t`} x1="0" x2="1">
          <stop offset="0%" stopColor={alpha(t.light, 0.9)} />
          <stop offset="100%" stopColor={alpha(t.base, 0)} />
        </linearGradient>
      </defs>
      <path d="M0,-22 C80,-30 160,-8 200,0 C160,8 80,30 0,22 Z" fill={`url(#${id}t)`} />
      <circle r={30} fill={alpha(t.light, 0.35)} />
      <circle r={18} fill={C.cream} />
    </svg>
  );
};

export const Asteroid: React.FC<{ size?: number; seed?: string; tone?: Tone }> = ({ size = 80, seed = "a", tone }) => {
  const t = tone ?? { light: "#B9A6E8", base: "#7A68B8", deep: "#45367F" };
  const pts = new Array(9).fill(0).map((_, i) => {
    const a = (i / 9) * Math.PI * 2;
    const r = rndRange(`${seed}${i}`, 78, 100);
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  const d = pts.map((p, i) => {
    const n = pts[(i + 1) % pts.length];
    const mx = (p[0] + n[0]) / 2;
    const my = (p[1] + n[1]) / 2;
    return `${i === 0 ? `M${mx},${my}` : ""} Q${n[0]},${n[1]} ${(n[0] + pts[(i + 2) % pts.length][0]) / 2},${(n[1] + pts[(i + 2) % pts.length][1]) / 2}`;
  });
  const id = useUid("as");
  return (
    <svg width={size} height={size} viewBox="-110 -110 220 220">
      <defs>
        <clipPath id={id}>
          <path d={d.join(" ")} />
        </clipPath>
      </defs>
      <path d={d.join(" ")} fill={t.base} />
      <g clipPath={`url(#${id})`}>
        <circle cx={30} cy={34} r={95} fill={t.deep} opacity={0.6} />
        <circle cx={-40} cy={-40} r={50} fill={t.light} opacity={0.35} />
        <circle cx={rndRange(seed + "c", -30, 30)} cy={rndRange(seed + "d", -30, 30)} r={16} fill={t.deep} opacity={0.5} />
      </g>
    </svg>
  );
};
