/**
 * S03 — Saccades (1:28–2:11). Plan: ../plans/S03.md. House style v3 + STYLE-HANDOFF.
 * Shots: A the sharp spot jumps (continues S02-J) → (cut) B face close-up, fastest darts → (dive) C inside: her eye
 * whips, lands, grabs a snapshot → (iris) D1 she reads her phone → (cut) D2 the screen: hop, tap tap tap →
 * (iris) E 150,000 jumps vs heartbeats → (whip) F1 street, she films → (cut) F2 phone POV, blurry mess →
 * (iris) G1 her view should streak, shaky phone video → (cut) G2 it doesn't: where's the blur?
 *
 * Streaks = the S02 low-res mosaic (lowres.json, street plate) stretched sideways with rows sliding (no CSS blur).
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, mix, NB, SPRINGS, shadeOf } from "../../../kit/theme";
import { glide, microLife, popIn, rndRange, squashStretch } from "../../../kit/motion";
import { DiveZoom, IrisWipe, WhipSlide } from "../../../kit/transitions";
import { LightBlob } from "../../../kit/atmosphere";
import { BigNumber } from "../../../kit/shapes/ui";
import { useCue } from "../../../kit/sync";
import { SceneComponent } from "../../../kit/video";
import { Bedroom, BigWord, Cut, EyeBall, eyeAt, FLOOR, GIRL, GROUND, Mosaic, Person, Push, StreetSet, Tag, useDart } from "../parts";

/* transition frames (scene frames) */
const T = { AB: 250, BC: 420, CD: 815, D12: 968, DE: 1375, EF: 1720, F12: 1868, FG: 2060, G12: 2412 } as const;
const PRE = 30;
const END = 2585;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Cues = Record<string, number>;
type P = [number, number];

/** Position along a chain of points; hop i (to point i+1) starts at hops[i] on the given spring. */
const hopPath = (pts: P[], hops: number[], f: number, fps: number, preset: keyof typeof SPRINGS = "snap"): P => {
  let x = pts[0][0];
  let y = pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const s = spring({ frame: f - hops[i - 1], fps, config: SPRINGS[preset] });
    x += (pts[i][0] - pts[i - 1][0]) * s;
    y += (pts[i][1] - pts[i - 1][1]) * s;
  }
  return [x, y];
};
/** 1-D chain of springs (values) — for swings. */
const swingPath = (steps: [number, number][], f: number, fps: number, start: number, preset: keyof typeof SPRINGS = "snap") => {
  let v = start;
  let prev = start;
  for (const [at, to] of steps) {
    v += (to - prev) * spring({ frame: f - at, fps, config: SPRINGS[preset] });
    prev = to;
  }
  return v;
};

/** Mosaic streaks: rows slide by different amounts in the travel direction. */
const streakRows = (dir: number, k: number, seed: number) => (r: number) => dir * k * (18 + 46 * (((r * 7 + seed) % 5) / 4));

/* ─────────────── A · the sharp spot jumps (continues S02-J) ─────────────── */
const A_PTS: P[] = [[1560, 760], [360, 330], [1210, 250], [820, 720], [1470, 420]];
const KEPT0: P[] = [[1006, 438], [610, 470], [1250, 560]]; // sharp patches she already built in S02
const ShotA: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hops = [c.jump - 6, c.jumps - 6, c.saccades - 6, c.saccades + 44];
  const p = (f: number) => hopPath(A_PTS, hops, f, fps);
  const [x0, y0] = p(frame);
  const [xp, yp] = p(frame - 1);
  const vx = x0 - xp;
  const vy = y0 - yp;
  const sp = Math.hypot(vx, vy);
  const shake = interpolate(frame, [0, c.jump - 6], [1, 0], clamp);
  const x = x0 + Math.sin(frame * 2.1) * 7 * shake;
  const y = y0 + Math.cos(frame * 2.7) * 5 * shake;
  const ss = squashStretch(sp, 90);
  const ang = (Math.atan2(vy, vx) * 180) / Math.PI;
  const R = 150;
  const left = hops.filter((h) => frame >= h).length;
  const kept = [...KEPT0, ...A_PTS.slice(0, left)];
  const mask = [...kept.map(([kx, ky]) => `radial-gradient(circle ${R}px at ${kx}px ${ky}px, #000 98%, transparent 100%)`), `radial-gradient(circle ${R}px at ${x}px ${y}px, #000 98%, transparent 100%)`].join(", ");
  // S02 ended punched in on the spot; pull out as it leaps
  const out = spring({ frame: frame - (c.jump - 10), fps, config: SPRINGS.slide });
  const z = 1 + 0.14 * (1 - out);
  const trail = new Array(7).fill(0).map((_, k) => p(frame - k));
  const tk = Math.min(1, sp / 40);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: NB.mint.base }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${A_PTS[0][0]}px ${A_PTS[0][1]}px` }}>
        <Push s={-20} e={T.AB} to={1.1} ox="50%" oy="50%">
          <Mosaic plate="street" cell={32} />
          <AbsoluteFill style={{ WebkitMaskImage: mask, maskImage: mask }}>
            <StreetSet />
          </AbsoluteFill>
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            {kept.map(([kx, ky], i) => {
              const leftAt = i < KEPT0.length ? -100 : hops[i - KEPT0.length];
              const pp = popIn(frame, fps, leftAt);
              return <circle key={i} cx={kx} cy={ky} r={R * (0.9 + 0.1 * pp.scale)} stroke={alpha(NB.cyan.light, 0.45)} strokeWidth={5} fill="none" />;
            })}
            {tk > 0.02 && (
              <>
                <polyline points={trail.map(([tx, ty]) => `${tx},${ty}`).join(" ")} fill="none" stroke={alpha(NB.cyan.light, 0.55 * tk)} strokeWidth={R * 1.2} strokeLinecap="round" strokeLinejoin="round" />
                <polyline points={trail.map(([tx, ty]) => `${tx},${ty}`).join(" ")} fill="none" stroke={alpha(NB.cream.light, 0.7 * tk)} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
              </>
            )}
            <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${ss.along} ${ss.across})`}>
              <circle r={R + 12} stroke={alpha(NB.cyan.light, 0.35)} strokeWidth={20} fill="none" />
              <circle r={R} stroke={NB.cyan.light} strokeWidth={7} fill="none" />
            </g>
          </svg>
        </Push>
      </AbsoluteFill>
      <Tag text="Saccades" hue="aqua" at={c.saccades} x={960} y={120} seed={31} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── B · face close-up: the fastest movement ─────────────── */
