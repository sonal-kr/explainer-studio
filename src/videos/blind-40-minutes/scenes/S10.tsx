/**
 * S10 — Batters watch the future, and so does she (6:48–7:31). Plan: ../plans/S10.md. House style v3.
 * Shots: A her brain predicts where a ball will land → (iris from the ghost ball) B researchers track a batter's eyes
 * → (whip) C his eyes don't follow the ball smoothly → (cut) D they jump ahead to the bounce spot → (cut) E and wait:
 * the ball lands in the ring → (cut) F best players: ring jumps to the hitting point, he hits it → (cut) G replay:
 * watching the future → (whip) H her street: you do this too → (iris) I curb, cup, crowd cards → (whip) J the
 * forecast timeline: prediction shown as the present → (cut) K her face, restless eyes → (dive into her pupil)
 * L her eyeball held still: no jumps, no blindness, no editing.
 *
 * Visual language: cyan gaze ring (+ dashed line from the eye) = where the eyes look; yellow dashed ghost = prediction.
 */
import { Sfx } from "../../../kit/sound";
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, mix, NB, SPRINGS, shadeOf } from "../../../kit/theme";
import { cascade, microLife, popIn, rndRange, velocity } from "../../../kit/motion";
import { DiveZoom, IrisWipe, WhipSlide } from "../../../kit/transitions";
import { LightBlob } from "../../../kit/atmosphere";
import { Label } from "../../../kit/shapes/ui";
import { useCue } from "../../../kit/sync";
import { SceneComponent } from "../../../kit/video";
import { Bat, Brain, CRICKET, CricketBall, Cut, eyeAt, EyeBall, GIRL, GROUND, Patch, Person, PITCH_Y, Push, Stadium, StreetSet, Stumps, STUMPS_BAT, STUMPS_BOWL, Tag, useDart } from "../parts";

/* transition frames (scene frames) */
const T = { AB: 184, BC: 519, CD: 688, DE: 880, EF: 1028, FG: 1230, GH: 1354, HI: 1535, IJ: 1797, JK: 2140, KL: 2275 } as const;
const PRE = 30;
const END = 2591;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };

type Cues = Record<string, number>;
type P = [number, number];

/** A value that moves through keyed targets [frame, value] on a spring. */
const springKeys = (keys: [number, number][], base: number, f: number, fps: number, config: { damping: number; stiffness: number; mass: number } = SPRINGS.slide) => {
  let v = base;
  let prev = base;
  for (const [at, to] of keys) {
    v += (to - prev) * spring({ frame: f - at, fps, config });
    prev = to;
  }
  return v;
};

/** Camera wrapper: centre (cx, cy) of the set at zoom z. */
const camClamp = (cx: number, cy: number, z: number): P => [Math.min(1920 - 960 / z, Math.max(960 / z, cx)), Math.min(1080 - 540 / z, Math.max(540 / z, cy))];
/** Camera wrapper: centre (cx, cy) of the set at zoom z, kept inside the 1920×1080 set (never shows past its edge). */
const Cam: React.FC<{ cx: number; cy: number; z: number; children: React.ReactNode }> = ({ cx: x, cy: y, z, children }) => {
  const [cx, cy] = camClamp(x, y, z);
  return <AbsoluteFill style={{ transform: `translate(${960 - cx * z}px, ${540 - cy * z}px) scale(${z})`, transformOrigin: "0 0" }}>{children}</AbsoluteFill>;
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {children}
  </svg>
);

/** Where the eyes look: a cyan ring (flattened when it lies on the ground) + a dashed line from the eye. */
const Gaze: React.FC<{ x: number; y: number; eye?: P; r?: number; s?: number; o?: number; flat?: number; flash?: number; w?: number }> = ({ x, y, eye, r = 46, s = 1, o = 1, flat = 1, flash = 0, w = 1 }) => {
  if (o <= 0.01 || s <= 0.01) return null;
  const col = mix(NB.cyan.light, NB.yellow.light, flash);
  let line = null;
  if (eye) {
    const dx = x - eye[0];
    const dy = y - eye[1];
    const L = Math.hypot(dx, dy);
    if (L > r * s + 10) {
      const k = (L - r * s - 4) / L;
      line = <path d={`M${eye[0]},${eye[1]} L${eye[0] + dx * k},${eye[1] + dy * k}`} stroke={alpha(NB.cyan.light, 0.9)} strokeWidth={5 * w} strokeDasharray={`${14 * w} ${11 * w}`} strokeLinecap="round" />;
    }
  }
  return (
    <g opacity={o}>
      {line}
      <g transform={`translate(${x} ${y}) scale(${s} ${s * flat})`}>
        <circle r={r + 10 * w} stroke={alpha(col, 0.35 + 0.3 * flash)} strokeWidth={18 * w} fill="none" />
        <circle r={r} stroke={col} strokeWidth={7 * w} fill="none" />
        <circle r={7 * w} fill={col} />
      </g>
    </g>
  );
};

/** Yellow dashed ghost ball = the brain's prediction. */
const Ghost: React.FC<{ x: number; y: number; r: number; s?: number; o?: number; solid?: number }> = ({ x, y, r, s = 1, o = 1, solid = 0 }) =>
  s > 0.01 && o > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <circle r={r} fill={alpha(NB.yellow.light, 0.6 + 0.4 * solid)} stroke={NB.yellow.deep} strokeWidth={Math.max(4, r * 0.14)} strokeDasharray={`${r * 0.32} ${r * 0.22}`} />
    </g>
  ) : null;

/** A short cream speed streak behind a moving ball (from where it was 3 frames ago). */
const SpeedTrail: React.FC<{ x: number; y: number; px: number; py: number; r: number }> = ({ x, y, px, py, r }) => {
  const dx = x - px;
  const dy = y - py;
  const len = Math.hypot(dx, dy);
  if (len < 2) return null;
  const k = Math.min(1, len / 20) * 5 * r;
  return <path d={`M${x - (dx / len) * k},${y - (dy / len) * k} L${x},${y}`} stroke={NB.cream.light} strokeWidth={r * 1.5} strokeLinecap="round" opacity={0.75} />;
};

/** Yellow spark rays at an impact. */
const Spark: React.FC<{ x: number; y: number; t: number; r?: number }> = ({ x, y, t, r = 60 }) => {
  if (t <= 0 || t >= 1) return null;
  return (
    <g opacity={1 - t}>
      {new Array(8).fill(0).map((_, i) => {
        const a = (i / 8) * Math.PI * 2 + 0.3;
        const r0 = r * (0.4 + t * 0.9);
        const r1 = r * (0.8 + t * 1.3);
        return <path key={i} d={`M${x + Math.cos(a) * r0},${y + Math.sin(a) * r0} L${x + Math.cos(a) * r1},${y + Math.sin(a) * r1}`} stroke={NB.yellow.light} strokeWidth={r * 0.14} strokeLinecap="round" />;
      })}
    </g>
  );
};

