/**
 * S09 — Snapshots, catching a ball, living in the past (6:00–6:48). Plan: ../plans/S09.md. House style v3.
 * Shots: A her street breaks into real snapshots, stitched, gaps filled with memory + guesswork → (cut) B she wonders
 * → (whip) C her view: patchy, jumpy, full of holes → (iris from the hole) D stadium: a fielder catches a ball
 * → (cut) E her face: "it gets worse" → (dive into her pupil) F eye → nerve → brain, processing → (whip) G stopwatch
 * 0.1 s → (iris) H her view: a car she sees vs where it is now → (cut) I timeline: living in the past → (cut) J VIEWER
 * "already happened?" → (whip) K stadium: bowler runs in → (cut) L the ball travels 4 m in 0.1 s → (whip) M the batter
 * swings at where he saw the ball and misses.
 */
import { Sfx } from "../../../kit/sound";
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, mix, NB, SPRINGS, shadeOf } from "../../../kit/theme";
import { cascade, microLife, popIn, rndRange, velocity } from "../../../kit/motion";
import { DiveZoom, IrisWipe, WhipSlide } from "../../../kit/transitions";
import { LightBlob } from "../../../kit/atmosphere";
import { BigNumber, Label } from "../../../kit/shapes/ui";
import { isSpeaking, useCue, useScene } from "../../../kit/sync";
import { SceneComponent } from "../../../kit/video";
import { Bat, Brain, CRICKET, CricketBall, Cut, eyeAt, GIRL, GROUND, Patch, Person, PITCH_Y, Push, Stadium, StreetSet, Stumps, STUMPS_BAT, STUMPS_BOWL, PX_PER_M, Tag, useDart } from "../parts";

/* transition frames (scene frames) */
const T = { AB: 330, BC: 500, CD: 700, DE: 845, EF: 975, FG: 1280, GH: 1480, HI: 1690, IJ: 1885, JK: 2200, KL: 2360, LM: 2630 } as const;
const PRE = 30;
const END = 2861;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };

type Cues = Record<string, number>;
type P = [number, number];
type Circ = { x: number; y: number; r: number };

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
const circleMask = (pts: Circ[]) =>
  pts
    .filter((p) => p.r > 0.5)
    .map((p) => `radial-gradient(circle ${p.r}px at ${p.x}px ${p.y}px, #000 97%, transparent 100%)`)
    .join(", ");
const bez = (p: P[], t: number): P => {
  const u = 1 - t;
  return [u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0], u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1]];
};
const Masked: React.FC<{ mask: string; children: React.ReactNode }> = ({ mask, children }) => <AbsoluteFill style={{ WebkitMaskImage: mask, maskImage: mask }}>{children}</AbsoluteFill>;

/* ─────────────── the girl in her street ─────────────── */
const GIRL_X = 1250;
const GIRL_Y = GROUND + 132;

/* ─────────────── A · real snapshots, stitched with memory and guesswork ─────────────── */
// S08-H ended with these gold patches over the street: they shrink away first (continuity)
const PATCHES_S08 = [
  { x: 1180, y: 150, w: 300, h: 200, r: -5 },
  { x: 470, y: 420, w: 300, h: 240, r: 3 },
  { x: 140, y: 430, w: 250, h: 320, r: -3 },
  { x: 1620, y: 300, w: 260, h: 220, r: 4 },
  { x: 820, y: 650, w: 240, h: 280, r: -4 },
  { x: 1030, y: 450, w: 220, h: 240, r: 5 },
  { x: 300, y: 820, w: 380, h: 150, r: 2 },
  { x: 1600, y: 660, w: 220, h: 280, r: -2 },
  { x: 640, y: 990, w: 420, h: 120, r: -2 },
  { x: 1800, y: 860, w: 230, h: 170, r: -4 },
  { x: 1620, y: 1010, w: 340, h: 110, r: 3 },
];
// the real snapshots: her, the mansion, the big tree, the lamp, the sun (set coords)
const CARDS = [
  { x0: 1080, y0: 500, x1: 1420, y1: 1040, r: 4, dx: 40, dy: -24 },
  { x0: 360, y0: 280, x1: 830, y1: 700, r: -5, dx: -26, dy: -34 },
  { x0: -30, y0: 330, x1: 320, y1: 780, r: -4, dx: -36, dy: 14 },
  { x0: 1470, y0: 350, x1: 1710, y1: 880, r: 5, dx: 36, dy: 24 },
  { x0: 1330, y0: 10, x1: 1800, y1: 290, r: -4, dx: 24, dy: -24 },
];
const GRID: { x: number; y: number; d: number; mem: boolean; sweep: number }[] = (() => {
  const out: { x: number; y: number; d: number; mem: boolean; sweep: number }[] = [];
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 7; col++) {
      const x = -60 + col * 340;
      const y = -40 + row * 290;
      out.push({ x, y, d: Math.hypot(x - 960, y - 540), mem: (row + col) % 2 === 0, sweep: (x + 60) / 2100 });
    }
  return out;
})();
const stitchPts = (cd: (typeof CARDS)[number]) => {
  const pts: P[] = [];
  const step = 46;
  const { x0, y0, x1, y1 } = cd;
  for (let x = x0 + step / 2; x < x1; x += step) pts.push([x, y0]);
  for (let y = y0 + step / 2; y < y1; y += step) pts.push([x1, y]);
  for (let x = x1 - step / 2; x > x0; x -= step) pts.push([x, y1]);
  for (let y = y1 - step / 2; y > y0; y -= step) pts.push([x0, y]);
  return pts;
};
const ShotA: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [0, T.AB], [1.04, 1.1], ease);
  const d = useDart([[-100, -0.4], [70, 0.3], [c.memory - 6, -0.3], [c.guess + 30, 0.2]]);
  const street = (
    <StreetSet>
      <Person {...GIRL} x={GIRL_X} y={GIRL_Y} size={470} pose="idle" backpack={NB.magenta} expression="happy" pupil={[d.g, 0]} eyeSquash={d.squash} seed="girl" />
    </StreetSet>
  );
  const split = c.snap - 6;
  // the full picture drops away (centre out) as the snapshots lift
  const full = GRID.map((g) => ({ x: g.x, y: g.y, r: 255 * (1 - Math.min(1, spring({ frame: frame - (split + (g.d / 1100) * 22), fps, config: SPRINGS.snap }))) }));
  const fullMask = circleMask(full);
  const mem = GRID.filter((g) => g.mem).map((g) => ({ x: g.x, y: g.y, r: 270 * popIn(frame, fps, c.memory - 6 + g.sweep * 26).scale }));
  const gss = GRID.filter((g) => !g.mem).map((g) => ({ x: g.x, y: g.y, r: 270 * popIn(frame, fps, c.guess - 6 + g.sweep * 26).scale }));
  const memMask = circleMask(mem);
  const gssMask = circleMask(gss);
  const lift = Math.max(0, spring({ frame: frame - split, fps, config: SPRINGS.pop }) - spring({ frame: frame - (c.stitched - 8), fps, config: SPRINGS.slide }));
  const border = popIn(frame, fps, split);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `radial-gradient(ellipse at 50% 40%, ${NB.lilac.light} 0%, ${NB.lilac.base} 100%)` }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${GIRL_X}px 640px` }}>
        {/* the gaps: guesswork (lilac, hatched) and memory (gold) */}
        {gssMask && (
          <Masked mask={gssMask}>
            {street}
            <AbsoluteFill style={{ background: alpha(NB.lilac.light, 0.45) }} />
            <svg width={1920} height={1080} style={{ position: "absolute" }}>
              <defs>
                <pattern id="s09hatch" width={26} height={26} patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                  <rect x={0} y={0} width={7} height={26} fill={alpha(NB.lilac.deep, 0.5)} />
                </pattern>
              </defs>
              <rect x={0} y={0} width={1920} height={1080} fill="url(#s09hatch)" />
            </svg>
          </Masked>
        )}
        {memMask && (
          <Masked mask={memMask}>
            {street}
            <AbsoluteFill style={{ background: alpha(NB.yellow.base, 0.42) }} />
          </Masked>
        )}
        {/* the full picture (until it drops away) */}
        {frame < split ? <AbsoluteFill>{street}</AbsoluteFill> : fullMask ? <Masked mask={fullMask}>{street}</Masked> : null}
        {/* the real snapshots */}
        {frame >= split &&
          CARDS.map((cd, i) => {
            const cx = (cd.x0 + cd.x1) / 2;
            const cy = (cd.y0 + cd.y1) / 2;
            const B = 14 * border.scale;
            const pts = stitchPts(cd);
            return (
              <AbsoluteFill key={i} style={{ transform: `translate(${cd.dx * lift}px, ${cd.dy * lift}px) rotate(${cd.r * lift}deg) scale(${1 - 0.05 * lift})`, transformOrigin: `${cx}px ${cy}px` }}>
                <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
                  <rect x={cd.x0 - B + 14 * lift} y={cd.y0 - B + 20 * lift} width={cd.x1 - cd.x0 + 2 * B} height={cd.y1 - cd.y0 + 2 * B} rx={16} fill={alpha(NB.plum.deep, 0.25 * lift)} />
                  <rect x={cd.x0 - B} y={cd.y0 - B} width={cd.x1 - cd.x0 + 2 * B} height={cd.y1 - cd.y0 + 2 * B} rx={16} fill={NB.cream.light} opacity={border.opacity} />
                </svg>
                <AbsoluteFill style={{ clipPath: `inset(${cd.y0}px ${1920 - cd.x1}px ${1080 - cd.y1}px ${cd.x0}px round 8px)` }}>{street}</AbsoluteFill>
                {/* gold stitches sew the card into the picture */}
                <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
                  {pts.map(([sx, sy], k) => {
                    const at = c.stitched - 4 + (k / pts.length) * 40 + i * 3;
                    const p = popIn(frame, fps, at);
                    if (p.opacity <= 0) return null;
                    const s = 11 * p.scale;
                    return (
                      <g key={k} opacity={p.opacity} stroke={NB.yellow.deep} strokeWidth={6} strokeLinecap="round">
                        <path d={`M${sx - s},${sy - s} L${sx + s},${sy + s} M${sx - s},${sy + s} L${sx + s},${sy - s}`} />
                      </g>
                    );
                  })}
                </svg>
              </AbsoluteFill>
            );
          })}
        {/* S08's patches leave first */}
        {frame < split && (
          <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
            {PATCHES_S08.map((pt, i) => {
              const s = 1 - spring({ frame: frame - cascade(i, 4, 2), fps, config: SPRINGS.snap });
              return s > 0.01 ? <Patch key={i} {...pt} s={s} /> : null;
            })}
          </svg>
        )}
      </AbsoluteFill>
      <Tag text="Real snapshots" hue="sky" at={c.snap + 8} out={c.memory - 8} x={720} y={40} seed={401} size={72} />
      <Tag text="Memory" hue="mango" at={c.memory + 4} out={c.guess - 6} x={720} y={40} seed={402} size={76} />
      <Tag text="Guesswork" hue="orchid" at={c.guess + 4} x={720} y={40} seed={403} size={76} />
    </AbsoluteFill>
  );
};

/* ─────────────── B · she wonders: a fair question ─────────────── */
const ShotB: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [T.AB, T.BC], [1.5, 1.57], ease);
  const d = useDart([[-100, 0.3], [c.fair - 12, -0.8], [c.fair + 30, 0.7], [T.BC - 40, -0.2]]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${GIRL_X}px 720px` }}>
        <StreetSet>
          <Person {...GIRL} x={GIRL_X} y={GIRL_Y} size={470} pose="think" backpack={NB.magenta} expression="curious" pupil={[d.g, -0.35]} eyeSquash={d.squash} seed="girl" />
        </StreetSet>
      </AbsoluteFill>
      <Tag text="Fair question" hue="sky" at={c.fair + 6} x={640} y={150} seed={404} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── C · her view: patchy, jumpy, full of holes ─────────────── */
