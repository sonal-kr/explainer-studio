/**
 * S13 — It's a story: the brain's best guess (8:48–9:28). Plan: ../plans/S13.md. House style v3. END OF THE VIDEO.
 * Shots: A/B her street in S12's screen frame glides into a grid of 6 cards under her brain (snapshots, blur
 * deleted, holes filled, colours guessed, time stretched, future predicted) → the cards pile up, the finished
 * picture grows to full screen ("smooth and seamless", "reality") → pull-out: the picture floats over her brain
 * inside her head ("never directly") → (cut) D film strip of her life, GUESS stamps → (whip) E dusk street,
 * beautiful guess → (iris) F bedroom, she walks to the mirror → (cut) G mirror close-up: left eye, right eye →
 * (cut) H at the mirror: thanks, her brain in a bubble, push in, violet iris closes on her reflection.
 */
import { Sfx } from "../../../kit/sound";
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, FONT, HueName, mix, NB, SPRINGS, shadeOf } from "../../../kit/theme";
import { LightBlob } from "../../../kit/atmosphere";
import { cascade, glide, lagged, microLife, popIn, velocity } from "../../../kit/motion";
import { IrisWipe, WhipSlide } from "../../../kit/transitions";
import { useCue } from "../../../kit/sync";
import { SceneComponent } from "../../../kit/video";
import {
  Bedroom,
  Brain,
  CricketBall,
  Cut,
  EyeBall,
  GIRL,
  GROUND,
  HALL_CLOCK,
  Hallway,
  Mirror,
  Mosaic,
  Patch,
  Person,
  PITCH_Y,
  Push,
  Stadium,
  StreetSet,
  Stumps,
  STUMPS_BAT,
  Tag,
  tickAngle,
  useDart,
  WallClock,
} from "../parts";

/* transition frames (scene frames) */
const T = { BD: 1290, DE: 1580, EF: 1790, FG: 1962, GH: 2095 } as const;
const PRE = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };

type Cues = Record<string, number>;
type P = [number, number];

const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>
    {children}
  </svg>
);

/** Sum of springs toward each key [frame, value] (smooth retargeting camera). */
const springPath = (keys: [number, number][], f: number, fps: number, config = SPRINGS.slide) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) v += (keys[i][1] - keys[i - 1][1]) * spring({ frame: f - keys[i][0], fps, config });
  return v;
};

/* ─────────────── a card = a little screen (plum bezel, same as S12's frame) ─────────────── */
type Rect = { cx: number; cy: number; w: number; bez: number; rad: number; rot?: number; s?: number; o?: number };
const Card: React.FC<{ r: Rect; children: React.ReactNode; ring?: number; caption?: React.ReactNode }> = ({ r, children, ring = 0, caption }) => {
  const w = r.w;
  const h = (w * 9) / 16;
  const k = w / 1920;
  const b = r.bez;
  return (
    <div style={{ position: "absolute", left: r.cx, top: r.cy, width: 0, height: 0, transform: `rotate(${r.rot ?? 0}deg) scale(${r.s ?? 1})`, opacity: r.o ?? 1 }}>
      {b > 0.5 && (
        <>
          <div style={{ position: "absolute", left: -w / 2 - b, top: -h / 2 - b + b * 0.55, width: w + b * 2, height: h + b * 2, borderRadius: r.rad + b, background: alpha(NB.violet.deep, 0.5) }} />
          <div style={{ position: "absolute", left: -w / 2 - b, top: -h / 2 - b, width: w + b * 2, height: h + b * 2, borderRadius: r.rad + b, background: `linear-gradient(180deg, ${NB.plum.light} 0px, ${NB.plum.light} ${b * 0.8}px, ${NB.plum.base} ${b * 0.8}px)` }} />
        </>
      )}
      {ring > 0.01 && (
        <div style={{ position: "absolute", left: -w / 2 - b - 16, top: -h / 2 - b - 16, width: w + b * 2 + 32, height: h + b * 2 + 32, borderRadius: r.rad + b + 16, border: `9px solid ${NB.yellow.base}`, boxSizing: "border-box", opacity: ring }} />
      )}
      <div style={{ position: "absolute", left: -w / 2, top: -h / 2, width: w, height: h, overflow: "hidden", borderRadius: r.rad }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: "0 0" }}>{children}</div>
      </div>
      {caption}
    </div>
  );
};

