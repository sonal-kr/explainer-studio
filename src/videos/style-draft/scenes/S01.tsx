/**
 * style-draft S01 — 10 s reference for the Neon Cinematic style (.claude/skills/cinematic-style/SKILL.md).
 * Six shots, ~1.6 s each, every shot moves, a different transition at each cut:
 *   A   0–100  orbit flyby over a planet limb, ship with plasma trail      → whip streaks
 *   B 100–200  cockpit framing: You at the window, HUD panels                → hard cut on motion
 *   C 200–290  horizon with aqua streak texture, iris closes on a moon       → iris / match cut on circle
 *   D 290–390  airlock: giant sun porthole, You + Nova, light beam           → light flash
 *   E 390–480  portal swirl, You tumbling, speed lines                       → white-out + glitch cross-cut
 *   F 480–600  HUD planet cut-away on a neon grid
 * Glows are gradients only (no CSS filters) so 4K renders stay fast.
 */
import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame, useVideoConfig, spring } from "remotion";
import { Grain, Nova, SceneComponent, Vignette, You, rnd, rndRange, SPRINGS } from "../../../kit";

// ── Neon Cinematic palette (exact codes from the style guide) ──
const P = {
  void: "#02010E", abyss: "#020424", navyDeep: "#020448", navy: "#0E265B", indigo: "#180665", cobalt: "#124378",
  aquaNeon: "#39E9DF", aquaSoft: "#6BF1D5", aquaMist: "#A3EBDA", aquaElectric: "#56FDFA", teal: "#196A82", tealMid: "#2FB7C6",
  violet: "#4C09A4", violetBright: "#6302D6", violetDeep: "#220479", violetPanel: "#5743C2", magenta: "#AF33D9", magentaHot: "#B825C5",
  plasmaCore: "#FEC935", plasmaGold: "#F9AE3B", plasmaOrange: "#F89E1B", plasmaEmber: "#EB5227", plasmaRed: "#DB1641", plasmaWine: "#BF0E5E", plasmaDeep: "#A00B3A",
  cream: "#EFE6AA", moon: "#EAE8DF", suit: "#93B8A2",
};
const W = 1920;
const H = 1080;
const ease = Easing.bezier(0.45, 0, 0.55, 1);

/** Camera push / pan for one shot (local frames). */
const Push: React.FC<{ dur: number; from?: number; to?: number; x?: [number, number]; y?: [number, number]; rot?: [number, number]; ox?: number; oy?: number; children: React.ReactNode }> = ({
  dur, from = 1, to = 1.1, x = [0, 0], y = [0, 0], rot = [0, 0], ox = 50, oy = 50, children,
}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const s = from + (to - from) * t;
  return (
    <AbsoluteFill style={{ transformOrigin: `${ox}% ${oy}%`, transform: `translate(${x[0] + (x[1] - x[0]) * t}px, ${y[0] + (y[1] - y[0]) * t}px) scale(${s}) rotate(${rot[0] + (rot[1] - rot[0]) * t}deg)` }}>
      {children}
    </AbsoluteFill>
  );
};