const G0: P = [980, 600];
const GZ: P[] = [[560, 470], [1560, 520], [1180, 640]];
const HOLE_C = { x: 1510, y: 600, r: 120 };
const PATCHES_C = [
  { x: 560, y: 380, w: 280, h: 220, r: -4 },
  { x: 180, y: 560, w: 240, h: 260, r: 3 },
  { x: 1240, y: 170, w: 300, h: 180, r: 5 },
  { x: 1700, y: 760, w: 240, h: 220, r: -3 },
  { x: 860, y: 900, w: 360, h: 140, r: 2 },
  { x: 1000, y: 470, w: 220, h: 200, r: -5 },
];
const GazeRing: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
    <circle cx={x} cy={y} r={150 * s + 12} stroke={alpha(NB.cyan.light, 0.35)} strokeWidth={20} fill="none" />
    <circle cx={x} cy={y} r={150 * s} stroke={NB.cyan.light} strokeWidth={7} fill="none" />
  </svg>
);
const zC = (frame: number) => interpolate(frame, [T.BC - PRE, T.CD], [1.04, 1.1], ease);
const ShotC: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = zC(frame);
  const jumps = [c.jumpy - 6, c.jumpy + 22, c.jumpy + 50];
  const fx = (f: number) => springKeys(jumps.map((j, i) => [j, GZ[i][0]] as [number, number]), G0[0], f, fps, SPRINGS.snap);
  const fy = (f: number) => springKeys(jumps.map((j, i) => [j, GZ[i][1]] as [number, number]), G0[1], f, fps, SPRINGS.snap);
  const v = Math.hypot(velocity(fx, frame), velocity(fy, frame));
  const dim = Math.min(0.3, (v / 70) * 0.3); // the feed dims only while the eye jumps (partial, < 3 per second)
  const ring = popIn(frame, fps, T.BC + 8);
  const hole = popIn(frame, fps, c.holes - 4);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "960px 540px" }}>
        <StreetSet />
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          <defs>
            <radialGradient id="s09hole">
              <stop offset="0%" stopColor={NB.night} />
              <stop offset="70%" stopColor={NB.dusk} />
              <stop offset="100%" stopColor={NB.violet.base} />
            </radialGradient>
          </defs>
          {PATCHES_C.map((pt, i) => {
            const p = popIn(frame, fps, cascade(i, c.patchy - 4, 4));
            return p.opacity > 0 ? <Patch key={i} {...pt} s={p.scale} o={p.opacity} /> : null;
          })}
          {hole.opacity > 0 && (
            <g opacity={hole.opacity}>
              <circle cx={HOLE_C.x} cy={HOLE_C.y} r={HOLE_C.r * hole.scale} fill="url(#s09hole)" />
              <circle cx={HOLE_C.x} cy={HOLE_C.y} r={(HOLE_C.r + 8) * hole.scale} stroke={NB.magenta.base} strokeWidth={8} strokeDasharray="18 12" fill="none" />
            </g>
          )}
        </svg>
        <GazeRing x={fx(frame)} y={fy(frame)} s={ring.scale} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: NB.night, opacity: dim }} />
      <Tag text="Patchy" hue="mango" at={c.patchy + 4} out={c.jumpy - 4} x={960} y={50} seed={405} size={80} />
      <Tag text="Jumpy" hue="aqua" at={c.jumpy + 4} out={c.holes - 6} x={960} y={50} seed={406} size={80} />
      <Tag text="Full of holes" hue="rose" at={c.holes + 6} x={960} y={50} seed={407} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── D · stadium: a fielder catches the ball ─────────────── */
