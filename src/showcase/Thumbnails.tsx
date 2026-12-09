/**
 * YouTube thumbnails (one still each). Render with:
 *   npm run stills -- blind-40-minutes-THUMB --frames 30 --scale 1
 * then copy out/stills/<id>/f00030.jpg to art/thumbnails/.
 *
 * blind-40-minutes v2: cinematic close-up of the girl's eye (side-lit, detailed iris), the picture
 * "loses signal" in horizontal slices with an RGB split; headline sits in the shadow side of her face.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { alpha, mix, NB } from "../kit/theme";
import { Grain } from "../kit/atmosphere";
import { rnd } from "../kit/motion";

const mont = loadFont("normal", { weights: ["800", "900"], subsets: ["latin"] });

type Pt = [number, number];
const bez = (p: Pt[], t: number): Pt => {
  const u = 1 - t;
  return [
    u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0],
    u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1],
  ];
};

/* eye opening (her left eye, inner corner toward the image centre) */
const IN: Pt = [780, 600];
const OUT: Pt = [1890, 470];
const UP1: Pt[] = [IN, [900, 335], [1220, 222], [1420, 230]];
const UP2: Pt[] = [[1420, 230], [1630, 238], [1810, 335], OUT];
const LO1: Pt[] = [OUT, [1800, 690], [1590, 810], [1340, 812]];
const LO2: Pt[] = [[1340, 812], [1090, 816], [880, 720], IN];
const c = (p: Pt[]) => `C${p[1].join(",")} ${p[2].join(",")} ${p[3].join(",")}`;
const OPENING = `M${IN.join(",")} ${c(UP1)} ${c(UP2)} ${c(LO1)} ${c(LO2)}Z`;
const UPPER = `M${IN.join(",")} ${c(UP1)} ${c(UP2)}`;
const LOWER = `M${OUT.join(",")} ${c(LO1)} ${c(LO2)}`;

const IRIS = { x: 1325, y: 532, r: 262 };
/** Colour grade: the shadow side (behind the headline) + the key-light pool around the eye. The eye itself never changes. */
type Look = { side: [string, string, string]; pool: { light: string; base: string; deep: string }; ink: string; cheek: string; word: [string, string, string]; forty: string };
/** A: blue shadow side, warm orange light on the eye. */
export const LOOK_WARM: Look = {
  side: [mix(NB.blue.deep, NB.night, 0.6), mix(NB.blue.deep, NB.night, 0.1), NB.blue.base],
  pool: { light: mix(NB.yellow.light, NB.orange.light, 0.35), base: NB.orange.base, deep: NB.orange.deep },
  ink: NB.violet.deep,
  cheek: NB.yellow.base,
  word: [NB.yellow.light, NB.yellow.base, NB.orange.light],
  forty: NB.yellow.base,
};
/** B: swapped: orange shadow side, cool blue light on the eye. */
export const LOOK_COOL: Look = {
  side: [mix(NB.orange.deep, NB.plum.deep, 0.22), mix(NB.orange.base, NB.orange.deep, 0.45), NB.blue.deep],
  pool: { light: mix(NB.blue.light, NB.cyan.light, 0.35), base: NB.blue.base, deep: NB.blue.deep },
  ink: NB.night,
  cheek: NB.cyan.base,
  word: [NB.cream.light, NB.cream.base, NB.yellow.light],
  forty: NB.cyan.light,
};
const HAIR = { light: "#C25A3A", base: "#8E3214", deep: "#5A1A1A" };

/** Point + outward normal along the upper lid (t 0..1 across both segments). */
const upperAt = (t: number) => {
  const seg = t < 0.5 ? UP1 : UP2;
  const k = t < 0.5 ? t * 2 : (t - 0.5) * 2;
  const p = bez(seg, k);
  const q = bez(seg, Math.min(1, k + 0.01));
  const r = bez(seg, Math.max(0, k - 0.01));
  const dx = q[0] - r[0], dy = q[1] - r[1];
  const len = Math.hypot(dx, dy) || 1;
  return { p, tx: dx / len, ty: dy / len, nx: dy / len, ny: -dx / len };
};
const lowerAt = (t: number) => {
  const seg = t < 0.5 ? LO1 : LO2;
  const k = t < 0.5 ? t * 2 : (t - 0.5) * 2;
  const p = bez(seg, k);
  const q = bez(seg, Math.min(1, k + 0.01));
  const r = bez(seg, Math.max(0, k - 0.01));
  const dx = q[0] - r[0], dy = q[1] - r[1];
  const len = Math.hypot(dx, dy) || 1;
  return { p, tx: dx / len, ty: dy / len, nx: dy / len, ny: -dx / len };
};