/** Centre a kit character (they render from their top-left corner). */
const Center: React.FC<{ x: number; y: number; rotate?: number; scale?: number; children: React.ReactNode }> = ({ x, y, rotate = 0, scale = 1, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${scale})` }}>{children}</div>
);

/** Star dust: dithered speckle (many tiny dots) instead of blur. */
const Dust: React.FC<{ seed: string; n?: number; colors?: string[]; drift?: number; w?: number; h?: number }> = ({ seed, n = 260, colors = [P.moon, P.aquaMist, P.cobalt], drift = 0, w = W, h = H }) => {
  const f = useCurrentFrame();
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      {new Array(n).fill(0).map((_, i) => {
        const big = rnd(`${seed}b${i}`) > 0.93;
        const x = (((rnd(`${seed}x${i}`) * w - f * drift * (0.4 + rnd(`${seed}d${i}`))) % w) + w) % w;
        const tw = 0.55 + 0.45 * Math.sin(f / 9 + i);
        return <circle key={i} cx={x} cy={rnd(`${seed}y${i}`) * h} r={big ? 2.6 : rndRange(`${seed}r${i}`, 0.7, 1.6)} fill={colors[i % colors.length]} opacity={big ? tw : 0.75} />;
      })}
    </svg>
  );
};

/** Big neon planet (night side navy, stepped teal bands, aqua limb + gradient atmosphere halo). */
const NeonPlanet: React.FC<{ id: string; cx: number; cy: number; r: number; spin?: number }> = ({ id, cx, cy, r, spin = 0 }) => {
  const f = useCurrentFrame();
  const bands = new Array(9).fill(0).map((_, i) => ({ y: cy - r + (i + 0.5) * ((2 * r) / 9), h: rndRange(`${id}h${i}`, 0.03, 0.08) * r, c: i % 2 ? P.teal : P.tealMid }));
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <radialGradient id={`${id}atm`} cx={cx} cy={cy} r={r * 1.22} gradientUnits="userSpaceOnUse">
          <stop offset="0.78" stopColor={P.aquaNeon} stopOpacity="0" />
          <stop offset="0.82" stopColor={P.aquaNeon} stopOpacity="0.55" />
          <stop offset="0.9" stopColor={P.aquaNeon} stopOpacity="0.14" />
          <stop offset="1" stopColor={P.aquaNeon} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}body`} cx={cx - r * 0.55} cy={cy - r * 0.6} r={r * 1.7} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={P.aquaSoft} />
          <stop offset="0.28" stopColor={P.aquaSoft} />
          <stop offset="0.29" stopColor={P.tealMid} />
          <stop offset="0.46" stopColor={P.tealMid} />
          <stop offset="0.47" stopColor={P.teal} />
          <stop offset="0.66" stopColor={P.teal} />
          <stop offset="0.67" stopColor={P.navy} />
          <stop offset="1" stopColor={P.navyDeep} />
        </radialGradient>
        <clipPath id={`${id}clip`}><circle cx={cx} cy={cy} r={r} /></clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r * 1.22} fill={`url(#${id}atm)`} />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}body)`} />
      <g clipPath={`url(#${id}clip)`}>
        {bands.map((b, i) => (
          <rect key={i} x={cx - r - 400 + ((f * spin * (i % 3 + 1)) % 400)} y={b.y} width={r * 2 + 800} height={b.h} rx={b.h / 2} fill={b.c} opacity={0.35} />
        ))}
        {new Array(220).fill(0).map((_, i) => (
          <circle key={i} cx={cx - r + rnd(`${id}sx${i}`) * 2 * r} cy={cy - r + rnd(`${id}sy${i}`) * 2 * r} r={rndRange(`${id}sr${i}`, 1.5, 4)} fill={i % 3 ? P.aquaMist : P.navyDeep} opacity={0.35} />
        ))}
        {/* crisp shadow plane (terminator) */}
        <circle cx={cx + r * 0.42} cy={cy + r * 0.38} r={r * 1.02} fill={P.navyDeep} opacity={0.55} />
      </g>
      <circle cx={cx} cy={cy} r={r - 3} fill="none" stroke={P.aquaNeon} strokeWidth={6} strokeDasharray={`${r * 2.2} ${r * 10}`} strokeDashoffset={r * 2.6} strokeLinecap="round" />
    </svg>
  );
};

/** Small ship with a plasma trail (gold → wine fading). */
const Ship: React.FC<{ x: number; y: number; angle: number; scale?: number; trail?: number }> = ({ x, y, angle, scale = 1, trail = 520 }) => {
  const f = useCurrentFrame();
  const flick = 1 + 0.08 * Math.sin(f * 1.7);
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="trail" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={P.plasmaDeep} stopOpacity="0" />
          <stop offset="0.45" stopColor={P.plasmaWine} stopOpacity="0.55" />
          <stop offset="0.8" stopColor={P.plasmaGold} stopOpacity="0.9" />
          <stop offset="1" stopColor={P.plasmaCore} />
        </linearGradient>
        <radialGradient id="eng"><stop offset="0" stopColor={P.cream} /><stop offset="0.35" stopColor={P.plasmaGold} stopOpacity="0.8" /><stop offset="1" stopColor={P.plasmaRed} stopOpacity="0" /></radialGradient>
      </defs>
      <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
        <path d={`M-10,-16 L${-trail * flick},-4 L${-trail * flick},4 L-10,16 Z`} fill="url(#trail)" />
        <path d={`M-10,-7 L${-trail * 0.6 * flick},-1 L${-trail * 0.6 * flick},1 L-10,7 Z`} fill={P.cream} opacity={0.8} />
        <circle cx={-12} cy={0} r={34 * flick} fill="url(#eng)" />
        <path d="M-14,-22 L36,-8 Q58,0 36,8 L-14,22 L-4,0 Z" fill={P.moon} />
        <path d="M-14,0 L36,0 Q58,0 36,8 L-14,22 L-4,0 Z" fill={P.suit} />
        <path d="M10,-6 Q28,-6 34,0 Q28,6 10,6 Z" fill={P.violet} />
        <path d="M14,-4 Q24,-4 28,-1" stroke={P.aquaNeon} strokeWidth={3} fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
};

