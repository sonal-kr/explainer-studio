/**
 * S05 — The phone delay & the missing time (2:58–3:45). Plan: ../plans/S05.md. House style v3 + STYLE-HANDOFF.
 * Shots: A1 bedroom, "Whoa!" with her phone (continues S04-J) → (cut) A2 the phone screen: her eyes move →
 * (iris) B her face vs the phone's copy, a tiny delay → (whip) C timeline: eyes / feed / screen → (iris) D the
 * snapshot strip, the phone shows the deleted part → (cut) E "bigger problem" → (whip) F1 her street dims 3× a second →
 * (cut) F2 a broken light bulb → (iris) G her day full of tiny holes → (cut) H the holes swirl into a "?" →
 * (whip) I/J hallway: she glances at the wall clock (camera saccade) → (cut) K1 face close-up glance →
 * (iris) K2 clock close-up: the first tick hangs too long.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, FONT, mix, NB, SPRINGS, shadeOf } from "../../../kit/theme";
import { cascade, microLife, popIn, rnd } from "../../../kit/motion";
import { IrisWipe, WhipSlide } from "../../../kit/transitions";
import { LightBlob } from "../../../kit/atmosphere";
import { BigNumber, Label } from "../../../kit/shapes/ui";
import { isSpeaking, useCue, useScene } from "../../../kit/sync";
import { SceneComponent } from "../../../kit/video";
import { Bedroom, BigWord, Cut, eyeAt, GIRL, GROUND, HALL_CLOCK, Hallway, Mirror, Person, Push, StreetSet, Tag, tickAngle, Ticks, useDart, WallClock } from "../parts";

/* transition frames (scene frames) */
const T = { A12: 100, AB: 222, BC: 440, CD: 870, DE: 1115, EF: 1295, F12: 1505, FG: 1640, GH: 1855, HI: 2030, IK: 2445, K12: 2515 } as const;
const PRE = 30;
const END = 2870;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };

type Cues = Record<string, number>;
type P = [number, number];

/** Screen position of a <Person kid> near eye (same maths as eyeAt, any position / size / facing). */
const eyeOf = (x: number, y: number, size: number, f: number, flip = false, tiltDeg = 5): P => {
  const u = size / 600;
  const tilt = ((Math.sin(f / 60) * 1.4 + tiltDeg) * Math.PI) / 180;
  const [px, py] = [8 + 21 + 7.5 * 0.35, -4 + 0.5];
  const rx = px * Math.cos(tilt) - py * Math.sin(tilt);
  const ry = px * Math.sin(tilt) + py * Math.cos(tilt);
  return [x + (flip ? -1 : 1) * u * rx, y + u * (-546 + Math.sin(f / 38) + ry)];
};

/* ─────────────── the phone + what its front camera shows ─────────────── */
/** Her phone (violet), centred at (x, y), w × h, tilted `rot`°. Children = screen content (local coords). */
const Phone: React.FC<{ x: number; y: number; w: number; h: number; rot?: number; children?: React.ReactNode }> = ({ x, y, w, h, rot = 0, children }) => {
  const b = Math.max(14, w * 0.04);
  const sw = w - b * 2;
  const sh = h - b * 2;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg)` }}>
      <div style={{ position: "absolute", left: w * 0.05, top: h * 0.025, width: w, height: h, borderRadius: w * 0.13, background: alpha(NB.plum.deep, 0.22) }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: w * 0.13, background: `linear-gradient(90deg, ${shadeOf(NB.violet, 0.3)} 0%, ${NB.violet.deep} 18%, ${NB.violet.deep} 100%)` }} />
      <div style={{ position: "absolute", left: b, top: b, width: sw, height: sh, borderRadius: w * 0.09, overflow: "hidden", background: NB.lilac.base }}>
        {children}
        {/* glass streak */}
        <svg width={sw} height={sh} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M${sw * 0.1},${sh * 0.3} L${sw * 0.42},${sh * 0.06}`} stroke={alpha(NB.cream.light, 0.28)} strokeWidth={sw * 0.06} strokeLinecap="round" />
          <path d={`M${sw * 0.1},${sh * 0.42} L${sw * 0.22},${sh * 0.33}`} stroke={alpha(NB.cream.light, 0.2)} strokeWidth={sw * 0.03} strokeLinecap="round" />
        </svg>
      </div>
      {/* front camera notch */}
      <div style={{ position: "absolute", left: w / 2 - w * 0.14, top: b * 0.6, width: w * 0.28, height: w * 0.07, borderRadius: w, background: NB.violet.deep }} />
      <div style={{ position: "absolute", left: w / 2 + w * 0.05, top: b * 0.6 + w * 0.012, width: w * 0.045, height: w * 0.045, borderRadius: "50%", background: NB.cyan.deep }} />
    </div>
  );
};

