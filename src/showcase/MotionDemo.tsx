/**
 * Kit-MotionDemo — 13 s reference animation: the matched art style (Kit-StyleMatch) + house motion v2.
 * Shows every motion rule from the motion-direction skill:
 *   Shot A  0–300   street: staggered cascade pops, girl launches with anticipation + slide glide, ponytail
 *                   follow-through, neighbour pops in and waves, label pop, slow push-in
 *   → WhipSlide at 300
 *   Shot B  300–500 close-up: eye darts on the snap spring with squash & stretch, sparkle cascade, micro-life
 *   → DiveZoom into her pupil at 500 (match-cut: the pupil colour becomes the next background)
 *   Shot C  520–700 plum world: orbit drift rings, cascading motes, a ball whipping across with squash & stretch
 *   → IrisWipe (yellow) at 690 back to the street
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, mix, NB, SPRINGS } from "../kit/theme";
import { cascade, glide, lagged, microLife, orbitDrift, popIn, squashStretch, velocity } from "../kit/motion";
import { DiveZoom, IrisWipe, WhipSlide } from "../kit/transitions";
import { Grain, LightBlob } from "../kit/atmosphere";
import { Label } from "../kit/shapes/ui";
import { Person } from "../kit/characters/Person";
import { FarCity, Fence, GROUND, Hedge, Lamp, Mansion, Tree } from "./StyleMatch";

/** Pops its children in at `at` (scale 0 -> 1.06 -> 1 + 5-frame fade), scaling from the ground point (x, y). */
const PopAt: React.FC<{ at: number; x: number; y: number; children: React.ReactNode }> = ({ at, x, y, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = popIn(frame, fps, at);
  return <AbsoluteFill style={{ transform: `scale(${p.scale})`, transformOrigin: `${x}px ${y}px`, opacity: p.opacity }}>{children}</AbsoluteFill>;
};

const GIRL = { from: 330, to: 900, at: 70 };
const girlX = (f: number, fps: number) => glide(f, fps, GIRL.at, GIRL.from, GIRL.to, 0.08);

/* ─────────────────────────── Shot A: the street ─────────────────────────── */
export const Street: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, 300], [1, 1.06], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

  // girl travel: anticipation + slide glide; walk cycle and lean follow her speed; ponytail lags 3 frames
  const x = girlX(frame, fps);
  const v = velocity((f) => girlX(f, fps), frame);
  const peak = 14;
  const k = Math.min(1, Math.abs(v) / peak);
  const moving = k > 0.04;
  const stride = moving ? Math.sin(frame / 5) * (0.4 + 0.6 * k) : 0;
  const lean = v >= 0 ? 7 * k : -5 * Math.min(1, -v / 3); // leans back during the anticipation pull
  const hairSwing = Math.max(-25, Math.min(25, lagged((f) => velocity((g) => girlX(g, fps), f), frame, 3) * 2.2));

  const dadWaves = frame >= 110;

  return (
    <AbsoluteFill style={{ background: NB.mint.base, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "55% 70%" }}>
        {/* sky never pops: it is the world */}
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${mix(NB.yellow.light, NB.mint.light, 0.45)} 0%, ${NB.mint.light} 38%, ${NB.mint.base} 100%)` }} />
        <LightBlob x={1500} y={60} r={520} color={NB.yellow.base} opacity={0.5} />
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {[
            [1160, 90, 1], [1560, 140, 1.2], [1820, 60, 0.8], [900, 200, 0.7],
          ].map(([cx, cy, s], i) => (
            <g key={i} transform={`translate(${cx + Math.sin(frame / 120 + i) * 12} ${cy + microLife(frame, i * 30).y * 0.5}) scale(${s})`} fill={alpha(mix(NB.yellow.light, NB.cream.light, 0.5), 0.85)}>
              <circle cx={-50} cy={6} r={30} />
              <circle cx={0} cy={-10} r={42} />
              <circle cx={50} cy={4} r={32} />
              <rect x={-80} y={4} width={160} height={34} rx={17} />
            </g>
          ))}
        </svg>
        {/* staggered cascade: every element 4 frames after the last, never the same frame */}
        <PopAt at={cascade(0, 2)} x={1400} y={800}>
          <FarCity />
        </PopAt>
        <PopAt at={cascade(1, 2)} x={1250} y={840}>
          <Tree x={1250} y={640} s={0.5} seed="ft1" far />
        </PopAt>
        <PopAt at={cascade(2, 2)} x={1700} y={840}>
          <Tree x={1700} y={620} s={0.6} seed="ft2" far />
        </PopAt>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <path d="M800,760 Q1100,640 1400,700 Q1700,760 1960,660 L1960,900 L800,900Z" fill={NB.grass.base} />
          <path d="M800,760 Q1100,640 1400,700 Q1460,712 1520,726 Q1200,690 800,800Z" fill={alpha(NB.grass.light, 0.7)} />
        </svg>
        <PopAt at={cascade(3, 2)} x={1450} y={820}>
          <Hedge x={1000} w={900} y={820} h={110} seed="hh" tone={NB.grass} />
        </PopAt>
        <PopAt at={cascade(4, 2)} x={590} y={GROUND}>
          <Mansion />
        </PopAt>
        <PopAt at={cascade(5, 2)} x={1040} y={960}>
          <Tree x={1040} y={560} s={0.8} seed="t2" />
        </PopAt>
        <PopAt at={cascade(6, 2)} x={60} y={930}>
          <Tree x={60} y={470} s={1.15} seed="t1" />
        </PopAt>
        <PopAt at={cascade(7, 2)} x={220} y={GROUND}>
          <Hedge x={-40} w={520} y={GROUND} h={140} seed="h1" />
        </PopAt>
        <PopAt at={cascade(8, 2)} x={930} y={GROUND}>
          <Hedge x={700} w={460} y={GROUND} h={120} seed="h2" />
        </PopAt>
        <PopAt at={cascade(9, 2)} x={600} y={GROUND}>
          <Fence x0={-20} x1={1200} y={GROUND} />
        </PopAt>
        <PopAt at={cascade(10, 2)} x={1560} y={GROUND}>
          <Lamp x={1560} />
        </PopAt>
        {/* sidewalk */}
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <rect x={-200} y={GROUND} width={2320} height={1080 - GROUND + 200} fill={NB.periwinkle.base} />
          <rect x={-200} y={GROUND} width={2320} height={18} fill={NB.periwinkle.light} />
          <rect x={-200} y={GROUND + 18} width={2320} height={10} fill={alpha(NB.periwinkle.deep, 0.5)} />
          {[120, 520, 920, 1320, 1720].map((lx) => (
            <path key={lx} d={`M${lx},${GROUND + 60} L${lx + 150},${GROUND + 60}`} stroke={alpha(NB.periwinkle.light, 0.8)} strokeWidth={10} strokeLinecap="round" />
          ))}
        </svg>
        {/* characters */}
        <Person
          x={1500}
          y={GROUND + 112}
          size={560}
          flip
          in={40}
          pose={dadWaves ? "wave" : "idle"}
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
          seed="dad"
        />
        <Person
          x={x}
          y={GROUND + 132}
          size={470}
          kid
          in={28}
          pose="strap"
          stride={stride}
          lean={lean}
          hairSwing={hairSwing}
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
        {/* foreground bushes: closest layer, gentle micro-life */}
        <AbsoluteFill style={{ transform: `translateY(${microLife(frame, 10).y * 0.6}px)` }}>
          <Hedge x={-80} w={300} y={1110} h={150} seed="fg1" dark />
          <Hedge x={1680} w={320} y={1120} h={170} seed="fg2" dark />
        </AbsoluteFill>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 1180, top: 150, transform: `translateY(${microLife(frame, 5).y}px) rotate(${microLife(frame, 5).rot}deg)` }}>
        <Label text="Morning walk" hue="coral" in={135} size={52} />
      </div>
    </AbsoluteFill>
  );
};

/* ─────────────────────────── Shot B: close-up eye darts ─────────────────────────── */
const DARTS: [number, number, number][] = [
  // [frame, x, y] targets for the pupils, each move on the snap spring
  [336, 1, 0],
  [380, -1, 0.1],
  [424, 0.6, -0.8],
  [462, 0, 0],
];
const pupilAt = (f: number, fps: number, axis: 1 | 2) => {
  let v = 0;
  let prev = 0;
  for (const d of DARTS) {
    v += (d[axis] - prev) * spring({ frame: f - d[0], fps, config: SPRINGS.snap });
    prev = d[axis];
  }
  return v;
};
/**
 * Exact screen position of her near pupil in the close-up (Person x=900 y=2700 size=2400 kid, expression curious),
 * following the head tilt and breathing, so the dive lands dead centre in the pupil.
 */
export const eyeAt = (f: number) => {
  const u = 2400 / 600;
  const tilt = ((Math.sin(f / 60) * 1.4 + 5) * Math.PI) / 180;
  const [px, py] = [8 + 21 + 7.5 * 0.35, -4 + 0.5];
  const rx = px * Math.cos(tilt) - py * Math.sin(tilt);
  const ry = px * Math.sin(tilt) + py * Math.cos(tilt);
  return { x: 900 + u * rx, y: 2700 + u * (-546 + Math.sin(f / 38) + ry) };
};

/** DiveZoom whose target follows the pupil every frame. */
const DiveIntoEye: React.FC<{ a: React.ReactNode; b: React.ReactNode }> = ({ a, b }) => {
  const frame = useCurrentFrame();
  const e = eyeAt(frame);
  return <DiveZoom at={500} x={e.x} y={e.y} maxScale={160} a={a} b={b} />;
};

const CloseUp: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const px = pupilAt(frame, fps, 1);
  const py = pupilAt(frame, fps, 2);
  const vx = velocity((f) => pupilAt(f, fps, 1), frame);
  const vy = velocity((f) => pupilAt(f, fps, 2), frame);
  const ss = squashStretch(Math.hypot(vx, vy), 0.3);
  const horizontal = Math.abs(vx) >= Math.abs(vy);
  const eyeSquash: [number, number] = horizontal ? [ss.along, ss.across] : [ss.across, ss.along];
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.mint.light}, ${NB.mint.base})`, overflow: "hidden" }}>
      {/* soft out-of-focus foliage shapes, each with its own micro-life */}
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {[
          [120, 260, 220, NB.leaf.light], [260, 820, 300, NB.grass.base], [1760, 200, 260, NB.leaf.light], [1700, 900, 320, NB.grass.light], [1500, 560, 120, NB.yellow.light],
        ].map(([cx, cy, r, c], i) => {
          const m = microLife(frame, i * 37);
          return <circle key={i} cx={(cx as number) + m.rot * 6} cy={(cy as number) + m.y * 2} r={r as number} fill={alpha(c as string, 0.45)} />;
        })}
      </svg>
      <LightBlob x={1500} y={120} r={600} color={NB.yellow.light} opacity={0.6} />
      <Person
        x={900}
        y={2700}
        size={2400}
        kid
        pose="idle"
        expression="curious"
        skin={NB.skinPeach}
        hair="ponytail"
        hairTone={{ light: "#C25A3A", base: "#8E3214", deep: "#5A1A1A" }}
        hairAccent={NB.yellow.base}
        top="hoodie"
        topTone={NB.orange}
        bottom="jeans"
        bottomTone={NB.violet}
        backpack={NB.magenta}
        pupil={[px, py]}
        eyeSquash={eyeSquash}
        eyesOpen={frame > 470}
        shadow={false}
        seed="girlCU"
      />
      {/* sparkle cascade: 5 sparkles, 4 frames apart, then floating */}
      {[
        [1380, 300], [1520, 420], [1450, 560], [1620, 280], [1300, 470],
      ].map(([sx, sy], i) => {
        const p = popIn(frame, fps, cascade(i, 344, 4));
        const m = microLife(frame, i * 23);
        return (
          <svg key={i} width={80} height={80} viewBox="-50 -50 100 100" style={{ position: "absolute", left: sx - 40, top: sy - 40 + m.y, opacity: p.opacity, transform: `scale(${p.scale * (i % 2 ? 0.7 : 1)}) rotate(${orbitDrift(frame, 0.6) + m.rot}deg)` }}>
            <path d="M0,-50 C6,-8 8,-6 50,0 C8,6 6,8 0,50 C-6,8 -8,6 -50,0 C-8,-6 -6,-8 0,-50Z" fill={i % 2 ? NB.yellow.base : NB.cream.light} />
          </svg>
        );
      })}
      <div style={{ position: "absolute", left: 1240, top: 720, transform: `translateY(${microLife(frame, 9).y}px)` }}>
        <Label text="Curious eyes" hue="orchid" in={360} out={480} size={52} />
      </div>
    </AbsoluteFill>
  );
};