// ───────────────────────────── Shot A: orbit flyby ─────────────────────────────
const ShotA: React.FC = () => {
  const f = useCurrentFrame();
  const sx = interpolate(f, [0, 100], [-200, 1500], { easing: Easing.out(Easing.quad) });
  const sy = interpolate(f, [0, 100], [760, 330], { easing: Easing.out(Easing.quad) });
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${P.void} 0%, ${P.abyss} 55%, ${P.navyDeep} 100%)` }}>
      <Push dur={100} from={1.04} to={1.16} x={[0, -40]} y={[0, 20]} rot={[-2, 1]} ox={70} oy={70}>
        <Dust seed="A" n={300} drift={1.2} />
        <NeonPlanet id="pA" cx={1450} cy={1650} r={1050} spin={2} />
        <Ship x={sx} y={sy} angle={-17} scale={1.25} trail={620} />
      </Push>
    </AbsoluteFill>
  );
};

// ───────────────────────────── Shot B: cockpit framing ─────────────────────────────
const HudPanel: React.FC<{ x: number; y: number; w: number; h: number; seed: string }> = ({ x, y, w, h, seed }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} rx={14} fill={P.navyDeep} opacity={0.85} />
      <rect width={w} height={h} rx={14} fill="none" stroke={P.aquaNeon} strokeWidth={2.5} opacity={0.8} />
      {new Array(6).fill(0).map((_, i) => {
        const v = 0.3 + 0.7 * Math.abs(Math.sin(f / (11 + i * 3) + rnd(`${seed}${i}`) * 6));
        return <rect key={i} x={16} y={16 + i * ((h - 32) / 6)} width={(w - 32) * v} height={(h - 32) / 6 - 8} rx={4} fill={i % 2 ? P.tealMid : P.aquaNeon} opacity={0.85} />;
      })}
    </g>
  );
};

const ShotB: React.FC = () => {
  const f = useCurrentFrame();
  const sweep = (f * 6) % 360;
  const win = "M330,150 Q330,90 420,80 L1500,80 Q1590,90 1590,150 L1640,640 Q1640,700 1560,700 L360,700 Q280,700 280,640 Z";
  return (
    <AbsoluteFill style={{ background: P.void }}>
      <Push dur={100} from={1.0} to={1.08} x={[30, -30]} ox={55} oy={45}>
        {/* outside the window */}
        <AbsoluteFill style={{ transform: `translateX(${-f * 2}px)` }}>
          <AbsoluteFill style={{ background: `linear-gradient(180deg, ${P.void}, ${P.navyDeep})` }} />
          <Dust seed="B" n={200} drift={2} />
          <NeonPlanet id="pB" cx={1150} cy={1180} r={760} spin={3} />
        </AbsoluteFill>
        {/* cockpit body with window cut-out */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="ckp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={P.violetDeep} />
              <stop offset="0.6" stopColor={P.violet} />
              <stop offset="1" stopColor={P.indigo} />
            </linearGradient>
            <radialGradient id="ckpRim" cx="960" cy="380" r="900" gradientUnits="userSpaceOnUse">
              <stop offset="0.6" stopColor={P.aquaNeon} stopOpacity="0.0" />
              <stop offset="0.75" stopColor={P.aquaNeon} stopOpacity="0.16" />
              <stop offset="1" stopColor={P.aquaNeon} stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d={`M0,0 H${W} V${H} H0 Z ${win}`} fillRule="evenodd" fill="url(#ckp)" />
          <path d={`M0,0 H${W} V${H} H0 Z ${win}`} fillRule="evenodd" fill="url(#ckpRim)" />
          <path d={win} fill="none" stroke={P.violetPanel} strokeWidth={22} />
          <path d={win} fill="none" stroke={P.aquaNeon} strokeWidth={3} opacity={0.75} />
          <path d="M960,80 L960,700" stroke={P.violetPanel} strokeWidth={14} />
          {/* console */}
          <path d="M0,800 Q960,720 1920,800 L1920,1080 L0,1080 Z" fill={P.violetDeep} />
          <path d="M0,800 Q960,720 1920,800" stroke={P.violetPanel} strokeWidth={6} fill="none" />
          <HudPanel x={760} y={820} w={300} h={170} seed="h1" />
          <HudPanel x={1500} y={840} w={260} h={150} seed="h2" />
          {/* radar */}
          <g transform="translate(1260 905)">
            <circle r={78} fill={P.navyDeep} stroke={P.aquaNeon} strokeWidth={2.5} />
            <circle r={50} fill="none" stroke={P.teal} strokeWidth={2} />
            <circle r={22} fill="none" stroke={P.teal} strokeWidth={2} />
            <path d={`M0,0 L${78 * Math.cos((sweep * Math.PI) / 180)},${78 * Math.sin((sweep * Math.PI) / 180)}`} stroke={P.aquaElectric} strokeWidth={4} />
            <circle cx={30} cy={-24} r={6} fill={P.plasmaGold} opacity={0.5 + 0.5 * Math.sin(f / 5)} />
          </g>
          {/* blinking console lights */}
          {new Array(10).fill(0).map((_, i) => (
            <circle key={i} cx={1110 + i * 26} cy={1010} r={6} fill={i % 3 ? P.aquaNeon : P.plasmaGold} opacity={(Math.floor(f / 8 + i * 1.7) % 3) ? 0.9 : 0.2} />
          ))}
        </svg>
        {/* You at the window, lit by the planet */}
        <Center x={430} y={820} rotate={-4}>
          <You size={620} suit="space" pose="idle" expression="curious" look={[1, -0.4]} rim={P.aquaNeon} ground={false} seed="cockpit" />
        </Center>
      </Push>
    </AbsoluteFill>
  );
};

// ───────────────────────────── Shot C: horizon + iris ─────────────────────────────
const ShotC: React.FC = () => {
  const f = useCurrentFrame();
  const rows = 26;
  const iris = interpolate(f, [58, 90], [1400, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const moon = { x: 1290, y: 300 };
  return (
    <AbsoluteFill style={{ background: P.void }}>
      <Push dur={90} from={1.0} to={1.25} ox={(moon.x / W) * 100} oy={(moon.y / H) * 100} rot={[3, 0]}>
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${P.void} 0%, ${P.navyDeep} 45%, ${P.indigo} 58%)` }} />
        <Dust seed="C" n={160} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <radialGradient id="moonG" cx="0.35" cy="0.35" r="0.8"><stop offset="0" stopColor={P.moon} /><stop offset="0.5" stopColor={P.aquaMist} /><stop offset="1" stopColor={P.tealMid} /></radialGradient>
            <radialGradient id="moonH"><stop offset="0.45" stopColor={P.aquaNeon} stopOpacity="0.4" /><stop offset="1" stopColor={P.aquaNeon} stopOpacity="0" /></radialGradient>
            <linearGradient id="horizon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.aquaSoft} /><stop offset="0.08" stopColor={P.tealMid} /><stop offset="0.4" stopColor={P.teal} /><stop offset="1" stopColor={P.navy} /></linearGradient>
          </defs>
          <circle cx={moon.x} cy={moon.y} r={170} fill="url(#moonH)" />
          <circle cx={moon.x} cy={moon.y} r={80} fill="url(#moonG)" />
          <circle cx={moon.x + 22} cy={moon.y + 18} r={80} fill={P.navy} opacity={0.35} clipPath="none" />
          {/* curved horizon */}
          <path d="M-200,640 Q960,520 2120,640 L2120,1200 L-200,1200 Z" fill="url(#horizon)" />
          <path d="M-200,640 Q960,520 2120,640" stroke={P.aquaNeon} strokeWidth={5} fill="none" />
          <path d="M-200,630 Q960,505 2120,630" stroke={P.aquaNeon} strokeWidth={26} fill="none" opacity={0.15} />
          {/* scrolling aqua streak texture, thicker towards camera */}
          {new Array(rows).fill(0).map((_, i) => {
            const t = i / rows;
            const y = 640 + Math.pow(t, 1.6) * 460;
            const th = 2 + t * 14;
            const speed = 4 + t * 34;
            return new Array(5).fill(0).map((__, j) => {
              const len = rndRange(`c${i}${j}`, 120, 480) * (0.5 + t);
              const x = ((((rnd(`cx${i}${j}`) * 2600 - f * speed) % 2600) + 2600) % 2600) - 340;
              return <rect key={`${i}-${j}`} x={x} y={y} width={len} height={th} rx={th / 2} fill={j % 2 ? P.aquaMist : P.aquaNeon} opacity={0.25 + 0.5 * (1 - t)} />;
            });
          })}
        </svg>
        <Ship x={interpolate(f, [0, 90], [300, 1150])} y={interpolate(f, [0, 90], [560, 360])} angle={-12} scale={0.45} trail={300} />
      </Push>
      {/* iris closing on the moon */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={`M0,0 H${W} V${H} H0 Z M${moon.x - iris},${moon.y} a${iris},${iris} 0 1,0 ${iris * 2},0 a${iris},${iris} 0 1,0 ${-iris * 2},0`} fillRule="evenodd" fill={P.void} />
        {iris > 0 && iris < 1400 && <circle cx={moon.x} cy={moon.y} r={iris} fill="none" stroke={P.aquaNeon} strokeWidth={5} />}
      </svg>
    </AbsoluteFill>
  );
};

