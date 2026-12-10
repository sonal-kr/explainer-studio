/**
 * YouTube channel banner for "Distilled" (2560×1440, house style v3).
 *   npm run stills -- Channel-Banner --frames 0 --scale 1      → copy to art/channel/banner.jpg
 *   npm run stills -- Channel-Banner-Guides --frames 0 --scale 0.5   (safe zones drawn on top, for checking)
 * YouTube crops: TV = whole image · desktop = 2560×423 band in the middle · phone = 1546×423 centre (SAFE).
 * Logo + name live inside SAFE; space (left) and medicine (right) live in the desktop band; TV gets stars.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { alpha, FONT, mix, NB, shadeOf } from "../kit/theme";
import { Grain } from "../kit/atmosphere";
import { rnd } from "../kit/motion";

export const BW = 2560;
export const BH = 1440;
const SAFE = { x: 507, y: 508, w: 1546, h: 423 };
const CY = BH / 2;

/* ───────────── background: deep blue (space) → violet → magenta (body), light at the centre ───────────── */
const Sky: React.FC = () => {
  const stars = new Array(170).fill(0).map((_, i) => ({
    x: rnd(`sx${i}`) * BW,
    y: rnd(`sy${i}`) * BH,
    r: 1.5 + rnd(`sr${i}`) ** 3 * 4.5,
    o: 0.35 + rnd(`so${i}`) * 0.6,
  }));
  const sparkles = new Array(14).fill(0).map((_, i) => ({ x: 120 + rnd(`kx${i}`) * (BW - 240), y: 80 + rnd(`ky${i}`) * (BH - 160), s: 10 + rnd(`ks${i}`) * 14 }));
  return (
    <svg width={BW} height={BH} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id="bgH" x1="0" y1="0" x2={BW} y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={NB.blue.deep} />
          <stop offset="0.5" stopColor={NB.violet.base} />
          <stop offset="1" stopColor={mix(NB.magenta.deep, NB.violet.deep, 0.25)} />
        </linearGradient>
        <linearGradient id="bgV" x1="0" y1="0" x2="0" y2={BH} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={alpha(NB.night, 0.6)} />
          <stop offset="0.36" stopColor={alpha(NB.night, 0)} />
          <stop offset="0.64" stopColor={alpha(NB.night, 0)} />
          <stop offset="1" stopColor={alpha(NB.night, 0.6)} />
        </linearGradient>
        <radialGradient id="core" cx={BW / 2} cy={CY} r="980" gradientUnits="userSpaceOnUse" gradientTransform={`translate(${BW / 2} ${CY}) scale(1 0.55) translate(${-BW / 2} ${-CY})`}>
          <stop offset="0" stopColor={alpha(NB.lilac.light, 0.55)} />
          <stop offset="0.45" stopColor={alpha(NB.lilac.base, 0.22)} />
          <stop offset="1" stopColor={alpha(NB.lilac.base, 0)} />
        </radialGradient>
      </defs>
      <rect width={BW} height={BH} fill="url(#bgH)" />
      <rect width={BW} height={BH} fill="url(#core)" />
      <rect width={BW} height={BH} fill="url(#bgV)" />
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={alpha(i % 9 === 0 ? NB.yellow.light : i % 7 === 0 ? NB.cyan.light : NB.cream.light, s.o)} />
      ))}
      {sparkles.map((k, i) => (
        <path key={`k${i}`} d={`M${k.x},${k.y - k.s} Q${k.x},${k.y} ${k.x + k.s},${k.y} Q${k.x},${k.y} ${k.x},${k.y + k.s} Q${k.x},${k.y} ${k.x - k.s},${k.y} Q${k.x},${k.y} ${k.x},${k.y - k.s}Z`} fill={alpha(NB.cream.light, 0.85)} />
      ))}
    </svg>
  );
};

