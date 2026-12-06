/**
 * S01 — The mirror test (0:00–0:43). Plan: ../plans/S01.md. House style v3 + STYLE-HANDOFF.
 * Shots: A street → (iris) B bedroom → (cut) C mirror close-up → (cut) D1 lean in → (cut) D2 face → (dive) E/F/G
 * inside the eye → (iris) H street → (whip) H2 dusk → (iris) I day-clock → (whip) J reading → (iris) K brain.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, mix, NB, SPRINGS } from "../../../kit/theme";
import { LightBlob } from "../../../kit/atmosphere";
import { cascade, glide, lagged, microLife, popIn, rndRange, squashStretch, velocity } from "../../../kit/motion";
import { BigNumber } from "../../../kit/shapes/ui";
import { DiveZoom, IrisWipe, WhipSlide } from "../../../kit/transitions";
import { isSpeaking, useCue, useScene } from "../../../kit/sync";
import { SceneComponent } from "../../../kit/video";
import { BigWord, Bedroom, Brain, Cut, DayClock, EyeBall, eyeAt, FLOOR, GIRL, GROUND, Mirror, Person, Push, StreetSet, Tag } from "../parts";

/* transition frames (scene frames) */
const T = { AB: 160, BC: 298, CD1: 628, D1D2: 846, D2E: 972, GH: 1405, HH2: 1700, H2I: 1845, IJ: 2195, JK: 2405 } as const;
const PRE = 30;

/** Sum of snap springs toward each target: smooth eye darts. */
const dartPath = (targets: [number, number][], f: number, fps: number) => {
  let v = 0;
  let prev = 0;
  for (const [at, to] of targets) {
    v += (to - prev) * spring({ frame: f - at, fps, config: SPRINGS.snap });
    prev = to;
  }
  return v;
};
const useDart = (targets: [number, number][], peak = 0.3) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = dartPath(targets, frame, fps);
  const v = velocity((f) => dartPath(targets, f, fps), frame);
  const ss = squashStretch(v, peak);
  return { g, v, squash: [ss.along, ss.across] as [number, number] };
};

/* ─────────────── A · street, morning (her house) ─────────────── */
const ShotA: React.FC = () => (
  <Push s={0} e={T.AB + 20} to={1.12} ox="43%" oy="42%">
    <StreetSet intro={0} />
  </Push>
);

/* ─────────────── B · bedroom: she walks to the mirror ─────────────── */
const MX = 1360;
const ShotB: React.FC<{ c: { left: number } }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const walkAt = T.AB + 24;
  const gx = (f: number) => glide(f, fps, walkAt, -160, 1010, 0.06);
  const x = gx(frame);
  const v = velocity(gx, frame);
  const k = Math.min(1, Math.abs(v) / 18);
  const stride = k > 0.04 ? Math.sin(frame / 5) * (0.4 + 0.6 * k) : 0;
  const hairSwing = Math.max(-25, Math.min(25, lagged((f) => velocity(gx, f), frame, 3) * 2));
  const d = useDart([[c.left - 6, -1], [c.left + 50, 0.4]]);
  const rx = MX + 40 + (MX - x) * 0.12; // reflection sits inside the glass
  return (
    <Push s={T.AB - PRE} e={T.BC} to={1.06} ox="60%" oy="60%">
      <Bedroom intro={T.AB - PRE} />
      <Mirror
        mx={MX}
        cy={560}
        rx={140}
        ry={290}
        floor={960}
        at={T.AB - PRE + 16}
        reflection={<Person {...GIRL} x={rx} y={990} size={500} flip pose="idle" stride={stride} expression="curious" pupil={[d.g, 0]} hairSwing={-hairSwing} seed="girlR" />}
      />
      <Person {...GIRL} x={x} y={1000} size={520} pose="idle" stride={stride} lean={6 * k} hairSwing={hairSwing} expression={frame > c.left ? "curious" : "happy"} pupil={[d.g, 0]} eyeSquash={d.squash} seed="girl" />
      <Tag text="Left eye" hue="sky" at={c.left} x={1560} y={190} seed={1} />
    </Push>
  );
};

