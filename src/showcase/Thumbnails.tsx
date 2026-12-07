/**
 * YouTube thumbnails (one still each). Render with:
 *   npm run stills -- blind-40-minutes-THUMB --frames 30 --scale 1
 * then copy out/stills/<id>/f00030.jpg to art/thumbnails/.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { alpha, FONT, mix, NB } from "../kit/theme";
import { Grain, LightBlob } from "../kit/atmosphere";
import { rnd } from "../kit/motion";
import { EyeBall, GIRL, Person } from "../videos/blind-40-minutes/parts";

const EYE = { cx: 1380, cy: 560, r: 350 };
const SPLIT = EYE.cy + 60; // where the "cut feed" slices the eye
const GAP = 84;

/** Pale yellow light wedges fanning out from (x, y). */
const Rays: React.FC<{ x: number; y: number; n: number; len: number; color: string; o: number }> = ({ x, y, n, len, color, o }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
    {new Array(n).fill(0).map((_, i) => {
      const a0 = (i / n) * Math.PI * 2;
      const a1 = a0 + (Math.PI * 2) / n / 2.2;
      return <path key={i} d={`M${x},${y} L${x + Math.cos(a0) * len},${y + Math.sin(a0) * len} L${x + Math.cos(a1) * len},${y + Math.sin(a1) * len}Z`} fill={alpha(color, o)} />;
    })}
  </svg>
);

/** The eye, sliced in two by a dark "no signal" band: top half slips left, bottom half slips right. */
const GlitchEye: React.FC = () => {
  const { cx, cy, r } = EYE;
  const eye = <EyeBall cx={cx} cy={cy} r={r} gaze={-0.05} lids={1} />;
  const bandTop = SPLIT - GAP / 2;
  const pixels = new Array(70).fill(0).map((_, i) => {
    const x = cx - r * 1.25 + rnd(`px${i}`) * r * 2.9;
    const y = bandTop + 6 + rnd(`py${i}`) * (GAP - 20);
    const w = 10 + rnd(`pw${i}`) * 34;
    const c = [NB.cyan.base, NB.magenta.base, NB.violet.light, NB.cyan.light][i % 4];
    return { x, y, w, c, o: 0.35 + rnd(`po${i}`) * 0.6 };
  });
  // flying pixel fragments breaking off the right edge
  const bits = new Array(16).fill(0).map((_, i) => {
    const t = i / 16;
    return {
      x: cx + r * 1.05 + t * 360 + rnd(`bx${i}`) * 40,
      y: bandTop - 60 + rnd(`by${i}`) * (GAP + 120),
      s: 34 - t * 26,
      c: [NB.cyan.base, NB.magenta.light, NB.cream.base][i % 3],
    };
  });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(0 0 ${1080 - bandTop}px 0)`, transform: "translateX(-52px)" }}>{eye}</AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(${bandTop + GAP}px 0 0 0)`, transform: "translateX(52px)" }}>{eye}</AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <rect x={cx - r * 1.45} y={bandTop} width={r * 2.9} height={GAP} rx={10} fill={NB.night} />
        {pixels.map((p, i) => (
          <rect key={i} x={p.x} y={p.y} width={p.w} height={14} fill={alpha(p.c, p.o)} />
        ))}
        <rect x={cx - r * 1.45} y={bandTop - 4} width={r * 2.9} height={6} rx={3} fill={alpha(NB.cyan.light, 0.9)} />
        <rect x={cx - r * 1.45} y={bandTop + GAP - 2} width={r * 2.9} height={6} rx={3} fill={alpha(NB.magenta.light, 0.9)} />
        {bits.map((b, i) => (
          <rect key={`b${i}`} x={b.x} y={b.y} width={b.s} height={b.s} rx={3} fill={b.c} opacity={0.9} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

const Headline: React.FC = () => (
  <div style={{ position: "absolute", left: 70, top: 56, fontFamily: FONT.display, fontWeight: 700, lineHeight: 0.92 }}>
    <div style={{ fontSize: 178, color: NB.yellow.base, letterSpacing: 2, textShadow: `0 12px 0 ${NB.plum.deep}, 0 0 60px ${alpha(NB.yellow.base, 0.45)}` }}>
      YOU'RE
      <br />
      BLIND
    </div>
    <div
      style={{
        display: "inline-block",
        marginTop: 26,
        fontSize: 104,
        color: NB.cream.light,
        background: `linear-gradient(180deg, ${NB.magenta.light}, ${NB.magenta.base})`,
        padding: "8px 40px 14px",
        borderRadius: 30,
        transform: "rotate(-4deg)",
        boxShadow: `0 12px 0 ${NB.magenta.deep}`,
        textShadow: `0 6px 0 ${alpha(NB.plum.deep, 0.45)}`,
      }}
    >
      RIGHT NOW
    </div>
  </div>
);

export const ThumbBlind40: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 70% 46%, ${NB.violet.light} 0%, ${NB.violet.base} 38%, ${NB.dusk} 100%)` }}>
    <Rays x={EYE.cx} y={EYE.cy} n={18} len={1500} color={NB.yellow.light} o={0.1} />
    <LightBlob x={EYE.cx} y={EYE.cy} r={720} color={NB.cyan.light} opacity={0.4} />
    <LightBlob x={360} y={760} r={520} color={NB.orange.light} opacity={0.35} />
    <GlitchEye />
    {/* the girl, shocked, looking at the eye */}
    <Person {...GIRL} x={330} y={2640} size={2000} pose="shocked" expression="surprised" eyesOpen shadow={false} />
    <Headline />
    <Grain opacity={0.06} />
  </AbsoluteFill>
);
