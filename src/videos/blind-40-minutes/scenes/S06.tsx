/**
 * S06 — The stopped clock illusion / chronostasis (3:45–4:30). Plan: ../plans/S06.md. House style v3 + STYLE-HANDOFF.
 * Shots: A clock close-up, even ticks ("not the clock", continues S05-K2) → (cut) B her face: "It's you" →
 * (iris from pupil) C studio: the clock + her, "chronostasis", unsettling → (whip) D1 hallway: her eyes land on the
 * clock (camera saccade) → (iris from clock) D2 film strip: the first sharp image stretches backwards over the gap →
 * (cut) D3 closer: the gap covered with what came next → (whip) E hallway: the seamless strip in a thought cloud →
 * (cut) F VIEWER "So my brain just… makes up time?" → (iris) G lab: people in experiments → (iris) H real vs felt
 * second → (whip) I bigger jump = more stretch → (iris) J hallway: the smooth present is a patch job.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, FONT, mix, NB, SPRINGS, shadeOf, Tone } from "../../../kit/theme";
import { cascade, microLife, popIn } from "../../../kit/motion";
import { IrisWipe, WhipSlide } from "../../../kit/transitions";
import { LightBlob } from "../../../kit/atmosphere";
import { Label } from "../../../kit/shapes/ui";
import { isSpeaking, useCue, useScene } from "../../../kit/sync";
import { SceneComponent } from "../../../kit/video";
import { Cut, eyeAt, GIRL, HALL_CLOCK, Hallway, Person, Push, Tag, tickAngle, Ticks, useDart, WallClock } from "../parts";

/* transition frames (scene frames) */
const T = { AB: 95, BC: 205, CD: 560, D12: 715, D23: 960, DE: 1215, EF: 1460, FG: 1775, GH: 1965, HI: 2160, IJ: 2385 } as const;
const PRE = 30;
const END = 2669;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };

type Cues = Record<string, number>;
type P = [number, number];

/** Regular ticks every second from `from` to `to` (scene frames). */
const everySec = (from: number, to: number) => {
  const out: number[] = [];
  for (let f = from; f <= to; f += 60) out.push(f);
  return out;
};

/* ─────────────── the hallway seen by a camera (same as S05) ─────────────── */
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
/** World point → screen point for a HallView camera. */
const hallToScreen = (wx: number, wy: number, cx: number, cy: number, z: number): P => [960 + (wx - cx) * z, 540 + (wy - cy) * z];

/* ─────────────── tick bars: one bar per tick, the first one gold ─────────────── */
const PXF = 1.4;
const TickBars: React.FC<{ pre?: number[]; bounds: number[]; x0: number; y: number; w: number; firstGold?: boolean; id: string }> = ({ pre = [], bounds, x0, y, w, firstGold = true, id }) => {
  const frame = useCurrentFrame();
  const lens: number[] = [...pre];
  for (let i = 0; i < bounds.length; i++) {
    if (frame < bounds[i]) break;
    const next = i + 1 < bounds.length ? bounds[i + 1] : 1e9;
    lens.push(Math.max(30, (Math.min(frame, next) - bounds[i]) * PXF));
  }
  const total = lens.reduce((s, l) => s + l + 14, 0);
  const scroll = Math.max(0, total - (w - 40));
  let x = x0 + 20 - scroll;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      <defs>
        <clipPath id={`tb-${id}`}>
          <rect x={x0} y={y - 44} width={w} height={88} rx={44} />
        </clipPath>
      </defs>
      <rect x={x0} y={y - 44} width={w} height={88} rx={44} fill={alpha(NB.mint.light, 0.55)} />
      <g clipPath={`url(#tb-${id})`}>
        {lens.map((len, i) => {
          const gold = firstGold && i === 0;
          const bx = x;
          x += len + 14;
          return (
            <g key={i}>
              <rect x={bx} y={y - 16} width={len} height={44} rx={22} fill={alpha(NB.teal.deep, 0.25)} />
              <rect x={bx} y={y - 22} width={len} height={44} rx={22} fill={gold ? NB.yellow.base : NB.cyan.base} />
              <rect x={bx + 10} y={y - 15} width={Math.max(10, len - 20)} height={10} rx={5} fill={alpha(gold ? NB.yellow.light : NB.cyan.light, 0.9)} />
            </g>
          );
        })}
      </g>
    </svg>
  );
};

/* ─────────────── A · clock close-up: the clock is fine ─────────────── */
const A_SEC = 366; // where S05 left the second hand
const A_TICKS = everySec(40, 400);
const ShotA: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = A_SEC + tickAngle(A_TICKS, frame, fps);
  const z = 2.64 + interpolate(frame, [0, T.AB], [0, 0.06], ease);
  return (
    <AbsoluteFill>
      <Ticks ticks={A_TICKS} />
      <HallView cx={HALL_CLOCK.x} cy={HALL_CLOCK.y + 40} z={z} sec={sec} ripple={A_TICKS} />
      <TickBars pre={[293, 84, 84]} bounds={[-20, ...A_TICKS]} x0={610} y={960} w={700} id="a" />
      <Tag text="Not the clock" hue="aqua" at={c.notClock} x={1590} y={300} seed={101} size={64} />
    </AbsoluteFill>
  );
};

