/**
 * S11 — Lock an image on the retina and it fades (7:31–8:11). Plan: ../plans/S11.md. House style v3.
 * Shots: A her eyeball held still: careful what you wish for → (iris) B the 1950s lab, scientists → (whip)
 * C cut-away of the volunteer's eye: an image locked on the retina → (cut) D front close-up: tiny projector on a
 * contact lens → (cut) E the eye moves, the image moves with it → (iris) F what he sees: the picture fades away →
 * (whip) G retina cells notice change → (cut) H something that never changes: cells stop reporting → (whip) I her
 * street fades to nothing → (cut) J her face, staring still → (dive into her pupil) K her eye always trembles →
 * (iris) L the trembles refresh her world.
 *
 * Visual language: THE PICTURE (sky, sun, hills, red house, tree) = the image of the experiment. Fading = parts
 * dissolve to a flat pale lilac "nothing".
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, mix, NB, SPRINGS, shadeOf } from "../../../kit/theme";
import { cascade, microLife, popIn, rnd, rndRange, velocity } from "../../../kit/motion";
import { DiveZoom, IrisWipe, WhipSlide } from "../../../kit/transitions";
import { LightBlob } from "../../../kit/atmosphere";
import { useCue } from "../../../kit/sync";
import { SceneComponent } from "../../../kit/video";
import { Brain, Cut, eyeAt, EyeBall, GIRL, Person, Push, StreetSet, Tag, useDart } from "../parts";

/* transition frames (scene frames) */
const T = { AB: 132, BC: 318, CD: 508, DE: 716, EF: 918, FG: 1146, GH: 1320, HI: 1564, IJ: 1758, JK: 1984, KL: 2244 } as const;
const PRE = 30;
const END = 2406;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };

type Cues = Record<string, number>;
type P = [number, number];

/** the pale "nothing" a faded image turns into */
const NOTHING = mix(NB.lilac.light, NB.periwinkle.light, 0.5);

/** A value that moves through keyed targets [frame, value] on a spring. */
const springKeys = (keys: [number, number][], base: number, f: number, fps: number, config: { damping: number; stiffness: number; mass: number } = SPRINGS.slide) => {
  let v = base;
  let prev = base;
  for (const [at, to] of keys) {
    v += (to - prev) * spring({ frame: f - at, fps, config });
    prev = to;
  }
  return v;
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {children}
  </svg>
);

/* ─────────────── THE PICTURE (local box 400 × 300) ─────────────── */
/** fade = [sun, tree, house, hills, sky], each 0 (full colour) .. 1 (gone: a flat "nothing" silhouette) */
const Picture: React.FC<{ id: string; fade?: number[] }> = ({ id, fade = [0, 0, 0, 0, 0] }) => {
  const [fs, ft, fh, fhl, fsk] = fade;
  const sky = (n?: string) =>
    n ? (
      <rect width={400} height={300} fill={n} />
    ) : (
      <>
        <rect width={400} height={300} fill={NB.blue.light} />
        <rect y={120} width={400} height={180} fill={alpha(NB.mint.light, 0.6)} />
        <g fill={alpha(NB.cream.light, 0.85)}>
          <circle cx={90} cy={70} r={20} />
          <circle cx={118} cy={62} r={26} />
          <rect x={70} y={68} width={84} height={22} rx={11} />
        </g>
      </>
    );
  const sun = (n?: string) => (
    <>
      <circle cx={312} cy={74} r={44} fill={n ?? NB.yellow.base} />
      {!n && <circle cx={302} cy={64} r={30} fill={NB.yellow.light} />}
    </>
  );
  const hills = (n?: string) => (
    <>
      <path d="M0,200 Q120,120 250,180 Q330,214 400,160 L400,300 L0,300Z" fill={n ?? NB.leaf.base} />
      {!n && <path d="M0,246 Q170,176 400,236 L400,300 L0,300Z" fill={NB.grass.base} />}
      {!n && <path d="M0,246 Q170,176 330,214 Q170,196 0,258Z" fill={alpha(NB.grass.light, 0.8)} />}
    </>
  );
  const house = (n?: string) => (
    <>
      <rect x={70} y={172} width={80} height={58} fill={n ?? NB.orange.base} />
      <path d="M58,178 L110,128 L162,178Z" fill={n ?? NB.red.base} />
      {!n && (
        <>
          <rect x={126} y={172} width={24} height={58} fill={shadeOf(NB.orange, 0.2)} />
          <path d="M110,128 L162,178 L136,178Z" fill={shadeOf(NB.red, 0.2)} />
          <rect x={96} y={200} width={20} height={30} rx={6} fill={NB.plum.base} />
          <rect x={78} y={184} width={16} height={14} rx={3} fill={NB.cream.light} />
        </>
      )}
    </>
  );
  const tree = (n?: string) => (
    <>
      <rect x={262} y={186} width={14} height={44} rx={5} fill={n ?? NB.plum.base} />
      <circle cx={269} cy={168} r={34} fill={n ?? NB.leaf.deep} />
      <circle cx={250} cy={180} r={22} fill={n ?? NB.leaf.base} />
      <circle cx={288} cy={178} r={24} fill={n ?? NB.leaf.base} />
      {!n && <circle cx={258} cy={156} r={10} fill={NB.leaf.light} />}
    </>
  );
  const parts: [(n?: string) => React.ReactNode, number][] = [[sky, fsk], [sun, fs], [hills, fhl], [house, fh], [tree, ft]];
  return (
    <g>
      <defs>
        <clipPath id={`pic-${id}`}>
          <rect width={400} height={300} rx={18} />
        </clipPath>
      </defs>
      <g clipPath={`url(#pic-${id})`}>
        {parts.map(([draw, f], i) => (
          <g key={i}>
            {draw()}
            {f > 0.001 && <g opacity={f}>{draw(NOTHING)}</g>}
          </g>
        ))}
      </g>
    </g>
  );
};
/** fade schedule [sun, tree, house, hills, sky] from a start frame */
const fadeAt = (f: number, s: number) => [0, 1, 2, 3, 4].map((i) => interpolate(f, [s + i * 22, s + i * 22 + 40], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) }));