/* ─────────────── the six card contents (drawn at 1920×1080, scaled into the card) ─────────────── */
const SPOTS: P[] = [
  [610, 470],
  [1060, 640],
  [1560, 560],
];
/** 1 · low-res street, a few sharp snapshots (S02) */
const CardSnap: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const crumbleAt = c.gathers - 4;
  const show = (x: number, y: number) => {
    const d = Math.hypot(x - 960, y - 540) / 1100;
    return interpolate(frame, [crumbleAt + (1 - d) * 22, crumbleAt + (1 - d) * 22 + 5], [0, 1], clamp);
  };
  return (
    <AbsoluteFill>
      <StreetSet />
      {frame > crumbleAt && <Mosaic plate="street" cell={64} show={show} />}
      {SPOTS.map(([x, y], i) => {
        const p = popIn(frame, fps, c.sharp - 6 + i * 9);
        if (p.opacity <= 0) return null;
        const r = 190 * p.scale;
        return (
          <React.Fragment key={i}>
            <AbsoluteFill style={{ clipPath: `circle(${Math.max(0, r)}px at ${x}px ${y}px)` }}>
              <StreetSet />
            </AbsoluteFill>
            <Svg>
              <circle cx={x} cy={y} r={r + 14} stroke={alpha(NB.cyan.light, 0.4)} strokeWidth={30} fill="none" />
              <circle cx={x} cy={y} r={r} stroke={NB.cyan.light} strokeWidth={20} fill="none" />
            </Svg>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

/** 2 · a smeared copy of the street, wiped away by an eraser (the blur gets deleted) */
const CardBlur: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const e = interpolate(frame, [c.deletes - 8, c.blur + 14], [0, 1], ease);
  const ex = -160 + e * 2240;
  return (
    <AbsoluteFill>
      <StreetSet />
      <AbsoluteFill style={{ clipPath: `inset(0px 0px 0px ${Math.max(0, ex)}px)` }}>
        <Mosaic plate="street" cell={32} smear={2.6} drift={14} rowShift={(r) => Math.sin(r * 0.9 + frame / 9) * 40} />
      </AbsoluteFill>
      {e > 0 && e < 1 && (
        <Svg>
          <g transform={`translate(${ex} 540) rotate(10)`}>
            <rect x={-90 + 14} y={-430 + 24} width={180} height={860} rx={50} fill={alpha(NB.plum.deep, 0.25)} />
            <rect x={-90} y={-430} width={180} height={860} rx={50} fill={NB.pink.base} />
            <rect x={-90} y={-430} width={70} height={860} rx={35} fill={shadeOf(NB.pink, 0.2)} />
            <rect x={-90} y={-150} width={180} height={300} fill={NB.cyan.base} />
            <rect x={-90} y={-150} width={70} height={300} fill={NB.cyan.deep} />
            <path d="M40,-380 L40,-200" stroke={alpha(NB.pink.light, 0.9)} strokeWidth={22} strokeLinecap="round" />
          </g>
        </Svg>
      )}
    </AbsoluteFill>
  );
};

/** 3 · a dark hole (the blind spot) gets a gold patch (S07/S08) */
const HOLE = { x: 1120, y: 560, rx: 230, ry: 270 };
const CardHole: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - (c.fills - 10), fps, config: SPRINGS.slide });
  const gone = spring({ frame: frame - (c.holes + 46), fps, config: SPRINGS.snap });
  const y = -500 + (HOLE.y + 500) * s;
  return (
    <AbsoluteFill>
      <StreetSet />
      <Svg>
        {s < 0.97 && <ellipse cx={HOLE.x} cy={HOLE.y} rx={HOLE.rx} ry={HOLE.ry} fill={NB.night} />}
        {s > 0.001 && gone < 0.999 && <Patch x={HOLE.x} y={y} w={560} h={620} r={(1 - s) * 30} s={1 - gone} glow={0.4 + 0.3 * Math.sin(frame / 8) ** 2} o={Math.min(1, s * 3)} />}
      </Svg>
    </AbsoluteFill>
  );
};

/** 4 · grey edges, colour painted back from the centre (S08) */
const CardColor: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = spring({ frame: frame - (c.guesses - 6), fps, config: SPRINGS.slide });
  const R = 300 + 1500 * g;
  const mask = `radial-gradient(circle ${R}px at 960px 560px, #000 0%, #000 78%, transparent 100%)`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "grayscale(0.92) brightness(1.07)" }}>
        <StreetSet />
      </AbsoluteFill>
      <AbsoluteFill style={{ WebkitMaskImage: mask, maskImage: mask }}>
        <StreetSet />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 5 · THE hallway clock: the second hand hangs, glowing gold (S05/S06) */
const CardTime: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hang = c.stretches - 8;
  const ticks = [60, 120, 180, 240, 300, 360, 420, hang, hang + 110, hang + 170, hang + 230, hang + 290];
  const sec = tickAngle(ticks, frame, fps, 0);
  const glow = interpolate(frame, [hang, hang + 8, hang + 96, hang + 110], [0, 1, 1, 0], clamp);
  const z = 2.3;
  return (
    <AbsoluteFill style={{ transform: `scale(${z}) translate(${960 - HALL_CLOCK.x}px, ${540 - HALL_CLOCK.y - 20}px)`, transformOrigin: "960px 540px" }}>
      <Hallway />
      <WallClock cx={HALL_CLOCK.x} cy={HALL_CLOCK.y} r={HALL_CLOCK.r} sec={sec} glow={glow} wobble={glow * Math.sin(frame / 3) * 1.2} />
    </AbsoluteFill>
  );
};