/** Her face as the front camera shows it (mirrored selfie). Eye darts follow `targets` (+ `delay` frames). */
const FaceCam: React.FC<{ w: number; h: number; targets: [number, number][]; delay?: number; talking?: boolean; expression?: "happy" | "surprised" | "curious" }> = ({ w, h, targets, delay = 0, talking, expression = "happy" }) => {
  const d = useDart(targets.map(([f, v]) => [f + delay, v] as [number, number]));
  const S = w * 3.6;
  const u = S / 600;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.lilac.light} 0%, ${mix(NB.lilac.base, NB.pink.light, 0.35)} 100%)` }}>
      <svg width={w} height={h} style={{ position: "absolute" }}>
        <rect x={w * 0.62} y={h * 0.04} width={w * 0.5} height={h * 0.42} rx={w * 0.25} fill={NB.cream.base} />
        <rect x={w * 0.66} y={h * 0.07} width={w * 0.42} height={h * 0.38} rx={w * 0.21} fill={NB.mint.base} />
        <circle cx={w * 0.9} cy={h * 0.42} r={w * 0.2} fill={NB.leaf.base} />
      </svg>
      <Person {...GIRL} x={w / 2 + 10 * u} y={h * 0.42 + 0.91 * S} size={S} flip pose="idle" expression={expression} talking={talking} pupil={[d.g, 0]} eyeSquash={d.squash} eyesOpen shadow={false} seed="girlCam" />
    </AbsoluteFill>
  );
};

/* ─────────────── A1 · "Whoa!" (continues S04-J) ─────────────── */
const MX = 1360;
const GX = 1010;
const BedroomPhone: React.FC<{ s: number; e: number; z0: number; z1: number; down?: number; expr: "surprised" | "happy" | "worried"; talk?: boolean }> = ({ s, e, z0, z1, down = 1e9, expr, talk }) => {
  const frame = useCurrentFrame();
  const phone = frame < down;
  const z = interpolate(frame, [s, e], [z0, z1], ease);
  const look: P = phone ? [0.3, 0.4] : [-0.15, 0];
  const pupil: P = phone ? [0.6, 0.5] : [-0.3, 0];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "58% 50%" }}>
        <Bedroom />
        <Mirror mx={MX} cy={560} rx={140} ry={290} floor={960} reflection={<Person {...GIRL} x={MX + 40 + (MX - GX) * 0.12} y={990} size={500} flip pose={phone ? "phone" : "idle"} expression={expr === "surprised" ? "surprised" : expr} talking={talk} look={look} pupil={pupil} seed="girlR" />} />
        <Person {...GIRL} x={GX} y={1000} size={520} pose={phone ? "phone" : "idle"} expression={expr} talking={talk} look={look} pupil={pupil} seed="girl" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const ShotA1: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const scene = useScene();
  return <BedroomPhone s={0} e={T.A12} z0={1.12} z1={1.22} expr={frame < c.whoa + 40 ? "surprised" : "happy"} talk={isSpeaking(scene, frame)} />;
};

/* ─────────────── A2 · the phone screen: she sees her eyes move ─────────────── */
const PH_A = { x: 900, y: 560, w: 470, h: 900 };
const ShotA2: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scene = useScene();
  const punch = interpolate(frame, [T.A12, T.A12 + 14], [1.08, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const m = microLife(frame, 9);
  const targets: [number, number][] = [[c.moving - 8, 0.9], [c.moving + 14, -0.9], [c.moving + 34, 0.9], [c.now + 8, -0.7], [T.AB - 10, 0.3]];
  const arcs = popIn(frame, fps, c.moving - 2);
  const arcOut = spring({ frame: frame - (T.AB - 16), fps, config: SPRINGS.snap });
  return (
    <AbsoluteFill style={{ transform: `scale(${punch})`, overflow: "hidden" }}>
      <Push s={T.A12} e={T.AB + 20} to={1.06}>
        <AbsoluteFill style={{ transform: "scale(2.1)", transformOrigin: "30% 35%" }}>
          <Bedroom />
        </AbsoluteFill>
        <AbsoluteFill style={{ background: alpha(NB.lilac.base, 0.45) }} />
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${m.y}px) rotate(${m.rot * 0.6}deg)`, transformOrigin: `${PH_A.x}px ${PH_A.y}px` }}>
          {/* her sleeve + palm behind the phone */}
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            <path d="M600,1140 Q640,1060 760,990 L880,1060 Q800,1110 760,1140Z" fill={NB.orange.base} />
            <path d="M600,1140 Q640,1060 760,990 L784,1004 Q680,1070 650,1140Z" fill={shadeOf(NB.orange, 0.2)} />
            <ellipse cx={790} cy={975} rx={120} ry={70} fill={shadeOf(NB.skinPeach, 0.12)} transform="rotate(-10 790 975)" />
          </svg>
          <Phone x={PH_A.x} y={PH_A.y} w={PH_A.w} h={PH_A.h} rot={-4}>
            <FaceCam w={PH_A.w - 38} h={PH_A.h - 38} targets={targets} talking={isSpeaking(scene, frame)} expression={frame < c.moving ? "surprised" : "happy"} />
          </Phone>
          {/* thumb over the left edge, fingers over the right edge */}
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            <rect x={640} y={820} width={62} height={130} rx={31} fill={NB.skinPeach.base} transform="rotate(14 671 885)" />
            <rect x={650} y={830} width={22} height={100} rx={11} fill={alpha(NB.skinPeach.light, 0.7)} transform="rotate(14 671 885)" />
            {[0, 1, 2].map((i) => (
              <rect key={i} x={1118 + i * 4} y={820 + i * 56} width={70} height={50} rx={25} fill={i === 2 ? shadeOf(NB.skinPeach, 0.12) : NB.skinPeach.base} />
            ))}
          </svg>
        </div>
        {/* little motion arcs on both sides of the screen: the eyes really move */}
        <svg width={1920} height={1080} style={{ position: "absolute", opacity: arcs.opacity * (1 - arcOut) }}>
          {[-1, 1].map((s) => (
            <g key={s} transform={`translate(${PH_A.x + s * 340} ${PH_A.y - 110}) scale(${arcs.scale * s} ${arcs.scale})`}>
              <path d="M-40,-50 Q30,0 -40,50" stroke={NB.cyan.base} strokeWidth={16} strokeLinecap="round" fill="none" />
              <path d="M-80,-30 Q-30,0 -80,30" stroke={NB.cyan.light} strokeWidth={12} strokeLinecap="round" fill="none" />
            </g>
          ))}
        </svg>
      </Push>
    </AbsoluteFill>
  );
};

