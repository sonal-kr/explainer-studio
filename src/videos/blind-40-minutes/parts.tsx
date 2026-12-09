/**
 * Recurring drawings for "blind-40-minutes" (house style v3 + STYLE-HANDOFF):
 * the girl's look, her bedroom, the cheval mirror, the street (morning / dusk), the big eyeball, the brain, the
 * day-clock, plus small shot helpers (Push, Tag, Cut, PopAt). All frames are SCENE frames (absolute in the scene).
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, FONT, HueName, mix, NB, shadeOf, SPRINGS } from "../../kit/theme";
import { LightBlob } from "../../kit/atmosphere";
import { cascade, microLife, popIn, rndRange, squashStretch, velocity } from "../../kit/motion";
import LOWRES from "./lowres.json";
import { Label } from "../../kit/shapes/ui";
import { Sfx } from "../../kit/sound";
import { Person } from "../../kit/characters/Person";
import { FarCity, Fence, GROUND, Hedge, Lamp, Mansion, Tree } from "../../showcase/StyleMatch";

export { GROUND };

/* ───────────────────────────── the girl ───────────────────────────── */
/** Main character (same look as the approved Kit-StyleMatch girl). Spread into <Person {...GIRL} />. */
export const GIRL = {
  kid: true,
  skin: NB.skinPeach,
  hair: "ponytail" as const,
  hairTone: { light: "#C25A3A", base: "#8E3214", deep: "#5A1A1A" },
  hairAccent: NB.yellow.base,
  top: "hoodie" as const,
  topTone: NB.orange,
  bottom: "jeans" as const,
  bottomTone: NB.violet,
  shoeTone: NB.magenta,
};

/**
 * Screen position of the girl's near pupil in the face close-up
 * (<Person {...GIRL} x={900} y={2700} size={2400} expression="curious" />, pupil centred, not leaning).
 * Same maths as the verified MotionDemo dive.
 */
export const eyeAt = (f: number) => {
  const u = 2400 / 600;
  const tilt = ((Math.sin(f / 60) * 1.4 + 5) * Math.PI) / 180;
  const [px, py] = [8 + 21 + 7.5 * 0.35, -4 + 0.5];
  const rx = px * Math.cos(tilt) - py * Math.sin(tilt);
  const ry = px * Math.sin(tilt) + py * Math.cos(tilt);
  return { x: 900 + u * rx, y: 2700 + u * (-546 + Math.sin(f / 38) + ry) };
};

/* ───────────────────────────── shot helpers ───────────────────────────── */
/** Slow eased push-in over a shot (absolute frames s..e). Never static. */
export const Push: React.FC<{ s: number; e: number; to?: number; ox?: string; oy?: string; children: React.ReactNode }> = ({ s, e, to = 1.07, ox = "50%", oy = "50%", children }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [s, e], [1, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${ox} ${oy}`, overflow: "hidden" }}>{children}</AbsoluteFill>;
};

/** Hard cut on motion. */
export const Cut: React.FC<{ at: number; a: React.ReactNode; b: React.ReactNode }> = ({ at, a, b }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill>{frame < at ? a : b}</AbsoluteFill>;
};

/** Floating label: pops in at `at`, snaps out at `out`, floats with micro-life. */
export const Tag: React.FC<{ text: string; hue: HueName; at: number; out?: number; x: number; y: number; seed?: number; size?: number }> = ({ text, hue, at, out, x, y, seed = 0, size = 56 }) => {
  const frame = useCurrentFrame();
  const m = microLife(frame, seed * 17);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, ${m.y}px) rotate(${m.rot}deg)` }}>
      <Label text={text} hue={hue} in={at} out={out} size={size} />
    </div>
  );
};

/** Pops children in at `at`, scaling from the ground point (x, y). `at` < 0 = already there. */
export const PopAt: React.FC<{ at: number; x: number; y: number; children: React.ReactNode }> = ({ at, x, y, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (at < 0) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = popIn(frame, fps, at);
  return <AbsoluteFill style={{ transform: `scale(${p.scale})`, transformOrigin: `${x}px ${y}px`, opacity: p.opacity }}>{children}</AbsoluteFill>;
};

/** Big bold one-word title (cream, hue-shifted drop shadow). */
export const BigWord: React.FC<{ text: string; at: number; size?: number; color?: string; shadow?: string }> = ({ text, at, size = 220, color = NB.cream.light, shadow = NB.violet.base }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = popIn(frame, fps, at);
  return (
    <>
    {at > 0 && <Sfx at={at} name="impact-soft" dedupe />}
    <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: size, color, letterSpacing: 6, transform: `scale(${p.scale})`, opacity: p.opacity, textShadow: `0 ${size * 0.06}px 0 ${shadow}` }}>
      {text}
    </div>
    </>
  );
};

/* ───────────────────────────── bedroom ───────────────────────────── */
export const FLOOR = 900;

