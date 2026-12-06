/**
 * S07 — A hole in your eye: the blind spot + King Charles II (4:30–5:16). Plan: ../plans/S07.md. House style v3.
 * Shots: A hallway with S06's patches ("edit time") → (cut) B her face: "what else?" → (dive into her pupil)
 * C eyeball cut-away: optic nerve, cable to the brain, plugs into the retina → (cut) D the back wall: light sensors
 * everywhere except the plug ("None") → (iris) E her view gets a hole → (cut) F VIEWER "I have a hole in my eye?!"
 * → (whip) G top-down: one blind wedge per eye, not tiny → (cut) H across a room: a head disappears →
 * (iris) I King Charles II's court → (cut) J his view: courtiers "beheaded" by looking aside → (whip) K the test card.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, mix, NB, SPRINGS, shadeOf, Tone } from "../../../kit/theme";
import { cascade, microLife, popIn, rndRange } from "../../../kit/motion";
import { DiveZoom, IrisWipe, WhipSlide } from "../../../kit/transitions";
import { LightBlob } from "../../../kit/atmosphere";
import { isSpeaking, useCue, useScene } from "../../../kit/sync";
import { SceneComponent } from "../../../kit/video";
import { Bedroom, Brain, Cut, eyeAt, FLOOR, GIRL, HALL_CLOCK, Hallway, Person, Push, Tag, tickAngle, useDart, WallClock } from "../parts";

/* transition frames (scene frames) */
const T = { AB: 280, BC: 545, CD: 960, DE: 1140, EF: 1325, FG: 1484, GH: 1790, HI: 2095, IJ: 2350, JK: 2640 } as const;
const PRE = 30;
const END = 2780;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };

type Cues = Record<string, number>;
type P = [number, number];

const everySec = (from: number, to: number) => {
  const out: number[] = [];
  for (let f = from; f <= to; f += 60) out.push(f);
  return out;
};
/** A value that glides (slide spring) through keyed targets [frame, value]. */
const springKeys = (keys: [number, number][], base: number, f: number, fps: number) => {
  let v = base;
  let prev = base;
  for (const [at, to] of keys) {
    v += (to - prev) * spring({ frame: f - at, fps, config: SPRINGS.slide });
    prev = to;
  }
  return v;
};
const bez = (p: P[], t: number): P => {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]];
};

/* ─────────────── the hallway seen by a camera (as S05/S06) ─────────────── */
const GX = 820;
const GY = HALL_CLOCK.y + 690;
const HallView: React.FC<{ cx: number; cy: number; z: number; sec: number; ripple?: number[]; children?: React.ReactNode }> = ({ cx, cy, z, sec, ripple = [], children }) => {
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
        <WallClock cx={HALL_CLOCK.x} cy={HALL_CLOCK.y} r={HALL_CLOCK.r} sec={sec} />
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ─────────────── A · the patched hallway (continues S06-J) ─────────────── */
const PATCHES = [
  { x: HALL_CLOCK.x, y: HALL_CLOCK.y, w: 330, h: 320, r: -4 },
  { x: 250, y: 520, w: 300, h: 430, r: 3 },
  { x: 865, y: 295, w: 300, h: 240, r: 5 },
  { x: 830, y: 700, w: 300, h: 360, r: -3 },
  { x: 1660, y: 720, w: 300, h: 330, r: 4 },
  { x: 1180, y: 990, w: 420, h: 130, r: -2 },
];
const Patch: React.FC<{ x: number; y: number; w: number; h: number; r: number; s?: number; glow?: number }> = ({ x, y, w, h, r, s = 1, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill={alpha(NB.yellow.light, 0.3 + 0.35 * glow)} />
    <rect x={-w / 2 + 8} y={-h / 2 + 8} width={w - 16} height={h - 16} rx={10} fill="none" stroke={NB.yellow.deep} strokeWidth={6} strokeDasharray="16 12" strokeLinecap="round" />
    {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy], i) => (
      <g key={i} transform={`translate(${(sx * w) / 2} ${(sy * h) / 2}) rotate(${sx * sy * -40})`}>
        <rect x={-46} y={-16} width={92} height={32} rx={6} fill={alpha(NB.plum.deep, 0.15)} transform="translate(3 5)" />
        <rect x={-46} y={-16} width={92} height={32} rx={6} fill={NB.cream.base} />
        <rect x={-46} y={-16} width={92} height={10} rx={5} fill={NB.cream.light} />
      </g>
    ))}
  </g>
);
const ShotA: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = interpolate(frame, [0, T.AB], [0, 1], ease);
  const ticks = everySec(56, T.AB + 60);
  const sec = 66 + tickAngle(ticks, frame, fps);
  const bump = spring({ frame: frame - (c.editTime - 6), fps, config: SPRINGS.pop });
  const pulse = Math.sin(Math.PI * Math.min(1, bump)) * (frame < c.editTime + 40 ? 1 : 0);
  const glow = interpolate(frame, [c.editTime - 6, c.editTime + 8, c.whatElse - 30, c.whatElse], [0, 1, 1, 0.3], clamp);
  const d = useDart([[-100, 0.9], [150, -0.6], [215, 0.9]]);
  const away = frame >= 150 && frame < 215;
  return (
    <AbsoluteFill>
      <HallView cx={960 - 70 * k} cy={540 + 30 * k} z={1.08 + 0.14 * k} sec={sec} ripple={ticks}>
        <LightBlob x={HALL_CLOCK.x} y={HALL_CLOCK.y} r={320} color={NB.yellow.light} opacity={0.6 * glow} />
        <Person {...GIRL} x={GX} y={GY} size={540} pose="idle" expression="happy" look={away ? [-0.3, 0] : [0.6, -0.8]} pupil={[d.g, away ? 0.1 : -0.9]} eyeSquash={d.squash} seed="girl" />
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          {PATCHES.map((pt, i) => (
            <Patch key={i} {...pt} s={i === 0 ? 1 + 0.08 * pulse : 1} glow={i === 0 ? glow : 0} />
          ))}
        </svg>
      </HallView>
      <Tag text="Edits time" hue="mango" at={c.editTime + 4} out={c.smooth - 8} x={1500} y={760} seed={201} size={68} />
      <Tag text="Smooth story" hue="aqua" at={c.smooth} x={1500} y={760} seed={202} size={68} />
    </AbsoluteFill>
  );
};

