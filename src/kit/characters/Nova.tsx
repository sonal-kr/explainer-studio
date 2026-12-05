/**
 * NOVA â€” the channel mascot. A small floating aqua creature with a glossy, jelly-like body and a
 * mango orbit ring carrying a tiny moon (a nod to atoms, planets and cells: space, tech and medicine).
 * Nova never speaks; it reacts, points, and guides the eye. Use it 0â€“2 times per scene.
 *
 *  <Nova size={220} emotion="happy" pose="wave" look={[1, 0]} in={cue} />
 *
 * emotion: neutral | happy | wow | worried | thinking | sleepy
 * pose:    idle | wave | point | cheer | think | hold   (point uses `look` as direction)
 */
import React from "react";
import { useCurrentFrame, useVideoConfig, spring } from "remotion";
import { alpha, C, SPRINGS } from "../theme";
import { blink, float } from "../motion";
import { ShadedCircle, useUid } from "../shading";

export type NovaEmotion = "neutral" | "happy" | "wow" | "worried" | "thinking" | "sleepy";
export type NovaPose = "idle" | "wave" | "point" | "cheer" | "think" | "hold";

const BODY = "M0,-88 C52,-88 86,-48 86,6 C86,60 50,88 0,88 C-50,88 -86,60 -86,6 C-86,-48 -52,-88 0,-88Z";

