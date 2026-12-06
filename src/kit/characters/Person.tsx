/**
 * PERSON — house character design v4 (matched to Sonal's reference art, Dec 2026).
 * Flat 2D people: long tapered limbs with soft knee/elbow bends, small head, chunky rounded boots, mitten hands,
 * bulky colour-block clothes. Shading = ONE flat shadow plane on the back (left) side, hue-shifted toward plum,
 * plus a soft lit plane on the front. Eyes = cream eye-whites with a plum pupil looking where the person faces.
 * No outlines. Three-quarter view facing right (`flip` faces left).
 *
 *  <Person x={960} y={900} size={520} hair="ponytail" top="sweater" topTone={NB.orange} bottom="jeans"
 *          pose="walk" expression="happy" talking={isSpeaking(scene, frame)} in={cue} />
 *
 * x, y   = feet position in the 1920×1080 frame.  size = height in px (head to feet).
 * pose:   idle | walk | wave | point | shrug | shocked | think | armOut | phone | strap (holds backpack strap)
 * expression: neutral | happy | surprised | worried | curious | uneasy
 */
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, mix, NB, shadeOf, SPRINGS, Tone } from "../theme";
import { blink } from "../motion";
import { useUid } from "../shading";

export type PersonPose = "idle" | "walk" | "wave" | "point" | "shrug" | "shocked" | "think" | "armOut" | "phone" | "strap" | "read";
export type PersonExpression = "neutral" | "happy" | "surprised" | "worried" | "curious" | "uneasy";
export type HairStyle = "ponytail" | "puffs" | "bob" | "long" | "short" | "bun" | "none";
export type TopStyle = "tee" | "hoodie" | "sweater" | "robe";
export type BottomStyle = "jeans" | "skirt" | "shorts";
type P = [number, number];

const VB = { x: -320, y: -680, w: 640, h: 700 }; // design units; 600 = head top to feet

/** Arm targets [elbow, hand] relative to the shoulder, near (front) and far (back) arm. */
const ARMS: Record<PersonPose, { near: [P, P]; far: [P, P]; openNear?: boolean; openFar?: boolean }> = {
  idle: { near: [[10, 96], [20, 186]], far: [[-12, 96], [-6, 186]] },
  walk: { near: [[24, 94], [62, 170]], far: [[-34, 90], [-60, 168]] },
  wave: { near: [[70, 30], [96, -70]], far: [[-12, 96], [-6, 186]], openNear: true },
  point: { near: [[84, 18], [172, 6]], far: [[-12, 96], [-6, 186]] },
  shrug: { near: [[64, 64], [108, 6]], far: [[-64, 64], [-108, 6]], openNear: true, openFar: true },
  shocked: { near: [[58, 40], [14, -70]], far: [[-44, 44], [-12, -70]], openNear: true, openFar: true },
  think: { near: [[34, 90], [-6, -40]], far: [[-12, 96], [-6, 186]] },
  armOut: { near: [[100, 4], [198, -6]], far: [[-12, 96], [-6, 186]] },
  phone: { near: [[56, 60], [66, -44]], far: [[-12, 96], [-6, 186]] },
  strap: { near: [[34, 92], [-4, 40]], far: [[-30, 86], [-48, 160]] },
  read: { near: [[44, 96], [96, 64]], far: [[-14, 100], [50, 84]] }, // both hands hold a book / tablet in front of the chest
};

/** Tapered limb: a polyline with a width at every point, filled (round joints, no strokes = no outlines). */
const Limb: React.FC<{ pts: P[]; w: number[]; fill: string }> = ({ pts, w, fill }) => {
  const polys: string[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L, ny = dx / L;
    const [wa, wb] = [w[i] / 2, w[i + 1] / 2];
    polys.push(`M${a[0] + nx * wa},${a[1] + ny * wa} L${b[0] + nx * wb},${b[1] + ny * wb} L${b[0] - nx * wb},${b[1] - ny * wb} L${a[0] - nx * wa},${a[1] - ny * wa}Z`);
  }
  return (
    <g fill={fill}>
      <path d={polys.join(" ")} />
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={w[i] / 2} />
      ))}
    </g>
  );
};

