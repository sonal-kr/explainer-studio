/**
 * S08 — The blind-spot test, filled holes, invented colour (5:16–6:00). Plan: ../plans/S08.md. House style v3.
 * Shots: A the REAL test card (cross + dot, held still, slow "lean closer" zoom) → (camera glide) B onto the dot:
 * blind spot ring, the dot gets painted over → (iris) C photo-editor window: clone stamp fills a hole in her hallway
 * wallpaper → (whip) D face-on retina: colour cells packed in the middle, very few at the edges → (iris from the fovea)
 * E her view of the street: edges go grey → (cut) F she stands in the street: not grey → (cut) G her view: colour
 * painted back where her eyes passed, the rest filled with what's expected → (whip) H the street, patched together.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, mix, NB, SPRINGS, shadeOf } from "../../../kit/theme";
import { cascade, microLife, popIn, rndRange } from "../../../kit/motion";
import { IrisWipe, WhipSlide } from "../../../kit/transitions";
import { useCue } from "../../../kit/sync";
import { SceneComponent } from "../../../kit/video";
import { Cut, GIRL, GROUND, HALL_CLOCK, Hallway, Patch, Person, StreetSet, Tag, tickAngle, useDart, WallClock } from "../parts";

/* transition frames (scene frames) */
const T = { AB: 630, BC: 880, CD: 1150, DE: 1490, EF: 1660, FG: 1890, GH: 2330 } as const;
const PRE = 30;
const END = 2631;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };

type Cues = Record<string, number>;
type P = [number, number];

const everySec = (from: number, to: number) => {
  const out: number[] = [];
  for (let f = from; f <= to; f += 60) out.push(f);
  return out;
};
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
const circleMask = (pts: { x: number; y: number; r: number }[]) =>
  pts
    .filter((p) => p.r > 0.5)
    .map((p) => `radial-gradient(circle ${p.r}px at ${p.x}px ${p.y}px, #000 97%, transparent 100%)`)
    .join(", ");