export const Nova: React.FC<{
  size?: number;
  emotion?: NovaEmotion;
  pose?: NovaPose;
  look?: [number, number]; // -1..1 eye direction
  in?: number; // frame it pops in (default 0 = already there)
  ring?: boolean;
  flip?: boolean;
  seed?: string;
}> = ({ size = 220, emotion = "neutral", pose = "idle", look = [0, 0], in: inAt = 0, ring = true, flip = false, seed = "nova" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const id = useUid("nv");
  const t = C.aqua;
  const appear = inAt > 0 ? spring({ frame: frame - inAt, fps, config: SPRINGS.wobble }) : 1;
  const bob = float(frame, 6, 2.4);
  const squash = 1 + Math.sin(frame / 23) * 0.025;
  const eyeOpen = emotion === "sleepy" ? 1 : blink(frame, seed);
  const eyeScale = emotion === "wow" ? 1.15 : 1;
  const px = look[0] * 6;
  const py = look[1] * 6;
  const eAng = (frame / 30) % (Math.PI * 2);
  const ex = Math.cos(eAng) * 124;
  const ey = Math.sin(eAng) * 26;
  const moonFront = Math.sin(eAng) > 0;

  const w = Math.sin(frame / 6) * 18;
  const hands: Record<NovaPose, [number, number][]> = {
    idle: [[-100, 26 + Math.sin(frame / 20) * 4], [100, 26 + Math.cos(frame / 20) * 4]],
    wave: [[-100, 30], [106 + w * 0.3, -66 + Math.abs(w) * 0.4]],
    point: [[-100, 30], [116 * (look[0] >= 0 ? 1 : -1), look[1] * 40]],
    cheer: [[-100, -74 + Math.sin(frame / 8) * 6], [100, -74 + Math.cos(frame / 8) * 6]],
    think: [[-100, 30], [40, 56]],
    hold: [[-58, 74], [58, 74]],
  };

  // eyelid coverage per mood (0 = open)
  const lid = emotion === "sleepy" ? 0.55 : emotion === "worried" ? 0.25 : emotion === "thinking" ? 0.3 : emotion === "happy" ? 0.15 : 0;
  const lidTilt = emotion === "worried" ? 14 : emotion === "thinking" ? -6 : 0;

  const mouth = () => {
    switch (emotion) {
      case "happy":
        return (
          <g>
            <path d="M-22,30 Q0,62 22,30 Q0,38 -22,30Z" fill={C.rose.deep} />
            <path d="M-12,44 Q0,56 12,44 Q0,41 -12,44Z" fill={C.coral.base} />
          </g>
        );
      case "wow":
        return (
          <g>
            <ellipse cx={0} cy={42} rx={12} ry={16} fill={C.rose.deep} />
            <ellipse cx={0} cy={50} rx={7} ry={5} fill={C.coral.base} />
          </g>
        );
      case "worried":
        return <path d="M-16,44 Q-8,36 0,42 Q8,48 16,40" fill="none" stroke={C.night} strokeWidth={5} strokeLinecap="round" />;
      case "thinking":
        return <path d="M-4,42 Q8,38 18,40" fill="none" stroke={C.night} strokeWidth={5} strokeLinecap="round" />;
      case "sleepy":
        return <ellipse cx={0} cy={42} rx={7} ry={5} fill={C.rose.deep} />;
      default:
        return <path d="M-13,36 Q0,49 13,36" fill="none" stroke={C.night} strokeWidth={5.5} strokeLinecap="round" />;
    }
  };

  const eye = (side: -1 | 1) => (
    <g transform={`translate(${side * 32} -12) scale(${eyeScale} ${eyeScale * eyeOpen})`}>
      <ellipse rx={22} ry={26} fill={t.deep} opacity={0.35} transform="translate(0 3)" />
      <ellipse rx={21} ry={25} fill={C.cream} />
      <ellipse rx={21} ry={10} cy={17} fill={C.mist} opacity={0.6} />
      <circle cx={px} cy={py + 3} r={14} fill={`url(#${id}iris)`} />
      <circle cx={px} cy={py + 4} r={7.5} fill={C.night} />
      <circle cx={px - 6} cy={py - 4} r={5.5} fill={C.cream} />
      <circle cx={px + 5} cy={py + 9} r={2.2} fill={C.cream} opacity={0.85} />
      {lid > 0 && (
        <g transform={`rotate(${side * lidTilt})`} clipPath={`url(#${id}eye)`}>
          <rect x={-24} y={-30} width={48} height={4 + 52 * lid} fill={t.base} />
          <rect x={-24} y={-30 + 52 * lid} width={48} height={3.5} rx={1.75} fill={t.deep} />
        </g>
      )}
    </g>
  );

  const ringHalf = (front: boolean) => (
    <g transform="translate(0 52) rotate(-10)" opacity={ring ? 1 : 0}>
      <clipPath id={`${id}r${front ? "f" : "b"}`}>
        {front ? <rect x={-160} y={0} width={320} height={60} /> : <rect x={-160} y={-60} width={320} height={60} />}
      </clipPath>
      <g clipPath={`url(#${id}r${front ? "f" : "b"})`}>
        <ellipse rx={124} ry={26} fill="none" stroke={C.mango.deep} strokeWidth={13} />
        {front && <ellipse rx={124} ry={26} fill="none" stroke={C.mango.base} strokeWidth={8} transform="translate(0 -2)" />}
        {front && <ellipse rx={124} ry={26} fill="none" stroke={alpha(C.mango.light, 0.9)} strokeWidth={2.5} transform="translate(0 -5)" />}
        {!front && <ellipse rx={124} ry={26} fill="none" stroke={alpha(C.mango.base, 0.6)} strokeWidth={6} transform="translate(0 -1)" />}
      </g>
      {moonFront === front && (
        <g>
          <circle cx={ex} cy={ey} r={front ? 22 : 16} fill={alpha(C.coral.light, 0.3)} />
          <ShadedCircle cx={ex} cy={ey} r={front ? 12 : 9} tone={C.coral} />
        </g>
      )}
    </g>
  );

  const hand = ([x, y]: [number, number], k: number) => (
    <g key={k}>
      <circle cx={x} cy={y + 4} r={16} fill={alpha(C.ink, 0.15)} />
      <ShadedCircle cx={x} cy={y} r={15} tone={t} shadow={0.6} rim={0.7} />
      <circle cx={x - 5} cy={y - 6} r={4} fill={C.cream} opacity={0.85} />
    </g>
  );

  return (
    <div style={{ width: size * 1.3, height: size * 1.3, transform: `scale(${Math.max(0, appear)}) ${flip ? "scaleX(-1)" : ""}`, opacity: Math.min(1, appear * 2) }}>
      <svg width={size * 1.3} height={size * 1.3} viewBox="-160 -160 320 320" style={{ overflow: "visible" }}>
        <defs>
          <radialGradient id={`${id}b`} cx="36%" cy="28%" r="85%">
            <stop offset="0%" stopColor={t.light} />
            <stop offset="42%" stopColor={t.base} />
            <stop offset="100%" stopColor={t.deep} />
          </radialGradient>
          <radialGradient id={`${id}core`} cx="50%" cy="60%" r="50%">
            <stop offset="0%" stopColor={alpha(t.light, 0.55)} />
            <stop offset="100%" stopColor={alpha(t.light, 0)} />
          </radialGradient>
          <radialGradient id={`${id}aura`}>
            <stop offset="55%" stopColor={alpha(t.base, 0.35)} />
            <stop offset="100%" stopColor={alpha(t.base, 0)} />
          </radialGradient>
          <radialGradient id={`${id}iris`} cx="40%" cy="30%">
            <stop offset="0%" stopColor={C.orchid.light} />
            <stop offset="60%" stopColor={C.orchid.base} />
            <stop offset="100%" stopColor={C.orchid.deep} />
          </radialGradient>
          <clipPath id={`${id}eye`}>
            <ellipse rx={21.5} ry={25.5} />
          </clipPath>
          <clipPath id={`${id}c`}>
            <path d={BODY} />
          </clipPath>
        </defs>
        <ellipse cx={0} cy={150} rx={72 - bob} ry={12} fill={alpha(t.base, 0.2)} />
        <g transform={`translate(0 ${bob}) scale(${1 / squash} ${squash})`}>
          <circle r={150} fill={`url(#${id}aura)`} />
          {ringHalf(false)}
          <path d={BODY} fill={`url(#${id}b)`} />
          <g clipPath={`url(#${id}c)`}>
            {/* subsurface glow */}
            <ellipse cx={0} cy={30} rx={70} ry={56} fill={`url(#${id}core)`} />
            {/* crisp shadow plane (bottom-right) */}
            <ellipse cx={46} cy={52} rx={96} ry={84} fill={t.deep} opacity={0.75} transform="rotate(-20 46 52)" />
            {/* bounce light from below (orchid) */}
            <ellipse cx={64} cy={78} rx={46} ry={22} fill={C.orchid.light} opacity={0.45} transform="rotate(-30 64 78)" />
            {/* rim light top-left */}
            <path d={BODY} transform="translate(-7 -8)" fill="none" stroke={alpha(t.light, 0.85)} strokeWidth={6} />
          </g>
          {/* big glossy highlights */}
          <ellipse cx={-40} cy={-58} rx={22} ry={11} transform="rotate(-35 -40 -58)" fill={C.cream} opacity={0.9} />
          <circle cx={-16} cy={-72} r={5} fill={C.cream} opacity={0.9} />
          <ellipse cx={58} cy={-30} rx={6} ry={14} transform="rotate(20 58 -30)" fill={C.cream} opacity={0.35} />
          {/* cheeks */}
          <ellipse cx={-56} cy={20} rx={14} ry={8} fill={C.rose.base} opacity={emotion === "worried" ? 0.25 : 0.55} />
          <ellipse cx={56} cy={20} rx={14} ry={8} fill={C.rose.base} opacity={emotion === "worried" ? 0.25 : 0.55} />
          {eye(-1)}
          {eye(1)}
          {mouth()}
          {ringHalf(true)}
          {hands[pose].map(hand)}
          {pose === "think" && emotion === "thinking" && (
            <g opacity={0.85}>
              <circle cx={74} cy={-104} r={6} fill={C.mist} />
              <circle cx={92} cy={-126} r={9} fill={C.mist} />
              <circle cx={116} cy={-152} r={14} fill={C.mist} />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};
