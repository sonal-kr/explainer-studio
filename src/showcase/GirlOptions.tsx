/**
 * Kit-Girls — 3 design options for the main girl of "blind-40-minutes" (house style v3).
 * Frames 0–199 idle · 200–399 wave + talking · 400–599 surprised (hands to cheeks).
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { alpha, FONT, NB } from "../kit/theme";
import { Person, PersonExpression, PersonPose } from "../kit/characters/Person";

const Room: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {/* wall */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.lilac.light} 0%, ${NB.lilac.base} 100%)` }} />
      {/* soft sun rays from the window */}
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M1560,160 L${-200 + i * 380},1080 L${-40 + i * 380},1080Z`} fill={alpha(NB.yellow.light, 0.16 + 0.04 * Math.sin(frame / 50 + i))} />
        ))}
      </svg>
      {/* window */}
      <div style={{ position: "absolute", left: 1400, top: 90, width: 320, height: 380, borderRadius: 160, background: NB.cream.base }} />
      <div style={{ position: "absolute", left: 1424, top: 114, width: 272, height: 332, borderRadius: 136, overflow: "hidden", background: `linear-gradient(180deg, ${NB.mint.light}, ${NB.blue.light})` }}>
        <div style={{ position: "absolute", left: 40 + Math.sin(frame / 90) * 10, top: 60, width: 120, height: 44, borderRadius: 22, background: NB.cream.light }} />
        <div style={{ position: "absolute", left: -20, bottom: -40, width: 330, height: 140, borderRadius: 120, background: NB.leaf.base }} />
        <div style={{ position: "absolute", left: 120, bottom: -60, width: 260, height: 150, borderRadius: 120, background: NB.leaf.deep }} />
      </div>
      <div style={{ position: "absolute", left: 1556, top: 114, width: 10, height: 332, background: NB.cream.base }} />
      {/* floor */}
      <div style={{ position: "absolute", left: 0, top: 860, width: 1920, height: 220, background: `linear-gradient(180deg, ${NB.orange.light}, ${NB.orange.base})` }} />
      <div style={{ position: "absolute", left: 0, top: 860, width: 1920, height: 14, background: NB.cream.deep }} />
      {/* rug */}
      <div style={{ position: "absolute", left: 160, top: 900, width: 1300, height: 120, borderRadius: 60, background: NB.pink.base }} />
      <div style={{ position: "absolute", left: 220, top: 920, width: 1180, height: 80, borderRadius: 40, background: NB.pink.light }} />
      {/* plant */}
      <div style={{ position: "absolute", left: 90, top: 700, width: 110, height: 170, borderRadius: "20px 20px 40px 40px", background: NB.magenta.base }} />
      {[[60, 560, 90], [140, 520, 100], [210, 580, 80], [120, 620, 90]].map(([l, t, s], i) => (
        <div key={i} style={{ position: "absolute", left: l, top: t + Math.sin(frame / 40 + i) * 4, width: s, height: s, borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)", background: i % 2 ? NB.leaf.base : NB.leaf.light }} />
      ))}
    </AbsoluteFill>
  );
};

type Opt = Omit<React.ComponentProps<typeof Person>, "x" | "y">;
const OPTIONS: { name: string; note: string; p: Opt }[] = [
  {
    name: "A",
    note: "ponytail · striped tee · jeans",
    p: { hair: "ponytail", skin: NB.skinLight, hairTone: { light: "#B86E45", base: "#7A3E22", deep: "#4A2412" }, hairAccent: NB.magenta.base, top: "tee", topTone: NB.yellow, topPattern: "stripes", patternColor: NB.orange.base, bottom: "jeans", bottomTone: NB.blue, shoeTone: NB.cream },
  },
  {
    name: "B",
    note: "curly puffs · hoodie · skirt",
    p: { hair: "puffs", skin: NB.skinDeep, hairTone: { light: "#6E4A3A", base: "#3A2318", deep: "#22130C" }, hairAccent: NB.cyan.base, top: "hoodie", topTone: NB.magenta, bottom: "skirt", bottomTone: NB.cyan, shoeTone: NB.yellow },
  },
  {
    name: "C",
    note: "red bob · star sweater · shorts",
    p: { hair: "bob", skin: NB.skinMedium, hairTone: { light: "#FF9A66", base: "#D2561A", deep: "#8E3214" }, top: "sweater", topTone: NB.mint, topPattern: "star", patternColor: NB.violet.base, bottom: "shorts", bottomTone: NB.violet, shoeTone: NB.pink },
  },
];

export const GirlOptions: React.FC = () => {
  const frame = useCurrentFrame();
  const phase = frame < 200 ? 0 : frame < 400 ? 1 : 2;
  const pose: PersonPose = (["idle", "wave", "shocked"] as const)[phase];
  const expression: PersonExpression = (["neutral", "happy", "surprised"] as const)[phase];
  return (
    <AbsoluteFill>
      <Room />
      {OPTIONS.map((o, i) => {
        const x = 420 + i * 480;
        return (
          <React.Fragment key={o.name}>
            <Person x={x} y={950} size={640} kid pose={pose} expression={expression} talking={phase === 1} seed={o.name} {...o.p} />
            <div style={{ position: "absolute", left: x - 200, top: 980, width: 400, textAlign: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: 44, color: NB.cream.light, textShadow: `0 4px 0 ${alpha(NB.night, 0.35)}` }}>
              {o.name}
              <div style={{ fontSize: 22, fontWeight: 600 }}>{o.note}</div>
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
