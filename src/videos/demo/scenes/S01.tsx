/**
 * demo S01 — "Jupiter has no surface" (reference scene: shows cues, camera, layers, characters).
 * Plan: src/videos/demo/plans/S01.md
 */
import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import {
  Backdrop, BigNumber, C, Camera, Glow, Label, Layer, Nova, Particles, Place, Planet, SceneComponent, Tone,
  alpha, blobPath, float, isSpeaking, popStyle, rndRange, springAt, useCue, useScene, useSpring, You, mix,
} from "../../../kit";

const JUPITER: Tone = { light: "#FFE2AE", base: "#F2A65E", deep: "#B4553F" };

/** A cloud deck: a row of soft bumps on top of a solid band (custom drawing following the shading recipe). */
const CloudBand: React.FC<{ y: number; tone: Tone; seed: string; speed: number; scale?: number }> = ({ y, tone, seed, speed, scale = 1 }) => {
  const frame = useCurrentFrame();
  const shift = (frame * speed) % 2400;
  const bumps = new Array(26).fill(0).map((_, i) => ({ x: i * 110 * scale - shift, r: rndRange(`${seed}r${i}`, 55, 105) * scale, dy: rndRange(`${seed}y${i}`, -18, 18) }));
  const gid = `cg${seed}`;
  const deck = (dx: number, dy: number, fill: string) => (
    <g transform={`translate(${dx} ${dy})`} fill={fill}>
      {bumps.map((b, i) => (
        <circle key={i} cx={((b.x % 2400) + 2400) % 2400 - 240} cy={b.dy} r={b.r} />
      ))}
      <rect x={-300} y={0} width={2600} height={170 * scale} rx={60} fill={fill === tone.base ? `url(#${gid})` : fill} />
    </g>
  );
  return (
    <svg width={1920} height={1100} style={{ position: "absolute", left: 0, top: y, overflow: "visible" }}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={tone.base} />
          <stop offset="100%" stopColor={tone.deep} />
        </linearGradient>
      </defs>
      {deck(0, 26 * scale, tone.deep)}
      {deck(0, 0, tone.base)}
      {bumps.map((b, i) => (
        <ellipse key={i} cx={((b.x % 2400) + 2400) % 2400 - 240 - b.r * 0.25} cy={b.dy - b.r * 0.55} rx={b.r * 0.45} ry={b.r * 0.16} fill={tone.light} opacity={0.55} />
      ))}
    </svg>
  );
};

