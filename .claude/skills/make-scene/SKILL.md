---
name: make-scene
description: Build, check and cloud-render one scene of a video ("make scene 7", "redo scene 3", "change scene 5 so that..."). The main day-to-day workflow of this repo.
---

# Make scene N

One scene per session. Work only from: the scene's plan, its entry in scenes.json, the kit docs, and (if useful) the
demo scene `src/videos/demo/scenes/S01.tsx` as a pattern.

## 0. Read first (every new session)

1. `STYLE-HANDOFF.md` (repo root): the approved look and motion, plus the code to reuse.
2. The video's `brief.md`: the agreed story table, characters, hard decisions, render rules, reusable `parts.tsx`.
3. The approved previous scene of the same video (e.g. `scenes/S01.tsx`) as the pattern: shot chaining,
   `useDart` eye darts, DiveZoom into the pupil, `Tag` labels.
4. If the scene's plan starts with "OUTDATED DRAFT", **rewrite `plans/SNN.md` first**, in the format of the approved
   `plans/S01.md`. Use the brief's story table plus the scene's exact words from scenes.json. Follow the script
   literally: no invented metaphors, the narrator never on screen. Then build from the new plan. No need to ask Sonal
   before building, unless the brief leaves a real question open.

## 1. Find the scene

- Video = the slug Sonal names, else the most recently changed folder in `src/videos/` that isn't `demo`.
- `NN` = two digits (scene 7 → `S07`).
- Print just this scene's data (not the whole file):
  ```bash
  node -e "const d=require('./src/videos/<slug>/scenes.json');const s=d.scenes.find(x=>x.id===7);console.log(JSON.stringify({...s,words:s.words.map(w=>w.w+'@'+w.f).join(' ')},null,1))"
  ```
  `w@f` = word and its start frame inside the scene. Duration is `durationInFrames` (60 = 1 s).

## 2. Plan

- Read `src/videos/<slug>/brief.md` and `plans/SNN.md`. If the plan is missing, write it first with the
  `plan-scenes` template (only for this scene).
- Read the `cinematic-style`, `video-rules` and `motion-direction` skills, and `KIT.md` in this folder (the kit's API).
- If Sonal asked for changes, apply them to the plan first, then the code.

## 3. Build `src/videos/<slug>/scenes/SNN.tsx`

```tsx
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Backdrop, Camera, Layer, Place, Planet, Nova, You, SceneComponent, useCue, useScene, useSpring, isSpeaking, popStyle } from "../../../kit";

const S07: SceneComponent = () => {
  const frame = useCurrentFrame();
  const scene = useScene();
  const reveal = useCue("event horizon");      // frame where that phrase starts
  const v = useSpring(reveal - 6, "pop");
  return (
    <AbsoluteFill>
      <Camera keys={[{ f: 0, zoom: 1 }, { f: reveal, zoom: 1.2 }]}>
        <Layer depth={0.2}><Backdrop mood="deepspace" /></Layer>
        <Layer><Place x={960} y={540}><div style={popStyle(v)}>…</div></Place></Layer>
      </Camera>
    </AbsoluteFill>
  );
};
S07.enter = "fade";
export default S07;
```

Rules: cues for all timing, kit components first, custom SVG drawings follow the shading recipe in `video-rules`,
seeded randomness only (`rnd`), everything stays inside 1920×1080 coordinates. Keep the file self-contained: helper
components for this scene live in the same file. If a drawing would be useful again (a recurring object of the
video), put it in `src/videos/<slug>/parts.tsx` instead; if it's useful for every video, add it to the kit.

Then run:
```bash
npm run sync
npm run check
```

## 4. Look at it (cheap stills, never a local video render)

```bash
npm run stills -- <slug>-S07 --count 10
```
Open the images in `out/stills/<slug>-S07/` and look at every one. Also check the exact moment of key cues:
`--frames <cue-frame+10>,<cue2+10>`. Compare against the plan and the self-check list in `video-rules`.
Fix and repeat (usually 1–3 rounds). Use `--scale 0.5` only to inspect fine detail.

If stills fail with a Chrome download error, Chrome isn't installed for Remotion yet: run `npx remotion browser ensure`
once.

## 5. Render in the cloud: 1080p DRAFT

Every scene draft renders at **1080p**. 4K 60 fps happens only once, at the very end, when Sonal has approved all
scenes (`<slug>-FULL`, see `coldframe`).
```bash
git add -A && git commit -m "Scene 7: <title>" && git push
gh workflow run coldframe.yml -f composition=<slug>-S07 -f chunks=20 -f quality=1080p
gh run list --workflow=coldframe.yml --limit 1          # run id
gh run watch <run-id> --exit-status --interval 30       # run in the background
```
Then follow coldframe "Review a cloud render": download only the MP4 to `out/cloud/<slug>-S07-draftN.mp4`, check
"Frames in output", and pull frames at every transition and character entrance. Fix real problems, write each lesson
into motion-direction / cinematic-style, and re-render (still 1080p). Send the MP4 to Sonal with SendUserFile.

## 6. Report to Sonal (short)

- What the scene shows (2–3 lines) and where the MP4 is (`out/cloud/<file>.mp4`, open it from File Explorer).
- Update the Status table in the video's `brief.md` (scene ✅ once Sonal approves).
- Ask: "Happy with it, or what should change?" For changes, edit, stills, push, re-render the same scene only.
- When happy: "Open a new session and say: make scene 8."
