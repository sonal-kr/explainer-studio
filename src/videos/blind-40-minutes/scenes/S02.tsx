/**
 * S02 — Bad cameras (0:43–1:28). Plan: ../plans/S02.md. House style v3 + STYLE-HANDOFF.
 * Shots: A inside her head (continues S01-K) → (iris) B three views → (whip) C street "not exactly real" →
 * (iris) D bedroom, phone → (cut) E phone POV → her eye's view → (iris) G eyeball cut-away, fovea → (whip) H arm out →
 * (cut) I1 thumb POV → (cut) I2 low-res mess → (iris) J the sharp spot hops.
 *
 * Low-res look: a mosaic sampled from the crisp shot (`lowres.json`, made by `scripts/sample-plate.mjs` from the
 * PLATES below). Re-run the sampler whenever StreetSet or the Hand drawing changes.
 */
import React from "react";
import { AbsoluteFill, Easing, getInputProps, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, mix, NB, SPRINGS, shadeOf } from "../../../kit/theme";
import { cascade, glide, microLife, popIn, squashStretch, velocity } from "../../../kit/motion";
import { IrisWipe, WhipSlide } from "../../../kit/transitions";
import { useCue } from "../../../kit/sync";
import { SceneComponent } from "../../../kit/video";
import { Bedroom, Brain, Cut, EyeBall, GIRL, GROUND, Person, Push, StreetSet, Tag } from "../parts";
import LOWRES from "../lowres.json";

/* transition frames (scene frames) */
const T = { AB: 300, BC: 610, CD: 915, DE: 1235, EG: 1630, GH: 1880, HI: 2020, I12: 2190, IJ: 2420 } as const;
const PRE = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Cues = Record<string, number>;

/** Sum of snap springs toward each target: smooth eye darts (same as S01). */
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

/* ───────────────────────────── low-res mosaic ───────────────────────────── */
type Grid = { cols: number; rows: number; c: string[] };
const LR = LOWRES as unknown as Record<string, Record<string, Grid>>;

/**
 * The crisp plate as big square blocks. `show(cx, cy)` = opacity per block (for the crumble), `smear` stretches
 * blocks sideways, `drift` slides rows a little (smeary wobble).
 */
const Mosaic: React.FC<{ plate: string; cell: number; show?: (cx: number, cy: number) => number; smear?: number; drift?: number }> = ({ plate, cell, show, smear = 1, drift = 0 }) => {
  const g = LR[plate]?.[String(cell)];
  if (!g) return null;
  const rects: React.ReactNode[] = [];
  for (let r = 0; r < g.rows; r++) {
    for (let q = 0; q < g.cols; q++) {
      const cx = (q + 0.5) * cell;
      const cy = (r + 0.5) * cell;
      const o = show ? show(cx, cy) : 1;
      if (o <= 0.001) continue;
      const w = (cell + 2) * smear;
      const dx = drift * Math.sin(r * 1.7 + q * 0.45);
      rects.push(<rect key={r * g.cols + q} x={cx - w / 2 + dx} y={cy - cell / 2 - 1} width={w} height={cell + 2} rx={3} fill={g.c[r * g.cols + q]} opacity={Math.min(1, o)} />);
    }
  }
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      {rects}
    </svg>
  );
};

/** Block opacity for a crumble that starts at the frame edges and closes in on (x, y). */
const crumble = (frame: number, at: number, x: number, y: number) => (cx: number, cy: number) => {
  const d = Math.hypot(cx - x, cy - y) / 1100;
  const delay = 24 * Math.max(0, 1 - d);
  return interpolate(frame, [at + delay, at + delay + 7], [0, 1], clamp);
};

/** The sharp spot: crisp content clipped to a circle, with a thin cyan ring. */
const SharpSpot: React.FC<{ x: number; y: number; r: number; ring?: number; children: React.ReactNode }> = ({ x, y, r, ring = 1, children }) => (
  <>
    <AbsoluteFill style={{ clipPath: `circle(${Math.max(0, r)}px at ${x}px ${y}px)` }}>{children}</AbsoluteFill>
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, opacity: ring }}>
      <circle cx={x} cy={y} r={r + 12} stroke={alpha(NB.cyan.light, 0.35)} strokeWidth={20} fill="none" />
      <circle cx={x} cy={y} r={r} stroke={NB.cyan.light} strokeWidth={7} fill="none" />
    </svg>
  </>
);

/* ───────────────────────────── her hand (POV, thumb up) ───────────────────────────── */
const THUMB = { x: 1006, y: 438 }; // the thumbnail centre
const Hand: React.FC = () => {
  const sk = NB.skinPeach;
  const o = NB.orange;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      {/* hoodie sleeve from the bottom-right corner to the wrist */}
      <g transform="translate(1070 650) rotate(40)">
        <path d="M40,-84 L980,-170 L980,170 L40,84 Z" fill={o.base} />
        <path d="M40,34 L980,70 L980,170 L40,84 Z" fill={shadeOf(o, 0.2)} />
        <path d="M110,-60 L760,-118" stroke={alpha(o.light, 0.85)} strokeWidth={18} strokeLinecap="round" />
        <rect x={0} y={-92} width={80} height={184} rx={34} fill={o.light} />
        <rect x={0} y={30} width={80} height={62} rx={26} fill={o.base} />
      </g>
      {/* fist */}
      <ellipse cx={1030} cy={602} rx={102} ry={88} fill={sk.base} />
      <path d="M936,636 Q1030,708 1128,616 Q1120,684 1030,690 Q956,686 936,636Z" fill={shadeOf(sk, 0.15)} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={938 + i * 6} y={566 + i * 36} width={112 - i * 10} height={32} rx={16} fill={i === 1 ? sk.base : mix(sk.base, sk.light, 0.45)} />
      ))}
      {/* thumb up */}
      <rect x={THUMB.x - 36} y={THUMB.y - 44} width={72} height={190} rx={36} fill={sk.base} />
      <rect x={THUMB.x + 10} y={THUMB.y - 30} width={24} height={168} rx={12} fill={shadeOf(sk, 0.12)} />
      <ellipse cx={THUMB.x - 4} cy={THUMB.y - 4} rx={23} ry={29} fill={mix(sk.light, NB.cream.light, 0.55)} />
      <path d={`M${THUMB.x - 14},${THUMB.y - 18} Q${THUMB.x - 8},${THUMB.y - 28} ${THUMB.x + 2},${THUMB.y - 28}`} stroke={NB.cream.light} strokeWidth={6} strokeLinecap="round" fill="none" />
    </svg>
  );
};