const FX = 1150;
const FY = 1020;
const FS = 470;
const ShotD: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [T.CD - PRE, T.DE], [1.0, 1.07], ease);
  const u = FS / 600;
  const catchAt = c.catch + 26;
  const back = spring({ frame: frame - (T.CD + 4), fps, config: SPRINGS.slide });
  const x = FX + 70 - 70 * back; // shuffles back under the ball
  const up = frame >= catchAt - 20;
  const caught = frame >= catchAt;
  const hand: P = [x - 254 * u - 6, FY - 482 * u];
  const t = interpolate(frame, [catchAt - 50, catchAt], [0, 1], clamp);
  const dip = caught ? 14 * Math.exp(-(frame - catchAt) / 7) : 0;
  const bx = caught ? hand[0] : 520 + (hand[0] - 520) * t;
  const by = caught ? hand[1] + dip : -80 + (hand[1] + 80) * t * t;
  const cheer = spring({ frame: frame - (catchAt + 4), fps, config: SPRINGS.slide });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sfx at={catchAt} name="impact-soft" gain={0.55} />
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${FX}px 620px` }}>
        <Stadium cheer={cheer}>
          <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
            <Stumps x={STUMPS_BOWL} />
            <Stumps x={STUMPS_BAT} />
          </svg>
          <Person {...CRICKET.fielder} x={x} y={FY} size={FS} pose={up ? "armOut" : frame < T.CD + 36 ? "walk" : "idle"} stride={Math.sin(frame / 6) * 0.6 * (1 - back)} expression={caught ? "happy" : "curious"} look={[0, -0.5]} pupil={[0.5, -0.9]} flip seed="fielder" />
          <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
            {t > 0 && !caught && <SpeedTrail x={bx} y={by} px={520 + (hand[0] - 520) * Math.max(0, t - 0.06)} py={-80 + (hand[1] + 80) * Math.max(0, t - 0.06) ** 2} r={20} />}
            {t > 0 && <CricketBall x={bx} y={by} r={20} spin={caught ? 0 : frame * 14} />}
          </svg>
        </Stadium>
      </AbsoluteFill>
      <Tag text="Catch a ball?" hue="sky" at={c.catch + 8} x={640} y={130} seed={408} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── E · her face: it gets worse ─────────────── */
const ShotE: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const d = useDart([[-100, 0.2], [c.worse - 8, -0.7], [c.worse + 30, 0.6], [T.EF - 44, 0]]);
  // the dive needs the "curious" head tilt (eyeAt) and a centred pupil at the end
  const uneasy = frame < T.EF - 40;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${mix(NB.yellow.light, NB.mint.light, 0.45)} 0%, ${NB.mint.base} 100%)`, overflow: "hidden" }}>
      <Push s={T.DE} e={T.EF + 20} to={1.05} ox="47%" oy="48%">
        <Person {...GIRL} x={900} y={2700} size={2400} pose="idle" expression={uneasy ? "uneasy" : "curious"} pupil={[d.g, 0]} eyeSquash={d.squash} eyesOpen={frame > T.EF - 40} shadow={false} seed="girlCU" />
      </Push>
      <Tag text="It gets worse" hue="rose" at={c.worse + 6} x={1480} y={220} seed={409} size={76} />
    </AbsoluteFill>
  );
};
const DiveIntoEye: React.FC<{ a: React.ReactNode; b: React.ReactNode }> = ({ a, b }) => {
  const frame = useCurrentFrame();
  const e = eyeAt(frame);
  const z = interpolate(frame, [T.DE, T.EF + 20], [1, 1.05], ease);
  const x = 0.47 * 1920 + (e.x - 0.47 * 1920) * z;
  const y = 0.48 * 1080 + (e.y - 0.48 * 1080) * z;
  return <DiveZoom at={T.EF} x={x} y={y} maxScale={160} a={a} b={b} />;
};

