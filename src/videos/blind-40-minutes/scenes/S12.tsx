/**
 * S12 — The price of seeing: two years in the dark (8:11–8:48). Plan: ../plans/S12.md. House style v3.
 * Shots: A her street, darting eyes: not a flaw → (iris) B her eyeball with a price tag → (whip) C her view: the
 * gaze keeps jumping, the world stays alive → (cut) D snapshot cards, the brain patches the jumps, no seams →
 * (iris) E/F/G the math: day-clock 40 min → every day → a lifetime bar 0–80 → slivers gather into a 2-year block →
 * (dive into the block) H1 she stands in the dark → (cut) H2 memory strip, dark frames snap shut → (whip) I she
 * talks on her bed: "never noticed" → (iris) J her world in a screen frame, "LIVE" struck out.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, FONT, mix, NB, SPRINGS, shadeOf } from "../../../kit/theme";
import { LightBlob } from "../../../kit/atmosphere";
import { cascade, glide, lagged, microLife, popIn, rndRange, velocity } from "../../../kit/motion";
import { BigNumber } from "../../../kit/shapes/ui";
import { DiveZoom, IrisWipe, WhipSlide } from "../../../kit/transitions";
import { isSpeaking, useCue, useScene } from "../../../kit/sync";
import { SceneComponent } from "../../../kit/video";
import { Bedroom, Brain, Cut, DayClock, EyeBall, FLOOR, GIRL, GROUND, Hallway, Patch, Person, Push, Stadium, StreetSet, Tag, useDart } from "../parts";

/* transition frames (scene frames) */
const T = { AB: 156, BC: 296, CD: 500, DE: 772, EH: 1340, H1H2: 1540, H2I: 1736, IJ: 1960 } as const;
const DIVE = 24; // the dive into the 2-year block lasts 24 f → darkness shot from T.EH + DIVE
const PRE = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };

type Cues = Record<string, number>;
type P = [number, number];

/** the pale "nothing" a faded image turns into (same as S11) */
const NOTHING = mix(NB.lilac.light, NB.periwinkle.light, 0.5);

const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>
    {children}
  </svg>
);

/* ─────────────── A · her street, eyes darting: not a flaw ─────────────── */
const walkX = (f: number) => interpolate(f, [-40, T.AB + 30], [300, 1020], clamp);
const GIRL_A = { size: 470, y: GROUND + 132 };
const headA = (f: number): P => [walkX(f) + 14, GIRL_A.y - 546 * (GIRL_A.size / 600)];
const ShotA: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const x = walkX(frame);
  const hairSwing = Math.max(-20, Math.min(20, lagged((f) => velocity(walkX, f), frame, 3) * 3));
  const d = useDart([[18, 0.9], [58, -0.6], [100, 0.8], [138, -0.2]]);
  const dim = Math.min(0.42, Math.abs(d.v) * 1.7);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Push s={0} e={T.AB + 18} to={1.06} ox="50%" oy="70%">
        <StreetSet>
          <Person {...GIRL} x={x} y={GIRL_A.y} size={GIRL_A.size} pose="strap" backpack={NB.magenta} stride={Math.sin(frame / 7) * 0.9} lean={4} hairSwing={hairSwing} expression="happy" pupil={[d.g, 0]} eyeSquash={d.squash} seed="girl" />
        </StreetSet>
      </Push>
      {/* the blind moment: the frame dims only while her eyes move */}
      <AbsoluteFill style={{ background: NB.night, opacity: dim }} />
      <Tag text="Blindness" hue="orchid" at={c.blindness} out={c.flaw - 8} x={1420} y={150} seed={701} size={72} />
      <Tag text="Not a flaw" hue="mango" at={c.flaw} x={1420} y={150} seed={702} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── B · her eyeball with a price tag ─────────────── */