/* ─────────────── C · the mirror close-up: eye darts ─────────────── */
const ShotC: React.FC<{ c: Record<string, number> }> = ({ c }) => {
  const frame = useCurrentFrame();
  const d = useDart([
    [c.now, 0],
    [c.right - 6, 1],
    [c.left2 - 5, -1],
    [c.right2 - 5, 1],
    [c.left3 - 5, -1],
    [c.again + 40, 0],
  ]);
  const punch = interpolate(frame, [T.BC, T.BC + 14], [1.08, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ transform: `scale(${punch})` }}>
      <Push s={T.BC} e={T.CD1} to={1.07} oy="40%">
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.lilac.light}, ${NB.lilac.base})` }} />
        <Mirror
          mx={960}
          cy={600}
          rx={620}
          ry={820}
          stand={false}
          reflection={
            <>
              <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.lilac.light}, ${mix(NB.lilac.base, NB.pink.light, 0.3)})` }} />
              <svg width={1920} height={1080} style={{ position: "absolute" }}>
                <rect x={1300} y={80} width={260} height={420} rx={130} fill={NB.cream.base} />
                <rect x={1318} y={98} width={224} height={384} rx={112} fill={NB.mint.base} />
                <circle cx={1440} cy={460} r={150} fill={NB.leaf.base} />
              </svg>
              <Person {...GIRL} x={1000} y={2740} size={2400} flip pose="idle" expression="curious" pupil={[d.g, 0]} eyeSquash={d.squash} eyesOpen shadow={false} seed="girlCU" />
            </>
          }
        />
      </Push>
      <Tag text="Right eye" hue="coral" at={c.right} out={c.left2 - 4} x={1500} y={150} seed={2} />
      <Tag text="Left" hue="sky" at={c.left2} out={c.right2 - 4} x={420} y={150} seed={3} />
      <Tag text="Right" hue="coral" at={c.right2} out={c.left3 - 4} x={1500} y={150} seed={4} />
      <Tag text="Left again" hue="sky" at={c.left3} out={T.CD1 - 4} x={420} y={150} seed={5} />
    </AbsoluteFill>
  );
};