/* ─────────────── B · her face vs the phone's copy: a tiny delay ─────────────── */
const DELAY = 26;
const PH_B = { x: 1420, y: 560, w: 420, h: 780 };
const FACE_B = { x: 470, y: 520 + 0.91 * 1900, size: 1900 };
const ShotB: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const s0 = T.AB - PRE;
  const targets: [number, number][] = [[T.AB + 36, 0.9], [T.AB + 92, -0.6], [c.tiny - 30, 0.9], [c.delay + 30, -0.5]];
  const d = useDart(targets);
  const m = microLife(frame, 21);
  const [ex, ey] = eyeOf(FACE_B.x, FACE_B.y, FACE_B.size, frame, false, 0);
  // the phone's screen-eye (approx.): the selfie face is centred near the top half of the screen
  const sx = PH_B.x - 40;
  const sy = PH_B.y - 120 + m.y;
  return (
    <Push s={s0} e={T.BC} to={1.06} ox="50%" oy="45%">
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.lilac.light} 0%, ${NB.lilac.base} 100%)` }} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <defs>
          <clipPath id="s05-bwin">
            <rect x={878} y={78} width={214} height={384} rx={107} />
          </clipPath>
        </defs>
        <rect x={860} y={60} width={250} height={420} rx={125} fill={NB.cream.base} />
        <rect x={878} y={78} width={214} height={384} rx={107} fill={NB.mint.base} />
        <g clipPath="url(#s05-bwin)">
          <circle cx={960} cy={470} r={130} fill={NB.leaf.base} />
          <circle cx={1070} cy={500} r={110} fill={NB.leaf.deep} />
        </g>
        <rect x={981} y={78} width={10} height={384} fill={NB.cream.base} />
        <rect x={878} y={262} width={214} height={10} fill={NB.cream.base} />
        <rect x={0} y={900} width={1920} height={180} fill={NB.orange.light} />
        <rect x={0} y={880} width={1920} height={24} fill={NB.cream.base} />
      </svg>
      <Person {...GIRL} x={FACE_B.x} y={FACE_B.y} size={FACE_B.size} pose="idle" expression="curious" pupil={[d.g, 0.15]} eyeSquash={d.squash} eyesOpen shadow={false} seed="girlB" />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${m.y}px) rotate(${m.rot * 0.5}deg)`, transformOrigin: `${PH_B.x}px ${PH_B.y}px` }}>
        <Phone x={PH_B.x} y={PH_B.y} w={PH_B.w} h={PH_B.h} rot={-5}>
          <FaceCam w={PH_B.w - 34} h={PH_B.h - 34} targets={targets} delay={DELAY} expression="curious" />
        </Phone>
      </div>
      {/* each eye jump: a ring at her eye, the image travels to the phone, a ring on the screen DELAY frames later */}
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <path d={`M${ex + 60},${ey - 30} Q${(ex + sx) / 2},${ey - 260} ${sx - 60},${sy - 40}`} stroke={alpha(NB.cyan.base, 0.5)} strokeWidth={8} strokeDasharray="4 22" strokeLinecap="round" fill="none" />
        {targets.map(([at], i) => {
          const k1 = interpolate(frame, [at, at + 18], [0, 1], clamp);
          const t = interpolate(frame, [at, at + DELAY], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
          const k2 = interpolate(frame, [at + DELAY, at + DELAY + 18], [0, 1], clamp);
          const qx = (1 - t) * (1 - t) * (ex + 60) + 2 * (1 - t) * t * ((ex + sx) / 2) + t * t * (sx - 60);
          const qy = (1 - t) * (1 - t) * (ey - 30) + 2 * (1 - t) * t * (ey - 260) + t * t * (sy - 40);
          return (
            <g key={i}>
              {k1 > 0 && k1 < 1 && <circle cx={ex} cy={ey} r={50 + 90 * k1} stroke={NB.cyan.base} strokeWidth={18 * (1 - k1)} fill="none" opacity={1 - k1} />}
              {t > 0 && t < 1 && <circle cx={qx} cy={qy} r={20} fill={NB.cyan.base} />}
              {t > 0 && t < 1 && <circle cx={qx - 5} cy={qy - 5} r={7} fill={NB.cyan.light} />}
              {k2 > 0 && k2 < 1 && <circle cx={sx} cy={sy} r={40 + 80 * k2} stroke={NB.cyan.base} strokeWidth={16 * (1 - k2)} fill="none" opacity={1 - k2} />}
            </g>
          );
        })}
      </svg>
      <Tag text="Tiny delay" hue="mango" at={c.tiny} x={1000} y={140} seed={81} size={64} />
    </Push>
  );
};
/** Iris out of the A2 phone screen. */
const IrisFromPhone: React.FC<{ a: React.ReactNode; b: React.ReactNode }> = ({ a, b }) => <IrisWipe at={T.AB} color={NB.cyan.light} x={PH_A.x} y={PH_A.y - 80} a={a} b={b} />;