const EYE_B = { x: 720, y: 500, r: 230 };
const HOLE: P = [1180, 470];
const ShotB: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const land = T.AB + 18;
  const d = useDart([[land + 30, 0.5], [c.seeing - 4, -0.15]]);
  const tagIn = land + 8;
  const p = popIn(frame, fps, tagIn);
  // pendulum swing: starts tilted, settles with a damped wobble
  const t = Math.max(0, frame - tagIn);
  const swing = 22 * Math.exp(-t / 34) * Math.cos(t / 6.5) + Math.sin(frame / 30) * 2;
  const tie: P = [EYE_B.x + EYE_B.r * 0.86, EYE_B.y - EYE_B.r * 0.5];
  const str = interpolate(frame, [tagIn - 4, tagIn + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const m = microLife(frame, 40);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${mix(NB.yellow.light, NB.cream.light, 0.3)} 0%, ${mix(NB.yellow.base, NB.orange.light, 0.25)} 100%)`, overflow: "hidden" }}>
      <Push s={T.AB - PRE} e={T.BC + 20} to={1.07} ox="50%" oy="50%">
        <LightBlob x={EYE_B.x} y={EYE_B.y} r={520} color={NB.cream.light} opacity={0.7} />
        <Svg>
          <ellipse cx={EYE_B.x + 60} cy={930} rx={520} ry={52} fill={alpha(mix(NB.orange.deep, NB.plum.base, 0.4), 0.28)} />
        </Svg>
        <AbsoluteFill style={{ transform: `translateY(${m.y}px)` }}>
          <EyeBall cx={EYE_B.x} cy={EYE_B.y} r={EYE_B.r} gaze={d.g} squash={d.squash} lids={1} />
          {/* string from the eye to the tag's hole */}
          <Svg>
            <path
              d={`M${tie[0]},${tie[1]} Q${(tie[0] + HOLE[0]) / 2},${tie[1] + 90} ${HOLE[0]},${HOLE[1]}`}
              stroke={NB.plum.base}
              strokeWidth={7}
              strokeLinecap="round"
              fill="none"
              pathLength={1}
              strokeDasharray={`${str} 1`}
            />
            <circle cx={tie[0]} cy={tie[1]} r={12} fill={NB.plum.base} opacity={str > 0 ? 1 : 0} />
          </Svg>
          {/* the price tag hangs from its hole */}
          <AbsoluteFill style={{ transform: `rotate(${swing}deg) scale(${p.scale})`, transformOrigin: `${HOLE[0]}px ${HOLE[1]}px`, opacity: p.opacity }}>
            <Svg>
              <g transform={`translate(${HOLE[0]} ${HOLE[1]}) rotate(22)`}>
                {/* tag body: pointed end at the hole */}
                <path d="M-40,0 L20,-120 L420,-120 Q450,-120 450,-90 L450,90 Q450,120 420,120 L20,120 Z" fill={NB.orange.base} transform="translate(0 0)" />
                <path d="M-40,0 L20,120 L420,120 Q450,120 450,90 L450,40 L10,40 Z" fill={shadeOf(NB.orange, 0.2)} />
                <path d="M40,-92 L380,-92" stroke={alpha(NB.orange.light, 0.9)} strokeWidth={14} strokeLinecap="round" />
                <circle cx={10} cy={0} r={20} fill={mix(NB.yellow.light, NB.cream.light, 0.3)} />
                <circle cx={10} cy={0} r={9} fill={NB.plum.base} />
              </g>
            </Svg>
            <div style={{ position: "absolute", left: HOLE[0], top: HOLE[1], transform: "rotate(22deg)", transformOrigin: "0 0" }}>
              <div style={{ position: "absolute", left: 60, top: -100, width: 370, height: 200, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 700, color: NB.cream.light, textShadow: `0 4px 0 ${alpha(NB.plum.deep, 0.35)}`, lineHeight: 1.05 }}>
                <div style={{ fontSize: 44, color: NB.yellow.light }}>PRICE</div>
                <div style={{ fontSize: 62 }}>blind</div>
                <div style={{ fontSize: 62 }}>moments</div>
              </div>
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      </Push>
      <Tag text="Price of seeing" hue="coral" at={Math.max(c.price + 4, tagIn + 10)} x={1380} y={130} seed={703} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── C · her view: the gaze keeps jumping, the world stays alive ─────────────── */
const GAZE_C: [number, P][] = [
  [0, [560, 560]],
  [338, [1040, 470]],
  [380, [1560, 640]],
  [424, [1170, 110]],
  [466, [640, 430]],
];
const gazeAt = (f: number, fps: number): P => {
  let [x, y] = GAZE_C[0][1];
  for (let i = 1; i < GAZE_C.length; i++) {
    const s = spring({ frame: f - GAZE_C[i][0], fps, config: SPRINGS.snap });
    x += (GAZE_C[i][1][0] - GAZE_C[i - 1][1][0]) * s;
    y += (GAZE_C[i][1][1] - GAZE_C[i - 1][1][1]) * s;
  }
  return [x, y];
};
const ShotC: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [gx, gy] = gazeAt(frame, fps);
  const [px, py] = gazeAt(frame - 1, fps);
  const speed = Math.hypot(gx - px, gy - py);
  const z = interpolate(frame, [T.BC - PRE, T.CD], [1, 1.06], ease);
  // the "nothing" creeps in from the edges while the gaze rests; every landing snaps the colour back
  let o = 0;
  for (let i = 0; i < GAZE_C.length; i++) {
    const land = Math.max(T.BC + 16, GAZE_C[i][0] + 6);
    const next = i + 1 < GAZE_C.length ? GAZE_C[i + 1][0] + 6 : 99999;
    if (frame >= land && frame < next) {
      o = interpolate(frame, [land + 4, land + 34], [0, 0.8], { ...clamp, easing: Easing.in(Easing.quad) });
    }
    if (frame >= next && frame < next + 12) {
      const peak = interpolate(next, [land + 4, land + 34], [0, 0.8], { ...clamp, easing: Easing.in(Easing.quad) });
      o = peak * (1 - spring({ frame: frame - next, fps, config: SPRINGS.snap }));
    }
  }
  const mask = `radial-gradient(ellipse 540px 420px at ${gx}px ${gy}px, transparent 0%, transparent 38%, #000 100%)`;
  const pulses = GAZE_C.slice(1).map(([at], i) => {
    const t = frame - (at + 8);
    if (t < 0 || t > 26) return null;
    return <circle key={i} cx={gx} cy={gy} r={80 + t * 12} fill="none" stroke={NB.cyan.light} strokeWidth={9} opacity={0.6 * (1 - t / 26)} />;
  });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "960px 560px" }}>
        <StreetSet />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: NOTHING, opacity: o, WebkitMaskImage: mask, maskImage: mask }} />
      <AbsoluteFill style={{ background: NB.night, opacity: Math.min(0.4, speed * 0.02) }} />
      <Svg>
        {pulses}
        <circle cx={gx} cy={gy} r={76} fill="none" stroke={alpha(NB.cyan.deep, 0.55)} strokeWidth={26} />
        <circle cx={gx} cy={gy} r={72} fill="none" stroke={NB.cyan.light} strokeWidth={11} />
        <circle cx={gx} cy={gy} r={11} fill={NB.cyan.deep} />
      </Svg>
      <Tag text="Keep jumping" hue="aqua" at={Math.max(c.jumping - 4, T.BC + 26)} out={c.alive - 8} x={960} y={920} seed={704} size={80} />
      <Tag text="World stays alive" hue="lime" at={c.alive} x={960} y={920} seed={705} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── D · snapshot cards: the brain patches the jumps, no seams ─────────────── */
