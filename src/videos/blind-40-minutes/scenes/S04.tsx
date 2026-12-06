/**
 * S04 — The brain cuts the feed (2:11–2:58). Plan: ../plans/S04.md. House style v3 + STYLE-HANDOFF.
 * Shots: A street, "beautifully sneaky" (continues S03-G2) → (iris) B inside her head: the clamp cuts the feed →
 * (dive) C eye + signal slider: the signal drops just before each jump → (iris) D snapshot strip, the 0.05 s gap,
 * "watching nothing" → (cut) E face close-up, "saccadic masking" → (whip) F1 TV control room, the director cuts away
 * from the moving camera → (cut) F2 the screens: shaky part never on air → (iris) G1 bedroom mirror fails →
 * (cut) G2 mirror close-up, blind during each move → (iris) G3 head: the motion never reaches the brain →
 * (whip) H eye with lids: blinks, same trick → (iris) I bedroom stays bright, 15 a minute → (cut) J she lifts her phone.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, FONT, mix, NB, SPRINGS, shadeOf } from "../../../kit/theme";
import { cascade, microLife, popIn, velocity } from "../../../kit/motion";
import { DiveZoom, IrisWipe, WhipSlide } from "../../../kit/transitions";
import { LightBlob } from "../../../kit/atmosphere";
import { BigNumber } from "../../../kit/shapes/ui";
import { useCue } from "../../../kit/sync";
import { SceneComponent } from "../../../kit/video";
import { Bedroom, BigWord, Brain, Cut, dartPath, EyeBall, eyeAt, FLOOR, GIRL, GROUND, Mirror, Person, Push, StreetSet, Tag, useDart } from "../parts";

/* transition frames (scene frames) */
const T = { AB: 182, BC: 350, CD: 650, DE: 960, EF: 1130, F12: 1350, FG: 1515, G12: 1645, G23: 1826, GH: 2120, HI: 2340, IJ: 2580 } as const;
const PRE = 30;
const END = 2789;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };

type Cues = Record<string, number>;
type P = [number, number];

/** 1-D chain of springs toward each [frame, value]. */
const swingPath = (steps: [number, number][], f: number, fps: number, start: number, preset: keyof typeof SPRINGS = "snap") => {
  let v = start;
  let prev = start;
  for (const [at, to] of steps) {
    v += (to - prev) * spring({ frame: f - at, fps, config: SPRINGS[preset] });
    prev = to;
  }
  return v;
};

/** Signal level 1 → 0 → 1: each dip = [down frame, up frame]. Down on snap, back up on slide. */
const levelAt = (dips: [number, number][], f: number, fps: number) => {
  let lv = 1;
  for (const [d, u] of dips) {
    const down = spring({ frame: f - d, fps, config: SPRINGS.snap });
    const up = spring({ frame: f - u, fps, config: SPRINGS.slide });
    lv -= down * (1 - up);
  }
  return Math.max(0, Math.min(1, lv));
};

/** A 1920×1080 world shown inside a round window (focus point fx, fy at the centre, scale s). */
const MiniView: React.FC<{ x: number; y: number; r: number; s: number; fx: number; fy: number; bg?: string; children: React.ReactNode }> = ({ x, y, r, s, fx, fy, bg = NB.mint.base, children }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", overflow: "hidden", background: bg }}>
    <div style={{ position: "absolute", left: r - fx * s, top: r - fy * s, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: "0 0" }}>{children}</div>
  </div>
);

/* ─────────────── A · her street: "beautifully sneaky" (continues S03-G2) ─────────────── */
const ShotA: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const d = useDart([[c.answer + 8, 0.8], [c.answer + 34, -0.7], [c.sneaky - 6, 0.3]]);
  const qOut = spring({ frame: frame - (c.answer - 2), fps, config: SPRINGS.snap });
  const m = microLife(frame, 12);
  const sly = frame >= c.sneaky - 4;
  const z = interpolate(frame, [0, T.AB + 20], [1.08, 1.2], ease);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "45% 55%" }}>
        <StreetSet />
        <Person {...GIRL} backpack={NB.magenta} x={840} y={GROUND + 132} size={500} pose={frame < c.answer + 6 ? "shrug" : "idle"} expression={sly ? "happy" : frame < c.answer + 6 ? "surprised" : "curious"} look={[d.g * 0.4, 0]} pupil={[d.g, 0]} eyeSquash={d.squash} seed="girl" />
        {qOut < 0.99 && (
          <div style={{ position: "absolute", left: 1060, top: 360 + m.y, transform: `translate(-50%, -50%) rotate(${m.rot * 3 + 8}deg) scale(${1 - qOut})` }}>
            <BigWord text="?" at={-100} size={300} color={NB.magenta.base} shadow={NB.plum.base} />
          </div>
        )}
      </AbsoluteFill>
      <Tag text="Beautifully sneaky" hue="mango" at={c.sneaky} x={1420} y={200} seed={51} size={64} />
    </AbsoluteFill>
  );
};

/* ─────────────── B / G3 · inside her head: eye → nerve (with a clamp) → brain ─────────────── */
const HP0: P = [560, 600];
const HP1: P = [860, 330];
const HP2: P = [1100, 560];
const bez = (t: number): P => [
  (1 - t) * (1 - t) * HP0[0] + 2 * (1 - t) * t * HP1[0] + t * t * HP2[0],
  (1 - t) * (1 - t) * HP0[1] + 2 * (1 - t) * t * HP1[1] + t * t * HP2[1],
];
const TG = 0.6; // where the clamp sits on the nerve
const HE = { x: 430, y: 600, r: 150 };
const HO: P = [1190, 486]; // push origin
const NERVE = `M${HP0[0]},${HP0[1]} Q${HP1[0]},${HP1[1]} ${HP2[0]},${HP2[1]}`;
const DOT_TRAVEL = 72;
const DOT_GAP = 12;

const Clamp: React.FC<{ g: number }> = ({ g }) => {
  const [gx, gy] = bez(TG);
  const [ax, ay] = bez(TG - 0.01);
  const [bx, by] = bez(TG + 0.01);
  const ang = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
  const open = (1 - g) * 62;
  const y = NB.yellow;
  const block = (top: boolean) => {
    const y0 = top ? -96 - open : open;
    return (
      <g>
        <rect x={-46} y={y0} width={92} height={96} rx={24} fill={y.base} />
        <rect x={-46} y={y0} width={30} height={96} rx={15} fill={shadeOf(y, 0.2)} />
        <rect x={6} y={y0 + 12} width={24} height={12} rx={6} fill={alpha(y.light, 0.9)} />
      </g>
    );
  };
  return (
    <g transform={`translate(${gx} ${gy}) rotate(${ang})`}>
      <rect x={-64} y={-180} width={18} height={360} rx={9} fill={NB.plum.base} />
      <rect x={46} y={-180} width={18} height={360} rx={9} fill={NB.plum.base} />
      {block(true)}
      {block(false)}
    </g>
  );
};