/* ─────────────── C · the timeline: eyes / feed / screen ─────────────── */
const L0 = 420;
const L1 = 1760;
const ROW = { eyes: 330, feed: 545, screen: 760 };
const LH = 120;
const XJ = 760;
const JW = 70;
const DX = 270;
const gazePath = (y: number, x0: number) => {
  const ya = y - 34;
  const yb = y + 34;
  return `M${L0 + 20},${ya} L${x0},${ya} C${x0 + JW * 0.5},${ya} ${x0 + JW * 0.5},${yb} ${x0 + JW},${yb} L${L1 - 20},${yb}`;
};
const RowPill: React.FC<{ text: string; hue: "rose" | "aqua" | "mango"; y: number; at: number }> = ({ text, hue, y, at }) => (
  <div style={{ position: "absolute", left: 250, top: y, transform: "translate(-50%, -50%)" }}>
    <Label text={text} hue={hue} in={at} size={48} />
  </div>
);
const ShotC: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s0 = T.BC - PRE;
  const stopX = XJ + DX + JW + 50;
  const px = interpolate(frame, [T.BC + 20, c.movingEyes + 4, c.screen, c.screen + 50], [L0 + 20, XJ + JW * 0.5, XJ + DX + JW * 0.5, stopX], ease);
  const lanes = (i: number) => popIn(frame, fps, cascade(i, s0 + 4, 4));
  const head = popIn(frame, fps, T.BC + 14);
  const landed = popIn(frame, fps, c.landed - 6);
  const backOn = popIn(frame, fps, c.backOn - 6);
  const column = popIn(frame, fps, c.backOn + 36);
  const brk = popIn(frame, fps, c.screen - 6);
  const z = interpolate(frame, [s0, T.CD], [1, 1.06], ease);
  const clipW = Math.max(0, px - L0);
  const eyeY = interpolate(px, [XJ, XJ + JW], [ROW.eyes - 34, ROW.eyes + 34], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const gap = [XJ - 16, XJ + JW + 10];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${NB.mint.light} 0%, ${NB.mint.base} 75%, ${mix(NB.mint.deep, NB.teal.base, 0.25)} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "55% 52%" }}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <defs>
            <clipPath id="s05-play">
              <rect x={L0} y={0} width={clipW} height={1080} />
            </clipPath>
          </defs>
          {/* lanes */}
          {(["eyes", "feed", "screen"] as const).map((k, i) => {
            const p = lanes(i);
            const y = ROW[k];
            return (
              <g key={k} opacity={p.opacity} transform={`translate(${(L0 + L1) / 2} ${y}) scale(${p.scale}) translate(${-(L0 + L1) / 2} ${-y})`}>
                <rect x={L0} y={y - LH / 2 + 10} width={L1 - L0} height={LH} rx={36} fill={alpha(NB.teal.deep, 0.18)} />
                <rect x={L0} y={y - LH / 2} width={L1 - L0} height={LH} rx={36} fill={k === "eyes" ? NB.cream.light : NB.violet.deep} />
                <rect x={L0} y={y - LH / 2} width={L1 - L0} height={14} rx={7} fill={k === "eyes" ? NB.cream.base : NB.violet.base} />
              </g>
            );
          })}
          <g clipPath="url(#s05-play)">
            {/* eyes: gaze line with the jump */}
            <path d={gazePath(ROW.eyes, XJ)} stroke={NB.pink.deep} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d={`M${XJ},${ROW.eyes - 34} C${XJ + JW * 0.5},${ROW.eyes - 34} ${XJ + JW * 0.5},${ROW.eyes + 34} ${XJ + JW},${ROW.eyes + 34}`} stroke={NB.magenta.base} strokeWidth={18} strokeLinecap="round" fill="none" />
            {/* feed: on, except a gap around the jump */}
            <rect x={L0 + 20} y={ROW.feed - 26} width={gap[0] - L0 - 20} height={52} rx={26} fill={NB.cyan.base} />
            <rect x={gap[1]} y={ROW.feed - 26} width={L1 - 20 - gap[1]} height={52} rx={26} fill={NB.cyan.base} />
            <rect x={L0 + 30} y={ROW.feed - 20} width={gap[0] - L0 - 40} height={12} rx={6} fill={alpha(NB.cyan.light, 0.8)} />
            <rect x={gap[1] + 10} y={ROW.feed - 20} width={L1 - 40 - gap[1]} height={12} rx={6} fill={alpha(NB.cyan.light, 0.8)} />
            <rect x={gap[0] + 6} y={ROW.feed - 26} width={gap[1] - gap[0] - 12} height={52} rx={14} fill={NB.night} />
            {/* screen: the same jump, later */}
            <path d={gazePath(ROW.screen, XJ + DX)} stroke={NB.cyan.base} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d={`M${XJ + DX},${ROW.screen - 34} C${XJ + DX + JW * 0.5},${ROW.screen - 34} ${XJ + DX + JW * 0.5},${ROW.screen + 34} ${XJ + DX + JW},${ROW.screen + 34}`} stroke={NB.yellow.base} strokeWidth={18} strokeLinecap="round" fill="none" />
          </g>
          {/* delay bracket between the two jumps */}
          <g opacity={brk.opacity} transform={`translate(${XJ + JW / 2 + DX / 2} ${ROW.screen + LH / 2 + 30}) scale(${brk.scale})`}>
            <path d={`M${-DX / 2},-14 L${-DX / 2},0 L${DX / 2},0 L${DX / 2},-14`} stroke={NB.violet.deep} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <text x={0} y={44} textAnchor="middle" fontFamily={FONT.display} fontWeight={700} fontSize={38} fill={NB.violet.deep}>
              delay
            </text>
          </g>
          {/* dashed guides from each jump */}
          <path d={`M${XJ + JW / 2},${ROW.eyes + LH / 2} L${XJ + JW / 2},${ROW.screen + LH / 2}`} stroke={alpha(NB.cream.light, 0.75 * brk.opacity)} strokeWidth={6} strokeDasharray="10 14" />
          {/* the bright column: eyes landed + feed on + screen shows the move */}
          <rect x={XJ + DX - 20} y={ROW.eyes - LH / 2 - 16} width={JW + 40} height={ROW.screen - ROW.eyes + LH + 32} rx={40} fill={alpha(NB.yellow.light, 0.35)} stroke={NB.yellow.base} strokeWidth={8} opacity={column.opacity} transform={`translate(${XJ + DX + JW / 2} ${ROW.feed}) scale(${column.scale}) translate(${-(XJ + DX + JW / 2)} ${-ROW.feed})`} />
          {/* landed / back-on rings at the playhead */}
          {landed.opacity > 0 && <circle cx={px} cy={ROW.eyes + 34} r={34 * landed.scale} stroke={NB.magenta.base} strokeWidth={8} fill="none" />}
          {backOn.opacity > 0 && <circle cx={px} cy={ROW.feed} r={40 * backOn.scale} stroke={NB.cyan.light} strokeWidth={8} fill="none" />}
          {/* playhead */}
          <g opacity={head.opacity}>
            <rect x={px - 4} y={ROW.eyes - LH / 2 - 40} width={8} height={ROW.screen - ROW.eyes + LH + 70} rx={4} fill={NB.cream.light} />
            <circle cx={px} cy={ROW.eyes - LH / 2 - 44} r={20 * head.scale} fill={NB.yellow.base} />
            {/* her eye riding the gaze line */}
            <g transform={`translate(${px} ${eyeY}) scale(${head.scale})`}>
              <path d="M-36,0 Q0,-30 36,0 Q0,30 -36,0Z" fill={NB.cream.light} />
              <circle r={15} fill={NB.cyan.base} />
              <circle r={8} fill={NB.plum.deep} />
              <circle cx={-4} cy={-5} r={3} fill={NB.cream.light} />
            </g>
          </g>
        </svg>
        <RowPill text="Eyes" hue="rose" y={ROW.eyes} at={s0 + 8} />
        <RowPill text="Feed" hue="aqua" y={ROW.feed} at={s0 + 12} />
        <RowPill text="Screen" hue="mango" y={ROW.screen} at={s0 + 16} />
      </AbsoluteFill>
      <Tag text="Already landed" hue="rose" at={c.landed} x={1430} y={150} seed={82} size={56} />
      <Tag text="Feed back on" hue="aqua" at={c.backOn} x={1500} y={545} seed={83} size={56} />
    </AbsoluteFill>
  );
};