/* ─────────────── A · her brain predicts ─────────────── */
const A0: P = [820, 840];
const A1: P = [1240, 140];
const A2: P = [1640, 790];
const qb = (t: number): P => {
  const u = 1 - t;
  return [u * u * A0[0] + 2 * u * t * A1[0] + t * t * A2[0], u * u * A0[1] + 2 * u * t * A1[1] + t * t * A2[1]];
};
const A_START = 24;
const A_LAND = 178;
const tA = (f: number) => interpolate(f, [A_START, A_LAND], [0, 1], clamp);
const zA = (f: number) => interpolate(f, [0, T.AB], [1, 1.07], ease);
const ShotA: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = zA(frame);
  const t = tA(frame);
  const [bx, by] = qb(t);
  const [px, py] = qb(tA(frame - 3));
  const ball = popIn(frame, fps, A_START - 4);
  const p0 = c.predicts - 6;
  const t0 = tA(p0);
  const draw = interpolate(frame, [p0, p0 + 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const pts: string[] = [];
  for (let k = 0; k <= 40; k++) {
    const tt = t0 + (1 - t0) * draw * (k / 40);
    const [x, y] = qb(tt);
    pts.push(`${k ? "L" : "M"}${x},${y}`);
  }
  const ghost = popIn(frame, fps, p0 + 18);
  const landed = frame >= A_LAND;
  const glow = 0.45 + 0.35 * Math.exp(-Math.abs(frame - c.cheats) / 18) + 0.35 * Math.exp(-Math.abs(frame - c.predicts) / 18);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `radial-gradient(ellipse at 45% 45%, ${NB.mint.light} 0%, ${NB.mint.base} 70%, ${mix(NB.mint.base, NB.cyan.base, 0.5)} 100%)` }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "960px 540px" }}>
        <Svg>
          <ellipse cx={1000} cy={900} rx={900} ry={60} fill={alpha(NB.cyan.deep, 0.14)} />
          <ellipse cx={540} cy={800} rx={250} ry={34} fill={alpha(NB.plum.deep, 0.16)} />
        </Svg>
        <AbsoluteFill style={{ transform: `translateY(${microLife(frame, 5).y}px)` }}>
          <Brain cx={540} cy={500} s={0.82} glow={glow} />
        </AbsoluteFill>
        <Svg>
          {/* the prediction: dashed path ahead of the ball + ghost where it will land */}
          {draw > 0 && <path d={pts.join(" ")} stroke={NB.yellow.deep} strokeWidth={10} strokeDasharray="22 16" strokeLinecap="round" fill="none" opacity={landed ? Math.max(0, 1 - (frame - A_LAND) / 8) : 1} />}
          <Ghost x={A2[0]} y={A2[1]} r={44} s={ghost.scale} o={ghost.opacity} solid={landed ? 1 : 0} />
          {/* floor shadow follows the ball */}
          <ellipse cx={bx} cy={880} rx={60 - (880 - by) * 0.04} ry={10} fill={alpha(NB.plum.deep, 0.15 * ball.opacity)} />
          {!landed && <SpeedTrail x={bx} y={by} px={px} py={py} r={40} />}
          {ball.opacity > 0 && (
            <g transform={`translate(${bx} ${by}) scale(${ball.scale}) translate(${-bx} ${-by})`} opacity={ball.opacity}>
              <CricketBall x={bx} y={by} r={40} spin={landed ? A_LAND * 9 : frame * 9} />
            </g>
          )}
          <Spark x={A2[0]} y={A2[1]} t={interpolate(frame, [A_LAND, A_LAND + 16], [0, 1], clamp)} r={70} />
        </Svg>
      </AbsoluteFill>
      <Tag text="Cheats again" hue="rose" at={c.cheats + 6} out={c.predicts - 6} x={540} y={110} seed={501} size={80} />
      <Tag text="Predicts" hue="mango" at={c.predicts + 6} x={540} y={110} seed={502} size={88} />
    </AbsoluteFill>
  );
};

/* ─────────────── cricket helpers (same ground as S09) ─────────────── */
const BAT_X = 1560;
const PS = 430;
const PU = PS / 600;
const REL_X = 380;
const REL_Y = PITCH_Y - 546 * PU + 10;
const REL_HX = REL_X + 152 * PU;
const XB = 1150; // bounce spot
const BOUNCE_Y = PITCH_Y - 14;
const HIT_X = 1500;
const BAT_EYE: P = [BAT_X - 30 * PU, PITCH_Y - 552 * PU];
const ballY = (x: number) => {
  if (x <= XB) return REL_Y + (BOUNCE_Y - REL_Y) * Math.pow(Math.max(0, (x - REL_HX) / (XB - REL_HX)), 1.6);
  return BOUNCE_Y - 102 * Math.pow(Math.min(1.4, (x - XB) / (STUMPS_BAT - XB)), 0.75);
};
const HIT_Y = ballY(HIT_X);

const Bowler: React.FC<{ rel: number }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const x = frame <= rel ? interpolate(frame, [rel - 150, rel], [40, REL_X], clamp) : REL_X + 90 * (1 - Math.exp(-(frame - rel) / 18));
  const releasing = frame >= rel - 10 && frame < rel + 14;
  const after = Math.max(0, frame - rel - 14);
  const strideAmp = frame < rel - 10 ? 1 : Math.exp(-after / 16);
  const walking = !releasing && strideAmp > 0.08;
  return <Person {...CRICKET.bowler} x={x} y={PITCH_Y} size={PS} pose={releasing ? "wave" : walking ? "walk" : "idle"} stride={Math.sin(frame / 5) * strideAmp} lean={walking ? 9 * strideAmp : 0} expression="neutral" pupil={[0.6, 0]} seed="bowler" />;
};
/** The batter with the cyan eye-tracker glasses. `a` = bat angle (0 = down, + clockwise; he faces left). */
const Batter: React.FC<{ a: number; happy?: boolean; look?: [number, number] }> = ({ a, happy, look = [0.5, 0.2] }) => {
  const swinging = a > 115 && a < 200;
  const hand: P = swinging ? [BAT_X - 254 * PU, PITCH_Y - 482 * PU] : [BAT_X - 76 * PU, PITCH_Y - 290 * PU];
  return (
    <>
      <Person {...CRICKET.batter} glasses={NB.cyan.base} x={BAT_X} y={PITCH_Y} size={PS} pose={swinging ? "armOut" : "idle"} expression={happy ? "happy" : "neutral"} pupil={look} eyesOpen flip seed="batter" />
      <Svg>
        <Bat x={hand[0]} y={hand[1]} a={a} len={230} />
      </Svg>
    </>
  );
};
const stance = (f: number) => 22 + Math.sin(f / 12) * 5;
const BothStumps: React.FC = () => (
  <Svg>
    <Stumps x={STUMPS_BOWL} />
    <Stumps x={STUMPS_BAT} />
  </Svg>
);