/** 6 · the cricket pitch: the gaze ring jumps to the bounce spot before the ball (S10) */
const BOUNCE: P = [1240, PITCH_Y - 14];
const CardFuture: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const jump = spring({ frame: frame - (c.predicts - 6), fps, config: SPRINGS.snap });
  const R0: P = [420, 600];
  const gx = R0[0] + (BOUNCE[0] - R0[0]) * jump;
  const gy = R0[1] + (BOUNCE[1] - R0[1]) * jump;
  const rel = c.predicts + 18;
  const hit = c.future + 16;
  let bx = R0[0];
  let by = R0[1];
  if (frame >= rel && frame < hit) {
    const t = (frame - rel) / (hit - rel);
    bx = R0[0] + (BOUNCE[0] - R0[0]) * t;
    by = R0[1] + (BOUNCE[1] - R0[1]) * t * t;
  } else if (frame >= hit) {
    const t = Math.min(1.4, (frame - hit) / 26);
    bx = BOUNCE[0] + (STUMPS_BAT - 30 - BOUNCE[0]) * t;
    by = BOUNCE[1] - 230 * Math.sin(Math.min(1, t) * Math.PI * 0.5);
  }
  const pulse = frame >= hit && frame < hit + 24 ? (frame - hit) / 24 : -1;
  return (
    <AbsoluteFill style={{ transform: "scale(1.35)", transformOrigin: "960px 820px" }}>
      <Stadium />
      <Svg>
        <Stumps x={STUMPS_BAT} />
        <path d={`M${R0[0]},${R0[1]} Q${(R0[0] + BOUNCE[0]) / 2},${R0[1] - 20} ${BOUNCE[0]},${BOUNCE[1]}`} stroke={alpha(NB.cyan.light, 0.75 * jump)} strokeWidth={10} strokeDasharray="26 22" strokeLinecap="round" fill="none" />
        {pulse >= 0 && <circle cx={BOUNCE[0]} cy={BOUNCE[1]} r={70 + pulse * 120} stroke={NB.cyan.light} strokeWidth={12} fill="none" opacity={1 - pulse} />}
        <circle cx={gx} cy={gy} r={74} fill="none" stroke={alpha(NB.cyan.deep, 0.55)} strokeWidth={26} />
        <circle cx={gx} cy={gy} r={70} fill="none" stroke={NB.cyan.light} strokeWidth={12} />
        <CricketBall x={bx} y={by} r={30} spin={frame * 14} />
      </Svg>
    </AbsoluteFill>
  );
};

/* ─────────────── A/B/C · story cards → the finished picture → inside her head ─────────────── */
const SLOTS: P[] = [
  [400, 500],
  [960, 500],
  [1520, 500],
  [400, 830],
  [960, 830],
  [1520, 830],
];
const CW = 480;
const PILE: P = [960, 560];
const PIC = { cx: 1240, cy: 250, w: 640 };
const HEAD = { eye: [420, 650] as P, brain: [1240, 700] as P };
const NERVE = { p0: [560, 640] as P, p1: [800, 420] as P, p2: [1060, 660] as P };
const bez = (t: number): P => [
  (1 - t) * (1 - t) * NERVE.p0[0] + 2 * (1 - t) * t * NERVE.p1[0] + t * t * NERVE.p2[0],
  (1 - t) * (1 - t) * NERVE.p0[1] + 2 * (1 - t) * t * NERVE.p1[1] + t * t * NERVE.p2[1],
];
const walkC = (f: number) => interpolate(f, [640, 1290], [240, 1180], clamp);

