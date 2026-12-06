/**
 * Kit-Showreel — 20 s (1200 frames) animation built from the approved image worlds (Kit-Ref1…5) with house
 * motion v2 (pop / slide / snap springs, anticipation, follow-through, cascades, micro-life, geometric transitions).
 *
 *   0–250     Eco city   terraces + towers cascade in, beacon drops in (anticipation), beam pops on
 *   → IrisWipe (yellow) from the beacon
 *   235–495   Village    trees, walls, huts, villagers, fields, animals cascade; a villager walks to the gate
 *   → WhipSlide
 *   480–740   Street     girl launches and glides, ponytail follow-through, neighbour pops in and waves
 *   → IrisWipe (violet) from the girl
 *   725–985   Rain       girl walks in under her umbrella, people pop in at the bus stop
 *   → WhipSlide (reverse)
 *   970–1200  Armchair   chair pops, reader pops in, IV stand glides in, blanket and cat pop
 *
 * Every shot slowly pushes in (never static); every label pops on the pop spring and floats.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import { HueName, NB } from "../kit/theme";
import { microLife } from "../kit/motion";
import { IrisWipe, WhipSlide } from "../kit/transitions";
import { Label } from "../kit/shapes/ui";
import { RefChair, RefCity, RefRain, RefVillage } from "./RefMatch";
import { Street } from "./MotionDemo";

/** Slow camera push-in over the shot (eased, never linear) so no shot is ever frozen. */
const Push: React.FC<{ len: number; from?: number; to?: number; ox?: string; oy?: string; children: React.ReactNode }> = ({ len, from = 1, to = 1.07, ox = "50%", oy = "50%", children }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, len], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${ox} ${oy}`, overflow: "hidden" }}>{children}</AbsoluteFill>;
};

/** A floating label that pops in at `at` (shot-relative) and snaps out at `out`. */
const Tag: React.FC<{ text: string; hue: HueName; at: number; out?: number; x: number; y: number; seed: number }> = ({ text, hue, at, out, x, y, seed }) => {
  const frame = useCurrentFrame();
  const m = microLife(frame, seed);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, ${m.y}px) rotate(${m.rot}deg)` }}>
      <Label text={text} hue={hue} in={at} out={out} size={56} />
    </div>
  );
};

/* shot windows (global frames). Each incoming shot starts when its transition starts. */
const S = { city: 0, village: 235, street: 480, rain: 725, chair: 970 } as const;
/** Incoming shots start this many frames before their transition so they arrive already built (whips need more: the whole frame is visible while sliding). Characters and labels enter only after the landing. */
const PRE = { iris: 12, whip: 24 } as const;
const END = 1200;

const City = () => (
  <Sequence from={S.city} layout="none">
    <AbsoluteFill>
      <Push len={260} to={1.08} oy="45%">
        <RefCity intro={0} />
      </Push>
      <Tag text="Green city" hue="lime" at={165} x={1500} y={120} seed={3} />
    </AbsoluteFill>
  </Sequence>
);

const Village = () => (
  <Sequence from={S.village - PRE.iris} layout="none">
    <AbsoluteFill>
      <Push len={260} to={1.07} ox="40%" oy="35%">
        <RefVillage intro={0} />
      </Push>
      <Tag text="Village life" hue="mango" at={160} x={1640} y={540} seed={11} />
    </AbsoluteFill>
  </Sequence>
);

const StreetShot = () => (
  <Sequence from={S.street - PRE.whip} layout="none">
    <AbsoluteFill>
      <Street />
    </AbsoluteFill>
  </Sequence>
);

const Rain = () => (
  <Sequence from={S.rain - PRE.iris} layout="none">
    <AbsoluteFill>
      <Push len={260} to={1.06} ox="45%" oy="60%">
        <RefRain intro={0} />
      </Push>
      <Tag text="Rainy day" hue="sky" at={130} x={1460} y={120} seed={21} />
    </AbsoluteFill>
  </Sequence>
);

const Chair = () => (
  <Sequence from={S.chair - PRE.whip} layout="none">
    <AbsoluteFill>
      <Push len={230} to={1.1} oy="60%">
        <RefChair intro={0} />
      </Push>
      <Tag text="Rest & read" hue="orchid" at={95} x={600} y={150} seed={31} />
    </AbsoluteFill>
  </Sequence>
);

export const Showreel: React.FC = () => (
  <AbsoluteFill style={{ background: NB.mint.base }}>
    <IrisWipe
      at={S.village}
      color={NB.yellow.light}
      x={960}
      y={190}
      a={<City />}
      b={
        <WhipSlide
          at={S.street}
          a={<Village />}
          b={<IrisWipe at={S.rain} color={NB.violet.base} x={900} y={700} a={<StreetShot />} b={<WhipSlide at={S.chair} dir={-1} a={<Rain />} b={<Chair />} />} />}
        />
      }
    />
  </AbsoluteFill>
);

export const SHOWREEL_FRAMES = END;
