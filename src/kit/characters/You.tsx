/**
 * YOU — the recurring viewer character (voiced by the VIEWER voice).
 * Three-quarter view (faces right; `flip` faces left), crisp light/shadow planes for a 3D feel,
 * rich colours: magenta hoodie, purple hair. Suits: "hoodie" | "space" | "lab".
 *
 * Use SPARINGLY: on screen while a VIEWER line is spoken, or when the narration puts "you" physically
 * into the scene (standing on Mars, shrinking into a cell...). Otherwise keep them off screen.
 *
 *  <You size={420} pose="point" expression="shocked" talking={isSpeaking(scene, frame)} in={cue} />
 *
 * pose:       idle | wave | point | shrug | shocked | think | float (zero-g / tiny-scale scenes)
 * expression: neutral | happy | shocked | worried | curious | determined
 */
import React from "react";
import { useCurrentFrame, useVideoConfig, spring } from "remotion";
import { alpha, C, SPRINGS, Tone } from "../theme";
import { blink, float } from "../motion";
import { useUid } from "../shading";

export type YouPose = "idle" | "wave" | "point" | "shrug" | "shocked" | "think" | "float";
export type YouExpression = "neutral" | "happy" | "shocked" | "worried" | "curious" | "determined";

export const SKIN: Record<"light" | "medium" | "deep", Tone> = {
  light: { light: "#FFD6B5", base: "#F6B48C", deep: "#D98764" },
  medium: { light: "#FFA982", base: "#EA8560", deep: "#BF5A43" },
  deep: { light: "#CC8A66", base: "#A2623F", deep: "#713F2A" },
};
const HAIR: Tone = { light: "#B27BEA", base: "#5E2C8C", deep: "#3B1A5E" };
const HOODIE: Tone = { light: "#FF8DCB", base: "#F23A9C", deep: "#AE1B6C" };
const PANTS: Tone = { light: "#6B6FE6", base: "#3D3DB0", deep: "#25217A" };
const SPACE: Tone = { light: "#E2FFF4", base: "#93E6CB", deep: "#4A9E9A" };
const LAB: Tone = { light: "#FFF9F1", base: "#E7E9FB", deep: "#A3A9DA" };
const SHOE: Tone = { light: "#FFF3E2", base: "#EDE3F6", deep: "#9C8CC4" };

type P = [number, number];

/** Tube limb (arm/leg): shadow side, body, highlight streak. Far limbs are darker (they're behind). */
const Limb: React.FC<{ a: P; b: P; c: P; w: number; tone: Tone; far?: boolean }> = ({ a, b, c, w, tone, far }) => {
  const d = `M${a[0]},${a[1]} Q${b[0]},${b[1]} ${c[0]},${c[1]}`;
  return (
    <g>
      <path d={d} fill="none" stroke={tone.deep} strokeWidth={w} strokeLinecap="round" />
      {far ? (
        <path d={d} fill="none" stroke={alpha(tone.base, 0.5)} strokeWidth={w * 0.5} strokeLinecap="round" transform={`translate(${w * 0.1} ${-w * 0.1})`} />
      ) : (
        <>
          <path d={d} fill="none" stroke={tone.base} strokeWidth={w * 0.72} strokeLinecap="round" transform={`translate(${w * 0.1} ${-w * 0.12})`} />
          <path d={d} fill="none" stroke={alpha(tone.light, 0.75)} strokeWidth={w * 0.18} strokeLinecap="round" transform={`translate(${w * 0.22} ${-w * 0.26})`} />
        </>
      )}
    </g>
  );
};