/** Arched window looking out to the garden; evening = dusk sky + first stars. */
const RoomWindow: React.FC<{ x: number; y: number; w: number; h: number; evening?: boolean }> = ({ x, y, w, h, evening }) => {
  const frame = useCurrentFrame();
  const id = `win${x}`;
  const sky0 = evening ? NB.violet.base : mix(NB.yellow.light, NB.mint.light, 0.4);
  const sky1 = evening ? NB.orange.light : NB.mint.base;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={sky0} />
          <stop offset="100%" stopColor={sky1} />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <rect x={x} y={y} width={w} height={h} rx={w / 2} />
        </clipPath>
      </defs>
      <rect x={x - 18} y={y - 18} width={w + 36} height={h + 36} rx={w / 2 + 18} fill={NB.cream.base} />
      <rect x={x - 18} y={y - 18} width={20} height={h + 36} rx={10} fill={NB.cream.deep} />
      <rect x={x} y={y} width={w} height={h} rx={w / 2} fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id}c)`}>
        {evening ? (
          [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={x + 40 + i * 52} cy={y + 60 + (i % 2) * 40} r={4 + (i % 2) * 2} fill={alpha(NB.cream.light, 0.6 + 0.4 * Math.sin(frame / 20 + i))} />)
        ) : (
          <g transform={`translate(${Math.sin(frame / 90) * 10} 0)`} fill={alpha(NB.cream.light, 0.9)}>
            <circle cx={x + 90} cy={y + 110} r={26} />
            <circle cx={x + 124} cy={y + 100} r={32} />
            <rect x={x + 60} y={y + 106} width={110} height={26} rx={13} />
          </g>
        )}
        <circle cx={x + w * 0.2} cy={y + h * 0.95} r={w * 0.42} fill={evening ? mix(NB.leaf.deep, NB.violet.deep, 0.4) : NB.leaf.base} />
        <circle cx={x + w * 0.75} cy={y + h * 1.0} r={w * 0.5} fill={evening ? mix(NB.teal.base, NB.violet.deep, 0.4) : NB.leaf.deep} />
        <circle cx={x + w * 0.3} cy={y + h * 0.8} r={w * 0.18} fill={evening ? mix(NB.leaf.base, NB.violet.base, 0.4) : NB.leaf.light} />
      </g>
      <rect x={x + w / 2 - 6} y={y} width={12} height={h} fill={NB.cream.base} />
      <rect x={x} y={y + h * 0.5 - 6} width={w} height={12} fill={NB.cream.base} />
      <path d={`M${x + 30},${y + h * 0.42} L${x + 70},${y + h * 0.18}`} stroke={alpha(NB.cream.light, 0.75)} strokeWidth={10} strokeLinecap="round" />
      <rect x={x - 30} y={y + h + 14} width={w + 60} height={20} rx={10} fill={NB.cream.deep} />
    </svg>
  );
};

/** The girl's bedroom (side view). evening = warm lamp, dusk window. `intro` >= 0 cascades the furniture in. */
export const Bedroom: React.FC<{ evening?: boolean; intro?: number; bed?: boolean }> = ({ evening, intro = -1, bed = true }) => {
  const frame = useCurrentFrame();
  const at = (i: number) => (intro < 0 ? -1 : cascade(i, intro, 4));
  const wall = NB.lilac;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* wall + floor never pop: they are the world */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${evening ? mix(wall.base, NB.violet.base, 0.25) : wall.light} 0%, ${evening ? mix(wall.base, NB.violet.deep, 0.2) : wall.base} 100%)` }} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <rect x={0} y={0} width={150} height={FLOOR} fill={alpha(shadeOf(wall, 0.2), 0.45)} />
        <rect x={0} y={FLOOR - 26} width={1920} height={26} fill={NB.cream.base} />
        <rect x={0} y={FLOOR} width={1920} height={1080 - FLOOR} fill={evening ? mix(NB.orange.base, NB.violet.base, 0.3) : NB.orange.light} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={i * 340 - 40} y={FLOOR + 40 + (i % 2) * 60} width={260} height={10} rx={5} fill={alpha(evening ? NB.orange.deep : NB.orange.base, 0.45)} />
        ))}
      </svg>
      {evening && <LightBlob x={1557} y={520} r={200} color={NB.yellow.light} opacity={0.5} />}
      <PopAt at={at(0)} x={460} y={600}>
        <RoomWindow x={340} y={150} w={250} h={420} evening={evening} />
      </PopAt>
      {/* two little framed pictures */}
      <PopAt at={at(1)} x={1010} y={330}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <rect x={900} y={230} width={150} height={120} rx={14} fill={NB.violet.base} />
          <rect x={912} y={242} width={126} height={96} rx={8} fill={NB.mint.light} />
          <circle cx={1000} cy={272} r={16} fill={NB.yellow.base} />
          <path d="M912,338 L960,286 L996,322 L1016,302 L1038,326 L1038,338Z" fill={NB.grass.base} />
          <rect x={1080} y={260} width={100} height={130} rx={50} fill={NB.magenta.base} />
          <rect x={1092} y={272} width={76} height={106} rx={38} fill={NB.pink.light} />
          <path d="M1112,330 q18,-30 36,0" stroke={NB.magenta.deep} strokeWidth={8} fill="none" strokeLinecap="round" />
        </svg>
      </PopAt>
      {bed && (
        <PopAt at={at(2)} x={400} y={FLOOR}>
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            {/* headboard */}
            <rect x={60} y={560} width={70} height={FLOOR - 560} rx={30} fill={NB.violet.base} />
            <rect x={60} y={560} width={26} height={FLOOR - 560} rx={13} fill={shadeOf(NB.violet, 0.2)} />
            {/* mattress + blanket */}
            <rect x={90} y={730} width={640} height={70} rx={30} fill={NB.cream.base} />
            <rect x={90} y={770} width={640} height={100} rx={34} fill={NB.blue.base} />
            <rect x={90} y={830} width={640} height={40} rx={20} fill={shadeOf(NB.blue, 0.2)} />
            <path d="M160,790 L680,790" stroke={alpha(NB.blue.light, 0.6)} strokeWidth={10} strokeLinecap="round" />
            {/* pillow */}
            <rect x={120} y={690} width={170} height={70} rx={35} fill={NB.pink.light} />
            <rect x={120} y={724} width={170} height={36} rx={18} fill={NB.pink.base} />
            {/* legs */}
            <rect x={110} y={860} width={24} height={40} rx={8} fill={NB.plum.base} />
            <rect x={690} y={860} width={24} height={40} rx={8} fill={NB.plum.base} />
          </svg>
        </PopAt>
      )}
      {/* rug */}
      <PopAt at={at(3)} x={1100} y={980}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <ellipse cx={1100} cy={985} rx={520} ry={58} fill={NB.magenta.base} />
          <ellipse cx={1100} cy={980} rx={440} ry={40} fill={NB.pink.base} />
        </svg>
      </PopAt>
      {/* plant */}
      <PopAt at={at(4)} x={1780} y={FLOOR}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {[
            [1740, 640, 1760, 760], [1800, 610, 1790, 760], [1850, 660, 1810, 770], [1700, 700, 1755, 780],
          ].map(([lx, ly, bx, by], i) => {
            const sway = Math.sin(frame / 40 + i) * 4;
            return (
              <g key={i} transform={`rotate(${sway} ${bx} ${by})`}>
                <path d={`M${bx},${by} Q${(lx + bx) / 2 - 30},${(ly + by) / 2} ${lx},${ly} Q${(lx + bx) / 2 + 30},${(ly + by) / 2 + 10} ${bx},${by}Z`} fill={i % 2 ? NB.leaf.base : NB.leaf.light} />
              </g>
            );
          })}
          <path d={`M1730,770 L1850,770 L1835,${FLOOR} L1745,${FLOOR} Z`} fill={NB.yellow.base} />
          <path d={`M1730,770 L1770,770 L1765,${FLOOR} L1745,${FLOOR} Z`} fill={shadeOf(NB.yellow, 0.25)} />
        </svg>
      </PopAt>
      {evening && (
        <PopAt at={at(5)} x={1560} y={FLOOR}>
          {/* bedside lamp */}
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            <rect x={1480} y={760} width={160} height={140} rx={16} fill={NB.violet.base} />
            <rect x={1480} y={760} width={50} height={140} rx={16} fill={shadeOf(NB.violet, 0.2)} />
            <rect x={1550} y={560} width={14} height={200} fill={NB.plum.base} />
            <path d="M1500,560 L1614,560 L1590,470 L1524,470Z" fill={NB.yellow.base} />
            <path d="M1500,560 L1540,560 L1540,470 L1524,470Z" fill={NB.yellow.deep} />
          </svg>
        </PopAt>
      )}
    </AbsoluteFill>
  );
};

/* ───────────────────────────── cheval mirror ───────────────────────────── */
/**
 * Tall oval floor mirror at (mx, cy) with glass radii (rx, ry). `reflection` is drawn clipped to the glass.
 */
export const Mirror: React.FC<{ mx: number; cy: number; rx: number; ry: number; floor?: number; stand?: boolean; reflection?: React.ReactNode; at?: number }> = ({ mx, cy, rx, ry, floor = FLOOR, stand = true, reflection, at = -1 }) => {
  const frame = useCurrentFrame();
  const glassBg = `radial-gradient(ellipse at 60% 30%, ${NB.mint.light} 0%, ${mix(NB.cyan.light, NB.lilac.light, 0.5)} 60%, ${mix(NB.cyan.base, NB.lilac.base, 0.5)} 100%)`;
  const ring = Math.max(18, rx * 0.12);
  const glint = (frame / 4) % 300;
  return (
    <PopAt at={at} x={mx} y={floor}>
      {stand && (
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <path d={`M${mx - rx - ring},${cy} L${mx - rx * 0.8},${floor} M${mx + rx + ring},${cy} L${mx + rx * 0.8},${floor}`} stroke={NB.violet.deep} strokeWidth={22} strokeLinecap="round" />
          <ellipse cx={mx} cy={floor + 4} rx={rx * 1.2} ry={14} fill={alpha(NB.plum.deep, 0.18)} />
        </svg>
      )}
      {/* frame */}
      <div style={{ position: "absolute", left: mx - rx - ring, top: cy - ry - ring, width: (rx + ring) * 2, height: (ry + ring) * 2, borderRadius: "50%", background: `linear-gradient(90deg, ${NB.cream.deep} 0%, ${NB.cream.base} 35%, ${NB.cream.light} 100%)` }} />
      {/* glass + reflection */}
      <AbsoluteFill style={{ clipPath: `ellipse(${rx}px ${ry}px at ${mx}px ${cy}px)` }}>
        <AbsoluteFill style={{ background: glassBg }} />
        {reflection}
        <AbsoluteFill style={{ background: alpha(NB.cyan.light, 0.16) }} />
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <path d={`M${mx - rx * 0.55},${cy - ry * 0.25} L${mx - rx * 0.1},${cy - ry * 0.7}`} stroke={alpha(NB.cream.light, 0.55)} strokeWidth={rx * 0.1} strokeLinecap="round" />
          <path d={`M${mx - rx * 0.5},${cy - ry * 0.02} L${mx - rx * 0.25},${cy - ry * 0.3}`} stroke={alpha(NB.cream.light, 0.4)} strokeWidth={rx * 0.05} strokeLinecap="round" />
          <rect x={mx - rx + glint * rx * 0.01 - rx} y={cy - ry} width={rx * 0.14} height={ry * 2} fill={alpha(NB.cream.light, 0.12)} transform={`rotate(20 ${mx} ${cy})`} />
        </svg>
      </AbsoluteFill>
    </PopAt>
  );
};