/* ─────────────── D · the snapshot strip: the phone shows the deleted part ─────────────── */
const CARD_W = 380;
const GAP_W = 110;
const STRIP_Y = 380;
const STRIP_H = 360;
const cardX = (i: number) => 960 + (i - 1.5) * (CARD_W + GAP_W);
const VIEWS = [380, 760, 1250, 1560];
const MiniViewRect: React.FC<{ w: number; h: number; s: number; fx: number; fy: number }> = ({ w, h, s, fx, fy }) => (
  <div style={{ position: "absolute", left: 12, top: 12, width: w, height: h, borderRadius: 12, overflow: "hidden", background: NB.mint.base }}>
    <div style={{ position: "absolute", left: w / 2 - fx * s, top: h / 2 - fy * s, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: "0 0" }}>
      <StreetSet />
    </div>
  </div>
);
const ShotD: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s0 = T.CD - PRE;
  const drift = interpolate(frame, [s0, T.DE], [24, -24]);
  const rise = spring({ frame: frame - (c.watching - 24), fps, config: SPRINGS.slide });
  const phY = 1500 - (1500 - 800) * rise;
  const gx = 960 + drift;
  const glow = interpolate(frame, [c.watching - 4, c.watching + 14], [0, 1], clamp);
  const push = interpolate(frame, [s0, T.DE], [1, 1.07], ease);
  const fast: [number, number][] = new Array(9).fill(0).map((_, i) => [c.watching + 4 + i * 18, i % 2 ? -0.9 : 0.9] as [number, number]);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${NB.lilac.light} 0%, ${NB.lilac.base} 70%, ${mix(NB.lilac.deep, NB.violet.base, 0.3)} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: `${gx}px ${STRIP_Y}px` }}>
        <AbsoluteFill style={{ transform: `translateX(${drift}px)` }}>
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            <rect x={-200} y={STRIP_Y - STRIP_H / 2 + 14} width={2320} height={STRIP_H} fill={alpha(NB.plum.deep, 0.2)} />
            <rect x={-200} y={STRIP_Y - STRIP_H / 2} width={2320} height={STRIP_H} fill={NB.violet.base} />
            <rect x={-200} y={STRIP_Y + STRIP_H / 2 - 40} width={2320} height={40} fill={shadeOf(NB.violet, 0.2)} />
            {new Array(26).fill(0).map((_, i) => (
              <g key={i}>
                <rect x={-180 + i * 90} y={STRIP_Y - STRIP_H / 2 + 12} width={44} height={24} rx={8} fill={NB.lilac.light} />
                <rect x={-180 + i * 90} y={STRIP_Y + STRIP_H / 2 - 36} width={44} height={24} rx={8} fill={NB.lilac.base} />
              </g>
            ))}
            {[0, 1, 2].map((i) => {
              const x = (cardX(i) + cardX(i + 1)) / 2;
              return (
                <g key={i}>
                  <rect x={x - GAP_W / 2 + 14} y={STRIP_Y - 116} width={GAP_W - 28} height={232} rx={14} fill={NB.night} />
                  <rect x={x - GAP_W / 2 + 24} y={STRIP_Y - 106} width={GAP_W - 48} height={212} rx={10} fill="none" stroke={i === 1 ? alpha(NB.yellow.base, 0.45 + 0.55 * glow) : alpha(NB.lilac.base, 0.45)} strokeWidth={i === 1 ? 4 + 6 * glow : 4} strokeDasharray={i === 1 && glow > 0.5 ? "0" : "12 10"} />
                </g>
              );
            })}
          </svg>
          {[0, 1, 2, 3].map((i) => {
            const p = popIn(frame, fps, cascade(i, s0 + 4, 4));
            return (
              <div key={i} style={{ position: "absolute", left: cardX(i) - CARD_W / 2, top: STRIP_Y - 125, width: CARD_W, height: 250, borderRadius: 18, background: NB.cream.light, transform: `scale(${p.scale})`, opacity: p.opacity }}>
                <MiniViewRect w={CARD_W - 24} h={226} s={0.24} fx={VIEWS[i]} fy={560} />
              </div>
            );
          })}
          {/* a beam from the gap up to the phone */}
          <svg width={1920} height={1080} style={{ position: "absolute", opacity: glow * 0.8 }}>
            <path d={`M${960 - 40},${STRIP_Y + 110} L${960 + 40},${STRIP_Y + 110} L${960 + 120},${phY - 230} L${960 - 120},${phY - 230}Z`} fill={alpha(NB.yellow.light, 0.45)} />
          </svg>
        </AbsoluteFill>
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${drift * 0.6}px, ${microLife(frame, 41).y}px)` }}>
        <Phone x={960} y={phY} w={260} h={470} rot={microLife(frame, 41).rot}>
          <FaceCam w={260 - 28} h={470 - 28} targets={fast} expression="happy" />
        </Phone>
      </div>
      <Tag text="Always deleted" hue="mango" at={c.always} x={960} y={100} seed={84} size={64} />
    </AbsoluteFill>
  );
};

/* ─────────────── E · "a much bigger problem" ─────────────── */
const ShotE: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const punch = spring({ frame: frame - (c.problem - 8), fps, config: SPRINGS.slide });
  const m = microLife(frame, 33);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${1 + 0.06 * punch})`, transformOrigin: "52% 40%" }}>
        <BedroomPhone s={T.DE} e={T.EF} z0={1.18} z1={1.26} down={c.but + 10} expr={frame < c.but + 10 ? "happy" : "worried"} />
      </AbsoluteFill>
      {frame >= c.problem - 6 && (
        <div style={{ position: "absolute", left: 1260, top: 300 + m.y, transform: `translate(-50%, -50%) rotate(${m.rot * 3 + 8}deg)` }}>
          <BigWord text="!" at={c.problem - 4} size={300} color={NB.magenta.base} shadow={NB.plum.base} />
        </div>
      )}
      <Tag text="Bigger problem" hue="coral" at={c.bigger} x={520} y={190} seed={85} size={68} />
    </AbsoluteFill>
  );
};

/* ─────────────── F1 · her view dims three times a second ─────────────── */
const dimAt = (f: number, start: number, end: number) => {
  if (f < start || f > end) return 0;
  const k = (f - start) % 21; // < 3 dims per second (photosensitivity-safe), each partial
  return interpolate(k, [0, 3, 7, 11], [0, 1, 1, 0], clamp);
};
const ShotF1: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const s0 = T.EF - PRE;
  const dim = dimAt(frame, c.dark - 4, T.F12 + 6);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Push s={s0} e={T.F12} to={1.08} ox="40%" oy="60%">
        <StreetSet />
      </Push>
      <AbsoluteFill style={{ background: NB.night, opacity: dim * 0.45 }} />
      {/* small eye badge that closes with every dim */}
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <g transform={`translate(150 140)`}>
          <circle r={70} fill={NB.violet.base} />
          <g transform={`scale(1 ${1 - 0.9 * dim})`}>
            <path d="M-44,0 Q0,-36 44,0 Q0,36 -44,0Z" fill={NB.cream.light} />
            <circle r={17} fill={NB.cyan.base} />
            <circle r={9} fill={NB.plum.deep} />
          </g>
        </g>
      </svg>
      <div style={{ position: "absolute", left: 1480, top: 400, transform: "translate(-50%, -50%)" }}>{frame >= c.three - 6 && <BigNumber from={3} to={3} start={c.three - 4} end={c.three + 10} hue="mango" size={230} />}</div>
      <Tag text="times a second" hue="mango" at={c.timesA} x={1480} y={580} seed={86} size={60} />
      <Tag text="Goes dark" hue="orchid" at={c.dark} x={480} y={150} seed={87} size={60} />
    </AbsoluteFill>
  );
};