/* ─────────────── A · her eyeball held still: careful what you wish for ─────────────── */
const EYE_A = { x: 960, y: 450, r: 250 };
const WarnSign: React.FC = () => (
  <g>
    <path d="M0,-92 Q12,-92 20,-78 L92,52 Q100,70 80,72 L-80,72 Q-100,70 -92,52 L-20,-78 Q-12,-92 0,-92Z" fill={NB.yellow.base} />
    <path d="M0,-92 Q12,-92 20,-78 L92,52 Q100,70 80,72 L0,72Z" fill={alpha(NB.yellow.deep, 0.55)} />
    <rect x={-11} y={-44} width={22} height={70} rx={11} fill={NB.plum.deep} />
    <circle cy={48} r={12} fill={NB.plum.deep} />
    <path d="M-40,20 L-14,-30" stroke={alpha(NB.cream.light, 0.8)} strokeWidth={8} strokeLinecap="round" />
  </g>
);
const VioletBack: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bg = popIn(frame, fps, start);
  return (
    <>
      <AbsoluteFill style={{ opacity: bg.opacity }}>
        <LightBlob x={960} y={500} r={1150 * Math.min(1, bg.scale)} color={NB.violet.base} opacity={0.95} />
      </AbsoluteFill>
      <Svg>
        {new Array(12).fill(0).map((_, i) => {
          const p = popIn(frame, fps, cascade(i, start + 6, 4));
          const m = microLife(frame, i * 23);
          return <circle key={i} cx={rndRange("s11m" + i, 60, 1860)} cy={rndRange("s11n" + i, 60, 1020) + m.y * 2} r={(5 + (i % 3) * 4) * p.scale} fill={[NB.pink.light, NB.cyan.light, NB.yellow.light][i % 3]} opacity={0.45 * p.opacity} />;
        })}
      </Svg>
    </>
  );
};
const ShotA: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [0, T.AB + 18], [1.07, 1.12], ease);
  const tremble = 0.012 * Math.sin(frame * 1.7) + 0.008 * Math.sin(frame * 2.9 + 1);
  const sign = spring({ frame: frame - (c.careful - 2), fps, config: SPRINGS.wobble });
  const m = microLife(frame, 9);
  return (
    <AbsoluteFill style={{ background: NB.plum.deep, overflow: "hidden" }}>
      <VioletBack start={-60} />
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${EYE_A.x}px ${EYE_A.y}px` }}>
        <EyeBall cx={EYE_A.x} cy={EYE_A.y} r={EYE_A.r} gaze={tremble} lids={1} />
      </AbsoluteFill>
      <Svg>
        {sign > 0.01 && (
          <g transform={`translate(${1520} ${420 + m.y}) rotate(${m.rot * 2 + (1 - sign) * -30}) scale(${sign})`}>
            <WarnSign />
          </g>
        )}
      </Svg>
      <Tag text="Careful what you wish" hue="mango" at={c.careful + 4} x={960} y={900} seed={601} size={72} />
    </AbsoluteFill>
  );
};

/* ─────────────── B · the 1950s lab ─────────────── */
const LAB_FLOOR = 900;
const VOL = { x: 600, size: 470 };
const VOL_EYE: P = [VOL.x + 34 * (VOL.size / 600), LAB_FLOOR - (546 - 112) * (VOL.size / 600)];
const OLD_SCI = { skin: NB.skinDeep, hair: "short" as const, hairTone: { light: NB.cream.light, base: mix(NB.lilac.light, NB.periwinkle.base, 0.5), deep: NB.periwinkle.deep }, top: "robe" as const, topTone: NB.cream, bottom: "jeans" as const, bottomTone: NB.plum, shoeTone: NB.violet, glasses: NB.plum.deep };
const VOLUNTEER = { skin: NB.skinPeach, hair: "short" as const, hairTone: { light: "#3A2A4A", base: "#24162E", deep: "#160C1E" }, top: "sweater" as const, topTone: NB.blue, bottom: "jeans" as const, bottomTone: NB.violet, shoeTone: NB.orange };
const Machine: React.FC = () => {
  const frame = useCurrentFrame();
  const x0 = 1100;
  const x1 = 1480;
  const y0 = 380;
  const reel = (cx: number, k: number) => (
    <g transform={`translate(${cx} ${y0 - 64})`}>
      <circle r={58} fill={NB.violet.base} />
      <circle r={58} fill="none" stroke={NB.violet.deep} strokeWidth={8} />
      <g transform={`rotate(${frame * 2.2 + k * 40})`}>
        {[0, 120, 240].map((a) => (
          <rect key={a} x={-6} y={-48} width={12} height={34} rx={6} fill={NB.lilac.light} transform={`rotate(${a})`} />
        ))}
      </g>
      <circle r={12} fill={NB.lilac.light} />
    </g>
  );
  return (
    <Svg>
      {/* tape between the reels */}
      <path d={`M${x0 + 120},${y0 - 122} L${x1 - 120},${y0 - 122}`} stroke={NB.plum.base} strokeWidth={5} />
      {reel(x0 + 120, 0)}
      {reel(x1 - 120, 1)}
      {/* cabinet */}
      <rect x={x0} y={y0} width={x1 - x0} height={LAB_FLOOR - y0} rx={22} fill={NB.orange.base} />
      <rect x={x1 - 46} y={y0} width={46} height={LAB_FLOOR - y0} rx={18} fill={shadeOf(NB.orange, 0.2)} />
      <rect x={x0} y={y0} width={x1 - x0} height={18} rx={9} fill={NB.orange.light} />
      {/* panel */}
      <rect x={x0 + 30} y={y0 + 46} width={x1 - x0 - 106} height={250} rx={18} fill={NB.cream.light} />
      {[0, 1, 2].map((k) => {
        const cx = x0 + 90 + k * 92;
        const a = -50 + 40 * Math.sin(frame / (26 + k * 7) + k) + 30 * k;
        return (
          <g key={k} transform={`translate(${cx} ${y0 + 110})`}>
            <circle r={36} fill={NB.lilac.light} />
            <circle r={36} fill="none" stroke={NB.lilac.deep} strokeWidth={6} />
            <path d="M0,0 L0,-26" stroke={NB.plum.deep} strokeWidth={6} strokeLinecap="round" transform={`rotate(${a})`} />
            <circle r={6} fill={NB.plum.deep} />
          </g>
        );
      })}
      {/* oscilloscope */}
      <rect x={x0 + 54} y={y0 + 176} width={170} height={96} rx={14} fill={NB.teal.deep} />
      <path
        d={new Array(33)
          .fill(0)
          .map((_, i) => `${i ? "L" : "M"}${x0 + 64 + i * 4.8},${y0 + 224 + Math.sin(i / 3 + frame / 6) * 24}`)
          .join(" ")}
        stroke={NB.cyan.light}
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
      />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={x0 + 256} cy={y0 + 190 + k * 34} r={11} fill={[NB.yellow.base, NB.magenta.base, NB.grass.base][k]} opacity={0.55 + 0.45 * Math.max(0, Math.sin(frame / 22 + k * 2.1))} />
      ))}
      {/* vents */}
      {[0, 1, 2, 3].map((k) => (
        <rect key={k} x={x0 + 60} y={y0 + 340 + k * 34} width={220} height={12} rx={6} fill={shadeOf(NB.orange, 0.12)} />
      ))}
    </Svg>
  );
};
const Lab: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NB.mint.light} 0%, ${mix(NB.mint.base, NB.cyan.base, 0.35)} 100%)` }} />
      <LightBlob x={330} y={170} r={420} color={NB.yellow.light} opacity={0.45} />
      <Svg>
        {/* wainscot + floor tiles */}
        <rect x={0} y={620} width={1920} height={LAB_FLOOR - 620} fill={NB.teal.base} />
        <rect x={0} y={620} width={1920} height={14} fill={mix(NB.teal.base, NB.mint.base, 0.4)} />
        <rect x={0} y={LAB_FLOOR} width={1920} height={180} fill={NB.cream.base} />
        {new Array(14).fill(0).map((_, i) => (
          <rect key={i} x={i * 150 - 40 + (i % 2) * 0} y={LAB_FLOOR + 50} width={150} height={130} fill={i % 2 ? NB.periwinkle.light : NB.cream.base} />
        ))}
        <rect x={0} y={LAB_FLOOR} width={1920} height={50} fill={NB.cream.deep} />
        {/* chalkboard with an eye sketch */}
        <rect x={110} y={290} width={360} height={220} rx={14} fill={NB.orange.deep} />
        <rect x={126} y={306} width={328} height={188} rx={8} fill={mix(NB.teal.base, NB.leaf.deep, 0.3)} />
        <g stroke={alpha(NB.cream.light, 0.8)} strokeWidth={5} fill="none" strokeLinecap="round">
          <circle cx={240} cy={400} r={56} />
          <circle cx={190} cy={400} r={14} />
          <path d="M184,384 Q160,400 184,416" />
          <path d="M300,380 L410,350 M300,400 L420,400 M300,420 L405,450" strokeDasharray="10 9" />
        </g>
        {/* hanging lamp */}
        <rect x={326} y={0} width={8} height={130} fill={NB.plum.base} />
        <path d="M270,170 Q330,100 390,170Z" fill={NB.yellow.base} />
        <path d="M330,112 Q372,128 390,170 L330,170Z" fill={NB.yellow.deep} opacity={0.5} />
        <ellipse cx={330} cy={172} rx={34} ry={10} fill={NB.yellow.light} opacity={0.8 + 0.2 * Math.sin(frame / 30)} />
      </Svg>
      <Machine />
      {children}
    </AbsoluteFill>
  );
};
/** the chin rest + small table in front of the volunteer */
const ChinRest: React.FC = () => {
  const tx = VOL_EYE[0] + 110;
  return (
    <Svg>
      <rect x={tx - 90} y={690} width={200} height={20} rx={9} fill={NB.violet.base} />
      <rect x={tx - 76} y={706} width={14} height={LAB_FLOOR - 706} rx={6} fill={NB.violet.deep} />
      <rect x={tx + 84} y={706} width={14} height={LAB_FLOOR - 706} rx={6} fill={shadeOf(NB.violet, 0.2)} />
      <rect x={tx - 6} y={VOL_EYE[1] + 70} width={12} height={690 - VOL_EYE[1] - 70} fill={NB.lilac.deep} />
      <path d={`M${tx - 60},${VOL_EYE[1] + 66} Q${tx - 30},${VOL_EYE[1] + 96} ${tx + 6},${VOL_EYE[1] + 74}`} stroke={NB.lilac.deep} strokeWidth={12} strokeLinecap="round" fill="none" />
    </Svg>
  );
};
const Chair: React.FC<{ x: number }> = ({ x }) => {
  const seat = LAB_FLOOR - 190 * (VOL.size / 600);
  return (
    <Svg>
      <rect x={x - 110} y={seat - 250} width={36} height={LAB_FLOOR - seat + 250} rx={14} fill={shadeOf(NB.violet, 0.2)} />
      <rect x={x - 100} y={seat} width={200} height={26} rx={12} fill={NB.violet.base} />
      <rect x={x + 70} y={seat + 20} width={14} height={LAB_FLOOR - seat - 20} rx={6} fill={NB.violet.deep} />
    </Svg>
  );
};
/** the cable from the machine to the tiny projector on his eye */
const Cable: React.FC = () => {
  const frame = useCurrentFrame();
  const sag = Math.sin(frame / 40) * 6;
  return (
    <Svg>
      <path d={`M1100,520 C980,${560 + sag} ${VOL_EYE[0] + 160},${VOL_EYE[1] - 140 + sag} ${VOL_EYE[0] + 22},${VOL_EYE[1] - 8}`} stroke={NB.violet.deep} strokeWidth={6} fill="none" strokeLinecap="round" />
      <rect x={VOL_EYE[0] + 8} y={VOL_EYE[1] - 16} width={24} height={16} rx={5} fill={NB.violet.base} />
      <circle cx={VOL_EYE[0] + 8} cy={VOL_EYE[1] - 8} r={4} fill={NB.yellow.light} />
    </Svg>
  );
};
const ShotB: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const d = useDart([[-100, -0.7], [c.scientists - 30, 0.6], [c.scientists + 20, -0.7]]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Push s={T.AB - PRE} e={T.BC + 20} to={1.1} ox={`${VOL_EYE[0] + 200}px`} oy={`${VOL_EYE[1]}px`}>
        <Lab>
          <Chair x={VOL.x} />
          <ChinRest />
          <Person {...VOLUNTEER} x={VOL.x} y={LAB_FLOOR} size={VOL.size} seated pose="idle" expression="neutral" pupil={[0.6, 0]} eyesOpen seed="volunteer" />
          <Cable />
          <Person {...OLD_SCI} x={1660} y={LAB_FLOOR} size={540} pose={frame > T.AB + 40 ? "point" : "idle"} expression="curious" pupil={[d.g, 0.1]} eyeSquash={d.squash} flip seed="oldsci" />
        </Lab>
      </Push>
      <Tag text="1950s & 60s" hue="mango" at={Math.max(c.fifties + 6, T.AB + 24)} out={c.scientists - 6} x={960} y={70} seed={602} size={88} />
      <Tag text="Scientists" hue="aqua" at={c.scientists + 6} x={960} y={70} seed={603} size={84} />
    </AbsoluteFill>
  );
};