/* ─────────────── B · researchers track a top batter's eyes ─────────────── */
const RX = 1150;
const RY = 1010;
const Laptop: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const frame = useCurrentFrame();
  const cx = x + Math.sin(frame / 17) * 18;
  const cy = y - 92 + Math.sin(frame / 11) * 8;
  return (
    <g>
      {/* folding table */}
      <rect x={x - 120} y={y} width={240} height={22} rx={10} fill={NB.orange.base} />
      <rect x={x - 120} y={y + 14} width={240} height={8} rx={4} fill={shadeOf(NB.orange, 0.2)} />
      <rect x={x - 96} y={y + 20} width={14} height={140} rx={6} fill={NB.periwinkle.deep} />
      <rect x={x + 82} y={y + 20} width={14} height={140} rx={6} fill={shadeOf(NB.periwinkle, 0.2)} />
      {/* laptop */}
      <rect x={x - 100} y={y - 160} width={200} height={136} rx={14} fill={NB.violet.deep} />
      <rect x={x - 88} y={y - 148} width={176} height={112} rx={8} fill={NB.mint.light} />
      {/* on screen: his eye and the tracker's crosshair */}
      <ellipse cx={x} cy={y - 92} rx={60} ry={34} fill={NB.cream.light} />
      <circle cx={x + Math.sin(frame / 17) * 18} cy={y - 92} r={22} fill={NB.cyan.base} />
      <circle cx={x + Math.sin(frame / 17) * 18} cy={y - 92} r={10} fill={NB.plum.deep} />
      <circle cx={cx} cy={cy} r={16} stroke={NB.magenta.base} strokeWidth={4} fill="none" />
      <path d={`M${cx - 26},${cy} L${cx + 26},${cy} M${cx},${cy - 26} L${cx},${cy + 26}`} stroke={NB.magenta.base} strokeWidth={3} />
      <path d={`M${x - 120},${y - 24} L${x + 120},${y - 24} L${x + 108},${y} L${x - 108},${y}Z`} fill={NB.lilac.deep} />
      <path d={`M${x - 76},${y - 140} L${x - 52},${y - 116}`} stroke={alpha(NB.cream.light, 0.8)} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};
const RESEARCHER = { skin: NB.skinPeach, hair: "short" as const, hairTone: { light: "#3A2A4A", base: "#24162E", deep: "#160C1E" }, top: "sweater" as const, topTone: NB.mint, bottom: "jeans" as const, bottomTone: NB.plum, shoeTone: NB.violet, glasses: NB.violet.deep };
const ShotB: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = c.batters - 26;
  const push = interpolate(frame, [T.AB - PRE, T.BC], [1, 1.05], ease);
  const cx = springKeys([[g, 1500]], 1330, frame, fps);
  const cy = springKeys([[g, 560]], 720, frame, fps);
  const z = springKeys([[g, 2.3]], 1.22, frame, fps) * push;
  const d = useDart([[-100, 0.4], [c.remarkable - 20, 0.9], [c.remarkable + 12, 0.2]]);
  const glint = interpolate(frame, [c.remarkable - 4, c.remarkable + 10, c.remarkable + 26], [0, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam cx={cx} cy={cy} z={z}>
        <Stadium>
          <BothStumps />
          <Batter a={stance(frame)} look={[d.g, 0.1]} />
          <Svg>
            {glint > 0 && <path d={`M${BAT_EYE[0] - 18},${BAT_EYE[1] - 10} L${BAT_EYE[0] - 4},${BAT_EYE[1] - 24}`} stroke={NB.cream.light} strokeWidth={5} strokeLinecap="round" opacity={glint} />}
            <Laptop x={980} y={880} />
          </Svg>
          <Person {...RESEARCHER} x={RX} y={RY} size={430} pose={frame > T.AB + 20 ? "point" : "idle"} expression="curious" pupil={[0.6, -0.2]} seed="researcher" />
        </Stadium>
      </Cam>
      <Tag text="Researchers" hue="aqua" at={T.AB + 24} out={c.batters - 6} x={760} y={90} seed={503} size={76} />
      <Tag text="Top cricket batters" hue="sky" at={c.batters + 8} out={c.remarkable - 6} x={760} y={90} seed={504} size={76} />
      <Tag text="Something remarkable" hue="mango" at={c.remarkable + 6} x={760} y={90} seed={505} size={76} />
    </AbsoluteFill>
  );
};