// ───────────────────────────── Shot D: sun airlock ─────────────────────────────
const ShotD: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const open = interpolate(f, [0, 22], [0, 1500], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const beam = spring({ frame: f - 52, fps, config: SPRINGS.snappy });
  const flash = interpolate(f, [84, 92, 100], [0, 1, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pc = { x: 1000, y: 500 };
  const rings = [
    { r: 360, c: P.plasmaWine }, { r: 320, c: P.plasmaRed }, { r: 270, c: P.plasmaEmber }, { r: 220, c: P.plasmaOrange },
    { r: 165, c: P.plasmaGold }, { r: 110, c: P.plasmaCore }, { r: 55, c: P.cream },
  ];
  return (
    <AbsoluteFill style={{ background: P.void }}>
      <Push dur={100} from={1.0} to={1.12} ox={(pc.x / W) * 100} oy={(pc.y / H) * 100} rot={[-1.5, 1.5]}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={P.violet} /><stop offset="1" stopColor={P.violetDeep} /></linearGradient>
            <radialGradient id="sunHalo" cx={pc.x} cy={pc.y} r={900} gradientUnits="userSpaceOnUse">
              <stop offset="0.35" stopColor={P.plasmaGold} stopOpacity="0.45" /><stop offset="0.6" stopColor={P.plasmaWine} stopOpacity="0.18" /><stop offset="1" stopColor={P.plasmaWine} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={P.cream} stopOpacity="0.9" /><stop offset="1" stopColor={P.plasmaGold} stopOpacity="0" /></linearGradient>
            <clipPath id="port"><circle cx={pc.x} cy={pc.y} r={370} /></clipPath>
          </defs>
          <rect width={W} height={H} fill="url(#wall)" />
          {/* panel seams + rivets */}
          {[260, 560, 1460, 1760].map((x, i) => <rect key={i} x={x} y={0} width={10} height={H} fill={P.violetDeep} />)}
          {[180, 900].map((y, i) => <rect key={i} x={0} y={y} width={W} height={8} fill={P.violetDeep} />)}
          {new Array(24).fill(0).map((_, i) => <circle key={i} cx={120 + (i % 12) * 150} cy={i < 12 ? 150 : 940} r={7} fill={P.violetPanel} />)}
          <rect width={W} height={H} fill="url(#sunHalo)" />
          {/* porthole frame */}
          <circle cx={pc.x} cy={pc.y} r={430} fill={P.violetDeep} />
          <circle cx={pc.x} cy={pc.y} r={415} fill={P.violetPanel} />
          <circle cx={pc.x} cy={pc.y} r={390} fill={P.indigo} />
          {new Array(12).fill(0).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <circle key={i} cx={pc.x + 402 * Math.cos(a)} cy={pc.y + 402 * Math.sin(a)} r={8} fill={P.violet} />;
          })}
          {/* the sun: concentric stepped rings, breathing */}
          <g clipPath="url(#port)">
            <rect x={pc.x - 400} y={pc.y - 400} width={800} height={800} fill={P.plasmaDeep} />
            {rings.map((g, i) => (
              <circle key={i} cx={pc.x + Math.sin(f / 14 + i) * 6} cy={pc.y + Math.cos(f / 17 + i) * 6} r={g.r * (1 + 0.025 * Math.sin(f / 9 + i * 0.8))} fill={g.c} />
            ))}
            {new Array(40).fill(0).map((_, i) => {
              const a = rnd(`fl${i}`) * Math.PI * 2 + f / 120;
              const rr = rndRange(`fr${i}`, 120, 340);
              return <circle key={i} cx={pc.x + rr * Math.cos(a)} cy={pc.y + rr * Math.sin(a)} r={rndRange(`fz${i}`, 3, 9)} fill={P.plasmaCore} opacity={0.5} />;
            })}
          </g>
          <circle cx={pc.x} cy={pc.y} r={372} fill="none" stroke={P.plasmaCore} strokeWidth={4} opacity={0.7} />
          {/* light beam into the room */}
          <path d={`M${pc.x - 40},${pc.y - 30} L${pc.x + 60},${pc.y + 30} L${pc.x - 1100 * beam},${pc.y + 520 * beam} L${pc.x - 1100 * beam},${pc.y + 80 * beam} Z`} fill="url(#beam)" opacity={0.6 * Math.min(1, beam)} />
        </svg>
        <Center x={interpolate(f, [0, 100], [470, 520])} y={640 + Math.sin(f / 16) * 14} rotate={-14 + Math.sin(f / 20) * 4}>
          <You size={520} suit="space" pose="float" expression={f > 52 ? "shocked" : "curious"} look={[1, -0.3]} rim={P.plasmaGold} ground={false} seed="airlock" />
        </Center>
        <Center x={1560} y={760 + Math.sin(f / 13) * 18}>
          <Nova size={230} emotion="wow" pose="point" look={[-1, -0.6]} />
        </Center>
      </Push>
      {/* iris opening (match cut from the moon) */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={`M0,0 H${W} V${H} H0 Z M${pc.x - open},${pc.y} a${open},${open} 0 1,0 ${open * 2},0 a${open},${open} 0 1,0 ${-open * 2},0`} fillRule="evenodd" fill={P.void} />
      </svg>
      <AbsoluteFill style={{ background: P.cream, opacity: flash }} />
    </AbsoluteFill>
  );
};

// ───────────────────────────── Shot E: portal swirl ─────────────────────────────
const ShotE: React.FC = () => {
  const f = useCurrentFrame();
  const c = { x: 960, y: 540 };
  const zoom = interpolate(f, [0, 90], [1, 2.6], { easing: Easing.in(Easing.quad) });
  const white = interpolate(f, [72, 90], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cols = [P.indigo, P.violet, P.violetBright, P.magenta, P.magentaHot, P.moon];
  const arms = 6;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${P.moon} 0%, ${P.magenta} 18%, ${P.violet} 42%, ${P.indigo} 70%, ${P.void} 100%)` }}>
      <AbsoluteFill style={{ transform: `scale(${zoom}) rotate(${f * 1.4}deg)`, transformOrigin: "50% 50%" }}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* spiral arms */}
          {new Array(arms).fill(0).map((_, a) => {
            const pts: string[] = [];
            for (let k = 0; k <= 60; k++) {
              const t = k / 60;
              const ang = (a / arms) * Math.PI * 2 + t * Math.PI * 3.2;
              const rr = 20 + t * 1250;
              pts.push(`${c.x + rr * Math.cos(ang)},${c.y + rr * Math.sin(ang)}`);
            }
            return <polyline key={a} points={pts.join(" ")} fill="none" stroke={cols[(a % 3) + 2]} strokeWidth={70} strokeLinecap="round" opacity={0.55} />;
          })}
          {new Array(arms).fill(0).map((_, a) => {
            const pts: string[] = [];
            for (let k = 0; k <= 60; k++) {
              const t = k / 60;
              const ang = (a / arms) * Math.PI * 2 + 0.35 + t * Math.PI * 3.2;
              const rr = 20 + t * 1250;
              pts.push(`${c.x + rr * Math.cos(ang)},${c.y + rr * Math.sin(ang)}`);
            }
            return <polyline key={a} points={pts.join(" ")} fill="none" stroke={P.moon} strokeWidth={10} strokeLinecap="round" opacity={0.6} />;
          })}
          {/* rings */}
          {[140, 260, 420, 620].map((r, i) => (
            <circle key={i} cx={c.x} cy={c.y} r={r} fill="none" stroke={cols[5 - i]} strokeWidth={6} strokeDasharray="40 30" opacity={0.6} />
          ))}
        </svg>
      </AbsoluteFill>
      {/* magenta speed lines streaming outward */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {new Array(46).fill(0).map((_, i) => {
          const a = rnd(`sl${i}`) * Math.PI * 2;
          const p = ((f * rndRange(`sv${i}`, 0.018, 0.04) + rnd(`sp${i}`)) % 1);
          const r0 = 120 + p * 1100;
          const len = 60 + p * 340;
          return <line key={i} x1={c.x + r0 * Math.cos(a)} y1={c.y + r0 * Math.sin(a)} x2={c.x + (r0 + len) * Math.cos(a)} y2={c.y + (r0 + len) * Math.sin(a)} stroke={i % 4 ? P.magentaHot : P.moon} strokeWidth={3 + p * 7} strokeLinecap="round" opacity={0.8} />;
        })}
      </svg>
      <Center x={interpolate(f, [0, 90], [700, 960])} y={interpolate(f, [0, 90], [700, 540])} rotate={f * 7} scale={interpolate(f, [0, 90], [1, 0.15], { easing: Easing.in(Easing.quad) })}>
        <You size={460} suit="space" pose="float" expression="shocked" rim={P.magentaHot} ground={false} seed="portal" />
      </Center>
      <AbsoluteFill style={{ background: P.moon, opacity: white }} />
    </AbsoluteFill>
  );
};

// ───────────────────────────── Shot F: glitch cross-cut → HUD cut-away ─────────────────────────────
const HudPlanet: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = { x: 960, y: 500 };
  const R = 300;
  const layers = [
    { r: 1.0, c: P.tealMid, label: "CRUST" },
    { r: 0.86, c: P.plasmaGold, label: "MANTLE" },
    { r: 0.52, c: P.plasmaEmber, label: "OUTER CORE" },
    { r: 0.26, c: P.cream, label: "INNER CORE" },
  ];
  const pop = (i: number) => spring({ frame: f - 14 - i * 12, fps, config: SPRINGS.pop });
  const scanY = c.y - R + (((f - 10) * 7) % (2 * R + 80));
  const wedge = (r: number, a0: number, a1: number) => {
    const p = (a: number) => `${c.x + r * Math.cos(a)},${c.y + r * Math.sin(a)}`;
    return `M${c.x},${c.y} L${p(a0)} A${r},${r} 0 0,1 ${p(a1)} Z`;
  };
  const a0 = -Math.PI / 2;
  const a1 = 0;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${P.void} 0%, ${P.abyss} 60%, ${P.navyDeep} 100%)` }}>
      <Push dur={120} from={1.02} to={1.14} rot={[0, -1.5]} ox={50} oy={46}>
        <Dust seed="F" n={140} colors={[P.aquaMist, P.cobalt]} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <radialGradient id="hudHalo" cx={c.x} cy={c.y} r={R * 1.6} gradientUnits="userSpaceOnUse">
              <stop offset="0.55" stopColor={P.aquaNeon} stopOpacity="0.28" /><stop offset="1" stopColor={P.aquaNeon} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="hudBody" cx={c.x - R * 0.4} cy={c.y - R * 0.45} r={R * 1.6} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={P.aquaSoft} /><stop offset="0.35" stopColor={P.tealMid} /><stop offset="0.36" stopColor={P.teal} /><stop offset="0.7" stopColor={P.teal} /><stop offset="0.71" stopColor={P.navy} />
            </radialGradient>
            <linearGradient id="grid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.aquaNeon} stopOpacity="0" /><stop offset="1" stopColor={P.aquaNeon} stopOpacity="0.7" /></linearGradient>
          </defs>
          {/* perspective grid floor */}
          <g stroke="url(#grid)" strokeWidth={2.5}>
            {new Array(25).fill(0).map((_, i) => <line key={i} x1={c.x + (i - 12) * 24} y1={760} x2={c.x + (i - 12) * 260} y2={H + 40} />)}
            {new Array(9).fill(0).map((_, i) => {
              const t = ((i + (f / 30) % 1) / 9);
              const y = 760 + Math.pow(t, 2) * 360;
              return <line key={`h${i}`} x1={0} y1={y} x2={W} y2={y} />;
            })}
          </g>
          <ellipse cx={c.x} cy={830} rx={R * 1.15} ry={46} fill={P.aquaNeon} opacity={0.14} />
          <ellipse cx={c.x} cy={830} rx={R * 1.15} ry={46} fill="none" stroke={P.aquaNeon} strokeWidth={3} opacity={0.6} />
          <circle cx={c.x} cy={c.y} r={R * 1.6} fill="url(#hudHalo)" />
          {/* planet body */}
          <circle cx={c.x} cy={c.y} r={R} fill="url(#hudBody)" />
          {new Array(90).fill(0).map((_, i) => {
            const a = rnd(`hp${i}`) * Math.PI * 2;
            const rr = Math.sqrt(rnd(`hr${i}`)) * R * 0.95;
            return <circle key={i} cx={c.x + rr * Math.cos(a)} cy={c.y + rr * Math.sin(a)} r={2.4} fill={P.aquaMist} opacity={0.35} />;
          })}
          {/* cut-away wedge: layers pop in from the outside */}
          <path d={wedge(R + 2, a0, a1)} fill={P.void} />
          {layers.map((l, i) => {
            const s = pop(i);
            return <path key={i} d={wedge(R * l.r * Math.min(1, s), a0, a1)} fill={l.c} opacity={Math.min(1, s * 1.5)} />;
          })}
          {/* crisp shadow plane inside the cut */}
          <path d={wedge(R, a0, a0 + 0.22)} fill={P.plasmaWine} opacity={0.35} />
          <circle cx={c.x} cy={c.y} r={R} fill="none" stroke={P.aquaNeon} strokeWidth={4} opacity={0.85} />
          {/* layer callout ticks */}
          {layers.map((l, i) => {
            const s = Math.min(1, pop(i));
            const rr = R * (l.r - 0.07);
            const a = -Math.PI / 4;
            const x0 = c.x + rr * Math.cos(a);
            const y0 = c.y + rr * Math.sin(a);
            const yL = c.y - 230 + i * 70;
            return (
              <g key={i} opacity={s}>
                <circle cx={x0} cy={y0} r={6} fill={P.moon} />
                <path d={`M${x0},${y0} L${c.x + 380},${yL} L${c.x + 380 + 120 * s},${yL}`} stroke={P.aquaNeon} strokeWidth={2.5} fill="none" />
                <text x={c.x + 392} y={yL - 10} fill={P.aquaMist} fontFamily="'DejaVu Sans Mono', monospace" fontSize={22} letterSpacing={3}>{l.label}</text>
              </g>
            );
          })}
          {/* scan line */}
          <rect x={c.x - R - 40} y={scanY} width={2 * R + 80} height={4} fill={P.aquaElectric} opacity={0.8} />
          <rect x={c.x - R - 40} y={scanY - 30} width={2 * R + 80} height={30} fill={P.aquaElectric} opacity={0.08} />
          {/* HUD brackets + label */}
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
            <path key={i} d={`M${c.x + sx * 400},${c.y + sy * 360 - sy * 60} L${c.x + sx * 400},${c.y + sy * 360} L${c.x + sx * 400 - sx * 60},${c.y + sy * 360}`} stroke={P.aquaNeon} strokeWidth={5} fill="none" strokeLinecap="round" />
          ))}
          <text x={120} y={120} fill={P.aquaNeon} fontFamily="'DejaVu Sans Mono', monospace" fontSize={28} letterSpacing={5}>SCAN 01 · CORE</text>
          <rect x={120} y={138} width={interpolate(f, [0, 100], [0, 300], { extrapolateRight: "clamp" })} height={4} fill={P.plasmaGold} />
        </svg>
      </Push>
    </AbsoluteFill>
  );
};