/** Filled shape with a flat hue-shifted shadow plane on the back side and a soft lit plane on the front. */
const Part: React.FC<{ d: string; t: Tone; id: string; split?: number; lit?: boolean }> = ({ d, t, id, split = -18, lit = true }) => (
  <g>
    <clipPath id={id}>
      <path d={d} />
    </clipPath>
    <path d={d} fill={t.base} />
    <g clipPath={`url(#${id})`}>
      <path d={`M-400,-800 L${split},-800 Q${split + 26},-400 ${split - 6},100 L-400,100Z`} fill={shadeOf(t, 0.18)} />
      {lit && <path d={`M${split + 70},-800 L400,-800 L400,100 L${split + 64},100 Q${split + 92},-400 ${split + 70},-800Z`} fill={alpha(t.light, 0.3)} />}
    </g>
  </g>
);

/** Chunky rounded boot; (x, y) = ankle, sole sits ~22 below. */
const Boot: React.FC<{ x: number; y: number; t: Tone; far?: boolean; heel?: number }> = ({ x, y, t, far, heel = 0 }) => (
  <g transform={`rotate(${heel} ${x} ${y})`}>
    <path
      d={`M${x - 22},${y - 14} Q${x - 28},${y + 22} ${x - 8},${y + 23} L${x + 44},${y + 23} Q${x + 66},${y + 23} ${x + 60},${y + 4} Q${x + 52},${y - 14} ${x + 18},${y - 16}Z`}
      fill={far ? shadeOf(t, 0.25) : t.base}
    />
    {!far && <path d={`M${x + 22},${y - 6} Q${x + 44},${y - 6} ${x + 50},${y + 4}`} stroke={alpha(t.light, 0.6)} strokeWidth={6} strokeLinecap="round" fill="none" />}
    <rect x={x - 26} y={y + 17} width={92} height={7} rx={3.5} fill={far ? shadeOf(t, 0.5) : t.deep} />
  </g>
);