/** Crisp shots the mosaic is sampled from (rendered only by scripts/sample-plate.mjs). */
const PLATES: Record<string, React.ReactNode> = {
  street: <StreetSet />,
  pov: (
    <>
      <StreetSet />
      <Hand />
    </>
  ),
};
/** Where her eye looks first in the street plate (the mansion's upstairs window). */
const S0 = { x: 610, y: 470 };

/* ─────────────── A · inside her head: gaps get covered ─────────────── */
const P0: [number, number] = [560, 600];
const P1: [number, number] = [860, 330];
const P2: [number, number] = [1100, 560];
const bez = (t: number): [number, number] => [
  (1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0],
  (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1],
];
const MiniPic: React.FC<{ gap: boolean; tint: number }> = ({ gap, tint }) => (
  <>
    <rect x={-32} y={-25} width={64} height={50} rx={11} fill={NB.cream.base} />
    {gap ? (
      <rect x={-25} y={-18} width={50} height={36} rx={7} fill={NB.night} />
    ) : (
      <>
        <rect x={-25} y={-18} width={50} height={36} rx={7} fill={NB.mint.base} />
        <path d="M-25,8 Q0,-6 25,6 L25,11 Q25,18 18,18 L-18,18 Q-25,18 -25,11Z" fill={NB.grass.base} />
        <circle cx={12} cy={-7} r={6} fill={NB.yellow.base} />
        {tint > 0 && <rect x={-25} y={-18} width={50} height={36} rx={7} fill={NB.pink.base} opacity={0.35 * tint} />}
      </>
    )}
  </>
);
const ShotA: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [0, T.AB + 20], [1.1, 1.2], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const nerve = `M${P0[0]},${P0[1]} Q${P1[0]},${P1[1]} ${P2[0]},${P2[1]}`;
  const d = useDart([[-120, 0.6], [50, 0.2], [120, 0.7], [210, 0.3]], 0.12);
  // "hide it": the brain pulses
  const hide = spring({ frame: frame - (c.hide - 6), fps, config: SPRINGS.pop }) - spring({ frame: frame - (c.hide + 24), fps, config: SPRINGS.slide });
  // "cover those gaps": a pink wave runs from the brain back down the nerve and fills every gap
  const coverAt = c.cover - 8;
  const WAVE = 34;
  const wave = (frame - coverAt) / WAVE;
  const dotsO = interpolate(frame, [0, 40], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 60% 45%, ${NB.magenta.light} 0%, ${NB.magenta.base} 45%, ${NB.magenta.deep} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "62% 45%" }}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <defs>
            <radialGradient id="s02wave">
              <stop offset="0%" stopColor={NB.pink.light} stopOpacity={1} />
              <stop offset="100%" stopColor={NB.pink.light} stopOpacity={0} />
            </radialGradient>
          </defs>
          <path d={nerve} stroke={NB.pink.deep} strokeWidth={56} strokeLinecap="round" fill="none" />
          <path d={nerve} stroke={NB.pink.base} strokeWidth={36} strokeLinecap="round" fill="none" />
          <path d={nerve} stroke={alpha(NB.pink.light, 0.8)} strokeWidth={10} strokeLinecap="round" fill="none" transform="translate(6 -10)" strokeDasharray="0.9 1" pathLength={1} />
          {/* S01's signal dots fade as the snapshot cards take over */}
          {dotsO > 0 &&
            new Array(6).fill(0).map((_, i) => {
              const t = ((190 + frame + i * 12) % 72) / 72;
              const [x, y] = bez(t);
              return <circle key={i} cx={x} cy={y} r={14} fill={NB.cyan.light} opacity={Math.sin(t * Math.PI) * dotsO} />;
            })}
          {/* snapshot cards: every third one is an empty gap */}
          {new Array(14).fill(0).map((_, k) => {
            const born = 4 + k * 22;
            const t = (frame - born) / 84;
            if (t < 0 || t > 1) return null;
            const [x, y] = bez(t);
            const gap = k % 3 === 1;
            const filled = gap && frame > coverAt + (1 - t) * WAVE;
            const p = popIn(frame, fps, born);
            const s = p.scale * (t > 0.82 ? Math.max(0, 1 - (t - 0.82) / 0.18) : 1) * 1.15;
            return (
              <g key={k} transform={`translate(${x} ${y - 4}) rotate(${Math.sin((frame + k * 20) / 18) * 8}) scale(${s})`} opacity={p.opacity}>
                <MiniPic gap={gap && !filled} tint={filled ? 1 : 0} />
              </g>
            );
          })}
          {wave > 0 && wave < 1.2 && (() => {
            const [x, y] = bez(Math.max(0, 1 - wave));
            return <circle cx={x} cy={y} r={90} fill="url(#s02wave)" opacity={interpolate(wave, [0, 0.1, 1, 1.2], [0, 1, 1, 0])} />;
          })()}
        </svg>
        <AbsoluteFill style={{ transform: `scale(${1 + 0.07 * hide})`, transformOrigin: "1320px 500px" }}>
          <Brain cx={1320} cy={500} s={1.05} glow={0.55 + Math.sin(frame / 20) * 0.1 + 0.35 * Math.max(0, hide)} />
        </AbsoluteFill>
        <AbsoluteFill style={{ transform: `translateY(${microLife(frame, 5).y}px)` }}>
          <EyeBall cx={430} cy={600} r={150} gaze={d.g} squash={d.squash} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Tag text="The strangest part?" hue="mango" at={-60} out={c.strangest + 100} x={1320} y={130} seed={13} size={60} />
      <Tag text="Covering the gaps" hue="rose" at={c.cover} x={1180} y={130} seed={14} size={60} />
    </AbsoluteFill>
  );
};