const ShotStory: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const M = c.thenHands - 26; // the cards start piling up
  const act = [c.sharp - 8, c.deletes - 8, c.fills - 8, c.guesses - 8, c.stretches - 8, c.predicts - 8];
  const active = frame >= M - 6 ? -1 : act.reduce((a, at, i) => (frame >= at ? i : a), -1);
  // camera drifts toward the active card
  const camKeys = (axis: 0 | 1): [number, number][] => [[0, axis ? 540 : 960], ...act.map((at, i) => [at - 6, (axis ? 540 : 960) + (SLOTS[i][axis] - (axis ? 540 : 960)) * 0.06] as [number, number]), [M - 10, axis ? 540 : 960]];
  const cx = springPath(camKeys(0), frame, fps);
  const cy = springPath(camKeys(1), frame, fps);
  const cz = springPath([[0, 1], [70, 1.0], [act[0] - 6, 1.025], [M - 10, 1]], frame, fps) * interpolate(frame, [0, 60], [1, 1.015], ease);

  // card 0 = S12's screen frame gliding into its slot
  const g0 = spring({ frame: frame - 62, fps, config: SPRINGS.slide });
  const r0: Rect = { cx: 960 + (SLOTS[0][0] - 960) * g0, cy: 560 + (SLOTS[0][1] - 560) * g0, w: 1420.8 + (CW - 1420.8) * g0, bez: 34 + (14 - 34) * g0, rad: 28 + (22 - 28) * g0 };
  const badge = 1 - spring({ frame: frame - 52, fps, config: SPRINGS.snap });
  const brain = popIn(frame, fps, c.brain - 14);

  // the pile, the finished picture, the growth to full screen, the pull-out into her head
  const res = popIn(frame, fps, M + 20);
  const grow = interpolate(frame, [c.hands - 6, c.result + 10], [0, 1], ease);
  const pull = spring({ frame: frame - (c.youHave - 30), fps, config: SPRINGS.slide });
  const full = grow >= 1 && pull <= 0;
  const head = frame >= c.smooth; // the studio behind is swapped for her head while the picture covers it
  const resRect: Rect = (() => {
    const w0 = 760 + (1920 - 760) * grow;
    const cy0 = PILE[1] + (540 - PILE[1]) * grow;
    const b0 = 14 * (1 - grow);
    return {
      cx: 960 + (PIC.cx - 960) * pull,
      cy: cy0 + (PIC.cy - cy0) * pull,
      w: w0 + (PIC.w - w0) * pull,
      bez: b0 + 14 * pull,
      rad: 22 * (1 - grow) + 22 * pull,
      s: res.scale,
      o: res.opacity,
    };
  })();
  const glint = interpolate(frame, [c.smooth + 4, c.smooth + 50], [-400, 2300], ease);
  const flash = interpolate(frame, [c.reality - 2, c.reality + 2, c.reality + 8], [0, 0.32, 0], clamp);
  const hairSwing = Math.max(-20, Math.min(20, lagged((f) => velocity(walkC, f), frame, 3) * 3));
  const d = useDart([[c.youHave + 30, 0.6], [c.directly - 6, -0.5], [c.notOnce - 6, 0.4], [c.notOnce + 40, 0]], 0.12);
  const pieces = [CardSnap, CardBlur, CardHole, CardColor, CardTime, CardFuture];
  const capt: [string, HueName][] = [
    ["Sharp snapshots", "aqua"],
    ["Blur deleted", "sky"],
    ["Holes filled", "mango"],
    ["Colors guessed", "lime"],
    ["Time stretched", "orchid"],
    ["Future predicted", "coral"],
  ];
  const capAt = [c.snapshots, c.blur, c.holes, c.colors, c.time, c.future];
  const hide = frame >= M + 34; // the finished picture covers the pile
  const resultContent = (
    <StreetSet>
      <Person {...GIRL} x={walkC(frame)} y={GROUND + 132} size={470} pose="strap" backpack={NB.magenta} stride={Math.sin(frame / 7) * 0.9} lean={4} hairSwing={hairSwing} expression="happy" seed="girl" />
    </StreetSet>
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* ── background: violet studio (S12's last shot), later her head (magenta) ── */}
      {!head ? (
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.violet.light} 0%, ${NB.violet.base} 100%)` }} />
      ) : (
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 60% 45%, ${NB.magenta.light} 0%, ${NB.magenta.base} 45%, ${NB.magenta.deep} 100%)` }} />
      )}
      {!full && (
        <AbsoluteFill style={{ transform: `scale(${cz}) translate(${960 - cx}px, ${540 - cy}px)`, transformOrigin: "960px 540px" }}>
          {!head && (
            <>
              <Svg>
                <ellipse cx={960} cy={1010} rx={900} ry={40} fill={alpha(NB.violet.deep, 0.4)} />
              </Svg>
              {/* her brain */}
              <AbsoluteFill style={{ transform: `translateY(${microLife(frame, 9).y}px) scale(${brain.scale})`, transformOrigin: "960px 190px", opacity: brain.opacity }}>
                <Brain cx={960} cy={190} s={0.4} glow={0.35 + 0.25 * Math.sin(frame / 12) ** 2} />
              </AbsoluteFill>
              {/* the six cards */}
              {!hide &&
                pieces.map((Piece, i) => {
                  const pileT = spring({ frame: frame - (M + i * 3), fps, config: SPRINGS.slide });
                  const m = microLife(frame, i * 23);
                  let r: Rect;
                  if (i === 0) r = { ...r0 };
                  else {
                    const p = popIn(frame, fps, cascade(i - 1, 70, 4));
                    r = { cx: SLOTS[i][0], cy: SLOTS[i][1], w: CW, bez: 14, rad: 22, s: p.scale, o: p.opacity };
                  }
                  if (frame > 100) r.cy += m.y * 0.6;
                  r = { ...r, cx: r.cx + (PILE[0] - r.cx) * pileT, cy: r.cy + (PILE[1] - r.cy) * pileT, w: r.w + (720 - r.w) * pileT, rot: pileT * (i - 2.5) * 5 };
                  const on = active === i ? 1 : 0;
                  const ring = active === i ? Math.min(1, (frame - act[i]) / 6) : 0;
                  r.s = (r.s ?? 1) * (1 + 0.05 * on * Math.min(1, (frame - act[Math.max(0, i)]) / 8));
                  return (
                    <Card
                      key={i}
                      r={r}
                      ring={ring}
                      caption={
                        <div style={{ position: "absolute", left: 0, top: (CW * 9) / 32 + 14 - 34 }}>
                          <Tag text={capt[i][0]} hue={capt[i][1]} at={Math.max(capAt[i] - 4, 100)} out={M} x={0} y={0} seed={1300 + i} size={40} />
                        </div>
                      }
                    >
                      <Piece c={c} />
                    </Card>
                  );
                })}
              {/* S12's LIVE badge (struck out) snaps away */}
              {badge > 0.01 && (
                <div style={{ position: "absolute", left: 399.6, top: 250.4, transform: `translate(-50%, -50%) scale(${badge})` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 30px", borderRadius: 40, background: NB.lilac.deep, boxShadow: `0 6px 0 ${shadeOf(NB.red, 0.25)}`, fontFamily: FONT.display, fontWeight: 700, fontSize: 56, color: NB.cream.light, letterSpacing: 3 }}>
                    <div style={{ width: 26, height: 26, borderRadius: 13, background: NB.cream.light, opacity: 0 }} />
                    LIVE
                  </div>
                  <svg width={260} height={120} style={{ position: "absolute", left: -20, top: -20, overflow: "visible" }}>
                    <path d="M14,96 L234,16" stroke={NB.plum.deep} strokeWidth={24} strokeLinecap="round" opacity={0.35} />
                    <path d="M10,90 L230,10" stroke={NB.cream.light} strokeWidth={18} strokeLinecap="round" />
                  </svg>
                </div>
              )}
            </>
          )}
          {/* ── her head: eye → optic nerve → brain, the picture floating above ── */}
          {head && (
            <>
              <Svg>
                {(() => {
                  const nerve = `M${NERVE.p0[0]},${NERVE.p0[1]} Q${NERVE.p1[0]},${NERVE.p1[1]} ${NERVE.p2[0]},${NERVE.p2[1]}`;
                  return (
                    <>
                      <path d={nerve} stroke={NB.pink.deep} strokeWidth={56} strokeLinecap="round" fill="none" />
                      <path d={nerve} stroke={NB.pink.base} strokeWidth={36} strokeLinecap="round" fill="none" />
                      <path d={nerve} stroke={alpha(NB.pink.light, 0.8)} strokeWidth={10} strokeLinecap="round" fill="none" transform="translate(6 -10)" />
                      {new Array(6).fill(0).map((_, i) => {
                        const t = (((frame + i * 12) % 72) + 72) % 72 / 72;
                        const [x, y] = bez(t);
                        return <circle key={i} cx={x} cy={y} r={14} fill={NB.cyan.light} opacity={Math.sin(t * Math.PI)} />;
                      })}
                    </>
                  );
                })()}
                {/* soft beam: the brain builds the picture */}
                <path d={`M${HEAD.brain[0] - 60},${HEAD.brain[1] - 170} L${PIC.cx - PIC.w / 2 + 40},${PIC.cy + 175} L${PIC.cx + PIC.w / 2 - 40},${PIC.cy + 175} L${HEAD.brain[0] + 60},${HEAD.brain[1] - 170}Z`} fill={alpha(NB.yellow.light, (0.22 + 0.06 * Math.sin(frame / 10)) * pull)} />
              </Svg>
              <AbsoluteFill style={{ transform: `translateY(${microLife(frame, 4).y}px)` }}>
                <Brain cx={HEAD.brain[0]} cy={HEAD.brain[1]} s={0.8} glow={0.55 + Math.sin(frame / 20) * 0.1} />
              </AbsoluteFill>
              <AbsoluteFill style={{ transform: `translateY(${microLife(frame, 5).y}px)` }}>
                <EyeBall cx={HEAD.eye[0]} cy={HEAD.eye[1]} r={150} gaze={d.g} squash={d.squash} />
              </AbsoluteFill>
            </>
          )}
          {/* the finished picture: pops on the pile, grows to full screen, then floats over her brain */}
          {frame >= M + 20 && !full && (
            <Card r={resRect}>
              {resultContent}
              {frame > c.smooth && frame < c.smooth + 60 && (
                <Svg>
                  <path d={`M${glint},1100 L${glint + 300},-20 L${glint + 480},-20 L${glint + 180},1100Z`} fill={alpha(NB.cream.light, 0.3)} />
                </Svg>
              )}
            </Card>
          )}
        </AbsoluteFill>
      )}
      {full && (
        <AbsoluteFill>
          {resultContent}
          {frame > c.smooth && frame < c.smooth + 60 && (
            <Svg>
              <path d={`M${glint},1100 L${glint + 300},-20 L${glint + 480},-20 L${glint + 180},1100Z`} fill={alpha(NB.cream.light, 0.3)} />
            </Svg>
          )}
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: NB.cream.light, opacity: flash }} />
      <Tag text="It's a story" hue="mango" at={c.story - 8} out={c.brain - 2} x={960} y={22} seed={1310} size={72} />
      <Tag text="Smooth & seamless" hue="aqua" at={c.smooth} out={c.reality - 10} x={960} y={930} seed={1311} size={76} />
      <Tag text="Reality" hue="mango" at={c.reality} out={c.youHave - 24} x={960} y={930} seed={1312} size={84} />
      <Tag text="Never directly" hue="coral" at={c.directly} out={c.notOnce - 8} x={420} y={330} seed={1313} size={70} />
      <Tag text="Not once" hue="orchid" at={c.notOnce} x={420} y={330} seed={1314} size={76} />
    </AbsoluteFill>
  );
};