/* ───────────────────────────── street ───────────────────────────── */
/**
 * The approved posh street (Kit-StyleMatch world). dusk = warm evening sky, low sun, everything tinted.
 * `intro` >= 0 cascades the set in (4 frames apart).
 */
export const StreetSet: React.FC<{ dusk?: boolean; intro?: number; children?: React.ReactNode }> = ({ dusk, intro = -1, children }) => {
  const frame = useCurrentFrame();
  const at = (i: number) => (intro < 0 ? -1 : cascade(i, intro, 4));
  const skyTop = dusk ? NB.violet.base : mix(NB.yellow.light, NB.mint.light, 0.45);
  const skyMid = dusk ? NB.magenta.light : NB.mint.light;
  const skyLow = dusk ? NB.orange.light : NB.mint.base;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${skyTop} 0%, ${skyMid} 45%, ${skyLow} 100%)` }} />
      <LightBlob x={dusk ? 1650 : 1500} y={dusk ? 640 : 60} r={dusk ? 420 : 520} color={dusk ? NB.yellow.base : NB.yellow.base} opacity={dusk ? 0.7 : 0.5} />
      {dusk && <svg width={1920} height={1080} style={{ position: "absolute" }}><circle cx={1650} cy={660} r={70} fill={NB.yellow.light} /></svg>}
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {[
          [1160, 90, 1], [1560, 140, 1.2], [1820, 60, 0.8], [900, 200, 0.7],
        ].map(([cx, cy, s], i) => (
          <g key={i} transform={`translate(${cx + Math.sin(frame / 120 + i) * 12} ${cy + microLife(frame, i * 30).y * 0.5}) scale(${s})`} fill={alpha(dusk ? NB.pink.light : mix(NB.yellow.light, NB.cream.light, 0.5), 0.85)}>
            <circle cx={-50} cy={6} r={30} />
            <circle cx={0} cy={-10} r={42} />
            <circle cx={50} cy={4} r={32} />
            <rect x={-80} y={4} width={160} height={34} rx={17} />
          </g>
        ))}
      </svg>
      <PopAt at={at(0)} x={1400} y={800}>
        <FarCity />
      </PopAt>
      <PopAt at={at(1)} x={1250} y={840}>
        <Tree x={1250} y={640} s={0.5} seed="ft1" far />
      </PopAt>
      <PopAt at={at(2)} x={1700} y={840}>
        <Tree x={1700} y={620} s={0.6} seed="ft2" far />
      </PopAt>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <path d="M800,760 Q1100,640 1400,700 Q1700,760 1960,660 L1960,900 L800,900Z" fill={NB.grass.base} />
        <path d="M800,760 Q1100,640 1400,700 Q1460,712 1520,726 Q1200,690 800,800Z" fill={alpha(NB.grass.light, 0.7)} />
      </svg>
      <PopAt at={at(3)} x={1450} y={820}>
        <Hedge x={1000} w={900} y={820} h={110} seed="hh" tone={NB.grass} />
      </PopAt>
      <PopAt at={at(4)} x={590} y={GROUND}>
        <Mansion />
      </PopAt>
      <PopAt at={at(5)} x={1040} y={960}>
        <Tree x={1040} y={560} s={0.8} seed="t2" />
      </PopAt>
      <PopAt at={at(6)} x={60} y={930}>
        <Tree x={60} y={470} s={1.15} seed="t1" />
      </PopAt>
      <PopAt at={at(7)} x={220} y={GROUND}>
        <Hedge x={-40} w={520} y={GROUND} h={140} seed="h1" />
      </PopAt>
      <PopAt at={at(8)} x={930} y={GROUND}>
        <Hedge x={700} w={460} y={GROUND} h={120} seed="h2" />
      </PopAt>
      <PopAt at={at(9)} x={600} y={GROUND}>
        <Fence x0={-20} x1={1200} y={GROUND} />
      </PopAt>
      <PopAt at={at(10)} x={1560} y={GROUND}>
        <Lamp x={1560} />
      </PopAt>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <rect x={-200} y={GROUND} width={2320} height={1080 - GROUND + 200} fill={NB.periwinkle.base} />
        <rect x={-200} y={GROUND} width={2320} height={18} fill={NB.periwinkle.light} />
        <rect x={-200} y={GROUND + 18} width={2320} height={10} fill={alpha(NB.periwinkle.deep, 0.5)} />
        {[120, 520, 920, 1320, 1720].map((lx) => (
          <path key={lx} d={`M${lx},${GROUND + 60} L${lx + 150},${GROUND + 60}`} stroke={alpha(NB.periwinkle.light, 0.8)} strokeWidth={10} strokeLinecap="round" />
        ))}
      </svg>
      {/* warm evening tint over the whole set (one hue mood, like the rain reference) */}
      {dusk && <AbsoluteFill style={{ background: `linear-gradient(180deg, ${alpha(NB.violet.base, 0.12)} 0%, ${alpha(NB.orange.base, 0.16)} 100%)` }} />}
      {children}
      <AbsoluteFill style={{ transform: `translateY(${microLife(frame, 10).y * 0.6}px)` }}>
        <Hedge x={-80} w={300} y={1110} h={150} seed="fg1" dark />
        <Hedge x={1680} w={320} y={1120} h={170} seed="fg2" dark />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────────────────────────── big eyeball (front view) ───────────────────────────── */
/**
 * Her eye as a glossy ball seen from the front. gaze = -1..1 (left / right), squash = [along, across] for darts.
 * lids = draw her eyelids held wide open (peach skin) around the ball.
 */
export const EyeBall: React.FC<{ cx: number; cy: number; r: number; gaze: number; squash?: [number, number]; lids?: number; shut?: number }> = ({ cx, cy, r, gaze, squash = [1, 1], lids = 0, shut = 0 }) => {
  const ix = cx + gaze * r * 0.42;
  const ir = r * 0.42;
  const sk = NB.skinPeach;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <clipPath id="eyeball-clip">
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      {/* sclera */}
      <circle cx={cx} cy={cy} r={r} fill={mix(NB.cream.deep, NB.plum.light, 0.16)} />
      <g clipPath="url(#eyeball-clip)">
        <circle cx={cx + r * 0.1} cy={cy - r * 0.1} r={r * 0.94} fill={NB.cream.base} />
        <circle cx={cx + r * 0.4} cy={cy - r * 0.45} r={r * 0.32} fill={alpha(NB.cream.light, 0.8)} />
        {/* small vessels */}
        <path d={`M${cx - r * 0.95},${cy + r * 0.1} q${r * 0.2},${-r * 0.06} ${r * 0.34},${r * 0.04} M${cx + r * 0.95},${cy + r * 0.2} q${-r * 0.2},${-r * 0.08} ${-r * 0.3},${r * 0.05}`} stroke={alpha(NB.magenta.light, 0.55)} strokeWidth={r * 0.025} strokeLinecap="round" fill="none" />
        {/* iris + pupil (squash & stretch during a dart) */}
        <g transform={`translate(${ix} ${cy}) scale(${squash[0]} ${squash[1]})`}>
          <circle r={ir} fill={NB.cyan.deep} />
          <circle r={ir * 0.86} fill={NB.cyan.base} />
          <circle cx={ir * 0.18} cy={-ir * 0.18} r={ir * 0.5} fill={alpha(NB.cyan.light, 0.55)} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
            <rect key={k} x={-ir * 0.02} y={-ir * 0.8} width={ir * 0.04} height={ir * 0.25} fill={alpha(NB.cyan.deep, 0.5)} transform={`rotate(${k * 45})`} />
          ))}
          <circle r={ir * 0.44} fill={NB.plum.deep} />
          <path d={`M${-ir * 0.5},${-ir * 0.3} Q${-ir * 0.3},${-ir * 0.62} ${ir * 0.05},${-ir * 0.66}`} stroke={NB.cream.light} strokeWidth={ir * 0.13} strokeLinecap="round" fill="none" />
          <circle cx={ir * 0.3} cy={ir * 0.28} r={ir * 0.07} fill={alpha(NB.cream.light, 0.8)} />
        </g>
      </g>
      {/* eyelids: crescents hugging the ball, pulled wide open (lids) or closing (shut 0..1) */}
      {(lids > 0 || shut > 0) && (
        <g opacity={Math.min(1, Math.max(lids, shut))}>
          <path d={`M${cx - r * 1.12},${cy - r * 0.05} Q${cx},${cy - r * (1.75 - shut * 1.6)} ${cx + r * 1.12},${cy - r * 0.05} Q${cx},${cy - r * (1.3 - shut * 1.45)} ${cx - r * 1.12},${cy - r * 0.05}Z`} fill={sk.base} />
          <path d={`M${cx - r * 0.7},${cy - r * (1.22 - shut * 1.2)} Q${cx},${cy - r * (1.5 - shut * 1.4)} ${cx + r * 0.7},${cy - r * (1.22 - shut * 1.2)}`} stroke={alpha(sk.light, 0.7)} strokeWidth={r * 0.06} strokeLinecap="round" fill="none" />
          <path d={`M${cx - r * 1.08},${cy + r * 0.1} Q${cx},${cy + r * (1.6 - shut * 1.5)} ${cx + r * 1.08},${cy + r * 0.1} Q${cx},${cy + r * (1.22 - shut * 1.3)} ${cx - r * 1.08},${cy + r * 0.1}Z`} fill={shadeOf(sk, 0.15)} />
          {[-0.6, -0.3, 0, 0.3, 0.6].map((k) => (
            <path key={k} d={`M${cx + k * r},${cy - r * (1.32 - Math.abs(k) * 0.35 - shut * 1.2)} l${k * r * 0.12},${-r * 0.16}`} stroke={NB.plum.deep} strokeWidth={r * 0.045} strokeLinecap="round" />
          ))}
        </g>
      )}
    </svg>
  );
};

/* ───────────────────────────── brain (plain organ, no face) ───────────────────────────── */
export const Brain: React.FC<{ cx: number; cy: number; s?: number; glow?: number }> = ({ cx, cy, s = 1, glow = 0.5 }) => {
  const frame = useCurrentFrame();
  const t = NB.pink;
  const lobes = [
    [-150, -10, 120], [-60, -90, 125], [60, -95, 120], [150, -30, 115], [110, 60, 100], [-20, 50, 120], [-140, 70, 90],
  ];
  const pulse = 1 + Math.sin(frame / 25) * 0.012;
  return (
    <>
      <LightBlob x={cx} y={cy} r={420 * s} color={NB.pink.light} opacity={glow} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <g transform={`translate(${cx} ${cy}) scale(${s * pulse})`}>
          {/* brain stem + cerebellum */}
          <path d="M40,120 Q60,210 30,280 L80,280 Q100,200 110,120Z" fill={shadeOf(t, 0.25)} />
          <ellipse cx={150} cy={130} rx={85} ry={55} fill={shadeOf(t, 0.15)} />
          <path d="M100,120 Q150,105 205,128 M95,145 Q150,132 210,152" stroke={alpha(t.deep, 0.7)} strokeWidth={9} strokeLinecap="round" fill="none" />
          {/* cerebrum: back cluster (shadow), body, lit bumps */}
          {lobes.map(([x, y, r], i) => (
            <circle key={`s${i}`} cx={x - 12} cy={y + 14} r={r} fill={shadeOf(t, 0.2)} />
          ))}
          {lobes.map(([x, y, r], i) => (
            <circle key={`b${i}`} cx={x} cy={y} r={r * 0.9} fill={t.base} />
          ))}
          {lobes.slice(0, 4).map(([x, y, r], i) => (
            <circle key={`l${i}`} cx={x + r * 0.25} cy={y - r * 0.35} r={r * 0.4} fill={alpha(t.light, 0.8)} />
          ))}
          {/* folds */}
          {[
            "M-210,-20 Q-170,-60 -130,-20 Q-100,10 -60,-30",
            "M-120,-120 Q-80,-160 -30,-120 Q0,-90 40,-140",
            "M20,-60 Q60,-100 110,-60 Q150,-30 200,-70",
            "M-180,60 Q-140,30 -100,70 Q-60,100 -10,60",
            "M10,20 Q50,-10 90,30 Q130,60 180,20",
            "M-60,-60 Q-30,-20 0,-50",
          ].map((d, i) => (
            <path key={i} d={d} stroke={t.deep} strokeWidth={11} strokeLinecap="round" fill="none" opacity={0.75} />
          ))}
          <path d="M-150,-150 Q-60,-215 60,-200" stroke={alpha(NB.cream.light, 0.75)} strokeWidth={16} strokeLinecap="round" fill="none" />
        </g>
      </svg>
    </>
  );
};

/* ───────────────────────────── day clock ───────────────────────────── */
/** A 24-hour day dial. `slivers` = [angleDeg, visible 0..1] tiny blind moments; `wedge` = 0..1 the gathered 40 min. */
export const DayClock: React.FC<{ cx: number; cy: number; r: number; slivers: { a: number; v: number }[]; wedge: number; hand: number }> = ({ cx, cy, r, slivers, wedge, hand }) => {
  const wedgeDeg = (40 / 1440) * 360; // 40 minutes of a 24 h day = 10°
  const arc = (a0: number, a1: number, rr: number) => {
    const p = (a: number) => [cx + Math.sin((a * Math.PI) / 180) * rr, cy - Math.cos((a * Math.PI) / 180) * rr];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    return `M${cx},${cy} L${x0},${y0} A${rr},${rr} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1},${y1}Z`;
  };
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <ellipse cx={cx} cy={cy + r + 70} rx={r * 1.1} ry={36} fill={alpha(mix(NB.lilac.deep, NB.plum.base, 0.3), 0.4)} />
      <circle cx={cx} cy={cy} r={r + 34} fill={NB.violet.base} />
      <circle cx={cx} cy={cy} r={r} fill={NB.cream.light} />
      <path d={`M${cx - r * 0.7},${cy - r * 0.55} Q${cx - r * 0.3},${cy - r * 0.92} ${cx + r * 0.2},${cy - r * 0.9}`} stroke={alpha(NB.yellow.light, 0.9)} strokeWidth={14} strokeLinecap="round" fill="none" />
      {new Array(24).fill(0).map((_, i) => {
        const a = (i / 24) * Math.PI * 2;
        const big = i % 6 === 0;
        return (
          <rect key={i} x={cx - (big ? 7 : 4)} y={cy - r + 18} width={big ? 14 : 8} height={big ? 40 : 22} rx={4} fill={big ? NB.violet.base : NB.lilac.base} transform={`rotate(${(a * 180) / Math.PI} ${cx} ${cy})`} />
        );
      })}
      {/* blind slivers */}
      {slivers.map((s, i) => (s.v > 0 ? <path key={i} d={arc(s.a, s.a + 1.6, r - 6)} fill={NB.violet.deep} opacity={Math.min(1, s.v)} /> : null))}
      {/* gathered 40-minute wedge */}
      {wedge > 0 && <path d={arc(0, wedgeDeg * wedge, r - 4)} fill={NB.violet.deep} />}
      {/* hand */}
      <g transform={`rotate(${hand} ${cx} ${cy})`}>
        <rect x={cx - 9} y={cy - r * 0.72} width={18} height={r * 0.78} rx={9} fill={NB.orange.base} />
      </g>
      <circle cx={cx} cy={cy} r={24} fill={NB.orange.deep} />
      <circle cx={cx + 5} cy={cy - 5} r={8} fill={NB.orange.light} />
    </svg>
  );
};

/* ───────────────────────────── hallway + THE wall clock (S05, S06, S12) ───────────────────────────── */
export const HALL_FLOOR = 900;
/** Where the wall clock hangs in the hallway (1920×1080 set coordinates). */
export const HALL_CLOCK = { x: 1300, y: 330, r: 118 };

/**
 * Her mansion's hallway (side view): mint striped wallpaper, cream panelling, wood floor + runner rug, an arched
 * doorway, a framed picture, two wall sconces and a side table with a plant. The clock is drawn separately
 * (<WallClock cx={HALL_CLOCK.x} …/>) so scenes can animate it. `intro` >= 0 cascades the props in.
 */
export const Hallway: React.FC<{ intro?: number }> = ({ intro = -1 }) => {
  const frame = useCurrentFrame();
  const at = (i: number) => (intro < 0 ? -1 : cascade(i, intro, 4));
  const F = HALL_FLOOR;
  const rail = 610;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.mint.light} 0%, ${NB.mint.base} 100%)` }} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {/* wallpaper stripes */}
        {new Array(17).fill(0).map((_, i) => (
          <rect key={i} x={i * 120 - 20} y={0} width={44} height={rail} fill={alpha(NB.mint.deep, 0.16)} />
        ))}
        {/* crown moulding */}
        <rect x={0} y={0} width={1920} height={34} fill={NB.cream.base} />
        <rect x={0} y={34} width={1920} height={10} fill={NB.cream.deep} />
        {/* panelling */}
        <rect x={0} y={rail} width={1920} height={F - rail} fill={NB.cream.base} />
        <rect x={0} y={rail - 14} width={1920} height={24} rx={8} fill={NB.cream.light} />
        <rect x={0} y={rail + 10} width={1920} height={8} fill={NB.cream.deep} />
        {new Array(8).fill(0).map((_, i) => (
          <g key={i}>
            <rect x={40 + i * 240} y={rail + 50} width={180} height={F - rail - 100} rx={10} fill={NB.cream.deep} />
            <rect x={46 + i * 240} y={rail + 56} width={174} height={F - rail - 112} rx={8} fill={mix(NB.cream.base, NB.cream.light, 0.5)} />
          </g>
        ))}
        {/* floor */}
        <rect x={0} y={F - 22} width={1920} height={22} fill={NB.cream.deep} />
        <rect x={0} y={F} width={1920} height={1080 - F} fill={NB.orange.light} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <rect key={i} x={i * 300 - 60 + (i % 2) * 90} y={F + 30 + (i % 3) * 50} width={220} height={9} rx={4} fill={alpha(NB.orange.base, 0.5)} />
        ))}
        {/* runner rug */}
        <rect x={-40} y={F + 70} width={2000} height={90} rx={20} fill={NB.magenta.base} />
        <rect x={-40} y={F + 92} width={2000} height={46} rx={14} fill={NB.pink.base} />
        {new Array(14).fill(0).map((_, i) => (
          <circle key={i} cx={i * 150} cy={F + 115} r={9} fill={NB.yellow.base} />
        ))}
        {/* arched doorway on the left */}
        <rect x={100} y={190} width={300} height={F - 190} rx={150} fill={NB.cream.base} />
        <rect x={124} y={214} width={252} height={F - 214} rx={126} fill={mix(NB.violet.light, NB.lilac.base, 0.5)} />
        <rect x={124} y={214} width={80} height={F - 214} rx={40} fill={alpha(NB.violet.base, 0.35)} />
        <rect x={124} y={F - 90} width={252} height={90} fill={alpha(NB.orange.base, 0.5)} />
      </svg>
      {/* sconces: small warm glows centred on the bulbs */}
      <LightBlob x={560} y={340} r={110} color={NB.yellow.light} opacity={0.55 + 0.05 * Math.sin(frame / 30)} />
      <LightBlob x={1680} y={340} r={110} color={NB.yellow.light} opacity={0.55 + 0.05 * Math.sin(frame / 34 + 1)} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {[560, 1680].map((sx) => (
          <g key={sx}>
            <rect x={sx - 10} y={360} width={20} height={70} rx={8} fill={NB.violet.base} />
            <path d={`M${sx - 44},${370} L${sx + 44},${370} L${sx + 28},${310} L${sx - 28},${310}Z`} fill={NB.yellow.base} />
            <path d={`M${sx - 44},${370} L${sx - 14},${370} L${sx - 10},${310} L${sx - 28},${310}Z`} fill={NB.yellow.deep} />
          </g>
        ))}
      </svg>
      {/* framed picture (a sunny hill) */}
      <PopAt at={at(0)} x={860} y={330}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <rect x={740} y={200} width={250} height={190} rx={16} fill={NB.violet.base} />
          <rect x={740} y={200} width={20} height={190} rx={10} fill={shadeOf(NB.violet, 0.2)} />
          <defs>
            <clipPath id="hall-pic">
              <rect x={758} y={218} width={214} height={154} rx={8} />
            </clipPath>
          </defs>
          <rect x={758} y={218} width={214} height={154} rx={8} fill={NB.blue.light} />
          <g clipPath="url(#hall-pic)">
            <circle cx={920} cy={262} r={22} fill={NB.yellow.base} />
            <ellipse cx={830} cy={392} rx={150} ry={80} fill={NB.grass.base} />
            <ellipse cx={940} cy={400} rx={110} ry={60} fill={NB.grass.light} />
          </g>
        </svg>
      </PopAt>
      {/* side table with a plant */}
      <PopAt at={at(1)} x={1660} y={F}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <ellipse cx={1660} cy={F + 6} rx={150} ry={14} fill={alpha(NB.plum.deep, 0.18)} />
          <rect x={1540} y={700} width={240} height={34} rx={14} fill={NB.violet.base} />
          <rect x={1540} y={700} width={240} height={10} rx={5} fill={NB.violet.light} />
          <rect x={1560} y={734} width={22} height={F - 734} rx={8} fill={shadeOf(NB.violet, 0.2)} />
          <rect x={1738} y={734} width={22} height={F - 734} rx={8} fill={NB.violet.deep} />
          {[[1620, 560, 1650, 640], [1680, 530, 1665, 640], [1720, 580, 1680, 650]].map(([lx, ly, bx, by], i) => (
            <g key={i} transform={`rotate(${Math.sin(frame / 40 + i) * 4} ${bx} ${by})`}>
              <path d={`M${bx},${by} Q${(lx + bx) / 2 - 26},${(ly + by) / 2} ${lx},${ly} Q${(lx + bx) / 2 + 26},${(ly + by) / 2 + 8} ${bx},${by}Z`} fill={i % 2 ? NB.leaf.base : NB.leaf.light} />
            </g>
          ))}
          <path d="M1625,640 L1705,640 L1695,700 L1635,700Z" fill={NB.orange.base} />
          <path d="M1625,640 L1650,640 L1648,700 L1635,700Z" fill={shadeOf(NB.orange, 0.25)} />
        </svg>
      </PopAt>
    </AbsoluteFill>
  );
};