const HeadDiagram: React.FC<{ s0: number; e: number; intro?: boolean; targets: [number, number][]; gate: (f: number) => number; pulses?: number[] }> = ({ s0, e, intro, targets, gate, pulses = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const eye = intro ? popIn(frame, fps, s0 + 2) : { scale: 1, opacity: 1 };
  const nerveDraw = intro ? interpolate(frame, [s0 + 8, s0 + 30], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : 1;
  const brain = intro ? popIn(frame, fps, s0 + 14) : { scale: 1, opacity: 1 };
  const clampIn = intro ? popIn(frame, fps, s0 + 22) : { scale: 1, opacity: 1 };
  const d = useDart(targets, 0.12);
  const g = gate(frame);
  const z = interpolate(frame, [s0, e], [1, 1.08], ease);
  // signal dots: born every DOT_GAP frames at the eye; a dot that reaches the clamp while it is shut stops and pops
  const dots: React.ReactNode[] = [];
  if (nerveDraw > 0.99) {
    const base = s0 + 30;
    const n1 = Math.floor((frame - base) / DOT_GAP);
    for (let n = n1 - Math.ceil(DOT_TRAVEL / DOT_GAP) - 2; n <= n1; n++) {
      const birth = base + n * DOT_GAP;
      const age = frame - birth;
      if (age < 0) continue;
      let t = age / DOT_TRAVEL;
      if (t > 1) continue;
      const pass = birth + TG * DOT_TRAVEL;
      let r = 14;
      if (gate(Math.round(pass)) > 0.5 && t >= TG - 0.035) {
        const k = (frame - (pass - 0.035 * DOT_TRAVEL)) / 10;
        if (k >= 1) continue;
        t = TG - 0.035;
        r = 14 * (1 + 0.4 * k);
        dots.push(<circle key={n} cx={bez(t)[0]} cy={bez(t)[1]} r={r} fill={NB.cyan.light} opacity={1 - k} />);
        continue;
      }
      const [x, y] = bez(t);
      dots.push(<circle key={n} cx={x} cy={y} r={r} fill={NB.cyan.light} opacity={Math.sin(t * Math.PI)} />);
    }
  }
  // the "motion" pulse: runs up the nerve, hits the shut clamp, fizzles
  const pulseEls = pulses.map((p, i) => {
    const hit = p + 40;
    if (frame < p - 4 || frame > hit + 22) return null;
    const pin = popIn(frame, fps, p - 4);
    if (frame < hit) {
      const t = interpolate(frame, [p, hit], [0.04, TG - 0.05], { ...clamp, easing: Easing.in(Easing.quad) });
      const [x, y] = bez(t);
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${pin.scale})`}>
          <circle r={44} fill={alpha(NB.cyan.light, 0.35)} />
          <circle r={32} fill={NB.cyan.base} />
          <path d="M-16,0 L16,0 M-16,0 l8,-8 M-16,0 l8,8 M16,0 l-8,-8 M16,0 l-8,8" stroke={NB.cream.light} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    }
    const k = (frame - hit) / 22;
    const [x, y] = bez(TG - 0.05);
    return (
      <g key={i}>
        <circle cx={x} cy={y} r={32 + 40 * k} stroke={NB.cyan.light} strokeWidth={10 * (1 - k)} fill="none" opacity={1 - k} />
        {new Array(7).fill(0).map((_, j) => {
          const a = (j / 7) * Math.PI * 2 + 0.4;
          return <circle key={j} cx={x + Math.cos(a) * 80 * k} cy={y + Math.sin(a) * 80 * k} r={9 * (1 - k)} fill={NB.cyan.light} />;
        })}
      </g>
    );
  });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 60% 45%, ${NB.magenta.light} 0%, ${NB.magenta.base} 45%, ${NB.magenta.deep} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${HO[0]}px ${HO[1]}px` }}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <path d={NERVE} stroke={NB.pink.deep} strokeWidth={56} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={`${nerveDraw} 1`} />
          <path d={NERVE} stroke={NB.pink.base} strokeWidth={36} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={`${nerveDraw} 1`} />
          <path d={NERVE} stroke={alpha(NB.pink.light, 0.8)} strokeWidth={10} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={`${nerveDraw * 0.9} 1`} transform="translate(6 -10)" />
          {dots}
        </svg>
        <AbsoluteFill style={{ transform: `scale(${brain.scale})`, transformOrigin: "1300px 520px", opacity: brain.opacity }}>
          <Brain cx={1320} cy={500} s={1.05} glow={0.6 - 0.35 * gate(frame - 8) + Math.sin(frame / 20) * 0.08} />
        </AbsoluteFill>
        <svg width={1920} height={1080} style={{ position: "absolute", opacity: clampIn.opacity }}>
          {(() => {
            const [gx, gy] = bez(TG);
            return (
              <g transform={`translate(${gx} ${gy}) scale(${clampIn.scale}) translate(${-gx} ${-gy})`}>
                <Clamp g={g} />
              </g>
            );
          })()}
          {pulseEls}
        </svg>
        <AbsoluteFill style={{ transform: `scale(${eye.scale}) translateY(${microLife(frame, 5).y}px)`, transformOrigin: `${HE.x}px ${HE.y}px`, opacity: eye.opacity }}>
          <EyeBall cx={HE.x} cy={HE.y} r={HE.r} gaze={d.g} squash={d.squash} />
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const gateB = (c: Cues, fps: number) => (f: number) => spring({ frame: f - (c.cuts - 6), fps, config: SPRINGS.snap });
const ShotB: React.FC<{ c: Cues }> = ({ c }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <HeadDiagram s0={T.AB - PRE} e={T.BC} intro targets={[[T.AB + 40, 0.6], [c.cuts - 10, -0.5], [T.BC - 50, 0]]} gate={gateB(c, fps)} />
      <Tag text="Cuts the feed" hue="mango" at={c.cuts + 2} x={1320} y={130} seed={52} size={64} />
    </AbsoluteFill>
  );
};

/** DiveZoom into the diagram eye's pupil (follows the push and the float). */
const DiveIntoDiagram: React.FC<{ a: React.ReactNode; b: React.ReactNode }> = ({ a, b }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [T.AB - PRE, T.BC], [1, 1.08], ease);
  const px = HE.x;
  const py = HE.y + microLife(frame, 5).y;
  const x = HO[0] + (px - HO[0]) * z;
  const y = HO[1] + (py - HO[1]) * z;
  return <DiveZoom at={T.BC} x={x} y={y} maxScale={160} a={a} b={b} />;
};

/* ─────────────── C / H · her eye, the signal slider, and what she sees ─────────────── */
const RIG = { ex: 560, ey: 580, er: 230, sx: 1000, sTop: 330, sH: 470, vx: 1450, vy: 560, vr: 250 };
const RN0: P = [RIG.ex + RIG.er * 0.92, RIG.ey + 20];
const RN1: P = [RIG.sx, RIG.ey + 140];
const RN2: P = [RIG.vx - RIG.vr - 10, RIG.vy + 10];
const rbez = (t: number): P => [
  (1 - t) * (1 - t) * RN0[0] + 2 * (1 - t) * t * RN1[0] + t * t * RN2[0],
  (1 - t) * (1 - t) * RN0[1] + 2 * (1 - t) * t * RN1[1] + t * t * RN2[1],
];
const RNERVE = `M${RN0[0]},${RN0[1]} Q${RN1[0]},${RN1[1]} ${RN2[0]},${RN2[1]}`;

const FeedRig: React.FC<{ s0: number; e: number; targets: [number, number][]; level: (f: number) => number; shut?: (f: number) => number; view: "street" | "bedroom" }> = ({ s0, e, targets, level, shut, view }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const d = useDart(targets, 0.12);
  const lv = level(frame);
  const glow = popIn(frame, fps, s0 + 4);
  const z = interpolate(frame, [s0, e], [1, 1.07], ease);
  const knobY = RIG.sTop + (1 - lv) * RIG.sH;
  const fx = 960 + d.g * 300;
  return (
    <AbsoluteFill style={{ background: NB.plum.deep, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 52%" }}>
        <AbsoluteFill style={{ opacity: glow.opacity }}>
          <LightBlob x={RIG.ex} y={RIG.ey} r={620} color={NB.violet.base} opacity={0.75} />
          <LightBlob x={RIG.vx} y={RIG.vy} r={480} color={NB.violet.base} opacity={0.5 + 0.3 * lv} />
        </AbsoluteFill>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {/* drifting motes */}
          {new Array(10).fill(0).map((_, i) => {
            const m = microLife(frame, i * 23);
            const x = 100 + ((i * 397) % 1720);
            const y = 90 + ((i * 251) % 900);
            return <circle key={i} cx={x + m.rot * 8} cy={y + m.y * 2} r={6 + (i % 3) * 4} fill={[NB.pink.light, NB.cyan.light, NB.yellow.light][i % 3]} opacity={0.45} />;
          })}
          {/* nerve from her eye to what she sees */}
          <path d={RNERVE} stroke={NB.pink.deep} strokeWidth={46} strokeLinecap="round" fill="none" />
          <path d={RNERVE} stroke={NB.pink.base} strokeWidth={28} strokeLinecap="round" fill="none" />
          {new Array(7).fill(0).map((_, i) => {
            const t = ((frame + i * 9) % 63) / 63;
            const [x, y] = rbez(t);
            const after = t > 0.5 ? lv : 1;
            return <circle key={i} cx={x} cy={y} r={11} fill={NB.cyan.light} opacity={Math.sin(t * Math.PI) * after} />;
          })}
          {/* the signal slider */}
          <rect x={RIG.sx - 34} y={RIG.sTop - 40} width={68} height={RIG.sH + 80} rx={34} fill={NB.violet.base} />
          <rect x={RIG.sx - 34} y={RIG.sTop - 40} width={22} height={RIG.sH + 80} rx={11} fill={shadeOf(NB.violet, 0.2)} />
          <rect x={RIG.sx - 14} y={knobY} width={28} height={RIG.sTop + RIG.sH - knobY} rx={14} fill={NB.cyan.base} />
          {[0, 0.25, 0.5, 0.75, 1].map((k) => (
            <rect key={k} x={RIG.sx + 44} y={RIG.sTop + k * RIG.sH - 4} width={k % 0.5 === 0 ? 34 : 20} height={8} rx={4} fill={alpha(NB.lilac.light, 0.7)} />
          ))}
          <circle cx={RIG.sx} cy={knobY} r={50} fill={NB.cream.base} />
          <path d={`M${RIG.sx - 50},${knobY} A50,50 0 0 0 ${RIG.sx + 50},${knobY}`} fill={NB.cream.deep} />
          <circle cx={RIG.sx} cy={knobY} r={20} fill={lv > 0.5 ? NB.cyan.base : NB.violet.base} />
          <path d={`M${RIG.sx - 30},${knobY - 22} Q${RIG.sx - 14},${knobY - 40} ${RIG.sx + 8},${knobY - 40}`} stroke={NB.cream.light} strokeWidth={9} strokeLinecap="round" fill="none" />
          {/* window frame */}
          <circle cx={RIG.vx} cy={RIG.vy} r={RIG.vr + 22} fill={NB.cream.base} />
          <path d={`M${RIG.vx - RIG.vr - 22},${RIG.vy} A${RIG.vr + 22},${RIG.vr + 22} 0 0 0 ${RIG.vx + RIG.vr + 22},${RIG.vy}`} fill={NB.cream.deep} />
        </svg>
        <MiniView x={RIG.vx} y={RIG.vy} r={RIG.vr} s={0.6} fx={fx} fy={view === "street" ? 560 : 600} bg={view === "street" ? NB.mint.base : NB.lilac.base}>
          {view === "street" ? <StreetSet /> : <Bedroom />}
        </MiniView>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <circle cx={RIG.vx} cy={RIG.vy} r={RIG.vr} fill={NB.night} opacity={(1 - lv) * 0.92} />
          <path d={`M${RIG.vx - RIG.vr * 0.6},${RIG.vy - RIG.vr * 0.5} Q${RIG.vx - RIG.vr * 0.2},${RIG.vy - RIG.vr * 0.85} ${RIG.vx + RIG.vr * 0.25},${RIG.vy - RIG.vr * 0.82}`} stroke={alpha(NB.cream.light, 0.55)} strokeWidth={14} strokeLinecap="round" fill="none" />
        </svg>
        <AbsoluteFill style={{ transform: `translateY(${microLife(frame, 3).y}px)` }}>
          <EyeBall cx={RIG.ex} cy={RIG.ey} r={RIG.er} gaze={d.g} squash={d.squash} />
          {shut && <BlinkLid cx={RIG.ex} cy={RIG.ey} r={RIG.er} s={shut(frame)} />}
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Upper eyelid over the front-view eyeball: a skin cap at the top (s = 0) that slides down to close it (s = 1). */
const BlinkLid: React.FC<{ cx: number; cy: number; r: number; s: number }> = ({ cx, cy, r, s }) => {
  const sk = NB.skinPeach;
  const edge = cy - r * 0.78 + r * 1.63 * s;
  const dip = r * 0.2;
  const hw = Math.sqrt(Math.max(0, r * r - (edge - cy) * (edge - cy)));
  const lid = (e: number) => `M${cx - r - 6},${cy - r - 6} L${cx + r + 6},${cy - r - 6} L${cx + r + 6},${e} Q${cx},${e + dip * 2} ${cx - r - 6},${e}Z`;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <clipPath id="blink-lid">
          <circle cx={cx} cy={cy} r={r + 1} />
        </clipPath>
      </defs>
      <g clipPath="url(#blink-lid)">
        <path d={lid(edge)} fill={sk.base} />
        <path d={`M${cx - r},${edge - r * 0.1} Q${cx},${edge - r * 0.1 + dip * 2} ${cx + r},${edge - r * 0.1} L${cx + r},${edge} Q${cx},${edge + dip * 2} ${cx - r},${edge}Z`} fill={shadeOf(sk, 0.15)} />
        <path d={`M${cx - r * 0.55},${cy - r * 0.86} Q${cx - r * 0.1},${cy - r * 1.0} ${cx + r * 0.3},${cy - r * 0.92}`} stroke={alpha(sk.light, 0.9)} strokeWidth={r * 0.07} strokeLinecap="round" fill="none" />
      </g>
      {hw > 4 && (
        <g>
          <path d={`M${cx - hw},${edge} Q${cx},${edge + dip * 2} ${cx + hw},${edge}`} stroke={NB.plum.deep} strokeWidth={r * 0.06} strokeLinecap="round" fill="none" />
          {[-0.6, -0.3, 0, 0.3, 0.6].map((k) => {
            const x = cx + k * hw;
            const y = edge + dip * (1 - k * k);
            return <path key={k} d={`M${x},${y} l${k * r * 0.1},${r * 0.14}`} stroke={NB.plum.deep} strokeWidth={r * 0.045} strokeLinecap="round" />;
          })}
        </g>
      )}
    </svg>
  );
};

const ShotC: React.FC<{ c: Cues }> = ({ c }) => {
  const { fps } = useVideoConfig();
  const j1 = c.move - 6;
  const j2 = c.turns + 46;
  const dips: [number, number][] = [
    [c.eyes - 4, j1 + 24],
    [c.turns - 4, j2 + 34],
  ];
  return (
    <AbsoluteFill>
      <FeedRig s0={T.BC} e={T.CD} targets={[[j1, -0.7], [j2, 0.7]]} level={(f) => levelAt(dips, f, fps)} view="street" />
      <Tag text="Signal" hue="aqua" at={T.BC + 26} x={RIG.sx} y={200} seed={53} size={52} />
      <Tag text="Just before" hue="mango" at={c.before + 8} out={c.turns - 6} x={560} y={170} seed={54} size={64} />
      <Tag text="Signal down" hue="orchid" at={c.turns} x={560} y={170} seed={55} size={64} />
    </AbsoluteFill>
  );
};

/* ─────────────── D · the snapshot strip: a 0.05 s gap of nothing ─────────────── */
const CARD_W = 380;
const GAP_W = 110;
const STRIP_Y = 540;
const STRIP_H = 360;
const cardX = (i: number) => 960 + (i - 1.5) * (CARD_W + GAP_W);
const VIEWS = [380, 760, 1250, 1560]; // street focus x for each snapshot
const ShotD: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s0 = T.CD - PRE;
  const drift = interpolate(frame, [s0, T.DE], [30, -30]);
  const dive = spring({ frame: frame - (c.watching - 26), fps, config: SPRINGS.slide });
  const z = 1 + 3.2 * dive;
  const gapX = 960 + drift;
  const brk = popIn(frame, fps, c.hundredths - 6);
  const numOut = spring({ frame: frame - (c.watching - 30), fps, config: SPRINGS.snap });
  const push = interpolate(frame, [s0, T.DE], [1, 1.05], ease);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${NB.lilac.light} 0%, ${NB.lilac.base} 70%, ${mix(NB.lilac.deep, NB.violet.base, 0.3)} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push * z})`, transformOrigin: `${gapX}px ${STRIP_Y}px` }}>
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
            {/* the gaps: nothing */}
            {[0, 1, 2].map((i) => {
              const gx = (cardX(i) + cardX(i + 1)) / 2;
              return (
                <g key={i}>
                  <rect x={gx - GAP_W / 2 + 14} y={STRIP_Y - 116} width={GAP_W - 28} height={232} rx={14} fill={NB.night} />
                  <rect x={gx - GAP_W / 2 + 24} y={STRIP_Y - 106} width={GAP_W - 48} height={212} rx={10} fill="none" stroke={alpha(NB.lilac.base, 0.45)} strokeWidth={4} strokeDasharray="12 10" />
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
          {/* bracket over the middle gap */}
          <svg width={1920} height={1080} style={{ position: "absolute", opacity: brk.opacity * (1 - numOut) }}>
            <g transform={`translate(960 ${STRIP_Y - STRIP_H / 2 - 30}) scale(${brk.scale})`}>
              <path d={`M${-GAP_W / 2 - 6},40 L${-GAP_W / 2 - 6},0 L${GAP_W / 2 + 6},0 L${GAP_W / 2 + 6},40`} stroke={NB.cream.light} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M0,0 L0,-40" stroke={NB.cream.light} strokeWidth={12} strokeLinecap="round" />
            </g>
          </svg>
        </AbsoluteFill>
      </AbsoluteFill>
      {numOut < 0.99 && frame >= c.hundredths - 8 && (
        <div style={{ position: "absolute", left: 960 + drift, top: 200, transform: `translate(-50%, -50%) scale(${1 - numOut})` }}>
          <BigNumber from={0.05} to={0.05} decimals={2} suffix=" s" start={c.hundredths - 4} end={c.hundredths + 10} hue="mango" size={150} />
        </div>
      )}
      <Tag text="The jump" hue="orchid" at={c.jump} out={c.watching - 30} x={960} y={830} seed={56} size={56} />
      <Tag text="Watching nothing" hue="orchid" at={c.nothing - 4} x={960} y={150} seed={57} size={72} />
    </AbsoluteFill>
  );
};
/** Her street shown in a rounded rectangle (snapshot picture). */
const MiniViewRect: React.FC<{ w: number; h: number; s: number; fx: number; fy: number }> = ({ w, h, s, fx, fy }) => (
  <div style={{ position: "absolute", left: 12, top: 12, width: w, height: h, borderRadius: 12, overflow: "hidden", background: NB.mint.base }}>
    <div style={{ position: "absolute", left: w / 2 - fx * s, top: h / 2 - fy * s, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: "0 0" }}>
      <StreetSet />
    </div>
  </div>
);

/* ─────────────── E · face close-up: saccadic masking ─────────────── */
const ShotE: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const darts: [number, number][] = [[T.DE + 14, 0.9], [T.DE + 40, -0.9], [c.saccadic - 4, 0.9], [c.masking - 4, -0.9], [c.masking + 30, 0.6]];
  const d = useDart(darts);
  const e = eyeAt(frame);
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
      <Push s={T.DE} e={T.EF} to={1.06} ox="47%" oy="48%">
        <Person {...GIRL} x={900} y={2700} size={2400} pose="idle" expression="curious" pupil={[d.g, 0]} eyeSquash={d.squash} eyesOpen shadow={false} seed="girlCU" />
        {/* a violet flash ring at the eye on every dart: the feed is cut */}
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {darts.map(([at], i) => {
            const k = interpolate(frame, [at, at + 16], [0, 1], clamp);
            if (k <= 0 || k >= 1) return null;
            return <circle key={i} cx={e.x} cy={e.y} r={90 + 150 * k} stroke={NB.violet.base} strokeWidth={26 * (1 - k)} fill="none" opacity={1 - k} />;
          })}
        </svg>
      </Push>
      <Tag text="Saccadic masking" hue="orchid" at={c.saccadic} x={480} y={150} seed={58} size={76} />
    </AbsoluteFill>
  );
};

/* ─────────────── F1 / F2 · the TV control room ─────────────── */
type ScreenBox = { x: number; y: number; w: number; h: number };
const SCR1: ScreenBox = { x: 430, y: 250, w: 430, h: 250 };
const SCRA: ScreenBox = { x: 960, y: 225, w: 540, h: 310 };
const SCR2: ScreenBox = { x: 1490, y: 250, w: 430, h: 250 };
const DESK = 800;

/** What a camera sees: v=1 a sunny hill (CAM 1), v=2 a tree and a house (CAM 2). Local coords 0..w, 0..h. */
const Pic: React.FC<{ v: 1 | 2; w: number; h: number; shift?: number; smear?: number }> = ({ v, w, h, shift = 0, smear = 0 }) => {
  const scene = (ox: number) =>
    v === 1 ? (
      <g key={ox} transform={`translate(${ox} 0)`}>
        <rect x={-1} y={0} width={w + 2} height={h} fill={NB.mint.base} />
        <rect x={-1} y={0} width={w + 2} height={h * 0.45} fill={NB.mint.light} />
        <circle cx={w * 0.72} cy={h * 0.3} r={h * 0.14} fill={NB.yellow.base} />
        <ellipse cx={w * 0.35} cy={h * 1.05} rx={w * 0.7} ry={h * 0.42} fill={NB.grass.base} />
        <ellipse cx={w * 0.3} cy={h * 0.98} rx={w * 0.45} ry={h * 0.26} fill={NB.grass.light} />
        <rect x={w * 0.62} y={h * 0.5} width={w * 0.2} height={h * 0.22} rx={8} fill={NB.lilac.base} />
        <path d={`M${w * 0.6},${h * 0.52} L${w * 0.72},${h * 0.38} L${w * 0.84},${h * 0.52}Z`} fill={NB.magenta.base} />
      </g>
    ) : (
      <g key={ox} transform={`translate(${ox} 0)`}>
        <rect x={-1} y={0} width={w + 2} height={h} fill={NB.blue.light} />
        <rect x={-1} y={h * 0.72} width={w + 2} height={h * 0.28} fill={NB.grass.base} />
        <rect x={w * 0.3} y={h * 0.4} width={w * 0.05} height={h * 0.34} fill={NB.plum.base} />
        <circle cx={w * 0.33} cy={h * 0.36} r={h * 0.2} fill={NB.leaf.base} />
        <circle cx={w * 0.29} cy={h * 0.3} r={h * 0.1} fill={NB.leaf.light} />
        <rect x={w * 0.58} y={h * 0.44} width={w * 0.26} height={h * 0.3} rx={8} fill={NB.orange.base} />
        <rect x={w * 0.64} y={h * 0.52} width={w * 0.06} height={h * 0.08} rx={3} fill={NB.cream.light} />
        <rect x={w * 0.74} y={h * 0.52} width={w * 0.06} height={h * 0.08} rx={3} fill={NB.cream.light} />
      </g>
    );
  const sx = ((shift % w) + w) % w;
  return (
    <g transform={`translate(${w / 2} 0) scale(${1 + smear} 1) translate(${-w / 2} 0)`}>
      {scene(sx - w)}
      {scene(sx)}
    </g>
  );
};

const Monitor: React.FC<{ b: ScreenBox; id: string; label: string; live?: boolean; flash?: number; children: React.ReactNode }> = ({ b, id, label, live, flash = 0, children }) => {
  const x0 = b.x - b.w / 2;
  const y0 = b.y - b.h / 2;
  return (
    <g>
      <rect x={x0 - 22} y={y0 - 22 + 12} width={b.w + 44} height={b.h + 44} rx={30} fill={alpha(NB.plum.deep, 0.3)} />
      <rect x={x0 - 22} y={y0 - 22} width={b.w + 44} height={b.h + 44} rx={30} fill={NB.violet.deep} />
      <rect x={x0 - 22} y={y0 - 22} width={b.w + 44} height={16} rx={8} fill={NB.violet.base} />
      <defs>
        <clipPath id={`scr-${id}`}>
          <rect x={x0} y={y0} width={b.w} height={b.h} rx={14} />
        </clipPath>
      </defs>
      <g clipPath={`url(#scr-${id})`}>
        <g transform={`translate(${x0} ${y0})`}>{children}</g>
        <rect x={x0} y={y0} width={b.w} height={b.h} fill={NB.cream.light} opacity={flash} />
        <path d={`M${x0 + 24},${y0 + b.h * 0.35} L${x0 + b.w * 0.2},${y0 + 20}`} stroke={alpha(NB.cream.light, 0.35)} strokeWidth={14} strokeLinecap="round" />
      </g>
      <rect x={b.x - 70} y={y0 + b.h + 30} width={140} height={44} rx={22} fill={live ? NB.red.base : NB.violet.base} />
      <text x={b.x} y={y0 + b.h + 62} textAnchor="middle" fontFamily={FONT.display} fontWeight={700} fontSize={28} fill={NB.cream.light}>
        {label}
      </text>
      {live && <circle cx={x0 + 26} cy={y0 + 26} r={10} fill={NB.red.base} />}
    </g>
  );
};

const useControlRoom = (c: Cues) => {
  const { fps } = useVideoConfig();
  const cut1 = c.cutting - 4;
  const cut2 = c.shaky + 24;
  const W2 = SCR2.w;
  const steps: [number, number][] = [[c.director + 16, -W2 * 0.55], [c.camera - 6, W2 * 0.35], [c.moved - 6, -W2 * 0.45], [c.so - 4, W2 * 0.3], [c.audience + 6, -W2 * 0.35], [c.neverSees - 2, W2 * 0.25], [c.shaky - 10, -W2 * 0.3], [c.shaky + 6, W2 * 0.42]];
  // the big swings + a continuous handheld shake while the camera is being moved (fades out as it settles)
  const shakeK = (f: number) => interpolate(f, [c.director + 10, c.director + 24, c.shaky + 4, c.shaky + 20], [0, 1, 1, 0], clamp);
  const shift = (f: number) => swingPath(steps, f, fps, 0) + shakeK(f) * (34 * Math.sin(f / 3.1) + 20 * Math.sin(f / 1.9));
  return { cut1, cut2, shift };
};

const ControlRoom: React.FC<{ c: Cues; z: number; cx: number; cy: number }> = ({ c, z, cx, cy }) => {
  const frame = useCurrentFrame();
  const { cut1, cut2, shift } = useControlRoom(c);
  const s2 = shift(frame);
  const v2 = s2 - shift(frame - 1);
  const k = Math.min(1, Math.abs(v2) / 22);
  const onAir: 1 | 2 = frame >= cut1 && frame < cut2 ? 1 : 2;
  const flash = Math.max(interpolate(frame, [cut1, cut1 + 3, cut1 + 14], [0, 0.75, 0], clamp), interpolate(frame, [cut2, cut2 + 3, cut2 + 14], [0, 0.75, 0], clamp));
  const pressing = (frame >= cut1 - 6 && frame < cut1 + 26) || (frame >= cut2 - 6 && frame < cut2 + 26);
  const press1 = interpolate(frame, [cut1 - 4, cut1, cut1 + 8], [0, 1, 0], clamp);
  const press2 = interpolate(frame, [cut2 - 4, cut2, cut2 + 8], [0, 1, 0], clamp);
  const d = useDart([[T.EF + 40, 0.8], [c.director + 20, 0.9], [cut1 - 10, -0.3], [c.so, 0.9], [cut2 - 10, 0]]);
  const scale2 = (SCRA.w / SCR2.w);
  const lines = (b: ScreenBox, kk: number, seed: number) =>
    kk > 0.12
      ? [0, 1, 2, 3].map((i) => {
          const y = b.y - b.h / 2 + 40 + i * (b.h / 4.4);
          const len = (90 + ((i * 53) % 70)) * kk;
          const x0 = b.x - b.w / 2 + 30 + ((i * 131 + frame * 9 + seed) % (b.w - 160));
          return <path key={i} d={`M${x0},${y} L${x0 + len},${y}`} stroke={alpha(NB.cream.light, 0.8)} strokeWidth={6} strokeLinecap="round" opacity={kk} />;
        })
      : null;
  const btn = (x: number, lit: boolean, press: number, col: { light: string; base: string; deep: string }, label: string) => (
    <g transform={`translate(${x} ${DESK + 32}) scale(1 ${1 - 0.35 * press})`}>
      <rect x={-70} y={-24} width={140} height={48} rx={24} fill={shadeOf(col, 0.25)} transform="translate(0 8)" />
      <rect x={-70} y={-24} width={140} height={48} rx={24} fill={lit ? col.light : col.base} />
      <text x={0} y={10} textAnchor="middle" fontFamily={FONT.display} fontWeight={700} fontSize={26} fill={lit ? col.deep : NB.cream.light}>
        {label}
      </text>
    </g>
  );
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${mix(NB.violet.base, NB.blue.base, 0.45)} 0%, ${NB.violet.deep} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${960 - cx * z}px, ${540 - cy * z}px) scale(${z})`, transformOrigin: "0 0" }}>
        <LightBlob x={960} y={300} r={700} color={NB.cyan.base} opacity={0.35} />
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {/* wall panels */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={i * 330 - 20} y={40} width={300} height={DESK - 120} rx={26} fill={alpha(NB.violet.light, 0.08)} />
          ))}
          <Monitor b={SCR1} id="c1" label="CAM 1">
            <Pic v={1} w={SCR1.w} h={SCR1.h} />
          </Monitor>
          <Monitor b={SCR2} id="c2" label="CAM 2">
            <Pic v={2} w={SCR2.w} h={SCR2.h} shift={s2} smear={0.5 * k} />
          </Monitor>
          {lines(SCR2, k, 7)}
          <Monitor b={SCRA} id="air" label="ON AIR" live flash={flash}>
            {onAir === 1 ? <Pic v={1} w={SCRA.w} h={SCRA.h} /> : <Pic v={2} w={SCRA.w} h={SCRA.h} shift={s2 * scale2} />}
          </Monitor>
        </svg>
        <Person x={960} y={1090} size={760} seated pose={pressing ? "point" : "idle"} expression={pressing ? "happy" : "curious"} skin={NB.skinMedium} hair="short" hairTone={NB.plum} top="sweater" topTone={NB.yellow} bottom="jeans" bottomTone={NB.blue} shoeTone={NB.violet} glasses={NB.teal.base} look={[0.2, -0.6]} pupil={[d.g, -0.7]} eyeSquash={d.squash} seed="director" />
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {/* desk */}
          <rect x={-40} y={DESK} width={2000} height={60} rx={20} fill={NB.lilac.base} />
          <rect x={-40} y={DESK} width={2000} height={14} rx={7} fill={NB.lilac.light} />
          <rect x={-40} y={DESK + 56} width={2000} height={300} fill={NB.violet.base} />
          <rect x={-40} y={DESK + 56} width={2000} height={30} fill={shadeOf(NB.violet, 0.2)} />
          {btn(800, onAir === 1, press1, NB.cyan, "CAM 1")}
          {btn(1120, onAir === 2, press2, NB.magenta, "CAM 2")}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={260 + i * 40} y={DESK + 22} width={22} height={22} rx={6} fill={[NB.yellow.base, NB.mint.base, NB.pink.base][i % 3]} opacity={0.6 + 0.4 * Math.sin(frame / 9 + i)} />
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={1400 + i * 40} y={DESK + 22} width={22} height={22} rx={6} fill={[NB.cyan.base, NB.lilac.light, NB.orange.base][i % 3]} opacity={0.6 + 0.4 * Math.sin(frame / 11 + i * 2)} />
          ))}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ShotF1: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [T.EF - PRE, T.F12], [1, 1.07], ease);
  return (
    <AbsoluteFill>
      <ControlRoom c={c} z={z} cx={960} cy={520} />
      <Tag text="TV director" hue="mango" at={c.director} x={1560} y={560} seed={59} size={60} />
    </AbsoluteFill>
  );
};
const F2C = { z: 1.75, cx: 1225, cy: 160 };
const toF2 = (x: number, y: number, z: number): P => [960 + (x - F2C.cx) * z, 540 + (y - F2C.cy) * z];
const ShotF2: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [T.F12, T.FG], [F2C.z, F2C.z + 0.08], ease);
  const [ax] = toF2(SCRA.x, SCRA.y, F2C.z);
  const [bx] = toF2(SCR2.x, SCR2.y, F2C.z);
  return (
    <AbsoluteFill>
      <ControlRoom c={c} z={z} cx={F2C.cx} cy={F2C.cy} />
      <Tag text="What we see" hue="aqua" at={c.audience} out={c.shaky + 30} x={Math.max(260, ax)} y={200} seed={60} size={56} />
      <Tag text="Shaky part" hue="coral" at={c.shaky} out={c.shaky + 30} x={bx} y={200} seed={61} size={56} />
    </AbsoluteFill>
  );
};

/* ─────────────── G1 · bedroom: the mirror fails ─────────────── */
const MX = 1360;
const ShotG1: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const fails = frame >= c.fails - 4;
  const d = useDart([[T.FG + 24, 0.8], [T.FG + 50, -0.7], [c.mirror - 4, 0.8], [c.fails - 4, 0]]);
  const x = 1010;
  return (
    <Push s={T.FG - PRE} e={T.G12} to={1.07} ox="60%" oy="55%">
      <AbsoluteFill style={{ transform: "scale(1.3)", transformOrigin: "62% 62%" }}>
        <Bedroom />
        <Mirror mx={MX} cy={560} rx={140} ry={290} floor={960} reflection={<Person {...GIRL} x={MX + 40 + (MX - x) * 0.12} y={990} size={500} flip pose={fails ? "shrug" : "idle"} expression={fails ? "worried" : "curious"} pupil={[d.g, 0]} seed="girlR" />} />
        <Person {...GIRL} x={x} y={1000} size={520} pose={fails ? "shrug" : "idle"} expression={fails ? "worried" : "curious"} pupil={[d.g, 0]} eyeSquash={d.squash} seed="girl" />
      </AbsoluteFill>
      <Tag text="Mirror fails" hue="coral" at={c.fails} x={480} y={200} seed={62} size={64} />
    </Push>
  );
};

/* ─────────────── G2 · mirror close-up: blind during every move ─────────────── */
const G2_DARTS = (c: Cues): [number, number][] => [[c.moving - 4, 1], [c.moving + 22, -1], [c.blind - 6, 1], [c.during + 6, -1], [c.motion - 30, 1]];
const ShotG2: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const targets = G2_DARTS(c);
  const d = useDart(targets);
  const moveAt = (f: number) => Math.min(1, Math.abs(velocity((g) => dartPath(targets, g, fps), f)) * 14);
  let shut = 0;
  for (let k = 0; k < 8; k++) shut = Math.max(shut, moveAt(frame - k));
  const punch = interpolate(frame, [T.G12, T.G12 + 14], [1.08, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ transform: `scale(${punch})` }}>
      <Push s={T.G12} e={T.G23} to={1.07} oy="40%">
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
      {/* the feed is cut while the eyes move */}
      <AbsoluteFill style={{ background: NB.night, opacity: shut * 0.9 }} />
      <Tag text="Blind during the move" hue="orchid" at={c.blind} x={960} y={130} seed={63} size={64} />
    </AbsoluteFill>
  );
};
/** Screen position of her reflected near eye in G2 (mirror of eyeAt about x = 950, +40 px lower). */
const reflEye = (f: number): P => {
  const e = eyeAt(f);
  return [1000 - (e.x - 900), e.y + 40];
};
const IrisFromReflection: React.FC<{ a: React.ReactNode; b: React.ReactNode }> = ({ a, b }) => {
  const frame = useCurrentFrame();
  const [x, y] = reflEye(frame);
  return <IrisWipe at={T.G23} color={NB.magenta.base} x={x} y={y} a={a} b={b} />;
};

/* ─────────────── G3 · the motion never reaches her brain ─────────────── */
const ShotG3: React.FC<{ c: Cues }> = ({ c }) => {
  const { fps } = useVideoConfig();
  const j1 = T.G23 + 22;
  const j2 = c.jump2 - 4;
  const gate = (f: number) => {
    const a = spring({ frame: f - (j1 - 6), fps, config: SPRINGS.snap }) * (1 - spring({ frame: f - (c.reaches + 30), fps, config: SPRINGS.slide }));
    const b = spring({ frame: f - (j2 - 6), fps, config: SPRINGS.snap }) * (1 - spring({ frame: f - (j2 + 26), fps, config: SPRINGS.slide }));
    return Math.max(a, b);
  };
  return (
    <AbsoluteFill>
      <HeadDiagram s0={T.G23 - PRE} e={T.GH} targets={[[j1, 0.7], [j2, -0.7]]} gate={gate} pulses={[c.motion - 4]} />
      <Tag text="Never reaches you" hue="mango" at={c.never} out={c.only - 8} x={1320} y={130} seed={64} size={64} />
      <Tag text="Not only jumps" hue="aqua" at={c.only} x={1320} y={130} seed={65} size={64} />
    </AbsoluteFill>
  );
};

/* ─────────────── H · blinks: the same trick ─────────────── */
const ShotH: React.FC<{ c: Cues }> = ({ c }) => {
  const { fps } = useVideoConfig();
  const b1 = c.blink - 6;
  const b2 = c.trick - 6;
  const shut = (f: number) => Math.max(interpolate(f, [b1, b1 + 7, b1 + 16, b1 + 26], [0, 1, 1, 0], clamp), interpolate(f, [b2, b2 + 7, b2 + 14, b2 + 24], [0, 1, 1, 0], clamp));
  const dips: [number, number][] = [
    [b1 - 3, b1 + 22],
    [b2 - 3, b2 + 20],
  ];
  return (
    <AbsoluteFill>
      <FeedRig s0={T.GH - PRE} e={T.HI} targets={[[T.GH + 40, 0.4], [b1 + 40, -0.4]]} level={(f) => levelAt(dips, f, fps)} shut={shut} view="bedroom" />
      <Tag text="Signal" hue="aqua" at={T.GH + 14} x={RIG.sx} y={200} seed={66} size={52} />
      <Tag text="Blink" hue="mango" at={c.blink} out={c.same - 8} x={560} y={170} seed={67} size={64} />
      <Tag text="Same trick" hue="orchid" at={c.same} x={560} y={170} seed={68} size={64} />
    </AbsoluteFill>
  );
};

/* ─────────────── I · the room never goes dark: 15 blinks a minute ─────────────── */
const BlinkEye: React.FC<{ x: number; y: number; at: number; blinkAt: number }> = ({ x, y, at, blinkAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = popIn(frame, fps, at);
  if (p.opacity <= 0) return null;
  const lid = interpolate(frame, [blinkAt, blinkAt + 5, blinkAt + 9, blinkAt + 15], [1, 0.08, 0.08, 1], clamp);
  return (
    <g transform={`translate(${x} ${y}) scale(${p.scale})`} opacity={p.opacity}>
      <g transform={`scale(1 ${lid})`}>
        <path d="M-28,0 Q0,-26 28,0 Q0,26 -28,0Z" fill={NB.cream.light} />
        <circle r={11} fill={NB.cyan.base} />
        <circle r={6} fill={NB.plum.deep} />
      </g>
      {lid < 0.5 && <path d="M-28,0 Q0,14 28,0" stroke={NB.skinPeach.deep} strokeWidth={6} strokeLinecap="round" fill="none" />}
    </g>
  );
};
const ShotI: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const d = useDart([[T.HI + 30, 0.7], [T.HI + 90, -0.5], [c.fifteen - 6, 0.8], [c.minute + 10, 0.2]]);
  return (
    <Push s={T.HI - PRE} e={T.IJ} to={1.06} ox="40%" oy="60%">
      <Bedroom />
      <Person {...GIRL} x={560} y={FLOOR + 90} size={560} seated pose="idle" expression="happy" look={[d.g * 0.4, -0.1]} pupil={[d.g, -0.2]} eyeSquash={d.squash} seed="girl" />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {new Array(15).fill(0).map((_, i) => (
          <BlinkEye key={i} x={920 + (i % 5) * 92} y={560 + Math.floor(i / 5) * 76} at={cascade(i, c.fifteen - 8, 3)} blinkAt={cascade(i, c.minute - 10, 4)} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: 1540, top: 620, transform: "translate(-50%, -50%)" }}>{frame >= c.fifteen - 6 && <BigNumber from={15} to={15} start={c.fifteen - 4} end={c.fifteen + 10} hue="mango" size={200} />}</div>
      <Tag text="Room stays bright" hue="mango" at={c.room} out={c.fifteen - 10} x={1300} y={620} seed={69} size={64} />
      <Tag text="times a minute" hue="mango" at={c.times} x={1540} y={800} seed={70} size={60} />
    </Push>
  );
};

/* ─────────────── J · "Want proof?": she lifts her phone ─────────────── */
const ShotJ: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const phone = frame >= c.try - 2;
  const d = useDart([[T.IJ + 14, 0.8], [c.proof - 4, -0.6], [c.try - 4, 0.3]]);
  const x = 1010;
  return (
    <Push s={T.IJ} e={END} to={1.12} ox="58%" oy="50%">
      <Bedroom />
      <Mirror mx={MX} cy={560} rx={140} ry={290} floor={960} reflection={<Person {...GIRL} x={MX + 40 + (MX - x) * 0.12} y={990} size={500} flip pose={phone ? "phone" : "think"} expression={phone ? "happy" : "curious"} look={phone ? [0.3, 0.4] : [0, 0]} pupil={phone ? [0.6, 0.5] : [d.g, 0]} seed="girlR" />} />
      <Person {...GIRL} x={x} y={1000} size={520} pose={phone ? "phone" : "think"} expression={phone ? "happy" : "curious"} look={phone ? [0.3, 0.4] : [d.g * 0.3, 0]} pupil={phone ? [0.6, 0.5] : [d.g, 0]} eyeSquash={d.squash} seed="girl" />
      <Tag text="Want proof?" hue="mango" at={c.proof} out={c.front - 8} x={500} y={200} seed={71} size={64} />
      <Tag text="Front camera" hue="aqua" at={c.front} x={500} y={200} seed={72} size={64} />
    </Push>
  );
};

/* ─────────────── the scene: shots chained by transitions ─────────────── */
const S04: SceneComponent = () => {
  const c: Cues = {
    answer: useCue("answer"),
    sneaky: useCue("sneaky"),
    cuts: useCue("cuts the feed"),
    before: useCue("Just before"),
    eyes: useCue("eyes start"),
    move: useCue("move"),
    turns: useCue("turns down"),
    hundredths: useCue("hundredths"),
    jump: useCue("jump lasts"),
    watching: useCue("watching nothing"),
    nothing: useCue("nothing"),
    saccadic: useCue("saccadic"),
    masking: useCue("masking"),
    director: useCue("director"),
    cutting: useCue("cutting away"),
    camera: useCue("camera"),
    moved: useCue("being moved"),
    so: useCue("so the audience"),
    audience: useCue("audience"),
    never: useCue("never reaches"),
    neverSees: useCue("never sees"),
    shaky: useCue("shaky"),
    mirror: useCue("mirror"),
    fails: useCue("fails"),
    moving: useCue("moving"),
    blind: useCue("blind"),
    during: useCue("during the move"),
    motion: useCue("motion"),
    reaches: useCue("reaches"),
    only: useCue("only happen"),
    jump2: useCue("eyes jump"),
    blink: useCue("blink"),
    same: useCue("same trick"),
    trick: useCue("trick"),
    room: useCue("room"),
    fifteen: useCue("fifteen"),
    times: useCue("times a minute"),
    minute: useCue("minute"),
    proof: useCue("proof"),
    try: useCue("Try it"),
    front: useCue("front camera"),
  };
  return (
    <AbsoluteFill style={{ background: NB.mint.base }}>
      <IrisWipe
        at={T.AB}
        color={NB.magenta.base}
        x={850}
        y={600}
        a={<ShotA c={c} />}
        b={
          <DiveIntoDiagram
            a={<ShotB c={c} />}
            b={
              <IrisWipe
                at={T.CD}
                color={NB.yellow.light}
                x={RIG.vx}
                y={RIG.vy}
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
                              <IrisWipe
                                at={T.FG}
                                color={NB.cyan.light}
                                x={toF2(SCRA.x, SCRA.y, F2C.z)[0]}
                                y={toF2(SCRA.x, SCRA.y, F2C.z)[1]}
                                a={<ShotF2 c={c} />}
                                b={
                                  <Cut
                                    at={T.G12}
                                    a={<ShotG1 c={c} />}
                                    b={
                                      <IrisFromReflection
                                        a={<ShotG2 c={c} />}
                                        b={
                                          <WhipSlide
                                            at={T.GH}
                                            a={<ShotG3 c={c} />}
                                            b={<IrisWipe at={T.HI} color={NB.yellow.light} x={RIG.vx} y={RIG.vy} a={<ShotH c={c} />} b={<Cut at={T.IJ} a={<ShotI c={c} />} b={<ShotJ c={c} />} />} />}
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
S04.enter = "cut";
export default S04;