/* ─────────────── D · every second of her life: GUESS stamps ─────────────── */
const MEM = { w: 576, h: 324, gap: 40, y: 380, speed: 4 };
type MemKind = "bed" | "street" | "hall" | "dusk" | "stadium" | "bedEve";
const MEMS: MemKind[] = ["bed", "street", "hall", "dusk", "stadium", "bedEve", "street", "hall"];
const MemSet: React.FC<{ k: MemKind }> = ({ k }) => {
  if (k === "bed") return <Bedroom />;
  if (k === "bedEve") return <Bedroom evening />;
  if (k === "street") return <StreetSet />;
  if (k === "dusk") return <StreetSet dusk />;
  if (k === "hall") return <Hallway />;
  return <Stadium />;
};
const ShotLife: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const x0 = -60 - MEM.speed * (frame - T.BD);
  const holes = new Array(26).fill(0).map((_, i) => ((((i * 80 - (frame - T.BD) * MEM.speed) % 2080) + 2080) % 2080) - 80);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.pink.light} 0%, ${mix(NB.pink.base, NB.lilac.base, 0.4)} 100%)`, overflow: "hidden" }}>
      <Push s={T.BD} e={T.DE + 18} to={1.05} ox="50%" oy="50%">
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
        {MEMS.map((k, i) => {
          const x = x0 + i * (MEM.w + MEM.gap);
          if (x > 1960 || x + MEM.w < -40) return null;
          const s = spring({ frame: frame - (c.best - 8 + i * 5), fps, config: SPRINGS.snap });
          return (
            <div key={i} style={{ position: "absolute", left: x, top: MEM.y, width: MEM.w, height: MEM.h, borderRadius: 14, overflow: "hidden", background: NB.cream.base }}>
              <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${MEM.w / 1920})`, transformOrigin: "0 0" }}>
                <MemSet k={k} />
              </div>
              <Sfx at={c.best - 2 + i * 5} name="impact-soft" variant={i % 2} gain={0.4} />
              {s > 0.001 && (
                <div style={{ position: "absolute", left: MEM.w - 150, top: MEM.h - 80, transform: `translate(-50%, -50%) rotate(-12deg) scale(${1.9 - 0.9 * s})`, opacity: Math.min(1, s * 3) }}>
                  <div style={{ padding: "8px 26px", borderRadius: 18, border: `8px solid ${NB.yellow.deep}`, background: alpha(NB.yellow.light, 0.9), fontFamily: FONT.display, fontWeight: 700, fontSize: 52, color: NB.orange.deep, letterSpacing: 4, boxShadow: `0 6px 0 ${alpha(NB.plum.deep, 0.25)}` }}>GUESS</div>
                </div>
              )}
            </div>
          );
        })}
      </Push>
      <Tag text="Every second" hue="sky" at={Math.max(c.everySecond - 4, T.BD + 10)} out={c.best - 8} x={960} y={140} seed={1320} size={80} />
      <Tag text="Best guess" hue="mango" at={c.best} x={960} y={140} seed={1321} size={88} />
    </AbsoluteFill>
  );
};

