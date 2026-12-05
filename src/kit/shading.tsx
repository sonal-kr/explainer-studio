/**
 * The LUMEN shading recipe, as SVG building blocks. Use these inside your own <svg> drawings so
 * custom objects look like the kit:
 *
 *   1. Body: soft radial gradient light -> base -> deep (light comes from top-left by default).
 *   2. Shadow crescent: crisp crescent of `deep` on the side away from the light.
 *   3. Rim light: thin crescent of `light` on the lit edge; bounce light (orchid) on the shadow edge.
 *   4. Glow: wrap the whole object in <Glow> (atmosphere.tsx) when it emits light or is the focus.
 *   No strokes/outlines. No pure black. Details are shapes, not lines.
 */
import React, { useId } from "react";
import { Tone } from "./theme";

/** Safe unique id for SVG defs (React ids contain characters that break url(#...)). */
export const useUid = (p = "u") => p + useId().replace(/[^a-zA-Z0-9]/g, "");

export type Light = { x: number; y: number }; // direction the light comes FROM, unit-ish vector. Default top-left.
export const TOP_LEFT: Light = { x: -0.6, y: -0.8 };

/** Shaded circle body: gradient + shadow crescent + rim light. Draw inside an <svg>. */
export const ShadedCircle: React.FC<{
  cx: number;
  cy: number;
  r: number;
  tone: Tone;
  light?: Light;
  shadow?: number; // 0..1 opacity of the shadow crescent
  rim?: number; // 0..1 opacity of the rim light
  bounce?: string | false; // coloured reflected light on the shadow edge (the "3D" touch). Default orchid.
  children?: React.ReactNode; // extra details (bands, craters) — clipped to the circle
}> = ({ cx, cy, r, tone, light = TOP_LEFT, shadow = 0.55, rim = 0.6, bounce = "#DDA8FF", children }) => {
  const id = useUid("sc");
  const gx = 50 + light.x * 25;
  const gy = 50 + light.y * 25;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}g`} cx={`${gx}%`} cy={`${gy}%`} r="75%">
          <stop offset="0%" stopColor={tone.light} />
          <stop offset="45%" stopColor={tone.base} />
          <stop offset="100%" stopColor={tone.deep} />
        </radialGradient>
        <clipPath id={`${id}c`}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
        <mask id={`${id}s`}>
          <circle cx={cx} cy={cy} r={r} fill="white" />
          <circle cx={cx + light.x * r * 0.32} cy={cy + light.y * r * 0.32} r={r * 1.02} fill="black" />
        </mask>
        <mask id={`${id}r`}>
          <circle cx={cx} cy={cy} r={r * 0.97} fill="white" />
          <circle cx={cx - light.x * r * 0.07} cy={cy - light.y * r * 0.07} r={r * 0.97} fill="black" />
        </mask>
        <mask id={`${id}b`}>
          <circle cx={cx} cy={cy} r={r * 0.98} fill="white" />
          <circle cx={cx + light.x * r * 0.12} cy={cy + light.y * r * 0.12} r={r * 0.98} fill="black" />
        </mask>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id}c)`}>{children}</g>
      <circle cx={cx} cy={cy} r={r} fill={tone.deep} opacity={shadow} mask={`url(#${id}s)`} />
      {bounce && <circle cx={cx} cy={cy} r={r} fill={bounce} opacity={0.4} mask={`url(#${id}b)`} />}
      <circle cx={cx} cy={cy} r={r} fill={tone.light} opacity={rim} mask={`url(#${id}r)`} />
    </g>
  );
};

/** Small glossy highlight blob (the "shine" spot on round things). */
export const Shine: React.FC<{ cx: number; cy: number; r: number; color?: string; opacity?: number }> = ({
  cx,
  cy,
  r,
  color = "#FFF3E2",
  opacity = 0.7,
}) => (
  <g opacity={opacity}>
    <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.62} transform={`rotate(-35 ${cx} ${cy})`} fill={color} />
    <circle cx={cx + r * 1.35} cy={cy + r * 0.7} r={r * 0.28} fill={color} />
  </g>
);