/* ─────────────── C · the eyes don't follow the ball smoothly ─────────────── */
const REL_C = 545;
const ballXC = (f: number) => REL_HX + Math.max(0, f - REL_C) * 4.5;
const ShotC: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [T.BC - PRE, T.CD], [1.3, 1.37], ease);
  const bx = ballXC(frame);
  const by = ballY(bx);
  const ring = popIn(frame, fps, REL_C + 10);
  const crossAt = c.smoothly - 4;
  const cross = [0, 1].map((k) => interpolate(frame, [crossAt + k * 5, crossAt + k * 5 + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const gone = spring({ frame: frame - (c.smoothly + 22), fps, config: SPRINGS.snap });
  const rs = ring.scale * (1 - gone);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam cx={1030} cy={690} z={z}>
        <Stadium>
          <BothStumps />
          <Bowler rel={REL_C} />
          <Batter a={stance(frame)} look={[0.6, 0.2]} />
          <Svg>
            {frame >= REL_C && <SpeedTrail x={bx} y={by} px={ballXC(frame - 3)} py={ballY(ballXC(frame - 3))} r={15} />}
            {frame >= REL_C - 10 && <CricketBall x={frame < REL_C ? REL_HX : bx} y={frame < REL_C ? REL_Y : by} r={15} spin={frame * 14} />}
            {/* the wrong guess: a ring that glides along with the ball */}
            <Gaze x={bx} y={by} eye={BAT_EYE} r={42} s={rs} o={ring.opacity * (1 - gone)} />
            {cross[0] > 0 && gone < 0.98 && (
              <g transform={`translate(${bx} ${by}) scale(${1 - gone})`} stroke={NB.magenta.base} strokeWidth={14} strokeLinecap="round">
                <path d={`M-50,-50 L${-50 + 100 * cross[0]},${-50 + 100 * cross[0]}`} />
                {cross[1] > 0 && <path d={`M50,-50 L${50 - 100 * cross[1]},${-50 + 100 * cross[1]}`} />}
              </g>
            )}
          </Svg>
        </Stadium>
      </Cam>
      <Tag text="Follow the ball?" hue="sky" at={c.follow + 6} out={c.smoothly - 4} x={960} y={90} seed={506} size={76} />
      <Tag text="Not smoothly" hue="rose" at={c.smoothly + 10} x={960} y={90} seed={507} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── D / E / F · one delivery: jump ahead, wait, hit ─────────────── */
const REL_D = 700;
const SPEED = (XB - REL_HX) / (975 - REL_D); // lands on the bounce spot on "arrive"
const ballX = (f: number) => REL_HX + Math.max(0, f - REL_D) * SPEED;
const HIT = REL_D + Math.round((HIT_X - REL_HX) / SPEED);
const LAND = 975;
/** the gaze ring of the delivery: on the ball in his hand → jump to the bounce spot → jump to the hitting point */
const ringPos = (f: number, fps: number, c: Cues): P => {
  const j1 = c.ahead - 8;
  const j2 = c.best - 4;
  const x = springKeys([[j1, XB], [j2, HIT_X]], REL_HX, f, fps, SPRINGS.snap);
  const y = springKeys([[j1, BOUNCE_Y], [j2, HIT_Y]], REL_Y, f, fps, SPRINGS.snap);
  return [x, y];
};
const DeliveryBall: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < REL_D - 10 || frame > HIT) return null;
  const bx = ballX(frame);
  const by = ballY(bx);
  const pbx = ballX(frame - 3);
  return (
    <>
      {frame >= REL_D && <SpeedTrail x={bx} y={by} px={pbx} py={ballY(pbx)} r={15} />}
      <CricketBall x={frame < REL_D ? REL_HX : bx} y={frame < REL_D ? REL_Y : by} r={15} spin={frame * 14} />
    </>
  );
};
const useRing = (c: Cues) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pos = ringPos(frame, fps, c);
  const v = Math.hypot(velocity((f) => ringPos(f, fps, c)[0], frame), velocity((f) => ringPos(f, fps, c)[1], frame));
  const dim = Math.min(0.3, (v / 70) * 0.3); // the feed dims only while the eyes jump
  const wait = frame > c.ahead && frame < LAND ? 1 + 0.06 * Math.sin((frame - c.ahead) / 5) : 1;
  const flash = Math.max(Math.exp(-Math.max(0, frame - LAND) / 10) * (frame >= LAND ? 1 : 0), Math.exp(-Math.max(0, frame - HIT) / 10) * (frame >= HIT ? 1 : 0));
  return { pos, dim, wait, flash };
};
const ShotD: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const r = useRing(c);
  const t = interpolate(frame, [T.CD, T.DE], [0, 1], ease);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam cx={900 + 150 * t} cy={700} z={1.15 + 0.25 * t}>
        <Stadium>
          <BothStumps />
          <Bowler rel={REL_D} />
          <Batter a={stance(frame)} look={[0.6, 0.4]} />
          <Svg>
            <DeliveryBall />
            <Gaze x={r.pos[0]} y={r.pos[1]} eye={BAT_EYE} r={42} s={r.wait} />
          </Svg>
        </Stadium>
      </Cam>
      <AbsoluteFill style={{ background: NB.night, opacity: r.dim }} />
      <Tag text="Jump ahead" hue="aqua" at={c.ahead + 4} out={c.spot - 4} x={960} y={90} seed={508} size={80} />
      <Tag text="Bounce spot" hue="mango" at={c.spot + 8} x={960} y={90} seed={509} size={80} />
    </AbsoluteFill>
  );
};
const ShotE: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const r = useRing(c);
  const z = interpolate(frame, [T.DE, T.EF], [2.3, 2.45], ease);
  const sp = interpolate(frame, [LAND, LAND + 16], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam cx={1090} cy={790} z={z}>
        <Stadium>
          <BothStumps />
          <Batter a={stance(frame)} look={[0.6, 0.4]} />
          <Svg>
            <Gaze x={r.pos[0]} y={r.pos[1]} eye={BAT_EYE} r={42} s={r.wait} flash={r.flash} />
            <DeliveryBall />
            <Spark x={XB} y={BOUNCE_Y} t={sp} r={50} />
          </Svg>
        </Stadium>
      </Cam>
      <Tag text="Wait for it" hue="sky" at={c.wait + 6} x={960} y={90} seed={510} size={84} />
    </AbsoluteFill>
  );
};
const batAngleF = (f: number, fps: number) => {
  const lift = spring({ frame: f - (HIT - 34), fps, config: SPRINGS.slide });
  const swing = spring({ frame: f - (HIT - 5), fps, config: SPRINGS.snap });
  return stance(f) * (1 - lift) + 22 * lift - 145 * lift + 285 * swing;
};
const ShotF: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const r = useRing(c);
  const z = interpolate(frame, [T.EF, T.FG], [1.62, 1.72], ease);
  const after = frame - HIT;
  const hx = (k: number) => HIT_X - k * 17;
  const hy = (k: number) => HIT_Y - k * 15 + 0.05 * k * k;
  const cheer = spring({ frame: frame - (HIT + 6), fps, config: SPRINGS.slide });
  const ringO = after > 0 ? Math.max(0, 1 - after / 14) : 1;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sfx at={HIT} name="impact" variant={2} gain={0.5} />
      <Cam cx={1330} cy={690} z={z}>
        <Stadium cheer={cheer}>
          <BothStumps />
          <Batter a={batAngleF(frame, fps)} happy={after > 8} look={after > 0 ? [0.8, -0.8] : [0.6, 0.4]} />
          <Svg>
            <Gaze x={r.pos[0]} y={r.pos[1]} eye={BAT_EYE} r={42} s={r.wait} flash={r.flash} o={ringO} />
            <DeliveryBall />
            {after >= 0 && after < 60 && (
              <>
                <SpeedTrail x={hx(after)} y={hy(after)} px={hx(after - 3)} py={hy(after - 3)} r={15} />
                <CricketBall x={hx(after)} y={hy(after)} r={15} spin={frame * 20} />
              </>
            )}
            <Spark x={HIT_X - 8} y={HIT_Y} t={interpolate(frame, [HIT, HIT + 14], [0, 1], clamp)} r={44} />
          </Svg>
        </Stadium>
      </Cam>
      <Tag text="Best in the world" hue="mango" at={c.best + 6} out={c.notWatching - 4} x={700} y={90} seed={511} size={80} />
      <Tag text="Not watching the ball" hue="rose" at={c.notWatching + 6} x={700} y={90} seed={512} size={76} />
    </AbsoluteFill>
  );
};

/* ─────────────── G · replay: watching the future ─────────────── */
const ballXG = (f: number) => 600 + (f - T.FG) * 2.4;
const ShotG: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [T.FG, T.GH], [1.3, 1.38], ease);
  const cx = 1010;
  const cy = 720;
  const bx = ballXG(frame);
  const by = ballY(bx);
  const g = popIn(frame, fps, c.future - 8);
  const ring = popIn(frame, fps, T.FG + 6);
  const pulse = 1 + 0.06 * Math.sin(frame / 5);
  const [kx, ky] = camClamp(cx, cy, z);
  const sx = (x: number) => 960 + (x - kx) * z;
  const sy = (y: number) => 540 + (y - ky) * z;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam cx={cx} cy={cy} z={z}>
        <Stadium>
          <AbsoluteFill style={{ background: alpha(NB.lilac.light, 0.3) }} />
          <BothStumps />
          <Person {...CRICKET.bowler} x={REL_X + 90} y={PITCH_Y} size={PS} pose="idle" expression="neutral" pupil={[0.6, 0]} seed="bowler" />
          <Batter a={stance(frame)} look={[0.6, 0.4]} />
          <Svg>
            <Gaze x={XB} y={BOUNCE_Y} eye={BAT_EYE} r={42} s={ring.scale * pulse} o={ring.opacity} />
            <Ghost x={XB} y={BOUNCE_Y} r={15} s={g.scale * 1.3} o={g.opacity} />
            <SpeedTrail x={bx} y={by} px={ballXG(frame - 3)} py={ballY(ballXG(frame - 3))} r={15} />
            <CricketBall x={bx} y={by} r={15} spin={frame * 14} />
          </Svg>
        </Stadium>
      </Cam>
      <Tag text="The ball" hue="rose" at={T.FG + 10} x={sx(bx)} y={sy(by) - 130} seed={513} size={52} />
      <Tag text="Watching the future" hue="mango" at={c.future + 4} x={sx(XB)} y={sy(BOUNCE_Y) + 70} seed={514} size={68} />
    </AbsoluteFill>
  );
};