/* ───────────── left: space (ringed planet + moons) ───────────── */
const SpaceSide: React.FC = () => {
  const p = { x: 215, y: CY + 10, r: 190 };
  const t = NB.orange;
  const ring = (half: "back" | "front") => (
    <g clipPath={`url(#ring-${half})`} transform={`rotate(-16 ${p.x} ${p.y})`}>
      <ellipse cx={p.x} cy={p.y} rx={p.r * 1.85} ry={p.r * 0.42} fill="none" stroke={alpha(NB.lilac.light, 0.9)} strokeWidth={30} />
      <ellipse cx={p.x} cy={p.y} rx={p.r * 1.62} ry={p.r * 0.36} fill="none" stroke={alpha(NB.yellow.light, 0.75)} strokeWidth={14} />
      <ellipse cx={p.x} cy={p.y} rx={p.r * 2.02} ry={p.r * 0.47} fill="none" stroke={alpha(NB.lilac.base, 0.55)} strokeWidth={8} />
    </g>
  );
  return (
    <svg width={BW} height={BH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <clipPath id="planet">
          <circle cx={p.x} cy={p.y} r={p.r} />
        </clipPath>
        <clipPath id="ring-back">
          <rect x={p.x - 600} y={p.y - 600} width={1200} height={600} transform={`rotate(-16 ${p.x} ${p.y})`} />
        </clipPath>
        <clipPath id="ring-front">
          <rect x={p.x - 600} y={p.y} width={1200} height={600} transform={`rotate(-16 ${p.x} ${p.y})`} />
        </clipPath>
        <radialGradient id="pglow" cx={p.x} cy={p.y} r={p.r * 1.8} gradientUnits="userSpaceOnUse">
          <stop offset="0.5" stopColor={alpha(NB.orange.light, 0.35)} />
          <stop offset="1" stopColor={alpha(NB.orange.light, 0)} />
        </radialGradient>
      </defs>
      <circle cx={p.x} cy={p.y} r={p.r * 1.8} fill="url(#pglow)" />
      {ring("back")}
      {/* planet: shadow base, lit plane toward the centre light, bands, highlight */}
      <circle cx={p.x} cy={p.y} r={p.r} fill={shadeOf(t, 0.2)} />
      <g clipPath="url(#planet)">
        <circle cx={p.x + p.r * 0.22} cy={p.y - p.r * 0.12} r={p.r * 0.98} fill={t.base} />
        <g transform={`rotate(-16 ${p.x} ${p.y})`}>
          <rect x={p.x - 300} y={p.y - 120} width={600} height={34} fill={alpha(NB.yellow.base, 0.7)} />
          <rect x={p.x - 300} y={p.y - 66} width={600} height={18} fill={alpha(t.deep, 0.55)} />
          <rect x={p.x - 300} y={p.y - 20} width={600} height={56} fill={alpha(NB.yellow.light, 0.45)} />
          <rect x={p.x - 300} y={p.y + 60} width={600} height={26} fill={alpha(t.deep, 0.5)} />
          <rect x={p.x - 300} y={p.y + 110} width={600} height={40} fill={alpha(NB.orange.light, 0.6)} />
          <ellipse cx={p.x + 70} cy={p.y + 72} rx={38} ry={18} fill={NB.red.base} />
          <ellipse cx={p.x + 76} cy={p.y + 68} rx={18} ry={8} fill={alpha(NB.red.light, 0.8)} />
        </g>
      </g>
      <path d={`M${p.x + p.r * 0.2},${p.y - p.r * 0.85} Q${p.x + p.r * 0.7},${p.y - p.r * 0.65} ${p.x + p.r * 0.85},${p.y - p.r * 0.2}`} stroke={alpha(NB.cream.light, 0.7)} strokeWidth={14} strokeLinecap="round" fill="none" />
      {ring("front")}
      {/* moons */}
      {[
        { x: 70, y: CY - 170, r: 20, t: NB.lilac },
      ].map((m, i) => (
        <g key={i}>
          <circle cx={m.x} cy={m.y} r={m.r} fill={shadeOf(m.t, 0.2)} />
          <circle cx={m.x + m.r * 0.2} cy={m.y - m.r * 0.15} r={m.r * 0.86} fill={m.t.base} />
          <circle cx={m.x - m.r * 0.2} cy={m.y + m.r * 0.25} r={m.r * 0.22} fill={alpha(m.t.deep, 0.6)} />
          <circle cx={m.x + m.r * 0.35} cy={m.y - m.r * 0.05} r={m.r * 0.14} fill={alpha(m.t.deep, 0.6)} />
          <path d={`M${m.x - m.r * 0.1},${m.y - m.r * 0.65} Q${m.x + m.r * 0.4},${m.y - m.r * 0.6} ${m.x + m.r * 0.6},${m.y - m.r * 0.2}`} stroke={alpha(NB.cream.light, 0.7)} strokeWidth={Math.max(3, m.r * 0.16)} strokeLinecap="round" fill="none" />
        </g>
      ))}
      {/* satellite (technology) */}
      <g transform={`translate(392 ${CY - 176}) rotate(-18) scale(0.78)`}>
        <rect x={-6} y={-46} width={12} height={92} rx={4} fill={NB.lilac.deep} />
        {[-1, 1].map((sd) => (
          <g key={sd} transform={`translate(${sd * 58} 0)`}>
            <rect x={-40} y={-22} width={80} height={44} rx={6} fill={NB.blue.deep} />
            <rect x={-40} y={-22} width={80} height={20} rx={6} fill={NB.blue.base} />
            {[-20, 0, 20].map((gx) => <rect key={gx} x={gx - 1.5} y={-22} width={3} height={44} fill={alpha(NB.cyan.light, 0.55)} />)}
            <rect x={-40} y={-1.5} width={80} height={3} fill={alpha(NB.cyan.light, 0.55)} />
          </g>
        ))}
        <rect x={-24} y={-28} width={48} height={56} rx={10} fill={NB.yellow.deep} />
        <rect x={-24} y={-28} width={30} height={56} rx={10} fill={NB.yellow.base} />
        <path d="M-12,-18 L-12,8" stroke={alpha(NB.cream.light, 0.8)} strokeWidth={6} strokeLinecap="round" />
        <rect x={-3} y={-58} width={6} height={30} fill={NB.lilac.base} />
        <circle cx={0} cy={-60} r={9} fill={NB.red.base} />
      </g>
      {/* a comet streak */}
      <path d={`M150,${CY + 300} L420,${CY + 205}`} stroke={alpha(NB.cyan.light, 0.35)} strokeWidth={10} strokeLinecap="round" />
      <circle cx={424} cy={CY + 204} r={9} fill={NB.cream.light} />
    </svg>
  );
};

/* ───────────── right: medicine (DNA helix + blood cells) ───────────── */
const BodySide: React.FC = () => {
  const a: [number, number] = [2140, CY + 420];
  const b: [number, number] = [2520, CY - 430];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const n = [-d[1], d[0]];
  const A = 78;
  const turns = 3.2;
  const pts = new Array(Math.floor(L / 5)).fill(0).map((_, i) => {
    const s = i * 5;
    const ph = (s / L) * turns * Math.PI * 2;
    const c = [a[0] + d[0] * s, a[1] + d[1] * s];
    const o = Math.sin(ph) * A;
    return { s, A: [c[0] + n[0] * o, c[1] + n[1] * o], B: [c[0] - n[0] * o, c[1] - n[1] * o], z: Math.cos(ph) };
  });
  const rungColors = [NB.yellow.base, NB.grass.light, NB.cyan.light, NB.orange.light];
  const strand = (front: boolean) =>
    pts.flatMap((p, i) => {
      const out: React.ReactNode[] = [];
      const zA = p.z, zB = -p.z;
      if (zA >= 0 === front) out.push(<circle key={`a${i}`} cx={p.A[0]} cy={p.A[1]} r={front ? 19 : 15} fill={front ? NB.magenta.base : shadeOf(NB.magenta, 0.3)} />);
      if (zB >= 0 === front) out.push(<circle key={`b${i}`} cx={p.B[0]} cy={p.B[1]} r={front ? 19 : 15} fill={front ? NB.cyan.base : shadeOf(NB.cyan, 0.35)} />);
      return out;
    });
  const shine = pts.flatMap((p, i) => {
    const out: React.ReactNode[] = [];
    if (p.z >= 0.15) out.push(<circle key={`ha${i}`} cx={p.A[0] - 6} cy={p.A[1] - 7} r={6} fill={alpha(NB.magenta.light, 0.9)} />);
    if (-p.z >= 0.15) out.push(<circle key={`hb${i}`} cx={p.B[0] - 6} cy={p.B[1] - 7} r={6} fill={alpha(NB.cyan.light, 0.9)} />);
    return out;
  });
  const rungs = pts.filter((_, i) => i % 9 === 4).map((p, i) => (
    <g key={i}>
      <line x1={p.A[0]} y1={p.A[1]} x2={(p.A[0] + p.B[0]) / 2} y2={(p.A[1] + p.B[1]) / 2} stroke={alpha(rungColors[i % 4], 0.9)} strokeWidth={11} strokeLinecap="round" />
      <line x1={(p.A[0] + p.B[0]) / 2} y1={(p.A[1] + p.B[1]) / 2} x2={p.B[0]} y2={p.B[1]} stroke={alpha(rungColors[(i + 2) % 4], 0.9)} strokeWidth={11} strokeLinecap="round" />
    </g>
  ));
  const rbc = (x: number, y: number, r: number, rot: number, key: string) => (
    <g key={key} transform={`rotate(${rot} ${x} ${y})`}>
      <ellipse cx={x} cy={y + r * 0.08} rx={r} ry={r * 0.62} fill={shadeOf(NB.red, 0.25)} />
      <ellipse cx={x} cy={y} rx={r} ry={r * 0.6} fill={NB.red.base} />
      <ellipse cx={x + r * 0.04} cy={y + r * 0.04} rx={r * 0.55} ry={r * 0.3} fill={NB.red.deep} />
      <path d={`M${x - r * 0.7},${y - r * 0.22} Q${x - r * 0.3},${y - r * 0.55} ${x + r * 0.2},${y - r * 0.5}`} stroke={alpha(NB.red.light, 0.9)} strokeWidth={r * 0.13} strokeLinecap="round" fill="none" />
    </g>
  );
  return (
    <svg width={BW} height={BH} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <radialGradient id="dglow" cx="2330" cy={CY} r="420" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={alpha(NB.pink.base, 0.35)} />
          <stop offset="1" stopColor={alpha(NB.pink.base, 0)} />
        </radialGradient>
      </defs>
      <circle cx={2330} cy={CY} r={420} fill="url(#dglow)" />
      {rbc(2475, CY + 205, 62, -24, "r1")}
      {rbc(2115, CY - 230, 40, 18, "r2")}
      {strand(false)}
      {rungs}
      {strand(true)}
      {shine}
      {rbc(2210, CY + 150, 46, 30, "r3")}
    </svg>
  );
};

/* ───────────── centre: the flask logo + wordmark ───────────── */
const FX = 830;
const Flask: React.FC = () => {
  const bulb = { x: FX, y: CY + 70, r: 128 };
  const neck = { x: FX - 38, y: CY - 175, w: 76, h: 160 };
  const glass = (inset: number) => (
    <>
      <circle cx={bulb.x} cy={bulb.y} r={bulb.r - inset} />
      <rect x={neck.x + inset} y={neck.y} width={neck.w - inset * 2} height={neck.h + 40} rx={6} />
    </>
  );
  const galaxy = new Array(120).fill(0).map((_, i) => {
    const arm = i % 2;
    const k = Math.floor(i / 2) / 60;
    const ang = arm * Math.PI + k * Math.PI * 2.4 + rnd(`ga${i}`) * 0.25;
    const rr = 8 + k * 80;
    return { x: bulb.x + Math.cos(ang) * rr, y: bulb.y + 30 + Math.sin(ang) * rr * 0.45, r: 2 + rnd(`gr${i}`) * 3.5 * (1 - k * 0.6), c: i % 5 === 0 ? NB.yellow.light : i % 3 === 0 ? NB.pink.light : NB.cream.light };
  });
  const bubbles = [
    [FX - 50, CY + 140, 9], [FX + 40, CY + 110, 6], [FX + 10, CY + 60, 7], [FX - 12, CY - 40, 6], [FX + 8, CY - 100, 5], [FX - 6, CY - 150, 4],
  ];
  return (
    <svg width={BW} height={BH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <g transform={`translate(${FX} ${CY + 6}) scale(0.7) translate(${-FX} ${-CY})`}>
      <defs>
        <radialGradient id="fglow" cx={FX} cy={CY} r="330" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={alpha(NB.cyan.light, 0.55)} />
          <stop offset="1" stopColor={alpha(NB.cyan.light, 0)} />
        </radialGradient>
        <linearGradient id="liquid" x1="0" y1={CY + 40} x2="0" y2={CY + 200} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={NB.cyan.base} />
          <stop offset="0.55" stopColor={NB.blue.base} />
          <stop offset="1" stopColor={NB.violet.base} />
        </linearGradient>
        <clipPath id="inner">{glass(14)}</clipPath>
        <radialGradient id="dropglow" cx={FX} cy={CY - 232} r="90" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={alpha(NB.cyan.light, 0.8)} />
          <stop offset="1" stopColor={alpha(NB.cyan.light, 0)} />
        </radialGradient>
      </defs>
      <circle cx={FX} cy={CY} r={330} fill="url(#fglow)" />
      {/* glass body: outer pane + inner pane = thickness without an outline */}
      <g fill={alpha(NB.cream.light, 0.32)}>{glass(0)}</g>
      <g fill={alpha(NB.lilac.light, 0.2)}>{glass(14)}</g>
      <rect x={neck.x - 12} y={neck.y - 22} width={neck.w + 24} height={30} rx={15} fill={alpha(NB.cream.light, 0.55)} />
      <g clipPath="url(#inner)">
        {/* liquid with a galaxy swirling in it */}
        <rect x={FX - 140} y={CY + 30} width={280} height={200} fill="url(#liquid)" />
        <ellipse cx={FX} cy={CY + 30} rx={130} ry={14} fill={NB.cyan.light} />
        <circle cx={bulb.x} cy={bulb.y + 30} r={40} fill={alpha(NB.pink.light, 0.35)} />
        {galaxy.map((g, i) => (
          <circle key={i} cx={g.x} cy={g.y} r={g.r} fill={alpha(g.c, 0.9)} />
        ))}
        <circle cx={bulb.x} cy={bulb.y + 30} r={11} fill={NB.yellow.light} />
        {bubbles.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={alpha(NB.cream.light, 0.7)} />
        ))}
        {/* far-side glass shadow */}
        <circle cx={bulb.x + 70} cy={bulb.y + 40} r={bulb.r} fill={alpha(NB.violet.deep, 0.18)} />
      </g>
      {/* glass highlights */}
      <path d={`M${FX - 92},${CY + 10} Q${FX - 108},${CY + 75} ${FX - 84},${CY + 130}`} stroke={alpha(NB.cream.light, 0.9)} strokeWidth={16} strokeLinecap="round" fill="none" />
      <circle cx={FX - 72} cy={CY + 160} r={7} fill={alpha(NB.cream.light, 0.8)} />
      <path d={`M${neck.x + 16},${neck.y + 14} L${neck.x + 16},${neck.y + 110}`} stroke={alpha(NB.cream.light, 0.75)} strokeWidth={10} strokeLinecap="round" />
      {/* the distilled drop rising out of it */}
      <circle cx={FX} cy={CY - 232} r={90} fill="url(#dropglow)" />
      <Drop x={FX} y={CY - 232} s={1.2} />
      </g>
    </svg>
  );
};