const ShotB: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const d = useDart([[T.AB + 12, 0.9], [c.fastest - 4, -0.9], [c.fastest + 16, 0.9], [c.movements - 4, -0.9], [c.body - 4, 0.9], [c.make - 4, -0.7], [T.BC - 26, 0]]);
  const e = eyeAt(frame);
  const k = Math.min(1, Math.abs(d.v) / 0.18);
  const dir = Math.sign(d.v);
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
      <Person {...GIRL} x={900} y={2700} size={2400} pose="idle" expression="curious" pupil={[d.g, 0]} eyeSquash={d.squash} eyesOpen={frame > T.BC - 40} shadow={false} seed="girlCU" />
      {/* speed ticks trail behind the darting pupil */}
      {k > 0.05 && (
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {[-34, 0, 34].map((dy, i) => {
            const len = (70 + i * 18) * k;
            const x0 = e.x - dir * (120 + 30 * k);
            return <path key={i} d={`M${x0},${e.y + dy} L${x0 - dir * len},${e.y + dy}`} stroke={i === 1 ? NB.cyan.base : alpha(NB.cyan.base, 0.6)} strokeWidth={12} strokeLinecap="round" opacity={k} />;
          })}
        </svg>
      )}
      <Tag text="Fastest movement" hue="aqua" at={c.fastest} out={T.BC - 8} x={470} y={150} seed={32} size={60} />
    </AbsoluteFill>
  );
};

/** DiveZoom whose target follows her pupil every frame. */
const DiveIntoEye: React.FC<{ a: React.ReactNode; b: React.ReactNode }> = ({ a, b }) => {
  const frame = useCurrentFrame();
  const e = eyeAt(frame);
  return <DiveZoom at={T.BC} x={e.x} y={e.y} maxScale={160} a={a} b={b} />;
};

/* ─────────────── C · inside: whip, land, grab a sharp snapshot, jump again ─────────────── */
const EC = { x: 720, y: 640, r: 220 };
const ARC_R = 380;
const STACK: P = [1640, 890];
const angOf = (g: number) => 270 + g * 58; // gaze -1..1 → degrees on the arc (top half)
const polar = (deg: number, r: number): P => [EC.x + Math.cos((deg * Math.PI) / 180) * r, EC.y + Math.sin((deg * Math.PI) / 180) * r];
const arcD = (a0: number, a1: number, r: number) => {
  const [lo, hi] = a0 < a1 ? [a0, a1] : [a1, a0];
  const [x0, y0] = polar(lo, r);
  const [x1, y1] = polar(hi, r);
  return `M${x0},${y0} A${r},${r} 0 0 1 ${x1},${y1}`;
};

/** A snapshot card: her crisp street in a cream frame. */
const Snapshot: React.FC = () => (
  <div style={{ position: "absolute", left: -200, top: -150, width: 400, height: 300, borderRadius: 26, background: NB.cream.light, boxShadow: `14px 18px 0 ${alpha(NB.plum.base, 0.45)}` }}>
    <div style={{ position: "absolute", left: 20, top: 20, width: 360, height: 203, borderRadius: 14, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: "scale(0.1875)", transformOrigin: "0 0" }}>
        <StreetSet />
      </div>
    </div>
    <div style={{ position: "absolute", left: 20, top: 236, width: 150, height: 18, borderRadius: 9, background: NB.lilac.base }} />
    <div style={{ position: "absolute", left: 20, top: 262, width: 90, height: 14, borderRadius: 7, background: NB.lilac.light }} />
  </div>
);