/* ─────────────── F · eye → optic nerve → brain, processing ─────────────── */
const EYE = { x: 700, y: 540 };
const R_SC = 287;
const R_RET = 266;
const DISC_A = 10;
const polar = (r: number, deg: number): P => [EYE.x + r * Math.cos((deg * Math.PI) / 180), EYE.y + r * Math.sin((deg * Math.PI) / 180)];
const DISC = polar(R_RET, DISC_A);
const BRAIN = { x: 1600, y: 470, s: 0.85 };
const NERVE: P[] = [DISC, [1150, 660], [1360, 720], [1470, 590]];
const arcPath = (r: number, a0: number, a1: number) => {
  const [x0, y0] = polar(r, a0);
  const [x1, y1] = polar(r, a1);
  return `M${x0},${y0} A${r},${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${x1},${y1}`;
};
const EyeSection: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const beam = interpolate(frame, [c.light - 2, c.light + 34], [-260, 980], { ...clamp, easing: Easing.out(Easing.cubic) });
  const hit = c.light + 26;
  const ping = interpolate(frame, [hit, hit + 26], [0, 1], clamp);
  const spot = polar(R_RET, 0);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
      <defs>
        <clipPath id="s09beam">
          <rect x={-400} y={0} width={beam + 400} height={1080} />
        </clipPath>
      </defs>
      {/* inside of the eye: clear jelly */}
      <circle cx={EYE.x} cy={EYE.y} r={R_SC} fill={mix(NB.cyan.light, NB.cream.light, 0.55)} />
      <path d={`M${EYE.x + 120},${EYE.y + 250} A${R_SC - 20},${R_SC - 20} 0 0 0 ${EYE.x + 255},${EYE.y + 80}`} stroke={alpha(NB.cyan.base, 0.25)} strokeWidth={40} strokeLinecap="round" fill="none" />
      {/* light coming in: through the cornea and lens onto the back of the eye */}
      <g clipPath="url(#s09beam)">
        <path d={`M-260,330 L400,430 L400,650 L-260,750Z`} fill={NB.yellow.light} opacity={0.75} />
        <path d={`M400,430 L520,500 L${spot[0] - 6},520 L${spot[0] - 6},560 L520,580 L400,650Z`} fill={alpha(NB.yellow.light, 0.6)} />
        {new Array(8).fill(0).map((_, i) => {
          const px = ((frame * 9 + i * 140) % 1160) - 240;
          const py = 540 + Math.sin(i * 2.1) * (px < 400 ? 150 * (1 - (px + 260) / 1320) : 40 * (1 - (px - 400) / 560));
          return <circle key={i} cx={px} cy={py} r={7} fill={NB.cream.light} opacity={0.8} />;
        })}
      </g>
      {/* sclera */}
      <path d={arcPath(R_SC, -140, 140)} stroke={NB.cream.base} strokeWidth={28} strokeLinecap="round" fill="none" />
      <path d={arcPath(R_SC + 6, 20, 138)} stroke={NB.cream.deep} strokeWidth={14} strokeLinecap="round" fill="none" />
      <path d={arcPath(R_SC + 4, -130, -70)} stroke={alpha(NB.cream.light, 0.95)} strokeWidth={8} strokeLinecap="round" fill="none" />
      <path d={`M${DISC[0]},${DISC[1]} L${polar(R_SC + 20, DISC_A + 2)[0]},${polar(R_SC + 20, DISC_A + 2)[1]}`} stroke={NB.yellow.base} strokeWidth={62} fill="none" />
      {/* retina */}
      <path d={arcPath(R_RET, -125, DISC_A - 6)} stroke={NB.magenta.base} strokeWidth={20} strokeLinecap="round" fill="none" />
      <path d={arcPath(R_RET, DISC_A + 6, 125)} stroke={NB.magenta.base} strokeWidth={20} strokeLinecap="round" fill="none" />
      <path d={arcPath(R_RET - 11, -120, DISC_A - 7)} stroke={NB.magenta.light} strokeWidth={5} strokeLinecap="round" fill="none" />
      <ellipse cx={DISC[0] - 4} cy={DISC[1]} rx={14} ry={34} fill={NB.yellow.light} transform={`rotate(${DISC_A} ${DISC[0] - 4} ${DISC[1]})`} />
      {/* cornea, iris, lens */}
      <path d={`M${polar(R_SC, 140)[0]},${polar(R_SC, -140)[1]} A215,215 0 0 0 ${polar(R_SC, 140)[0]},${polar(R_SC, 140)[1]}`} fill={alpha(NB.cyan.light, 0.55)} stroke={NB.cyan.base} strokeWidth={14} strokeLinecap="round" />
      <path d="M392,450 Q384,400 410,370" stroke={alpha(NB.cream.light, 0.9)} strokeWidth={8} strokeLinecap="round" fill="none" />
      <rect x={486} y={372} width={18} height={112} rx={9} fill={NB.cyan.deep} />
      <rect x={486} y={596} width={18} height={112} rx={9} fill={NB.cyan.deep} />
      <ellipse cx={540} cy={540} rx={36} ry={98} fill={alpha(NB.cyan.base, 0.7)} />
      <ellipse cx={530} cy={510} rx={12} ry={40} fill={alpha(NB.cream.light, 0.7)} />
      <path d={arcPath(R_SC - 34, -128, -96)} stroke={alpha(NB.cream.light, 0.8)} strokeWidth={14} strokeLinecap="round" fill="none" />
      {/* the light lands on the retina */}
      {ping > 0 && ping < 1 && <circle cx={spot[0]} cy={spot[1]} r={20 + 70 * ping} stroke={NB.yellow.light} strokeWidth={12 * (1 - ping)} fill="none" opacity={1 - ping} />}
    </svg>
  );
};
const camF = (frame: number, fps: number, c: Cues) => {
  const push = interpolate(frame, [T.EF, T.FG], [1, 1.06], ease);
  return {
    cx: springKeys([[c.signal - 26, 1080], [c.brain - 30, 1340]], 760, frame, fps),
    cy: springKeys([[c.brain - 30, 500]], 540, frame, fps),
    z: springKeys([[c.signal - 26, 0.98], [c.brain - 30, 1.22]], 1.35, frame, fps) * push,
  };
};
const ShotF: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = T.EF + 20;
  const glow = popIn(frame, fps, start + 2);
  const settle = interpolate(frame, [start, start + 14], [1.05, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const eyeO = interpolate(frame, [start - 2, start + 4], [0, 1], clamp);
  const cam = camF(frame, fps, c);
  const nPath = `M${NERVE[0][0]},${NERVE[0][1]} C${NERVE[1][0]},${NERVE[1][1]} ${NERVE[2][0]},${NERVE[2][1]} ${NERVE[3][0]},${NERVE[3][1]}`;
  const s0 = c.signal - 6;
  const tS = interpolate(frame, [s0, c.brain + 2], [0, 1], ease);
  const arrived = interpolate(frame, [c.brain - 4, c.brain + 14], [0, 1], clamp);
  const proc = popIn(frame, fps, c.processed - 6);
  return (
    <AbsoluteFill style={{ background: NB.plum.deep, overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: glow.opacity }}>
        <LightBlob x={960} y={540} r={1150 * Math.min(1, glow.scale)} color={NB.violet.base} opacity={0.95} />
      </AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {new Array(12).fill(0).map((_, i) => {
          const p = popIn(frame, fps, cascade(i, start + 6, 4));
          const m = microLife(frame, i * 23);
          return <circle key={i} cx={rndRange("s9m" + i, 60, 1860)} cy={rndRange("s9n" + i, 60, 1020) + m.y * 2} r={(5 + (i % 3) * 4) * p.scale} fill={[NB.pink.light, NB.cyan.light, NB.yellow.light][i % 3]} opacity={0.5 * p.opacity} />;
        })}
      </svg>
      <AbsoluteFill style={{ transform: `translate(${960 - cam.cx * cam.z}px, ${540 - cam.cy * cam.z}px) scale(${cam.z})`, transformOrigin: "0 0" }}>
        {/* brain + nerve stay outside the eye's pop-in */}
        <Brain cx={BRAIN.x} cy={BRAIN.y} s={BRAIN.s} glow={0.35 + 0.45 * arrived} />
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          <path d={nPath} transform="translate(0 10)" stroke={shadeOf(NB.yellow, 0.25)} strokeWidth={60} strokeLinecap="round" fill="none" />
          <path d={nPath} stroke={NB.yellow.base} strokeWidth={60} strokeLinecap="round" fill="none" />
          <path d={nPath} transform="translate(0 -14)" stroke={alpha(NB.yellow.light, 0.9)} strokeWidth={12} strokeLinecap="round" fill="none" />
          {/* the signal pulse with its trail */}
          {frame >= s0 &&
            frame < c.brain + 16 &&
            [5, 4, 3, 2, 1, 0].map((k) => {
              const tt = Math.max(0, tS - k * 0.025);
              const [x, y] = bez(NERVE, 0.04 + 0.94 * tt);
              const o = interpolate(frame, [s0, s0 + 6, c.brain + 4, c.brain + 16], [0, 1, 1, 0], clamp);
              return <circle key={k} cx={x} cy={y} r={k === 0 ? 24 : 18 - k * 2.4} fill={k === 0 ? NB.cream.light : NB.cyan.light} opacity={o * (k === 0 ? 1 : 0.75 - k * 0.12)} />;
            })}
          {/* processing: a loading ring spins around the brain */}
          {proc.opacity > 0 && (
            <g opacity={proc.opacity} transform={`translate(${BRAIN.x} ${BRAIN.y}) scale(${proc.scale}) rotate(${frame * 5})`}>
              <circle r={265} stroke={alpha(NB.cream.light, 0.2)} strokeWidth={22} fill="none" />
              <path d="M0,-265 A265,265 0 1 1 -265,0" stroke={NB.cream.light} strokeWidth={16} strokeLinecap="round" strokeDasharray="70 34" fill="none" />
            </g>
          )}
        </svg>
        <AbsoluteFill style={{ transform: `scale(${settle})`, transformOrigin: `${EYE.x}px ${EYE.y}px`, opacity: eyeO }}>
          <EyeSection c={c} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Tag text="Light hits eye" hue="mango" at={c.light + 12} out={c.signal - 6} x={560} y={110} seed={410} size={72} />
      <Tag text="Signal travels" hue="aqua" at={c.signal + 8} out={c.processed - 6} x={960} y={880} seed={411} size={72} />
      <Tag text="Processing" hue="rose" at={c.processed + 6} x={560} y={300} seed={412} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── G · stopwatch: a tenth of a second ─────────────── */
const SW = { x: 960, y: 600, r: 280 };
const Stopwatch: React.FC<{ a: number; done: number }> = ({ a, done }) => {
  const { x, y, r } = SW;
  const rim = 40;
  const pt = (deg: number, rr: number): P => [x + rr * Math.sin((deg * Math.PI) / 180), y - rr * Math.cos((deg * Math.PI) / 180)];
  const [wx, wy] = pt(Math.max(0.01, a), r - 6);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
      <ellipse cx={x} cy={y + r + rim + 40} rx={r * 1.05} ry={30} fill={alpha(NB.plum.deep, 0.2)} />
      {/* crown + side button */}
      <rect x={x - 26} y={y - r - rim - 60} width={52} height={70} rx={12} fill={NB.violet.deep} />
      <rect x={x - 70} y={y - r - rim - 104} width={140} height={54} rx={22} fill={NB.orange.base} />
      <rect x={x - 70} y={y - r - rim - 104} width={140} height={18} rx={9} fill={NB.orange.light} />
      <g transform={`rotate(45 ${x} ${y})`}>
        <rect x={x - 22} y={y - r - rim - 40} width={44} height={50} rx={12} fill={NB.violet.base} />
      </g>
      {/* rim: base, shadow crescent, lit arc */}
      <circle cx={x} cy={y} r={r + rim} fill={NB.violet.base} />
      <path d={`M${x + (r + rim) * 0.98},${y - (r + rim) * 0.2} A${r + rim},${r + rim} 0 0 1 ${x - (r + rim) * 0.6},${y + (r + rim) * 0.8} A${r + rim * 0.6},${r + rim * 0.6} 0 0 0 ${x + (r + rim) * 0.98},${y - (r + rim) * 0.2}Z`} fill={shadeOf(NB.violet, 0.2)} />
      <path d={`M${x - (r + rim * 0.5) * 0.86},${y - (r + rim * 0.5) * 0.5} A${r + rim * 0.5},${r + rim * 0.5} 0 0 1 ${x + (r + rim * 0.5) * 0.2},${y - (r + rim * 0.5) * 0.98}`} stroke={alpha(NB.violet.light, 0.9)} strokeWidth={14} strokeLinecap="round" fill="none" />
      {/* face */}
      <circle cx={x} cy={y} r={r} fill={NB.cream.light} />
      <path d={`M${x + r * 0.9},${y + r * 0.42} A${r},${r} 0 0 1 ${x - r * 0.4},${y + r * 0.92} A${r * 1.1},${r * 1.1} 0 0 0 ${x + r * 0.9},${y + r * 0.42}Z`} fill={NB.cream.deep} />
      {/* the swept tenth of a second */}
      {a > 0.2 && <path d={`M${x},${y} L${x},${y - r + 6} A${r - 6},${r - 6} 0 0 1 ${wx},${wy}Z`} fill={alpha(NB.yellow.base, 0.85)} />}
      {new Array(50).fill(0).map((_, i) => {
        const big = i % 5 === 0;
        const lit = i === 5 && done > 0;
        return <rect key={i} x={x - (big ? 6 : 3)} y={y - r + 14} width={big ? 12 : 6} height={big ? 40 : 20} rx={3} fill={lit ? mix(NB.violet.base, NB.orange.base, done) : big ? NB.violet.base : NB.lilac.base} transform={`rotate(${i * 7.2} ${x} ${y})`} />;
      })}
      {/* hand */}
      <g transform={`rotate(${a} ${x} ${y})`}>
        <rect x={x - 9} y={y - r * 0.86} width={18} height={r * 0.86 + 50} rx={9} fill={NB.orange.base} />
      </g>
      <circle cx={x} cy={y} r={26} fill={NB.orange.deep} />
      <circle cx={x - 6} cy={y - 6} r={9} fill={NB.orange.light} />
      <path d={`M${x - r * 0.68},${y - r * 0.38} Q${x - r * 0.5},${y - r * 0.72} ${x - r * 0.12},${y - r * 0.8}`} stroke={alpha(NB.cream.light, 0.95)} strokeWidth={r * 0.06} strokeLinecap="round" fill="none" />
    </svg>
  );
};
const zG = (frame: number) => interpolate(frame, [T.FG - PRE, T.GH], [1, 1.07], ease);
const ShotG: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = zG(frame);
  const land = c.tenth + 16;
  const sweep = interpolate(frame, [c.takes - 6, land], [0, 36], ease);
  const wob = frame > land ? 2.5 * Math.exp(-(frame - land) / 8) * Math.sin((frame - land) / 2.2) : 0;
  const done = interpolate(frame, [land - 4, land + 8], [0, 1], clamp);
  const pop = popIn(frame, fps, T.FG - PRE + 4);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `radial-gradient(ellipse at 50% 50%, ${NB.pink.light} 0%, ${NB.pink.base} 75%, ${mix(NB.pink.base, NB.magenta.base, 0.5)} 100%)` }}>
      <AbsoluteFill style={{ transform: `scale(${z * pop.scale})`, transformOrigin: `${SW.x}px ${SW.y}px`, opacity: pop.opacity }}>
        <Stopwatch a={sweep + wob} done={done} />
      </AbsoluteFill>
      <Tag text="Takes time" hue="orchid" at={c.takes + 6} x={960} y={30} seed={413} size={72} />
      <div style={{ position: "absolute", left: 1600, top: 470, transform: "translateX(-50%)" }}>
        <BigNumber from={0.1} to={0.1} decimals={1} suffix=" s" start={c.tenth + 4} end={c.tenth + 5} hue="mango" size={180} />
      </div>
    </AbsoluteFill>
  );
};

