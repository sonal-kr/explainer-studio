/**
 * Technology shapes.
 *
 *  <Chip size hue pulse />                     microchip with glowing core and traces
 *  <AtomModel size hue electrons />            nucleus + orbiting electrons
 *  <Network nodes edges pulse />               glowing node graph with travelling pulses
 *  <Screen width height hue>{children}</Screen> rounded device screen (phone/monitor) for content
 *  <Gear size hue spin />                       soft gear
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { alpha, C, HueName } from "../theme";
import { ShadedCircle, useUid } from "../shading";

export const Chip: React.FC<{ size?: number; hue?: HueName; core?: HueName; pulse?: boolean }> = ({ size = 260, hue = "sky", core = "aqua", pulse = true }) => {
  const frame = useCurrentFrame();
  const t = C[hue];
  const k = C[core];
  const id = useUid("ch");
  const glow = pulse ? 0.6 + Math.sin(frame / 15) * 0.4 : 1;
  const pins = [-60, -30, 0, 30, 60];
  return (
    <svg width={size} height={size} viewBox="-140 -140 280 280" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={t.base} />
          <stop offset="100%" stopColor={t.deep} />
        </linearGradient>
      </defs>
      {pins.map((p) =>
        [0, 90, 180, 270].map((r) => <rect key={`${p}${r}`} x={p - 6} y={-128} width={12} height={34} rx={6} fill={t.light} opacity={0.8} transform={`rotate(${r})`} />),
      )}
      <rect x={-98} y={-98} width={196} height={196} rx={30} fill={t.deep} />
      <rect x={-98} y={-104} width={196} height={196} rx={30} fill={`url(#${id}g)`} />
      <rect x={-84} y={-92} width={168} height={10} rx={5} fill={t.light} opacity={0.4} />
      {[-1, 1].map((s) => (
        <path key={s} d={`M${s * 40},-30 h${s * 30} v-30 M${s * 40},20 h${s * 26} v32`} fill="none" stroke={alpha(k.light, 0.5 * glow + 0.2)} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      <rect x={-40} y={-46} width={80} height={80} rx={18} fill={alpha(k.base, 0.25 + 0.35 * glow)} />
      <rect x={-28} y={-34} width={56} height={56} rx={12} fill={k.base} />
      <rect x={-20} y={-26} width={22} height={8} rx={4} fill={k.light} />
    </svg>
  );
};

export const AtomModel: React.FC<{ size?: number; hue?: HueName; electron?: HueName; electrons?: number; speed?: number }> = ({
  size = 300,
  hue = "coral",
  electron = "aqua",
  electrons = 3,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const e = C[electron];
  const orbits = new Array(electrons).fill(0).map((_, i) => (i * 180) / electrons);
  return (
    <svg width={size} height={size} viewBox="-150 -150 300 300" style={{ overflow: "visible" }}>
      {orbits.map((rot, i) => (
        <ellipse key={i} rx={130} ry={44} transform={`rotate(${rot})`} fill="none" stroke={alpha(C.mist, 0.3)} strokeWidth={3} />
      ))}
      <ShadedCircle cx={0} cy={0} r={34} tone={C[hue]} />
      {orbits.map((rot, i) => {
        const a = (frame / 40) * speed + i * 2.1;
        const x = Math.cos(a) * 130;
        const y = Math.sin(a) * 44;
        const r = (rot * Math.PI) / 180;
        return (
          <g key={i}>
            <circle cx={x * Math.cos(r) - y * Math.sin(r)} cy={x * Math.sin(r) + y * Math.cos(r)} r={16} fill={alpha(e.light, 0.3)} />
            <circle cx={x * Math.cos(r) - y * Math.sin(r)} cy={x * Math.sin(r) + y * Math.cos(r)} r={9} fill={e.light} />
          </g>
        );
      })}
    </svg>
  );
};

export type Node = { x: number; y: number; r?: number; hue?: HueName };
/** Node graph. `progress` 0..1 reveals edges; pulses travel along edges when `pulse`. Coordinates in px of its own box. */
export const Network: React.FC<{ nodes: Node[]; edges: [number, number][]; width?: number; height?: number; progress?: number; pulse?: boolean }> = ({
  nodes,
  edges,
  width = 800,
  height = 500,
  progress = 1,
  pulse = true,
}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: "visible" }}>
      {edges.map(([i, j], k) => {
        const a = nodes[i];
        const b = nodes[j];
        const p = Math.max(0, Math.min(1, progress * edges.length - k));
        const t = ((frame / 50 + k * 0.37) % 1 + 1) % 1;
        return (
          <g key={k}>
            <line x1={a.x} y1={a.y} x2={a.x + (b.x - a.x) * p} y2={a.y + (b.y - a.y) * p} stroke={alpha(C.sky.light, 0.45)} strokeWidth={4} strokeLinecap="round" />
            {pulse && p >= 1 && <circle cx={a.x + (b.x - a.x) * t} cy={a.y + (b.y - a.y) * t} r={6} fill={C.aqua.light} />}
          </g>
        );
      })}
      {nodes.map((n, i) => (
        <g key={i}>
          <circle cx={n.x} cy={n.y} r={(n.r ?? 18) * 1.8} fill={alpha(C[n.hue ?? "aqua"].base, 0.18)} />
          <ShadedCircle cx={n.x} cy={n.y} r={n.r ?? 18} tone={C[n.hue ?? "aqua"]} />
        </g>
      ))}
    </svg>
  );
};

export const Screen: React.FC<{ width?: number; height?: number; hue?: HueName; children?: React.ReactNode }> = ({ width = 600, height = 380, hue = "sky", children }) => {
  const t = C[hue];
  return (
    <div style={{ position: "relative", width, height }}>
      <div style={{ position: "absolute", inset: 0, top: 10, borderRadius: 36, background: t.deep }} />
      <div style={{ position: "absolute", inset: 0, bottom: 10, borderRadius: 36, background: `linear-gradient(160deg, ${t.base}, ${t.deep})` }} />
      <div style={{ position: "absolute", left: 22, right: 22, top: 22, bottom: 32, borderRadius: 22, background: `linear-gradient(160deg, ${C.dusk}, ${C.night})`, overflow: "hidden" }}>{children}</div>
      <div style={{ position: "absolute", left: 40, top: 30, width: width * 0.35, height: 10, borderRadius: 5, background: alpha(C.cream, 0.12) }} />
    </div>
  );
};

export const Gear: React.FC<{ size?: number; hue?: HueName; spin?: number; teeth?: number }> = ({ size = 160, hue = "mango", spin = 0.6, teeth = 10 }) => {
  const frame = useCurrentFrame();
  const t = C[hue];
  return (
    <svg width={size} height={size} viewBox="-110 -110 220 220" style={{ overflow: "visible" }}>
      <g transform={`rotate(${frame * spin})`}>
        {new Array(teeth).fill(0).map((_, i) => (
          <rect key={i} x={-14} y={-100} width={28} height={36} rx={9} fill={t.deep} transform={`rotate(${(i / teeth) * 360})`} />
        ))}
        <ShadedCircle cx={0} cy={0} r={74} tone={t} />
        <circle r={26} fill={C.night} opacity={0.65} />
        <circle r={60} fill="none" stroke={alpha(t.light, 0.5)} strokeWidth={6} strokeDasharray="40 30" />
      </g>
    </svg>
  );
};