/* ─────────────── D1 · leaning in, "Wait... no." ─────────────── */
const ShotD1: React.FC<{ c: Record<string, number> }> = ({ c }) => {
  const frame = useCurrentFrame();
  const scene = useScene();
  const talking = isSpeaking(scene, frame);
  const lean = interpolate(frame, [T.CD1, c.move], [2, 9], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const d = useDart([[c.move - 4, 0.8], [c.move + 22, -0.6], [c.wait - 4, 0]]);
  const x = 1010;
  return (
    <Push s={T.CD1} e={T.D1D2} to={1.07} ox="60%" oy="55%">
      <AbsoluteFill style={{ transform: "scale(1.3)", transformOrigin: "62% 62%" }}>
        <Bedroom />
        <Mirror mx={MX} cy={560} rx={140} ry={290} floor={960} reflection={<Person {...GIRL} x={MX + 40 + (MX - x) * 0.12} y={990} size={500} flip pose="idle" lean={lean} expression={frame >= c.wait ? "worried" : "curious"} talking={talking} pupil={[d.g, 0]} seed="girlR" />} />
        <Person {...GIRL} x={x} y={1000} size={520} pose={frame >= c.wait ? "shrug" : "idle"} lean={lean} expression={frame >= c.wait ? "worried" : "curious"} talking={talking} pupil={[d.g, 0]} eyeSquash={d.squash} seed="girl" />
      </AbsoluteFill>
    </Push>
  );
};

/* ─────────────── D2 · face close-up, "Why can't I see that?" ─────────────── */
const ShotD2: React.FC<{ c: Record<string, number> }> = ({ c }) => {
  const frame = useCurrentFrame();
  const scene = useScene();
  const d = useDart([[c.why + 14, 0.8], [c.why + 44, -0.7], [c.why + 72, 0]]);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.lilac.light}, ${NB.lilac.base})`, overflow: "hidden" }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {[
          [1500, 260, 280, NB.mint.light], [1700, 760, 240, NB.pink.light], [200, 300, 220, NB.cream.light], [1300, 960, 200, NB.yellow.light],
        ].map(([cx, cy, r, col], i) => {
          const m = microLife(frame, i * 37);
          return <circle key={i} cx={(cx as number) + m.rot * 6} cy={(cy as number) + m.y * 2} r={r as number} fill={alpha(col as string, 0.5)} />;
        })}
      </svg>
      <LightBlob x={1500} y={160} r={600} color={NB.yellow.light} opacity={0.5} />
      <Person {...GIRL} x={900} y={2700} size={2400} pose="idle" expression="curious" talking={isSpeaking(scene, frame)} pupil={[d.g, 0]} eyeSquash={d.squash} eyesOpen={frame > T.D2E - 30} shadow={false} seed="girlCU" />
    </AbsoluteFill>
  );
};

/** DiveZoom whose target follows her pupil every frame. */
const DiveIntoEye: React.FC<{ a: React.ReactNode; b: React.ReactNode }> = ({ a, b }) => {
  const frame = useCurrentFrame();
  const e = eyeAt(frame);
  return <DiveZoom at={T.D2E} x={e.x} y={e.y} maxScale={160} a={a} b={b} />;
};

/* ─────────────── E/F/G · inside: her eye jumps, the view goes dark ─────────────── */
const EX = 700;
const EY = 560;
const VIEW = { x: 1420, y: 470, r: 230 };
const ShotEye: React.FC<{ c: Record<string, number> }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = T.D2E + 20;
  const targets: [number, number][] = [
    [start + 16, -0.8],
    [start + 70, 0.85],
    [c.blind - 10, -0.85],
    [c.blinking - 12, 0.3],
  ];
  const d = useDart(targets, 0.12);
  // shutter = how dark the view is: closes during each jump and lingers 8 frames (the brain cuts the feed)
  const moveAt = (f: number) => Math.min(1, Math.abs(velocity((g) => dartPath(targets, g, fps), f)) * 14);
  let shut = 0;
  for (let k = 0; k < 10; k++) shut = Math.max(shut, moveAt(frame - k));
  const blindHold = interpolate(frame, [c.blind - 4, c.blind, c.blind + 30, c.blind + 38], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  shut = Math.max(shut, blindHold);
  const glow = popIn(frame, fps, start + 2);
  const viewIn = popIn(frame, fps, start + 10);
  // phone ping glides in and buzzes (ignored)
  const phoneX = glide(frame, fps, c.distracted - 10, 2100, 1640, 0.08);
  const buzz = frame > c.distracted ? Math.sin(frame * 1.3) * 4 : 0;
  // G: the big shut — a night-violet circle grows from her pupil
  const gShut = spring({ frame: frame - (c.blind2 - 8), fps, config: SPRINGS.snap });
  const push = interpolate(frame, [start, T.GH], [1, 1.12], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: NB.plum.deep, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 50%" }}>
        <AbsoluteFill style={{ opacity: glow.opacity }}>
          <LightBlob x={960} y={540} r={1000 * Math.min(1, glow.scale)} color={NB.violet.base} opacity={0.9} />
        </AbsoluteFill>
        {/* drifting motes */}
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {new Array(12).fill(0).map((_, i) => {
            const p = popIn(frame, fps, cascade(i, start + 6, 4));
            const m = microLife(frame, i * 19);
            return <circle key={i} cx={rndRange("mx" + i, 80, 1840)} cy={rndRange("my" + i, 80, 1000) + m.y * 2} r={(6 + (i % 3) * 4) * p.scale} fill={[NB.pink.light, NB.cyan.light, NB.yellow.light][i % 3]} opacity={0.6 * p.opacity} />;
          })}
        </svg>
        {/* her eye */}
        <AbsoluteFill style={{ transform: `translateY(${microLife(frame, 3).y}px)` }}>
          <EyeBall cx={EX} cy={EY} r={250} gaze={d.g} squash={d.squash} />
        </AbsoluteFill>
        {/* what she sees: a little window of her mirror view */}
        <svg width={1920} height={1080} style={{ position: "absolute", opacity: viewIn.opacity }}>
          <g transform={`translate(${VIEW.x} ${VIEW.y + microLife(frame, 9).y}) scale(${viewIn.scale})`}>
            <path d={`M${EX + 250 - VIEW.x},${EY - VIEW.y - 40} L${-VIEW.r * 0.9},${-VIEW.r * 0.45} L${-VIEW.r * 0.9},${VIEW.r * 0.45} L${EX + 250 - VIEW.x},${EY - VIEW.y + 40}Z`} fill={alpha(NB.yellow.light, 0.18 * (1 - shut))} />
            <circle r={VIEW.r + 16} fill={NB.cream.base} />
            <circle r={VIEW.r} fill={NB.lilac.light} />
            <ellipse cx={0} cy={20} rx={90} ry={160} fill={NB.cream.deep} />
            <ellipse cx={0} cy={20} rx={74} ry={144} fill={NB.mint.light} />
            <circle cx={0} cy={-30} r={34} fill={NB.skinPeach.base} />
            <path d="M-36,-40 Q0,-80 36,-40 Q20,-56 0,-58 Q-24,-56 -36,-40Z" fill={GIRL.hairTone.base} />
            <rect x={-40} y={6} width={80} height={110} rx={30} fill={NB.orange.base} />
            <path d={`M-30,${-VIEW.r * 0.7} Q20,${-VIEW.r * 0.86} 70,${-VIEW.r * 0.66}`} stroke={alpha(NB.cream.light, 0.8)} strokeWidth={12} strokeLinecap="round" fill="none" />
            {/* shutter: the view goes dark during the jump */}
            <circle r={VIEW.r} fill={NB.night} opacity={shut} />
          </g>
        </svg>
        {/* phone ping (ignored) */}
        {frame > c.distracted - 14 && (
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            <g transform={`translate(${phoneX + buzz} ${860}) rotate(${-10 + buzz})`}>
              <rect x={-60} y={-110} width={120} height={220} rx={22} fill={NB.violet.deep} />
              <rect x={-50} y={-96} width={100} height={190} rx={14} fill={NB.cyan.light} />
              <circle cx={40} cy={-100} r={26} fill={NB.magenta.base} />
              <rect x={-36} y={-60} width={72} height={16} rx={8} fill={alpha(NB.violet.base, 0.4)} />
              <rect x={-36} y={-34} width={50} height={16} rx={8} fill={alpha(NB.violet.base, 0.3)} />
            </g>
          </svg>
        )}
      </AbsoluteFill>
      <Tag text="Blind" hue="orchid" at={c.blind} out={c.blinking - 6} x={VIEW.x} y={110} seed={6} size={64} />
      <Tag text="Not blinking" hue="mango" at={c.blinking} out={c.distracted - 6} x={EX} y={110} seed={7} />
      <Tag text="Not distracted" hue="coral" at={c.distracted + 4} out={c.blind2 - 10} x={1380} y={110} seed={8} />
      {/* G */}
      {frame > c.blind2 - 10 && (
        <AbsoluteFill>
          <AbsoluteFill style={{ clipPath: `circle(${2200 * gShut}px at ${EX}px ${EY}px)`, background: NB.night }} />
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <BigWord text="BLIND" at={c.blind2 + 2} size={240} color={NB.lilac.light} shadow={NB.violet.base} />
          </AbsoluteFill>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ─────────────── H · walking to school, eyes jumping ─────────────── */
const ShotH: React.FC<{ c: Record<string, number> }> = ({ c }) => {
  const frame = useCurrentFrame();
  const gx = (f: number) => interpolate(f, [T.GH + 20, T.HH2 + 10], [-140, 1180], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
  const x = gx(frame);
  const hairSwing = Math.max(-20, Math.min(20, lagged((f) => velocity(gx, f), frame, 3) * 3));
  const d = useDart([[T.GH + 80, 0.9], [T.GH + 130, -0.6], [c.three - 6, 0.8], [c.times - 6, -0.6], [c.every - 6, 0.7], [T.HH2 - 20, 0]]);
  const flash = (at: number) => interpolate(frame, [at - 2, at + 2, at + 10, at + 14], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dark = Math.max(flash(c.three), flash(c.times), flash(c.every));
  const bx = x + 90;
  const by = 420 + microLife(frame, 4).y;
  return (
    <Push s={T.GH - PRE} e={T.HH2} to={1.06} ox="50%" oy="70%">
      <StreetSet intro={T.GH - PRE - 6}>
        <Person {...GIRL} x={x} y={GROUND + 132} size={470} pose="strap" backpack={NB.magenta} stride={Math.sin(frame / 7) * 0.9} lean={4} hairSwing={hairSwing} expression="happy" pupil={[d.g, 0]} eyeSquash={d.squash} seed="girl" />
        {/* eye badge: flickers dark on each beat */}
        {frame > c.three - 40 && (
          <svg width={1920} height={1080} style={{ position: "absolute", opacity: popIn(frame, 60, c.three - 40).opacity }}>
            <g transform={`translate(${bx} ${by}) scale(${popIn(frame, 60, c.three - 40).scale})`}>
              <circle r={58} fill={NB.cream.light} />
              <ellipse rx={40} ry={26} fill={NB.cream.base} />
              <circle cx={d.g * 12} r={18} fill={NB.cyan.base} />
              <circle cx={d.g * 12} r={9} fill={NB.plum.deep} />
              <circle r={58} fill={NB.night} opacity={dark} />
              <path d={`M-6,58 L0,78 L10,56`} fill={NB.cream.light} />
            </g>
          </svg>
        )}
      </StreetSet>
      <div style={{ position: "absolute", left: 1460, top: 150, transform: `translate(-50%, ${microLife(frame, 12).y}px)` }}>
        <BigNumber to={3} from={0} start={c.three} end={c.three + 30} hue="coral" size={190} />
      </div>
      <Tag text="per second" hue="coral" at={c.second} x={1460} y={390} seed={9} />
    </Push>
  );
};

/* ─────────────── H2 · same street at dusk: every waking hour ─────────────── */
const ShotH2: React.FC<{ c: Record<string, number> }> = ({ c }) => {
  const frame = useCurrentFrame();
  const enter = T.HH2 + 26;
  const gx = (f: number) => interpolate(f, [enter, T.H2I + 10], [2060, 1060], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.sin) });
  const x = gx(frame);
  const d = useDart([[enter + 50, -0.8], [enter + 90, 0.6], [enter + 120, 0]]);
  return (
    <Push s={T.HH2 - PRE} e={T.H2I} to={1.05} ox="55%" oy="70%">
      <StreetSet dusk>
        <Person {...GIRL} x={x} y={GROUND + 132} size={470} flip pose="strap" backpack={NB.magenta} stride={Math.sin(frame / 7) * 0.9} lean={3} hairSwing={-Math.max(-20, Math.min(20, lagged((f) => velocity(gx, f), frame, 3) * 3))} expression="happy" pupil={[d.g, 0]} eyeSquash={d.squash} seed="girl" />
      </StreetSet>
      <Tag text="Every waking hour" hue="mango" at={Math.max(c.waking, T.HH2 + 28)} x={760} y={140} seed={10} />
    </Push>
  );
};

/* ─────────────── I · the day-clock: 40 minutes ─────────────── */
const SLIVERS = new Array(26).fill(0).map((_, i) => rndRange("sl" + i, 8, 352));
const ShotI: React.FC<{ c: Record<string, number> }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sIn = T.H2I + 26;
  const gather = spring({ frame: frame - (c.forty - 24), fps, config: SPRINGS.slide });
  const wedge = spring({ frame: frame - (c.forty - 2), fps, config: SPRINGS.pop });
  const slivers = SLIVERS.map((a, i) => {
    const p = popIn(frame, fps, cascade(i, sIn, 3));
    return { a: a * (1 - gather), v: p.opacity * (gather < 0.97 ? 1 : 0) };
  });
  const clockIn = popIn(frame, fps, T.H2I - PRE + 6);
  const zoom = interpolate(frame, [c.single - 30, T.IJ], [1, 1.12], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.mint.base} 0%, ${mix(NB.mint.light, NB.cream.light, 0.4)} 100%)`, overflow: "hidden" }}>
      <Push s={T.H2I - PRE} e={T.IJ} to={1.05} ox="55%" oy="45%">
        <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "57% 25%" }}>
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            <ellipse cx={900} cy={975} rx={700} ry={60} fill={alpha(mix(NB.lilac.deep, NB.plum.base, 0.3), 0.35)} />
          </svg>
          <AbsoluteFill style={{ transform: `scale(${clockIn.scale}) translateY(${microLife(frame, 2).y * 0.6}px)`, transformOrigin: "1100px 470px", opacity: clockIn.opacity }}>
            <DayClock cx={1100} cy={470} r={310} slivers={slivers} wedge={wedge} hand={frame * 0.8} />
          </AbsoluteFill>
          <Person {...GIRL} x={430} y={990} size={430} in={sIn} pose={frame > c.forty ? "point" : "idle"} look={[0.6, -0.9]} expression={frame > c.lose ? "surprised" : "curious"} pupil={[0.6, -0.6]} seed="girl" />
        </AbsoluteFill>
      </Push>
      <div style={{ position: "absolute", left: 1640, top: 300, transform: `translate(-50%, ${microLife(frame, 6).y}px)` }}>
        <BigNumber to={40} start={c.forty} end={c.forty + 50} hue="orchid" size={200} />
      </div>
      <Tag text="minutes a day" hue="orchid" at={c.single} x={1640} y={560} seed={11} />
    </AbsoluteFill>
  );
};