/* ─────────────── H · her view: the car she sees vs where it is now ─────────────── */
const ROAD = 912;
const CAR_Y = 1012;
const Car: React.FC<{ x: number; ghost?: boolean; o?: number }> = ({ x, ghost, o = 1 }) => {
  const body = `M-200,-40 Q-206,-112 -150,-118 L-118,-118 Q-84,-190 -40,-194 L70,-194 Q118,-190 150,-118 L176,-116 Q212,-110 208,-40 Z`;
  const spin = (x / 34) * (180 / Math.PI);
  if (ghost)
    return (
      <g transform={`translate(${x} ${CAR_Y})`} opacity={o}>
        <path d={body} fill={alpha(NB.cyan.light, 0.3)} stroke={NB.cyan.base} strokeWidth={7} strokeDasharray="18 12" strokeLinejoin="round" />
        {[-118, 128].map((wx) => (
          <circle key={wx} cx={wx} cy={-34} r={34} fill={alpha(NB.cyan.light, 0.3)} stroke={NB.cyan.base} strokeWidth={6} strokeDasharray="12 9" />
        ))}
      </g>
    );
  return (
    <g transform={`translate(${x} ${CAR_Y})`} opacity={o}>
      <ellipse cx={4} cy={0} rx={230} ry={14} fill={alpha(NB.plum.deep, 0.22)} />
      <path d={body} fill={NB.yellow.base} />
      <path d="M-204,-74 L210,-74 L208,-40 L-200,-40Z" fill={shadeOf(NB.yellow, 0.25)} />
      <path d="M-150,-108 L176,-108" stroke={NB.yellow.light} strokeWidth={10} strokeLinecap="round" />
      {/* windows */}
      <path d="M-104,-124 Q-78,-176 -44,-180 L6,-180 L6,-124Z" fill={NB.cyan.light} />
      <path d="M22,-124 L22,-180 L66,-180 Q104,-176 130,-124Z" fill={NB.cyan.light} />
      <path d="M-70,-132 L-44,-170" stroke={alpha(NB.cream.light, 0.9)} strokeWidth={8} strokeLinecap="round" />
      <ellipse cx={196} cy={-94} rx={10} ry={14} fill={NB.cream.light} />
      <rect x={-208} y={-104} width={12} height={22} rx={6} fill={NB.red.base} />
      {[-118, 128].map((wx) => (
        <g key={wx} transform={`translate(${wx} -34)`}>
          <circle r={34} fill={NB.plum.base} />
          <circle r={15} fill={NB.lilac.base} />
          <g transform={`rotate(${spin})`}>
            <rect x={-3} y={-14} width={6} height={28} rx={3} fill={NB.lilac.deep} />
          </g>
        </g>
      ))}
    </g>
  );
};
const carX = (f: number) => 200 + (f - 1530) * 6.6;
const GHOST_DX = 300;
const zH = (frame: number) => interpolate(frame, [T.GH - PRE, T.HI], [1, 1.06], ease);
const ShotH: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = zH(frame);
  const cx = carX(frame);
  const gp = popIn(frame, fps, c.everything - 6);
  const sx = (x: number) => 960 + (x - 960) * z;
  const sy = (y: number) => 700 + (y - 700) * z;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "960px 700px" }}>
        <StreetSet>
          <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
            <rect x={-200} y={ROAD} width={2320} height={300} fill={mix(NB.periwinkle.deep, NB.violet.base, 0.35)} />
            <rect x={-200} y={ROAD - 14} width={2320} height={16} fill={NB.cream.base} />
            <rect x={-200} y={ROAD + 2} width={2320} height={8} fill={alpha(NB.violet.deep, 0.3)} />
            {new Array(10).fill(0).map((_, i) => (
              <rect key={i} x={i * 240 - 100} y={1052} width={130} height={12} rx={6} fill={NB.yellow.base} />
            ))}
            {gp.opacity > 0 && (
              <g transform={`translate(${cx + GHOST_DX} ${CAR_Y}) scale(${gp.scale}) translate(${-(cx + GHOST_DX)} ${-CAR_Y})`}>
                <Car x={cx + GHOST_DX} ghost o={gp.opacity} />
              </g>
            )}
            <Car x={cx} />
          </svg>
        </StreetSet>
      </AbsoluteFill>
      <Tag text="What you see" hue="mango" at={c.everything + 2} out={c.already - 6} x={sx(cx)} y={sy(700)} seed={414} size={56} />
      <Tag text="Where it is now" hue="aqua" at={c.everything + 10} out={c.already - 6} x={sx(cx + GHOST_DX)} y={sy(800)} seed={415} size={56} />
      <Tag text="Already happened" hue="rose" at={c.already + 4} x={960} y={60} seed={416} size={84} />
    </AbsoluteFill>
  );
};