/* ─────────────── B · her face: "It's you" ─────────────── */
const ShotB: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const d = useDart([[-200, 0.9], [c.you - 4, 0]]);
  const up = interpolate(frame, [c.you - 4, c.you + 6], [-0.7, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.mint.light}, ${NB.mint.base})`, overflow: "hidden" }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {new Array(17).fill(0).map((_, i) => (
          <rect key={i} x={i * 120 - 20} y={0} width={44} height={1080} fill={alpha(NB.mint.deep, 0.16)} />
        ))}
      </svg>
      <Push s={T.AB} e={T.BC + 20} to={1.05} ox="47%" oy="48%">
        <Person {...GIRL} x={900} y={2700} size={2400} pose="idle" expression={frame < c.you - 4 ? "curious" : "surprised"} pupil={[d.g, up]} eyeSquash={d.squash} eyesOpen shadow={false} seed="girlCU" />
      </Push>
      <Tag text="It's you" hue="rose" at={c.you + 8} x={1470} y={230} seed={102} size={72} />
    </AbsoluteFill>
  );
};
const IrisFromPupil: React.FC<{ a: React.ReactNode; b: React.ReactNode }> = ({ a, b }) => {
  const frame = useCurrentFrame();
  const e = eyeAt(frame);
  const z = interpolate(frame, [T.AB, T.BC + 20], [1, 1.05], ease);
  const x = 0.47 * 1920 + (e.x + 14 - 0.47 * 1920) * z;
  const y = 0.48 * 1080 + (e.y - 10 - 0.48 * 1080) * z;
  return <IrisWipe at={T.BC} color={NB.cream.light} x={x} y={y} a={a} b={b} />;
};

/* ─────────────── C · studio: the stopped clock illusion ─────────────── */
const C_CLOCK = { x: 700, y: 470, r: 250 };
const C_TICKS = [T.BC + 10, 330, 390, 450, 510, 570];
const ShotC: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s0 = T.BC - PRE;
  const sec = 300 + tickAngle(C_TICKS, frame, fps);
  const hang = interpolate(frame, [C_TICKS[0], C_TICKS[0] + 18, C_TICKS[1] - 6, C_TICKS[1] + 10], [0, 1, 1, 0], clamp);
  const wobble = hang * 1.4 * Math.sin(frame / 2.6);
  const m = microLife(frame, 61);
  const push = interpolate(frame, [s0, T.CD], [1, 1.05], ease);
  const punch = spring({ frame: frame - (c.unsettling - 10), fps, config: SPRINGS.slide });
  const uneasy = frame >= c.unsettling - 4;
  const d = useDart([[-100, 0.8], [300, 0.1], [345, 0.8], [c.unsettling + 30, -0.2]]);
  const upY = frame >= 300 && frame < 345 ? -0.2 : -0.8;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 45% 40%, ${NB.lilac.light} 0%, ${NB.lilac.base} 65%, ${mix(NB.lilac.deep, NB.violet.base, 0.3)} 100%)`, overflow: "hidden" }}>
      <Ticks ticks={C_TICKS} />
      <AbsoluteFill style={{ transform: `scale(${push * (1 + 0.14 * punch)})`, transformOrigin: `${interpolate(punch, [0, 1], [50, 72])}% ${interpolate(punch, [0, 1], [50, 50])}%` }}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <ellipse cx={1000} cy={985} rx={820} ry={60} fill={alpha(mix(NB.lilac.deep, NB.plum.base, 0.3), 0.35)} />
        </svg>
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${m.y}px) rotate(${m.rot * 0.5}deg)`, transformOrigin: `${C_CLOCK.x}px ${C_CLOCK.y}px` }}>
          <WallClock cx={C_CLOCK.x} cy={C_CLOCK.y} r={C_CLOCK.r} sec={sec} glow={hang} wobble={wobble} />
        </div>
        <Person {...GIRL} x={1430} y={980} size={560} flip pose="idle" expression={uneasy ? "uneasy" : "curious"} look={[0.5, -0.6]} pupil={[d.g, upY]} eyeSquash={d.squash} seed="girlC" />
        <TickBars bounds={C_TICKS} x0={300} y={890} w={800} id="c" />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 72% 50%, transparent 40%, ${alpha(NB.violet.deep, 0.35)} 100%)`, opacity: punch }} />
      <Tag text="Stopped clock illusion" hue="mango" at={c.stopped} out={c.chrono - 10} x={1300} y={130} seed={103} size={64} />
      <Tag text="Chronostasis" hue="orchid" at={c.chrono} x={1300} y={130} seed={104} size={84} />
    </AbsoluteFill>
  );
};