/* ─────────────── C / E · cut-away of his eye (side view, looking left) ─────────────── */
const EYE_S = { x: 1120, y: 560, R: 300 };
const EyeSide: React.FC<{ id: string; rot?: number; lens?: number; proj?: number; beam?: number; pic?: number; lock?: number; spot?: number; ret?: number }> = ({ id, rot = 0, lens = 1, proj = 1, beam = 0, pic = 0, lock = 0, spot = 0, ret = 0 }) => {
  const frame = useCurrentFrame();
  const { x: cx, y: cy, R } = EYE_S;
  const lampX = -1.38 * R;
  const PCX = 0.5 * R; // the picture's centre (on the back wall, at the fovea)
  const PW = 0.5 * R;
  const PH = 0.375 * R;
  const beamX = lampX + (PCX - PW / 2 - lampX) * beam;
  const arc = (r: number, a0: number, a1: number) => {
    const p = (a: number) => `${r * Math.cos((a * Math.PI) / 180)},${r * Math.sin((a * Math.PI) / 180)}`;
    return `M${p(a0)} A${r},${r} 0 1 1 ${p(a1)}`;
  };
  return (
    <Svg>
      <defs>
        <clipPath id={`beam-${id}`}>
          <rect x={lampX - 10} y={-R} width={Math.max(0, beamX - lampX + 10)} height={2 * R} />
        </clipPath>
      </defs>
      <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
        {/* optic nerve: a tapered pink cord leaving the back of the eye, running off-frame */}
        <path d={`M${0.98 * R},${0.06 * R} Q${1.5 * R},${0.2 * R} ${2.8 * R},${0.3 * R} L${2.8 * R},${0.6 * R} Q${1.5 * R},${0.6 * R} ${0.82 * R},${0.58 * R}Z`} fill={NB.pink.base} />
        <path d={`M${0.9 * R},${0.45 * R} Q${1.5 * R},${0.56 * R} ${2.8 * R},${0.52 * R} L${2.8 * R},${0.6 * R} Q${1.5 * R},${0.6 * R} ${0.82 * R},${0.58 * R}Z`} fill={shadeOf(NB.pink, 0.2)} />
        <path d={`M${1.05 * R},${0.18 * R} Q${1.6 * R},${0.3 * R} ${2.8 * R},${0.38 * R}`} stroke={alpha(NB.pink.light, 0.85)} strokeWidth={0.035 * R} strokeLinecap="round" fill="none" />
        {/* sclera: base + hue-shifted shadow + lit plane */}
        <circle r={R} fill={shadeOf(NB.cream, 0.2)} />
        <circle cx={-0.04 * R} cy={-0.05 * R} r={0.96 * R} fill={NB.cream.base} />
        {/* inside (cut open) */}
        <circle r={0.88 * R} fill={NB.pink.deep} />
        <circle r={0.84 * R} fill={mix(NB.pink.light, NB.cream.light, 0.55)} />
        {/* retina lining the back */}
        <path d={arc(0.8 * R, -128, 128)} stroke={mix(NB.magenta.base, NB.yellow.base, ret * 0.5)} strokeWidth={0.08 * R} strokeLinecap="round" fill="none" />
        <path d={arc(0.75 * R, -120, 120)} stroke={alpha(NB.pink.base, 0.8)} strokeWidth={0.02 * R} strokeLinecap="round" fill="none" />
        <path d={`M${-0.3 * R},${-0.62 * R} Q${0.1 * R},${-0.76 * R} ${0.45 * R},${-0.58 * R}`} stroke={alpha(NB.cream.light, 0.85)} strokeWidth={0.04 * R} strokeLinecap="round" fill="none" />
        {/* cornea, iris, lens */}
        <ellipse cx={-0.9 * R} cy={0} rx={0.24 * R} ry={0.5 * R} fill={alpha(NB.cyan.light, 0.9)} />
        <path d={`M${-1.1 * R},${-0.3 * R} Q${-1.14 * R},0 ${-1.1 * R},${0.3 * R}`} stroke={alpha(NB.cream.light, 0.9)} strokeWidth={0.03 * R} strokeLinecap="round" fill="none" />
        <rect x={-0.82 * R} y={-0.5 * R} width={0.07 * R} height={0.36 * R} rx={0.03 * R} fill={NB.cyan.deep} />
        <rect x={-0.82 * R} y={0.14 * R} width={0.07 * R} height={0.36 * R} rx={0.03 * R} fill={NB.cyan.deep} />
        <ellipse cx={-0.64 * R} cy={0} rx={0.11 * R} ry={0.28 * R} fill={NB.cream.light} />
        <path d={`M${-0.64 * R},${-0.28 * R} A${0.11 * R},${0.28 * R} 0 0 1 ${-0.64 * R},${0.28 * R}Z`} fill={alpha(NB.cyan.light, 0.7)} />
        {/* the beam */}
        {beam > 0 && (
          <path
            clipPath={`url(#beam-${id})`}
            d={`M${lampX},${-0.05 * R} L${-0.8 * R},${-0.12 * R} L${PCX - PW / 2},${-PH / 2} L${PCX - PW / 2},${PH / 2} L${-0.8 * R},${0.12 * R} L${lampX},${0.05 * R}Z`}
            fill={alpha(NB.yellow.light, 0.6)}
          />
        )}
        {/* the fovea spot (dashed) + the picture locked on it */}
        {spot > 0 && <rect x={PCX - PW / 2 - 12} y={-PH / 2 - 12} width={PW + 24} height={PH + 24} rx={20} fill="none" stroke={NB.violet.base} strokeWidth={5} strokeDasharray="14 10" opacity={spot} />}
        {pic > 0.01 && (
          <g transform={`translate(${PCX} 0) scale(${pic}) translate(${-PW / 2} ${-PH / 2})`}>
            <rect x={-10} y={-10} width={PW + 20} height={PH + 20} rx={22} fill={alpha(NB.yellow.light, 0.7)} />
            <g transform={`scale(${PW / 400})`}>
              <Picture id={id} />
            </g>
          </g>
        )}
        {/* padlock: locked in place */}
        {lock > 0.01 && (
          <g transform={`translate(${PCX - PW / 2 - 6} ${-PH / 2 - 8}) scale(${Math.min(1, lock * 1.4)})`}>
            <path d={`M-16,-4 L-16,${-22 - (1 - Math.min(1, Math.max(0, lock * 2 - 1))) * 14} Q-16,-44 0,-44 Q16,-44 16,-22 L16,-4`} stroke={NB.yellow.deep} strokeWidth={8} fill="none" strokeLinecap="round" />
            <rect x={-26} y={-8} width={52} height={42} rx={10} fill={NB.yellow.base} />
            <rect x={10} y={-8} width={16} height={42} rx={8} fill={alpha(NB.yellow.deep, 0.6)} />
            <circle cx={0} cy={10} r={6} fill={NB.plum.deep} />
          </g>
        )}
        {/* contact lens + tiny projector on it */}
        <g transform={`translate(${-(1 - lens) * 0.7 * R} 0)`} opacity={lens}>
          <path d={`M${-1.04 * R},${-0.52 * R} Q${-1.3 * R},0 ${-1.04 * R},${0.52 * R}`} stroke={alpha(NB.cyan.base, 0.9)} strokeWidth={0.045 * R} strokeLinecap="round" fill="none" />
          {proj > 0.01 && (
            <g transform={`translate(${-1.5 * R} 0) scale(${proj}) translate(${1.5 * R} 0)`}>
              <path d={`M${-1.55 * R},${-0.06 * R} C${-1.9 * R},${-0.2 * R} ${-1.75 * R},${-0.9 * R} ${-2.4 * R},${-1.5 * R + Math.sin(frame / 40) * 6}`} stroke={NB.violet.deep} strokeWidth={0.03 * R} fill="none" strokeLinecap="round" />
              <path d={`M${-1.4 * R},${-0.1 * R} L${-1.18 * R},${-0.22 * R} M${-1.4 * R},${0.1 * R} L${-1.18 * R},${0.22 * R}`} stroke={NB.lilac.deep} strokeWidth={0.025 * R} strokeLinecap="round" />
              <rect x={-1.66 * R} y={-0.12 * R} width={0.28 * R} height={0.24 * R} rx={0.05 * R} fill={NB.violet.base} />
              <rect x={-1.66 * R} y={0.04 * R} width={0.28 * R} height={0.08 * R} rx={0.04 * R} fill={NB.violet.deep} />
              <rect x={-1.62 * R} y={-0.1 * R} width={0.16 * R} height={0.04 * R} rx={0.02 * R} fill={NB.violet.light} />
              <circle cx={lampX} cy={0} r={0.055 * R} fill={NB.yellow.light} />
            </g>
          )}
        </g>
      </g>
    </Svg>
  );
};
/** screen position of a set point under a centred push zoom z */
const zoomed = (x: number, y: number, z: number, ox = 960, oy = 540): P => [ox + (x - ox) * z, oy + (y - oy) * z];
const PinkBack: React.FC = () => <AbsoluteFill style={{ background: `radial-gradient(ellipse at 55% 50%, ${NB.pink.light} 0%, ${mix(NB.pink.light, NB.pink.base, 0.6)} 75%, ${NB.pink.base} 100%)` }} />;
const ShotC: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [T.BC - PRE, T.CD], [1, 1.07], ease);
  const beam = interpolate(frame, [c.lock - 6, c.lock + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const pic = popIn(frame, fps, c.lock + 8);
  const lock = interpolate(frame, [c.place + 4, c.place + 24], [0, 1], clamp);
  const ret = Math.exp(-Math.abs(frame - (c.retina + 6)) / 14);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <PinkBack />
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "960px 540px" }}>
        <EyeSide id="c" beam={beam} pic={pic.scale * pic.opacity} lock={lock} ret={ret} spot={0} />
      </AbsoluteFill>
      <Tag text="Image locked" hue="mango" at={c.lock + 8} out={c.retina - 6} x={960} y={70} seed={604} size={80} />
      <Tag text="On the retina" hue="rose" at={c.retina + 6} x={960} y={70} seed={605} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── D · front close-up: tiny projector on a contact lens ─────────────── */
