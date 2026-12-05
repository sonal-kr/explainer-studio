/**
 * YOU â€” the recurring viewer character (voiced by the VIEWER voice).  Design v2 (Dec 2026).
 * Chunky, friendly proportions: big head (~1/3 of the height), puffy quilted jacket, thick limbs,
 * chunky sneakers. "3D-ish" finish: every part has a gradient body, a crisp shadow plane, a coloured
 * rim light on the back edge (the environment light, `rim`), an orchid bounce light from below and
 * glossy highlights. Three-quarter view facing right (`flip` faces left). Suits: "hoodie" | "space" | "lab".
 *
 * Use SPARINGLY: on screen while a VIEWER line is spoken, or when the narration puts "you" physically
 * into the scene (standing on Mars, shrinking into a cell...). Otherwise keep them off screen.
 *
 *  <You size={420} pose="point" expression="shocked" talking={isSpeaking(scene, frame)} in={cue} />
 *
 * pose:       idle | wave | point | shrug | shocked | think | float (zero-g / tiny-scale scenes)
 * expression: neutral | happy | shocked | worried | curious | determined
 * rim:        colour of the environment light on the back edge (default aqua; use the scene's accent)
 */
import React from "react";
import { useCurrentFrame, useVideoConfig, spring } from "remotion";
import { alpha, C, mix, SPRINGS, Tone } from "../theme";
import { blink, float } from "../motion";
import { useUid } from "../shading";

export type YouPose = "idle" | "wave" | "point" | "shrug" | "shocked" | "think" | "float";
export type YouExpression = "neutral" | "happy" | "shocked" | "worried" | "curious" | "determined";

export const SKIN: Record<"light" | "medium" | "deep", Tone> = {
  light: { light: "#FFD9BC", base: "#F7AE86", deep: "#D27A5C" },
  medium: { light: "#FFAE85", base: "#EC7E58", deep: "#B9503D" },
  deep: { light: "#D48E66", base: "#A25E3B", deep: "#6B3A27" },
};
const HAIR: Tone = { light: "#C48BFF", base: "#6A2FB0", deep: "#3A1470" };
const HOODIE: Tone = { light: "#FF9BD2", base: "#FF3D9E", deep: "#B0126A" };
const PANTS: Tone = { light: "#7A7BFF", base: "#4140C8", deep: "#221D86" };
const SPACE: Tone = { light: "#E6FFF6", base: "#8FE8CB", deep: "#3E9C98" };
const LAB: Tone = { light: "#FFFBF4", base: "#E9ECFF", deep: "#9EA6DE" };
const SHOE: Tone = { light: "#FFF6E8", base: "#F1E6FA", deep: "#9484C9" };
const SOLE: Tone = C.mango;

type P = [number, number];

/** Gradient defs for one tone: lit from the front-top (right), shadow on the back (left). */
const Grad: React.FC<{ id: string; t: Tone; angle?: "diag" | "vert" }> = ({ id, t, angle = "diag" }) => (
  <linearGradient id={id} x1={angle === "diag" ? "0.85" : "0.5"} y1="0" x2={angle === "diag" ? "0.15" : "0.5"} y2="1">
    <stop offset="0%" stopColor={t.light} />
    <stop offset="38%" stopColor={t.base} />
    <stop offset="100%" stopColor={t.deep} />
  </linearGradient>
);

