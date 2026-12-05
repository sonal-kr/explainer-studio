/**
 * Biology / medicine shapes.
 *
 *  <Cell size hue nucleus wobble />        soft jelly cell with organelles
 *  <Virus size hue spikes />                spiky ball (spikes rotate slowly)
 *  <Bacterium size hue />                   capsule with little flagella
 *  <DNA width height turns progress />      double helix (spins)
 *  <Blob size hue seed />                   organic wobbly shape — great for anything squishy
 *  <Molecule atoms={[...]}/>                ball-and-stick molecule
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { alpha, C, HueName, Tone } from "../theme";
import { ShadedCircle, Shine, useUid } from "../shading";
import { rndRange } from "../motion";

/** Smooth closed blob path through n wobbly points. */
export const blobPath = (r: number, frame: number, seed: string, n = 8, wobble = 0.08, speed = 1) => {
  const pts = new Array(n).fill(0).map((_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + Math.sin(frame / (30 / speed) + rndRange(`${seed}${i}`, 0, 6.28)) * wobble + rndRange(`${seed}o${i}`, -wobble, wobble));
    return [Math.cos(a) * rr, Math.sin(a) * rr];
  });
  let d = "";
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    if (i === 0) d += `M${p1[0]},${p1[1]}`;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d + "Z";
};

export const Blob: React.FC<{ size?: number; hue?: HueName; tone?: Tone; seed?: string; wobble?: number; children?: React.ReactNode }> = ({
  size = 200,
  hue = "rose",
  tone,
  seed = "blob",
  wobble = 0.08,
  children,
}) => {
  const frame = useCurrentFrame();
  const t = tone ?? C[hue];
  const id = useUid("bl");
  const d = blobPath(100, frame, seed, 8, wobble);
  return (
    <svg width={size} height={size} viewBox="-120 -120 240 240" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id={`${id}g`} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor={t.light} />
          <stop offset="50%" stopColor={t.base} />
          <stop offset="100%" stopColor={t.deep} />
        </radialGradient>
        <clipPath id={`${id}c`}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id}c)`}>
        <path d={blobPath(100, frame, seed, 8, wobble)} transform="translate(26 30)" fill={t.deep} opacity={0.45} />
        {children}
      </g>
      <Shine cx={-45} cy={-50} r={14} opacity={0.5} />
    </svg>
  );
};

export const Cell: React.FC<{ size?: number; hue?: HueName; nucleus?: HueName; seed?: string; organelles?: boolean }> = ({
  size = 300,
  hue = "rose",
  nucleus = "orchid",
  seed = "cell",
  organelles = true,
}) => {
  const frame = useCurrentFrame();
  const t = C[hue];
  const n = C[nucleus];
  const id = useUid("ce");
  const outer = blobPath(100, frame, seed, 9, 0.05, 0.6);
  return (
    <svg width={size} height={size} viewBox="-120 -120 240 240" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id={`${id}m`} cx="50%" cy="50%" r="55%">
          <stop offset="70%" stopColor={alpha(t.light, 0.35)} />
          <stop offset="92%" stopColor={alpha(t.base, 0.85)} />
          <stop offset="100%" stopColor={t.light} />
        </radialGradient>
      </defs>
      <path d={outer} fill={alpha(t.deep, 0.55)} />
      <path d={outer} fill={`url(#${id}m)`} />
      {organelles &&
        [0, 1, 2, 3, 4, 5].map((i) => {
          const a = rndRange(`${seed}a${i}`, 0, 6.28) + frame / 300;
          const r = rndRange(`${seed}r${i}`, 45, 72);
          return <ellipse key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} rx={rndRange(`${seed}w${i}`, 6, 12)} ry={rndRange(`${seed}h${i}`, 4, 7)} transform={`rotate(${a * 60} ${Math.cos(a) * r} ${Math.sin(a) * r})`} fill={i % 2 ? C.mango.base : C.lime.base} opacity={0.8} />;
        })}
      <g transform={`translate(${Math.sin(frame / 50) * 4} ${Math.cos(frame / 60) * 3})`}>
        <ShadedCircle cx={0} cy={0} r={36} tone={n} />
        <circle cx={6} cy={4} r={9} fill={n.deep} opacity={0.7} />
      </g>
      <Shine cx={-55} cy={-58} r={10} opacity={0.45} />
    </svg>
  );
};