const Hand: React.FC<{ at: P; tone: Tone; far?: boolean; open?: boolean }> = ({ at, tone: t, far, open }) => {
  const fill = far ? t.deep : t.base;
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <ellipse cx={0} cy={2} rx={15} ry={14} fill={t.deep} />
      <ellipse cx={1} cy={0} rx={13} ry={12.5} fill={fill} />
      {open && (
        <>
          <rect x={-12} y={-24} width={8} height={18} rx={4} fill={fill} />
          <rect x={-3} y={-28} width={8} height={20} rx={4} fill={fill} />
          <rect x={6} y={-24} width={8} height={18} rx={4} fill={fill} />
        </>
      )}
      <ellipse cx={10} cy={-5} rx={6} ry={8} transform="rotate(30 10 -5)" fill={fill} />
      {!far && <ellipse cx={4} cy={-5} rx={5} ry={3} fill={alpha(t.light, 0.8)} />}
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
  seed?: string;
}> = ({ ground = true, size = 420, pose = "idle", expression = "neutral", talking = false, look = [0, 0], skin = "medium", suit = "hoodie", in: inAt = 0, flip = false, seed = "you" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const id = useUid("yo");
  const appear = inAt > 0 ? spring({ frame: frame - inAt, fps, config: SPRINGS.pop }) : 1;
  const sk = SKIN[skin];
  const cloth = suit === "space" ? SPACE : suit === "lab" ? LAB : HOODIE;
  const legs = suit === "space" ? SPACE : PANTS;
  const handTone = suit === "space" ? SPACE : sk;
  const br = Math.sin(frame / 40) * 1.6; // breathing
  const bobY = pose === "float" ? float(frame, 10, 3) : 0;
  const rotF = pose === "float" ? Math.sin(frame / 70) * 6 : 0;
  const open = blink(frame, seed, 3.6);
  const lx = look[0] * 3;
  const ly = look[1] * 3;
  const talk = talking ? Math.abs(Math.sin(frame / 4.2)) * (0.55 + 0.45 * Math.abs(Math.sin(frame / 11))) : 0;
  const w = Math.sin(frame / 7) * 14;

  // shoulders: near (front, right) and far (back, left)
  const SN: P = [30, -66];
  const SF: P = [-30, -70];
  const hands: Record<YouPose, { n: P; f: P; nOpen?: boolean; fOpen?: boolean }> = {
    idle: { n: [42, 32 + br], f: [-44, 30 + br] },
    wave: { n: [96 + w * 0.4, -128 + Math.abs(w) * 0.3], f: [-44, 30], nOpen: true },
    point: { n: [138, -60 + look[1] * 50], f: [-44, 30] },
    shrug: { n: [96, -40], f: [-96, -44], nOpen: true, fOpen: true },
    shocked: { n: [60, -150], f: [-38, -152], nOpen: true, fOpen: true },
    think: { n: [52, -104], f: [-44, 30] },
    float: { n: [112, -40 + Math.sin(frame / 20) * 10], f: [-108, -54 + Math.cos(frame / 22) * 10], nOpen: true, fOpen: true },
  };
  const H = hands[pose];
  const elbow = (s: P, h: P, side: number): P => {
    const dx = h[0] - s[0];
    const dy = h[1] - s[1];
    return [s[0] + dx * 0.5 + side * Math.abs(dy) * 0.18 + 6, s[1] + dy * 0.5 + Math.abs(dx) * 0.15 + 10];
  };
  const torso = `M-38,-84 C-64,-74 -66,${-20 + br} -56,30 C-50,50 50,50 56,30 C66,${-20 + br} 64,-74 38,-84 C18,-94 -18,-94 -38,-84Z`;

  // ── face parts ──
  const brow = () => {
    const tilt = expression === "worried" ? 12 : expression === "determined" ? -12 : 0;
    const lift = expression === "shocked" ? -9 : expression === "curious" ? -5 : 0;
    return (
      <g fill={HAIR.deep}>
        <rect x={4} y={-172 + lift} width={26} height={8} rx={4} transform={`rotate(${tilt} 17 ${-168 + lift})`} />
        <rect x={37} y={-170 + lift + (expression === "curious" ? 5 : 0)} width={17} height={7} rx={3.5} transform={`rotate(${tilt} 45 ${-167 + lift})`} />
      </g>
    );
  };
  const eye = (cx: number, cy: number, rx: number, ry: number) => {
    const s = expression === "shocked" ? 1.25 : 1;
    const lid = expression === "determined" ? 0.45 : expression === "happy" ? 0.25 : expression === "worried" ? 0.3 : 0.12;
    const ly2 = -ry + ry * 2 * lid;
    return (
      <g transform={`translate(${cx} ${cy}) scale(${s} ${s * open})`}>
        <ellipse rx={rx} ry={ry} fill={C.cream} />
        <ellipse cx={lx + rx * 0.25} cy={ly + 1} rx={rx * 0.62} ry={ry * 0.62} fill={HAIR.deep} />
        <ellipse cx={lx + rx * 0.25} cy={ly + 1} rx={rx * 0.3} ry={ry * 0.3} fill={C.night} />
        <circle cx={lx + rx * 0.05} cy={ly - ry * 0.3} r={rx * 0.22} fill={C.cream} />
        <rect x={-rx - 2} y={-ry - 2} width={rx * 2 + 4} height={ry * 2 * lid + 2} fill={sk.base} />
        <path d={`M${-rx - 1},${ly2} Q0,${ly2 - 3} ${rx + 1},${ly2}`} stroke={HAIR.deep} strokeWidth={2.5} fill="none" opacity={0.8} />
      </g>
    );
  };
  const mouth = () => {
    if (talking || expression === "shocked") {
      const h = expression === "shocked" ? 12 : 3 + talk * 9;
      return (
        <g>
          <ellipse cx={36} cy={-120} rx={9} ry={h} fill={C.rose.deep} />
          <ellipse cx={36} cy={-120 + h * 0.5} rx={6} ry={h * 0.35} fill={C.coral.base} />
        </g>
      );
    }
    switch (expression) {
      case "happy":
        return (
          <g>
            <path d="M22,-126 Q36,-104 50,-126 Z" fill={C.rose.deep} />
            <path d="M25,-125 L47,-125 L45,-121 L27,-121Z" fill={C.cream} />
          </g>
        );
      case "worried":
        return <path d="M25,-117 Q36,-125 47,-117" stroke={C.rose.deep} strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "determined":
        return <path d="M26,-120 L46,-122" stroke={C.rose.deep} strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "curious":
        return <ellipse cx={40} cy={-120} rx={5} ry={4} fill={C.rose.deep} />;
      default:
        return <path d="M27,-123 Q37,-114 46,-123" stroke={C.rose.deep} strokeWidth={5} fill="none" strokeLinecap="round" />;
    }
  };

  const scale = size / 400;
  return (
    <div style={{ width: 320 * scale, height: 420 * scale, opacity: Math.min(1, appear * 2), transform: `translateY(${(1 - Math.min(1, appear)) * 80}px) ${flip ? "scaleX(-1)" : ""}` }}>
      <svg width={320 * scale} height={420 * scale} viewBox="-160 -240 320 420" style={{ overflow: "visible" }}>
        <defs>
          <clipPath id={`${id}head`}>
            <ellipse cx={8} cy={-150} rx={50} ry={57} />
          </clipPath>
          <clipPath id={`${id}torso`}>
            <path d={torso} />
          </clipPath>
          <radialGradient id={`${id}glass`} cx="65%" cy="30%" r="80%">
            <stop offset="0%" stopColor={alpha(C.sky.light, 0.35)} />
            <stop offset="100%" stopColor={alpha(C.sky.base, 0.12)} />
          </radialGradient>
        </defs>
        <g transform={`translate(0 ${bobY}) rotate(${rotF})`}>
          {ground && pose !== "float" && <ellipse cx={0} cy={168} rx={78} ry={11} fill={alpha(C.ink, 0.28)} />}

          {/* space backpack (behind everything) */}
          {suit === "space" && (
            <g>
              <rect x={-86} y={-96} width={62} height={130} rx={24} fill={SPACE.deep} />
              <rect x={-80} y={-100} width={50} height={122} rx={20} fill={SPACE.base} />
              <rect x={-70} y={-80} width={10} height={26} rx={5} fill={C.mango.light} />
            </g>
          )}

          {/* far arm + far leg (behind body, darker) */}
          <Limb a={SF} b={elbow(SF, H.f, -1)} c={H.f} w={26} tone={cloth} far />
          <Hand at={H.f} tone={handTone} far open={H.fOpen} />
          <Limb a={[-16, 40]} b={[-20, 92]} c={[-22, 146]} w={30} tone={legs} far />
          <g transform="translate(-24 150)">
            <rect x={-20} y={-10} width={46} height={24} rx={12} fill={SHOE.deep} />
          </g>

          {/* near leg */}
          <Limb a={[16, 40]} b={[20, 92]} c={[22, 146]} w={32} tone={legs} />
          <g transform="translate(26 150)">
            <rect x={-20} y={-12} width={52} height={26} rx={13} fill={SHOE.base} />
            <rect x={-20} y={8} width={52} height={8} rx={4} fill={SHOE.deep} />
            <ellipse cx={14} cy={-5} rx={10} ry={4} fill={SHOE.light} />
          </g>

          {/* torso */}
          <path d={torso} fill={cloth.base} />
          <g clipPath={`url(#${id}torso)`}>
            <path d="M-70,-100 C-26,-80 -24,0 -30,70 L-80,70Z" fill={cloth.deep} />
            <path d="M70,-100 C34,-80 30,0 36,70 L80,70Z" fill={cloth.light} opacity={0.55} />
            {suit === "hoodie" && (
              <g fill={cloth.deep} opacity={0.7}>
                <path d="M-6,-20 q16,8 32,-2 q-16,14 -32,2Z" />
                <path d="M-12,14 q18,8 36,-2 q-18,14 -36,2Z" />
                <path d="M-60,26 C-40,40 40,40 60,26 L60,60 L-60,60Z" />
              </g>
            )}
            {suit === "lab" && (
              <g>
                <path d="M4,-86 L-8,-30 L10,-30Z" fill={C.sky.base} />
                <path d="M4,-86 L-24,-50 L-6,40 L-10,48" stroke={LAB.deep} strokeWidth={4} fill="none" />
                <rect x={18} y={-30} width={22} height={6} rx={3} fill={C.coral.base} />
              </g>
            )}
            {suit === "space" && (
              <g>
                <rect x={-14} y={-30} width={46} height={36} rx={10} fill={SPACE.deep} />
                <rect x={-10} y={-27} width={38} height={28} rx={8} fill={C.night} />
                <circle cx={0} cy={-13} r={5} fill={C.mango.light} />
                <circle cx={14} cy={-13} r={5} fill={C.aqua.light} />
                <rect x={-40} y={20} width={90} height={14} rx={7} fill={SPACE.deep} opacity={0.8} />
              </g>
            )}
          </g>
          {suit === "hoodie" && (
            <g>
              <path d="M-36,-84 C-30,-106 30,-108 40,-84 C24,-76 -22,-74 -36,-84Z" fill={cloth.deep} />
              <path d="M-30,-86 C-22,-100 26,-102 34,-86 C20,-82 -18,-80 -30,-86Z" fill={cloth.base} />
              <rect x={18} y={-80} width={5} height={28} rx={2.5} fill={C.cream} />
              <circle cx={20.5} cy={-50} r={4} fill={C.cream} />
            </g>
          )}
          {suit === "space" && <ellipse cx={4} cy={-88} rx={46} ry={14} fill={SPACE.deep} />}
          {suit === "lab" && <path d="M-26,-86 L4,-60 L34,-86 L18,-90 L4,-74 L-10,-90Z" fill={LAB.deep} />}

          {/* neck + head */}
          <rect x={-6} y={-102} width={24} height={24} rx={8} fill={sk.deep} />
          <ellipse cx={8} cy={-150} rx={50} ry={57} fill={sk.base} />
          <g clipPath={`url(#${id}head)`}>
            <ellipse cx={-42} cy={-140} rx={30} ry={72} fill={sk.deep} opacity={0.9} />
            <ellipse cx={14} cy={-82} rx={60} ry={16} fill={sk.deep} opacity={0.7} />
            <ellipse cx={30} cy={-182} rx={20} ry={10} fill={sk.light} opacity={0.8} />
          </g>
          <ellipse cx={-22} cy={-146} rx={11} ry={15} fill={sk.base} />
          <ellipse cx={-21} cy={-145} rx={5} ry={8} fill={sk.deep} />
          <ellipse cx={58} cy={-138} rx={9} ry={12} fill={sk.base} />
          <ellipse cx={55} cy={-132} rx={7} ry={5} fill={sk.deep} opacity={0.7} />
          <ellipse cx={60} cy={-143} rx={3} ry={4} fill={sk.light} />
          <ellipse cx={16} cy={-128} rx={12} ry={8} fill={C.rose.base} opacity={0.4} />
          {eye(18, -150, 9.5, 11.5)}
          {eye(42, -149, 7, 11)}
          {brow()}
          {mouth()}

          {/* hair */}
          <path d="M-50,-128 C-70,-170 -56,-214 -6,-224 C34,-232 72,-208 66,-180 C60,-170 52,-176 48,-182 C44,-172 32,-170 28,-182 C22,-172 10,-174 8,-186 C0,-178 -14,-182 -18,-170 C-24,-160 -32,-150 -36,-132 Z" fill={HAIR.base} />
          <path d="M-50,-128 C-66,-166 -58,-200 -30,-214 C-44,-190 -42,-160 -36,-132Z" fill={HAIR.deep} />
          <path d="M8,-186 C14,-196 26,-196 28,-182 C22,-190 14,-190 8,-186Z M28,-182 C34,-194 46,-194 48,-182 C42,-188 34,-188 28,-182Z" fill={HAIR.deep} opacity={0.8} />
          <path d="M-26,-212 C-2,-224 30,-222 52,-204" stroke={alpha(HAIR.light, 0.85)} strokeWidth={7} strokeLinecap="round" fill="none" />
          <path d="M-46,-170 C-44,-186 -36,-198 -26,-204" stroke={alpha(HAIR.light, 0.45)} strokeWidth={5} strokeLinecap="round" fill="none" />

          {/* space helmet */}
          {suit === "space" && (
            <g>
              <circle cx={8} cy={-150} r={84} fill={`url(#${id}glass)`} />
              <circle cx={8} cy={-150} r={84} fill="none" stroke={SPACE.base} strokeWidth={9} />
              <circle cx={8} cy={-150} r={84} fill="none" stroke={alpha(SPACE.light, 0.8)} strokeWidth={3} transform="translate(2 -3)" />
              <path d="M30,-222 A76,76 0 0 1 82,-176" stroke={alpha(C.cream, 0.85)} strokeWidth={10} strokeLinecap="round" fill="none" />
              <circle cx={88} cy={-160} r={5} fill={alpha(C.cream, 0.85)} />
              <rect x={-58} y={-94} width={132} height={22} rx={11} fill={SPACE.deep} />
              <rect x={-52} y={-96} width={120} height={14} rx={7} fill={SPACE.base} />
              <circle cx={-56} cy={-150} r={8} fill={C.mango.light} />
            </g>
          )}

          {/* near arm in front */}
          <Limb a={SN} b={elbow(SN, H.n, 1)} c={H.n} w={28} tone={cloth} />
          <Hand at={H.n} tone={handTone} open={H.nOpen} />
          {pose === "point" && <rect x={H.n[0] + 8} y={H.n[1] - 6} width={24} height={10} rx={5} fill={handTone.base} />}
        </g>
      </svg>
    </div>
  );
};