/* ─────────────── F2 · a broken light bulb ─────────────── */
const BULB = { x: 960, top: -40, len: 470, r: 120 };
const bulbSwing = (f: number) => Math.sin(f / 34) * 5;
const bulbPos = (f: number): P => {
  const a = (bulbSwing(f) * Math.PI) / 180;
  const L = BULB.len + 150;
  return [BULB.x - Math.sin(a) * L, BULB.top + Math.cos(a) * L];
};
const bulbOn = (f: number) => {
  const seg = Math.floor(f / 9);
  return rnd(`bulb${seg}`) > 0.42;
};
const ShotF2: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const on = frame < T.F12 + 8 ? true : bulbOn(frame);
  const sw = bulbSwing(frame);
  const jit = on ? 0 : (rnd(`fj${Math.floor(frame / 3)}`) - 0.5) * 8;
  const z = interpolate(frame, [T.F12, T.FG + 20], [1, 1.07], ease);
  const glass = on ? NB.yellow.light : mix(NB.lilac.light, NB.cream.deep, 0.4);
  const glassDeep = on ? NB.yellow.base : NB.lilac.base;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, ${on ? mix(NB.violet.light, NB.pink.base, 0.3) : NB.violet.base} 0%, ${NB.violet.base} 55%, ${NB.violet.deep} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 50%" }}>
        <LightBlob x={bulbPos(frame)[0]} y={bulbPos(frame)[1]} r={on ? 520 : 300} color={NB.yellow.light} opacity={on ? 0.75 : 0.3} />
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <g transform={`rotate(${sw} ${BULB.x} ${BULB.top})`}>
            <rect x={BULB.x - 6} y={BULB.top} width={12} height={BULB.len} fill={NB.plum.base} />
            {/* socket */}
            <rect x={BULB.x - 46} y={BULB.top + BULB.len - 10} width={92} height={90} rx={16} fill={NB.plum.base} />
            <rect x={BULB.x - 46} y={BULB.top + BULB.len - 10} width={30} height={90} rx={15} fill={NB.plum.deep} />
            {[0, 1, 2].map((i) => (
              <rect key={i} x={BULB.x - 40} y={BULB.top + BULB.len + 82 + i * 16} width={80} height={12} rx={6} fill={i % 2 ? NB.lilac.deep : NB.lilac.base} />
            ))}
            {/* glass: neck + ball */}
            <path d={`M${BULB.x - 42},${BULB.top + BULB.len + 128} L${BULB.x + 42},${BULB.top + BULB.len + 128} L${BULB.x + 70},${BULB.top + BULB.len + 190} L${BULB.x - 70},${BULB.top + BULB.len + 190}Z`} fill={glass} />
            <circle cx={BULB.x} cy={BULB.top + BULB.len + 260} r={BULB.r} fill={glass} />
            <path d={`M${BULB.x + BULB.r * 0.95},${BULB.top + BULB.len + 290} A${BULB.r},${BULB.r} 0 0 1 ${BULB.x - BULB.r * 0.5},${BULB.top + BULB.len + 360} A${BULB.r * 1.1},${BULB.r * 1.1} 0 0 0 ${BULB.x + BULB.r * 0.95},${BULB.top + BULB.len + 290}Z`} fill={glassDeep} />
            {/* filament */}
            <path d={`M${BULB.x - 26},${BULB.top + BULB.len + 150} L${BULB.x - 26},${BULB.top + BULB.len + 240} M${BULB.x + 26},${BULB.top + BULB.len + 150} L${BULB.x + 26},${BULB.top + BULB.len + 240}`} stroke={NB.plum.base} strokeWidth={6} strokeLinecap="round" />
            <path d={`M${BULB.x - 26},${BULB.top + BULB.len + 240 + jit} l13,-16 l13,16 l13,-16 l13,16`} stroke={on ? NB.orange.deep : NB.plum.light} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d={`M${BULB.x - BULB.r * 0.6},${BULB.top + BULB.len + 220} Q${BULB.x - BULB.r * 0.55},${BULB.top + BULB.len + 170} ${BULB.x - BULB.r * 0.2},${BULB.top + BULB.len + 160}`} stroke={alpha(NB.cream.light, 0.9)} strokeWidth={16} strokeLinecap="round" fill="none" />
          </g>
          {/* sparks when it flickers back on */}
          {!on || !bulbOn(frame - 1)
            ? null
            : [0, 1, 2, 3, 4].map((i) => {
                const [bx, by] = bulbPos(frame);
                const a = (i / 5) * Math.PI * 2 + frame;
                return <circle key={i} cx={bx + Math.cos(a) * 170} cy={by + Math.sin(a) * 170} r={8} fill={NB.yellow.light} />;
              })}
        </svg>
      </AbsoluteFill>
      <Tag text="Broken light bulb" hue="mango" at={c.broken} x={1460} y={260} seed={88} size={60} />
    </AbsoluteFill>
  );
};
const IrisFromBulb: React.FC<{ a: React.ReactNode; b: React.ReactNode }> = ({ a, b }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [T.F12, T.FG + 20], [1, 1.07], ease);
  const [x, y] = bulbPos(frame);
  return <IrisWipe at={T.FG} color={NB.yellow.light} x={960 + (x - 960) * z} y={540 + (y - 540) * z} a={a} b={b} />;
};

/* ─────────────── G / H · her day full of tiny holes → where does the time go? ─────────────── */
const NH = 32;
const HOLES = new Array(NH).fill(0).map((_, i) => {
  const col = i % 8;
  const row = Math.floor(i / 8);
  return {
    x: 120 + col * 240 + (rnd(`hx${i}`) - 0.5) * 150,
    y: 110 + row * 250 + (rnd(`hy${i}`) - 0.5) * 140,
    r: 12 + rnd(`hr${i}`) * 22,
    order: rnd(`ho${i}`),
  };
});
const ORDER = HOLES.map((h, i) => ({ i, o: h.order })).sort((a, b) => a.o - b.o).map((e) => e.i);
/** Points of a "?" (screen coords) for hole k of n. */
const QX = 1330;
const QY = 270;
const qPoint = (k: number, n: number): P => {
  const nc = n - 3;
  if (k >= nc) return [QX, QY + 300];
  const t = k / (nc - 1);
  if (t < 0.68) {
    const a = interpolate(t, [0, 0.68], [-Math.PI * 1.05, Math.PI * 0.45]);
    return [QX + Math.cos(a) * 110, QY - 20 + Math.sin(a) * 110];
  }
  const s = interpolate(t, [0.68, 1], [0, 1]);
  return [QX + Math.cos(Math.PI * 0.45) * 110 * (1 - s), QY - 20 + Math.sin(Math.PI * 0.45) * 110 + s * 120];
};
const Hole: React.FC<{ x: number; y: number; r: number; s: number }> = ({ x, y, r, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={r + 6} fill={NB.violet.base} />
    <circle r={r} fill={NB.night} />
    <path d={`M${-r * 0.8},${-r * 0.3} A${r},${r} 0 0 1 ${r * 0.8},${-r * 0.3} A${r * 1.2},${r * 1.2} 0 0 0 ${-r * 0.8},${-r * 0.3}Z`} fill={NB.violet.deep} />
  </g>
);
const DayHoles: React.FC<{ c: Cues; punch: boolean }> = ({ c, punch }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const walkEnd = T.GH + 24;
  const gx = interpolate(frame, [T.FG - PRE, walkEnd], [330, 900], clamp);
  const walking = frame < walkEnd - 6;
  const lookUp = frame >= c.so + 10;
  const shrug = frame >= c.timeGo + 22;
  const d = useDart([[walkEnd + 10, 0.7], [c.so + 10, 0.9], [c.missing + 20, 0.4]]);
  const z = punch ? interpolate(frame, [T.GH, T.HI], [1.4, 1.48], ease) : interpolate(frame, [T.FG - PRE, T.GH], [1, 1.06], ease);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: punch ? "47% 62%" : "45% 55%" }}>
        <StreetSet>
          <Person {...GIRL} backpack={NB.magenta} x={gx} y={GROUND + 132} size={480} pose={walking ? "walk" : shrug ? "shrug" : "idle"} stride={Math.sin(frame / 9)} lean={walking ? 4 : 0} expression={shrug ? "worried" : lookUp ? "curious" : "happy"} look={lookUp ? [0.4, -0.7] : [d.g * 0.3, 0]} pupil={lookUp ? [0.7, -0.8] : [d.g, 0]} eyeSquash={d.squash} hairSwing={walking ? Math.sin((frame - 3) / 9) * 6 : 0} seed="girl" />
        </StreetSet>
      </AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {ORDER.map((hi, k) => {
          const h = HOLES[hi];
          const p = popIn(frame, fps, cascade(k, c.full - 24, 3));
          if (p.opacity <= 0) return null;
          const fly = spring({ frame: frame - cascade(k, c.so - 4, 2), fps, config: SPRINGS.slide });
          const [qx, qy] = qPoint(k, NH);
          const m = microLife(frame, k * 13);
          const x = h.x + (qx - h.x) * fly + m.rot * 2 * fly;
          const y = h.y + (qy - h.y) * fly + m.y * fly;
          const r = h.r + ((k >= NH - 3 ? 34 : 20) - h.r) * fly;
          return (
            <g key={hi} opacity={p.opacity}>
              <Hole x={x} y={y} r={r} s={p.scale} />
            </g>
          );
        })}
      </svg>
      {!punch && <Tag text="Tiny black holes" hue="orchid" at={c.tinyHoles} x={960} y={150} seed={89} size={68} />}
      {punch && <Tag text="Missing time" hue="mango" at={c.missing} x={520} y={190} seed={90} size={68} />}
    </AbsoluteFill>
  );
};