/** Thick puffy tube limb: dark underside, gradient body, rim light on the back, gloss streak on top. */
const Limb: React.FC<{ a: P; b: P; c: P; w: number; tone: Tone; rim: string; far?: boolean; gloss?: boolean }> = ({ a, b, c, w, tone, rim, far, gloss = true }) => {
  const d = `M${a[0]},${a[1]} Q${b[0]},${b[1]} ${c[0]},${c[1]}`;
  if (far) {
    return (
      <g>
        <path d={d} fill="none" stroke={mix(tone.deep, C.night, 0.25)} strokeWidth={w} strokeLinecap="round" />
        <path d={d} fill="none" stroke={tone.deep} strokeWidth={w * 0.62} strokeLinecap="round" transform={`translate(${w * 0.12} ${-w * 0.1})`} />
        <path d={d} fill="none" stroke={alpha(rim, 0.35)} strokeWidth={w * 0.12} strokeLinecap="round" transform={`translate(${-w * 0.4} ${w * 0.05})`} />
      </g>
    );
  }
  return (
    <g>
      <path d={d} fill="none" stroke={tone.deep} strokeWidth={w} strokeLinecap="round" />
      <path d={d} fill="none" stroke={alpha(rim, 0.5)} strokeWidth={w * 0.1} strokeLinecap="round" transform={`translate(${-w * 0.42} ${w * 0.06})`} />
      <path d={d} fill="none" stroke={tone.base} strokeWidth={w * 0.7} strokeLinecap="round" transform={`translate(${w * 0.1} ${-w * 0.12})`} />
      <path d={d} fill="none" stroke={tone.light} strokeWidth={w * 0.3} strokeLinecap="round" transform={`translate(${w * 0.2} ${-w * 0.22})`} opacity={gloss ? 0.75 : 0.35} />
      {gloss && <path d={d} fill="none" stroke={alpha(C.cream, 0.55)} strokeWidth={w * 0.08} strokeLinecap="round" transform={`translate(${w * 0.26} ${-w * 0.3})`} />}
    </g>
  );
};

/** Chunky mitten hand with a thumb, gloss and (open) three fat fingers. */
const Hand: React.FC<{ at: P; tone: Tone; far?: boolean; open?: boolean; rim: string; gid: string }> = ({ at, tone: t, far, open, rim, gid }) => {
  const fill = far ? t.deep : `url(#${gid})`;
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      {open && (
        <g>
          <rect x={-14} y={-30} width={10} height={24} rx={5} fill={far ? t.deep : t.base} />
          <rect x={-3} y={-35} width={10} height={27} rx={5} fill={far ? t.deep : t.base} />
          <rect x={8} y={-30} width={10} height={23} rx={5} fill={far ? t.deep : t.base} />
          {!far && <rect x={-1} y={-32} width={4} height={10} rx={2} fill={alpha(t.light, 0.8)} />}
        </g>
      )}
      <ellipse cx={0} cy={3} rx={19} ry={17} fill={t.deep} />
      <ellipse cx={1} cy={0} rx={17} ry={15.5} fill={fill} />
      <ellipse cx={14} cy={-6} rx={7.5} ry={10} transform="rotate(30 14 -6)" fill={far ? t.deep : t.base} />
      {!far && (
        <>
          <path d="M-17,4 A18,16 0 0 0 -4,16" stroke={alpha(rim, 0.8)} strokeWidth={3} fill="none" strokeLinecap="round" />
          <ellipse cx={5} cy={-6} rx={6} ry={3.5} fill={alpha(C.cream, 0.6)} />
        </>
      )}
    </g>
  );
};