/** A glowing cyan droplet (point up), centred on (x, y). */
const Drop: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0,-34 C10,-18 24,-2 24,12 C24,26 13,36 0,36 C-13,36 -24,26 -24,12 C-24,-2 -10,-18 0,-34Z" fill={NB.cyan.deep} />
    <path d="M0,-30 C9,-16 21,-1 21,12 C21,24 11,32 0,32 C-11,32 -21,24 -21,12 C-21,-1 -9,-16 0,-30Z" fill={NB.cyan.base} />
    <path d="M-11,6 Q-12,18 -4,24" stroke={NB.cream.light} strokeWidth={5} strokeLinecap="round" fill="none" />
  </g>
);

/** Inline droplet that replaces an i-dot. */
const IDot: React.FC = () => (
  <span style={{ position: "relative", display: "inline-block" }}>
    ı
    <svg width={80} height={90} viewBox="-40 -45 80 90" style={{ position: "absolute", left: "50%", top: "0.1em", transform: "translate(-50%, 0) scale(0.92)", overflow: "visible" }}>
      <Drop x={0} y={0} s={0.95} />
    </svg>
  </span>
);

const Wordmark: React.FC = () => (
  <div style={{ position: "absolute", left: 1010, top: CY - 118, fontFamily: FONT.display, fontWeight: 700 }}>
    <div style={{ fontSize: 215, lineHeight: 1, letterSpacing: 2, color: NB.cream.light, textShadow: `0 12px 0 ${NB.violet.deep}, 0 0 70px ${alpha(NB.lilac.light, 0.55)}` }}>
      D<IDot />st<IDot />lled
    </div>
  </div>
);
const W: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ marginRight: -5 }}>{children}</span>;
const Dot: React.FC = () => <span style={{ width: 12, height: 12, borderRadius: 12, background: NB.cyan.base, display: "inline-block" }} />;