/* ─────────────── D1 · hallway: her eyes land on the clock (camera saccade) ─────────────── */
const GX = 820;
const GY = HALL_CLOCK.y + 690;
const camD1 = (frame: number, fps: number, g0: number, end: number) => {
  const jump = spring({ frame: frame - g0, fps, config: SPRINGS.snap });
  const prev = spring({ frame: frame - 1 - g0, fps, config: SPRINGS.snap });
  const push = interpolate(frame, [T.CD - PRE, g0], [1, 1.04], ease);
  const zIn = 1.7 + interpolate(frame, [g0 + 14, end], [0, 0.06], ease);
  return { z: push + (zIn - push) * jump, cx: 960 + (1080 - 960) * jump, cy: 540 + (420 - 540) * jump, speed: Math.min(1, Math.abs(jump - prev) * 6) };
};
const ShotD1: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g0 = c.eyes - 6;
  const cam = camD1(frame, fps, g0, T.D12);
  const glance = frame >= g0;
  const d = useDart([[T.CD + 30, -0.9], [T.CD + 70, -0.5]]);
  const ticks = [c.land - 2, ...everySec(c.land + 140, 900)];
  const sec = 120 + tickAngle(ticks, frame, fps);
  const hang = interpolate(frame, [c.land, c.land + 16], [0, 1], clamp);
  const ring = interpolate(frame, [c.land - 4, c.land + 26], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Ticks ticks={ticks} />
      <HallView cx={cam.cx} cy={cam.cy} z={cam.z} sec={sec} glow={hang * 0.8} wobble={hang * 1.2 * Math.sin(frame / 2.6)}>
        <Person {...GIRL} x={GX} y={GY} size={540} pose="idle" expression="curious" look={glance ? [0.6, -0.8] : [-0.3, 0]} pupil={glance ? [0.9, -0.9] : [d.g, 0]} eyeSquash={d.squash} hairSwing={glance ? 5 * Math.exp(-(frame - g0) / 12) : 0} seed="girl" />
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          {ring > 0 && ring < 1 && <circle cx={HALL_CLOCK.x} cy={HALL_CLOCK.y} r={HALL_CLOCK.r * 1.2 + 60 * ring} stroke={NB.magenta.base} strokeWidth={14 * (1 - ring)} fill="none" opacity={1 - ring} />}
        </svg>
      </HallView>
      <AbsoluteFill style={{ background: NB.night, opacity: cam.speed * 0.8 }} />
      <Tag text="Eyes land" hue="rose" at={c.land} x={1450} y={860} seed={105} size={64} />
    </AbsoluteFill>
  );
};
const IrisFromHallClock: React.FC<{ a: React.ReactNode; b: React.ReactNode; c: Cues }> = ({ a, b, c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = camD1(frame, fps, c.eyes - 6, T.D12);
  const [x, y] = hallToScreen(HALL_CLOCK.x, HALL_CLOCK.y, cam.cx, cam.cy, cam.z);
  return <IrisWipe at={T.D12} color={NB.yellow.light} x={x} y={y} a={a} b={b} />;
};

/* ─────────────── D2 / D3 · the film strip of what she saw ─────────────── */
const SY = 500; // strip centre
const CW = 300;
const CH = 200;
const DOOR = [240, 580];
const GAP = [750, 1010];
const CLK = [1180, 1520, 1860];
/** What she saw at that moment: a window into the hallway focused on (fx, fy). */
const MiniHall: React.FC<{ w: number; h: number; s: number; fx: number; fy: number; sec?: number }> = ({ w, h, s, fx, fy, sec = 60 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden", background: NB.mint.base }}>
    <div style={{ position: "absolute", left: w / 2 - fx * s, top: h / 2 - fy * s, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: "0 0" }}>
      <Hallway />
      <WallClock cx={HALL_CLOCK.x} cy={HALL_CLOCK.y} r={HALL_CLOCK.r} sec={sec} />
    </div>
  </div>
);
const Card: React.FC<{ x: number; w?: number; frameTone?: string; lift?: number; children: React.ReactNode; op?: number; sc?: number }> = ({ x, w = CW, frameTone = NB.cream.light, lift = 0, children, op = 1, sc = 1 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: SY - CH / 2 - lift, width: w, height: CH, borderRadius: 18, background: frameTone, opacity: op, transform: `scale(${sc})` }}>
    <div style={{ position: "absolute", left: 12, top: 12, width: w - 24, height: CH - 24, borderRadius: 10, overflow: "hidden" }}>{children}</div>
  </div>
);
const CLOCK_VIEW = { s: 0.55, fx: HALL_CLOCK.x, fy: HALL_CLOCK.y + 20 };
const DOOR_VIEW = { s: 0.4, fx: 300, fy: 520 };
const Strip: React.FC<{ c: Cues; z: number; cx: number; cy: number; shot: "D2" | "D3" }> = ({ c, z, cx, cy, shot }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s0 = T.D12 - PRE;
  const first = spring({ frame: frame - (c.first - 6), fps, config: SPRINGS.pop });
  const gold = interpolate(frame, [c.first - 6, c.first + 6], [0, 1], clamp);
  const st = spring({ frame: frame - (c.stretches - 6), fps, config: { ...SPRINGS.slide, mass: 2.2 } });
  const stPrev = spring({ frame: frame - 1 - (c.stretches - 6), fps, config: { ...SPRINGS.slide, mass: 2.2 } });
  const stSpeed = Math.min(1, Math.abs(st - stPrev) * 25);
  const left = interpolate(st, [0, 1], [CLK[0] - CW / 2, GAP[0] - 12]);
  const right = CLK[0] + CW / 2;
  const gw = right - left;
  const lift = 18 * Math.sin(Math.PI * Math.min(1, first)) * (1 - st);
  const arrow = interpolate(frame, [c.what - 20, c.what + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const blindPill = popIn(frame, fps, T.D12 + 24);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${NB.mint.light} 0%, ${NB.mint.base} 70%, ${mix(NB.mint.deep, NB.teal.base, 0.25)} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${960 - cx * z}px, ${540 - cy * z}px) scale(${z})`, transformOrigin: "0 0" }}>
        {/* film band */}
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          <rect x={-200} y={SY - 140 + 14} width={2400} height={280} fill={alpha(NB.teal.deep, 0.2)} />
          <rect x={-200} y={SY - 140} width={2400} height={280} fill={NB.violet.base} />
          <rect x={-200} y={SY + 140 - 36} width={2400} height={36} fill={shadeOf(NB.violet, 0.2)} />
          {new Array(28).fill(0).map((_, i) => (
            <g key={i}>
              <rect x={-180 + i * 85} y={SY - 128} width={40} height={20} rx={7} fill={NB.lilac.light} />
              <rect x={-180 + i * 85} y={SY + 108} width={40} height={20} rx={7} fill={NB.lilac.base} />
            </g>
          ))}
          {/* the blind gap */}
          <rect x={GAP[0] + 10} y={SY - CH / 2} width={GAP[1] - GAP[0] - 20} height={CH} rx={16} fill={NB.night} />
          <rect x={GAP[0] + 22} y={SY - CH / 2 + 12} width={GAP[1] - GAP[0] - 44} height={CH - 24} rx={10} fill="none" stroke={alpha(NB.lilac.base, 0.45)} strokeWidth={4} strokeDasharray="12 10" />
          {/* the eye jump over the gap */}
          <path d={`M${DOOR[1] + 40},${SY - 150} Q${(GAP[0] + GAP[1]) / 2},${SY - 330} ${CLK[0] - 40},${SY - 150}`} stroke={alpha(NB.magenta.base, 0.85)} strokeWidth={10} strokeDasharray="4 20" strokeLinecap="round" fill="none" />
          <path d={`M${CLK[0] - 70},${SY - 176} L${CLK[0] - 40},${SY - 150} L${CLK[0] - 78},${SY - 140}`} stroke={NB.magenta.base} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <g transform={`translate(${(GAP[0] + GAP[1]) / 2} ${SY - 262})`}>
            <path d="M-40,0 Q0,-32 40,0 Q0,32 -40,0Z" fill={NB.cream.light} />
            <circle r={16} fill={NB.cyan.base} />
            <circle r={8} fill={NB.plum.deep} />
          </g>
          {/* time arrow */}
          <path d={`M120,${SY + 300} L1780,${SY + 300}`} stroke={alpha(NB.cream.light, 0.9)} strokeWidth={10} strokeLinecap="round" />
          <path d={`M1750,${SY + 278} L1784,${SY + 300} L1750,${SY + 322}`} stroke={alpha(NB.cream.light, 0.9)} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <text x={140} y={SY + 280} fontFamily={FONT.display} fontWeight={700} fontSize={40} fill={NB.teal.base}>
            time
          </text>
        </svg>
        {/* the cards */}
        {DOOR.map((x, i) => {
          const p = popIn(frame, fps, cascade(i, s0 + 4, 4));
          return (
            <Card key={i} x={x} op={p.opacity} sc={p.scale}>
              <MiniHall w={CW - 24} h={CH - 24} s={DOOR_VIEW.s} fx={DOOR_VIEW.fx + i * 30} fy={DOOR_VIEW.fy} />
            </Card>
          );
        })}
        {CLK.slice(1).map((x, i) => {
          const p = popIn(frame, fps, cascade(i + 3, s0 + 4, 4));
          return (
            <Card key={i} x={x} op={p.opacity} sc={p.scale}>
              <MiniHall w={CW - 24} h={CH - 24} {...CLOCK_VIEW} sec={66 + i * 6} />
            </Card>
          );
        })}
        {/* the first sharp image: glows gold, then stretches backwards over the gap */}
        <LightBlob x={left + gw / 2} y={SY} r={gw * 0.75 + 60} color={NB.yellow.light} opacity={0.65 * gold} />
        {(() => {
          const p = popIn(frame, fps, cascade(2, s0 + 4, 4));
          return (
            <div style={{ position: "absolute", left, top: SY - CH / 2 - lift, width: gw, height: CH, borderRadius: 18, background: mix(NB.cream.light, NB.yellow.base, gold), opacity: p.opacity, transform: `scale(${p.scale * (1 + 0.05 * Math.sin(Math.PI * Math.min(1, first)) * (1 - st))}, ${p.scale * (1 - 0.06 * stSpeed)})`, transformOrigin: "100% 50%" }}>
              <div style={{ position: "absolute", left: 12, top: 12, width: gw - 24, height: CH - 24, borderRadius: 10, overflow: "hidden" }}>
                <div style={{ position: "absolute", right: 0, top: 0, width: CW - 24, height: CH - 24, transform: `scaleX(${(gw - 24) / (CW - 24)})`, transformOrigin: "100% 50%" }}>
                  <MiniHall w={CW - 24} h={CH - 24} {...CLOCK_VIEW} sec={60} />
                </div>
                <div style={{ position: "absolute", inset: 0, background: alpha(NB.yellow.light, 0.22 * gold) }} />
              </div>
            </div>
          );
        })()}
        {/* backward chevrons while it stretches */}
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible", opacity: Math.min(1, stSpeed * 2.5) }}>
          {[0, 1, 2].map((i) => {
            const x = left + 60 + i * 70;
            return <path key={i} d={`M${x + 20},${SY - 30} L${x - 10},${SY} L${x + 20},${SY + 30}`} stroke={NB.yellow.deep} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
          })}
        </svg>
        {/* "what came next": an arrow from after the gap back into it */}
        {shot === "D3" && arrow > 0 && (
          <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
            <path d={`M${CLK[1]},${SY + CH / 2 + 30} Q${(CLK[1] + (GAP[0] + GAP[1]) / 2) / 2},${SY + 280} ${(GAP[0] + GAP[1]) / 2},${SY + CH / 2 + 30}`} stroke={NB.orange.base} strokeWidth={14} strokeLinecap="round" fill="none" strokeDasharray={900} strokeDashoffset={900 * (1 - arrow)} />
            {arrow > 0.95 && <path d={`M${(GAP[0] + GAP[1]) / 2 - 26},${SY + CH / 2 + 62} L${(GAP[0] + GAP[1]) / 2},${SY + CH / 2 + 30} L${(GAP[0] + GAP[1]) / 2 + 34},${SY + CH / 2 + 56}`} stroke={NB.orange.base} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
          </svg>
        )}
        {/* "Blind" pill under the gap */}
        <div style={{ position: "absolute", left: (GAP[0] + GAP[1]) / 2, top: SY + 190, transform: `translate(-50%, -50%) scale(${blindPill.scale})`, opacity: blindPill.opacity * interpolate(st, [0.85, 1], [1, 0.55], clamp) }}>
          <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 40, color: NB.cream.light, background: NB.night, borderRadius: 40, padding: "6px 26px" }}>Blind</div>
        </div>
      </AbsoluteFill>
      {shot === "D2" && <Tag text="First sharp image" hue="mango" at={c.first} out={c.stretches - 8} x={960} y={100} seed={106} size={64} />}
      {shot === "D2" && <Tag text="Stretched backwards" hue="mango" at={c.stretches} x={960} y={100} seed={107} size={64} />}
      {shot === "D3" && <Tag text="Blind moment covered" hue="orchid" at={c.cover} out={c.what - 12} x={960} y={990} seed={108} size={64} />}
      {shot === "D3" && <Tag text="What came next" hue="coral" at={c.what} x={960} y={990} seed={109} size={64} />}
    </AbsoluteFill>
  );
};
const ShotD2: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [T.D12 - PRE, T.D23], [1, 1.06], ease);
  return <Strip c={c} z={z} cx={1000} cy={520} shot="D2" />;
};
const ShotD3: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [T.D23, T.DE], [1.42, 1.5], ease);
  return <Strip c={c} z={z} cx={1060} cy={560} shot="D3" />;
};

/* ─────────────── E · hallway: the seamless strip in her thoughts ─────────────── */
const ThoughtStrip: React.FC<{ c: Cues; at: number }> = ({ c, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = popIn(frame, fps, at);
  const heal = interpolate(frame, [c.tells - 6, c.tells + 24], [0, 1], clamp);
  const scroll = (frame - at) * 0.9;
  const BX = 640;
  const BY = 265;
  const cw = 116;
  const ch = 80;
  // the strip: door, door, gold (stretched), clock, clock, clock …
  const items = new Array(9).fill(0).map((_, i) => i);
  return (
    <AbsoluteFill style={{ transform: `scale(${p.scale})`, transformOrigin: `${BX + 120}px ${BY + 200}px`, opacity: p.opacity }}>
      <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
        {/* bubble dots from her head */}
        {[[770, 430, 14], [735, 392, 20]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={NB.cream.light} />
        ))}
        {/* cloud */}
        <g fill={NB.cream.light}>
          {[[-210, 10, 70], [-120, -50, 80], [0, -66, 90], [120, -48, 82], [215, 6, 70], [130, 58, 74], [0, 70, 80], [-130, 58, 74]].map(([x, y, r], i) => (
            <circle key={i} cx={BX + x} cy={BY + y} r={r} />
          ))}
        </g>
      </svg>
      <div style={{ position: "absolute", left: BX - 240, top: BY - 56, width: 480, height: 112, borderRadius: 26, overflow: "hidden", background: NB.violet.base }}>
        {items.map((i) => {
          const x = 14 + i * (cw + 10) - (scroll % (cw + 10));
          const kind = (i + Math.floor(scroll / (cw + 10))) % 9;
          const isGap = kind === 2;
          const isDoor = kind < 2;
          const tone = isGap ? mix(NB.yellow.base, NB.cream.light, heal) : NB.cream.light;
          return (
            <div key={i} style={{ position: "absolute", left: x, top: 16, width: cw, height: ch, borderRadius: 10, background: tone }}>
              <div style={{ position: "absolute", left: 6, top: 6, width: cw - 12, height: ch - 12, borderRadius: 6, overflow: "hidden" }}>
                <MiniHall w={cw - 12} h={ch - 12} s={isDoor ? 0.16 : 0.24} fx={isDoor ? 300 : HALL_CLOCK.x} fy={isDoor ? 520 : HALL_CLOCK.y + 20} sec={60 + kind * 6} />
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
const ShotE: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [T.DE - PRE, T.EF], [1.3, 1.38], ease);
  const ticks = everySec(T.DE - 50, T.EF + 60);
  const sec = 180 + tickAngle(ticks, frame, fps);
  const nod = Math.max(0, Math.sin(((frame - (c.tells + 20)) / 22) * Math.PI)) * (frame > c.tells + 20 && frame < c.tells + 64 ? 1 : 0);
  const d = useDart([[-100, 0.9], [c.allAlong - 40, 0.2], [c.allAlong + 10, 0.9]]);
  return (
    <AbsoluteFill>
      <Ticks ticks={ticks} />
      <HallView cx={1000} cy={470} z={z} sec={sec} ripple={ticks}>
        <Person {...GIRL} x={GX} y={GY} size={540} pose="idle" expression={frame > c.tells ? "happy" : "curious"} look={[0.6, -0.8 + 0.4 * nod]} pupil={[d.g, -0.9 + 0.5 * nod]} eyeSquash={d.squash} seed="girl" />
        <ThoughtStrip c={c} at={T.DE + 28} />
      </HallView>
      <Tag text="Seen all along" hue="aqua" at={c.allAlong - 4} x={1450} y={880} seed={110} size={64} />
    </AbsoluteFill>
  );
};

/* ─────────────── F · VIEWER: "So my brain just… makes up time?" ─────────────── */
const camF = (frame: number) => ({ cx: 1010, cy: 520, z: interpolate(frame, [T.EF, T.FG + 20], [1.55, 1.62], ease) });
const ShotF: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scene = useScene();
  const cam = camF(frame);
  const punch = interpolate(frame, [T.EF, T.EF + 14], [1.06, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const ticks = everySec(T.EF + 20, T.FG + 60);
  const sec = 240 + tickAngle(ticks, frame, fps);
  const shrug = frame >= c.makes - 6 && frame < c.yes + 10;
  const d = useDart([[c.yes + 6, 0.8], [c.yes + 50, 0]]);
  const turn = interpolate(frame, [T.EF + 4, T.EF + 20], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const lookUp = frame >= c.yes + 6 && frame < c.yes + 50;
  return (
    <AbsoluteFill style={{ transform: `scale(${punch})`, overflow: "hidden" }}>
      <Ticks ticks={ticks} />
      <HallView cx={cam.cx} cy={cam.cy} z={cam.z} sec={sec} ripple={ticks}>
        <Person {...GIRL} x={GX} y={GY} size={540} pose={shrug ? "shrug" : "idle"} expression={frame >= c.yes - 4 ? "uneasy" : frame < c.just ? "surprised" : "curious"} talking={isSpeaking(scene, frame)} look={[0.6 * (1 - turn) + (lookUp ? 0.5 : 0), -0.8 * (1 - turn) + (lookUp ? -0.6 : 0)]} pupil={[0.9 * (1 - turn) + d.g, -0.9 * (1 - turn) + (lookUp ? -0.8 : 0)]} eyeSquash={d.squash} seed="girl" />
      </HallView>
      <Tag text="Made-up time?" hue="mango" at={c.makes + 6} x={500} y={110} seed={111} size={68} />
    </AbsoluteFill>
  );
};
const IrisFromClockF: React.FC<{ a: React.ReactNode; b: React.ReactNode }> = ({ a, b }) => {
  const frame = useCurrentFrame();
  const cam = camF(frame);
  const [x, y] = hallToScreen(HALL_CLOCK.x, HALL_CLOCK.y, cam.cx, cam.cy, cam.z);
  return <IrisWipe at={T.FG} color={NB.yellow.light} x={x} y={y} a={a} b={b} />;
};

/* ─────────────── G · experiments: people look at a clock after an eye jump ─────────────── */
const LAB_FLOOR = 880;
type Subject = { x: number; skin: Tone; hair: "puffs" | "bob" | "short" | "bun"; hairTone: Tone; top: "sweater" | "tee" | "hoodie"; topTone: Tone; bottomTone: Tone; glasses?: string; seed: string };
const SUBJECTS: Subject[] = [
  { x: 230, skin: NB.skinDeep, hair: "puffs", hairTone: NB.plum, top: "sweater", topTone: NB.blue, bottomTone: NB.violet, seed: "subA" },
  { x: 820, skin: NB.skinLight, hair: "bun", hairTone: NB.orange, top: "tee", topTone: NB.magenta, bottomTone: NB.blue, glasses: NB.violet.deep, seed: "subB" },
  { x: 1410, skin: NB.skinMedium, hair: "short", hairTone: NB.plum, top: "hoodie", topTone: NB.leaf, bottomTone: NB.violet, seed: "subC" },
];
const MON_DX = 270;
const MON_Y = 560;
const MON_R = 52;
const Desk: React.FC<{ x: number; sec: number; glow: number; wobble: number }> = ({ x, sec, glow, wobble }) => {
  const mx = x + MON_DX;
  return (
    <>
      <LightBlob x={mx} y={MON_Y} r={150} color={NB.cyan.light} opacity={0.35} />
      <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
        {/* desk */}
        <rect x={x + 120} y={700} width={300} height={30} rx={12} fill={NB.orange.base} />
        <rect x={x + 120} y={700} width={300} height={9} rx={5} fill={NB.orange.light} />
        <rect x={x + 140} y={730} width={20} height={LAB_FLOOR - 730} rx={8} fill={shadeOf(NB.orange, 0.2)} />
        <rect x={x + 380} y={730} width={20} height={LAB_FLOOR - 730} rx={8} fill={shadeOf(NB.orange, 0.3)} />
        {/* monitor */}
        <rect x={mx - 12} y={MON_Y + 80} width={24} height={60} fill={NB.violet.deep} />
        <rect x={mx - 50} y={692} width={100} height={12} rx={6} fill={NB.violet.deep} />
        <rect x={mx - 105} y={MON_Y - 85} width={210} height={170} rx={20} fill={NB.violet.deep} />
        <rect x={mx - 92} y={MON_Y - 72} width={184} height={144} rx={12} fill={NB.mint.light} />
        <path d={`M${mx - 80},${MON_Y - 30} L${mx - 50},${MON_Y - 62}`} stroke={alpha(NB.cream.light, 0.8)} strokeWidth={8} strokeLinecap="round" />
        {/* stool */}
        <rect x={x - 70} y={LAB_FLOOR - 205} width={140} height={22} rx={11} fill={NB.violet.base} />
        <rect x={x - 10} y={LAB_FLOOR - 183} width={20} height={183} fill={shadeOf(NB.violet, 0.25)} />
        <rect x={x - 50} y={LAB_FLOOR - 12} width={100} height={12} rx={6} fill={NB.violet.deep} />
      </svg>
      <WallClock cx={mx} cy={MON_Y} r={MON_R} sec={sec} glow={glow} wobble={wobble} />
    </>
  );
};
const LAB_PUSH = (frame: number) => interpolate(frame, [T.FG - PRE, T.GH], [1, 1.06], ease);
const ShotG: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = LAB_PUSH(frame);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.mint.light} 0%, ${NB.mint.base} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 55%" }}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <rect x={0} y={LAB_FLOOR} width={1920} height={200} fill={NB.cream.base} />
          <rect x={0} y={LAB_FLOOR} width={1920} height={14} fill={NB.cream.light} />
          {SUBJECTS.map((s) => (
            <ellipse key={s.seed} cx={s.x + 120} cy={LAB_FLOOR + 10} rx={300} ry={22} fill={alpha(NB.teal.base, 0.14)} />
          ))}
        </svg>
        {SUBJECTS.map((s, i) => {
          const jumpAt = c.reliably - 6 + i * 5;
          const looked = frame >= jumpAt;
          const ticks = [jumpAt + 4, jumpAt + 110, jumpAt + 170, jumpAt + 230];
          const sec = 90 + i * 60 + tickAngle(ticks, frame, fps);
          const hang = interpolate(frame, [jumpAt + 4, jumpAt + 18, jumpAt + 100, jumpAt + 114], [0, 1, 1, 0], clamp);
          const d = useDartLike(frame, fps, jumpAt);
          return (
            <React.Fragment key={s.seed}>
              <Desk x={s.x} sec={sec} glow={hang * 0.8} wobble={hang * Math.sin(frame / 2.6)} />
              <Person x={s.x} y={LAB_FLOOR} size={470} seated pose="idle" skin={s.skin} hair={s.hair} hairTone={s.hairTone} top={s.top} topTone={s.topTone} bottom="jeans" bottomTone={s.bottomTone} shoeTone={NB.plum} glasses={s.glasses} expression={looked ? "curious" : "neutral"} look={looked ? [0.5, 0] : [-0.2, 0.3]} pupil={[d, looked ? -0.1 : 0.4]} seed={s.seed} />
            </React.Fragment>
          );
        })}
      </AbsoluteFill>
      <Tag text="Experiments" hue="aqua" at={T.FG + 28} x={960} y={120} seed={112} size={72} />
    </AbsoluteFill>
  );
};
/** Pupil x for a test subject: looks down-left, then snaps to the monitor at `at`. */
const useDartLike = (frame: number, fps: number, at: number) => -0.6 + 1.5 * spring({ frame: frame - at, fps, config: SPRINGS.snap });
const IrisFromMonitor: React.FC<{ a: React.ReactNode; b: React.ReactNode }> = ({ a, b }) => {
  const frame = useCurrentFrame();
  const z = LAB_PUSH(frame);
  const mx = SUBJECTS[1].x + MON_DX;
  return <IrisWipe at={T.GH} color={NB.yellow.light} x={960 + (mx - 960) * z} y={0.55 * 1080 + (MON_Y - 0.55 * 1080) * z} a={a} b={b} />;
};

/* ─────────────── H · a real second vs the felt first second ─────────────── */
const BAR0 = 620;
const SEC_W = 700;
const Bar: React.FC<{ y: number; len: number; tone: Tone }> = ({ y, len, tone }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
    <rect x={BAR0} y={y - 45 + 12} width={Math.max(0, len)} height={90} rx={45} fill={alpha(NB.night, 0.25)} />
    <rect x={BAR0} y={y - 45} width={Math.max(0, len)} height={90} rx={45} fill={tone.base} />
    <rect x={BAR0} y={y + 14} width={Math.max(0, len)} height={31} rx={16} fill={shadeOf(tone, 0.15)} />
    {len > 60 && <rect x={BAR0 + 24} y={y - 32} width={len - 48} height={14} rx={7} fill={alpha(tone.light, 0.9)} />}
  </svg>
);
const ShotH: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s0 = T.GH - PRE;
  const z = interpolate(frame, [s0, T.HI], [1, 1.06], ease);
  // the real second grows for exactly one second; the felt one keeps going to 1.3×
  const rStart = T.GH + 22;
  const real = interpolate(frame, [rStart, rStart + 60], [0, SEC_W], clamp);
  const fStart = c.longer - 26;
  const felt = interpolate(frame, [fStart, fStart + 78], [0, SEC_W * 1.3], { ...clamp, easing: Easing.out(Easing.quad) });
  const line = popIn(frame, fps, rStart + 60);
  const rowA = popIn(frame, fps, T.GH + 14);
  const rowB = popIn(frame, fps, T.GH + 20);
  const m = microLife(frame, 71);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${NB.violet.light} 0%, ${NB.violet.base} 70%, ${NB.violet.deep} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z}) translateY(${m.y * 0.5}px)`, transformOrigin: "50% 50%" }}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <rect x={BAR0} y={340} width={SEC_W * 1.3 + 40} height={90} rx={45} fill={alpha(NB.violet.deep, 0.45)} opacity={rowA.opacity} />
          <rect x={BAR0} y={605} width={SEC_W * 1.3 + 40} height={90} rx={45} fill={alpha(NB.violet.deep, 0.45)} opacity={rowB.opacity} />
        </svg>
        <Bar y={385} len={real} tone={NB.cyan} />
        <Bar y={650} len={felt} tone={NB.yellow} />
        {/* where one real second ends */}
        <svg width={1920} height={1080} style={{ position: "absolute", opacity: line.opacity }}>
          <path d={`M${BAR0 + SEC_W},${290} L${BAR0 + SEC_W},${760}`} stroke={NB.cream.light} strokeWidth={8} strokeDasharray="14 16" strokeLinecap="round" />
          <text x={BAR0 + SEC_W} y={270} textAnchor="middle" fontFamily={FONT.display} fontWeight={700} fontSize={44} fill={NB.cream.light}>
            1 s
          </text>
        </svg>
        <div style={{ position: "absolute", left: 360, top: 385, transform: "translate(-50%, -50%)" }}>
          <Label text="Real second" hue="aqua" in={T.GH + 14} size={52} />
        </div>
        <div style={{ position: "absolute", left: 360, top: 650, transform: "translate(-50%, -50%)" }}>
          <Label text="Felt" hue="mango" in={T.GH + 20} size={52} />
        </div>
      </AbsoluteFill>
      <Tag text="First second" hue="sky" at={T.GH + 26} out={c.longer - 8} x={960} y={130} seed={113} size={64} />
      <Tag text="Felt longer" hue="mango" at={c.longer} x={960} y={130} seed={114} size={72} />
    </AbsoluteFill>
  );
};

