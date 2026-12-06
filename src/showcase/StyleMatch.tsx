/**
 * Kit-StyleMatch — one finished frame that matches Sonal's reference art (Dec 2026):
 * a sunny posh street, a girl walking to school past a mansion, a neighbour waving.
 * Flat side view, 6 depth layers, hue-shifted shadows, mint sky, lavender sidewalk, grain. Our own designs only.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { alpha, mix, NB, shadeOf, Tone } from "../kit/theme";
import { Grain, LightBlob } from "../kit/atmosphere";
import { Person } from "../kit/characters/Person";
import { rndRange } from "../kit/motion";

export const GROUND = 868; // top of the sidewalk

/** Round tree made of overlapping circles: deep teal back cluster, leaf body, light lit bumps. */
export const Tree: React.FC<{ x: number; y: number; s?: number; seed: string; tone?: Tone; far?: boolean }> = ({ x, y, s = 1, seed, tone = NB.leaf, far }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 50 + x) * 3;
  const back = far ? mix(tone.deep, NB.mint.base, 0.35) : mix(NB.teal.base, tone.deep, 0.35);
  const body = far ? mix(tone.base, NB.mint.base, 0.35) : tone.base;
  const lit = far ? mix(tone.light, NB.mint.light, 0.35) : tone.light;
  const blobs = [
    [-120, -40, 120], [0, -120, 140], [120, -50, 120], [-40, 30, 120], [80, 40, 110], [-150, 70, 90], [160, 60, 90],
  ];
  return (
    <svg width={700 * s} height={900 * s} viewBox="-350 -500 700 900" style={{ position: "absolute", left: x - 350 * s, top: y - 500 * s, overflow: "visible" }}>
      {/* trunk: plum with a flat shadow side, like the reference */}
      <path d="M-34,400 Q-30,220 -40,120 L-10,90 L30,120 Q22,240 34,400Z" fill={far ? mix(NB.plum.base, NB.mint.base, 0.4) : NB.plum.base} />
      <path d="M-34,400 Q-30,220 -40,120 L-16,100 Q-14,250 -8,400Z" fill={far ? mix(NB.plum.deep, NB.mint.base, 0.4) : NB.plum.deep} />
      <path d="M8,200 L80,120" stroke={far ? mix(NB.plum.base, NB.mint.base, 0.4) : NB.plum.base} strokeWidth={22} strokeLinecap="round" />
      <g transform={`translate(${sway} 0)`}>
        {blobs.map(([bx, by, r], i) => (
          <circle key={`b${i}`} cx={bx - 14} cy={by + 18} r={r} fill={back} />
        ))}
        {blobs.map(([bx, by, r], i) => (
          <circle key={`m${i}`} cx={bx + 6} cy={by - 6} r={r * 0.86} fill={body} />
        ))}
        {blobs.slice(0, 5).map(([bx, by, r], i) => (
          <circle key={`l${i}`} cx={bx + r * 0.32} cy={by - r * 0.36} r={r * 0.42} fill={lit} />
        ))}
        {/* tiny leaf flecks (the reference has little curly marks on foliage) */}
        {false &&
          new Array(12).fill(0).map((_, i) => (
            <path
              key={`f${i}`}
              d="M0,0 q6,-8 12,0"
              transform={`translate(${rndRange(seed + i, -200, 200)} ${rndRange(seed + "y" + i, -200, 120)})`}
              stroke={i % 2 ? lit : back}
              strokeWidth={6}
              strokeLinecap="round"
              fill="none"
            />
          ))}
      </g>
    </svg>
  );
};

/** Bubble hedge (row of circles) with a flat shadow base. */
export const Hedge: React.FC<{ x: number; w: number; y: number; h?: number; seed: string; tone?: Tone; dark?: boolean }> = ({ x, w, y, h = 120, seed, tone = NB.leaf, dark }) => {
  const n = Math.round(w / 70);
  const deep = dark ? NB.teal.deep : mix(NB.teal.base, tone.deep, 0.4);
  return (
    <svg width={w + 120} height={h + 80} viewBox={`-60 ${-h - 60} ${w + 120} ${h + 80}`} style={{ position: "absolute", left: x - 60, top: y - h - 60, overflow: "visible" }}>
      <rect x={-20} y={-h * 0.55} width={w + 40} height={h * 0.55 + 20} rx={30} fill={deep} />
      {new Array(n).fill(0).map((_, i) => {
        const r = rndRange(seed + i, 42, 62);
        const cx = (i + 0.5) * (w / n);
        const cy = -h * 0.55 + rndRange(seed + "h" + i, -16, 10);
        return (
          <g key={i}>
            <circle cx={cx - 6} cy={cy + 8} r={r} fill={deep} />
            <circle cx={cx + 4} cy={cy - 2} r={r * 0.86} fill={dark ? NB.teal.base : tone.base} />
            <circle cx={cx + r * 0.3} cy={cy - r * 0.34} r={r * 0.36} fill={dark ? mix(NB.teal.light, tone.base, 0.3) : tone.light} />
          </g>
        );
      })}
    </svg>
  );
};

