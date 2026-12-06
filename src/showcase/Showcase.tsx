/**
 * Reference sheets. Render a still to see the whole kit at a glance:
 *   npx remotion still Kit-Sheet --frame=120 --scale=0.5
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  AtomModel, Backdrop, BigNumber, Bacterium, Blob, C, Cell, Chip, Comet, DNA, FONT, Gear, Glow, Halo, HUES, Label, MOODS, MoodName,
  Network, Nova, NovaEmotion, NovaPose, Particles, Place, Planet, Sparkle, Sun, Virus, You, YouExpression, YouPose, Asteroid, alpha,
} from "../kit";

const Cap: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: FONT.body, fontWeight: 800, fontSize: 20, color: alpha(C.cream, 0.7), textAlign: "center", marginTop: 6 }}>{children}</div>
);

export const KitSheet: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Backdrop mood="space" />
      <Particles count={30} hue="aqua" />
      {/* palette */}
      <div style={{ position: "absolute", left: 60, top: 40, display: "flex", gap: 18 }}>
        {HUES.map((h) => (
          <div key={h} style={{ textAlign: "center" }}>
            <div style={{ display: "flex", borderRadius: 18, overflow: "hidden", boxShadow: `0 0 30px ${alpha(C[h].base, 0.5)}` }}>
              {(["light", "base", "deep"] as const).map((k) => (
                <div key={k} style={{ width: 44, height: 70, background: C[h][k] }} />
              ))}
            </div>
            <Cap>{h}</Cap>
          </div>
        ))}
      </div>
      {/* moods */}
      <div style={{ position: "absolute", right: 60, top: 40, display: "flex", gap: 12 }}>
        {(Object.keys(MOODS) as MoodName[]).map((m) => (
          <div key={m}>
            <div style={{ width: 84, height: 70, borderRadius: 14, background: `radial-gradient(circle at 50% 45%, ${MOODS[m].bg[0]}, ${MOODS[m].bg[1]})` }} />
            <Cap>{m}</Cap>
          </div>
        ))}
      </div>
      <Place x={230} y={400}><Planet size={250} hue="aqua" ring="orchid" /></Place>
      <Place x={560} y={390}><Glow color={C.mango.base} size={30}><Sun size={130} /></Glow></Place>
      <Place x={850} y={390}><Planet size={170} hue="coral" bands={false} craters seed="r" /></Place>
      <Place x={1090} y={380}><Cell size={230} /></Place>
      <Place x={1340} y={380}><Virus size={190} /></Place>
      <Place x={1640} y={380}><Glow color={C.aqua.base} size={20}><Chip size={200} /></Glow></Place>
      <Place x={330} y={760}><DNA width={480} height={150} /></Place>
      <Place x={760} y={730}><AtomModel size={260} /></Place>
      <Place x={1030} y={740}><Bacterium size={220} /></Place>
      <Place x={1290} y={740}><Blob size={170} hue="orchid" /></Place>
      <Place x={1520} y={730}><Gear size={150} /></Place>
      <Place x={1740} y={760}><Asteroid size={110} /></Place>
      <Place x={420} y={980}><Label text="Mitochondria" hue="mango" /></Place>
      <Place x={960} y={970}><BigNumber to={8100000000} start={0} end={120} size={90} hue="aqua" /></Place>
      <Place x={1460} y={980}><Label text="4.6 billion years" hue="aqua" solid={false} size={50} /></Place>
      <Place x={1760} y={960}><Sparkle size={60} /></Place>
      <Place x={1760} y={560}><Comet size={90} angle={200} /></Place>
    </AbsoluteFill>
  );
};

export const CharacterSheet: React.FC = () => {
  const emotions: NovaEmotion[] = ["neutral", "happy", "wow", "worried", "thinking", "sleepy"];
  const poses: NovaPose[] = ["idle", "wave", "point", "cheer", "think", "hold"];
  const youPoses: [YouPose, YouExpression, "hoodie" | "space" | "lab"][] = [
    ["idle", "neutral", "hoodie"],
    ["wave", "happy", "hoodie"],
    ["point", "curious", "hoodie"],
    ["shrug", "worried", "hoodie"],
    ["shocked", "shocked", "hoodie"],
    ["think", "curious", "lab"],
    ["float", "happy", "space"],
  ];
  return (
    <AbsoluteFill>
      <Backdrop mood="tech" />
      {emotions.map((e, i) => (
        <Place key={e} x={170 + i * 316} y={210}>
          <Nova size={180} emotion={e} pose={poses[i]} look={i === 2 ? [1, 0] : [0, 0]} seed={`n${i}`} />
          <Cap>{e} · {poses[i]}</Cap>
        </Place>
      ))}
      {youPoses.map(([p, e, s], i) => (
        <Place key={p} x={150 + i * 270} y={760}>
          <You size={330} pose={p} expression={e} suit={s} seed={`y${i}`} talking={i === 1} skin={i === 3 ? "light" : i === 5 ? "deep" : "medium"} />
          <Cap>{p} · {e}{s !== "hoodie" ? ` · ${s}` : ""}</Cap>
        </Place>
      ))}
    </AbsoluteFill>
  );
};

/** Big close-up of the characters, to judge the finish (faces, shading, rim light). */
export const CloseUp: React.FC = () => (
  <AbsoluteFill>
    <Backdrop mood="tech" />
    <Place x={420} y={560}>
      <You size={860} pose="wave" expression="happy" seed="c1" />
    </Place>
    <Place x={1100} y={560}>
      <You size={860} pose="point" expression="curious" look={[1, 0]} skin="light" seed="c2" rim={C.rose.light} />
    </Place>
    <Place x={1620} y={520}>
      <Nova size={360} emotion="happy" pose="wave" seed="c3" />
    </Place>
  </AbsoluteFill>
);

/** One hero frame that shows the whole look: world, glow, depth, both characters. */
export const HeroFrame: React.FC = () => {
  return (
    <AbsoluteFill>
      <Backdrop mood="deepspace" />
      <Particles count={40} hue="orchid" seed="h1" maxR={3} />
      <Place x={1250} y={470}>
        <Halo color={C.mango.base} size={60} intensity={0.55}>
          <Planet size={720} tone={{ light: "#FFE2AE", base: "#F2A65E", deep: "#B4553F" }} bands spin={0.35} seed="jup" spot="coral" />
        </Halo>
      </Place>
      <Place x={1680} y={170}><Planet size={110} hue="aqua" bands={false} craters seed="m1" /></Place>
      <Place x={260} y={190}><Planet size={90} hue="coral" bands={false} craters seed="m2" /></Place>
      <Place x={520} y={600} rotate={-8}>
        <You size={520} suit="space" pose="point" expression="happy" look={[1, -0.4]} ground={false} />
      </Place>
      <Place x={860} y={860}>
        <Nova size={200} emotion="wow" pose="cheer" look={[1, -1]} />
      </Place>
      <Place x={1500} y={900}><Label text="Jupiter" hue="mango" /></Place>
      <Particles count={14} hue="aqua" seed="h2" maxR={7} speed={0.6} />
      <Place x={150} y={900}><Sparkle size={50} hue="aqua" /></Place>
      <Place x={1820} y={620}><Sparkle size={36} /></Place>
    </AbsoluteFill>
  );
};