/** Clock tick-tock SOUND on the same tick frames as `tickAngle` (draws nothing). */
export const Ticks: React.FC<{ ticks: number[]; gain?: number }> = ({ ticks, gain = 0.9 }) => (
  <>
    {ticks.map((t, i) => (
      <Sfx key={i} at={t} name="tick" variant={i % 2} gain={gain} dedupe />
    ))}
  </>
);

/** Second-hand angle in degrees: `start` + 6° per tick; every tick lands on the pop spring (small mechanical recoil). */
export const tickAngle = (ticks: number[], f: number, fps: number, start = 0) => {
  let a = start;
  for (const t of ticks) a += 6 * spring({ frame: f - t, fps, config: SPRINGS.pop });
  return a;
};

/**
 * THE wall clock of this video: violet rim, cream face, 12 tick bars, plum hour/minute hands, orange second hand.
 * `sec` / `min` / `hour` = hand angles in degrees (0 = 12 o'clock). `glow` 0..1 = gold glow (the hanging first tick).
 */
export const WallClock: React.FC<{ cx: number; cy: number; r: number; sec: number; min?: number; hour?: number; glow?: number; wobble?: number }> = ({ cx, cy, r, sec, min = 228, hour = 112, glow = 0, wobble = 0 }) => {
  const rim = r * 0.17;
  const id = `wc${Math.round(cx)}${Math.round(cy)}${Math.round(r)}`;
  const hand = (deg: number, len: number, w: number, fill: string, tail = 0) => (
    <g transform={`rotate(${deg} ${cx} ${cy})`}>
      <rect x={cx - w / 2} y={cy - len} width={w} height={len + tail} rx={w / 2} fill={fill} />
    </g>
  );
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <radialGradient id={`${id}g`}>
          <stop offset="0%" stopColor={NB.yellow.light} stopOpacity={0.95} />
          <stop offset="55%" stopColor={NB.yellow.base} stopOpacity={0.45} />
          <stop offset="100%" stopColor={NB.yellow.base} stopOpacity={0} />
        </radialGradient>
      </defs>
      {glow > 0 && <circle cx={cx} cy={cy} r={(r + rim) * 2.4} fill={`url(#${id}g)`} opacity={glow} />}
      {glow > 0 && <circle cx={cx} cy={cy} r={r + rim + r * 0.06} fill="none" stroke={NB.yellow.base} strokeWidth={r * 0.06} opacity={glow} />}
      {/* shadow on the wall */}
      <circle cx={cx + r * 0.08} cy={cy + r * 0.12} r={r + rim} fill={alpha(NB.plum.deep, 0.2)} />
      {/* rim: base, shadow crescent, lit arc */}
      <circle cx={cx} cy={cy} r={r + rim} fill={NB.violet.base} />
      <path d={`M${cx + (r + rim) * 0.98},${cy - (r + rim) * 0.2} A${r + rim},${r + rim} 0 0 1 ${cx - (r + rim) * 0.6},${cy + (r + rim) * 0.8} A${r + rim * 0.6},${r + rim * 0.6} 0 0 0 ${cx + (r + rim) * 0.98},${cy - (r + rim) * 0.2}Z`} fill={shadeOf(NB.violet, 0.2)} />
      <path d={`M${cx - (r + rim * 0.5) * 0.86},${cy - (r + rim * 0.5) * 0.5} A${r + rim * 0.5},${r + rim * 0.5} 0 0 1 ${cx + (r + rim * 0.5) * 0.2},${cy - (r + rim * 0.5) * 0.98}`} stroke={alpha(NB.violet.light, 0.9)} strokeWidth={rim * 0.35} strokeLinecap="round" fill="none" />
      {/* face */}
      <circle cx={cx} cy={cy} r={r} fill={NB.cream.light} />
      <path d={`M${cx + r * 0.9},${cy + r * 0.42} A${r},${r} 0 0 1 ${cx - r * 0.4},${cy + r * 0.92} A${r * 1.1},${r * 1.1} 0 0 0 ${cx + r * 0.9},${cy + r * 0.42}Z`} fill={NB.cream.deep} />
      {new Array(12).fill(0).map((_, i) => {
        const big = i % 3 === 0;
        return <rect key={i} x={cx - (big ? r * 0.045 : r * 0.025)} y={cy - r * 0.92} width={big ? r * 0.09 : r * 0.05} height={big ? r * 0.2 : r * 0.12} rx={r * 0.02} fill={big ? NB.violet.base : NB.lilac.deep} transform={`rotate(${i * 30} ${cx} ${cy})`} />;
      })}
      {hand(hour, r * 0.48, r * 0.1, NB.plum.base)}
      {hand(min, r * 0.72, r * 0.075, NB.plum.base)}
      <g transform={`rotate(${wobble} ${cx} ${cy})`}>
        {hand(sec, r * 0.84, r * (0.035 + 0.015 * glow), mix(NB.orange.base, NB.yellow.deep, glow), r * 0.2)}
        <g transform={`rotate(${sec} ${cx} ${cy})`}>
          <circle cx={cx} cy={cy + r * 0.2} r={r * 0.06} fill={mix(NB.orange.base, NB.yellow.deep, glow)} />
        </g>
      </g>
      <circle cx={cx} cy={cy} r={r * 0.09} fill={NB.orange.deep} />
      <circle cx={cx - r * 0.025} cy={cy - r * 0.025} r={r * 0.035} fill={NB.orange.light} />
      {/* glass highlight */}
      <path d={`M${cx - r * 0.68},${cy - r * 0.38} Q${cx - r * 0.5},${cy - r * 0.72} ${cx - r * 0.12},${cy - r * 0.8}`} stroke={alpha(NB.cream.light, 0.95)} strokeWidth={r * 0.07} strokeLinecap="round" fill="none" />
      <path d={`M${cx - r * 0.66},${cy - r * 0.38} Q${cx - r * 0.5},${cy - r * 0.7} ${cx - r * 0.14},${cy - r * 0.78}`} stroke={alpha(NB.mint.base, 0.35)} strokeWidth={r * 0.03} strokeLinecap="round" fill="none" />
    </svg>
  );
};