/* ─────────────── J · evening: reading in bed, never noticed ─────────────── */
const ShotJ: React.FC<{ c: Record<string, number> }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const glance = spring({ frame: frame - (c.once - 10), fps, config: SPRINGS.snap }) - spring({ frame: frame - (c.once + 60), fps, config: SPRINGS.snap });
  const d = useDart([[T.IJ + 40, 0.6], [T.IJ + 80, 0.2], [T.IJ + 110, 0.6]]);
  return (
    <Push s={T.IJ - PRE} e={T.JK} to={1.07} ox="30%" oy="60%">
      <Bedroom evening />
      <Person {...GIRL} x={470} y={FLOOR + 20} size={560} seated pose="read" book={NB.magenta} expression={glance > 0.3 ? "happy" : "neutral"} look={[glance * 0.8, -glance * 0.3]} pupil={[glance > 0.3 ? 0.9 : d.g, glance > 0.3 ? -0.3 : 0.4]} seed="girl" />
      <Tag text="Never noticed" hue="sky" at={Math.max(c.noticed, T.IJ + 28)} x={1180} y={170} seed={12} />
    </Push>
  );
};

/* ─────────────── K · inside her head: eye → nerve → brain ─────────────── */
const P0: [number, number] = [560, 600];
const P1: [number, number] = [860, 330];
const P2: [number, number] = [1100, 560];
const bez = (t: number): [number, number] => [
  (1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0],
  (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1],
];
const ShotK: React.FC<{ c: Record<string, number> }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s0 = T.JK - PRE;
  const eye = popIn(frame, fps, s0 + 2);
  const nerveDraw = interpolate(frame, [s0 + 8, s0 + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const brain = popIn(frame, fps, s0 + 14);
  const d = useDart([[T.JK + 40, 0.7], [T.JK + 90, -0.4], [T.JK + 140, 0.6]], 0.12);
  const nerve = `M${P0[0]},${P0[1]} Q${P1[0]},${P1[1]} ${P2[0]},${P2[1]}`;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 60% 45%, ${NB.magenta.light} 0%, ${NB.magenta.base} 45%, ${NB.magenta.deep} 100%)`, overflow: "hidden" }}>
      <Push s={s0} e={2600} to={1.1} ox="62%" oy="45%">
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <path d={nerve} stroke={NB.pink.deep} strokeWidth={56} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={`${nerveDraw} 1`} />
          <path d={nerve} stroke={NB.pink.base} strokeWidth={36} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={`${nerveDraw} 1`} />
          <path d={nerve} stroke={alpha(NB.pink.light, 0.8)} strokeWidth={10} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={`${nerveDraw * 0.9} 1`} transform="translate(6 -10)" />
          {/* signals flowing from the eye to the brain */}
          {nerveDraw > 0.99 &&
            new Array(6).fill(0).map((_, i) => {
              const t = ((frame - s0 - 30 + i * 12) % 72) / 72;
              const [x, y] = bez(t);
              return <circle key={i} cx={x} cy={y} r={14} fill={NB.cyan.light} opacity={Math.sin(t * Math.PI)} />;
            })}
        </svg>
        <AbsoluteFill style={{ transform: `scale(${brain.scale})`, transformOrigin: "1300px 520px", opacity: brain.opacity }}>
          <Brain cx={1320} cy={500} s={1.05} glow={0.55 + Math.sin(frame / 20) * 0.1} />
        </AbsoluteFill>
        <AbsoluteFill style={{ transform: `scale(${eye.scale}) translateY(${microLife(frame, 5).y}px)`, transformOrigin: "430px 600px", opacity: eye.opacity }}>
          <EyeBall cx={430} cy={600} r={150} gaze={d.g} squash={d.squash} />
        </AbsoluteFill>
      </Push>
      <Tag text="The strangest part?" hue="mango" at={c.strangest} x={1320} y={130} seed={13} size={60} />
    </AbsoluteFill>
  );
};

/* ─────────────── the scene: shots chained by transitions ─────────────── */
const S01: SceneComponent = () => {
  const frame = useCurrentFrame();
  const c = {
    left: useCue("left"),
    now: useCue("Now"),
    right: useCue("right"),
    left2: useCue("left", { nth: 2 }),
    right2: useCue("right", { nth: 2 }),
    left3: useCue("left", { nth: 3 }),
    again: useCue("again"),
    move: useCue("move"),
    wait: useCue("Wait"),
    why: useCue("Why"),
    blind: useCue("blind"),
    blinking: useCue("blinking"),
    distracted: useCue("distracted"),
    blind2: useCue("blind", { nth: 2 }),
    three: useCue("three"),
    times: useCue("times"),
    every: useCue("every"),
    second: useCue("second"),
    waking: useCue("waking"),
    lose: useCue("lose"),
    forty: useCue("forty"),
    single: useCue("single"),
    noticed: useCue("noticed"),
    once: useCue("once"),
    strangest: useCue("strangest"),
  };
  void frame;
  return (
    <AbsoluteFill style={{ background: NB.mint.base }}>
      <IrisWipe
        at={T.AB}
        color={NB.yellow.light}
        x={828}
        y={455}
        a={<ShotA />}
        b={
          <Cut
            at={T.BC}
            a={<ShotB c={c} />}
            b={
              <Cut
                at={T.CD1}
                a={<ShotC c={c} />}
                b={
                  <Cut
                    at={T.D1D2}
                    a={<ShotD1 c={c} />}
                    b={
                      <DiveIntoEye
                        a={<ShotD2 c={c} />}
                        b={
                          <IrisWipe
                            at={T.GH}
                            color={NB.yellow.light}
                            x={EX}
                            y={EY}
                            a={<ShotEye c={c} />}
                            b={
                              <WhipSlide
                                at={T.HH2}
                                a={<ShotH c={c} />}
                                b={
                                  <IrisWipe
                                    at={T.H2I}
                                    color={NB.violet.base}
                                    x={1100}
                                    y={560}
                                    a={<ShotH2 c={c} />}
                                    b={<WhipSlide at={T.IJ} a={<ShotI c={c} />} b={<IrisWipe at={T.JK} color={NB.magenta.base} x={520} y={420} a={<ShotJ c={c} />} b={<ShotK c={c} />} />} />}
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
S01.enter = "fade";
export default S01;