/* ─────────────── H · her street: you do this too ─────────────── */
const GIRL_Y = GROUND + 132;
const ShotH: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [T.GH - PRE, T.HI], [1, 1.06], ease);
  const w0 = T.GH + 12;
  const k = spring({ frame: frame - w0, fps, config: { damping: 22, stiffness: 40, mass: 1 } });
  const x = -180 + 1180 * k;
  const moving = frame > w0 && k < 0.97;
  const d = useDart([[-100, 0.5], [c.allDay - 10, -0.7], [c.allDay + 24, 0.6], [T.HI - 30, 0]]);
  const sw = Math.sin(frame / 6);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "960px 640px" }}>
        <StreetSet>
          <Person {...GIRL} x={x} y={GIRL_Y} size={470} pose={moving ? "strap" : "idle"} stride={moving ? sw * (1 - k * 0.6) : 0} lean={moving ? 5 : 0} hairSwing={moving ? Math.sin((frame - 3) / 6) * 6 : 0} backpack={NB.magenta} expression="happy" pupil={[d.g, 0]} eyeSquash={d.squash} seed="girl" />
        </StreetSet>
      </AbsoluteFill>
      <Tag text="You do this too" hue="sky" at={c.too + 6} out={c.allDay - 4} x={760} y={120} seed={515} size={80} />
      <Tag text="All day long" hue="mango" at={c.allDay + 6} x={760} y={120} seed={516} size={84} />
    </AbsoluteFill>
  );
};
const girlHeadH = (): P => [1000 + 20, GIRL_Y - 430];

/* ─────────────── I · curb, cup, crowd ─────────────── */
const CW = 540;
const CH = 620;
const CARD_X = [340, 960, 1580];
const CARD_Y = 140;
const Card: React.FC<{ i: number; at: number; bg: string; children: React.ReactNode }> = ({ i, at, bg, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = popIn(frame, fps, at);
  if (p.opacity <= 0) return null;
  const m = microLife(frame, i * 40);
  return (
    <div style={{ position: "absolute", left: CARD_X[i] - CW / 2, top: CARD_Y, width: CW, height: CH, transform: `translateY(${m.y * 0.6}px) rotate(${m.rot * 0.4}deg) scale(${p.scale})`, opacity: p.opacity }}>
      <div style={{ position: "absolute", left: 10, top: 18, width: CW, height: CH, borderRadius: 40, background: alpha(NB.plum.deep, 0.18) }} />
      <div style={{ position: "absolute", left: -14, top: -14, width: CW + 28, height: CH + 28, borderRadius: 48, background: NB.cream.light }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: CW, height: CH, borderRadius: 34, overflow: "hidden", background: bg }}>{children}</div>
    </div>
  );
};
const CSvg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={CW} height={CH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {children}
  </svg>
);
/** the girl's eye in card coords (kid: eye ≈ x + 32u, y − 546u) */
const kidEye = (x: number, y: number, size: number, flip = false): P => [x + (flip ? -1 : 1) * 32 * (size / 600), y - 546 * (size / 600)];
/** a gaze ring that jumps from her eye to a target on `at` (snap) and flashes at `hit` */
const useCardGaze = (eye: P, target: P, at: number, hit: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: frame - at, fps, config: SPRINGS.snap });
  const p = popIn(frame, fps, at - 2);
  return {
    x: eye[0] + (target[0] - eye[0]) * k,
    y: eye[1] + (target[1] - eye[1]) * k,
    s: p.scale,
    o: p.opacity,
    flash: frame >= hit ? Math.exp(-(frame - hit) / 10) : 0,
  };
};
const CardCurb: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const S = 300;
  const SIDE = 470;
  const ROADY = 506;
  const walkIn = spring({ frame: frame - (T.HI - 20), fps, config: SPRINGS.slide });
  const stepAt = c.curb - 14;
  const st = spring({ frame: frame - stepAt, fps, config: SPRINGS.slide });
  const x = 50 + 160 * walkIn + 170 * st;
  const hop = Math.sin(Math.min(1, st) * Math.PI) * 18;
  const y = SIDE + (ROADY - SIDE) * st - hop;
  const moving = (walkIn > 0.02 && walkIn < 0.95) || (st > 0.02 && st < 0.95);
  const g = useCardGaze(kidEye(x, y, S), [400, ROADY], c.step - 2, stepAt + 20);
  return (
    <>
      <CSvg>
        <rect x={0} y={0} width={CW} height={CH} fill={mix(NB.yellow.light, NB.mint.light, 0.5)} />
        <rect x={-20} y={300} width={260} height={180} rx={60} fill={NB.leaf.base} />
        <rect x={180} y={340} width={220} height={140} rx={60} fill={NB.leaf.deep} />
        <rect x={360} y={320} width={220} height={160} rx={60} fill={NB.leaf.base} />
        {/* sidewalk (raised) and road */}
        <rect x={0} y={SIDE} width={300} height={CH} fill={NB.periwinkle.base} />
        <rect x={0} y={SIDE} width={300} height={12} fill={NB.periwinkle.light} />
        <rect x={286} y={SIDE} width={16} height={ROADY - SIDE + 6} fill={NB.cream.base} />
        <rect x={300} y={ROADY} width={260} height={CH} fill={mix(NB.periwinkle.deep, NB.violet.base, 0.35)} />
        <rect x={340} y={580} width={90} height={12} rx={6} fill={NB.yellow.base} />
      </CSvg>
      <Person {...GIRL} x={x} y={y} size={S} pose={moving ? "walk" : "idle"} stride={moving ? Math.sin(frame / 5) : 0} expression={frame > stepAt + 24 ? "happy" : "curious"} pupil={[0.6, frame > c.step ? 0.7 : 0]} seed="gc1" />
      <CSvg>
        <Gaze x={g.x} y={g.y} eye={kidEye(x, y, S)} r={34} s={g.s} o={g.o} flat={0.45 + 0.55 * (1 - Math.min(1, Math.abs(g.y - ROADY) < 2 ? 1 : 0))} flash={g.flash} w={0.8} />
      </CSvg>
    </>
  );
};
const CardCup: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const S = 340;
  const u = S / 600;
  const FL = 540;
  const gx = 150;
  const reachAt = c.cup - 14;
  const reaching = frame >= reachAt;
  const lean = 6 * spring({ frame: frame - reachAt, fps, config: SPRINGS.pop });
  const hand: P = [gx + 242 * u, FL - 462 * u];
  const MUG: P = [hand[0] + 30, hand[1] + 26];
  const g = useCardGaze(kidEye(gx, FL, S), [MUG[0], MUG[1] - 20], c.reach - 2, reachAt + 6);
  const lift = reaching ? 6 * spring({ frame: frame - (reachAt + 10), fps, config: SPRINGS.pop }) : 0;
  return (
    <>
      <CSvg>
        <rect x={0} y={0} width={CW} height={CH} fill={NB.pink.light} />
        <rect x={60} y={70} width={150} height={110} rx={20} fill={NB.cream.light} />
        <rect x={60} y={70} width={150} height={110} rx={20} fill="none" stroke={NB.pink.base} strokeWidth={10} />
        <rect x={0} y={FL} width={CW} height={CH} fill={NB.lilac.base} />
        {/* counter */}
        <rect x={MUG[0] - 60} y={MUG[1] + 22} width={320} height={FL - MUG[1] - 22} fill={NB.cream.base} />
        <rect x={MUG[0] - 60} y={MUG[1] + 22} width={20} height={FL - MUG[1] - 22} fill={NB.cream.deep} />
        <rect x={MUG[0] - 74} y={MUG[1] + 10} width={340} height={22} rx={10} fill={NB.orange.light} />
        {/* mug */}
        <g transform={`translate(0 ${-lift})`}>
          <path d={`M${MUG[0] + 18},${MUG[1] - 14} q26,0 26,16 q0,16 -26,16`} stroke={NB.orange.deep} strokeWidth={9} fill="none" />
          <rect x={MUG[0] - 22} y={MUG[1] - 30} width={44} height={50} rx={10} fill={NB.orange.base} />
          <rect x={MUG[0] - 22} y={MUG[1] - 30} width={14} height={50} rx={7} fill={shadeOf(NB.orange, 0.2)} />
          <path d={`M${MUG[0] + 8},${MUG[1] - 22} L${MUG[0] + 8},${MUG[1] + 8}`} stroke={alpha(NB.cream.light, 0.8)} strokeWidth={5} strokeLinecap="round" />
          {[0, 1].map((k) => (
            <path key={k} d={`M${MUG[0] - 6 + k * 14},${MUG[1] - 44 - ((frame / 2 + k * 9) % 18)} q6,-10 0,-20`} stroke={alpha(NB.cream.light, 0.8)} strokeWidth={5} strokeLinecap="round" fill="none" />
          ))}
        </g>
      </CSvg>
      <Person {...GIRL} x={gx} y={FL} size={S} pose={reaching ? "armOut" : "idle"} lean={lean} expression={reaching ? "happy" : "curious"} pupil={[0.7, frame > c.reach ? 0.5 : 0]} seed="gc2" />
      <CSvg>
        <Gaze x={g.x} y={g.y} eye={kidEye(gx, FL, S)} r={38} s={g.s * (frame > reachAt + 20 ? 1 - Math.min(1, (frame - reachAt - 20) / 12) : 1)} o={g.o} flash={g.flash} w={0.8} />
      </CSvg>
    </>
  );
};
const CardCrowd: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const BACK = 530;
  const FRONT = 596;
  const dodgeAt = c.dodge + 14;
  const dg = spring({ frame: frame - dodgeAt, fps, config: SPRINGS.slide });
  const gx = 40 + Math.max(0, frame - T.HI) * 0.8 + 60 * dg;
  const gy = BACK + (FRONT - BACK) * dg;
  const gs = 290 + 24 * dg;
  const mx = 620 - Math.max(0, frame - T.HI) * 1.4;
  const target: P = [gx + 150, FRONT];
  const g = useCardGaze(kidEye(gx, gy, gs), target, c.dodge - 2, dodgeAt + 22);
  return (
    <>
      <CSvg>
        <rect x={0} y={0} width={CW} height={CH} fill={NB.lilac.light} />
        <rect x={20} y={200} width={160} height={320} rx={18} fill={NB.lilac.base} />
        <rect x={210} y={140} width={140} height={380} rx={18} fill={mix(NB.lilac.base, NB.violet.light, 0.4)} />
        <rect x={380} y={230} width={180} height={290} rx={18} fill={NB.lilac.base} />
        {[0, 1, 2].map((k) => [0, 1, 2, 3].map((r) => <rect key={`${k}${r}`} x={40 + k * 180 + 10} y={240 + r * 60} width={34} height={30} rx={8} fill={alpha(NB.cream.light, 0.6)} />))}
        <rect x={0} y={500} width={CW} height={CH} fill={NB.periwinkle.base} />
        <rect x={0} y={500} width={CW} height={10} fill={NB.periwinkle.light} />
      </CSvg>
      <Person skin={NB.skinLight} hair="bob" hairTone={{ light: "#E0A060", base: "#B8743A", deep: "#7A4420" }} top="hoodie" topTone={NB.cyan} bottomTone={NB.plum} x={470 - (frame - T.HI) * 0.5} y={BACK - 6} size={270} pose="walk" stride={Math.sin(frame / 6)} dim={0.45} dimTo={NB.lilac.base} flip seed="cw1" />
      <Person skin={NB.skinMedium} hair="short" hairTone={{ light: "#4A2A2A", base: "#2E1616", deep: "#1C0C0C" }} top="sweater" topTone={NB.blue} bottomTone={NB.violet} shoeTone={NB.orange} x={mx} y={BACK} size={330} pose="walk" stride={Math.sin(frame / 5)} flip seed="cw2" />
      <Person {...GIRL} x={gx} y={gy} size={gs} pose="walk" stride={Math.sin(frame / 5)} lean={4} expression={frame > dodgeAt + 20 ? "happy" : "curious"} pupil={[0.6, frame > c.dodge ? 0.5 : 0]} seed="gc3" />
      <CSvg>
        <Gaze x={g.x} y={g.y} eye={kidEye(gx, gy, gs)} r={34} s={g.s} o={g.o * (frame > dodgeAt + 40 ? Math.max(0, 1 - (frame - dodgeAt - 40) / 12) : 1)} flat={g.y > FRONT - 4 ? 0.45 : 1} flash={g.flash} w={0.8} />
      </CSvg>
    </>
  );
};
const ShotI: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [T.HI - PRE, T.IJ], [1, 1.05], ease);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `linear-gradient(180deg, ${NB.mint.light} 0%, ${NB.mint.base} 100%)` }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "960px 470px" }}>
        <Card i={0} at={T.HI - 24} bg={NB.mint.light}>
          <CardCurb c={c} />
        </Card>
        <Card i={1} at={T.HI - 18} bg={NB.pink.light}>
          <CardCup c={c} />
        </Card>
        <Card i={2} at={T.HI - 12} bg={NB.lilac.light}>
          <CardCrowd c={c} />
        </Card>
      </AbsoluteFill>
      <Tag text="Step off a curb" hue="sky" at={c.step + 6} x={340} y={830} seed={517} size={56} />
      <Tag text="Reach for a cup" hue="mango" at={c.reach + 6} x={960} y={830} seed={518} size={56} />
      <Tag text="Dodge a crowd" hue="rose" at={c.dodge + 6} x={1580} y={830} seed={519} size={56} />
    </AbsoluteFill>
  );
};