export const ChannelBanner: React.FC<{ guides?: boolean }> = ({ guides }) => (
  <AbsoluteFill style={{ background: NB.night }}>
    <Sky />
    <SpaceSide />
    <BodySide />
    <Flask />
    <Wordmark />
    <Grain opacity={0.07} />
    {guides && (
      <svg width={BW} height={BH} style={{ position: "absolute", left: 0, top: 0 }}>
        <rect x={0} y={SAFE.y} width={BW} height={SAFE.h} fill="none" stroke={NB.yellow.base} strokeWidth={4} strokeDasharray="20 12" />
        <rect x={SAFE.x} y={SAFE.y} width={SAFE.w} height={SAFE.h} fill="none" stroke={NB.red.base} strokeWidth={6} />
      </svg>
    )}
  </AbsoluteFill>
);
export const ChannelBannerGuides: React.FC = () => <ChannelBanner guides />;

/* ───────────── channel logo: the drop-world (a drop-shaped planet with a gold ring) ───────────── */
export type LogoPal = {
  bg: [string, string, string];
  halo: string;
  drop: { lit: string; shadow: string; band: string; bandDark: string };
  ring: [string, string, string]; // outer edge, body, shine
  moon: [string, string]; // shadow, body
  moonGlow: string;
};
export const LOGO_PALS: Record<string, LogoPal> = {
  A: { bg: [NB.violet.base, mix(NB.violet.base, NB.violet.deep, 0.55), mix(NB.blue.deep, NB.dusk, 0.5)], halo: NB.cyan.base, drop: { lit: NB.cyan.base, shadow: NB.blue.base, band: NB.cyan.light, bandDark: NB.blue.deep }, ring: [NB.orange.base, NB.yellow.base, NB.yellow.light], moon: [NB.pink.deep, NB.magenta.light], moonGlow: NB.yellow.light },
  B: { bg: [NB.blue.base, NB.blue.deep, mix(NB.blue.deep, NB.night, 0.55)], halo: NB.orange.light, drop: { lit: NB.yellow.base, shadow: NB.orange.base, band: NB.yellow.light, bandDark: NB.orange.deep }, ring: [NB.cyan.deep, NB.cyan.base, NB.cyan.light], moon: [NB.magenta.deep, NB.magenta.light], moonGlow: NB.cyan.light },
  C: { bg: [NB.teal.light, NB.teal.base, NB.teal.deep], halo: NB.pink.light, drop: { lit: NB.pink.base, shadow: NB.magenta.base, band: NB.pink.light, bandDark: NB.magenta.deep }, ring: [NB.orange.base, NB.yellow.base, NB.yellow.light], moon: [NB.cyan.deep, NB.cyan.base], moonGlow: NB.yellow.light },
  D: { bg: [NB.violet.base, NB.violet.deep, mix(NB.violet.deep, NB.night, 0.5)], halo: NB.grass.light, drop: { lit: NB.grass.light, shadow: NB.grass.base, band: NB.yellow.light, bandDark: NB.grass.deep }, ring: [NB.magenta.deep, NB.magenta.base, NB.magenta.light], moon: [NB.cyan.deep, NB.cyan.base], moonGlow: NB.cyan.light },
  E: { bg: [NB.yellow.light, NB.yellow.base, NB.orange.base], halo: NB.cream.light, drop: { lit: NB.blue.light, shadow: NB.blue.base, band: NB.cyan.light, bandDark: NB.blue.deep }, ring: [NB.magenta.deep, NB.magenta.base, NB.magenta.light], moon: [NB.violet.deep, NB.violet.light], moonGlow: NB.cream.light },
  F: { bg: [NB.magenta.base, NB.magenta.deep, mix(NB.plum.deep, NB.night, 0.3)], halo: NB.cyan.light, drop: { lit: NB.cyan.base, shadow: NB.cyan.deep, band: NB.mint.light, bandDark: NB.teal.light }, ring: [NB.orange.base, NB.yellow.base, NB.yellow.light], moon: [NB.grass.deep, NB.grass.light], moonGlow: NB.yellow.light },
};