/* ─────────────── B · the brain edits time, invents colours, paints over holes ─────────────── */
const VR = 165;
const VIEWS = [
  { x: 820, y: 450 },
  { x: 1230, y: 450 },
  { x: 1640, y: 450 },
];
/** A round view with a cream frame; children are drawn in local coords (0,0 = centre). */
const ViewFrame: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
  <>
    <circle r={VR + 16} fill={NB.cream.base} />
    <path d={`M${-VR - 16},0 A${VR + 16},${VR + 16} 0 0 0 ${VR + 16},0`} fill={NB.cream.deep} opacity={0.6} />
    <defs>
      <clipPath id={id}>
        <circle r={VR} />
      </clipPath>
    </defs>
    <g clipPath={`url(#${id})`}>{children}</g>
    <path d={`M${-VR * 0.62},${-VR * 0.5} Q${-VR * 0.35},${-VR * 0.8} ${-VR * 0.02},${-VR * 0.84}`} stroke={alpha(NB.cream.light, 0.6)} strokeWidth={12} strokeLinecap="round" fill="none" />
  </>
);

const ViewClock: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const h0 = at + 4; // first tick…
  const h1 = at + 66; // …hangs a whole second before the next
  const steps = [h0, h1, h1 + 30, h1 + 60, h1 + 90, h1 + 120, h1 + 150, h1 + 180, h1 + 210];
  const ang = steps.reduce((a, s) => a + 30 * spring({ frame: frame - s, fps, config: SPRINGS.snap }), 0);
  const hang = interpolate(frame, [h0, h0 + 8, h1 - 8, h1], [0, 1, 1, 0], clamp);
  const sx = 1 + 0.16 * hang;
  const sy = 1 - 0.06 * hang;
  return (
    <ViewFrame id="s02v1">
      <rect x={-VR} y={-VR} width={VR * 2} height={VR * 2} fill={NB.lilac.light} />
      <rect x={-VR} y={VR * 0.55} width={VR * 2} height={VR} fill={NB.lilac.base} />
      <g transform={`scale(${sx} ${sy})`}>
        <circle r={104} fill={NB.violet.base} />
        <path d="M-104,0 A104,104 0 0 0 104,0Z" fill={shadeOf(NB.violet, 0.2)} />
        <circle r={90} fill={NB.cream.light} />
        {new Array(12).fill(0).map((_, i) => (
          <rect key={i} x={-4} y={-82} width={8} height={i % 3 === 0 ? 20 : 12} rx={4} fill={i % 3 === 0 ? NB.violet.base : NB.lilac.deep} transform={`rotate(${i * 30})`} />
        ))}
        {/* the hanging tick glows */}
        <circle r={86} fill={NB.yellow.light} opacity={0.5 * hang} />
        <g transform={`rotate(${ang})`}>
          <rect x={-6} y={-74} width={12} height={84} rx={6} fill={NB.orange.base} />
        </g>
        <circle r={14} fill={NB.orange.deep} />
        <circle cx={-34} cy={-50} r={10} fill={alpha(NB.cream.base, 0.9)} />
      </g>
    </ViewFrame>
  );
};

const GardenPic: React.FC<{ pale?: boolean }> = ({ pale }) => {
  const frame = useCurrentFrame();
  const p = (c: string) => (pale ? mix(c, NB.periwinkle.light, 0.78) : c);
  return (
    <>
      <rect x={-VR} y={-VR} width={VR * 2} height={VR * 2} fill={p(NB.blue.light)} />
      <circle cx={70} cy={-80} r={34} fill={p(NB.yellow.base)} />
      <path d={`M${-VR},40 Q0,-10 ${VR},30 L${VR},${VR} L${-VR},${VR}Z`} fill={p(NB.grass.base)} />
      <path d={`M${-VR},40 Q0,-10 ${VR},30 L${VR},50 Q0,10 ${-VR},60Z`} fill={p(NB.grass.light)} />
      <rect x={-72} y={-10} width={18} height={70} rx={8} fill={p(NB.plum.base)} />
      <circle cx={-63} cy={-40} r={52} fill={p(NB.leaf.base)} />
      <circle cx={-80} cy={-58} r={26} fill={p(NB.leaf.light)} />
      {[[-100, 100, NB.magenta.base], [-20, 110, NB.yellow.base], [60, 95, NB.red.base], [120, 115, NB.orange.base]].map(([x, y, col], i) => (
        <circle key={i} cx={(x as number) + Math.sin(frame / 30 + i) * 2} cy={y as number} r={13} fill={p(col as string)} />
      ))}
    </>
  );
};
const ViewColors: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const flood = spring({ frame: frame - (at + 4), fps, config: SPRINGS.slide });
  return (
    <ViewFrame id="s02v2">
      <GardenPic pale />
      <defs>
        <clipPath id="s02v2c">
          <circle cx={-20} cy={30} r={VR * 1.3 * flood} />
        </clipPath>
      </defs>
      <g clipPath="url(#s02v2c)">
        <GardenPic />
      </g>
      {/* paint drops splash at the flood front */}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2 + 0.4;
        const pp = popIn(frame, fps, cascade(i, at + 6, 3));
        const rr = VR * 1.3 * flood;
        return <circle key={i} cx={-20 + Math.cos(a) * Math.min(rr, VR * 0.85)} cy={30 + Math.sin(a) * Math.min(rr, VR * 0.85)} r={11 * pp.scale * (1 - flood * 0.7)} fill={[NB.magenta.base, NB.yellow.base, NB.cyan.base, NB.orange.base, NB.grass.base][i]} />;
      })}
    </ViewFrame>
  );
};