const EYE_D = { x: 860, y: 560, r: 300 };
const ShotD: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [T.CD, T.DE], [1, 1.07], ease);
  const tremble = 0.01 * Math.sin(frame * 1.7) + 0.006 * Math.sin(frame * 2.9 + 1);
  const ix = EYE_D.x + tremble * EYE_D.r * 0.42;
  const k = spring({ frame: frame - (T.CD + 2), fps, config: SPRINGS.slide });
  const lx = ix + (1 - k) * 700;
  const ly = EYE_D.y - (1 - k) * 500;
  const lr = EYE_D.r * 0.42 * 1.5;
  const proj = popIn(frame, fps, c.projector - 4);
  const lensPulse = Math.exp(-Math.abs(frame - (c.lens + 6)) / 12);
  const PB: P = [lx + 170, ly - 150];
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `radial-gradient(ellipse at 45% 50%, ${NB.mint.light} 0%, ${mix(NB.mint.base, NB.cyan.base, 0.35)} 100%)` }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${EYE_D.x}px ${EYE_D.y}px` }}>
        <EyeBall cx={EYE_D.x} cy={EYE_D.y} r={EYE_D.r} gaze={tremble} lids={1} />
        <Svg>
          {/* contact lens */}
          <circle cx={lx} cy={ly} r={lr + 14 * lensPulse} fill={alpha(NB.cyan.light, 0.22)} />
          <circle cx={lx} cy={ly} r={lr + 14 * lensPulse} fill="none" stroke={alpha(NB.cyan.base, 0.85)} strokeWidth={8 + 6 * lensPulse} />
          <path d={`M${lx - lr * 0.7},${ly - lr * 0.45} Q${lx - lr * 0.4},${ly - lr * 0.85} ${lx + lr * 0.05},${ly - lr * 0.86}`} stroke={alpha(NB.cream.light, 0.9)} strokeWidth={10} strokeLinecap="round" fill="none" />
          {/* tiny projector, mounted on the lens, shining into the pupil */}
          {proj.opacity > 0 && (
            <g opacity={proj.opacity}>
              <path d={`M${PB[0] - 46},${PB[1] + 30} L${lx},${ly} L${PB[0] - 14},${PB[1] + 52}Z`} fill={alpha(NB.yellow.light, 0.55 * proj.opacity)} />
              <g transform={`translate(${PB[0]} ${PB[1]}) scale(${proj.scale}) rotate(-40)`}>
                <path d={`M30,-30 C120,-140 200,-200 ${420 + Math.sin(frame / 40) * 8},-260`} stroke={NB.violet.deep} strokeWidth={9} fill="none" strokeLinecap="round" transform="rotate(40)" />
                <path d="M-40,40 L-80,90 M40,40 L60,100" stroke={NB.lilac.deep} strokeWidth={9} strokeLinecap="round" />
                <rect x={-60} y={-40} width={120} height={80} rx={18} fill={NB.violet.base} />
                <rect x={-60} y={10} width={120} height={30} rx={14} fill={NB.violet.deep} />
                <rect x={-46} y={-30} width={60} height={14} rx={7} fill={NB.violet.light} />
                <circle cx={-60} cy={0} r={22} fill={NB.yellow.light} />
                <circle cx={-60} cy={0} r={12} fill={NB.cream.light} />
              </g>
            </g>
          )}
        </Svg>
      </AbsoluteFill>
      <Tag text="Tiny projector" hue="sky" at={c.projector + 8} out={c.lens - 6} x={1560} y={300} seed={606} size={76} />
      <Tag text="On a contact lens" hue="aqua" at={c.lens + 6} x={1560} y={300} seed={607} size={72} />
    </AbsoluteFill>
  );
};

/* ─────────────── E · the eye moves, the image moves with it ─────────────── */
const rotE = (f: number, fps: number, c: Cues) => springKeys([[c.wherever - 4, -24], [c.wherever + 44, 20], [c.movedWith - 22, -14], [c.movedWith + 34, 0]], 0, f, fps, SPRINGS.snap);
const ShotE: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [T.DE, T.EF], [1.02, 1.08], ease);
  const rot = rotE(frame, fps, c);
  const v = velocity((f) => rotE(f, fps, c), frame);
  const arcO = Math.min(1, Math.abs(v) / 3);
  const { x: cx, y: cy, R } = EYE_S;
  // a curved motion arrow in front of the eye while it turns
  const a0 = 180 - rot - (v > 0 ? 18 : -18);
  const a1 = 180 - rot + (v > 0 ? 18 : -18);
  const pt = (a: number, r: number): P => [cx + r * Math.cos((a * Math.PI) / 180), cy - r * Math.sin((a * Math.PI) / 180)];
  const [p0x, p0y] = pt(a0, R * 1.85);
  const [p1x, p1y] = pt(a1, R * 1.85);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <PinkBack />
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "960px 540px" }}>
        <EyeSide id="e" rot={rot} beam={1} pic={1} lock={1} spot={1} />
        {arcO > 0.05 && (
          <Svg>
            <path d={`M${p0x},${p0y} A${R * 1.85},${R * 1.85} 0 0 ${v > 0 ? 0 : 1} ${p1x},${p1y}`} stroke={NB.magenta.base} strokeWidth={12} strokeLinecap="round" fill="none" opacity={arcO} />
          </Svg>
        )}
      </AbsoluteFill>
      <Tag text="Eye moves…" hue="sky" at={c.wherever + 8} out={c.movedWith - 6} x={960} y={70} seed={608} size={80} />
      <Tag text="Image moves too" hue="mango" at={c.movedWith + 6} x={960} y={70} seed={609} size={80} />
    </AbsoluteFill>
  );
};
const picScreenE = (): P => {
  const z = 1.08;
  return zoomed(EYE_S.x + 0.5 * EYE_S.R, EYE_S.y, z);
};

/* ─────────────── F · what he sees: the picture fades away ─────────────── */
const VIEW = { x: 800, y: 560, r: 400 };
const FADE_S = 1000;
const Stopwatch: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = popIn(frame, fps, start - 8);
  const t = Math.max(0, frame - start);
  const a = Math.min(t, 180) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${p.scale})`} opacity={p.opacity}>
      <rect x={-18} y={-128} width={36} height={30} rx={10} fill={NB.orange.deep} />
      <circle r={104} fill={NB.orange.base} />
      <circle cx={8} cy={8} r={92} fill={shadeOf(NB.orange, 0.2)} />
      <circle r={88} fill={NB.cream.light} />
      {[1, 2, 3].map((k) => {
        const d = popIn(frame, fps, start + k * 60);
        return d.opacity > 0 ? <circle key={k} cx={0} cy={-66} r={14 * d.scale} fill={NB.magenta.base} transform={`rotate(${k * 120 - 120 + 120})`} opacity={d.opacity} /> : null;
      })}
      <path d="M0,0 L0,-70" stroke={NB.plum.deep} strokeWidth={10} strokeLinecap="round" transform={`rotate(${a})`} />
      <circle r={12} fill={NB.plum.deep} />
    </g>
  );
};
const ShotF: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [T.EF - PRE, T.FG], [1, 1.06], ease);
  const fade = fadeAt(frame, FADE_S);
  const s = (2 * VIEW.r) / 300;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `radial-gradient(ellipse at 45% 50%, ${NB.lilac.light} 0%, ${NB.lilac.base} 100%)` }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${VIEW.x}px ${VIEW.y}px` }}>
        <Svg>
          <defs>
            <clipPath id="view-f">
              <circle cx={VIEW.x} cy={VIEW.y} r={VIEW.r} />
            </clipPath>
          </defs>
          <circle cx={VIEW.x + 14} cy={VIEW.y + 20} r={VIEW.r + 26} fill={alpha(NB.plum.deep, 0.18)} />
          <circle cx={VIEW.x} cy={VIEW.y} r={VIEW.r + 26} fill={NB.cream.light} />
          <g clipPath="url(#view-f)">
            <g transform={`translate(${VIEW.x - 200 * s} ${VIEW.y - 150 * s}) scale(${s})`}>
              <Picture id="f" fade={fade} />
            </g>
          </g>
          <Stopwatch x={1560} y={320} start={c.within - 4} />
        </Svg>
      </AbsoluteFill>
      <Tag text="Within seconds" hue="sky" at={c.within + 6} out={c.fade - 6} x={1560} y={520} seed={610} size={72} />
      <Tag text="Fades away" hue="orchid" at={c.fade + 6} x={1560} y={520} seed={611} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── G / H · retina cells: built for change ─────────────── */
const CELLS: P[] = [];
for (let r = 0; r < 18; r++) {
  for (let k = 0; k < 17; k++) {
    const x = 30 + k * 72 + (r % 2) * 36;
    const y = 0 + r * 64;
    if (x < 1150) CELLS.push([x, y]);
  }
}
const BALL_R = 110;
const ballG = (f: number): P => [-160 + (f - (T.FG - 20)) * 7.2, 560 + 40 * Math.sin(f / 40)];
const SQ = { x: 560, y: 560, h: 135 };
const NERVE_IN: P = [1180, 540];
const NERVE_C: P = [1400, 650];
const NERVE_OUT: P = [1560, 530];
const BRAIN_H: P = [1690, 500];
const nerveAt = (t: number): P => {
  const u = 1 - t;
  return [u * u * NERVE_IN[0] + 2 * u * t * NERVE_C[0] + t * t * NERVE_OUT[0], u * u * NERVE_IN[1] + 2 * u * t * NERVE_C[1] + t * t * NERVE_OUT[1]];
};
type Spawn = { s: number; src: P };
const spawns = (c: Cues): Spawn[] => {
  const out: Spawn[] = [];
  for (let k = 0; k < 150; k++) {
    const s = T.FG - 40 + 3 * k;
    const [bx, by] = ballG(s);
    if (bx < -40 || bx > 1150) continue;
    const a = rndRange("ga" + k, 0, Math.PI * 2);
    const src: P = [bx + BALL_R * Math.cos(a), by + BALL_R * Math.sin(a)];
    if (src[0] < 0 || src[0] > 1160) continue;
    out.push({ s, src });
  }
  const L = c.never - 4;
  for (let k = 0; k < 40; k++) {
    if (rnd("hs" + k) > Math.exp(-k / 7)) continue;
    const t = rnd("hp" + k) * 4;
    const side = Math.floor(t);
    const q = (t - side) * 2 - 1;
    const h = SQ.h;
    const src: P = side === 0 ? [SQ.x + q * h, SQ.y - h] : side === 1 ? [SQ.x + h, SQ.y + q * h] : side === 2 ? [SQ.x + q * h, SQ.y + h] : [SQ.x - h, SQ.y + q * h];
    out.push({ s: L + 2 + 2 * k, src });
  }
  return out;
};
const D1 = 26;
const D2 = 40;
const dotAt = (sp: Spawn, f: number): P | null => {
  const age = f - sp.s;
  if (age < 0 || age > D1 + D2) return null;
  if (age < D1) {
    const t = Math.pow(age / D1, 1.6);
    return [sp.src[0] + (NERVE_IN[0] - sp.src[0]) * t, sp.src[1] + (NERVE_IN[1] - sp.src[1]) * t];
  }
  return nerveAt((age - D1) / D2);
};
const covB = (p: P, f: number) => {
  const [bx, by] = ballG(f);
  return bx < 1250 && Math.hypot(p[0] - bx, p[1] - by) < BALL_R ? 1 : 0;
};
const RetinaSet: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = c.never - 4;
  const covS = (p: P, f: number) => (f >= L && Math.abs(p[0] - SQ.x) < SQ.h && Math.abs(p[1] - SQ.y) < SQ.h ? 1 : 0);
  const sq = popIn(frame, fps, L - 4);
  const [bx, by] = ballG(frame);
  const ballO = interpolate(bx, [1080, 1200], [1, 0], clamp);
  const dots = spawns(c)
    .map((sp) => dotAt(sp, frame))
    .filter((p): p is P => p !== null);
  const inNerve = spawns(c).filter((sp) => frame - sp.s >= D1 && frame - sp.s <= D1 + D2).length;
  const glow = 0.12 + Math.min(0.7, inNerve * 0.08);
  return (
    <>
      <AbsoluteFill style={{ background: `linear-gradient(90deg, ${NB.pink.light} 0%, ${mix(NB.pink.light, NB.lilac.light, 0.5)} 100%)` }} />
      <Brain cx={BRAIN_H[0]} cy={BRAIN_H[1]} s={0.5} glow={glow} />
      <Svg>
        {/* nerve */}
        <path d={`M${NERVE_IN[0]},${NERVE_IN[1]} Q${NERVE_C[0]},${NERVE_C[1]} ${NERVE_OUT[0]},${NERVE_OUT[1]}`} stroke={NB.pink.deep} strokeWidth={54} strokeLinecap="round" fill="none" />
        <path d={`M${NERVE_IN[0]},${NERVE_IN[1]} Q${NERVE_C[0]},${NERVE_C[1]} ${NERVE_OUT[0]},${NERVE_OUT[1]}`} stroke={NB.pink.base} strokeWidth={38} strokeLinecap="round" fill="none" />
        <path d={`M${NERVE_IN[0]},${NERVE_IN[1] - 10} Q${NERVE_C[0]},${NERVE_C[1] - 12} ${NERVE_OUT[0]},${NERVE_OUT[1] - 10}`} stroke={alpha(NB.pink.light, 0.8)} strokeWidth={8} strokeLinecap="round" fill="none" />
        {/* retina panel */}
        <rect x={-300} y={-300} width={1500} height={1680} rx={60} fill={shadeOf(NB.magenta, 0.15)} />
        <rect x={-300} y={-300} width={1484} height={1680} rx={56} fill={NB.magenta.base} />
        {CELLS.map((p, i) => {
          let light = 0;
          for (let k = 0; k < 24; k++) {
            const d = Math.abs(covB(p, frame - k) - covB(p, frame - k - 1)) + Math.abs(covS(p, frame - k) - covS(p, frame - k - 1));
            if (d) light += d * Math.exp(-k / 7);
          }
          light = Math.min(1, light);
          const grey = covS(p, frame) ? interpolate(frame - L, [14, 70], [0, 1], clamp) : 0;
          const base = mix(NB.pink.light, mix(NB.periwinkle.base, NB.lilac.deep, 0.4), 0.85 * grey);
          return (
            <g key={i}>
              {light > 0.05 && <circle cx={p[0]} cy={p[1]} r={44} fill={alpha(NB.yellow.base, 0.45 * light)} />}
              <circle cx={p[0]} cy={p[1]} r={30} fill={mix(base, NB.yellow.light, light)} />
              <circle cx={p[0] + 6} cy={p[1] + 8} r={22} fill={alpha(NB.magenta.base, 0.18 * (1 - light))} />
              <circle cx={p[0] - 9} cy={p[1] - 9} r={8} fill={alpha(NB.cream.light, 0.6)} />
            </g>
          );
        })}
        {/* the moving ball */}
        {ballO > 0 && bx > -260 && (
          <g opacity={ballO}>
            <circle cx={bx} cy={by} r={BALL_R} fill={alpha(NB.cyan.base, 0.72)} />
            <circle cx={bx - 30} cy={by - 30} r={40} fill={alpha(NB.cyan.light, 0.6)} />
          </g>
        )}
        {/* the still square */}
        {sq.opacity > 0 && (
          <g transform={`translate(${SQ.x} ${SQ.y}) scale(${sq.scale})`} opacity={sq.opacity}>
            <rect x={-SQ.h} y={-SQ.h} width={SQ.h * 2} height={SQ.h * 2} rx={26} fill={alpha(NB.yellow.base, 0.32)} />
          </g>
        )}
        {/* signal dots */}
        {dots.map((p, i) => (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={13} fill={NB.yellow.base} />
            <circle cx={p[0]} cy={p[1]} r={8} fill={NB.yellow.light} />
          </g>
        ))}
      </Svg>
    </>
  );
};
const ShotGH: React.FC<{ c: Cues; pull: boolean }> = ({ c, pull }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = pull ? spring({ frame: frame - (T.GH + 4), fps, config: { damping: 22, stiffness: 60, mass: 1 } }) : 0;
  const push = interpolate(frame, [T.FG - PRE, T.HI], [1, 1.08], ease);
  const z = (1.3 + (1 - 1.3) * k) * (pull ? 1 + (push - 1) * 0.5 : push);
  const cx = 600 + (980 - 600) * k;
  const cy = 540;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: NB.pink.light }}>
      <AbsoluteFill style={{ transform: `translate(${960 - cx * z}px, ${540 - cy * z}px) scale(${z})`, transformOrigin: "0 0" }}>
        <RetinaSet c={c} />
      </AbsoluteFill>
      {!pull && <Tag text="Built for change" hue="mango" at={c.change + 6} x={960} y={70} seed={612} size={84} />}
      {pull && (
        <>
          <Tag text="Never changes" hue="mango" at={c.never + 6} out={c.stops - 6} x={960} y={70} seed={613} size={80} />
          <Tag text="Stops reporting" hue="sky" at={c.stops + 6} x={960} y={70} seed={614} size={80} />
        </>
      )}
    </AbsoluteFill>
  );
};

/* ─────────────── I / L · her street from her own eyes: fades, then refreshed ─────────────── */
const PATCHES: P[] = [[1600, 120], [1120, 540], [640, 540], [160, 540], [1120, 120], [1600, 540], [640, 120], [160, 120], [640, 960], [1600, 960], [1120, 960], [160, 960]];
const Veil: React.FC<{ patches: { x: number; y: number; r: number }[]; o?: number }> = ({ patches, o = 1 }) => {
  const live = patches.filter((p) => p.r > 1);
  if (!live.length || o <= 0.001) return null;
  const mask = live.map((p) => `radial-gradient(circle at ${p.x}px ${p.y}px, #000 0px, #000 ${p.r * 0.72}px, transparent ${p.r}px)`).join(", ");
  return <AbsoluteFill style={{ background: NOTHING, opacity: o, WebkitMaskImage: mask, maskImage: mask }} />;
};
const ShotI: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [T.HI - PRE, T.IJ], [1, 1.06], ease);
  const patches = PATCHES.map(([x, y], i) => {
    const s = T.HI + 20 + i * 9;
    return { x, y, r: interpolate(frame, [s, s + 64], [0, 480], { ...clamp, easing: Easing.inOut(Easing.sin) }) };
  });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "960px 560px" }}>
        <StreetSet />
      </AbsoluteFill>
      <Veil patches={patches} />
      <Tag text="Without movement" hue="sky" at={Math.max(c.without + 6, T.HI + 24)} out={c.nothing - 6} x={960} y={90} seed={615} size={80} />
      <Tag text="Fades to nothing" hue="orchid" at={c.nothing + 6} x={960} y={90} seed={616} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── J · her face: staring still ─────────────── */
