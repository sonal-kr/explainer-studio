/**
 * Sound effects + music bed. OFF unless the video has `src/videos/<slug>/sound.json` with `"sfx": true`
 * (see the sound-design skill). Nothing here draws anything: it only adds hidden <audio>.
 *
 * Automatic: kit/parts components play their own sound when the video has sfx on —
 *   Label / Tag pop in -> pop · BigNumber -> pop + ticks while counting · BigWord -> soft impact
 *   IrisWipe / WhipSlide -> whoosh · DiveZoom -> rising swell into the dive · scene entrance (non-cut) -> whoosh
 * Hand-placed (scene-relative frame, like a cue):
 *   <Sfx at={useCue("tick")} name="tick" />            starts at that frame
 *   <Sfx at={hitFrame} name="impact-soft" peak />      the sound's loudest point lands on that frame
 */
import React, { createContext, useContext, useEffect, useId } from "react";
import { Html5Audio, Sequence, staticFile, useVideoConfig } from "remotion";

/** File, length (ms) and time to its loudest point (ms) — from public/sfx/library.json. */
const LIB = {
  "pop": [["pop-1.wav", 91, 0], ["pop-2.wav", 77, 0]],
  "select": [["select-1.wav", 40, 2], ["select-2.wav", 40, 2]],
  "click-soft": [["click-soft-1.wav", 68, 19], ["click-soft-2.wav", 63, 8], ["click-soft-3.wav", 38, 8]],
  "tick": [["tick-1.wav", 38, 1], ["tick-2.wav", 20, 1]],
  "drop": [["drop-1.wav", 93, 0], ["drop-2.wav", 95, 0], ["drop-3.wav", 116, 1]],
  "whoosh": [["whoosh-1.wav", 125, 49], ["whoosh-2.wav", 172, 25]],
  "open": [["open-1.wav", 253, 240], ["open-2.wav", 225, 154]],
  "close": [["close-1.wav", 258, 1], ["close-2.wav", 209, 55]],
  "impact-soft": [["impact-soft-1.wav", 115, 5], ["impact-soft-2.wav", 132, 5]],
  "impact": [["impact-1.wav", 369, 6], ["impact-2.wav", 346, 7], ["impact-3.wav", 274, 16]],
  "confirm": [["confirm-1.wav", 290, 1], ["confirm-2.wav", 504, 0]],
  "error": [["error.wav", 147, 15]],
  "toggle-on": [["toggle-on.wav", 123, 0]],
  "toggle-off": [["toggle-off.wav", 124, 7]],
  "key": [["key-1.wav", 25, 5], ["key-2.wav", 35, 7], ["key-3.wav", 84, 26], ["key-4.wav", 108, 17]],
} as const satisfies Record<string, readonly (readonly [string, number, number])[]>;
export type SfxName = keyof typeof LIB;

/** Default loudness of each sound under the voice (voice ≈ -16.6 dBFS, music bed ≈ -40 dBFS). */
const GAIN: Record<SfxName, number> = {
  pop: 0.5, select: 0.6, "click-soft": 0.6, tick: 0.8, drop: 0.45, whoosh: 0.32, open: 0.4, close: 0.4,
  "impact-soft": 0.5, impact: 0.42, confirm: 0.35, error: 0.4, "toggle-on": 0.5, "toggle-off": 0.5, key: 0.5,
};

type SoundState = { sfx: boolean; scene: string };
const SoundCtx = createContext<SoundState>({ sfx: false, scene: "" });
export const SoundProvider: React.FC<{ sfx: boolean; scene: string; children: React.ReactNode }> = ({ sfx, scene, children }) => (
  <SoundCtx.Provider value={{ sfx, scene }}>{children}</SoundCtx.Provider>
);
export const useSfxOn = () => useContext(SoundCtx).sfx;

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

/**
 * Two components firing the same automatic sound on the same frame (e.g. a label drawn twice) play it once.
 * Only mounted components hold a claim, so a hidden copy that unmounts hands it on.
 */
const claims = new Map<string, string>();
const useClaim = (key: string | null) => {
  const id = useId();
  if (key && !claims.has(key)) claims.set(key, id);
  useEffect(() => () => {
    if (key && claims.get(key) === id) claims.delete(key);
  }, [key, id]);
  return key ? claims.get(key) === id : true;
};

export const Sfx: React.FC<{ at: number; name: SfxName; gain?: number; variant?: number; peak?: boolean; dedupe?: boolean }> = ({
  at,
  name,
  gain,
  variant,
  peak = false,
  dedupe = false,
}) => {
  const { sfx, scene } = useContext(SoundCtx);
  const { fps } = useVideoConfig();
  const vars = LIB[name];
  const [file, ms, peakMs] = vars[(variant ?? hash(`${scene}:${name}:${at}`)) % vars.length];
  const from = Math.round(at - (peak ? (peakMs / 1000) * fps : 0));
  const mine = useClaim(sfx && dedupe ? `${scene}:${name}:${from}` : null);
  if (!sfx || !mine || !Number.isFinite(at) || from < 0) return null;
  return (
    <Sequence from={from} durationInFrames={Math.ceil((ms / 1000) * fps) + 3} layout="none" name={`sfx ${name}`}>
      <Html5Audio src={staticFile(`sfx/${file}`)} volume={Math.min(1, gain ?? GAIN[name])} />
    </Sequence>
  );
};

/** Light ticks while a number counts up (every ~7 frames, slowing with the count's ease-out). */
export const CountTicks: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const sfx = useSfxOn();
  if (!sfx || end - start < 12) return null;
  const out: number[] = [];
  // the count eases out (1-(1-t)^3): tick at evenly spaced VALUES so ticks thin out as it slows
  for (let i = 1; i < 10; i++) {
    const v = i / 10;
    const t = 1 - Math.cbrt(1 - v);
    const f = Math.round(start + t * (end - start));
    if (out.length === 0 || f - out[out.length - 1] >= 5) out.push(f);
  }
  return (
    <>
      {out.map((f, i) => (
        <Sfx key={i} at={f} name="tick" variant={i % 2} gain={0.55} dedupe />
      ))}
    </>
  );
};