/* ─────────────── I / J · the hallway: she glances at the clock ─────────────── */
/** The hallway seen by a camera centred on world (cx, cy) at zoom z; the clock's second hand at `sec`. */
const HallView: React.FC<{ cx: number; cy: number; z: number; sec: number; glow?: number; wobble?: number; ripple?: number[]; children?: React.ReactNode }> = ({ cx, cy, z, sec, glow = 0, wobble = 0, ripple = [], children }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: NB.mint.base }}>
      <AbsoluteFill style={{ transform: `translate(${960 - cx * z}px, ${540 - cy * z}px) scale(${z})`, transformOrigin: "0 0" }}>
        <Hallway />
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          {ripple.map((t, i) => {
            const k = interpolate(frame, [t, t + 22], [0, 1], clamp);
            if (k <= 0 || k >= 1) return null;
            return <circle key={i} cx={HALL_CLOCK.x} cy={HALL_CLOCK.y} r={HALL_CLOCK.r * 1.17 + 40 * k} stroke={NB.orange.base} strokeWidth={8 * (1 - k)} fill="none" opacity={1 - k} />;
          })}
        </svg>
        <WallClock cx={HALL_CLOCK.x} cy={HALL_CLOCK.y} r={HALL_CLOCK.r} sec={sec} glow={glow} wobble={wobble} />
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const HALL_TICKS = new Array(8).fill(0).map((_, k) => 2055 + 60 * k);
const SEC0 = 300; // second hand starts at "50 s": clear of the hour and minute hands
const ShotIJ: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s0 = T.HI - PRE;
  // she walks in from off-screen only after the whip has landed (never mid-transition)
  const walkEnd = T.HI + 170;
  const gx = interpolate(frame, [T.HI + 12, walkEnd], [-140, 820], { ...clamp, easing: Easing.out(Easing.quad) });
  const walking = frame < walkEnd - 8;
  const glance = frame >= c.glance - 4;
  const d = useDart([[walkEnd + 20, -0.6], [c.without - 4, 0.3]]);
  // the camera saccade: overview → the clock, on snap; the feed dims while the view jumps
  const g0 = c.quickly - 2;
  const jump = spring({ frame: frame - g0, fps, config: SPRINGS.snap });
  const prev = spring({ frame: frame - 1 - g0, fps, config: SPRINGS.snap });
  const speed = Math.min(1, Math.abs(jump - prev) * 6);
  const push = interpolate(frame, [s0, g0], [1, 1.05], ease);
  const zClock = 2.3 + interpolate(frame, [g0 + 14, T.IK], [0, 0.08], ease);
  const z = push + (zClock - push) * jump;
  const cx = 960 + (HALL_CLOCK.x - 960) * jump;
  const cy = 540 + (HALL_CLOCK.y + 20 - 540) * jump;
  const sec = SEC0 + tickAngle(HALL_TICKS, frame, fps);
  return (
    <AbsoluteFill>
      <Ticks ticks={HALL_TICKS} />
      <HallView cx={cx} cy={cy} z={z} sec={sec} ripple={frame > g0 ? HALL_TICKS : []}>
        <Person {...GIRL} x={gx} y={HALL_CLOCK.y + 690} size={540} pose={walking ? "walk" : "idle"} stride={Math.sin(frame / 9)} lean={walking ? 4 : 0} expression={glance ? "curious" : "happy"} look={glance ? [0.6, -0.8] : [d.g * 0.4, 0]} pupil={glance ? [0.9, -0.9] : [d.g, 0]} eyeSquash={d.squash} hairSwing={walking ? Math.sin((frame - 3) / 9) * 6 : glance ? 4 * Math.exp(-(frame - c.glance) / 12) : 0} seed="girl" />
      </HallView>
      <AbsoluteFill style={{ background: NB.night, opacity: speed * 0.8 }} />
      <Tag text="An experiment" hue="aqua" at={c.experiment} out={g0 - 10} x={640} y={170} seed={91} size={64} />
      <Tag text="Ticking second hand" hue="mango" at={c.ticking} x={960} y={950} seed={92} size={60} />
    </AbsoluteFill>
  );
};