const ShotC: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const d = useDart([[c.whip - 4, 0.85], [c.hundreds - 4, -0.85], [c.degrees - 4, 0.85], [c.second - 4, -0.85], [c.land - 6, 0], [c.again - 4, -0.85]], 0.12);
  // land: extra squash bounce
  const landK = interpolate(frame, [c.land - 2, c.land + 2, c.land + 12], [0, 1, 0], clamp);
  const squash: [number, number] = [d.squash[0] * (1 + 0.12 * landK), d.squash[1] * (1 - 0.12 * landK)];
  const trailFrom = useDart([[c.whip + 2, 0.85], [c.hundreds + 2, -0.85], [c.degrees + 2, 0.85], [c.second + 2, -0.85], [c.land, 0], [c.again + 2, -0.85]], 0.12).g;
  const sweepK = Math.min(1, Math.abs(d.v) / 0.08);
  const pupil = (g: number): P => [EC.x + g * EC.r * 0.42, EC.y];
  const [dx, dy] = polar(angOf(d.g), ARC_R);
  // the number counts during "hundreds of degrees per second", then makes room for the snapshot
  const numOut = spring({ frame: frame - (c.grab - 14), fps, config: SPRINGS.snap });
  // snapshot 1: pops out of the pupil on "grab", floats right, flies to the stack on "jump again"
  const flashAt = c.grab - 2;
  const flash = interpolate(frame, [flashAt, flashAt + 14], [0, 1], clamp);
  const s1At = c.grab + 2;
  const p1 = popIn(frame, fps, s1At);
  const [px0, py0] = pupil(0);
  const fly1 = spring({ frame: frame - (c.again - 2), fps, config: SPRINGS.slide });
  const c1x = glide(frame, fps, s1At, px0, 1420, 0) + (STACK[0] - 1420) * fly1;
  const c1y = glide(frame, fps, s1At, py0, 560, 0) + (STACK[1] - 560) * fly1;
  const c1s = p1.scale * (1 - 0.5 * fly1);
  // snapshot 2: a second grab after the jump, straight onto the stack
  const s2At = c.again + 24;
  const p2 = popIn(frame, fps, s2At);
  const [qx, qy] = pupil(-0.85);
  const fly2 = spring({ frame: frame - (s2At + 10), fps, config: SPRINGS.slide });
  const flash2 = interpolate(frame, [s2At - 4, s2At + 10], [0, 1], clamp);
  const push = interpolate(frame, [T.BC, T.CD], [1, 1.07], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: NB.plum.deep, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 55%" }}>
        <LightBlob x={EC.x} y={EC.y} r={560} color={NB.violet.base} opacity={0.55 * popIn(frame, fps, T.BC + 8).opacity} />
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {/* degree arc above her eye */}
          <path d={arcD(angOf(-1.08), angOf(1.08), ARC_R)} stroke={alpha(NB.cream.base, 0.9)} strokeWidth={16} strokeLinecap="round" fill="none" />
          <path d={arcD(angOf(-1.08), angOf(-0.2), ARC_R + 2)} stroke={alpha(NB.cream.light, 0.8)} strokeWidth={6} strokeLinecap="round" fill="none" transform="translate(0 -8)" />
          {new Array(13).fill(0).map((_, i) => {
            const a = angOf(-1 + i / 6);
            const [ax, ay] = polar(a, ARC_R + 22);
            const [bx, by] = polar(a, ARC_R + (i % 3 === 0 ? 62 : 44));
            return <path key={i} d={`M${ax},${ay} L${bx},${by}`} stroke={i % 3 === 0 ? NB.cream.base : alpha(NB.lilac.base, 0.8)} strokeWidth={i % 3 === 0 ? 10 : 6} strokeLinecap="round" />;
          })}
          {/* cyan sweep: the whip traced on the arc */}
          {sweepK > 0.03 && <path d={arcD(angOf(trailFrom), angOf(d.g), ARC_R)} stroke={NB.cyan.light} strokeWidth={34} strokeLinecap="round" fill="none" opacity={sweepK} />}
          <circle cx={dx} cy={dy} r={22} fill={NB.cyan.base} />
          <circle cx={dx - 6} cy={dy - 6} r={7} fill={NB.cyan.light} />
          <path d={`M${EC.x},${EC.y} L${dx},${dy}`} stroke={alpha(NB.cyan.light, 0.25)} strokeWidth={6} strokeDasharray="14 14" />
        </svg>
        <AbsoluteFill style={{ transform: `translateY(${microLife(frame, 3).y * 0.6}px)` }}>
          <EyeBall cx={EC.x} cy={EC.y} r={EC.r} gaze={d.g} squash={squash} />
        </AbsoluteFill>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {flash > 0 && flash < 1 && <circle cx={px0} cy={py0} r={40 + 300 * flash} fill={NB.cream.light} opacity={(1 - flash) * 0.8} />}
          {flash2 > 0 && flash2 < 1 && <circle cx={qx} cy={qy} r={30 + 220 * flash2} fill={NB.cream.light} opacity={(1 - flash2) * 0.7} />}
        </svg>
        {/* snapshot cards */}
        {p2.opacity > 0 && (
          <div style={{ position: "absolute", left: qx + (STACK[0] + 24 - qx) * fly2, top: qy + (STACK[1] - 30 - qy) * fly2, transform: `scale(${p2.scale * (0.35 + 0.15 * fly2)}) rotate(${6 * fly2}deg)`, opacity: p2.opacity }}>
            <Snapshot />
          </div>
        )}
        {p1.opacity > 0 && (
          <div style={{ position: "absolute", left: c1x, top: c1y + microLife(frame, 9).y * (1 - fly1), transform: `scale(${c1s}) rotate(${microLife(frame, 9).rot - 8 * fly1}deg)`, opacity: p1.opacity }}>
            <Snapshot />
          </div>
        )}
      </AbsoluteFill>
      {numOut < 0.99 && (
        <div style={{ position: "absolute", left: 1450, top: 420, transform: `translate(-50%, -50%) scale(${1 - numOut})` }}>
          <BigNumber from={0} to={700} start={c.hundreds - 4} end={c.second + 6} suffix="°" hue="aqua" size={190} />
        </div>
      )}
      <Tag text="per second" hue="aqua" at={c.second} out={c.grab - 12} x={1450} y={560} seed={33} size={60} />
      <Tag text="Sharp snapshot" hue="mango" at={c.snapshot} out={c.again - 4} x={1420} y={300} seed={34} size={60} />
    </AbsoluteFill>
  );
};