/** A tapered, curling lash: base on the lid, tip pushed along the normal and swept toward `sweep`. */
const lash = (b: Pt, tx: number, ty: number, nx: number, ny: number, len: number, w: number, sweep: number) => {
  const tip: Pt = [b[0] + nx * len + sweep * len * 0.55, b[1] + ny * len - Math.abs(sweep) * len * 0.12];
  const mid: Pt = [b[0] + nx * len * 0.6 + sweep * len * 0.1, b[1] + ny * len * 0.6];
  const l: Pt = [b[0] - tx * w, b[1] - ty * w];
  const r: Pt = [b[0] + tx * w, b[1] + ty * w];
  return `M${l.join(",")} Q${mid[0] - tx * w * 0.4},${mid[1] - ty * w * 0.4} ${tip.join(",")} Q${mid[0] + tx * w * 0.4},${mid[1] + ty * w * 0.4} ${r.join(",")}Z`;
};

const Iris: React.FC = () => {
  const { x, y, r } = IRIS;
  const fibres = new Array(170).fill(0).map((_, i) => {
    const a = (i / 170) * Math.PI * 2 + rnd(`fa${i}`) * 0.02;
    const r0 = r * (0.44 + rnd(`f0${i}`) * 0.08);
    const r1 = r * (0.78 + rnd(`f1${i}`) * 0.17);
    const bend = (rnd(`fb${i}`) - 0.5) * 0.08;
    const m = (r0 + r1) / 2;
    return {
      d: `M${x + Math.cos(a) * r0},${y + Math.sin(a) * r0} Q${x + Math.cos(a + bend) * m},${y + Math.sin(a + bend) * m} ${x + Math.cos(a) * r1},${y + Math.sin(a) * r1}`,
      col: i % 3 === 0 ? alpha(NB.cyan.light, 0.55) : i % 3 === 1 ? alpha(NB.blue.deep, 0.32) : alpha(NB.mint.light, 0.3),
      w: 2 + rnd(`fw${i}`) * 5,
    };
  });
  const crypts = new Array(16).fill(0).map((_, i) => {
    const a = (i / 16) * Math.PI * 2 + rnd(`ca${i}`) * 0.3;
    const rr = r * (0.6 + rnd(`cr${i}`) * 0.2);
    return { cx: x + Math.cos(a) * rr, cy: y + Math.sin(a) * rr, rot: (a * 180) / Math.PI, s: 0.6 + rnd(`cs${i}`) * 0.6 };
  });
  const collar = new Array(48).fill(0).map((_, i) => {
    const a = (i / 48) * Math.PI * 2;
    const rr = r * (i % 2 ? 0.5 : 0.56) * (0.95 + rnd(`co${i}`) * 0.1);
    return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
  });
  return (
    <g>
      <defs>
        <radialGradient id="irisG" cx={x} cy={y} r={r} gradientUnits="userSpaceOnUse">
          <stop offset="0.36" stopColor={NB.orange.base} />
          <stop offset="0.5" stopColor={mix(NB.yellow.base, NB.cyan.base, 0.55)} />
          <stop offset="0.62" stopColor={NB.cyan.base} />
          <stop offset="0.86" stopColor={NB.cyan.deep} />
          <stop offset="1" stopColor={NB.blue.deep} />
        </radialGradient>
        <radialGradient id="pupilG" cx={x - r * 0.1} cy={y - r * 0.1} r={r * 0.4} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={mix(NB.night, NB.violet.deep, 0.5)} />
          <stop offset="1" stopColor={NB.night} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r + 4} fill={alpha(NB.teal.deep, 0.35)} />
      <circle cx={x} cy={y} r={r} fill="url(#irisG)" />
      {fibres.map((f, i) => (
        <path key={i} d={f.d} stroke={f.col} strokeWidth={f.w} strokeLinecap="round" fill="none" />
      ))}
      {crypts.map((k, i) => (
        <ellipse key={i} cx={k.cx} cy={k.cy} rx={22 * k.s} ry={9 * k.s} transform={`rotate(${k.rot} ${k.cx} ${k.cy})`} fill={alpha(NB.blue.deep, 0.35)} />
      ))}
      <polygon points={collar.join(" ")} fill={alpha(NB.orange.light, 0.55)} />
      {/* limbal ring */}
      <circle cx={x} cy={y} r={r - 9} fill="none" stroke={alpha(mix(NB.blue.deep, NB.night, 0.35), 0.8)} strokeWidth={18} />
      {/* lower rim light inside the iris */}
      <path d={`M${x - r * 0.75},${y + r * 0.55} Q${x},${y + r * 1.02} ${x + r * 0.75},${y + r * 0.55}`} stroke={alpha(NB.cyan.light, 0.55)} strokeWidth={14} strokeLinecap="round" fill="none" />
      <circle cx={x} cy={y} r={r * 0.37} fill="url(#pupilG)" />
    </g>
  );
};