const ShotJ: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${mix(NB.yellow.light, NB.mint.light, 0.45)} 0%, ${NB.mint.light} 55%, ${NB.mint.base} 100%)`, overflow: "hidden" }}>
      <LightBlob x={1600} y={120} r={420} color={NB.yellow.base} opacity={0.4} />
      <Push s={T.IJ} e={T.JK + 20} to={1.05} ox="47%" oy="48%">
        <Person {...GIRL} x={900} y={2700} size={2400} pose="idle" expression="curious" pupil={[0, 0]} eyesOpen={frame > T.IJ + 50} shadow={false} seed="girlCU" />
      </Push>
      <Tag text="Staring still?" hue="sky" at={c.staring + 6} x={1500} y={160} seed={617} size={80} />
    </AbsoluteFill>
  );
};
const DiveIntoEye: React.FC<{ a: React.ReactNode; b: React.ReactNode }> = ({ a, b }) => {
  const frame = useCurrentFrame();
  const e = eyeAt(frame);
  const z = interpolate(frame, [T.IJ, T.JK + 20], [1, 1.05], ease);
  const x = 0.47 * 1920 + (e.x - 0.47 * 1920) * z;
  const y = 0.48 * 1080 + (e.y - 0.48 * 1080) * z;
  return <DiveZoom at={T.JK} x={x} y={y} maxScale={160} a={a} b={b} />;
};

/* ─────────────── K · her eye is always trembling ─────────────── */
const EYE_K = { x: 720, y: 470, r: 230 };
const MAG = { x: 1440, y: 440, r: 220 };
/** the tremble (exaggerated so it shows): sum of quick sines + a slow seeded drift */
const trem = (f: number) => 0.05 * Math.sin(f * 1.3) + 0.035 * Math.sin(f * 2.7 + 1.2) + 0.02 * Math.sin(f * 4.1 + 0.4) + 0.03 * Math.sin(f / 23 + rnd("tr") * 6);
const TRACE0 = T.JK + 70;
const ShotK: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = T.JK + 20;
  const eyeO = interpolate(frame, [start - 2, start + 6], [0, 1], clamp);
  const settle = interpolate(frame, [start, start + 16], [1.06, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const z = interpolate(frame, [T.JK, T.KL + 18], [1, 1.06], ease);
  const g = trem(frame);
  const jy = 3 * Math.sin(frame * 2.2) + 2 * Math.sin(frame * 3.7 + 2);
  const mag = popIn(frame, fps, c.trembling - 12);
  const N = 200;
  const n = Math.max(0, Math.min(N, frame - TRACE0));
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const x = MAG.x - 170 + (340 * i) / N;
    const y = MAG.y + trem(TRACE0 + i * 0.12) * 900;
    pts.push(`${i ? "L" : "M"}${x},${y}`);
  }
  const pen: P = [MAG.x - 170 + (340 * n) / N, MAG.y + trem(TRACE0 + n * 0.12) * 900];
  return (
    <AbsoluteFill style={{ background: NB.plum.deep, overflow: "hidden" }}>
      <VioletBack start={start + 2} />
      <AbsoluteFill style={{ transform: `translateY(${jy}px) scale(${z * settle})`, transformOrigin: `${EYE_K.x}px ${EYE_K.y}px`, opacity: eyeO }}>
        <EyeBall cx={EYE_K.x} cy={EYE_K.y} r={EYE_K.r} gaze={g} lids={1} />
      </AbsoluteFill>
      {mag.opacity > 0 && (
        <AbsoluteFill style={{ transform: `scale(${mag.scale})`, transformOrigin: `${MAG.x}px ${MAG.y}px`, opacity: mag.opacity }}>
          <Svg>
            <defs>
              <clipPath id="mag-k">
                <circle cx={MAG.x} cy={MAG.y} r={MAG.r} />
              </clipPath>
            </defs>
            <path d={`M${MAG.x + MAG.r * 0.72},${MAG.y + MAG.r * 0.72} L${MAG.x + MAG.r * 1.2},${MAG.y + MAG.r * 1.2}`} stroke={NB.orange.deep} strokeWidth={50} strokeLinecap="round" />
            <path d={`M${MAG.x + MAG.r * 0.76},${MAG.y + MAG.r * 0.7} L${MAG.x + MAG.r * 1.18},${MAG.y + MAG.r * 1.12}`} stroke={NB.orange.base} strokeWidth={26} strokeLinecap="round" />
            <circle cx={MAG.x} cy={MAG.y} r={MAG.r + 22} fill={NB.orange.base} />
            <circle cx={MAG.x} cy={MAG.y} r={MAG.r} fill={NB.cream.light} />
            <g clipPath="url(#mag-k)">
              {new Array(9).fill(0).map((_, i) => (
                <path key={`v${i}`} d={`M${MAG.x - 200 + i * 50},${MAG.y - 240} L${MAG.x - 200 + i * 50},${MAG.y + 240}`} stroke={alpha(NB.lilac.base, 0.6)} strokeWidth={3} />
              ))}
              {new Array(9).fill(0).map((_, i) => (
                <path key={`h${i}`} d={`M${MAG.x - 240},${MAG.y - 200 + i * 50} L${MAG.x + 240},${MAG.y - 200 + i * 50}`} stroke={alpha(NB.lilac.base, 0.6)} strokeWidth={3} />
              ))}
              {n > 0 && <path d={pts.join(" ")} stroke={NB.magenta.base} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
              {n > 0 && <circle cx={pen[0]} cy={pen[1]} r={13} fill={NB.magenta.deep} />}
              <path d={`M${MAG.x - 150},${MAG.y - 150} Q${MAG.x - 60},${MAG.y - 210} ${MAG.x + 30},${MAG.y - 196}`} stroke={alpha(NB.cyan.light, 0.6)} strokeWidth={16} strokeLinecap="round" fill="none" />
            </g>
          </Svg>
        </AbsoluteFill>
      )}
      <Tag text="×100" hue="mango" at={c.trembling - 4} x={MAG.x - 150} y={MAG.y - MAG.r - 70} seed={618} size={52} />
      <Tag text="Always trembling" hue="sky" at={c.trembling + 6} x={EYE_K.x} y={900} seed={619} size={80} />
      <Tag text="Tiny" hue="aqua" at={c.tiny + 4} x={1260} y={790} seed={620} size={64} />
      <Tag text="Invisible" hue="orchid" at={c.invisible + 4} x={1560} y={800} seed={621} size={64} />
    </AbsoluteFill>
  );
};

/* ─────────────── L · the trembles refresh her world ─────────────── */
const PULSES = new Array(9).fill(0).map((_, k) => T.KL + 22 + k * 15);
const ShotL: React.FC<{ c: Cues }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [T.KL - PRE, END], [1.02, 1.08], ease);
  let o = 0.82;
  let dx = 0;
  let dy = 0;
  const rings: React.ReactNode[] = [];
  PULSES.forEach((p, k) => {
    o *= 1 - 0.34 * spring({ frame: frame - p, fps, config: SPRINGS.snap });
    const t = frame - p;
    if (t >= 0) {
      const e = Math.exp(-t / 5);
      dx += 5 * e * Math.sin(t * 1.6 + k);
      dy += 3 * e * Math.cos(t * 1.9 + k);
    }
    if (t >= 0 && t < 26) {
      rings.push(<circle key={k} cx={960} cy={540} r={60 + t * 26} fill="none" stroke={NB.cyan.light} strokeWidth={10} opacity={0.4 * (1 - t / 26)} />);
    }
  });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${z})`, transformOrigin: "960px 560px" }}>
        <StreetSet />
        <Veil patches={[{ x: 960, y: 540, r: 3000 }]} o={o} />
      </AbsoluteFill>
      <Svg>{rings}</Svg>
      <Tag text="Refreshing" hue="sky" at={c.refreshing + 8} out={c.disappear - 8} x={960} y={90} seed={622} size={84} />
      <Tag text="Never disappears" hue="mango" at={c.disappear - 4} x={960} y={90} seed={623} size={80} />
    </AbsoluteFill>
  );
};