export const Person: React.FC<{
  x: number;
  y: number;
  size?: number;
  pose?: PersonPose;
  expression?: PersonExpression;
  talking?: boolean;
  look?: [number, number];
  skin?: Tone;
  hair?: HairStyle;
  hairTone?: Tone;
  hairAccent?: string;
  top?: TopStyle;
  topTone?: Tone;
  topPattern?: "none" | "stripes" | "star";
  patternColor?: string;
  bottom?: BottomStyle;
  bottomTone?: Tone;
  shoeTone?: Tone;
  backpack?: Tone; // draws a backpack in this colour
  beanie?: Tone; // knitted hat in this colour
  glasses?: string;
  pupil?: [number, number]; // eye dart: pupil offset -1..1 (drive with SPRINGS.snap)
  eyeSquash?: [number, number]; // pupil scale [x, y] during a fast dart, e.g. [1.25, 0.85]
  eyesOpen?: boolean; // true = no blinking (for dives into the pupil)
  hairSwing?: number; // extra degrees on the ponytail: FOLLOW-THROUGH, feed it the body motion 2–3 frames late
  seated?: boolean; // sits: hips drop to seat height (~y -190), thighs forward, shins down. Draw the chair behind.
  book?: Tone; // open book held at the hands (use with pose="read")
  umbrella?: Tone; // umbrella held up from the near hand (use with pose="strap")
  kid?: boolean;
  stride?: number; // walk pose: -1..1 (which leg is forward); animate with Math.sin(frame / 9)
  lean?: number; // degrees, forward lean
  flip?: boolean;
  in?: number;
  shadow?: boolean;
  seed?: string;
  crown?: boolean;
  dim?: number;
  dimTo?: string;
}> = ({
  x,
  y,
  size = 520,
  pose = "idle",
  expression = "neutral",
  talking = false,
  look = [0, 0],
  skin = NB.skinPeach,
  hair = "ponytail",
  hairTone = { light: "#9A4A3A", base: "#6B2A26", deep: "#45142A" },
  hairAccent = NB.magenta.base,
  top = "sweater",
  topTone = NB.orange,
  topPattern = "none",
  patternColor = NB.yellow.base,
  bottom = "jeans",
  bottomTone = NB.violet,
  shoeTone = NB.plum,
  backpack,
  beanie,
  glasses,
  pupil = [0, 0],
  eyeSquash = [1, 1],
  eyesOpen = false,
  hairSwing = 0,
  seated = false,
  book,
  umbrella,
  kid = false,
  stride = 0.8,
  lean = 0,
  flip = false,
  in: inAt = 0,
  shadow = true,
  seed = "p",
  crown = false,
  dim = 0,
  dimTo = NB.lilac.base,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const id = useUid("pe");
  const appear = inAt > 0 ? spring({ frame: frame - inAt, fps, config: SPRINGS.pop }) : 1;
  const fadeIn = inAt > 0 ? interpolate(frame - inAt, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const d = (t: Tone): Tone => (dim > 0 ? { light: mix(t.light, dimTo, dim), base: mix(t.base, dimTo, dim), deep: mix(t.deep, dimTo, dim) } : t);
  const sk = d(skin), hr = d(hairTone), tp = d(topTone), bt = d(bottomTone), so = d(shoeTone);
  const INK = mix(NB.plum.deep, dimTo, dim);

  // ── proportions ──
  const hRx = kid ? 50 : 41;
  const hRy = kid ? 54 : 45;
  const drop = seated ? (kid ? 96 : 112) : 0; // seated: everything above the hips sits lower
  const headCy = -600 + hRy + drop;
  const shoulderY = (kid ? -474 : -494) + drop;
  const hipY = (kid ? -290 : -300) + drop;
  const half = kid ? 60 : 72; // half chest width (bulky clothes, like the reference)
  const breathe = Math.sin(frame / 38) * 2;
  const talkBob = talking ? Math.sin(frame / 5) * 1.5 : 0;
  const tilt = Math.sin(frame / 60) * 1.4 + (expression === "curious" ? 5 : expression === "worried" || expression === "uneasy" ? -4 : 0);
  const shrugUp = pose === "shrug" ? -10 : 0;
  const walking = pose === "walk" || (pose === "strap" && stride !== 0);
  const s = walking ? stride : 0;
  const bob = walking ? -Math.abs(Math.sin(frame / 9)) * 4 : 0;

  // ── legs ──
  const kneeY = (hipY - 26) / 2;
  const legW = bottom === "jeans" ? (kid ? [48, 40, 32] : [56, 46, 36]) : kid ? [34, 28, 24] : [36, 30, 26];
  const legCol = (far: boolean) => (bottom === "jeans" ? (far ? shadeOf(bt, 0.22) : bt.base) : far ? shadeOf(sk, 0.15) : sk.base);
  const frontLeg: P[] = seated ? [[14, hipY + 14], [138, hipY + 22], [146, -26]] : [[14, hipY + 14], [14 + 34 * s, kneeY + Math.abs(s) * 4], [16 + 58 * s, -26]];
  const backLeg: P[] = seated ? [[-14, hipY + 10], [112, hipY + 14], [112, -30]] : [[-14, hipY + 14], [-14 - 22 * s + Math.abs(s) * 10, kneeY], [-12 - 52 * s, -26 - Math.max(0, s) * 18]];

  // ── arms ──
  const arm = ARMS[pose];
  const swing = 0;
  const waveSwing = pose === "wave" ? Math.sin(frame / 6) * 14 : 0;
  const shN: P = [half - 16, shoulderY + 18 + shrugUp];
  const shF: P = [-half + 18, shoulderY + 18 + shrugUp];
  const wv = pose === "walk" ? s : 1;
  const nE: P = [shN[0] + arm.near[0][0] * wv, shN[1] + arm.near[0][1]];
  const nH: P = [shN[0] + arm.near[1][0] * wv + waveSwing + swing, shN[1] + arm.near[1][1]];
  const fE: P = [shF[0] + arm.far[0][0] * wv, shF[1] + arm.far[0][1]];
  const fH: P = [shF[0] + arm.far[1][0] * wv, shF[1] + arm.far[1][1]];
  const longSleeve = top !== "tee";
  const armShape = (a: P, e: P, h: P, far: boolean) => {
    const sleeveCol = far ? shadeOf(tp, 0.22) : tp.base;
    const skinCol = far ? shadeOf(sk, 0.15) : sk.base;
    return (
      <g>
        {longSleeve ? (
          <Limb pts={[a, e, h]} w={kid ? [42, 36, 32] : [48, 40, 34]} fill={sleeveCol} />
        ) : (
          <>
            <Limb pts={[e, h]} w={[26, 22]} fill={skinCol} />
            <Limb pts={[a, [a[0] + (e[0] - a[0]) * 0.55, a[1] + (e[1] - a[1]) * 0.55]]} w={[40, 34]} fill={sleeveCol} />
          </>
        )}
        {!far && longSleeve && <Limb pts={[[a[0] + 9, a[1] - 2], [e[0] + 8, e[1] - 4]]} w={[9, 7]} fill={alpha(tp.light, 0.4)} />}
        {longSleeve && <circle cx={h[0]} cy={h[1]} r={kid ? 17 : 18} fill={far ? shadeOf(tp, 0.4) : tp.deep} />}
      </g>
    );
  };
  const hand = (h: P, e: P, far: boolean, open?: boolean) => {
    const ang = (Math.atan2(h[1] - e[1], h[0] - e[0]) * 180) / Math.PI - 90;
    const col = far ? shadeOf(sk, 0.15) : sk.base;
    return (
      <g transform={`translate(${h[0]} ${h[1]}) rotate(${ang})`}>
        <ellipse cx={0} cy={open ? 20 : 16} rx={open ? 21 : 18} ry={open ? 22 : 21} fill={col} />
        {open && [-13, -4, 5, 14].map((fx2, i) => <rect key={i} x={fx2 - 5} y={24} width={10} height={i === 0 || i === 3 ? 20 : 25} rx={5} fill={col} />)}
        <ellipse cx={open ? 22 : 14} cy={open ? 8 : 8} rx={7.5} ry={12} fill={col} transform={`rotate(${open ? -50 : -20} ${open ? 22 : 14} 8)`} />
        {!far && <ellipse cx={-6} cy={open ? 18 : 12} rx={6} ry={9} fill={alpha(sk.light, 0.45)} />}
        {pose === "armOut" && !far && <ellipse cx={0} cy={-6} rx={7} ry={14} fill={col} />}
      </g>
    );
  };

  // ── face ──
  const fx = 8 + look[0] * 3;
  const fy = look[1] * 3;
  const eyeS = eyesOpen ? 1 : blink(frame, seed, 3.4);
  const mouthOpen = talking ? 3 + Math.abs(Math.sin(frame / 4.2)) * 8 : 0;
  const browLift = expression === "surprised" ? -7 : expression === "curious" ? -4 : 0;
  const browIn = expression === "worried" || expression === "uneasy" ? 5 : 0;

  const tT = shoulderY + shrugUp - 6;
  const hem = hipY + (top === "robe" ? 200 : 36);
  const torso = `M${-half + 14},${tT} Q0,${tT - 12} ${half - 14},${tT} Q${half + 10},${tT + 4} ${half + 6},${tT + 40} L${half + 2},${hem - 16} Q${half},${hem} ${half - 16},${hem} L${-half + 16},${hem} Q${-half},${hem} ${-half - 2},${hem - 16} L${-half - 6},${tT + 40} Q${-half - 10},${tT + 4} ${-half + 14},${tT}Z`;

  const Wd = (size * VB.w) / 600;
  const Hd = (size * VB.h) / 600;

  return (
    <svg
      width={Wd}
      height={Hd}
      viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
      style={{
        position: "absolute",
        left: x - Wd / 2,
        top: y - (Hd * -VB.y) / VB.h,
        overflow: "visible",
        opacity: fadeIn,
        transform: `scale(${appear * (flip ? -1 : 1)}, ${appear})`,
        transformOrigin: `50% ${(-VB.y / VB.h) * 100}%`,
      }}
    >
      {shadow && <ellipse cx={4} cy={0} rx={walking ? 120 : 96} ry={15} fill={alpha(NB.plum.deep, 0.2)} />}

      {/* ── back leg + far arm ── */}
      <Limb pts={backLeg} w={legW} fill={legCol(true)} />
      <Boot x={backLeg[2][0]} y={backLeg[2][1]} t={so} far heel={walking ? Math.max(0, s) * 22 : 0} />
      <g transform={`rotate(${lean} 0 ${hipY}) translate(0 ${bob})`}>
        {armShape(shF, fE, fH, true)}
        {hand(fH, fE, true, arm.openFar)}
      </g>

      {/* ── front leg ── */}
      <Limb pts={frontLeg} w={legW} fill={legCol(false)} />
      {bottom === "jeans" && <Limb pts={[[frontLeg[0][0] + 12, frontLeg[0][1] + 16], [frontLeg[1][0] + 11, frontLeg[1][1]]]} w={[8, 6]} fill={alpha(bt.light, 0.35)} />}
      <Boot x={frontLeg[2][0]} y={frontLeg[2][1]} t={so} />

      <g transform={`rotate(${lean} 0 ${hipY}) translate(0 ${bob})`}>
        {/* backpack (behind the torso) */}
        {backpack && (
          <g>
            <rect x={-half - 52} y={tT + 26} width={98} height={150} rx={40} fill={shadeOf(backpack, 0.1)} />
            <rect x={-half - 40} y={tT + 34} width={60} height={130} rx={30} fill={backpack.base} />
            <rect x={-half - 46} y={tT + 108} width={52} height={50} rx={18} fill={backpack.deep} />
            <path d={`M${-half - 28},${tT + 52} Q${-half - 12},${tT + 44} ${-half - 6},${tT + 70}`} stroke={alpha(backpack.light, 0.6)} strokeWidth={7} strokeLinecap="round" fill="none" />
          </g>
        )}
        {/* pants top / hips */}
        {bottom === "jeans" && <rect x={-half + 6} y={hipY - 30} width={half * 2 - 12} height={60} rx={24} fill={bt.base} />}
        {bottom === "shorts" && <Part id={`${id}sh`} d={`M${-half + 4},${hipY - 24} L${half - 4},${hipY - 24} L${half + 2},${hipY + 70} L4,${hipY + 70} L0,${hipY + 40} L-4,${hipY + 70} L${-half - 2},${hipY + 70}Z`} t={bt} />}

        {/* torso */}
        {top === "hoodie" && <ellipse cx={-12} cy={tT - 2} rx={half - 2} ry={24} fill={shadeOf(tp, 0.3)} />}
        <Part id={`${id}to`} d={torso} t={tp} split={-half * 0.42} />
        {topPattern === "stripes" && (
          <g clipPath={`url(#${id}to)`}>
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={-90} y={tT + 36 + i * 40} width={180} height={14} fill={alpha(patternColor, 0.85)} />
            ))}
          </g>
        )}
        {topPattern === "star" && <path d="M0,-20 l9,18 20,3 -14,14 3,20 -18,-9 -18,9 3,-20 -14,-14 20,-3z" transform={`translate(8 ${tT + 90})`} fill={patternColor} />}
        {/* collar + hem bands */}
        {top === "sweater" && <rect x={-half - 2} y={hem - 22} width={half * 2 + 4} height={22} rx={11} fill={alpha(tp.deep, 0.55)} />}
        {top === "sweater" && <ellipse cx={0} cy={tT + 2} rx={30} ry={12} fill={shadeOf(tp, 0.2)} />}
        {top === "hoodie" && <rect x={-26} y={hem - 84} width={66} height={42} rx={16} fill={alpha(tp.deep, 0.6)} />}
        {bottom === "skirt" && <Part id={`${id}sk`} d={`M${-half + 2},${hipY - 20} L${half - 2},${hipY - 20} L${half + 28},${hipY + 78} Q0,${hipY + 92} ${-half - 28},${hipY + 78}Z`} t={bt} />}
        {/* backpack straps (front) */}
        {backpack && <Limb pts={[[half - 24, tT + 4], [half - 14, tT + 70], [half - 26, tT + 140]]} w={[16, 14, 14]} fill={backpack.deep} />}
        {/* neck */}
        <rect x={-14} y={tT - 30} width={28} height={36} rx={10} fill={shadeOf(sk, 0.15)} />

        {/* ── head ── */}
        <g transform={`translate(0 ${headCy + breathe * 0.5 + talkBob}) rotate(${tilt})`}>
          {/* hair, back layer */}
          {hair === "ponytail" && (
            <g transform={`rotate(${Math.sin(frame / 22) * 5 + hairSwing} -40 -30)`}>
              <path d={`M-38,-36 Q-104,-24 -92,56 Q-86,96 -58,112 Q-70,56 -34,8Z`} fill={shadeOf(hr, 0.1)} />
              <path d={`M-44,-30 Q-94,-12 -84,48 Q-80,76 -66,92 Q-70,46 -40,4Z`} fill={hr.base} />
              <rect x={-52} y={-44} width={22} height={18} rx={7} fill={hairAccent} transform="rotate(-20 -41 -35)" />
            </g>
          )}
          {hair === "long" && <path d={`M${-hRx - 8},-14 Q${-hRx - 22},96 ${-hRx + 6},128 L${hRx - 4},128 Q${hRx + 14},70 ${hRx + 4},-14Z`} fill={shadeOf(hr, 0.1)} />}
          {hair === "bob" && <path d={`M${-hRx - 14},-24 Q${-hRx - 18},44 ${-hRx},56 L${hRx - 6},56 Q${hRx + 16},40 ${hRx + 10},-24 Q${hRx - 10},${-hRy - 34} 0,${-hRy - 36} Q${-hRx - 4},${-hRy - 34} ${-hRx - 14},-24Z`} fill={shadeOf(hr, 0.1)} />}
          {hair === "bun" && <circle cx={-14} cy={-hRy - 18} r={26} fill={hr.base} />}
          {hair === "puffs" && (
            <g>
              {[[-hRx - 6, -hRy + 4], [hRx - 4, -hRy - 2]].map(([cx, cy], i) => (
                <g key={i} transform={`translate(${cx} ${cy}) scale(${1 + Math.sin(frame / 30 + i) * 0.015})`}>
                  <circle r={38} fill={shadeOf(hr, 0.1)} />
                  {[[-14, -14, 19], [14, -12, 19], [-16, 10, 17], [16, 12, 17], [0, 0, 22]].map(([a, b, r], k) => (
                    <circle key={k} cx={a} cy={b} r={r} fill={hr.base} />
                  ))}
                  <circle cx={10} cy={-18} r={8} fill={alpha(hr.light, 0.5)} />
                </g>
              ))}
            </g>
          )}
          {/* ear */}
          <ellipse cx={-hRx * 0.62} cy={6} rx={10} ry={13} fill={shadeOf(sk, 0.12)} />
          {/* skull + flat shadow plane */}
          <clipPath id={`${id}hd`}>
            <ellipse cx={0} cy={0} rx={hRx} ry={hRy} />
          </clipPath>
          <ellipse cx={0} cy={0} rx={hRx} ry={hRy} fill={sk.base} />
          <g clipPath={`url(#${id}hd)`}>
            <ellipse cx={-hRx * 1.15} cy={8} rx={hRx * 0.7} ry={hRy * 1.4} fill={shadeOf(sk, 0.12)} />
            <ellipse cx={hRx * 0.5} cy={-hRy * 0.5} rx={hRx * 0.5} ry={hRy * 0.3} fill={alpha(sk.light, 0.4)} />
          </g>
          {/* nose (pokes past the face edge, three-quarter view) */}
          <ellipse cx={hRx - 4 + fx * 0.3} cy={8 + fy} rx={8} ry={7} fill={sk.base} />
          {/* hair, front layer */}
          {(hair === "ponytail" || hair === "long" || hair === "bun") && (
            <>
              <path d={`M${-hRx - 2},8 Q${-hRx - 6},${-hRy - 14} 2,${-hRy - 6} Q${hRx + 8},${-hRy - 2} ${hRx + 2},-8 Q${hRx * 0.5},${-hRy * 0.62} -4,${-hRy * 0.5} Q${-hRx * 0.5},${-hRy * 0.42} ${-hRx - 2},8Z`} fill={hr.base} />
              <path d={`M-6,${-hRy - 2} Q${hRx * 0.55},${-hRy + 2} ${hRx * 0.82},${-hRy * 0.5}`} stroke={alpha(hr.light, 0.55)} strokeWidth={7} strokeLinecap="round" fill="none" />
            </>
          )}
          {hair === "bob" && (
            <path d={`M${-hRx - 8},18 Q${-hRx - 10},${-hRy - 14} 0,${-hRy - 10} Q${hRx + 12},${-hRy - 10} ${hRx + 8},12 L${hRx - 6},12 L${hRx - 8},-22 L-24,-24 Q-44,-22 ${-hRx + 4},18Z`} fill={hr.base} />
          )}
          {(hair === "puffs" || hair === "short") && (
            <path d={`M${-hRx - 2},2 Q${-hRx - 2},${-hRy - 10} 4,${-hRy - 8} Q${hRx + 4},${-hRy - 4} ${hRx},${-hRy * 0.3} Q${hRx * 0.3},${-hRy * 0.68} ${-hRx * 0.4},${-hRy * 0.6} Q${-hRx * 0.74},${-hRy * 0.5} ${-hRx - 2},2Z`} fill={hr.base} />
          )}
          {beanie && (
            <g>
              <path d={`M${-hRx - 6},${-hRy * 0.28} Q${-hRx - 4},${-hRy - 26} 4,${-hRy - 24} Q${hRx + 10},${-hRy - 22} ${hRx + 6},${-hRy * 0.28}Z`} fill={beanie.base} />
              <rect x={-hRx - 8} y={-hRy * 0.42} width={hRx * 2 + 16} height={22} rx={11} fill={beanie.deep} />
              {[-30, -18, -6, 6, 18, 30].map((bx) => (
                <rect key={bx} x={bx - 2} y={-hRy * 0.4} width={4} height={18} rx={2} fill={alpha(beanie.light, 0.35)} />
              ))}
              <path d={`M-6,${-hRy - 16} Q${hRx * 0.5},${-hRy - 12} ${hRx * 0.8},${-hRy * 0.62}`} stroke={alpha(beanie.light, 0.5)} strokeWidth={7} strokeLinecap="round" fill="none" />
            </g>
          )}
          {crown && (
            <g transform={`translate(0 ${-hRy - 6})`}>
              <path d="M-40,10 L-40,-30 L-20,-10 L0,-40 L20,-10 L40,-30 L40,10Z" fill={NB.yellow.base} />
              <rect x={-40} y={0} width={80} height={12} fill={NB.yellow.deep} />
              <circle cx={0} cy={-6} r={6} fill={NB.red.base} />
            </g>
          )}
          {/* face (shifted toward the facing side) */}
          <g transform={`translate(${fx} ${fy})`}>
            {/* brows */}
            <path d={`M-14,${-20 + browLift - browIn * 0.4} L-2,${-22 + browLift + browIn * 0.3}`} stroke={hr.deep} strokeWidth={5.5} strokeLinecap="round" />
            <path d={`M14,${-23 + browLift + browIn * 0.3 - (expression === "curious" ? 5 : 0)} L28,${-21 + browLift - browIn * 0.4 - (expression === "curious" ? 5 : 0)}`} stroke={hr.deep} strokeWidth={5.5} strokeLinecap="round" />
            {/* eyes: cream whites + plum pupils looking forward */}
            {[
              [-7, 6.5],
              [21, 7.5],
            ].map(([ex, r]) => (
              <g key={ex} transform={`translate(${ex} -4) scale(1 ${eyeS * (expression === "surprised" ? 1.15 : 1)})`}>
                <ellipse rx={r} ry={r * 1.18} fill={NB.cream.light} />
                <ellipse cx={Math.max(-0.45 * r, Math.min(0.45 * r, r * 0.35 + pupil[0] * r * 0.75))} cy={0.5 + Math.max(-0.5 * r, Math.min(0.5 * r, pupil[1] * r * 0.55))} rx={r * 0.58 * eyeSquash[0]} ry={r * 0.58 * eyeSquash[1]} fill={INK} />
              </g>
            ))}
            {glasses && (
              <g fill="none" stroke={glasses} strokeWidth={4}>
                <rect x={-17} y={-15} width={22} height={20} rx={7} />
                <rect x={10} y={-15} width={24} height={20} rx={7} />
                <path d="M5,-7 L10,-7" />
              </g>
            )}
            {/* cheek */}
            <ellipse cx={26} cy={16} rx={8} ry={5} fill={alpha(NB.magenta.light, 0.35)} />
            {/* mouth */}
            {talking || expression === "surprised" ? (
              <ellipse cx={14} cy={26} rx={expression === "surprised" ? 6 : 7} ry={Math.max(mouthOpen, expression === "surprised" ? 8 : 2.5)} fill={NB.plum.deep} />
            ) : expression === "happy" ? (
              <path d="M4,21 Q15,34 26,20 Q15,25 4,21Z" fill={NB.plum.deep} />
            ) : expression === "worried" || expression === "uneasy" ? (
              <path d="M6,29 Q14,22 24,28" stroke={NB.plum.deep} strokeWidth={4} strokeLinecap="round" fill="none" />
            ) : (
              <path d="M8,24 Q15,28 23,23" stroke={NB.plum.deep} strokeWidth={4} strokeLinecap="round" fill="none" />
            )}
          </g>
        </g>

        {/* ── near arm (in front) ── */}
        {pose === "phone" && (
          <g transform={`translate(${nH[0] + 8} ${nH[1] - 44}) rotate(-8)`}>
            <rect x={-24} y={-44} width={48} height={88} rx={10} fill={NB.violet.deep} />
            <rect x={-19} y={-38} width={38} height={76} rx={6} fill={NB.cyan.light} />
          </g>
        )}
        {book && (
          <g transform={`translate(${(nH[0] + fH[0]) / 2 + 6} ${(nH[1] + fH[1]) / 2 - 18}) rotate(-14)`}>
            <path d="M-64,-40 L0,-30 L64,-40 L64,34 L0,44 L-64,34Z" fill={book.deep} />
            <path d="M-58,-38 L-2,-28 L-2,38 L-58,28Z" fill={NB.cream.base} />
            <path d="M2,-28 L58,-38 L58,28 L2,38Z" fill={NB.cream.light} />
            <rect x={-60} y={22} width={58} height={10} fill={alpha(book.base, 0.9)} transform="skewY(10)" />
            <path d="M-46,-18 L-14,-12 M-46,-4 L-14,2 M14,-12 L46,-18 M14,2 L40,-3" stroke={alpha(NB.periwinkle.deep, 0.5)} strokeWidth={4} strokeLinecap="round" />
          </g>
        )}
        {umbrella && (
          <g>
            <rect x={nH[0] - 5} y={-740} width={10} height={nH[1] + 760} rx={5} fill={NB.plum.deep} />
            <path d={`M${nH[0] - 4},${nH[1] + 18} q0,26 -22,22`} stroke={NB.plum.deep} strokeWidth={10} strokeLinecap="round" fill="none" />
            <path d={`M${nH[0] - 190},-640 Q${nH[0] - 180},-790 ${nH[0]},-800 Q${nH[0] + 180},-790 ${nH[0] + 190},-640 Q${nH[0] + 158},-662 ${nH[0] + 126},-640 Q${nH[0] + 95},-662 ${nH[0] + 63},-640 Q${nH[0] + 32},-662 ${nH[0]},-640 Q${nH[0] - 32},-662 ${nH[0] - 63},-640 Q${nH[0] - 95},-662 ${nH[0] - 126},-640 Q${nH[0] - 158},-662 ${nH[0] - 190},-640Z`} fill={umbrella.base} />
            <path d={`M${nH[0] - 190},-640 Q${nH[0] - 180},-790 ${nH[0]},-800 Q${nH[0] - 90},-760 ${nH[0] - 63},-640 Q${nH[0] - 95},-662 ${nH[0] - 126},-640 Q${nH[0] - 158},-662 ${nH[0] - 190},-640Z`} fill={shadeOf(umbrella, 0.2)} />
            <path d={`M${nH[0] + 40},-780 Q${nH[0] + 130},-760 ${nH[0] + 160},-690`} stroke={alpha(umbrella.light, 0.6)} strokeWidth={10} strokeLinecap="round" fill="none" />
            <circle cx={nH[0]} cy={-806} r={9} fill={NB.plum.deep} />
          </g>
        )}
        {armShape(shN, nE, nH, false)}
        {hand(nH, nE, false, arm.openNear)}
      </g>
    </svg>
  );
};