/* ───────────────────────────── patch (the "patch job" motif of S06–S08) ───────────────────────────── */
/** A gold see-through patch with dashed seams and four cream tape strips. Draw inside an <svg>. */
export const Patch: React.FC<{ x: number; y: number; w: number; h: number; r: number; s?: number; glow?: number; o?: number }> = ({ x, y, w, h, r, s = 1, glow = 0, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill={alpha(NB.yellow.light, 0.3 + 0.35 * glow)} />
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

/* ───────────────────────────── eye darts ───────────────────────────── */
/** Sum of snap springs toward each target [frame, value]: smooth eye darts. */
export const dartPath = (targets: [number, number][], f: number, fps: number) => {
  let v = 0;
  let prev = 0;
  for (const [at, to] of targets) {
    v += (to - prev) * spring({ frame: f - at, fps, config: SPRINGS.snap });
    prev = to;
  }
  return v;
};
/** Eye dart value `g`, its speed `v` and the pupil squash & stretch for <Person eyeSquash> / <EyeBall squash>. */
export const useDart = (targets: [number, number][], peak = 0.3) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = dartPath(targets, frame, fps);
  const v = velocity((f) => dartPath(targets, f, fps), frame);
  const ss = squashStretch(v, peak);
  return { g, v, squash: [ss.along, ss.across] as [number, number] };
};

/* ───────────────────────────── low-res mosaic (what the eye really sees) ───────────────────────────── */
type Grid = { cols: number; rows: number; c: string[] };
const LR = LOWRES as unknown as Record<string, Record<string, Grid>>;

/**
 * A crisp plate (sampled into lowres.json by scripts/sample-plate.mjs) drawn as big square blocks.
 * `show(cx, cy)` = opacity per block (crumble), `smear` stretches blocks sideways, `drift` wobbles rows a little,
 * `rowShift(r)` = extra x offset per row (streaks).
 */
export const Mosaic: React.FC<{ plate: string; cell: number; show?: (cx: number, cy: number) => number; smear?: number; drift?: number; rowShift?: (r: number) => number }> = ({ plate, cell, show, smear = 1, drift = 0, rowShift }) => {
  const g = LR[plate]?.[String(cell)];
  if (!g) return null;
  const rects: React.ReactNode[] = [];
  for (let r = 0; r < g.rows; r++) {
    const rs = rowShift ? rowShift(r) : 0;
    for (let q = 0; q < g.cols; q++) {
      const cx = (q + 0.5) * cell;
      const cy = (r + 0.5) * cell;
      const o = show ? show(cx, cy) : 1;
      if (o <= 0.001) continue;
      const w = (cell + 2) * smear;
      const dx = drift * Math.sin(r * 1.7 + q * 0.45) + rs;
      rects.push(<rect key={r * g.cols + q} x={cx - w / 2 + dx} y={cy - cell / 2 - 1} width={w} height={cell + 2} rx={3} fill={g.c[r * g.cols + q]} opacity={Math.min(1, o)} />);
    }
  }
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      {rects}
    </svg>
  );
};