/** Wrought-iron fence in deep violet: posts with ball tops and arches. */
export const Fence: React.FC<{ x0: number; x1: number; y: number }> = ({ x0, x1, y }) => {
  const col = NB.violet.deep;
  const top = y - 150;
  const posts = [];
  for (let px = x0; px <= x1; px += 64) posts.push(px);
  const big = posts.filter((_, i) => i % 5 === 0);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      <rect x={x0 - 10} y={top + 20} width={x1 - x0 + 20} height={10} rx={5} fill={col} />
      <rect x={x0 - 10} y={y - 30} width={x1 - x0 + 20} height={10} rx={5} fill={col} />
      {posts.map((px) => (
        <rect key={px} x={px - 5} y={top + 24} width={10} height={y - top - 24} fill={col} />
      ))}
      {posts.slice(0, -1).map((px) => (
        <path key={`a${px}`} d={`M${px},${top + 30} Q${px + 32},${top + 96} ${px + 64},${top + 30} M${px},${y - 30} Q${px + 32},${y - 96} ${px + 64},${y - 30}`} stroke={col} strokeWidth={7} fill="none" />
      ))}
      {big.map((px) => (
        <g key={`b${px}`}>
          <rect x={px - 9} y={top - 4} width={18} height={y - top + 4} rx={4} fill={col} />
          <circle cx={px} cy={top - 12} r={15} fill={col} />
          <circle cx={px + 5} cy={top - 17} r={5} fill={alpha(NB.violet.light, 0.6)} />
        </g>
      ))}
    </svg>
  );
};