/** Glitch cross-cut: horizontal slices of the incoming shot, offset in x, with colour bands. */
const Glitch: React.FC<{ until: number; children: React.ReactNode }> = ({ until, children }) => {
  const f = useCurrentFrame();
  if (f >= until) return <>{children}</>;
  const slices = 14;
  const k = Math.floor(f / 2);
  return (
    <AbsoluteFill style={{ background: P.void }}>
      {new Array(slices).fill(0).map((_, i) => {
        const top = (i / slices) * 100;
        const off = (rnd(`g${k}-${i}`) - 0.5) * 260 * (1 - f / until);
        return (
          <AbsoluteFill key={i} style={{ clipPath: `inset(${top}% 0 ${100 - top - 100 / slices}% 0)`, transform: `translateX(${off}px)` }}>
            {children}
          </AbsoluteFill>
        );
      })}
      {new Array(5).fill(0).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: rnd(`gb${k}-${i}`) * H, height: rndRange(`gh${k}-${i}`, 6, 40), background: [P.magentaHot, P.aquaElectric, P.cream, P.violetBright, P.plasmaRed][i], opacity: 0.55, transform: `translateX(${(rnd(`gx${k}-${i}`) - 0.5) * 300}px)` }} />
      ))}
    </AbsoluteFill>
  );
};