/* ─────────────── D1 · she reads on her phone ─────────────── */
const ShotD1: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const targets: [number, number][] = [];
  for (let i = 0; T.CD + 20 + i * 20 < T.D12; i++) targets.push([T.CD + 20 + i * 20, i % 4 === 3 ? -0.2 : 0.2 + 0.3 * (i % 4)]);
  const d = useDart(targets, 0.2);
  return (
    <Push s={T.CD - PRE} e={T.D12} to={1.12} ox="38%" oy="62%">
      <Bedroom />
      <Person {...GIRL} x={560} y={FLOOR + 90} size={560} seated pose="phone" expression={frame > c.screen ? "curious" : "happy"} look={[0.3, 0.4]} pupil={[d.g, 0.6]} eyeSquash={d.squash} seed="girl" />
      <Tag text="Reading" hue="sky" at={c.reading + 4} x={1320} y={500} seed={35} size={64} />
    </Push>
  );
};

/* ─────────────── D2 · her screen: the eye hops along the line ─────────────── */
const PHN = { x: 820, y: 590, w: 1120, h: 720 };
const SCRN = { x: PHN.x - PHN.w / 2 + 40, y: PHN.y - PHN.h / 2 + 50, w: PHN.w - 80, h: PHN.h - 100 };
const LINE_Y = (i: number) => SCRN.y + 78 + i * 96;
type Word = { x: number; w: number; line: number };
const WORDS: Word[] = (() => {
  const out: Word[] = [];
  for (let line = 0; line < 6; line++) {
    let x = SCRN.x + 60;
    const xEnd = SCRN.x + SCRN.w - 60 - (line === 5 ? 320 : 0);
    let k = 0;
    while (true) {
      const w = line === 0 ? rndRange(`t${k}`, 160, 260) : rndRange(`w${line}-${k}`, 70, 200);
      if (x + w > xEnd) break;
      out.push({ x, w, line });
      x += w + 30;
      k++;
    }
  }
  return out;
})();
const READ = WORDS.filter((w) => w.line === 2 || w.line === 3);
const wordC = (w: Word): P => [w.x + w.w / 2, LINE_Y(w.line)];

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
      <rect x={14} y={-70} width={66} height={36} rx={18} fill={sk.base} />
      <rect x={20} y={-66} width={40} height={10} rx={5} fill={alpha(sk.light, 0.8)} />
    </g>
  );
};

