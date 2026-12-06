/**
 * Kit-Ref1 … Kit-Ref5 — one still per reference Sonal gave (Dec 2026), each the same KIND of scene in the
 * matched art style (palette, saturation, flat 2–3 step shading, hue-shifted shadows), but our own layout,
 * characters and objects (house rule: never redraw another channel's characters or frames).
 *   Ref1  isometric green eco-city on terraces, cyan rivers, a floating light beacon
 *   Ref2  isometric village: palisade, thatched huts, watchtowers, fields, villagers, animals
 *   Ref3  rainy purple street: a girl with an umbrella, people waiting at a bus stop
 *   Ref4  sunny street (= Kit-StyleMatch)
 *   Ref5  mint studio: an older man reading in an armchair with an IV drip, a sleeping cat
 * Everything keeps micro-life (sway, rain, float) so they can become animated shots later.
 */
import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, FONT, mix, NB, shadeOf, SPRINGS, Tone } from "../kit/theme";
import { Grain, LightBlob } from "../kit/atmosphere";
import { glide, microLife, orbitDrift, popIn, rndRange } from "../kit/motion";
import { Person } from "../kit/characters/Person";
import { useUid } from "../kit/shading";

type Pt = [number, number];
type Proj = (i: number, j: number, z?: number) => Pt;
const isoProj = (ox: number, oy: number, T: number): Proj => (i, j, z = 0) => [ox + (i - j) * T, oy + ((i + j) * T) / 2 - z];
const pts = (p: Pt[]) => p.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");

/**
 * Pops an SVG group in at frame `at` (pop spring: scale 0 -> ~1.06 -> 1 from the point (x, y) + 5-frame fade).
 * `at` undefined = already there (stills). Every scene takes `intro` (frame its entrance cascade starts).
 */