export const Virus: React.FC<{ size?: number; hue?: HueName; spikes?: number; spin?: number }> = ({ size = 220, hue = "lime", spikes = 14, spin = 0.2 }) => {
  const frame = useCurrentFrame();
  const t = C[hue];
  return (
    <svg width={size} height={size} viewBox="-130 -130 260 260" style={{ overflow: "visible" }}>
      <g transform={`rotate(${frame * spin})`}>
        {new Array(spikes).fill(0).map((_, i) => {
          const a = (i / spikes) * 360;
          return (
            <g key={i} transform={`rotate(${a})`}>
              <rect x={-5} y={-112} width={10} height={36} rx={5} fill={t.deep} />
              <circle cx={0} cy={-114} r={13} fill={i % 3 === 0 ? C.coral.base : t.base} />
              <circle cx={-3} cy={-117} r={4} fill={t.light} opacity={0.8} />
            </g>
          );
        })}
      </g>
      <ShadedCircle cx={0} cy={0} r={82} tone={t}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <circle key={i} cx={rndRange(`v${i}`, -55, 55)} cy={rndRange(`vy${i}`, -55, 55)} r={rndRange(`vr${i}`, 6, 13)} fill={t.deep} opacity={0.5} />
        ))}
      </ShadedCircle>
      <Shine cx={-38} cy={-42} r={11} opacity={0.5} />
    </svg>
  );
};

export const Bacterium: React.FC<{ size?: number; hue?: HueName }> = ({ size = 260, hue = "lime" }) => {
  const frame = useCurrentFrame();
  const t = C[hue];
  const id = useUid("ba");
  return (
    <svg width={size} height={size * 0.6} viewBox="-150 -90 300 180" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={t.light} />
          <stop offset="55%" stopColor={t.base} />
          <stop offset="100%" stopColor={t.deep} />
        </linearGradient>
      </defs>
      {[-1, 1].map((s) =>
        [0, 1].map((k) => (
          <path key={`${s}${k}`} d={`M${s * 100},${k * 20 - 10} q${s * 20},${Math.sin(frame / 8 + k) * 18} ${s * 40},0 t${s * 40},0`} fill="none" stroke={t.deep} strokeWidth={5} strokeLinecap="round" />
        )),
      )}
      <rect x={-110} y={-48} width={220} height={96} rx={48} fill={`url(#${id}g)`} />
      <rect x={-90} y={-36} width={150} height={16} rx={8} fill={t.light} opacity={0.55} />
      {[-50, 0, 50].map((x) => (
        <ellipse key={x} cx={x} cy={14} rx={14} ry={9} fill={t.deep} opacity={0.4} />
      ))}
    </svg>
  );
};

/** DNA helix. progress 0..1 builds it from left to right. */
export const DNA: React.FC<{ width?: number; height?: number; turns?: number; progress?: number; spin?: number; colors?: [HueName, HueName] }> = ({
  width = 700,
  height = 180,
  turns = 3,
  progress = 1,
  spin = 0.04,
  colors = ["aqua", "rose"],
}) => {
  const frame = useCurrentFrame();
  const n = turns * 9;
  const a = C[colors[0]];
  const b = C[colors[1]];
  const pairCols = [C.mango.base, C.lime.base, C.orchid.base, C.sky.base];
  const items: React.ReactNode[] = [];
  for (let i = 0; i <= n; i++) {
    if (i / n > progress) break;
    const x = (i / n) * width - width / 2;
    const ph = (i / 9) * Math.PI * 2 + frame * spin;
    const y1 = Math.sin(ph) * height * 0.4;
    const y2 = -y1;
    const front1 = Math.cos(ph) > 0;
    items.push(
      <g key={i}>
        <rect x={x - 4} y={Math.min(y1, y2)} width={8} height={Math.abs(y1 - y2)} rx={4} fill={pairCols[i % 4]} opacity={0.85} />
        <circle cx={x} cy={y1} r={front1 ? 13 : 9} fill={front1 ? a.base : a.deep} />
        <circle cx={x} cy={y2} r={front1 ? 9 : 13} fill={front1 ? b.deep : b.base} />
      </g>,
    );
  }
  return (
    <svg width={width + 40} height={height + 40} viewBox={`${-width / 2 - 20} ${-height / 2 - 20} ${width + 40} ${height + 40}`} style={{ overflow: "visible" }}>
      {items}
    </svg>
  );
};

export type Atom = { x: number; y: number; r?: number; hue?: HueName };
export const Molecule: React.FC<{ atoms: Atom[]; bonds: [number, number][]; size?: number }> = ({ atoms, bonds, size = 300 }) => (
  <svg width={size} height={size} viewBox="-150 -150 300 300" style={{ overflow: "visible" }}>
    {bonds.map(([i, j], k) => (
      <line key={k} x1={atoms[i].x} y1={atoms[i].y} x2={atoms[j].x} y2={atoms[j].y} stroke={alpha(C.mist, 0.75)} strokeWidth={12} strokeLinecap="round" />
    ))}
    {atoms.map((a, i) => (
      <ShadedCircle key={i} cx={a.x} cy={a.y} r={a.r ?? 30} tone={C[a.hue ?? "sky"]} />
    ))}
  </svg>
);