/** Hop schedule on the screen: two hops, three taps, then ~3 per second. */
const readHops = (c: Cues) => {
  const h = [c.hopping - 4, c.hopping + 20, c.tap1 - 4, c.tap2 - 4, c.tap3 - 4];
  for (let f = c.tap3 + 16; f < T.DE + 20 && h.length < READ.length - 1; f += 20) h.push(f);
  return h;
};
const ShotD2: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hops = readHops(c);
  const pts = READ.slice(0, hops.length + 1).map(wordC);
  const ring = (f: number) => hopPath(pts, hops, f, fps);
  const [rx, ry] = ring(frame);
  const [px] = ring(frame - 1);
  const ss = squashStretch(rx - px, 40);
  const ringIn = popIn(frame, fps, c.hopping - 12);
  const landed = hops.filter((h) => frame >= h + 6).length; // words reached so far (index into READ)
  // ghost: the smooth glide the eye does NOT do
  const gl = interpolate(frame, [c.gliding - 6, c.line + 6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const line2 = READ.filter((w) => w.line === 2);
  const gx = interpolate(gl, [0, 1], [wordC(line2[0])[0], wordC(line2[line2.length - 1])[0]]);
  const ghostIn = popIn(frame, fps, c.gliding - 10);
  const ghostOut = spring({ frame: frame - (c.line + 10), fps, config: SPRINGS.snap });
  const ghostS = ghostIn.scale * (1 - ghostOut);
  const taps = [c.tap1, c.tap2, c.tap3];
  const m = microLife(frame, 21);
  const push = interpolate(frame, [T.D12, T.DE], [1, 1.06], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 40% 45%, ${NB.lilac.light} 0%, ${NB.lilac.base} 70%, ${mix(NB.lilac.deep, NB.violet.base, 0.3)} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push}) translate(${m.rot * 2}px, ${m.y * 0.5}px)`, transformOrigin: `${PHN.x}px ${LINE_Y(2)}px` }}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <rect x={PHN.x - PHN.w / 2 + 12} y={PHN.y - PHN.h / 2 + 18} width={PHN.w} height={PHN.h} rx={60} fill={alpha(NB.plum.deep, 0.25)} />
          <rect x={PHN.x - PHN.w / 2} y={PHN.y - PHN.h / 2} width={PHN.w} height={PHN.h} rx={60} fill={NB.violet.deep} />
          <rect x={PHN.x - PHN.w / 2} y={PHN.y - PHN.h / 2} width={PHN.w} height={30} rx={15} fill={NB.violet.base} />
          <rect x={SCRN.x} y={SCRN.y} width={SCRN.w} height={SCRN.h} rx={34} fill={NB.cream.light} />
          <rect x={SCRN.x} y={SCRN.y} width={SCRN.w} height={SCRN.h} rx={34} fill={alpha(NB.mint.light, 0.35)} />
          {/* words */}
          {WORDS.map((w, i) => {
            const ri = READ.indexOf(w);
            const lit = ri >= 0 && ri < landed;
            const justLit = ri >= 0 && ri === landed - 1;
            const base = w.line === 0 ? NB.violet.base : lit ? NB.blue.base : alpha(NB.periwinkle.deep, 0.55);
            return (
              <g key={i}>
                <rect x={w.x} y={LINE_Y(w.line) - (w.line === 0 ? 24 : 17)} width={w.w} height={w.line === 0 ? 48 : 34} rx={17} fill={base} />
                {justLit && <rect x={w.x + 10} y={LINE_Y(w.line) - 11} width={w.w * 0.4} height={8} rx={4} fill={alpha(NB.cream.light, 0.7)} />}
              </g>
            );
          })}
          {/* ghost glide (wrong) */}
          {ghostS > 0.01 && (
            <g transform={`translate(${gx} ${LINE_Y(2)}) scale(${ghostS})`}>
              <circle r={58} fill={alpha(NB.periwinkle.base, 0.25)} stroke={alpha(NB.periwinkle.deep, 0.7)} strokeWidth={7} strokeDasharray="16 12" />
            </g>
          )}
          {/* tap ripples */}
          {taps.map((t, i) => {
            const k = interpolate(frame, [t - 2, t + 18], [0, 1], clamp);
            if (k <= 0 || k >= 1) return null;
            const [tx, ty] = wordC(READ[2 + i + 1]);
            return <circle key={i} cx={tx} cy={ty} r={60 + 70 * k} stroke={NB.cyan.deep} strokeWidth={10 * (1 - k)} fill="none" opacity={1 - k} />;
          })}
          {/* her eye's landing spot */}
          {ringIn.opacity > 0 && (
            <g transform={`translate(${rx} ${ry}) scale(${ringIn.scale * ss.along} ${ringIn.scale * ss.across})`} opacity={ringIn.opacity}>
              <circle r={62} fill={alpha(NB.cyan.base, 0.3)} stroke={NB.cyan.deep} strokeWidth={11} />
              <path d="M-36,-26 Q-22,-44 0,-46" stroke={NB.cream.light} strokeWidth={8} strokeLinecap="round" fill="none" />
            </g>
          )}
          <Mitten x={PHN.x - PHN.w / 2 + 16} y={PHN.y + 300} />
          <Mitten x={PHN.x + PHN.w / 2 - 16} y={PHN.y + 300} flip />
        </svg>
      </AbsoluteFill>
      <Tag text="Not gliding" hue="orchid" at={c.gliding + 4} out={c.hopping - 8} x={1660} y={260} seed={36} size={56} />
      <Tag text="Hopping" hue="aqua" at={c.hopping} x={1660} y={260} seed={37} size={64} />
      <div style={{ position: "absolute", left: 1660, top: 480, transform: "translate(-50%, -50%)" }}>
        <BigNumber from={3} to={3} start={c.three - 4} end={c.three + 10} hue="aqua" size={230} />
      </div>
      <Tag text="per second" hue="aqua" at={c.second2} x={1660} y={660} seed={38} size={56} />
    </AbsoluteFill>
  );
};

/* ─────────────── E · 150,000 jumps a day — more than heartbeats ─────────────── */
const Heart: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const r = NB.red;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M0,120 C-150,20 -150,-110 -60,-110 C-20,-110 0,-80 0,-60 C0,-80 20,-110 60,-110 C150,-110 150,20 0,120Z" fill={r.base} />
        <path d="M0,120 C40,90 120,30 128,-40 C100,30 40,70 0,90Z" fill={shadeOf(r, 0.2)} />
        <path d="M-96,-52 Q-90,-92 -54,-94" stroke={alpha(NB.pink.light, 0.9)} strokeWidth={16} strokeLinecap="round" fill="none" />
        <circle cx={-40} cy={-70} r={9} fill={alpha(NB.cream.light, 0.8)} />
      </g>
    </svg>
  );
};
const ShotE: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s0 = T.DE - PRE;
  // the little eye keeps hopping, ~3 times a second
  const eyeTargets: [number, number][] = [];
  for (let f = s0 + 6, i = 0; f < T.EF; f += 20, i++) eyeTargets.push([f, i % 2 ? -0.8 : 0.8]);
  const eye = useDart(eyeTargets, 0.12);
  const beat = Math.pow(Math.max(0, Math.sin((frame - c.heart) / 7.5)), 10);
  const heartIn = popIn(frame, fps, c.heart - 6);
  const gt = interpolate(frame, [c.more - 4, c.more + 6], [0, 1], clamp);
  const g = useDart([[T.DE + 30, 0.6], [c.heart - 2, 1]]);
  const lookHeart = frame >= c.heart - 2;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.mint.base} 0%, ${mix(NB.mint.light, NB.cream.light, 0.4)} 100%)`, overflow: "hidden" }}>
      <Push s={s0} e={T.EF} to={1.06} ox="55%" oy="45%">
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <ellipse cx={960} cy={950} rx={860} ry={50} fill={alpha(mix(NB.mint.deep, NB.plum.base, 0.3), 0.3)} />
        </svg>
        <AbsoluteFill style={{ transform: `translateY(${microLife(frame, 5).y}px)` }}>
          <EyeBall cx={470} cy={330} r={78} gaze={eye.g} squash={eye.squash} />
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 960, top: 330, transform: "translate(-50%, -50%)" }}>
          <BigNumber from={0} to={150000} start={c.hundred - 6} end={c.jumps2} hue="aqua" size={170} />
        </div>
        {gt > 0 && (
          <div style={{ position: "absolute", left: 1365, top: 330, transform: "translate(-50%, -50%)" }}>
            <BigWord text=">" at={c.more - 4} size={170} shadow={NB.mint.deep} />
          </div>
        )}
        {heartIn.opacity > 0 && (
          <AbsoluteFill style={{ transform: `scale(${heartIn.scale * (1 + 0.07 * beat)})`, transformOrigin: "1650px 330px", opacity: heartIn.opacity }}>
            <Heart x={1650} y={300} s={0.9} />
          </AbsoluteFill>
        )}
        {frame >= c.heart && (
          <div style={{ position: "absolute", left: 1650, top: 520, transform: "translate(-50%, -50%)" }}>
            <BigNumber from={100000} to={100000} start={c.heart + 4} end={c.heart + 20} hue="coral" size={90} />
          </div>
        )}
        <Person {...GIRL} x={300} y={960} size={430} pose={lookHeart ? "point" : "idle"} expression={lookHeart ? "surprised" : "happy"} look={[0.6, -0.4]} pupil={[g.g, -0.5]} eyeSquash={g.squash} seed="girl" />
      </Push>
      <Tag text="Jumps every day" hue="aqua" at={c.day} x={960} y={500} seed={39} size={56} />
      <Tag text="Heartbeats" hue="coral" at={c.beats} x={1650} y={640} seed={40} size={52} />
    </AbsoluteFill>
  );
};