/** Big lilac mansion with violet roof, cream columns and glowing windows. */
export const Mansion: React.FC = () => {
  const wall = NB.lilac;
  const wallShade = shadeOf(wall, 0.12);
  const winGlow = mix(NB.yellow.light, NB.cream.light, 0.4);
  const Window: React.FC<{ x: number; y: number; w?: number; h?: number }> = ({ x, y, w = 96, h = 150 }) => (
    <g>
      <rect x={x - 8} y={y - 8} width={w + 16} height={h + 16} rx={w / 2 + 8} fill={NB.cream.base} />
      <rect x={x} y={y} width={w} height={h} rx={w / 2} fill={winGlow} />
      <rect x={x} y={y + h * 0.45} width={w} height={h * 0.55} fill={mix(winGlow, NB.mint.base, 0.35)} />
      <rect x={x + w / 2 - 4} y={y} width={8} height={h} fill={NB.cream.base} />
      <rect x={x} y={y + h * 0.45 - 4} width={w} height={8} fill={NB.cream.base} />
      <path d={`M${x + 16},${y + h * 0.7} L${x + 38},${y + h * 0.3}`} stroke={alpha(NB.cream.light, 0.8)} strokeWidth={8} strokeLinecap="round" />
      <rect x={x - 14} y={y + h + 6} width={w + 28} height={14} rx={7} fill={NB.cream.deep} />
    </g>
  );
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      {/* side wing (in shade) */}
      <rect x={-40} y={420} width={300} height={GROUND - 420} fill={wallShade} />
      <path d="M-60,430 L-20,360 L280,360 L300,430Z" fill={NB.violet.deep} />
      {/* main block */}
      <rect x={240} y={300} width={700} height={GROUND - 300} fill={wall.base} />
      <rect x={240} y={300} width={110} height={GROUND - 300} fill={wallShade} />
      <rect x={880} y={300} width={60} height={GROUND - 300} fill={alpha(wall.light, 0.6)} />
      {/* roof */}
      <path d="M210,310 L300,180 L880,180 L970,310Z" fill={NB.violet.base} />
      <path d="M210,310 L300,180 L380,180 L310,310Z" fill={NB.violet.deep} />
      <path d="M640,186 L870,186" stroke={alpha(NB.violet.light, 0.7)} strokeWidth={10} strokeLinecap="round" />
      <rect x={200} y={300} width={780} height={24} rx={12} fill={NB.cream.base} />
      {/* chimney */}
      <rect x={760} y={110} width={70} height={90} fill={NB.magenta.deep} />
      <rect x={750} y={100} width={90} height={22} rx={8} fill={NB.magenta.base} />
      {/* windows */}
      <Window x={300} y={380} />
      <Window x={780} y={380} />
      <Window x={300} y={600} />
      <Window x={780} y={600} />
      <Window x={40} y={500} w={80} h={130} />
      <Window x={150} y={500} w={80} h={130} />
      {/* portico: pediment + columns + door */}
      <path d="M440,330 L590,250 L740,330Z" fill={NB.cream.base} />
      <path d="M440,330 L590,250 L590,330Z" fill={NB.cream.deep} />
      <circle cx={590} cy={302} r={16} fill={NB.yellow.base} />
      <rect x={430} y={326} width={320} height={22} rx={8} fill={NB.cream.light} />
      <rect x={520} y={560} width={140} height={GROUND - 600} rx={70} fill={NB.magenta.deep} />
      <rect x={530} y={572} width={120} height={GROUND - 612} rx={60} fill={NB.magenta.base} />
      <rect x={588} y={572} width={4} height={GROUND - 612} fill={NB.magenta.deep} />
      <circle cx={620} cy={720} r={7} fill={NB.yellow.base} />
      {[460, 520, 660, 720].map((cx) => (
        <g key={cx}>
          <rect x={cx - 18} y={348} width={36} height={GROUND - 380} fill={NB.cream.base} />
          <rect x={cx - 18} y={348} width={12} height={GROUND - 380} fill={NB.cream.deep} />
          <rect x={cx - 26} y={GROUND - 40} width={52} height={18} rx={6} fill={NB.cream.deep} />
        </g>
      ))}
      {/* steps */}
      <rect x={470} y={GROUND - 26} width={240} height={14} rx={4} fill={NB.periwinkle.light} />
      <rect x={450} y={GROUND - 14} width={280} height={16} rx={4} fill={NB.periwinkle.base} />
    </svg>
  );
};

/** Distant pale-mint city on the horizon. */
export const FarCity: React.FC = () => {
  const towers = [
    [980, 470, 90], [1080, 380, 110], [1200, 520, 80], [1290, 420, 120], [1420, 300, 100], [1530, 460, 90], [1640, 360, 130], [1790, 440, 100], [1880, 330, 90],
  ];
  const body = mix(NB.mint.base, NB.leaf.light, 0.4);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      {towers.map(([x, top, w], i) => (
        <g key={i}>
          <rect x={x} y={top} width={w} height={800 - top} rx={6} fill={i % 2 ? body : mix(body, NB.mint.light, 0.35)} />
          {[0.25, 0.5, 0.75].map((f) => (
            <rect key={f} x={x + w * f - 7} y={top + 18} width={14} height={800 - top - 40} rx={7} fill={alpha(NB.mint.light, 0.7)} />
          ))}
        </g>
      ))}
    </svg>
  );
};

/** Lamp post in deep violet with a warm glowing lamp. */
export const Lamp: React.FC<{ x: number }> = ({ x }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
    <rect x={x - 9} y={430} width={18} height={GROUND - 420} fill={NB.violet.deep} />
    <rect x={x - 20} y={GROUND - 30} width={40} height={36} rx={10} fill={NB.violet.deep} />
    <path d={`M${x},440 Q${x},380 ${x + 50},380`} stroke={NB.violet.deep} strokeWidth={14} fill="none" strokeLinecap="round" />
    <path d={`M${x + 28},386 L${x + 72},386 L${x + 64},420 L${x + 36},420Z`} fill={NB.violet.base} />
    <ellipse cx={x + 50} cy={424} rx={16} ry={8} fill={NB.yellow.light} />
  </svg>
);