/* ─────────────── B · her face: "what else is it editing?" ─────────────── */
const ShotB: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const d = useDart([[-100, 0.6], [c.whatElse - 6, -0.9], [c.whatElse + 26, 0.9], [c.quite - 6, 0.2], [T.BC - 50, 0]]);
  const up = frame >= c.whatElse + 26 && frame < c.quite - 6 ? -0.5 : 0;
  const uneasy = frame >= c.quite - 4 && frame < T.BC - 45;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.mint.light}, ${NB.mint.base})`, overflow: "hidden" }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {new Array(17).fill(0).map((_, i) => (
          <rect key={i} x={i * 120 - 20} y={0} width={44} height={1080} fill={alpha(NB.mint.deep, 0.16)} />
        ))}
      </svg>
      <Push s={T.AB} e={T.BC + 20} to={1.05} ox="47%" oy="48%">
        <Person {...GIRL} x={900} y={2700} size={2400} pose="idle" expression={uneasy ? "uneasy" : "curious"} pupil={[d.g, up]} eyeSquash={d.squash} eyesOpen={frame > T.BC - 40} shadow={false} seed="girlCU" />
      </Push>
      <Tag text="What else?" hue="orchid" at={c.whatElse + 6} out={c.quite - 8} x={1480} y={220} seed={203} size={72} />
      <Tag text="Quite a lot" hue="rose" at={c.quite + 2} x={1480} y={220} seed={204} size={72} />
    </AbsoluteFill>
  );
};
const DiveIntoEye: React.FC<{ a: React.ReactNode; b: React.ReactNode }> = ({ a, b }) => {
  const frame = useCurrentFrame();
  const e = eyeAt(frame);
  const z = interpolate(frame, [T.AB, T.BC + 20], [1, 1.05], ease);
  const x = 0.47 * 1920 + (e.x - 0.47 * 1920) * z;
  const y = 0.48 * 1080 + (e.y - 0.48 * 1080) * z;
  return <DiveZoom at={T.BC} x={x} y={y} maxScale={160} a={a} b={b} />;
};

/* ─────────────── C · eyeball cut-away: nerve, cable to the brain, retina ─────────────── */
const EYE = { x: 700, y: 540 };
const R_SC = 287; // sclera
const R_RET = 266; // retina
const DISC_A = 10; // degrees below the horizontal, at the back
const polar = (r: number, deg: number): P => [EYE.x + r * Math.cos((deg * Math.PI) / 180), EYE.y + r * Math.sin((deg * Math.PI) / 180)];
const DISC = polar(R_RET, DISC_A);
const NERVE: P[] = [DISC, [1200, 650], [1600, 720], [1975, 600]];
const BRAIN = { x: 2060, y: 470 };
const arcPath = (r: number, a0: number, a1: number) => {
  const [x0, y0] = polar(r, a0);
  const [x1, y1] = polar(r, a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `M${x0},${y0} A${r},${r} 0 ${large} ${a1 > a0 ? 1 : 0} ${x1},${y1}`;
};
const FIBRES = [-115, -80, -45, -15, 40, 70, 100, 120];
const EyeSection: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nerveGlow = interpolate(frame, [c.nerve - 6, c.nerve + 10, c.cable + 60, c.cable + 90], [0, 1, 1, 0.35], clamp);
  const ring = popIn(frame, fps, c.spot - 4);
  const fib = interpolate(frame, [c.plugs - 10, c.plugs + 40], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const nPath = `M${NERVE[0][0]},${NERVE[0][1]} C${NERVE[1][0]},${NERVE[1][1]} ${NERVE[2][0]},${NERVE[2][1]} ${NERVE[3][0]},${NERVE[3][1]}`;
  const sig = frame >= c.cable - 12;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
        {/* the optic nerve: a thick cable from the back of the eye to the brain */}
        <path d={nPath} transform="translate(0 12)" stroke={shadeOf(NB.yellow, 0.25)} strokeWidth={70} strokeLinecap="round" fill="none" />
        <path d={nPath} stroke={NB.yellow.base} strokeWidth={70} strokeLinecap="round" fill="none" />
        <path d={nPath} transform="translate(0 -16)" stroke={alpha(NB.yellow.light, 0.9)} strokeWidth={14} strokeLinecap="round" fill="none" />
        <path d={nPath} stroke={NB.cream.light} strokeWidth={70} strokeLinecap="round" fill="none" opacity={0.5 * nerveGlow} />
        {sig &&
          new Array(7).fill(0).map((_, i) => {
            const t = (((frame - (c.cable - 12)) * 0.011 + i / 7) % 1 + 1) % 1;
            const [x, y] = bez(NERVE, 0.06 + 0.9 * t);
            const o = interpolate(frame, [c.cable - 12, c.cable], [0, 1], clamp);
            return <circle key={i} cx={x} cy={y} r={14} fill={NB.cyan.light} opacity={o} />;
          })}
        {/* inside of the eye: clear jelly */}
        <circle cx={EYE.x} cy={EYE.y} r={R_SC} fill={mix(NB.cyan.light, NB.cream.light, 0.55)} />
        <path d={`M${EYE.x + 120},${EYE.y + 250} A${R_SC - 20},${R_SC - 20} 0 0 0 ${EYE.x + 255},${EYE.y + 80}`} stroke={alpha(NB.cyan.base, 0.25)} strokeWidth={40} strokeLinecap="round" fill="none" />
        {/* light coming in through the pupil and lens, landing on the back */}
        <path d={`M400,430 L520,500 L${polar(R_RET - 6, 0)[0]},520 L${polar(R_RET - 6, 0)[0]},560 L520,580 L400,650Z`} fill={alpha(NB.yellow.light, 0.5)} />
        {/* sclera (white wall) around the back */}
        <path d={arcPath(R_SC, -140, 140)} stroke={NB.cream.base} strokeWidth={28} strokeLinecap="round" fill="none" />
        <path d={arcPath(R_SC + 6, 20, 138)} stroke={NB.cream.deep} strokeWidth={14} strokeLinecap="round" fill="none" />
        <path d={arcPath(R_SC + 4, -130, -70)} stroke={alpha(NB.cream.light, 0.95)} strokeWidth={8} strokeLinecap="round" fill="none" />
        {/* nerve passing through the wall */}
        <path d={`M${DISC[0]},${DISC[1]} L${polar(R_SC + 20, DISC_A + 2)[0]},${polar(R_SC + 20, DISC_A + 2)[1]}`} stroke={NB.yellow.base} strokeWidth={62} fill="none" />
        {/* retina lining the back */}
        <path d={arcPath(R_RET, -125, DISC_A - 6)} stroke={NB.magenta.base} strokeWidth={20} strokeLinecap="round" fill="none" />
        <path d={arcPath(R_RET, DISC_A + 6, 125)} stroke={NB.magenta.base} strokeWidth={20} strokeLinecap="round" fill="none" />
        <path d={arcPath(R_RET - 11, -120, DISC_A - 7)} stroke={NB.magenta.light} strokeWidth={5} strokeLinecap="round" fill="none" />
        <path d={arcPath(R_RET - 11, DISC_A + 7, 120)} stroke={NB.magenta.light} strokeWidth={5} strokeLinecap="round" fill="none" />
        {/* the spot where the nerve plugs in */}
        <ellipse cx={DISC[0] - 4} cy={DISC[1]} rx={14} ry={34} fill={NB.yellow.light} transform={`rotate(${DISC_A} ${DISC[0] - 4} ${DISC[1]})`} />
        {/* fibres from the whole retina run into the plug */}
        {FIBRES.map((a, i) => {
          const len = 1000;
          return <path key={i} d={arcPath(R_RET - 18 - (i % 3) * 5, a, DISC_A + (a < DISC_A ? -2 : 2))} pathLength={len} strokeDasharray={len} strokeDashoffset={len * (1 - fib)} stroke={alpha(NB.yellow.light, 0.95)} strokeWidth={6} strokeLinecap="round" fill="none" />;
        })}
        {/* cornea, iris, lens at the front */}
        <path d={`M${polar(R_SC, 140)[0]},${polar(R_SC, -140)[1]} A215,215 0 0 0 ${polar(R_SC, 140)[0]},${polar(R_SC, 140)[1]}`} fill={alpha(NB.cyan.light, 0.55)} stroke={NB.cyan.base} strokeWidth={14} strokeLinecap="round" />
        <path d={`M392,450 Q384,400 410,370`} stroke={alpha(NB.cream.light, 0.9)} strokeWidth={8} strokeLinecap="round" fill="none" />
        <rect x={486} y={372} width={18} height={112} rx={9} fill={NB.cyan.deep} />
        <rect x={486} y={596} width={18} height={112} rx={9} fill={NB.cyan.deep} />
        <ellipse cx={540} cy={540} rx={36} ry={98} fill={alpha(NB.cyan.base, 0.7)} />
        <ellipse cx={530} cy={510} rx={12} ry={40} fill={alpha(NB.cream.light, 0.7)} />
        {/* highlight streak on the eyeball */}
        <path d={arcPath(R_SC - 34, -128, -96)} stroke={alpha(NB.cream.light, 0.8)} strokeWidth={14} strokeLinecap="round" fill="none" />
        {/* the spot ring */}
        <circle cx={DISC[0]} cy={DISC[1]} r={56 * ring.scale} stroke={NB.cream.light} strokeWidth={8} strokeDasharray="14 10" fill="none" opacity={ring.opacity} />
      </svg>
    </>
  );
};
const camC = (frame: number, fps: number, c: Cues) => ({
  cx: springKeys([[c.spot - 16, 1010], [c.cable - 24, 1330], [c.plugs - 14, 860]], 960, frame, fps),
  cy: springKeys([[c.spot - 16, 570], [c.cable - 24, 560], [c.plugs - 14, 560]], 540, frame, fps),
  z: springKeys([[c.spot - 16, 1.3], [c.cable - 24, 0.64], [c.plugs - 14, 1.65]], 1, frame, fps) * interpolate(frame, [T.BC, T.CD], [1, 1.06], ease),
});
const ShotC: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = T.BC + 20;
  const glow = popIn(frame, fps, start + 2);
  const eye = popIn(frame, fps, start + 6);
  const cam = camC(frame, fps, c);
  return (
    <AbsoluteFill style={{ background: NB.plum.deep, overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: glow.opacity }}>
        <LightBlob x={960} y={540} r={1150 * Math.min(1, glow.scale)} color={NB.violet.base} opacity={0.95} />
      </AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {new Array(12).fill(0).map((_, i) => {
          const p = popIn(frame, fps, cascade(i, start + 8, 4));
          const m = microLife(frame, i * 23);
          return <circle key={i} cx={rndRange("s7m" + i, 60, 1860)} cy={rndRange("s7n" + i, 60, 1020) + m.y * 2} r={(5 + (i % 3) * 4) * p.scale} fill={[NB.pink.light, NB.cyan.light, NB.yellow.light][i % 3]} opacity={0.5 * p.opacity} />;
        })}
      </svg>
      <AbsoluteFill style={{ transform: `translate(${960 - cam.cx * cam.z}px, ${540 - cam.cy * cam.z}px) scale(${cam.z})`, transformOrigin: "0 0" }}>
        {/* the brain stays out of the eye's pop-in (it would be pulled into view while the eye scales up) */}
        <Brain cx={BRAIN.x} cy={BRAIN.y} s={1} glow={0.45} />
        <AbsoluteFill style={{ transform: `scale(${eye.scale})`, transformOrigin: `${EYE.x}px ${EYE.y}px`, opacity: eye.opacity }}>
          <EyeSection c={c} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Tag text="Back of the eye" hue="rose" at={c.back + 4} out={c.nerve - 10} x={1350} y={150} seed={205} size={64} />
      <Tag text="Optic nerve" hue="mango" at={c.nerve + 2} out={c.cable - 14} x={1400} y={860} seed={206} size={68} />
      <Tag text="Cable to brain" hue="aqua" at={c.cable + 8} out={c.plugs - 10} x={1000} y={860} seed={207} size={64} />
      <Tag text="Retina" hue="rose" at={c.retina} x={620} y={150} seed={208} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── D · the back wall: light sensors everywhere… except the plug ─────────────── */
const WALL = 800;
const TIP = 660;
const PEGS = new Array(19).fill(0).map((_, i) => 80 + i * 98).filter((x) => Math.abs(x - 960) > 190);
const GAP_LANES = [880, 960, 1040];
const lanePeriod = (i: number) => 64 + (i % 4) * 11;
const lanePhase = (i: number) => Math.floor(rndRange("s7ph" + i, 0, 80));
const ShotD: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [T.CD - PRE, T.DE], [1, 1.06], ease);
  const ring = popIn(frame, fps, c.none - 4);
  const order = (x: number) => Math.round(Math.abs(x - 960) < 1 ? 0 : (900 - Math.abs(x - 960)) / 98); // outer pegs first, inward
  const fall = (lane: number, x: number, toY: number, catches: boolean, present: number) => {
    const per = lanePeriod(lane);
    const age = (((frame + lanePhase(lane)) % per) + per) % per;
    const t = age / per;
    const y = -30 + (toY + 30) * t * t;
    return <circle key={`f${lane}`} cx={x} cy={y} r={9} fill={NB.yellow.light} opacity={catches ? 1 : interpolate(y, [WALL - 60, WALL + 120], [1, 0], clamp)} />;
  };
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${mix(NB.cyan.light, NB.cream.light, 0.55)} 0%, ${NB.mint.light} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 62%" }}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <defs>
            <radialGradient id="s07tip">
              <stop offset="0%" stopColor={NB.yellow.light} stopOpacity={0.95} />
              <stop offset="100%" stopColor={NB.yellow.base} stopOpacity={0} />
            </radialGradient>
          </defs>
          {/* soft light shafts from above */}
          {[300, 960, 1600].map((x, i) => (
            <path key={i} d={`M${x - 120},-20 L${x + 120},-20 L${x + 260},${WALL} L${x - 260},${WALL}Z`} fill={alpha(NB.yellow.light, 0.28)} />
          ))}
          {/* the nerve going down through the wall */}
          <rect x={830} y={WALL - 40} width={260} height={400} fill={NB.yellow.base} />
          <rect x={830} y={WALL - 40} width={70} height={400} fill={shadeOf(NB.yellow, 0.25)} />
          <rect x={1030} y={WALL - 40} width={22} height={400} rx={11} fill={alpha(NB.yellow.light, 0.9)} />
          {/* the wall */}
          <path d={`M-20,${WALL} Q480,${WALL - 30} 830,${WALL - 10} L830,1100 L-20,1100Z`} fill={NB.magenta.base} />
          <path d={`M1090,${WALL - 10} Q1440,${WALL - 30} 1940,${WALL} L1940,1100 L1090,1100Z`} fill={NB.magenta.base} />
          <path d={`M-20,${WALL + 120} Q480,${WALL + 100} 830,${WALL + 110} L830,1100 L-20,1100Z`} fill={shadeOf(NB.magenta, 0.25)} />
          <path d={`M1090,${WALL + 110} Q1440,${WALL + 100} 1940,${WALL + 120} L1940,1100 L1090,1100Z`} fill={shadeOf(NB.magenta, 0.25)} />
          <path d={`M-20,${WALL + 6} Q480,${WALL - 24} 820,${WALL - 4}`} stroke={NB.magenta.light} strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d={`M1100,${WALL - 4} Q1440,${WALL - 24} 1940,${WALL + 6}`} stroke={NB.magenta.light} strokeWidth={10} fill="none" strokeLinecap="round" />
          {/* the opening into the nerve */}
          <ellipse cx={960} cy={WALL - 20} rx={140} ry={34} fill={shadeOf(NB.yellow, 0.3)} />
          {/* falling light: caught by sensors, lost in the gap */}
          {PEGS.map((x, i) => fall(i, x, TIP, true, 1))}
          {GAP_LANES.map((x, i) => fall(40 + i, x, WALL + 140, false, 0))}
          {/* the light sensors */}
          {PEGS.map((x, i) => {
            const p = popIn(frame, fps, cascade(order(x), c.sensors - 8, 3));
            if (p.opacity <= 0) return null;
            const per = lanePeriod(i);
            const age = (((frame + lanePhase(i)) % per) + per) % per;
            const flash = Math.exp(-age / 8) * (frame > c.sensors ? 1 : 0);
            const m = Math.sin((frame + i * 13) / 30) * 2;
            return (
              <g key={x} transform={`translate(${x} ${WALL - 4}) scale(${p.scale})`} opacity={p.opacity}>
                <rect x={-24} y={-(WALL - TIP) + m} width={48} height={WALL - TIP + 10 - m} rx={24} fill={NB.pink.base} />
                <rect x={-24} y={-(WALL - TIP) + m} width={16} height={WALL - TIP + 10 - m} rx={8} fill={shadeOf(NB.pink, 0.2)} />
                <rect x={6} y={-(WALL - TIP) + 30 + m} width={8} height={60} rx={4} fill={alpha(NB.pink.light, 0.8)} />
                <circle cx={0} cy={-(WALL - TIP) + m} r={70} fill="url(#s07tip)" opacity={0.2 + 0.8 * flash} />
                <circle cx={0} cy={-(WALL - TIP) + m} r={24} fill={mix(NB.yellow.base, NB.yellow.light, flash)} />
                <circle cx={-7} cy={-(WALL - TIP) - 8 + m} r={7} fill={alpha(NB.cream.light, 0.85)} />
              </g>
            );
          })}
          {/* fibres sweep over the sensors and dive into the nerve */}
          {[0, 1, 2, 3].map((k) => (
            <g key={k} stroke={alpha(NB.yellow.light, 0.95)} strokeWidth={7} strokeLinecap="round" fill="none">
              <path d={`M-20,${590 + k * 16} C500,${600 + k * 14} 760,${610 + k * 10} ${880 + k * 18},${WALL - 20}`} />
              <path d={`M1940,${590 + k * 16} C1420,${600 + k * 14} 1160,${610 + k * 10} ${1040 - k * 18},${WALL - 20}`} />
            </g>
          ))}
          {/* "None": ring on the empty plug */}
          {frame >= c.none - 4 && <ellipse cx={960} cy={WALL - 70} rx={210 * ring.scale} ry={150 * ring.scale} stroke={NB.magenta.deep} strokeWidth={12} strokeDasharray="22 14" strokeLinecap="round" fill="none" opacity={ring.opacity} />}
        </svg>
      </AbsoluteFill>
      <Tag text="Light sensors" hue="mango" at={c.sensors + 2} out={c.none - 8} x={960} y={130} seed={209} size={72} />
      <Tag text="None" hue="rose" at={c.none} x={960} y={130} seed={210} size={96} />
    </AbsoluteFill>
  );
};

/* ─────────────── E · her view: a hole in it ─────────────── */
const HOLE = { x: 1590, y: 420, r: 120 };
const camE = (frame: number) => ({ cx: 1020, cy: 480, z: interpolate(frame, [T.DE - PRE, T.EF], [1.16, 1.24], ease) });
const ShotE: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = camE(frame);
  const ticks = everySec(T.DE - 20, T.EF + 60);
  const sec = 120 + tickAngle(ticks, frame, fps);
  const h = spring({ frame: frame - (c.hole - 6), fps, config: SPRINGS.pop });
  return (
    <AbsoluteFill>
      <HallView cx={cam.cx} cy={cam.cy} z={cam.z} sec={sec} ripple={ticks}>
        {h > 0.001 && (
          <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
            <defs>
              <radialGradient id="s07hole">
                <stop offset="0%" stopColor={NB.night} />
                <stop offset="70%" stopColor={NB.dusk} />
                <stop offset="100%" stopColor={NB.violet.base} />
              </radialGradient>
            </defs>
            <circle cx={HOLE.x} cy={HOLE.y} r={HOLE.r * h + 26} fill={alpha(NB.violet.base, 0.25)} />
            <circle cx={HOLE.x} cy={HOLE.y} r={HOLE.r * h} fill="url(#s07hole)" />
            <circle cx={HOLE.x} cy={HOLE.y} r={HOLE.r * h + 6} stroke={NB.magenta.base} strokeWidth={8} strokeDasharray="18 12" fill="none" />
          </svg>
        )}
      </HallView>
      <Tag text="Hole in vision" hue="orchid" at={c.hole + 4} x={1080} y={900} seed={211} size={72} />
    </AbsoluteFill>
  );
};

/* ─────────────── F · VIEWER: "Hold on. I have a hole in my eye?!" ─────────────── */
const ShotF: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scene = useScene();
  const z = interpolate(frame, [T.EF, T.FG + 20], [1.55, 1.63], ease);
  const punch = interpolate(frame, [T.EF, T.EF + 14], [1.06, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const ticks = everySec(T.EF + 20, T.FG + 60);
  const sec = 180 + tickAngle(ticks, frame, fps);
  const shocked = frame >= c.hold - 6 && frame < c.holeMy + 70;
  const d = useDart([[-100, 0.2], [c.holeMy - 10, -0.6], [c.holeMy + 20, 0.3]]);
  return (
    <AbsoluteFill style={{ transform: `scale(${punch})`, overflow: "hidden" }}>
      <HallView cx={1010} cy={520} z={z} sec={sec} ripple={ticks}>
        <Person {...GIRL} x={GX} y={GY} size={540} pose={shocked ? "shocked" : "idle"} expression={frame < c.holeMy + 70 ? "surprised" : "worried"} talking={isSpeaking(scene, frame)} pupil={[d.g, 0]} eyeSquash={d.squash} hairSwing={4 * Math.exp(-Math.max(0, frame - c.hold) / 14) * Math.sin(Math.max(0, frame - c.hold) / 3)} seed="girl" />
      </HallView>
      <Tag text="A hole?!" hue="rose" at={c.holeMy + 6} x={520} y={150} seed={212} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── G · top-down: one blind wedge in each eye ─────────────── */
const HEAD = { x: 960, y: 860, r: 92 };
const EYES: P[] = [[922, 780], [998, 780]];
const S_H = 1.45; // her drawing is scaled up around the head
const EYES_W: P[] = EYES.map(([x, y]) => [HEAD.x + (x - HEAD.x) * S_H, HEAD.y + (y - HEAD.y) * S_H]);
const wedge = (o: P, a0: number, a1: number, r0: number, r1: number) => {
  const p = (r: number, a: number): P => [o[0] + r * Math.cos((a * Math.PI) / 180), o[1] + r * Math.sin((a * Math.PI) / 180)];
  const [ax, ay] = p(r0, a0), [bx, by] = p(r1, a0), [cx, cy] = p(r1, a1), [dx, dy] = p(r0, a1);
  return `M${ax},${ay} L${bx},${by} A${r1},${r1} 0 0 1 ${cx},${cy} L${dx},${dy} A${r0},${r0} 0 0 0 ${ax},${ay}Z`;
};
const ShotG: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [T.FG - PRE, T.GH], [1, 1.06], ease);
  const grow = spring({ frame: frame - (c.tiny - 8), fps, config: SPRINGS.slide });
  const len = 420 + 900 * grow;
  const sk = GIRL.skin;
  const hr = GIRL.hairTone;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 85%, ${NB.mint.light} 0%, ${NB.mint.base} 60%, ${mix(NB.mint.deep, NB.teal.base, 0.2)} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 80%" }}>
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          {/* view fans of each eye */}
          <path d={wedge(EYES_W[0], -185, -30, 30, 1400)} fill={alpha(NB.yellow.light, 0.4)} />
          <path d={wedge(EYES_W[1], -150, 5, 30, 1400)} fill={alpha(NB.yellow.light, 0.4)} />
          {/* the blind wedges: ~15° to the outside, ~6° wide */}
          {EYES_W.map((e, i) => {
            const p = popIn(frame, fps, cascade(i, c.oneIn - 4, 6));
            if (p.opacity <= 0) return null;
            const mid = i === 0 ? -105 : -75;
            const L = Math.max(31, len * Math.min(1, p.scale));
            return (
              <g key={i} opacity={p.opacity}>
                <path d={wedge(e, mid - 3.2, mid + 3.2, 30, L)} fill={NB.violet.deep} opacity={0.9} />
                <path d={wedge(e, mid - 3.2, mid - 1.6, 30, L)} fill={alpha(NB.violet.base, 0.9)} />
              </g>
            );
          })}
          {/* her, seen from above */}
          <g transform={`translate(${HEAD.x} ${HEAD.y}) scale(${S_H}) translate(${-HEAD.x} ${-HEAD.y})`}>
          <ellipse cx={HEAD.x + 8} cy={HEAD.y + 70} rx={230} ry={95} fill={alpha(NB.teal.base, 0.18)} />
          <ellipse cx={HEAD.x} cy={HEAD.y + 70} rx={205} ry={80} fill={NB.orange.base} />
          <ellipse cx={HEAD.x - 40} cy={HEAD.y + 90} rx={160} ry={56} fill={shadeOf(NB.orange, 0.2)} />
          <ellipse cx={HEAD.x} cy={HEAD.y + 55} rx={120} ry={52} fill={shadeOf(NB.orange, 0.3)} />
          <path d={`M${HEAD.x - 20},${HEAD.y + 60} Q${HEAD.x - 30},${HEAD.y + 150} ${HEAD.x},${HEAD.y + 190} Q${HEAD.x + 30},${HEAD.y + 150} ${HEAD.x + 20},${HEAD.y + 60}Z`} fill={hr.base} />
          <rect x={HEAD.x - 20} y={HEAD.y + 82} width={40} height={18} rx={7} fill={NB.yellow.base} />
          <ellipse cx={HEAD.x - HEAD.r} cy={HEAD.y} rx={14} ry={22} fill={shadeOf(sk, 0.12)} />
          <ellipse cx={HEAD.x + HEAD.r} cy={HEAD.y} rx={14} ry={22} fill={sk.base} />
          <circle cx={HEAD.x} cy={HEAD.y} r={HEAD.r} fill={sk.base} />
          <ellipse cx={HEAD.x} cy={HEAD.y - HEAD.r + 4} rx={16} ry={14} fill={sk.base} />
          <circle cx={HEAD.x} cy={HEAD.y + 26} r={HEAD.r - 2} fill={hr.base} />
          <circle cx={HEAD.x + 18} cy={HEAD.y + 4} r={HEAD.r - 40} fill={alpha(hr.light, 0.3)} />
          <path d={`M${HEAD.x + 30},${HEAD.y - 30} Q${HEAD.x + 70},${HEAD.y} ${HEAD.x + 60},${HEAD.y + 50}`} stroke={alpha(hr.light, 0.6)} strokeWidth={12} strokeLinecap="round" fill="none" />
          {EYES.map(([x, y], i) => (
            <g key={i}>
              <ellipse cx={x} cy={y} rx={17} ry={12} fill={NB.cream.light} />
              <circle cx={x} cy={y - 4} r={7} fill={NB.cyan.base} />
              <circle cx={x} cy={y - 5} r={3.5} fill={NB.plum.deep} />
            </g>
          ))}
          {/* "Two": a ping around each eye */}
          {EYES.map(([x, y], i) => {
            const t0 = cascade(i, c.two + 6, 6);
            const k = interpolate(frame, [t0, t0 + 26], [0, 1], clamp);
            if (k <= 0 || k >= 1) return null;
            return <circle key={`p${i}`} cx={x} cy={y} r={18 + 60 * k} stroke={NB.magenta.base} strokeWidth={10 * (1 - k)} fill="none" opacity={1 - k} />;
          })}
          </g>
        </svg>
      </AbsoluteFill>
      <Tag text="Two" hue="rose" at={c.two + 8} out={c.oneIn - 8} x={960} y={130} seed={213} size={84} />
      <Tag text="One in each" hue="orchid" at={c.oneIn + 2} out={c.tiny - 8} x={960} y={130} seed={214} size={76} />
      <Tag text="Not tiny" hue="mango" at={c.tiny + 2} x={960} y={130} seed={215} size={84} />
    </AbsoluteFill>
  );
};

/* ─────────────── the blind spot overlay: "+" where you look, the oval where you can't see ─────────────── */
const Fixation: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-40} y={-13} width={80} height={26} rx={13} fill={NB.cream.light} />
    <rect x={-13} y={-40} width={26} height={80} rx={13} fill={NB.cream.light} />
    <rect x={-32} y={-7} width={64} height={14} rx={7} fill={NB.violet.base} />
    <rect x={-7} y={-32} width={14} height={64} rx={7} fill={NB.violet.base} />
  </g>
);
const BlindRing: React.FC<{ x: number; y: number; rx: number; ry: number; s?: number; o?: number }> = ({ x, y, rx, ry, s = 1, o = 1 }) => (
  <g opacity={o}>
    <ellipse cx={x} cy={y} rx={(rx + 10) * s} ry={(ry + 10) * s} stroke={alpha(NB.magenta.light, 0.45)} strokeWidth={14} fill="none" />
    <ellipse cx={x} cy={y} rx={rx * s} ry={ry * s} stroke={NB.magenta.base} strokeWidth={8} strokeDasharray="16 11" strokeLinecap="round" fill="none" />
  </g>
);

/* ─────────────── H · across a room: a person's head disappears ─────────────── */
const H_RING = { rx: 58, ry: 72 };
const H_DX = 2.7 * 2 * H_RING.rx;
const MUM = { x: 1330, size: 480 };
const H_HEAD_Y = 444;
const fixH = (frame: number, fps: number, c: Cues): P => [springKeys([[c.head - 14, MUM.x - H_DX]], MUM.x - H_DX - 317, frame, fps), H_HEAD_Y];
const H_PUSH = (frame: number) => interpolate(frame, [T.GH, T.HI], [1, 1.06], ease);
const ShotH: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = H_PUSH(frame);
  const [fx, fy] = fixH(frame, fps, c);
  const ox = fx + H_DX;
  const pin = popIn(frame, fps, c.blindSpot - 10);
  const rin = popIn(frame, fps, c.blindSpot - 4);
  const wave = frame >= c.room + 10;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "62% 40%" }}>
        <Bedroom bed={false} />
        <Person x={MUM.x} y={FLOOR} size={MUM.size} flip pose={wave ? "wave" : "idle"} expression="happy" skin={NB.skinMedium} hair="bun" hairTone={NB.plum} top="sweater" topTone={NB.leaf} bottom="jeans" bottomTone={NB.blue} shoeTone={NB.plum} seed="mum" />
        {/* inside the blind spot she can't see anything: the wall shows through */}
        {rin.opacity > 0 && (
          <AbsoluteFill style={{ clipPath: `ellipse(${H_RING.rx * rin.scale}px ${H_RING.ry * rin.scale}px at ${ox}px ${fy}px)` }}>
            <Bedroom bed={false} />
          </AbsoluteFill>
        )}
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          <Fixation x={fx} y={fy} s={pin.scale} o={pin.opacity} />
          <BlindRing x={ox} y={fy} {...H_RING} s={rin.scale} o={rin.opacity} />
        </svg>
      </AbsoluteFill>
      <Tag text="Blind spot" hue="rose" at={c.blindSpot + 6} out={c.room - 8} x={1520} y={130} seed={216} size={72} />
      <Tag text="Across a room" hue="aqua" at={c.room + 2} x={960} y={130} seed={217} size={72} />
    </AbsoluteFill>
  );
};
const IrisFromRing: React.FC<{ a: React.ReactNode; b: React.ReactNode; c: Cues }> = ({ a, b, c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = H_PUSH(frame);
  const [fx, fy] = fixH(frame, fps, c);
  const ox = 0.62 * 1920 + (fx + H_DX - 0.62 * 1920) * z;
  const oy = 0.4 * 1080 + (fy - 0.4 * 1080) * z;
  return <IrisWipe at={T.HI} color={NB.yellow.light} x={ox} y={oy} a={a} b={b} />;
};

/* ─────────────── I / J · King Charles II's court ─────────────── */
const COURT_FLOOR = 900;
const CourtSet: React.FC = () => {
  const frame = useCurrentFrame();
  const F = COURT_FLOOR;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${mix(NB.orange.light, NB.red.light, 0.45)} 0%, ${NB.red.light} 100%)` }} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {/* crown moulding */}
        <rect x={0} y={0} width={1920} height={46} fill={NB.yellow.base} />
        <rect x={0} y={46} width={1920} height={12} fill={NB.yellow.deep} />
        {/* gold pilasters */}
        {[60, 760, 1900].map((x) => (
          <g key={x}>
            <rect x={x - 40} y={58} width={80} height={F - 58} fill={NB.yellow.base} />
            <rect x={x - 40} y={58} width={24} height={F - 58} fill={shadeOf(NB.yellow, 0.2)} />
            <rect x={x + 12} y={80} width={10} height={F - 120} rx={5} fill={alpha(NB.yellow.light, 0.9)} />
          </g>
        ))}
        {/* violet banners with a gold crown */}
        {[1190, 1470].map((x, i) => {
          const sway = Math.sin(frame / 50 + i) * 1.5;
          return (
            <g key={x} transform={`rotate(${sway} ${x} 70)`}>
              <rect x={x - 70} y={64} width={140} height={14} rx={7} fill={NB.yellow.deep} />
              <path d={`M${x - 58},74 L${x + 58},74 L${x + 58},430 L${x},392 L${x - 58},430Z`} fill={NB.violet.base} />
              <path d={`M${x - 58},74 L${x - 26},74 L${x - 26},412 L${x - 58},430Z`} fill={shadeOf(NB.violet, 0.2)} />
              <path d={`M${x - 30},250 L${x - 30},210 L${x - 15},228 L${x},196 L${x + 15},228 L${x + 30},210 L${x + 30},250Z`} fill={NB.yellow.base} />
            </g>
          );
        })}
        {/* arched window between throne and courtiers */}
        <rect x={880} y={150} width={180} height={300} rx={90} fill={NB.yellow.light} />
        <rect x={896} y={166} width={148} height={268} rx={74} fill={mix(NB.mint.light, NB.blue.light, 0.4)} />
        <circle cx={1000} cy={250} r={26} fill={alpha(NB.cream.light, 0.85)} />
        <rect x={964} y={166} width={12} height={268} fill={NB.yellow.light} />
        {/* wainscot */}
        <rect x={0} y={640} width={1920} height={F - 640} fill={NB.red.base} />
        <rect x={0} y={632} width={1920} height={16} rx={8} fill={NB.yellow.base} />
        {new Array(8).fill(0).map((_, i) => (
          <rect key={i} x={30 + i * 250} y={680} width={190} height={F - 720} rx={12} fill={shadeOf(NB.red, 0.15)} />
        ))}
        {/* checker floor */}
        <rect x={0} y={F} width={1920} height={1080 - F} fill={NB.cream.base} />
        {new Array(32).fill(0).map((_, i) => {
          const row = Math.floor(i / 16);
          const col = i % 16;
          return (col + row) % 2 === 0 ? <rect key={i} x={col * 125} y={F + row * 90} width={125} height={90} fill={NB.lilac.base} /> : null;
        })}
        <rect x={0} y={F} width={1920} height={12} fill={alpha(NB.red.deep, 0.35)} />
      </svg>
    </AbsoluteFill>
  );
};
const Throne: React.FC = () => (
  <svg width={1920} height={1080} style={{ position: "absolute" }}>
    <ellipse cx={470} cy={COURT_FLOOR + 6} rx={200} ry={18} fill={alpha(NB.plum.deep, 0.2)} />
    <rect x={330} y={300} width={240} height={470} rx={36} fill={NB.yellow.base} />
    <rect x={330} y={300} width={60} height={470} rx={30} fill={shadeOf(NB.yellow, 0.2)} />
    <rect x={358} y={330} width={184} height={400} rx={26} fill={NB.violet.base} />
    <rect x={358} y={330} width={50} height={400} rx={25} fill={shadeOf(NB.violet, 0.2)} />
    {[360, 450, 540].map((x) => (
      <circle key={x} cx={x} cy={290} r={x === 450 ? 30 : 20} fill={NB.yellow.base} />
    ))}
    <circle cx={444} cy={284} r={10} fill={alpha(NB.yellow.light, 0.9)} />
    <rect x={320} y={740} width={340} height={56} rx={20} fill={NB.yellow.base} />
    <rect x={320} y={740} width={340} height={14} rx={7} fill={NB.yellow.light} />
    <rect x={340} y={796} width={30} height={COURT_FLOOR - 796} rx={10} fill={shadeOf(NB.yellow, 0.25)} />
    <rect x={610} y={796} width={30} height={COURT_FLOOR - 796} rx={10} fill={NB.yellow.deep} />
  </svg>
);
const KING = { x: 470, size: 540 };
type Courtier = { x: number; skin: Tone; hair: "short" | "bun"; hairTone: Tone; topTone: Tone; bottomTone: Tone; seed: string };
const COURTIERS: Courtier[] = [
  { x: 1050, skin: NB.skinLight, hair: "short", hairTone: NB.orange, topTone: NB.blue, bottomTone: NB.violet, seed: "ct1" },
  { x: 1330, skin: NB.skinDeep, hair: "bun", hairTone: NB.plum, topTone: NB.leaf, bottomTone: NB.blue, seed: "ct2" },
  { x: 1610, skin: NB.skinMedium, hair: "short", hairTone: NB.plum, topTone: NB.magenta, bottomTone: NB.violet, seed: "ct3" },
];
const CT_SIZE = 500;
const CT_HEAD_Y = COURT_FLOOR - (CT_SIZE / 600) * 560;
const Courtiers: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {COURTIERS.map((ct, i) => {
        const chat = Math.sin(frame / 70 + i * 2.1) > 0.2;
        return (
          <Person key={ct.seed} x={ct.x} y={COURT_FLOOR} size={CT_SIZE} flip pose={i === 2 && Math.sin(frame / 90) > 0.5 ? "shrug" : "idle"} expression={chat ? "happy" : "neutral"} talking={chat} skin={ct.skin} hair={ct.hair} hairTone={ct.hairTone} top="robe" topTone={ct.topTone} bottom="jeans" bottomTone={ct.bottomTone} shoeTone={NB.plum} pupil={[Math.sin(frame / 80 + i) * 0.6, 0]} seed={ct.seed} />
        );
      })}
    </>
  );
};
const King: React.FC<{ x?: number; y?: number; size?: number; smirk?: boolean; pupil?: [number, number]; eyeSquash?: [number, number]; shadow?: boolean }> = ({ x = KING.x, y = COURT_FLOOR, size = KING.size, smirk, pupil = [0, 0], eyeSquash, shadow = true }) => (
  <Person x={x} y={y} size={size} seated={size === KING.size} pose="idle" expression={smirk ? "happy" : "neutral"} skin={NB.skinLight} hair="long" hairTone={NB.plum} crown top="robe" topTone={NB.violet} bottom="jeans" bottomTone={NB.plum} shoeTone={NB.plum} pupil={pupil} eyeSquash={eyeSquash} shadow={shadow} seed="king" />
);
const ShotI: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [T.HI - PRE, T.IJ], [1, 1.07], ease);
  const d = useDart([[-100, 0.3], [c.trick - 8, 0.9]]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "45% 55%" }}>
        <CourtSet />
        <Throne />
        <King smirk={frame >= c.trick - 6} pupil={[d.g, frame >= c.trick - 8 ? -0.2 : 0]} eyeSquash={d.squash} />
        <Courtiers />
      </AbsoluteFill>
      <Tag text="Legend" hue="orchid" at={c.legend + 2} out={c.king - 8} x={960} y={130} seed={218} size={72} />
      <Tag text="King Charles II" hue="mango" at={c.king + 4} x={960} y={130} seed={219} size={80} />
    </AbsoluteFill>
  );
};
const J_RING = { rx: 64, ry: 72 };
const J_DX = 2.7 * 2 * J_RING.rx;
const ShotJ: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [T.IJ, T.JK + 20], [1.28, 1.34], ease);
  const cx = 1180;
  const cy = 520;
  const hy = CT_HEAD_Y - 4;
  const fx = springKeys([[c.behead - 16, COURTIERS[1].x - J_DX], [c.looking - 10, COURTIERS[2].x - J_DX]], 880, frame, fps);
  const fy = springKeys([[c.behead - 16, hy]], 250, frame, fps);
  const ox = fx + J_DX;
  const pin = popIn(frame, fps, T.IJ + 8);
  const rin = popIn(frame, fps, T.IJ + 12);
  // the king's face in a round inset: his eyes slide to the side
  const d = useDart([[-100, 0], [c.behead - 16, 0.7], [c.looking - 10, -0.5]]);
  const inset = popIn(frame, fps, T.IJ + 16);
  const m = microLife(frame, 77);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: NB.red.light }}>
      <AbsoluteFill style={{ transform: `translate(${960 - cx * z}px, ${540 - cy * z}px) scale(${z})`, transformOrigin: "0 0" }}>
        <CourtSet />
        <Courtiers />
        <AbsoluteFill style={{ clipPath: `ellipse(${J_RING.rx * rin.scale}px ${J_RING.ry * rin.scale}px at ${ox}px ${fy}px)` }}>
          <CourtSet />
        </AbsoluteFill>
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          <Fixation x={fx} y={fy} s={pin.scale * 0.85} o={pin.opacity} />
          <BlindRing x={ox} y={fy} {...J_RING} s={rin.scale} o={rin.opacity} />
        </svg>
      </AbsoluteFill>
      {/* inset: the king, smirking */}
      <div style={{ position: "absolute", left: 250 - 160, top: 250 - 160 + m.y, width: 320, height: 320, transform: `scale(${inset.scale})`, opacity: inset.opacity }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: NB.yellow.base, transform: "translate(6px, 10px)", opacity: 0.35 }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: NB.yellow.base }} />
        <div style={{ position: "absolute", left: 14, top: 14, width: 292, height: 292, borderRadius: "50%", overflow: "hidden", background: `linear-gradient(180deg, ${mix(NB.orange.light, NB.red.light, 0.45)}, ${NB.red.light})` }}>
          <div style={{ position: "absolute", left: -90, top: -110 }}>
            <King x={236} y={1312} size={1100} smirk pupil={[d.g, 0]} eyeSquash={d.squash} shadow={false} />
          </div>
        </div>
      </div>
      <Tag text="“Behead”" hue="rose" at={c.behead + 4} out={c.looking - 8} x={1200} y={130} seed={220} size={80} />
      <Tag text="Look to one side" hue="mango" at={c.looking + 2} x={1200} y={130} seed={221} size={72} />
    </AbsoluteFill>
  );
};