/** The mark, drawn in a 800×800 box centred on (400, 400). Reuse anywhere with a transform. */
export const DropWorld: React.FC<{ id?: string; pal?: LogoPal }> = ({ id = "dw", pal = LOGO_PALS.A }) => {
  const c = { x: 400, y: 470, r: 205 }; // round bottom of the drop
  const top = 118;
  const DROP = `M400,${top} C458,${top + 105} ${c.x + c.r},${c.y - 150} ${c.x + c.r},${c.y} A${c.r},${c.r} 0 0 1 ${c.x - c.r},${c.y} C${c.x - c.r},${c.y - 150} 342,${top + 105} 400,${top}Z`;
  const tilt = -17;
  const ring = { x: 400, y: 492, rx: 338, ry: 96 };
  const half = (front: boolean) => (
    <g clipPath={`url(#${id}-${front ? "front" : "back"})`} transform={`rotate(${tilt} ${ring.x} ${ring.y})`}>
      <ellipse cx={ring.x} cy={ring.y} rx={ring.rx} ry={ring.ry} fill="none" stroke={pal.ring[0]} strokeWidth={34} />
      <ellipse cx={ring.x} cy={ring.y - 3} rx={ring.rx} ry={ring.ry} fill="none" stroke={pal.ring[1]} strokeWidth={24} />
      <ellipse cx={ring.x} cy={ring.y - 5} rx={ring.rx - 6} ry={ring.ry - 4} fill="none" stroke={pal.ring[2]} strokeWidth={6} />
    </g>
  );
  // moon on the front of the ring
  const ma = (218 * Math.PI) / 180;
  const mlx = ring.rx * Math.cos(ma), mly = -ring.ry * Math.sin(ma);
  const tr = (tilt * Math.PI) / 180;
  const moon = { x: ring.x + mlx * Math.cos(tr) - mly * Math.sin(tr), y: ring.y + mlx * Math.sin(tr) + mly * Math.cos(tr) };
  return (
    <svg width={800} height={800} viewBox="0 0 800 800" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <clipPath id={`${id}-drop`}>
          <path d={DROP} />
        </clipPath>
        <clipPath id={`${id}-back`}>
          <rect x={-400} y={-400} width={1600} height={400 + ring.y} transform={`rotate(${tilt} ${ring.x} ${ring.y})`} />
        </clipPath>
        <clipPath id={`${id}-front`}>
          <rect x={-400} y={ring.y} width={1600} height={800} transform={`rotate(${tilt} ${ring.x} ${ring.y})`} />
        </clipPath>
        <radialGradient id={`${id}-halo`} cx="400" cy="440" r="380" gradientUnits="userSpaceOnUse">
          <stop offset="0.35" stopColor={alpha(pal.halo, 0.45)} />
          <stop offset="1" stopColor={alpha(pal.halo, 0)} />
        </radialGradient>
      </defs>
      <circle cx={400} cy={440} r={380} fill={`url(#${id}-halo)`} />
      {half(false)}
      {/* the drop-planet: hue-shifted shadow base, lit body, planet bands, rim light, highlight */}
      <path d={DROP} fill={pal.drop.shadow} />
      <g clipPath={`url(#${id}-drop)`}>
        <circle cx={150} cy={250} r={458} fill={pal.drop.lit} />
        <g transform={`rotate(${tilt} 400 470)`} opacity={0.9}>
          <rect x={0} y={318} width={800} height={30} fill={alpha(pal.drop.band, 0.7)} />
          <rect x={0} y={372} width={800} height={14} fill={alpha(pal.drop.bandDark, 0.35)} />
          <rect x={0} y={556} width={800} height={40} fill={alpha(pal.drop.band, 0.45)} />
          <rect x={0} y={616} width={800} height={16} fill={alpha(pal.drop.bandDark, 0.35)} />
        </g>
        {/* shadow cast by the front ring onto the drop */}
        <g transform={`rotate(${tilt} ${ring.x} ${ring.y}) translate(0 26)`} clipPath={`url(#${id}-front)`}>
          <ellipse cx={ring.x} cy={ring.y} rx={ring.rx} ry={ring.ry} fill="none" stroke={alpha(NB.violet.deep, 0.35)} strokeWidth={26} />
        </g>
      </g>
      <path d={`M352,${top + 140} Q300,${top + 215} 268,${top + 300}`} stroke={NB.cream.light} strokeWidth={22} strokeLinecap="round" fill="none" />
      <circle cx={252} cy={top + 352} r={12} fill={NB.cream.light} />
      {half(true)}
      {/* little moon riding the ring */}
      <circle cx={moon.x} cy={moon.y} r={46} fill={alpha(pal.moonGlow, 0.35)} />
      <circle cx={moon.x} cy={moon.y} r={27} fill={pal.moon[0]} />
      <circle cx={moon.x + 4} cy={moon.y - 4} r={23} fill={pal.moon[1]} />
      <circle cx={moon.x - 4} cy={moon.y - 9} r={7} fill={alpha(NB.cream.light, 0.9)} />
    </svg>
  );
};