const CARD = { w: 330, h: 380, gap: 76, y: 420, setY: 380 };
const SET_S = (CARD.w * 4) / 1920; // the 4 cards together = one street panorama
const ShotD: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const close = spring({ frame: frame - (c.seams - 20), fps, config: SPRINGS.slide });
  const gap = CARD.gap * (1 - close);
  const total = CARD.w * 4 + gap * 3;
  const left = 960 - total / 2;
  const brain = popIn(frame, fps, c.brain - 6);
  const glint = interpolate(frame, [c.seams + 10, c.seams + 50], [-300, 1700], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const border = 12 * (1 - close);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.violet.light} 0%, ${NB.violet.base} 100%)`, overflow: "hidden" }}>
      <Push s={T.CD} e={T.DE + 18} to={1.06} ox="50%" oy="60%">
        <Svg>
          <ellipse cx={960} cy={CARD.y + CARD.h + 70} rx={820} ry={44} fill={alpha(NB.violet.deep, 0.45)} />
        </Svg>
        {/* her brain above the strip */}
        <AbsoluteFill style={{ transform: `translateY(${microLife(frame, 9).y}px) scale(${brain.scale})`, transformOrigin: "960px 210px", opacity: brain.opacity }}>
          <Brain cx={960} cy={200} s={0.42} glow={0.35 + 0.25 * Math.sin(frame / 12) ** 2} />
        </AbsoluteFill>
        {/* dark gaps = the jumps */}
        <Svg>
          {[0, 1, 2].map((i) => {
            const gx = left + (i + 1) * CARD.w + i * gap;
            return gap > 1 ? <rect key={i} x={gx} y={CARD.y + 20} width={gap} height={CARD.h - 40} rx={Math.min(16, gap / 2)} fill={NB.night} opacity={popIn(frame, fps, cascade(i, T.CD + 14, 4)).opacity} /> : null;
          })}
        </Svg>
        {/* the 4 snapshot cards (crops of one street) */}
        {[0, 1, 2, 3].map((i) => {
          const p = popIn(frame, fps, cascade(i, T.CD + 2, 4));
          const x = left + i * (CARD.w + gap);
          return (
            <div key={i} style={{ position: "absolute", left: x - border, top: CARD.y - border, width: CARD.w + border * 2, height: CARD.h + border * 2, borderRadius: 18 + border, background: NB.cream.light, transform: `scale(${p.scale})`, opacity: p.opacity, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: border, top: border, width: CARD.w, height: CARD.h, overflow: "hidden", borderRadius: 16 * (1 - close) }}>
                <div style={{ position: "absolute", left: -i * CARD.w, top: -CARD.setY * SET_S, width: 1920, height: 1080, transform: `scale(${SET_S})`, transformOrigin: "0 0" }}>
                  <StreetSet />
                </div>
              </div>
            </div>
          );
        })}
        {/* a glint sweeps over the seamless picture */}
        {frame > c.seams && (
          <AbsoluteFill style={{ clipPath: `inset(${CARD.y}px ${960 - CARD.w * 2}px ${1080 - CARD.y - CARD.h}px ${960 - CARD.w * 2}px round 18px)` }}>
            <Svg>
              <path d={`M${glint},${CARD.y + CARD.h + 20} L${glint + 120},${CARD.y - 20} L${glint + 200},${CARD.y - 20} L${glint + 80},${CARD.y + CARD.h + 20}Z`} fill={alpha(NB.cream.light, 0.35)} />
            </Svg>
          </AbsoluteFill>
        )}
        {/* gold patches fly from the brain over each jump, then vanish when the seams close */}
        <Svg>
          {[0, 1, 2].map((i) => {
            const at = c.hiding - 8 + i * 6;
            const s = spring({ frame: frame - at, fps, config: SPRINGS.slide });
            if (s <= 0.001) return null;
            const gone = spring({ frame: frame - (c.seams - 24 + i * 3), fps, config: SPRINGS.snap });
            const tx = left + (i + 1) * CARD.w + i * gap + gap / 2;
            const ty = CARD.y + CARD.h / 2;
            const x = 960 + (tx - 960) * s;
            const y = 230 + (ty - 230) * s;
            return <Patch key={i} x={x} y={y} w={CARD.gap + 70} h={CARD.h * 0.62} r={(1 - s) * 40 + (i - 1) * 4} s={(0.35 + 0.65 * s) * (1 - gone)} glow={0.4 + 0.3 * Math.sin(frame / 8 + i) ** 2} o={Math.min(1, s * 3) * (1 - gone)} />;
          })}
        </Svg>
      </Push>
      <Tag text="Hides the jumps" hue="mango" at={c.hiding} out={c.seams - 8} x={960} y={920} seed={706} size={80} />
      <Tag text="No seams" hue="aqua" at={c.seams} x={960} y={920} seed={707} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── E/F/G · the math: 40 min → every day → 80 years → 2 years ─────────────── */
const CLOCK = { x: 640, y: 540, r: 250 };
const SLIVERS = new Array(26).fill(0).map((_, i) => rndRange("s12sl" + i, 8, 352));
const BAR = { x0: 200, x1: 1720, y: 820, h: 40 };
const yearX = (yr: number) => BAR.x0 + ((BAR.x1 - BAR.x0) * yr) / 80;
const BLOCK = { x: 1010, y: 330, s: 280 };
const LIFE_DOTS = new Array(64).fill(0).map((_, i) => ({
  x: BAR.x0 + 30 + ((BAR.x1 - BAR.x0 - 60) * (i + 0.5)) / 64 + rndRange("ld" + i, -8, 8),
  tx: BLOCK.x + rndRange("lx" + i, -100, 100),
  ty: BLOCK.y + rndRange("ly" + i, -100, 100),
}));
const MiniClock: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => {
  const w = (10 * Math.PI) / 180;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 10} fill={NB.violet.base} />
      <circle r={r} fill={NB.cream.light} />
      <path d={`M0,0 L0,${-r + 3} A${r - 3},${r - 3} 0 0 1 ${Math.sin(w) * (r - 3)},${-Math.cos(w) * (r - 3)}Z`} fill={NB.violet.deep} />
      <rect x={-4} y={-r * 0.7} width={8} height={r * 0.76} rx={4} fill={NB.orange.base} />
      <circle r={8} fill={NB.orange.deep} />
    </g>
  );
};
const GREY = { light: NB.cream.light, base: mix(NB.lilac.light, NB.cream.deep, 0.5), deep: NB.lilac.base };
const AGES: { yr: number; size: number; props: Partial<React.ComponentProps<typeof Person>> }[] = [
  { yr: 11, size: 300, props: { ...GIRL } },
  { yr: 30, size: 380, props: { ...GIRL, kid: false, hair: "bob", top: "sweater", topTone: NB.orange } },
  { yr: 55, size: 370, props: { ...GIRL, kid: false, hair: "bun", hairTone: { light: "#D28A6A", base: "#A8553A", deep: "#6E2E2A" }, top: "sweater", topTone: NB.magenta, glasses: NB.plum.base } },
  { yr: 78, size: 350, props: { ...GIRL, kid: false, hair: "bun", hairTone: GREY, top: "sweater", topTone: NB.lilac, bottom: "skirt", bottomTone: NB.plum, glasses: NB.plum.base } },
];
const ShotMath: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const land = T.DE + 18;
  // E: day-clock
  const gather = spring({ frame: frame - (c.forty - 24), fps, config: SPRINGS.slide });
  const wedge = spring({ frame: frame - (c.forty - 2), fps, config: SPRINGS.pop });
  const slivers = SLIVERS.map((a, i) => ({ a: a * (1 - gather), v: popIn(frame, fps, cascade(i, T.DE - 10, 2)).opacity * (gather < 0.97 ? 1 : 0) }));
  const clockIn = popIn(frame, fps, T.DE - PRE + 6);
  const exitE = c.lifetime - 34;
  const ex = glide(frame, fps, exitE, 0, -2100, 0.06);
  // F: the lifetime bar
  const barT = spring({ frame: frame - (c.lifetime - 22), fps, config: SPRINGS.slide });
  // G: the block
  const block = spring({ frame: frame - (c.two - 14), fps, config: SPRINGS.pop });
  const num = popIn(frame, fps, c.two - 2);
  const numOut = interpolate(frame, [T.EH - 14, T.EH - 2], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.mint.base} 0%, ${mix(NB.mint.light, NB.cream.light, 0.4)} 100%)`, overflow: "hidden" }}>
      <Push s={T.DE - PRE} e={T.EH} to={1.05} ox="53%" oy="40%">
        {/* ── E: the day-clock, 40 minutes, every day ── */}
        <AbsoluteFill style={{ transform: `translateX(${ex}px)` }}>
          <Svg>
            <ellipse cx={CLOCK.x} cy={CLOCK.y + CLOCK.r + 90} rx={CLOCK.r * 1.2} ry={40} fill={alpha(mix(NB.lilac.deep, NB.plum.base, 0.3), 0.35)} />
          </Svg>
          <AbsoluteFill style={{ transform: `scale(${clockIn.scale}) translateY(${microLife(frame, 2).y * 0.6}px)`, transformOrigin: `${CLOCK.x}px ${CLOCK.y}px`, opacity: clockIn.opacity }}>
            <DayClock cx={CLOCK.x} cy={CLOCK.y} r={CLOCK.r} slivers={slivers} wedge={wedge} hand={frame * 0.8} />
          </AbsoluteFill>
          <div style={{ position: "absolute", left: 1290, top: 250, transform: `translate(-50%, ${microLife(frame, 6).y}px)` }}>
            <BigNumber to={40} start={c.forty} end={c.forty + 50} hue="orchid" size={200} />
          </div>
          <Tag text="minutes a day" hue="orchid" at={c.aDay} x={1290} y={500} seed={708} size={60} />
          <Svg>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const p = popIn(frame, fps, cascade(i, c.everyDay - 6, 5));
              const x = 1010 + i * 112;
              const y = 760 + microLife(frame, i * 13).y * 0.6;
              return (
                <g key={i} transform={`translate(${x} ${y}) scale(${p.scale}) translate(${-x} ${-y})`} opacity={p.opacity}>
                  <MiniClock x={x} y={y} r={42} />
                </g>
              );
            })}
          </Svg>
        </AbsoluteFill>

        {/* ── F: the lifetime bar, 0 … 80 years, four ages of her ── */}
        <Svg>
          <ellipse cx={960} cy={BAR.y + 110} rx={880} ry={34} fill={alpha(mix(NB.lilac.deep, NB.plum.base, 0.3), 0.3 * barT)} />
          <g opacity={Math.min(1, barT * 4)}>
            <rect x={BAR.x0} y={BAR.y} width={(BAR.x1 - BAR.x0) * barT} height={BAR.h} rx={BAR.h / 2} fill={NB.lilac.base} />
            <rect x={BAR.x0} y={BAR.y + BAR.h * 0.55} width={(BAR.x1 - BAR.x0) * barT} height={BAR.h * 0.45} rx={BAR.h * 0.22} fill={shadeOf(NB.lilac, 0.2)} />
            <path d={`M${BAR.x0 + 24},${BAR.y + 10} L${BAR.x0 + Math.max(24, (BAR.x1 - BAR.x0) * barT - 24)},${BAR.y + 10}`} stroke={alpha(NB.cream.light, 0.8)} strokeWidth={7} strokeLinecap="round" />
            {[0, 20, 40, 60, 80].map((yr, i) => {
              const p = popIn(frame, fps, cascade(i, c.lifetime - 10, 5));
              return (
                <g key={yr} opacity={p.opacity} transform={`translate(${yearX(yr)} ${BAR.y + BAR.h + 22}) scale(${p.scale})`}>
                  <rect x={-4} y={-18} width={8} height={18} rx={4} fill={NB.violet.base} />
                  <text y={44} textAnchor="middle" fontFamily={FONT.display} fontWeight={700} fontSize={40} fill={NB.violet.deep}>
                    {yr === 80 ? "80 yrs" : yr}
                  </text>
                </g>
              );
            })}
          </g>
          {/* G: every day's blind minutes, sprinkled along her whole life, then gathered into one block */}
          {LIFE_DOTS.map((d, i) => {
            const at = cascade(i, c.lifetime + 4, 1.5);
            const p = popIn(frame, fps, at);
            if (p.opacity <= 0) return null;
            const fly = spring({ frame: frame - (c.adds - 6 + (i % 16)), fps, config: SPRINGS.slide });
            const x = d.x + (d.tx - d.x) * fly;
            const y = BAR.y + BAR.h / 2 + (d.ty - BAR.y - BAR.h / 2) * fly - Math.sin(fly * Math.PI) * 120;
            const o = p.opacity * (1 - interpolate(block, [0.5, 0.9], [0, 1], clamp));
            return <rect key={i} x={x - 4} y={y - 14} width={8} height={28} rx={4} fill={NB.violet.deep} opacity={o} transform={`rotate(${fly * rndRange("lr" + i, -60, 60)} ${x} ${y})`} />;
          })}
        </Svg>
        {AGES.map((a, i) => (
          <Person key={i} {...a.props} x={yearX(a.yr)} y={BAR.y + 6} size={a.size} in={cascade(i, c.lifetime - 4, 6)} pose={i === 3 && frame > c.eighty + 10 ? "wave" : "idle"} expression="happy" pupil={[i === 3 ? -0.3 : 0.4, -0.3]} seed={`age${i}`} />
        ))}
        {/* the 2-year block */}
        <AbsoluteFill style={{ transform: `scale(${Math.max(0, block)})`, transformOrigin: `${BLOCK.x}px ${BLOCK.y}px` }}>
          <Svg>
            <rect x={BLOCK.x - BLOCK.s / 2 + 10} y={BLOCK.y - BLOCK.s / 2 + 18} width={BLOCK.s} height={BLOCK.s} rx={40} fill={alpha(NB.violet.deep, 0.35)} />
            <rect x={BLOCK.x - BLOCK.s / 2} y={BLOCK.y - BLOCK.s / 2} width={BLOCK.s} height={BLOCK.s} rx={40} fill={NB.night} />
            <rect x={BLOCK.x - BLOCK.s / 2} y={BLOCK.y - BLOCK.s / 2} width={BLOCK.s} height={60} rx={30} fill={NB.dusk} />
            <rect x={BLOCK.x - BLOCK.s / 2} y={BLOCK.y - BLOCK.s / 2 + 40} width={BLOCK.s} height={40} fill={NB.night} />
            <path d={`M${BLOCK.x - BLOCK.s / 2 + 34},${BLOCK.y - BLOCK.s / 2 + 26} L${BLOCK.x - 20},${BLOCK.y - BLOCK.s / 2 + 26}`} stroke={alpha(NB.violet.light, 0.6)} strokeWidth={9} strokeLinecap="round" />
          </Svg>
          <div style={{ position: "absolute", left: BLOCK.x, top: BLOCK.y + 4, transform: `translate(-50%, -50%) scale(${num.scale})`, opacity: num.opacity * numOut, textAlign: "center", fontFamily: FONT.display, fontWeight: 700, color: NB.cream.light, lineHeight: 0.95 }}>
            <div style={{ fontSize: 190 }}>2</div>
            <div style={{ fontSize: 50, color: NB.lilac.light }}>years</div>
          </div>
        </AbsoluteFill>
      </Push>
      {/* equation bar */}
      <Tag text="Let's do the math" hue="lime" at={Math.max(c.math - 4, land + 6)} out={c.forty - 10} x={960} y={70} seed={709} size={72} />
      <Tag text="40 min" hue="orchid" at={c.forty} out={T.EH - 6} x={400} y={70} seed={710} size={58} />
      <Tag text="× 365 days" hue="sky" at={c.everyDay} out={T.EH - 6} x={730} y={70} seed={711} size={58} />
      <Tag text="× 80 years" hue="mango" at={c.eighty} out={T.EH - 6} x={1110} y={70} seed={712} size={58} />
      <Tag text="= 2+ years" hue="coral" at={c.two} out={T.EH - 6} x={1480} y={70} seed={713} size={58} />
      <Tag text="More than 2 years" hue="coral" at={c.two + 12} out={T.EH - 6} x={1470} y={330} seed={714} size={56} />
    </AbsoluteFill>
  );
};