/** The sharp spot: crisp content clipped to a circle, with a thin cyan ring. */
export const SharpSpot: React.FC<{ x: number; y: number; r: number; ring?: number; children: React.ReactNode }> = ({ x, y, r, ring = 1, children }) => (
  <>
    <AbsoluteFill style={{ clipPath: `circle(${Math.max(0, r)}px at ${x}px ${y}px)` }}>{children}</AbsoluteFill>
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, opacity: ring }}>
      <circle cx={x} cy={y} r={r + 12} stroke={alpha(NB.cyan.light, 0.35)} strokeWidth={20} fill="none" />
      <circle cx={x} cy={y} r={r} stroke={NB.cyan.light} strokeWidth={7} fill="none" />
    </svg>
  </>
);

export { Person };

/* ───────────────────────────── cricket stadium (S09, S10) ───────────────────────────── */
/** Players' feet on the pitch (set coords). The pitch runs left → right: bowler's stumps at x 290, batter's at 1650. */
export const PITCH_Y = 896;
export const STUMPS_BOWL = 290;
export const STUMPS_BAT = 1650;
/** 1200 px of pitch ≈ 20 m → 60 px per metre (4 m = 240 px). */
export const PX_PER_M = 60;

/** Cricket whites (our own kit: plain cream, coloured cap = beanie). Spread into <Person {...CRICKET.batter} />. */
/** trousers a touch cooler than the shirt so the legs read apart from the body */
const WHITES_LOW = { light: NB.cream.light, base: mix(NB.cream.base, NB.lilac.light, 0.6), deep: mix(NB.cream.deep, NB.lilac.base, 0.55) };
export const CRICKET = {
  batter: { skin: NB.skinLight, hair: "short" as const, hairTone: { light: "#A0603A", base: "#6E3A1E", deep: "#4A1E14" }, beanie: NB.blue, top: "sweater" as const, topTone: NB.cream, bottom: "jeans" as const, bottomTone: WHITES_LOW, shoeTone: NB.blue },
  bowler: { skin: NB.skinDeep, hair: "short" as const, hairTone: { light: "#5A2E3A", base: "#3A1A2A", deep: "#24101E" }, top: "tee" as const, topTone: NB.cream, bottom: "jeans" as const, bottomTone: WHITES_LOW, shoeTone: NB.orange },
  fielder: { skin: NB.skinMedium, hair: "bun" as const, hairTone: { light: "#6A3A2A", base: "#45201A", deep: "#2A1010" }, beanie: NB.leaf, top: "sweater" as const, topTone: NB.cream, bottom: "jeans" as const, bottomTone: WHITES_LOW, shoeTone: NB.leaf },
};