/* ─────────────── A / B · the real blind-spot test card ─────────────── */
const CARD = { x: 960, y: 560, w: 1440, h: 680 };
const CROSS: P = [620, 560];
const DOT: P = [1300, 560];
const DOT_R = 42;
// brush dabs that paint over the dot (zig-zag), relative to the dot
const DABS_B: P[] = [[-36, -30], [0, -30], [36, -30], [36, 0], [0, 0], [-36, 0], [-36, 30], [0, 30], [36, 30]];
const camAB = (frame: number, fps: number, c: Cues) => {
  const lean = interpolate(frame, [0, c.lean - 20, c.vanishes + 10], [1, 1.02, 1.2], ease);
  const s = spring({ frame: frame - T.AB, fps, config: SPRINGS.slide });
  const push = interpolate(frame, [T.AB, T.BC], [1, 1.06], ease);
  return { cx: 960 + (DOT[0] - 960) * s, cy: CARD.y, z: (lean + (2.5 - lean) * s) * push };
};
const ShotAB: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = camAB(frame, fps, c);
  const ring = popIn(frame, fps, c.blind - 4);
  const dabAt = (i: number) => c.quietly - 4 + i * 5;
  const last = dabAt(DABS_B.length - 1);
  // the brush cursor glides from dab to dab
  const k = Math.max(0, Math.min(DABS_B.length - 1, (frame - dabAt(0)) / 5));
  const i0 = Math.floor(k);
  const i1 = Math.min(DABS_B.length - 1, i0 + 1);
  const u = Easing.inOut(Easing.quad)(k - i0);
  const bx = DOT[0] + DABS_B[i0][0] + (DABS_B[i1][0] - DABS_B[i0][0]) * u;
  const by = DOT[1] + DABS_B[i0][1] + (DABS_B[i1][1] - DABS_B[i0][1]) * u;
  const brushIn = popIn(frame, fps, dabAt(0) - 12);
  const brushOut = interpolate(frame, [last + 6, last + 16], [1, 0], clamp);
  const ringFade = interpolate(frame, [last + 10, last + 30], [1, 0.35], clamp);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${NB.lilac.light} 0%, ${NB.lilac.base} 70%, ${mix(NB.lilac.deep, NB.violet.base, 0.3)} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${960 - cam.cx * cam.z}px, ${540 - cam.cy * cam.z}px) scale(${cam.z})`, transformOrigin: "0 0" }}>
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          <ellipse cx={CARD.x} cy={CARD.y + CARD.h / 2 + 60} rx={800} ry={40} fill={alpha(mix(NB.lilac.deep, NB.plum.base, 0.3), 0.35)} />
          <rect x={CARD.x - CARD.w / 2 + 12} y={CARD.y - CARD.h / 2 + 18} width={CARD.w} height={CARD.h} rx={48} fill={alpha(NB.violet.deep, 0.22)} />
          <rect x={CARD.x - CARD.w / 2} y={CARD.y - CARD.h / 2} width={CARD.w} height={CARD.h} rx={48} fill={NB.cream.light} />
          <rect x={CARD.x - CARD.w / 2} y={CARD.y + CARD.h / 2 - 56} width={CARD.w} height={56} rx={28} fill={NB.cream.base} />
          <path d={`M${CARD.x - CARD.w / 2 + 60},${CARD.y - CARD.h / 2 + 50} Q${CARD.x - CARD.w / 2 + 200},${CARD.y - CARD.h / 2 + 22} ${CARD.x - CARD.w / 2 + 380},${CARD.y - CARD.h / 2 + 26}`} stroke={NB.cream.base} strokeWidth={16} strokeLinecap="round" fill="none" />
          {/* the cross (stare here with the right eye) */}
          <rect x={CROSS[0] - 60} y={CROSS[1] - 14} width={120} height={28} rx={14} fill={NB.violet.base} />
          <rect x={CROSS[0] - 14} y={CROSS[1] - 60} width={28} height={120} rx={14} fill={NB.violet.base} />
          {/* the dot (falls into the right eye's blind spot) */}
          <circle cx={DOT[0]} cy={DOT[1]} r={DOT_R} fill={NB.magenta.base} />
          <circle cx={DOT[0] - 13} cy={DOT[1] - 13} r={12} fill={alpha(NB.magenta.light, 0.9)} />
          {/* B: the brain paints over the hole with the card's own colour */}
          {DABS_B.map(([dx, dy], i) => {
            const p = popIn(frame, fps, dabAt(i));
            if (p.opacity <= 0) return null;
            const t = interpolate(frame, [dabAt(i), dabAt(i) + 16], [0, 1], clamp);
            return <circle key={i} cx={DOT[0] + dx} cy={DOT[1] + dy} r={32 * p.scale} fill={mix(NB.yellow.light, NB.cream.light, t)} />;
          })}
          {frame >= c.blind - 4 && (
            <g opacity={ring.opacity * ringFade}>
              <ellipse cx={DOT[0]} cy={DOT[1]} rx={100 * ring.scale} ry={120 * ring.scale} stroke={alpha(NB.magenta.light, 0.45)} strokeWidth={14} fill="none" />
              <ellipse cx={DOT[0]} cy={DOT[1]} rx={90 * ring.scale} ry={110 * ring.scale} stroke={NB.magenta.base} strokeWidth={7} strokeDasharray="16 11" strokeLinecap="round" fill="none" />
            </g>
          )}
          {brushIn.opacity > 0 && brushOut > 0 && (
            <g transform={`translate(${bx} ${by}) scale(${brushIn.scale * brushOut})`}>
              <circle r={34} fill={alpha(NB.violet.light, 0.18)} />
              <circle r={34} stroke={NB.violet.base} strokeWidth={5} fill="none" />
            </g>
          )}
        </svg>
      </AbsoluteFill>
      <Tag text="Close left eye" hue="orchid" at={c.close + 6} out={c.cross - 8} x={960} y={30} seed={301} size={64} />
      <Tag text="Stare at the cross" hue="orchid" at={c.cross + 2} out={c.lean - 8} x={960} y={30} seed={302} size={64} />
      <Tag text="Lean closer" hue="aqua" at={c.lean + 2} out={c.vanishes - 8} x={960} y={30} seed={303} size={64} />
      <Tag text="It vanishes" hue="rose" at={c.vanishes + 2} out={T.AB + 10} x={960} y={30} seed={304} size={64} />
      <Tag text="Blind spot" hue="rose" at={c.blind + 6} out={c.fills - 6} x={960} y={44} seed={305} size={72} />
      <Tag text="Filled in" hue="mango" at={c.fills + 2} x={960} y={44} seed={306} size={72} />
    </AbsoluteFill>
  );
};

/* ─────────────── C · photo-editor window: the clone stamp fills a hole in the wallpaper ─────────────── */
const WIN = { x0: 140, y0: 80, x1: 1780, y1: 1010 };
const BAR = 64;
const TOOL_W = 110;
const IMG = { x: WIN.x0 + TOOL_W, y: WIN.y0 + BAR, w: WIN.x1 - WIN.x0 - TOOL_W, h: WIN.y1 - WIN.y0 - BAR };
const HOLE = { x: 900, y: 500, r: 85 };
const SRC_DX = -120; // one wallpaper stripe to the left: the copied pattern lines up exactly
const DABS_C: P[] = (() => {
  const out: P[] = [];
  [-60, -20, 20, 60].forEach((dy, row) => {
    const xs = [-60, -20, 20, 60];
    (row % 2 ? [...xs].reverse() : xs).forEach((dx) => out.push([dx, dy]));
  });
  return out;
})();
const ToolIcon: React.FC<{ kind: number; y: number; on?: boolean; s?: number }> = ({ kind, y, on, s = 1 }) => (
  <g transform={`translate(${WIN.x0 + TOOL_W / 2} ${y}) scale(${s})`}>
    {on && <rect x={-42} y={-42} width={84} height={84} rx={22} fill={NB.yellow.light} />}
    {kind === 0 && (
      <g transform="rotate(-35)">
        <rect x={-8} y={-46} width={16} height={60} rx={8} fill={NB.orange.base} />
        <rect x={-8} y={-46} width={6} height={60} rx={3} fill={shadeOf(NB.orange, 0.2)} />
        <rect x={-10} y={12} width={20} height={12} rx={4} fill={NB.cream.deep} />
        <path d="M-10,24 Q0,52 10,24Z" fill={NB.plum.base} />
      </g>
    )}
    {kind === 1 && (
      <g>
        <circle cy={-28} r={15} fill={NB.magenta.base} />
        <circle cx={-5} cy={-33} r={5} fill={alpha(NB.magenta.light, 0.9)} />
        <rect x={-7} y={-16} width={14} height={20} rx={5} fill={shadeOf(NB.magenta, 0.25)} />
        <rect x={-28} y={2} width={56} height={18} rx={7} fill={NB.magenta.base} />
        <rect x={-32} y={20} width={64} height={9} rx={4} fill={NB.plum.base} />
      </g>
    )}
    {kind === 2 && (
      <g transform="rotate(40)">
        <rect x={-11} y={-44} width={22} height={26} rx={11} fill={NB.cyan.deep} />
        <rect x={-6} y={-20} width={12} height={46} rx={6} fill={NB.cyan.light} />
        <path d="M-6,24 L0,40 L6,24Z" fill={NB.cyan.base} />
      </g>
    )}
    {kind === 3 && (
      <g transform="rotate(-25)">
        <rect x={-32} y={-17} width={64} height={34} rx={10} fill={NB.pink.base} />
        <rect x={-32} y={-17} width={24} height={34} rx={10} fill={NB.cream.base} />
        <rect x={-6} y={-17} width={38} height={8} rx={4} fill={alpha(NB.pink.light, 0.9)} />
      </g>
    )}
  </g>
);
const ShotC: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [T.BC - PRE, T.CD], [1.35, 1.43], ease);
  const cx = 1000;
  const cy = 470;
  const ticks = everySec(T.BC - 40, T.CD + 60);
  const sec = 210 + tickAngle(ticks, frame, fps);
  const dabAt = (i: number) => c.colors + i * 6;
  const last = dabAt(DABS_C.length - 1);
  const k = Math.max(0, Math.min(DABS_C.length - 1, (frame - dabAt(0)) / 6));
  const i0 = Math.floor(k);
  const i1 = Math.min(DABS_C.length - 1, i0 + 1);
  const u = Easing.inOut(Easing.quad)(k - i0);
  const bx = HOLE.x + DABS_C[i0][0] + (DABS_C[i1][0] - DABS_C[i0][0]) * u;
  const by = HOLE.y + DABS_C[i0][1] + (DABS_C[i1][1] - DABS_C[i0][1]) * u;
  const sample = c.copying + 12;
  const srcIn = popIn(frame, fps, sample);
  const brushIn = popIn(frame, fps, sample + 8);
  const toolsOut = interpolate(frame, [last + 10, last + 22], [1, 0], clamp);
  const ping = interpolate(frame, [sample, sample + 24], [0, 1], clamp);
  const done = interpolate(frame, [last, last + 16], [0, 1], clamp);
  const fillPts = DABS_C.map(([dx, dy], i) => ({ x: HOLE.x + dx, y: HOLE.y + dy, r: 38 * Math.max(0, popIn(frame, fps, dabAt(i)).scale) }));
  if (frame >= last + 8) fillPts.push({ x: HOLE.x, y: HOLE.y, r: HOLE.r + 4 });
  const mask = circleMask(fillPts);
  const win = popIn(frame, fps, T.BC - PRE);
  const stampPulse = 1 + 0.18 * Math.sin(Math.PI * Math.min(1, Math.max(0, spring({ frame: frame - (c.photo - 4), fps, config: SPRINGS.pop }))));
  const stampS = frame >= c.photo - 4 && frame < c.photo + 30 ? stampPulse : 1;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${NB.violet.light} 0%, ${NB.lilac.base} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${win.scale})`, transformOrigin: "50% 50%", opacity: win.opacity }}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <rect x={WIN.x0 + 14} y={WIN.y0 + 22} width={WIN.x1 - WIN.x0} height={WIN.y1 - WIN.y0} rx={36} fill={alpha(NB.violet.deep, 0.3)} />
          <rect x={WIN.x0} y={WIN.y0} width={WIN.x1 - WIN.x0} height={WIN.y1 - WIN.y0} rx={36} fill={mix(NB.lilac.base, NB.violet.light, 0.35)} />
          <rect x={WIN.x0} y={WIN.y0} width={WIN.x1 - WIN.x0} height={BAR + 20} rx={36} fill={NB.lilac.deep} />
          <rect x={WIN.x0} y={WIN.y0 + BAR - 10} width={WIN.x1 - WIN.x0} height={10} fill={shadeOf(NB.lilac, 0.15)} />
          {[NB.red.light, NB.yellow.base, NB.grass.base].map((col, i) => (
            <circle key={i} cx={WIN.x0 + 44 + i * 36} cy={WIN.y0 + 30} r={11} fill={col} />
          ))}
          <rect x={860} y={WIN.y0 + 18} width={200} height={24} rx={12} fill={alpha(NB.lilac.light, 0.6)} />
          {[0, 1, 2, 3].map((kind) => (
            <ToolIcon key={kind} kind={kind} y={WIN.y0 + BAR + 90 + kind * 110} on={kind === 1} s={kind === 1 ? stampS : 1} />
          ))}
        </svg>
        {/* the photo: her hallway */}
        <div style={{ position: "absolute", left: IMG.x, top: IMG.y, width: IMG.w, height: IMG.h, overflow: "hidden", borderBottomRightRadius: 36, background: NB.mint.base }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${IMG.w / 2 - cx * z}px, ${IMG.h / 2 - cy * z}px) scale(${z})`, transformOrigin: "0 0" }}>
            <Hallway />
            <WallClock cx={HALL_CLOCK.x} cy={HALL_CLOCK.y} r={HALL_CLOCK.r} sec={sec} />
            {/* the hole in the wallpaper */}
            <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
              <defs>
                <radialGradient id="s08hole">
                  <stop offset="0%" stopColor={NB.night} />
                  <stop offset="70%" stopColor={NB.dusk} />
                  <stop offset="100%" stopColor={NB.violet.base} />
                </radialGradient>
              </defs>
              <circle cx={HOLE.x} cy={HOLE.y} r={HOLE.r + 24} fill={alpha(NB.violet.base, 0.25 * (1 - done))} />
              <circle cx={HOLE.x} cy={HOLE.y} r={HOLE.r} fill="url(#s08hole)" />
              <circle cx={HOLE.x} cy={HOLE.y} r={HOLE.r + 6} stroke={NB.magenta.base} strokeWidth={7} strokeDasharray="16 11" fill="none" opacity={1 - done} />
            </svg>
            {/* every dab of the stamp copies the wallpaper back in */}
            {mask && (
              <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, WebkitMaskImage: mask, maskImage: mask }}>
                <Hallway />
              </div>
            )}
            {/* clone stamp: source ring (where it copies from) + brush ring (where it paints) */}
            {srcIn.opacity > 0 && toolsOut > 0 && (
              <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
                {ping > 0 && ping < 1 && <circle cx={bx + SRC_DX} cy={by} r={38 + 50 * ping} stroke={NB.cream.light} strokeWidth={8 * (1 - ping)} fill="none" opacity={1 - ping} />}
                <path d={`M${bx + SRC_DX + 40},${by} L${bx - 40},${by}`} stroke={alpha(NB.cream.light, 0.9)} strokeWidth={4} strokeDasharray="8 8" strokeLinecap="round" opacity={brushIn.opacity * toolsOut} />
                <g transform={`translate(${bx + SRC_DX} ${by}) scale(${srcIn.scale * toolsOut})`}>
                  <circle r={38} stroke={NB.cream.light} strokeWidth={6} strokeDasharray="12 8" fill="none" />
                  <rect x={-14} y={-3} width={28} height={6} rx={3} fill={NB.cream.light} />
                  <rect x={-3} y={-14} width={6} height={28} rx={3} fill={NB.cream.light} />
                </g>
                {brushIn.opacity > 0 && (
                  <g transform={`translate(${bx} ${by}) scale(${brushIn.scale * toolsOut})`}>
                    <circle r={38} fill={alpha(NB.violet.light, 0.15)} />
                    <circle r={38} stroke={NB.violet.base} strokeWidth={6} fill="none" />
                  </g>
                )}
              </svg>
            )}
          </div>
        </div>
      </AbsoluteFill>
      <Tag text="Copies around it" hue="aqua" at={sample + 10} out={c.photo - 8} x={1015} y={870} seed={307} size={68} />
      <Tag text="Photo editing tool" hue="mango" at={c.photo + 4} x={1015} y={870} seed={308} size={68} />
    </AbsoluteFill>
  );
};

/* ─────────────── D · face-on retina: colour cells packed in the middle, few at the edges ─────────────── */
const RC = { x: 960, y: 560 };
const RR = 430;
const OD = { x: RC.x + 180, y: RC.y - 12, rx: 44, ry: 52 }; // optic disc = the blind spot
const CONE_TONES = [NB.red, NB.leaf, NB.blue];
const CONES = (() => {
  const out: { x: number; y: number; rr: number; r: number; tone: number; jit: number }[] = [];
  const N = 560;
  for (let i = 0; i < N; i++) {
    const a = i * 2.39996;
    const t = (i + 0.5) / N;
    const rr = RR * 0.94 * Math.pow(t, 1.45);
    const x = RC.x + rr * Math.cos(a);
    const y = RC.y + rr * Math.sin(a);
    if (((x - OD.x) / (OD.rx + 10)) ** 2 + ((y - OD.y) / (OD.ry + 10)) ** 2 < 1) continue; // no cells on the disc
    const q = rndRange("s8c" + i, 0, 1);
    out.push({ x, y, rr, r: 3.6 + 6.5 * (rr / RR), tone: q < 0.45 ? 0 : q < 0.9 ? 1 : 2, jit: rndRange("s8j" + i, 0, 6) });
  }
  return out;
})();
const camD = (frame: number, fps: number, c: Cues) => {
  const push = interpolate(frame, [T.CD - PRE, T.DE], [1, 1.05], ease);
  return {
    cx: springKeys([[c.edges - 20, 720]], 960, frame, fps),
    cy: springKeys([[c.edges - 20, 640]], 560, frame, fps),
    z: springKeys([[c.edges - 20, 1.55]], 1, frame, fps) * push,
  };
};
const ShotD: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = camD(frame, fps, c);
  const ring = popIn(frame, fps, c.edges - 4);
  const bump = interpolate(frame, [c.few - 4, c.few + 8, c.few + 26], [0, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, ${NB.violet.base} 0%, ${NB.dusk} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${960 - cam.cx * cam.z}px, ${540 - cam.cy * cam.z}px) scale(${cam.z})`, transformOrigin: "0 0" }}>
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          <defs>
            <radialGradient id="s08ret" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={mix(NB.orange.base, NB.yellow.base, 0.25)} />
              <stop offset="55%" stopColor={mix(NB.orange.base, NB.magenta.base, 0.5)} />
              <stop offset="100%" stopColor={NB.magenta.base} />
            </radialGradient>
            <radialGradient id="s08halo">
              <stop offset="60%" stopColor={NB.magenta.light} stopOpacity={0.35} />
              <stop offset="100%" stopColor={NB.magenta.light} stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={RC.x} cy={RC.y} r={RR * 1.25} fill="url(#s08halo)" />
          {/* the retina, face on (as an eye doctor sees it) */}
          <circle cx={RC.x - 16} cy={RC.y + 22} r={RR} fill={shadeOf(NB.magenta, 0.3)} />
          <circle cx={RC.x} cy={RC.y} r={RR} fill="url(#s08ret)" />
          <path d={`M${RC.x + 120},${RC.y - RR + 40} A${RR - 30},${RR - 30} 0 0 1 ${RC.x + RR - 60},${RC.y - 150}`} stroke={alpha(NB.cream.light, 0.55)} strokeWidth={16} strokeLinecap="round" fill="none" />
          {/* blood vessels from the optic disc */}
          <g stroke={alpha(NB.red.deep, 0.45)} strokeLinecap="round" fill="none">
            <path d={`M${OD.x},${OD.y - 20} C1080,420 960,360 780,330`} strokeWidth={11} />
            <path d={`M${OD.x},${OD.y - 30} C1150,400 1100,300 1020,200`} strokeWidth={9} />
            <path d={`M${OD.x},${OD.y + 20} C1080,680 960,740 780,770`} strokeWidth={11} />
            <path d={`M${OD.x},${OD.y + 30} C1150,700 1100,800 1020,900`} strokeWidth={9} />
            <path d="M900,350 C820,400 700,420 620,460" strokeWidth={6} />
            <path d="M900,752 C820,720 700,700 620,660" strokeWidth={6} />
          </g>
          {/* the fovea (sharp, colourful centre) */}
          <circle cx={RC.x} cy={RC.y} r={36} fill={alpha(shadeOf(NB.orange, 0.25), 0.55)} />
          {/* the optic disc: where the nerve leaves — the blind spot */}
          <ellipse cx={OD.x} cy={OD.y} rx={OD.rx} ry={OD.ry} fill={NB.yellow.base} />
          <ellipse cx={OD.x + 6} cy={OD.y + 4} rx={OD.rx * 0.55} ry={OD.ry * 0.55} fill={NB.yellow.light} />
          {/* colour-sensing cells: a wave from the middle out */}
          {CONES.map((p, i) => {
            const at = T.CD + 8 + (p.rr / RR) * 80 + p.jit;
            const s = popIn(frame, fps, at);
            if (s.opacity <= 0) return null;
            const edge = p.rr > 0.72 * RR ? 1 + 0.6 * bump : 1;
            const tone = CONE_TONES[p.tone];
            return (
              <g key={i} opacity={s.opacity}>
                <circle cx={p.x} cy={p.y} r={p.r * s.scale * edge} fill={tone.base} />
                {p.r > 5 && <circle cx={p.x - p.r * 0.3} cy={p.y - p.r * 0.3} r={p.r * 0.35 * s.scale * edge} fill={alpha(tone.light, 0.9)} />}
              </g>
            );
          })}
          {/* the edges of vision */}
          {frame >= c.edges - 4 && (
            <g opacity={ring.opacity}>
              <circle cx={RC.x} cy={RC.y} r={0.86 * RR} stroke={alpha(NB.cream.light, 0.14)} strokeWidth={0.28 * RR} fill="none" />
              <circle cx={RC.x} cy={RC.y} r={0.72 * RR * ring.scale} stroke={NB.cream.light} strokeWidth={8} strokeDasharray="20 14" strokeLinecap="round" fill="none" />
            </g>
          )}
        </svg>
      </AbsoluteFill>
      <Tag text="Edges of vision" hue="orchid" at={c.edges + 4} out={c.few - 8} x={420} y={480} seed={309} size={72} />
      <Tag text="Very few color cells" hue="mango" at={c.few + 4} x={420} y={480} seed={310} size={72} />
    </AbsoluteFill>
  );
};
const IrisFromFovea: React.FC<{ a: React.ReactNode; b: React.ReactNode; c: Cues }> = ({ a, b, c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = camD(Math.min(frame, T.DE), fps, c);
  return <IrisWipe at={T.DE} color={NB.cyan.light} x={960 + (RC.x - cam.cx) * cam.z} y={540 + (RC.y - cam.cy) * cam.z} a={a} b={b} />;
};

/* ─────────────── E / G · her view of the street: grey edges, colour painted back in ─────────────── */
const G0: P = [980, 600];
const GazeRing: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
    <circle cx={x} cy={y} r={150 * s + 12} stroke={alpha(NB.cyan.light, 0.35)} strokeWidth={20} fill="none" />
    <circle cx={x} cy={y} r={150 * s} stroke={NB.cyan.light} strokeWidth={7} fill="none" />
  </svg>
);
/** The street seen by her eye: grey outside a radius around where she looks (r0), colour restored inside `keep`. */
const StreetView: React.FC<{ gx: number; gy: number; r0: number; keep?: { x: number; y: number; r: number }[] }> = ({ gx, gy, r0, keep = [] }) => {
  const grey = `radial-gradient(circle at ${gx}px ${gy}px, transparent ${r0}px, #000 ${r0 + 200}px)`;
  const keepMask = circleMask(keep);
  return (
    <AbsoluteFill>
      <StreetSet />
      {r0 < 1500 && (
        <AbsoluteFill style={{ filter: "grayscale(0.92) brightness(1.07)", WebkitMaskImage: grey, maskImage: grey }}>
          <StreetSet />
        </AbsoluteFill>
      )}
      {r0 < 1500 && keepMask && (
        <AbsoluteFill style={{ WebkitMaskImage: keepMask, maskImage: keepMask }}>
          <StreetSet />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
const ShotE: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [T.DE - PRE, T.EF], [1.04, 1.1], ease);
  const g = spring({ frame: frame - (c.barely - 24), fps, config: SPRINGS.slide });
  const r0 = 1600 - 1340 * g;
  const ring = popIn(frame, fps, T.DE + 10);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${G0[0]}px ${G0[1]}px` }}>
        <StreetView gx={G0[0]} gy={G0[1]} r0={r0} />
        <GazeRing x={G0[0]} y={G0[1]} s={ring.scale} />
      </AbsoluteFill>
      <Tag text="Barely any color" hue="orchid" at={c.barely + 6} x={960} y={60} seed={311} size={72} />
    </AbsoluteFill>
  );
};
/* fixation points in the street (set coords): big tree, mansion window, lamp, right hedge, sky */
const GZ_PTS: P[] = [[190, 520], [610, 470], [1560, 600], [1720, 780], [1260, 230]];
const FILL_PTS: P[] = [[120, 130], [620, 120], [1640, 110], [1860, 420], [1880, 980], [1300, 1010], [700, 1000], [120, 960], [420, 760], [1260, 720], [980, 330]];
const ShotG: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [T.FG, T.GH], [1.1, 1.15], ease);
  const jumps = [c.colors2 + 4, c.saw - 6, c.last + 6, c.passed - 4, c.passed + 44];
  const keys = jumps.map((at, i) => ({ at, p: GZ_PTS[i] }));
  const gx = springKeys(keys.map((k) => [k.at, k.p[0]] as [number, number]), G0[0], frame, fps, SPRINGS.snap);
  const gy = springKeys(keys.map((k) => [k.at, k.p[1]] as [number, number]), G0[1], frame, fps, SPRINGS.snap);
  const keep = [
    { x: G0[0], y: G0[1], r: 270 }, // where she looked first stays in colour
    ...keys.map((k) => ({ x: k.p[0], y: k.p[1], r: 270 * Math.max(0, popIn(frame, fps, k.at + 6).scale) })),
    ...FILL_PTS.map(([x, y], i) => ({ x, y, r: 430 * Math.max(0, popIn(frame, fps, cascade(i, c.expects - 4, 4)).scale) })),
  ];
  const allDone = frame > cascade(FILL_PTS.length, c.expects - 4, 4) + 30;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${G0[0]}px ${G0[1]}px` }}>
        <StreetView gx={gx} gy={gy} r0={allDone ? 1600 : 260} keep={keep} />
        <GazeRing x={gx} y={gy} />
      </AbsoluteFill>
      <Tag text="Brain fills colors" hue="mango" at={c.brain + 8} out={c.saw - 10} x={960} y={60} seed={312} size={72} />
      <Tag text="Where eyes passed" hue="aqua" at={c.saw + 4} out={c.expects - 8} x={960} y={60} seed={313} size={72} />
      <Tag text="Expected" hue="lime" at={c.expects + 4} x={960} y={60} seed={314} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── F / H · she stands in her street ─────────────── */
const GIRL_X = 1250;
const ShotF: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [T.EF, T.FG], [1.12, 1.19], ease);
  const d = useDart([[-100, 0], [c.yet + 8, -0.9], [c.yet + 70, 0.9], [c.grey - 12, 0]]);
  const happy = frame >= c.grey - 6;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${GIRL_X}px 700px` }}>
        <StreetSet>
          <Person {...GIRL} x={GIRL_X} y={GROUND + 132} size={470} pose="idle" backpack={NB.magenta} expression={happy ? "happy" : "curious"} look={[d.g * 0.5, -0.1]} pupil={[d.g, happy ? 0 : -0.2]} eyeSquash={d.squash} seed="girl" />
        </StreetSet>
      </AbsoluteFill>
      <Tag text="Not grey" hue="lime" at={c.grey + 8} x={700} y={110} seed={315} size={84} />
    </AbsoluteFill>
  );
};
const PATCHES_H = [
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
const ShotH: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = spring({ frame: frame - (T.GH + 4), fps, config: SPRINGS.slide });
  const z = (1.14 - 0.14 * out) * interpolate(frame, [T.GH, END], [1, 1.04], ease);
  const d = useDart([[-100, -0.4], [c.full - 6, 0], [c.mostly - 6, -0.6]]);
  const up = frame >= c.mostly - 6;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${GIRL_X}px 640px` }}>
        <StreetSet>
          <Person {...GIRL} x={GIRL_X} y={GROUND + 132} size={470} pose="idle" backpack={NB.magenta} expression={up ? "surprised" : "happy"} look={up ? [-0.3, -0.6] : [0, 0]} pupil={[d.g, up ? -0.7 : 0]} eyeSquash={d.squash} seed="girl" />
        </StreetSet>
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          {PATCHES_H.map((pt, i) => {
            const p = popIn(frame, fps, cascade(i, c.mostly - 4, 3));
            if (p.opacity <= 0) return null;
            return <Patch key={i} {...pt} s={p.scale} o={p.opacity} />;
          })}
        </svg>
      </AbsoluteFill>
      <Tag text="Full" hue="sky" at={c.full + 2} out={c.mostly - 6} x={560} y={110} seed={316} size={76} />
      <Tag text="Sharp" hue="aqua" at={c.sharp + 2} out={c.mostly - 6} x={960} y={110} seed={317} size={76} />
      <Tag text="Colorful" hue="rose" at={c.colorful + 2} out={c.mostly - 6} x={1360} y={110} seed={318} size={76} />
      <Tag text="Reconstruction" hue="mango" at={c.recon - 14} x={960} y={110} seed={319} size={88} />
    </AbsoluteFill>
  );
};