/* ─────────────── H1 · inside the block: two full years in darkness ─────────────── */
const MOTES = new Array(22).fill(0).map((_, i) => ({ x: rndRange("mx" + i, 80, 1840), y: rndRange("my" + i, 60, 1020), r: rndRange("mr" + i, 3, 7), sp: rndRange("ms" + i, 0.15, 0.4) }));
const ShotH1: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const start = T.EH + DIVE;
  const sIn = start + 8;
  const d = useDart([[sIn + 30, -0.8], [sIn + 70, 0.8], [c.darkness - 6, 0]]);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, ${NB.dusk} 0%, ${NB.night} 70%)`, overflow: "hidden" }}>
      <Push s={start} e={T.H1H2} to={1.08} ox="50%" oy="60%">
        <Svg>
          {MOTES.map((m, i) => (
            <circle key={i} cx={m.x + Math.sin((frame + i * 40) / 70) * 20} cy={m.y - (frame - start) * m.sp} r={m.r} fill={alpha(NB.violet.light, 0.35 + 0.2 * Math.sin(frame / 30 + i))} />
          ))}
        </Svg>
        <LightBlob x={960} y={720} r={380} color={NB.violet.base} opacity={0.55} />
        <Svg>
          <ellipse cx={960} cy={900} rx={190} ry={26} fill={alpha(NB.night, 0.6)} />
        </Svg>
        <Person {...GIRL} x={960} y={900} size={380} in={sIn} pose="idle" expression={frame > c.darkness ? "worried" : "curious"} pupil={[d.g, 0]} eyeSquash={d.squash} dim={0.38} dimTo={NB.violet.deep} seed="girlDark" />
      </Push>
      <Tag text="2 full years" hue="orchid" at={Math.max(c.twoFull + 6, sIn + 4)} x={960} y={150} seed={715} size={84} />
      <Tag text="In darkness" hue="sky" at={c.darkness} x={960} y={920} seed={716} size={72} />
    </AbsoluteFill>
  );
};

/* ─────────────── H2 · her memories: dark frames never make it in ─────────────── */
const MEM = { w: 576, h: 324, gap: 40, y: 380, speed: 4 };
type MemKind = "bed" | "street" | "dark" | "hall" | "dusk" | "stadium" | "bedEve";
const MEMS: MemKind[] = ["bed", "street", "dark", "hall", "dark", "dusk", "stadium", "bedEve"];
const MemSet: React.FC<{ k: MemKind }> = ({ k }) => {
  if (k === "bed") return <Bedroom />;
  if (k === "bedEve") return <Bedroom evening />;
  if (k === "street") return <StreetSet />;
  if (k === "dusk") return <StreetSet dusk />;
  if (k === "hall") return <Hallway />;
  if (k === "stadium") return <Stadium />;
  return null;
};
const ShotH2: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const x0 = -328 - MEM.speed * (frame - T.H1H2);
  const closeAt = [c.experienced - 2, c.remember - 2];
  let darkN = 0;
  let x = x0;
  const cards: React.ReactNode[] = [];
  MEMS.forEach((k, i) => {
    let k01 = 1;
    if (k === "dark") {
      k01 = 1 - spring({ frame: frame - closeAt[darkN], fps, config: SPRINGS.snap });
      darkN++;
    }
    const w = MEM.w * k01;
    const cx = x + w / 2;
    if (x + w > -40 && x < 1960 && k01 > 0.01) {
      cards.push(
        <div key={i} style={{ position: "absolute", left: cx - MEM.w / 2, top: MEM.y, width: MEM.w, height: MEM.h, transform: `scaleX(${k01})`, borderRadius: 14, overflow: "hidden", background: k === "dark" ? NB.night : NB.cream.base }}>
          {k === "dark" ? (
            <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, ${NB.dusk} 0%, ${NB.night} 75%)` }} />
          ) : (
            <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${MEM.w / 1920})`, transformOrigin: "0 0" }}>
              <MemSet k={k} />
            </div>
          )}
        </div>,
      );
    }
    x += (MEM.w + MEM.gap) * k01;
  });
  const holes = new Array(26).fill(0).map((_, i) => {
    const hx = ((i * 80 - (frame - T.H1H2) * MEM.speed) % 2080 + 2080) % 2080 - 80;
    return hx;
  });
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.pink.light} 0%, ${mix(NB.pink.base, NB.lilac.base, 0.4)} 100%)`, overflow: "hidden" }}>
      <Push s={T.H1H2} e={T.H2I + 18} to={1.05} ox="50%" oy="50%">
        <Svg>
          <rect x={-40} y={MEM.y - 62} width={2000} height={MEM.h + 124} fill={NB.violet.deep} />
          <rect x={-40} y={MEM.y + MEM.h + 30} width={2000} height={32} fill={shadeOf(NB.violet, 0.25)} />
          {holes.map((hx, i) => (
            <g key={i}>
              <rect x={hx} y={MEM.y - 46} width={40} height={26} rx={8} fill={NB.pink.light} />
              <rect x={hx} y={MEM.y + MEM.h + 20} width={40} height={26} rx={8} fill={NB.pink.light} />
            </g>
          ))}
        </Svg>
        {cards}
      </Push>
      <Tag text="Never experienced" hue="orchid" at={c.experienced + 4} out={c.remember - 8} x={960} y={150} seed={717} size={80} />
      <Tag text="Never remembered" hue="sky" at={c.remember + 4} x={960} y={150} seed={718} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── I · on her bed: "Two years… and I never noticed a thing." ─────────────── */