/** The whole face close-up (everything that gets sliced by the glitch). */
const Face: React.FC<{ look: Look }> = ({ look }) => {
  const SK = look.pool;
  const INKC = look.ink;
  const upLashes = new Array(34).fill(0).map((_, i) => {
    const t = 0.05 + (i / 33) * 0.93;
    const a = upperAt(t);
    const len = (50 + t * 110) * (i % 3 === 1 ? 0.72 : 1) + rnd(`ul${i}`) * 16;
    const sweep = 0.25 + t * 1.15;
    return lash(a.p, a.tx, a.ty, a.nx, a.ny, len, 8 + t * 5, sweep);
  });
  const loLashes = new Array(12).fill(0).map((_, i) => {
    const t = 0.05 + (i / 11) * 0.7;
    const a = lowerAt(t);
    return lash(a.p, a.tx, a.ty, a.nx, a.ny, 22 + (1 - t) * 26 + rnd(`ll${i}`) * 8, 4, (0.4 - t) * 0.8);
  });
  const freckles = new Array(46).fill(0).map((_, i) => ({
    x: 980 + rnd(`fx${i}`) * 720,
    y: 900 + rnd(`fy${i}`) * 150 + Math.sin(i) * 10,
    r: 3 + rnd(`fr${i}`) * 5,
    o: 0.25 + rnd(`fo${i}`) * 0.35,
  }));
  return (
    <g>
      <defs>
        <linearGradient id="skinG" x1="0" y1="0" x2="1920" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={look.side[0]} />
          <stop offset="0.35" stopColor={look.side[1]} />
          <stop offset="1" stopColor={look.side[2]} />
        </linearGradient>
        {/* warm key light: a soft pool around the eye, falling off into the blue */}
        <radialGradient id="warmG" cx="1450" cy="540" r="920" gradientUnits="userSpaceOnUse" gradientTransform="translate(1450 540) scale(1 0.85) translate(-1450 -540)">
          <stop offset="0" stopColor={mix(SK.base, SK.light, 0.5)} />
          <stop offset="0.42" stopColor={SK.base} />
          <stop offset="0.62" stopColor={SK.deep} />
          <stop offset="0.8" stopColor={alpha(SK.deep, 0.55)} />
          <stop offset="1" stopColor={alpha(SK.deep, 0)} />
        </radialGradient>
        <radialGradient id="litG" cx="1500" cy="60" r="650" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={alpha(SK.light, 0.75)} />
          <stop offset="1" stopColor={alpha(SK.light, 0)} />
        </radialGradient>
        <radialGradient id="cheekG" cx="1460" cy="1000" r="520" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={alpha(look.cheek, 0.4)} />
          <stop offset="1" stopColor={alpha(look.cheek, 0)} />
        </radialGradient>
        <radialGradient id="socketG" cx="1320" cy="520" r="720" gradientUnits="userSpaceOnUse">
          <stop offset="0.55" stopColor={alpha(mix(SK.deep, INKC, 0.3), 0.3)} />
          <stop offset="1" stopColor={alpha(mix(SK.deep, INKC, 0.3), 0)} />
        </radialGradient>
        <radialGradient id="scleraG" cx={IRIS.x + 60} cy={IRIS.y - 40} r="640" gradientUnits="userSpaceOnUse">
          <stop offset="0.35" stopColor={NB.cream.light} />
          <stop offset="0.75" stopColor={NB.cream.base} />
          <stop offset="1" stopColor={mix(NB.cream.deep, NB.pink.deep, 0.35)} />
        </radialGradient>
        <clipPath id="openClip">
          <path d={OPENING} />
        </clipPath>
      </defs>

      {/* skin, lit from the upper right, falling into blue shadow on the left */}
      <rect x={0} y={0} width={1920} height={1080} fill="url(#skinG)" />
      <rect x={0} y={0} width={1920} height={1080} fill="url(#warmG)" />
      <rect x={0} y={0} width={1920} height={1080} fill="url(#litG)" />
      <rect x={0} y={0} width={1920} height={1080} fill="url(#cheekG)" />
      <rect x={0} y={0} width={1920} height={1080} fill="url(#socketG)" />

      {/* raised brow (surprised), cropped by the top edge */}
      <path d="M760,240 C900,112 1170,42 1430,46 C1670,50 1850,104 1960,176 L1960,60 C1830,-20 1640,-62 1420,-62 C1150,-58 880,30 740,214Z" fill={HAIR.base} />
      <path d="M760,240 C900,112 1170,42 1430,46 C1670,50 1850,104 1960,176 L1960,150 C1850,84 1670,32 1430,28 C1170,26 900,96 770,222Z" fill={HAIR.deep} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
        const x0 = 880 + i * 105;
        return <path key={i} d={`M${x0},${60 - i * 4 + (i < 4 ? 40 - i * 10 : 0)} q${50},${-18} ${110},${-16}`} stroke={alpha(HAIR.light, 0.6)} strokeWidth={9} strokeLinecap="round" fill="none" />;
      })}

      {/* lid fold + under-eye crease */}
      <path d="M800,530 C940,260 1250,150 1455,156 C1665,162 1845,272 1935,420" stroke={alpha(mix(SK.deep, INKC, 0.35), 0.85)} strokeWidth={16} strokeLinecap="round" fill="none" />
      <path d="M830,520 C960,290 1250,190 1450,196 C1640,202 1810,290 1900,420" stroke={alpha(SK.light, 0.35)} strokeWidth={22} strokeLinecap="round" fill="none" />
      <path d="M870,770 C1090,905 1570,910 1840,728" stroke={alpha(mix(SK.deep, INKC, 0.3), 0.55)} strokeWidth={12} strokeLinecap="round" fill="none" />
      <path d="M960,830 C1160,925 1520,925 1740,800" stroke={alpha(SK.light, 0.4)} strokeWidth={18} strokeLinecap="round" fill="none" />

      {freckles.map((f, i) => (
        <circle key={i} cx={f.x} cy={f.y} r={f.r} fill={alpha(mix(SK.deep, INKC, 0.3), f.o)} />
      ))}

      {/* the eye */}
      <path d={OPENING} fill="url(#scleraG)" />
      <g clipPath="url(#openClip)">
        {/* tiny vessels in the corners */}
        <path d="M830,600 q60,-14 120,6 q30,10 60,0 M1860,500 q-70,6 -120,30 M1800,620 q-50,-4 -90,14" stroke={alpha(NB.magenta.light, 0.45)} strokeWidth={4} strokeLinecap="round" fill="none" />
        <Iris />
        {/* shadow of the upper lid on the eyeball */}
        <path d={UPPER} stroke={alpha(NB.plum.deep, 0.16)} strokeWidth={150} fill="none" />
        <path d={UPPER} stroke={alpha(NB.plum.deep, 0.22)} strokeWidth={60} fill="none" />
        {/* wet waterline + caruncle */}
        <path d={LOWER} stroke={alpha(NB.pink.base, 0.9)} strokeWidth={26} fill="none" />
        <path d={LOWER} stroke={alpha(NB.cream.light, 0.55)} strokeWidth={5} fill="none" transform="translate(0 -12)" />
        <ellipse cx={815} cy={596} rx={46} ry={34} fill={NB.pink.deep} />
        <ellipse cx={822} cy={588} rx={22} ry={12} fill={alpha(NB.pink.light, 0.8)} />
        {/* cornea catch-light: one soft window, plus a small spark */}
        <rect x={IRIS.x - 190} y={IRIS.y - 200} width={120} height={92} rx={34} transform={`rotate(-14 ${IRIS.x - 130} ${IRIS.y - 154})`} fill={alpha(NB.cream.light, 0.9)} />
        <circle cx={IRIS.x + 92} cy={IRIS.y + 78} r={17} fill={alpha(NB.cream.light, 0.85)} />
        <path d={`M${IRIS.x + 150},${IRIS.y - 220} Q${IRIS.x + 250},${IRIS.y - 160} ${IRIS.x + 270},${IRIS.y - 60}`} stroke={alpha(NB.cream.light, 0.45)} strokeWidth={14} strokeLinecap="round" fill="none" />
      </g>

      {/* lash line + lashes */}
      <path d={UPPER} stroke={mix(HAIR.deep, NB.plum.deep, 0.5)} strokeWidth={28} strokeLinecap="round" fill="none" />
      {upLashes.map((d, i) => (
        <path key={i} d={d} fill={mix(HAIR.deep, NB.plum.deep, 0.5)} />
      ))}
      <path d={LOWER} stroke={alpha(mix(SK.deep, INKC, 0.4), 0.7)} strokeWidth={8} fill="none" transform="translate(0 6)" />
      {loLashes.map((d, i) => (
        <path key={i} d={d} fill={alpha(mix(HAIR.deep, NB.plum.deep, 0.5), 0.85)} />
      ))}
    </g>
  );
};