/* ─────────────── E · dusk street: a pretty beautiful guess ─────────────── */
const SUN: P = [1650, 660];
const ShotDusk: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const d = useDart([[T.DE + 34, 0.8], [c.honestly + 30, 0.2], [c.beautiful - 10, 0.9]]);
  const look = frame > T.DE + 30;
  const rays = interpolate(frame, [T.DE + 10, T.DE + 60], [0, 1], ease);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Push s={T.DE - PRE} e={T.EF + 18} to={1.07} ox="60%" oy="65%">
        <StreetSet dusk>
          <Svg style={{ opacity: rays }}>
            {new Array(9).fill(0).map((_, i) => {
              const a = ((i / 9) * 360 + frame * 0.12) * (Math.PI / 180);
              const a2 = a + 0.13;
              const R = 1700;
              return <path key={i} d={`M${SUN[0]},${SUN[1]} L${SUN[0] + Math.cos(a) * R},${SUN[1] + Math.sin(a) * R} L${SUN[0] + Math.cos(a2) * R},${SUN[1] + Math.sin(a2) * R}Z`} fill={alpha(NB.yellow.light, 0.13)} />;
            })}
          </Svg>
          <Person {...GIRL} x={860} y={GROUND + 132} size={470} pose={frame > c.beautiful - 8 ? "point" : "strap"} backpack={NB.magenta} expression={frame > c.honestly + 20 ? "happy" : "curious"} look={look ? [0.6, -0.4] : [0, 0]} pupil={[d.g, look ? -0.5 : 0]} eyeSquash={d.squash} seed="girl" />
        </StreetSet>
      </Push>
      <Tag text="Beautiful guess" hue="mango" at={c.beautiful} x={640} y={150} seed={1330} size={84} />
    </AbsoluteFill>
  );
};