const ViewHole: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = interpolate(frame, [at + 2, at + 22], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const tipOut = spring({ frame: frame - (at + 30), fps, config: SPRINGS.snap });
  const wall = NB.lilac.base;
  const tipX = -96 + 192 * k;
  const sheen = interpolate(frame, [at + 22, at + 60], [0.6, 0], clamp);
  return (
    <ViewFrame id="s02v3">
      <rect x={-VR} y={-VR} width={VR * 2} height={VR * 2} fill={mix(NB.yellow.light, NB.mint.light, 0.5)} />
      <rect x={-VR} y={120} width={VR * 2} height={80} fill={NB.grass.base} />
      {/* her house */}
      <path d="M-130,-50 L0,-128 L130,-50Z" fill={NB.violet.base} />
      <path d="M0,-128 L130,-50 L60,-50Z" fill={shadeOf(NB.violet, 0.2)} />
      <rect x={-118} y={-52} width={236} height={176} fill={wall} />
      <rect x={60} y={-52} width={58} height={176} fill={shadeOf(NB.lilac, 0.15)} />
      {[-70, 70].map((x) => (
        <g key={x}>
          <rect x={x - 22} y={74} width={44} height={40} rx={8} fill={NB.yellow.base} />
          <rect x={x - 3} y={74} width={6} height={40} fill={NB.cream.base} />
        </g>
      ))}
      {/* the hole */}
      <ellipse cx={0} cy={10} rx={56} ry={48} fill={NB.night} />
      <ellipse cx={4} cy={16} rx={42} ry={34} fill={NB.dusk} />
      {/* fresh paint covers it */}
      <defs>
        <clipPath id="s02wall">
          <rect x={-118} y={-52} width={236} height={120} />
        </clipPath>
      </defs>
      {k > 0 && <path d={`M-96,10 L${tipX},10`} stroke={wall} strokeWidth={118} strokeLinecap="round" clipPath="url(#s02wall)" />}
      {k > 0 && <path d={`M-80,-20 L${Math.max(-80, tipX - 20)},-20`} stroke={alpha(NB.lilac.light, sheen)} strokeWidth={10} strokeLinecap="round" />}
      {/* the brush */}
      {k > 0 && tipOut < 0.98 && (
        <g transform={`translate(${tipX + 50 * tipOut} ${10 - 220 * tipOut}) rotate(-25)`}>
          <rect x={-8} y={-130} width={16} height={100} rx={8} fill={NB.orange.base} />
          <rect x={-18} y={-40} width={36} height={22} rx={6} fill={NB.cream.deep} />
          <rect x={-22} y={-20} width={44} height={44} rx={16} fill={NB.magenta.base} />
        </g>
      )}
    </ViewFrame>
  );
};

const ShotB: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cues = [c.edits, c.invents, c.paints];
  const brain = popIn(frame, fps, T.AB - PRE + 4);
  const BX = 330;
  const BY = 560;
  const lastPop = cues.reduce((m, q) => (frame >= q - 6 ? q : m), -999);
  const pulse = lastPop > 0 ? Math.max(0, 1 - (frame - lastPop + 6) / 20) : 0;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.mint.base} 0%, ${mix(NB.mint.light, NB.cream.light, 0.4)} 100%)`, overflow: "hidden" }}>
      <Push s={T.AB - PRE} e={T.BC} to={1.06} ox="55%" oy="45%">
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <ellipse cx={1150} cy={940} rx={820} ry={50} fill={alpha(mix(NB.mint.deep, NB.plum.base, 0.3), 0.3)} />
          {/* signal paths from the brain to each view */}
          {VIEWS.map((v, i) => {
            const at = cues[i] - 10;
            const draw = interpolate(frame, [at, at + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
            if (draw <= 0) return null;
            const path = `M${BX + 60},${BY - 150} Q${(BX + v.x) / 2},${150 - i * 90} ${v.x},${v.y - VR - 20}`;
            return (
              <g key={i}>
                <path d={path} stroke={alpha(NB.pink.base, 0.55)} strokeWidth={10} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={`${draw} 1`} />
                {draw >= 1 &&
                  [0, 1, 2].map((j) => {
                    const t = ((frame + j * 20) % 60) / 60;
                    const s = 1 - t;
                    const P = [BX + 60, BY - 150];
                    const C = [(BX + v.x) / 2, 150 - i * 90];
                    const E = [v.x, v.y - VR - 20];
                    const x = s * s * P[0] + 2 * s * t * C[0] + t * t * E[0];
                    const y = s * s * P[1] + 2 * s * t * C[1] + t * t * E[1];
                    return <circle key={j} cx={x} cy={y} r={9} fill={NB.pink.deep} opacity={Math.sin(t * Math.PI)} />;
                  })}
              </g>
            );
          })}
        </svg>
        <AbsoluteFill style={{ transform: `scale(${brain.scale * (0.62 + 0.04 * pulse)}) translateY(${microLife(frame, 4).y}px)`, transformOrigin: `${BX}px ${BY}px`, opacity: brain.opacity }}>
          <AbsoluteFill style={{ transform: `translate(${BX - 960}px, ${BY - 540}px)` }}>
            <Brain cx={960} cy={540} s={1} glow={0.5 + 0.4 * pulse} />
          </AbsoluteFill>
        </AbsoluteFill>
        {VIEWS.map((v, i) => {
          const p = popIn(frame, fps, cues[i] - 6);
          if (p.opacity <= 0) return null;
          const m = microLife(frame, i * 40);
          return (
            <svg key={i} width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, opacity: p.opacity }}>
              <g transform={`translate(${v.x} ${v.y + m.y}) rotate(${m.rot}) scale(${p.scale})`}>
                {i === 0 ? <ViewClock at={cues[0]} /> : i === 1 ? <ViewColors at={cues[1]} /> : <ViewHole at={cues[2]} />}
              </g>
            </svg>
          );
        })}
      </Push>
      <Tag text="Edits time" hue="sky" at={c.edits} x={VIEWS[0].x} y={700} seed={15} size={46} />
      <Tag text="Invents colors" hue="coral" at={c.invents} x={VIEWS[1].x} y={760} seed={16} size={46} />
      <Tag text="Paints over holes" hue="orchid" at={c.paints} x={VIEWS[2].x - 30} y={700} seed={17} size={46} />
    </AbsoluteFill>
  );
};

/* ─────────────── C · her street: "not exactly real" ─────────────── */
const SEAMS: [number, number][][] = [
  [[520, -20], [470, 200], [560, 420], [480, 640], [590, 860], [530, 1100]],
  [[1080, -20], [1150, 240], [1040, 480], [1130, 700], [1060, 1100]],
  [[1560, -20], [1500, 260], [1620, 520], [1530, 780], [1600, 1100]],
];
const PATCH_SHIFT: [number, number][] = [[-26, 14], [18, -20], [-16, 24], [28, -12]];
const patchPoly = (i: number) => {
  const left = i === 0 ? [[-40, -20], [-40, 1100]] : SEAMS[i - 1];
  const right = i === SEAMS.length ? [[1960, -20], [1960, 1100]] : SEAMS[i];
  const pts = [...left, ...[...right].reverse()];
  return `polygon(${pts.map(([x, y]) => `${x}px ${y}px`).join(", ")})`;
};
const ShotC: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seamAt = c.not - 6;
  const seam = interpolate(frame, [seamAt, seamAt + 18], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const split = spring({ frame: frame - (c.exactly - 4), fps, config: SPRINGS.pop });
  const d = useDart([[T.BC + 40, 0.8], [T.BC + 90, -0.7], [c.right - 4, 0.3], [c.exactly - 4, -0.9], [c.real + 20, 0.6]]);
  const shocked = frame >= c.exactly;
  return (
    <AbsoluteFill style={{ background: NB.violet.deep }}>
      <Push s={T.BC - PRE} e={T.CD} to={1.07} ox="45%" oy="60%">
        {seam <= 0 ? (
          <StreetSet />
        ) : (
          <>
            {[0, 1, 2, 3].map((i) => (
              <AbsoluteFill key={i} style={{ clipPath: patchPoly(i), transform: `translate(${PATCH_SHIFT[i][0] * split}px, ${PATCH_SHIFT[i][1] * split}px) rotate(${(i % 2 ? 0.4 : -0.4) * split}deg)` }}>
                <StreetSet />
              </AbsoluteFill>
            ))}
            <svg width={1920} height={1080} style={{ position: "absolute" }}>
              {SEAMS.map((s, i) => (
                <polyline key={i} points={s.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke={NB.cream.light} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="22 18" pathLength={1200} strokeDashoffset={-frame * 0.5} opacity={seam} />
              ))}
            </svg>
          </>
        )}
        <Person {...GIRL} backpack={NB.magenta} x={760} y={GROUND + 132} size={470} pose={shocked ? "shrug" : "idle"} expression={shocked ? "surprised" : "happy"} pupil={[d.g, 0]} eyeSquash={d.squash} look={[d.g * 0.4, 0]} seed="girl" />
      </Push>
      <Tag text="Not exactly real" hue="orchid" at={c.exactly} x={1320} y={150} seed={18} size={60} />
    </AbsoluteFill>
  );
};

/* ─────────────── D · bedroom: her phone, "bad cameras" ─────────────── */
const FACE = { x: 926, y: 512 };
const ShotD: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const punch = spring({ frame: frame - (c.bad - 8), fps, config: SPRINGS.snap });
  const d = useDart([[T.CD + 40, 0.5], [c.confession + 10, -0.4], [c.honestly - 4, 0.9], [c.bad - 6, -0.2]]);
  const lookUp = frame >= c.honestly - 4;
  const expr = frame >= c.bad - 4 ? "surprised" : frame >= c.confession ? "uneasy" : "curious";
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${1 + 0.6 * punch})`, transformOrigin: `${FACE.x}px ${FACE.y}px` }}>
        <Push s={T.CD - PRE} e={T.DE} to={1.06} ox="50%" oy="50%">
          <Bedroom />
          <Person {...GIRL} x={900} y={1000} size={540} pose="phone" expression={expr} look={lookUp ? [0.5, -0.1] : [0.3, 0.4]} pupil={lookUp ? [d.g, -0.2] : [0.6, 0.6]} eyeSquash={d.squash} seed="girl" />
        </Push>
      </AbsoluteFill>
      <Tag text="Bad cameras" hue="coral" at={c.bad} x={1480} y={420} seed={19} size={64} />
    </AbsoluteFill>
  );
};