/* ─────────────── K · find your own: the test card ─────────────── */
const ShotK: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s0 = T.JK - PRE;
  const z = interpolate(frame, [s0, END], [1, 1.05], ease);
  const card = popIn(frame, fps, s0 + 4);
  const plus = popIn(frame, fps, s0 + 10);
  const dot = popIn(frame, fps, s0 + 14);
  const toUs = frame >= c.find + 4;
  const d = useDart([[-100, -0.8], [c.find, 0.2]]);
  const m = microLife(frame, 41);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 45% 45%, ${NB.lilac.light} 0%, ${NB.lilac.base} 70%, ${mix(NB.lilac.deep, NB.violet.base, 0.3)} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 55%" }}>
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          <ellipse cx={1000} cy={950} rx={760} ry={50} fill={alpha(mix(NB.lilac.deep, NB.plum.base, 0.3), 0.35)} />
          <g transform={`translate(780 ${570 + m.y}) scale(${card.scale})`} opacity={card.opacity}>
            <rect x={-460 + 10} y={-230 + 16} width={920} height={460} rx={40} fill={alpha(NB.violet.deep, 0.25)} />
            <rect x={-460} y={-230} width={920} height={460} rx={40} fill={NB.cream.light} />
            <rect x={-460} y={170} width={920} height={60} rx={30} fill={NB.cream.base} />
            <path d="M-400,-170 Q-300,-205 -160,-200" stroke={alpha(NB.cream.base, 1)} strokeWidth={14} strokeLinecap="round" fill="none" />
            <g transform={`translate(-230 0) scale(${plus.scale})`} opacity={plus.opacity}>
              <rect x={-60} y={-14} width={120} height={28} rx={14} fill={NB.violet.base} />
              <rect x={-14} y={-60} width={28} height={120} rx={14} fill={NB.violet.base} />
            </g>
            <g transform={`translate(230 0) scale(${dot.scale})`} opacity={dot.opacity}>
              <circle r={46} fill={NB.magenta.base} />
              <circle cx={-14} cy={-14} r={14} fill={alpha(NB.magenta.light, 0.9)} />
            </g>
          </g>
        </svg>
        <Person {...GIRL} x={1560} y={940} size={560} flip pose="idle" expression={toUs ? "happy" : "curious"} look={toUs ? [0, 0] : [0.5, -0.2]} pupil={[d.g, toUs ? 0 : -0.3]} eyeSquash={d.squash} seed="girlK" />
      </AbsoluteFill>
      <Tag text="Find yours" hue="aqua" at={c.find + 6} x={780} y={110} seed={222} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── the scene: shots chained by transitions ─────────────── */
