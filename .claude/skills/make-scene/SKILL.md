---
name: make-scene
description: Build, check and cloud-render one scene of a video ("make scene 7", "redo scene 3", "change scene 5 so that..."). The main day-to-day workflow of this repo.
---

# Make scene N

One scene per session. Work only from: the scene's plan, its entry in scenes.json, the kit docs, and (if useful) the
demo scene `src/videos/demo/scenes/S01.tsx` as a pattern.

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

## 5. Render in the cloud

Commit + push, then render 4K (see `coldframe` skill):
```bash
git add -A && git commit -m "Scene 7: <title>" && git push
npx github:Razee4315/coldframe render <slug>-S07 --chunks 20
```
This waits (~3–5 min) and saves the MP4 to `out/cloud/`.

## 6. Report to Sonal (short)

- What the scene shows (2–3 lines) and where the MP4 is (`out/cloud/<file>.mp4` — open it from File Explorer).
- Ask: "Happy with it, or what should change?" For changes, edit, stills, push, re-render the same scene only.
- When happy: "Open a new session and say: make scene 8."