/* ─────────────── E · phone POV → what her eye really sees ─────────────── */
const PH = { x: 960, y: 610, w: 790, h: 476 };
const SCR = { x: 604, y: 410, w: 712, h: 400 };
const Mitten: React.FC<{ x: number; y: number; flip?: boolean }> = ({ x, y, flip }) => {
  const sk = NB.skinPeach;
  const o = NB.orange;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M-40,60 L-260,520 L40,520 L60,80Z" fill={o.base} />
      <path d="M10,70 L-60,520 L40,520 L60,80Z" fill={shadeOf(o, 0.2)} />
      <rect x={-62} y={30} width={130} height={70} rx={30} fill={o.light} />
      <ellipse cx={0} cy={0} rx={70} ry={92} fill={sk.base} />
      <ellipse cx={18} cy={14} rx={46} ry={70} fill={shadeOf(sk, 0.12)} />
      {/* thumb over the bezel */}
      <rect x={14} y={-70} width={66} height={36} rx={18} fill={sk.base} />
      <rect x={20} y={-66} width={40} height={10} rx={5} fill={alpha(sk.light, 0.8)} />
    </g>
  );
};
const ShotE: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const flash = interpolate(frame, [c.captures - 2, c.captures + 2, c.captures + 14], [0, 1, 0], clamp);
  const press = 1 - 0.18 * interpolate(frame, [c.captures - 4, c.captures, c.captures + 8], [0, 1, 0], clamp);
  const away = glide(frame, fps, c.eye - 14, 0, 1000, 0.08);
  const m = microLife(frame, 21);
  const crumbleAt = c.eye + 8;
  const crumbled = frame >= crumbleAt;
  const r = interpolate(frame, [crumbleAt, crumbleAt + 18], [520, 260], { ...clamp, easing: Easing.out(Easing.cubic) }) - 110 * spring({ frame: frame - (c.tiny - 6), fps, config: SPRINGS.slide });
  const ring = interpolate(frame, [crumbleAt + 6, crumbleAt + 16], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Push s={T.DE} e={T.EG} to={1.06} ox={`${(S0.x / 1920) * 100}%`} oy={`${(S0.y / 1080) * 100}%`}>
        <StreetSet />
        {crumbled && (
          <>
            <Mosaic plate="street" cell={32} show={crumble(frame, crumbleAt, S0.x, S0.y)} />
            <SharpSpot x={S0.x} y={S0.y} r={r} ring={ring}>
              <StreetSet />
            </SharpSpot>
          </>
        )}
      </Push>
      {away < 990 && (
        <AbsoluteFill style={{ transform: `translate(${m.rot * 3}px, ${m.y * 0.6 + away}px) rotate(${m.rot * 0.4 + away * 0.01}deg)` }}>
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            <rect x={PH.x - PH.w / 2 + 8} y={PH.y - PH.h / 2 + 14} width={PH.w} height={PH.h} rx={52} fill={alpha(NB.plum.deep, 0.25)} />
            <rect x={PH.x - PH.w / 2} y={PH.y - PH.h / 2} width={PH.w} height={PH.h} rx={52} fill={NB.violet.deep} />
            <rect x={PH.x - PH.w / 2} y={PH.y - PH.h / 2} width={PH.w} height={26} rx={13} fill={NB.violet.base} />
          </svg>
          <AbsoluteFill style={{ clipPath: `inset(${SCR.y}px ${1920 - SCR.x - SCR.w}px ${1080 - SCR.y - SCR.h}px ${SCR.x}px round 30px)` }}>
            <AbsoluteFill style={{ transform: `translate(${SCR.x}px, ${SCR.y}px) scale(${SCR.w / 1920})`, transformOrigin: "0 0" }}>
              <StreetSet />
            </AbsoluteFill>
            <svg width={1920} height={1080} style={{ position: "absolute" }}>
              {/* viewfinder corners + shutter button */}
              {[
                [SCR.x + 30, SCR.y + 30, 1, 1],
                [SCR.x + SCR.w - 30, SCR.y + 30, -1, 1],
                [SCR.x + 30, SCR.y + SCR.h - 30, 1, -1],
                [SCR.x + SCR.w - 30, SCR.y + SCR.h - 30, -1, -1],
              ].map(([x, y, sx, sy], i) => (
                <path key={i} d={`M${x},${y + 40 * sy} L${x},${y} L${x + 40 * sx},${y}`} stroke={NB.cream.light} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              ))}
              <g transform={`translate(${SCR.x + SCR.w - 70} ${SCR.y + SCR.h / 2}) scale(${press})`}>
                <circle r={34} fill={alpha(NB.cream.light, 0.5)} />
                <circle r={24} fill={NB.cream.light} />
              </g>
              <circle cx={SCR.x + 60} cy={SCR.y + 60} r={10} fill={NB.red.base} opacity={0.6 + 0.4 * Math.sin(frame / 8)} />
              <rect x={SCR.x} y={SCR.y} width={SCR.w} height={SCR.h} fill={NB.cream.light} opacity={flash} />
            </svg>
          </AbsoluteFill>
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            <Mitten x={PH.x - PH.w / 2 + 10} y={PH.y + 120} />
            <Mitten x={PH.x + PH.w / 2 - 10} y={PH.y + 120} flip />
          </svg>
        </AbsoluteFill>
      )}
      <Tag text="Phone camera" hue="sky" at={c.phone} out={c.eye - 16} x={470} y={240} seed={20} size={56} />
      <Tag text="Sharp everywhere" hue="mango" at={c.sharp} out={c.eye - 14} x={1450} y={240} seed={21} size={56} />
      <Tag text="Your eye" hue="aqua" at={c.eye} x={S0.x + 420} y={170} seed={22} size={60} />
    </AbsoluteFill>
  );
};