const S01: SceneComponent = () => {
  const frame = useCurrentFrame();
  const scene = useScene();

  // ── cues (frames inside this scene) ──
  const jupiter = useCue("Jupiter");
  const planets = useCue("every other planet");
  const twice = useCue("Twice");
  const surface = useCue("no surface");
  const nothing = useCue("Nothing to stand on");
  const wait = useCue("Wait");
  const fall = useCue("You fall");
  const thousand = useCue("thousand");
  const sunlight = useCue("sunlight");

  const jIn = useSpring(jupiter - 30, "heavy");
  const fallT = interpolate(frame, [fall - 10, fall + 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dark = interpolate(frame, [thousand, sunlight + 40], [0, 0.75], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // small planets that fly into Jupiter
  const smalls: { hue: "aqua" | "coral" | "lime" | "sky" | "orchid" | "rose"; size: number; from: [number, number] }[] = [
    { hue: "sky", size: 60, from: [-700, -300] },
    { hue: "coral", size: 44, from: [-760, 120] },
    { hue: "lime", size: 64, from: [720, -260] },
    { hue: "aqua", size: 90, from: [760, 200] },
    { hue: "orchid", size: 80, from: [-500, 380] },
    { hue: "rose", size: 38, from: [520, 400] },
    { hue: "sky", size: 74, from: [80, -480] },
  ];

  return (
    <AbsoluteFill>
      {/* ── Part A: Jupiter in space ── */}
      <AbsoluteFill style={{ opacity: 1 - fallT }}>
        <Camera
          keys={[
            { f: 0, zoom: 0.9 },
            { f: twice + 30, zoom: 1 },
            { f: surface, zoom: 1, y: 0 },
            { f: nothing + 40, zoom: 1.7, y: -80 },
            { f: fall, zoom: 3.2, y: -60 },
          ]}
        >
          <Layer depth={0.15}>
            <Backdrop mood="deepspace" />
          </Layer>
          <Layer depth={1}>
            <Place>
              <div style={popStyle(jIn)}>
                <Glow color={JUPITER.base} size={40} intensity={0.6}>
                  <Planet size={560} tone={JUPITER} bands spin={0.35} seed="jup" />
                </Glow>
              </div>
            </Place>
            {smalls.map((p, i) => {
              const start = planets + i * 9;
              const s = springAt(frame, 60, start, "soft");
              const absorb = springAt(frame, 60, twice - 20 + i * 4, "snappy");
              const x = 960 + p.from[0] * (1 - absorb * 0.85);
              const y = 540 + p.from[1] * (1 - absorb * 0.85) + float(frame, 6, 3, i);
              return (
                <Place key={i} x={x} y={y} scale={s * (1 - absorb)} opacity={Math.min(1, s * 2)}>
                  <Planet size={p.size * 1.6} hue={p.hue} bands={i % 2 === 0} craters={i % 2 === 1} atmosphere={false} seed={`s${i}`} />
                </Place>
              );
            })}
            <Place x={1500} y={300}>
              <Label text="×2" hue="mango" in={twice} out={surface - 10} size={90} />
            </Place>
          </Layer>
          <Layer depth={1.4}>
            <Particles count={26} hue="mango" seed="dust" speed={0.15} />
          </Layer>
        </Camera>
        <Place x={1580} y={760}>
          <Nova size={200} emotion={frame > surface ? "wow" : "neutral"} pose={frame > surface ? "point" : "idle"} look={[-1, -0.3]} in={surface - 15} />
        </Place>
      </AbsoluteFill>

      {/* ── Part B: falling through the clouds ── */}
      <Sequence from={fall - 10} layout="none">
        <AbsoluteFill style={{ opacity: fallT, background: `linear-gradient(180deg, ${mix("#FFD9A0", C.night, dark)}, ${mix("#E08A55", C.ink, dark)})` }}>
          <Camera keys={[{ f: 0, y: 0 }]}>
            {[0, 1, 2, 3].map((k) => {
              const rise = ((frame - fall) * (0.9 + k * 0.7) + k * 320) % 1500;
              const t: Tone = {
                light: mix("#FFF4DC", C.dusk, dark),
                base: mix(["#FCE3BC", "#F6C98F", "#EFAE72", "#E48E5A"][k], C.night, dark * (0.6 + k * 0.1)),
                deep: mix(["#E9B27E", "#DC9460", "#C9774A", "#B25E3E"][k], C.ink, dark * 0.8),
              };
              return (
                <Layer key={k} depth={0.5 + k * 0.3}>
                  <CloudBand y={1150 - rise + k * 40} seed={`c${k}`} speed={0.4 + k * 0.25} scale={0.6 + k * 0.3} tone={t} />
                  <CloudBand y={1150 - rise + k * 40 + 750} seed={`d${k}`} speed={0.3 + k * 0.25} scale={0.6 + k * 0.3} tone={t} />
                </Layer>
              );
            })}
          </Camera>
        </AbsoluteFill>
      </Sequence>

      {/* the viewer: appears for their line, then falls in part B */}
      {frame >= wait - 20 && (
        <Place x={interpolate(frame, [wait - 20, wait + 30], [-200, 560], { extrapolateRight: "clamp", extrapolateLeft: "clamp" })} y={560 + float(frame, 14, 3)} rotate={frame > fall ? Math.sin(frame / 30) * 12 : 0}>
          <You size={400} ground={false} suit="space" pose={frame > fall ? "float" : "shrug"} expression={frame > fall + 120 ? "worried" : "curious"} talking={isSpeaking(scene, frame)} />
        </Place>
      )}
      <Place x={1400} y={420}>
        <BigNumber to={1000} start={thousand} end={thousand + 50} suffix=" km" hue="mango" size={110} />
      </Place>
    </AbsoluteFill>
  );
};
S01.enter = "fade";
export default S01;