/* ─────────────── I · living a little bit in the past: a timeline ─────────────── */
const TL = { x0: 340, x1: 1580, y: 170 };
const Pin: React.FC<{ x: number; color: { light: string; base: string; deep: string }; s: number }> = ({ x, color, s }) => (
  <g transform={`translate(${x} ${TL.y}) scale(${s})`}>
    <rect x={-5} y={-62} width={10} height={62} rx={5} fill={color.deep} />
    <circle cy={-74} r={26} fill={color.base} />
    <circle cx={-8} cy={-82} r={8} fill={alpha(color.light, 0.95)} />
  </g>
);
const ShotI: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [T.HI, T.IJ], [1, 1.06], ease);
  const d = useDart([[-100, 0.6], [T.HI + 40, 0.1], [c.living - 10, -0.5], [c.past - 8, 0]]);
  const track = popIn(frame, fps, T.HI + 8);
  const pNow = popIn(frame, fps, T.HI + 14);
  const pYou = popIn(frame, fps, T.HI + 20);
  const br = popIn(frame, fps, T.HI + 30);
  const nowX = interpolate(frame, [T.HI, T.IJ], [1080, 1420]);
  const youX = nowX - 190;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${GIRL_X}px 640px` }}>
        <StreetSet>
          <Person {...GIRL} x={GIRL_X} y={GIRL_Y} size={470} pose="idle" backpack={NB.magenta} expression="curious" pupil={[d.g, 0]} eyeSquash={d.squash} seed="girl" />
        </StreetSet>
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${track.scale})`, transformOrigin: `960px ${TL.y}px`, opacity: track.opacity }}>
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          <rect x={TL.x0 + 6} y={TL.y - 2} width={TL.x1 - TL.x0} height={22} rx={11} fill={alpha(NB.plum.deep, 0.2)} />
          <rect x={TL.x0} y={TL.y - 10} width={TL.x1 - TL.x0} height={22} rx={11} fill={NB.cream.light} />
          {new Array(16).fill(0).map((_, i) => (
            <rect key={i} x={TL.x0 + 40 + i * 77.5 - ((frame * 1.8) % 77.5)} y={TL.y - 6} width={6} height={14} rx={3} fill={NB.lilac.deep} />
          ))}
          <Pin x={youX} color={NB.magenta} s={pYou.scale} />
          <Pin x={nowX} color={NB.yellow} s={pNow.scale} />
          {br.opacity > 0 && (
            <g opacity={br.opacity} stroke={NB.plum.base} strokeWidth={6} strokeLinecap="round">
              <path d={`M${youX},${TL.y + 30} L${youX},${TL.y + 44} L${nowX},${TL.y + 44} L${nowX},${TL.y + 30}`} fill="none" />
            </g>
          )}
        </svg>
        <div style={{ position: "absolute", left: nowX, top: 22, transform: "translateX(-50%)" }}>
          <Label text="Now" hue="mango" in={T.HI + 18} size={40} />
        </div>
        <div style={{ position: "absolute", left: youX, top: 22, transform: "translateX(-50%)" }}>
          <Label text="You see" hue="rose" in={T.HI + 24} size={40} />
        </div>
        <div style={{ position: "absolute", left: (nowX + youX) / 2, top: TL.y + 56, transform: "translateX(-50%)" }}>
          <Label text="0.1 s" hue="orchid" in={T.HI + 34} size={38} />
        </div>
      </AbsoluteFill>
      <Tag text="Living in the past" hue="sky" at={c.living + 4} x={620} y={330} seed={417} size={76} />
    </AbsoluteFill>
  );
};