/* ─────────────── F · bedroom: she walks to the mirror ─────────────── */
const MX = 1360;
const ShotWalk: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const walkAt = T.EF + 22;
  const gx = (f: number) => glide(f, fps, walkAt, -160, 1010, 0.06);
  const x = gx(frame);
  const v = velocity(gx, frame);
  const k = Math.min(1, Math.abs(v) / 18);
  const stride = k > 0.04 ? Math.sin(frame / 5) * (0.4 + 0.6 * k) : 0;
  const hairSwing = Math.max(-25, Math.min(25, lagged((f) => velocity(gx, f), frame, 3) * 2));
  const d = useDart([[c.tryIt - 8, 0.6], [c.again + 10, 0]]);
  const rx = MX + 40 + (MX - x) * 0.12;
  return (
    <Push s={T.EF - PRE} e={T.FG} to={1.06} ox="60%" oy="60%">
      <Bedroom />
      <Mirror mx={MX} cy={560} rx={140} ry={290} floor={960} reflection={<Person {...GIRL} x={rx} y={990} size={500} flip pose="idle" stride={stride} expression={frame > c.tryIt ? "curious" : "happy"} pupil={[d.g, 0]} hairSwing={-hairSwing} seed="girlR" />} />
      <Person {...GIRL} x={x} y={1000} size={520} pose="idle" stride={stride} lean={6 * k} hairSwing={hairSwing} expression={frame > c.tryIt ? "curious" : "happy"} pupil={[d.g, 0]} eyeSquash={d.squash} seed="girl" />
      <Tag text="Try it again" hue="sky" at={c.tryIt} x={1560} y={150} seed={1340} size={72} />
    </Push>
  );
};

/* ─────────────── G · mirror close-up: left eye, right eye ─────────────── */
const ShotEyes: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const d = useDart([
    [c.left - 6, -1],
    [c.right - 6, 1],
    [T.GH - 14, 0],
  ]);
  const punch = interpolate(frame, [T.FG, T.FG + 14], [1.08, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ transform: `scale(${punch})` }}>
      <Push s={T.FG} e={T.GH} to={1.06} oy="40%">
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
              <Svg>
                <rect x={1300} y={80} width={260} height={420} rx={130} fill={NB.cream.base} />
                <rect x={1318} y={98} width={224} height={384} rx={112} fill={NB.mint.base} />
                <circle cx={1440} cy={460} r={150} fill={NB.leaf.base} />
              </Svg>
              <Person {...GIRL} x={1000} y={2740} size={2400} flip pose="idle" expression={frame > c.right + 30 ? "happy" : "curious"} pupil={[d.g, 0]} eyeSquash={d.squash} eyesOpen shadow={false} seed="girlCU" />
            </>
          }
        />
      </Push>
      <Tag text="Left eye" hue="sky" at={c.left} out={c.right - 6} x={420} y={150} seed={1350} size={72} />
      <Tag text="Right eye" hue="coral" at={c.right} x={1500} y={150} seed={1351} size={72} />
    </AbsoluteFill>
  );
};