/* ─────────────── the scene: shots chained by transitions ─────────────── */
const S11: SceneComponent = () => {
  const c: Cues = {
    careful: useCue("careful"),
    fifties: useCue("nineteen fifties"),
    scientists: useCue("scientists"),
    lock: useCue("lock an image"),
    place: useCue("perfectly in place"),
    retina: useCue("retina"),
    projector: useCue("tiny projector"),
    lens: useCue("contact lens"),
    wherever: useCue("Wherever"),
    movedWith: useCue("moved with it"),
    within: useCue("within seconds"),
    fade: useCue("fade away"),
    change: useCue("notice change"),
    never: useCue("never changes"),
    stops: useCue("stops reporting"),
    without: useCue("Without movement"),
    nothing: useCue("to nothing"),
    staring: useCue("staring"),
    trembling: useCue("trembling"),
    tiny: useCue("tiny", { nth: 2 }),
    invisible: useCue("invisible"),
    refreshing: useCue("refreshing"),
    disappear: useCue("disappear"),
  };
  const [px, py] = picScreenE();
  const kg = trem(T.KL);
  const kz = interpolate(T.KL, [T.JK, T.KL + 18], [1, 1.06], ease);
  return (
    <AbsoluteFill style={{ background: NB.plum.deep }}>
      <IrisWipe
        at={T.AB}
        color={NB.mint.base}
        x={EYE_A.x}
        y={EYE_A.y}
        a={<ShotA c={c} />}
        b={
          <WhipSlide
            at={T.BC}
            a={<ShotB c={c} />}
            b={
              <Cut
                at={T.CD}
                a={<ShotC c={c} />}
                b={
                  <Cut
                    at={T.DE}
                    a={<ShotD c={c} />}
                    b={
                      <IrisWipe
                        at={T.EF}
                        color={NB.yellow.base}
                        x={px}
                        y={py}
                        a={<ShotE c={c} />}
                        b={
                          <WhipSlide
                            at={T.FG}
                            a={<ShotF c={c} />}
                            b={
                              <Cut
                                at={T.GH}
                                a={<ShotGH c={c} pull={false} />}
                                b={
                                  <WhipSlide
                                    at={T.HI}
                                    a={<ShotGH c={c} pull />}
                                    b={
                                      <Cut
                                        at={T.IJ}
                                        a={<ShotI c={c} />}
                                        b={
                                          <DiveIntoEye
                                            a={<ShotJ c={c} />}
                                            b={<IrisWipe at={T.KL} color={NB.cyan.base} x={EYE_K.x + kg * EYE_K.r * 0.42 * kz} y={EYE_K.y} a={<ShotK c={c} />} b={<ShotL c={c} />} />}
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
S11.enter = "cut";
export default S11;