/** Whip streaks over a cut (diagonal light lines). */
const Whip: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = f / dur;
  const a = Math.sin(Math.PI * Math.min(1, t));
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <g transform="rotate(-22 960 540)" opacity={a}>
        {new Array(30).fill(0).map((_, i) => {
          const y = -300 + rnd(`w${i}`) * 1700;
          const len = rndRange(`wl${i}`, 400, 1400);
          const x = -1600 + t * 4200 + rnd(`wx${i}`) * 800;
          return <rect key={i} x={x} y={y} width={len} height={rndRange(`wh${i}`, 3, 22)} rx={10} fill={i % 3 ? P.aquaElectric : P.plasmaGold} opacity={0.75} />;
        })}
      </g>
    </svg>
  );
};

const S01: SceneComponent = () => (
  <AbsoluteFill style={{ background: P.void }}>
    <Sequence durationInFrames={100}><ShotA /></Sequence>
    <Sequence from={100} durationInFrames={100}><ShotB /></Sequence>
    <Sequence from={92} durationInFrames={16}><Whip dur={16} /></Sequence>
    <Sequence from={200} durationInFrames={90}><ShotC /></Sequence>
    <Sequence from={290} durationInFrames={100}><ShotD /></Sequence>
    <Sequence from={390} durationInFrames={90}><ShotE /></Sequence>
    <Sequence from={480} durationInFrames={120}>
      <Glitch until={14}><HudPlanet /></Glitch>
    </Sequence>
    <Vignette strength={0.5} color={P.void} />
    <Grain opacity={0.06} />
  </AbsoluteFill>
);
S01.enter = "cut";
export default S01;