/* ─────────────── I · bigger eye jump = more stretch ─────────────── */
const EyeIcon: React.FC<{ x: number; y: number; gaze: number }> = ({ x, y, gaze }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={4} cy={10} rx={78} ry={50} fill={alpha(NB.plum.deep, 0.18)} />
    <path d="M-80,0 Q0,-64 80,0 Q0,64 -80,0Z" fill={NB.cream.light} />
    <path d="M-80,0 Q0,64 80,0 Q0,40 -80,0Z" fill={NB.cream.deep} />
    <g transform={`translate(${gaze * 26} 0)`}>
      <circle r={30} fill={NB.cyan.base} />
      <circle r={16} fill={NB.plum.deep} />
      <circle cx={-8} cy={-10} r={6} fill={NB.cream.light} />
    </g>
  </g>
);
const JumpRow: React.FC<{ y: number; w: number; drawAt: number; stretchAt: number; intro: number; dur: number }> = ({ y, w, drawAt, stretchAt, intro, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = popIn(frame, fps, intro);
  const draw = interpolate(frame, [drawAt, drawAt + dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const gaze = spring({ frame: frame - (drawAt + dur - 4), fps, config: SPRINGS.snap });
  const st = spring({ frame: frame - stretchAt, fps, config: SPRINGS.slide });
  const ex = 300;
  const x0 = ex + 110;
  const x1 = x0 + w;
  const h = 70 + w * 0.22;
  const len = 1000;
  return (
    <g opacity={p.opacity} transform={`translate(${ex} ${y}) scale(${p.scale}) translate(${-ex} ${-y})`}>
      <EyeIcon x={ex} y={y} gaze={-0.3 + 1.2 * gaze} />
      {/* the jump arc */}
      <path d={`M${x0},${y - 30} Q${(x0 + x1) / 2},${y - 30 - h * 2} ${x1},${y - 30}`} stroke={NB.magenta.base} strokeWidth={12} strokeLinecap="round" fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} pathLength={len} />
      {/* the landing target: the clock */}
      <WallClockMini x={x1 + 70} y={y - 20} on={draw > 0.95} />
      {/* the stretch: gold bar from the landing back over the jump */}
      <rect x={x1 - w * st} y={y + 46} width={w * st} height={44} rx={22} fill={NB.yellow.base} />
      <rect x={x1 - w * st + 10} y={y + 52} width={Math.max(0, w * st - 20)} height={10} rx={5} fill={alpha(NB.yellow.light, 0.9)} />
      <rect x={x0} y={y + 46} width={w} height={44} rx={22} fill="none" stroke={alpha(NB.lilac.deep, 0.6)} strokeWidth={4} strokeDasharray="10 10" />
    </g>
  );
};
const WallClockMini: React.FC<{ x: number; y: number; on: boolean }> = ({ x, y, on }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={58} fill={on ? NB.yellow.base : NB.violet.base} />
    <circle r={46} fill={NB.cream.light} />
    <rect x={-4} y={-36} width={8} height={38} rx={4} fill={NB.plum.base} />
    <rect x={-2.5} y={-40} width={5} height={44} rx={2.5} fill={NB.orange.base} transform="rotate(100)" />
    <circle r={7} fill={NB.orange.deep} />
  </g>
);
const ShotI: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const s0 = T.HI - PRE;
  const z = interpolate(frame, [s0, T.IJ], [1, 1.06], ease);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 45% 45%, ${NB.lilac.light} 0%, ${NB.lilac.base} 70%, ${mix(NB.lilac.deep, NB.violet.base, 0.3)} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "40% 55%" }}>
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          <JumpRow y={400} w={200} intro={s0 + 4} drawAt={T.HI + 26} dur={14} stretchAt={c.moreTime - 6} />
          <JumpRow y={800} w={720} intro={s0 + 8} drawAt={c.eyeJump - 10} dur={24} stretchAt={c.moreTime + 2} />
        </svg>
      </AbsoluteFill>
      <Tag text="Small jump" hue="sky" at={T.HI + 30} x={1500} y={300} seed={115} size={56} />
      <Tag text="Big jump" hue="rose" at={c.eyeJump} x={1640} y={590} seed={116} size={56} />
      <Tag text="More stretch" hue="mango" at={c.stretched - 6} x={960} y={90} seed={117} size={72} />
    </AbsoluteFill>
  );
};