/* ─────────────── G · cut-away of her eyeball: the fovea ─────────────── */
const GE = { x: 840, y: 560, r: 330 };
const FOV = { x: GE.x + GE.r * 0.86, y: GE.y };
const arcPt = (rr: number, deg: number) => [GE.x + rr * Math.cos((deg * Math.PI) / 180), GE.y + rr * Math.sin((deg * Math.PI) / 180)];
const ShotG: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s0 = T.EG - PRE;
  const ball = popIn(frame, fps, s0 + 4);
  const rays = interpolate(frame, [T.EG + 18, T.EG + 50], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const retinaHi = interpolate(frame, [c.retina - 6, c.retina + 6, c.fovea - 10, c.fovea], [0, 1, 1, 0.3], clamp);
  const fovGlow = spring({ frame: frame - (c.fovea - 6), fps, config: SPRINGS.pop });
  const hd = c.high - 6;
  const zoom = interpolate(frame, [c.tiny + 30, T.GH], [1, 1.35], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const R = GE.r;
  const ret = (rr: number) => {
    const [x0, y0] = arcPt(rr, -72);
    const [x1, y1] = arcPt(rr, 72);
    return `M${x0},${y0} A${rr},${rr} 0 0 1 ${x1},${y1}`;
  };
  const lensX = GE.x - R * 0.6;
  const [nx, ny] = arcPt(R * 0.8, 24);
  const vit = mix(NB.cream.light, NB.pink.light, 0.28);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 45% 50%, ${NB.magenta.light} 0%, ${NB.magenta.base} 50%, ${NB.magenta.deep} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${FOV.x}px ${FOV.y}px` }}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <defs>
            <radialGradient id="s02fov">
              <stop offset="0%" stopColor={NB.yellow.light} stopOpacity={1} />
              <stop offset="100%" stopColor={NB.yellow.light} stopOpacity={0} />
            </radialGradient>
            <clipPath id="s02rays">
              <rect x={0} y={0} width={60 + (FOV.x + 40) * rays} height={1080} />
            </clipPath>
          </defs>
          <g transform={`translate(${GE.x} ${GE.y + microLife(frame, 7).y * 0.5}) scale(${ball.scale}) translate(${-GE.x} ${-GE.y})`} opacity={ball.opacity}>
            {/* optic nerve leaves the back of the eye */}
            <path d={`M${nx},${ny} Q${GE.x + R * 1.5},${GE.y + R * 0.5} 2000,${GE.y + R * 0.9}`} stroke={NB.pink.deep} strokeWidth={110} strokeLinecap="round" fill="none" />
            <path d={`M${nx},${ny} Q${GE.x + R * 1.5},${GE.y + R * 0.5} 2000,${GE.y + R * 0.9}`} stroke={NB.pink.base} strokeWidth={80} strokeLinecap="round" fill="none" />
            {/* eyeball: sclera with a hue-shifted shadow plane */}
            <circle cx={GE.x} cy={GE.y} r={R} fill={shadeOf(NB.cream, 0.18)} />
            <circle cx={GE.x - 14} cy={GE.y - 14} r={R - 8} fill={NB.cream.base} />
            <circle cx={GE.x} cy={GE.y} r={R * 0.88} fill={vit} />
            {/* choroid + retina lining the back */}
            <path d={ret(R * 0.93)} stroke={NB.magenta.deep} strokeWidth={18} fill="none" strokeLinecap="round" />
            <path d={ret(R * 0.86)} stroke={mix(NB.magenta.light, NB.yellow.base, 0.35 * retinaHi)} strokeWidth={34 + 8 * retinaHi} fill="none" strokeLinecap="round" />
            {/* the fovea: a tiny pit in the middle of the retina */}
            <circle cx={FOV.x - 8} cy={FOV.y} r={20} fill={vit} />
            <circle cx={FOV.x} cy={FOV.y} r={70 + 30 * fovGlow} fill="url(#s02fov)" opacity={0.25 + 0.75 * fovGlow} />
            {/* cornea, iris, lens */}
            <circle cx={GE.x - R * 0.82} cy={GE.y} r={R * 0.4} fill={alpha(NB.cyan.light, 0.55)} />
            <rect x={GE.x - R * 0.74} y={GE.y - R * 0.66} width={22} height={R * 0.42} rx={11} fill={NB.cyan.deep} />
            <rect x={GE.x - R * 0.74} y={GE.y + R * 0.24} width={22} height={R * 0.42} rx={11} fill={NB.cyan.deep} />
            <ellipse cx={lensX} cy={GE.y} rx={R * 0.13} ry={R * 0.3} fill={NB.cyan.light} />
            <ellipse cx={lensX + 10} cy={GE.y} rx={R * 0.06} ry={R * 0.26} fill={alpha(NB.cyan.base, 0.5)} />
            <path d={`M${lensX - 14},${GE.y - R * 0.18} Q${lensX - 10},${GE.y - R * 0.26} ${lensX},${GE.y - R * 0.27}`} stroke={NB.cream.light} strokeWidth={8} strokeLinecap="round" fill="none" />
            <path d={`M${GE.x - R * 0.55},${GE.y - R * 0.82} Q${GE.x - R * 0.1},${GE.y - R * 1.0} ${GE.x + R * 0.35},${GE.y - R * 0.9}`} stroke={alpha(NB.cream.light, 0.8)} strokeWidth={18} strokeLinecap="round" fill="none" />
          </g>
          {/* light from the world focuses onto the fovea */}
          <g clipPath="url(#s02rays)">
            <path d={`M0,${GE.y - 230} L${lensX},${GE.y - 70} L${FOV.x - 10},${FOV.y} L${lensX},${GE.y + 70} L0,${GE.y + 230}Z`} fill={alpha(NB.yellow.light, 0.3)} />
            {[-1, 0, 1].map((k) => (
              <polyline key={k} points={`0,${GE.y + k * 200} ${lensX},${GE.y + k * 62} ${FOV.x - 10},${FOV.y}`} fill="none" stroke={NB.yellow.light} strokeWidth={6} strokeLinecap="round" strokeDasharray="30 22" strokeDashoffset={-frame * 3} />
            ))}
          </g>
          {/* high definition: tiny sharp pixels sparkle in the pit */}
          {new Array(9).fill(0).map((_, i) => {
            const p = popIn(frame, fps, cascade(i, hd, 3));
            const x = FOV.x - 34 + (i % 3) * 22;
            const y = FOV.y - 22 + Math.floor(i / 3) * 22;
            return <rect key={i} x={x - 8 * p.scale} y={y - 8 * p.scale} width={16 * p.scale} height={16 * p.scale} rx={3} fill={[NB.cyan.light, NB.cream.light, NB.yellow.light][i % 3]} opacity={p.opacity} />;
          })}
        </svg>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {[
            [c.retina, 1062, 374, 1250, 250],
            [c.fovea, 1150, 552, 1310, 510],
          ].map(([at, x0, y0, x1, y1], i) => {
            const dr = interpolate(frame, [at - 6, at + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
            if (dr <= 0) return null;
            return (
              <g key={i}>
                <circle cx={x0} cy={y0} r={11 * dr} fill={NB.cream.light} />
                <path d={`M${x0},${y0} L${x0 + (x1 - x0) * dr},${y0 + (y1 - y0) * dr}`} stroke={NB.cream.light} strokeWidth={7} strokeLinecap="round" />
              </g>
            );
          })}
        </svg>
        <Tag text="Retina" hue="rose" at={c.retina} x={1350} y={190} seed={23} size={56} />
        <Tag text="Fovea" hue="mango" at={c.fovea} x={1420} y={462} seed={24} size={64} />
      </AbsoluteFill>
      <Tag text="High definition" hue="aqua" at={c.high} x={460} y={130} seed={25} size={60} />
    </AbsoluteFill>
  );
};

/* ─────────────── H · she holds her arm out ─────────────── */
const ShotH: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const up = spring({ frame: frame - (c.out - 10), fps, config: SPRINGS.pop });
  const armOut = frame >= c.out - 10;
  const d = useDart([[T.GH + 30, -0.6], [T.GH + 50, 0.3], [c.look - 4, 1]]);
  return (
    <Push s={T.GH - PRE} e={T.HI} to={1.1} ox="50%" oy="55%">
      <StreetSet />
      <Person {...GIRL} backpack={NB.magenta} x={820} y={GROUND + 132} size={480} pose={armOut ? "armOut" : "idle"} lean={armOut ? 2 + 3 * (1 - up) : 0} expression={frame >= c.look ? "curious" : "happy"} look={frame >= c.look - 4 ? [0.6, -0.1] : [0, 0]} pupil={[d.g, frame >= c.look ? -0.1 : 0]} eyeSquash={d.squash} seed="girl" />
    </Push>
  );
};

/* ─────────────── I1 · her POV: only the thumbnail is sharp ─────────────── */
const ShotI1: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = c.it3 - 24; // "That's it."
  const crumbled = frame >= at;
  const r = interpolate(frame, [at, at + 20], [520, 210], { ...clamp, easing: Easing.out(Easing.cubic) }) - 80 * spring({ frame: frame - (c.theSharp - 22), fps, config: SPRINGS.slide });
  const ring = interpolate(frame, [at + 8, at + 18], [0, 1], clamp);
  return (
    <Push s={T.HI} e={T.I12} to={1.08} ox={`${(THUMB.x / 1920) * 100}%`} oy={`${(THUMB.y / 1080) * 100}%`}>
      <StreetSet />
      <Hand />
      {crumbled && (
        <>
          <Mosaic plate="pov" cell={32} show={crumble(frame, at, THUMB.x, THUMB.y)} />
          <SharpSpot x={THUMB.x} y={THUMB.y} r={r} ring={ring}>
            <StreetSet />
            <Hand />
          </SharpSpot>
        </>
      )}
      <Tag text="Sharp part" hue="aqua" at={c.theSharp + 6} x={THUMB.x + 400} y={300} seed={26} size={60} />
    </Push>
  );
};

/* ─────────────── I2 · everything else: a smeary low-res mess ─────────────── */
const ShotI2: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const smear = 1 + 0.7 * spring({ frame: frame - (c.smeary - 6), fps, config: SPRINGS.slide });
  const coarse = frame >= c.low - 4;
  const jolt = coarse ? 1 + 0.03 * Math.max(0, 1 - (frame - c.low + 4) / 10) : 1;
  const drift = (smear - 1) * 14 * Math.sin(frame / 14);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: NB.mint.base }}>
      <Push s={T.I12} e={T.IJ} to={1.05} ox={`${(THUMB.x / 1920) * 100}%`} oy={`${(THUMB.y / 1080) * 100}%`}>
        <AbsoluteFill style={{ transform: `scale(${jolt})`, transformOrigin: `${THUMB.x}px ${THUMB.y}px` }}>
          <Mosaic plate="pov" cell={coarse ? 64 : 32} smear={smear} drift={drift} />
          <SharpSpot x={THUMB.x} y={THUMB.y} r={130}>
            <StreetSet />
            <Hand />
          </SharpSpot>
        </AbsoluteFill>
      </Push>
      <Tag text="Smeary" hue="coral" at={c.smeary} x={460} y={200} seed={27} size={64} />
      <Tag text="Low-res mess" hue="orchid" at={c.low + 10} x={1480} y={200} seed={28} size={64} />
    </AbsoluteFill>
  );
};

/* ─────────────── J · the sharp spot hops to build a sharp picture ─────────────── */
const SPOTS = [
  { x: THUMB.x, y: THUMB.y },
  { x: S0.x, y: S0.y },
  { x: 1250, y: 560 },
  { x: 1560, y: 760 },
];
const ShotJ: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hops = [c.build - 6, c.sharp2 - 6, c.world2 - 6];
  const sx = (f: number) => SPOTS.slice(1).reduce((v, s, i) => v + (s.x - SPOTS[i].x) * spring({ frame: f - hops[i], fps, config: SPRINGS.snap }), SPOTS[0].x);
  const sy = (f: number) => SPOTS.slice(1).reduce((v, s, i) => v + (s.y - SPOTS[i].y) * spring({ frame: f - hops[i], fps, config: SPRINGS.snap }), SPOTS[0].y);
  const shake = interpolate(frame, [c.eyes2 - 6, c.wild], [0, 1], clamp);
  const x = sx(frame) + Math.sin(frame * 2.1) * 7 * shake;
  const y = sy(frame) + Math.cos(frame * 2.7) * 5 * shake;
  const R = 150;
  const done = hops.filter((h) => frame >= h + 10).length;
  const kept = SPOTS.slice(0, done);
  const mask = [...kept.map((s) => `radial-gradient(circle ${R}px at ${s.x}px ${s.y}px, #000 98%, transparent 100%)`), `radial-gradient(circle ${R}px at ${x}px ${y}px, #000 98%, transparent 100%)`].join(", ");
  const punch = spring({ frame: frame - (c.wild - 8), fps, config: SPRINGS.snap });
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: NB.mint.base }}>
      <AbsoluteFill style={{ transform: `scale(${1 + 0.14 * punch})`, transformOrigin: `${x}px ${y}px` }}>
        <Push s={T.IJ - PRE} e={2714} to={1.05} ox="50%" oy="50%">
          <Mosaic plate="street" cell={32} />
          <AbsoluteFill style={{ WebkitMaskImage: mask, maskImage: mask }}>
            <StreetSet />
          </AbsoluteFill>
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            {kept.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={R} stroke={alpha(NB.cyan.light, 0.45)} strokeWidth={5} fill="none" />
            ))}
            <circle cx={x} cy={y} r={R + 12} stroke={alpha(NB.cyan.light, 0.35)} strokeWidth={20} fill="none" />
            <circle cx={x} cy={y} r={R} stroke={NB.cyan.light} strokeWidth={7} fill="none" />
          </svg>
        </Push>
      </AbsoluteFill>
      <Tag text="Sharp picture" hue="aqua" at={c.sharp2} x={960} y={140} seed={29} size={60} />
      <Tag text="Something wild" hue="mango" at={c.wild} x={960} y={940} seed={30} size={64} />
    </AbsoluteFill>
  );
};