const S07: SceneComponent = () => {
  const c: Cues = {
    editTime: useCue("edit time"),
    smooth: useCue("smooth"),
    whatElse: useCue("what else"),
    quite: useCue("Quite a lot"),
    back: useCue("back of each"),
    spot: useCue("spot where"),
    nerve: useCue("optic nerve"),
    cable: useCue("cable"),
    plugs: useCue("plugs"),
    retina: useCue("retina"),
    sensors: useCue("light sensors"),
    none: useCue("None"),
    hole: useCue("hole in its"),
    hold: useCue("Hold on"),
    holeMy: useCue("hole in my"),
    two: useCue("Two"),
    oneIn: useCue("One in each"),
    tiny: useCue("not tiny"),
    blindSpot: useCue("Each blind"),
    head: useCue("head disappear"),
    room: useCue("across a room"),
    legend: useCue("Legend"),
    king: useCue("King Charles"),
    trick: useCue("trick"),
    behead: useCue("behead"),
    looking: useCue("looking slightly"),
    find: useCue("find your own"),
  };
  return (
    <AbsoluteFill style={{ background: NB.mint.base }}>
      <Cut
        at={T.AB}
        a={<ShotA c={c} />}
        b={
          <DiveIntoEye
            a={<ShotB c={c} />}
            b={
              <Cut
                at={T.CD}
                a={<ShotC c={c} />}
                b={
                  <IrisWipe
                    at={T.DE}
                    color={NB.cream.light}
                    x={960}
                    y={705}
                    a={<ShotD c={c} />}
                    b={
                      <Cut
                        at={T.EF}
                        a={<ShotE c={c} />}
                        b={
                          <WhipSlide
                            at={T.FG}
                            a={<ShotF c={c} />}
                            b={
                              <Cut
                                at={T.GH}
                                a={<ShotG c={c} />}
                                b={
                                  <IrisFromRing
                                    c={c}
                                    a={<ShotH c={c} />}
                                    b={<Cut at={T.IJ} a={<ShotI c={c} />} b={<WhipSlide at={T.JK} a={<ShotJ c={c} />} b={<ShotK c={c} />} />} />}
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
S07.enter = "cut";
export default S07;