/* ─────────────── J · the forecast: prediction shown as the present ─────────────── */
const GIRL_X = 1250;
const TL = { x0: 300, x1: 1620, y: 250 };
const Pin: React.FC<{ x: number; color: { light: string; base: string; deep: string }; s: number; h?: number; dashed?: boolean; glow?: number }> = ({ x, color, s, h = 62, dashed, glow = 0 }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${TL.y}) scale(${s})`}>
      {glow > 0 && <circle cy={-h - 12} r={44 + 20 * glow} fill={alpha(NB.yellow.light, 0.5 * glow)} />}
      <rect x={-5} y={-h} width={10} height={h} rx={5} fill={color.deep} />
      {dashed ? (
        <circle cy={-h - 12} r={26} fill={alpha(color.light, 0.6)} stroke={color.deep} strokeWidth={6} strokeDasharray="9 7" />
      ) : (
        <>
          <circle cy={-h - 12} r={26} fill={color.base} />
          <circle cx={-8} cy={-h - 20} r={8} fill={alpha(color.light, 0.95)} />
        </>
      )}
    </g>
  ) : null;
const ShotJ: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [T.IJ - PRE, T.JK], [1, 1.06], ease);
  const d = useDart([[-100, 0.2], [T.IJ + 40, 0.7], [c.showing + 10, 0.1], [c.present - 30, -0.4], [c.present + 10, 0.3]]);
  const track = popIn(frame, fps, T.IJ - 20);
  const pNow = popIn(frame, fps, T.IJ - 14);
  const pEye = popIn(frame, fps, T.IJ - 8);
  const pPred = popIn(frame, fps, c.forecast + 10);
  const nowX = interpolate(frame, [T.IJ - PRE, T.JK], [960, 1300]);
  const eyeX = nowX - 190;
  const merge = interpolate(frame, [c.present - 6, c.present + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const glow = merge * (0.8 + 0.2 * Math.sin(frame / 6));
  // constant forecast: arcs keep hopping from the eyes' pin forward onto "now"
  const hops: React.ReactNode[] = [];
  for (let k = 0; k < 8; k++) {
    const h0 = c.forecast - 10 + k * 30;
    const t = interpolate(frame, [h0, h0 + 22], [0, 1], clamp);
    if (t <= 0 || t >= 1) continue;
    const xa = eyeX;
    const xb = nowX;
    const pts: string[] = [];
    for (let q = 0; q <= 16; q++) {
      const tt = (q / 16) * t;
      const x = xa + (xb - xa) * tt;
      const y = TL.y - 90 - Math.sin(tt * Math.PI) * 80;
      pts.push(`${q ? "L" : "M"}${x},${y}`);
    }
    hops.push(<path key={k} d={pts.join(" ")} stroke={NB.yellow.base} strokeWidth={7} strokeDasharray="14 10" strokeLinecap="round" fill="none" opacity={t < 0.8 ? 1 : (1 - t) * 5} />);
  }
  const eye: P = [GIRL_X + 32 * (470 / 600), GIRL_Y - 546 * (470 / 600)];
  // the prediction is shown to her: a dashed line drops from the prediction pin to her eye
  const drop = interpolate(frame, [c.showing - 4, c.showing + 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  // in screen coords: the timeline is not zoomed, the street is
  const ex = 1100 + (eye[0] - 1100) * z;
  const ey = 400 + (eye[1] - 400) * z;
  const top: P = [nowX, TL.y - 62 - 12 - 120];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "1100px 400px" }}>
        <StreetSet>
          <Person {...GIRL} x={GIRL_X} y={GIRL_Y} size={470} pose="idle" backpack={NB.magenta} expression={frame > c.present ? "happy" : "curious"} pupil={[d.g, -0.2]} eyeSquash={d.squash} seed="girl" />
        </StreetSet>
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${track.scale})`, transformOrigin: `960px ${TL.y}px`, opacity: track.opacity }}>
        <Svg>
          <rect x={TL.x0 + 6} y={TL.y - 2} width={TL.x1 - TL.x0} height={22} rx={11} fill={alpha(NB.plum.deep, 0.2)} />
          <rect x={TL.x0} y={TL.y - 10} width={TL.x1 - TL.x0} height={22} rx={11} fill={NB.cream.light} />
          {new Array(18).fill(0).map((_, i) => (
            <rect key={i} x={TL.x0 + 40 + i * 72 - ((frame * 1.8) % 72)} y={TL.y - 6} width={6} height={14} rx={3} fill={NB.lilac.deep} />
          ))}
          {drop > 0 && <path d={`M${top[0]},${top[1] + 60} L${top[0] + (ex - top[0]) * drop},${top[1] + 60 + (ey - top[1] - 60) * drop}`} stroke={NB.yellow.base} strokeWidth={7} strokeDasharray="14 10" strokeLinecap="round" opacity={1 - merge * 0.5} />}
          {hops}
          <Pin x={eyeX} color={NB.magenta} s={pEye.scale} />
          <Pin x={nowX} color={NB.yellow} s={pNow.scale} glow={glow} />
          <Pin x={nowX} color={NB.yellow} s={pPred.scale} h={182} dashed glow={glow * 0.6} />
          <g stroke={NB.plum.base} strokeWidth={6} strokeLinecap="round" opacity={pEye.opacity}>
            <path d={`M${eyeX},${TL.y + 26} L${eyeX},${TL.y + 40} L${nowX},${TL.y + 40} L${nowX},${TL.y + 26}`} fill="none" />
          </g>
        </Svg>
        <div style={{ position: "absolute", left: nowX + 120, top: TL.y - 236, transform: "translateX(-50%)" }}>
          <Label text="Prediction" hue="mango" in={c.forecast + 16} size={40} />
        </div>
        <div style={{ position: "absolute", left: nowX + 30, top: TL.y + 56, transform: "translateX(-10%)" }}>
          <Label text="Now" hue="mango" in={T.IJ + 10} size={38} />
        </div>
        <div style={{ position: "absolute", left: eyeX - 30, top: TL.y + 56, transform: "translateX(-90%)" }}>
          <Label text="Eyes" hue="rose" in={T.IJ + 16} size={38} />
        </div>
      </AbsoluteFill>
      <Tag text="Constant forecast" hue="sky" at={c.forecast + 6} out={c.present - 6} x={560} y={480} seed={520} size={72} />
      <Tag text="As if it's now" hue="mango" at={c.present + 8} x={560} y={480} seed={521} size={76} />
    </AbsoluteFill>
  );
};