/* ─────────────── F1 · her street: she films with her phone ─────────────── */
const ShotF1: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const filming = frame >= c.problem - 14;
  const swing = spring({ frame: frame - (c.swing - 8), fps, config: SPRINGS.snap });
  const d = useDart([[T.EF + 20, 0.7], [T.EF + 60, -0.5], [c.problem - 10, 0.6]]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${-90 * swing}px)` }}>
        <Push s={T.EF - PRE} e={T.F12} to={1.08} ox="45%" oy="60%">
          <StreetSet />
          <Person {...GIRL} backpack={NB.magenta} x={820 - 40 * swing} y={GROUND + 132} size={480} pose={filming ? "phone" : "idle"} lean={-7 * swing} expression={filming ? "curious" : "happy"} look={filming ? [0.5, 0.2] : [d.g * 0.4, 0]} pupil={filming ? [0.6, 0.3] : [d.g, 0]} eyeSquash={d.squash} hairSwing={-14 * swing} seed="girl" />
        </Push>
      </AbsoluteFill>
      <Tag text="The problem" hue="coral" at={c.problem} x={1380} y={200} seed={41} size={64} />
    </AbsoluteFill>
  );
};

/* ─────────────── F2 · phone POV: swing it fast → blurry mess ─────────────── */
const PH = { x: 960, y: 610, w: 790, h: 476 };
const SCR = { x: 604, y: 410, w: 712, h: 400 };
const ZC = 1.4; // street drawn 1.4× the screen so a swing has room
const M = ((ZC - 1) / 2) * SCR.w * 0.95;
const ShotF2: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const steps: [number, number][] = [[T.F12 - 4, -M], [c.fast - 8, M], [c.you2 - 6, -M]];
  for (let f = c.blurry - 26, i = 0; f < c.blurry + 46; f += 14, i++) steps.push([f, i % 2 ? -M : M]);
  steps.push([c.blurry + 56, 0]);
  const pos = (f: number) => swingPath(steps, f, fps, M);
  const x = pos(frame);
  const v = x - pos(frame - 1);
  const k = Math.min(1, Math.abs(v) / 18);
  const dir = Math.sign(v);
  const sc = (SCR.w / 1920) * ZC;
  const m = microLife(frame, 21);
  const flash = interpolate(frame, [c.blurry - 2, c.blurry + 2, c.blurry + 12], [0, 0.5, 0], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Push s={T.F12} e={T.FG} to={1.05}>
        <StreetSet />
      </Push>
      <AbsoluteFill style={{ background: alpha(NB.violet.base, 0.22) }} />
      <AbsoluteFill style={{ transform: `translate(${-x * 0.35 + m.rot * 3}px, ${m.y * 0.6}px) rotate(${-v * 0.12}deg)`, transformOrigin: `${PH.x}px ${PH.y + 300}px` }}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <rect x={PH.x - PH.w / 2 + 8} y={PH.y - PH.h / 2 + 14} width={PH.w} height={PH.h} rx={52} fill={alpha(NB.plum.deep, 0.25)} />
          <rect x={PH.x - PH.w / 2} y={PH.y - PH.h / 2} width={PH.w} height={PH.h} rx={52} fill={NB.violet.deep} />
          <rect x={PH.x - PH.w / 2} y={PH.y - PH.h / 2} width={PH.w} height={26} rx={13} fill={NB.violet.base} />
        </svg>
        <AbsoluteFill style={{ clipPath: `inset(${SCR.y}px ${1920 - SCR.x - SCR.w}px ${1080 - SCR.y - SCR.h}px ${SCR.x}px round 30px)` }}>
          <AbsoluteFill style={{ background: NB.mint.base }} />
          <div style={{ position: "absolute", left: SCR.x + SCR.w / 2 - (1920 * sc) / 2 + x, top: SCR.y + SCR.h / 2 - (1080 * sc) / 2, width: 1920, height: 1080, transform: `scale(${sc})`, transformOrigin: "0 0" }}>
            {k < 0.15 ? <StreetSet /> : <Mosaic plate="street" cell={32} smear={1 + 5 * k} rowShift={streakRows(dir, k * 2.2, frame)} />}
          </div>
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            {k > 0.15 &&
              [0, 1, 2, 3, 4, 5].map((i) => {
                const y = SCR.y + 50 + i * 62 + ((i * 37) % 20);
                const len = (160 + ((i * 53) % 120)) * k;
                const x0 = SCR.x + 60 + ((i * 131 + frame * 7) % (SCR.w - 200));
                return <path key={i} d={`M${x0},${y} L${x0 + len},${y}`} stroke={alpha(NB.cream.light, 0.75)} strokeWidth={7} strokeLinecap="round" opacity={k} />;
              })}
            {[
              [SCR.x + 30, SCR.y + 30, 1, 1],
              [SCR.x + SCR.w - 30, SCR.y + 30, -1, 1],
              [SCR.x + 30, SCR.y + SCR.h - 30, 1, -1],
              [SCR.x + SCR.w - 30, SCR.y + SCR.h - 30, -1, -1],
            ].map(([cx, cy, sx, sy], i) => (
              <path key={i} d={`M${cx},${cy + 40 * sy} L${cx},${cy} L${cx + 40 * sx},${cy}`} stroke={NB.cream.light} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            ))}
            <circle cx={SCR.x + 60} cy={SCR.y + 60} r={11} fill={NB.red.base} opacity={0.6 + 0.4 * Math.sin(frame / 8)} />
            <rect x={SCR.x} y={SCR.y} width={SCR.w} height={SCR.h} fill={NB.cream.light} opacity={flash} />
          </svg>
        </AbsoluteFill>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <Mitten x={PH.x - PH.w / 2 + 10} y={PH.y + 120} />
          <Mitten x={PH.x + PH.w / 2 - 10} y={PH.y + 120} flip />
        </svg>
      </AbsoluteFill>
      <Tag text="Blurry mess" hue="coral" at={c.blurry} x={960} y={190} seed={42} size={68} />
    </AbsoluteFill>
  );
};

/* ─────────────── G1 · her view: every jump should streak, like a shaky phone video ─────────────── */
const ZG = 1.3;
const MG = ((ZG - 1) / 2) * 1920 * 0.9;
const RING: P = [960, 500];
const ShotG1: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const steps: [number, number][] = [[c.eyesJump + 6, -MG * 0.8], [c.streak - 6, MG * 0.85]];
  const shakyAt = c.shaky - 8;
  const off = (f: number) => {
    let x = swingPath(steps, f, fps, MG * 0.6);
    const sh = interpolate(f, [shakyAt, shakyAt + 12], [0, 1], clamp);
    x += sh * (110 * Math.sin((f - shakyAt) / 4.2) + 60 * Math.sin((f - shakyAt) / 2.6));
    return x;
  };
  const offY = (f: number) => {
    const sh = interpolate(f, [shakyAt, shakyAt + 12], [0, 1], clamp);
    const jolt = 40 * Math.sin(Math.PI * interpolate(f, [c.streak - 6, c.streak + 6], [0, 1], clamp));
    return sh * 26 * Math.sin((f - shakyAt) / 3.3) + jolt;
  };
  const x = off(frame);
  const y = offY(frame);
  const v = x - off(frame - 1);
  const k = Math.min(1, Math.abs(v) / 16);
  const dir = Math.sign(v);
  const ringPop = popIn(frame, fps, T.FG + 8);
  const rec = popIn(frame, fps, c.shaky - 4);
  const push = interpolate(frame, [T.FG - PRE, T.G12], [1, 1.06], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: NB.mint.base }}>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${ZG})`, transformOrigin: "50% 50%" }}>
          {k < 0.12 ? <StreetSet /> : <Mosaic plate="street" cell={32} smear={1 + 6 * k} rowShift={streakRows(dir, k * 2.5, frame)} />}
        </AbsoluteFill>
        {k > 0.12 && (
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const yy = 90 + i * 125 + ((i * 41) % 30);
              const len = (260 + ((i * 71) % 200)) * k;
              const x0 = 80 + ((i * 263 + frame * 11) % 1500);
              return <path key={i} d={`M${x0},${yy} L${x0 + len},${yy}`} stroke={alpha(NB.cream.light, 0.7)} strokeWidth={10} strokeLinecap="round" opacity={k} />;
            })}
          </svg>
        )}
      </AbsoluteFill>
      {/* where her eye points */}
      <svg width={1920} height={1080} style={{ position: "absolute", opacity: ringPop.opacity }}>
        <g transform={`translate(${RING[0]} ${RING[1]}) scale(${ringPop.scale * (1 + 0.2 * k)} ${ringPop.scale * (1 - 0.12 * k)})`}>
          <circle r={132} stroke={alpha(NB.cyan.light, 0.35)} strokeWidth={20} fill="none" />
          <circle r={120} stroke={NB.cyan.light} strokeWidth={7} fill="none" />
        </g>
      </svg>
      {/* shaky phone video: viewfinder + REC */}
      {rec.opacity > 0 && (
        <svg width={1920} height={1080} style={{ position: "absolute", opacity: rec.opacity }}>
          <g transform={`translate(960 540) scale(${0.9 + 0.1 * rec.scale}) translate(-960 -540)`}>
            {[
              [80, 80, 1, 1],
              [1840, 80, -1, 1],
              [80, 1000, 1, -1],
              [1840, 1000, -1, -1],
            ].map(([cx, cy, sx, sy], i) => (
              <path key={i} d={`M${cx},${cy + 90 * sy} L${cx},${cy} L${cx + 90 * sx},${cy}`} stroke={NB.cream.light} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            ))}
            <circle cx={150} cy={150} r={20} fill={NB.red.base} opacity={0.55 + 0.45 * Math.sin(frame / 7)} />
          </g>
        </svg>
      )}
      <Tag text="Should streak" hue="coral" at={c.streak} out={c.shaky - 8} x={1380} y={180} seed={43} size={64} />
      <Tag text="Shaky phone video" hue="coral" at={c.shaky} x={1300} y={180} seed={44} size={64} />
    </AbsoluteFill>
  );
};