export const You: React.FC<{
  size?: number; // height in px
  pose?: YouPose;
  expression?: YouExpression;
  talking?: boolean;
  look?: [number, number];
  skin?: keyof typeof SKIN;
  suit?: "hoodie" | "space" | "lab";
  in?: number;
  flip?: boolean;
  ground?: boolean; // contact shadow under the feet (turn off in space)
  rim?: string; // environment rim-light colour
  seed?: string;
}> = ({
  ground = true,
  size = 420,
  pose = "idle",
  expression = "neutral",
  talking = false,
  look = [0, 0],
  skin = "medium",
  suit = "hoodie",
  in: inAt = 0,
  flip = false,
  rim = C.aqua.light,
  seed = "you",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const id = useUid("yo");
  const g = (n: string) => `url(#${id}${n})`;
  const appear = inAt > 0 ? spring({ frame: frame - inAt, fps, config: SPRINGS.pop }) : 1;
  const sk = SKIN[skin];
  const cloth = suit === "space" ? SPACE : suit === "lab" ? LAB : HOODIE;
  const legs = suit === "space" ? SPACE : PANTS;
  const handTone = suit === "space" ? SPACE : sk;
  const br = Math.sin(frame / 40) * 1.8; // breathing
  const bobY = pose === "float" ? float(frame, 10, 3) : 0;
  const rotF = pose === "float" ? Math.sin(frame / 70) * 6 : 0;
  const headTilt = Math.sin(frame / 55) * 1.5 + (expression === "curious" ? 4 : expression === "worried" ? -3 : 0);
  const open = blink(frame, seed, 3.6);
  const lx = look[0] * 3.5;
  const ly = look[1] * 3.5;
  const talk = talking ? Math.abs(Math.sin(frame / 4.2)) * (0.55 + 0.45 * Math.abs(Math.sin(frame / 11))) : 0;
  const w = Math.sin(frame / 7) * 14;

  // shoulders: near (front, right) and far (back, left)
  const SN: P = [42, -70];
  const SF: P = [-40, -74];
  const hands: Record<YouPose, { n: P; f: P; nOpen?: boolean; fOpen?: boolean }> = {
    idle: { n: [54, 34 + br], f: [-56, 32 + br] },
    wave: { n: [108 + w * 0.4, -134 + Math.abs(w) * 0.3], f: [-56, 32], nOpen: true },
    point: { n: [150, -62 + look[1] * 50], f: [-56, 32] },
    shrug: { n: [108, -38], f: [-108, -42], nOpen: true, fOpen: true },
    shocked: { n: [72, -164], f: [-44, -166], nOpen: true, fOpen: true },
    think: { n: [58, -100], f: [-56, 32] },
    float: { n: [124, -40 + Math.sin(frame / 20) * 10], f: [-120, -54 + Math.cos(frame / 22) * 10], nOpen: true, fOpen: true },
  };
  const Hn = hands[pose];
  const elbow = (s: P, h: P, side: number): P => {
    const dx = h[0] - s[0];
    const dy = h[1] - s[1];
    return [s[0] + dx * 0.5 + side * Math.abs(dy) * 0.2 + 8, s[1] + dy * 0.5 + Math.abs(dx) * 0.15 + 12];
  };

  // â”€â”€ shapes â”€â”€
  const torso = `M-46,-90 C-74,-84 -80,-48 -76,-8 C-74,22 -68,40 -60,48 C-30,60 30,60 60,48 C68,40 74,22 76,-8 C80,-48 72,-84 46,-90 C20,-98 -20,-98 -46,-90Z`;
  const HC: P = [10, -160]; // head centre (for tilt + helmet)
  const head = `M-50,-160 C-52,-206 -18,-228 16,-228 C54,-228 74,-200 72,-164 C71,-142 72,-120 62,-106 C50,-90 24,-86 4,-90 C-22,-94 -48,-118 -50,-160Z`;

  // â”€â”€ face parts â”€â”€
  const brow = () => {
    const tilt = expression === "worried" ? 14 : expression === "determined" ? -16 : expression === "shocked" ? 0 : -3;
    const lift = expression === "shocked" ? -10 : expression === "curious" ? -6 : expression === "happy" ? -3 : 0;
    return (
      <g fill={HAIR.deep}>
        <rect x={24} y={-179 + lift} width={28} height={9} rx={4.5} transform={`rotate(${tilt} 38 ${-175 + lift})`} />
        <rect x={58} y={-177 + lift + (expression === "curious" ? 5 : 0)} width={14} height={8} rx={4} transform={`rotate(${tilt} 64 ${-173 + lift})`} />
      </g>
    );
  };
  const eye = (cx: number, cy: number, rx: number, ry: number) => {
    const s = expression === "shocked" ? 1.22 : 1;
    const lid = expression === "determined" ? 0.42 : expression === "happy" ? 0.28 : expression === "worried" ? 0.3 : 0.14;
    const ly2 = -ry + ry * 2 * lid;
    return (
      <g transform={`translate(${cx} ${cy}) scale(${s} ${s * open})`}>
        
        <ellipse rx={rx} ry={ry} fill={C.cream} />
        <ellipse cy={ry * 0.45} rx={rx * 0.9} ry={ry * 0.4} fill={C.mist} opacity={0.7} />
        <ellipse cx={lx + rx * 0.22} cy={ly + 1.5} rx={rx * 0.66} ry={ry * 0.62} fill={HAIR.base} />
        <ellipse cx={lx + rx * 0.22} cy={ly + 3} rx={rx * 0.5} ry={ry * 0.42} fill={HAIR.light} opacity={0.55} />
        <ellipse cx={lx + rx * 0.22} cy={ly + 1.5} rx={rx * 0.32} ry={ry * 0.32} fill={C.night} />
        <circle cx={lx + rx * 0.02} cy={ly - ry * 0.28} r={rx * 0.24} fill={C.cream} />
        <circle cx={lx + rx * 0.5} cy={ly + ry * 0.32} r={rx * 0.1} fill={C.cream} opacity={0.8} />
        <rect x={-rx - 2} y={-ry - 3} width={rx * 2 + 4} height={ry * 2 * lid + 3} fill={sk.base} />
        <path d={`M${-rx - 1},${ly2} Q0,${ly2 - 3} ${rx + 1},${ly2}`} stroke={HAIR.deep} strokeWidth={lid > 0.2 ? 3 : 2} fill="none" strokeLinecap="round" opacity={lid > 0.2 ? 0.9 : 0.6} />
      </g>
    );
  };
  const MX = 50;
  const MY = -114;
  const mouth = () => {
    if (talking || expression === "shocked") {
      const h = expression === "shocked" ? 13 : 3 + talk * 10;
      return (
        <g>
          <ellipse cx={MX} cy={MY} rx={10} ry={h} fill={C.rose.deep} />
          <ellipse cx={MX} cy={MY + h * 0.5} rx={6.5} ry={h * 0.35} fill={C.coral.base} />
          <rect x={MX - 6} y={MY - h + 0.5} width={12} height={Math.min(4, h * 0.4)} rx={2} fill={C.cream} opacity={0.9} />
        </g>
      );
    }
    switch (expression) {
      case "happy":
        return (
          <g>
            <path d={`M${MX - 16},${MY - 6} Q${MX},${MY + 20} ${MX + 15},${MY - 7} Z`} fill={C.rose.deep} />
            <path d={`M${MX - 13},${MY - 5} L${MX + 12},${MY - 6} L${MX + 10},${MY - 1} L${MX - 11},${MY}Z`} fill={C.cream} />
            <ellipse cx={MX} cy={MY + 6} rx={6} ry={3} fill={C.coral.base} />
          </g>
        );
      case "worried":
        return <path d={`M${MX - 12},${MY + 4} Q${MX},${MY - 6} ${MX + 12},${MY + 4}`} stroke={C.rose.deep} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
      case "determined":
        return <path d={`M${MX - 11},${MY} L${MX + 11},${MY - 2}`} stroke={C.rose.deep} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
      case "curious":
        return <ellipse cx={MX + 3} cy={MY} rx={5.5} ry={4.5} fill={C.rose.deep} />;
      default:
        return <path d={`M${MX - 10},${MY - 3} Q${MX + 1},${MY + 7} ${MX + 11},${MY - 4}`} stroke={C.rose.deep} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
    }
  };

  const scale = size / 400;
  return (
    <div
      style={{
        width: 320 * scale,
        height: 420 * scale,
        opacity: Math.min(1, appear * 2),
        transform: `translateY(${(1 - Math.min(1, appear)) * 80}px) ${flip ? "scaleX(-1)" : ""}`,
      }}
    >
      <svg width={320 * scale} height={420 * scale} viewBox="-160 -240 320 420" style={{ overflow: "visible" }}>
        <defs>
          <Grad id={`${id}cloth`} t={cloth} />
          <Grad id={`${id}skin`} t={sk} />
          <Grad id={`${id}hand`} t={handTone} />
          <Grad id={`${id}hair`} t={HAIR} />
          <Grad id={`${id}shoe`} t={SHOE} angle="vert" />
          <Grad id={`${id}pack`} t={SPACE} />
          <clipPath id={`${id}head`}>
            <path d={head} />
          </clipPath>
          <clipPath id={`${id}torso`}>
            <path d={torso} />
          </clipPath>
          <radialGradient id={`${id}glass`} cx="68%" cy="28%" r="85%">
            <stop offset="0%" stopColor={alpha(C.sky.light, 0.4)} />
            <stop offset="70%" stopColor={alpha(C.sky.base, 0.12)} />
            <stop offset="100%" stopColor={alpha(rim, 0.3)} />
          </radialGradient>
          <radialGradient id={`${id}blush`}>
            <stop offset="0%" stopColor={alpha(C.rose.base, 0.55)} />
            <stop offset="100%" stopColor={alpha(C.rose.base, 0)} />
          </radialGradient>
        </defs>
        <g transform={`translate(0 ${bobY}) rotate(${rotF})`}>
          {ground && pose !== "float" && (
            <g>
              <ellipse cx={4} cy={170} rx={96} ry={13} fill={alpha(C.ink, 0.22)} />
              <ellipse cx={4} cy={168} rx={60} ry={7} fill={alpha(C.ink, 0.3)} />
            </g>
          )}

          {/* space backpack (behind everything) */}
          {suit === "space" && (
            <g>
              <rect x={-100} y={-102} width={70} height={140} rx={26} fill={SPACE.deep} />
              <rect x={-94} y={-106} width={58} height={132} rx={22} fill={g("pack")} />
              <rect x={-82} y={-86} width={12} height={30} rx={6} fill={C.mango.light} />
              <rect x={-82} y={-48} width={12} height={12} rx={6} fill={C.coral.base} />
              <path d="M-98,-80 L-98,10" stroke={alpha(rim, 0.6)} strokeWidth={4} strokeLinecap="round" />
            </g>
          )}

          {/* far arm + far leg (behind body, darker) */}
          <Limb a={SF} b={elbow(SF, Hn.f, -1)} c={Hn.f} w={34} tone={cloth} rim={rim} far />
          <Hand at={Hn.f} tone={handTone} far open={Hn.fOpen} rim={rim} gid={`${id}hand`} />
          <Limb a={[-22, 40]} b={[-26, 96]} c={[-28, 146]} w={44} tone={legs} rim={rim} far gloss={false} />
          <g transform="translate(-32 154)">
            <rect x={-26} y={-14} width={58} height={30} rx={15} fill={SHOE.deep} />
            <rect x={-26} y={8} width={58} height={9} rx={4.5} fill={SOLE.deep} />
          </g>

          {/* near leg */}
          <Limb a={[20, 40]} b={[24, 96]} c={[26, 146]} w={48} tone={legs} rim={rim} gloss={false} />
          <g transform="translate(32 154)">
            <rect x={-26} y={-17} width={66} height={32} rx={16} fill={g("shoe")} />
            <path d="M-26,-2 A16,16 0 0 0 -14,14" stroke={alpha(rim, 0.8)} strokeWidth={3} fill="none" />
            <rect x={-26} y={8} width={66} height={11} rx={5.5} fill={SOLE.base} />
            <rect x={-20} y={8} width={54} height={3} rx={1.5} fill={SOLE.light} opacity={0.8} />
            <rect x={-6} y={-12} width={22} height={8} rx={4} fill={C.sky.base} />
            <ellipse cx={24} cy={-9} rx={10} ry={4} fill={C.cream} opacity={0.85} />
          </g>

          {/* torso */}
          <path d={torso} fill={g("cloth")} />
          <g clipPath={`url(#${id}torso)`}>
            {/* shadow plane on the back side */}
            <path d="M-90,-110 C-34,-90 -34,0 -40,80 L-90,80Z" fill={cloth.deep} opacity={0.85} />
            {/* bounce light from below */}
            <ellipse cx={10} cy={62} rx={70} ry={16} fill={C.orchid.light} opacity={0.35} />
            {suit === "hoodie" && (
              <g>
                {/* quilted puffer segments: dark seam + soft highlight above it */}
                {[-46, -8, 28].map((y, i) => (
                  <g key={i}>
                    <path d={`M-80,${y} C-30,${y + 14} 30,${y + 14} 80,${y - 2} L80,${y + 7} C30,${y + 21} -30,${y + 21} -80,${y + 7}Z`} fill={cloth.deep} opacity={0.75} />
                    <path d={`M-10,${y - 12} C14,${y - 8} 36,${y - 10} 56,${y - 16}`} stroke={alpha(cloth.light, 0.7)} strokeWidth={6} strokeLinecap="round" fill="none" />
                  </g>
                ))}
                {/* zip */}
                <path d="M30,-90 C28,-40 26,10 22,56" stroke={cloth.deep} strokeWidth={5} fill="none" />
                <rect x={24} y={-62} width={8} height={14} rx={3} fill={C.mango.base} />
                {/* pocket */}
                <rect x={36} y={6} width={30} height={9} rx={4.5} fill={cloth.deep} opacity={0.9} />
              </g>
            )}
            {suit === "lab" && (
              <g>
                <path d="M6,-92 L-6,-30 L14,-30Z" fill={C.sky.base} />
                <path d="M6,-92 L-24,-52 L-8,40 L-12,50" stroke={LAB.deep} strokeWidth={4.5} fill="none" />
                <rect x={22} y={-28} width={26} height={7} rx={3.5} fill={C.coral.base} />
                <rect x={34} y={8} width={28} height={8} rx={4} fill={LAB.deep} />
              </g>
            )}
            {suit === "space" && (
              <g>
                <rect x={-12} y={-34} width={54} height={42} rx={12} fill={SPACE.deep} />
                <rect x={-8} y={-31} width={46} height={34} rx={10} fill={C.night} />
                <circle cx={4} cy={-14} r={6} fill={C.mango.light} />
                <circle cx={20} cy={-14} r={6} fill={C.aqua.light} />
                <rect x={-2} y={-4} width={30} height={4} rx={2} fill={C.rose.base} />
                <rect x={-80} y={20} width={160} height={16} rx={8} fill={SPACE.deep} opacity={0.8} />
              </g>
            )}
          </g>
          {/* rim light (outside the clip so it hugs the silhouette) */}
          <path d="M-46,-90 C-74,-84 -80,-48 -76,-8 C-74,22 -68,40 -60,48" stroke={alpha(rim, 0.85)} strokeWidth={4} fill="none" strokeLinecap="round" />

          {/* collar */}
          {suit === "hoodie" && (
            <g>
              <path d="M-40,-90 C-36,-118 40,-120 50,-90 C30,-80 -22,-78 -40,-90Z" fill={cloth.deep} />
              <path d="M-34,-94 C-28,-116 36,-118 44,-94 C26,-88 -18,-86 -34,-94Z" fill={g("cloth")} />
              <path d="M-6,-112 C10,-116 26,-114 38,-106" stroke={alpha(cloth.light, 0.9)} strokeWidth={4} strokeLinecap="round" fill="none" />
            </g>
          )}
          {suit === "space" && (
            <g>
              <ellipse cx={8} cy={-94} rx={54} ry={17} fill={SPACE.deep} />
              <ellipse cx={8} cy={-98} rx={48} ry={12} fill={SPACE.base} />
            </g>
          )}
          {suit === "lab" && <path d="M-30,-92 L6,-62 L40,-92 L22,-98 L6,-78 L-12,-98Z" fill={LAB.deep} />}

          {/* neck */}
          <rect x={-6} y={-112} width={30} height={30} rx={10} fill={sk.deep} />

          {/* head (tilts gently) */}
          <g transform={`rotate(${headTilt} ${HC[0]} -100)`}>
            {/* hair behind the head (volume + bun) */}
            <circle cx={-34} cy={-218} r={22} fill={HAIR.deep} />
            <circle cx={-32} cy={-222} r={18} fill={g("hair")} />
            <ellipse cx={-26} cy={-230} rx={7} ry={4} fill={alpha(HAIR.light, 0.8)} transform="rotate(-20 -26 -230)" />
            <path d="M-56,-150 C-62,-196 -30,-234 16,-234 C40,-234 58,-222 66,-206 L-30,-110Z" fill={HAIR.deep} />

            <path d={head} fill={g("skin")} />
            <g clipPath={`url(#${id}head)`}>
              {/* shadow plane: back of the head */}
              <ellipse cx={-48} cy={-150} rx={36} ry={86} fill={sk.deep} opacity={0.9} />
              {/* jaw shadow + bounce */}
              <ellipse cx={14} cy={-84} rx={60} ry={10} fill={sk.deep} opacity={0.55} />
              
              {/* forehead light */}
              <ellipse cx={38} cy={-196} rx={26} ry={13} fill={sk.light} opacity={0.85} />
            </g>
            {/* rim light on the back of the head */}
            <path d="M-50,-160 C-50,-128 -36,-108 -14,-96" stroke={alpha(rim, 0.85)} strokeWidth={3.5} fill="none" strokeLinecap="round" />

            {/* ear + earring */}
            <ellipse cx={-14} cy={-150} rx={14} ry={18} fill={sk.base} />
            <ellipse cx={-13} cy={-149} rx={7} ry={10} fill={sk.deep} />
            <ellipse cx={-17} cy={-156} rx={4} ry={6} fill={sk.light} opacity={0.7} />
            <circle cx={-12} cy={-127} r={6} fill="none" stroke={C.mango.base} strokeWidth={3.5} />
            <circle cx={-14} cy={-130} r={1.6} fill={C.mango.light} />

            {/* nose (sticks out past the face edge: 3/4 view) */}
            <ellipse cx={69} cy={-139} rx={9} ry={11} fill={sk.base} />
            <ellipse cx={66} cy={-132} rx={7} ry={4.5} fill={sk.deep} opacity={0.7} />
            <ellipse cx={71} cy={-144} rx={3} ry={4} fill={sk.light} />

            {/* cheeks */}
            <ellipse cx={34} cy={-131} rx={18} ry={11} fill={g("blush")} />

            {eye(40, -157, 12, 14)}
            {eye(62, -156, 7.5, 13)}
            {brow()}
            {mouth()}

            {/* front hair: chunky fringe swoop with highlight band */}
            <path
              d="M-54,-152 C-66,-198 -34,-236 14,-236 C50,-236 76,-220 74,-202 C70,-194 62,-192 56,-198 C52,-190 42,-188 36,-196 C30,-188 16,-188 12,-198 C6,-192 -6,-194 -10,-200 C-16,-188 -22,-174 -30,-160 C-38,-146 -46,-142 -54,-152Z"
              fill={g("hair")}
            />
            <path d="M-54,-152 C-66,-190 -50,-220 -22,-230 C-40,-206 -40,-176 -32,-150Z" fill={HAIR.deep} opacity={0.85} />
            <path d="M-14,-222 C8,-232 40,-228 60,-206 C44,-216 18,-220 -14,-214Z" fill={alpha(HAIR.light, 0.9)} />
            <circle cx={62} cy={-214} r={3.5} fill={alpha(C.cream, 0.8)} />
            <path d="M-50,-170 C-48,-190 -40,-204 -30,-212" stroke={alpha(rim, 0.7)} strokeWidth={3.5} strokeLinecap="round" fill="none" />
          </g>

          {/* space helmet */}
          {suit === "space" && (
            <g>
              <circle cx={HC[0]} cy={HC[1]} r={96} fill={g("glass")} />
              <circle cx={HC[0]} cy={HC[1]} r={96} fill="none" stroke={SPACE.base} strokeWidth={10} />
              <circle cx={HC[0]} cy={HC[1]} r={96} fill="none" stroke={alpha(SPACE.light, 0.85)} strokeWidth={3} transform="translate(2 -3)" />
              <path d={`M${HC[0] + 24},${HC[1] - 82} A86,86 0 0 1 ${HC[0] + 82},${HC[1] - 30}`} stroke={alpha(C.cream, 0.85)} strokeWidth={11} strokeLinecap="round" fill="none" />
              <circle cx={HC[0] + 88} cy={HC[1] - 12} r={5.5} fill={alpha(C.cream, 0.85)} />
              <path d={`M${HC[0] - 84},${HC[1] + 30} A90,90 0 0 0 ${HC[0] - 40},${HC[1] + 80}`} stroke={alpha(rim, 0.7)} strokeWidth={5} strokeLinecap="round" fill="none" />
              <rect x={-66} y={-100} width={148} height={24} rx={12} fill={SPACE.deep} />
              <rect x={-60} y={-102} width={136} height={15} rx={7.5} fill={SPACE.base} />
              <circle cx={HC[0] - 70} cy={HC[1]} r={9} fill={C.mango.light} />
            </g>
          )}

          {/* near arm in front */}
          <Limb a={SN} b={elbow(SN, Hn.n, 1)} c={Hn.n} w={36} tone={cloth} rim={rim} />
          <Hand at={Hn.n} tone={handTone} open={Hn.nOpen} rim={rim} gid={`${id}hand`} />
          {pose === "point" && (
            <g>
              <rect x={Hn.n[0] + 10} y={Hn.n[1] - 8} width={28} height={12} rx={6} fill={handTone.base} />
              <rect x={Hn.n[0] + 14} y={Hn.n[1] - 7} width={18} height={3} rx={1.5} fill={alpha(handTone.light, 0.8)} />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};