/* ─────────────── K1 · face close-up: "Ever notice…" (she glances again) ─────────────── */
const ShotK1: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const d = useDart([[T.IK - 40, -0.9], [c.ever + 12, 0.9]]);
  const up = interpolate(frame, [c.ever + 10, c.ever + 20], [0, -0.7], clamp);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.mint.light}, ${NB.mint.base})`, overflow: "hidden" }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {new Array(17).fill(0).map((_, i) => (
          <rect key={i} x={i * 120 - 20} y={0} width={44} height={1080} fill={alpha(NB.mint.deep, 0.16)} />
        ))}
      </svg>
      <Push s={T.IK} e={T.K12 + 20} to={1.05} ox="47%" oy="48%">
        <Person {...GIRL} x={900} y={2700} size={2400} pose="idle" expression="curious" pupil={[d.g, up]} eyeSquash={d.squash} eyesOpen shadow={false} seed="girlCU" />
      </Push>
    </AbsoluteFill>
  );
};
const IrisFromPupil: React.FC<{ a: React.ReactNode; b: React.ReactNode }> = ({ a, b }) => {
  const frame = useCurrentFrame();
  const e = eyeAt(frame);
  const z = interpolate(frame, [T.IK, T.K12 + 20], [1, 1.05], ease);
  const x = 0.47 * 1920 + (e.x + 14 - 0.47 * 1920) * z;
  const y = 0.48 * 1080 + (e.y - 10 - 0.48 * 1080) * z;
  return <IrisWipe at={T.K12} color={NB.cream.light} x={x} y={y} a={a} b={b} />;
};

/* ─────────────── K2 · clock close-up: the first tick hangs too long ─────────────── */
const K_TICKS = [2730, 2790, 2850];
const HANG0 = T.K12 + 6;
const BAR_Y = 960;
const BAR_X = 640;
const PXF = 1.4; // bar length per frame
const ShotK2: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = SEC0 + 6 * 8 + tickAngle(K_TICKS, frame, fps);
  const hang = interpolate(frame, [HANG0, HANG0 + 24, K_TICKS[0] - 4, K_TICKS[0] + 10], [0, 1, 1, 0], clamp);
  const wobble = hang * 1.2 * Math.sin(frame / 2.6);
  const z = 2.5 + interpolate(frame, [T.K12, END], [0, 0.14], ease);
  const bounds = [HANG0, ...K_TICKS, END + 60];
  let x = BAR_X;
  const bars: React.ReactNode[] = [];
  for (let i = 0; i < bounds.length - 1; i++) {
    if (frame < bounds[i]) break;
    const len = (Math.min(frame, bounds[i + 1]) - bounds[i]) * PXF;
    const first = i === 0;
    bars.push(
      <g key={i}>
        <rect x={x} y={BAR_Y - 22 + 6} width={Math.max(30, len)} height={44} rx={22} fill={alpha(NB.teal.deep, 0.25)} />
        <rect x={x} y={BAR_Y - 22} width={Math.max(30, len)} height={44} rx={22} fill={first ? NB.yellow.base : NB.cyan.base} />
        <rect x={x + 10} y={BAR_Y - 15} width={Math.max(10, len - 20)} height={10} rx={5} fill={alpha(first ? NB.yellow.light : NB.cyan.light, 0.9)} />
      </g>,
    );
    x += Math.max(30, len) + 14;
  }
  return (
    <AbsoluteFill>
      <Ticks ticks={K_TICKS} />
      <HallView cx={HALL_CLOCK.x} cy={HALL_CLOCK.y + 40} z={z} sec={sec} glow={hang * 0.9} wobble={wobble} ripple={K_TICKS} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <rect x={BAR_X - 30} y={BAR_Y - 44} width={1920 - 2 * (BAR_X - 30)} height={88} rx={44} fill={alpha(NB.mint.light, 0.55)} />
        {bars}
      </svg>
      <Tag text="First tick" hue="mango" at={c.first} out={c.tooLong - 8} x={1590} y={300} seed={93} size={64} />
      <Tag text="Too long" hue="coral" at={c.tooLong} out={c.froze - 8} x={1590} y={300} seed={94} size={64} />
      <Tag text="Froze?" hue="aqua" at={c.froze} x={1590} y={300} seed={95} size={68} />
    </AbsoluteFill>
  );
};

/* ─────────────── the scene: shots chained by transitions ─────────────── */
const S05: SceneComponent = () => {
  const c: Cues = {
    whoa: useCue("Whoa"),
    moving: useCue("moving"),
    now: useCue("now"),
    tiny: useCue("tiny delay"),
    delay: useCue("delay"),
    movingEyes: useCue("moving eyes"),
    screen: useCue("the screen"),
    already: useCue("already landed"),
    landed: useCue("landed"),
    backOn: useCue("back on"),
    watching: useCue("watching"),
    always: useCue("always"),
    but: useCue("But this"),
    bigger: useCue("bigger"),
    problem: useCue("problem"),
    dark: useCue("goes dark"),
    three: useCue("three"),
    timesA: useCue("times a second"),
    broken: useCue("broken"),
    full: useCue("full of"),
    tinyHoles: useCue("tiny black"),
    so: useCue("So where"),
    missing: useCue("missing"),
    timeGo: useCue("time go"),
    experiment: useCue("experiment"),
    without: useCue("without"),
    glance: useCue("Glance"),
    quickly: useCue("quickly"),
    ticking: useCue("ticking"),
    ever: useCue("Ever"),
    first: useCue("first tick"),
    tooLong: useCue("too long"),
    froze: useCue("froze"),
  };
  return (
    <AbsoluteFill style={{ background: NB.lilac.base }}>
      <Cut
        at={T.A12}
        a={<ShotA1 c={c} />}
        b={
          <IrisFromPhone
            a={<ShotA2 c={c} />}
            b={
              <WhipSlide
                at={T.BC}
                a={<ShotB c={c} />}
                b={
                  <IrisWipe
                    at={T.CD}
                    color={NB.yellow.light}
                    x={XJ + DX + JW / 2}
                    y={ROW.feed}
                    a={<ShotC c={c} />}
                    b={
                      <Cut
                        at={T.DE}
                        a={<ShotD c={c} />}
                        b={
                          <WhipSlide
                            at={T.EF}
                            a={<ShotE c={c} />}
                            b={
                              <Cut
                                at={T.F12}
                                a={<ShotF1 c={c} />}
                                b={
                                  <IrisFromBulb
                                    a={<ShotF2 c={c} />}
                                    b={
                                      <Cut
                                        at={T.GH}
                                        a={<DayHoles c={c} punch={false} />}
                                        b={
                                          <WhipSlide
                                            at={T.HI}
                                            a={<DayHoles c={c} punch />}
                                            b={<Cut at={T.IK} a={<ShotIJ c={c} />} b={<IrisFromPupil a={<ShotK1 c={c} />} b={<ShotK2 c={c} />} />} />}
                                          />
                                        }
                                      />
                                    }
                                  />
                                }
                              />
                            }
                          />
                        }
                      />
                    }
                  />
                }
              />
            }
          />
        }
      />
    </AbsoluteFill>
  );
};
S05.enter = "cut";
export default S05;