/* ─────────────── G2 · it doesn't: where did the blur go? ─────────────── */
const ShotG2: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const d = useDart([[T.G12 + 6, 0.9], [T.G12 + 24, -0.9], [T.G12 + 42, 0.9], [T.G12 + 60, -0.9], [c.where - 6, 0]]);
  const puzzled = frame >= c.blur - 8;
  const q = popIn(frame, fps, c.blur - 4);
  const m = microLife(frame, 12);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Push s={T.G12} e={END} to={1.08} ox="45%" oy="55%">
        <StreetSet />
        <Person {...GIRL} backpack={NB.magenta} x={840} y={GROUND + 132} size={500} pose={puzzled ? "shrug" : "idle"} expression={puzzled ? "surprised" : "curious"} look={[d.g * 0.4, 0]} pupil={[d.g, puzzled ? -0.3 : 0]} eyeSquash={d.squash} seed="girl" />
        {q.opacity > 0 && (
          <div style={{ position: "absolute", left: 1060, top: 360 + m.y, transform: `translate(-50%, -50%) rotate(${m.rot * 3 + 8}deg)` }}>
            <BigWord text="?" at={c.blur - 4} size={300} color={NB.magenta.base} shadow={NB.plum.base} />
          </div>
        )}
      </Push>
      <Tag text="It doesn't" hue="aqua" at={c.doesnt + 4} out={c.where - 6} x={1420} y={200} seed={45} size={64} />
      <Tag text="Where's the blur?" hue="mango" at={c.where} x={1420} y={200} seed={46} size={64} />
    </AbsoluteFill>
  );
};