/* glitch: slices of the face shift sideways with an RGB split; one band has lost the signal */
const SLICES: { y: number; h: number; dx: number; split: number }[] = [
  { y: 300, h: 16, dx: 40, split: 8 },
  { y: 600, h: 34, dx: 58, split: 14 },
  { y: 712, h: 14, dx: -30, split: 8 },
];
const DEAD = { y: 540, h: 40, x0: 760, x1: 1920 };
const SLICE_X = 740; // never touch the headline side

const Glitch: React.FC = () => {
  const blocks = new Array(60).fill(0).map((_, i) => ({
    x: DEAD.x0 + 30 + rnd(`gx${i}`) * (DEAD.x1 - DEAD.x0 - 60),
    y: DEAD.y + 4 + Math.floor(rnd(`gy${i}`) * 4) * 9,
    w: 8 + rnd(`gw${i}`) * 46,
    c: [NB.cyan.base, NB.magenta.base, NB.violet.light, NB.cyan.light, NB.cream.base][i % 5],
    o: 0.35 + rnd(`go${i}`) * 0.55,
  }));
  const shards = new Array(14).fill(0).map((_, i) => ({
    x: 772 + rnd(`sx${i}`) * 50 - i * 2,
    y: DEAD.y - 40 + rnd(`sy${i}`) * (DEAD.h + 80),
    s: 8 + rnd(`ss${i}`) * 20,
    c: [NB.cyan.base, NB.magenta.light, NB.cream.base][i % 3],
  }));
  const lines = new Array(10).fill(0).map((_, i) => ({
    x: 800 + rnd(`lx${i}`) * 900,
    y: 300 + rnd(`ly${i}`) * 560,
    w: 80 + rnd(`lw${i}`) * 300,
    c: i % 2 ? NB.cyan.light : NB.magenta.light,
  }));
  return (
    <g>
      <defs>
        <filter id="onlyR" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" />
        </filter>
        <filter id="onlyGB" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" />
        </filter>
        {SLICES.map((s, i) => (
          <clipPath key={i} id={`sl${i}`}>
            <rect x={SLICE_X} y={s.y} width={1920 - SLICE_X} height={s.h} />
          </clipPath>
        ))}
      </defs>
      {SLICES.map((s, i) => (
        <g key={i} clipPath={`url(#sl${i})`}>
          <g transform={`translate(${s.dx - s.split} 0)`} filter="url(#onlyR)">
            <use href="#face" />
          </g>
          <g transform={`translate(${s.dx + s.split} 0)`} filter="url(#onlyGB)" style={{ mixBlendMode: "screen" }}>
            <use href="#face" />
          </g>
        </g>
      ))}
      {/* the moment the brain cuts the feed */}
      <rect x={DEAD.x0} y={DEAD.y} width={DEAD.x1 - DEAD.x0} height={DEAD.h} fill={alpha(NB.night, 0.94)} />
      {new Array(10).fill(0).map((_, i) => (
        <rect key={i} x={DEAD.x0} y={DEAD.y + i * 4} width={DEAD.x1 - DEAD.x0} height={1.5} fill={alpha(NB.dusk, 0.8)} />
      ))}
      {blocks.map((b, i) => (
        <rect key={i} x={b.x} y={b.y} width={b.w} height={7} fill={alpha(b.c, b.o)} />
      ))}
      <rect x={DEAD.x0} y={DEAD.y - 3} width={DEAD.x1 - DEAD.x0} height={4} fill={alpha(NB.cyan.light, 0.95)} />
      <rect x={DEAD.x0} y={DEAD.y + DEAD.h - 1} width={DEAD.x1 - DEAD.x0} height={4} fill={alpha(NB.magenta.light, 0.95)} />
      {shards.map((b, i) => (
        <rect key={`s${i}`} x={b.x} y={b.y} width={b.s} height={b.s} fill={b.c} opacity={0.85} />
      ))}
      {lines.map((l, i) => (
        <rect key={`l${i}`} x={l.x} y={l.y} width={l.w} height={3} fill={alpha(l.c, 0.55)} />
      ))}
    </g>
  );
};