/* ─────────────── the scene: shots chained by transitions ─────────────── */
const S02: SceneComponent = () => {
  const c: Cues = {
    strangest: useCue("strangest"),
    hide: useCue("hide"),
    cover: useCue("cover"),
    edits: useCue("edits"),
    invents: useCue("invents"),
    paints: useCue("paints"),
    right: useCue("right now"),
    not: useCue("not exactly"),
    exactly: useCue("exactly"),
    real: useCue("real"),
    confession: useCue("confession"),
    honestly: useCue("honestly"),
    bad: useCue("bad"),
    phone: useCue("phone camera"),
    captures: useCue("captures"),
    sharp: useCue("sharp detail"),
    eye: useCue("eye can"),
    tiny: useCue("tiny"),
    retina: useCue("retina"),
    fovea: useCue("fovea"),
    high: useCue("high definition"),
    out: useCue("out"),
    look: useCue("look at"),
    it3: useCue("it", { nth: 3 }),
    theSharp: useCue("the sharp part"),
    smeary: useCue("smeary"),
    low: useCue("low resolution"),
    build: useCue("build"),
    sharp2: useCue("sharp picture"),
    world2: useCue("world", { nth: 2 }),
    eyes2: useCue("eyes do"),
    wild: useCue("wild"),
  };
  const plate = (getInputProps() as { plate?: string }).plate;
  if (plate && PLATES[plate]) return <AbsoluteFill>{PLATES[plate]}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{ background: NB.magenta.base }}>
      <IrisWipe
        at={T.AB}
        color={NB.pink.base}
        x={1340}
        y={500}
        a={<ShotA c={c} />}
        b={
          <WhipSlide
            at={T.BC}
            a={<ShotB c={c} />}
            b={
              <IrisWipe
                at={T.CD}
                color={NB.yellow.light}
                x={780}
                y={560}
                a={<ShotC c={c} />}
                b={
                  <Cut
                    at={T.DE}
                    a={<ShotD c={c} />}
                    b={
                      <IrisWipe
                        at={T.EG}
                        color={NB.magenta.base}
                        x={S0.x}
                        y={S0.y}
                        a={<ShotE c={c} />}
                        b={
                          <WhipSlide
                            at={T.GH}
                            a={<ShotG c={c} />}
                            b={<Cut at={T.HI} a={<ShotH c={c} />} b={<Cut at={T.I12} a={<ShotI1 c={c} />} b={<IrisWipe at={T.IJ} color={NB.yellow.light} x={THUMB.x} y={THUMB.y} a={<ShotI2 c={c} />} b={<ShotJ c={c} />} />} />} />}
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
S02.enter = "cut";
export default S02;