export const StyleMatch: React.FC = () => {
  const frame = useCurrentFrame();
  const stride = 0.85; // mid-step for the still
  return (
    <AbsoluteFill style={{ background: NB.mint.base, overflow: "hidden" }}>
      {/* 1 · sky: pale yellow-mint, sun glow top right */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${mix(NB.yellow.light, NB.mint.light, 0.45)} 0%, ${NB.mint.light} 38%, ${NB.mint.base} 100%)` }} />
      <LightBlob x={1500} y={60} r={520} color={NB.yellow.base} opacity={0.5} />
      {/* clouds */}
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {[
          [1160, 90, 1], [1560, 140, 1.2], [1820, 60, 0.8], [900, 200, 0.7],
        ].map(([cx, cy, s], i) => (
          <g key={i} transform={`translate(${cx + Math.sin(frame / 120 + i) * 8} ${cy}) scale(${s})`} fill={alpha(mix(NB.yellow.light, NB.cream.light, 0.5), 0.85)}>
            <circle cx={-50} cy={6} r={30} />
            <circle cx={0} cy={-10} r={42} />
            <circle cx={50} cy={4} r={32} />
            <rect x={-80} y={4} width={160} height={34} rx={17} />
          </g>
        ))}
      </svg>
      {/* 2 · far city + far trees */}
      <FarCity />
      <Tree x={1250} y={640} s={0.5} seed="ft1" far />
      <Tree x={1700} y={620} s={0.6} seed="ft2" far />
      {/* 3 · green hill */}
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <path d="M800,760 Q1100,640 1400,700 Q1700,760 1960,660 L1960,900 L800,900Z" fill={NB.grass.base} />
        <path d="M800,760 Q1100,640 1400,700 Q1460,712 1520,726 Q1200,690 800,800Z" fill={alpha(NB.grass.light, 0.7)} />
      </svg>
      <Hedge x={1000} w={900} y={820} h={110} seed="hh" tone={NB.grass} />
      {/* 4 · mansion + garden */}
      <Mansion />
      <Tree x={1040} y={560} s={0.8} seed="t2" />
      <Tree x={60} y={470} s={1.15} seed="t1" />
      <Hedge x={-40} w={520} y={GROUND} h={140} seed="h1" />
      <Hedge x={700} w={460} y={GROUND} h={120} seed="h2" />
      <Fence x0={-20} x1={1200} y={GROUND} />
      <Lamp x={1560} />
      {/* 5 · sidewalk (lavender) */}
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <rect x={0} y={GROUND} width={1920} height={1080 - GROUND} fill={NB.periwinkle.base} />
        <rect x={0} y={GROUND} width={1920} height={18} fill={NB.periwinkle.light} />
        <rect x={0} y={GROUND + 18} width={1920} height={10} fill={alpha(NB.periwinkle.deep, 0.5)} />
        {[120, 520, 920, 1320, 1720].map((lx) => (
          <path key={lx} d={`M${lx},${GROUND + 60} L${lx + 150},${GROUND + 60}`} stroke={alpha(NB.periwinkle.light, 0.8)} strokeWidth={10} strokeLinecap="round" />
        ))}
        {[300, 1100].map((lx) => (
          <path key={lx} d={`M${lx},${GROUND + 150} L${lx + 260},${GROUND + 150}`} stroke={alpha(NB.periwinkle.deep, 0.45)} strokeWidth={10} strokeLinecap="round" />
        ))}
      </svg>
      {/* 6 · characters */}
      <Person
        x={1500}
        y={GROUND + 112}
        size={560}
        flip
        pose="wave"
        expression="happy"
        skin={NB.skinDeep}
        hair="short"
        hairTone={{ light: "#6E3A4A", base: "#45142A", deep: "#2E0C22" }}
        top="sweater"
        topTone={NB.blue}
        bottom="jeans"
        bottomTone={NB.plum}
        shoeTone={NB.violet}
        glasses={NB.plum.deep}
        stride={0.25}
        seed="dad"
      />
      <Person
        x={860}
        y={GROUND + 132}
        size={470}
        kid
        pose="strap"
        stride={stride}
        lean={4}
        expression="happy"
        skin={NB.skinPeach}
        hair="ponytail"
        hairTone={{ light: "#C25A3A", base: "#8E3214", deep: "#5A1A1A" }}
        hairAccent={NB.yellow.base}
        top="hoodie"
        topTone={NB.orange}
        bottom="jeans"
        bottomTone={NB.violet}
        shoeTone={NB.magenta}
        backpack={NB.magenta}
        seed="girl"
      />
      {/* foreground bushes (darker, closest layer) */}
      <Hedge x={-80} w={300} y={1110} h={150} seed="fg1" dark />
      <Hedge x={1680} w={320} y={1120} h={170} seed="fg2" dark />
      <Grain opacity={0.08} />
    </AbsoluteFill>
  );
};