/* ─────────────── K · her face: the eyes never hold still ─────────────── */
const ShotK: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const d = useDart([[-100, 0.3], [T.JK + 6, -0.7], [T.JK + 26, 0.75], [T.JK + 46, -0.45], [T.JK + 66, 0.6], [c.wish - 10, -0.3], [T.KL - 42, 0]]);
  const uneasy = frame >= c.wish - 6 && frame < T.KL - 40;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.lilac.light} 0%, ${mix(NB.lilac.base, NB.pink.light, 0.4)} 100%)`, overflow: "hidden" }}>
      <Push s={T.JK} e={T.KL + 20} to={1.05} ox="47%" oy="48%">
        <Person {...GIRL} x={900} y={2700} size={2400} pose="idle" expression={uneasy ? "uneasy" : "curious"} pupil={[d.g, 0]} eyeSquash={d.squash} eyesOpen={frame > T.KL - 40} shadow={false} seed="girlCU" />
      </Push>
    </AbsoluteFill>
  );
};
const DiveIntoEye: React.FC<{ a: React.ReactNode; b: React.ReactNode }> = ({ a, b }) => {
  const frame = useCurrentFrame();
  const e = eyeAt(frame);
  const z = interpolate(frame, [T.JK, T.KL + 20], [1, 1.05], ease);
  const x = 0.47 * 1920 + (e.x - 0.47 * 1920) * z;
  const y = 0.48 * 1080 + (e.y - 0.48 * 1080) * z;
  return <DiveZoom at={T.KL} x={x} y={y} maxScale={160} a={a} b={b} />;
};

/* ─────────────── L · hold still: no jumps, no blindness, no editing ─────────────── */
const EYE_L = { x: 960, y: 450, r: 250 };
const ICONS = [960 - 440, 960, 960 + 440];
const ICON_Y = 800;
const JumpIcon: React.FC = () => (
  <g>
    <circle r={70} fill={NB.cyan.light} />
    <path d="M-40,18 Q0,-50 40,18" stroke={NB.cyan.deep} strokeWidth={12} strokeLinecap="round" fill="none" />
    <path d="M24,4 L42,22 L50,-4" stroke={NB.cyan.deep} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <circle cx={-40} cy={22} r={9} fill={NB.cyan.deep} />
  </g>
);
const BlindIcon: React.FC = () => (
  <g>
    <circle r={70} fill={NB.violet.light} />
    <ellipse rx={44} ry={26} fill={NB.cream.light} />
    <circle r={16} fill={NB.violet.deep} />
    <path d="M-48,0 Q0,-44 48,0 L48,-40 L-48,-40Z" fill={NB.violet.base} />
    <path d="M-46,0 Q0,-30 46,0" stroke={NB.violet.deep} strokeWidth={6} fill="none" />
  </g>
);
const EditIcon: React.FC = () => (
  <g>
    <circle r={70} fill={NB.yellow.light} />
    <g transform="translate(-960 -540)">
      <Patch x={960} y={540} w={80} h={66} r={-8} />
    </g>
  </g>
);
const ShotL: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = T.KL + 20;
  const bg = popIn(frame, fps, start + 2);
  const eyeO = interpolate(frame, [start - 2, start + 6], [0, 1], clamp);
  const settle = interpolate(frame, [start, start + 16], [1.06, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const z = interpolate(frame, [T.KL, END], [1, 1.07], ease);
  const tremble = 0.012 * Math.sin(frame * 1.7) + 0.008 * Math.sin(frame * 2.9 + 1);
  const holdK = interpolate(frame, [c.hold - 10, c.hold + 10], [0, 1], clamp);
  const cues = [c.noJumps, c.noBlind, c.noEdit];
  const icons = [<JumpIcon key="j" />, <BlindIcon key="b" />, <EditIcon key="e" />];
  return (
    <AbsoluteFill style={{ background: NB.plum.deep, overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: bg.opacity }}>
        <LightBlob x={960} y={500} r={1150 * Math.min(1, bg.scale)} color={NB.violet.base} opacity={0.95} />
      </AbsoluteFill>
      <Svg>
        {new Array(12).fill(0).map((_, i) => {
          const p = popIn(frame, fps, cascade(i, start + 6, 4));
          const m = microLife(frame, i * 23);
          return <circle key={i} cx={rndRange("s10m" + i, 60, 1860)} cy={rndRange("s10n" + i, 60, 1020) + m.y * 2} r={(5 + (i % 3) * 4) * p.scale} fill={[NB.pink.light, NB.cyan.light, NB.yellow.light][i % 3]} opacity={0.45 * p.opacity} />;
        })}
      </Svg>
      <AbsoluteFill style={{ transform: `scale(${z * settle})`, transformOrigin: `${EYE_L.x}px ${EYE_L.y}px`, opacity: eyeO }}>
        <EyeBall cx={EYE_L.x} cy={EYE_L.y} r={EYE_L.r} gaze={tremble} lids={1} />
        {/* hold still: a thin cream ring closes around the iris */}
        {holdK > 0 && (
          <Svg>
            <circle cx={EYE_L.x} cy={EYE_L.y} r={EYE_L.r * (0.62 + 0.3 * (1 - holdK))} stroke={alpha(NB.cyan.deep, 0.85 * holdK)} strokeWidth={8} strokeDasharray="16 12" fill="none" />
          </Svg>
        )}
      </AbsoluteFill>
      <Svg>
        {ICONS.map((ix, i) => {
          const p = popIn(frame, fps, cues[i] - 6);
          if (p.opacity <= 0) return null;
          const strike = interpolate(frame, [cues[i] + 10, cues[i] + 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          const m = microLife(frame, i * 31);
          return (
            <g key={i} transform={`translate(${ix} ${ICON_Y + m.y}) scale(${p.scale})`} opacity={p.opacity}>
              <g opacity={1 - 0.45 * strike}>{icons[i]}</g>
              {strike > 0 && <path d={`M-62,62 L${-62 + 124 * strike},${62 - 124 * strike}`} stroke={NB.magenta.base} strokeWidth={16} strokeLinecap="round" />}
            </g>
          );
        })}
      </Svg>
      <Tag text="Hold still" hue="sky" at={c.hold + 8} x={400} y={300} seed={522} size={84} />
      <Tag text="No jumps" hue="aqua" at={c.noJumps + 4} x={ICONS[0]} y={ICON_Y + 92} seed={523} size={50} />
      <Tag text="No blindness" hue="orchid" at={c.noBlind + 4} x={ICONS[1]} y={ICON_Y + 92} seed={524} size={50} />
      <Tag text="No editing" hue="mango" at={c.noEdit + 4} x={ICONS[2]} y={ICON_Y + 92} seed={525} size={50} />
    </AbsoluteFill>
  );
};

/* ─────────────── the scene: shots chained by transitions ─────────────── */
const S10: SceneComponent = () => {
  const c: Cues = {
    cheats: useCue("cheats again"),
    predicts: useCue("predicts"),
    batters: useCue("cricket batters"),
    remarkable: useCue("remarkable"),
    follow: useCue("follow the ball"),
    smoothly: useCue("smoothly"),
    ahead: useCue("jump ahead"),
    spot: useCue("spot"),
    wait: useCue("wait for it"),
    best: useCue("best players"),
    notWatching: useCue("watching the ball"),
    future: useCue("the future"),
    too: useCue("this too"),
    allDay: useCue("all day long"),
    step: useCue("step off"),
    curb: useCue("curb"),
    reach: useCue("reach for"),
    cup: useCue("cup"),
    dodge: useCue("dodge"),
    forecast: useCue("forecast"),
    showing: useCue("showing you"),
    present: useCue("present"),
    wish: useCue("wish"),
    hold: useCue("hold still"),
    noJumps: useCue("No jumps"),
    noBlind: useCue("No blindness"),
    noEdit: useCue("No editing"),
  };
  const za = zA(T.AB);
  const head = girlHeadH();
  const zh = interpolate(T.HI, [T.GH - PRE, T.HI], [1, 1.06], ease);
  return (
    <AbsoluteFill style={{ background: NB.mint.base }}>
      <IrisWipe
        at={T.AB}
        color={NB.cyan.base}
        x={960 + (A2[0] - 960) * za}
        y={540 + (A2[1] - 540) * za}
        a={<ShotA c={c} />}
        b={
          <WhipSlide
            at={T.BC}
            a={<ShotB c={c} />}
            b={
              <Cut
                at={T.CD}
                a={<ShotC c={c} />}
                b={
                  <Cut
                    at={T.DE}
                    a={<ShotD c={c} />}
                    b={
                      <Cut
                        at={T.EF}
                        a={<ShotE c={c} />}
                        b={
                          <Cut
                            at={T.FG}
                            a={<ShotF c={c} />}
                            b={
                              <WhipSlide
                                at={T.GH}
                                a={<ShotG c={c} />}
                                b={
                                  <IrisWipe
                                    at={T.HI}
                                    color={NB.yellow.base}
                                    x={960 + (head[0] - 960) * zh}
                                    y={640 + (head[1] - 640) * zh}
                                    a={<ShotH c={c} />}
                                    b={<WhipSlide at={T.IJ} a={<ShotI c={c} />} b={<Cut at={T.JK} a={<ShotJ c={c} />} b={<DiveIntoEye a={<ShotK c={c} />} b={<ShotL c={c} />} />} />} />}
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
S10.enter = "cut";
export default S10;