export const AV = 800;
export const ChannelAvatar: React.FC<{ guides?: boolean; pal?: LogoPal; id?: string }> = ({ guides, pal = LOGO_PALS.A, id = "dw" }) => {
  const cx = AV / 2;
  const stars = new Array(46).fill(0).map((_, i) => ({ x: rnd(`ax${i}`) * AV, y: rnd(`ay${i}`) * AV, r: 1.5 + rnd(`ar${i}`) ** 3 * 4, o: 0.4 + rnd(`ao${i}`) * 0.5 }));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 46%, ${pal.bg[0]} 0%, ${pal.bg[1]} 50%, ${pal.bg[2]} 100%)`, overflow: "hidden" }}>
      <svg width={AV} height={AV} style={{ position: "absolute", left: 0, top: 0 }}>
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={alpha(i % 6 === 0 ? NB.yellow.light : NB.cream.light, s.o)} />
        ))}
      </svg>
      <DropWorld pal={pal} id={id} />
      <Grain opacity={0.05} />
      {guides && (
        <svg width={AV} height={AV} style={{ position: "absolute", left: 0, top: 0 }}>
          <circle cx={cx} cy={cx} r={cx} fill="none" stroke={NB.red.base} strokeWidth={4} />
        </svg>
      )}
    </AbsoluteFill>
  );
};
export const ChannelAvatarGuides: React.FC = () => <ChannelAvatar guides />;

/** Side-by-side colour options, each cropped to a circle like YouTube shows it. */
export const LogoOptions: React.FC = () => (
  <AbsoluteFill style={{ background: NB.cream.base, display: "flex", flexDirection: "row", flexWrap: "wrap", alignContent: "center", justifyContent: "center", gap: "70px 90px", padding: 40 }}>
    {Object.entries(LOGO_PALS).map(([k, pal]) => (
      <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <div style={{ width: 440, height: 440, borderRadius: "50%", overflow: "hidden", position: "relative" }}>
          <div style={{ width: 800, height: 800, position: "absolute", left: 0, top: 0, transform: "scale(0.55)", transformOrigin: "0 0" }}>
            <ChannelAvatar pal={pal} id={`dw${k}`} />
          </div>
        </div>
        <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 56, color: NB.plum.deep }}>{k}</div>
      </div>
    ))}
  </AbsoluteFill>
);