/* ─────────────── the scene: shots chained by transitions ─────────────── */
const S03: SceneComponent = () => {
  const c: Cues = {
    jump: useCue("jump"),
    jumps: useCue("jumps"),
    saccades: useCue("saccades"),
    fastest: useCue("fastest"),
    movements: useCue("movements"),
    body: useCue("body"),
    make: useCue("can make"),
    whip: useCue("whip"),
    hundreds: useCue("hundreds"),
    degrees: useCue("degrees"),
    second: useCue("per second"),
    land: useCue("land"),
    grab: useCue("grab"),
    snapshot: useCue("snapshot"),
    again: useCue("jump again"),
    reading: useCue("Reading"),
    screen: useCue("screen"),
    gliding: useCue("gliding"),
    line: useCue("the line"),
    hopping: useCue("hopping"),
    tap1: useCue("tap"),
    tap2: useCue("tap", { nth: 2 }),
    tap3: useCue("tap", { nth: 3 }),
    three: useCue("three"),
    second2: useCue("a second"),
    hundred: useCue("a hundred"),
    jumps2: useCue("jumps every"),
    day: useCue("every day"),
    more: useCue("More than"),
    heart: useCue("heart"),
    beats: useCue("beats"),
    problem: useCue("problem"),
    swing: useCue("swing"),
    fast: useCue("that fast"),
    you2: useCue("you get"),
    blurry: useCue("blurry"),
    eyesJump: useCue("eyes jump"),
    streak: useCue("streak"),
    shaky: useCue("shaky"),
    doesnt: useCue("It doesn't"),
    where: useCue("where did"),
    blur: useCue("blur go"),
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
              <IrisWipe
                at={T.CD}
                color={NB.yellow.light}
                x={STACK[0]}
                y={STACK[1]}
                a={<ShotC c={c} />}
                b={
                  <Cut
                    at={T.D12}
                    a={<ShotD1 c={c} />}
                    b={
                      <IrisWipe
                        at={T.DE}
                        color={NB.cyan.light}
                        x={PHN.x}
                        y={LINE_Y(3)}
                        a={<ShotD2 c={c} />}
                        b={
                          <WhipSlide
                            at={T.EF}
                            a={<ShotE c={c} />}
                            b={<Cut at={T.F12} a={<ShotF1 c={c} />} b={<IrisWipe at={T.FG} color={NB.yellow.light} x={PH.x} y={PH.y} a={<ShotF2 c={c} />} b={<Cut at={T.G12} a={<ShotG1 c={c} />} b={<ShotG2 c={c} />} />} />} />}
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
S03.enter = "cut";
export default S03;