/** Poster lockup: lines set to the same width; BLIND carries the eye's RGB split, 40 is the hook. */
const LOCK = { x: 82, w: 670 };
const Headline: React.FC<{ look: Look }> = ({ look }) => {
  const t = (y: number, size: number, fill: string, dx: number, children: React.ReactNode) => (
    <text x={LOCK.x + dx} y={y} fontFamily={mont.fontFamily} fontWeight={900} fontSize={size} textLength={LOCK.w} lengthAdjust="spacing" fill={fill}>
      {children}
    </text>
  );
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: `drop-shadow(0 14px 26px ${alpha(NB.night, 0.6)})` }}>
      <defs>
        <linearGradient id="blindG" x1="0" y1="420" x2="0" y2="570" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={look.word[0]} />
          <stop offset="0.55" stopColor={look.word[1]} />
          <stop offset="1" stopColor={look.word[2]} />
        </linearGradient>
      </defs>
      {t(566, 206, NB.cyan.base, -8, "BLIND")}
      {t(566, 206, NB.magenta.base, 8, "BLIND")}
      {t(566, 206, "url(#blindG)", 0, "BLIND")}
      {t(664, 92, NB.cream.light, 0, <>FOR <tspan fill={look.forty}>40</tspan> MINS</>)}
    </svg>
  );
};

const Thumb: React.FC<{ look: Look }> = ({ look }) => (
  <AbsoluteFill style={{ background: NB.night }}>
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <g id="face">
          <Face look={look} />
        </g>
      </defs>
      <use href="#face" />
      <Glitch />
    </svg>
    {/* cinematic vignette */}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 85% at 62% 50%, ${alpha(NB.night, 0)} 55%, ${alpha(NB.night, 0.55)} 100%)` }} />
    <Headline look={look} />
    <Grain opacity={0.08} />
  </AbsoluteFill>
);

export const ThumbBlind40: React.FC = () => <Thumb look={LOOK_WARM} />;
export const ThumbBlind40B: React.FC = () => <Thumb look={LOOK_COOL} />;