type Fan = { x: number; y: number; r: number; shirt: string; skin: string; ph: number; arms: boolean };
const FAN_SHIRTS = [NB.magenta.base, NB.yellow.base, NB.cyan.base, NB.orange.base, NB.blue.base, NB.grass.base, NB.pink.base, NB.red.base];
const FAN_SKINS = [NB.skinPeach.base, NB.skinLight.base, NB.skinMedium.base, NB.skinDeep.base];
const fansRow = (y: number, r: number, gap: number, far: number, seed: string): Fan[] => {
  const out: Fan[] = [];
  for (let x = -80 + rndRange(seed, 0, gap); x < 2000; x += gap) {
    const k = Math.floor(rndRange(seed + x, 0, FAN_SHIRTS.length));
    const sk = Math.floor(rndRange(seed + "s" + x, 0, FAN_SKINS.length));
    out.push({
      x: x + rndRange(seed + "j" + x, -gap * 0.2, gap * 0.2),
      y,
      r,
      shirt: mix(FAN_SHIRTS[k], NB.lilac.base, far),
      skin: mix(FAN_SKINS[sk], NB.lilac.base, far * 0.8),
      ph: rndRange(seed + "p" + x, 0, 6.28),
      arms: rndRange(seed + "a" + x, 0, 1) > 0.45,
    });
  }
  return out;
};
const FANS_UP: Fan[] = [262, 300, 338, 376, 414].flatMap((y, i) => fansRow(y, 9, 25, 0.45, "up" + i));
const FANS_LO: Fan[] = [466, 512, 558].flatMap((y, i) => fansRow(y, 12.5, 33, 0, "lo" + i));

const Fans: React.FC<{ fans: Fan[]; cheer: number }> = ({ fans, cheer }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {fans.map((p, i) => {
        const hop = Math.sin(frame / 14 + p.ph) * 1.5 - cheer * Math.abs(Math.sin(frame / 5 + p.ph)) * p.r * 0.8;
        const y = p.y + hop;
        const up = p.arms && cheer > 0.2;
        return (
          <g key={i}>
            {up && (
              <>
                <rect x={p.x - p.r * 1.35} y={y - p.r * 2.3} width={p.r * 0.55} height={p.r * 1.9} rx={p.r * 0.27} fill={p.shirt} transform={`rotate(-14 ${p.x - p.r} ${y - p.r * 0.6})`} />
                <rect x={p.x + p.r * 0.8} y={y - p.r * 2.3} width={p.r * 0.55} height={p.r * 1.9} rx={p.r * 0.27} fill={p.shirt} transform={`rotate(14 ${p.x + p.r} ${y - p.r * 0.6})`} />
              </>
            )}
            <rect x={p.x - p.r * 1.15} y={y - p.r * 0.5} width={p.r * 2.3} height={p.r * 2.6} rx={p.r * 0.9} fill={p.shirt} />
            <circle cx={p.x} cy={y - p.r * 1.15} r={p.r} fill={p.skin} />
          </g>
        );
      })}
    </g>
  );
};

/**
 * A sunny cricket stadium, flat side view (our own design): sky, floodlight masts, a two-tier stand full of fans,
 * boundary boards (no text, no logos), mown outfield and the pitch. `cheer` 0..1 makes the crowd jump, arms up.
 */