/* ─────────────── J · the smooth present is a patch job ─────────────── */
const PATCHES = [
  { x: HALL_CLOCK.x, y: HALL_CLOCK.y, w: 330, h: 320, r: -4 },
  { x: 250, y: 520, w: 300, h: 430, r: 3 },
  { x: 865, y: 295, w: 300, h: 240, r: 5 },
  { x: 830, y: 700, w: 300, h: 360, r: -3 },
  { x: 1660, y: 720, w: 300, h: 330, r: 4 },
  { x: 1180, y: 990, w: 420, h: 130, r: -2 },
];
const Patch: React.FC<{ x: number; y: number; w: number; h: number; r: number; p: { scale: number; opacity: number } }> = ({ x, y, w, h, r, p }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${p.scale})`} opacity={p.opacity}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill={alpha(NB.yellow.light, 0.3)} />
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
const ShotJ: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s0 = T.IJ - PRE;
  const z = interpolate(frame, [s0, END], [1, 1.08], ease);
  const ticks = everySec(s0 + 10, END + 60);
  const sec = 30 + tickAngle(ticks, frame, fps);
  const d = useDart([[-100, 0.9], [T.IJ + 70, -0.6], [T.IJ + 120, 0.9]]);
  const away = frame >= T.IJ + 70 && frame < T.IJ + 120;
  return (
    <AbsoluteFill>
      <Ticks ticks={ticks} />
      <HallView cx={960} cy={540} z={z} sec={sec} ripple={ticks}>
        <Person {...GIRL} x={GX} y={GY} size={540} pose="idle" expression="happy" look={away ? [-0.2, 0] : [0.6, -0.8]} pupil={[d.g, away ? 0 : -0.9]} eyeSquash={d.squash} seed="girl" />
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          {PATCHES.map((pt, i) => (
            <Patch key={i} {...pt} p={popIn(frame, fps, cascade(i, c.partly - 6, 5))} />
          ))}
        </svg>
      </HallView>
      <Tag text="Smooth present" hue="aqua" at={c.smooth} out={c.partly - 10} x={960} y={110} seed={118} size={68} />
      <Tag text="Patch job" hue="mango" at={c.patch} x={960} y={110} seed={119} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── the scene: shots chained by transitions ─────────────── */
const S06: SceneComponent = () => {
  const c: Cues = {
    notClock: useCue("not the clock"),
    you: useCue("It's you"),
    stopped: useCue("stopped clock"),
    chrono: useCue("chronostasis"),
    unsettling: useCue("unsettling"),
    eyes: useCue("eyes land"),
    land: useCue("land"),
    first: useCue("first sharp"),
    stretches: useCue("stretches"),
    cover: useCue("cover"),
    what: useCue("what came"),
    tells: useCue("tells you"),
    allAlong: useCue("all along"),
    just: useCue("just"),
    makes: useCue("makes up"),
    yes: useCue("yes"),
    reliably: useCue("reliably"),
    longer: useCue("longer"),
    eyeJump: useCue("eye jump"),
    moreTime: useCue("more time"),
    stretched: useCue("stretched"),
    smooth: useCue("smooth"),
    partly: useCue("partly"),
    patch: useCue("patch job"),
  };
  return (
    <AbsoluteFill style={{ background: NB.mint.base }}>
      <Cut
        at={T.AB}
        a={<ShotA c={c} />}
        b={
          <IrisFromPupil
            a={<ShotB c={c} />}
            b={
              <WhipSlide
                at={T.CD}
                a={<ShotC c={c} />}
                b={
                  <IrisFromHallClock
                    c={c}
                    a={<ShotD1 c={c} />}
                    b={
                      <Cut
                        at={T.D23}
                        a={<ShotD2 c={c} />}
                        b={
                          <WhipSlide
                            at={T.DE}
                            a={<ShotD3 c={c} />}
                            b={
                              <Cut
                                at={T.EF}
                                a={<ShotE c={c} />}
                                b={
                                  <IrisFromClockF
                                    a={<ShotF c={c} />}
                                    b={
                                      <IrisFromMonitor
                                        a={<ShotG c={c} />}
                                        b={<WhipSlide at={T.HI} a={<ShotH c={c} />} b={<IrisWipe at={T.IJ} color={NB.cream.light} x={1226} y={790} a={<ShotI c={c} />} b={<ShotJ c={c} />} />} />}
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
S06.enter = "cut";
export default S06;