/* ─────────────── J · VIEWER: "so everything I'm seeing right now... already happened?" ─────────────── */
const ShotJ: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const scene = useScene();
  const z = interpolate(frame, [T.IJ, T.JK], [1.55, 1.62], ease);
  const punch = interpolate(frame, [T.IJ, T.IJ + 14], [1.05, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const shocked = frame >= c.already2 - 6 && frame < c.yes - 2;
  const d = useDart([[-100, 0], [c.wait - 4, 0.4], [c.rightNow - 8, -0.85], [c.rightNow + 16, 0.85], [c.already2 - 10, 0], [c.yes + 4, -0.3]]);
  const sw = frame - (c.already2 - 6);
  return (
    <AbsoluteFill style={{ overflow: "hidden", transform: `scale(${punch})` }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${GIRL_X}px 720px` }}>
        <StreetSet>
          <Person
            {...GIRL}
            x={GIRL_X}
            y={GIRL_Y}
            size={470}
            pose={shocked ? "shocked" : "idle"}
            backpack={NB.magenta}
            expression={frame < c.yes - 2 ? "surprised" : "uneasy"}
            talking={isSpeaking(scene, frame)}
            pupil={[d.g, 0]}
            eyeSquash={d.squash}
            hairSwing={sw > 0 ? 4 * Math.exp(-sw / 14) * Math.sin(sw / 3) : 0}
            seed="girl"
          />
        </StreetSet>
      </AbsoluteFill>
      <Tag text="Already happened?" hue="rose" at={c.already2 + 12} out={c.yes - 4} x={640} y={150} seed={418} size={76} />
      <Tag text="Yes" hue="lime" at={c.yes + 4} x={640} y={150} seed={419} size={96} />
    </AbsoluteFill>
  );
};

/* ─────────────── K / L / M · the stadium: the bowler, the ball, the batter ─────────────── */
const BAT_X = 1560;
const PS = 430; // players' size
const PU = PS / 600;
const REL_X = 380; // bowler's x at release
const bowlerX = (f: number, c: Cues) => {
  const rel = c.fast - 2;
  if (f <= rel) return interpolate(f, [T.JK - 20, rel], [40, REL_X], clamp);
  return REL_X + 90 * (1 - Math.exp(-(f - rel) / 18));
};
const Bowler: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const rel = c.fast - 2;
  const x = bowlerX(frame, c);
  const releasing = frame >= rel - 10 && frame < rel + 14;
  const after = Math.max(0, frame - rel - 14);
  const strideAmp = frame < rel - 10 ? 1 : Math.exp(-after / 16);
  const walking = !releasing && strideAmp > 0.08;
  return <Person {...CRICKET.bowler} x={x} y={PITCH_Y} size={PS} pose={releasing ? "wave" : walking ? "walk" : "idle"} stride={Math.sin(frame / 5) * strideAmp} lean={walking ? 9 * strideAmp : 0} expression="neutral" pupil={[0.6, 0]} seed="bowler" />;
};
/** The batter: stance → backlift → swing (`a` = bat angle, 0 = down, + clockwise; he faces left). */
const Batter: React.FC<{ a: number; out?: boolean; look?: number }> = ({ a, out, look = -0.4 }) => {
  const swinging = a > 115 && a < 200; // the low sweep (through the ball) stays at the hip; arm out only for the follow-through
  const hand: P = swinging ? [BAT_X - 254 * PU, PITCH_Y - 482 * PU] : [BAT_X - 76 * PU, PITCH_Y - 290 * PU];
  return (
    <>
      <Person {...CRICKET.batter} x={BAT_X} y={PITCH_Y} size={PS} pose={swinging ? "armOut" : "idle"} expression={out ? "surprised" : "neutral"} pupil={[look, 0]} flip seed="batter" />
      <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
        <Bat x={hand[0]} y={hand[1]} a={a} len={230} />
      </svg>
    </>
  );
};
/* the ball's path over the pitch (set coords): released high, bounces at XB, rises toward the stumps */
const REL_Y = PITCH_Y - 546 * PU + 10;
const REL_HX = REL_X + 152 * PU;
const XB = 1150;
const ballY = (x: number) => {
  if (x <= XB) return REL_Y + (PITCH_Y - 14 - REL_Y) * Math.pow(Math.max(0, (x - REL_HX) / (XB - REL_HX)), 1.6);
  return PITCH_Y - 14 - 102 * Math.pow(Math.min(1.4, (x - XB) / (STUMPS_BAT - XB)), 0.75);
};
const ShotK: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [T.JK - PRE, T.KL], [1, 1.06], ease);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "960px 640px" }}>
        <Stadium>
          <Person {...CRICKET.fielder} x={880} y={712} size={170} pose="idle" expression="neutral" seed="f2" />
          <Person {...CRICKET.bowler} skin={NB.skinPeach} x={1290} y={700} size={160} pose="idle" expression="neutral" flip seed="f3" />
          <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
            <Stumps x={STUMPS_BOWL} />
            <Stumps x={STUMPS_BAT} />
          </svg>
          <Bowler c={c} />
          <Batter a={22 + Math.sin(frame / 12) * 5} />
        </Stadium>
      </AbsoluteFill>
      <Tag text="0.1 s matters" hue="mango" at={c.tenth2 + 8} x={960} y={110} seed={420} size={84} />
    </AbsoluteFill>
  );
};
const ballXL = (f: number, fps: number, c: Cues) => {
  const rel = c.fast - 2;
  const h0 = c.four - 2;
  const pre = Math.max(0, Math.min(f, h0) - rel);
  const post = Math.max(0, f - (h0 + 34));
  return REL_HX + pre * 2.4 + 4 * PX_PER_M * spring({ frame: f - (h0 + 8), fps, config: SPRINGS.slide }) + post * 2.4;
};
const BaseballIcon: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={17} fill={NB.cream.light} />
    <path d="M6,-16 A17,17 0 0 1 17,0 A17,17 0 0 1 6,16 A14,14 0 0 0 6,-16Z" fill={NB.cream.deep} />
    <path d="M-9,-14 Q-2,0 -9,14 M9,-14 Q2,0 9,14" stroke={NB.red.base} strokeWidth={3} fill="none" strokeDasharray="4 3" />
  </g>
);
/** A short cream speed streak behind a moving ball (from where it was 3 frames ago); nothing when it holds still. */
const SpeedTrail: React.FC<{ x: number; y: number; px: number; py: number; r: number }> = ({ x, y, px, py, r }) => {
  const dx = x - px;
  const dy = y - py;
  const len = Math.hypot(dx, dy);
  if (len < 2) return null;
  const k = Math.min(1, len / 20) * 5 * r;
  return <path d={`M${x - (dx / len) * k},${y - (dy / len) * k} L${x},${y}`} stroke={NB.cream.light} strokeWidth={r * 1.5} strokeLinecap="round" opacity={0.75} />;
};
const camL = (frame: number, fps: number, c: Cues) => ({
  cx: springKeys([[c.fast + 20, 840], [c.four - 40, 990], [c.time + 4, 1180]], 720, frame, fps),
  cy: 700,
  z: 1.45 * interpolate(frame, [T.KL, T.LM], [1, 1.05], ease),
});
const ShotL: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = camL(frame, fps, c);
  const rel = c.fast - 2;
  const bx = ballXL(frame, fps, c);
  const by = ballY(bx);
  const h0 = c.four - 2;
  const x0 = REL_HX + (h0 - rel) * 2.4;
  const x1 = x0 + 4 * PX_PER_M;
  const ry = PITCH_Y - 22; // the ruler lies on the pitch
  const grow = spring({ frame: frame - h0, fps, config: SPRINGS.slide });
  const drop = (x: number, at: number) => interpolate(frame, [at, at + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) * (ry - ballY(x));
  const prevX = ballXL(frame - 3, fps, c);
  const mark = popIn(frame, fps, h0);
  const bb = popIn(frame, fps, c.baseball - 4);
  const bbOut = 1 - spring({ frame: frame - (c.four - 18), fps, config: SPRINGS.snap });
  const sx = (x: number) => 960 + (x - cam.cx) * cam.z;
  const sy = (y: number) => 540 + (y - cam.cy) * cam.z;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${960 - cam.cx * cam.z}px, ${540 - cam.cy * cam.z}px) scale(${cam.z})`, transformOrigin: "0 0" }}>
        <Stadium>
          <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
            <Stumps x={STUMPS_BOWL} />
            <Stumps x={STUMPS_BAT} />
          </svg>
          <Bowler c={c} />
          <Batter a={22 + Math.sin(frame / 12) * 5} />
          <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
            {/* the ruler: 1 tick per metre */}
            {frame >= h0 && (
              <g>
                {/* dashed drop lines: from where the ball was, and from where it is 0.1 s later */}
                <path d={`M${x0},${ballY(x0)} L${x0},${ballY(x0) + drop(x0, h0)}`} stroke={NB.violet.base} strokeWidth={5} strokeDasharray="10 8" strokeLinecap="round" />
                <path d={`M${x1},${ry} L${x1},${ry - drop(x1, h0 + 34)}`} stroke={NB.violet.base} strokeWidth={5} strokeDasharray="10 8" strokeLinecap="round" />
                <rect x={x0 - 10} y={ry - 9} width={(4 * PX_PER_M + 20) * grow} height={18} rx={9} fill={NB.cream.light} />
                <rect x={x0 - 10} y={ry + 3} width={(4 * PX_PER_M + 20) * grow} height={6} rx={3} fill={NB.cream.deep} />
                {[0, 1, 2, 3, 4].map((i) => {
                  const p = popIn(frame, fps, h0 + 4 + i * 5);
                  return <rect key={i} x={x0 + i * PX_PER_M - 4} y={ry - 30 * p.scale} width={8} height={(i % 4 === 0 ? 46 : 32) * p.scale} rx={4} fill={NB.violet.base} opacity={p.opacity} />;
                })}
                {/* where the ball was */}
                <circle cx={x0} cy={ballY(x0)} r={17 * mark.scale} fill={alpha(NB.red.light, 0.45)} stroke={NB.violet.base} strokeWidth={4} strokeDasharray="7 5" opacity={mark.opacity} />
              </g>
            )}
            {bb.opacity > 0 && bbOut > 0.01 && <BaseballIcon x={bx + 4} y={by - 62} s={bb.scale * bbOut} />}
            {frame >= rel && <SpeedTrail x={bx} y={by} px={prevX} py={ballY(prevX)} r={15} />}
            {frame >= rel - 10 && <CricketBall x={frame < rel ? REL_HX : bx} y={frame < rel ? REL_Y : by} r={15} spin={frame * 14} />}
          </svg>
        </Stadium>
      </AbsoluteFill>
      <Tag text="Fast cricket ball" hue="rose" at={c.fast + 8} out={c.baseball - 6} x={960} y={100} seed={421} size={76} />
      <Tag text="or baseball" hue="sky" at={c.baseball + 4} out={c.four - 10} x={960} y={100} seed={422} size={76} />
      <Tag text="4 m" hue="mango" at={c.four + 6} x={sx(x0 + 2 * PX_PER_M)} y={sy(ry) + 40} seed={423} size={96} />
      <Tag text="in 0.1 s" hue="aqua" at={c.time + 2} x={sx(x0 + 2 * PX_PER_M) + 330} y={sy(ry) + 56} seed={427} size={64} />
    </AbsoluteFill>
  );
};
/* M · the batter swings at where he saw the ball */
const TA = (c: Cues) => c.always - 48; // the real ball passes the bat zone 0.1 s (4 m) before the ghost does
const BALL_V = 5;
const realX = (f: number, c: Cues) => 1500 + (f - TA(c)) * BALL_V;
const batAngle = (f: number, fps: number, c: Cues) => {
  const lift = spring({ frame: f - (TA(c) - 14), fps, config: SPRINGS.slide });
  const swing = spring({ frame: f - (c.always - 6), fps, config: SPRINGS.snap });
  return 22 + Math.sin(f / 12) * 5 * (1 - lift) - 145 * lift + 285 * swing;
};
const ShotM: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [T.LM - PRE, END], [1.75, 1.84], ease);
  const cx = 1390;
  const cy = 690;
  const hitT = TA(c) + (STUMPS_BAT - 1500) / BALL_V; // real ball reaches the stumps
  const rx = realX(frame, c);
  const after = frame - hitT;
  const ballX = after > 0 ? STUMPS_BAT + after * 3 : rx;
  const ballYv = after > 0 ? Math.min(PITCH_Y - 12, ballY(STUMPS_BAT) + after * after * 0.08) : ballY(rx);
  const gx = rx - 4 * PX_PER_M;
  const whiff = frame - (c.always + 2);
  const ghostO = whiff > 0 ? Math.max(0, 1 - whiff / 12) : 1;
  const ghostS = whiff > 0 ? 1 + whiff * 0.05 : 1;
  const a = batAngle(frame, fps, c);
  const bails: [number, number, number][] = [0, 1].map((i) => {
    if (after <= 0) return [0, 0, 0];
    const t = after;
    return [t * (3 + i * 2), -t * (7 - i) + 0.25 * t * t, t * (18 + i * 10)] as [number, number, number];
  });
  const tilt = after > 0 ? 12 * spring({ frame: after, fps, config: SPRINGS.pop }) : 0;
  const sx = (x: number) => 960 + (x - cx) * z;
  const sy = (y: number) => 540 + (y - cy) * z;
  const trail = interpolate(frame, [c.always - 3, c.always + 3, c.always + 18], [0, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sfx at={hitT} name="impact" variant={2} gain={0.45} />
      <AbsoluteFill style={{ transform: `translate(${960 - cx * z}px, ${540 - cy * z}px) scale(${z})`, transformOrigin: "0 0" }}>
        <Stadium>
          <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
            <Stumps x={STUMPS_BAT} tilt={tilt} bails={bails} />
            {/* the real ball passes behind him */}
            {ballX < 2000 && after <= 0 && <SpeedTrail x={ballX} y={ballYv} px={realX(frame - 3, c)} py={ballY(realX(frame - 3, c))} r={15} />}
            {ballX < 2000 && <CricketBall x={ballX} y={ballYv} r={15} spin={frame * 14} />}
          </svg>
          <Batter a={a} out={frame > c.always + 6} look={frame > c.always + 10 ? 0.8 : -0.4} />
          <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
            {/* what he sees: the ball 0.1 s ago */}
            {ghostO > 0 && gx > 780 && (
              <g transform={`translate(${gx} ${ballY(gx)}) scale(${ghostS})`} opacity={ghostO}>
                <circle r={17} fill={alpha(NB.red.light, 0.5)} stroke={NB.violet.base} strokeWidth={4} strokeDasharray="7 5" />
              </g>
            )}
            {/* the whoosh of the swing */}
            {trail > 0 && (
              <path d={`M${BAT_X - 76 * PU + 60},${PITCH_Y - 290 * PU - 160} A220,220 0 0 0 ${BAT_X - 76 * PU - 200},${PITCH_Y - 290 * PU + 40}`} stroke={NB.cream.light} strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.7 * trail} />
            )}
          </svg>
        </Stadium>
      </AbsoluteFill>
      <Tag text="Real ball" hue="rose" at={T.LM + 14} out={hitT - 6} x={sx(Math.min(rx, 1480))} y={sy(ballY(Math.min(rx, 1480))) + 40} seed={424} size={56} />
      <Tag text="Where you saw it" hue="orchid" at={c.saw + 2} out={c.always - 4} x={sx(Math.max(gx, 900))} y={sy(ballY(Math.max(gx, 900))) - 130} seed={425} size={56} />
      <Tag text="Always miss" hue="rose" at={c.always + 8} x={760} y={110} seed={426} size={88} />
    </AbsoluteFill>
  );
};