/* ─────────────── H · at the mirror: thanks, the part of her that kept the secret, iris close ─────────────── */
const VIEW_S = 1.3;
const VIEW_O: P = [1190, 670];
const toScreen = ([x, y]: P): P => [VIEW_O[0] + (x - VIEW_O[0]) * VIEW_S, VIEW_O[1] + (y - VIEW_O[1]) * VIEW_S];
const GX = 1010;
const RX = MX + 40 + (MX - GX) * 0.12;
const FACE_R = toScreen([RX, 538]); // her reflected face (checked on the draft-1 render: y 600 hit her chest)
const HEAD_G = toScreen([GX + 10, 560]);
const BUBBLE = { x: 560, y: 360, r: 175 };
const ShotThanks: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const waving = frame >= c.thanks - 10 && frame < c.partOf - 4;
  const d = useDart([[T.GH + 30, 0.5], [c.partOf + 4, -0.6], [c.secret, 0.5]]);
  const bub = popIn(frame, fps, c.partOf - 6);
  const bubOut = spring({ frame: frame - (c.whole - 34), fps, config: SPRINGS.snap });
  const bs = bub.scale * (1 - bubOut);
  const line = interpolate(frame, [c.partOf - 6, c.partOf + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) * (1 - bubOut);
  const headGlow = interpolate(frame, [c.partOf - 6, c.partOf + 10], [0, 0.55], clamp) * (1 - bubOut);
  const push = interpolate(frame, [c.whole - 40, 2405], [1, 1.22], ease);
  const irisR = interpolate(frame, [c.whole - 34, 2394], [1400, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const expr = frame > T.GH + 16 ? "happy" : "curious";
  const shared = { pose: (waving ? "wave" : "idle") as "wave" | "idle", expression: expr as "happy" | "curious", pupil: [d.g, 0] as [number, number] };
  return (
    <AbsoluteFill style={{ background: NB.violet.deep, overflow: "hidden" }}>
      <Push s={T.GH} e={c.whole - 40} to={1.04} ox={`${(FACE_R[0] / 1920) * 100}%`} oy={`${(FACE_R[1] / 1080) * 100}%`}>
        <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: `${FACE_R[0]}px ${FACE_R[1]}px` }}>
          <AbsoluteFill style={{ transform: `scale(${VIEW_S})`, transformOrigin: `${VIEW_O[0]}px ${VIEW_O[1]}px` }}>
            <Bedroom />
            <Mirror mx={MX} cy={560} rx={140} ry={290} floor={960} reflection={<Person {...GIRL} x={RX} y={990} size={500} flip {...shared} seed="girlR" />} />
            <Person {...GIRL} x={GX} y={1000} size={520} {...shared} eyeSquash={d.squash} seed="girl" />
          </AbsoluteFill>
          {/* the part of her: a cut-away bubble of her glowing brain */}
          {headGlow > 0 && <LightBlob x={HEAD_G[0] - 10} y={HEAD_G[1] - 70} r={110} color={NB.pink.light} opacity={headGlow * 0.5} />}
          {bs > 0.001 && (
            <>
              <Svg>
                <path d={`M${HEAD_G[0] - 60},${HEAD_G[1] - 70} L${BUBBLE.x + BUBBLE.r * 0.7},${BUBBLE.y + BUBBLE.r * 0.55}`} stroke={NB.cream.light} strokeWidth={10} strokeDasharray="18 16" strokeLinecap="round" opacity={0.9 * line} />
              </Svg>
              <div style={{ position: "absolute", left: BUBBLE.x - BUBBLE.r, top: BUBBLE.y - BUBBLE.r + microLife(frame, 31).y, width: BUBBLE.r * 2, height: BUBBLE.r * 2, transform: `scale(${bs})`, opacity: bub.opacity }}>
                <div style={{ position: "absolute", inset: -14, borderRadius: "50%", background: NB.cream.base }} />
                <div style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", background: `radial-gradient(ellipse at 50% 45%, ${NB.magenta.light} 0%, ${NB.magenta.base} 55%, ${NB.magenta.deep} 100%)` }}>
                  <div style={{ position: "absolute", left: BUBBLE.r - 960, top: BUBBLE.r - 540, width: 1920, height: 1080 }}>
                    <Brain cx={960} cy={530} s={0.42} glow={0.6 + 0.2 * Math.sin(frame / 10)} />
                  </div>
                </div>
              </div>
            </>
          )}
        </AbsoluteFill>
      </Push>
      <Tag text="Say thanks" hue="rose" at={c.thanks} out={c.secret - 14} x={560} y={40} seed={1360} size={72} />
      <Tag text="Kept the secret" hue="mango" at={c.secret - 6} out={c.whole - 30} x={560} y={40} seed={1361} size={72} />
      {/* the final iris closes on her reflection (thin yellow ring, violet beyond) */}
      {frame >= c.whole - 34 && (
        <Svg>
          <path d={`M-20,-20 H1940 V1100 H-20 Z M${FACE_R[0] - irisR},${FACE_R[1]} a${irisR},${irisR} 0 1,0 ${irisR * 2},0 a${irisR},${irisR} 0 1,0 ${-irisR * 2},0 Z`} fill={NB.violet.deep} fillRule="evenodd" />
          {irisR > 1 && <circle cx={FACE_R[0]} cy={FACE_R[1]} r={irisR + 6} stroke={NB.yellow.light} strokeWidth={Math.min(14, irisR * 0.2)} fill="none" />}
        </Svg>
      )}
    </AbsoluteFill>
  );
};

/* ─────────────── the scene: shots chained by transitions ─────────────── */
const S13: SceneComponent = () => {
  const c: Cues = {
    story: useCue("story"),
    brain: useCue("brain"),
    gathers: useCue("gathers"),
    sharp: useCue("sharp"),
    snapshots: useCue("snapshots"),
    deletes: useCue("deletes"),
    blur: useCue("blur"),
    fills: useCue("fills"),
    holes: useCue("holes"),
    guesses: useCue("guesses"),
    colors: useCue("colors"),
    stretches: useCue("stretches"),
    time: useCue("time"),
    predicts: useCue("predicts"),
    future: useCue("future"),
    thenHands: useCue("and then"),
    hands: useCue("hands"),
    result: useCue("result"),
    smooth: useCue("smooth"),
    reality: useCue("reality"),
    youHave: useCue("You have never"),
    directly: useCue("directly"),
    notOnce: useCue("Not once"),
    everySecond: useCue("every second"),
    best: useCue("best guess"),
    honestly: useCue("honestly"),
    beautiful: useCue("beautiful"),
    tryIt: useCue("try it"),
    again: useCue("again"),
    left: useCue("Left"),
    right: useCue("Right"),
    thanks: useCue("thanks"),
    partOf: useCue("part of you"),
    secret: useCue("secret"),
    whole: useCue("whole life"),
  };
  return (
    <AbsoluteFill style={{ background: NB.violet.base }}>
      <Cut
        at={T.BD}
        a={<ShotStory c={c} />}
        b={
          <WhipSlide
            at={T.DE}
            a={<ShotLife c={c} />}
            b={
              <IrisWipe
                at={T.EF}
                color={NB.yellow.light}
                x={SUN[0] - 60}
                y={SUN[1] - 40}
                a={<ShotDusk c={c} />}
                b={<Cut at={T.FG} a={<ShotWalk c={c} />} b={<Cut at={T.GH} a={<ShotEyes c={c} />} b={<ShotThanks c={c} />} />} />}
              />
            }
          />
        }
      />
    </AbsoluteFill>
  );
};
S13.enter = "cut";
export default S13;