/* ─────────────────────────── Shot C: inside the pupil ─────────────────────────── */
const BALL = { at: 600, from: -200, to: 2200 };
const ballX = (f: number, fps: number) => glide(f, fps, BALL.at, BALL.from, BALL.to, 0.1, "slide");

const PlumWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const glowIn = popIn(frame, fps, 524);
  const bx = ballX(frame, fps);
  const bv = velocity((f) => ballX(f, fps), frame);
  const ss = squashStretch(bv, 60);
  const ringColors = [NB.cyan.base, NB.magenta.light, NB.yellow.base];
  return (
    <AbsoluteFill style={{ background: NB.plum.deep, overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: glowIn.opacity }}>
        <LightBlob x={960} y={540} r={900 * Math.min(1, glowIn.scale)} color={NB.violet.base} opacity={0.9} />
      </AbsoluteFill>
      {/* orbit rings: pop in one after another, then drift slowly */}
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {[260, 380, 500].map((r, i) => {
          const p = popIn(frame, fps, cascade(i, 530, 5));
          const rot = orbitDrift(frame) * (i % 2 ? -1 : 1) + i * 40;
          return (
            <g key={r} transform={`translate(960 540) rotate(${rot}) scale(${p.scale})`} opacity={p.opacity}>
              <ellipse rx={r} ry={r * 0.42} fill="none" stroke={alpha(ringColors[i], 0.35)} strokeWidth={10} />
              <circle cx={r} cy={0} r={18} fill={ringColors[i]} />
              <circle cx={r + 5} cy={-6} r={6} fill={NB.cream.light} />
            </g>
          );
        })}
        {/* core */}
        {(() => {
          const p = popIn(frame, fps, 528);
          const m = microLife(frame, 3);
          return (
            <g transform={`translate(960 ${540 + m.y}) scale(${p.scale})`} opacity={p.opacity}>
              <circle r={120} fill={NB.magenta.deep} />
              <circle r={100} fill={NB.magenta.base} />
              <circle cx={24} cy={-24} r={52} fill={NB.magenta.light} />
              <path d="M-60,-40 Q-40,-80 0,-88" stroke={NB.cream.light} strokeWidth={14} strokeLinecap="round" fill="none" />
            </g>
          );
        })()}
        {/* motes: 14 dots, 4 frames apart, each floating on its own phase */}
        {new Array(14).fill(0).map((_, i) => {
          const a = (i / 14) * Math.PI * 2;
          const R = 640 + (i % 3) * 60;
          const p = popIn(frame, fps, cascade(i, 546, 4));
          const m = microLife(frame, i * 17);
          const c = [NB.cyan.light, NB.yellow.light, NB.grass.light, NB.pink.light][i % 4];
          return <circle key={i} cx={960 + Math.cos(a + orbitDrift(frame) / 57) * R} cy={540 + Math.sin(a + orbitDrift(frame) / 57) * R * 0.5 + m.y} r={(10 + (i % 3) * 5) * p.scale} fill={c} opacity={p.opacity} />;
        })}
      </svg>
      {/* projectile: anticipation pull, then whips across, stretched along its path at peak speed */}
      {frame >= BALL.at - 10 && (
        <svg width={200} height={200} viewBox="-100 -100 200 200" style={{ position: "absolute", left: bx - 100, top: 820 - 100, overflow: "visible" }}>
          <g transform={`scale(${ss.along} ${ss.across})`}>
            <circle r={56} fill={NB.yellow.deep} />
            <circle r={48} cx={-4} cy={-4} fill={NB.yellow.base} />
            <path d="M-24,-30 Q-4,-44 18,-36" stroke={NB.cream.light} strokeWidth={10} strokeLinecap="round" fill="none" />
          </g>
        </svg>
      )}
      <div style={{ position: "absolute", left: 760, top: 120 }}>
        <Label text="Squash & stretch" hue="mango" in={606} size={52} />
      </div>
    </AbsoluteFill>
  );
};

export const MotionDemo: React.FC = () => (
  <AbsoluteFill style={{ background: NB.mint.base }}>
    <WhipSlide
      at={300}
      a={<Street />}
      b={<DiveIntoEye a={<CloseUp />} b={<IrisWipe at={690} color={NB.yellow.base} x={960} y={540} a={<PlumWorld />} b={<Street />} />} />}
    />
    <Grain opacity={0.08} />
  </AbsoluteFill>
);