const PopG: React.FC<{ at?: number; x: number; y: number; children: React.ReactNode }> = ({ at, x, y, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (at === undefined) return <g>{children}</g>;
  const p = popIn(frame, fps, at);
  if (p.opacity <= 0) return null;
  return (
    <g opacity={p.opacity} transform={`translate(${x} ${y}) scale(${p.scale}) translate(${-x} ${-y})`}>
      {children}
    </g>
  );
};
/** Cascade start frame helper for a scene with an optional intro. 3–5 frames apart (house motion v2). */
const useAt = (intro?: number) => (i: number, gap = 4, start = 0) => (intro === undefined ? undefined : intro + start + i * gap);

/* ═══════════════════════════ shared iso pieces ═══════════════════════════ */

/** Iso box: top light, front-left base, front-right shade (hue-shifted). */
const IsoBox: React.FC<{ P: Proj; i: number; j: number; w: number; d: number; h: number; t: Tone; topCol?: string }> = ({ P, i, j, w, d, h, t, topCol }) => (
  <g>
    <polygon points={pts([P(i, j + d), P(i + w, j + d), P(i + w, j + d, h), P(i, j + d, h)])} fill={t.base} />
    <polygon points={pts([P(i + w, j), P(i + w, j + d), P(i + w, j + d, h), P(i + w, j, h)])} fill={shadeOf(t, 0.15)} />
    <polygon points={pts([P(i, j, h), P(i + w, j, h), P(i + w, j + d, h), P(i, j + d, h)])} fill={topCol ?? t.light} />
  </g>
);

/** Rounded flat tree / bush made of circles (deep back, base body, light top). */
const Bush: React.FC<{ x: number; y: number; r: number; t?: Tone; seed: string }> = ({ x, y, r, t = NB.leaf, seed }) => {
  const frame = useCurrentFrame();
  const sw = Math.sin(frame / 45 + rndRange(seed, 0, 6)) * r * 0.03;
  return (
    <g transform={`translate(${x + sw} ${y})`}>
      <ellipse cx={r * 0.15} cy={r * 0.15} rx={r * 1.3} ry={r * 0.45} fill={alpha(NB.teal.deep, 0.25)} />
      <circle cx={-r * 0.45} cy={-r * 0.55} r={r * 0.75} fill={mix(t.deep, NB.teal.deep, 0.3)} />
      <circle cx={r * 0.45} cy={-r * 0.5} r={r * 0.75} fill={mix(t.deep, NB.teal.deep, 0.3)} />
      <circle cx={0} cy={-r * 0.95} r={r * 0.8} fill={t.base} />
      <circle cx={-r * 0.4} cy={-r * 0.5} r={r * 0.6} fill={t.base} />
      <circle cx={r * 0.25} cy={-r * 1.15} r={r * 0.38} fill={t.light} />
    </g>
  );
};

/** Three-lobed fan plant (club-shaped leaves), its own design. */
const FanPlant: React.FC<{ x: number; y: number; s: number; t?: Tone; seed: string }> = ({ x, y, s, t = NB.leaf, seed }) => {
  const frame = useCurrentFrame();
  const rot = Math.sin(frame / 50 + rndRange(seed, 0, 6)) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
      <ellipse cx={4} cy={4} rx={40} ry={12} fill={alpha(NB.teal.deep, 0.25)} />
      {[-34, 0, 34].map((a, k) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0,0 Q-22,-30 -14,-52 Q0,-64 14,-52 Q22,-30 0,0Z" fill={k === 1 ? t.base : mix(t.deep, NB.teal.deep, 0.2)} />
          <path d="M0,-8 L0,-44" stroke={alpha(t.light, 0.7)} strokeWidth={4} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

/* ═══════════════════════════ Ref1: iso eco-city ═══════════════════════════ */

const CREAM = NB.cream;
const WIN = NB.teal.light;

/** Cream capsule tower with teal window dashes and an optional green glass dome. */
const Tower: React.FC<{ x: number; y: number; w: number; h: number; dome?: boolean; seed: string }> = ({ x, y, w, h, dome, seed }) => {
  const r = w / 2;
  const rows = Math.max(1, Math.floor((h - r) / 34));
  return (
    <g>
      <ellipse cx={x + 6} cy={y + 2} rx={r * 1.4} ry={r * 0.5} fill={alpha(NB.teal.deep, 0.3)} />
      <path d={`M${x - r},${y} L${x - r},${y - h + r} A${r},${r} 0 0 1 ${x + r},${y - h + r} L${x + r},${y} A${r},${r * 0.5} 0 0 1 ${x - r},${y}Z`} fill={CREAM.base} />
      <path d={`M${x + r * 0.3},${y + r * 0.48} L${x + r * 0.3},${y - h + r * 0.1} A${r},${r} 0 0 1 ${x + r},${y - h + r} L${x + r},${y} A${r},${r * 0.5} 0 0 1 ${x + r * 0.3},${y + r * 0.48}Z`} fill={shadeOf(CREAM, 0.12)} />
      <path d={`M${x - r * 0.55},${y - h + r * 0.6} Q${x - r * 0.5},${y - h + r * 0.1} ${x - r * 0.1},${y - h + r * 0.05}`} stroke={CREAM.light} strokeWidth={5} strokeLinecap="round" fill="none" />
      {new Array(rows).fill(0).map((_, k) => {
        const wy = y - r * 0.5 - 20 - k * 34;
        return (
          <g key={k}>
            <rect x={x - r * 0.62} y={wy} width={r * 0.55} height={10} rx={5} fill={WIN} />
            {rndRange(seed + k, 0, 1) > 0.35 && <rect x={x + r * 0.02} y={wy + 2} width={r * 0.42} height={9} rx={4.5} fill={mix(WIN, NB.teal.base, 0.4)} />}
          </g>
        );
      })}
      {dome && (
        <g>
          <circle cx={x} cy={y - h + r * 0.4} r={r * 0.62} fill={NB.grass.deep} />
          <circle cx={x - r * 0.08} cy={y - h + r * 0.32} r={r * 0.5} fill={NB.grass.base} />
          <circle cx={x - r * 0.2} cy={y - h + r * 0.18} r={r * 0.16} fill={NB.grass.light} />
        </g>
      )}
    </g>
  );
};

/** Iso terrace: cream wall (shaded right part) with a lawn top and a cream rim. */
const Terrace: React.FC<{ cx: number; top: number; rx: number; wall: number; id: string }> = ({ cx, top, rx, wall, id }) => {
  const ry = rx / 2;
  const side = `M${cx - rx},${top} L${cx - rx},${top + wall} A${rx},${ry} 0 0 0 ${cx + rx},${top + wall} L${cx + rx},${top}Z`;
  return (
    <g>
      <clipPath id={id}>
        <rect x={cx + rx * 0.35} y={top - 10} width={rx} height={ry + wall + 20} />
      </clipPath>
      <path d={side} fill={CREAM.base} />
      <path d={side} fill={shadeOf(CREAM, 0.12)} clipPath={`url(#${id})`} />
      <path d={`M${cx - rx},${top + wall * 0.55} A${rx},${ry} 0 0 0 ${cx + rx},${top + wall * 0.55}`} stroke={alpha(NB.teal.light, 0.55)} strokeWidth={8} strokeDasharray="26 18" fill="none" />
      <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill={CREAM.light} />
      <ellipse cx={cx} cy={top - 2} rx={rx - 16} ry={ry - 9} fill={NB.grass.base} />
      <ellipse cx={cx - rx * 0.15} cy={top - ry * 0.25} rx={rx * 0.6} ry={ry * 0.45} fill={alpha(NB.grass.light, 0.5)} />
    </g>
  );
};

export const RefCity: React.FC<{ intro?: number }> = ({ intro }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = useAt(intro);
  const cx = 960;
  const terraces = [
    { rx: 560, top: 930 },
    { rx: 430, top: 840 },
    { rx: 310, top: 755 },
    { rx: 200, top: 675 },
  ];
  // towers stand in the visible front band of each terrace
  const towers: { x: number; y: number; w: number; h: number; dome?: boolean; seed: string }[] = [];
  terraces.forEach((t, k) => {
    const inner = k < terraces.length - 1 ? terraces[k + 1].rx : 0;
    const rr = (t.rx + inner) / 2 + 10;
    const angles = k === 3 ? [200, 250, 300, 340, 30, 150] : [15, 40, 65, 115, 140, 165];
    angles.forEach((a, n) => {
      const rad = (a * Math.PI) / 180;
      const rrr = k === 3 ? t.rx * 0.65 : rr;
      towers.push({
        x: cx + Math.cos(rad) * rrr,
        y: t.top + Math.sin(rad) * rrr * 0.5,
        w: 50 + rndRange(`w${k}${n}`, -8, 14),
        h: 110 + rndRange(`h${k}${n}`, 0, 90) - k * 6,
        dome: rndRange(`d${k}${n}`, 0, 1) > 0.45,
        seed: `t${k}${n}`,
      });
    });
  });
  towers.sort((a, b) => a.y - b.y);
  const spireTop = 330;
  // beacon drops in from above on the slide spring (with an upward anticipation pull), then the beam pops on
  const drop = intro === undefined ? 0 : glide(frame, fps, intro + 100, -460, 0, 0.08);
  const beaconY = 170 + microLife(frame, 0).y + drop;
  const beam = intro === undefined ? { scale: 1, opacity: 1 } : popIn(frame, fps, intro + 150);
  const grid: React.ReactNode[] = [];
  for (let c = -2000; c < 3000; c += 120) {
    grid.push(<line key={`a${c}`} x1={0} y1={c} x2={1920} y2={c + 960} stroke={alpha(NB.grass.light, 0.55)} strokeWidth={4} />);
    grid.push(<line key={`b${c}`} x1={0} y1={c} x2={1920} y2={c - 960} stroke={alpha(NB.grass.light, 0.55)} strokeWidth={4} />);
  }
  const riverA = "M1560,-40 C1380,180 1060,120 820,240 C600,350 520,420 380,560 C260,690 160,760 -60,860";
  const riverB = "M1980,520 C1800,560 1720,700 1560,760 C1420,812 1380,900 1300,1120";
  const flow = -frame * 1.6;
  return (
    <AbsoluteFill style={{ background: NB.grass.base, overflow: "hidden" }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {/* lighter iso tiles + grid */}
        {[[300, 140], [1500, 300], [520, 880], [1700, 900], [1180, 60]].map(([x, y], k) => (
          <polygon key={k} points={pts([[x, y - 60], [x + 120, y], [x, y + 60], [x - 120, y]])} fill={alpha(NB.grass.light, 0.35)} />
        ))}
        {grid}
        {/* rivers: cyan body, light core, flowing cream dashes */}
        {[riverA, riverB].map((d, k) => (
          <g key={k}>
            <path d={d} stroke={NB.cyan.deep} strokeWidth={k ? 96 : 150} fill="none" strokeLinecap="round" />
            <path d={d} stroke={NB.cyan.base} strokeWidth={k ? 78 : 126} fill="none" strokeLinecap="round" />
            <path d={d} stroke={NB.cyan.light} strokeWidth={k ? 30 : 54} fill="none" strokeLinecap="round" />
            <path d={d} stroke={NB.cream.light} strokeWidth={6} strokeDasharray="14 70" strokeDashoffset={flow} fill="none" strokeLinecap="round" />
          </g>
        ))}
        {/* dark green ponds / islands */}
        {[[470, 690, 120], [700, 980, 150], [1260, 150, 70]].map(([x, y, r], k) => (
          <g key={k}>
            <ellipse cx={x} cy={y} rx={r} ry={r * 0.55} fill={NB.leaf.base} />
            <ellipse cx={x - r * 0.2} cy={y - r * 0.12} rx={r * 0.5} ry={r * 0.25} fill={alpha(NB.leaf.light, 0.6)} />
          </g>
        ))}
        {/* crop field, top right: rows of round plants */}
        <polygon points={pts([[1460, 260], [1760, 410], [1580, 500], [1280, 350]])} fill={NB.leaf.deep} />
        {new Array(6).fill(0).map((_, r) =>
          new Array(7).fill(0).map((__, c) => {
            const x = 1300 + c * 42 + r * 34;
            const y = 352 + c * 21 - r * 17 - 6;
            return (
              <PopG key={`${r}${c}`} at={at(r + c, 4, 40 + (c % 2) * 2)} x={x} y={y + 10}>
                <circle cx={x} cy={y} r={15} fill={NB.leaf.base} />
                <circle cx={x - 4} cy={y - 5} r={7} fill={NB.grass.light} />
              </PopG>
            );
          }),
        )}
        {/* fan plants and bushes */}
        {[[200, 400, 1], [330, 470, 0.8], [1120, 330, 0.8], [1720, 640, 1.1], [1800, 760, 0.8], [150, 950, 1.2], [1550, 980, 1]].map(([x, y, s], k) => (
          <PopG key={k} at={at(k, 4, 8)} x={x} y={y}>
            <FanPlant x={x} y={y} s={s} seed={`fp${k}`} t={k % 2 ? NB.leaf : NB.grass} />
          </PopG>
        ))}
        {/* small towers on islands */}
        <PopG at={at(0, 4, 20)} x={470} y={672}>
          <Tower x={470} y={672} w={44} h={110} dome seed="i1" />
        </PopG>
        <PopG at={at(1, 4, 20)} x={1260} y={142}>
          <Tower x={1260} y={142} w={36} h={80} seed="i2" />
        </PopG>
        {/* terraced city: terraces rise one after another */}
        {terraces.map((t, k) => (
          <PopG key={k} at={at(k, 5)} x={cx} y={t.top + 64}>
            <Terrace cx={cx} top={t.top} rx={t.rx} wall={64} id={`ter${k}`} />
          </PopG>
        ))}
        {/* central spire with a branch */}
        <PopG at={at(4, 5)} x={cx} y={terraces[3].top}>
          <Tower x={cx - 10} y={terraces[3].top + 10} w={74} h={terraces[3].top + 10 - spireTop} seed="sp" />
          <path d={`M${cx + 20},${470} Q${cx + 110},${450} ${cx + 110},${370}`} stroke={CREAM.base} strokeWidth={42} strokeLinecap="round" fill="none" />
          <circle cx={cx + 110} cy={360} r={26} fill={NB.grass.base} />
          <circle cx={cx + 104} cy={352} r={10} fill={NB.grass.light} />
        </PopG>
        {towers.map((t, k) => (
          <PopG key={k} at={at(k, 3, 30)} x={t.x} y={t.y}>
            <Tower {...t} />
          </PopG>
        ))}
        {/* green bushes on the terraces */}
        {terraces.map((t, k) =>
          [110, 230, 300].map((a, n) => {
            const rad = (a * Math.PI) / 180;
            const bx = cx + Math.cos(rad) * t.rx * 0.82;
            const by = t.top + Math.sin(rad) * t.rx * 0.41;
            return (
              <PopG key={`${k}${n}`} at={at(k * 3 + n, 3, 70)} x={bx} y={by}>
                <Bush x={bx} y={by} r={22} seed={`b${k}${n}`} t={NB.grass} />
              </PopG>
            );
          }),
        )}
        {/* light beam from the beacon to the spire (pops on, scaling down from the beacon) */}
        <g opacity={beam.opacity} transform={`translate(0 ${beaconY + 20}) scale(1 ${beam.scale}) translate(0 ${-(beaconY + 20)})`}>
          <polygon points={pts([[cx - 30, beaconY + 20], [cx + 30, beaconY + 20], [cx + 70, spireTop + 30], [cx - 90, spireTop + 30]])} fill={alpha(NB.cream.light, 0.55)} />
          <ellipse cx={cx - 10} cy={spireTop + 24} rx={30} ry={14} fill={NB.yellow.light} />
          <ellipse cx={cx - 10} cy={spireTop + 24} rx={18} ry={8} fill={NB.cream.light} />
        </g>
      </svg>
      {/* floating beacon: our own object (a glowing ring with a core), drifting and rotating */}
      <LightBlob x={cx} y={beaconY} r={260} color={NB.yellow.light} opacity={0.8} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <g transform={`translate(${cx} ${beaconY})`}>
          <ellipse rx={140} ry={44} fill={NB.violet.deep} />
          <ellipse rx={140} ry={44} cy={-14} fill={NB.violet.base} />
          <ellipse rx={100} ry={26} cy={-16} fill={NB.violet.deep} />
          <path d="M-120,-30 Q-60,-58 20,-56" stroke={alpha(NB.violet.light, 0.8)} strokeWidth={10} strokeLinecap="round" fill="none" />
          {[0, 1, 2, 3, 4, 5].map((k) => {
            const a = ((orbitDrift(frame, 1.2) + k * 60) * Math.PI) / 180;
            return <circle key={k} cx={Math.cos(a) * 120} cy={-6 + Math.sin(a) * 34} r={9} fill={Math.sin(a) > 0 ? NB.yellow.light : NB.yellow.deep} />;
          })}
          <circle cy={-70} r={46} fill={NB.magenta.deep} />
          <circle cy={-74} r={40} fill={NB.magenta.base} />
          <circle cx={-14} cy={-88} r={14} fill={NB.magenta.light} />
          <path d="M-28,-96 Q-16,-110 0,-112" stroke={NB.cream.light} strokeWidth={7} strokeLinecap="round" fill="none" />
        </g>
      </svg>
      <Grain opacity={0.08} />
    </AbsoluteFill>
  );
};

/* ═══════════════════════════ Ref2: iso village ═══════════════════════════ */

const LOG = { light: "#E0703A", base: "#C24A2A", deep: "#8A2A22" };
const THATCH = { light: NB.yellow.base, base: NB.orange.light, deep: NB.orange.base };
const WALL = { light: NB.cream.light, base: mix(NB.cream.base, NB.pink.light, 0.45), deep: mix(NB.pink.base, NB.orange.base, 0.3) };

const Log: React.FC<{ x: number; y: number; h?: number; k: number }> = ({ x, y, h = 74, k }) => (
  <g>
    <path d={`M${x - 11},${y} L${x - 11},${y - h + 10} Q${x},${y - h - 8} ${x + 11},${y - h + 10} L${x + 11},${y}Z`} fill={k % 2 ? LOG.base : mix(LOG.base, LOG.light, 0.3)} />
    <path d={`M${x + 3},${y} L${x + 3},${y - h + 4} Q${x + 9},${y - h + 2} ${x + 11},${y - h + 10} L${x + 11},${y}Z`} fill={LOG.deep} />
  </g>
);

const Palisade: React.FC<{ P: Proj; from: Pt; to: Pt; gap?: [number, number] }> = ({ P, from, to, gap }) => {
  const n = Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / 0.28);
  return (
    <g>
      {new Array(n + 1).fill(0).map((_, k) => {
        const f = k / n;
        if (gap && f > gap[0] && f < gap[1]) return null;
        const [x, y] = P(from[0] + (to[0] - from[0]) * f, from[1] + (to[1] - from[1]) * f);
        return <Log key={k} x={x} y={y} k={k} />;
      })}
    </g>
  );
};

/** Hut with a thatched hip roof. */
const Hut: React.FC<{ P: Proj; i: number; j: number; w: number; d: number; h?: number }> = ({ P, i, j, w, d, h = 50 }) => {
  const o = 0.22; // roof overhang
  const apex = P(i + w / 2, j + d / 2, h + 70);
  const c = [P(i - o, j - o, h), P(i + w + o, j - o, h), P(i + w + o, j + d + o, h), P(i - o, j + d + o, h)];
  const door = [P(i + w * 0.35, j + d), P(i + w * 0.62, j + d), P(i + w * 0.62, j + d, h * 0.7), P(i + w * 0.35, j + d, h * 0.7)];
  return (
    <g>
      <IsoBox P={P} i={i} j={j} w={w} d={d} h={h} t={WALL} />
      <polygon points={pts(door)} fill={NB.violet.deep} />
      <polygon points={pts([P(i + w, j + d * 0.3, h * 0.35), P(i + w, j + d * 0.6, h * 0.35), P(i + w, j + d * 0.6, h * 0.75), P(i + w, j + d * 0.3, h * 0.75)])} fill={NB.blue.deep} />
      <polygon points={pts([c[0], c[1], apex])} fill={THATCH.deep} />
      <polygon points={pts([c[3], c[0], apex])} fill={THATCH.light} />
      <polygon points={pts([c[1], c[2], apex])} fill={shadeOf(THATCH, 0.1)} />
      <polygon points={pts([c[2], c[3], apex])} fill={THATCH.base} />
      {/* thatch streaks */}
      {[0.25, 0.45, 0.65].map((f) => {
        const a: Pt = [c[3][0] + (c[2][0] - c[3][0]) * f, c[3][1] + (c[2][1] - c[3][1]) * f];
        return <path key={f} d={`M${a[0]},${a[1] - 6} L${a[0] + (apex[0] - a[0]) * 0.35},${a[1] + (apex[1] - a[1]) * 0.35}`} stroke={THATCH.light} strokeWidth={6} strokeLinecap="round" />;
      })}
      {[0.3, 0.6].map((f) => {
        const a: Pt = [c[3][0] + (c[0][0] - c[3][0]) * f, c[3][1] + (c[0][1] - c[3][1]) * f];
        return <path key={f} d={`M${a[0]},${a[1] - 4} L${a[0] + (apex[0] - a[0]) * 0.3},${a[1] + (apex[1] - a[1]) * 0.3}`} stroke={NB.yellow.light} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};

const WatchTower: React.FC<{ P: Proj; i: number; j: number }> = ({ P, i, j }) => {
  const legs: Pt[] = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)];
  return (
    <g>
      {legs.map(([x, y], k) => (
        <rect key={k} x={x - 7} y={y - 120} width={14} height={120} fill={k === 1 ? LOG.deep : LOG.base} />
      ))}
      <path d={`M${legs[3][0]},${legs[3][1] - 40} L${legs[2][0]},${legs[2][1] - 100} M${legs[3][0]},${legs[3][1] - 100} L${legs[2][0]},${legs[2][1] - 40}`} stroke={LOG.deep} strokeWidth={6} />
      <g transform="translate(0 -120)">
        <IsoBox P={P} i={i - 0.15} j={j - 0.15} w={1.3} d={1.3} h={14} t={LOG} />
        <Hut P={P} i={i - 0.05} j={j - 0.05} w={1.1} d={1.1} h={42} />
      </g>
    </g>
  );
};

/** Tiny villager (own design), ~50 px tall. */
const Villager: React.FC<{ x: number; y: number; top: string; bottom: string; skin?: string; hair?: string; armUp?: boolean; seed: string }> = ({ x, y, top, bottom, skin = NB.skinDeep.base, hair = "#3A1424", armUp, seed }) => {
  const frame = useCurrentFrame();
  const m = microLife(frame, rndRange(seed, 0, 200));
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={2} cy={0} rx={14} ry={5} fill={alpha(NB.plum.deep, 0.25)} />
      <rect x={-7} y={-22} width={6} height={22} rx={3} fill={shadeOf({ light: bottom, base: bottom, deep: bottom }, 0.3)} />
      <rect x={1} y={-22} width={6} height={22} rx={3} fill={bottom} />
      <rect x={-9} y={-44} width={18} height={26} rx={8} fill={top} />
      <rect x={-9} y={-44} width={7} height={26} rx={4} fill={alpha(NB.plum.deep, 0.25)} />
      {armUp ? <rect x={6} y={-62 + m.y * 0.5} width={6} height={22} rx={3} fill={skin} /> : <rect x={7} y={-40} width={5} height={18} rx={2.5} fill={skin} />}
      <circle cx={0} cy={-52} r={8} fill={skin} />
      <path d="M-8,-52 Q-9,-62 0,-62 Q8,-62 8,-56 Q2,-58 -4,-54 L-5,-44 Q-9,-46 -8,-52Z" fill={hair} />
    </g>
  );
};

const Sheep: React.FC<{ x: number; y: number; flip?: boolean }> = ({ x, y, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <ellipse cx={0} cy={2} rx={22} ry={6} fill={alpha(NB.plum.deep, 0.2)} />
    <rect x={-12} y={-12} width={5} height={12} rx={2} fill={NB.plum.base} />
    <rect x={7} y={-12} width={5} height={12} rx={2} fill={NB.plum.base} />
    {[[-10, -20], [0, -24], [10, -20], [-4, -14], [6, -14]].map(([a, b], k) => (
      <circle key={k} cx={a} cy={b} r={9} fill={k < 3 ? NB.cream.light : NB.cream.deep} />
    ))}
    <ellipse cx={20} cy={-22} rx={7} ry={8} fill={NB.plum.base} />
    <circle cx={22} cy={-24} r={1.8} fill={NB.cream.light} />
  </g>
);

const Hen: React.FC<{ x: number; y: number; t?: Tone }> = ({ x, y, t = NB.magenta }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={1} rx={10} ry={3} fill={alpha(NB.plum.deep, 0.2)} />
    <ellipse cx={0} cy={-10} rx={9} ry={8} fill={t.base} />
    <circle cx={7} cy={-18} r={5} fill={t.base} />
    <path d="M-8,-12 L-14,-20 L-6,-16Z" fill={t.deep} />
    <path d="M11,-18 L15,-17 L11,-15Z" fill={NB.yellow.base} />
    <rect x={-2} y={-3} width={2} height={4} fill={NB.orange.deep} />
  </g>
);

export const RefVillage: React.FC<{ intro?: number }> = ({ intro }) => {
  const at = useAt(intro);
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const P = isoProj(700, 40, 64);
  const ground = mix(NB.orange.light, NB.yellow.deep, 0.35);
  const flame = 1 + Math.sin(frame / 4) * 0.08;
  const fire = P(2.4, 2.2);
  const villagers: [number, number, string, string, boolean?][] = [
    [3.6, 2.5, NB.magenta.base, NB.cyan.base, true], [4.3, 3.0, NB.yellow.base, NB.violet.base], [2.0, 4.2, NB.cyan.base, NB.plum.base],
    [5.2, 4.6, NB.orange.base, NB.blue.base, true], [6.1, 5.3, NB.red.base, NB.grass.base], [3.2, 5.8, NB.grass.base, NB.plum.base],
    [7.4, 6.4, NB.yellow.base, NB.magenta.base, true], [8.0, 3.2, NB.blue.base, NB.cream.deep],
  ];
  return (
    <AbsoluteFill style={{ background: NB.grass.light, overflow: "hidden" }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {/* outside lawn tiles */}
        {new Array(14).fill(0).map((_, k) => {
          const c = P(-4 + (k % 7) * 3, 9 + Math.floor(k / 7) * 3);
          return <polygon key={k} points={pts([[c[0], c[1] - 40], [c[0] + 80, c[1]], [c[0], c[1] + 40], [c[0] - 80, c[1]]])} fill={alpha(NB.grass.base, 0.35)} />;
        })}
        {/* village ground inside the wall */}
        <polygon points={pts([P(0, 0), P(10, 0), P(10, 8), P(0, 8)])} fill={ground} />
        {/* paths */}
        <polygon points={pts([P(4.4, 0.6), P(5.4, 0.6), P(5.4, 8), P(4.4, 8)])} fill={mix(NB.yellow.light, NB.cream.base, 0.4)} />
        <polygon points={pts([P(4.4, 8), P(5.4, 8), P(5.4, 14), P(4.4, 14)])} fill={alpha(mix(NB.yellow.light, NB.cream.base, 0.4), 0.85)} />
        <polygon points={pts([P(0.6, 2.0), P(9.4, 2.0), P(9.4, 2.8), P(0.6, 2.8)])} fill={mix(NB.yellow.light, NB.cream.base, 0.4)} />
        {/* back palisade */}
        <PopG at={at(0, 4, 20)} x={P(5, 0)[0]} y={P(5, 0)[1]}>
          <Palisade P={P} from={[0, 0]} to={[10, 0]} />
        </PopG>
        <PopG at={at(1, 4, 20)} x={P(0, 4)[0]} y={P(0, 4)[1]}>
          <Palisade P={P} from={[0, 0]} to={[0, 8]} />
        </PopG>
        <PopG at={at(2, 4, 20)} x={P(0, 0)[0]} y={P(0, 0)[1]}>
          <WatchTower P={P} i={-0.5} j={-0.5} />
        </PopG>
        {/* huts, back to front */}
        {[
          [1, 0.6, 2, 1.3], [6.4, 0.6, 2.2, 1.3], [0.8, 3.4, 1.6, 1.6],
        ].map(([i, j, w, d], k) => (
          <PopG key={k} at={at(k, 5, 36)} x={P(i + w / 2, j + d)[0]} y={P(i + w / 2, j + d)[1]}>
            <Hut P={P} i={i} j={j} w={w} d={d} />
          </PopG>
        ))}
        {/* campfire */}
        <PopG at={at(0, 4, 56)} x={fire[0]} y={fire[1]}>
          <ellipse cx={fire[0]} cy={fire[1]} rx={50} ry={25} fill={mix(NB.yellow.light, NB.cream.base, 0.3)} />
          {new Array(8).fill(0).map((_, k) => {
            const a = (k / 8) * Math.PI * 2;
            return <ellipse key={k} cx={fire[0] + Math.cos(a) * 30} cy={fire[1] + Math.sin(a) * 15} rx={8} ry={6} fill={NB.lilac.deep} />;
          })}
          <rect x={fire[0] - 22} y={fire[1] - 6} width={44} height={9} rx={4} fill={LOG.deep} transform={`rotate(20 ${fire[0]} ${fire[1]})`} />
          <g transform={`translate(${fire[0]} ${fire[1] - 2}) scale(1 ${flame})`}>
            <path d="M0,-48 Q20,-20 14,-4 Q0,6 -14,-4 Q-20,-20 0,-48Z" fill={NB.orange.base} />
            <path d="M0,-32 Q11,-14 8,-4 Q0,2 -8,-4 Q-11,-14 0,-32Z" fill={NB.yellow.base} />
            <circle cx={0} cy={-8} r={5} fill={NB.cream.light} />
          </g>
          <LightBlobSvg x={fire[0]} y={fire[1] - 20} r={110} color={NB.yellow.light} />
        </PopG>
        {[
          [6.6, 4.0, 1.8, 1.4], [2.4, 6.0, 1.4, 1.2],
        ].map(([i, j, w, d], k) => (
          <PopG key={k} at={at(k + 3, 5, 36)} x={P(i + w / 2, j + d)[0]} y={P(i + w / 2, j + d)[1]}>
            <Hut P={P} i={i} j={j} w={w} d={d} />
          </PopG>
        ))}
        {villagers.map(([i, j, t, b, up], k) => {
          const [x, y] = P(i, j);
          return (
            <PopG key={k} at={at(k, 4, 70)} x={x} y={y}>
              <Villager x={x} y={y} top={t} bottom={b} armUp={up} seed={`v${k}`} skin={k % 3 === 0 ? NB.skinMedium.base : NB.skinDeep.base} />
            </PopG>
          );
        })}
        {/* front palisade with a gate gap */}
        <PopG at={at(3, 4, 20)} x={P(10, 4)[0]} y={P(10, 4)[1]}>
          <Palisade P={P} from={[10, 0]} to={[10, 8]} />
        </PopG>
        <PopG at={at(4, 4, 20)} x={P(5, 8)[0]} y={P(5, 8)[1]}>
          <Palisade P={P} from={[0, 8]} to={[10, 8]} gap={[0.43, 0.55]} />
        </PopG>
        <PopG at={at(5, 4, 20)} x={P(10, 8)[0]} y={P(10, 8)[1]}>
          <WatchTower P={P} i={9.5} j={7.5} />
        </PopG>
        {/* fields outside, bottom right */}
        {[[11.5, 9.5], [13.2, 9.5], [11.5, 11.4]].map(([i, j], f) => (
          <PopG key={f} at={at(f, 4, 100)} x={P(i + 0.75, j + 0.8)[0]} y={P(i + 0.75, j + 0.8)[1]}>
            <polygon points={pts([P(i, j), P(i + 1.5, j), P(i + 1.5, j + 1.6), P(i, j + 1.6)])} fill={mix(NB.orange.deep, NB.plum.base, 0.25)} />
            {new Array(4).fill(0).map((_, r) =>
              new Array(4).fill(0).map((__, c) => {
                const [x, y] = P(i + 0.2 + c * 0.37, j + 0.25 + r * 0.38);
                return (
                  <g key={`${r}${c}`}>
                    <circle cx={x} cy={y - 6} r={9} fill={f === 1 ? NB.yellow.base : NB.leaf.base} />
                    <circle cx={x - 3} cy={y - 9} r={4} fill={f === 1 ? NB.yellow.light : NB.grass.light} />
                  </g>
                );
              }),
            )}
          </PopG>
        ))}
        {/* farmhouse outside */}
        <PopG at={at(5, 5, 36)} x={P(16, 9)[0]} y={P(16, 9)[1]}>
          <Hut P={P} i={15.2} j={7.6} w={1.6} d={1.4} />
        </PopG>
        {/* animals */}
        {[[12.8, 7.6], [13.6, 8.2], [14.4, 7.4], [12.2, 13.6]].map(([i, j], k) => {
          const [x, y] = P(i, j);
          return (
            <PopG key={k} at={at(k, 4, 116)} x={x} y={y}>
              <Sheep x={x} y={y} flip={k % 2 === 1} />
            </PopG>
          );
        })}
        {[[11.4, 8.3], [11.9, 7.8], [14.8, 9.2], [10.9, 13.2], [15.6, 11]].map(([i, j], k) => {
          const [x, y] = P(i, j);
          // hens peck: a quick snap dip every ~1.5 s
          const peck = Math.max(0, Math.sin((frame + k * 23) / 14)) ** 6 * 6;
          return (
            <PopG key={k} at={at(k, 3, 130)} x={x} y={y}>
              <g transform={`translate(0 ${peck})`}>
                <Hen x={x} y={y} t={k % 2 ? NB.violet : NB.magenta} />
              </g>
            </PopG>
          );
        })}
        {[[12.5, 10.8, NB.yellow.base, NB.blue.base], [14.6, 10.2, NB.cyan.base, NB.plum.base], [5.0, 10.5, NB.magenta.base, NB.violet.base], [4.6, 12.5, NB.cream.base, NB.cyan.base]].map(([i, j, t, b], k) => {
          // the last villager walks up the path to the gate (slide spring + anticipation)
          const jj = k === 3 && intro !== undefined ? glide(frame, fps, intro + 120, 13.6, 9.4, 0.06) : (j as number);
          const [x, y] = P(i as number, jj);
          return (
            <PopG key={k} at={at(k, 4, 84)} x={x} y={y}>
              <Villager x={x} y={y} top={t as string} bottom={b as string} seed={`o${k}`} />
            </PopG>
          );
        })}
        {/* rocks */}
        {[[8.2, 12.5], [1.5, 10.5], [16.5, 12.8]].map(([i, j], k) => {
          const [x, y] = P(i, j);
          return (
            <g key={k}>
              <path d={`M${x - 44},${y} Q${x - 46},${y - 34} ${x - 14},${y - 40} Q${x + 30},${y - 44} ${x + 40},${y} Z`} fill={mix(NB.lilac.deep, NB.plum.base, 0.35)} />
              <path d={`M${x + 6},${y - 42} Q${x + 30},${y - 42} ${x + 40},${y} L${x + 4},${y}Z`} fill={mix(NB.lilac.deep, NB.plum.deep, 0.5)} />
              <path d={`M${x - 30},${y - 22} Q${x - 26},${y - 34} ${x - 12},${y - 36}`} stroke={alpha(NB.lilac.light, 0.7)} strokeWidth={6} strokeLinecap="round" fill="none" />
            </g>
          );
        })}
        {/* forest: top right and bottom left, big round clumps */}
        {new Array(22).fill(0).map((_, k) => {
          const x = 1380 + (k % 6) * 95 + rndRange(`fx${k}`, -30, 30);
          const y = -20 + Math.floor(k / 6) * 90 + rndRange(`fy${k}`, -20, 20) + (k % 6) * 30;
          return (
            <PopG key={k} at={at(k, 3)} x={x} y={y}>
              <Bush x={x} y={y} r={58} seed={`f${k}`} t={k % 3 === 0 ? NB.grass : NB.leaf} />
            </PopG>
          );
        })}
        {new Array(12).fill(0).map((_, k) => {
          const x = 60 + (k % 4) * 110 + rndRange(`gx${k}`, -30, 30);
          const y = 760 + Math.floor(k / 4) * 110 + rndRange(`gy${k}`, -20, 20) - (k % 4) * 20;
          return (
            <PopG key={`g${k}`} at={at(k, 3, 6)} x={x} y={y}>
              <Bush x={x} y={y} r={62} seed={`g${k}`} t={k % 2 ? NB.leaf : NB.grass} />
            </PopG>
          );
        })}
        {[[1820, 980], [1700, 1060], [1900, 860]].map(([x, y], k) => (
          <Bush key={`h${k}`} x={x} y={y} r={70} seed={`h${k}`} />
        ))}
      </svg>
      <Grain opacity={0.08} />
    </AbsoluteFill>
  );
};

/**
 * Radial glow inside an <svg> (no CSS filter). Smooth radialGradient — never stacked alpha circles
 * (those show hard ring edges in the render; found in showreel round 1).
 */
const LightBlobSvg: React.FC<{ x: number; y: number; r: number; color: string; strength?: number }> = ({ x, y, r, color, strength = 0.45 }) => {
  const id = useUid("glow");
  return (
    <g>
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor={color} stopOpacity={strength} />
          <stop offset="45%" stopColor={color} stopOpacity={strength * 0.35} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
    </g>
  );
};

/* ═══════════════════════════ Ref3: rainy purple street ═══════════════════════════ */

export const RefRain: React.FC<{ intro?: number }> = ({ intro }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // the girl walks in on the slide spring (anticipation pull first); stride and lean follow her speed
  const gX = (f: number) => (intro === undefined ? 820 : glide(f, fps, intro + 52, 250, 860, 0.06));
  const gx = gX(frame);
  const gv = gX(frame) - gX(frame - 1);
  const gk = Math.min(1, Math.abs(gv) / 12);
  const gStride = intro === undefined ? 0.7 : gk > 0.04 ? Math.sin(frame / 5) * (0.4 + 0.6 * gk) : 0;
  const gHair = intro === undefined ? 0 : Math.max(-25, Math.min(25, (gX(frame - 3) - gX(frame - 4)) * 2.2));
  // after she stops: secondary action — her eyes dart to the people at the bus stop and back (snap spring)
  const glance = intro === undefined ? 0 : -spring({ frame: frame - intro - 150, fps, config: SPRINGS.snap }) + spring({ frame: frame - intro - 215, fps, config: SPRINGS.snap });
  const GROUND = 905;
  const skyTop = NB.violet.base;
  const far = mix(NB.violet.light, NB.lilac.base, 0.3);
  const block = mix(NB.lilac.base, NB.lilac.light, 0.35);
  const rain = new Array(140).fill(0).map((_, k) => {
    const x0 = rndRange(`rx${k}`, -200, 2000);
    const speed = rndRange(`rs${k}`, 16, 24);
    const y = ((rndRange(`ry${k}`, 0, 1300) + frame * speed) % 1300) - 120;
    const x = x0 - (y + 120) * 0.12;
    const len = rndRange(`rl${k}`, 30, 60);
    return { x, y, len, a: rndRange(`ra${k}`, 0.35, 0.75) };
  });
  return (
    <AbsoluteFill style={{ background: skyTop, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${mix(NB.violet.base, NB.violet.deep, 0.2)} 0%, ${NB.violet.base} 45%, ${mix(NB.violet.light, NB.lilac.base, 0.2)} 100%)` }} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {/* far city */}
        {[[0, 380, 160], [150, 470, 130], [270, 330, 120], [380, 520, 160], [560, 420, 150], [700, 560, 140], [820, 450, 120]].map(([x, t, w], k) => (
          <g key={k}>
            <rect x={x} y={t} width={w} height={GROUND - t} rx={6} fill={k % 2 ? far : mix(far, NB.violet.base, 0.3)} />
            {[0.25, 0.6].map((f) => (
              <rect key={f} x={x + w * f} y={t + 30} width={w * 0.18} height={GROUND - t - 60} rx={6} fill={alpha(NB.lilac.light, 0.18)} />
            ))}
          </g>
        ))}
        {/* mid building, blue-violet, with a pitched roof */}
        <path d={`M560,620 L700,520 L1000,520 L1080,620Z`} fill={mix(NB.blue.base, NB.violet.base, 0.55)} />
        <rect x={580} y={618} width={480} height={GROUND - 618} fill={mix(NB.blue.light, NB.violet.light, 0.5)} />
        <rect x={580} y={618} width={130} height={GROUND - 618} fill={mix(NB.blue.base, NB.violet.base, 0.5)} />
        {[0, 1].map((r) =>
          [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={760 + c * 96} y={660 + r * 110} width={60} height={70} rx={8} fill={mix(NB.blue.base, NB.violet.deep, 0.35)} />),
        )}
        {/* big apartment block on the right */}
        <rect x={1060} y={-40} width={900} height={GROUND + 40} fill={block} />
        <rect x={1060} y={-40} width={40} height={GROUND + 40} fill={mix(block, NB.violet.base, 0.35)} />
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2, 3, 4].map((c) => {
            const x = 1140 + c * 160;
            const y = 40 + r * 190;
            const lit = (r * 5 + c) % 7 === 3;
            return (
              <g key={`${r}${c}`}>
                <rect x={x - 10} y={y - 10} width={120} height={140} rx={10} fill={mix(block, NB.lilac.light, 0.5)} />
                <rect x={x} y={y} width={100} height={120} rx={6} fill={lit ? NB.yellow.light : mix(NB.violet.base, NB.lilac.deep, 0.35)} />
                <rect x={x + 46} y={y} width={8} height={120} fill={mix(block, NB.lilac.light, 0.5)} />
                <rect x={x} y={y + 52} width={100} height={8} fill={mix(block, NB.lilac.light, 0.5)} />
                {!lit && <rect x={x + 6} y={y + 6} width={34} height={42} rx={4} fill={alpha(NB.violet.light, 0.55)} />}
                {lit && <rect x={x} y={y + 60} width={100} height={60} fill={alpha(NB.orange.light, 0.5)} />}
              </g>
            );
          }),
        )}
        {/* entrance */}
        <rect x={1700} y={GROUND - 220} width={170} height={220} rx={14} fill={mix(NB.violet.base, NB.plum.base, 0.25)} />
        <rect x={1714} y={GROUND - 206} width={142} height={206} rx={10} fill={alpha(NB.yellow.light, 0.75)} />
        {/* bus stop shelter */}
        <rect x={130} y={GROUND - 300} width={420} height={24} rx={10} fill={NB.violet.deep} />
        <rect x={150} y={GROUND - 280} width={14} height={280} fill={NB.violet.deep} />
        <rect x={516} y={GROUND - 280} width={14} height={280} fill={NB.violet.deep} />
        <rect x={170} y={GROUND - 270} width={340} height={200} rx={8} fill={alpha(NB.lilac.light, 0.22)} />
        <rect x={230} y={GROUND - 92} width={240} height={16} rx={8} fill={NB.violet.deep} />
        <rect x={570} y={GROUND - 360} width={12} height={360} fill={NB.violet.deep} />
        <rect x={540} y={GROUND - 400} width={72} height={72} rx={36} fill={NB.yellow.base} />
        <rect x={556} y={GROUND - 384} width={40} height={40} rx={20} fill={NB.violet.deep} />
        {/* street lamp with warm glow */}
        <rect x={980} y={GROUND - 430} width={14} height={430} fill={NB.violet.deep} />
        <path d={`M987,${GROUND - 430} Q987,${GROUND - 480} 1040,${GROUND - 480}`} stroke={NB.violet.deep} strokeWidth={12} fill="none" />
        <path d={`M1016,${GROUND - 476} L1064,${GROUND - 476} L1056,${GROUND - 446} L1024,${GROUND - 446}Z`} fill={NB.violet.base} />
        <LightBlobSvg x={1040} y={GROUND - 440} r={150} color={NB.yellow.light} strength={0.55} />
        <polygon points={pts([[1028, GROUND - 446], [1052, GROUND - 446], [1130, GROUND], [950, GROUND]])} fill={alpha(NB.yellow.light, 0.12)} />
        {/* pavement + puddles */}
        <rect x={0} y={GROUND} width={1920} height={1080 - GROUND} fill={mix(NB.periwinkle.base, NB.lilac.light, 0.2)} />
        <rect x={0} y={GROUND} width={1920} height={16} fill={NB.periwinkle.light} />
        {[[300, 990, 150], [1260, 1010, 200], [1700, 960, 110]].map(([x, y, r], k) => (
          <g key={k}>
            <ellipse cx={x} cy={y} rx={r} ry={r * 0.16} fill={mix(NB.violet.light, NB.periwinkle.deep, 0.5)} />
            <ellipse cx={x + r * 0.2} cy={y - 2} rx={r * 0.4} ry={r * 0.05} fill={alpha(NB.lilac.light, 0.7)} />
            <ellipse cx={x - r * 0.3} cy={y + 1} rx={(10 + ((frame + k * 20) % 40)) * 1.2} ry={(10 + ((frame + k * 20) % 40)) * 0.25} fill="none" stroke={alpha(NB.lilac.light, 1 - ((frame + k * 20) % 40) / 40)} strokeWidth={3} />
          </g>
        ))}
      </svg>
      {/* people waiting at the bus stop: pushed toward the background violet (atmospheric depth) */}
      <Person x={270} y={GROUND + 4} size={330} in={intro === undefined ? 0 : intro + 60} pose="phone" expression="neutral" dim={0.62} dimTo={NB.violet.deep} hair="long" top="sweater" topTone={NB.magenta} bottom="jeans" bottomTone={NB.blue} seed="bs1" shadow={false} />
      <Person x={420} y={GROUND + 4} size={350} in={intro === undefined ? 0 : intro + 66} flip pose="shrug" expression="happy" talking dim={0.62} dimTo={NB.violet.deep} hair="short" top="hoodie" topTone={NB.orange} bottom="jeans" bottomTone={NB.plum} seed="bs2" shadow={false} />
      {/* the girl: brightest, most saturated thing in the frame */}
      <Person
        x={gx}
        y={GROUND + 120}
        size={460}
        kid
        pose="strap"
        stride={gStride}
        lean={intro === undefined ? 4 : 6 * gk}
        hairSwing={gHair}
        pupil={[glance, 0.4]}
        expression="worried"
        look={[0, 1]}
        skin={NB.skinPeach}
        hair="ponytail"
        hairTone={{ light: "#C25A3A", base: "#8E3214", deep: "#5A1A1A" }}
        hairAccent={NB.cyan.base}
        top="hoodie"
        topTone={NB.yellow}
        bottom="jeans"
        bottomTone={NB.blue}
        shoeTone={NB.plum}
        umbrella={NB.orange}
        seed="rain"
      />
      {/* rain */}
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {rain.map((r, k) => (
          <path key={k} d={`M${r.x},${r.y} l${-r.len * 0.12},${r.len}`} stroke={alpha(NB.lilac.light, r.a)} strokeWidth={6} strokeLinecap="round" />
        ))}
      </svg>
      <Grain opacity={0.08} />
    </AbsoluteFill>
  );
};

/* ═══════════════════════════ Ref5: armchair + IV ═══════════════════════════ */

export const RefChair: React.FC<{ intro?: number }> = ({ intro }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = useAt(intro);
  const ivX = intro === undefined ? 0 : glide(frame, fps, intro + 30, 700, 0, 0.08); // IV stand glides in from the right
  // secondary action so the reader never freezes: he glances down at the cat and smiles, then back to his book
  const glanceCat = intro === undefined ? 0 : spring({ frame: frame - intro - 150, fps, config: SPRINGS.snap }) - spring({ frame: frame - intro - 205, fps, config: SPRINGS.snap });
  const FLOOR = 930;
  const px = 880; // person feet anchor
  const u = 560 / 600;
  const seatY = FLOOR - 190 * u;
  const CH = NB.orange;
  const drip = (frame % 50) / 50;
  const catB = Math.sin(frame / 30) * 0.03;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.mint.base} 0%, ${mix(NB.mint.light, NB.cream.light, 0.4)} 100%)`, overflow: "hidden" }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {/* soft floor shadow */}
        <ellipse cx={940} cy={FLOOR + 6} rx={380} ry={58} fill={alpha(mix(NB.lilac.deep, NB.plum.base, 0.3), 0.45)} />
        {/* IV stand (behind the chair) */}
        <g transform={`translate(${ivX} 0)`}>
          {[-70, 0, 70].map((dx, k) => (
            <path key={k} d={`M1210,${FLOOR - 40} L${1210 + dx},${FLOOR + 2}`} stroke={k === 1 ? NB.blue.deep : NB.blue.base} strokeWidth={12} strokeLinecap="round" />
          ))}
          <rect x={1203} y={330} width={14} height={FLOOR - 360} rx={7} fill={NB.blue.base} />
          <rect x={1203} y={330} width={6} height={FLOOR - 360} rx={3} fill={NB.blue.light} />
          <path d="M1130,346 L1290,346 M1140,346 q-6,26 10,30 M1280,346 q6,26 -10,30" stroke={NB.blue.base} strokeWidth={12} strokeLinecap="round" fill="none" />
          {/* bag */}
          <path d="M1112,370 L1188,370 L1188,470 Q1150,510 1112,470Z" fill={alpha(NB.cyan.light, 0.9)} />
          <path d="M1112,420 L1188,420 L1188,470 Q1150,510 1112,470Z" fill={NB.cyan.base} />
          <rect x={1122} y={380} width={14} height={70} rx={7} fill={alpha(NB.cream.light, 0.8)} />
          <rect x={1144} y={500} width={12} height={34} rx={6} fill={alpha(NB.cyan.light, 0.9)} />
          <circle cx={1150} cy={512 + drip * 16} r={4} fill={NB.cyan.deep} />
        </g>
        {/* tube to the arm */}
        <PopG at={at(0, 4, 80)} x={1150} y={534}>
        <path d="M1150,534 Q1130,660 1060,690 Q1000,712 990,640" stroke={alpha(NB.cream.light, 0.95)} strokeWidth={8} strokeLinecap="round" fill="none" />
        </PopG>
        {/* armchair: back, far arm, seat */}
        <PopG at={at(0, 5)} x={px} y={930}>
        <rect x={px - 210} y={seatY - 330} width={250} height={420} rx={90} fill={shadeOf(CH, 0.12)} />
        <rect x={px - 190} y={seatY - 310} width={200} height={370} rx={80} fill={CH.base} />
        <path d={`M${px - 150},${seatY - 270} Q${px - 110},${seatY - 300} ${px - 50},${seatY - 296}`} stroke={alpha(CH.light, 0.8)} strokeWidth={12} strokeLinecap="round" fill="none" />
        <rect x={px - 200} y={seatY - 20} width={420} height={110} rx={40} fill={CH.base} />
        <rect x={px - 200} y={seatY + 40} width={420} height={110} rx={30} fill={shadeOf(CH, 0.15)} />
        <rect x={px - 180} y={seatY + 130} width={30} height={FLOOR - seatY - 120} rx={10} fill={NB.plum.base} />
        <rect x={px + 170} y={seatY + 130} width={30} height={FLOOR - seatY - 120} rx={10} fill={NB.plum.base} />
        {/* cushion behind the back */}
        <rect x={px - 120} y={seatY - 150} width={120} height={120} rx={40} fill={NB.blue.deep} transform={`rotate(-12 ${px - 60} ${seatY - 90})`} />
        </PopG>
        {/* side table with mug + plant */}
        <PopG at={at(2, 5)} x={523} y={930}>
        <rect x={420} y={680} width={210} height={26} rx={13} fill={NB.violet.base} />
        <rect x={510} y={700} width={26} height={FLOOR - 700} fill={NB.violet.deep} />
        <ellipse cx={523} cy={FLOOR} rx={70} ry={12} fill={NB.violet.deep} />
        <rect x={450} y={630} width={50} height={56} rx={12} fill={NB.magenta.base} />
        <rect x={450} y={630} width={18} height={56} rx={8} fill={NB.magenta.deep} />
        <path d="M498,646 q20,0 18,16 q-2,14 -18,12" stroke={NB.magenta.base} strokeWidth={8} fill="none" />
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M${462 + k * 12},${620 - ((frame / 2 + k * 10) % 30)} q8,-10 0,-20`} stroke={alpha(NB.cream.light, 0.6 - ((frame / 2 + k * 10) % 30) / 60)} strokeWidth={5} strokeLinecap="round" fill="none" />
        ))}
        <rect x={548} y={630} width={60} height={54} rx={14} fill={NB.yellow.base} />
        <FanPlant x={578} y={636} s={0.9} seed="pot" />
        </PopG>
      </svg>
      {/* the reader */}
      <Person
        in={intro === undefined ? 0 : intro + 58}
        x={px}
        y={FLOOR}
        size={560}
        seated
        pose="read"
        book={NB.blue}
        expression={glanceCat > 0.5 ? "happy" : "curious"}
        pupil={[glanceCat, glanceCat * 0.6]}
        look={[1, 1]}
        skin={NB.skinMedium}
        hair="short"
        hairTone={{ light: "#F1E4FF", base: "#D7C8F0", deep: "#A98BE0" }}
        glasses={NB.magenta.deep}
        top="sweater"
        topTone={NB.lilac}
        bottom="jeans"
        bottomTone={NB.violet}
        shoeTone={NB.plum}
        shadow={false}
        seed="reader"
      />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {/* blanket over the lap (plaid in our own colours) */}
        <PopG at={at(0, 5, 62)} x={px + 80} y={seatY}>
        <clipPath id="blanket">
          <path d={`M${px - 40},${seatY - 40} Q${px + 80},${seatY - 70} ${px + 190},${seatY - 30} L${px + 230},${FLOOR - 60} Q${px + 90},${FLOOR - 20} ${px - 60},${FLOOR - 70}Z`} />
        </clipPath>
        <g clipPath="url(#blanket)">
          <rect x={px - 100} y={seatY - 100} width={400} height={400} fill={NB.teal.light} />
          <rect x={px - 100} y={seatY - 100} width={140} height={400} fill={NB.teal.base} />
          {[0, 1, 2, 3].map((k) => (
            <g key={k}>
              <rect x={px - 60 + k * 80} y={seatY - 100} width={16} height={400} fill={alpha(NB.cyan.light, 0.45)} />
              <rect x={px - 100} y={seatY - 20 + k * 70} width={400} height={14} fill={alpha(NB.cyan.light, 0.45)} />
              <rect x={px - 30 + k * 80} y={seatY - 100} width={6} height={400} fill={alpha(NB.magenta.light, 0.5)} />
            </g>
          ))}
          <path d={`M${px + 60},${seatY} Q${px + 90},${seatY + 120} ${px + 60},${FLOOR}`} stroke={alpha(NB.teal.deep, 0.4)} strokeWidth={18} fill="none" />
        </g>
        </PopG>
        {/* sleeping cat on the floor (own design) */}
        <PopG at={at(0, 5, 70)} x={1360} y={930}>
        <g transform={`translate(1360 ${FLOOR - 4}) scale(${1 + catB} ${1 - catB})`}>
          <ellipse cx={0} cy={4} rx={110} ry={16} fill={alpha(NB.plum.deep, 0.2)} />
          <path d="M-90,0 Q-100,-70 -10,-74 Q80,-74 90,0Z" fill={NB.violet.base} />
          <path d="M-90,0 Q-100,-70 -10,-74 Q-60,-50 -50,0Z" fill={shadeOf(NB.violet, 0.15)} />
          <path d="M40,-70 Q70,-110 100,-66" fill={NB.violet.base} />
          <circle cx={74} cy={-46} r={34} fill={NB.violet.base} />
          <path d="M54,-72 L58,-98 L74,-78Z M86,-76 L100,-96 L100,-68Z" fill={NB.violet.base} />
          <path d="M62,-46 q6,5 12,0 M80,-46 q6,5 12,0" stroke={NB.violet.deep} strokeWidth={4} strokeLinecap="round" fill="none" />
          <ellipse cx={92} cy={-36} rx={6} ry={4} fill={alpha(NB.pink.base, 0.8)} />
          <path d="M-86,-6 Q-140,-10 -120,-50" stroke={NB.violet.base} strokeWidth={22} strokeLinecap="round" fill="none" />
          <path d="M-20,-60 Q10,-70 40,-62" stroke={alpha(NB.violet.light, 0.7)} strokeWidth={10} strokeLinecap="round" fill="none" />
          <text x={110} y={-110 + microLife(frame, 4).y} fontFamily={FONT.display} fontWeight={700} fontSize={30} fill={alpha(NB.violet.base, 0.6)}>
            z
          </text>
        </g>
        </PopG>
      </svg>
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};