/* ─────────────── the scene: shots chained by transitions ─────────────── */
const S08: SceneComponent = () => {
  const c: Cues = {
    close: useCue("Close your left"),
    cross: useCue("cross"),
    lean: useCue("lean closer"),
    vanishes: useCue("vanishes"),
    blind: useCue("blind spots"),
    quietly: useCue("quietly"),
    fills: useCue("fills them"),
    copying: useCue("copying"),
    colors: useCue("colors and patterns"),
    photo: useCue("photo editing"),
    edges: useCue("edges of your vision"),
    few: useCue("very few"),
    barely: useCue("barely"),
    yet: useCue("Yet right now"),
    grey: useCue("look grey"),
    brain: useCue("Your brain is"),
    colors2: useCue("filling in the colors"),
    saw: useCue("what it saw"),
    last: useCue("last time"),
    passed: useCue("passed by"),
    expects: useCue("expects"),
    full: useCue("full"),
    sharp: useCue("sharp"),
    colorful: useCue("colorful"),
    mostly: useCue("mostly"),
    recon: useCue("reconstruction"),
  };
  return (
    <AbsoluteFill style={{ background: NB.lilac.base }}>
      <IrisWipe
        at={T.BC}
        color={NB.mint.light}
        x={960}
        y={540}
        a={<ShotAB c={c} />}
        b={
          <WhipSlide
            at={T.CD}
            a={<ShotC c={c} />}
            b={
              <IrisFromFovea
                c={c}
                a={<ShotD c={c} />}
                b={<Cut at={T.EF} a={<ShotE c={c} />} b={<Cut at={T.FG} a={<ShotF c={c} />} b={<WhipSlide at={T.GH} a={<ShotG c={c} />} b={<ShotH c={c} />} />} />} />}
              />
            }
          />
        }
      />
    </AbsoluteFill>
  );
};
S08.enter = "cut";
export default S08;
