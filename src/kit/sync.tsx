/**
 * Audio sync. scenes.json (made by `npm run split`) gives every scene its spoken words with frame times
 * RELATIVE TO THE SCENE START. Use cues instead of guessing frame numbers:
 *
 *   const boom = useCue("exploded");          // frame where "exploded" starts
 *   const v = useSpring(boom - 6);            // animate 6 frames before the word (feels in sync)
 *   const second = useCue("the sun", { nth: 2 }); // 2nd time the phrase is said in this scene
 */
import React, { createContext, useContext } from "react";

export type Speaker = "NARRATOR" | "VIEWER";
export type Word = { w: string; f: number; e: number }; // word, start frame, end frame (scene-relative)
export type Line = { speaker: Speaker; text: string; f: number; e: number };
export type SceneData = {
  id: number;
  name: string; // "S01"
  startFrame: number; // absolute, in the full voiceover
  endFrame: number; // absolute, exclusive
  durationInFrames: number;
  startSec: number;
  endSec: number;
  text: string;
  lines: Line[];
  words: Word[];
};
export type VideoData = {
  video: string;
  fps: number;
  audio: string; // path inside public/
  totalFrames: number;
  durationSec: number;
  scenes: SceneData[];
};

const SceneCtx = createContext<SceneData | null>(null);
export const SceneProvider: React.FC<{ scene: SceneData; children: React.ReactNode }> = ({ scene, children }) => (
  <SceneCtx.Provider value={scene}>{children}</SceneCtx.Provider>
);

export const useScene = (): SceneData => {
  const s = useContext(SceneCtx);
  if (!s) throw new Error("useScene() must be used inside a scene (SceneShell).");
  return s;
};

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9%.\- ]+/g, " ")
    .replace(/[.\-]+$/g, "")
    .trim();

/** Find the frame (scene-relative) where a word or phrase starts. Throws if missing so mistakes show up in stills. */
export const cueIn = (scene: SceneData, phrase: string, opts: { nth?: number; end?: boolean } = {}) => {
  const target = norm(phrase).split(/\s+/).filter(Boolean);
  const words = scene.words.map((w) => norm(w.w).replace(/\.$/, ""));
  let seen = 0;
  for (let i = 0; i + target.length <= words.length; i++) {
    let ok = true;
    for (let j = 0; j < target.length; j++) {
      const a = words[i + j];
      const b = target[j];
      if (!(a === b || (j === target.length - 1 && a.startsWith(b)))) {
        ok = false;
        break;
      }
    }
    if (ok) {
      seen++;
      if (seen === (opts.nth ?? 1)) {
        return opts.end ? scene.words[i + target.length - 1].e : scene.words[i].f;
      }
    }
  }
  throw new Error(
    `Cue "${phrase}"${opts.nth ? ` (#${opts.nth})` : ""} not found in ${scene.name}. Words: ${scene.words
      .map((w) => w.w)
      .join(" ")
      .slice(0, 400)}`,
  );
};

/** Hook version of cueIn. */
export const useCue = (phrase: string, opts: { nth?: number; end?: boolean } = {}) => cueIn(useScene(), phrase, opts);

/** Frames of all VIEWER lines in this scene — use to show the "You" character only while they speak. */
export const useViewerLines = () => useScene().lines.filter((l) => l.speaker === "VIEWER");

/** Is someone (default VIEWER) speaking at this frame? */
export const isSpeaking = (scene: SceneData, frame: number, who: Speaker = "VIEWER") =>
  scene.lines.some((l) => l.speaker === who && frame >= l.f && frame < l.e);

/** Seconds -> frames helper for plans written in seconds. */
export const sec = (s: number, fps = 60) => Math.round(s * fps);