const GIRL_I = { x: 470, y: FLOOR + 20, size: 560 };
const eyeI: P = [GIRL_I.x + 24, GIRL_I.y - (546 - 96) * (GIRL_I.size / 600)];
const ShotI: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const scene = useScene();
  const d = useDart([[T.H2I + 40, 0.7], [c.viewer + 50, -0.3], [c.noticed - 8, 0.8], [c.noticed + 40, 0.3]]);
  const pose = frame >= c.noticed - 14 ? "shrug" : frame >= c.viewer - 6 ? "think" : "idle";
  return (
    <Push s={T.H2I - PRE} e={T.IJ + 18} to={1.07} ox="30%" oy="55%">
      <Bedroom />
      <Person {...GIRL} x={GIRL_I.x} y={GIRL_I.y} size={GIRL_I.size} seated pose={pose} expression={frame >= c.noticed - 14 ? "surprised" : "curious"} talking={isSpeaking(scene, frame)} look={[0.5, -0.1]} pupil={[d.g, -0.1]} eyeSquash={d.squash} seed="girl" />
      <Tag text="Never noticed" hue="sky" at={c.noticed} x={1180} y={170} seed={719} size={80} />
    </Push>
  );
};

/* ─────────────── J · her world in a frame: not live ─────────────── */
const ShotJ: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pull = spring({ frame: frame - (c.world - 26), fps, config: SPRINGS.slide });
  const k = 1.04 - 0.3 * pull + interpolate(frame, [T.IJ - PRE, c.world - 26], [0, 0.02], ease) * (1 - pull);
  const w = 1920 * k;
  const h = 1080 * k;
  const L = 960 - w / 2;
  const Tp = 540 - h / 2 + 20 * pull;
  const badge = popIn(frame, fps, c.world + 14);
  const strike = interpolate(frame, [c.broadcast - 4, c.broadcast + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const dead = interpolate(frame, [c.broadcast + 4, c.broadcast + 16], [0, 1], clamp);
  const dot = 0.55 + 0.45 * Math.cos(frame / 9.5);
  const bx = L + 150;
  const by = Tp + 90;
  const red = mix(NB.red.base, NB.lilac.deep, dead);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.violet.light} 0%, ${NB.violet.base} 100%)`, overflow: "hidden" }}>
      {/* screen bezel */}
      <Svg>
        <rect x={L - 34} y={Tp - 34 + 18} width={w + 68} height={h + 68} rx={56} fill={alpha(NB.violet.deep, 0.5)} />
        <rect x={L - 34} y={Tp - 34} width={w + 68} height={h + 68} rx={56} fill={NB.plum.base} />
        <rect x={L - 34} y={Tp - 34} width={w + 68} height={60} rx={30} fill={NB.plum.light} />
        <rect x={L - 34} y={Tp - 6} width={w + 68} height={40} fill={NB.plum.base} />
      </Svg>
      <div style={{ position: "absolute", left: L, top: Tp, width: w, height: h, overflow: "hidden", borderRadius: 28 * pull }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: "0 0" }}>
          <StreetSet />
        </div>
      </div>
      {/* LIVE badge, struck out on "broadcast" */}
      <div style={{ position: "absolute", left: bx, top: by, transform: `translate(-50%, -50%) scale(${badge.scale})`, opacity: badge.opacity }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 30px", borderRadius: 40, background: red, boxShadow: `0 6px 0 ${shadeOf(NB.red, 0.25)}`, fontFamily: FONT.display, fontWeight: 700, fontSize: 56, color: NB.cream.light, letterSpacing: 3 }}>
          <div style={{ width: 26, height: 26, borderRadius: 13, background: NB.cream.light, opacity: dead > 0 ? 1 - dead : dot }} />
          LIVE
        </div>
        <svg width={260} height={120} style={{ position: "absolute", left: -20, top: -20, overflow: "visible" }}>
          <path d="M14,96 L234,16" stroke={NB.plum.deep} strokeWidth={24} strokeLinecap="round" pathLength={1} strokeDasharray={`${strike} 1`} opacity={0.35} /><path d="M10,90 L230,10" stroke={NB.cream.light} strokeWidth={18} strokeLinecap="round" pathLength={1} strokeDasharray={`${strike} 1`} />
        </svg>
      </div>
      <Tag text="That's the point" hue="mango" at={Math.max(c.point - 6, T.IJ + 24)} out={c.world - 10} x={960} y={90} seed={720} size={80} />
      <Tag text="Not live" hue="coral" at={c.broadcast + 12} x={960} y={14} seed={721} size={72} />
    </AbsoluteFill>
  );
};

/* ─────────────── the scene: shots chained by transitions ─────────────── */
const S12: SceneComponent = () => {
  const c: Cues = {
    blindness: useCue("blindness"),
    flaw: useCue("flaw"),
    price: useCue("price"),
    seeing: useCue("seeing at all"),
    jumping: useCue("keep jumping"),
    alive: useCue("alive"),
    brain: useCue("your brain has"),
    hiding: useCue("hiding"),
    seams: useCue("seams"),
    math: useCue("math"),
    forty: useCue("Forty minutes"),
    aDay: useCue("a day"),
    everyDay: useCue("Every day"),
    lifetime: useCue("lifetime"),
    eighty: useCue("eighty"),
    adds: useCue("adds up"),
    two: useCue("two years"),
    twoFull: useCue("Two full years"),
    darkness: useCue("darkness"),
    experienced: useCue("experienced"),
    remember: useCue("remember"),
    viewer: useCue("Two years", { nth: 2 }),
    noticed: useCue("noticed"),
    point: useCue("point"),
    world: useCue("world you see"),
    broadcast: useCue("broadcast"),
  };
  const head = headA(T.AB);
  return (
    <AbsoluteFill style={{ background: NB.mint.base }}>
      <IrisWipe
        at={T.AB}
        color={NB.yellow.base}
        x={head[0]}
        y={head[1]}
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
                  <IrisWipe
                    at={T.DE}
                    color={NB.violet.base}
                    x={960}
                    y={CARD.y + CARD.h / 2}
                    a={<ShotD c={c} />}
                    b={
                      <DiveZoom
                        at={T.EH}
                        duration={DIVE}
                        x={BLOCK.x}
                        y={BLOCK.y}
                        maxScale={12}
                        a={<ShotMath c={c} />}
                        b={
                          <Cut
                            at={T.H1H2}
                            a={<ShotH1 c={c} />}
                            b={
                              <WhipSlide
                                at={T.H2I}
                                a={<ShotH2 c={c} />}
                                b={<IrisWipe at={T.IJ} color={NB.cyan.base} x={eyeI[0]} y={eyeI[1]} a={<ShotI c={c} />} b={<ShotJ c={c} />} />}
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
S12.enter = "cut";
export default S12;