/* ─────────────── the scene: shots chained by transitions ─────────────── */
const S09: SceneComponent = () => {
  const c: Cues = {
    snap: useCue("real snapshots"),
    stitched: useCue("stitched"),
    memory: useCue("memory"),
    guess: useCue("guesswork"),
    fair: useCue("fair question"),
    patchy: useCue("patchy"),
    jumpy: useCue("jumpy"),
    holes: useCue("holes"),
    catch: useCue("catch a ball"),
    worse: useCue("gets worse"),
    light: useCue("Light hits"),
    signal: useCue("signal"),
    brain: useCue("brain"),
    processed: useCue("processed"),
    takes: useCue("takes time"),
    tenth: useCue("tenth"),
    everything: useCue("everything you see"),
    already: useCue("already happened"),
    living: useCue("living"),
    past: useCue("past"),
    wait: useCue("Wait"),
    rightNow: useCue("right now"),
    already2: useCue("already happened", { nth: 2 }),
    yes: useCue("Yes"),
    tenth2: useCue("tenth", { nth: 2 }),
    fast: useCue("fast cricket"),
    baseball: useCue("baseball"),
    four: useCue("four meters"),
    meters: useCue("meters"),
    time: useCue("in that time"),
    saw: useCue("saw the ball"),
    always: useCue("always miss"),
  };
  const zc = zC(T.CD);
  const zg = zG(T.GH);
  return (
    <AbsoluteFill style={{ background: NB.lilac.base }}>
      <Cut
        at={T.AB}
        a={<ShotA c={c} />}
        b={
          <WhipSlide
            at={T.BC}
            a={<ShotB c={c} />}
            b={
              <IrisWipe
                at={T.CD}
                color={NB.yellow.base}
                x={960 + (HOLE_C.x - 960) * zc}
                y={540 + (HOLE_C.y - 540) * zc}
                a={<ShotC c={c} />}
                b={
                  <Cut
                    at={T.DE}
                    a={<ShotD c={c} />}
                    b={
                      <DiveIntoEye
                        a={<ShotE c={c} />}
                        b={
                          <WhipSlide
                            at={T.FG}
                            a={<ShotF c={c} />}
                            b={
                              <IrisWipe
                                at={T.GH}
                                color={NB.cyan.light}
                                x={SW.x}
                                y={540 + (SW.y - 540) * zg}
                                a={<ShotG c={c} />}
                                b={<Cut at={T.HI} a={<ShotH c={c} />} b={<Cut at={T.IJ} a={<ShotI c={c} />} b={<WhipSlide at={T.JK} a={<ShotJ c={c} />} b={<Cut at={T.KL} a={<ShotK c={c} />} b={<WhipSlide at={T.LM} a={<ShotL c={c} />} b={<ShotM c={c} />} />} />} />} />} />}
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
S09.enter = "cut";
export default S09;