export const Stadium: React.FC<{ cheer?: number; children?: React.ReactNode }> = ({ cheer = 0, children }) => {
  const frame = useCurrentFrame();
  const bands = [636, 668, 708, 760, 826, 908, 1006, 1120];
  const pitchT = { light: mix(NB.cream.base, NB.yellow.light, 0.4), base: mix(NB.cream.deep, NB.yellow.deep, 0.35), deep: mix(NB.cream.deep, NB.orange.base, 0.45) };
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.blue.light} 0%, ${mix(NB.blue.light, NB.mint.light, 0.6)} 35%, ${NB.mint.light} 60%)` }} />
      <LightBlob x={1560} y={40} r={420} color={NB.yellow.light} opacity={0.55} />
      <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
        {[[300, 90, 0.9], [1050, 60, 1.1], [1700, 120, 0.8]].map(([cx, cy, s], i) => (
          <g key={i} transform={`translate(${cx + Math.sin(frame / 130 + i) * 14} ${cy}) scale(${s})`} fill={alpha(NB.cream.light, 0.85)}>
            <circle cx={-50} cy={6} r={30} />
            <circle cx={0} cy={-10} r={42} />
            <circle cx={50} cy={4} r={32} />
            <rect x={-80} y={4} width={160} height={34} rx={17} />
          </g>
        ))}
        {/* floodlight masts (behind the stand) */}
        {[150, 1770].map((mx) => (
          <g key={mx}>
            <rect x={mx - 11} y={110} width={22} height={300} fill={NB.periwinkle.deep} />
            <rect x={mx - 11} y={110} width={8} height={300} fill={shadeOf(NB.periwinkle, 0.2)} />
            <rect x={mx - 84} y={30} width={168} height={92} rx={18} fill={NB.lilac.deep} />
            <rect x={mx - 84} y={98} width={168} height={24} rx={12} fill={shadeOf(NB.lilac, 0.2)} />
            {[0, 1, 2, 3].map((q) => [0, 1].map((r) => <circle key={`${q}${r}`} cx={mx - 57 + q * 38} cy={55 + r * 34} r={13} fill={NB.yellow.light} />))}
          </g>
        ))}
      </svg>
      <LightBlob x={150} y={76} r={130} color={NB.yellow.light} opacity={0.45} />
      <LightBlob x={1770} y={76} r={130} color={NB.yellow.light} opacity={0.45} />
      <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
        {/* upper tier */}
        <rect x={-300} y={228} width={2520} height={204} fill={NB.lilac.base} />
        {[262, 300, 338, 376, 414].map((y) => <rect key={y} x={-300} y={y + 10} width={2520} height={6} fill={alpha(NB.lilac.deep, 0.35)} />)}
        <Fans fans={FANS_UP} cheer={cheer * 0.6} />
        {/* roof canopy + posts */}
        {[-100, 380, 860, 1340, 1820].map((px) => <rect key={px} x={px} y={220} width={14} height={212} fill={alpha(NB.periwinkle.deep, 0.8)} />)}
        <path d="M-300,182 Q960,150 2220,182 L2220,232 Q960,206 -300,232Z" fill={NB.periwinkle.light} />
        <path d="M-300,220 Q960,194 2220,220 L2220,236 Q960,210 -300,236Z" fill={shadeOf(NB.periwinkle, 0.15)} />
        <path d="M100,176 Q700,156 1300,162" stroke={alpha(NB.cream.light, 0.8)} strokeWidth={8} strokeLinecap="round" fill="none" />
        {/* lower tier */}
        <rect x={-300} y={428} width={2520} height={20} fill={NB.periwinkle.deep} />
        <rect x={-300} y={446} width={2520} height={160} fill={NB.violet.base} />
        {[466, 512, 558].map((y) => <rect key={y} x={-300} y={y + 18} width={2520} height={7} fill={alpha(NB.violet.light, 0.35)} />)}
        <Fans fans={FANS_LO} cheer={cheer} />
        {/* boundary boards (plain colour blocks) */}
        <rect x={-300} y={590} width={2520} height={50} fill={NB.periwinkle.deep} />
        {new Array(12).fill(0).map((_, i) => {
          const col = [NB.magenta, NB.yellow, NB.cyan][i % 3];
          return (
            <g key={i}>
              <rect x={-300 + i * 240 + 6} y={594} width={228} height={42} rx={10} fill={col.base} />
              <rect x={-300 + i * 240 + 6} y={594} width={228} height={12} rx={6} fill={col.light} />
            </g>
          );
        })}
        {/* outfield: mown bands */}
        {bands.slice(0, -1).map((y, i) => <rect key={y} x={-300} y={y} width={2520} height={bands[i + 1] - y} fill={i % 2 ? mix(NB.grass.base, NB.grass.light, 0.5) : NB.grass.base} />)}
        <rect x={-300} y={636} width={2520} height={8} fill={alpha(NB.grass.deep, 0.35)} />
        {/* the pitch */}
        <path d="M250,850 L1680,850 L1720,922 L210,922Z" fill={pitchT.base} />
        <path d="M250,850 L1680,850 L1688,862 L244,862Z" fill={pitchT.light} />
        <path d="M214,912 L1716,912 L1720,922 L210,922Z" fill={pitchT.deep} />
        {[340, 1580].map((cx) => (
          <path key={cx} d={`M${cx + 12},852 L${cx - 12},920`} stroke={NB.cream.light} strokeWidth={6} strokeLinecap="round" />
        ))}
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/** Three stumps + two bails at (x, PITCH_Y-12). `bail` = [dx, dy, rot] offsets of each flying bail, `tilt` = stumps knocked back. */
export const Stumps: React.FC<{ x: number; tilt?: number; bails?: [number, number, number][] }> = ({ x, tilt = 0, bails = [[0, 0, 0], [0, 0, 0]] }) => {
  const base = PITCH_Y - 10;
  const h = 160;
  return (
    <g>
      <ellipse cx={x + 4} cy={base + 4} rx={34} ry={6} fill={alpha(NB.plum.deep, 0.18)} />
      {[-16, 0, 16].map((dx, i) => (
        <g key={i} transform={`rotate(${tilt * (i === 1 ? 1 : 0.6)} ${x + dx} ${base})`}>
          <rect x={x + dx - 5} y={base - h + (i - 1) * 3} width={10} height={h} rx={5} fill={i === 0 ? NB.cream.deep : NB.cream.base} />
          <rect x={x + dx - 5} y={base - h + (i - 1) * 3} width={4} height={h} rx={2} fill={NB.cream.light} />
        </g>
      ))}
      {[-8, 8].map((dx, i) => {
        const [bx, by, br] = bails[i];
        return <rect key={i} x={x + dx - 11 + bx} y={base - h - 8 + by} width={22} height={7} rx={3.5} fill={NB.yellow.base} transform={`rotate(${br} ${x + dx + bx} ${base - h - 4 + by})`} />;
      })}
    </g>
  );
};

/** The red cricket ball (seam + highlight). Draw inside an <svg>. */
export const CricketBall: React.FC<{ x: number; y: number; r?: number; spin?: number; o?: number }> = ({ x, y, r = 13, spin = 0, o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <circle r={r} fill={NB.red.base} />
    <path d={`M${r * 0.15},${-r} A${r},${r} 0 0 1 ${r * 0.15},${r} A${r * 1.25},${r * 1.25} 0 0 0 ${r * 0.15},${-r}Z`} fill={shadeOf(NB.red, 0.2)} />
    <g transform={`rotate(${spin})`}>
      <path d={`M${-r * 0.2},${-r * 0.98} Q${r * 0.35},0 ${-r * 0.2},${r * 0.98}`} stroke={NB.cream.base} strokeWidth={r * 0.16} fill="none" strokeDasharray={`${r * 0.18} ${r * 0.12}`} />
    </g>
    <circle cx={-r * 0.38} cy={-r * 0.38} r={r * 0.24} fill={alpha(NB.cream.light, 0.85)} />
  </g>
);

/** A cricket bat held at (x, y), rotated `a` degrees (0 = hanging straight down, + = clockwise). `len` = full length. */
export const Bat: React.FC<{ x: number; y: number; a: number; len?: number }> = ({ x, y, a, len = 250 }) => {
  const grip = len * 0.3;
  const w = len * 0.17;
  const wood = { light: mix(NB.cream.light, NB.yellow.light, 0.5), base: mix(NB.cream.deep, NB.orange.light, 0.35), deep: mix(NB.cream.deep, NB.orange.base, 0.6) };
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <rect x={-w * 0.17} y={-len * 0.06} width={w * 0.34} height={grip} rx={w * 0.17} fill={NB.magenta.base} />
      <rect x={-w * 0.17} y={-len * 0.06} width={w * 0.12} height={grip} rx={w * 0.06} fill={NB.magenta.light} />
      <rect x={-w / 2} y={grip - len * 0.08} width={w} height={len - grip} rx={w * 0.45} fill={wood.base} />
      <rect x={w * 0.12} y={grip - len * 0.08} width={w * 0.38} height={len - grip} rx={w * 0.19} fill={shadeOf(wood, 0.25)} />
      <path d={`M${-w * 0.25},${grip + len * 0.02} L${-w * 0.25},${len * 0.8}`} stroke={alpha(wood.light, 0.9)} strokeWidth={w * 0.14} strokeLinecap="round" />
    </g>
  );
};
